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
    settings: { keys: 'abc', voice: '', rate: 0.85, theme: '', birthday: '' },
    birthdayGift: 0,
    seenSeason: '',
  };
}

export let state;

export function load() {
  try {
    const raw = localStorage.getItem(KEY);
    state = raw ? { ...fresh(), ...JSON.parse(raw) } : fresh();
  } catch {
    state = fresh();
  }
  return state;
}

export function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage full or blocked */ }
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
export const putClip = (key, rec) => tx('readwrite', (s) => s.put(rec, key));
export const delClip = (key) => tx('readwrite', (s) => s.delete(key));
export const allClipKeys = () => tx('readonly', (s) => s.getAllKeys()).catch(() => []);

export async function persist() {
  try { if (navigator.storage && navigator.storage.persist) await navigator.storage.persist(); } catch { /* ignore */ }
}

// ---------- word packs: send a week from one device to another ----------
const toB64 = (blob) => new Promise((res) => {
  const r = new FileReader();
  r.onload = () => res(String(r.result).split(',')[1]);
  r.readAsDataURL(blob);
});
const fromB64 = (b64, type) => {
  const bin = atob(b64);
  const u = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  return new Blob([u], { type });
};

export async function makePack(w = week()) {
  const audio = {};
  for (const x of w.words) {
    for (const part of ['word', 'sentence']) {
      const rec = await getClip(clipKey(x.id, part));
      if (rec) audio[clipKey(x.id, part)] = { type: rec.blob.type, trim: rec.trim, gain: rec.gain, b64: await toB64(rec.blob) };
    }
  }
  const pack = { app: 'word-pets', kind: 'week', v: 1, week: { ...w, schoolScore: null }, audio };
  return new File([JSON.stringify(pack)], `spellings-${w.created}.json`, { type: 'application/json' });
}

export async function makeBackup() {
  const audio = {};
  for (const key of await allClipKeys()) {
    const rec = await getClip(key);
    if (rec) audio[key] = { type: rec.blob.type, trim: rec.trim, gain: rec.gain, b64: await toB64(rec.blob) };
  }
  const pack = { app: 'word-pets', kind: 'backup', v: 1, state, audio };
  return new File([JSON.stringify(pack)], `word-pets-backup-${localDate()}.json`, { type: 'application/json' });
}

// Returns a short description of what was loaded.
export async function readPack(file) {
  const pack = JSON.parse(await file.text());
  if (pack.app !== 'word-pets') throw new Error('This file is not a Word Pets file.');
  for (const [key, a] of Object.entries(pack.audio || {})) {
    await putClip(key, { blob: fromB64(a.b64, a.type), trim: a.trim, gain: a.gain });
  }
  if (pack.kind === 'backup') {
    replaceState(pack.state);
    return 'Backup restored.';
  }
  const w = pack.week;
  const i = state.weeks.findIndex((x) => x.id === w.id);
  if (i >= 0) {
    // Same week sent again: update words and tasks, keep the child's progress.
    const old = state.weeks[i];
    const done = new Set(old.tasks.filter((t) => t.done).map((t) => t.id));
    state.weeks[i] = { ...w, schoolScore: old.schoolScore, tasks: w.tasks.map((t) => ({ ...t, done: done.has(t.id) })) };
  } else {
    state.weeks.push({ ...w, tasks: w.tasks.map((t) => ({ ...t, done: false })) });
  }
  state.current = w.id;
  save();
  return `Loaded "${w.label || 'new week'}" with ${w.words.filter((x) => x.word).length} words.`;
}
