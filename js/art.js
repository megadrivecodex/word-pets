// Word Pets artwork: flat SVG pets and items in one style.
// Pets are drawn in a 300 x 360 box. Each pet lists anchor points where
// a hat, glasses and neckwear sit, so every item fits every animal.
// Items are drawn around (0,0): hats sit on it, glasses centre on it,
// neckwear centres on it. Food and drinks are drawn in a 100 x 100 box.

const LINE = '#3a2a24';
const S = `stroke="${LINE}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;

function eyes(lx, rx, y, mood) {
  if (mood === 'sleepy') {
    return `<path d="M${lx - 10} ${y} q10 8 20 0 M${rx - 10} ${y} q10 8 20 0" fill="none" ${S}/>`;
  }
  return `<g class="eyes">
    <ellipse cx="${lx}" cy="${y}" rx="9" ry="12" fill="${LINE}"/>
    <ellipse cx="${rx}" cy="${y}" rx="9" ry="12" fill="${LINE}"/>
    <circle cx="${lx + 3}" cy="${y - 5}" r="3.5" fill="#fff"/>
    <circle cx="${rx + 3}" cy="${y - 5}" r="3.5" fill="#fff"/>
  </g>`;
}

function smile(x, y, mood) {
  if (mood === 'sleepy') return `<ellipse cx="${x}" cy="${y + 6}" rx="5" ry="4" fill="#7a3b3b"/>`;
  return `<path d="M${x - 12} ${y} q6 9 12 0 q6 9 12 0" fill="none" ${S}/>`;
}

export const PETS = {
  rabbit: {
    name: 'Rabbit',
    colour: '#f4efe6',
    anchors: { hat: [150, 104, 0.85], eyes: [150, 152, 1], neck: [150, 222, 0.95] },
    draw: (mood) => `
      <g class="ear-l"><ellipse cx="116" cy="66" rx="22" ry="62" transform="rotate(-12 116 66)" fill="#f4efe6" ${S}/>
        <ellipse cx="116" cy="72" rx="10" ry="44" transform="rotate(-12 116 72)" fill="#f6b8c4"/></g>
      <g class="ear-r"><ellipse cx="184" cy="66" rx="22" ry="62" transform="rotate(12 184 66)" fill="#f4efe6" ${S}/>
        <ellipse cx="184" cy="72" rx="10" ry="44" transform="rotate(12 184 72)" fill="#f6b8c4"/></g>
      <ellipse cx="232" cy="300" rx="20" ry="18" fill="#fff" ${S}/>
      <ellipse cx="150" cy="268" rx="82" ry="76" fill="#f4efe6" ${S}/>
      <ellipse cx="150" cy="280" rx="50" ry="52" fill="#fffaf2"/>
      <ellipse cx="108" cy="338" rx="32" ry="14" fill="#f4efe6" ${S}/>
      <ellipse cx="192" cy="338" rx="32" ry="14" fill="#f4efe6" ${S}/>
      <ellipse cx="120" cy="292" rx="16" ry="20" fill="#f4efe6" ${S}/>
      <ellipse cx="180" cy="292" rx="16" ry="20" fill="#f4efe6" ${S}/>
      <ellipse cx="150" cy="160" rx="72" ry="62" fill="#f4efe6" ${S}/>
      <circle cx="106" cy="182" r="12" fill="#f6b8c4" opacity=".7"/>
      <circle cx="194" cy="182" r="12" fill="#f6b8c4" opacity=".7"/>
      ${eyes(124, 176, 152, mood)}
      <path d="M142 172 h16 l-8 9 z" fill="#ef8fa3" ${S} stroke-width="3"/>
      ${smile(150, 184, mood)}`,
  },

  cat: {
    name: 'Cat',
    colour: '#f2a65a',
    anchors: { hat: [150, 100, 0.9], eyes: [150, 150, 1], neck: [150, 222, 0.95] },
    draw: (mood) => `
      <path d="M220 310 C 280 300, 285 230, 250 210 C 240 205, 232 214, 240 222 C 262 240, 252 285, 214 292" fill="#f2a65a" ${S}/>
      <ellipse cx="150" cy="268" rx="78" ry="76" fill="#f2a65a" ${S}/>
      <ellipse cx="150" cy="282" rx="46" ry="50" fill="#fff6ea"/>
      <ellipse cx="110" cy="338" rx="30" ry="14" fill="#f2a65a" ${S}/>
      <ellipse cx="190" cy="338" rx="30" ry="14" fill="#f2a65a" ${S}/>
      <path d="M86 126 L98 52 L140 100 Z" fill="#f2a65a" ${S}/>
      <path d="M214 126 L202 52 L160 100 Z" fill="#f2a65a" ${S}/>
      <path d="M98 112 L104 72 L126 100 Z" fill="#f6b8c4"/>
      <path d="M202 112 L196 72 L174 100 Z" fill="#f6b8c4"/>
      <ellipse cx="150" cy="158" rx="78" ry="64" fill="#f2a65a" ${S}/>
      <path d="M150 98 v18 M134 102 l4 14 M166 102 l-4 14" fill="none" stroke="#c9712c" stroke-width="6" stroke-linecap="round"/>
      <path d="M74 160 h16 M74 176 h14 M226 160 h-16 M226 176 h-14" fill="none" stroke="#c9712c" stroke-width="6" stroke-linecap="round"/>
      <ellipse cx="136" cy="184" rx="17" ry="13" fill="#fff6ea"/>
      <ellipse cx="164" cy="184" rx="17" ry="13" fill="#fff6ea"/>
      ${eyes(122, 178, 150, mood)}
      <path d="M143 170 h14 l-7 8 z" fill="#ef8fa3" ${S} stroke-width="3"/>
      ${smile(150, 183, mood)}
      <path d="M112 182 l-36 -6 M112 190 l-34 4 M188 182 l36 -6 M188 190 l34 4" stroke="${LINE}" stroke-width="2.5" stroke-linecap="round"/>`,
  },

  giraffe: {
    name: 'Giraffe',
    colour: '#f6c453',
    anchors: { hat: [150, 52, 0.75], eyes: [150, 88, 0.85], neck: [150, 176, 0.7] },
    draw: (mood) => `
      <ellipse cx="150" cy="294" rx="80" ry="56" fill="#f6c453" ${S}/>
      <path d="M118 262 L126 120 L174 120 L182 262 Z" fill="#f6c453" ${S}/>
      <path d="M130 150 q12 -8 20 4 q-4 14 -18 10 z M152 190 q14 -6 20 6 q-6 12 -20 6 z M128 214 q12 -6 18 6 q-4 12 -18 6 z M96 288 q16 -10 26 4 q-6 16 -24 10 z M184 280 q16 -8 26 6 q-8 14 -24 8 z M146 316 q14 -8 22 4 q-6 12 -20 8 z" fill="#c07a36"/>
      <ellipse cx="108" cy="342" rx="28" ry="12" fill="#f6c453" ${S}/>
      <ellipse cx="192" cy="342" rx="28" ry="12" fill="#f6c453" ${S}/>
      <path d="M132 56 L126 26 M168 56 L174 26" stroke="${LINE}" stroke-width="8" stroke-linecap="round"/>
      <circle cx="126" cy="24" r="9" fill="#b0652a" ${S}/>
      <circle cx="174" cy="24" r="9" fill="#b0652a" ${S}/>
      <ellipse cx="96" cy="78" rx="24" ry="10" transform="rotate(-24 96 78)" fill="#f6c453" ${S}/>
      <ellipse cx="204" cy="78" rx="24" ry="10" transform="rotate(24 204 78)" fill="#f6c453" ${S}/>
      <ellipse cx="150" cy="94" rx="54" ry="46" fill="#f6c453" ${S}/>
      <ellipse cx="150" cy="122" rx="40" ry="26" fill="#f9dd92" ${S}/>
      ${eyes(130, 170, 86, mood)}
      <circle cx="140" cy="118" r="4" fill="${LINE}"/>
      <circle cx="160" cy="118" r="4" fill="${LINE}"/>
      ${smile(150, 130, mood)}`,
  },
};

// Wearables. slot: hat | eyes | neck.
export const WEARABLES = {
  partyhat: { slot: 'hat', name: 'Party hat', price: 12, svg: `
    <path d="M-34 0 L0 -78 L34 0 Z" fill="#7b6cf6" ${S}/>
    <path d="M-22 -26 L18 -10 M-12 -50 L26 -30" stroke="#ffd23f" stroke-width="7" stroke-linecap="round"/>
    <circle cx="0" cy="-82" r="11" fill="#ff7a59" ${S}/>` },
  crown: { slot: 'hat', name: 'Crown', price: 25, svg: `
    <path d="M-44 0 L-48 -54 L-24 -30 L0 -62 L24 -30 L48 -54 L44 0 Z" fill="#ffc93c" ${S}/>
    <circle cx="0" cy="-20" r="8" fill="#e8476b" ${S} stroke-width="3"/>
    <circle cx="-28" cy="-16" r="6" fill="#4fb3e8" ${S} stroke-width="3"/>
    <circle cx="28" cy="-16" r="6" fill="#4fb3e8" ${S} stroke-width="3"/>` },
  sunhat: { slot: 'hat', name: 'Sun hat', price: 15, svg: `
    <ellipse cx="0" cy="-6" rx="78" ry="16" fill="#f7d98b" ${S}/>
    <path d="M-40 -10 C -40 -62, 40 -62, 40 -10 Z" fill="#f7d98b" ${S}/>
    <path d="M-40 -16 C -20 -8, 20 -8, 40 -16" fill="none" stroke="#e8476b" stroke-width="9"/>
    <circle cx="30" cy="-24" r="9" fill="#ff7a59" ${S} stroke-width="3"/>` },
  tophat: { slot: 'hat', name: 'Top hat', price: 20, svg: `
    <ellipse cx="0" cy="-4" rx="58" ry="12" fill="#2b2340" ${S}/>
    <rect x="-36" y="-82" width="72" height="76" rx="6" fill="#2b2340" ${S}/>
    <rect x="-36" y="-28" width="72" height="14" fill="#e8476b"/>` },
  beanie: { slot: 'hat', name: 'Woolly hat', price: 10, svg: `
    <path d="M-50 -4 C -50 -76, 50 -76, 50 -4 Z" fill="#4fb3e8" ${S}/>
    <rect x="-54" y="-18" width="108" height="20" rx="10" fill="#ffffff" ${S}/>
    <circle cx="0" cy="-72" r="14" fill="#ffffff" ${S}/>` },
  flowers: { slot: 'hat', name: 'Flower crown', price: 18, svg: `
    <path d="M-60 -4 C -30 -24, 30 -24, 60 -4" fill="none" stroke="#5aa64a" stroke-width="7" stroke-linecap="round"/>
    ${[-50, -25, 0, 25, 50].map((x, i) => {
      const y = -4 - (x === 0 ? 16 : Math.abs(x) === 25 ? 12 : 2);
      const c = ['#ff7a59', '#ffc93c', '#e8476b', '#7b6cf6', '#ff9ec4'][i];
      return `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-8" rx="6" ry="9" transform="rotate(${a})" fill="${c}" stroke="${LINE}" stroke-width="2"/>`).join('')}<circle r="5" fill="#ffe680" stroke="${LINE}" stroke-width="2"/></g>`;
    }).join('')}` },

  heartglasses: { slot: 'eyes', name: 'Heart glasses', price: 15, svg: `
    <path d="M-6 -4 h12" stroke="${LINE}" stroke-width="5"/>
    <path d="M-26 14 L-46 -4 C -56 -14, -46 -28, -34 -22 L-26 -16 L-18 -22 C -6 -28, 4 -14, -6 -4 Z" fill="#e8476b" ${S}/>
    <path d="M26 14 L6 -4 C -4 -14, 6 -28, 18 -22 L26 -16 L34 -22 C 46 -28, 56 -14, 46 -4 Z" fill="#e8476b" ${S}/>
    <path d="M-40 -14 l6 -2 M12 -14 l6 -2" stroke="#fff" stroke-width="4" stroke-linecap="round"/>` },
  sunglasses: { slot: 'eyes', name: 'Cool shades', price: 12, svg: `
    <path d="M-60 -10 h120" stroke="${LINE}" stroke-width="6" stroke-linecap="round"/>
    <rect x="-50" y="-12" width="40" height="28" rx="12" fill="#2b2340" ${S}/>
    <rect x="10" y="-12" width="40" height="28" rx="12" fill="#2b2340" ${S}/>
    <path d="M-42 -4 l10 0 M18 -4 l10 0" stroke="#8fd3f4" stroke-width="4" stroke-linecap="round"/>` },
  starglasses: { slot: 'eyes', name: 'Star glasses', price: 18, svg: `
    <path d="M-8 -2 h16" stroke="${LINE}" stroke-width="5"/>
    ${[-28, 28].map(x => `<path transform="translate(${x} 0)" d="M0 -24 L7 -8 L24 -7 L11 4 L15 21 L0 12 L-15 21 L-11 4 L-24 -7 L-7 -8 Z" fill="#ffc93c" ${S} stroke-width="3.5"/>`).join('')}` },

  bowtie: { slot: 'neck', name: 'Bow tie', price: 8, svg: `
    <path d="M0 0 L-34 -18 L-34 18 Z M0 0 L34 -18 L34 18 Z" fill="#e8476b" ${S}/>
    <circle r="9" fill="#ff7a59" ${S} stroke-width="3"/>` },
  scarf: { slot: 'neck', name: 'Stripy scarf', price: 14, svg: `
    <path d="M-62 -12 C -30 8, 30 8, 62 -12 L 64 6 C 30 28, -30 28, -64 6 Z" fill="#ff7a59" ${S}/>
    <path d="M-30 4 l-2 20 M0 8 l0 20 M30 4 l2 20" stroke="#ffd23f" stroke-width="8"/>
    <path d="M30 12 L40 70 L18 72 L14 18 Z" fill="#ff7a59" ${S}/>
    <path d="M22 40 l18 -2 M24 58 l16 -2" stroke="#ffd23f" stroke-width="7"/>` },
  medal: { slot: 'neck', name: 'Gold medal', price: 30, svg: `
    <path d="M-40 -14 L-8 40 M40 -14 L8 40" stroke="#4fb3e8" stroke-width="12" stroke-linecap="round"/>
    <circle cx="0" cy="52" r="22" fill="#ffc93c" ${S}/>
    <path d="M0 40 l4 8 9 1 -7 6 2 9 -8 -5 -8 5 2 -9 -7 -6 9 -1 z" fill="#fff3c4"/>` },
};

// Food and drink: eaten or drunk, so they are used up.
export const FOOD = {
  carrot: { kind: 'food', name: 'Carrot', price: 3, svg: `
    <path d="M30 34 L74 26 L40 88 Z" fill="#ff8a3d" ${S}/>
    <path d="M44 46 l10 4 M42 62 l8 3" stroke="#c9601f" stroke-width="4" stroke-linecap="round"/>
    <path d="M56 28 C 56 10, 70 6, 76 10 M58 30 C 66 18, 84 18, 88 26 M54 28 C 46 14, 52 4, 60 4" fill="none" stroke="#5aa64a" stroke-width="7" stroke-linecap="round"/>` },
  apple: { kind: 'food', name: 'Apple', price: 3, svg: `
    <path d="M50 30 C 26 18, 10 40, 16 62 C 22 86, 40 92, 50 86 C 60 92, 78 86, 84 62 C 90 40, 74 18, 50 30 Z" fill="#e8476b" ${S}/>
    <path d="M50 30 L54 12" stroke="${LINE}" stroke-width="5" stroke-linecap="round"/>
    <path d="M56 18 C 64 6, 80 8, 80 14 C 72 22, 62 22, 56 18 Z" fill="#5aa64a" ${S} stroke-width="3"/>
    <path d="M28 46 q4 -8 12 -10" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>` },
  strawberry: { kind: 'food', name: 'Strawberry', price: 4, svg: `
    <path d="M50 92 C 20 70, 14 40, 30 30 C 40 24, 60 24, 70 30 C 86 40, 80 70, 50 92 Z" fill="#e8476b" ${S}/>
    ${[[36, 44], [52, 42], [66, 46], [42, 60], [58, 60], [50, 76]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.5" ry="3.5" fill="#ffe680"/>`).join('')}
    <path d="M30 30 L40 18 L50 28 L60 18 L70 30 Q50 38 30 30 Z" fill="#5aa64a" ${S} stroke-width="3"/>` },
  fish: { kind: 'food', name: 'Fish', price: 5, svg: `
    <path d="M14 50 C 30 24, 64 24, 78 50 C 64 76, 30 76, 14 50 Z" fill="#8fd3f4" ${S}/>
    <path d="M76 50 L94 32 L94 68 Z" fill="#8fd3f4" ${S}/>
    <circle cx="30" cy="46" r="4" fill="${LINE}"/>
    <path d="M46 38 q8 12 0 24 M58 38 q8 12 0 24" fill="none" stroke="#4fa0cf" stroke-width="4"/>` },
  cookie: { kind: 'food', name: 'Cookie', price: 4, svg: `
    <circle cx="50" cy="52" r="38" fill="#e0a25e" ${S}/>
    ${[[36, 38], [60, 36], [46, 58], [66, 62], [32, 64], [54, 76]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#5b3a29"/>`).join('')}` },
  cupcake: { kind: 'food', name: 'Cupcake', price: 6, svg: `
    <path d="M24 54 L32 92 L68 92 L76 54 Z" fill="#7b6cf6" ${S}/>
    <path d="M40 56 L42 90 M58 56 L56 90" stroke="#5a4bd8" stroke-width="4"/>
    <path d="M18 56 C 10 40, 26 28, 36 32 C 38 16, 62 14, 66 30 C 78 26, 90 42, 82 56 Z" fill="#ff9ec4" ${S}/>
    <circle cx="52" cy="16" r="8" fill="#e8476b" ${S} stroke-width="3"/>` },
  water: { kind: 'drink', name: 'Water', price: 2, svg: `
    <path d="M26 14 L74 14 L68 90 L32 90 Z" fill="#e9f7ff" ${S}/>
    <path d="M30 40 L70 40 L67 88 L33 88 Z" fill="#8fd3f4"/>
    <path d="M26 14 L74 14 L68 90 L32 90 Z" fill="none" ${S}/>
    <path d="M40 52 v24" stroke="#fff" stroke-width="5" stroke-linecap="round"/>` },
  milk: { kind: 'drink', name: 'Milk', price: 3, svg: `
    <path d="M30 30 L42 12 L58 12 L70 30 L70 90 L30 90 Z" fill="#ffffff" ${S}/>
    <rect x="30" y="46" width="40" height="26" fill="#4fb3e8"/>
    <path d="M30 30 L70 30" stroke="${LINE}" stroke-width="4"/>
    <path d="M30 30 L42 12 L58 12 L70 30 L70 90 L30 90 Z" fill="none" ${S}/>` },
  juice: { kind: 'drink', name: 'Orange juice', price: 3, svg: `
    <path d="M60 4 L52 40" stroke="#e8476b" stroke-width="6" stroke-linecap="round"/>
    <path d="M26 24 L74 24 L68 90 L32 90 Z" fill="#ffb347" ${S}/>
    <circle cx="74" cy="26" r="14" fill="#ffc93c" ${S} stroke-width="3"/>` },
  smoothie: { kind: 'drink', name: 'Berry smoothie', price: 4, svg: `
    <path d="M58 2 L50 36" stroke="#5aa64a" stroke-width="6" stroke-linecap="round"/>
    <path d="M22 30 L78 30 L70 92 L30 92 Z" fill="#c264c9" ${S}/>
    <path d="M20 30 C 24 18, 76 18, 80 30 Z" fill="#ff9ec4" ${S}/>
    <circle cx="36" cy="20" r="7" fill="#e8476b" ${S} stroke-width="3"/>` },
};

export const ITEMS = { ...WEARABLES, ...FOOD };

function place(item, anchor) {
  const [x, y, s] = anchor;
  return `<g class="worn worn-${item.slot}" transform="translate(${x} ${y}) scale(${s})">${item.svg}</g>`;
}

// Full pet with worn items, as an SVG string.
export function petSVG(type, outfit = {}, mood = 'happy', cls = '') {
  const pet = PETS[type] || PETS.rabbit;
  const a = pet.anchors;
  const worn = ['neck', 'eyes', 'hat']
    .map(slot => outfit[slot] && WEARABLES[outfit[slot]] ? place(WEARABLES[outfit[slot]], a[slot]) : '')
    .join('');
  return `<svg class="pet ${cls}" viewBox="0 -10 300 372" role="img" aria-label="${pet.name}">
    <ellipse cx="150" cy="350" rx="110" ry="12" fill="#000" opacity=".12"/>
    <g class="pet-body">${pet.draw(mood)}${worn}</g></svg>`;
}

// One item on its own, for the shop and the cupboard.
export function itemSVG(id) {
  const it = ITEMS[id];
  if (!it) return '';
  if (it.slot) {
    const vb = it.slot === 'hat' ? '-80 -100 160 120' : it.slot === 'eyes' ? '-70 -40 140 70' : '-70 -30 140 110';
    return `<svg class="item" viewBox="${vb}" aria-hidden="true">${it.svg}</svg>`;
  }
  return `<svg class="item" viewBox="0 0 100 100" aria-hidden="true">${it.svg}</svg>`;
}

export const COIN = `<svg class="coin" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="#ffc93c" stroke="${LINE}" stroke-width="3"/><circle cx="20" cy="20" r="11" fill="none" stroke="#e0a21a" stroke-width="3"/><path d="M16 14 q4 -3 8 0" stroke="#fff3c4" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
