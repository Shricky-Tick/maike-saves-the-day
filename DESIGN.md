# Maike Saves the Day in the Office

A Secret Santa gift game for Maike, community coordinator at the Bundesallee coworking space.
The game opens from a QR code, so it is **phone first**. It is also playable on a laptop with the keyboard.
**Delivery: December 11, 2026.**

## Look and feel
- Top-down, tile-grid, retro handheld-RPG style. Original pixel art, cozy, not realistic.
- Internal resolution: 16 px tiles, 11×10 tile viewport, scaled up with crisp pixels.
- Phase 1 (now): coloured squares only, so we can tune the mechanics. Phase 2: pixel sprites (Maike: blonde pixie cut, slim face), office tiles taken from the photos (mustard chairs, green couch, chandelier, big wooden table, concrete floor, ochre wall, big window).

## The office (two maps)
Built from Gabriele's floor-plan sketches (Dec 8), so Maike can find her way around.
**Ground floor**:
- Entrance in the top-right nook, big window along the east wall, persian rug with mustard armchairs and the green couch against the window.
- Printer table at the top with the stairs starting just to its right.
- Three work tables, plus the two joined tables: the big brunch table on top and Maike's desk (with the router) below it. The chandelier hangs nearby.
- Glass meeting room in the south-west, standing desks along the south wall.
- **Supplies room** through the door in the top-left of the north wall.
- **W.C.**: down the corridor in the bottom-left corner, then left.

**Upstairs**:
- Stairs arrive top-right. Long table row along the north wall, a second row with the bookshelf.
- Couch and an angled green armchair. Fixed desks on the east wall: **Frank** and **Juan-Claude** always sit there.
- A corridor on the west side with the coffee machine, then the **kitchen** in the bottom-left (fridge, cupboard, sink, dishwasher). The door to the main room is at the bottom.

Walking onto the stairs switches maps with a quick fade.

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

## Tone
Maike is the coordinator and the hero: she organises, fixes, decides and rescues. **She never cleans up after people or serves them.** Every task is framed as her saving the day.

## Secret Santa
The giver stays anonymous. Gabriele is just one of the residents, with no hints. A hidden note in the coat rack (talk to it 3 times) says Merry Christmas from "your Secret Santa". The end screen hints that something is hidden there.

## Residents
The people who work there are **residents** (working nickname: *Bundesallies*).
Gabriele, Peter, Michael, Amal, Bruno, Charlotte, Ching, Dekel, Frank, Juan-Claude, Nina.

## Task types
| Type | Shape | Examples |
|---|---|---|
| Chore chain | visit spots in order or in any order, sometimes carrying items | Posters: take down 3 old ones → print → hang 3 new ones |
| Escort | a visitor follows you between stops | Tour: greet at the door → pitch in the meeting room → printer → kitchen upstairs → walk them out |
| Event setup | fetch items and deliver them to the event area | Brunch (croissants and coffee to the big table), Cinema night (projector and popcorn to the couch) |
| Emergency | short timer, 1–3 steps | printer rescue (then teach the resident the trick), out of black tea (Michael: restock from her secret reserve), fork in the socket (Peter: reset the fuse box, bring back the light), Wi-Fi down, flooding W.C. (call the plumber, close it off, let them in), laptop at 2% before an investor call (Juan-Claude), locked out (Bruno), double-booked meeting room, dishwasher flood (shut the valve, book the repair), coffee machine reset (Nina), Fridge Amnesty notice, speakerphone in the quiet zone (Frank), mystery parcels |

The big events are scheduled (posters in the morning, brunch before noon, tours spread through the day, cinema setup in the afternoon). Emergencies arrive randomly and get more frequent as the day goes on.

## Roadmap
1. ✅ Squares prototype: map, movement, task engine, mood, win/lose, phone controls.
2. Tune difficulty by playing it (timers, drain, emergency frequency).
3. ✅ Pixel art: Maike (sprite + portrait), residents, portrait dialog box, office tiles from the photos (rug, armchairs, couch, chandelier, painting), sparkles and hearts, pastel UI.
4. Juice: sounds, little animations, end-of-day report card.
5. Deploy on Vercel from GitHub (`.vercelignore` keeps photos, .blend and tools offline) and make the QR code.
