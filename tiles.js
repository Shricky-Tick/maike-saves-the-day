'use strict';
// Cute procedural office tiles (16x16). The static parts of each floor are drawn once
// into a layer canvas; posters, lamps, the router LED and the chandelier are drawn live.
// Colours are taken from the office photos: concrete floor, ochre plaster wall,
// mustard armchairs, green couch, persian rug, warm wood tables, big window.

const C = {
  floor: '#cfc8bd', floorDot: '#c2bbaf', floorHi: '#d9d3c9',
  wood: '#e3b98a', woodLine: '#cf9f6e', woodHi: '#edcb9f',
  carpet: '#a9b8d6', carpetDot: '#9babcb',
  wallFace: '#e6c56f', wallFaceDk: '#d4ae55', wallBase: '#9b7a52', wallTop: '#5e4d57', wallTopHi: '#77656e',
  glass: '#bfe6f5', glassHi: '#e9f8ff', frame: '#f4f1ea', frameDk: '#8a98a8',
  outline: '#4a3a45', shadow: 'rgba(70,45,60,.22)',
  tableWood: '#c98b5a', tableWoodDk: '#a86d42', tableWoodHi: '#dda577',
  bigWood: '#e8c48e', bigWoodDk: '#c99f66', bigWoodHi: '#f3d7aa',
  deskWood: '#8e4f3a', deskWoodDk: '#6e3a2a', deskWoodHi: '#a8644c',
  dark: '#4d4650', darkHi: '#6a6270',
  green: '#6fb07a', greenDk: '#4f8f5c', greenHi: '#8fc999',
  mustard: '#efc94c', mustardDk: '#cfa52e', mustardHi: '#f8de7e',
  rug: '#b4505a', rugDk: '#8e3a45', rugHi: '#e3a56a',
  white: '#fbfaf6', grey: '#c9ccd2', greyDk: '#9aa0aa',
  leaf: '#6dbb72', leafDk: '#4c9a58', leafHi: '#98d98f', pot: '#d98a5f', potDk: '#b56c45',
  purple: '#a493c2', purpleDk: '#7f6fa0',
  laptop: '#5b5f6b', screen: '#9fd8ef', mug: '#fbfaf6', coffee: '#7a4b35',
};

const hash = (x, y, k = 0) => (((x * 73856093) ^ (y * 19349663) ^ (k * 83492791)) >>> 0);
function R(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(x, y, w, h); }

// Which chars count as "wall" for wall-face logic
const WALLISH = new Set(['#', ' ', '1', '2', '3', '4', 'A', 'x']);

function floorKind(f, ch, x, y) {
  if (ch === 'm' || ch === 'd' || ch === 'X') return 'carpet';
  if (f === 1 && x <= 11) return 'kitchen';
  if (f === 1) return 'wood';
  return 'concrete';
}

function drawFloor(c, ox, oy, kind, x, y) {
  if (kind === 'wood') {
    R(c, ox, oy, 16, 16, C.wood);
    const off = (y % 2) * 8;
    R(c, ox, oy + 7, 16, 1, C.woodLine); R(c, ox, oy + 15, 16, 1, C.woodLine);
    R(c, ox + ((off + 4) % 16), oy, 1, 7, C.woodLine); R(c, ox + ((off + 12) % 16), oy + 8, 1, 7, C.woodLine);
    R(c, ox, oy, 16, 1, C.woodHi);
  } else if (kind === 'kitchen') {
    R(c, ox, oy, 16, 16, '#f4efe4');
    R(c, ox, oy, 8, 8, '#d9e8f0'); R(c, ox + 8, oy + 8, 8, 8, '#d9e8f0');
  } else if (kind === 'carpet') {
    R(c, ox, oy, 16, 16, C.carpet);
    for (let i = 0; i < 4; i++) R(c, ox + 2 + i * 4, oy + 2 + (i % 2) * 6, 1, 1, C.carpetDot), R(c, ox + 4 + i * 4, oy + 10 - (i % 2) * 4, 1, 1, C.carpetDot);
  } else {
    R(c, ox, oy, 16, 16, C.floor);
    const h = hash(x, y);
    for (let i = 0; i < 5; i++) R(c, ox + ((h >> (i * 3)) & 15), oy + ((h >> (i * 3 + 7)) & 15), 1, 1, i % 2 ? C.floorDot : C.floorHi);
    if ((x + y) % 4 === 0) R(c, ox, oy, 16, 1, C.floorDot); // soft slab seams
  }
}

// A rounded, outlined block that merges with same-type neighbours (tables, couches...)
function block(c, ox, oy, nb, fill, dk, hi, inset = 1) {
  const l = nb.w ? 0 : inset, r = nb.e ? 16 : 16 - inset, t = nb.n ? 0 : inset, b = nb.s ? 16 : 13;
  if (!nb.s) R(c, ox + l + 1, oy + 13, r - l - 1, 3, C.shadow);
  R(c, ox + l, oy + t, r - l, b - t, C.outline);
  const il = l + (nb.w ? 0 : 1), ir = r - (nb.e ? 0 : 1), it = t + (nb.n ? 0 : 1), ib = b - (nb.s ? 0 : 1);
  R(c, ox + il, oy + it, ir - il, ib - it, fill);
  if (!nb.s) R(c, ox + il, oy + ib - 2, ir - il, 2, dk);         // front edge
  if (!nb.n) R(c, ox + il, oy + it, ir - il, 1, hi);             // top highlight
  // round the corners
  if (!nb.n && !nb.w) R(c, ox + l, oy + t, 1, 1, 'rgba(0,0,0,0)'), c.clearRect(ox + l, oy + t, 1, 1);
}

function neighbours(f, x, y, chars) {
  const is = (dx, dy) => chars.includes(tileAt(f, x + dx, y + dy));
  return { n: is(0, -1), s: is(0, 1), w: is(-1, 0), e: is(1, 0) };
}

function drawRug(c, f, x, y, ox, oy) {
  if (f === 1) { // upstairs lounge carpet (under the grey couch, armchair and coffee table)
    const n = neighbours(f, x, y, ['q', 'C', 'g', 'n']);
    R(c, ox, oy, 16, 16, '#b7c3cf');
    for (let i = 0; i < 4; i++) R(c, ox + 1 + i * 4, oy + 3 + (i % 2) * 8, 2, 1, '#a6b3c1');
    if (!n.n) R(c, ox, oy, 16, 1, '#8e9cab'); if (!n.s) R(c, ox, oy + 15, 16, 1, '#8e9cab');
    if (!n.w) R(c, ox, oy, 1, 16, '#8e9cab'); if (!n.e) R(c, ox + 15, oy, 1, 16, '#8e9cab');
    return;
  }
  const n = neighbours(f, x, y, ['r', 'Y', 'C']);
  R(c, ox, oy, 16, 16, C.rug);
  if (!n.n) R(c, ox, oy, 16, 2, C.rugHi); if (!n.s) R(c, ox, oy + 14, 16, 2, C.rugHi);
  if (!n.w) R(c, ox, oy, 2, 16, C.rugHi); if (!n.e && tileAt(f, x + 1, y) !== 'W') R(c, ox + 14, oy, 2, 16, C.rugHi);
  R(c, ox + 6, oy + 6, 4, 4, C.rugDk); R(c, ox + 7, oy + 4, 2, 8, C.rugDk); R(c, ox + 4, oy + 7, 8, 2, C.rugDk);
  R(c, ox + 7, oy + 7, 2, 2, C.rugHi);
}

function drawWall(c, ox, oy, f, x, y) {
  const below = tileAt(f, x, y + 1);
  const faceVisible = !WALLISH.has(below) && below !== 'W' && below !== 'M';
  if (faceVisible) {
    R(c, ox, oy, 16, 16, C.wallFace);
    const h = hash(x, y, 2);
    for (let i = 0; i < 3; i++) R(c, ox + ((h >> (i * 4)) & 15), oy + 2 + i * 4, 3, 1, C.wallFaceDk); // plaster texture
    R(c, ox, oy, 16, 2, C.wallTop);
    R(c, ox, oy + 13, 16, 3, C.wallBase);
    R(c, ox, oy + 13, 16, 1, C.outline);
  } else {
    R(c, ox, oy, 16, 16, C.wallTop);
    // light edges where the wall meets the room
    const fl = (dx, dy) => { const t = tileAt(f, x + dx, y + dy); return !WALLISH.has(t) && t !== ' '; };
    if (fl(1, 0)) R(c, ox + 14, oy, 2, 16, C.wallTopHi);
    if (fl(-1, 0)) R(c, ox, oy, 2, 16, C.wallTopHi);
    if (fl(0, 1)) R(c, ox, oy + 14, 16, 2, C.wallTopHi);
  }
}

function drawTile(c, f, x, y) {
  const ch = tileAt(f, x, y), ox = x * 16, oy = y * 16;
  if (ch === ' ') { R(c, ox, oy, 16, 16, '#2a2433'); return; }
  if (WALLISH.has(ch)) {
    drawWall(c, ox, oy, f, x, y);
    if (ch === 'x') { // fire exit: green door + running-man sign
      R(c, ox + 2, oy + 2, 12, 14, C.outline); R(c, ox + 3, oy + 3, 10, 13, '#5fbf7f'); R(c, ox + 3, oy + 3, 10, 1, '#8fe3a8');
      R(c, ox + 4, oy + 5, 8, 4, C.white); R(c, ox + 7, oy + 6, 2, 1, '#2f8f4f'); R(c, ox + 6, oy + 7, 4, 1, '#2f8f4f');
      R(c, ox + 10, oy + 11, 2, 1, C.outline);
    }
    if (ch === 'A') { // the big blue painting from the photos
      const nb = neighbours(f, x, y, ['A']);
      R(c, ox + (nb.w ? 0 : 2), oy + 3, 16 - (nb.w ? 0 : 2) - (nb.e ? 0 : 2), 9, C.outline);
      R(c, ox + (nb.w ? 0 : 3), oy + 4, 16 - (nb.w ? 0 : 3) - (nb.e ? 0 : 3), 7, '#7fa6c9');
      for (let i = 0; i < 6; i++) R(c, ox + 3 + ((hash(x, i) >> 3) % 10), oy + 5 + (i % 5), 3, 1, i % 2 ? '#a9c6e0' : '#6a92b8');
    }
    return;
  }
  drawFloor(c, ox, oy, floorKind(f, ch, x, y), x, y);
  if (ch === 'Y' || ch === 'C' || ch === 'q' || ch === 'g' || ch === 'n') drawRug(c, f, x, y, ox, oy); // seating areas sit on a rug
  const nb = (chars) => neighbours(f, x, y, chars);
  switch (ch) {
    case 'r': drawRug(c, f, x, y, ox, oy); break;
    case 'W': { // big window, street outside
      R(c, ox, oy, 16, 16, C.frame);
      R(c, ox + 2, oy + 1, 12, 14, C.glass);
      R(c, ox + 4, oy + 3, 2, 6, C.glassHi); R(c, ox + 6, oy + 2, 1, 3, C.glassHi);
      R(c, ox, oy + 15, 16, 1, C.frameDk); R(c, ox + 1, oy, 1, 16, C.frameDk);
      break;
    }
    case 'E': { // glass entrance door
      R(c, ox, oy, 16, 16, '#e4d38a');
      R(c, ox + 2, oy + 1, 12, 14, C.glass);
      R(c, ox + 4, oy + 3, 2, 5, C.glassHi);
      R(c, ox + 3, oy + 7, 2, 3, C.outline); // handle
      R(c, ox + 1, oy, 1, 16, C.outline);
      break;
    }
    case 'M': { // glass partition of the meeting room
      const n = nb(['M', 'd']);
      const horiz = n.e || n.w;
      if (horiz) { R(c, ox, oy + 5, 16, 6, C.frameDk); R(c, ox, oy + 6, 16, 4, C.glass); R(c, ox, oy + 6, 16, 1, C.glassHi); }
      else { R(c, ox + 5, oy, 6, 16, C.frameDk); R(c, ox + 6, oy, 4, 16, C.glass); R(c, ox + 6, oy, 1, 16, C.glassHi); }
      break;
    }
    case 'd': R(c, ox + 2, oy + 4, 12, 8, '#c9a77a'); R(c, ox + 3, oy + 5, 10, 6, '#d9bb8f'); break; // door mat
    case 'V': case 'v': { // stairs arriving from the east upstairs
      for (let i = 0; i < 4; i++) { R(c, ox + i * 4, oy, 4, 16, i % 2 ? '#8f7c6c' : '#a8927f'); R(c, ox + i * 4 + 3, oy, 1, 16, '#6e5d50'); }
      R(c, ox, oy, 16, 2, C.dark); R(c, ox, oy + 14, 16, 2, C.dark);
      if (ch === 'V') { c.fillStyle = C.white; c.font = 'bold 7px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('▶', ox + 8, oy + 8); }
      break;
    }
    case 'U': { // stairs: they start right of the printer and climb to the left over it
      for (let i = 0; i < 4; i++) { R(c, ox + i * 4, oy, 4, 16, i % 2 ? '#8f7c6c' : '#a8927f'); R(c, ox + i * 4, oy, 1, 16, '#6e5d50'); }
      R(c, ox, oy, 16, 2, C.dark); R(c, ox, oy + 14, 16, 2, C.dark);
      c.fillStyle = C.white; c.font = 'bold 7px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.fillText('◀', ox + 8, oy + 8);
      break;
    }
    case 'T': { // work tables with laptops and mugs
      block(c, ox, oy, nb(['T']), C.tableWood, C.tableWoodDk, C.tableWoodHi);
      if (f === 0 && y === 9 && x >= 21 && x <= 24) { R(c, ox, oy, 16, 1, C.outline); R(c, ox, oy + 1, 16, 1, C.tableWoodHi); } // two desks back to back
      const h = hash(x, y, 5) % 5;
      if (h === 0 || h === 3) { R(c, ox + 4, oy + 4, 8, 6, C.outline); R(c, ox + 5, oy + 5, 6, 3, C.screen); R(c, ox + 4, oy + 9, 8, 2, C.laptop); }
      else if (h === 1) { R(c, ox + 6, oy + 6, 4, 4, C.outline); R(c, ox + 7, oy + 7, 2, 2, C.coffee); R(c, ox + 10, oy + 7, 1, 2, C.outline); }
      else if (h === 2) { R(c, ox + 4, oy + 5, 6, 5, C.white); R(c, ox + 5, oy + 6, 4, 1, C.greyDk); R(c, ox + 5, oy + 8, 3, 1, C.greyDk); }
      break;
    }
    case 'R': { // router on a small side table next to the printer
      block(c, ox, oy, { n: false, s: false, w: false, e: nb(['P']).e }, C.tableWood, C.tableWoodDk, C.tableWoodHi);
      R(c, ox + 4, oy + 4, 8, 5, C.outline); R(c, ox + 5, oy + 5, 6, 3, C.dark); R(c, ox + 6, oy + 2, 1, 3, C.outline); R(c, ox + 9, oy + 2, 1, 3, C.outline);
      break;
    }
    case 'P': { // printer table + printer
      block(c, ox, oy, nb(['P']), C.tableWood, C.tableWoodDk, C.tableWoodHi);
      if (nb(['P']).e) { R(c, ox + 3, oy + 2, 13, 10, C.outline); R(c, ox + 4, oy + 3, 12, 8, C.white); R(c, ox + 6, oy + 5, 10, 2, C.greyDk); R(c, ox + 6, oy + 8, 10, 2, C.grey); }
      else { R(c, ox, oy + 2, 11, 10, C.outline); R(c, ox, oy + 3, 10, 8, C.white); R(c, ox + 2, oy + 4, 4, 1, '#7fd18b'); R(c, ox + 7, oy + 4, 2, 1, '#e8606d'); R(c, ox, oy + 8, 8, 2, C.grey); }
      break;
    }
    case 'C': { // green couch facing the room (back towards the window)
      const n = nb(['C']);
      const grey = f === 1;
      block(c, ox, oy, n, grey ? '#9a9ca6' : C.green, grey ? '#7c7e89' : C.greenDk, grey ? '#b6b8c1' : C.greenHi);
      const backWest = WALLISH.has(tileAt(f, x - 1, y));
      const backCol = grey ? '#7c7e89' : C.greenDk;
      R(c, ox + (backWest ? 1 : 10), oy + (n.n ? 0 : 1), 5, 16 - (n.n ? 0 : 1) - (n.s ? 0 : 3), backCol); // backrest
      if (n.n) R(c, ox + (backWest ? 6 : 1), oy, 9, 1, backCol); // cushion seam
      break;
    }
    case 'Y': { // mustard armchair
      R(c, ox + 2, oy + 13, 12, 3, C.shadow);
      R(c, ox + 2, oy + 2, 12, 12, C.outline);
      R(c, ox + 3, oy + 3, 10, 10, C.mustard);
      R(c, ox + 10, oy + 3, 3, 10, C.mustardDk);
      R(c, ox + 4, oy + 4, 5, 1, C.mustardHi);
      break;
    }
    case 'X': block(c, ox, oy, nb(['X']), C.tableWood, C.tableWoodDk, C.tableWoodHi); break;
    case 's': { // standing desks
      block(c, ox, oy, nb(['s']), C.dark, '#3a343e', C.darkHi);
      if (hash(x, y, 3) % 2) { R(c, ox + 4, oy + 3, 8, 6, C.outline); R(c, ox + 5, oy + 4, 6, 4, C.screen); }
      break;
    }
    case 'p': { // big plant
      R(c, ox + 3, oy + 13, 10, 3, C.shadow);
      R(c, ox + 5, oy + 9, 6, 6, C.outline); R(c, ox + 6, oy + 10, 4, 4, C.pot); R(c, ox + 6, oy + 13, 4, 1, C.potDk);
      R(c, ox + 2, oy + 3, 12, 7, C.leafDk); R(c, ox + 4, oy + 1, 8, 9, C.leaf); R(c, ox + 1, oy + 5, 3, 3, C.leaf); R(c, ox + 12, oy + 4, 3, 3, C.leaf);
      R(c, ox + 5, oy + 2, 2, 2, C.leafHi); R(c, ox + 9, oy + 4, 2, 2, C.leafHi); R(c, ox + 2, oy + 5, 1, 1, C.leafHi);
      break;
    }
    case 'H': { // coat rack
      R(c, ox + 4, oy + 13, 8, 3, C.shadow);
      R(c, ox + 7, oy + 2, 2, 12, C.outline);
      R(c, ox + 3, oy + 3, 4, 8, '#8e7cc3'); R(c, ox + 9, oy + 4, 4, 7, '#4f8f5c'); R(c, ox + 5, oy + 2, 6, 3, '#d65a72');
      break;
    }
    case 'b': { // fuse box (grey electrical cabinet with a lightning sign)
      R(c, ox + 2, oy + 1, 12, 14, C.outline); R(c, ox + 3, oy + 2, 10, 12, '#c9ccd2'); R(c, ox + 3, oy + 2, 10, 1, '#e4e6ea');
      R(c, ox + 7, oy + 4, 3, 1, '#f2c14e'); R(c, ox + 6, oy + 5, 3, 1, '#f2c14e'); R(c, ox + 7, oy + 6, 3, 1, '#f2c14e'); R(c, ox + 6, oy + 7, 2, 1, '#f2c14e');
      for (let i = 0; i < 4; i++) R(c, ox + 4 + i * 2, oy + 10, 1, 2, C.outline);
      break;
    }
    case 'K': { // storage cabinet
      R(c, ox + 1, oy + 1, 14, 14, C.outline); R(c, ox + 2, oy + 2, 12, 12, C.purple);
      R(c, ox + 8, oy + 2, 1, 12, C.purpleDk); R(c, ox + 6, oy + 7, 1, 2, C.white); R(c, ox + 10, oy + 7, 1, 2, C.white);
      R(c, ox + 2, oy + 2, 12, 1, '#c3b5dc');
      break;
    }
    case 'G': { // W.C. door
      R(c, ox + 2, oy, 12, 15, C.outline); R(c, ox + 3, oy + 1, 10, 14, C.white);
      R(c, ox + 5, oy + 4, 6, 4, '#7fb3e0'); c.fillStyle = C.white; c.font = 'bold 4px monospace'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('WC', ox + 8, oy + 6);
      R(c, ox + 11, oy + 9, 1, 2, C.outline);
      break;
    }
    case 'F': { // fridge
      R(c, ox + 1, oy, 14, 15, C.outline); R(c, ox + 2, oy + 1, 12, 13, C.white); R(c, ox + 2, oy + 6, 12, 1, C.grey); R(c, ox + 11, oy + 2, 1, 3, C.greyDk); R(c, ox + 11, oy + 8, 1, 4, C.greyDk);
      if (x % 2) R(c, ox + 4, oy + 9, 3, 3, '#ff9fb8'); // a magnet
      break;
    }
    case 'O': { // coffee machine on the counter
      R(c, ox, oy + 8, 16, 7, '#b9a48c');
      R(c, ox + 3, oy + 1, 10, 12, C.outline); R(c, ox + 4, oy + 2, 8, 10, '#6b4a3a'); R(c, ox + 6, oy + 9, 4, 3, C.white); R(c, ox + 10, oy + 3, 1, 1, '#e8606d');
      break;
    }
    case 'S': { // sink
      R(c, ox, oy + 2, 16, 13, '#b9a48c'); R(c, ox + 2, oy + 4, 12, 8, C.greyDk); R(c, ox + 3, oy + 5, 10, 6, C.grey); R(c, ox + 7, oy + 2, 2, 4, C.outline);
      break;
    }
    case 'Z': { // dishwasher
      R(c, ox, oy + 1, 16, 14, C.outline); R(c, ox + 1, oy + 2, 14, 12, C.grey); R(c, ox + 1, oy + 2, 14, 3, C.greyDk); R(c, ox + 3, oy + 3, 2, 1, '#7fd18b');
      break;
    }
    case 'Q': { // tea supplies on the counter next to the coffee machine
      block(c, ox, oy, nb(['N', 'B', 'Q', 'O']), '#e9dcc6', '#cbb89a', '#f6eedf');
      R(c, ox + 3, oy + 3, 4, 6, C.outline); R(c, ox + 4, oy + 4, 2, 4, '#c0392b');
      R(c, ox + 8, oy + 4, 5, 5, C.outline); R(c, ox + 9, oy + 5, 3, 3, '#4f8f5c');
      break;
    }
    case 'L': { // bookshelf with colourful books
      const n = nb(['L']);
      block(c, ox, oy, n, '#7a5a44', '#5e4433', '#94705a');
      const cols = ['#ff8fb1', '#7fd3ff', '#ffe08a', '#9fe0c0', '#c9a8ff', '#ff9f80'];
      for (let i = 0; i < 6; i++) { const h = hash(x, i, 7); R(c, ox + 1 + i * 2 + (i > 2 ? 1 : 0), oy + 3 + (h % 3), 2, 7 - (h % 3), cols[(h >> 3) % 6]); }
      break;
    }
    case 'g': { // upstairs armchair (black), facing the couch
      R(c, ox + 2, oy + 13, 12, 3, C.shadow);
      R(c, ox + 2, oy + 2, 12, 12, '#141116');
      R(c, ox + 3, oy + 3, 10, 10, '#3a343e');
      R(c, ox + 10, oy + 3, 3, 10, '#26222a'); R(c, ox + 3, oy + 3, 10, 2, '#26222a'); R(c, ox + 3, oy + 11, 10, 2, '#26222a');
      R(c, ox + 4, oy + 6, 5, 1, '#5a5360');
      break;
    }
    case 'n': { // black coffee table (2 tiles; merges horizontally or vertically)
      const n = nb(['n']);
      const l = n.w ? 0 : 3, r = n.e ? 16 : 13, t = n.n ? 0 : 3, b = n.s ? 16 : 12;
      if (!n.s) R(c, ox + l, oy + b, r - l, 2, C.shadow);
      R(c, ox + l, oy + t, r - l, b - t, '#141116');
      const il = l + (n.w ? 0 : 1), ir = r - (n.e ? 0 : 1), it = t + (n.n ? 0 : 1), ib = b - (n.s ? 0 : 1);
      R(c, ox + il, oy + it, ir - il, ib - it, '#3a343e');
      if (!n.n) R(c, ox + il, oy + it, ir - il, 1, '#5a5360');
      if (!n.s) { R(c, ox + 6, oy + 6, 4, 3, '#ff9fb8'); R(c, ox + 7, oy + 7, 2, 1, C.white); } // a magazine
      else { R(c, ox + 6, oy + 7, 3, 3, C.white); R(c, ox + 7, oy + 8, 1, 1, C.coffee); }     // a mug
      break;
    }
    case 'N': case 'B': { // long kitchen counter running north ('B' = the brunch spot above the tea)
      const n = nb(['N', 'B', 'Q', 'O']);
      block(c, ox, oy, n, '#e9dcc6', '#cbb89a', '#f6eedf');
      const h = hash(x, y, 4) % 4;
      if (h === 0) { R(c, ox + 5, oy + 4, 6, 6, C.outline); R(c, ox + 6, oy + 5, 4, 4, '#9fd8ef'); } // jar
      else if (h === 1) { R(c, ox + 4, oy + 6, 3, 3, C.white); R(c, ox + 9, oy + 5, 3, 3, C.white); } // cups
      break;
    }
    case 'i': { // high bar table along the kitchen wall, with stools
      const n = nb(['i']);
      const l = n.w ? 0 : 1, r = n.e ? 16 : 15;
      R(c, ox + l, oy + 7, r - l, 2, C.shadow);
      R(c, ox + l, oy + 1, r - l, 6, C.outline); R(c, ox + l + (n.w ? 0 : 1), oy + 2, r - l - (n.w ? 0 : 1) - (n.e ? 0 : 1), 4, C.tableWood);
      R(c, ox + l + (n.w ? 0 : 1), oy + 2, r - l - (n.w ? 0 : 1) - (n.e ? 0 : 1), 1, C.tableWoodHi);
      R(c, ox + 5, oy + 9, 6, 5, C.outline); R(c, ox + 6, oy + 10, 4, 3, '#2e2a30'); R(c, ox + 7, oy + 10, 2, 1, '#5a5360'); // stool
      if (!n.e) { R(c, ox + 9, oy + 3, 3, 2, C.white); } // a cup
      break;
    }
    case 'J': { // mailboxes + parcel shelf by the entrance
      R(c, ox + 1, oy + 1, 14, 14, C.outline); R(c, ox + 2, oy + 2, 12, 12, '#b9bec7');
      for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { R(c, ox + 3 + j * 6, oy + 3 + i * 4, 4, 3, '#9aa0aa'); R(c, ox + 4 + j * 6, oy + 4 + i * 4, 2, 1, C.outline); }
      break;
    }
    case 'k': { // white elliptical dining table (one ellipse across the 2x2 block, clipped per tile)
      const n = nb(['k']);
      const tx = (n.w ? x - 1 : x) * 16, ty = (n.n ? y - 1 : y) * 16;
      c.save(); c.beginPath(); c.rect(ox, oy, 16, 16); c.clip();
      c.fillStyle = C.shadow; c.beginPath(); c.ellipse(tx + 16, ty + 18, 14, 11, 0, 0, 7); c.fill();
      c.fillStyle = C.outline; c.beginPath(); c.ellipse(tx + 16, ty + 16, 14, 12, 0, 0, 7); c.fill();
      c.fillStyle = '#fbfaf6'; c.beginPath(); c.ellipse(tx + 16, ty + 16, 13, 11, 0, 0, 7); c.fill();
      c.fillStyle = '#e8e4dc'; c.beginPath(); c.ellipse(tx + 16, ty + 19, 11, 6, 0, 0, Math.PI); c.fill();
      c.fillStyle = '#9fd8ef'; c.fillRect(tx + 13, ty + 12, 3, 3); // a little vase
      c.fillStyle = '#ff9fb8'; c.fillRect(tx + 14, ty + 10, 2, 2);
      c.restore();
      break;
    }
    default: break; // plain floor, lamps (drawn live)
  }
}

const FLOOR_LAYERS = [];
function floorLayer(f) {
  if (FLOOR_LAYERS[f]) return FLOOR_LAYERS[f];
  const map = FLOORS[f].map;
  const cv = document.createElement('canvas');
  cv.width = map[0].length * 16; cv.height = map.length * 16;
  const c = cv.getContext('2d');
  for (let y = 0; y < map.length; y++) for (let x = 0; x < map[0].length; x++) drawTile(c, f, x, y);
  return (FLOOR_LAYERS[f] = cv);
}

// ---------- live bits ----------
const OLD_POSTER_COLORS = { poster1: '#e3c3cb', poster2: '#c6dccf', poster3: '#e6d7ab', poster4: '#cdc5e6' };
const POSTER_COLORS = { poster1: '#ff9fb8', poster2: '#9fe0c0', poster3: '#ffd36e', poster4: '#b9a8ff' };
function drawPoster(c, ox, oy, spot, state) {
  if (state === 'none') { R(c, ox + 6, oy + 3, 1, 1, C.outline); R(c, ox + 9, oy + 3, 1, 1, C.outline); return; } // pins left behind
  R(c, ox + 3, oy + 2, 10, 11, C.outline);
  if (state === 'old') { // same community-poster design, faded, with a curled corner
    R(c, ox + 4, oy + 3, 8, 9, OLD_POSTER_COLORS[spot]); R(c, ox + 5, oy + 4, 6, 3, '#f1ece2'); R(c, ox + 7, oy + 8, 2, 2, '#c99aa8'); R(c, ox + 5, oy + 10, 6, 1, '#8a7f86');
    R(c, ox + 10, oy + 10, 2, 2, '#e9e1d2'); R(c, ox + 11, oy + 10, 1, 1, C.wallFace);
  }
  else { R(c, ox + 4, oy + 3, 8, 9, POSTER_COLORS[spot]); R(c, ox + 5, oy + 4, 6, 3, C.white); R(c, ox + 7, oy + 8, 2, 2, '#ff5c8a'); R(c, ox + 5, oy + 10, 6, 1, C.outline); }
}
function drawLamp(c, ox, oy, lit, now) {
  if (lit) { c.fillStyle = 'rgba(255,236,160,.28)'; c.beginPath(); c.arc(ox + 8, oy + 6, 10 + Math.sin(now / 400) * 0.6, 0, 7); c.fill(); }
  c.fillStyle = 'rgba(70,45,60,.25)'; c.beginPath(); c.ellipse(ox + 8, oy + 14, 5, 2, 0, 0, 7); c.fill();
  R(c, ox + 5, oy + 13, 6, 2, C.outline); R(c, ox + 6, oy + 13, 4, 1, '#6a6270');        // base
  R(c, ox + 7, oy + 6, 2, 8, C.outline);                                                 // pole
  R(c, ox + 4, oy + 1, 8, 1, C.outline); R(c, ox + 3, oy + 2, 10, 4, C.outline); R(c, ox + 2, oy + 6, 12, 1, C.outline); // shade outline
  const shade = lit ? '#fff2b8' : '#8a8290', shadeDk = lit ? '#f3d98a' : '#6f6876';
  R(c, ox + 5, oy + 2, 6, 1, shade); R(c, ox + 4, oy + 3, 8, 2, shade); R(c, ox + 3, oy + 5, 10, 1, shadeDk);
  if (lit) R(c, ox + 6, oy + 3, 2, 1, C.white);
}
// Brunch spread on the kitchen counter (after the brunch quest)
function drawBrunchFood(c, ox, oy, y) {
  const k = y % 3;
  if (k === 0) { // Brötchen basket
    R(c, ox + 3, oy + 4, 10, 7, '#8a5a3a'); R(c, ox + 4, oy + 4, 3, 3, '#e0a35e'); R(c, ox + 8, oy + 4, 3, 3, '#d69450'); R(c, ox + 6, oy + 6, 3, 3, '#e8b06a');
    R(c, ox + 5, oy + 5, 1, 1, '#f6d7a0'); R(c, ox + 9, oy + 5, 1, 1, '#f6d7a0');
  } else if (k === 1) { // veggie plate
    R(c, ox + 3, oy + 4, 10, 8, C.white); R(c, ox + 4, oy + 5, 3, 2, '#e8553f'); R(c, ox + 8, oy + 5, 3, 3, '#6dbb72'); R(c, ox + 5, oy + 8, 4, 2, '#f2a23a'); R(c, ox + 10, oy + 9, 2, 2, '#e8553f');
  } else { // cheese + jam
    R(c, ox + 3, oy + 5, 6, 5, '#f7d66b'); R(c, ox + 4, oy + 6, 1, 1, '#e0b84a'); R(c, ox + 10, oy + 4, 3, 5, C.outline); R(c, ox + 11, oy + 5, 1, 3, '#c0392b');
  }
}
// Water in front of the broken dishwasher, as pixel art: an irregular blob (a few overlapping ellipses),
// see-through so the floor shows, with a darker rim, a light reflection on the far edge and a couple of glints.
// state 1 = still flooding (it spreads, ripples and the dishwasher spurts), 2 = valve shut (calm).
const PUDDLE_W = 52, PUDDLE_H = 18;
const PUDDLE_BLOBS = [[0, 2, 16, 5], [-12, 4, 8, 3.5], [12, 3, 9, 4], [5, 0, 7, 2.5], [-21, 3, 5, 2], [21, 2, 4, 1.8], [-3, 6, 9, 2.6], [-27, 4, 2, 1.2]];
const puddleCache = {};
function puddleCanvas(g) { // g = growth 0..1, cached in 10 steps
  const k = Math.max(1, Math.round(g * 10));
  if (puddleCache[k]) return puddleCache[k];
  const sc = 0.4 + 0.6 * k / 10, cx = PUDDLE_W / 2, cy = PUDDLE_H / 2;
  const inside = (x, y) => x >= 0 && y >= 0 && x < PUDDLE_W && y < PUDDLE_H &&
    PUDDLE_BLOBS.some(([bx, by, rx, ry]) => ((x + 0.5 - cx - bx * sc) / (rx * sc)) ** 2 + ((y + 0.5 - cy - by * sc) / (ry * sc)) ** 2 <= 1);
  const cv = document.createElement('canvas'); cv.width = PUDDLE_W; cv.height = PUDDLE_H;
  const c = cv.getContext('2d');
  for (let y = 0; y < PUDDLE_H; y++) for (let x = 0; x < PUDDLE_W; x++) {
    if (!inside(x, y)) continue;
    const edge = !inside(x - 1, y) || !inside(x + 1, y) || !inside(x, y - 1) || !inside(x, y + 1);
    const deep = inside(x, y - 2) && inside(x, y + 2) && inside(x - 3, y) && inside(x + 3, y);
    c.fillStyle = edge ? 'rgba(44,96,156,.75)' : deep ? 'rgba(70,138,206,.5)' : 'rgba(110,170,226,.42)';
    c.fillRect(x, y, 1, 1);
  }
  // reflections of the ceiling lights: short pale streaks, plus one bright glint
  c.fillStyle = 'rgba(214,238,255,.75)';
  for (const [x, y, w] of [[cx - 12, cy + 1, 5], [cx + 4, cy + 3, 4], [cx + 13, cy + 2, 2], [cx - 4, cy + 6, 3]]) if (inside(x, y) && inside(x + w - 1, y)) c.fillRect(x, y, w, 1);
  c.fillStyle = 'rgba(255,255,255,.95)';
  if (inside(cx - 10, cy + 1)) c.fillRect(cx - 10, cy + 1, 1, 1);
  cv.inside = inside;
  return (puddleCache[k] = cv);
}
function drawPuddle(c, cx, cy, state, now, g = 1) {
  const cv = puddleCanvas(g), ox = Math.round(cx - PUDDLE_W / 2), oy = Math.round(cy - PUDDLE_H / 2);
  c.drawImage(cv, ox, oy);
  if (state !== 1) return;
  // ripples where the drips land, kept inside the water
  c.fillStyle = 'rgba(232,246,255,.85)';
  for (const [rx, ry, ph] of [[-6, 1, 0], [8, 3, 700]]) {
    const r = ((now + ph) / 110) % 9;
    if (r < 1.5) continue;
    for (let a = 0; a < 6.28; a += 0.45) {
      const px = Math.round(PUDDLE_W / 2 + rx + Math.cos(a) * r), py = Math.round(PUDDLE_H / 2 + ry + Math.sin(a) * r / 2.5);
      if (cv.inside(px, py)) c.fillRect(ox + px, oy + py, 1, 1);
    }
  }
  // the dishwasher door still spurts a little
  const t = (now / 600) % 1;
  if (t < 0.6) {
    const h = Math.round(Math.sin(t / 0.6 * Math.PI) * 5);
    c.fillStyle = 'rgba(150,200,245,.95)';
    c.fillRect(Math.round(cx) - 2, oy + PUDDLE_H - 2 - h, 1, 2); c.fillRect(Math.round(cx) + 3, oy + PUDDLE_H - 1 - Math.round(h * 0.7), 1, 1);
  }
}
// Frank's birthday cake on the kitchen table: 'lit' (candles flickering) or 'cut' (candles out, a slice gone)
function drawCake(c, cx, cy, state, now) {
  const x = cx + 1, y = cy - 4; // right of the little vase
  c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(x, y + 9, 12, 2);
  R(c, x - 1, y + 7, 13, 2, '#d9d4cc');               // plate
  R(c, x, y + 2, 11, 6, '#6b3e26');                   // chocolate sponge
  R(c, x, y + 1, 11, 2, '#fbe3ea');                   // cream on top
  R(c, x, y + 4, 11, 1, '#f3a6bd');                   // pink filling
  R(c, x + 2, y + 3, 1, 1, '#fbe3ea'); R(c, x + 7, y + 3, 1, 1, '#fbe3ea'); // cream drips
  if (state === 'cut') { R(c, x + 8, y + 1, 3, 6, '#d9d4cc'); R(c, x + 7, y + 2, 1, 5, '#8a5434'); } // a slice is gone
  for (const dx of [2, 5, 8]) {
    if (state === 'cut' && dx === 8) continue;
    R(c, dx + x, y - 2, 1, 3, dx === 5 ? '#7fc8f8' : '#f7d66b'); // candles
    if (state === 'lit') { const f = Math.floor(now / 140 + dx) % 2; R(c, x + dx, y - 4 + f, 1, 2 - f, '#ffb13b'); R(c, x + dx, y - 3, 1, 1, '#fff3b0'); }
  }
}
// The famous chandelier, hanging over the ground floor (drawn above characters)
function drawChandelier(c, cx, cy, now, lit) {
  const gold = lit ? '#f2c14e' : '#8a7a5a', goldDk = lit ? '#c99a2e' : '#6a5d45';
  c.fillStyle = 'rgba(0,0,0,.12)'; c.beginPath(); c.ellipse(cx, cy + 16, 12, 4, 0, 0, 7); c.fill();
  if (lit) { c.fillStyle = 'rgba(255,230,150,.22)'; c.beginPath(); c.arc(cx, cy, 20, 0, 7); c.fill(); }
  R(c, cx - 1, cy - 14, 2, 8, goldDk);                       // chain
  R(c, cx - 10, cy - 1, 20, 4, goldDk); R(c, cx - 9, cy - 1, 18, 2, gold); // ring
  R(c, cx - 6, cy - 7, 12, 7, goldDk); R(c, cx - 5, cy - 6, 10, 5, gold);   // body
  R(c, cx - 3, cy + 3, 6, 4, goldDk); R(c, cx - 2, cy + 7, 4, 3, gold);     // drop
  for (let i = 0; i < 7; i++) { // crystals + candles that twinkle
    const x = cx - 9 + i * 3, tw = lit && Math.sin(now / 200 + i * 1.7) > 0.6;
    R(c, x, cy + 3, 1, 2, lit ? '#dff6ff' : '#9aa0aa');
    R(c, x, cy - 3, 1, 2, lit ? (tw ? C.white : '#ffe9a8') : '#7a7070');
  }
}
