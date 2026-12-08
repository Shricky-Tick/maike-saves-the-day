# Maike Saves the Day in the Office: game design

A Secret Santa gift game for Maike, community coordinator at the Bundesallee coworking space.
It opens from a QR code, so it is **phone first**. It is also playable on a laptop with the keyboard.
**Delivery: December 11, 2026.** For engineering and maintenance notes, see `AGENTS.md`.

## Look and feel
- Top-down, tile-grid, retro handheld-RPG style. Original pixel art: cozy and cute, not realistic.
- 16 px tiles, 11×10 tile viewport, scaled up with crisp pixels. Pastel UI on a dusky lavender background.
- Maike: platinum spiky pixie cut, rosy cheeks, mint-green shirt, pearl necklace with a gold heart.
- The office is drawn from photos and sketches: concrete floor, ochre plaster wall, mustard armchairs, green couch, persian rug, chandelier, big window, glass meeting room.

## The office (two maps, from the floor-plan sketches)
**Ground floor**
- Entrance in the top-right nook, with the coat rack and the parcel shelf (mailboxes) next to it.
- Big window along the east wall. The green couch stands against it, with the mustard armchairs on the persian rug.
- Printer table at the top. The router sits on a small table to its left. The **stairs start just right of the printer**.
- Three work tables in the west wing. Residents sit **on the left side only, facing the window**.
- Two joined work tables in the middle (the sketch calls them "Desk"; they are ordinary work tables). The chandelier hangs nearby.
- Glass meeting room in the south-west. Standing desks along the south wall.
- **Supplies room** through the door in the top-left of the north wall.
- **W.C.**: down the corridor in the bottom-left corner, then left.

**Upstairs**
- Stairs arrive top-right. A long table row along the north wall, a second row with the bookshelf.
- Lounge: **grey couch** and an armchair on a carpet, with a **small black coffee table** between them.
- **Frank** and **Juan-Claude** have fixed desks on the east wall. Everyone else gets a random seat each game.
- West corridor = kitchen. At the top: fire exit and dining table. A **long counter** runs north along the wall: brunch is served here.
  At its south end are the **tea supplies**, then the **coffee machine**.
- Kitchen bottom-left: fridge, dishwasher with the sink to its right, and a fire exit on the west wall. The door to the main room is at the bottom.

## Core loop
1. **Tutorial = the first quest.** A visitor arrives. Maike gives the tour: meeting room → printer → supplies room → kitchen upstairs → phone (welcome email) → back to the entrance. Tips explain controls, markers, edge arrows, the stairs and the phone. **The clock is frozen during the tour.** There is a "Skip the tour" button for replays.
2. Then the day runs from 09:00 to 18:00, about 9 minutes of real time.
3. Quests arrive on Maike's phone. **At most 2 are on screen at once.** Extra quests wait in a queue, and their timers don't run while they wait. After each finished quest there's a short breather before the next one appears.
4. **Office Mood** (0–100) drains slowly while quests are open. Emergencies drain it faster. Failing a quest costs 15. Finishing one gives 8 back.
5. **Lose**: mood hits 0 ("even heroes need a break; without Maike the office falls apart"). **Win**: reach 18:00, then get a title on the report card.
6. Maike carries up to **3 items**.

**Finding your way**
- A speech bubble in the quest colour floats over each target.
- A bubble on the stairs means the target is on the other floor.
- When a target is off-screen, a pulsing arrow at the screen edge points to it.
- A bubble above Maike means "use your phone".

**Controls**: D-pad to walk. Walking into something interacts with it. A = interact. Hold B = run. The 📱 button (or A with nothing in front of you) does phone jobs. On a keyboard: arrows/WASD, Space/Enter/Z, Shift/X, P.

## Tone (important)
Maike is the coordinator and the **hero**: she organises, fixes, decides and rescues.
**She never cleans up after people or serves them** (no plunging toilets, no bringing someone a cup of tea).
Calls, orders and bookings happen on her phone. She has **no fixed desk**: she works everywhere.

## Secret Santa
The giver stays anonymous. Gabriele is an ordinary resident, with no hints anywhere, including code comments (the JS is public once deployed).
A hidden note in the coat rack (walk into it 3 times) wishes Merry Christmas from "your Secret Santa". The end screen hints at it.

## Residents
Gabriele, Peter, Michael, Amal, Bruno, Charlotte, Ching, Dekel, Frank, Juan-Claude, Nina.
Juan-Claude is a real person: **white, wears a cap** (set in `NPC_STYLES`).

## Quests
| Quest | Steps |
|---|---|
| Tutorial tour | see Core loop |
| Posters | take down 3 old community posters (any order) → print new ones → hang them on the same walls |
| Tour (later visitors) | welcome at the entrance → meeting room pitch → kitchen → see them out |
| Brunch | 📱 order from the bakery → meet the delivery at the entrance → set up on the kitchen counter |
| Cinema night | projector from supplies → set up at the couch → 📱 announce in the community chat |
| Printer emergency | rescue the printer → teach the resident the trick |
| Black tea (Michael) | secret tea reserve in supplies → restock the tea supplies by the coffee machine |
| Fork in the socket (Peter) | lights go out (dark screen) → supplies: reset the fuses and grab bulbs → new bulb in every lamp (4, one upstairs) |
| Wi-Fi down | rescue the router |
| W.C. flooding | 📱 call the plumber → close off the W.C. → let the plumber in at the entrance |
| Laptop at 2% (Juan-Claude) | lost & found in supplies → bring him the charger |
| Locked out (Bruno) | let him in at the entrance |
| Double-booked meeting room | sort it out in the meeting room |
| Dishwasher flood | shut the valve at the dishwasher → 📱 book the repair |
| Coffee machine (Nina) | legendary three-button reset |
| Fridge alive | print a Fridge Amnesty notice → put it on the fridge |
| Speakerphone (Frank) | one look and he moves to the phone booth |
| Mystery parcels | meet the courier at the entrance → sort them onto the parcel shelf |

## Feedback log
- **Dec 8, first playtest**: too fast and overwhelming → slower clock, quest queue (max 2), longer timers, tutorial tour.
  Old posters looked like newspapers → now faded community posters.
  The invented brunch table was removed (brunch is on the kitchen counter).
  The fork quest was unclear → clearer hints, 3 hand slots.

## Roadmap
1. ✅ Prototype, task engine, phone controls.
2. ✅ Pixel art, tiles, dialog portraits, pastel UI.
3. ✅ Pacing pass + tutorial (needs another playtest).
4. ⬜ Sound effects (chiptune blips, quest jingle, success fanfare) and more juice.
5. ⬜ Deploy on Vercel + QR code.
