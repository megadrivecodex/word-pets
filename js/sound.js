// Word Pets sound: your recordings, the iPad's voice as a fallback,
// and small synthesised effects. All playback goes through one AudioContext.
// Safari only allows sound that starts inside a finished tap, so app.js calls
// gestureUnlock() on touchend, click and keydown.

import { clipKey, findClip, clipBlob, saveClip, getClip, state } from './store.js';

let ctx;
const buffers = new Map();
let playing = [];
let token = 0; // bumped by stop() so a running sequence gives up
let speaking = null;

// Make sure the audio engine exists and is running. Safe to call any time;
// it can only start sound when called from a finished tap (see gestureUnlock).
export function unlock() {
  // Web Audio on iPad and iPhone obeys the silent switch unless the page asks
  // for "playback" (Safari 16.4 and later), as a music app would.
  try { if (navigator.audioSession && navigator.audioSession.type !== 'playback') navigator.audioSession.type = 'playback'; } catch { /* older Safari */ }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  if (!ctx || ctx.state === 'closed') ctx = new AC();
  // 'suspended' before the first tap, 'interrupted' after a call or Siri.
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
}

// Called from touchend, click and keydown: the events Safari accepts as a tap.
// Plays one silent sample and one silent utterance inside the tap, which
// unlocks both the audio engine and the device voice for the rest of the visit.
export function gestureUnlock() {
  unlock();
  keepAudioAwake();
  unlockClipPlayer();
  if (!ctx) return;
  keepEngineAwake();
  try {
    const src = ctx.createBufferSource();
    src.buffer = ctx.createBuffer(1, 1, 22050);
    src.connect(ctx.destination);
    src.start(0);
  } catch { /* ignore */ }
  if (!gestureUnlock.spoke && 'speechSynthesis' in window) {
    const u = new SpeechSynthesisUtterance(' ');
    u.volume = 0;
    speechSynthesis.speak(u);
    gestureUnlock.spoke = true;
  }
}

// iPadOS only lets Web Audio and speech reach the speakers or headphones once
// the page has an active media session. Without one (nothing else playing,
// such as Apple Music) the sound is silently dropped. A silent file looping
// in an ordinary media player, started inside a tap, opens that session and
// keeps it open while the app is on screen.
let keepAlive = null;
// Half a second of noise at about -80 dBFS: inaudible, but not digital
// silence. Pure zeros let iOS and Bluetooth headphones treat the output as
// idle and power the link down, and then the first half-second of the next
// sound (a whole spoken word) is lost while it wakes up.
function silentWav() {
  const sr = 22050;
  const n = sr / 2;
  const buf = new ArrayBuffer(44 + n * 2);
  const v = new DataView(buf);
  const str = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  str(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); str(8, 'WAVE'); str(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  str(36, 'data'); v.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.round((Math.random() * 2 - 1) * 3), true);
  return new Blob([buf], { type: 'audio/wav' });
}

// The same idea inside the game's audio engine: a looping buffer of noise at
// about -80 dBFS keeps the engine's output running between sounds, so there
// is nothing for iOS or the headphones to wake up when a word plays.
let hum = null;
function keepEngineAwake() {
  if (!ctx || hum) return;
  try {
    const len = ctx.sampleRate * 2;
    const b = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * 0.0001;
    hum = ctx.createBufferSource();
    hum.buffer = b;
    hum.loop = true;
    hum.connect(ctx.destination);
    hum.start();
  } catch { hum = null; }
}
function keepAudioAwake() {
  try {
    if (!keepAlive) {
      keepAlive = document.createElement('audio');
      keepAlive.src = URL.createObjectURL(silentWav());
      keepAlive.loop = true;
      keepAlive.preload = 'auto';
      keepAlive.setAttribute('playsinline', '');
      keepAlive.setAttribute('x-webkit-airplay', 'deny');
      keepAlive.disableRemotePlayback = true;
      if ('mediaSession' in navigator && window.MediaMetadata) navigator.mediaSession.metadata = new MediaMetadata({ title: 'Word Pets' });
    }
    if (keepAlive.paused && document.visibilityState === 'visible') keepAlive.play().catch(() => {});
  } catch { /* ignore */ }
}

// Leaving the app: stop the silent loop. Coming back: the next tap restarts it,
// and the engine is resumed after the iPad was locked or another app played sound.
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') { if (keepAlive) keepAlive.pause(); return; }
  if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {});
});

// What the grown-ups sound check reports.
export function diagnose() {
  return {
    engine: ctx ? ctx.state : 'not started',
    rate: ctx ? ctx.sampleRate : 0,
    session: navigator.audioSession ? navigator.audioSession.type : 'not supported',
    keepAlive: keepAlive ? (keepAlive.paused ? 'paused' : 'playing') : 'not started',
    engineKeepAlive: hum ? 'on' : 'off',
    speech: 'speechSynthesis' in window,
    voices: britishVoices().length,
  };
}

// ---------- sound check: three separate paths, so we know which one fails ----------

// 1. Game sounds (Web Audio). Plays a beep and reports whether the engine's
//    clock moved: if it doesn't, the iPad never let the engine start.
export async function testGameSound() {
  gestureUnlock();
  if (!ctx) return 'Web Audio is not available in this browser.';
  tone(660, 0, 0.5, 'triangle', 0.3);
  const t0 = ctx.currentTime;
  await wait(400);
  const moved = ctx.currentTime > t0;
  const d = diagnose();
  return `engine ${ctx.state}, clock ${moved ? 'running' : 'stopped'}, ${ctx.sampleRate} Hz, audio session ${d.session}, silent player ${d.keepAlive}`;
}

// 2. A plain media player (an <audio> element), the way a web page plays a
//    music file. Must be called straight from the tap, before any waiting.
let media;
export function testMediaPlayer() {
  const sr = 22050;
  const n = Math.floor(sr * 0.5);
  const buf = new ArrayBuffer(44 + n * 2);
  const v = new DataView(buf);
  const str = (o, s) => [...s].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
  str(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); str(8, 'WAVE'); str(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
  str(36, 'data'); v.setUint32(40, n * 2, true);
  for (let i = 0; i < n; i++) {
    const env = Math.min(1, i / 400, (n - i) / 400);
    v.setInt16(44 + i * 2, Math.sin(2 * Math.PI * 520 * i / sr) * 12000 * env, true);
  }
  if (media) { media.pause(); URL.revokeObjectURL(media.src); }
  media = new Audio(URL.createObjectURL(new Blob([buf], { type: 'audio/wav' })));
  return media.play().then(() => 'played', (e) => `blocked (${e.name})`);
}

// 3. The device voice.
export async function testVoice() {
  gestureUnlock();
  if (!('speechSynthesis' in window)) return 'not available';
  const started = await new Promise((res) => {
    const u = new SpeechSynthesisUtterance('Testing, one, two, three.');
    const v = pickVoice();
    if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-GB';
    u.onstart = () => res(true);
    u.onerror = (e) => res(`error: ${e.error || 'unknown'}`);
    speaking = u;
    speechSynthesis.speak(u);
    setTimeout(() => res(false), 3000);
  });
  return started === true ? `speaking (${britishVoices().length} English voices)`
    : started === false ? `did not start within 3 seconds (${britishVoices().length} English voices)` : started;
}

let cancelledAt = 0;
export function stop() {
  token++;
  playing.forEach((n) => { try { n.stop(); } catch { /* already stopped */ } });
  playing = [];
  // Only cancel speech that is going: Safari on iPad drops speech that starts
  // just after a cancel, so speak() also waits a moment after one.
  if ('speechSynthesis' in window && (speechSynthesis.speaking || speechSynthesis.pending)) {
    speechSynthesis.cancel();
    cancelledAt = performance.now();
  }
}

// Step-by-step notes from the last word played, for the sound check.
let trace = [];
const note = (s) => { trace.push(s); if (trace.length > 20) trace.shift(); };

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------- effects ----------
function tone(freq, start, dur, type = 'sine', vol = 0.18, slide = 0) {
  const t = ctx.currentTime + start;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(ctx.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

export function sfx(name) {
  if (!ctx) return;
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
  const n = {
    tap: () => tone(660, 0, 0.06, 'triangle', 0.08),
    key: () => tone(520 + Math.random() * 80, 0, 0.05, 'triangle', 0.07),
    right: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.08, 0.25, 'triangle', 0.16)),
    close: () => [440, 523].forEach((f, i) => tone(f, i * 0.12, 0.22, 'sine', 0.14)),
    coin: () => { tone(988, 0, 0.08, 'square', 0.06); tone(1319, 0.08, 0.2, 'square', 0.06); },
    cheer: () => [523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.11, 0.3, 'triangle', 0.14)),
    munch: () => [0, 0.14, 0.28].forEach((s) => tone(180, s, 0.08, 'sawtooth', 0.05, 0.6)),
    slurp: () => tone(300, 0, 0.45, 'sine', 0.12, 2.2),
    whoosh: () => tone(900, 0, 0.25, 'sine', 0.06, 0.3),
    // Happy Birthday (public domain), in C.
    birthday: () => {
      const n = { G4: 392, A4: 440, B4: 494, C5: 523, D5: 587, E5: 659, F5: 698, G5: 784 };
      const tune = [['G4', 0.75], ['G4', 0.25], ['A4', 1], ['G4', 1], ['C5', 1], ['B4', 2],
        ['G4', 0.75], ['G4', 0.25], ['A4', 1], ['G4', 1], ['D5', 1], ['C5', 2],
        ['G4', 0.75], ['G4', 0.25], ['G5', 1], ['E5', 1], ['C5', 1], ['B4', 1], ['A4', 2],
        ['F5', 0.75], ['F5', 0.25], ['E5', 1], ['C5', 1], ['D5', 1], ['C5', 3]];
      const beat = 0.36;
      let t = 0;
      for (const [note, len] of tune) { tone(n[note], t, len * beat * 0.95, 'triangle', 0.15); t += len * beat; }
    },
  }[name];
  if (n) n();
  lastSound = performance.now();
}

// Bluetooth headphones that power down after a few quiet seconds miss the
// start of the next sound, which for a short word is all of it. Inaudible
// signals don't keep every pair awake, so after 3 seconds without sound a
// soft chime plays first, then a pause, then the word. If the headphones eat
// the start of the chime, nothing is lost. Settings: off, or the gap from the
// chime to the word (0.5 to 2 s, default 1 s).
let lastSound = 0;
export function wakeGap() {
  const s = state.settings;
  if (s.wakeUp === false) return 0; // switched off in version 11
  return s.wakeGap === undefined ? 1000 : s.wakeGap;
}
async function wakeOutput(my) {
  const gap = wakeGap();
  if (!gap || !ctx) return;
  if (performance.now() - lastSound < 3000) return;
  note(`chime, then ${(gap / 1000).toFixed(1)} s before the word`);
  tone(784, 0, 0.35, 'sine', 0.12);
  tone(1047, 0.12, 0.45, 'sine', 0.1);
  await wait(gap);
  if (my === token) lastSound = performance.now();
}

// ---------- recordings ----------
// Decoded audio for a word or its sentence, found by findClip (this word's own
// recording, or the same text recorded in another week or on another device).
async function bufferFor(w, which) {
  const key = clipKey(w.id, which);
  if (buffers.has(key)) return buffers.get(key);
  if (!ctx) return null;
  const found = await findClip(w, which);
  if (!found) return null;
  const blob = clipBlob(found.rec);
  try {
    const buf = await ctx.decodeAudioData(await blob.arrayBuffer());
    const item = { buf, trim: found.rec.trim, gain: found.rec.gain || 1 };
    buffers.set(key, item);
    return item;
  } catch (e) {
    // Some iPads can't decode a recording made on another device in the engine;
    // the media player can still play it.
    note(`engine could not decode the ${which} recording (${e && e.name ? e.name : 'error'})`);
    return { blob, trim: found.rec.trim, gain: found.rec.gain || 1 };
  }
}

// After a new recording any cached copy may be out of date.
export function forgetAll() { buffers.clear(); }

function peakOf(buf, a, b) {
  const sr = buf.sampleRate;
  let p = 0;
  for (let c = 0; c < buf.numberOfChannels; c++) {
    const d = buf.getChannelData(c);
    const i1 = Math.min(d.length, Math.ceil(b * sr));
    for (let i = Math.max(0, Math.floor(a * sr)); i < i1; i++) { const v = Math.abs(d[i]); if (v > p) p = v; }
  }
  return p;
}
const dbfs = (p) => (p > 0 ? `${Math.round(20 * Math.log10(p))} dBFS` : 'silent');

// Plays a decoded recording. The trim and level are checked against the audio
// as this device decoded it, not trusted from the device that recorded it:
// a trim that lands on silence plays the whole clip, and the level is set
// from the peak measured here. Returns false if the recording holds no sound.
function playBuffer({ buf }) {
  const whole = peakOf(buf, 0, buf.duration);
  if (whole < 0.001) {
    note(`recording is silent (${buf.duration.toFixed(2)} s, peak ${dbfs(whole)})`);
    return Promise.resolve(false);
  }
  // Find the speech on this device: first and last 10 ms windows above a
  // threshold 22 dB under the peak, with a little room either side.
  const sr = buf.sampleRate;
  const d = buf.getChannelData(0);
  const win = Math.max(1, Math.floor(sr * 0.01));
  const thr = whole * 0.08;
  let first = -1;
  let last = -1;
  for (let i = 0; i < d.length; i += win) {
    let m = 0;
    for (let j = i; j < Math.min(i + win, d.length); j++) m = Math.max(m, Math.abs(d[j]));
    if (m > thr) { if (first < 0) first = i; last = i + win; }
  }
  const a = first < 0 ? 0 : Math.max(0, first / sr - 0.08);
  const b = last < 0 ? buf.duration : Math.min(buf.duration, last / sr + 0.18);
  const gain = Math.min(8, 0.89 / whole);
  note(`clip ${buf.duration.toFixed(2)} s, ${sr} Hz, peak ${dbfs(whole)}, playing ${a.toFixed(2)}–${b.toFixed(2)} s, +${Math.round(20 * Math.log10(gain))} dB`);
  return new Promise((res) => {
    const src = ctx.createBufferSource();
    const g = ctx.createGain();
    g.gain.value = gain;
    src.buffer = buf;
    src.connect(g).connect(ctx.destination);
    const t0 = ctx.currentTime;
    src.onended = () => {
      playing = playing.filter((n) => n !== src);
      note(`played ${(ctx.currentTime - t0).toFixed(2)} s`);
      res(true);
    };
    playing.push(src);
    src.start(0, a, Math.max(0.05, b - a));
  });
}

// ---------- the iPad's own voice ----------
let voices = [];
function loadVoices() { voices = 'speechSynthesis' in window ? speechSynthesis.getVoices() : []; }
if ('speechSynthesis' in window) { loadVoices(); speechSynthesis.onvoiceschanged = loadVoices; }

export function britishVoices() {
  loadVoices();
  const gb = voices.filter((v) => /en[-_]GB/i.test(v.lang));
  return gb.length ? gb : voices.filter((v) => /^en/i.test(v.lang));
}

function pickVoice() {
  const list = britishVoices();
  return list.find((v) => v.name === state.settings.voice)
    || list.find((v) => /premium|enhanced/i.test(v.name))
    || list[0];
}

// One attempt at speaking. Resolves 'started', 'error: …' or 'silent' (never began).
function speakOnce(text, rate, my) {
  return new Promise((res) => {
    const u = new SpeechSynthesisUtterance(text);
    const v = pickVoice();
    if (v) { u.voice = v; u.lang = v.lang; } else u.lang = 'en-GB';
    u.rate = rate;
    let began = false;
    let done = false;
    const finish = (r) => { if (!done) { done = true; res(r); } };
    u.onstart = () => { began = true; };
    u.onend = () => finish('started');
    u.onerror = (e) => finish(began ? 'started' : `error: ${e.error || 'unknown'}`);
    speaking = u; // keep a reference, or Safari can drop the utterance before it ends
    if (speechSynthesis.paused) speechSynthesis.resume();
    speechSynthesis.speak(u);
    // Never began within 1.5 s: Safari dropped it. Otherwise allow time to finish
    // (some iPads never fire onend).
    setTimeout(() => { if (!began && my === token) finish('silent'); }, 1500);
    setTimeout(() => finish(began ? 'started' : 'silent'), 2500 + text.length * 180);
  });
}

export async function speak(text, rate = state.settings.rate || 0.85) {
  if (!('speechSynthesis' in window) || !text) return;
  const my = token;
  const since = performance.now() - cancelledAt;
  if (since < 300) await wait(300 - since);
  let r = await speakOnce(text, rate, my);
  note(`voice "${text.slice(0, 20)}": ${r}`);
  if (r !== 'started' && my === token) {
    // Safari lost it: clear the queue, wait, and try once more.
    speechSynthesis.cancel();
    await wait(350);
    if (my !== token) return;
    r = await speakOnce(text, rate, my);
    note(`voice retry: ${r}`);
  }
}

// Say one part of a word: your recording if there is one, else the iPad voice.
async function part(w, which) {
  const item = await bufferFor(w, which);
  if (item && item.buf) {
    note(`${which}: your recording (engine)`);
    if (await playBuffer(item)) return;
    note(`${which}: using the device voice instead`);
    return speak(which === 'word' ? w.word : w.sentence, which === 'word' ? 0.75 : undefined);
  }
  if (item && item.blob) { note(`${which}: your recording (media player)`); return playMedia(item); }
  note(`${which}: no recording, device voice`);
  return speak(which === 'word' ? w.word : w.sentence, which === 'word' ? 0.75 : undefined);
}

// Recordings the audio engine can't decode play through an ordinary media
// player instead. iPadOS only lets a media player start from a tap, so one
// player is unlocked on the first tap (see gestureUnlock) and reused.
let clipEl = null;
function unlockClipPlayer() {
  if (clipEl) return;
  clipEl = document.createElement('audio');
  clipEl.setAttribute('playsinline', '');
  clipEl.src = URL.createObjectURL(silentWav());
  clipEl.play().then(() => clipEl.pause(), () => {});
}

function playMedia({ blob, trim, gain }) {
  return new Promise((res) => {
    if (!clipEl) return res();
    const url = URL.createObjectURL(blob);
    const [a, b] = trim || [0, 0];
    let ended = false;
    const end = () => {
      if (ended) return;
      ended = true;
      clipEl.pause();
      clipEl.ontimeupdate = clipEl.onended = clipEl.onerror = null;
      playing = playing.filter((n) => n !== handle);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      res();
    };
    const handle = { stop: end };
    playing.push(handle);
    clipEl.src = url;
    clipEl.volume = Math.min(1, gain || 1);
    clipEl.onloadedmetadata = () => { try { clipEl.currentTime = a; } catch { /* ignore */ } };
    clipEl.ontimeupdate = () => { if (b && clipEl.currentTime >= b) end(); };
    clipEl.onended = end;
    clipEl.onerror = () => { note('media player could not play the recording'); end(); };
    clipEl.play().catch((e) => { note(`media player blocked (${e.name})`); end(); });
    setTimeout(end, 15000);
  });
}

// Plays a word's recording through the media player instead of the engine,
// for comparison in the sound check.
export async function traceMedia(w) {
  stop();
  trace = [];
  const found = await findClip(w, 'word');
  if (!found) return 'No recording for this word.';
  const blob = clipBlob(found.rec);
  note(`recording ${(blob.size / 1024).toFixed(0)} KB, ${blob.type || 'unknown type'}`);
  const t0 = performance.now();
  await playMedia({ blob, trim: null, gain: 1 });
  note(`media player ran for ${((performance.now() - t0) / 1000).toFixed(2)} s`);
  return trace.join(' → ');
}

// Runs exactly what "Hear it" does and reports each step.
export async function traceWord(w) {
  trace = [];
  note(`engine ${ctx ? ctx.state : 'not started'}, silent player ${keepAlive ? (keepAlive.paused ? 'paused' : 'playing') : 'not started'}, engine keep-alive ${hum ? 'on' : 'off'}`);
  await sayWord(w, 'look');
  return trace.join(' → ');
}

// order: 'look' = word, sentence. 'test' = word, sentence, word (like a teacher).
export async function sayWord(w, order = 'look') {
  stop();
  unlock();
  const my = token;
  const steps = order === 'test' ? ['word', 'sentence', 'word'] : order === 'word' ? ['word'] : ['word', 'sentence'];
  await wakeOutput(my);
  for (let i = 0; i < steps.length; i++) {
    if (my !== token) return;
    if (steps[i] === 'sentence' && !w.sentence) continue;
    await part(w, steps[i]);
    lastSound = performance.now();
    if (my !== token) return;
    if (i < steps.length - 1) await wait(450);
  }
}

// null, 'own' (recorded for this word) or 'matched' (same text, another week or device).
export async function clipSource(w, which) {
  const found = await findClip(w, which);
  if (!found) return null;
  return found.key === clipKey(w.id, which) ? 'own' : 'matched';
}

// Play a stored recording by its storage key (for unlinked recordings).
export async function playKey(key) {
  stop();
  unlock();
  const rec = await getClip(key);
  if (!rec || !ctx) return;
  try {
    const buf = await ctx.decodeAudioData(await clipBlob(rec).arrayBuffer());
    await playBuffer({ buf, trim: rec.trim, gain: rec.gain || 1 });
  } catch { /* unreadable */ }
}

export async function playClip(w, which) {
  stop();
  unlock();
  const item = await bufferFor(w, which);
  if (item) await playBuffer(item);
}

// ---------- recorder ----------
let rec, chunks, stream;

export async function startRecording() {
  unlock();
  if (!stream || !stream.active) {
    stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false },
    });
  }
  const type = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm'].find((t) => window.MediaRecorder && MediaRecorder.isTypeSupported(t));
  rec = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
  chunks = [];
  rec.ondataavailable = (e) => e.data.size && chunks.push(e.data);
  rec.start();
}

// Stops, trims silence at both ends, normalises to -1 dBFS peak, saves.
export async function stopRecording(w, which) {
  if (!rec) return null;
  const done = new Promise((r) => { rec.onstop = r; });
  rec.stop();
  await done;
  const blob = new Blob(chunks, { type: rec.mimeType || 'audio/mp4' });
  rec = null;
  const info = await analyse(blob);
  await saveClip(w, which, blob, { trim: info.trim, gain: info.gain });
  forgetAll();
  return info;
}

export const isRecording = () => !!rec;

// Close the microphone when leaving the recording screen.
export function releaseMic() {
  if (rec) { try { rec.stop(); } catch { /* ignore */ } rec = null; }
  if (stream) { stream.getTracks().forEach((t) => t.stop()); stream = null; }
}

async function analyse(blob) {
  try {
    const buf = await ctx.decodeAudioData(await blob.arrayBuffer());
    const d = buf.getChannelData(0);
    const win = Math.max(1, Math.floor(buf.sampleRate * 0.01));
    let peak = 0;
    const rms = [];
    for (let i = 0; i < d.length; i += win) {
      let s = 0;
      for (let j = i; j < Math.min(i + win, d.length); j++) { s += d[j] * d[j]; peak = Math.max(peak, Math.abs(d[j])); }
      rms.push(Math.sqrt(s / win));
    }
    const top = Math.max(...rms);
    const thr = Math.max(top * 0.08, 0.004);
    const first = rms.findIndex((v) => v > thr);
    let last = rms.length - 1;
    while (last > 0 && rms[last] <= thr) last--;
    const a = Math.max(0, first * 0.01 - 0.08);
    const b = Math.min(buf.duration, (last + 1) * 0.01 + 0.18);
    return { trim: first < 0 ? [0, buf.duration] : [a, b], gain: peak > 0 ? Math.min(6, 0.89 / peak) : 1, length: b - a };
  } catch {
    return { trim: null, gain: 1, length: 0 };
  }
}
