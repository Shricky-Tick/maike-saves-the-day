# Maike Saves the Day in the Office: game design

A Secret Santa gift game for Maike, community coordinator at the Bundesallee coworking space.
It opens from a QR code, so it is **phone first**. It is also playable on a laptop with the keyboard.
**Delivery: December 11, 2026.** For engineering and maintenance notes, see `AGENTS.md`.

## Look and feel
- Top-down, tile-grid, retro handheld-RPG style. Original pixel art: cozy and cute, not realistic.
- 16 px tiles, 11×10 tile viewport, scaled up with crisp pixels. Pastel UI on a dusky lavender background.
- Maike: platinum spiky pixie cut, rosy cheeks, mint-green shirt, pearl necklace with a gold heart.
- Dialog portraits have human eyes: brows, lash line, whites, a warm-brown iris with a highlight, and a pupil.
- Maike's portrait is a slim Nordic face: voluminous spiky platinum pixie, short sides, small ears with gold studs, narrow jaw, pink lips in a toothy smile.
- The office is drawn from photos and sketches: concrete floor, ochre plaster wall, mustard armchairs, green couch, persian rug, chandelier, big window, glass meeting room.

## The office (two maps, from the floor-plan sketches)
**Ground floor**
- Entrance in the top-right nook, with the coat rack and the parcel shelf (mailboxes) next to it.
- Big window along the east wall. The green couch stands against it, with a mustard armchair **on each side** of it, all on the persian rug. A floor lamp stands next to the couch.
- Printer table at the top. The router sits on a small table to its left. The **stairs start just right of the printer** and climb left over it (◀).
- Three work tables in the west wing, **flush with the north wall**. Residents sit **on the left side only, facing the window**.
- Near the entrance: **two horizontal desks back to back**. Gabriele's fixed desk is here. The chandelier hangs nearby.
- Glass meeting room in the south-west, **deep** (5 rows) with the table in the middle and doors on the **north and east** sides. For the pitch, the visitor must be standing inside the room. Standing desks along the south wall, leaving room to reach the east door. A floor lamp stands next to the standing desks.
- **Supplies closet** (small) through the door in the top-left of the north wall: shelves and the **fuse box**.
- **W.C.**: down the corridor in the bottom-left corner, then left.

**Upstairs**
- Stairs arrive top-right. A long table row along the north wall, a second row with the bookshelf.
- Lounge: **grey couch** and a **black armchair** on a carpet, with a black coffee table between them (2 tiles, running lengthwise in front of the couch). Floor lamps stand by the couch and by the standing desk.
- **Frank** and **Juan-Claude** have fixed desks on the east wall. Everyone else gets a random seat each game.
- West corridor = kitchen (4 tiles wide). At the top: fire exit and a **white oval dining table**, with a free path along the counter so the **fire exit is never blocked**. A **long counter** runs north along the wall.
  **Brunch goes on the counter just above the tea station**, which sits above the coffee machine.
- Kitchen bottom-left: a decorative bar table along the wall, ending at the top fridge, with the community poster wall right of the bar (reachable); one fridge in the corner, the other fridge next to the dishwasher, the sink right of the dishwasher, and a fire exit on the west wall. The door to the main room is at the bottom.

## Core loop
1. **Tutorial = the first quests.**
   - **Part 1, the tour:** a visitor arrives and Maike shows them around: meeting room (the visitor must be inside) → printer → supplies closet → kitchen upstairs → **see them out** at the entrance. They sign up.
   - **Part 2, the phone:** a separate quest to send the new resident the welcome email with the 📱 button, which teaches phone jobs.
   - Tips explain the controls, markers, edge arrows and the stairs. **The clock stays frozen until both parts are done.** "Skip the tour" skips both, for replays.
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

**Pause & mute**: ⏸ (Esc) opens a coffee-break pause card (resume / restart the day). 🔊/🔇 (M) toggles sound and is remembered on the device. There is no audio yet.

**Controls**: D-pad to walk. Walking into a quest target does the quest step, **silently** for everything else (no chit-chat when you just bump into furniture or people). **A** = use / talk on purpose (descriptions and resident chat), and with nothing in front of you it skips to the next message. Hold **B** = run. **📜** (L) opens today's message log (the game pauses). The 📱 button (or A with nothing in front of you) does phone jobs. On a keyboard: arrows/WASD, Space/Enter/Z, Shift/X, P.

## Tone (important)
Maike is the coordinator and the **hero**: she organises, fixes, decides and rescues.
**She never cleans up after people or serves them** (no plunging toilets, no bringing someone a cup of tea).
Calls, orders and bookings happen on her phone. She has **no fixed desk**: she works everywhere.

## Secret Santa
The giver stays anonymous. Gabriele is an ordinary resident, with no hints anywhere, including code comments (the JS is public once deployed).
A hidden note in the coat rack (revealed the **first** time you check it) wishes Merry Christmas from "your Secret Santa". The end screen hints at it.

## Residents
Gabriele, Peter, Michael, Amal, Bruno, Charlotte, Ching, Dekel, Frank, Juan-Claude, Nina.
Real-people look notes (set in `NPC_STYLES`): Juan-Claude: white, wears a cap. Gabriele: white, brown hair. Charlotte: Swedish, blonde.

## Quests
| Quest | Steps |
|---|---|
| Tutorial tour | see Core loop |
| Posters (hint = live checklist of the 3 walls, ○/✓) | take down the 3 old community posters (W.C. corridor wall, north wall by the stairs, kitchen wall right of the bar table; any order) → print new ones → hang them on the same walls |
| Tour (later visitors) | welcome at the entrance → meeting room pitch → kitchen → see them out |
| Brunch | 📱 order Brötchen & veggies from Edeka → meet the delivery at the entrance → set up on the counter above the tea (the food stays there for the rest of the day) |
| Cinema night | projector from supplies → set up at the couch → 📱 announce in the community chat |
| Printer emergency | rescue the printer → teach the resident the trick |
| Black tea (Michael) | secret tea reserve in supplies → restock the tea supplies by the coffee machine |
| Fork in the socket (Peter) | lights go out (dark screen) → reset the fuse box in the supplies closet |
| Lamp went pop | a bulb from the supplies closet → fix that one lamp (it is drawn dark) |
| Wi-Fi down | rescue the router |
| W.C. flooding | 📱 call the plumber → close off the W.C. → let the plumber in at the entrance |
| Laptop at 2% (Juan-Claude) | lost & found in supplies → bring him the charger |
| Locked out (Bruno) | the tedee app is cruel to him again → let him in manually at the entrance |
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

- **Dec 8, second playtest**: quest spacing good, but too easy → faster mood drain. The mood bar looked like a day countdown → mood card with a face and a state (Thrilled / Productive / Cranky / Depressed), separate from the clock pill.
  Layout fixes:
  - west tables flush with the wall; back-to-back desks;
  - armchairs beside the couch; lamps only next to couches and standing desks (no more bumping into them);
  - meeting room east door; small supplies closet;
  - black armchair upstairs; bigger coffee table; fridge next to the dishwasher; white oval dining table; brunch spot above the tea.

  Quests: Edeka brunch; fuses and bulb split into two quests; fewer tours, with varied visitor names.

- **Dec 8, third playtest**: bumping things spammed notifications → silent bumps, chat on A only. Secret note on first visit. Maike's portrait looked like "an average American guy" → slim Nordic redesign. Posters hint is a checklist. Tedee quest. Mood too punishing → bigger reward, recovers when calm. Message log. A/B labelled; A also skips messages.

## Roadmap
1. ✅ Prototype, task engine, phone controls.
2. ✅ Pixel art, tiles, dialog portraits, pastel UI.
3. ✅ Pacing pass + tutorial (needs another playtest).
4. ⬜ Sound effects (chiptune blips, quest jingle, success fanfare) and more juice.
5. ⬜ Deploy on Vercel + QR code.
