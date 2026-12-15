// Word Pets items, drawn in the same style as the pets.
// slot hat:  bottom centre of the hat at (0,0); it sits on top of the head.
// slot eyes: centred on the point between the eyes; eyes are about 26 apart from centre.
// slot neck: centred under the chin; pendants hang down to about +70.
// slot side: a toy on the ground beside the pet; bottom centre at (0,0).
// Food and drink are drawn in a 100 x 100 box.
// season: only on sale while that theme is on (see seasons.js). Once bought, kept.

const L = '#3a2a24';
const S = `stroke="${L}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
const s3 = `stroke="${L}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"`;
const flower = (x, y, c, r = 1) => `<g transform="translate(${x} ${y}) scale(${r})">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-8" rx="6" ry="9" transform="rotate(${a})" fill="${c}" stroke="${L}" stroke-width="2"/>`).join('')}<circle r="5" fill="#ffe680" stroke="${L}" stroke-width="2"/></g>`;
// An ellipse as a path, for cut-out holes with fill-rule evenodd.
const hole = (cx, cy, rx, ry) => `M${cx - rx} ${cy} a${rx} ${ry} 0 1 0 ${2 * rx} 0 a${rx} ${ry} 0 1 0 ${-2 * rx} 0`;

export const WEARABLES = {
  // ---------- hats ----------
  partyhat: { slot: 'hat', name: 'Party hat', price: 12, svg: `
    <path d="M-34 0 L0 -78 L34 0 Z" fill="#7b6cf6" ${S}/>
    <path d="M-22 -26 L18 -10 M-12 -50 L26 -30" stroke="#ffd23f" stroke-width="7" stroke-linecap="round"/>
    <circle cx="0" cy="-82" r="11" fill="#ff7a59" ${S}/>` },
  crown: { slot: 'hat', name: 'Crown', price: 25, svg: `
    <path d="M-44 0 L-48 -54 L-24 -30 L0 -62 L24 -30 L48 -54 L44 0 Z" fill="#ffc93c" ${S}/>
    <circle cx="0" cy="-20" r="8" fill="#e8476b" ${s3}/>
    <circle cx="-28" cy="-16" r="6" fill="#4fb3e8" ${s3}/>
    <circle cx="28" cy="-16" r="6" fill="#4fb3e8" ${s3}/>` },
  sunhat: { slot: 'hat', name: 'Sun hat', price: 15, svg: `
    <ellipse cx="0" cy="-6" rx="78" ry="16" fill="#f7d98b" ${S}/>
    <path d="M-40 -10 C -40 -62, 40 -62, 40 -10 Z" fill="#f7d98b" ${S}/>
    <path d="M-40 -16 C -20 -8, 20 -8, 40 -16" fill="none" stroke="#e8476b" stroke-width="9"/>
    <circle cx="30" cy="-24" r="9" fill="#ff7a59" ${s3}/>` },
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
    ${[-50, -25, 0, 25, 50].map((x, i) => flower(x, -4 - (x === 0 ? 16 : Math.abs(x) === 25 ? 12 : 2), ['#ff7a59', '#ffc93c', '#e8476b', '#7b6cf6', '#ff9ec4'][i])).join('')}` },
  cowboy: { slot: 'hat', name: 'Cowboy hat', price: 16, svg: `
    <path d="M-76 -8 Q-62 6 -40 -6 Q0 6 40 -6 Q62 6 76 -8 Q66 -18 40 -14 L-40 -14 Q-66 -18 -76 -8Z" fill="#b5793f" ${S}/>
    <path d="M-36 -12 C-42 -52 -32 -66 -16 -58 Q0 -48 16 -58 C32 -66 42 -52 36 -12 Z" fill="#c98c4d" ${S}/>
    <path d="M-37 -24 Q0 -16 37 -24" fill="none" stroke="#6b3f1f" stroke-width="7"/>` },
  pirate: { slot: 'hat', name: 'Pirate hat', price: 18, svg: `
    <path d="M-70 -6 Q0 -34 70 -6 Q50 -76 0 -70 Q-50 -76 -70 -6Z" fill="#2b2340" ${S}/>
    <path d="M-60 -14 Q0 -38 60 -14" fill="none" stroke="#ffc93c" stroke-width="4"/>
    <circle cx="0" cy="-50" r="10" fill="#fff"/><circle cx="-4" cy="-51" r="2.5" fill="#2b2340"/><circle cx="4" cy="-51" r="2.5" fill="#2b2340"/>
    <path d="M-12 -32 L12 -40 M-12 -40 L12 -32" stroke="#fff" stroke-width="4" stroke-linecap="round"/>` },
  chef: { slot: 'hat', name: 'Chef\'s hat', price: 14, svg: `
    <path d="M-36 -22 C-60 -30 -54 -70 -28 -62 C-26 -92 26 -92 28 -62 C54 -70 60 -30 36 -22 Z" fill="#fff" ${S}/>
    <rect x="-36" y="-24" width="72" height="22" rx="4" fill="#fff" ${S}/>
    <path d="M-16 -24 V-40 M0 -24 V-44 M16 -24 V-40" stroke="#d9d3cc" stroke-width="3" stroke-linecap="round"/>` },
  wizard: { slot: 'hat', name: 'Wizard hat', price: 22, svg: `
    <path d="M-42 -4 L-4 -104 L42 -4 Z" fill="#5a4bd8" ${S}/>
    <ellipse cx="0" cy="-4" rx="60" ry="11" fill="#5a4bd8" ${S}/>
    <path d="M-10 -50 l3 7 7 0 -6 4 2 7 -6 -4 -6 4 2 -7 -6 -4 7 0z" fill="#ffd23f" transform="translate(4 0)"/>
    <circle cx="14" cy="-24" r="4" fill="#ffd23f"/><circle cx="-12" cy="-80" r="3" fill="#ffd23f"/><circle cx="-20" cy="-22" r="3" fill="#ffd23f"/>` },
  cap: { slot: 'hat', name: 'Baseball cap', price: 10, svg: `
    <path d="M-46 -6 C-46 -62 46 -62 46 -6 Z" fill="#e8476b" ${S}/>
    <path d="M16 -8 Q60 -18 82 -2 Q56 8 16 0 Z" fill="#c9304f" ${S}/>
    <path d="M0 -58 V-8" stroke="#c9304f" stroke-width="3"/>
    <circle cx="0" cy="-56" r="5" fill="#c9304f" ${s3}/>` },
  tiara: { slot: 'hat', name: 'Tiara', price: 24, svg: `
    <path d="M-44 0 Q0 -16 44 0 L38 -10 L24 -24 L14 -16 L0 -42 L-14 -16 L-24 -24 L-38 -10 Z" fill="#dfe7f2" ${S}/>
    <circle cx="0" cy="-22" r="6" fill="#ff9ec4" ${s3}/>
    <circle cx="-24" cy="-12" r="4" fill="#8fd3f4"/><circle cx="24" cy="-12" r="4" fill="#8fd3f4"/>` },
  hairbow: { slot: 'hat', name: 'Hair bow', price: 8, vb: '-4 -52 76 76', svg: `
    <g transform="translate(34 -14) rotate(-15)"><path d="M0 0 L-28 -18 L-28 18 Z M0 0 L28 -18 L28 18 Z" fill="#ff9ec4" ${S}/>
    <circle r="8" fill="#e8476b" ${s3}/></g>` },
  headphones: { slot: 'hat', name: 'Headphones', price: 20, vb: '-88 -66 176 130', svg: `
    <path d="M-62 30 C-66 -62 66 -62 62 30" fill="none" stroke="${L}" stroke-width="14" stroke-linecap="round"/>
    <path d="M-62 30 C-66 -62 66 -62 62 30" fill="none" stroke="#7b6cf6" stroke-width="7" stroke-linecap="round"/>
    <rect x="-80" y="14" width="26" height="42" rx="10" fill="#7b6cf6" ${S}/>
    <rect x="54" y="14" width="26" height="42" rx="10" fill="#7b6cf6" ${S}/>
    <rect x="-74" y="22" width="10" height="26" rx="4" fill="#b9a7ff"/><rect x="64" y="22" width="10" height="26" rx="4" fill="#b9a7ff"/>` },
  viking: { slot: 'hat', name: 'Viking helmet', price: 22, svg: `
    <path d="M-44 -28 C-72 -36 -78 -66 -66 -84 C-62 -60 -52 -50 -38 -46 Z" fill="#fff7e0" ${S}/>
    <path d="M44 -28 C72 -36 78 -66 66 -84 C62 -60 52 -50 38 -46 Z" fill="#fff7e0" ${S}/>
    <path d="M-46 -4 C-46 -62 46 -62 46 -4 Z" fill="#c0c6d0" ${S}/>
    <rect x="-50" y="-16" width="100" height="14" rx="5" fill="#ffc93c" ${S}/>
    <path d="M0 -56 V-16" stroke="#9aa2ad" stroke-width="5"/>` },

  // ---------- glasses ----------
  heartglasses: { slot: 'eyes', name: 'Heart glasses', price: 15, svg: `
    <path d="M-6 -4 h12" stroke="${L}" stroke-width="5"/>
    <path d="M-26 14 L-46 -4 C -56 -14, -46 -28, -34 -22 L-26 -16 L-18 -22 C -6 -28, 4 -14, -6 -4 Z" fill="#e8476b" ${S}/>
    <path d="M26 14 L6 -4 C -4 -14, 6 -28, 18 -22 L26 -16 L34 -22 C 46 -28, 56 -14, 46 -4 Z" fill="#e8476b" ${S}/>
    <path d="M-40 -14 l6 -2 M12 -14 l6 -2" stroke="#fff" stroke-width="4" stroke-linecap="round"/>` },
  sunglasses: { slot: 'eyes', name: 'Cool shades', price: 12, svg: `
    <path d="M-60 -10 h120" stroke="${L}" stroke-width="6" stroke-linecap="round"/>
    <rect x="-50" y="-12" width="40" height="28" rx="12" fill="#2b2340" ${S}/>
    <rect x="10" y="-12" width="40" height="28" rx="12" fill="#2b2340" ${S}/>
    <path d="M-42 -4 l10 0 M18 -4 l10 0" stroke="#8fd3f4" stroke-width="4" stroke-linecap="round"/>` },
  starglasses: { slot: 'eyes', name: 'Star glasses', price: 18, svg: `
    <path d="M-8 -2 h16" stroke="${L}" stroke-width="5"/>
    ${[-28, 28].map((x) => `<path transform="translate(${x} 0)" d="M0 -24 L7 -8 L24 -7 L11 4 L15 21 L0 12 L-15 21 L-11 4 L-24 -7 L-7 -8 Z" fill="#ffc93c" stroke="${L}" stroke-width="3.5" stroke-linejoin="round"/>`).join('')}` },
  specs: { slot: 'eyes', name: 'Round glasses', price: 10, svg: `
    <path d="M-62 -4 L-44 -2 M62 -4 L44 -2" stroke="${L}" stroke-width="4" stroke-linecap="round"/>
    <circle cx="-26" cy="0" r="18" fill="#ffffff55" stroke="${L}" stroke-width="5"/>
    <circle cx="26" cy="0" r="18" fill="#ffffff55" stroke="${L}" stroke-width="5"/>
    <path d="M-8 -2 q8 -7 16 0" fill="none" stroke="${L}" stroke-width="4"/>` },
  goggles: { slot: 'eyes', name: 'Swimming goggles', price: 12, svg: `
    <path d="M-66 0 H66" stroke="#ff7a59" stroke-width="8" stroke-linecap="round"/>
    <ellipse cx="-26" cy="0" rx="20" ry="16" fill="#8fd3f4cc" ${S}/>
    <ellipse cx="26" cy="0" rx="20" ry="16" fill="#8fd3f4cc" ${S}/>
    <path d="M-34 -6 q4 -4 8 -4 M18 -6 q4 -4 8 -4" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/>` },
  monocle: { slot: 'eyes', name: 'Monocle', price: 16, vb: '-16 -28 80 110', svg: `
    <path d="M40 16 C44 40 34 56 46 76" fill="none" stroke="#c9a227" stroke-width="2.5"/>
    <circle cx="26" cy="0" r="18" fill="#ffffff44" stroke="#c9a227" stroke-width="5"/>
    <circle cx="26" cy="0" r="18" fill="none" stroke="${L}" stroke-width="1.5"/>` },
  partyglasses: { slot: 'eyes', name: 'Rainbow glasses', price: 14, svg: `
    <path d="M-10 -2 h20" stroke="${L}" stroke-width="5"/>
    <rect x="-50" y="-15" width="40" height="30" rx="8" fill="#ffd23f99" stroke="#e8476b" stroke-width="6"/>
    <rect x="10" y="-15" width="40" height="30" rx="8" fill="#8fd3f499" stroke="#7b6cf6" stroke-width="6"/>
    <rect x="-50" y="-15" width="40" height="30" rx="8" fill="none" stroke="${L}" stroke-width="2"/>
    <rect x="10" y="-15" width="40" height="30" rx="8" fill="none" stroke="${L}" stroke-width="2"/>` },
  eyepatch: { slot: 'eyes', name: 'Pirate eye patch', price: 10, svg: `
    <path d="M-62 -22 L62 -34" stroke="${L}" stroke-width="4" stroke-linecap="round"/>
    <path d="M-44 -10 C-44 -22 -8 -22 -8 -10 C-8 10 -44 10 -44 -10 Z" fill="#2b2340" ${S}/>` },

  // ---------- neck ----------
  bowtie: { slot: 'neck', name: 'Bow tie', price: 8, svg: `
    <path d="M0 0 L-34 -18 L-34 18 Z M0 0 L34 -18 L34 18 Z" fill="#e8476b" ${S}/>
    <circle r="9" fill="#ff7a59" ${s3}/>` },
  scarf: { slot: 'neck', name: 'Stripy scarf', price: 14, svg: `
    <path d="M-62 -12 C -30 8, 30 8, 62 -12 L 64 6 C 30 28, -30 28, -64 6 Z" fill="#ff7a59" ${S}/>
    <path d="M-30 4 l-2 20 M0 8 l0 20 M30 4 l2 20" stroke="#ffd23f" stroke-width="8"/>
    <path d="M30 12 L40 70 L18 72 L14 18 Z" fill="#ff7a59" ${S}/>
    <path d="M22 40 l18 -2 M24 58 l16 -2" stroke="#ffd23f" stroke-width="7"/>` },
  medal: { slot: 'neck', name: 'Gold medal', price: 30, svg: `
    <path d="M-40 -14 L-8 40 M40 -14 L8 40" stroke="#4fb3e8" stroke-width="12" stroke-linecap="round"/>
    <circle cx="0" cy="52" r="22" fill="#ffc93c" ${S}/>
    <path d="M0 40 l4 8 9 1 -7 6 2 9 -8 -5 -8 5 2 -9 -7 -6 9 -1 z" fill="#fff3c4"/>` },
  pearls: { slot: 'neck', name: 'Pearl necklace', price: 20, svg: `
    ${Array.from({ length: 11 }, (_, i) => { const x = -50 + i * 10; return `<circle cx="${x}" cy="${-6 + (x * x) / 120}" r="6.5" fill="#fffaf0" stroke="${L}" stroke-width="2"/>`; }).join('')}
    <circle cx="0" cy="16" r="9" fill="#ff9ec4" stroke="${L}" stroke-width="2.5"/>` },
  tie: { slot: 'neck', name: 'Smart tie', price: 12, svg: `
    <path d="M-10 -6 H10 L6 8 H-6 Z" fill="#4fb3e8" ${s3}/>
    <path d="M-6 8 H6 L14 58 L0 74 L-14 58 Z" fill="#4fb3e8" ${s3}/>
    <path d="M-8 26 L10 18 M-11 44 L12 34 M-12 62 L13 52" stroke="#ffd23f" stroke-width="4"/>` },
  bell: { slot: 'neck', name: 'Bell collar', price: 10, svg: `
    <path d="M-56 -10 C-30 6 30 6 56 -10 L56 2 C30 18 -30 18 -56 2 Z" fill="#e8476b" ${s3}/>
    <circle cx="0" cy="22" r="12" fill="#ffc93c" ${s3}/>
    <path d="M-8 24 h16 M0 24 v8" stroke="${L}" stroke-width="2.5"/>` },
  bandana: { slot: 'neck', name: 'Bandana', price: 10, svg: `
    <path d="M-58 -10 C-30 6 30 6 58 -10 L0 50 Z" fill="#4fb3e8" ${S}/>
    ${[[-30, 2], [-10, 8], [12, 8], [32, 2], [-14, 24], [8, 26], [0, 40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="#fff"/>`).join('')}` },

  // ---------- toys (beside the pet) ----------
  ball: { slot: 'side', name: 'Bouncy ball', price: 8, svg: `
    <circle cx="0" cy="-32" r="30" fill="#e8476b" ${S}/>
    <path d="M-30 -32 C-12 -20 12 -20 30 -32" fill="none" stroke="#fff" stroke-width="7"/>
    <path d="M-16 -48 q6 -6 14 -6" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".8"/>` },
  teddy: { slot: 'side', name: 'Teddy bear', price: 18, svg: `
    <circle cx="-18" cy="-84" r="10" fill="#c98c4d" ${s3}/><circle cx="18" cy="-84" r="10" fill="#c98c4d" ${s3}/>
    <ellipse cx="0" cy="-30" rx="28" ry="30" fill="#c98c4d" ${S}/>
    <ellipse cx="0" cy="-26" rx="16" ry="18" fill="#efc99a"/>
    <circle cx="0" cy="-68" r="24" fill="#c98c4d" ${S}/>
    <ellipse cx="0" cy="-60" rx="10" ry="8" fill="#efc99a"/>
    <circle cx="-8" cy="-72" r="3" fill="${L}"/><circle cx="8" cy="-72" r="3" fill="${L}"/><circle cx="0" cy="-62" r="3" fill="${L}"/>
    <ellipse cx="-20" cy="-4" rx="10" ry="7" fill="#c98c4d" ${s3}/><ellipse cx="20" cy="-4" rx="10" ry="7" fill="#c98c4d" ${s3}/>` },
  balloon: { slot: 'side', name: 'Balloon', price: 6, vb: '-50 -200 100 205', svg: `
    <path d="M0 0 C-12 -30 12 -60 -2 -100" fill="none" stroke="${L}" stroke-width="2.5"/>
    <ellipse cx="0" cy="-140" rx="32" ry="40" fill="#7b6cf6" ${S}/>
    <path d="M-5 -98 L5 -98 L0 -104 Z" fill="#7b6cf6" ${s3}/>
    <path d="M-16 -158 q6 -10 16 -10" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".7"/>` },
  guitar: { slot: 'side', name: 'Guitar', price: 24, vb: '-50 -150 100 155', svg: `
    <rect x="-6" y="-140" width="12" height="76" rx="3" fill="#8a5a2b" ${s3}/>
    <rect x="-10" y="-146" width="20" height="18" rx="4" fill="#5b3a29" ${s3}/>
    <circle cx="0" cy="-26" r="28" fill="#e0883a" ${S}/><circle cx="0" cy="-60" r="21" fill="#e0883a" ${S}/>
    <path d="M-20 -60 C-10 -50 10 -50 20 -60" fill="#e0883a"/>
    <circle cx="0" cy="-40" r="9" fill="${L}"/>
    <rect x="-12" y="-16" width="24" height="6" rx="2" fill="#5b3a29"/>
    <path d="M-3 -136 V-13 M3 -136 V-13" stroke="#fff" stroke-width="1.2"/>` },
  drum: { slot: 'side', name: 'Drum', price: 18, svg: `
    <path d="M-36 -54 V-10 C-36 2 36 2 36 -10 V-54" fill="#e8476b" ${S}/>
    <path d="M-36 -46 L-18 -12 L0 -46 L18 -12 L36 -46" fill="none" stroke="#ffd23f" stroke-width="4"/>
    <ellipse cx="0" cy="-54" rx="36" ry="11" fill="#fff" ${S}/>
    <path d="M-30 -86 L-6 -58 M30 -86 L6 -58" stroke="#c98c4d" stroke-width="6" stroke-linecap="round"/>
    <circle cx="-30" cy="-86" r="5" fill="#fff" ${s3}/><circle cx="30" cy="-86" r="5" fill="#fff" ${s3}/>` },
  duck: { slot: 'side', name: 'Rubber duck', price: 8, svg: `
    <path d="M-38 -24 C-38 -4 30 4 34 -18 C36 -30 22 -34 14 -30 C14 -40 -2 -44 -12 -38 C-24 -44 -40 -40 -38 -24 Z" fill="#ffd23f" ${S}/>
    <circle cx="16" cy="-52" r="18" fill="#ffd23f" ${S}/>
    <path d="M32 -54 Q46 -52 44 -44 Q36 -42 30 -46 Z" fill="#ff8a3d" ${s3}/>
    <circle cx="20" cy="-56" r="3.5" fill="${L}"/>
    <path d="M-18 -22 q12 -12 24 0" fill="none" stroke="#e0a21a" stroke-width="4" stroke-linecap="round"/>` },
  book: { slot: 'side', name: 'Story book', price: 10, svg: `
    <path d="M-42 -6 L0 2 L42 -6 L42 -58 L0 -50 L-42 -58 Z" fill="#4fb3e8" ${S}/>
    <path d="M-36 -10 L0 -4 L36 -10 L36 -60 L0 -54 L-36 -60 Z" fill="#fff" ${s3}/>
    <path d="M0 -54 V-4 M-28 -48 l20 4 M-28 -38 l20 4 M-28 -28 l16 3 M8 -44 l20 -4 M8 -34 l20 -4" stroke="#8b8398" stroke-width="2.5" stroke-linecap="round"/>` },
  car: { slot: 'side', name: 'Toy car', price: 14, svg: `
    <path d="M-44 -14 V-34 Q-44 -40 -38 -40 H-22 L-10 -58 H18 L32 -40 H40 Q46 -40 46 -32 V-14 Z" fill="#4fb3e8" ${S}/>
    <path d="M-6 -54 H14 L24 -40 H-16 Z" fill="#c9ecfb" ${s3}/>
    <circle cx="-24" cy="-12" r="11" fill="${L}"/><circle cx="26" cy="-12" r="11" fill="${L}"/>
    <circle cx="-24" cy="-12" r="4" fill="#ddd"/><circle cx="26" cy="-12" r="4" fill="#ddd"/>
    <circle cx="40" cy="-30" r="4" fill="#ffd23f"/>` },

  // ---------- seasonal: spring ----------
  butterfly: { slot: 'hat', season: 'spring', name: 'Butterfly clip', price: 14, vb: '-20 -56 92 86', svg: `
    <g transform="translate(26 -14) rotate(-12)">
    <path d="M0 0 C-14 -30 -40 -22 -30 -4 C-40 10 -20 22 0 4 Z M0 0 C14 -30 40 -22 30 -4 C40 10 20 22 0 4 Z" fill="#b9a7ff" ${s3}/>
    <circle cx="-16" cy="-8" r="5" fill="#ff9ec4"/><circle cx="16" cy="-8" r="5" fill="#ff9ec4"/>
    <ellipse cx="0" cy="0" rx="4" ry="14" fill="${L}"/><path d="M-2 -14 L-8 -24 M2 -14 L8 -24" stroke="${L}" stroke-width="2.5"/></g>` },
  daisychain: { slot: 'neck', season: 'spring', name: 'Daisy chain', price: 12, svg: `
    ${Array.from({ length: 7 }, (_, i) => { const x = -48 + i * 16; return flower(x, -4 + (x * x) / 160, '#fff', 0.8); }).join('')}` },
  flowerpot: { slot: 'side', season: 'spring', name: 'Flower pot', price: 12, svg: `
    <path d="M0 -40 V-80" stroke="#3f7d4f" stroke-width="5"/>
    <path d="M0 -56 q-16 -2 -20 -14 q16 0 20 14 M0 -64 q16 -2 20 -14 q-16 0 -20 14" fill="#5aa64a"/>
    ${flower(0, -88, '#ff7a59', 1.3)}
    <path d="M-28 -40 H28 L22 0 H-22 Z" fill="#d9774a" ${S}/>
    <rect x="-32" y="-46" width="64" height="12" rx="3" fill="#c9653a" ${s3}/>` },
  wateringcan: { slot: 'side', season: 'spring', name: 'Watering can', price: 12, svg: `
    <path d="M-30 -60 C-30 -76 10 -76 10 -60" fill="none" stroke="${L}" stroke-width="5"/>
    <path d="M-34 0 L-38 -58 H14 L10 0 Z" fill="#4fb3e8" ${S}/>
    <path d="M10 -30 L44 -58" stroke="${L}" stroke-width="9" stroke-linecap="round"/><path d="M10 -30 L44 -58" stroke="#4fb3e8" stroke-width="5" stroke-linecap="round"/>
    <ellipse cx="46" cy="-60" rx="8" ry="5" transform="rotate(-40 46 -60)" fill="#4fb3e8" ${s3}/>` },

  // ---------- seasonal: Easter ----------
  bunnyears: { slot: 'hat', season: 'easter', name: 'Bunny ears', price: 12, svg: `
    <path d="M-50 -4 C-30 -18 30 -18 50 -4" fill="none" stroke="#ff9ec4" stroke-width="7" stroke-linecap="round"/>
    <ellipse cx="-20" cy="-52" rx="13" ry="38" transform="rotate(-10 -20 -52)" fill="#fff" ${s3}/>
    <ellipse cx="20" cy="-52" rx="13" ry="38" transform="rotate(10 20 -52)" fill="#fff" ${s3}/>
    <ellipse cx="-20" cy="-50" rx="6" ry="26" transform="rotate(-10 -20 -50)" fill="#ff9ec4"/>
    <ellipse cx="20" cy="-50" rx="6" ry="26" transform="rotate(10 20 -50)" fill="#ff9ec4"/>` },
  bonnet: { slot: 'hat', season: 'easter', name: 'Easter bonnet', price: 18, svg: `
    <ellipse cx="0" cy="-6" rx="70" ry="14" fill="#f7d98b" ${S}/>
    <path d="M-38 -10 C-38 -58 38 -58 38 -10 Z" fill="#f7d98b" ${S}/>
    <path d="M-38 -16 C-20 -8 20 -8 38 -16" fill="none" stroke="#b9a7ff" stroke-width="8"/>
    ${flower(-22, -34, '#ff9ec4', 0.8)}${flower(0, -44, '#ffe680', 0.8)}${flower(22, -34, '#8fd3f4', 0.8)}
    <ellipse cx="44" cy="-30" rx="9" ry="12" fill="#9be0a8" ${s3}/>` },
  chick: { slot: 'side', season: 'easter', name: 'Fluffy chick', price: 14, svg: `
    <path d="M-10 0 l-4 8 M-10 0 l0 8 M10 0 l0 8 M10 0 l4 8" stroke="#ff8a3d" stroke-width="3" stroke-linecap="round"/>
    <ellipse cx="0" cy="-24" rx="28" ry="24" fill="#ffe14d" ${S}/>
    <circle cx="0" cy="-56" r="18" fill="#ffe14d" ${S}/>
    <path d="M-4 -52 L4 -52 L0 -44 Z" fill="#ff8a3d" ${s3}/>
    <circle cx="-7" cy="-60" r="3" fill="${L}"/><circle cx="7" cy="-60" r="3" fill="${L}"/>
    <path d="M-2 -74 q2 -8 6 -6" stroke="${L}" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M-26 -26 q-10 4 -6 14" fill="none" stroke="#e0b21a" stroke-width="4" stroke-linecap="round"/>` },
  eggbasket: { slot: 'side', season: 'easter', name: 'Egg basket', price: 16, svg: `
    <path d="M-34 -36 C-34 -80 34 -80 34 -36" fill="none" stroke="#b5793f" stroke-width="7"/>
    <ellipse cx="-16" cy="-38" rx="11" ry="14" fill="#ff9ec4" ${s3}/><ellipse cx="2" cy="-42" rx="11" ry="14" fill="#8fd3f4" ${s3}/><ellipse cx="20" cy="-38" rx="11" ry="14" fill="#ffe680" ${s3}/>
    <path d="M-40 -34 H40 L30 0 H-30 Z" fill="#c98c4d" ${S}/>
    <path d="M-36 -22 H36 M-32 -10 H32" stroke="#8a5a2b" stroke-width="3"/>` },

  // ---------- seasonal: summer ----------
  lei: { slot: 'neck', season: 'summer', name: 'Flower garland', price: 14, svg: `
    ${Array.from({ length: 9 }, (_, i) => { const x = -52 + i * 13; return flower(x, -6 + (x * x) / 130, ['#ff7a59', '#ff9ec4', '#ffd23f'][i % 3], 0.75); }).join('')}` },
  beachball: { slot: 'side', season: 'summer', name: 'Beach ball', price: 10, svg: `
    <circle cx="0" cy="-32" r="30" fill="#fff" ${S}/>
    <path d="M0 -62 C-16 -50 -16 -14 0 -2 C16 -14 16 -50 0 -62" fill="#e8476b"/>
    <path d="M-30 -32 C-18 -22 18 -22 30 -32 C18 -42 -18 -42 -30 -32" fill="#4fb3e8" opacity=".85"/>
    <circle cx="0" cy="-32" r="30" fill="none" ${S}/><circle cx="0" cy="-32" r="5" fill="#ffd23f" ${s3}/>` },
  bucket: { slot: 'side', season: 'summer', name: 'Bucket and spade', price: 12, svg: `
    <path d="M18 -2 L34 -86" stroke="#c98c4d" stroke-width="6" stroke-linecap="round"/>
    <path d="M10 -8 C6 -22 26 -26 24 -10 Z" fill="#ffd23f" ${s3}/>
    <path d="M-24 -48 C-24 -72 20 -72 20 -48" fill="none" stroke="${L}" stroke-width="4"/>
    <path d="M-30 -48 H26 L18 0 H-22 Z" fill="#e8476b" ${S}/>
    <path d="M-28 -36 H24" stroke="#ffd23f" stroke-width="5"/>` },
  sandcastle: { slot: 'side', season: 'summer', name: 'Sandcastle', price: 14, svg: `
    <path d="M-40 0 V-40 H-32 V-48 H-24 V-40 H-16 V-48 H-8 V-60 H-2 V-52 H4 V-60 H10 V-48 H16 V-40 H24 V-48 H32 V-40 H40 V0 Z" fill="#f0c45a" ${S}/>
    <path d="M1 -60 V-90" stroke="${L}" stroke-width="3"/><path d="M1 -90 L22 -82 L1 -74 Z" fill="#e8476b" ${s3}/>
    <path d="M-8 0 V-16 Q0 -26 8 -16 V0" fill="#c9963a" ${s3}/>` },

  // ---------- seasonal: autumn ----------
  leafcrown: { slot: 'hat', season: 'autumn', name: 'Leaf crown', price: 14, svg: `
    <path d="M-60 -4 C-30 -22 30 -22 60 -4" fill="none" stroke="#8a5a2b" stroke-width="6" stroke-linecap="round"/>
    ${[[-48, -8, -40, '#e8742e'], [-26, -16, -18, '#d9a21b'], [0, -20, 0, '#c2492a'], [26, -16, 18, '#e8742e'], [48, -8, 40, '#d9a21b']].map(([x, y, r, c]) => `<path transform="translate(${x} ${y}) rotate(${r})" d="M0 0 C-12 -8 -12 -26 0 -34 C12 -26 12 -8 0 0 Z M0 0 V-30" fill="${c}" ${s3}/>`).join('')}` },
  umbrella: { slot: 'side', season: 'autumn', name: 'Umbrella', price: 14, vb: '-60 -130 120 135', svg: `
    <path d="M0 -100 V-8 Q0 4 -12 2" fill="none" stroke="${L}" stroke-width="5" stroke-linecap="round"/>
    <path d="M-56 -86 C-50 -130 50 -130 56 -86 Q42 -96 28 -86 Q14 -96 0 -86 Q-14 -96 -28 -86 Q-42 -96 -56 -86 Z" fill="#7b6cf6" ${S}/>
    <path d="M0 -122 C-14 -110 -24 -96 -28 -86 M0 -122 C14 -110 24 -96 28 -86" fill="none" stroke="#5a4bd8" stroke-width="3"/>` },
  hedgehog: { slot: 'side', season: 'autumn', name: 'Hedgehog friend', price: 16, svg: `
    <path d="M-40 0 C-44 -20 -36 -44 -12 -50 L-6 -60 L0 -50 L8 -58 L12 -48 L22 -54 L22 -42 L32 -44 L28 -32 L38 -28 L30 -18 C34 -10 32 -4 28 0 Z" fill="#8a5a2b" ${S}/>
    <path d="M-40 0 C-50 -6 -56 -16 -46 -24 C-38 -28 -30 -22 -26 -14 C-24 -6 -30 0 -40 0 Z" fill="#e3b98a" ${s3}/>
    <circle cx="-54" cy="-20" r="4" fill="${L}"/><circle cx="-38" cy="-18" r="3" fill="${L}"/>
    <path d="M-20 -30 l6 -6 M-4 -36 l6 -6 M10 -30 l6 -6" stroke="#5b3a29" stroke-width="3" stroke-linecap="round"/>` },

  // ---------- seasonal: Halloween (spooky, cartoon-scary) ----------
  witchhat: { slot: 'hat', season: 'halloween', name: 'Witch\'s hat', price: 18, svg: `
    <ellipse cx="0" cy="-6" rx="64" ry="12" fill="#2b2340" ${S}/>
    <path d="M-36 -10 L-6 -78 Q4 -100 30 -96 Q8 -86 10 -70 L36 -10 Z" fill="#2b2340" ${S}/>
    <path d="M-34 -16 Q0 -8 34 -16 L32 -26 Q0 -18 -32 -26 Z" fill="#7b6cf6"/>
    <rect x="-8" y="-28" width="16" height="14" rx="2" fill="none" stroke="#ffd23f" stroke-width="3"/>` },
  mask: { slot: 'eyes', season: 'halloween', name: 'Masquerade mask', price: 14, svg: `
    <path fill-rule="evenodd" d="M-60 -6 C-54 -28 -20 -28 -6 -12 Q0 -6 6 -12 C20 -28 54 -28 60 -6 C54 18 20 20 6 6 Q0 2 -6 6 C-20 20 -54 18 -60 -6 Z ${hole(-26, -2, 13, 10)} ${hole(26, -2, 13, 10)}" fill="#1d1630" ${S}/>
    <path d="M-56 -10 l-10 -18 M56 -10 l10 -18" stroke="#c9302c" stroke-width="5" stroke-linecap="round"/>
    <path d="M-44 -18 l6 -4 M44 -18 l-6 -4" stroke="#c9302c" stroke-width="3" stroke-linecap="round"/>` },
  monstereyes: { slot: 'eyes', season: 'halloween', name: 'Monster eyes', price: 16, svg: `
    ${[-26, 26].map((x, i) => `<circle cx="${x}" cy="-2" r="21" fill="#fff" ${S}/>
      <path d="M${x - 18} -8 l6 3 4 -4 M${x + 16} 6 l-6 -2 -3 5 M${x - 6} 16 l2 -6" stroke="#c9302c" stroke-width="2" fill="none"/>
      <circle cx="${x + (i ? 6 : -4)}" cy="${i ? 4 : -6}" r="9" fill="#7ccf3a" stroke="${L}" stroke-width="2"/>
      <circle cx="${x + (i ? 7 : -4)}" cy="${i ? 5 : -6}" r="4.5" fill="#111"/>`).join('')}` },
  spider: { slot: 'hat', season: 'halloween', name: 'Pet spider', price: 14, vb: '-60 -120 120 140', svg: `
    <path d="M0 -118 V-30" stroke="#ddd" stroke-width="2"/>
    ${[-1, 1].map((d) => `<path d="M${d * 8} -22 q${d * 18} -18 ${d * 30} -6 M${d * 9} -16 q${d * 22} -6 ${d * 32} 6 M${d * 8} -10 q${d * 20} 4 ${d * 28} 18 M${d * 6} -6 q${d * 14} 10 ${d * 18} 24" fill="none" stroke="#111" stroke-width="4" stroke-linecap="round"/>`).join('')}
    <ellipse cx="0" cy="-12" rx="14" ry="16" fill="#1d1630" ${s3}/><circle cx="0" cy="-30" r="9" fill="#1d1630" ${s3}/>
    <circle cx="-4" cy="-31" r="2.5" fill="#ff3b3b"/><circle cx="4" cy="-31" r="2.5" fill="#ff3b3b"/>
    <path d="M-6 -12 l6 -6 6 6 -6 6z" fill="#c9302c"/>` },
  cape: { slot: 'neck', season: 'halloween', name: 'Vampire cape', price: 20, svg: `
    <path d="M-12 0 L-66 -48 L-58 16 L-52 92 L-28 92 L-14 10 Z" fill="#1d1630" ${S}/>
    <path d="M12 0 L66 -48 L58 16 L52 92 L28 92 L14 10 Z" fill="#1d1630" ${S}/>
    <path d="M-14 2 L-56 -36 L-50 12 Z M14 2 L56 -36 L50 12 Z" fill="#c9302c"/>
    <circle cx="0" cy="4" r="9" fill="#ffc93c" ${s3}/><circle cx="0" cy="4" r="3.5" fill="#c9302c"/>` },
  pumpkin: { slot: 'side', season: 'halloween', name: 'Jack-o\'-lantern', price: 14, svg: `
    <path d="M0 -58 C0 -68 6 -72 10 -74" fill="none" stroke="#3f5a2e" stroke-width="6" stroke-linecap="round"/>
    <ellipse cx="0" cy="-30" rx="38" ry="30" fill="#ff7a1a" ${S}/>
    <path d="M0 -58 C-14 -46 -14 -12 0 -2 M0 -58 C14 -46 14 -12 0 -2" fill="none" stroke="#c9501f" stroke-width="3"/>
    <path d="M-24 -44 L-8 -36 L-20 -30 Z M24 -44 L8 -36 L20 -30 Z M-2 -32 l2 -6 2 6z" fill="#ffe14d" stroke="#8a2a0e" stroke-width="1.5"/>
    <path d="M-26 -22 L-18 -16 L-12 -24 L-6 -14 L0 -24 L6 -14 L12 -24 L18 -16 L26 -22 C20 -6 -20 -6 -26 -22 Z" fill="#ffe14d" stroke="#8a2a0e" stroke-width="1.5"/>` },
  ghost: { slot: 'side', season: 'halloween', name: 'Ghost', price: 16, vb: '-56 -110 112 116', svg: `
    <path d="M-30 0 V-56 C-30 -100 30 -100 30 -56 V0 C24 -10 18 -10 14 0 C10 -10 4 -10 0 0 C-4 -10 -10 -10 -14 0 C-18 -10 -24 -10 -30 0 Z" fill="#eef3ff" opacity=".92" ${S}/>
    <path d="M-22 -50 C-20 -30 52 -60 46 -84" fill="none" stroke="#eef3ff" stroke-width="10" stroke-linecap="round" opacity=".6"/>
    <ellipse cx="-11" cy="-62" rx="7" ry="11" fill="#111"/><ellipse cx="11" cy="-62" rx="7" ry="11" fill="#111"/>
    <ellipse cx="0" cy="-38" rx="7" ry="10" fill="#111"/>` },
  blackcat: { slot: 'side', season: 'halloween', name: 'Black cat', price: 16, svg: `
    <path d="M16 -6 C44 -10 48 -50 30 -66 C26 -70 20 -64 26 -60 C36 -48 34 -22 14 -18" fill="#1d1630" ${s3}/>
    <ellipse cx="0" cy="-22" rx="24" ry="24" fill="#1d1630" ${s3}/>
    <path d="M-20 -62 L-18 -84 L-6 -70 Z M20 -62 L18 -84 L6 -70 Z" fill="#1d1630" ${s3}/>
    <circle cx="0" cy="-58" r="20" fill="#1d1630" ${s3}/>
    <ellipse cx="-8" cy="-60" rx="5" ry="6" fill="#ffe14d"/><ellipse cx="8" cy="-60" rx="5" ry="6" fill="#ffe14d"/>
    <path d="M-8 -64 v8 M8 -64 v8" stroke="#111" stroke-width="2.5"/>
    <path d="M-3 -50 h6 l-3 3z" fill="#ff9ec4"/>` },
  cauldron: { slot: 'side', season: 'halloween', name: 'Bubbling cauldron', price: 18, svg: `
    <path d="M-28 0 l-6 8 M28 0 l6 8" stroke="${L}" stroke-width="5" stroke-linecap="round"/>
    <path d="M-40 -46 C-46 -6 -20 2 0 2 C20 2 46 -6 40 -46 Z" fill="#2b2340" ${S}/>
    <ellipse cx="0" cy="-46" rx="44" ry="10" fill="#6bd13a" ${S}/>
    <circle cx="-14" cy="-56" r="7" fill="#9be05a" ${s3}/><circle cx="6" cy="-62" r="5" fill="#9be05a" ${s3}/><circle cx="18" cy="-74" r="4" fill="#9be05a" ${s3}/>
    <path d="M-30 -20 q4 -10 10 -14" stroke="#4a3f66" stroke-width="4" fill="none" stroke-linecap="round"/>` },
  gravestone: { slot: 'side', season: 'halloween', name: 'Gravestone', price: 12, svg: `
    <path d="M-30 0 V-56 C-30 -86 30 -86 30 -56 V0 Z" fill="#9aa2ad" ${S}/>
    <path d="M-16 -54 h32 M-12 -42 h24 M-14 -30 h28" stroke="#6b7380" stroke-width="5" stroke-linecap="round"/>
    <path d="M-36 0 h72" stroke="#3f5a2e" stroke-width="7" stroke-linecap="round"/>
    <path d="M18 -70 l6 -10" stroke="#6b7380" stroke-width="2"/>` },

  // ---------- birthday week (the date is set in Settings, kept on the device) ----------
  bdaycrown: { slot: 'hat', season: 'birthday', name: 'Birthday crown', price: 20, svg: `
    <path d="M-46 0 L-50 -58 L-26 -32 L0 -66 L26 -32 L50 -58 L46 0 Z" fill="#ff9ec4" ${S}/>
    <rect x="-46" y="-16" width="92" height="16" fill="#e8476b" ${s3}/>
    ${[-50, 0, 50].map((x) => `<circle cx="${x}" cy="${x ? -60 : -68}" r="7" fill="#ffd23f" ${s3}/>`).join('')}
    <path d="M-30 -8 h8 M-12 -8 h8 M6 -8 h8 M24 -8 h8" stroke="#fff" stroke-width="4" stroke-linecap="round"/>` },
  rosette: { slot: 'neck', season: 'birthday', name: 'Birthday badge', price: 12, svg: `
    <path d="M-10 26 L-18 66 L-6 58 L0 70 L4 30 M10 26 L18 66 L6 58" fill="#4fb3e8" ${s3}/>
    <circle cx="0" cy="20" r="24" fill="#ffd23f" ${S}/>
    ${Array.from({ length: 12 }, (_, i) => `<path d="M0 -6 l4 -6 -8 0z" transform="translate(0 20) rotate(${i * 30}) translate(0 -18)" fill="#ff7a59"/>`).join('')}
    <circle cx="0" cy="20" r="14" fill="#fff" ${s3}/>
    <path d="M0 13 l2.4 5 5.4 .6 -4 3.6 1.2 5.4 -5 -2.8 -5 2.8 1.2 -5.4 -4 -3.6 5.4 -.6z" fill="#e8476b"/>` },
  balloons: { slot: 'side', season: 'birthday', name: 'Balloon bunch', price: 14, vb: '-60 -210 120 215', svg: `
    <path d="M0 0 L-24 -110 M0 0 L4 -126 M0 0 L28 -104" stroke="${L}" stroke-width="2" fill="none"/>
    ${[[-24, -146, '#e8476b'], [28, -140, '#ffd23f'], [4, -166, '#4fb3e8']].map(([x, y, c]) => `<ellipse cx="${x}" cy="${y}" rx="24" ry="30" fill="${c}" ${S}/><path d="M${x - 10} ${y - 14} q4 -8 12 -8" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/>`).join('')}
    <path d="M-6 2 q6 -8 12 0" stroke="#e8476b" stroke-width="5" fill="none"/>` },
  popper: { slot: 'side', season: 'birthday', name: 'Party popper', price: 10, svg: `
    <path d="M-20 0 L8 -14 L-6 -44 Z" fill="#7b6cf6" ${S}/>
    <path d="M-12 -6 L-2 -12 M-16 -20 L-4 -26" stroke="#ffd23f" stroke-width="4"/>
    <path d="M4 -34 q12 -20 4 -40 M8 -30 q22 -12 30 -36 M10 -24 q26 4 36 -16" fill="none" stroke-width="4" stroke-linecap="round" stroke="#e8476b"/>
    ${[[14, -76, '#4fb3e8'], [40, -70, '#ffd23f'], [48, -44, '#2fa84f'], [28, -54, '#ff7a59']].map(([x, y, c]) => `<rect x="${x}" y="${y}" width="8" height="5" rx="2" fill="${c}" transform="rotate(30 ${x} ${y})"/>`).join('')}` },

  // ---------- seasonal: winter ----------
  earmuffs: { slot: 'hat', season: 'winter', name: 'Earmuffs', price: 14, vb: '-90 -62 180 124', svg: `
    <path d="M-60 30 C-64 -56 64 -56 60 30" fill="none" stroke="${L}" stroke-width="10" stroke-linecap="round"/>
    <path d="M-60 30 C-64 -56 64 -56 60 30" fill="none" stroke="#e8476b" stroke-width="5" stroke-linecap="round"/>
    <circle cx="-64" cy="34" r="20" fill="#fff" ${S}/><circle cx="64" cy="34" r="20" fill="#fff" ${S}/>
    <circle cx="-64" cy="34" r="10" fill="#ffd6e6"/><circle cx="64" cy="34" r="10" fill="#ffd6e6"/>` },
  skigoggles: { slot: 'eyes', season: 'winter', name: 'Snow goggles', price: 14, svg: `
    <path d="M-68 -2 H68" stroke="#2b2340" stroke-width="10" stroke-linecap="round"/>
    <rect x="-52" y="-18" width="104" height="34" rx="16" fill="#ff9a3d" ${S}/>
    <path d="M-40 -8 q10 -6 24 -6 M10 -8 q10 -6 24 -6" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"/>` },
  snowman: { slot: 'side', season: 'winter', name: 'Snowman', price: 16, vb: '-50 -130 100 135', svg: `
    <circle cx="0" cy="-30" r="30" fill="#fff" ${S}/>
    <circle cx="0" cy="-78" r="22" fill="#fff" ${S}/>
    <rect x="-16" y="-122" width="32" height="26" rx="3" fill="#2b2340" ${s3}/><rect x="-24" y="-100" width="48" height="6" rx="3" fill="#2b2340"/>
    <circle cx="-7" cy="-82" r="3" fill="${L}"/><circle cx="7" cy="-82" r="3" fill="${L}"/>
    <path d="M0 -76 L18 -72 L0 -70 Z" fill="#ff8a3d"/>
    <path d="M-20 -58 Q0 -50 20 -58" stroke="#e8476b" stroke-width="8" stroke-linecap="round" fill="none"/>
    <circle cx="0" cy="-36" r="3" fill="${L}"/><circle cx="0" cy="-22" r="3" fill="${L}"/>` },

  // ---------- seasonal: Christmas ----------
  santahat: { slot: 'hat', season: 'christmas', name: 'Santa hat', price: 16, svg: `
    <path d="M-44 -10 C-40 -70 10 -96 52 -60 C38 -58 34 -46 36 -10 Z" fill="#e8476b" ${S}/>
    <circle cx="54" cy="-58" r="12" fill="#fff" ${S}/>
    <rect x="-52" y="-22" width="104" height="22" rx="11" fill="#fff" ${S}/>` },
  antlers: { slot: 'hat', season: 'christmas', name: 'Reindeer antlers', price: 16, svg: `
    <path d="M-50 -2 C-30 -16 30 -16 50 -2" fill="none" stroke="#8a5a2b" stroke-width="7" stroke-linecap="round"/>
    ${[-1, 1].map((d) => `<path d="M${d * 26} -12 C${d * 30} -40 ${d * 44} -56 ${d * 54} -80 M${d * 34} -36 L${d * 16} -56 M${d * 44} -56 L${d * 30} -78 M${d * 40} -48 L${d * 62} -56" fill="none" stroke="${L}" stroke-width="12" stroke-linecap="round"/>
      <path d="M${d * 26} -12 C${d * 30} -40 ${d * 44} -56 ${d * 54} -80 M${d * 34} -36 L${d * 16} -56 M${d * 44} -56 L${d * 30} -78 M${d * 40} -48 L${d * 62} -56" fill="none" stroke="#b5793f" stroke-width="6" stroke-linecap="round"/>`).join('')}` },
  elfhat: { slot: 'hat', season: 'christmas', name: 'Elf hat', price: 14, svg: `
    <path d="M-40 -8 C-34 -50 -10 -80 40 -92 C20 -70 30 -40 40 -8 Z" fill="#2fa84f" ${S}/>
    <circle cx="42" cy="-94" r="9" fill="#ffd23f" ${s3}/>
    <path d="M-46 -4 L-34 -20 L-22 -4 L-10 -20 L2 -4 L14 -20 L26 -4 L38 -20 L48 -4 Z" fill="#e8476b" ${s3}/>` },
  tinsel: { slot: 'neck', season: 'christmas', name: 'Tinsel', price: 10, svg: `
    <path d="M-60 -10 C-30 10 30 10 60 -10" fill="none" stroke="#2fa84f" stroke-width="14" stroke-linecap="round" stroke-dasharray="3 4"/>
    <path d="M-60 -10 C-30 10 30 10 60 -10" fill="none" stroke="#9be0a8" stroke-width="5" stroke-linecap="round"/>
    ${[[-40, 2, '#e8476b'], [-14, 8, '#ffd23f'], [14, 8, '#4fb3e8'], [40, 2, '#e8476b']].map(([x, y, c]) => `<circle cx="${x}" cy="${y + 10}" r="7" fill="${c}" stroke="${L}" stroke-width="2"/>`).join('')}` },
  present: { slot: 'side', season: 'christmas', name: 'Present', price: 14, svg: `
    <rect x="-34" y="-56" width="68" height="56" rx="4" fill="#e8476b" ${S}/>
    <rect x="-38" y="-66" width="76" height="16" rx="4" fill="#e8476b" ${S}/>
    <path d="M0 -66 V0" stroke="#ffd23f" stroke-width="10"/>
    <path d="M0 -66 C-14 -88 -32 -78 -18 -66 Z M0 -66 C14 -88 32 -78 18 -66 Z" fill="#ffd23f" ${s3}/>` },
};

export const FOOD = {
  // ---------- food ----------
  carrot: { kind: 'food', name: 'Carrot', price: 3, svg: `
    <path d="M30 34 L74 26 L40 88 Z" fill="#ff8a3d" ${S}/>
    <path d="M44 46 l10 4 M42 62 l8 3" stroke="#c9601f" stroke-width="4" stroke-linecap="round"/>
    <path d="M56 28 C 56 10, 70 6, 76 10 M58 30 C 66 18, 84 18, 88 26 M54 28 C 46 14, 52 4, 60 4" fill="none" stroke="#5aa64a" stroke-width="7" stroke-linecap="round"/>` },
  apple: { kind: 'food', name: 'Apple', price: 3, svg: `
    <path d="M50 30 C 26 18, 10 40, 16 62 C 22 86, 40 92, 50 86 C 60 92, 78 86, 84 62 C 90 40, 74 18, 50 30 Z" fill="#e8476b" ${S}/>
    <path d="M50 30 L54 12" stroke="${L}" stroke-width="5" stroke-linecap="round"/>
    <path d="M56 18 C 64 6, 80 8, 80 14 C 72 22, 62 22, 56 18 Z" fill="#5aa64a" ${s3}/>
    <path d="M28 46 q4 -8 12 -10" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".7"/>` },
  strawberry: { kind: 'food', name: 'Strawberry', price: 4, svg: `
    <path d="M50 92 C 20 70, 14 40, 30 30 C 40 24, 60 24, 70 30 C 86 40, 80 70, 50 92 Z" fill="#e8476b" ${S}/>
    ${[[36, 44], [52, 42], [66, 46], [42, 60], [58, 60], [50, 76]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.5" ry="3.5" fill="#ffe680"/>`).join('')}
    <path d="M30 30 L40 18 L50 28 L60 18 L70 30 Q50 38 30 30 Z" fill="#5aa64a" ${s3}/>` },
  banana: { kind: 'food', name: 'Banana', price: 3, svg: `
    <path d="M22 24 C14 60 40 86 80 78 C84 74 82 70 76 70 C46 72 30 52 32 24 Z" fill="#ffe14d" ${S}/>
    <path d="M20 22 L26 14 L34 22" fill="#8a5a2b" ${s3}/>
    <path d="M34 40 C36 56 48 66 64 68" fill="none" stroke="#e0b21a" stroke-width="3" stroke-linecap="round"/>` },
  grapes: { kind: 'food', name: 'Grapes', price: 4, svg: `
    <path d="M50 22 V8 M50 14 q12 -8 20 2" stroke="#5aa64a" stroke-width="5" stroke-linecap="round" fill="none"/>
    ${[[38, 32], [50, 30], [62, 32], [32, 46], [44, 46], [56, 46], [68, 46], [38, 60], [50, 60], [62, 60], [44, 74], [56, 74], [50, 86]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#9b6cd6" stroke="${L}" stroke-width="2.5"/>`).join('')}` },
  watermelon: { kind: 'food', name: 'Watermelon', price: 4, svg: `
    <path d="M10 40 A42 42 0 0 0 90 40 Z" fill="#2fa84f" ${S}/>
    <path d="M17 40 A35 35 0 0 0 83 40 Z" fill="#ff6b7d"/>
    <path d="M10 40 A42 42 0 0 0 90 40 Z" fill="none" ${S}/>
    ${[[32, 52], [50, 58], [68, 52], [42, 66], [58, 66]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="2.5" ry="4" fill="${L}"/>`).join('')}` },
  fish: { kind: 'food', name: 'Fish', price: 5, svg: `
    <path d="M14 50 C 30 24, 64 24, 78 50 C 64 76, 30 76, 14 50 Z" fill="#8fd3f4" ${S}/>
    <path d="M76 50 L94 32 L94 68 Z" fill="#8fd3f4" ${S}/>
    <circle cx="30" cy="46" r="4" fill="${L}"/>
    <path d="M46 38 q8 12 0 24 M58 38 q8 12 0 24" fill="none" stroke="#4fa0cf" stroke-width="4"/>` },
  sandwich: { kind: 'food', name: 'Sandwich', price: 5, svg: `
    <path d="M12 70 L50 22 L88 70 Z" fill="#f2d39b" ${S}/>
    <path d="M18 68 L50 30 L82 68" fill="none" stroke="#5aa64a" stroke-width="6"/>
    <path d="M22 74 L50 40 L78 74 Z" fill="#ffd6e6"/>
    <path d="M12 82 L50 34 L88 82 Z" fill="#f2d39b" ${S}/>` },
  pizza: { kind: 'food', name: 'Pizza slice', price: 6, svg: `
    <path d="M14 22 Q50 8 86 22 L50 92 Z" fill="#ffd23f" ${S}/>
    <path d="M14 22 Q50 8 86 22 L82 30 Q50 16 18 30 Z" fill="#d9954a" ${s3}/>
    <circle cx="40" cy="40" r="7" fill="#e8476b" ${s3}/><circle cx="60" cy="44" r="7" fill="#e8476b" ${s3}/><circle cx="50" cy="64" r="6" fill="#e8476b" ${s3}/>` },
  cheese: { kind: 'food', name: 'Cheese', price: 4, svg: `
    <path d="M12 70 L60 30 L90 46 L90 76 L12 76 Z" fill="#ffd23f" ${S}/>
    <path d="M12 70 L42 52 L90 46" fill="none" ${s3}/>
    <circle cx="34" cy="66" r="5" fill="#e0b21a"/><circle cx="62" cy="62" r="7" fill="#e0b21a"/><circle cx="80" cy="66" r="4" fill="#e0b21a"/>` },
  broccoli: { kind: 'food', name: 'Broccoli', price: 3, svg: `
    <path d="M42 90 L44 56 H56 L58 90 Z" fill="#9be0a8" ${s3}/>
    <circle cx="34" cy="44" r="16" fill="#2fa84f" ${s3}/><circle cx="66" cy="44" r="16" fill="#2fa84f" ${s3}/>
    <circle cx="50" cy="30" r="18" fill="#3fb45f" ${s3}/><circle cx="50" cy="52" r="14" fill="#2fa84f" ${s3}/>` },
  lettuce: { kind: 'food', name: 'Lettuce', price: 3, svg: `
    <path d="M50 88 C18 88 10 60 20 42 C14 26 34 12 50 20 C66 12 86 26 80 42 C90 60 82 88 50 88 Z" fill="#7ccf6b" ${S}/>
    <path d="M50 86 V30 M50 60 L32 44 M50 52 L68 38 M50 74 L30 64 M50 70 L72 60" stroke="#4f915c" stroke-width="3" stroke-linecap="round"/>` },
  leaves: { kind: 'food', name: 'Leafy branch', price: 4, svg: `
    <path d="M14 86 C34 64 54 44 88 18" fill="none" stroke="#8a5a2b" stroke-width="5" stroke-linecap="round"/>
    ${[[30, 66, -30], [44, 52, 40], [54, 46, -40], [66, 34, 30], [76, 28, -40], [86, 18, 20]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="13" transform="rotate(${r} ${x} ${y})" fill="#5aa64a" stroke="${L}" stroke-width="2"/>`).join('')}` },
  cookie: { kind: 'food', name: 'Cookie', price: 4, svg: `
    <circle cx="50" cy="52" r="38" fill="#e0a25e" ${S}/>
    ${[[36, 38], [60, 36], [46, 58], [66, 62], [32, 64], [54, 76]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#5b3a29"/>`).join('')}` },
  pancakes: { kind: 'food', name: 'Pancakes', price: 6, svg: `
    <ellipse cx="50" cy="80" rx="40" ry="10" fill="#fff" ${s3}/>
    ${[70, 58, 46].map((y) => `<ellipse cx="50" cy="${y}" rx="34" ry="10" fill="#e8b46a" ${s3}/>`).join('')}
    <path d="M30 42 Q50 30 70 42 Q72 54 64 60 Q60 50 56 60 Q50 48 44 56 Q38 46 30 42 Z" fill="#c9601f" opacity=".85"/>
    <rect x="42" y="30" width="16" height="10" rx="2" fill="#ffe680" ${s3}/>` },
  doughnut: { kind: 'food', name: 'Doughnut', price: 5, svg: `
    <path fill-rule="evenodd" d="${hole(50, 54, 38, 32)} ${hole(50, 52, 11, 8)}" fill="#e8b46a" ${S}/>
    <path fill-rule="evenodd" d="M16 48 C18 22 82 22 84 48 C84 58 76 58 72 54 C66 62 58 58 54 62 C48 58 42 64 36 58 C28 62 20 58 16 48 Z ${hole(50, 50, 11, 8)}" fill="#ff9ec4" ${s3}/>
    ${[[30, 38, '#4fb3e8'], [44, 32, '#ffd23f'], [62, 34, '#fff'], [72, 44, '#7b6cf6'], [34, 50, '#ffd23f']].map(([x, y, c]) => `<rect x="${x}" y="${y}" width="7" height="3" rx="1.5" fill="${c}" transform="rotate(30 ${x} ${y})"/>`).join('')}` },
  cupcake: { kind: 'food', name: 'Cupcake', price: 6, svg: `
    <path d="M24 54 L32 92 L68 92 L76 54 Z" fill="#7b6cf6" ${S}/>
    <path d="M40 56 L42 90 M58 56 L56 90" stroke="#5a4bd8" stroke-width="4"/>
    <path d="M18 56 C 10 40, 26 28, 36 32 C 38 16, 62 14, 66 30 C 78 26, 90 42, 82 56 Z" fill="#ff9ec4" ${S}/>
    <circle cx="52" cy="16" r="8" fill="#e8476b" ${s3}/>` },

  // seasonal food
  hotcrossbun: { kind: 'food', season: 'easter', name: 'Hot cross bun', price: 4, svg: `
    <path d="M12 70 C8 30 92 30 88 70 Z" fill="#d9954a" ${S}/>
    <path d="M24 46 Q50 38 76 46 M50 34 V70" stroke="#fff3c4" stroke-width="7" stroke-linecap="round" fill="none"/>
    <circle cx="34" cy="60" r="3" fill="#5b3a29"/><circle cx="66" cy="58" r="3" fill="#5b3a29"/>` },
  easteregg: { kind: 'food', season: 'easter', name: 'Chocolate egg', price: 6, svg: `
    <ellipse cx="50" cy="54" rx="30" ry="38" fill="#8a5a2b" ${S}/>
    <path d="M22 50 L32 42 L42 52 L52 42 L62 52 L72 42 L80 50" fill="none" stroke="#ffd23f" stroke-width="5"/>
    <path d="M36 30 q6 -8 14 -8" stroke="#c98c4d" stroke-width="5" stroke-linecap="round" fill="none"/>` },
  icelolly: { kind: 'food', season: 'summer', name: 'Ice lolly', price: 4, svg: `
    <rect x="44" y="70" width="12" height="24" rx="5" fill="#f2d39b" ${s3}/>
    <path d="M28 70 V30 C28 6 72 6 72 30 V70 Z" fill="#ff7a59" ${S}/>
    <path d="M28 44 H72" stroke="#ffd23f" stroke-width="10"/><path d="M28 58 H72" stroke="#ff9ec4" stroke-width="10"/>
    <path d="M28 70 V30 C28 6 72 6 72 30 V70 Z" fill="none" ${S}/>` },
  icecream: { kind: 'food', season: 'summer', name: 'Ice cream', price: 5, svg: `
    <path d="M30 50 L50 94 L70 50 Z" fill="#e8b46a" ${S}/>
    <path d="M36 58 L58 84 M46 52 L64 72 M40 70 L56 54" stroke="#c9963a" stroke-width="2.5"/>
    <circle cx="50" cy="38" r="20" fill="#ff9ec4" ${S}/><circle cx="36" cy="48" r="12" fill="#fff6ea" ${s3}/><circle cx="64" cy="48" r="12" fill="#fff6ea" ${s3}/>
    <circle cx="52" cy="16" r="6" fill="#e8476b" ${s3}/>` },
  blackberries: { kind: 'food', season: 'autumn', name: 'Blackberries', price: 4, svg: `
    ${[[34, 54], [66, 60]].map(([cx, cy]) => [[0, 0], [-8, -6], [8, -6], [-8, 6], [8, 6], [0, -12], [0, 12]].map(([x, y]) => `<circle cx="${cx + x}" cy="${cy + y}" r="6" fill="#4b2a5e" stroke="${L}" stroke-width="1.5"/>`).join('')).join('')}
    <path d="M34 38 q-4 -12 6 -18 M66 44 q4 -12 -4 -18" stroke="#5aa64a" stroke-width="4" fill="none" stroke-linecap="round"/>` },
  toffeeapple: { kind: 'food', season: 'halloween', name: 'Toffee apple', price: 5, svg: `
    <path d="M50 40 V6" stroke="#c98c4d" stroke-width="6" stroke-linecap="round"/>
    <path d="M50 40 C 28 28, 14 48, 20 68 C 26 88, 42 92, 50 88 C 58 92, 74 88, 80 68 C 86 48, 72 28, 50 40 Z" fill="#c9302c" ${S}/>
    <path d="M22 62 Q50 74 78 62 L80 70 Q50 82 20 70 Z" fill="#8a2a1e" opacity=".5"/>
    <path d="M30 50 q4 -6 10 -8" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none" opacity=".7"/>` },
  bdaycake: { kind: 'food', season: 'birthday', name: 'Birthday cake', price: 8, svg: `
    <ellipse cx="50" cy="86" rx="44" ry="8" fill="#fff" ${s3}/>
    <path d="M14 50 V80 C14 88 86 88 86 80 V50 Z" fill="#ff9ec4" ${S}/>
    <ellipse cx="50" cy="50" rx="36" ry="10" fill="#fff6ea" ${S}/>
    <path d="M14 62 q9 8 18 0 t18 0 t18 0 t18 0" fill="none" stroke="#fff" stroke-width="5"/>
    ${[34, 50, 66].map((x, i) => `<rect x="${x - 3}" y="28" width="6" height="18" rx="2" fill="${['#4fb3e8', '#ffd23f', '#7b6cf6'][i]}" ${s3}/><path d="M${x} 26 c-5 -6 0 -12 0 -16 c4 6 6 10 0 16z" fill="#ff8a2a"/>`).join('')}` },
  jelly: { kind: 'food', season: 'birthday', name: 'Jelly and ice cream', price: 6, svg: `
    <path d="M10 60 H90 C88 80 70 90 50 90 C30 90 12 80 10 60 Z" fill="#fff" ${S}/>
    <path d="M22 60 C20 36 36 30 46 30 C56 30 58 42 58 60 Z" fill="#e8476b" opacity=".9" ${S}/>
    <circle cx="70" cy="50" r="14" fill="#fff6ea" ${s3}/><circle cx="60" cy="56" r="10" fill="#fff6ea" ${s3}/>
    <path d="M30 42 q4 -6 10 -6" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/>
    <path d="M72 36 L82 18" stroke="#ff8a2a" stroke-width="5" stroke-linecap="round"/>` },
  eyeballs: { kind: 'food', season: 'halloween', name: 'Eyeball sweets', price: 4, svg: `
    ${[[34, 40], [64, 46], [46, 70]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="17" fill="#fff" ${s3}/>
      <path d="M${x - 14} ${y - 4} l5 2 3 -3 M${x + 12} ${y + 6} l-5 -1" stroke="#c9302c" stroke-width="1.8" fill="none"/>
      <circle cx="${x + [3, -3, 1][i]}" cy="${y + [2, 1, -3][i]}" r="7" fill="${['#4fb3e8', '#7ccf3a', '#a8692a'][i]}"/><circle cx="${x + [3, -3, 1][i]}" cy="${y + [2, 1, -3][i]}" r="3.5" fill="#111"/>`).join('')}` },
  wormjelly: { kind: 'food', season: 'halloween', name: 'Wormy jelly', price: 5, svg: `
    <path d="M14 78 H86 L80 88 H20 Z" fill="#fff" ${s3}/>
    <path d="M22 78 C18 40 30 22 50 22 C70 22 82 40 78 78 Z" fill="#6bd13a" opacity=".9" ${S}/>
    <path d="M34 50 c6 -8 12 8 18 0 s12 8 16 0" fill="none" stroke="#e8889a" stroke-width="6" stroke-linecap="round"/>
    <path d="M58 30 c4 6 -6 10 0 16" fill="none" stroke="#e8889a" stroke-width="5" stroke-linecap="round"/>
    <path d="M32 36 q4 -6 10 -8" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/>` },
  pumpkinsoup: { kind: 'food', season: 'halloween', name: 'Pumpkin soup', price: 5, svg: `
    <path d="M12 46 H88 C88 76 70 88 50 88 C30 88 12 76 12 46 Z" fill="#fff" ${S}/>
    <ellipse cx="50" cy="46" rx="38" ry="9" fill="#ff8a2a" ${s3}/>
    <path d="M38 34 q-6 -10 2 -18 M54 34 q-6 -10 2 -18" stroke="#c0c6d0" stroke-width="3" fill="none" stroke-linecap="round"/>` },
  mincepie: { kind: 'food', season: 'christmas', name: 'Mince pie', price: 5, svg: `
    <path d="M14 56 L22 80 H78 L86 56 Z" fill="#e8b46a" ${S}/>
    <ellipse cx="50" cy="54" rx="38" ry="12" fill="#f2c98a" ${S}/>
    <path d="M50 44 l4 7 8 1 -6 5 2 8 -8 -4 -8 4 2 -8 -6 -5 8 -1z" fill="#e8b46a" ${s3}/>
    <path d="M30 78 V60 M42 79 V62 M58 79 V62 M70 78 V60" stroke="#c9963a" stroke-width="2"/>` },
  gingerbread: { kind: 'food', season: 'christmas', name: 'Gingerbread man', price: 5, svg: `
    <path d="M50 10 C62 10 66 22 62 30 L80 38 C88 42 84 54 76 50 L64 46 L68 66 L78 84 C82 92 70 96 66 88 L50 72 L34 88 C30 96 18 92 22 84 L32 66 L36 46 L24 50 C16 54 12 42 20 38 L38 30 C34 22 38 10 50 10 Z" fill="#c9733a" ${S}/>
    <circle cx="44" cy="22" r="3" fill="#fff"/><circle cx="56" cy="22" r="3" fill="#fff"/><path d="M44 30 q6 5 12 0" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <circle cx="50" cy="44" r="3.5" fill="#e8476b"/><circle cx="50" cy="56" r="3.5" fill="#2fa84f"/>
    <path d="M22 44 l6 2 M78 44 l-6 2 M28 86 l6 -4 M72 86 l-6 -4" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>` },
  candycane: { kind: 'food', season: 'christmas', name: 'Candy cane', price: 3, svg: `
    <path d="M40 92 V36 C40 14 74 14 74 36 V42" fill="none" stroke="${L}" stroke-width="18" stroke-linecap="round"/>
    <path d="M40 92 V36 C40 14 74 14 74 36 V42" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round"/>
    <path d="M40 92 V36 C40 14 74 14 74 36 V42" fill="none" stroke="#e8476b" stroke-width="11" stroke-dasharray="8 8"/>` },
  pudding: { kind: 'food', season: 'christmas', name: 'Christmas pudding', price: 6, svg: `
    <path d="M14 62 C14 26 86 26 86 62 C86 82 14 82 14 62 Z" fill="#6b3f1f" ${S}/>
    <path d="M18 46 C26 30 74 30 82 46 Q76 54 70 46 Q62 56 56 46 Q48 56 42 46 Q34 56 28 46 Q22 54 18 46 Z" fill="#fff" ${s3}/>
    <path d="M44 30 q-8 -10 -14 -4 q4 8 14 4 M56 30 q8 -10 14 -4 q-4 8 -14 4" fill="#2fa84f" ${s3}/>
    <circle cx="50" cy="28" r="5" fill="#e8476b" ${s3}/>
    ${[[30, 64], [46, 70], [62, 62], [72, 70], [38, 56]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.5" fill="#2b1608"/>`).join('')}` },

  // ---------- drinks ----------
  water: { kind: 'drink', name: 'Water', price: 2, svg: `
    <path d="M26 14 L74 14 L68 90 L32 90 Z" fill="#e9f7ff" ${S}/>
    <path d="M30 40 L70 40 L67 88 L33 88 Z" fill="#8fd3f4"/>
    <path d="M26 14 L74 14 L68 90 L32 90 Z" fill="none" ${S}/>
    <path d="M40 52 v24" stroke="#fff" stroke-width="5" stroke-linecap="round"/>` },
  milk: { kind: 'drink', name: 'Milk', price: 3, svg: `
    <path d="M30 30 L42 12 L58 12 L70 30 L70 90 L30 90 Z" fill="#ffffff" ${S}/>
    <rect x="30" y="46" width="40" height="26" fill="#4fb3e8"/>
    <path d="M30 30 L70 30" stroke="${L}" stroke-width="4"/>
    <path d="M30 30 L42 12 L58 12 L70 30 L70 90 L30 90 Z" fill="none" ${S}/>` },
  juice: { kind: 'drink', name: 'Orange juice', price: 3, svg: `
    <path d="M60 4 L52 40" stroke="#e8476b" stroke-width="6" stroke-linecap="round"/>
    <path d="M26 24 L74 24 L68 90 L32 90 Z" fill="#ffb347" ${S}/>
    <circle cx="74" cy="26" r="14" fill="#ffc93c" ${s3}/>` },
  applejuice: { kind: 'drink', name: 'Apple juice', price: 3, svg: `
    <rect x="30" y="20" width="40" height="70" rx="6" fill="#ffe14d" ${S}/>
    <path d="M60 20 V8 L70 4" fill="none" stroke="#2fa84f" stroke-width="5" stroke-linecap="round"/>
    <circle cx="50" cy="56" r="12" fill="#7ccf6b" ${s3}/><path d="M50 44 l2 -6" stroke="${L}" stroke-width="3"/>` },
  smoothie: { kind: 'drink', name: 'Berry smoothie', price: 4, svg: `
    <path d="M58 2 L50 36" stroke="#5aa64a" stroke-width="6" stroke-linecap="round"/>
    <path d="M22 30 L78 30 L70 92 L30 92 Z" fill="#c264c9" ${S}/>
    <path d="M20 30 C 24 18, 76 18, 80 30 Z" fill="#ff9ec4" ${S}/>
    <circle cx="36" cy="20" r="7" fill="#e8476b" ${s3}/>` },
  milkshake: { kind: 'drink', name: 'Milkshake', price: 5, svg: `
    <path d="M56 2 L50 30" stroke="#e8476b" stroke-width="6" stroke-linecap="round"/>
    <path d="M28 30 L72 30 L64 92 L36 92 Z" fill="#ffd6e6" ${S}/>
    <path d="M22 32 C18 14 40 10 50 18 C60 10 82 14 78 32 Z" fill="#fff" ${S}/>
    <circle cx="50" cy="10" r="7" fill="#e8476b" ${s3}/>
    <path d="M36 50 H64 M38 66 H62" stroke="#ff9ec4" stroke-width="5"/>` },
  witchbrew: { kind: 'drink', season: 'halloween', name: 'Witch\'s brew', price: 4, svg: `
    <path d="M24 30 H76 L70 92 H30 Z" fill="#7b3fb0" ${S}/>
    <path d="M24 30 C26 18 74 18 76 30 Z" fill="#6bd13a" ${S}/>
    <circle cx="40" cy="16" r="6" fill="#9be05a" ${s3}/><circle cx="58" cy="10" r="4" fill="#9be05a" ${s3}/>
    <path d="M38 48 l8 8 -8 8 M58 52 l6 6" stroke="#b98ae0" stroke-width="3" fill="none" stroke-linecap="round"/>` },
  lemonade: { kind: 'drink', season: 'summer', name: 'Lemonade', price: 3, svg: `
    <path d="M24 18 L76 18 L68 92 L32 92 Z" fill="#fff9c4" ${S}/>
    <rect x="40" y="40" width="14" height="14" rx="3" fill="#e9f7ff" ${s3}/><rect x="50" y="58" width="12" height="12" rx="3" fill="#e9f7ff" ${s3}/>
    <circle cx="74" cy="22" r="14" fill="#ffe14d" ${s3}/><path d="M74 10 V34 M62 22 H86" stroke="#e0b21a" stroke-width="2"/>` },
  hotchoc: { kind: 'drink', season: 'winter', name: 'Hot chocolate', price: 4, svg: `
    <path d="M18 34 H72 V76 C72 88 62 92 45 92 C28 92 18 88 18 76 Z" fill="#e8476b" ${S}/>
    <path d="M72 44 C90 44 90 72 72 70" fill="none" ${S}/>
    <ellipse cx="45" cy="34" rx="27" ry="7" fill="#8a5a2b" ${s3}/>
    <rect x="30" y="24" width="12" height="12" rx="3" fill="#fff" ${s3}/><rect x="46" y="22" width="12" height="12" rx="3" fill="#ffd6e6" ${s3}/>
    <path d="M36 16 q-4 -8 2 -14 M54 14 q-4 -8 2 -12" stroke="#c0c6d0" stroke-width="3" fill="none" stroke-linecap="round"/>` },
  soup: { kind: 'food', season: 'winter', name: 'Warm soup', price: 5, svg: `
    <path d="M12 46 H88 C88 76 70 88 50 88 C30 88 12 76 12 46 Z" fill="#4fb3e8" ${S}/>
    <ellipse cx="50" cy="46" rx="38" ry="9" fill="#e8742e" ${s3}/>
    <circle cx="40" cy="46" r="4" fill="#ffd23f"/><circle cx="58" cy="44" r="3" fill="#2fa84f"/>
    <path d="M38 34 q-6 -10 2 -18 M58 34 q-6 -10 2 -18" stroke="#c0c6d0" stroke-width="3" fill="none" stroke-linecap="round"/>` },
};
