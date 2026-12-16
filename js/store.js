// Word Pets storage. Everything stays on this device:
// settings and progress in localStorage, voice recordings in IndexedDB.

const KEY = 'wordpets.v1';

const uid = (p) => p + Math.random().toString(36).slice(2, 9);

export function localDate(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function ukDate(iso) {
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

// Example week (the gi/ge list), with a sentence for each word.
const EXAMPLE = {
  label: 'gi and ge words',
  pattern: 'gi, ge',
  words: [
    ['magic', 'The magician did a magic trick.'],
    ['gem', 'The crown had a shiny red gem.'],
    ['ginger', 'Our cat has soft ginger fur.'],
    ['tragic', 'It was tragic when my ice cream fell on the floor.'],
    ['giant', 'The giant had very big boots.'],
    ['logic', 'She used logic to solve the puzzle.'],
    ['engine', 'The fire engine raced down the road.'],
    ['danger', 'The sign said danger, keep out.'],
    ['germs', 'Wash your hands to get rid of germs.'],
    ['gel', 'Dad put gel in his hair.'],
  ],
};

export function defaultTasks() {
  return [
    { id: uid('t'), text: 'Write all your spelling words in your spelling book.', coins: 5, done: false },
    { id: uid('t'), text: 'Pick two words. Write a sentence for each one.', coins: 6, done: false },
    { id: uid('t'), text: 'Draw a picture for one word and write the word under it.', coins: 5, done: false },
  ];
}

export function newWeek(example = false) {
  return {
    id: uid('w'),
    created: localDate(),
    label: example ? EXAMPLE.label : '',
    pattern: example ? EXAMPLE.pattern : '',
    words: example
      ? EXAMPLE.words.map(([word, sentence]) => ({ id: uid('x'), word, sentence }))
      : Array.from({ length: 10 }, () => ({ id: uid('x'), word: '', sentence: '' })),
    tasks: defaultTasks(),
    schoolScore: null,
  };
}

function fresh() {
  const w = newWeek(true);
  return {
    v: 1,
    child: { name: '' },
    pet: null, // { type, name, outfit: {hat, eyes, neck}, food, drink, at }
    coins: 0,
    owned: {},
    cupboard: { carrot: 1, water: 1 },
    weeks: [w],
    current: w.id,
    stats: {},
    settings: { voice: '', rate: 0.85, theme: '', birthday: '' },
    birthdayGift: 0,
    seenSeason: '',
  };
}

export let state;

export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    state = raw ? { ...fresh(), ...JSON.parse(raw) } : fresh();
    // Save a first visit straight away. Otherwise the starting week would get
    // new hidden word IDs on every launch until something else saved, and
    // recordings made in between would lose their link to their words.
    if (!raw) save();
  } catch {
    state = fresh();
  }
  return state;
}

// Called after anything is saved, so sync can send the change (see sync.js).
let onChange = () => {};
export function whenChanged(fn) { onChange = fn; }

export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full or blocked */ }
  onChange('state');
}

export function replaceState(next) {
  state = { ...fresh(), ...next };
  save();
}

export const week = () => state.weeks.find((w) => w.id === state.current) || state.weeks[state.weeks.length - 1];
export const words = () => week().words.filter((w) => w.word.trim());

export function weekStats(id = state.current) {
  if (!state.stats[id]) state.stats[id] = { words: {}, quizzes: [] };
  return state.stats[id];
}

export function wordStat(wordId) {
  const s = weekStats();
  if (!s.words[wordId]) s.words[wordId] = { tries: 0, right: 0 };
  return s.words[wordId];
}

export function startWeek() {
  const w = newWeek(false);
  state.weeks.push(w);
  state.current = w.id;
  save();
  return w;
}

// Pet needs drop slowly: a full bowl lasts about four days. Never below 0,
// and nothing bad happens at 0: the pet just gets sleepy and asks for food.
const PER_HOUR = 1;
export function tickPet() {
  const p = state.pet;
  if (!p) return;
  const now = Date.now();
  const hours = (now - (p.at || now)) / 3.6e6;
  if (hours > 0) {
    p.food = Math.max(0, p.food - hours * PER_HOUR);
    p.drink = Math.max(0, p.drink - hours * PER_HOUR);
  }
  p.at = now;
  save();
}

export function addCoins(n) {
  state.coins += n;
  save();
}

// ---------- recordings (IndexedDB) ----------
let dbp;
function db() {
  if (!dbp) {
    dbp = new Promise((res, rej) => {
      const r = indexedDB.open('wordpets', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('audio');
      r.onsuccess = () => res(r.result);
      r.onerror = () => rej(r.error);
    });
  }
  return dbp;
}

async function tx(mode, fn) {
  const d = await db();
  return new Promise((res, rej) => {
    const t = d.transaction('audio', mode);
    const req = fn(t.objectStore('audio'));
    t.oncomplete = () => res(req && req.result);
    t.onerror = () => rej(t.error);
  });
}

export const clipKey = (wordId, part) => `${wordId}/${part}`;
export const getClip = (key) => tx('readonly', (s) => s.get(key)).catch(() => undefined);
export const putClip = (key, rec) => tx('readwrite', (s) => s.put(rec, key)).then((r) => { onChange('clip'); return r; });
export const delClip = (key) => tx('readwrite', (s) => s.delete(key)).then((r) => { onChange('clip'); return r; });
export const allClipKeys = () => tx('readonly', (s) => s.getAllKeys()).catch(() => []);

// A recording is kept as raw audio data with its type and the text it says.
// (The first version kept a Blob, which older iOS versions could lose from
// storage; those still read.)
const norm = (s) => String(s || '').trim().toLowerCase().replace(/\s+/g, ' ');
const partText = (w, part) => (part === 'word' ? w.word : w.sentence);

export function clipBlob(rec) {
  return rec.blob || new Blob([rec.data], { type: rec.type || 'audio/mp4' });
}

export async function saveClip(w, part, blob, info) {
  await putClip(clipKey(w.id, part), { data: await blob.arrayBuffer(), type: blob.type, ...info, text: partText(w, part) });
}

// The recording for a word or its sentence. First the one made for this exact
// word; failing that, any recording of the same text, from any week or device.
// So "germs" finds your "germs" even after a week file or a new week.
export async function findClip(w, part) {
  const want = norm(partText(w, part));
  if (!want) return null;
  const own = await getClip(clipKey(w.id, part));
  if (own && (!own.text || norm(own.text) === want)) return { key: clipKey(w.id, part), rec: own };
  const known = new Map();
  for (const wk of state.weeks) for (const x of wk.words) known.set(x.id, x);
  for (const key of await allClipKeys()) {
    const [id, p] = String(key).split('/');
    if (p !== part || id === w.id) continue;
    const rec = await getClip(key);
    if (!rec) continue;
    const text = rec.text || (known.has(id) ? partText(known.get(id), part) : '');
    if (norm(text) === want) return { key, rec };
  }
  return null;
}

// Recordings whose word is unknown: made before this version, for a word ID
// that no week has any more. They can be played and given back to a word.
export async function orphanClips() {
  const known = new Set();
  for (const wk of state.weeks) for (const x of wk.words) known.add(x.id);
  const out = [];
  for (const key of (await allClipKeys()).map(String)) {
    const [id, part] = key.split('/');
    if (known.has(id)) continue;
    const rec = await getClip(key);
    if (rec && !rec.text) out.push({ key, part });
  }
  return out;
}

export async function assignClip(key, w, part) {
  const rec = await getClip(key);
  if (!rec) return;
  const blob = clipBlob(rec);
  await putClip(clipKey(w.id, part), { data: await blob.arrayBuffer(), type: blob.type, trim: rec.trim, gain: rec.gain, text: partText(w, part) });
  await delClip(key);
}

// How many recordings this device holds, for the Record tab.
export async function clipCount() {
  const keys = (await allClipKeys()).map(String);
  return { words: keys.filter((k) => k.endsWith('/word')).length, sentences: keys.filter((k) => k.endsWith('/sentence')).length };
}

export async function persist() {
  try { if (navigator.storage && navigator.storage.persist) await navigator.storage.persist(); } catch { /* ignore */ }
}

// ---------- word packs: send a week from one device to another ----------
const toB64 = (blob) => new Promise((res) => {
  const r = new FileReader();
  r.onload = () => res(String(r.result).split(',')[1]);
  r.readAsDataURL(blob);
});
const fromB64 = (b64) => {
  const bin = atob(b64);
  const u = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  return u.buffer;
};
const packClip = async (rec, text) => {
  const blob = clipBlob(rec);
  return { type: blob.type, trim: rec.trim, gain: rec.gain, text: rec.text || text || '', b64: await toB64(blob) };
};

// A week's words, tasks and recordings. The week file sent by AirDrop leaves
// out the school test result; sync keeps it (keepScore).
export async function packWeek(w = week(), keepScore = false) {
  const audio = {};
  for (const x of w.words) {
    for (const part of ['word', 'sentence']) {
      // Sent under this week's word, wherever on this device it was recorded.
      const found = await findClip(x, part);
      if (found) audio[clipKey(x.id, part)] = await packClip(found.rec, partText(x, part));
    }
  }
  return { app: 'word-pets', kind: 'week', v: 1, week: { ...w, schoolScore: keepScore ? w.schoolScore : null }, audio };
}

export async function makePack(w = week()) {
  const pack = await packWeek(w);
  return new File([JSON.stringify(pack)], `spellings-${w.created}.json`, { type: 'application/json' });
}

export async function makeBackup() {
  const audio = {};
  for (const key of await allClipKeys()) {
    const rec = await getClip(key);
    if (rec) audio[key] = await packClip(rec);
  }
  const pack = { app: 'word-pets', kind: 'backup', v: 1, state, audio };
  return new File([JSON.stringify(pack)], `word-pets-backup-${localDate()}.json`, { type: 'application/json' });
}

// A week from the grown-up's device: new words and tasks, keeping the child's
// progress on it. Becomes the current week.
export function applyWeek(w) {
  const i = state.weeks.findIndex((x) => x.id === w.id);
  if (i >= 0) {
    // Same week sent again: update words and tasks, keep the child's progress.
    const old = state.weeks[i];
    const done = new Set(old.tasks.filter((t) => t.done).map((t) => t.id));
    state.weeks[i] = { ...w, schoolScore: w.schoolScore ?? old.schoolScore, tasks: w.tasks.map((t) => ({ ...t, done: done.has(t.id) })) };
  } else {
    state.weeks.push({ ...w, tasks: w.tasks.map((t) => ({ ...t, done: false })) });
  }
  state.current = w.id;
  save();
  return w;
}

// Recordings from a week file or backup into this device's storage.
export async function putPackAudio(audio) {
  for (const [key, a] of Object.entries(audio || {})) {
    await putClip(key, { data: fromB64(a.b64), type: a.type, trim: a.trim, gain: a.gain, text: a.text || '' });
  }
}

// Returns a short description of what was loaded.
export async function readPack(file) {
  const pack = JSON.parse(await file.text());
  if (pack.app !== 'word-pets') throw new Error('This file is not a Word Pets file.');
  await putPackAudio(pack.audio);
  if (pack.kind === 'backup') {
    replaceState(pack.state);
    return 'Backup restored.';
  }
  const w = applyWeek(pack.week);
  return `Loaded "${w.label || 'new week'}" with ${w.words.filter((x) => x.word).length} words.`;
}
