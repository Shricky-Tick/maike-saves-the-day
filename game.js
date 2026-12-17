'use strict';
// Maike Saves the Day in the Office.
// Everything you might want to tune lives in CFG, SCHEDULE and the task templates (TASKS).
// NOTE: this file is public once deployed. Never mention who made the game (it's a Secret Santa gift).

// ===================== Tuning =====================
const CFG = {
  SEC_PER_HOUR: 40,          // real seconds per in-game hour (9h day => 6 min, plus the tutorial)
  DAY_START: 9, DAY_END: 18,
  STEP_MS: 180, RUN_MS: 105, // time to walk / run one tile
  HANDS: 3,                  // items Maike can carry
  MOOD_START: 100,
  DRAIN_CHORE: 0.25,         // mood lost per second per open chore
  DRAIN_EMERG: 0.42,         // ... per open emergency
  FAIL_HIT: 18, DONE_BONUS: 11, // DONE_BONUS = refill at mood 50 (double at 0, nothing at 100)
  CALM_REGEN: 0.05,          // mood regained per second while no quest is open
  CALM_MAX: 8,               // in-game minutes the office stays quiet at most before the next emergency
  IDLE_GRACE: 25,            // seconds without finishing a quest step before the drain speeds up (standing idle loses the day)
  IDLE_RAMP: 20, IDLE_MAX: 3, // ... the drain grows by x1 every IDLE_RAMP seconds after that, up to IDLE_MAX times
  MAX_ACTIVE: 2,             // quests on screen at once in the morning; the rest wait politely in a queue
  MAX_ACTIVE_PM: 3,          // ... from 12:00 the office gets busier
  RELEASE_GAP: 3,            // real seconds between queued quests appearing
  EM_GAP_EARLY: [42, 62],    // in-game minutes between emergencies at 09:00
  EM_GAP_LATE: [24, 36],     // ... at 18:00
  VIEW_W: 11, VIEW_H: 10, TILE: 16,
};

// Big scheduled events: [in-game minutes after 09:00, task key]
// (The day starts after the tutorial tour, so the clock is at 09:00 when these begin counting.)
const SCHEDULE = [[10, 'posters'], [90, 'brunch'], [250, 'tour'], [360, 'cinema']];

const RESIDENTS = ['Gabriele', 'Peter', 'Michael', 'Amal', 'Bruno', 'Charlotte', 'Ching', 'Dekel', 'Frank', 'Juan-Claude', 'Nina'];
const VISITORS = ['Lena', 'Sophie', 'Jonas', 'Mia', 'Kai', 'Greta', 'Emil', 'Hannah', 'Felix', 'Leonie', 'Paul', 'Clara', 'Noah', 'Ida', 'Tobias'];
const NPC_COLORS = ['#e57373', '#64b5f6', '#81c784', '#ffb74d', '#ba68c8', '#4db6ac', '#f06292', '#a1887f', '#90a4ae', '#dce775', '#7986cb'];
const TASK_COLORS = ['#ff8fb1', '#7fd3ff', '#ffc46b', '#c9a8ff', '#8fe3b0', '#ffe08a', '#ff9f80', '#b6f07a'];

// ===================== Maps =====================
// Ground floor, from the office floor-plan sketch:
// small supplies closet top-left (door in the north wall, fuse box inside), W.C. down the corridor at the
// bottom-left then left, stairs start right of the printer, work tables flush with the north wall,
// two horizontal desks back to back near the entrance, mustard armchairs on both sides of the couch,
// a deep meeting room (table in the middle) with doors north and east, lamps only beside the couch and the standing desks.
const GROUND = [
  '     #####                        ',
  '     #KKb#                        ',
  '     #...#                        ',
  '     ##_##########AA######2#######',
  '     #p...TT.TT.TT..RPPPU.......H#',
  '     #....TT.TT.TT..............J#',
  '     #....TT.TT.TT.............E##',
  '     #....TT.TT.TT...........rYW  ',
  '     #...............TTTT....rCW  ',
  '     3...............TTTT....rCW  ',
  '     #.......................rCW  ',
  '     #..MdMMMMMM.............rYW  ',
  '     #..MmmmmmmM..............5W  ',
  '     #..MmmXXXmM...............W  ',
  '     #..MmmXXXmM...............W  ',
  '     #..Mmmmmmmd...............W  ',
  '     #..MmmmmmmM..sss.sss.sss6.#  ',
  ' ######_########################  ',
  ' ####G..#                         ',
  ' #####..#                         ',
  ' ########                         ',
];
// Upstairs: stairs arrive top-right. West corridor = kitchen (4 wide): fire exit + white oval dining table at the top
// (with a free path along the counter to the fire exit),
// long counter (brunch is served here) running north from the tea cupboard and coffee machine.
// Kitchen bottom-left: fridge, dishwasher with the sink to its right, fire exit on the west wall.
// Lounge: grey couch + black armchair on a carpet with a black coffee table (2 tiles, lengthwise in front of the couch) between them; lamps by the couch and the standing desk.
// One fridge top-left, the other next to the dishwasher. Bar table along the wall ending at the top fridge, kitchen poster wall right of the bar.
// Frank's and Juan-Claude's fixed desks on the east wall.
const UPSTAIRS = [
  '       ###x################  ',
  '       #...N#TTTTTTTTTT...#  ',
  '       #kk.N#.............Vvv',
  '       #kk.N#.............#  ',
  '       #...N#.............#  ',
  '       #...N#TTTTTTTTTT..T#  ',
  '       #...N#LLLLLLTTTT..T#  ',
  '       #...N#............T#  ',
  '       #...N#7............#  ',
  '       #...B#Cqqqq.......T#  ',
  '       #...Q#Cqnqq.......T#  ',
  '#####4##...O#Cqngq........#  ',
  '#Fiii.......#.qqqq.......T#  ',
  'x...........#............T#  ',
  '#...FZS....._....sss8.....#  ',
  '###########################  ',
];
const FLOORS = [{ name: 'Ground floor', map: GROUND }, { name: 'Upstairs', map: UPSTAIRS }];

const LEGEND = {
  '#': { solid: 1, color: '#6b5d4f' },
  ' ': { solid: 1, color: '#000' },
  '.': { color: '#9c978e' },
  'm': { color: '#7f88aa' }, 'r': { color: '#b4505a' },
  'A': { solid: 1, color: '#6b5d4f', spot: 'art' }, 'd': { color: '#7f88aa' },
  '_': { color: '#cfc8bd' }, 'v': { solid: 1, color: '#a8927f' },
  'L': { solid: 1, color: '#7a5a44', spot: 'bookshelf' }, 'g': { solid: 1, color: '#2e2a30', spot: 'armchair' },
  'M': { solid: 1, color: '#3b4a8c' },
  'W': { solid: 1, color: '#bfe3f2' },
  'U': { color: '#2b2b2b', stairs: 1, code: '▲' },
  'V': { color: '#2b2b2b', stairs: 1, code: '▼' },
  'T': { solid: 1, color: '#a0522d', spot: 'worktable' },
  'P': { solid: 1, color: '#c0392b', spot: 'printer', code: 'P' },
  'E': { solid: 1, color: '#e8d36a', spot: 'entry', code: 'E' },
  'R': { solid: 1, color: '#2ecc71', spot: 'router', code: 'R' },
  'C': { solid: 1, color: '#3f7d4f', spot: 'couch', code: 'C' },
  'X': { solid: 1, color: '#8e3b2f', spot: 'meeting', code: 'M' },
  's': { solid: 1, color: '#b8732e', spot: 'standing' },
  'p': { solid: 1, color: '#2f8f3a', spot: 'plant' },
  'Y': { solid: 1, color: '#d9b92e', spot: 'chair' },
  'H': { solid: 1, color: '#444', spot: 'coats' },
  'K': { solid: 1, color: '#7f6a93', spot: 'storage', code: 'S' },
  'b': { solid: 1, color: '#7f6a93', spot: 'fusebox' },
  'G': { solid: 1, color: '#e0e0e0', spot: 'wc', code: 'WC' },
  'F': { solid: 1, color: '#dfe6e9', spot: 'fridge', code: 'F' },
  'O': { solid: 1, color: '#5d4037', spot: 'coffee', code: 'Co' },
  'S': { solid: 1, color: '#74b9ff', spot: 'sink', code: 'Si' },
  'Z': { solid: 1, color: '#b2bec3', spot: 'dishwasher', code: 'Dw' },
  'Q': { solid: 1, color: '#a0785a', spot: 'cupboard', code: 'Cu' },
  'k': { solid: 1, color: '#c8a27a', spot: 'kitchentable' },
  'N': { solid: 1, color: '#d9c4a5', spot: 'counter' },
  'i': { solid: 1, color: '#a0785a', spot: 'bartable' },
  'B': { solid: 1, color: '#d9c4a5', spot: 'brunchcounter' },
  'q': { color: '#b7c3cf' },
  'n': { solid: 1, color: '#2e2a30', spot: 'coffeetable' },
  'x': { solid: 1, color: '#6b5d4f', spot: 'fireexit' },
  'J': { solid: 1, color: '#9aa0aa', spot: 'mailbox' },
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
  printer: { label: 'Printer', flavor: ['The printer hums ominously.', 'PC LOAD LETTER? Not today.'] },
  entry: { label: 'Entrance', flavor: ['The street is busy today.'] },
  router: { label: 'Router', flavor: ['All lights blinking. Probably fine.'] },
  phone: { label: 'your phone', flavor: [] },
  couch: { label: 'Couch', flavor: ['The green couch. Do not get comfortable.'] },
  meeting: { label: 'Meeting room', flavor: ['Booked. Always booked.'] },
  standing: { label: 'Standing desk', flavor: ['Standing desks: for people who take posture very seriously.'] },
  art: { label: 'Painting', flavor: ['The big blue painting. Very calming. Like you in a crisis.'] },
  plant: { label: 'Plant', flavor: ['A very large plant. Thriving.'] },
  chair: { label: 'Yellow chair', flavor: ['A mustard armchair. Iconic.'] },
  coats: { label: 'Coat rack', flavor: ['Seventeen coats. Eleven residents.'] },
  storage: { label: 'Supplies closet', flavor: ['Your supplies closet. Perfectly labelled. Nobody else understands the system.'] },
  armchair: { label: 'Black armchair', flavor: ['The black armchair. Best reading spot upstairs.'] },
  fusebox: { label: 'Fuse box', flavor: ['The fuse box. All switches up. As it should be.'] },
  bookshelf: { label: 'Bookshelf', flavor: ['Design books, a ukulele and one mysterious board game.'] },
  wc: { label: 'W.C.', flavor: ['Occupied.'] },
  fridge: { label: 'Fridge', flavor: ['Mostly oat milk.'] },
  coffee: { label: 'Coffee machine', flavor: ['Brrrrzzzzt.'] },
  sink: { label: 'Sink', flavor: ['One spoon. Unwashed. Since Tuesday.'] },
  dishwasher: { label: 'Dishwasher', flavor: ['Clean or dirty? Nobody knows.'] },
  cupboard: { label: 'Tea supplies', flavor: ['The tea supplies, right next to the coffee machine.'] },
  kitchentable: { label: 'Dining table', flavor: ['The kitchen dining table. Lunch-break headquarters.'] },
  brunchcounter: { label: 'Brunch counter (above the tea)', flavor: ['The brunch spot on the counter, right above the tea station.'] },
  bartable: { label: 'Bar table', flavor: ['The high bar table. Perfect for a standing coffee and gossip.'] },
  counter: { label: 'Kitchen counter', flavor: ['The long kitchen counter. On brunch day this is where the magic happens.'] },
  coffeetable: { label: 'Coffee table', flavor: ['A small black coffee table. Someone left a design magazine.'] },
  fireexit: { label: 'Fire exit', flavor: ['Fire exit. Kept clear, thanks to you.'] },
  mailbox: { label: 'Parcel shelf', flavor: ['The mailboxes and parcel shelf by the entrance.'] },
  poster2: { label: 'North wall (by the stairs)', flavor: ['A community poster.'] },
  poster3: { label: 'Corridor to the W.C.', flavor: ['A community poster.'] },
  poster4: { label: 'Kitchen (upstairs)', flavor: ['A community poster, right next to the bar table.'] },
  lamp1: { label: 'Lamp by the couch', flavor: ['A cosy floor lamp.'] }, lamp2: { label: 'Lamp by the standing desks', flavor: ['A floor lamp.'] },
  lamp3: { label: 'Lamp by the couch (upstairs)', flavor: ['A cosy floor lamp.'] }, lamp4: { label: 'Lamp by the standing desk (upstairs)', flavor: ['A floor lamp.'] },
};

// Small talk when you bump into a resident. Lines come from a shuffled bag, so they rarely repeat.
const RESIDENT_LINES = [
  'How was your weekend?', 'Did you watch that new movie with Zendaya?', 'Did you watch that new movie with Robert Pattinson?',
  'Want to see pictures of my cat? I have about four hundred.',
  "I saw you cycling past the other day! I had a doughnut in my mouth, so I just waved. Did you see me waving?",
  'Is there brunch this month?', 'Have you seen my charger?', "I'm on a call. (They are not on a call.)",
  'Is the Wi-Fi slow or is it me?', 'Can I book the meeting room for... always?', 'You look busy. Want a coffee? No? OK.',
  'Do you know a good Späti around here?', 'I finally fixed my bug! Well... it fixed itself.', 'Is it Friday yet?',
  'Is it cold outside, or is it just Berlin?', 'Have you tried the bakery on the corner? Life-changing Franzbrötchen.',
  'My plant is thriving. I think it likes it here too.',
  'I had three meetings today that could have been emails.', 'Any tips for a good Weihnachtsmarkt this year?',
  'I brought cookies. They are in the kitchen. Shh, tell everyone.', 'This office has the best chandelier in Berlin.',
  "I'm learning German. Ich bin... sehr busy!", 'Is it too early for Glühwein?', 'Remember to take a break too, Maike!',
  'My laptop is making a new noise. Is that normal?',
  'I think I left an umbrella here in 2024. Is it still in the lost & found?', 'I just had the best focus session of my life.',
  'Any podcast recommendations? I have run out.', 'I tried a new lunch place. Ask me about it. Please.',
  'Did you know the chandelier has 48 bulbs? I counted. I was procrastinating.',
  'The works at Güntzelstraße station are still going. Do you think they will ever finish?', 'Do you think it will snow this year?',
];
// Lines that only make sense at certain moments of the day
function contextLines() {
  const out = [];
  if (S.min < 60) out.push('Morning, Maike!', 'Coffee first, then small talk.');
  if (S.min > 420) out.push('Almost home time. What a day!');
  if (S.darkness > 0) out.push("It's so dark! I can only see my screen.");
  if (S.brunchOut) out.push('The Brötchen upstairs are amazing!', 'Thank you for brunch, Maike!');
  if (S.posterState && Object.values(S.posterState).includes('new')) out.push('Love the new posters!');
  // Cinema night is close to Maike's heart, so the residents mention it once a day at most (no trying too hard)
  const cinema = S.schedule && S.schedule.find((e) => e.k === 'cinema');
  if (!S.cinemaTalk && Math.random() < 0.3) out.push(cinema && cinema.done ? "Cinema night tonight! I'm bringing popcorn." : 'When is the next cinema night?');
  return out;
}
// A few extra lines for particular residents (warm, never teasing)
const SPECIAL_LINES = {
  Bruno: ['The tedee app and I are working on our relationship.'],
  Michael: ['Black tea is my love language.'],
  Nina: ['Coffee first. Then words.'],
  Peter: ['I have retired from sticking forks in things. Promise.'],
  'Juan-Claude': ['Big call later. Wish me luck!'],
  Frank: ['Have I told you about my weekend? It was a good one.'],
  Dekel: ['Day twelve of staring at page one of my script. The cursor is winning.', 'My main character just did something I did not plan. Writing is weird.'],
  Gabriele: ['I found a new kind of vegan cookies at the REWE. Life-changing.'],
  Charlotte: ['I have some fresh company gossip. Later, over tea?'],
};
let lineBag = [];
function chatLine(name) {
  const special = SPECIAL_LINES[name] || [];
  const r = Math.random();
  if (special.length && r < 0.2) return pick(special);
  const ctx = contextLines();
  if (r < 0.4 && ctx.length) {
    const line = pick(ctx);
    if (/cinema night/i.test(line)) S.cinemaTalk = true;
    return line;
  }
  if (!lineBag.length) lineBag = shuffle(RESIDENT_LINES.slice());
  return lineBag.pop();
}
// Per-person look tweaks so real people are recognisable
const NPC_STYLES = {
  Plumber: { look: ['#5a3b2a', '#43291c', '#e8bf98', '#cf9e78'], cap: ['#d0433a', '#a3302a'] },
  'Juan-Claude': { look: ['#7a5232', '#5e3e25', '#f6d2b8', '#e3ad94'], cap: ['#3d5a80', '#2c4361'] },
  Gabriele: { look: ['#6b4a32', '#523823', '#f4d0b6', '#e0ad93'] },   // white, brown hair
  Charlotte: { look: ['#f2db8f', '#d6bb68', '#f8dcc8', '#e9bca4'] },  // Swedish, blonde
};
// Hidden note: unlocked after winning a full day once (remembered on the device); then found in the coat rack.
// Keep the giver anonymous.
const dayWonBefore = () => localStorage.getItem('maike-day-won') === '1';
const SECRET_SANTA_NOTE = 'There is a note tucked in a coat pocket: "Merry Christmas, Maike! Thank you for making this place feel like home. Your Secret Santa"';

// Seats: [floor, x, y, facing]. At the ground-floor work tables people sit on the LEFT side, facing the window (east).
const SEATS = [
  // the 1-tile aisles between the west tables are dead ends, so people only sit at their top end
  [0, 9, 4, 'right'], [0, 9, 6, 'right'], [0, 12, 4, 'right'], [0, 15, 4, 'right'],
  [0, 22, 7, 'down'], [0, 24, 7, 'down'], [0, 24, 10, 'up'],
  [0, 19, 15, 'down'], [0, 23, 15, 'down'],
  [1, 15, 4, 'down'], [1, 20, 7, 'up'], [1, 18, 2, 'up'],
];
// Residents with a fixed desk
const FIXED_SEATS = { Frank: [1, 24, 9, 'right'], 'Juan-Claude': [1, 24, 12, 'right'], Gabriele: [0, 22, 10, 'up'] };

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
  let si = 0;
  const npcs = RESIDENTS.map((name, i) => {
    const seat = FIXED_SEATS[name] || seats[si++];
    return { name, kind: 'resident', floor: seat[0], x: seat[1], y: seat[2], dir: seat[3] || 'down', color: NPC_COLORS[i], look: i, hidden: false };
  });
  return {
    running: false, over: false, paused: false,
    min: 0,                                    // in-game minutes since 09:00
    mood: CFG.MOOD_START,
    floor: 0,
    p: { x: 29, y: 5, fx: 29, fy: 5, t: 1, dir: 'right' },
    follower: null,                            // {task, npc, fx, fy}
    npcs, hands: [], tasks: [],
    posterState: { poster1: 'old', poster2: 'old', poster3: 'old', poster4: 'old' },
    darkness: 0,
    schedule: SCHEDULE.map(([m, k]) => ({ m, k })),
    nextEm: 20, emUsed: {},
    uid: 0, colorIdx: 0,
    stats: { done: 0, failed: 0, signed: 0, emergencies: 0 },
    toastQ: [], toastT: 0, toastCur: null, toastChars: 0, fade: 0, steps: 0,
    foundNote: false, particles: [], log: [],
    queue: [], releaseT: 0, tutorial: false,
  };
}

// ===================== Tasks =====================
function nextVisitorName() {
  if (!S.visitorBag || !S.visitorBag.length) S.visitorBag = shuffle(VISITORS);
  return S.visitorBag.pop();
}
let RESTORING = false; // while rebuilding quests from a save, skip "is this person around?" checks
function residentAvailable(name) { if (RESTORING) return true; const n = S.npcs.find((n) => n.name === name); return n && !n.hidden; }
function pickResident(exclude = []) {
  return pick(S.npcs.filter((n) => n.kind === 'resident' && !n.hidden && !exclude.includes(n.name)).map((n) => n.name));
}

// Tone rule: Maike is the coordinator and the hero. She organises, fixes, decides
// and rescues. She never cleans up after people or serves them.
const TASKS = {
  // ---------- tutorial part 2: the phone (starts right after the tour) ----------
  tutorialPhone(p) {
    const v = S.newResident || 'the new resident';
    return {
      kind: 'chore', tutorial: true, title: `Send ${v} the welcome email`, duration: Infinity,
      steps: [
        { at: 'phone', hint: '📱 Send the welcome email', say: `Welcome email sent to ${v}: house rules, Wi-Fi password, brunch dates.`,
          tip: 'Some jobs happen on your phone: calls, orders, emails. When the 📱 button glows, tap it (or press A with nothing in front of you).' },
      ],
      doneMsg: 'Tutorial done! Now the real day starts. New quests arrive on your phone. Keep the Office Mood up until 18:00!',
    };
  },
  // ---------- the tutorial: a first visitor's tour that teaches the whole layout ----------
  tutorial(p) {
    const v = (p.v ||= nextVisitorName());
    return {
      kind: 'chore', tutorial: true, title: `First job of the day: show ${v} around!`, duration: Infinity,
      onStart(t) { t.visitor = spawnVisitor(v); return !!t.visitor; },
      onEnd(t) { S.npcs = S.npcs.filter((n) => n !== t.visitor); },
      steps: [
        { at: 'visitor', hint: `Welcome ${v} at the entrance`, say: `${v}: Hi! I'd love to see the space!`, fx: (t) => startFollow(t),
          tip: `Good morning, Maike! ${v} is here for a tour. Follow the ! bubble and walk into ${v} to say hello.` },
        { at: 'meeting', follow: true, inside: 'm', hint: 'Pitch in the meeting room', say: 'You explain the vibe: community, coffee, chandelier.',
          tip: `${v} follows you now. Take them to the meeting room. When a bubble is off-screen, an arrow at the edge points the way.` },
        { at: 'printer', follow: true, hint: 'Show them the printer', say: '"This is the printer. It obeys me."',
          tip: 'The printer is at the top of the room. The list below the map always tells you the next step and where to go.' },
        { at: 'coffee', follow: true, hint: 'Show them the kitchen upstairs', say: '"The kitchen! Coffee, tea, and on brunch day: this counter."',
          tip: 'Walk onto the stairs ◀ just right of the printer to go upstairs. The kitchen is in the corridor on the left.' },
        { at: 'entry', follow: true, hint: 'Walk them back to the entrance', say: `${v} loved it and signed up on the spot! Welcome to the community!`,
          tip: 'Last step: back downstairs and walk them to the entrance.' },
      ],
      onDone() { S.stats.signed++; S.newResident = v; startTask('tutorialPhone'); },
      doneMsg: 'Tour done! One more thing before the day starts...',
    };
  },
  // ---------- big scheduled jobs ----------
  posters() {
    const spots = ['poster3', 'poster2', 'poster4']; // the 3 community poster walls, in checklist order
    return {
      kind: 'chore', title: 'The community posters are out of date!', duration: 305,
      steps: [
        { any: spots, guide: posterGuide, hint: 'Take down the old posters', say: 'Old poster down. Last month is history.', fx: (t, k) => (S.posterState[k] = 'none') },
        { at: 'printer', give: 'new posters', hint: 'Print your new designs', say: 'Fresh posters, hot off the printer. You designed them, obviously.' },
        { any: spots, guide: posterGuide, need: 'new posters', hint: 'Hang the new posters', say: 'Poster up. Perfectly straight.', fx: (t, k) => (S.posterState[k] = 'new') },
      ],
      doneMsg: 'Fresh posters everywhere. The community is informed!',
      onEnd() { S.postersDone = true; }, // unlocks the power-outage emergency (finished or timed out)
    };
  },
  tour(p) {
    const v = (p.v ||= nextVisitorName());
    return {
      kind: 'chore', title: `${v} is at the door and wants a tour!`, duration: 290,
      onStart(t) { t.visitor = spawnVisitor(v); return !!t.visitor; },
      onEnd(t) { S.npcs = S.npcs.filter((n) => n !== t.visitor); },
      steps: [
        { at: 'visitor', hint: `Welcome ${v} at the entrance`, say: `${v}: Hi! I'm here for the coworking thing?`, fx: (t) => startFollow(t) },
        { at: 'meeting', follow: true, inside: 'm', hint: 'Pitch in the meeting room', say: 'You explain the vibe: community, coffee, chandelier.' },
        { at: 'coffee', follow: true, hint: 'Show them the kitchen', say: '"The kitchen! Free tea, always stocked."' },
        { at: 'entry', follow: true, hint: 'See them out', say: `${v} signed up! Welcome to the community!` },
      ],
      onDone() { S.stats.signed++; },
    };
  },
  brunch() {
    return {
      kind: 'chore', title: "It's community brunch day! Time to organise.", duration: 270,
      steps: [
        { at: 'phone', hint: '📱 Order Brötchen & veggies from Edeka', say: 'Edeka order placed: 60 Brötchen and a mountain of veggies.' },
        { at: 'entry', give: 'Brötchen & veggies', hint: 'Meet the Edeka delivery', say: 'The Edeka delivery is here!' },
        { at: 'brunchcounter', need: 'Brötchen & veggies', hint: 'Set up brunch on the counter above the tea', say: 'You style the brunch counter. It looks like a magazine.', fx: () => (S.brunchOut = true) },
      ],
      doneMsg: 'Brunch is open! The whole community shows up.',
    };
  },
  cinema() {
    return {
      kind: 'chore', title: 'Cinema night is tonight! Time to set it up.', duration: 270,
      steps: [
        { at: 'storage', give: 'projector', hint: 'Get the projector (supplies closet)', say: 'Projector found.' },
        { at: 'couch', need: 'projector', hint: 'Set up the couch corner', say: 'Projector set up. Picture: perfect.' },
        { at: 'phone', hint: '📱 Announce it in the community chat', say: 'Announced: Cinema night, 19:00. Fourteen 🍿 reactions.' },
      ],
      doneMsg: 'Cinema night is ready. The community is thrilled.',
    };
  },

  // ---------- emergencies: Maike saves the day ----------
  printerEm(p) {
    const n = (p.n ||= pickResident());
    return {
      kind: 'emergency', title: `${n} can't operate the printer. It's an emergency printing situation!`, duration: 95,
      steps: [
        { at: 'printer', hint: 'Rescue the printer', say: 'Panel C, one heroic paper jam removed. The printer purrs.' },
        { at: 'npc:' + n, hint: `Teach ${n} the trick`, say: `You teach ${n} the secret printer trick. ${n} is now a printer whisperer.` },
      ],
    };
  },
  tea() {
    if (!residentAvailable('Michael')) return null;
    return {
      kind: 'emergency', title: 'We ran out of black tea and now Michael is panicking!', duration: 125,
      steps: [
        { at: 'storage', give: 'black tea', hint: 'Raid your secret tea reserve', say: 'Your secret tea reserve. You planned for exactly this.' },
        { at: 'cupboard', need: 'black tea', hint: 'Restock the kitchen', say: 'Tea supply restored. Crisis over.' },
      ],
      doneMsg: 'Michael: THE TEA IS BACK. Maike, you are a legend.',
    };
  },
  fork() {
    return {
      kind: 'emergency', title: 'Peter accidentally put a fork in the socket. All the lights are out!', duration: 145,
      onStart() { S.darkness++; return true; },
      onEnd() { S.darkness--; },
      steps: [
        { at: 'fusebox', hint: 'Reset the fuses (supplies closet)', say: 'Click, click, CLACK. You reset the fuses like a pro.' },
      ],
      doneMsg: 'Let there be light! Peter promises never again.',
    };
  },
  bulb(p) {
    const lamp = (p.lamp ||= pick(['lamp1', 'lamp2', 'lamp3', 'lamp4']));
    return {
      kind: 'emergency', title: `A lamp just went "pop": ${SPOTS[lamp].label.toLowerCase()}.`, duration: 95,
      onStart() { S.brokenLamp = lamp; return true; },
      onEnd() { S.brokenLamp = null; },
      steps: [
        { at: 'storage', give: 'light bulb', hint: 'Grab a bulb (supplies closet)', say: 'One fresh light bulb.' },
        { at: lamp, need: 'light bulb', hint: 'Change the bulb', say: 'Click. Cosy light restored.' },
      ],
    };
  },
  wifi(p) {
    const n = (p.n ||= pickResident());
    return {
      kind: 'emergency', title: `The Wi-Fi is down. ${n} is refreshing every 3 seconds.`, duration: 70,
      steps: [{ at: 'router', hint: 'Rescue the Wi-Fi', say: 'You whisper to the router. It comes back online.' }],
    };
  },
  wc() {
    return {
      kind: 'emergency', title: 'The W.C. is flooding! Residents are being very brave about it.', duration: 145,
      onEnd(t) { if (t.visitor) sendAway(t.visitor); }, // the plumber walks out on their own
      steps: [
        { at: 'phone', hint: '📱 Call the plumber', say: 'Plumber called. They are on their way!',
          fx: (t) => { t.visitor = spawnVisitor('Plumber'); if (t.visitor) t.visitor.color = '#3d6fb6'; } },
        { at: 'visitor', hint: 'Let the plumber in', say: "Plumber: Hallo! Where's the emergency?", fx: (t) => startFollow(t) },
        { at: 'wc', follow: true, hint: 'Take the plumber to the W.C.', say: 'Plumber: Leave it to me. *clank, clank*', fx: (t) => plumberStartWork(t) },
        { wait: 7, hint: 'The plumber is fixing it…', say: 'Plumber: All fixed! Tschüss!' },
      ],
      doneMsg: 'The W.C. works again. Crisis handled like a pro.',
    };
  },
  charger() {
    if (!residentAvailable('Juan-Claude')) return null;
    return {
      kind: 'emergency', title: "Juan-Claude's investor call starts in 5 minutes and his laptop is at 2%!", duration: 105,
      steps: [
        { at: 'storage', give: 'spare charger', hint: 'Check the lost & found', say: 'The lost & found you organised has exactly the right charger.' },
        { at: 'npc:Juan-Claude', need: 'spare charger', hint: 'Rescue Juan-Claude', say: 'Juan-Claude: You just saved my startup.' },
      ],
    };
  },
  locked() {
    if (!residentAvailable('Bruno')) return null;
    return {
      kind: 'emergency', title: 'The tedee app is being cruel to Bruno again. He is stuck outside, face against the glass.', duration: 75,
      onStart() { S.npcs.find((n) => n.name === 'Bruno').hidden = true; return true; },
      onEnd(t, ok) {
        const b = S.npcs.find((n) => n.name === 'Bruno');
        b.hidden = false;
        if (ok) walkInToDesk(b); // we see him come in and sit down at a free desk
      },
      steps: [{ at: 'entry', hint: 'Let Bruno in manually', say: 'You open the door the old-fashioned way. Take that, tedee. Bruno is saved.' }],
    };
  },
  meeting() {
    // both residents are actually standing in the meeting room, one on each side of the table
    const pair = ['Charlotte', 'Frank'];
    if (!RESTORING && pair.some((nm) => !residentAvailable(nm) || S.npcs.find((n) => n.name === nm).walking)) return null;
    return {
      kind: 'emergency', title: 'Charlotte and Frank both booked the meeting room. Same time! They are both in there now.', duration: 85,
      onStart() {
        const mt = SPOT_TILES.meeting, xs = mt.map((m) => m.x), ys = mt.map((m) => m.y);
        const t = { f: mt[0].f, x: Math.min(...xs), x2: Math.max(...xs), y: Math.min(...ys) };
        const spots = [[t.x - 1, 'right'], [t.x2 + 1, 'left']]; // left and right of the table
        pair.forEach((nm, i) => {
          const n = S.npcs.find((n) => n.name === nm);
          n.home ||= { f: n.floor, x: n.x, y: n.y, dir: n.dir };
          const [x, dir] = spots[i];
          const y = [t.y, t.y + 1].find((yy) => !npcAt(t.f, x, yy) && !(S.floor === t.f && S.p.x === x && S.p.y === yy)) ?? t.y;
          Object.assign(n, { floor: t.f, x, y, dir });
        });
        return true;
      },
      onEnd(task, ok) {
        const [c, f] = pair.map((nm) => S.npcs.find((n) => n.name === nm));
        walkHome(f);
        if (ok) c.homeT = 25; // Charlotte has her meeting first, then heads back to her desk
        else walkHome(c);
      },
      steps: [{ at: 'meeting', hint: 'Sort out the booking', say: 'Diplomacy! Charlotte takes the room now, Frank gets it after lunch. Both happy.' }],
    };
  },
  dishwasher() {
    return {
      kind: 'emergency', title: 'The dishwasher is flooding the kitchen! Residents are standing on chairs.', duration: 105,
      onStart() { S.puddle = 1; return true; },   // a growing, rippling puddle in front of the dishwasher
      onEnd() { S.puddle = 0; },                  // it dries up once the quest is over
      steps: [
        { at: 'dishwasher', hint: 'Shut off the water', say: 'You find the secret valve. The flood stops. Applause.', fx: () => (S.puddle = 2) },
        { at: 'phone', hint: '📱 Book the repair service', say: 'Repair booked for tomorrow morning. Disaster averted.' },
      ],
    };
  },
  coffee() {
    return {
      kind: 'emergency', title: "The coffee machine is broken. Nina hasn't had coffee yet. Everyone is scared.", duration: 85,
      steps: [{ at: 'coffee', hint: 'Work your coffee machine magic', say: 'You do the legendary three-button reset. Only you know it.' }],
      doneMsg: 'Nina: I can see colours again. Thank you, Maike!',
    };
  },
  fridge() {
    return {
      kind: 'emergency', title: 'Something in the fridge is... moving. Residents are scared.', duration: 100,
      steps: [
        { at: 'printer', give: 'amnesty notice', hint: 'Print a Fridge Amnesty notice', say: 'Printed: FRIDGE AMNESTY. Unclaimed food goes on Friday.' },
        { at: 'fridge', need: 'amnesty notice', hint: 'Put it on the fridge', say: 'Notice up. Order is restored. The yoghurt has been warned.' },
      ],
    };
  },
  birthday() {
    if (!residentAvailable('Frank')) return null;
    return {
      kind: 'emergency', title: "Psst! It's Frank's birthday and nobody has organised anything!", duration: 130,
      steps: [
        { at: 'phone', hint: '📱 Order a cake from the bakery', say: 'Bakery: one chocolate cake, "Happy Birthday Frank" in icing. On its way!' },
        { at: 'entry', give: 'birthday cake', hint: 'Pick up the cake at the entrance', say: 'The cake has arrived. It smells incredible.' },
        { at: 'kitchentable', need: 'birthday cake', hint: 'Set up the surprise at the kitchen table', say: 'Cake, candles, and a card everyone has signed. Ready!', fx: () => (S.cake = 'lit') },
        { at: 'npc:Frank', hint: 'Bring Frank to the kitchen', say: 'SURPRISE! The whole office sings for Frank (mostly in tune).', fx: () => (S.cake = 'cut') },
      ],
      doneMsg: 'Frank is beaming. Best birthday at the office ever!',
    };
  },
  parcels() {
    return {
      kind: 'emergency', title: 'A courier is at the door with six parcels for "someone in the building".', duration: 95,
      steps: [
        { at: 'entry', give: 'parcels', hint: 'Meet the courier', say: 'Six parcels, zero names. A mystery.' },
        { at: 'mailbox', need: 'parcels', hint: 'Sort them onto the parcel shelf', say: 'Sherlock-level detective work: every parcel matched to its owner.' },
      ],
    };
  },
};
// Some emergencies wait until the player has warmed up (the power outage is overwhelming as a first crisis).
const EMERGENCY_GATES = { fork: () => S.postersDone };
const EMERGENCIES = ['printerEm', 'tea', 'fork', 'bulb', 'wifi', 'wc', 'charger', 'locked', 'meeting', 'dishwasher', 'coffee', 'fridge', 'birthday', 'parcels'];

const maxActive = () => (S.min >= 180 ? CFG.MAX_ACTIVE_PM : CFG.MAX_ACTIVE); // 180 = 12:00

// Ask for a quest. If the screen is already busy it waits in the queue (its timer doesn't run yet).
function spawnTask(key) {
  if (key !== 'tour' && (S.tasks.some((t) => t.key === key) || S.queue.includes(key))) return false;
  if (S.tasks.length >= maxActive() || S.queue.length) { S.queue.push(key); return true; }
  return startTask(key);
}

function startTask(key) {
  const params = {};
  const tpl = TASKS[key](params);
  if (!tpl) return false;
  const task = { ...tpl, key, params, id: ++S.uid, i: 0, t: tpl.duration, color: TASK_COLORS[S.colorIdx++ % TASK_COLORS.length] };
  if (task.onStart && !task.onStart(task)) return false;
  S.tasks.push(task);
  if (task.tutorial) S.tutorial = true;
  toast((task.kind === 'emergency' ? '⚠ ' : '★ ') + task.title, 3200, 'phone');
  if (task.kind === 'emergency') SFX.emergency(); else SFX.questNew();
  if (navigator.vibrate) navigator.vibrate(task.kind === 'emergency' ? [80, 60, 80] : 60);
  initStep(task);
  return true;
}

function finishStep(task, step) {
  S.sinceStep = 0; // Maike is getting things done
  toast(step.say, 2000);
  sparkle();
  if (task.i < task.steps.length - 1) SFX.stepDone(); // the last step gets the quest fanfare instead
  task.i++;
  if (task.i >= task.steps.length) endTask(task, true);
  else initStep(task);
}

function initStep(task) {
  const step = task.steps[task.i];
  if (step && step.any) { task.remaining = [...step.any]; task.total = step.any.length; }
  if (step && step.tip) toast(step.tip, 4500, 'tip');
  if (step && step.wait) task.waitT = step.wait; // timed step: completes by itself
}

function endTask(task, ok) {
  S.tasks = S.tasks.filter((t) => t !== task);
  S.hands = S.hands.filter((it) => it.task !== task.id);
  if (S.follower && S.follower.task === task) S.follower = null;
  if (task.onEnd) task.onEnd(task, ok);
  S.releaseT = CFG.RELEASE_GAP; // a little breather before the next queued quest
  if (task.tutorial) S.tutorial = false;
  if (ok) {
    // the refill shrinks as the mood rises, so even a fast player never sits at a full bar (and a low bar recovers quickly)
    S.mood = Math.min(100, S.mood + CFG.DONE_BONUS * (100 - S.mood) / 50);
    S.stats.done++;
    if (task.kind === 'emergency') S.stats.emergencies++;
    toast(task.doneMsg || 'Sorted! Another day saved.', 2200, task.tutorial ? 'tip' : undefined);
    SFX.questDone();
    if (task.onDone) task.onDone(task); // after the message, so a follow-up quest's messages come next
    burst(task.color);
  } else {
    S.mood -= CFG.FAIL_HIT;
    S.stats.failed++;
    toast('✘ Too late: ' + task.title, 2600);
    SFX.fail();
  }
}

// The day starts with a warm-up: until the first new poster is up (or the posters quest has ended),
// no other quest arrives. Then the next quests ease in, a few seconds apart.
function warmupOver() {
  if (S.warmupDone) return true;
  const t = S.tasks.find((t) => t.key === 'posters');
  if (S.postersDone || (t && t.i === 2 && t.remaining.length <= 2)) {
    S.warmupDone = true;
    // ease in: an overdue big job (e.g. brunch) comes a few seconds later, the first emergency ~20 s after that
    for (const ev of S.schedule) if (!ev.done && ev.k !== 'posters' && ev.m < S.min + 8) ev.m = S.min + 8;
    S.nextEm = Math.max(S.nextEm, S.min + 38);
  }
  return !!S.warmupDone;
}

// Poster markers lead one floor at a time, so the arrows never point back downstairs while the kitchen poster
// is still waiting: first the north-wall poster (by the stairs), then the kitchen, then the last one downstairs.
// The checklist still lists all three, and any poster can be done in any order.
function posterGuide(task) {
  const r = task.remaining;
  if (!r.includes('poster4')) return r;
  const ground = r.filter((k) => k !== 'poster4');
  if (ground.length === 2) return [ground.includes('poster2') ? 'poster2' : ground[0]];
  return ['poster4'];
}

function currentTargets(task) {
  const step = task.steps[task.i];
  if (step.any) return step.guide ? step.guide(task) : task.remaining;
  return step.at ? [step.at] : []; // timed 'wait' steps have no target
}

// Where is a target key? returns {f,x,y} or null
function targetPos(key, task) {
  if (key === 'visitor') { const n = task.visitor; return n && { f: n.floor, x: n.x, y: n.y }; }
  if (key === 'phone') return { f: S.floor, x: S.p.x, y: S.p.y }; // bubble above Maike's head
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
function freeTileNearEntry() {
  const e = SPOT_TILES.entry[0];
  const cands = [];
  for (let y = 0; y < GROUND.length; y++) for (let x = 0; x < GROUND[0].length; x++) {
    if (walkable(0, x, y) && LEGEND[tileAt(0, x, y)] && !legendAt(0, x, y).stairs && !(S.floor === 0 && S.p.x === x && S.p.y === y)) cands.push({ x, y, d: Math.abs(x - e.x) + Math.abs(y - e.y) });
  }
  cands.sort((a, b) => a.d - b.d);
  return cands[0] || null;
}
// A resident comes in through the entrance and walks to a free ground-floor desk.
function walkInToDesk(n) {
  const start = freeTileNearEntry();
  const free = SEATS.filter(([f, x, y]) => f === 0 && !S.npcs.some((m) => m !== n && !m.hidden && m.floor === 0 && m.x === x && m.y === y));
  if (!start || !free.length) return;
  const [, sx, sy, sdir] = pick(free);
  Object.assign(n, { floor: 0, x: start.x, y: start.y, dir: 'left', walking: true, stepT: 0.4, walkTo: { x: sx, y: sy, dir: sdir } });
}
function spawnVisitor(name) {
  // nearest free floor tile to the entrance
  const c = freeTileNearEntry();
  if (!c) return null;
  const n = { name, kind: 'visitor', floor: 0, x: c.x, y: c.y, color: '#b8c4d6', look: Math.floor(Math.random() * 8), hidden: false };
  S.npcs.push(n);
  return n;
}
// The plumber stops following and works next to the W.C. (on a free tile next to Maike)
function plumberStartWork(task) {
  const n = task.visitor;
  if (S.follower && S.follower.npc === n) S.follower = null;
  const wc = SPOT_TILES.wc[0];
  const spots = [[wc.x + 1, wc.y + 1], [wc.x + 2, wc.y + 1], [wc.x + 2, wc.y], [wc.x + 1, wc.y]];
  for (const [x, y] of spots) {
    if (walkable(wc.f, x, y) && !(S.floor === wc.f && S.p.x === x && S.p.y === y)) { Object.assign(n, { floor: wc.f, x, y, dir: 'left' }); break; }
  }
  n.working = true;
}
// Walk a resident back to where they sat before a quest moved them (they use the stairs if needed).
function walkHome(n) {
  if (!n || !n.home) return;
  const h = n.home;
  delete n.home; delete n.homeT;
  if (n.floor === h.f && n.x === h.x && n.y === h.y) return;
  Object.assign(n, { walking: true, stepT: 0.5, walkTo: { f: h.f, x: h.x, y: h.y, dir: h.dir } });
}
// Send an NPC out through the entrance on foot; they disappear once they reach the door.
function sendAway(n) {
  if (!S.npcs.includes(n)) return;
  if (S.follower && S.follower.npc === n) S.follower = null;
  n.working = false; n.walking = true; n.stepT = 0.6; // short pause before heading out
}
function nextStepToward(n, goals) {
  // BFS on the NPC's floor; Maike's tile counts as blocked (they wait politely)
  const key = (x, y) => x + ',' + y;
  const isGoal = (x, y) => goals.some((g) => g.x === x && g.y === y);
  const prev = new Map([[key(n.x, n.y), null]]);
  const q = [[n.x, n.y]];
  while (q.length) {
    const [x, y] = q.shift();
    if (isGoal(x, y)) {
      let cur = key(x, y), p;
      while ((p = prev.get(cur)) && p !== key(n.x, n.y)) cur = p;
      return cur.split(',').map(Number);
    }
    for (const [dx, dy] of Object.values(DIRS)) {
      const nx = x + dx, ny = y + dy, k = key(nx, ny);
      if (prev.has(k) || !walkable(n.floor, nx, ny) || legendAt(n.floor, nx, ny).stairs) continue;
      if (S.floor === n.floor && S.p.x === nx && S.p.y === ny) continue;
      prev.set(k, key(x, y)); q.push([nx, ny]);
    }
  }
  return null;
}
function updateWalkers(dt) {
  for (const n of [...S.npcs]) {
    if (n.homeT > 0 && !n.walking && (n.homeT -= dt) <= 0) walkHome(n);
    if (!n.walking) continue;
    if (n.mt !== undefined && n.mt < 1) n.mt = Math.min(1, n.mt + dt * 1000 / CFG.STEP_MS);
    if ((n.stepT -= dt) > 0) continue;
    n.stepT = CFG.STEP_MS / 1000;
    const e = SPOT_TILES.entry[0];
    const wt = n.walkTo;
    if (wt) { // walking to a desk: settle down on arrival
      const wf = wt.f ?? n.floor;
      if (n.floor === wf && n.x === wt.x && n.y === wt.y) { n.dir = wt.dir; n.walking = false; delete n.walkTo; continue; }
      if (n.floor !== wf) { // other floor: walk to the stairs, then appear at the top/bottom of them
        const here = n.floor === 0 ? { x: STAIRS.up.x, y: STAIRS.up.y + 1 } : { x: STAIRS.down.x - 1, y: STAIRS.down.y };
        if (n.x === here.x && n.y === here.y) {
          const there = wf === 1 ? { x: STAIRS.down.x - 1, y: STAIRS.down.y } : { x: STAIRS.up.x, y: STAIRS.up.y + 1 };
          Object.assign(n, { floor: wf, x: there.x, y: there.y, mt: 1 });
          continue;
        }
        const nxt = nextStepToward(n, [here]);
        if (nxt) { n.dir = nxt[0] > n.x ? 'right' : nxt[0] < n.x ? 'left' : nxt[1] > n.y ? 'down' : 'up'; Object.assign(n, { mfx: n.x, mfy: n.y, mt: 0, x: nxt[0], y: nxt[1] }); }
        continue;
      }
    }
    const goals = wt ? [wt] : Object.values(DIRS).map(([dx, dy]) => ({ x: e.x + dx, y: e.y + dy }));
    if (!n.walkTo && n.floor === e.f && goals.some((g) => g.x === n.x && g.y === n.y)) { S.npcs = S.npcs.filter((m) => m !== n); continue; } // out the door
    const nxt = nextStepToward(n, goals);
    if (!nxt) continue; // blocked for now, try again next tick
    n.dir = nxt[0] > n.x ? 'right' : nxt[0] < n.x ? 'left' : nxt[1] > n.y ? 'down' : 'up';
    Object.assign(n, { mfx: n.x, mfy: n.y, mt: 0, x: nxt[0], y: nxt[1] });
  }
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

// explicit = the player pressed A. Just walking into things only does quest work (no chit-chat).
function interact(hit, explicit) {
  let acted = false;
  for (const task of [...S.tasks]) {
    const step = task.steps[task.i];
    const keys = step.any ? task.remaining : [step.at];
    if (!keys.includes(hit.key)) continue;
    if (hit.key === 'visitor' && hit.npc !== task.visitor) continue;
    acted = true;
    if (hit.key === 'visitor' && S.follower && S.follower.task !== task) { toast("You're already showing someone around! One at a time."); SFX.nope(); continue; }
    if (step.follow && !followerNear(task)) { toast(`Where did ${task.visitor.name} go? They need to be with you.`); SFX.nope(); continue; }
    if (step.inside && S.follower) { // e.g. the visitor must be standing inside the meeting room, not at the door
      const v = S.follower.npc;
      if (tileAt(v.floor, v.x, v.y) !== step.inside) { toast(`Bring ${v.name} all the way into the meeting room first!`); SFX.nope(); continue; }
    }
    if (step.need && !hasItem(step.need, task)) { toast(`You need: ${step.need}.`); SFX.nope(); continue; }
    if (step.give && S.hands.length >= CFG.HANDS) { toast('Your hands are full!'); SFX.nope(); continue; }
    if (step.give) S.hands.push({ name: step.give, task: task.id });
    if (step.fx) step.fx(task, hit.key);
    if (step.any) {
      task.remaining = task.remaining.filter((k) => k !== hit.key);
      if (task.remaining.length) { toast(`${step.say} (${task.total - task.remaining.length}/${task.total})`, 1500); sparkle(); SFX.partial(); continue; }
    }
    if (step.need) takeItem(step.need, task);
    finishStep(task, step);
  }
  if (acted) return;
  if (hit.key === 'coats' && !S.foundNote && dayWonBefore()) {
    // Hidden Secret Santa note: only appears once the player has won a full day. Never names the giver.
    S.foundNote = true;
    toast(SECRET_SANTA_NOTE, 6000, 'gift');
    burst('#ff8fb1');
    SFX.secret();
    return;
  }
  if (!explicit) {
    // walking into furniture stays silent, but residents talk to you (not too often per person)
    if (!hit.npc) return;
    const now = performance.now(), last = (S.lastChat || (S.lastChat = {}))[hit.npc.name] || -1e9;
    if (now - last < 6000) return;
    S.lastChat[hit.npc.name] = now;
  }
  SFX.select();
  if (hit.key === 'coats' && S.foundNote) { toast('The note is safe in your pocket. ♥', 1500); return; }
  if (hit.npc) {
    const n = hit.npc;
    if (n.name === 'Plumber') toast(n.walking ? 'Plumber: Tschüss! Call me anytime.' : 'Plumber: Busy busy! *clank*');
    else if (n.kind === 'visitor') toast(`${n.name}: Just looking around!`);
    else toast(`${n.name}: ${chatLine(n.name)}`);
  } else {
    const sp = SPOTS[hit.key];
    if (sp && sp.flavor.length) toast(pick(sp.flavor));
  }
}

// Phone jobs (calls, orders, announcements) happen wherever Maike is.
const phonePending = () => S.tasks.some((t) => t.steps[t.i] && t.steps[t.i].at === 'phone');
function usePhone() {
  if (!S.running || S.over || S.userPaused) return;
  if (phonePending()) { SFX.phone(); interact({ key: 'phone' }); }
  else { SFX.nope(); toast('No calls to make right now. Enjoy the 3 seconds of peace.', 1500); }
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
  if (e.key.toLowerCase() === 'p') usePhone();
  if (e.key === 'Escape') togglePause();
  if (e.key.toLowerCase() === 'm') toggleMute();
  if (e.key.toLowerCase() === 'n') toggleMusic();
  if (e.key.toLowerCase() === 'l') { if (document.getElementById('logScreen').classList.contains('hidden')) openLog(); else closeLog(); }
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
const btnPhone = document.getElementById('btnPhone');

// ---- Pause and mute ----
// userPaused is the player's pause button; S.paused is the automatic pause while the tab is hidden.
function togglePause(force) {
  if (!S.running || S.over) return;
  S.userPaused = typeof force === 'boolean' ? force : !S.userPaused;
  if (S.userPaused) { SFX.pause(); setTimeout(() => S.userPaused && audioPause(true), 160); }
  else { audioPause(false); SFX.resume(); armBackTrap(); }
  document.getElementById('pauseScreen').classList.toggle('hidden', !S.userPaused);
  heldKeys.length = 0; dpadDir = null; input.run = false; input.a = false;
}
// Sound isn't in yet: future audio code should check SOUND.muted before playing anything.
const SOUND = { muted: localStorage.getItem('maike-muted') === '1', musicOff: localStorage.getItem('maike-music-off') === '1' };
const btnMute = document.getElementById('btnMute');
function toggleMute() {
  SOUND.muted = !SOUND.muted;
  localStorage.setItem('maike-muted', SOUND.muted ? '1' : '0');
  btnMute.textContent = SOUND.muted ? '🔇' : '🔊';
  audioApplyMute();
}
btnMute.textContent = SOUND.muted ? '🔇' : '🔊';
// Background music only (sound effects stay on)
const btnMusic = document.getElementById('btnMusic');
function toggleMusic() {
  SOUND.musicOff = !SOUND.musicOff;
  localStorage.setItem('maike-music-off', SOUND.musicOff ? '1' : '0');
  btnMusic.classList.toggle('off', SOUND.musicOff);
  audioApplyMute();
}
btnMusic.classList.toggle('off', SOUND.musicOff);
btnMusic.addEventListener('pointerdown', (e) => { e.preventDefault(); toggleMusic(); });
document.getElementById('btnPause').addEventListener('pointerdown', (e) => { e.preventDefault(); togglePause(); });
btnMute.addEventListener('pointerdown', (e) => { e.preventDefault(); toggleMute(); });
document.getElementById('resumeBtn').addEventListener('click', () => togglePause(false));

// ---- Android back button / gesture: pause instead of leaving the game ----
// We add one history entry during a user tap (Start / Back to work). Pressing back pops it, and we pause.
// (Browsers ignore history entries added without a tap, so we only re-arm on taps.)
function armBackTrap() {
  if (!history.state || !history.state.maikeGame) history.pushState({ maikeGame: true }, '');
}
addEventListener('popstate', () => {
  if (!S || !S.running || S.over) return;
  if (!S.userPaused) togglePause(true);
});
// Closing the tab or navigating away mid-day asks first
addEventListener('beforeunload', (e) => {
  if (S && S.running && !S.over) { e.preventDefault(); e.returnValue = ''; }
});
document.getElementById('restartBtn').addEventListener('click', () => { document.getElementById('pauseScreen').classList.add('hidden'); startGame(true); });
btnPhone.addEventListener('pointerdown', (e) => { e.preventDefault(); usePhone(); });

// ===================== Update =====================
let lastBump = { key: null, time: 0 }, lastThud = 0;

function changeFloor(to) {
  const arrive = to === 1 ? { x: STAIRS.down.x - 1, y: STAIRS.down.y, dir: 'left', stair: STAIRS.down }
                          : { x: STAIRS.up.x, y: STAIRS.up.y + 1, dir: 'down', stair: STAIRS.up };
  S.floor = to;
  Object.assign(S.p, { x: arrive.x, y: arrive.y, fx: arrive.x, fy: arrive.y, t: 1, dir: arrive.dir });
  if (S.follower) Object.assign(S.follower.npc, { floor: to, x: arrive.stair.x, y: arrive.stair.y }), Object.assign(S.follower, { fx: arrive.stair.x, fy: arrive.stair.y });
  S.fade = 1;
  SFX.stairs(to === 1);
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
    if (hit) interact(hit, true);
    else if (phonePending()) interact({ key: 'phone' });
    else skipDialog(); // A with nothing in front of you = next message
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
    else if (!hit && now - lastThud > 320) { lastThud = now; SFX.bump(); }
  }
}

function update(dt, now) {
  if (!S.running || S.over || S.paused || S.userPaused) return;
  updatePlayer(dt * 1000, now);
  if (S.tutorial) return; // the clock waits until the tour is done
  S.min += dt * 60 / CFG.SEC_PER_HOUR;

  // release queued quests one at a time
  S.releaseT -= dt;
  if (S.queue.length && S.tasks.length < maxActive() && S.releaseT <= 0) { startTask(S.queue.shift()); S.releaseT = CFG.RELEASE_GAP; }
  // warm-up: the first posters quest is a gentle start, so nothing else arrives until the new posters are going up
  const warm = warmupOver();
  // scheduled events
  for (const ev of S.schedule) if (!ev.done && S.min >= ev.m && (warm || ev.k === 'posters')) { if (spawnTask(ev.k)) ev.done = true; else ev.m += 10; }
  // random emergencies
  if (warm && S.min >= S.nextEm && S.queue.length < 2) {
    const prog = S.min / ((CFG.DAY_END - CFG.DAY_START) * 60);
    const lo = CFG.EM_GAP_EARLY[0] + (CFG.EM_GAP_LATE[0] - CFG.EM_GAP_EARLY[0]) * prog;
    const hi = CFG.EM_GAP_EARLY[1] + (CFG.EM_GAP_LATE[1] - CFG.EM_GAP_EARLY[1]) * prog;
    const pool = shuffle(EMERGENCIES.filter((k) => !S.tasks.some((t) => t.key === k) && !S.queue.includes(k) && (!EMERGENCY_GATES[k] || EMERGENCY_GATES[k]()))).sort((a, b) => (S.emUsed[a] || 0) - (S.emUsed[b] || 0));
    for (const k of pool) if (spawnTask(k)) { S.emUsed[k] = (S.emUsed[k] || 0) + 1; break; }
    S.nextEm = S.min + rand(lo, hi);
  }
  // a calm office doesn't stay calm for long: with nothing open, the next emergency comes soon (fast players get more to do)
  if (!S.tasks.length && !S.queue.length) S.nextEm = Math.min(S.nextEm, S.min + CFG.CALM_MAX);
  // low mood: a soft heartbeat to raise the pressure
  if (S.mood < 25 && (S.hbT = (S.hbT || 0) - dt) <= 0) { SFX.heartbeat(); S.hbT = 2.6; }
  // timed steps (e.g. the plumber working)
  for (const task of [...S.tasks]) {
    const step = task.steps[task.i];
    if (step && step.wait && (task.waitT -= dt) <= 0) finishStep(task, step);
  }
  updateWalkers(dt);
  // timers and mood
  if (!S.tasks.length) { S.mood = Math.min(100, S.mood + dt * CFG.CALM_REGEN); S.sinceStep = 0; }
  else S.sinceStep = (S.sinceStep || 0) + dt;
  const idle = Math.min(CFG.IDLE_MAX, 1 + Math.max(0, S.sinceStep - CFG.IDLE_GRACE) / CFG.IDLE_RAMP);
  for (const task of [...S.tasks]) {
    task.t -= dt;
    S.mood -= dt * idle * (task.kind === 'emergency' ? CFG.DRAIN_EMERG : CFG.DRAIN_CHORE);
    if (task.t <= 0) endTask(task, false);
  }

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
  S.log.push({ who, msg, time: S.tutorial ? 'Tour' : fmtTime(S.min) });
  if (S.log.length > 80) S.log.shift();
  S.toastQ.push({ msg, ms, who });
  // When backed up, drop chit-chat first; quest arrivals and tips are never dropped.
  while (S.toastQ.length > 5) {
    const i = S.toastQ.findIndex((q) => q.who !== 'phone' && q.who !== 'tip' && q.who !== 'gift');
    if (i < 0) break;
    S.toastQ.splice(i, 1);
  }
}
function portraitFor(who) {
  if (who === 'Maike') return MAIKE.portrait;
  if (who === 'phone' || who === 'tip') return PHONE_PORTRAIT;
  if (who === 'gift') return GIFT_PORTRAIT;
  const n = S.npcs.find((n) => n.name === who);
  return n ? npcSprites(n.kind + ':' + n.name, n.look, n.color, NPC_STYLES[n.name]).portrait : PHONE_PORTRAIT;
}
function showDialog(item) {
  S.toastCur = item; S.toastChars = 0; S.toastT = item.ms;
  dnameEl.textContent = item.who === 'phone' ? 'New quest!' : item.who === 'tip' ? 'Tip' : item.who === 'gift' ? 'A secret note' : item.who;
  dtextEl.textContent = '';
  portraitCtx.clearRect(0, 0, 32, 32);
  portraitCtx.drawImage(portraitFor(item.who), 0, 0);
  dialogEl.style.visibility = 'visible';
}
function updateToast(dt) {
  const cur = S.toastCur;
  if (cur) {
    if (S.toastChars < cur.msg.length) {
      S.toastChars = Math.min(cur.msg.length, S.toastChars + dt * TYPE_CPS);
      dtextEl.textContent = cur.msg.slice(0, Math.floor(S.toastChars));
      if (cur.msg[Math.floor(S.toastChars)] !== ' ') SFX.text(cur.who);
    }
    S.toastT -= dt * 1000;
    if (S.toastT > 0) return;
  }
  const next = S.toastQ.shift();
  if (next) showDialog(next);
  else { S.toastCur = null; dialogEl.style.visibility = 'hidden'; }
}
// Tap the dialog (or press A with nothing in front of you) to finish typing / skip to the next message
function skipDialog() {
  const cur = S.toastCur;
  if (!cur) return;
  if (S.toastChars < cur.msg.length) { S.toastChars = cur.msg.length; dtextEl.textContent = cur.msg; S.toastT = Math.min(S.toastT, 1500); }
  else S.toastT = 0;
}
dialogEl.addEventListener('pointerdown', (e) => { e.preventDefault(); skipDialog(); });

// Message log: everything that was said today, newest first (pauses the game while open)
const LOG_NAMES = { phone: '📱 New quest', tip: '💡 Tip', gift: '🎁 Secret note' };
function openLog() {
  if (!S.running || S.over) return;
  S.userPaused = true;
  audioPause(true);
  const esc = (t) => t.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  document.getElementById('logList').innerHTML = S.log.length
    ? S.log.slice().reverse().map((l) => `<div class="logItem"><span class="lt">${l.time}</span> <b>${esc(LOG_NAMES[l.who] || l.who)}</b><br>${esc(l.msg)}</div>`).join('')
    : '<p>Nothing yet. Enjoy the quiet!</p>';
  document.getElementById('logScreen').classList.remove('hidden');
}
function closeLog() {
  document.getElementById('logScreen').classList.add('hidden');
  S.userPaused = false;
  audioPause(false);
  armBackTrap();
  heldKeys.length = 0; dpadDir = null; input.a = false;
}
document.getElementById('btnLog').addEventListener('pointerdown', (e) => { e.preventDefault(); openLog(); });
document.getElementById('logClose').addEventListener('click', closeLog);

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
  // leave room for HUD, the dialog strip below the map, buttons row, quest list and controls (~380px)
  const touch = window.matchMedia && matchMedia('(pointer: coarse)').matches;
  const maxH = Math.min(window.innerHeight * 0.42, window.innerHeight - (touch ? 450 : 380)); // touch: room for the raised controls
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

  // static tiles (pre-drawn once per floor) + live bits
  ctx.drawImage(floorLayer(S.floor), 0, 0);
  for (let y = 0; y < map.length; y++) for (let x = 0; x < map[0].length; x++) {
    const L = legendAt(S.floor, x, y);
    if (L.poster) drawPoster(ctx, x * T, y * T, L.spot, S.posterState[L.spot]);
    else if (L.lamp) drawLamp(ctx, x * T, y * T, !S.darkness && S.brokenLamp !== L.spot, now);
    else if ((L.spot === 'brunchcounter' || (L.spot === 'counter' && y >= 7)) && S.brunchOut) drawBrunchFood(ctx, x * T, y * T, y);
    else if (L.spot === 'kitchentable' && S.cake && !legendAt(S.floor, x - 1, y).spot && !legendAt(S.floor, x, y - 1).spot) drawCake(ctx, x * T + 16, y * T + 16, S.cake, now); // once, at the table's centre
    else if (L.spot === 'router') { const on = !S.tasks.some((t) => t.key === 'wifi'); ctx.fillStyle = on ? (Math.floor(now / 300) % 2 ? '#7dff8f' : '#3fbf55') : (Math.floor(now / 150) % 2 ? '#ff4d5e' : '#7a1f2a'); ctx.fillRect(x * T + 6, y * T + 6, 2, 1); ctx.fillRect(x * T + 9, y * T + 6, 1, 1); }
  }

  if (S.puddle) { // spreads over the first ~8 s of the flood, sits right in front of the dishwasher
    const d = SPOT_TILES.dishwasher[0], task = S.tasks.find((t) => t.key === 'dishwasher');
    const g = task ? Math.min(1, (task.duration - task.t) / 8) : 1;
    if (d.f === S.floor) drawPuddle(ctx, d.x * T + 8, d.y * T - PUDDLE_H / 2 + 2, S.puddle, now, g);
  }

  // characters, sorted by y so they overlap nicely. Gentle idle bounce = cuteness.
  const people = [];
  for (const n of S.npcs) {
    if (n.hidden || n.floor !== S.floor) continue;
    let x = n.x * T, y = n.y * T, moving = false, dir = n.dir || 'down';
    if (S.follower && S.follower.npc === n) {
      const fo = S.follower;
      x = (fo.fx + (n.x - fo.fx) * p.t) * T; y = (fo.fy + (n.y - fo.fy) * p.t) * T; moving = p.t < 1;
      if (n.x !== fo.fx || n.y !== fo.fy) dir = n.x > fo.fx ? 'right' : n.x < fo.fx ? 'left' : n.y > fo.fy ? 'down' : 'up';
      n.dir = dir;
    }
    if (n.walking && n.mt !== undefined && n.mt < 1) { x = (n.mfx + (n.x - n.mfx) * n.mt) * T; y = (n.mfy + (n.y - n.mfy) * n.mt) * T; moving = true; dir = n.dir; }
    if (n.working && Math.random() < 0.08) S.particles.push({ x: x + 2, y: y + 6, vx: rand(-14, 4), vy: rand(-22, -10), life: 0.4, max: 0.4, heart: false, color: '#9fd8ef' });
    const bob = moving ? 0 : (Math.floor(now / 500 + n.look * 0.37) % 2);
    people.push({ y, draw: () => { shadow(x, y); ctx.drawImage(npcSprites(n.kind + ':' + n.name, n.look, n.color, NPC_STYLES[n.name])[dir], Math.round(x), Math.round(y) - 1 - bob); } });
  }
  const frame = p.t < 1 ? (S.steps % 2 ? 1 : 3) : 0;
  const mbob = p.t < 1 ? 0 : Math.floor(now / 450) % 2;
  people.push({ y: py, draw: () => { shadow(px, py); ctx.drawImage(MAIKE[p.dir][frame], Math.round(px), Math.round(py) - 1 - mbob); } });
  people.sort((a, b) => a.y - b.y).forEach((o) => o.draw());

  // the chandelier hangs above everyone on the ground floor
  if (S.floor === 0) drawChandelier(ctx, 27 * T + 8, 8 * T + 4, now, !S.darkness);

  // sparkles and hearts
  for (const pt of S.particles) {
    const a = Math.max(0, pt.life / pt.max);
    ctx.globalAlpha = a;
    if (pt.heart) { const hx = Math.round(pt.x), hy = Math.round(pt.y); ctx.fillStyle = pt.color; ctx.fillRect(hx, hy, 2, 2); ctx.fillRect(hx + 3, hy, 2, 2); ctx.fillRect(hx - 1, hy + 1, 7, 2); ctx.fillRect(hx, hy + 3, 5, 1); ctx.fillRect(hx + 1, hy + 4, 3, 1); ctx.fillRect(hx + 2, hy + 5, 1, 1); }
    else { ctx.fillStyle = pt.color; ctx.fillRect(Math.round(pt.x), Math.round(pt.y) - 1, 1, 3); ctx.fillRect(Math.round(pt.x) - 1, Math.round(pt.y), 3, 1); }
    ctx.globalAlpha = 1;
  }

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
  const stairMarks = [], edgeTargets = [];
  for (const task of S.tasks) {
    for (const key of currentTargets(task)) {
      let pos = targetPos(key, task);
      if (!pos) continue;
      if (task.steps[task.i].follow && !followerNear(task) && S.follower && S.follower.task === task) pos = { f: S.follower.npc.floor, x: S.follower.npc.x, y: S.follower.npc.y };
      if (pos.f !== S.floor) { if (!stairMarks.includes(task)) stairMarks.push(task); continue; }
      drawMarker(pos.x * T, pos.y * T - 9 + bob, task.color);
      edgeTargets.push({ x: pos.x, y: pos.y, color: task.color });
    }
  }
  stairMarks.forEach((task, i) => {
    drawMarker(stairTile.x * T + (i - (stairMarks.length - 1) / 2) * 5, stairTile.y * T - 9 + bob, task.color);
    edgeTargets.push({ x: stairTile.x, y: stairTile.y, color: task.color });
  });
  ctx.restore();
  // arrows at the screen edge for targets that are off-screen
  for (const tg of edgeTargets) {
    const sx = tg.x * T + 8 - camX, sy = tg.y * T + 8 - camY;
    if (sx >= 0 && sx <= VW && sy >= 0 && sy <= VH) continue;
    const ang = Math.atan2(sy - VH / 2, sx - VW / 2);
    const ex = Math.max(8, Math.min(VW - 8, sx)), ey = Math.max(8, Math.min(VH - 8, sy));
    drawEdgeArrow(ex, ey, ang, tg.color, now);
  }

  // floor change fade
  if (S.fade > 0) { ctx.fillStyle = `rgba(0,0,0,${S.fade})`; ctx.fillRect(0, 0, VW, VH); }
}

function shadow(x, y) { ctx.fillStyle = 'rgba(70,45,60,.25)'; ctx.fillRect(Math.round(x) + 4, Math.round(y) + 14, 8, 2); ctx.fillRect(Math.round(x) + 3, Math.round(y) + 15, 10, 1); }

// Particles: hearts burst when a task is done, sparkles on every successful step
function burst(color) {
  const cx = S.p.x * CFG.TILE + 6, cy = S.p.y * CFG.TILE;
  for (let i = 0; i < 10; i++) {
    const ang = (i / 10) * Math.PI * 2;
    S.particles.push({ x: cx, y: cy, vx: Math.cos(ang) * 28, vy: Math.sin(ang) * 22 - 25, life: 1.1, max: 1.1, heart: i % 2 === 0, color: i % 2 ? '#fff6b0' : ['#ff7fa8', '#ff9fb8', color][i % 3] });
  }
}
function sparkle() {
  const cx = S.p.x * CFG.TILE + 8, cy = S.p.y * CFG.TILE + 2;
  for (let i = 0; i < 4; i++) S.particles.push({ x: cx + rand(-6, 6), y: cy + rand(-4, 2), vx: rand(-8, 8), vy: rand(-26, -12), life: 0.6, max: 0.6, heart: false, color: '#fff6b0' });
}
function updateParticles(dt) {
  for (const pt of S.particles) { pt.x += pt.vx * dt; pt.y += pt.vy * dt; pt.vy += 30 * dt; pt.life -= dt; }
  S.particles = S.particles.filter((pt) => pt.life > 0);
}

function drawEdgeArrow(x, y, ang, color, now) {
  const pulse = 1 + Math.sin(now / 150) * 0.12;
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(pulse, pulse);
  ctx.fillStyle = '#4a3a45'; ctx.beginPath(); ctx.moveTo(7, 0); ctx.lineTo(-5, -6); ctx.lineTo(-3, 0); ctx.lineTo(-5, 6); ctx.closePath(); ctx.fill();
  ctx.fillStyle = color; ctx.beginPath(); ctx.moveTo(5, 0); ctx.lineTo(-3, -4); ctx.lineTo(-1.5, 0); ctx.lineTo(-3, 4); ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawMarker(x, y, color) {
  x = Math.round(x); y = Math.round(y);
  ctx.fillStyle = '#4a3a45';
  ctx.fillRect(x + 4, y - 3, 9, 9); ctx.fillRect(x + 3, y - 2, 11, 7); ctx.fillRect(x + 7, y + 6, 3, 2);
  ctx.fillStyle = '#fbf8ef';
  ctx.fillRect(x + 5, y - 2, 7, 7); ctx.fillRect(x + 4, y - 1, 9, 5); ctx.fillRect(x + 8, y + 5, 1, 2);
  ctx.fillStyle = color;
  ctx.fillRect(x + 8, y - 1, 1, 3); ctx.fillRect(x + 8, y + 3, 1, 1);
  ctx.fillRect(x + 7, y - 1, 1, 3);
}

// ===================== HUD =====================
const elClock = document.getElementById('clock'), elMood = document.getElementById('moodFill');
const elTasks = document.getElementById('tasks'), elHands = document.getElementById('hands');
const elMoodState = document.getElementById('moodState'), elMoodFace = document.getElementById('moodFace');
// What the residents feel, shown next to the mood bar (so it never reads as a countdown)
const MOOD_STATES = [
  { min: 80, name: 'Thrilled', face: '🤩', color: '#9fe0c0' },
  { min: 55, name: 'Productive', face: '🙂', color: '#b6f07a' },
  { min: 30, name: 'Cranky', face: '😤', color: '#ffc46b' },
  { min: -1, name: 'Depressed', face: '😩', color: '#ff6f8e' },
];
let lastTaskHtml = '';
function fmtTime(min) { const h = CFG.DAY_START + Math.floor(min / 60), m = Math.floor(min % 60); return String(h).padStart(2, '0') + ':' + String(Math.floor(m / 5) * 5).padStart(2, '0'); }
function renderHud() {
  elClock.textContent = S.tutorial ? 'Tour' : fmtTime(S.min);
  elMood.style.width = Math.max(0, S.mood) + '%';
  const ms = MOOD_STATES.find((m) => S.mood >= m.min);
  elMood.style.background = ms.color;
  if (elMoodState.textContent !== ms.name) { elMoodState.textContent = ms.name; elMoodFace.textContent = ms.face; }
  elHands.textContent = 'Carrying: ' + (S.hands.length ? S.hands.map((h) => h.name).join(' + ') : 'nothing');
  const html = S.tasks.map((t) => {
    const step = t.steps[t.i];
    let hint = step.hint;
    if (step.any) hint += ': ' + step.any.map((k) => (t.remaining.includes(k) ? '○ ' : '✓ ') + targetLabel(k, t)).join(' · '); // checklist
    else if (step.at) {
      const pos = targetPos(step.at, t);
      hint += ' → ' + targetLabel(step.at, t) + (pos && pos.f !== S.floor ? (pos.f === 1 ? ' (upstairs)' : ' (downstairs)') : '');
    }
    const pct = isFinite(t.t) ? Math.max(0, t.t / t.duration * 100) : 100;
    return `<div class="task ${t.kind === 'emergency' ? 'em' : ''}" style="border-color:${t.color}"><div class="t">${t.title}</div><div class="h">${hint}</div><div class="bar"><div style="width:${pct.toFixed(0)}%;background:${pct < 25 ? '#ff6f8e' : t.color}"></div></div></div>`;
  }).join('') || '<div class="task" style="border-color:#555"><div class="h">All calm... for now. ☕</div></div>';
  if (html !== lastTaskHtml) { elTasks.innerHTML = html; lastTaskHtml = html; }
  btnPhone.classList.toggle('glow', phonePending());
}

// ===================== Flow =====================
function endGame(won) {
  S.over = true;
  clearSave(); // a finished day starts fresh next time
  const firstWin = won && !dayWonBefore();
  if (won) localStorage.setItem('maike-day-won', '1');
  jingle(won ? 'win' : 'lose');
  const st = S.stats;
  let title;
  if (!won) title = 'The office descends into chaos';
  else if (st.failed === 0) title = 'Office Legend';
  else if (S.mood > 60) title = 'Community Hero';
  else title = 'Survived (barely)';
  document.getElementById('endTitle').textContent = won ? `18:00 — ${title}!` : title;
  document.getElementById('endText').textContent = won
    ? 'Maike saved the day. The residents will never know how close it was.'
    : `It's only ${fmtTime(S.min)} and even heroes need a break. Without Maike, the office instantly falls apart. Peter is already looking for a fork.`;
  document.getElementById('endStats').innerHTML =
    `Tasks done: ${st.done} · Emergencies fixed: ${st.emergencies}<br>New residents signed: ${st.signed} · Tasks dropped: ${st.failed}<br>Final mood: ${Math.round(S.mood)}%` +
    `<br><br>🎁 A Secret Santa gift.` +
    (S.foundNote ? ' You found the note! ♥'
      : won ? (firstWin ? ' You beat the day! A secret has appeared... check the coat rack next time. 🧥' : ' Psst... something is hidden in the coat rack. 🧥')
      : dayWonBefore() ? ' Psst... something is hidden in the coat rack. 🧥' : ' Beat a whole day to unlock a secret.');
  document.getElementById('endScreen').classList.remove('hidden');
}

// ===================== Autosave =====================
// The day is saved to the device every couple of seconds and whenever the page is hidden,
// so a phone call, a killed browser tab or an accidental swipe never loses progress.
// Quests are saved as {key, params, progress}; their functions are rebuilt from TASKS[key](params).
const SAVE_KEY = 'maike-save', SAVE_VERSION = 2;
const NPC_FIELDS = ['name', 'kind', 'floor', 'x', 'y', 'dir', 'color', 'look', 'hidden', 'working', 'walking', 'walkTo', 'stepT', 'home', 'homeT'];
const STATE_FIELDS = ['min', 'mood', 'floor', 'hands', 'queue', 'releaseT', 'tutorial', 'posterState', 'darkness', 'brokenLamp',
  'brunchOut', 'cake', 'puddle', 'postersDone', 'warmupDone', 'cinemaTalk', 'schedule', 'nextEm', 'emUsed', 'uid', 'colorIdx', 'stats', 'foundNote', 'log', 'visitorBag', 'newResident', 'steps'];
let saveT = 0;
function saveGame() {
  if (!S || !S.running || S.over) return;
  try {
    const data = { v: SAVE_VERSION, savedAt: Date.now() };
    for (const k of STATE_FIELDS) data[k] = S[k];
    data.p = { x: S.p.x, y: S.p.y, dir: S.p.dir };
    data.npcs = S.npcs.map((n) => Object.fromEntries(NPC_FIELDS.filter((f) => n[f] !== undefined).map((f) => [f, n[f]])));
    data.tasks = S.tasks.map((t) => ({ key: t.key, params: t.params, id: t.id, i: t.i, t: isFinite(t.t) ? t.t : null,
      color: t.color, remaining: t.remaining, total: t.total, waitT: t.waitT, visitor: t.visitor ? t.visitor.name : null }));
    data.follower = S.follower ? S.follower.task.id : null;
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  } catch (e) { /* storage full or blocked: the game just keeps going */ }
}
function readSave() {
  try { const d = JSON.parse(localStorage.getItem(SAVE_KEY)); return d && d.v === SAVE_VERSION ? d : null; } catch (e) { return null; }
}
function clearSave() { localStorage.removeItem(SAVE_KEY); }
function restoreState(d) {
  const st = newState();
  for (const k of STATE_FIELDS) if (d[k] !== undefined) st[k] = d[k];
  Object.assign(st.p, { x: d.p.x, y: d.p.y, fx: d.p.x, fy: d.p.y, t: 1, dir: d.p.dir });
  st.npcs = d.npcs.map((n) => ({ ...n }));
  S = st;
  RESTORING = true;
  try {
    S.tasks = d.tasks.map((ts) => {
      const tpl = TASKS[ts.key](ts.params || {});
      if (!tpl) return null;
      const task = { ...tpl, key: ts.key, params: ts.params || {}, id: ts.id, i: ts.i, t: ts.t == null ? Infinity : ts.t,
        color: ts.color, remaining: ts.remaining, total: ts.total, waitT: ts.waitT };
      if (ts.visitor) task.visitor = S.npcs.find((n) => n.name === ts.visitor && n.kind === 'visitor') || null;
      return task;
    }).filter(Boolean);
  } finally { RESTORING = false; }
  const ft = S.tasks.find((t) => t.id === d.follower);
  if (ft && ft.visitor) S.follower = { task: ft, npc: ft.visitor, fx: ft.visitor.x, fy: ft.visitor.y };
}
function continueGame() {
  const d = readSave();
  if (!d) return startGame(false);
  restoreState(d);
  S.running = true;
  document.getElementById('floorName').textContent = FLOORS[S.floor].name;
  ['startScreen', 'endScreen', 'pauseScreen', 'logScreen'].forEach((id) => document.getElementById(id).classList.add('hidden'));
  resize();
  audioInit(); audioPause(false); SFX.start(); musicStart('day');
  armBackTrap();
  toast(S.tutorial ? 'Welcome back! Let\'s finish the tour.' : `Welcome back, Maike! It's ${fmtTime(S.min)}. The office missed you.`, 2500);
}
// title screen: offer to continue a saved day
function refreshContinueButton() {
  const d = readSave(), btn = document.getElementById('continueBtn');
  if (!btn) return;
  btn.classList.toggle('hidden', !d);
  if (d) btn.textContent = `Continue your day (${d.tutorial ? 'tour' : fmtTime(d.min)}) ♥`;
}
addEventListener('pagehide', saveGame);

function startGame(skipTour) {
  clearSave();
  S = newState();
  S.running = true;
  document.getElementById('floorName').textContent = FLOORS[0].name;
  document.getElementById('startScreen').classList.add('hidden');
  document.getElementById('endScreen').classList.add('hidden');
  document.getElementById('pauseScreen').classList.add('hidden');
  document.getElementById('logScreen').classList.add('hidden');
  resize();
  audioInit(); audioPause(false); SFX.start(); musicStart('day'); // the Start tap unlocks audio
  armBackTrap(); // the Start tap also lets us catch the Android back gesture
  if (skipTour === true) toast('09:00. Good morning, Maike! Coffee first? No time.', 2500);
  else startTask('tutorial');
}
document.getElementById('startBtn').addEventListener('click', () => startGame(false));
document.getElementById('skipBtn').addEventListener('click', () => startGame(true));
document.getElementById('continueBtn').addEventListener('click', continueGame);
refreshContinueButton();
document.getElementById('againBtn').addEventListener('click', () => startGame(true));
document.addEventListener('visibilitychange', () => {
  if (document.hidden) saveGame(); // phones may kill a background tab at any moment
  if (S) S.paused = document.hidden;
  audioPause(document.hidden || (S && S.userPaused));
});

S = newState();
resize();
document.querySelectorAll('.portraitBig').forEach((cv) => cv.getContext('2d').drawImage(MAIKE.portrait, 0, 0));
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now;
  update(dt, now);
  if ((saveT -= dt) <= 0) { saveT = 2; saveGame(); }
  if (S.fade > 0) S.fade = Math.max(0, S.fade - dt * 4);
  if (!S.userPaused) updateToast(dt);
  if (S.running && !S.paused && !S.userPaused) updateParticles(dt);
  render(now);
  renderHud();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// debug helpers for testing in the console
window.__game = { get S() { return S; }, spawnTask, startTask, interact, changeFloor, startGame, usePhone, saveGame, readSave, continueGame, CFG };
