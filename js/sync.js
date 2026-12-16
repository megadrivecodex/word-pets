// Automatic sync between the child's iPad and the grown-up's iPhone, through
// a folder in iCloud Drive that both devices link to. Only inside the Word
// Pets app (see ios/), which reads and writes the folder for the game.
//
// Two files in the folder, each written by one device only:
//   word-pets-progress.json  by the child's device: everything except
//                            recordings (pet, coins, weeks, results).
//   word-pets-week.json      by the grown-up's device: the current week's
//                            words, tasks and recordings, plus bonus coins.
// The child's device is the master copy. The grown-up's device takes its
// progress wholesale, then puts back any week edit the child hasn't got yet.
import { state, save, replaceState, applyWeek, putPackAudio, packWeek, week, whenChanged } from './store.js';

const LOCAL = 'wordpets.sync'; // this device only; never in a backup
const PROGRESS = 'word-pets-progress.json';
const WEEK = 'word-pets-week.json';

const bridge = () => window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.sync;
export const available = () => !!bridge();

export function info() { try { return JSON.parse(localStorage.getItem(LOCAL)) || {}; } catch { return {}; } }
function setInfo(patch) { localStorage.setItem(LOCAL, JSON.stringify({ ...info(), ...patch })); }
export const role = () => (available() && info().role) || ''; // 'child', 'grownup' or ''

// The app answers each request; a slow iCloud download shouldn't hang sync forever.
function call(op, args = {}, ms = 30000) {
  const b = bridge();
  if (!b) return Promise.reject(new Error('Sync only works in the Word Pets app.'));
  return Promise.race([
    b.postMessage({ op, ...args }),
    new Promise((_, rej) => setTimeout(() => rej(new Error('iCloud Drive took too long to answer.')), ms)),
  ]);
}

let applying = false; // true while taking in the other device's changes
let writeTimer = null;
let lastWritten = '';

function failed(e) {
  setInfo({ error: (e && e.message) || String(e), errorAt: Date.now() });
}

// The grown-up's device sends only when the current week itself changes (or
// a recording, or bonus coins), not on every save: opening the game saves the
// pet's hunger, and that must not resend an old week before the iPad's
// progress has been taken in.
let weekSnap = null;
const snap = () => JSON.stringify([state.current, week()]);
export function start() { weekSnap = snap(); }

whenChanged((kind) => {
  const r = role();
  if (applying || !r) return;
  if (r === 'child' && kind !== 'state') return; // recordings only travel from the grown-up
  if (r === 'grownup' && kind === 'state') {
    const now = snap();
    if (now === weekSnap) return;
    weekSnap = now;
  }
  schedule();
});

function schedule() {
  const r = role();
  clearTimeout(writeTimer);
  writeTimer = setTimeout(() => { writeTimer = null; writeNow().catch(failed); }, r === 'child' ? 3000 : 4000);
}

async function writeNow() {
  clearTimeout(writeTimer);
  writeTimer = null;
  const r = role();
  if (!r) return;
  const i = info();
  const body = r === 'child'
    ? { app: 'word-pets', kind: 'progress', v: 1, state, appliedWeekAt: i.appliedWeekAt || 0, bonusApplied: i.bonusApplied || 0 }
    : { ...(await packWeek(week(), true)), bonus: i.bonusSent || 0 };
  const text = JSON.stringify(body);
  if (text === lastWritten) return;
  const at = Date.now();
  await call('write', { name: r === 'child' ? PROGRESS : WEEK, text: JSON.stringify({ ...body, at }) });
  lastWritten = text;
  setInfo(r === 'child' ? { sentAt: at, error: '' } : { sentAt: at, weekWrittenAt: at, error: '' });
}

// Child's device: the grown-up's week, if it's newer than the last one taken.
async function takeWeek(pack) {
  const i = info();
  if (pack.kind !== 'week' || !pack.at || pack.at <= (i.appliedWeekAt || 0)) return false;
  applying = true;
  try {
    await putPackAudio(pack.audio);
    applyWeek(pack.week);
    const extra = (pack.bonus || 0) - (i.bonusApplied || 0);
    if (extra > 0) state.coins += extra;
    setInfo({ appliedWeekAt: pack.at, bonusApplied: Math.max(pack.bonus || 0, i.bonusApplied || 0) });
    save();
  } finally { applying = false; }
  return true;
}

// Grown-up's device: the child's progress, if newer than the last one taken.
function takeProgress(pack) {
  const i = info();
  if (pack.kind !== 'progress' || !pack.at || pack.at <= (i.progressAt || 0)) return false;
  const mine = week();
  const pending = (pack.appliedWeekAt || 0) < (i.weekWrittenAt || 0);
  // Weeks set up here that the child's device has never had (and aren't empty).
  const extra = state.weeks.filter((w) => !pack.state.weeks.some((x) => x.id === w.id) && w.words.some((x) => x.word.trim()) && !(pending && w === mine));
  applying = true;
  try {
    replaceState({ ...pack.state, settings: state.settings });
    state.weeks.unshift(...extra);
    if (pending) applyWeek(mine);
    const bonus = (i.bonusSent || 0) - (pack.bonusApplied || 0);
    if (bonus > 0) state.coins += bonus;
    setInfo({ progressAt: pack.at });
    save();
    weekSnap = snap();
  } finally { applying = false; }
  return true;
}

let running = null;
// Fetch the other device's changes and send ours. Resolves to true if this
// device's data changed, so the screen can be redrawn.
export function syncNow() {
  if (!running) running = run().finally(() => { running = null; });
  return running;
}

async function run() {
  const r = role();
  if (!r) return false;
  let changed = false;
  try {
    if (r === 'grownup' && writeTimer) await writeNow(); // send edits before taking anything in
    const text = await call('read', { name: r === 'child' ? WEEK : PROGRESS });
    if (text) {
      const pack = JSON.parse(text);
      if (pack.app === 'word-pets') changed = r === 'child' ? await takeWeek(pack) : takeProgress(pack);
    }
    if (r === 'child') await writeNow(); // also tells the grown-up's device which week arrived
    setInfo({ checkedAt: Date.now(), error: '' });
  } catch (e) {
    failed(e);
  }
  return changed;
}

// Send any change still waiting (the app is going into the background).
export function flush() {
  if (writeTimer && role()) writeNow().catch(failed);
}

// Grown-up's device: bonus coins go to the child's device with the next sync.
export function giveBonus(n) {
  setInfo({ bonusSent: (info().bonusSent || 0) + n });
  state.coins += n;
  save();
  schedule();
}

// Asks the app to pick the shared folder. Resolves to the folder's name, or
// null if cancelled.
export async function link(asRole) {
  const name = await call('pick', {}, 10 * 60 * 1000);
  if (!name) return null;
  // A fresh link: forget what was taken from a previous folder.
  localStorage.setItem(LOCAL, JSON.stringify({ role: asRole, folder: name }));
  lastWritten = '';
  // The child's device sends its progress straight away. The grown-up's device
  // first takes that in, and sends a week only once something is changed here.
  await syncNow();
  return name;
}

export async function unlink() {
  clearTimeout(writeTimer);
  writeTimer = null;
  try { await call('forget'); } catch { /* not in the app */ }
  localStorage.removeItem(LOCAL);
}
