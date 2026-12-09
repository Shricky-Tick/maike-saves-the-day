// Dev-only balance check. Open the game on the local server, paste this into the browser console,
// then run:  runAll()   (or runAll({DRAIN_CHORE: 0.1}) to try other CFG values for this page load).
// A bot handles one quest at a time (the most urgent first), spending HANDS_ON seconds × speed on each,
// walking included. 'idle' never does anything and reports how many seconds it took to lose.
window.HANDS_ON = { posters: 75, brunch: 45, tour: 60, cinema: 45, printerEm: 20, tea: 30, fork: 25, bulb: 30, wifi: 12, wc: 50,
  charger: 35, locked: 15, meeting: 20, dishwasher: 25, coffee: 25, fridge: 30, birthday: 45, parcels: 20 };
window.simDay = function (speed, idle) {
  localStorage.removeItem('maike-save');
  startGame(true); S.tutorial = false; S.tasks = []; S.queue = [];
  let cur = null, work = 0, stepEvery = 0, sinceStep = 0, t = 0, minMood = 100;
  const dt = 0.1;
  while (!S.over && t < 2000) {
    if (!idle) {
      if (cur && !S.tasks.includes(cur)) cur = null;
      if (!cur && S.tasks.length) { cur = [...S.tasks].sort((a, b) => a.t - b.t)[0]; work = (HANDS_ON[cur.key] || 30) * speed; stepEvery = work / cur.steps.length; sinceStep = 0; }
      if (cur) { work -= dt; sinceStep += dt; if (sinceStep >= stepEvery) { S.sinceStep = 0; sinceStep = 0; } if (work <= 0) { endTask(cur, true); cur = null; } }
    }
    update(dt, performance.now()); t += dt; minMood = Math.min(minMood, S.mood);
  }
  return { won: S.mood > 0, t: Math.round(t), mood: Math.round(S.mood), min: Math.round(minMood), clock: Math.round(S.min) };
};
window.runAll = function (cfg = {}, days = 10) {
  Object.assign(CFG, cfg);
  const out = {};
  for (const [name, sp] of [['very quick', 0.5], ['quick', 0.62], ['steady', 0.75], ['average', 1]]) {
    const r = []; for (let i = 0; i < days; i++) r.push(simDay(sp, false));
    out[name] = { wins: r.filter((x) => x.won).length, endMood: r.map((x) => (x.won ? x.mood : 'lost@' + x.clock)).join(' '), lowest: r.map((x) => x.min).join(' ') };
  }
  out.idleLosesAfterSec = [1, 2, 3].map(() => simDay(1, true).t).join(' ');
  return out;
};
