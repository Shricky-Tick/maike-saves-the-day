'use strict';
// Maike Saves the Day in the Office — squares prototype.
// Everything you might want to tune lives in CFG, SCHEDULE and the task templates (TASKS).

// ===================== Tuning =====================
const CFG = {
  SEC_PER_HOUR: 40,          // real seconds per in-game hour (9h day => 6 min)
  DAY_START: 9, DAY_END: 18,
  STEP_MS: 180, RUN_MS: 105, // time to walk / run one tile
  HANDS: 2,                  // items Maike can carry
  MOOD_START: 100,
  DRAIN_CHORE: 0.10,         // mood lost per second per open chore
  DRAIN_EMERG: 0.22,         // ... per open emergency
  FAIL_HIT: 12, DONE_BONUS: 6,
  MAX_TASKS: 6,
  EM_GAP_EARLY: [35, 55],    // in-game minutes between emergencies at 09:00
  EM_GAP_LATE: [14, 26],     // ... at 18:00
  VIEW_W: 11, VIEW_H: 10, TILE: 16,
};

// Big scheduled events: [in-game minutes after 09:00, task key]
const SCHEDULE = [[4, 'posters'], [70, 'tour'], [120, 'brunch'], [260, 'tour'], [380, 'cinema'], [450, 'tour']];

const RESIDENTS = ['Gabriele', 'Peter', 'Michael', 'Amal', 'Bruno', 'Charlotte', 'Ching', 'Dekel', 'Frank', 'Juan-Claude', 'Nina'];
const VISITORS = ['Lena', 'Tobias', 'Sophie', 'Jonas', 'Mia', 'Kai', 'Greta', 'Emil'];
const NPC_COLORS = ['#e57373', '#64b5f6', '#81c784', '#ffb74d', '#ba68c8', '#4db6ac', '#f06292', '#a1887f', '#90a4ae', '#dce775', '#7986cb'];
const TASK_COLORS = ['#ff5252', '#40c4ff', '#ffab40', '#e040fb', '#69f0ae', '#ffd740', '#ff6e40', '#b2ff59'];

// ===================== Maps =====================
const GROUND = [
  '##########1#######2#######',
  '#p.............PPU......H#',
  '#.TT..TT..TT.............E',
  '#.TT..TT..TT...........5.#',
  '#.TT..TT..TT.......DDR...#',
  '#.TT..TT..TT.......DDD.YCW',
  '#......6...........DDD.YCW',
  '3.........BBBB.........YCW',
  '#.........BBBB.......7...W',
  '#MMMMMdMMM...............#',
  '#mmmmmmmmM...............#',
  '#mXXXXmmmM...............#',
  '#mXXXXmmmM..sss..sss..ss.#',
  '#mmmmmmmmM...............#',
  '##########.###############',
  '        #G.K#             ',
  '        #####             ',
];
const UPSTAIRS = [
  '##########4#########',
  '#V.......#FFOSZQ..p#',
  '#........#........8#',
  '#.TT..TT.....kk....#',
  '#.TT..TT.....kk....#',
  '#..................#',
  '####################',
];
const FLOORS = [{ name: 'Ground floor', map: GROUND }, { name: 'Upstairs', map: UPSTAIRS }];

const LEGEND = {
  '#': { solid: 1, color: '#6b5d4f' },
  ' ': { solid: 1, color: '#000' },
  '.': { color: '#9c978e' },
  'm': { color: '#7f88aa' }, 'd': { color: '#7f88aa' },
  'M': { solid: 1, color: '#3b4a8c' },
  'W': { solid: 1, color: '#bfe3f2' },
  'U': { color: '#2b2b2b', stairs: 1, code: '▲' },
  'V': { color: '#2b2b2b', stairs: 1, code: '▼' },
  'T': { solid: 1, color: '#a0522d', spot: 'worktable' },
  'B': { solid: 1, color: '#d6ac6e', spot: 'bigtable', code: 'B' },
  'P': { solid: 1, color: '#c0392b', spot: 'printer', code: 'P' },
  'E': { solid: 1, color: '#e8d36a', spot: 'entry', code: 'E' },
  'D': { solid: 1, color: '#8e3b2f', spot: 'desk' },
  'R': { solid: 1, color: '#2ecc71', spot: 'router', code: 'R' },
  'C': { solid: 1, color: '#3f7d4f', spot: 'couch', code: 'C' },
  'X': { solid: 1, color: '#8e3b2f', spot: 'meeting', code: 'M' },
  's': { solid: 1, color: '#b8732e', spot: 'standing' },
  'p': { solid: 1, color: '#2f8f3a', spot: 'plant' },
  'Y': { solid: 1, color: '#d9b92e', spot: 'chair' },
  'H': { solid: 1, color: '#444', spot: 'coats' },
  'K': { solid: 1, color: '#7f6a93', spot: 'storage', code: 'S' },
  'G': { solid: 1, color: '#e0e0e0', spot: 'wc', code: 'WC' },
  'F': { solid: 1, color: '#dfe6e9', spot: 'fridge', code: 'F' },
  'O': { solid: 1, color: '#5d4037', spot: 'coffee', code: 'Co' },
  'S': { solid: 1, color: '#74b9ff', spot: 'sink', code: 'Si' },
  'Z': { solid: 1, color: '#b2bec3', spot: 'dishwasher', code: 'Dw' },
  'Q': { solid: 1, color: '#a0785a', spot: 'cupboard', code: 'Cu' },
  'k': { solid: 1, color: '#c8a27a', spot: 'kitchentable' },
  '1': { solid: 1, color: '#6b5d4f', spot: 'poster1', poster: 1 },
  '2': { solid: 1, color: '#6b5d4f', spot: 'poster2', poster: 1 },
  '3': { solid: 1, color: '#6b5d4f', spot: 'poster3', poster: 1 },
  '4': { solid: 1, color: '#6b5d4f', spot: 'poster4', poster: 1 },
  '5': { solid: 1, color: '#555', spot: 'lamp1', lamp: 1 },
  '6': { solid: 1, color: '#555', spot: 'lamp2', lamp: 1 },
  '7': { solid: 1, color: '#555', spot: 'lamp3', lamp: 1 },
  '8': { solid: 1, color: '#555', spot: 'lamp4', lamp: 1 },
};

const SPOTS = {
  worktable: { label: 'Work table', flavor: ['Someone left three empty mugs here.', 'A laptop sticker says "Ship it".'] },
  bigtable: { label: 'Big table', flavor: ['The big wooden table. Brunch territory.'] },
  printer: { label: 'Printer', flavor: ['The printer hums ominously.', 'PC LOAD LETTER? Not today.'] },
  entry: { label: 'Entrance', flavor: ['The street is busy today.'] },
  desk: { label: 'Your desk', flavor: ['Your desk. You have not sat down since 09:00.'] },
  router: { label: 'Router', flavor: ['All lights blinking. Probably fine.'] },
  couch: { label: 'Couch', flavor: ['The green couch. Do not get comfortable.'] },
  meeting: { label: 'Meeting room', flavor: ['Booked. Always booked.'] },
  standing: { label: 'Standing desk', flavor: ['Nobody is standing at the standing desk.'] },
  plant: { label: 'Plant', flavor: ['A very large plant. Thriving.'] },
  chair: { label: 'Yellow chair', flavor: ['A mustard armchair. Iconic.'] },
  coats: { label: 'Coat rack', flavor: ['Seventeen coats. Eleven residents.'] },
  storage: { label: 'Storage', flavor: ['Mops, bulbs, tea, mysteries.'] },
  wc: { label: 'W.C.', flavor: ['Occupied.'] },
  fridge: { label: 'Fridge', flavor: ['Mostly oat milk.'] },
  coffee: { label: 'Coffee machine', flavor: ['Brrrrzzzzt.'] },
  sink: { label: 'Sink', flavor: ['One spoon. Unwashed. Since Tuesday.'] },
  dishwasher: { label: 'Dishwasher', flavor: ['Clean or dirty? Nobody knows.'] },
  cupboard: { label: 'Cupboard', flavor: ['Tea, snacks and a lonely fork.'] },
  kitchentable: { label: 'Kitchen table', flavor: ['Crumbs from the last brunch.'] },
  poster1: { label: 'Poster wall', flavor: ['A community poster.'] },
  poster2: { label: 'Poster wall', flavor: ['A community poster.'] },
  poster3: { label: 'Poster wall', flavor: ['A community poster.'] },
  poster4: { label: 'Poster wall (upstairs)', flavor: ['A community poster.'] },
  lamp1: { label: 'Lamp', flavor: ['A lamp.'] }, lamp2: { label: 'Lamp', flavor: ['A lamp.'] },
  lamp3: { label: 'Lamp', flavor: ['A lamp.'] }, lamp4: { label: 'Lamp (upstairs)', flavor: ['A lamp.'] },
};

const RESIDENT_LINES = [
  'Morning, Maike!', 'Is there brunch this month?', 'Have you seen my charger?',
  "I'm on a call. (They are not on a call.)", 'Love the new posters!', 'Is the Wi-Fi slow or is it me?',
  'Can I book the meeting room for... always?', 'You look busy. Want a coffee? No? OK.',
];
const SPECIAL_LINES = { Gabriele: ['I am definitely not making a video game about you.'] };

// Seats: [floor, x, y]
const SEATS = [[0, 1, 3], [0, 4, 4], [0, 5, 2], [0, 8, 3], [0, 9, 5], [0, 12, 4], [0, 12, 11], [0, 17, 11], [0, 14, 8], [1, 4, 4], [1, 12, 3]];

// ===================== Helpers =====================
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const shuffle = (arr) => { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

function tileAt(f, x, y) { const row = FLOORS[f].map[y]; return (row && row[x]) || ' '; }
function legendAt(f, x, y) { return LEGEND[tileAt(f, x, y)] || LEGEND[' ']; }

// spot id -> list of {f,x,y}; also stairs positions
const SPOT_TILES = {};
const STAIRS = {};
FLOORS.forEach((fl, f) => fl.map.forEach((row, y) => [...row].forEach((ch, x) => {
  const L = LEGEND[ch];
  if (!L) return;
  if (L.spot) (SPOT_TILES[L.spot] ||= []).push({ f, x, y });
  if (ch === 'U') STAIRS.up = { f, x, y };
  if (ch === 'V') STAIRS.down = { f, x, y };
})));

// ===================== State =====================
let S; // whole game state
function newState() {
  const seats = shuffle(SEATS);
  const npcs = RESIDENTS.map((name, i) => ({ name, kind: 'resident', floor: seats[i][0], x: seats[i][1], y: seats[i][2], color: NPC_COLORS[i], look: i, hidden: false }));
  return {
    running: false, over: false, paused: false,
    min: 0,                                    // in-game minutes since 09:00
    mood: CFG.MOOD_START,
    floor: 0,
    p: { x: 18, y: 5, fx: 18, fy: 5, t: 1, dir: 'left' },
    follower: null,                            // {task, npc, fx, fy}
    npcs, hands: [], tasks: [],
    posterState: { poster1: 'old', poster2: 'old', poster3: 'old', poster4: 'old' },
    darkness: 0,
    schedule: SCHEDULE.map(([m, k]) => ({ m, k })),
    nextEm: 20, emUsed: {},
    uid: 0, colorIdx: 0,
    stats: { done: 0, failed: 0, signed: 0, emergencies: 0 },
    toastQ: [], toastT: 0, toastCur: null, toastChars: 0, fade: 0, steps: 0,
  };
}

// ===================== Tasks =====================
function residentAvailable(name) { const n = S.npcs.find((n) => n.name === name); return n && !n.hidden; }
function pickResident(exclude = []) {
  return pick(S.npcs.filter((n) => n.kind === 'resident' && !n.hidden && !exclude.includes(n.name)).map((n) => n.name));
}

const TASKS = {
  // ---------- chores ----------
  posters() {
    const spots = shuffle(['poster1', 'poster2', 'poster3', 'poster4']).slice(0, 3);
    return {
      kind: 'chore', title: 'The community posters are out of date!', duration: 170,
      steps: [
        { any: spots, hint: 'Take down the old posters', say: 'Ripped down an old poster.', fx: (t, k) => (S.posterState[k] = 'none') },
        { at: 'printer', give: 'new posters', hint: 'Print new posters', say: 'Printed a fresh stack of posters.' },
        { any: spots, need: 'new posters', hint: 'Hang the new posters', say: 'Poster hung. Perfectly straight. Mostly.', fx: (t, k) => (S.posterState[k] = 'new') },
      ],
      doneMsg: 'Fresh posters everywhere. The community is informed!',
    };
  },
  tour() {
    const v = pick(VISITORS);
    return {
      kind: 'chore', title: `${v} is at the door and wants a tour!`, duration: 160,
      onStart(t) { t.visitor = spawnVisitor(v); return !!t.visitor; },
      onEnd(t) { S.npcs = S.npcs.filter((n) => n !== t.visitor); },
      steps: [
        { at: 'visitor', hint: `Greet ${v} at the entrance`, say: `${v}: Hi! I'm here for the coworking thing?`, fx: (t) => startFollow(t) },
        { at: 'meeting', follow: true, hint: 'Pitch in the meeting room', say: 'You explain the vibe: community, coffee, chandelier.' },
        { at: 'printer', follow: true, hint: 'Show them the printer', say: '"This is the printer. It mostly works."' },
        { at: 'coffee', follow: true, hint: 'Show them the kitchen', say: '"And the kitchen! Free tea. When we have tea."' },
        { at: 'entry', follow: true, hint: 'Walk them out', say: `${v} signed up! Welcome, new resident!` },
      ],
      onDone() { S.stats.signed++; },
    };
  },
  brunch() {
    return {
      kind: 'chore', title: 'Monthly community brunch! Set up the big table.', duration: 150,
      steps: [
        { at: 'fridge', give: 'croissants', hint: 'Get croissants from the fridge', say: 'Croissants acquired. Do not eat one.' },
        { at: 'bigtable', need: 'croissants', hint: 'Put them on the big table', say: 'Croissants on the table.' },
        { at: 'coffee', give: 'coffee pot', hint: 'Brew coffee', say: 'A whole pot of coffee. Careful.' },
        { at: 'bigtable', need: 'coffee pot', hint: 'Bring the coffee', say: 'Coffee served.' },
      ],
      doneMsg: 'Brunch is served! Residents swarm the table.',
    };
  },
  cinema() {
    return {
      kind: 'chore', title: 'Cinema night tonight! Set up the couch corner.', duration: 150,
      steps: [
        { at: 'storage', give: 'projector', hint: 'Get the projector from storage', say: 'Found the projector behind the mop.' },
        { at: 'couch', need: 'projector', hint: 'Set it up by the couch', say: 'Projector set up. It shows a blue screen.' },
        { at: 'cupboard', give: 'popcorn', hint: 'Grab popcorn from the kitchen', say: 'Popcorn!' },
        { at: 'couch', need: 'popcorn', hint: 'Bring the popcorn', say: 'Snacks ready.' },
      ],
      doneMsg: 'Cinema night is ready. Someone already picked a 3-hour film.',
    };
  },

  // ---------- emergencies ----------
  printerEm() {
    const n = pickResident();
    return {
      kind: 'emergency', title: `${n} can't operate the printer. It's an emergency printing situation!`, duration: 60,
      steps: [
        { at: 'printer', give: 'printout', hint: 'Fix the printer', say: 'You pressed the big green button. It printed.' },
        { at: 'npc:' + n, need: 'printout', hint: `Bring the printout to ${n}`, say: `${n}: You're a wizard, Maike.` },
      ],
    };
  },
  tea() {
    if (!residentAvailable('Michael')) return null;
    return {
      kind: 'emergency', title: 'We ran out of black tea and now Michael is panicking!', duration: 80,
      steps: [
        { at: 'storage', give: 'black tea', hint: 'Find tea in the storage', say: 'Found the emergency tea reserve.' },
        { at: 'cupboard', need: 'black tea', hint: 'Restock the kitchen cupboard', say: 'Tea restocked.' },
        { at: 'npc:Michael', hint: 'Tell Michael', say: 'Michael: Oh thank god. *sips aggressively*' },
      ],
    };
  },
  fork() {
    return {
      kind: 'emergency', title: 'Peter accidentally put a fork in the socket. Every light bulb is dead!', duration: 95,
      onStart() { S.darkness++; return true; },
      onEnd() { S.darkness--; },
      steps: [
        { at: 'storage', give: 'light bulbs', hint: 'Get light bulbs from storage', say: 'Grabbed a box of light bulbs.' },
        { any: ['lamp1', 'lamp2', 'lamp3', 'lamp4'], need: 'light bulbs', hint: 'Replace every bulb', say: 'Click. Light!' },
      ],
      doneMsg: 'Let there be light. Peter promises never again.',
    };
  },
  wifi() {
    const n = pickResident();
    return {
      kind: 'emergency', title: `The Wi-Fi is down. ${n} is refreshing every 3 seconds.`, duration: 45,
      steps: [{ at: 'router', hint: 'Reboot the router', say: 'Turned it off and on again. Classic.' }],
    };
  },
  wc() {
    return {
      kind: 'emergency', title: 'The W.C. is clogged. Nobody admits anything.', duration: 70,
      steps: [
        { at: 'storage', give: 'plunger', hint: 'Get the plunger', say: 'You hold the plunger like a sword.' },
        { at: 'wc', need: 'plunger', hint: 'Unclog the W.C.', say: 'Plunged. A hero no one will thank.' },
      ],
    };
  },
  plant() {
    if (!residentAvailable('Juan-Claude')) return null;
    return {
      kind: 'emergency', title: "Juan-Claude's desk plant looks... dead?", duration: 70,
      steps: [
        { at: 'sink', give: 'water', hint: 'Fill a glass at the sink', say: 'A glass of water.' },
        { at: 'npc:Juan-Claude', need: 'water', hint: 'Water the plant', say: "Juan-Claude: It's alive! IT'S ALIVE!" },
      ],
    };
  },
  locked() {
    if (!residentAvailable('Bruno')) return null;
    return {
      kind: 'emergency', title: 'Bruno forgot his key and is pressing his face against the window.', duration: 50,
      onStart() { S.npcs.find((n) => n.name === 'Bruno').hidden = true; return true; },
      onEnd() { S.npcs.find((n) => n.name === 'Bruno').hidden = false; },
      steps: [{ at: 'entry', hint: 'Let Bruno in', say: 'You let Bruno in. He leaves a nose print on the glass.' }],
    };
  },
  meeting() {
    return {
      kind: 'emergency', title: 'Charlotte and Frank both booked the meeting room. Same time!', duration: 55,
      steps: [{ at: 'meeting', hint: 'Sort out the meeting room', say: 'Diplomacy! Frank gets the couch.' }],
    };
  },
  dishwasher() {
    return {
      kind: 'emergency', title: 'The dishwasher is beeping. Nobody knows why.', duration: 55,
      steps: [{ at: 'dishwasher', hint: 'Make it stop', say: 'You pressed every button. Silence.' }],
    };
  },
  descale() {
    return {
      kind: 'emergency', title: "The coffee machine says DESCALE. Nina hasn't had coffee yet.", duration: 75,
      steps: [
        { at: 'storage', give: 'descaler', hint: 'Get descaler from storage', say: 'Descaler. Smells like science.' },
        { at: 'coffee', need: 'descaler', hint: 'Descale the coffee machine', say: 'Descaled. Nina can feel her face again.' },
      ],
    };
  },
  fridge() {
    return {
      kind: 'emergency', title: 'Something in the fridge is... moving.', duration: 50,
      steps: [{ at: 'fridge', hint: 'Investigate the fridge', say: 'A yoghurt from 2025. You bravely bin it.' }],
    };
  },
  gabriele() {
    if (!residentAvailable('Gabriele')) return null;
    return {
      kind: 'emergency', title: 'Gabriele wants feedback on a "totally unrelated" video game.', duration: 60,
      steps: [{ at: 'npc:Gabriele', hint: 'Talk to Gabriele', say: 'Gabriele: So... do you like it? Be honest.' }],
    };
  },
};
const EMERGENCIES = ['printerEm', 'tea', 'fork', 'wifi', 'wc', 'plant', 'locked', 'meeting', 'dishwasher', 'descale', 'fridge', 'gabriele'];

function spawnTask(key) {
  if (S.tasks.length >= CFG.MAX_TASKS) return false;
  if (S.tasks.some((t) => t.key === key && key !== 'tour')) return false;
  const tpl = TASKS[key]();
  if (!tpl) return false;
  const task = { ...tpl, key, id: ++S.uid, i: 0, t: tpl.duration, color: TASK_COLORS[S.colorIdx++ % TASK_COLORS.length] };
  if (task.onStart && !task.onStart(task)) return false;
  initStep(task);
  S.tasks.push(task);
  toast((task.kind === 'emergency' ? '⚠ ' : '★ ') + task.title, 3200, 'phone');
  if (navigator.vibrate) navigator.vibrate(task.kind === 'emergency' ? [80, 60, 80] : 60);
  return true;
}

function initStep(task) {
  const step = task.steps[task.i];
  if (step && step.any) { task.remaining = [...step.any]; task.total = step.any.length; }
}

function endTask(task, ok) {
  S.tasks = S.tasks.filter((t) => t !== task);
  S.hands = S.hands.filter((it) => it.task !== task.id);
  if (S.follower && S.follower.task === task) S.follower = null;
  if (task.onEnd) task.onEnd(task);
  if (ok) {
    S.mood = Math.min(100, S.mood + CFG.DONE_BONUS);
    S.stats.done++;
    if (task.kind === 'emergency') S.stats.emergencies++;
    if (task.onDone) task.onDone(task);
    toast('✔ ' + (task.doneMsg || 'Sorted!'), 2200);
  } else {
    S.mood -= CFG.FAIL_HIT;
    S.stats.failed++;
    toast('✘ Too late: ' + task.title, 2600);
  }
}

function currentTargets(task) {
  const step = task.steps[task.i];
  return step.any ? task.remaining : [step.at];
}

// Where is a target key? returns {f,x,y} or null
function targetPos(key, task) {
  if (key === 'visitor') { const n = task.visitor; return n && { f: n.floor, x: n.x, y: n.y }; }
  if (key.startsWith('npc:')) { const n = S.npcs.find((n) => n.name === key.slice(4)); return n && !n.hidden ? { f: n.floor, x: n.x, y: n.y } : null; }
  const tiles = SPOT_TILES[key];
  return tiles ? tiles[0] : null;
}
function targetLabel(key, task) {
  if (key === 'visitor') return task.visitor ? task.visitor.name : 'visitor';
  if (key.startsWith('npc:')) return key.slice(4);
  return (SPOTS[key] && SPOTS[key].label) || key;
}

// ===================== NPC / follower =====================
function npcAt(f, x, y) {
  return S.npcs.find((n) => !n.hidden && n.floor === f && n.x === x && n.y === y && !(S.follower && S.follower.npc === n));
}
function walkable(f, x, y) {
  if (legendAt(f, x, y).solid) return false;
  return !npcAt(f, x, y);
}
function spawnVisitor(name) {
  // nearest free floor tile to the entrance
  const e = SPOT_TILES.entry[0];
  const cands = [];
  for (let y = 0; y < GROUND.length; y++) for (let x = 0; x < GROUND[0].length; x++) {
    if (walkable(0, x, y) && LEGEND[tileAt(0, x, y)] && !legendAt(0, x, y).stairs && !(S.floor === 0 && S.p.x === x && S.p.y === y)) cands.push({ x, y, d: Math.abs(x - e.x) + Math.abs(y - e.y) });
  }
  cands.sort((a, b) => a.d - b.d);
  if (!cands.length) return null;
  const n = { name, kind: 'visitor', floor: 0, x: cands[0].x, y: cands[0].y, color: '#b8c4d6', look: Math.floor(Math.random() * 8), hidden: false };
  S.npcs.push(n);
  return n;
}
function startFollow(task) {
  const n = task.visitor;
  S.follower = { task, npc: n, fx: n.x, fy: n.y };
}
function followerNear(task) {
  const fo = S.follower;
  if (!fo || fo.task !== task) return false;
  return fo.npc.floor === S.floor && Math.abs(fo.npc.x - S.p.x) + Math.abs(fo.npc.y - S.p.y) <= 2;
}

// ===================== Interaction =====================
function hitAt(f, x, y) {
  const n = npcAt(f, x, y);
  if (n) return { key: n.kind === 'visitor' ? 'visitor' : 'npc:' + n.name, npc: n };
  const L = legendAt(f, x, y);
  return L.spot ? { key: L.spot } : null;
}
const hasItem = (name, task) => S.hands.some((it) => it.name === name && it.task === task.id);
function takeItem(name, task) { const i = S.hands.findIndex((it) => it.name === name && it.task === task.id); if (i >= 0) S.hands.splice(i, 1); }

function interact(hit) {
  let acted = false;
  for (const task of [...S.tasks]) {
    const step = task.steps[task.i];
    const keys = step.any ? task.remaining : [step.at];
    if (!keys.includes(hit.key)) continue;
    if (hit.key === 'visitor' && hit.npc !== task.visitor) continue;
    acted = true;
    if (hit.key === 'visitor' && S.follower && S.follower.task !== task) { toast("You're already giving a tour! One at a time."); continue; }
    if (step.follow && !followerNear(task)) { toast(`Where did ${task.visitor.name} go? They need to be with you.`); continue; }
    if (step.need && !hasItem(step.need, task)) { toast(`You need: ${step.need}.`); continue; }
    if (step.give && S.hands.length >= CFG.HANDS) { toast('Your hands are full!'); continue; }
    if (step.give) S.hands.push({ name: step.give, task: task.id });
    if (step.fx) step.fx(task, hit.key);
    if (step.any) {
      task.remaining = task.remaining.filter((k) => k !== hit.key);
      if (task.remaining.length) { toast(`${step.say} (${task.total - task.remaining.length}/${task.total})`, 1500); continue; }
    }
    if (step.need) takeItem(step.need, task);
    toast(step.say, 2000);
    task.i++;
    if (task.i >= task.steps.length) endTask(task, true);
    else initStep(task);
  }
  if (acted) return;
  if (hit.npc) {
    const n = hit.npc;
    if (n.kind === 'visitor') toast(`${n.name}: Just looking around!`);
    else toast(`${n.name}: ${pick(SPECIAL_LINES[n.name] || RESIDENT_LINES)}`);
  } else {
    const sp = SPOTS[hit.key];
    if (sp) toast(pick(sp.flavor));
  }
}

// ===================== Input =====================
const input = { dir: null, run: false, a: false };
const keyDirs = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right', w: 'up', s: 'down', a: 'left', d: 'right' };
const heldKeys = [];
addEventListener('keydown', (e) => {
  const d = keyDirs[e.key] || keyDirs[e.key.toLowerCase()];
  if (d) { if (!heldKeys.includes(d)) heldKeys.push(d); e.preventDefault(); }
  if (e.key === ' ' || e.key === 'Enter' || e.key.toLowerCase() === 'z') { input.a = true; e.preventDefault(); }
  if (e.key === 'Shift' || e.key.toLowerCase() === 'x') input.run = true;
});
addEventListener('keyup', (e) => {
  const d = keyDirs[e.key] || keyDirs[e.key.toLowerCase()];
  if (d) heldKeys.splice(heldKeys.indexOf(d), 1);
  if (e.key === 'Shift' || e.key.toLowerCase() === 'x') input.run = false;
});

const dpad = document.getElementById('dpad');
let dpadDir = null, dpadPointer = null;
function dpadFromEvent(e) {
  const r = dpad.getBoundingClientRect();
  const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
  if (Math.hypot(dx, dy) < 10) return null;
  return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
}
dpad.addEventListener('pointerdown', (e) => { dpadPointer = e.pointerId; dpad.setPointerCapture(e.pointerId); dpadDir = dpadFromEvent(e); e.preventDefault(); });
dpad.addEventListener('pointermove', (e) => { if (e.pointerId === dpadPointer) dpadDir = dpadFromEvent(e); });
['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => dpad.addEventListener(ev, (e) => { if (e.pointerId === dpadPointer) { dpadDir = null; dpadPointer = null; } }));

const btnA = document.getElementById('btnA'), btnB = document.getElementById('btnB');
btnA.addEventListener('pointerdown', (e) => { input.a = true; btnA.classList.add('on'); e.preventDefault(); });
['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => btnA.addEventListener(ev, () => btnA.classList.remove('on')));
btnB.addEventListener('pointerdown', (e) => { input.run = true; btnB.classList.add('on'); btnB.setPointerCapture(e.pointerId); e.preventDefault(); });
['pointerup', 'pointercancel', 'lostpointercapture'].forEach((ev) => btnB.addEventListener(ev, () => { input.run = false; btnB.classList.remove('on'); }));
document.addEventListener('contextmenu', (e) => e.preventDefault());

// ===================== Update =====================
let lastBump = { key: null, time: 0 };

function changeFloor(to) {
  const arrive = to === 1 ? { x: STAIRS.down.x + 1, y: STAIRS.down.y, dir: 'right', stair: STAIRS.down }
                          : { x: STAIRS.up.x, y: STAIRS.up.y + 1, dir: 'down', stair: STAIRS.up };
  S.floor = to;
  Object.assign(S.p, { x: arrive.x, y: arrive.y, fx: arrive.x, fy: arrive.y, t: 1, dir: arrive.dir });
  if (S.follower) Object.assign(S.follower.npc, { floor: to, x: arrive.stair.x, y: arrive.stair.y }), Object.assign(S.follower, { fx: arrive.stair.x, fy: arrive.stair.y });
  S.fade = 1;
  document.getElementById('floorName').textContent = FLOORS[to].name;
}

function updatePlayer(dtMs, now) {
  const p = S.p;
  if (p.t < 1) {
    p.t = Math.min(1, p.t + dtMs / (input.run ? CFG.RUN_MS : CFG.STEP_MS));
    if (p.t >= 1) {
      const L = legendAt(S.floor, p.x, p.y);
      if (L.stairs) changeFloor(S.floor === 0 ? 1 : 0);
    }
  }
  const dir = dpadDir || heldKeys[heldKeys.length - 1] || null;
  if (input.a) {
    input.a = false;
    const [dx, dy] = DIRS[p.dir];
    const hit = hitAt(S.floor, p.x + dx, p.y + dy);
    if (hit) interact(hit);
  }
  if (p.t < 1 || !dir) return;
  p.dir = dir;
  const [dx, dy] = DIRS[dir];
  const nx = p.x + dx, ny = p.y + dy;
  if (walkable(S.floor, nx, ny)) {
    if (S.follower) { const fo = S.follower; fo.fx = fo.npc.x; fo.fy = fo.npc.y; fo.npc.x = p.x; fo.npc.y = p.y; }
    p.fx = p.x; p.fy = p.y; p.x = nx; p.y = ny; p.t = 0; S.steps++;
  } else {
    const hit = hitAt(S.floor, nx, ny);
    if (hit && (lastBump.key !== hit.key || now - lastBump.time > 700)) { lastBump = { key: hit.key, time: now }; interact(hit); }
  }
}

function update(dt, now) {
  if (!S.running || S.over || S.paused) return;
  S.min += dt * 60 / CFG.SEC_PER_HOUR;

  // scheduled events
  for (const ev of S.schedule) if (!ev.done && S.min >= ev.m) { if (spawnTask(ev.k)) ev.done = true; else ev.m += 10; }
  // random emergencies
  if (S.min >= S.nextEm) {
    const prog = S.min / ((CFG.DAY_END - CFG.DAY_START) * 60);
    const lo = CFG.EM_GAP_EARLY[0] + (CFG.EM_GAP_LATE[0] - CFG.EM_GAP_EARLY[0]) * prog;
    const hi = CFG.EM_GAP_EARLY[1] + (CFG.EM_GAP_LATE[1] - CFG.EM_GAP_EARLY[1]) * prog;
    const pool = shuffle(EMERGENCIES.filter((k) => !S.tasks.some((t) => t.key === k))).sort((a, b) => (S.emUsed[a] || 0) - (S.emUsed[b] || 0));
    for (const k of pool) if (spawnTask(k)) { S.emUsed[k] = (S.emUsed[k] || 0) + 1; break; }
    S.nextEm = S.min + rand(lo, hi);
  }
  // timers and mood
  for (const task of [...S.tasks]) {
    task.t -= dt;
    S.mood -= dt * (task.kind === 'emergency' ? CFG.DRAIN_EMERG : CFG.DRAIN_CHORE);
    if (task.t <= 0) endTask(task, false);
  }
  updatePlayer(dt * 1000, now);

  if (S.mood <= 0) { S.mood = 0; endGame(false); }
  else if (S.min >= (CFG.DAY_END - CFG.DAY_START) * 60) endGame(true);
}

// ===================== Toasts =====================
// Messages show in a dialog box with the speaker's portrait.
// "Name: text" is spoken by that resident/visitor; who='phone' is an incoming task; anything else is Maike.
const dialogEl = document.getElementById('dialog'), dnameEl = document.getElementById('dname'), dtextEl = document.getElementById('dtext');
const portraitCtx = document.getElementById('portrait').getContext('2d');
const TYPE_CPS = 70; // typewriter characters per second
function toast(msg, ms = 1800, who) {
  if (!who) {
    const m = msg.match(/^([A-Z][A-Za-z-]+): ([\s\S]+)$/);
    if (m && S.npcs.some((n) => n.name === m[1])) { who = m[1]; msg = m[2]; }
    else who = 'Maike';
  }
  ms = Math.max(ms, 900 + msg.length * 1000 / TYPE_CPS + msg.length * 25);
  S.toastQ.push({ msg, ms, who });
  if (S.toastQ.length > 3) S.toastQ.splice(0, S.toastQ.length - 3); // don't fall far behind
}
function portraitFor(who) {
  if (who === 'Maike') return MAIKE.portrait;
  if (who === 'phone') return PHONE_PORTRAIT;
  const n = S.npcs.find((n) => n.name === who);
  return n ? npcSprites(n.kind + ':' + n.name, n.look, n.color).portrait : PHONE_PORTRAIT;
}
function showDialog(item) {
  S.toastCur = item; S.toastChars = 0; S.toastT = item.ms;
  dnameEl.textContent = item.who === 'phone' ? 'New task!' : item.who;
  dtextEl.textContent = '';
  portraitCtx.clearRect(0, 0, 32, 32);
  portraitCtx.drawImage(portraitFor(item.who), 0, 0);
  dialogEl.style.display = 'flex';
}
function updateToast(dt) {
  const cur = S.toastCur;
  if (cur) {
    if (S.toastChars < cur.msg.length) {
      S.toastChars = Math.min(cur.msg.length, S.toastChars + dt * TYPE_CPS);
      dtextEl.textContent = cur.msg.slice(0, Math.floor(S.toastChars));
    }
    S.toastT -= dt * 1000;
    if (S.toastT > 0) return;
  }
  const next = S.toastQ.shift();
  if (next) showDialog(next);
  else { S.toastCur = null; dialogEl.style.display = 'none'; }
}
// Tap the dialog to finish typing / skip to the next message
dialogEl.addEventListener('pointerdown', (e) => {
  e.preventDefault();
  const cur = S.toastCur;
  if (!cur) return;
  if (S.toastChars < cur.msg.length) { S.toastChars = cur.msg.length; dtextEl.textContent = cur.msg; S.toastT = Math.min(S.toastT, 1500); }
  else S.toastT = 0;
});

// ===================== Render =====================
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');
const dark = document.createElement('canvas');
const dctx = dark.getContext('2d');
let SCALE = 3;
const VW = CFG.VIEW_W * CFG.TILE, VH = CFG.VIEW_H * CFG.TILE;

function resize() {
  const stage = document.getElementById('stage');
  const w = stage.clientWidth;
  // keep the canvas from eating the controls on short screens
  const maxH = window.innerHeight * 0.48;
  const cssW = Math.min(w, maxH * VW / VH);
  cv.style.width = cssW + 'px';
  cv.style.margin = '0 auto';
  SCALE = Math.max(1, Math.round(cssW * (window.devicePixelRatio || 1) / VW));
  cv.width = VW * SCALE; cv.height = VH * SCALE;
  dark.width = cv.width; dark.height = cv.height;
}
addEventListener('resize', resize);

function render(now) {
  const T = CFG.TILE, map = FLOORS[S.floor].map;
  const p = S.p;
  const px = (p.fx + (p.x - p.fx) * p.t) * T, py = (p.fy + (p.y - p.fy) * p.t) * T;
  const mapW = map[0].length * T, mapH = map.length * T;
  let camX = mapW <= VW ? (mapW - VW) / 2 : Math.max(0, Math.min(mapW - VW, px + T / 2 - VW / 2));
  let camY = mapH <= VH ? (mapH - VH) / 2 : Math.max(0, Math.min(mapH - VH, py + T / 2 - VH / 2));
  camX = Math.round(camX); camY = Math.round(camY);

  ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
  ctx.imageSmoothingEnabled = false;
  ctx.fillStyle = '#000'; ctx.fillRect(0, 0, VW, VH);
  ctx.save(); ctx.translate(-camX, -camY);

  // tiles
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (let y = 0; y < map.length; y++) for (let x = 0; x < map[0].length; x++) {
    const L = legendAt(S.floor, x, y);
    ctx.fillStyle = L.color; ctx.fillRect(x * T, y * T, T, T);
    if (L.solid && L.color !== '#000') { ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(x * T, y * T + T - 2, T, 2); }
    if (L.poster) {
      const st = S.posterState[L.spot];
      if (st !== 'none') { ctx.fillStyle = st === 'new' ? '#ffeb3b' : '#b8ad8a'; ctx.fillRect(x * T + 3, y * T + 2, T - 6, T - 4); }
    }
    if (L.lamp) { ctx.fillStyle = S.darkness ? '#333' : '#fff59d'; ctx.beginPath(); ctx.arc(x * T + T / 2, y * T + T / 2, 4, 0, 7); ctx.fill(); }
    if (L.code) { ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.font = 'bold 6px monospace'; ctx.fillText(L.code, x * T + T / 2, y * T + T / 2 + 1); }
  }

  // npcs
  for (const n of S.npcs) {
    if (n.hidden || n.floor !== S.floor) continue;
    let x = n.x * T, y = n.y * T;
    if (S.follower && S.follower.npc === n) { x = (S.follower.fx + (n.x - S.follower.fx) * p.t) * T; y = (S.follower.fy + (n.y - S.follower.fy) * p.t) * T; }
    ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(x + 3, y + 14, 10, 2);
    ctx.drawImage(npcSprites(n.kind + ':' + n.name, n.look, n.color).sprite, Math.round(x), Math.round(y) - 1);
  }

  // Maike: 4 directions, walk cycle idle/a/idle/b alternating per step
  const frame = p.t < 1 ? (S.steps % 2 ? 1 : 3) : 0;
  ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.fillRect(px + 3, py + 14, 10, 2);
  ctx.drawImage(MAIKE[p.dir][frame], Math.round(px), Math.round(py) - 1);

  ctx.restore();

  // darkness
  if (S.darkness) {
    dctx.setTransform(1, 0, 0, 1, 0, 0);
    dctx.globalCompositeOperation = 'source-over';
    dctx.clearRect(0, 0, dark.width, dark.height);
    dctx.fillStyle = 'rgba(5,5,15,0.88)'; dctx.fillRect(0, 0, dark.width, dark.height);
    dctx.globalCompositeOperation = 'destination-out';
    const cx = (px - camX + T / 2) * SCALE, cy = (py - camY + T / 2) * SCALE, r = T * 2.6 * SCALE;
    const g = dctx.createRadialGradient(cx, cy, r * 0.3, cx, cy, r);
    g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    dctx.fillStyle = g; dctx.beginPath(); dctx.arc(cx, cy, r, 0, 7); dctx.fill();
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(dark, 0, 0);
    ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
  }

  // task markers (drawn above darkness so you can always find them)
  ctx.save(); ctx.translate(-camX, -camY);
  const bob = Math.sin(now / 180) * 1.5;
  const stairTile = S.floor === 0 ? STAIRS.up : STAIRS.down;
  const stairMarks = [];
  for (const task of S.tasks) {
    for (const key of currentTargets(task)) {
      let pos = targetPos(key, task);
      if (!pos) continue;
      if (task.steps[task.i].follow && !followerNear(task) && S.follower && S.follower.task === task) pos = { f: S.follower.npc.floor, x: S.follower.npc.x, y: S.follower.npc.y };
      if (pos.f !== S.floor) { if (!stairMarks.includes(task)) stairMarks.push(task); continue; }
      drawMarker(pos.x * T, pos.y * T - 9 + bob, task.color);
    }
  }
  stairMarks.forEach((task, i) => drawMarker(stairTile.x * T + (i - (stairMarks.length - 1) / 2) * 5, stairTile.y * T - 9 + bob, task.color));
  ctx.restore();

  // floor change fade
  if (S.fade > 0) { ctx.fillStyle = `rgba(0,0,0,${S.fade})`; ctx.fillRect(0, 0, VW, VH); }
}

function drawMarker(x, y, color) {
  ctx.fillStyle = '#111';
  ctx.beginPath(); ctx.moveTo(x + 3, y); ctx.lineTo(x + 13, y); ctx.lineTo(x + 8, y + 7); ctx.closePath(); ctx.fill();
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(x + 4.5, y + 1); ctx.lineTo(x + 11.5, y + 1); ctx.lineTo(x + 8, y + 5.5); ctx.closePath(); ctx.fill();
}

// ===================== HUD =====================
const elClock = document.getElementById('clock'), elMood = document.getElementById('moodFill');
const elTasks = document.getElementById('tasks'), elHands = document.getElementById('hands');
let lastTaskHtml = '';
function fmtTime(min) { const h = CFG.DAY_START + Math.floor(min / 60), m = Math.floor(min % 60); return String(h).padStart(2, '0') + ':' + String(Math.floor(m / 5) * 5).padStart(2, '0'); }
function renderHud() {
  elClock.textContent = fmtTime(S.min);
  elMood.style.width = Math.max(0, S.mood) + '%';
  elMood.style.background = S.mood > 60 ? '#6c6' : S.mood > 30 ? '#eb3' : '#e44';
  elHands.textContent = 'Hands: ' + (S.hands.length ? S.hands.map((h) => '[' + h.name + ']').join(' ') : '(empty)');
  const html = S.tasks.map((t) => {
    const step = t.steps[t.i];
    let hint = step.hint;
    if (step.any) hint += ` (${t.total - t.remaining.length}/${t.total})`;
    else {
      const pos = targetPos(step.at, t);
      hint += ' → ' + targetLabel(step.at, t) + (pos && pos.f !== S.floor ? (pos.f === 1 ? ' (upstairs)' : ' (downstairs)') : '');
    }
    const pct = Math.max(0, t.t / t.duration * 100);
    return `<div class="task ${t.kind === 'emergency' ? 'em' : ''}" style="border-color:${t.color}"><div class="t">${t.title}</div><div class="h">${hint}</div><div class="bar"><div style="width:${pct.toFixed(0)}%;background:${pct < 25 ? '#e44' : t.color}"></div></div></div>`;
  }).join('') || '<div class="task" style="border-color:#555"><div class="h">All quiet... for now.</div></div>';
  if (html !== lastTaskHtml) { elTasks.innerHTML = html; lastTaskHtml = html; }
}

// ===================== Flow =====================
function endGame(won) {
  S.over = true;
  const st = S.stats;
  let title;
  if (!won) title = 'The office descends into chaos';
  else if (st.failed === 0) title = 'Office Legend';
  else if (S.mood > 60) title = 'Community Hero';
  else title = 'Survived (barely)';
  document.getElementById('endTitle').textContent = won ? `18:00 — ${title}!` : title;
  document.getElementById('endText').textContent = won
    ? 'Maike saved the day. The residents will never know how close it was.'
    : `It's only ${fmtTime(S.min)}, but Maike has been sent home to recover. Peter is already looking for a fork.`;
  document.getElementById('endStats').innerHTML =
    `Tasks done: ${st.done} · Emergencies fixed: ${st.emergencies}<br>New residents signed: ${st.signed} · Tasks dropped: ${st.failed}<br>Final mood: ${Math.round(S.mood)}%`;
  document.getElementById('endScreen').classList.remove('hidden');
}

function startGame() {
  S = newState();
  S.running = true;
  document.getElementById('floorName').textContent = FLOORS[0].name;
  document.getElementById('startScreen').classList.add('hidden');
  document.getElementById('endScreen').classList.add('hidden');
  toast('09:00. Good morning, Maike! Coffee first? No time.', 2500);
  resize();
}
document.getElementById('startBtn').addEventListener('click', startGame);
document.getElementById('againBtn').addEventListener('click', startGame);
document.addEventListener('visibilitychange', () => { if (S) S.paused = document.hidden; });

S = newState();
resize();
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  update(dt, now);
  if (S.fade > 0) S.fade = Math.max(0, S.fade - dt * 4);
  updateToast(dt);
  render(now);
  renderHud();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// debug helpers for testing in the console
window.__game = { get S() { return S; }, spawnTask, interact, changeFloor, startGame, CFG };
