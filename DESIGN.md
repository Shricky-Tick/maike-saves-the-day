# Maike Saves the Day in the Office

A Secret Santa gift game for Maike, community coordinator at the Bundesallee coworking space.
The game opens from a QR code, so it is **phone first**. It is also playable on a laptop with the keyboard.
**Delivery: December 11, 2026.**

## Look and feel
- Top-down, tile-grid, retro handheld-RPG style. Original pixel art, cozy, not realistic.
- Internal resolution: 16 px tiles, 11×10 tile viewport, scaled up with crisp pixels.
- Phase 1 (now): coloured squares only, so we can tune the mechanics. Phase 2: pixel sprites (Maike: blonde pixie cut, slim face), office tiles taken from the photos (mustard chairs, green couch, chandelier, big wooden table, concrete floor, ochre wall, big window).

## The office (two maps)
**Ground floor** (from the sketch and photos): entrance and big window on the east side, green couch and mustard chairs by the window, reception desk with the router, printer table with the stairs above it, three rows of work tables, a big wooden table, standing desks along the south wall, a meeting room in the south-west, and a corridor to the W.C. and storage cupboard.
**Upstairs**: kitchen at the back (fridge, coffee machine, sink, dishwasher, tea and snack cupboard), more tables, and one poster wall.
Walking onto the stairs switches maps with a quick fade, like doors in classic handheld RPGs.

## Core loop
- One work day, 09:00 to 18:00, takes about 6 minutes of real time (1 in-game hour = 40 s).
- Tasks arrive as notifications: a vibration, a toast, and a card in the task list. Each card shows its timer and the next step.
- **Office Mood** (0–100) drains while tasks are open. Emergencies drain it faster.
  A failed task costs a big chunk. A finished task gives a little back.
- **Lose**: the mood hits 0, so the office descends into chaos and Maike is sent home.
- **Win**: you reach 18:00. The report card shows your stats and a title.
- Maike carries at most **2 items** at once. Juggling what you carry is part of the challenge.
- Moving: on-screen D-pad, plus a B button to run. Walking into something interacts with it, and the A button does the same.
- Markers float over the current target of every task, in that task's colour. A marker on the stairs means "it's on the other floor".

## Residents
The people who work there are **residents** (working nickname: *Bundesallies*).
Gabriele, Peter, Michael, Amal, Bruno, Charlotte, Ching, Dekel, Frank, Juan-Claude, Nina.

## Task types
| Type | Shape | Examples |
|---|---|---|
| Chore chain | visit spots in order or in any order, sometimes carrying items | Posters: take down 3 old ones → print → hang 3 new ones |
| Escort | a visitor follows you between stops | Tour: greet at the door → pitch in the meeting room → printer → kitchen upstairs → walk them out |
| Event setup | fetch items and deliver them to the event area | Brunch (croissants and coffee to the big table), Cinema night (projector and popcorn to the couch) |
| Emergency | short timer, 1–3 steps | printer panic, out of black tea (Michael), fork in the socket (Peter: the lights go out, replace every bulb), Wi-Fi down, clogged W.C., dying plant, locked out (Bruno), double-booked meeting room, beeping dishwasher, coffee machine descale, the fridge is alive, Gabriele wants feedback on a "totally unrelated" game |

The big events are scheduled (posters in the morning, brunch before noon, tours spread through the day, cinema setup in the afternoon). Emergencies arrive randomly and get more frequent as the day goes on.

## Roadmap
1. ✅ Squares prototype: map, movement, task engine, mood, win/lose, phone controls.
2. Tune difficulty by playing it (timers, drain, emergency frequency).
3. Pixel art: ✅ Maike (sprite + portrait), ✅ residents, ✅ portrait dialog box · ⬜ office tiles, UI font.
4. Juice: sounds, little animations, end-of-day report card.
5. Deploy as a static page and make the QR code.
