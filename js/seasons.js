// Seasonal themes. Each changes the sky, the ground and the scenery,
// and opens a seasonal corner of the shop. Holidays sit inside a season
// (Easter in spring, Halloween in autumn, Christmas in winter), so both
// sets of seasonal items are on sale during a holiday.

export const THEMES = {
  spring: { name: 'Spring', sky: ['#d8f1fb', '#a4dcf5'], ground: ['#8ad672', '#5fb64f'], head: '#2b2340', top: 'sun', fall: 'petal', row: 'flowers' },
  easter: { name: 'Easter', base: 'spring', sky: ['#fdf0f6', '#c6e6fa'], ground: ['#9ddc7f', '#6cc05a'], head: '#2b2340', top: 'sun', fall: 'petal', row: 'eggs' },
  summer: { name: 'Summer', sky: ['#bfe9ff', '#5fc3f0'], ground: ['#f6dc94', '#eac36a'], head: '#2b2340', top: 'bigsun', fall: null, row: 'beach' },
  autumn: { name: 'Autumn', sky: ['#fdebd3', '#f4c493'], ground: ['#b9c25a', '#93a043'], head: '#2b2340', top: null, fall: 'leaf', row: 'autumn' },
  halloween: { name: 'Halloween', base: 'autumn', sky: ['#0e0a1c', '#35264f'], ground: ['#24321d', '#121a0e'], head: '#ffe9a8', top: 'fullmoon', fall: 'bat', row: 'graveyard', glow: true },
  birthday: { name: 'Birthday', sky: ['#ffe3f1', '#bfe6ff'], ground: ['#9ddc7f', '#6cc05a'], head: '#2b2340', top: 'bunting', fall: 'confetti', row: 'party' },
  winter: { name: 'Winter', sky: ['#e3eef7', '#b6d0e6'], ground: ['#ffffff', '#e1ebf4'], head: '#2b2340', top: null, fall: 'snow', row: 'pines' },
  christmas: { name: 'Christmas', base: 'winter', sky: ['#1f325c', '#3f5f9c'], ground: ['#ffffff', '#e1ebf4'], head: '#fff7e0', top: 'stars', fall: 'snow', row: 'xmas', lights: true },
};

// Easter Sunday (Gregorian calendar), Meeus/Jones/Butcher method.
export function easterSunday(y) {
  const a = y % 19; const b = Math.floor(y / 100); const c = y % 100;
  const d = Math.floor(b / 4); const e = b % 4; const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3); const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4); const k = c % 4; const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(y, month - 1, day);
}

// Days from a date until the next birthday ('MM-DD'): 0 on the day itself.
// A 29 February birthday counts as 28 February in other years.
export function daysToBirthday(bday, date = new Date()) {
  if (!/^\d\d-\d\d$/.test(bday || '')) return null;
  const [bm, bd] = bday.split('-').map(Number);
  const today = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const on = (y) => {
    const leap = (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
    return new Date(y, bm - 1, bm === 2 && bd === 29 && !leap ? 28 : bd);
  };
  let next = on(today.getFullYear());
  if (next < today) next = on(today.getFullYear() + 1);
  return Math.round((next - today) / 864e5);
}

// Theme for a date, by UK calendar. Birthday week (the six days before
// the birthday, and the day itself) comes first.
export function themeFor(date = new Date(), bday = '') {
  const toBday = daysToBirthday(bday, date);
  if (toBday !== null && toBday <= 6) return 'birthday';
  const y = date.getFullYear();
  const m = date.getMonth() + 1;
  const d = date.getDate();
  const day = new Date(y, m - 1, d);
  const easter = easterSunday(y);
  const diff = (day - easter) / 864e5;
  if (diff >= -14 && diff <= 7) return 'easter';
  if (m === 12 || (m === 1 && d === 1)) return 'christmas';
  if ((m === 10 && d >= 15) || (m === 11 && d === 1)) return 'halloween';
  if (m >= 3 && m <= 5) return 'spring';
  if (m >= 6 && m <= 8) return 'summer';
  if (m >= 9 && m <= 11) return 'autumn';
  return 'winter';
}

export function currentTheme(setting, bday = '') {
  return setting && THEMES[setting] ? setting : themeFor(new Date(), bday);
}

// Seasons whose shop items are on sale under a theme. Birthday week also
// keeps the season it falls in (summer for a July birthday).
export function activeSeasons(key) {
  if (key === 'birthday') {
    const s = themeFor(new Date());
    return ['birthday', s, ...(THEMES[s].base ? [THEMES[s].base] : [])];
  }
  const t = THEMES[key];
  return t.base ? [key, t.base] : [key];
}

export function sleepsUntilChristmas(date = new Date()) {
  const y = date.getFullYear();
  const today = new Date(y, date.getMonth(), date.getDate());
  const xmas = new Date(y, 11, 25);
  return Math.round((xmas - today) / 864e5);
}

export function seasonLine(key, pet, child = '', bday = '') {
  const n = sleepsUntilChristmas();
  const b = daysToBirthday(bday);
  const you = child ? `, ${child}` : '';
  return {
    birthday: b === 0 ? [`Happy birthday${you}!`, 'It\'s your birthday! Hooray!', 'Let\'s have a party!', 'Can I have some birthday cake?']
      : b === 1 ? ['Tomorrow is your birthday!', 'One more sleep until your birthday!']
        : b !== null ? [`Only ${b} sleeps until your birthday!`, 'It\'s nearly your birthday!', 'I\'m making you a birthday card!']
          : ['Let\'s have a party!'],
    spring: ['The flowers are coming out!', 'I love spring!', 'Can you hear the birds?'],
    easter: ['Happy Easter!', 'I think there are eggs hidden in the grass!', 'Hop hop hop!'],
    summer: ['It\'s sunny today!', 'Shall we go to the beach?', 'I love summer!'],
    autumn: ['Crunchy leaves everywhere!', 'The leaves are falling!', 'I love autumn colours!'],
    halloween: ['Happy Halloween!', 'BOO! Did I scare you?', 'Trick or treat!', 'Did you hear that noise?', 'I think the graveyard is haunted…', 'Mwahahaha!', 'Watch out for the bats!'],
    winter: ['Brrr, it\'s chilly!', 'Shall we build a snowman?', 'I love snowy days!'],
    christmas: n > 1 && n <= 24 ? [`Only ${n} sleeps until Christmas!`, 'I\'ve been good this year!', `${pet} loves Christmas!`]
      : n === 1 ? ['It\'s Christmas Eve!', 'One more sleep!'] : ['Merry Christmas!', 'Ho ho ho!'],
  }[key];
}

// ---------- scenery ----------
const L = '#3a2a24';
const SVG = (vb, body, cls = '') => `<svg class="${cls}" viewBox="${vb}" aria-hidden="true">${body}</svg>`;

const FALL = {
  snow: () => SVG('0 0 20 20', `<circle cx="10" cy="10" r="${4 + Math.random() * 4}" fill="#fff" opacity=".95"/>`),
  petal: () => SVG('0 0 20 20', `<ellipse cx="10" cy="10" rx="5" ry="8" transform="rotate(${Math.random() * 180} 10 10)" fill="${['#ff9ec4', '#ffd6e6', '#fff'][Math.floor(Math.random() * 3)]}"/>`),
  leaf: () => SVG('0 0 30 30', `<path d="M15 3 C25 8 27 20 15 27 C3 20 5 8 15 3Z M15 6 V27" fill="${['#e8742e', '#d9a21b', '#c2492a', '#a8692a'][Math.floor(Math.random() * 4)]}" stroke="#7a3a18" stroke-width="1.5"/>`),
  confetti: () => SVG('0 0 20 20', `<rect x="5" y="2" width="10" height="16" rx="2" transform="rotate(${Math.random() * 180} 10 10)" fill="${['#e8476b', '#ffd23f', '#4fb3e8', '#7b6cf6', '#2fa84f', '#ff7a59'][Math.floor(Math.random() * 6)]}"/>`),
  bat: () => SVG('0 0 60 30', `<path d="M30 12 C26 6 18 2 4 6 C10 10 10 16 8 20 C14 16 20 18 24 22 C26 18 28 16 30 18 C32 16 34 18 36 22 C40 18 46 16 52 20 C50 16 50 10 56 6 C42 2 34 6 30 12Z" fill="#050308" stroke="#8a72c8" stroke-width="1.2"/><circle cx="27" cy="13" r="1.8" fill="#ffd23f"/><circle cx="33" cy="13" r="1.8" fill="#ffd23f"/>`),
};

const TOP = {
  sun: SVG('0 0 120 120', `<g stroke="#ffc93c" stroke-width="6" stroke-linecap="round">${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<path d="M60 12 V2" transform="rotate(${a} 60 60)"/>`).join('')}</g><circle cx="60" cy="60" r="34" fill="#ffd23f"/>`, 'sky-sun'),
  bigsun: SVG('0 0 160 160', `<circle cx="80" cy="80" r="70" fill="#ffe680" opacity=".5"/><g stroke="#ffb020" stroke-width="7" stroke-linecap="round">${[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((a) => `<path d="M80 18 V6" transform="rotate(${a} 80 80)"/>`).join('')}</g><circle cx="80" cy="80" r="46" fill="#ffc93c"/>`, 'sky-sun big'),
  moon: SVG('0 0 120 120', `<mask id="moon-cut"><rect width="120" height="120" fill="#fff"/><circle cx="80" cy="46" r="34" fill="#000"/></mask><circle cx="60" cy="60" r="40" fill="#fff3c4" mask="url(#moon-cut)"/>`, 'sky-sun'),
  fullmoon: SVG('0 0 160 160', `<circle cx="80" cy="80" r="74" fill="#ffe9a8" opacity=".12"/><circle cx="80" cy="80" r="56" fill="#ffe9a8" opacity=".2"/><circle cx="80" cy="80" r="44" fill="#fff0c2"/><circle cx="66" cy="68" r="8" fill="#ead9a0"/><circle cx="94" cy="92" r="11" fill="#ead9a0"/><circle cx="92" cy="62" r="5" fill="#ead9a0"/><path d="M20 96 q30 -14 60 -4 q30 10 70 -6" stroke="#35264f" stroke-width="10" fill="none" stroke-linecap="round" opacity=".7"/>`, 'sky-sun big'),
  stars: '',
};

function bunting() {
  const cols = ['#e8476b', '#ffd23f', '#4fb3e8', '#7b6cf6', '#2fa84f', '#ff7a59'];
  const n = 20;
  let flags = '';
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * (1000 / n);
    const y = 6 + 8 * Math.sin((i + 0.5) / n * Math.PI * 4) ** 2;
    flags += `<path d="M${x - 18} ${y} L${x + 18} ${y} L${x} ${y + 30} Z" fill="${cols[i % 6]}" stroke="#2b2340" stroke-width="1.5"/>`;
  }
  let line = 'M0 6';
  for (let x = 0; x <= 1000; x += 10) line += ` L${x} ${6 + 8 * Math.sin(x / 1000 * Math.PI * 4) ** 2}`;
  return `<svg class="lights" viewBox="0 0 1000 44" preserveAspectRatio="none" aria-hidden="true"><path d="${line}" fill="none" stroke="#2b2340" stroke-width="2"/>${flags}</svg>`;
}

const ROW = {
  flowers: () => flowerRow(['#ff7a59', '#ffc93c', '#e8476b', '#ff9ec4', '#7b6cf6']),
  eggs: () => {
    const cols = ['#ff9ec4', '#8fd3f4', '#ffe680', '#b9a7ff', '#9be0a8'];
    return Array.from({ length: 9 }, (_, i) => SVG('0 0 40 50', `<ellipse cx="20" cy="28" rx="15" ry="20" fill="${cols[i % 5]}" stroke="${L}" stroke-width="2.5"/><path d="M6 26 q7 -6 14 0 t14 0" fill="none" stroke="#fff" stroke-width="3"/><circle cx="14" cy="36" r="2.5" fill="#fff"/><circle cx="26" cy="38" r="2.5" fill="#fff"/>`, 'row-i')).join('') + flowerRow(['#ffc93c', '#fff'], 5);
  },
  beach: () => [0, 1].map(() => [
    SVG('0 0 60 60', `<path d="M10 56 h40 l-4 -22 h-32z" fill="#4fb3e8" stroke="${L}" stroke-width="2.5"/><path d="M16 34 q14 -18 28 0" fill="none" stroke="${L}" stroke-width="2.5"/>`, 'row-i'),
    SVG('0 0 60 40', `<path d="M8 36 C8 14 52 14 52 36Z" fill="#ff9ec4" stroke="${L}" stroke-width="2.5"/><path d="M30 18 V36 M18 22 L22 36 M42 22 L38 36" stroke="${L}" stroke-width="2"/>`, 'row-i'),
    SVG('0 0 50 40', `<path d="M10 34 l8 -10 4 6 6 -12 4 8 4 -4 6 12z" fill="#f0c45a" stroke="${L}" stroke-width="2"/>`, 'row-i'),
    SVG('0 0 60 60', `<circle cx="30" cy="34" r="22" fill="#fff" stroke="${L}" stroke-width="2.5"/><path d="M30 12 C20 24 20 44 30 56 M30 12 C40 24 40 44 30 56" fill="none" stroke="#e8476b" stroke-width="5"/><path d="M8 34 h44" stroke="#4fb3e8" stroke-width="5"/>`, 'row-i'),
  ].join('')).join(''),
  autumn: () => Array.from({ length: 8 }, (_, i) => i % 3 === 1
    ? SVG('0 0 50 50', `<path d="M8 30 C8 14 42 14 42 30Z" fill="#c2492a" stroke="${L}" stroke-width="2.5"/><rect x="20" y="30" width="10" height="16" rx="3" fill="#fff3e0" stroke="${L}" stroke-width="2.5"/><circle cx="18" cy="22" r="3" fill="#fff"/><circle cx="30" cy="20" r="3" fill="#fff"/>`, 'row-i')
    : SVG('0 0 60 30', `<ellipse cx="30" cy="24" rx="28" ry="8" fill="#c97a2a"/><ellipse cx="22" cy="20" rx="10" ry="5" fill="#e8742e"/><ellipse cx="38" cy="18" rx="9" ry="5" fill="#d9a21b"/>`, 'row-i')).join(''),
  pumpkins: () => Array.from({ length: 6 }, (_, i) => SVG('0 0 60 52', `<path d="M30 10 V4" stroke="#4d6b3c" stroke-width="5" stroke-linecap="round"/><ellipse cx="30" cy="32" rx="26" ry="18" fill="#ff8a2a" stroke="${L}" stroke-width="2.5"/><path d="M30 14 C22 22 22 42 30 50 M30 14 C38 22 38 42 30 50" fill="none" stroke="#c9601f" stroke-width="2.5"/>${i % 2 ? `<path d="M18 28 l5 -5 5 5z M32 28 l5 -5 5 5z M20 38 q10 8 20 0" fill="#ffe680" stroke="#ffe680" stroke-width="2"/>` : ''}`, 'row-i')).join(''),
  graveyard: () => [0, 1, 2, 3, 4, 5, 6].map((i) => (i === 1
    ? SVG('0 0 90 130', `<path d="M42 128 C44 100 40 80 46 60 C30 50 18 46 8 30 M46 60 C52 46 62 40 74 22 M44 80 C58 74 70 76 84 66 M8 30 L2 22 M8 30 L14 18 M74 22 L70 10 M74 22 L86 18 M84 66 L90 58" fill="none" stroke="#0b0812" stroke-width="7" stroke-linecap="round"/>`, 'row-i tree')
    : i % 2 === 0
      ? SVG('0 0 50 64', `<path d="M8 62 V26 C8 6 42 6 42 26 V62 Z" fill="#6b7380" stroke="#0b0812" stroke-width="2.5"/><path d="M18 26 h14 M25 18 v20" stroke="#4a515c" stroke-width="4" stroke-linecap="round"/><path d="M2 62 h46" stroke="#1b2a14" stroke-width="5"/>`, 'row-i')
      : SVG('0 0 60 52', `<path d="M30 10 V4" stroke="#3f5a2e" stroke-width="5" stroke-linecap="round"/><ellipse cx="30" cy="32" rx="26" ry="18" fill="#ff7a1a" stroke="#0b0812" stroke-width="2.5"/><path d="M14 22 l10 4 -8 4z M46 22 l-10 4 8 4z M14 36 l5 4 4 -4 4 4 4 -4 4 4 4 -4 5 -4 q-16 14 -34 0z" fill="#ffe14d"/>`, 'row-i'))).join(''),
  party: () => [0, 1, 2, 3, 4, 5, 6, 7].map((i) => (i % 3 === 2
    ? SVG('0 0 50 46', `<rect x="6" y="14" width="38" height="28" rx="3" fill="${['#7b6cf6', '#4fb3e8', '#ff7a59'][i % 3]}" stroke="${L}" stroke-width="2.5"/><path d="M25 14 V42 M6 26 H44" stroke="#ffd23f" stroke-width="5"/><path d="M25 14 C18 4 10 8 16 14 M25 14 C32 4 40 8 34 14" fill="none" stroke="#ffd23f" stroke-width="3.5"/>`, 'row-i')
    : SVG('0 0 40 110', `<path d="M20 108 C14 90 26 76 20 56" fill="none" stroke="${L}" stroke-width="2"/><ellipse cx="20" cy="30" rx="17" ry="22" fill="${['#e8476b', '#ffd23f', '#4fb3e8', '#2fa84f', '#ff9ec4'][i % 5]}" stroke="${L}" stroke-width="2.5"/><path d="M12 22 q3 -6 9 -6" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>`, 'row-i tall'))).join(''),
  pines: () => Array.from({ length: 7 }, (_, i) => SVG('0 0 50 80', `<path d="M25 4 L44 40 H34 L46 66 H4 L16 40 H6 Z" fill="${i % 2 ? '#3f7d4f' : '#4f915c'}" stroke="${L}" stroke-width="2.5"/><rect x="21" y="66" width="8" height="10" fill="#8a5a2b"/><path d="M14 40 q11 6 22 0 M10 64 q15 -6 30 0" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`, 'row-i')).join(''),
  xmas: () => [0, 1, 2, 3, 4, 5].map((i) => (i === 2
    ? SVG('0 0 70 110', `<path d="M35 8 L60 50 H48 L64 82 H6 L22 50 H10 Z" fill="#3f7d4f" stroke="${L}" stroke-width="2.5"/><rect x="30" y="82" width="10" height="14" fill="#8a5a2b"/><path d="M35 0 l3 7 7 0 -6 4 2 7 -6 -4 -6 4 2 -7 -6 -4 7 0z" fill="#ffd23f"/>${[[24, 46, '#e8476b'], [44, 42, '#4fb3e8'], [20, 70, '#ffd23f'], [36, 64, '#e8476b'], [52, 72, '#fff']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="4" fill="${c}"/>`).join('')}`, 'row-i tall')
    : SVG('0 0 50 46', `<rect x="6" y="14" width="38" height="28" rx="3" fill="${['#e8476b', '#4fb3e8', '#7b6cf6', '#2fa84f', '#ff7a59'][i]}" stroke="${L}" stroke-width="2.5"/><path d="M25 14 V42 M6 26 H44" stroke="#ffd23f" stroke-width="5"/><path d="M25 14 C18 4 10 8 16 14 M25 14 C32 4 40 8 34 14" fill="none" stroke="#ffd23f" stroke-width="3.5"/>`, 'row-i'))).join(''),
};

function flowerRow(cols, n = 10) {
  return Array.from({ length: n }, (_, i) => SVG('0 0 40 60', `<path d="M20 58 V26" stroke="#3f7d4f" stroke-width="4"/><path d="M20 46 q-10 -2 -12 -10 q10 0 12 10" fill="#5aa64a"/>${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="20" cy="12" rx="6" ry="9" transform="rotate(${a} 20 22)" fill="${cols[i % cols.length]}" stroke="${L}" stroke-width="1.5"/>`).join('')}<circle cx="20" cy="22" r="5" fill="#ffe680" stroke="${L}" stroke-width="1.5"/>`, 'row-i')).join('');
}

function lights() {
  const cols = ['#e8476b', '#ffd23f', '#4fb3e8', '#2fa84f', '#ff9ec4'];
  const n = 24;
  let bulbs = '';
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * (1000 / n);
    const y = 14 + 10 * Math.sin((i + 0.5) / n * Math.PI * 6) ** 2;
    bulbs += `<g class="bulb" style="animation-delay:${(i % 5) * 0.3}s"><rect x="${x - 3}" y="${y - 3}" width="6" height="6" fill="#555"/><ellipse cx="${x}" cy="${y + 9}" rx="6" ry="9" fill="${cols[i % 5]}"/></g>`;
  }
  let wire = 'M0 14';
  for (let x = 0; x <= 1000; x += 10) wire += ` L${x} ${14 + 10 * Math.sin(x / 1000 * Math.PI * 6) ** 2}`;
  return `<svg class="lights" viewBox="0 0 1000 40" preserveAspectRatio="none" aria-hidden="true"><path d="${wire}" fill="none" stroke="#2b2340" stroke-width="2"/>${bulbs}</svg>`;
}

export function applyTheme(key, el) {
  const t = THEMES[key];
  const r = document.documentElement.style;
  r.setProperty('--sky1', t.sky[0]);
  r.setProperty('--sky2', t.sky[1]);
  r.setProperty('--ground1', t.ground[0]);
  r.setProperty('--ground2', t.ground[1]);
  r.setProperty('--head', t.head);
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', t.sky[0]);
  document.documentElement.dataset.season = key;
  const stars = ['stars', 'moon', 'fullmoon'].includes(t.top)
    ? Array.from({ length: 22 }, () => `<i class="star" style="left:${Math.random() * 100}%;top:${Math.random() * 50}%;animation-delay:${Math.random() * 3}s"></i>`).join('') : '';
  // Pairs of eyes that blink in the dark grass.
  const glow = t.glow
    ? Array.from({ length: 5 }, () => `<i class="glow-eyes" style="left:${4 + Math.random() * 90}%;bottom:${10 + Math.random() * 22}%;animation-delay:${Math.random() * 6}s"><b></b><b></b></i>`).join('') : '';
  const falling = t.fall
    ? Array.from({ length: t.fall === 'bat' ? 8 : t.fall === 'confetti' ? 24 : 16 }, () => {
      const cls = t.fall === 'bat' ? 'fly' : 'fall';
      const pos = t.fall === 'bat' ? `top:${5 + Math.random() * 35}%` : `left:${Math.random() * 100}%`;
      return `<i class="${cls} f-${t.fall}" style="${pos};animation-duration:${(t.fall === 'bat' ? 14 : 9) + Math.random() * 8}s;animation-delay:-${Math.random() * 14}s">${FALL[t.fall]()}</i>`;
    }).join('') : '';
  const top = t.top === 'bunting' ? bunting() : t.top ? TOP[t.top] : '';
  el.innerHTML = `${stars}${top}${t.lights ? lights() : ''}${glow}${falling}<div class="row-deco">${ROW[t.row]()}</div>`;
}
