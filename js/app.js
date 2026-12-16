// Word Pets: screens and game rules.
import {
  load, save, state, week, words, wordStat, weekStats, startWeek, tickPet, addCoins,
  persist, makePack, makeBackup, readPack, ukDate, localDate, clipKey, delClip, defaultTasks, clipCount,
  orphanClips, assignClip,
} from './store.js';
import * as snd from './sound.js';
import * as sync from './sync.js';
import { PETS, WEARABLES, FOOD, ITEMS, petSVG, itemSVG, COIN } from './art.js';
import { THEMES, currentTheme, activeSeasons, applyTheme, seasonLine, daysToBirthday } from './seasons.js';

// Shown in Grown-ups, Settings, so we can tell which version a device is running.
// Keep in step with VERSION in sw.js.
const APP_VERSION = 14;

// Keep the last few errors for the sound check report (this device only).
const errorLog = [];
const logError = (msg) => { errorLog.push(String(msg).slice(0, 160)); if (errorLog.length > 5) errorLog.shift(); };
window.addEventListener('error', (e) => logError(e.message));
window.addEventListener('unhandledrejection', (e) => logError(e.reason && (e.reason.message || e.reason)));

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const app = $('#app');
const layer = $('#layer');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const shuffle = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((p) => p[1]);
const norm = (s) => s.trim().toLowerCase();

const ICON = {
  back: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M20 6 L9 16 L20 26" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  speaker: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 12 h6 l8 -7 v22 l-8 -7 h-6 z" fill="currentColor"/><path d="M22 11 q4 5 0 10 M25 7 q8 9 0 18" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
  eye: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M3 16 q13 -14 26 0 q-13 14 -26 0z" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="16" cy="16" r="4" fill="currentColor"/><path d="M5 27 L27 5" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
  pencil: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M12 52 L16 38 L44 10 L54 20 L26 48 Z" fill="#ffc93c" stroke="#2b2340" stroke-width="4" stroke-linejoin="round"/><path d="M12 52 L16 38 L26 48 Z" fill="#f7d9b0" stroke="#2b2340" stroke-width="4" stroke-linejoin="round"/><path d="M44 10 L54 20 L58 16 Q60 12 56 8 L52 6 Q48 4 46 8 Z" fill="#ff9ec4" stroke="#2b2340" stroke-width="4" stroke-linejoin="round"/></svg>',
  star: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 6 L39 23 L58 24 L43 36 L48 55 L32 45 L16 55 L21 36 L6 24 L25 23 Z" fill="#fff" stroke="#2b2340" stroke-width="4" stroke-linejoin="round"/></svg>',
  book: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 16 Q20 8 6 12 V52 Q20 48 32 56 Q44 48 58 52 V12 Q44 8 32 16 Z" fill="#fff" stroke="#2b2340" stroke-width="4" stroke-linejoin="round"/><path d="M32 16 V56 M12 22 q8 -2 14 2 M12 32 q8 -2 14 2 M38 24 q6 -4 14 -2 M38 34 q6 -4 14 -2" fill="none" stroke="#2b2340" stroke-width="3" stroke-linecap="round"/></svg>',
  bag: '<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M10 22 H54 L50 56 H14 Z" fill="#ff7a59" stroke="#2b2340" stroke-width="4" stroke-linejoin="round"/><path d="M22 26 V18 Q22 8 32 8 Q42 8 42 18 V26" fill="none" stroke="#2b2340" stroke-width="4" stroke-linecap="round"/></svg>',
  tick: '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21" fill="#2fa84f" stroke="#2b2340" stroke-width="3"/><path d="M14 25 L21 32 L35 17" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  todo: '<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21" fill="#fff" stroke="#2b2340" stroke-width="3" stroke-dasharray="6 5"/></svg>',
  mic: '<svg viewBox="0 0 32 32" aria-hidden="true"><rect x="11" y="3" width="10" height="17" rx="5" fill="currentColor"/><path d="M6 15 q0 9 10 9 q10 0 10 -9 M16 24 v5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>',
  play: '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M9 5 L26 16 L9 27 Z" fill="currentColor"/></svg>',
};

let keyHandler = null;
document.addEventListener('keydown', (e) => {
  if (!keyHandler || e.target.closest('input, textarea, select')) return;
  if (e.key === 'Backspace') { e.preventDefault(); keyHandler('del'); }
  else if (e.key === 'Enter') { e.preventDefault(); keyHandler('enter'); }
  else if (/^[a-z]$/i.test(e.key)) keyHandler(e.key.toLowerCase());
});
// Safari treats only these as a tap that may start sound (not pointerdown).
['touchend', 'click', 'keydown'].forEach((t) => document.addEventListener(t, () => snd.gestureUnlock(), { capture: true, passive: true }));

let screen = null; // the screen showing now, so sync knows when it may redraw

function go(fn, ...args) {
  snd.stop();
  snd.releaseMic();
  keyHandler = null;
  layer.innerHTML = '';
  screen = fn;
  fn(...args);
  window.scrollTo(0, 0);
  if (fn === home) syncSoon();
}

// ---------- small shared pieces ----------
const coinsHTML = () => `<span class="coins" id="coins">${COIN}<span>${state.coins}</span></span>`;
function refreshCoins() { const c = $('#coins span'); if (c) c.textContent = state.coins; }

function toast(msg, ms = 2600) {
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = msg;
  document.body.append(t);
  setTimeout(() => t.remove(), ms);
}

function confetti(n = 40) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const cols = ['#ff7a59', '#ffc93c', '#e8476b', '#7b6cf6', '#4fb3e8', '#2fa84f'];
  for (let i = 0; i < n; i++) {
    const c = document.createElement('i');
    c.className = 'confetti';
    c.style.left = Math.random() * 100 + 'vw';
    c.style.top = -20 - Math.random() * 80 + 'px';
    c.style.background = pick(cols);
    c.style.setProperty('--dx', (Math.random() * 160 - 80) + 'px');
    c.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg');
    c.style.animationDelay = Math.random() * 0.3 + 's';
    document.body.append(c);
    setTimeout(() => c.remove(), 2200);
  }
}

function hop() {
  const p = $('.pet-body');
  if (!p) return;
  p.classList.remove('hop');
  void p.getBoundingClientRect();
  p.classList.add('hop');
}

function earn(n) {
  if (!n) return;
  addCoins(n);
  refreshCoins();
  snd.sfx('coin');
}

const petMood = () => (state.pet && Math.min(state.pet.food, state.pet.drink) < 25 ? 'sleepy' : 'happy');
const childName = () => state.child.name.trim();

function highlight(word) {
  const pats = (week().pattern || '').split(',').map(norm).filter(Boolean);
  const lw = word.toLowerCase();
  const mark = new Array(word.length).fill(false);
  for (const p of pats) {
    let i = lw.indexOf(p);
    while (i >= 0) { for (let k = i; k < i + p.length; k++) mark[k] = true; i = lw.indexOf(p, i + 1); }
  }
  let out = '';
  let open = false;
  [...word].forEach((ch, i) => {
    if (mark[i] && !open) { out += '<span class="pat">'; open = true; }
    if (!mark[i] && open) { out += '</span>'; open = false; }
    out += esc(ch);
  });
  return out + (open ? '</span>' : '');
}

// Which letters match, using the fewest changes between the two spellings.
function align(t, w) {
  const n = t.length;
  const m = w.length;
  const d = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (t[i - 1] === w[j - 1] ? 0 : 1));
  }
  const tOk = Array(n).fill(false);
  const wOk = Array(m).fill(false);
  let i = n; let j = m;
  while (i > 0 && j > 0) {
    if (t[i - 1] === w[j - 1] && d[i][j] === d[i - 1][j - 1]) { tOk[i - 1] = wOk[j - 1] = true; i--; j--; }
    else if (d[i][j] === d[i - 1][j - 1] + 1) { i--; j--; }
    else if (d[i][j] === d[i - 1][j] + 1) i--;
    else j--;
  }
  return { tOk, wOk, matches: tOk.filter(Boolean).length };
}

function diffHTML(typed, word) {
  const { tOk, wOk } = align(norm(typed), norm(word));
  const you = [...norm(typed)].map((c, i) => `<span class="${tOk[i] ? 'ok' : 'bad'}">${esc(c)}</span>`).join('') || '<span class="bad">?</span>';
  const right = [...word.trim()].map((c, i) => `<span class="${wOk[i] ? 'ok' : 'gap'}">${esc(c)}</span>`).join('');
  return `<div class="check"><div class="lbl">You wrote</div><div class="letters">${you}</div>
    <div class="lbl">The word is</div><div class="letters">${right}</div></div>`;
}

// ---------- on-screen keyboard ----------
const KEY_ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];

function keyboardHTML() {
  const rows = KEY_ROWS;
  return `<div class="keys" id="keys">${rows.map((r, i) => `<div class="krow">${[...r].map((k) => `<button class="key" data-k="${k}">${k}</button>`).join('')}${i === rows.length - 1 ? '<button class="key del" data-k="del" aria-label="Rub out">rub out</button>' : ''}</div>`).join('')}</div>`;
}

// Wires up typing; returns a getter for the current answer.
function typing(onEnter, max = 16) {
  let typed = '';
  const draw = () => {
    const a = $('#ans');
    if (!a) return;
    a.innerHTML = [...typed].map((c) => `<span>${esc(c)}</span>`).join('') + '<span class="caret">&nbsp;</span>';
    const done = $('#done');
    if (done) done.disabled = !typed;
  };
  const press = (k) => {
    if (k === 'enter') { if (typed) onEnter(typed); return; }
    if (k === 'del') typed = typed.slice(0, -1);
    else if (typed.length < max) typed += k;
    snd.sfx('key');
    draw();
  };
  $('#keys').addEventListener('click', (e) => {
    const b = e.target.closest('.key');
    if (b) press(b.dataset.k);
  });
  keyHandler = (k) => {
    press(k);
    const b = $(`.key[data-k="${k}"]`);
    if (b) { b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 120); }
  };
  draw();
  return () => typed;
}

// ---------- overlay sheet ----------
function sheet(html, bind) {
  layer.innerHTML = `<div class="sheet-bg"><div class="sheet" role="dialog" aria-modal="true">${html}</div></div>`;
  const close = () => { layer.innerHTML = ''; };
  $('.sheet-bg', layer).addEventListener('click', (e) => { if (e.target.classList.contains('sheet-bg')) close(); });
  bind && bind($('.sheet', layer), close);
  return close;
}

// Grown-up check: a times-table question a six-year-old will not know yet.
function gate(why, then) {
  const a = 6 + Math.floor(Math.random() * 4);
  const b = 6 + Math.floor(Math.random() * 4);
  let typed = '';
  sheet(`<h2>Grown-ups only</h2><p class="hint">${esc(why)}</p>
    <div class="gate-q">${a} × ${b} =</div><div class="gate-a" id="ga"></div>
    <div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => `<button class="key" data-n="${n}">${n}</button>`).join('')}
      <button class="key del" data-n="del">⌫</button><button class="key" data-n="0">0</button><button class="key" data-n="ok" style="background:#2fa84f;color:#fff">OK</button></div>
    <button class="btn small" id="gx">Cancel</button>`, (el, close) => {
    $('#gx', el).onclick = close;
    $('.pad', el).addEventListener('click', (e) => {
      const n = e.target.closest('.key')?.dataset.n;
      if (!n) return;
      if (n === 'del') typed = typed.slice(0, -1);
      else if (n === 'ok') {
        if (Number(typed) === a * b) { close(); then(); return; }
        typed = '';
        toast('Not quite. Try again.');
      } else if (typed.length < 3) typed += n;
      $('#ga', el).textContent = typed;
    });
  });
}

// Layout for activities: back, title, coins; pet buddy beside a panel.
function playScreen(title, line, panel) {
  app.innerHTML = `<div class="bar"><button class="btn small round" id="back" aria-label="Back home">${ICON.back}</button>
    <h1>${esc(title)}</h1>${coinsHTML()}</div>
    <div class="play"><div class="buddy"><div class="bubble" id="say">${esc(line)}</div>
    ${petSVG(state.pet.type, state.pet.outfit, 'happy')}</div>
    <section class="panel">${panel}</section></div>`;
  $('#back').onclick = () => go(home);
}
const say = (t) => { const b = $('#say'); if (b) b.textContent = t; };

const CHEER = ['Brilliant!', 'You did it!', 'Amazing spelling!', 'Super star!', 'Wow, well done!', 'Perfect!'];
const TRY = ['Good try!', 'So close!', 'Nearly there!', 'Let\'s look again.'];
const BUDDY = ['You can do it!', 'I\'m listening!', 'Take your time.', 'Sound it out.', 'Let\'s do this together!'];

// ======================================================================
// Welcome: name, choose a pet, name the pet
// ======================================================================
function welcome(step = 'name', chosen = 'rabbit') {
  setTimeout(() => {
    if (!$('#grown')) app.insertAdjacentHTML('beforeend', '<button class="corner" id="grown">Grown-ups</button>');
    $('#grown').onclick = () => gate('Answer this to open the grown-ups area.', () => go(parent));
  });
  if (step === 'name') {
    app.innerHTML = `<div class="welcome"><section class="panel">
      <h1>Hello!</h1><p class="hint">What's your name?</p>
      <input class="name-in" id="nm" autocomplete="off" autocapitalize="words" spellcheck="false" value="${esc(state.child.name)}" maxlength="20">
      <button class="btn go" id="next">Next</button></section></div>`;
    $('#next').onclick = () => { state.child.name = $('#nm').value.trim(); save(); go(welcome, 'pet'); };
    return;
  }
  if (step === 'pet') {
    app.innerHTML = `<div class="welcome"><section class="panel">
      <h1>Choose a pet${childName() ? ', ' + esc(childName()) : ''}!</h1>
      <p class="hint">You'll look after your pet by practising your spellings.</p>
      <div class="pick">${Object.entries(PETS).map(([k, p]) => `<button class="card" data-p="${k}">${petSVG(k)}${esc(p.name)}</button>`).join('')}</div>
      </section></div>`;
    $$('.pick .card').forEach((b) => { b.onclick = () => { snd.sfx('right'); go(welcome, 'petname', b.dataset.p); }; });
    return;
  }
  const names = { rabbit: ['Bramble', 'Clover', 'Thumper', 'Daisy'], cat: ['Ginger', 'Biscuit', 'Marmalade', 'Pip'], giraffe: ['Sunny', 'Twiga', 'Patch', 'Noodle'] }[chosen];
  app.innerHTML = `<div class="welcome"><section class="panel">
    <div style="width:min(60vw,260px)">${petSVG(chosen)}</div>
    <h1>What will you call your ${PETS[chosen].name.toLowerCase()}?</h1>
    <input class="name-in" id="pn" autocomplete="off" autocapitalize="words" spellcheck="false" maxlength="16">
    <div class="chips">${names.map((n) => `<button class="tab" data-n="${n}">${n}</button>`).join('')}</div>
    <div class="row"><button class="btn" id="bk">${ICON.back} Back</button><button class="btn go" id="ok">Let's go!</button></div>
    </section></div>`;
  $$('.chips .tab').forEach((b) => { b.onclick = () => { $('#pn').value = b.dataset.n; }; });
  $('#bk').onclick = () => go(welcome, 'pet');
  $('#ok').onclick = () => {
    const name = $('#pn').value.trim() || names[0];
    const keepOutfit = state.pet ? state.pet.outfit : {};
    const food = state.pet ? state.pet.food : 70;
    const drink = state.pet ? state.pet.drink : 70;
    if (!state.pet) state.coins += 10; // a starter gift
    state.pet = { type: chosen, name, outfit: keepOutfit, food, drink, at: Date.now() };
    save();
    snd.sfx('cheer');
    confetti();
    go(home);
  };
}

// ======================================================================
// Home
// ======================================================================
function petLine() {
  const p = state.pet;
  const n = childName();
  if (!words().length) return 'Ask a grown-up to add this week\'s words!';
  if (p.food < 25) return 'I\'m a bit hungry. Can I have a snack?';
  if (p.drink < 25) return 'I\'m thirsty! Can I have a drink?';
  const t = theme();
  const stamp = `${t}-${new Date().getFullYear()}`;
  if (seasonalItems().length && state.seenSeason !== stamp) {
    state.seenSeason = stamp;
    save();
    return `The ${THEMES[t].name} shop is open! Let's have a look!`;
  }
  if (Math.random() < (t === 'birthday' ? 0.6 : 0.35)) return pick(seasonLine(t, p.name, childName(), state.settings.birthday));
  const hat = p.outfit.hat && WEARABLES[p.outfit.hat];
  return pick([
    'Let\'s practise our words!',
    'Shall we do a quiz?',
    n ? `You're a star, ${n}!` : 'You\'re a star!',
    'I love spelling with you!',
    hat ? `Do you like my ${hat.name.toLowerCase()}?` : 'I\'d love a hat from the shop!',
    `This week: ${week().label || 'new words'}!`,
  ]);
}

function home() {
  tickPet();
  const p = state.pet;
  const have = words().length > 0;
  const todo = week().tasks.filter((t) => !t.done).length;
  const meter = (v) => `<span class="meter"><i class="${v < 25 ? 'low' : ''}" style="width:${Math.max(4, v)}%"></i></span>`;
  app.innerHTML = `<div class="bar"><h1>${childName() ? `Hi, ${esc(childName())}!` : 'Word Pets'}</h1>${coinsHTML()}</div>
    <div class="home">
      <div class="stage">
        <div class="bubble" id="say">${esc(petLine())}</div>
        <button class="petbtn" id="pat" aria-label="Pat ${esc(p.name)}">${petSVG(p.type, p.outfit, petMood())}</button>
        <div class="petname">${esc(p.name)}</div>
        <div class="needs">
          <button class="need" id="feed" aria-label="Feed ${esc(p.name)}">${itemSVG('carrot')}${meter(p.food)}</button>
          <button class="need" id="drink" aria-label="Give ${esc(p.name)} a drink">${itemSVG('water')}${meter(p.drink)}</button>
        </div>
      </div>
      <div class="menu">
        <button class="btn go wide" id="practise" ${have ? '' : 'disabled'}>${ICON.pencil} Practise</button>
        <button class="btn sun" id="quiz" ${have ? '' : 'disabled'}>${ICON.star} Quiz</button>
        <button class="btn blue" id="writing">${ICON.book} Writing${todo ? ` (${todo})` : ''}</button>
        <button class="btn" id="shop">${ICON.bag} Shop</button>
        <button class="btn" id="dress">${itemSVG('partyhat')} Dress up</button>
      </div>
    </div>
    <button class="corner" id="grown">Grown-ups</button>`;
  $('#pat').onclick = () => { hop(); snd.sfx('right'); say(petLine()); };
  $('#feed').onclick = () => cupboard('food');
  $('#drink').onclick = () => cupboard('drink');
  $('#practise').onclick = () => go(practise);
  $('#quiz').onclick = () => go(quizIntro);
  $('#writing').onclick = () => go(writing);
  $('#shop').onclick = () => go(shop);
  $('#dress').onclick = () => go(dressUp);
  $('#grown').onclick = () => gate('Answer this to open the grown-ups area.', () => go(parent));
  birthdaySurprise();
}

// On the birthday itself, once a year: a song, confetti and presents from the pet.
function birthdaySurprise() {
  const year = new Date().getFullYear();
  if (daysToBirthday(state.settings.birthday) !== 0 || state.birthdayGift === year) return;
  state.birthdayGift = year;
  state.owned.bdaycrown = true;
  state.cupboard.bdaycake = (state.cupboard.bdaycake || 0) + 1;
  state.coins += 25;
  save();
  refreshCoins();
  const n = childName();
  setTimeout(() => {
    sheet(`<h2>Happy birthday${n ? `, ${esc(n)}` : ''}!</h2>
      <div style="width:min(60vw,220px)">${petSVG(state.pet.type, { ...state.pet.outfit, hat: 'bdaycrown' })}</div>
      <p class="hint">${esc(state.pet.name)} has some presents for you:</p>
      <div class="row"><div class="card" style="min-height:0">${itemSVG('bdaycrown')}Birthday crown</div>
      <div class="card" style="min-height:0">${itemSVG('bdaycake')}Birthday cake</div>
      <div class="card" style="min-height:0">${COIN.replace('class="coin"', 'class="item"')}25 coins</div></div>
      <button class="btn go" id="yay">Thank you!</button>`, (el, close) => {
      $('#yay', el).onclick = () => { state.pet.outfit.hat = 'bdaycrown'; save(); close(); home(); hop(); };
    });
    snd.sfx('birthday');
    confetti(90);
  }, 600);
}

function cupboard(kind) {
  const have = Object.entries(state.cupboard).filter(([id, n]) => n > 0 && FOOD[id] && FOOD[id].kind === kind);
  const what = kind === 'food' ? 'food' : 'drinks';
  sheet(have.length
    ? `<h2>${kind === 'food' ? 'Snack time' : 'Drink time'}</h2><p class="hint">Tap something to give it to ${esc(state.pet.name)}.</p>
       <div class="grid">${have.map(([id, n]) => `<button class="card" data-id="${id}">${itemSVG(id)}${esc(FOOD[id].name)}<span class="tag">You have ${n}</span></button>`).join('')}</div>
       <button class="btn small" id="cx">Close</button>`
    : `<h2>No ${what} left</h2><p class="hint">Earn coins with your spellings, then buy ${what} in the shop.</p>
       <div class="row"><button class="btn small" id="cx">Close</button><button class="btn go small" id="toshop">${ICON.bag} Shop</button></div>`,
  (el, close) => {
    $('#cx', el).onclick = close;
    const ts = $('#toshop', el);
    if (ts) ts.onclick = () => go(shop, 'food');
    $$('.card', el).forEach((b) => {
      b.onclick = () => {
        const id = b.dataset.id;
        const from = b.querySelector('svg').getBoundingClientRect();
        close();
        feed(id, from);
      };
    });
  });
}

function feed(id, from) {
  const it = FOOD[id];
  state.cupboard[id]--;
  const p = state.pet;
  if (it.kind === 'food') p.food = Math.min(100, p.food + 30);
  else p.drink = Math.min(100, p.drink + 35);
  save();
  const target = $('#pat').getBoundingClientRect();
  const f = document.createElement('div');
  f.className = 'flying';
  f.innerHTML = itemSVG(id);
  f.style.left = from.left + 'px';
  f.style.top = from.top + 'px';
  document.body.append(f);
  requestAnimationFrame(() => {
    f.style.transform = `translate(${target.left + target.width / 2 - from.left - 45}px, ${target.top + target.height * 0.35 - from.top - 45}px) scale(.5)`;
    f.style.opacity = '0';
  });
  setTimeout(() => {
    f.remove();
    snd.sfx(it.kind === 'food' ? 'munch' : 'slurp');
    home();
    hop();
    say(pick(['Yum! Thank you!', 'Delicious!', 'That was lovely!', 'Mmm, my favourite!']));
  }, 750);
}

// ======================================================================
// Practise: look, say, cover, write, check. Five words at a time,
// the trickiest first.
// ======================================================================
let ps;

function practise() {
  const list = words();
  if (!list.length) return go(home);
  const ranked = list
    .map((w) => { const s = wordStat(w.id); return { w, score: s.tries ? s.right / s.tries : -1, r: Math.random() }; })
    .sort((a, b) => a.score - b.score || a.r - b.r)
    .slice(0, 5)
    .map((x) => x.w);
  ps = { queue: shuffle(ranked), i: 0, marks: [], earned: 0, attempt: 1 };
  look();
}

const dots = (n, i, marks) => `<div class="steps" aria-label="Word ${i + 1} of ${n}">${Array.from({ length: n }, (_, k) => `<i class="${marks[k] || (k === i ? 'on' : '')}"></i>`).join('')}</div>`;

function look() {
  const w = ps.queue[ps.i];
  playScreen('Practise', ps.attempt > 1 ? 'Look carefully this time!' : pick(BUDDY), `
    ${dots(ps.queue.length, ps.i, ps.marks)}
    <p class="hint"><b>Look</b> at the word. <b>Say</b> it out loud.</p>
    <div class="big">${highlight(w.word)}</div>
    <div class="row"><button class="btn" id="hear">${ICON.speaker} Hear it</button>
    <button class="btn go" id="hide">${ICON.eye} Hide it</button></div>`);
  $('#hear').onclick = () => snd.sayWord(w, 'look');
  $('#hide').onclick = () => { snd.sfx('whoosh'); write(); };
  snd.sayWord(w, 'look');
}

function write() {
  const w = ps.queue[ps.i];
  playScreen('Practise', 'Now write it from memory!', `
    ${dots(ps.queue.length, ps.i, ps.marks)}
    <p class="hint">The word is hidden. Now <b>write</b> it!</p>
    <div class="answer" id="ans"></div>
    <div class="row"><button class="btn small" id="hear">${ICON.speaker} Hear it</button>
    <button class="btn small" id="peek">Peek</button>
    <button class="btn ok" id="done" disabled>Check</button></div>
    ${keyboardHTML()}`);
  const get = typing(() => check(get()));
  $('#hear').onclick = () => snd.sayWord(w, 'word');
  $('#peek').onclick = () => { snd.stop(); look(); };
  $('#done').onclick = () => check(get());
}

function check(typed) {
  const w = ps.queue[ps.i];
  keyHandler = null;
  const ok = norm(typed) === norm(w.word);
  const s = wordStat(w.id);
  s.tries++;
  if (ok) s.right++;
  const coins = ok ? (ps.attempt === 1 ? 3 : 2) : 1;
  ps.earned += coins;
  save();
  const { matches } = align(norm(typed), norm(w.word));
  const last = ps.i === ps.queue.length - 1;
  playScreen('Practise', ok ? pick(CHEER) : pick(TRY), `
    ${dots(ps.queue.length, ps.i, ps.marks)}
    <div class="verdict">${ok ? 'You spelt it right!' : matches ? `${matches} letter${matches === 1 ? '' : 's'} right. Nearly there!` : 'Good try! Let\'s look again.'}</div>
    ${ok ? `<div class="letters">${[...w.word].map((c) => `<span class="ok">${esc(c)}</span>`).join('')}</div>` : diffHTML(typed, w.word)}
    <div class="reward">+${coins} ${COIN}</div>
    <div class="row">${ok ? '' : '<button class="btn" id="again">Have another go</button>'}
    <button class="btn go" id="next">${last ? 'Finish' : 'Next word'}</button></div>`);
  earn(coins);
  if (ok) { snd.sfx('right'); confetti(30); hop(); } else snd.sfx('close');
  const again = $('#again');
  if (again) again.onclick = () => { ps.attempt++; look(); };
  $('#next').onclick = () => {
    ps.marks[ps.i] = ok ? 'good' : 'try';
    ps.attempt = 1;
    ps.i++;
    if (ps.i < ps.queue.length) look(); else practiseDone();
  };
}

function practiseDone() {
  const good = ps.marks.filter((m) => m === 'good').length;
  playScreen('Practise', 'That was fun!', `
    <div class="verdict">You practised ${ps.queue.length} words!</div>
    ${dots(ps.queue.length, -1, ps.marks)}
    <p class="hint">${good} spelt right. You earned <b>${ps.earned}</b> coins.</p>
    <div class="row"><button class="btn" id="home">Home</button><button class="btn go" id="more">5 more words</button></div>`);
  snd.sfx('cheer');
  confetti();
  $('#home').onclick = () => go(home);
  $('#more').onclick = () => go(practise);
}

// ======================================================================
// Quiz: hear each word, spell it. Target is last score plus one.
// ======================================================================
let qz;

function lastQuiz() {
  const mine = weekStats().quizzes;
  if (mine.length) return mine[mine.length - 1];
  const idx = state.weeks.findIndex((w) => w.id === state.current);
  for (let i = idx - 1; i >= 0; i--) {
    const q = (state.stats[state.weeks[i].id] || { quizzes: [] }).quizzes;
    if (q.length) return q[q.length - 1];
  }
  return null;
}

function quizIntro() {
  const list = words();
  if (!list.length) return go(home);
  const last = lastQuiz();
  const total = list.length;
  const lastScaled = last ? Math.round((last.score / last.total) * total) : null;
  const target = last ? Math.min(total, lastScaled + 1) : null;
  qz = { list: shuffle(list), i: 0, answers: [], target, last: lastScaled };
  playScreen('Quiz', 'I\'ll be cheering for you!', `
    <div class="verdict">Quiz time!</div>
    <p class="hint">Listen to each word, then spell it.</p>
    ${last ? `<p class="hint">Last time you got <b>${lastScaled}</b>. Let's try for <b>${target}</b>!</p>` : '<p class="hint">Let\'s see how many you know!</p>'}
    <button class="btn go" id="start">${ICON.star} Start</button>`);
  $('#start').onclick = quizWord;
}

function quizWord() {
  const w = qz.list[qz.i];
  const marks = qz.answers.map((a) => (a.ok ? 'good' : 'try'));
  playScreen('Quiz', pick(BUDDY), `
    ${dots(qz.list.length, qz.i, marks)}
    <p class="hint">Word ${qz.i + 1} of ${qz.list.length}. <b>Listen</b>, then spell it.</p>
    <button class="btn sun" id="hear">${ICON.speaker} Hear it again</button>
    <div class="answer" id="ans"></div>
    <button class="btn ok" id="done" disabled>Check</button>
    ${keyboardHTML()}`);
  const get = typing(() => quizCheck(get()));
  $('#hear').onclick = () => snd.sayWord(w, 'test');
  $('#done').onclick = () => quizCheck(get());
  setTimeout(() => snd.sayWord(w, 'test'), 250);
}

function quizCheck(typed) {
  const w = qz.list[qz.i];
  keyHandler = null;
  snd.stop();
  const ok = norm(typed) === norm(w.word);
  qz.answers.push({ id: w.id, word: w.word, typed: norm(typed), ok });
  const s = wordStat(w.id);
  s.tries++;
  if (ok) s.right++;
  save();
  const next = () => { qz.i++; if (qz.i < qz.list.length) quizWord(); else quizEnd(); };
  const marks = qz.answers.map((a) => (a.ok ? 'good' : 'try'));
  playScreen('Quiz', ok ? pick(CHEER) : 'Now you know it!', `
    ${dots(qz.list.length, qz.i, marks)}
    <div class="verdict">${ok ? 'Yes!' : 'Nearly! Here\'s how it\'s spelt:'}</div>
    ${ok ? `<div class="letters">${[...w.word].map((c) => `<span class="ok">${esc(c)}</span>`).join('')}</div>` : diffHTML(typed, w.word)}
    <button class="btn go" id="next">${qz.i === qz.list.length - 1 ? 'See my score' : 'Next word'}</button>`);
  $('#next').onclick = next;
  keyHandler = (k) => { if (k === 'enter') next(); };
  if (ok) { snd.sfx('right'); hop(); } else snd.sfx('close');
}

function quizEnd() {
  const score = qz.answers.filter((a) => a.ok).length;
  const total = qz.answers.length;
  weekStats().quizzes.push({ at: Date.now(), date: localDate(), score, total, answers: qz.answers });
  let coins = 3 + score;
  const notes = [`${score} right: +${score}`, 'Finishing the quiz: +3'];
  const beat = qz.target != null && score >= qz.target;
  if (beat) { coins += 5; notes.push('Hitting your target: +5'); }
  if (score === total) { coins += 10; notes.push('Every word right: +10'); }
  save();
  const bar = (label, v, cls = '') => `<div class="${cls}"><span>${label}</span><b><i style="width:${(v / total) * 100}%"></i></b><span>${v}</span></div>`;
  const msg = score === total ? 'Every single word! Incredible!'
    : beat ? 'You hit your target!'
      : qz.last != null && score === qz.last ? 'Same as last time. Steady!'
        : qz.last != null && score < qz.last ? 'Tricky words today. Practice will help!'
          : 'Well done for finishing!';
  playScreen('Quiz', beat || score === total ? 'Hooray! You did it!' : 'I\'m proud of you!', `
    <div class="score">${score}<span style="font-size:.45em"> / ${total}</span></div>
    <div class="verdict">${msg}</div>
    ${qz.last != null ? `<div class="compare">${bar('Last time', qz.last)}${bar('Today', score, 'now')}${qz.target != null ? `<p class="hint" style="font-size:17px">Target was ${qz.target}</p>` : ''}</div>` : ''}
    <div class="reward">+${coins} ${COIN}</div>
    <p class="hint" style="font-size:16px">${notes.join(' · ')}</p>
    <div class="list">${qz.answers.map((a) => `<div><span>${esc(a.word)}</span>${a.ok ? `<span class="yes">${ICON.tick.replace('<svg', '<svg width="36" height="36"')}</span>` : `<span class="no">you wrote “${esc(a.typed)}”</span>`}</div>`).join('')}</div>
    <div class="row"><button class="btn" id="home">Home</button><button class="btn go" id="prac">${ICON.pencil} Practise</button></div>`);
  earn(coins);
  snd.sfx('cheer');
  if (beat || score === total) confetti(70);
  $('#home').onclick = () => go(home);
  $('#prac').onclick = () => go(practise);
}

// ======================================================================
// Writing tasks: done on paper, checked by a grown-up.
// ======================================================================
function writing() {
  const ts = week().tasks;
  playScreen('Writing', ts.some((t) => !t.done) ? 'Get your pencil ready!' : 'All done! Hooray!', `
    <p class="hint">Do these in your <b>spelling book</b>. When you finish one, show a grown-up.</p>
    <div class="tasks">${ts.map((t) => `<div class="task ${t.done ? 'done' : ''}">
      <span class="tick">${t.done ? ICON.tick : ICON.todo}</span><p>${esc(t.text)}</p>
      ${t.done ? `<span class="reward">${COIN}</span>` : `<button class="btn small go" data-t="${t.id}">I did it! +${t.coins}</button>`}</div>`).join('') || '<p class="hint">No writing tasks this week.</p>'}</div>`);
  $$('[data-t]').forEach((b) => {
    b.onclick = () => gate('Check the writing, then answer this to give the coins.', () => {
      const t = ts.find((x) => x.id === b.dataset.t);
      t.done = true;
      save();
      writing();
      earn(t.coins);
      snd.sfx('cheer');
      confetti();
      hop();
      say('Great writing!');
    });
  });
}

// ======================================================================
// Shop and dress up
// ======================================================================
const SHOP_TABS = [['food', 'Food'], ['drink', 'Drinks'], ['hat', 'Hats'], ['eyes', 'Glasses'], ['neck', 'Neck'], ['side', 'Toys']];
const theme = () => currentTheme(state.settings.theme, state.settings.birthday);
const inSeason = (it) => activeSeasons(theme()).includes(it.season);
const seasonalItems = () => Object.entries(ITEMS).filter(([, it]) => it.season && inSeason(it));

// Which items a shop tab sells. Seasonal items only appear in the seasonal tab.
function shopItems(tab) {
  if (tab === 'season') return seasonalItems();
  return Object.entries(ITEMS).filter(([, it]) => !it.season && (it.kind ? it.kind === tab : it.slot === tab));
}

function shop(tab) {
  const seasonal = seasonalItems().length > 0;
  if (!tab) tab = seasonal ? 'season' : 'food';
  const tabs = (seasonal ? [['season', THEMES[theme()].name]] : []).concat(SHOP_TABS);
  const items = shopItems(tab);
  playScreen('Shop', tab === 'season' ? `The ${THEMES[theme()].name} shop is open!` : 'What shall we buy?', `
    <div class="tabs" role="tablist">${tabs.map(([k, l]) => `<button class="tab ${k === 'season' ? 'season' : ''}" role="tab" aria-selected="${k === tab}" data-tab="${k}">${esc(l)}</button>`).join('')}</div>
    ${tab === 'season' ? '<p class="hint">Only in the shop for a little while. Anything you buy is yours to keep.</p>' : ''}
    <div class="grid">${items.map(([id, it]) => {
      const owned = it.slot && state.owned[id];
      const n = !it.slot && state.cupboard[id];
      const cant = !owned && state.coins < it.price;
      return `<button class="card ${owned ? 'owned' : ''} ${cant ? 'cant' : ''}" data-id="${id}">${itemSVG(id)}${esc(it.name)}
        ${owned ? '<span class="tag">Yours!</span>' : `<span class="price">${COIN}${it.price}</span>`}${n ? `<span class="tag">You have ${n}</span>` : ''}</button>`;
    }).join('')}</div>`);
  $$('[data-tab]').forEach((b) => { b.onclick = () => { snd.sfx('tap'); shop(b.dataset.tab); }; });
  $$('.grid .card').forEach((b) => { b.onclick = () => buy(b.dataset.id, tab); });
}

function buy(id, tab) {
  const it = ITEMS[id];
  if (it.slot && state.owned[id]) { say('You already have that! Try it on in Dress up.'); return; }
  if (state.coins < it.price) { say(`You need ${it.price - state.coins} more coins for that.`); snd.sfx('close'); return; }
  sheet(`<div style="width:140px;height:120px">${itemSVG(id)}</div><h2>Buy ${esc(it.name.toLowerCase())}?</h2>
    <p class="hint">It costs ${it.price} coins. You have ${state.coins}.</p>
    <div class="row"><button class="btn" id="no">No</button><button class="btn go" id="yes">Yes, buy it!</button></div>`, (el, close) => {
    $('#no', el).onclick = close;
    $('#yes', el).onclick = () => {
      state.coins -= it.price;
      if (it.slot) { state.owned[id] = true; state.pet.outfit[it.slot] = id; } else state.cupboard[id] = (state.cupboard[id] || 0) + 1;
      save();
      close();
      snd.sfx('coin');
      shop(tab);
      say(it.slot ? `I'm wearing my new ${it.name.toLowerCase()}!` : 'Yum! It\'s in the cupboard.');
      hop();
    };
  });
}

function dressUp(tab = 'hat') {
  const owned = Object.entries(WEARABLES).filter(([id, it]) => state.owned[id] && it.slot === tab);
  const p = state.pet;
  playScreen('Dress up', `Make ${p.name} look fabulous!`, `
    <div class="tabs" role="tablist">${SHOP_TABS.slice(2).map(([k, l]) => `<button class="tab" role="tab" aria-selected="${k === tab}" data-tab="${k}">${l}</button>`).join('')}</div>
    ${owned.length ? `<p class="hint">Tap to put it on. Tap again to take it off.</p>
      <div class="grid">${owned.map(([id, it]) => `<button class="card ${p.outfit[tab] === id ? 'wearing' : ''}" data-id="${id}">${itemSVG(id)}${esc(it.name)}${p.outfit[tab] === id ? '<span class="tag">Wearing</span>' : ''}</button>`).join('')}</div>`
    : `<p class="hint">You haven't got any yet. Earn coins and visit the shop!</p><button class="btn go" id="toshop">${ICON.bag} Shop</button>`}`);
  $$('[data-tab]').forEach((b) => { b.onclick = () => { snd.sfx('tap'); dressUp(b.dataset.tab); }; });
  $$('.grid .card').forEach((b) => {
    b.onclick = () => {
      const id = b.dataset.id;
      p.outfit[tab] = p.outfit[tab] === id ? null : id;
      save();
      snd.sfx('tap');
      dressUp(tab);
      hop();
      say(p.outfit[tab] ? 'Do I look nice?' : 'Ta-da!');
    };
  });
  const ts = $('#toshop');
  if (ts) ts.onclick = () => go(shop);
}

// ======================================================================
// Grown-ups area
// ======================================================================
const PTABS = [['words', 'Words'], ['record', 'Record'], ['tasks', 'Writing tasks'], ['progress', 'Progress'], ['send', 'Send and back up'], ['settings', 'Settings']];
let saveTimer;
const saveSoon = () => { clearTimeout(saveTimer); saveTimer = setTimeout(save, 300); };

let parentTab = 'words';
function parent(tab = 'words') {
  persist();
  screen = parent;
  parentTab = tab;
  app.innerHTML = `<div class="bar"><button class="btn small" id="back">${ICON.back} Back to game</button><h1>Grown-ups</h1></div>
    <section class="parent">
      <div class="tabs" role="tablist">${PTABS.map(([k, l]) => `<button class="tab" role="tab" aria-selected="${k === tab}" data-tab="${k}">${l}</button>`).join('')}</div>
      <div id="pbody"></div>
    </section>`;
  $('#back').onclick = () => go(state.pet ? home : () => welcome());
  $$('[data-tab]').forEach((b) => { b.onclick = () => { snd.releaseMic(); parent(b.dataset.tab); }; });
  ({ words: pWords, record: pRecord, tasks: pTasks, progress: pProgress, send: pSend, settings: pSettings })[tab]($('#pbody'));
  if (tab === 'progress' && sync.role() === 'grownup') syncSoon();
}

function pWords(el) {
  const w = week();
  el.innerHTML = `<div style="display:grid;gap:14px">
    <h2>This week's spellings</h2>
    <p>Type each word as it should be written: lower case, unless it's a name like Monday. Add a short sentence that uses the word; it's read out in the quiz, as a teacher would.</p>
    <div class="field"><label for="lab">Name for this week</label><input id="lab" value="${esc(w.label)}" placeholder="e.g. gi and ge words"></div>
    <div class="field"><label for="pat">Sound pattern to highlight (optional)</label><input id="pat" value="${esc(w.pattern)}" placeholder="e.g. gi, ge" autocapitalize="off"></div>
    <div id="rows" style="display:grid;gap:8px">${w.words.map((x, i) => `<div class="wrow" data-id="${x.id}">
      <span class="n">${i + 1}</span>
      <input class="wd" value="${esc(x.word)}" placeholder="word" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Word ${i + 1}">
      <input class="sent" value="${esc(x.sentence)}" placeholder="Sentence using the word" aria-label="Sentence for word ${i + 1}">
      <button class="icon-btn del" aria-label="Remove word ${i + 1}">✕</button></div>`).join('')}</div>
    <div class="row" style="justify-content:flex-start"><button class="btn" id="add">Add a word</button>
    <button class="btn" id="neww">Start a new week</button></div>
    <p class="note">Started ${ukDate(w.created)}. Starting a new week keeps this week's results in Progress.</p></div>`;
  $('#lab').oninput = (e) => { w.label = e.target.value; saveSoon(); };
  $('#pat').oninput = (e) => { w.pattern = e.target.value; saveSoon(); };
  $$('.wrow', el).forEach((r) => {
    const x = w.words.find((y) => y.id === r.dataset.id);
    $('.wd', r).oninput = (e) => { x.word = e.target.value.trim(); snd.forgetAll(); saveSoon(); };
    $('.sent', r).oninput = (e) => { x.sentence = e.target.value; snd.forgetAll(); saveSoon(); };
    $('.del', r).onclick = async () => {
      const remove = () => {
        w.words = w.words.filter((y) => y !== x);
        delClip(clipKey(x.id, 'word'));
        delClip(clipKey(x.id, 'sentence'));
        snd.forgetAll();
        save();
        pWords(el);
      };
      const recorded = [await snd.clipSource(x, 'word'), await snd.clipSource(x, 'sentence')].filter((s) => s === 'own').length;
      if (!x.word && !x.sentence && !recorded) return remove();
      sheet(`<h2>Remove “${esc(x.word || 'this word')}”?</h2>
        <p class="hint">${recorded ? `This also deletes your ${recorded === 2 ? 'two recordings' : 'recording'} of it. ` : ''}It can't be undone.</p>
        <div class="row"><button class="btn small" id="no">Keep it</button><button class="btn small" id="yes" style="background:#a3203f;color:#fff">Remove</button></div>`, (s, close) => {
        $('#no', s).onclick = close;
        $('#yes', s).onclick = () => { close(); remove(); };
      });
    };
  });
  $('#add').onclick = () => { w.words.push({ id: 'x' + Math.random().toString(36).slice(2, 9), word: '', sentence: '' }); save(); pWords(el); };
  $('#neww').onclick = () => sheet(`<h2>Start a new week?</h2><p class="hint">You'll get an empty list for the new words. This week's quiz results stay in Progress.</p>
    <div class="row"><button class="btn small" id="no">Cancel</button><button class="btn go small" id="yes">Start new week</button></div>`, (s, close) => {
    $('#no', s).onclick = close;
    $('#yes', s).onclick = () => { startWeek(); close(); pWords(el); toast('New week started. Type the new words in.'); };
  });
}

// Recordings that lost their link to a word: play each one and give it back.
async function orphans() {
  const box = $('#orphans');
  if (!box) return;
  const list = await orphanClips();
  const ws = words();
  if (!list.length || !ws.length) { box.innerHTML = ''; return; }
  box.innerHTML = `<div style="display:grid;gap:10px;margin-top:10px">
    <h3>Recordings not linked to a word (${list.length})</h3>
    <p>These are stored on this device but have lost their link to a word. An earlier version could do this when the app was opened for the first time and went straight to Grown-ups. Play each one, choose what it says, and tap Use.</p>
    ${list.map((o, i) => `<div class="rec" data-key="${esc(o.key)}"><div class="row" style="justify-content:flex-start">
      <button class="btn small op" aria-label="Play recording ${i + 1}">${ICON.play}</button>
      <span>Recording ${i + 1}</span>
      <select class="oc" aria-label="What recording ${i + 1} says" style="max-width:16em"><option value="">It says…</option>
      ${ws.map((x) => `<option value="${x.id}/word" ${o.part === 'word' ? '' : 'disabled'}>${esc(x.word)}</option>${x.sentence ? `<option value="${x.id}/sentence" ${o.part === 'sentence' ? '' : 'disabled'}>${esc(x.word)}: sentence</option>` : ''}`).join('')}</select>
      <button class="btn small ou" disabled>Use</button></div></div>`).join('')}</div>`;
  $$('[data-key]', box).forEach((r) => {
    const key = r.dataset.key;
    const sel = $('.oc', r);
    const use = $('.ou', r);
    $('.op', r).onclick = () => snd.playKey(key);
    sel.onchange = () => { use.disabled = !sel.value; };
    use.onclick = async () => {
      const [id, part] = sel.value.split('/');
      const w = ws.find((x) => x.id === id);
      await assignClip(key, w, part);
      snd.forgetAll();
      toast(`Linked to “${w.word}”${part === 'sentence' ? ' (sentence)' : ''}.`);
      pRecord($('#pbody'));
    };
  });
}

async function pRecord(el) {
  const list = words();
  const canRec = !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder);
  el.innerHTML = `<div style="display:grid;gap:14px">
    <h2>Record your voice</h2>
    <p>Record each word, then its sentence. A quiet room and the phone 20–30 cm from your mouth works well. Silence at both ends is trimmed and each clip is levelled to the same peak. Anything you don't record is read by the device's voice instead.</p>
    ${canRec ? '' : '<p class="danger">This browser can\'t record here. Open the app from its Home Screen icon in Safari, and allow the microphone when asked.</p>'}
    ${list.length ? '' : '<p>Add this week\'s words first.</p>'}
    <p class="note" id="count">Counting recordings…</p>
    <div id="orphans"></div>
    <div style="display:grid;gap:10px">${list.map((x) => `<div class="rec" data-id="${x.id}">
      <div class="w">${esc(x.word)}</div><div class="s">${esc(x.sentence || 'No sentence yet')}</div>
      ${['word', 'sentence'].map((part) => `<div class="row" data-part="${part}">
        <button class="btn small rbtn" ${canRec && (part === 'word' || x.sentence) ? '' : 'disabled'}>${ICON.mic} Record ${part}</button>
        <button class="btn small pbtn" aria-label="Play ${part}">${ICON.play}</button>
        <span class="status" data-st></span></div>`).join('')}
    </div>`).join('')}</div></div>`;
  orphans();
  // How many recordings this device holds, and how many this week's list finds.
  const count = async () => {
    const all = await clipCount();
    let found = 0;
    for (const x of list) for (const part of ['word', 'sentence']) if (await snd.clipSource(x, part)) found++;
    const need = list.length + list.filter((x) => x.sentence).length;
    const c = $('#count', el);
    if (c) c.textContent = `This device holds ${all.words} word and ${all.sentences} sentence recordings, from every week. This week uses ${found} of ${need}.`;
  };
  count();
  for (const r of $$('.rec', el)) {
    const x = list.find((y) => y.id === r.dataset.id);
    for (const row of $$('[data-part]', r)) {
      const part = row.dataset.part;
      const st = $('[data-st]', row);
      const mark = async () => {
        const src = await snd.clipSource(x, part);
        st.textContent = src === 'own' ? 'Your voice' : src === 'matched' ? 'Your voice (recorded in another week)' : 'Device voice';
        st.classList.toggle('yes', !!src);
      };
      mark();
      $('.pbtn', row).onclick = async () => {
        if (await snd.clipSource(x, part)) snd.playClip(x, part);
        else snd.speak(part === 'word' ? x.word : x.sentence);
      };
      const rb = $('.rbtn', row);
      rb.onclick = async () => {
        if (snd.isRecording()) {
          if (!rb.classList.contains('rec-on')) return;
          const info = await snd.stopRecording(x, part);
          rb.classList.remove('rec-on');
          rb.innerHTML = `${ICON.mic} Record ${part}`;
          await mark();
          count();
          if (info && info.length) st.textContent = `Your voice, ${info.length.toFixed(1)} s`;
          snd.playClip(x, part);
          return;
        }
        try {
          await snd.startRecording();
          rb.classList.add('rec-on');
          rb.innerHTML = `${ICON.mic} Stop`;
        } catch (e) {
          toast('The microphone is blocked. Allow it in Settings, then try again.');
        }
      };
    }
  }
}

function pTasks(el) {
  const w = week();
  el.innerHTML = `<div style="display:grid;gap:14px">
    <h2>Writing tasks</h2>
    <p>These are done on paper. When she taps "I did it!", you check the writing and answer a sum to give the coins.</p>
    <div style="display:grid;gap:10px">${w.tasks.map((t, i) => `<div class="rec" data-id="${t.id}">
      <div class="field"><label>Task ${i + 1}</label><textarea rows="2" class="tt">${esc(t.text)}</textarea></div>
      <div class="row"><label style="display:flex;gap:8px;align-items:center">Coins <input type="number" min="1" max="30" class="tc" value="${t.coins}" style="width:5em"></label>
      <span class="status ${t.done ? 'yes' : ''}">${t.done ? 'Done' : 'Not done'}</span>
      ${t.done ? '<button class="btn small undo">Mark not done</button>' : ''}
      <button class="btn small del">Remove</button></div></div>`).join('')}</div>
    <div class="row" style="justify-content:flex-start"><button class="btn" id="add">Add a task</button><button class="btn" id="reset">Use the standard tasks</button></div></div>`;
  $$('.rec', el).forEach((r) => {
    const t = w.tasks.find((x) => x.id === r.dataset.id);
    $('.tt', r).oninput = (e) => { t.text = e.target.value; saveSoon(); };
    $('.tc', r).oninput = (e) => { t.coins = Math.max(1, Math.min(30, Number(e.target.value) || 1)); saveSoon(); };
    $('.del', r).onclick = () => { w.tasks = w.tasks.filter((x) => x !== t); save(); pTasks(el); };
    const u = $('.undo', r);
    if (u) u.onclick = () => { t.done = false; save(); pTasks(el); };
  });
  $('#add').onclick = () => { w.tasks.push({ id: 't' + Math.random().toString(36).slice(2, 9), text: '', coins: 5, done: false }); save(); pTasks(el); };
  $('#reset').onclick = () => { w.tasks = defaultTasks(); save(); pTasks(el); };
}

function pProgress(el) {
  const w = week();
  const st = weekStats();
  const list = words();
  const time = (ms) => { const d = new Date(ms); return `${ukDate(localDate(d))} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
  const best = (id) => { const q = (state.stats[id] || { quizzes: [] }).quizzes; return q.length ? Math.max(...q.map((x) => x.score)) + '/' + q[0].total : '–'; };
  el.innerHTML = `<div style="display:grid;gap:16px">
    ${sync.role() === 'grownup' ? `<div class="row" style="justify-content:flex-start"><span class="note" id="synced">${esc(syncLine())}</span><button class="btn small" id="syncnow">Check now</button></div>` : ''}
    <h2>${esc(w.label || 'This week')}</h2>
    <div class="field"><label for="ss">School test result this week (out of ${list.length || 10})</label>
      <input id="ss" type="number" min="0" max="${list.length || 10}" value="${w.schoolScore ?? ''}" style="max-width:8em"></div>
    <h3>Quizzes this week</h3>
    ${st.quizzes.length ? `<div class="bars">${st.quizzes.map((q) => `<div><span>${time(q.at)}</span><b><i class="${q.score === q.total ? 'good' : ''}" style="width:${(q.score / q.total) * 100}%"></i></b><span>${q.score}/${q.total}</span></div>`).join('')}</div>` : '<p>No quizzes yet.</p>'}
    <h3>Each word: right first time out of all tries (practice and quiz)</h3>
    <div class="bars">${list.map((x) => { const s = st.words[x.id] || { tries: 0, right: 0 }; const pc = s.tries ? s.right / s.tries : 0; return `<div><span style="font-family:var(--word);font-size:18px">${esc(x.word)}</span><b><i class="${pc >= 0.8 ? 'good' : ''}" style="width:${pc * 100}%"></i></b><span>${s.right}/${s.tries}</span></div>`; }).join('')}</div>
    <h3>All weeks</h3>
    <div class="bars">${state.weeks.slice().reverse().map((x) => `<div style="grid-template-columns:minmax(0,1fr) 7em 6em"><span>${esc(x.label || 'Untitled')} <span class="note">${ukDate(x.created)}</span></span><span>Best quiz ${best(x.id)}</span><span>School ${x.schoolScore ?? '–'}</span></div>`).join('')}</div>
    <h3>Coins</h3>
    <div class="row" style="justify-content:flex-start"><span>She has ${state.coins} coins.</span><button class="btn small" id="bonus">Give 5 bonus coins</button></div>
    </div>`;
  const sn = $('#syncnow');
  if (sn) sn.onclick = async () => { sn.disabled = true; await syncAndRedraw(); if ($('#synced')) { $('#synced').textContent = syncLine(); $('#syncnow').disabled = false; } };
  $('#ss').oninput = (e) => { w.schoolScore = e.target.value === '' ? null : Number(e.target.value); saveSoon(); };
  $('#bonus').onclick = () => {
    if (sync.role() === 'grownup') { sync.giveBonus(5); toast('5 coins added. They reach the iPad with the next sync.'); }
    else { addCoins(5); toast('5 coins added.'); }
    pProgress(el);
  };
}

// Running inside the Word Pets app for iPad and iPhone (see ios/).
const inApp = () => /WordPetsApp\//.test(navigator.userAgent);

async function shareFile(file) {
  // Inside the app: hand the file to the app, which opens the share sheet.
  const bridge = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.share;
  if (bridge) {
    const base64 = await new Promise((res) => {
      const r = new FileReader();
      r.onload = () => res(String(r.result).split(',')[1]);
      r.readAsDataURL(file);
    });
    bridge.postMessage({ name: file.name, base64 });
    return;
  }
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    try { await navigator.share({ files: [file], title: file.name }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(file);
  a.download = file.name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 10000);
}

// "Ady's iPad" or "the child's iPad", for the sync screens.
const childDevice = () => (childName() ? `${childName()}'s` : "the child's");

function syncLine() {
  const i = sync.info();
  const t = (ms) => { if (!ms) return 'never'; const d = new Date(ms); const hm = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; return localDate(d) === localDate() ? hm : `${ukDate(localDate(d))} ${hm}`; };
  if (!sync.role()) return 'Not linked.';
  const who = sync.role() === 'child' ? `${childDevice()} device` : "the grown-up's device";
  const got = sync.role() === 'child' ? `New words last arrived: ${t(i.appliedWeekAt)}.` : `Progress last arrived: ${t(i.progressAt)}.`;
  return `Linked as ${who}, folder “${i.folder || '?'}”. Last checked: ${t(i.checkedAt)}. ${got} Last sent: ${t(i.sentAt)}.${i.error ? ` Problem: ${i.error}` : ''}`;
}

function syncHTML() {
  if (!sync.available()) {
    return `<h2>Automatic sync</h2><p class="note">Automatic sync between the iPad and iPhone works in the Word Pets app, not in Safari.</p>`;
  }
  if (!sync.role()) {
    return `<h2>Automatic sync</h2>
    <p>Link both devices to the same folder in iCloud Drive. Words and recordings you set on your iPhone then reach the iPad by themselves, and her progress comes back to your iPhone.</p>
    <ol style="margin:0;padding-left:1.3em;display:grid;gap:4px"><li>In the Files app, make a folder in iCloud Drive called <b>Word Pets</b>. Both devices must use the same Apple ID for iCloud Drive.</li>
      <li>On the iPad, tap <b>This is ${esc(childDevice())} iPad</b> and choose that folder.</li>
      <li>On your iPhone, tap <b>This is my iPhone</b> and choose the same folder.</li></ol>
    <p class="note">The iPad's progress is the master copy: when you link your iPhone, its pet, coins and results are replaced with the iPad's. Your recordings on the iPhone are kept.</p>
    <div class="row" style="justify-content:flex-start"><button class="btn go" id="linkc">This is ${esc(childDevice())} iPad</button><button class="btn" id="linkg">This is my iPhone</button></div>`;
  }
  return `<h2>Automatic sync</h2>
    <p class="note" id="synced">${esc(syncLine())}</p>
    <p class="note">${sync.role() === 'child' ? 'New words arrive when she is on the pet screen (checked every 30 seconds) or when Word Pets is opened.' : 'Changes you make here are sent a few seconds later. Her progress arrives when you open Word Pets or the Progress tab.'}</p>
    <div class="row" style="justify-content:flex-start"><button class="btn" id="syncnow">Check now</button><button class="btn small" id="unlink">Stop syncing on this device</button></div>`;
}

function bindSync(el) {
  const redraw = () => pSend(el);
  const link = (r) => async () => {
    try {
      const name = await sync.link(r);
      if (name) toast(`Linked to “${name}”.`, 3500);
    } catch (e) { toast(e.message || 'Could not link the folder.', 4000); }
    snd.forgetAll();
    if (screen === parent && parentTab === 'send') redraw();
  };
  if ($('#linkc')) $('#linkc').onclick = link('child');
  if ($('#linkg')) $('#linkg').onclick = link('grownup');
  if ($('#syncnow')) $('#syncnow').onclick = async () => { $('#syncnow').disabled = true; await syncAndRedraw(); if (screen === parent && parentTab === 'send') redraw(); };
  if ($('#unlink')) $('#unlink').onclick = async () => { await sync.unlink(); toast('Sync stopped on this device. Nothing was deleted.', 3500); redraw(); };
}

function pSend(el) {
  el.innerHTML = `<div style="display:grid;gap:14px">
    ${syncHTML()}
    <h2>Send this week to the iPad by AirDrop</h2>
    <p>Everything is stored on each device, with no account or server. To move this week's words and your recordings from your iPhone to the iPad:</p>
    <ol style="margin:0;padding-left:1.3em;display:grid;gap:4px"><li>On the iPhone, tap <b>Send this week</b> and choose AirDrop, then the iPad.</li>
      <li>On the iPad, open Word Pets, go to Grown-ups, Send and back up, then tap <b>Load a file</b> and pick the file from Downloads.</li></ol>
    <div class="row" style="justify-content:flex-start"><button class="btn go" id="sendw">Send this week</button>
      <label class="btn" style="position:relative">Load a file<input type="file" id="load" accept=".json,application/json" style="position:absolute;inset:0;opacity:0"></label></div>
    <p class="note">Loading the same week again updates the words and recordings and keeps her progress.</p>
    <h2>Back up everything</h2>
    <p>A backup holds her pet, coins, progress, every week and every recording. Keep one in iCloud Drive in case the iPad is reset. Load it with <b>Load a file</b> above to restore.</p>
    <div class="row" style="justify-content:flex-start"><button class="btn" id="backup">Make a backup</button></div></div>`;
  $('#sendw').onclick = async () => {
    if (!words().length) { toast('Add some words first.'); return; }
    const b = $('#sendw');
    b.disabled = true;
    try { await shareFile(await makePack()); } finally { b.disabled = false; }
  };
  $('#backup').onclick = async () => shareFile(await makeBackup());
  bindSync(el);
  $('#load').onchange = async (e) => {
    const f = e.target.files[0];
    if (!f) return;
    try { toast(await readPack(f), 4000); } catch (err) { toast(err.message || 'That file could not be read.', 4000); }
    e.target.value = '';
  };
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

function pSettings(el) {
  const voices = snd.britishVoices();
  const [bm, bd] = (state.settings.birthday || '-').split('-').map(Number);
  el.innerHTML = `<div style="display:grid;gap:14px">
    <h2>Settings</h2>
    <div class="field"><label for="cn">Child's name (stays on this device)</label><input id="cn" value="${esc(state.child.name)}" maxlength="20"></div>
    <div class="field"><label for="th">Seasonal theme</label><select id="th">
      <option value="">Automatic, by date (now: ${esc(THEMES[currentTheme('', state.settings.birthday)].name)})</option>
      ${Object.entries(THEMES).map(([k, t]) => `<option value="${k}" ${state.settings.theme === k ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}</select>
      <p class="note">Each theme changes the scenery and opens a seasonal corner of the shop. Seasonal items she buys are hers to keep.</p></div>
    <div class="field"><label for="bdd">Her birthday (stays on this device)</label>
      <div class="row" style="justify-content:flex-start;flex-wrap:nowrap">
      <select id="bdd" style="max-width:6em" aria-label="Day"><option value="">Day</option>${Array.from({ length: 31 }, (_, i) => `<option ${bd === i + 1 ? 'selected' : ''}>${i + 1}</option>`).join('')}</select>
      <select id="bdm" aria-label="Month"><option value="">Month</option>${MONTHS.map((m, i) => `<option value="${i + 1}" ${bm === i + 1 ? 'selected' : ''}>${m}</option>`).join('')}</select></div>
      <p class="note">Birthday week runs from six days before to the day itself: party scenery, a birthday shop and a countdown. On the day she gets a song, a birthday crown, a cake and 25 coins.</p></div>
    <div class="field"><label for="vc">Device voice, used when there's no recording</label><select id="vc">
      <option value="">Best British voice available</option>
      ${voices.map((v) => `<option ${v.name === state.settings.voice ? 'selected' : ''}>${esc(v.name)}</option>`).join('')}</select>
      <p class="note">For a better voice on iPad: Settings, Accessibility, Spoken Content, Voices, English (UK), and download an Enhanced or Premium voice.</p></div>
    <div class="field"><label for="rt">Speaking speed</label><input id="rt" type="range" min="0.6" max="1.1" step="0.05" value="${state.settings.rate}"></div>
    <div class="field"><label for="wk">Bluetooth headphones: chime before a word</label><select id="wk">
      ${[[0, 'Off (speaker or wired headphones)'], [500, 'Chime, then 0.5 s'], [1000, 'Chime, then 1 s'], [1500, 'Chime, then 1.5 s'], [2000, 'Chime, then 2 s']].map(([v, l]) => `<option value="${v}" ${snd.wakeGap() === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
      <p class="note">Bluetooth headphones switch off after a few quiet seconds and miss the start of the next sound, which can be a whole word. When nothing has played for 3 seconds, a soft chime wakes them first. If the start of a word is still cut off, choose a longer gap.</p>
      <div class="row" style="justify-content:flex-start"><button class="btn small" id="wkt">Try it: wait 5 seconds, then tap</button><span class="note" id="wktr"></span></div></div>
    <h3>Sound check</h3>
    <p>Tap each test and note which ones you hear and the text that appears next to them.</p>
    <div style="display:grid;gap:8px">
      ${[['t1', '1. Game sound'], ['t2', '2. Media player'], ['t3', '3. Device voice'], ['t4', '4. A spelling word'], ['t5', '5. Recording, media player']].map(([id, label]) => `<div class="row" style="justify-content:flex-start">
        <button class="btn" id="${id}" style="min-width:11em">${label}</button><span class="note" id="${id}r">Not tested</span></div>`).join('')}
    </div>
    <p class="note" id="about"></p>
    <h3>Pet</h3>
    <div class="row" style="justify-content:flex-start"><button class="btn" id="chg">Choose a different pet or name</button></div>
    <p class="note">Her coins, clothes and food are kept.</p>
    <h3 class="danger">Start again</h3>
    <div class="row" style="justify-content:flex-start"><button class="btn" id="wipe">Delete everything on this device</button></div></div>`;
  $('#cn').oninput = (e) => { state.child.name = e.target.value.trim(); saveSoon(); };
  const setBday = () => {
    const d = Number($('#bdd').value);
    const m = Number($('#bdm').value);
    state.settings.birthday = d && m ? `${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}` : '';
    save();
    applyTheme(theme(), $('#scene'));
  };
  $('#bdd').onchange = setBday;
  $('#bdm').onchange = setBday;
  $('#th').onchange = (e) => {
    state.settings.theme = e.target.value;
    save();
    applyTheme(theme(), $('#scene'));
    toast(`Theme: ${THEMES[theme()].name}`);
  };
  $('#vc').onchange = (e) => { state.settings.voice = e.target.value; save(); };
  $('#rt').oninput = (e) => { state.settings.rate = Number(e.target.value); saveSoon(); };
  $('#wk').onchange = (e) => { state.settings.wakeGap = Number(e.target.value); delete state.settings.wakeUp; save(); };
  $('#wkt').onclick = async () => {
    const w = words()[0];
    if (!w) return;
    const r = $('#wktr');
    r.textContent = `Playing “${w.word}”…`;
    await snd.sayWord(w, 'word');
    if ($('#wktr')) r.textContent = 'Did you hear the whole word? If the start was cut off, choose a longer gap.';
  };
  // The screen may have changed by the time a test finishes.
  const result = (id, text) => { const r = $(`#${id}r`); if (r) r.textContent = text; };
  $('#t1').onclick = async () => { result('t1', 'Testing…'); result('t1', await snd.testGameSound()); };
  // The media test must start inside the tap, before anything else waits.
  $('#t2').onclick = () => { const p = snd.testMediaPlayer(); result('t2', 'Testing…'); p.then((r) => result('t2', r)); };
  $('#t3').onclick = async () => { result('t3', 'Testing…'); result('t3', await snd.testVoice()); };
  // Exactly what "Hear it" does for this week's first word, step by step.
  $('#t4').onclick = async () => {
    const w = words()[0];
    if (!w) { result('t4', 'Add a word first.'); return; }
    result('t4', `Playing “${w.word}”…`);
    result('t4', await snd.traceWord(w));
  };
  // The same word's recording through the media player, to compare with test 4.
  $('#t5').onclick = async () => {
    const w = words()[0];
    if (!w) { result('t5', 'Add a word first.'); return; }
    result('t5', `Playing “${w.word}”…`);
    result('t5', await snd.traceMedia(w));
  };
  const safari = (navigator.userAgent.match(/Version\/([\d.]+)/) || [])[1] || 'unknown';
  const opened = inApp() ? 'the Word Pets app'
    : navigator.standalone || matchMedia('(display-mode: standalone)').matches ? 'Home Screen icon'
    : window.top !== window ? 'inside another page (such as the claude.ai preview)' : 'a browser tab';
  $('#about').textContent = `Word Pets version ${APP_VERSION}. Safari ${safari}. Opened from: ${opened}. Sync: ${sync.role() || 'off'}. `
    + `Address: ${location.host || 'local file'}. Last error: ${errorLog.length ? errorLog[errorLog.length - 1] : 'none'}.`;
  $('#chg').onclick = () => go(welcome, 'pet');
  $('#wipe').onclick = () => sheet(`<h2>Delete everything?</h2><p class="hint">This removes the pet, coins, progress, words and recordings from this device. Make a backup first if you might want them.</p>
    <div class="row"><button class="btn small" id="no">Cancel</button><button class="btn small" id="yes" style="background:#a3203f;color:#fff">Delete everything</button></div>`, (s, close) => {
    $('#no', s).onclick = close;
    $('#yes', s).onclick = async () => {
      localStorage.removeItem('wordpets.v1');
      await sync.unlink(); // so an empty game isn't sent to the other device
      try { indexedDB.deleteDatabase('wordpets'); } catch { /* ignore */ }
      location.reload();
    };
  });
}

// ---------- start ----------
load();
sync.start();
applyTheme(theme(), $('#scene'));
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
// ---------- sync (in the app, once linked; see sync.js) ----------
// Takes in the other device's changes and redraws the screen if it's safe:
// the child's device only on the pet screen, never in the middle of a game.
async function syncAndRedraw() {
  const changed = await sync.syncNow();
  if (!changed) return;
  snd.forgetAll();
  if (screen === home) go(home);
  else if (screen === parent) parent(parentTab);
}
let syncTimer;
function syncSoon() {
  clearTimeout(syncTimer);
  syncTimer = setTimeout(() => { if (sync.role() === 'child' ? screen === home : screen === home || screen === parent) syncAndRedraw(); }, 500);
}
setInterval(() => {
  if (document.hidden) return;
  if (sync.role() === 'child' && screen === home) syncAndRedraw();
  if (sync.role() === 'grownup' && screen === parent && parentTab === 'progress') syncAndRedraw();
}, 30000);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) sync.flush();
  else syncSoon();
});

if (state.pet) go(home); else welcome();
