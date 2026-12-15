// Word Pets artwork: the pets, drawn as flat SVG in a 300 x 360 box.
// Each pet lists anchor points where a hat, glasses, neckwear and a toy sit,
// so every item fits every animal. The items themselves are in items.js.
import { WEARABLES, FOOD } from './items.js';

export { WEARABLES, FOOD };
export const ITEMS = { ...WEARABLES, ...FOOD };

// Toys stand on the ground to the pet's left (the viewer's left).
const SIDE = [26, 350, 1];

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

function place(item, anchor) {
  const [x, y, s] = anchor;
  return `<g class="worn worn-${item.slot}" transform="translate(${x} ${y}) scale(${s})">${item.svg}</g>`;
}

// Full pet with worn items, as an SVG string.
export function petSVG(type, outfit = {}, mood = 'happy', cls = '') {
  const pet = PETS[type] || PETS.rabbit;
  const a = { ...pet.anchors, side: SIDE };
  const worn = (slots) => slots
    .map(slot => outfit[slot] && WEARABLES[outfit[slot]] ? place(WEARABLES[outfit[slot]], a[slot]) : '')
    .join('');
  return `<svg class="pet ${cls}" viewBox="-30 -40 360 402" role="img" aria-label="${pet.name}">
    <ellipse cx="150" cy="350" rx="110" ry="12" fill="#000" opacity=".12"/>
    <g class="pet-body">${pet.draw(mood)}${worn(['neck', 'eyes', 'hat'])}</g>${worn(['side'])}</svg>`;
}

// One item on its own, for the shop and the cupboard.
export function itemSVG(id) {
  const it = ITEMS[id];
  if (!it) return '';
  if (it.slot) {
    const vb = it.vb || { hat: '-82 -106 164 140', eyes: '-72 -40 144 80', neck: '-70 -30 140 110', side: '-56 -104 112 110' }[it.slot];
    return `<svg class="item" viewBox="${vb}" aria-hidden="true">${it.svg}</svg>`;
  }
  return `<svg class="item" viewBox="0 0 100 100" aria-hidden="true">${it.svg}</svg>`;
}

export const COIN = `<svg class="coin" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17" fill="#ffc93c" stroke="${LINE}" stroke-width="3"/><circle cx="20" cy="20" r="11" fill="none" stroke="#e0a21a" stroke-width="3"/><path d="M16 14 q4 -3 8 0" stroke="#fff3c4" stroke-width="3" fill="none" stroke-linecap="round"/></svg>`;
