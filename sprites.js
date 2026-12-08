'use strict';
// Hand-authored pixel art as text grids. One character = one pixel.
// Symmetric pieces are written as the LEFT half only and mirrored (see mirror()).

const PALETTE = {
  k: '#3b2b3b', // outline
  h: '#fbf4cf', // platinum hair
  H: '#e2d095', // hair shade
  s: '#f8d0b4', // skin
  S: '#e9a88e', // skin shade
  c: '#f29a9a', // rosy cheeks
  e: '#2a1f2e', // eyes
  l: '#ffffff', // eye highlight
  m: '#9a3346', // mouth
  t: '#ffffff', // teeth
  g: '#c9e6b1', // light green shirt
  G: '#9fc68a', // shirt shade
  w: '#ffffff', // pearls
  o: '#e8b64a', // gold heart
  p: '#4b5875', // trousers
  b: '#3a2f2f', // shoes
  i: '#7a5a3c', // iris (warm brown)
  r: '#e0707f', // lips
};

const mirror = (rows) => rows.map((r) => r + [...r].reverse().join(''));
const flipH = (rows) => rows.map((r) => [...r].reverse().join(''));

// ---------- Maike portrait (32x32, for dialog boxes) ----------
// Soft hair-down platinum pixie with bangs, slim face, human brown eyes (arched lid, whites, iris, highlight, pupil),
// light brows, rosy cheeks, small pink smile. Chosen by the gift-giver from 3 options.
const MAIKE_PORTRAIT = [ // option B1, slimmed (tools/make_maike_options.py final)
  '................................',
  '................................',
  '...........kkkkkkkkkk...........',
  '.........kkhhhhhhhhhhkk.........',
  '.......kkhhhhhhhhhhhhhhkk.......',
  '......khhhhhhhhhhhhhhhhhhk......',
  '.....khhhhhhhhhhhhhhhhhhhhk.....',
  '.....khhhhhHhhhhhhhhhhhhhhk.....',
  '.....khhhhHhhhhhhhhhhHhhhhk.....',
  '.....khhhHhhhhhhhhhhhhHhhhk.....',
  '.....khhhhhhhhhhhhhhhhhhhhk.....',
  '.....khhhhhhhhhhhhhhhhhhhhk.....',
  '.....khhhhhhhhhhhhhhhhhhhhk.....',
  '.....khHhhHhhHhhhhHhhHhhHhk.....',
  '.....khsssssssssssssssssshk.....',
  '.....khsssssssssssssssssshk.....',
  '.....khsHHHssssssssssHHHshk.....',
  '.....khsssssssssssssssssshk.....',
  '.....khsskksssssssssskksshk.....',
  '.....khswilwsssssssswliwshk.....',
  '......kswiewssssssssweiwsk......',
  '......ksccssssssssssssccsk......',
  '......kssssssrssssrssssssk......',
  '.......kssssssrrrrssssssk.......',
  '........kssssssssssssssk........',
  '.........kkSssssssssSkk.........',
  '......kkgggkSssssssSkgggkk......',
  '....kkgggggGkwsssswkGgggggkk....',
  '...kgggggggGgkwsswkgGgggggggk...',
  '..kggggggggGggkookggGggggggggk..',
  '..kgggggggggGggkkggGgggggggggk..',
  '..kggggggggggGgkkgGggggggggggk..',
];

// ---------- Generic resident portrait (palette-swapped per person) ----------
const NPC_PORTRAIT = mirror([
  '................',
  '................',
  '................',
  '................',
  '..........kkkkkk',
  '........kkhhhhhh',
  '.......khhhhhhhh',
  '......khhhhhhhhh',
  '.....khhhhhhhhhh',
  '.....khhhHhhhhhh',
  '.....khhHhhhhhhh',
  '.....khhHhhhhhhh',
  '.....khhhhhhhhhh',
  '.....khhssssssss',
  '.....khsssHHHHss',
  '.....kHsssssssss',
  '.....kHssskkkkss',
  '.....kHssswilwss',
  '.....kSssswiewss',
  '.....kSsccsSSsss',
  '.....kSsccssssss',
  '......kSssssskkk',
  '......kSssssssss',
  '.......kSsssssss',
  '........kkSSssss',
  '...........kSsss',
  '......kkgggkSsss',
  '....kkgggggGkSss',
  '...kgggggggGgkSs',
  '..kggggggggGggkS',
  '..kgggggggggGggk',
  '..kggggggggggGgk',
]);

// ---------- Maike walking sprite (16x16) ----------
// Keeps the spiky top on purpose (reads well at this size); the portrait is the soft hair-down B1.
const M_FRONT_TOP = mirror([
  '......k.',
  '....k.kh',
  '...khkhh',
  '..khhhhh',
  '.khhHhhh',
  '.khHhhsh',
  '.kHsssss',
  '.kHsless',
  '.kHseess',
  '..kscssk',
  '...kSsss',
  '....kkgw',
  '...kgggg',
  '..ksgGgg',
]);
const M_BACK_TOP = mirror([
  '......k.',
  '....k.kh',
  '...khkhh',
  '..khhhhh',
  '.khhHhhh',
  '.khHhhhh',
  '.kHhhhhh',
  '.kHhhhhh',
  '.kHhhhhh',
  '..kHhhhh',
  '...kSsss',
  '....kkgg',
  '...kgggg',
  '..ksgGgg',
]);
const LEGS_FB = {
  idle: ['...kppk..kppk...', '...kbbk..kbbk...'],
  a:    ['...kppk..kbbk...', '...kbbk.........'],
  b:    ['...kbbk..kppk...', '.........kbbk...'],
};
const M_SIDE_TOP = [
  '.......k........',
  '.....k.khk......',
  '....khkhhk......',
  '...khhhhhhk.....',
  '..khhhhhhhhk....',
  '.khHhhhhhsshk...',
  '.khHhhhhssssk...',
  '.khHhhhssslek...',
  '.kHhhhsssseek...',
  '..kHhsscsssk....',
  '...kkSsssk......',
  '....kgggwk......',
  '...kgggGgk......',
  '...kggsggk......',
];
const LEGS_SIDE = {
  idle: ['....kpppk.......', '....kbbbbk......'],
  a:    ['...kpk.kpk......', '..kbbk.kbbk.....'],
  b:    ['....kppk........', '....kbbbbk......'],
};

// ---------- NPC sprite (16x16, front, palette-swapped) ----------
const NPC_FRONT = mirror([
  '........',
  '........',
  '....kkkk',
  '...khhhh',
  '..khhhhh',
  '.khhhhhh',
  '.khhssss',
  '.kHsless',
  '.kHseess',
  '..kscssk',
  '...kSsss',
  '....kkgg',
  '...kgggg',
  '..ksgGgg',
]).concat(LEGS_FB.idle);

// ---------- Build canvases ----------
function buildSprite(rows, overrides = {}) {
  const h = rows.length, w = rows[0].length;
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const c = cv.getContext('2d');
  rows.forEach((row, y) => {
    if (row.length !== w) console.warn('sprite row width mismatch', y, row);
    [...row].forEach((ch, x) => {
      const col = overrides[ch] || PALETTE[ch];
      if (col) { c.fillStyle = col; c.fillRect(x, y, 1, 1); }
    });
  });
  return cv;
}

const MAIKE = {
  portrait: buildSprite(MAIKE_PORTRAIT),
  down: ['idle', 'a', 'idle', 'b'].map((f) => buildSprite(M_FRONT_TOP.concat(LEGS_FB[f]))),
  up: ['idle', 'a', 'idle', 'b'].map((f) => buildSprite(M_BACK_TOP.concat(LEGS_FB[f]))),
  right: ['idle', 'a', 'idle', 'b'].map((f) => buildSprite(M_SIDE_TOP.concat(LEGS_SIDE[f]))),
};
MAIKE.left = ['idle', 'a', 'idle', 'b'].map((f) => buildSprite(flipH(M_SIDE_TOP.concat(LEGS_SIDE[f]))));

// Resident looks: hair, hair shade, skin, skin shade (shirt colour comes from the NPC colour)
const LOOKS = [
  ['#5a3b2a', '#43291c', '#f1c7a8', '#d9a184'],
  ['#2b2424', '#1a1414', '#c99a76', '#a87b5c'],
  ['#c46a2e', '#9c4f1f', '#f8d6be', '#e5ae94'],
  ['#2b2424', '#1a1414', '#8d5b3e', '#70452e'],
  ['#8a6a4a', '#6b5038', '#f6cdb0', '#e1a88c'],
  ['#d8d0c8', '#b0a89f', '#f1c7a8', '#d9a184'],
  ['#2b2424', '#1a1414', '#e8bf98', '#cf9e78'],
  ['#e8c46a', '#c9a24c', '#f8d6be', '#e5ae94'],
];
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const ch = (v) => Math.max(0, Math.min(255, Math.round(v * f)));
  return '#' + [ch(n >> 16), ch((n >> 8) & 255), ch(n & 255)].map((v) => v.toString(16).padStart(2, '0')).join('');
}
// NPCs facing other directions (they sit at desks facing their table)
const NPC_SIDE_TOP = [
  '................',
  '................',
  '....kkkkkk......',
  '...khhhhhhk.....',
  '..khhhhhhhhk....',
].concat(M_SIDE_TOP.slice(5).map((r) => r.replace(/w/g, 'g')));
const NPC_BACK_TOP = mirror([
  '........', '........', '....kkkk', '...khhhh', '..khhhhh', '.khhhhhh', '.khhhhhh',
  '.kHhhhhh', '.kHhhhhh', '..kHhhhh', '...kSsss', '....kkgg', '...kgggg', '..ksgGgg',
]);
const NPC_FRONT_TOP = NPC_FRONT.slice(0, 14);

// Caps ('a' = cap, 'A' = brim/shade): replace the top rows of a sprite
const withRows = (rows, start, repl) => rows.map((r, i) => (i >= start && i < start + repl.length ? repl[i - start] : r));
const CAP = {
  front: (rows) => withRows(rows, 2, mirror(['....kkkk', '...kaaaa', '..kaaaaa', '.kAAAAAA'])),
  back: (rows) => withRows(rows, 2, mirror(['....kkkk', '...kaaaa', '..kaaaaa', '.kaaaaaa', '.kAhhhhh'])),
  side: (rows) => withRows(rows, 2, ['....kkkk........', '...kaaaak.......', '..kaaaaaak......', '.kaaaaaaaAAAk...']),
  portrait: (rows) => withRows(rows, 4, mirror([
    '.........kkkkkkk', '........kkaaaaaa', '.......kaaaaaaaa', '......kaaaaaaaaa', '.....kaaaaaaaaaa',
    '.....kaaaaaaaaaa', '.....kAAAAAAAAAA', '....kAAAAAAAAAAA', '.....khhhhhhhhhh',
  ])),
};

const npcCache = {};
// style (optional): { look: [hair, hairShade, skin, skinShade], cap: [cap, capShade] }
function npcSprites(key, lookIdx, shirt, style) {
  if (npcCache[key]) return npcCache[key];
  const [hh, hH, ss, sS] = (style && style.look) || LOOKS[lookIdx % LOOKS.length];
  const ov = { h: hh, H: hH, s: ss, S: sS, g: shirt, G: shade(shirt, 0.8), c: shade(ss, 0.93) };
  const cap = style && style.cap;
  if (cap) { ov.a = cap[0]; ov.A = cap[1]; }
  const legs = LEGS_FB.idle, sideLegs = LEGS_SIDE.idle;
  const front = NPC_FRONT_TOP.concat(legs), back = NPC_BACK_TOP.concat(legs), side = NPC_SIDE_TOP.concat(sideLegs);
  const f = cap ? CAP.front(front) : front, b = cap ? CAP.back(back) : back, r = cap ? CAP.side(side) : side;
  return (npcCache[key] = {
    down: buildSprite(f, ov), up: buildSprite(b, ov), right: buildSprite(r, ov), left: buildSprite(flipH(r), ov),
    sprite: buildSprite(f, ov),
    portrait: buildSprite(cap ? CAP.portrait(NPC_PORTRAIT) : NPC_PORTRAIT, ov),
  });
}

// Little phone icon for incoming-task notifications
const PHONE_PORTRAIT = buildSprite([
  '................................',
  '................................',
  '.........kkkkkkkkkkkkkk.........',
  '........kbbbbbbbbbbbbbbk........',
  '........kbbbbbkkkkbbbbbk........',
  '........kbbbbbbbbbbbbbbk........',
  '........kbllllllllllllbk........',
  '........kbllllllllllllbk........',
  '........kbllllloolllllbk........',
  '........kbllllloolllllbk........',
  '........kbllllloolllllbk........',
  '........kbllllloolllllbk........',
  '........kbllllloolllllbk........',
  '........kbllllloolllllbk........',
  '........kbllllloolllllbk........',
  '........kbllllloolllllbk........',
  '........kbllllloolllllbk........',
  '........kbllllllllllllbk........',
  '........kbllllloolllllbk........',
  '........kbllllloolllllbk........',
  '........kbllllllllllllbk........',
  '........kbllllllllllllbk........',
  '........kbllllllllllllbk........',
  '........kbbbbbbbbbbbbbbk........',
  '........kbbbbbkkkkbbbbbk........',
  '........kbbbbkbbbbkbbbbk........',
  '........kbbbbbkkkkbbbbbk........',
  '........kbbbbbbbbbbbbbbk........',
  '.........kkkkkkkkkkkkkk.........',
  '................................',
  '................................',
  '................................',
].map((r) => r.replace(/o/g, 'm')), { l: '#fff3c4', m: '#d23a4a' });

// Gift icon for the hidden Secret Santa note
const GIFT_PORTRAIT = buildSprite(mirror([
  '................',
  '................',
  '................',
  '..........kk....',
  '.........kook...',
  '........kokkok..',
  '........kok.ko..',
  '.........kokkok.',
  '....kkkkkkkkokko',
  '....krrrrrrrkook',
  '....krrrrrrrkook',
  '....kRRRRRRRkook',
  '....kkkkkkkkkook',
  '.....krrrrrrkook',
  '.....krrrrrrkook',
  '.....krrrrrrkook',
  '.....krrrrrrkook',
  '.....krrrrrrkook',
  '.....kRrrrrrkook',
  '.....kRRrrrrkook',
  '.....kRRRRRRkook',
  '.....kkkkkkkkkkk',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
]).map((r) => r), { r: '#ff8fb1', R: '#e5678f', o: '#ffe08a' });
