# AGENTS.md: maintenance guide for agents

A small browser game, **"Maike Saves the Day in the Office"**: a Secret Santa gift for Maike, the community coordinator of a coworking space.
Delivery: **December 11, 2026**. The game design lives in `DESIGN.md`. Read it before changing gameplay.

## Hard rules
1. **Privacy**: `hero-character-ref.*` (Maike's photo) is git-ignored and must **never** be committed, published or uploaded anywhere.
   The office photos and `.blend` files stay out of the deploy (`.vercelignore`).
2. **Secret Santa**: never reveal who made the game, in game text, code comments, HTML, or anything deployed.
   The deployed JS is readable by anyone. "Gabriele" is just one resident, with no special lines.
3. **Tone**: Maike is the hero who organises, fixes and rescues. She never cleans up after people or serves them.
   Calls, orders and bookings are phone steps. She has no fixed desk. Keep every new quest dignified and kind.
4. Real people appear as residents. Keep jokes warm and never mean. Respect the look notes (for example, Juan-Claude: white, wears a cap).
5. **No build step, no dependencies.** Plain HTML, CSS and JS, loaded with `<script>` tags. Keep it that way: it loads instantly from a QR code on a phone.
6. The dev machine is low-power: no heavy tooling and no rendering pipelines.

## Files
| File | What |
|---|---|
| `index.html` | Loads `audio.js`, `sprites.js`, `tiles.js`, `game.js`. Layout, all CSS (pastel theme via CSS variables), HUD, dialog box, D-pad/A/B/📱 buttons, title/end overlays. Loads the 3 scripts in order. |
| `audio.js` | All sound, synthesized live with Web Audio (no files): pulse-wave voices (12.5/25/50% duty), triangle bass, noise drums. `SFX.*` sound effects, `musicStart('day')` loop, `jingle('win'/'lose')`. The music is an **original** composition, so never copy real game tunes. |
| `sprites.js` | Hand-authored pixel art as text grids (1 char = 1 px, `PALETTE` maps chars to colours). Symmetric art is written as the left half and mirrored with `mirror()`. Maike: 4 directions × walk cycle (`MAIKE.down/up/left/right[frame]`) + 32 px portrait. `npcSprites(key, look, shirt, style)` builds palette-swapped residents (4 directions + portrait, optional cap). Phone and gift icons. |
| `tiles.js` | Procedural 16 px office tiles. `drawTile()` has one `case` per map char. Static tiles are drawn once per floor into `floorLayer(f)`. Live bits (posters, lamps, router LED, chandelier, brunch food on the counter, Frank's birthday cake on the kitchen table via `S.cake` = 'lit'/'cut', the dishwasher puddle via `S.puddle` = 1 flooding / 2 calm / 0 gone) are redrawn every frame. Furniture uses `block()`, which autotiles with same-type neighbours. |
| `game.js` | Everything else: `CFG` tuning, maps, legend, spots, residents, quests (`TASKS`), queue, interaction, input, update loop, rendering, HUD, dialogs, tutorial, end screen. |
| `tools/sprites.html` | Dev-only sprite sheet preview (open via the local server). Not deployed. |
| `DESIGN.md` | Game design, layout notes, quest list, feedback log. |

## Running and testing
- Serve the folder statically: `python3 -m http.server 8123`, then open `http://localhost:8123`.
  `.claude/launch.json` has this preset as "game".
- Use a phone-sized viewport (375×812) to test. The game is phone-first.
- Debug handle in the browser console: `window.__game`, which exposes `S` (state), `spawnTask(key)`, `startTask(key)`, `interact({key, npc})`, `changeFloor(f)`, `startGame(skipTour)`, `usePhone()` and `CFG`.
- Regression check used so far (run in the console): start each quest with `startTask(key)`, then repeatedly call `interact` on each current target (`t.steps[t.i].at` or `t.remaining`) until the quest ends. Every quest must finish, leaving `S.darkness === 0`, empty hands and no hidden residents.
  Also run a BFS from the player start over `walkable()` across both floors (through the stairs) to confirm every spot and resident can be reached.

## Maps
- `GROUND` and `UPSTAIRS` in `game.js` are arrays of equal-length strings. **Every row must have the same width.** Check this after any edit.
- `LEGEND` maps chars → `{ solid, color, spot, stairs, poster, lamp }`. `spot` is the interaction id used by quests, and `SPOTS[id]` holds its label and flavor text.
  Multi-tile objects share one spot id. `SPOT_TILES[id]` lists their tiles, and markers use the first one.
- Key chars:
  - Walls: `#` wall, ` ` void, `x` fire exit, `A` painting, `2-4` poster walls (poster 1 was removed).
  - Floors: `.` floor, `_` doorway, `m`/`d` meeting carpet and door, `r` ground rug, `q` upstairs carpet.
  - Stairs: `U` up (ground), `V` down (upstairs), `v` decorative steps.
  - Ground floor: `T` work table, `P` printer, `R` router, `E` entrance, `J` parcel shelf, `H` coat rack, `C` couch, `Y` mustard armchair, `W` window, `M` glass wall, `X` meeting table, `s` standing desk, `p` plant, `K` supplies shelves, `b` fuse box, `G` W.C. door.
  - Lamps: `5-8`. They are solid floor lamps, so keep them out of walkways.
  - Upstairs: `L` bookshelf, `g` black armchair, `n` coffee table, `N` kitchen counter, `B` brunch spot on the counter (just above the tea), `Q` tea supplies, `O` coffee machine, `F` fridge, `S` sink, `Z` dishwasher, `k` white oval dining table, `i` bar table (decorative, along the kitchen wall from the fridge; the poster is on its right).
- **Fire exits** (`x`) must always stay reachable: don't put furniture in the only path to them. The BFS check covers this, as long as it tests every fire-exit tile.
- **Seating rule**: never put a seat in the middle of a 1-tile dead-end aisle, because the resident walls in everything behind them. The west tables touch the north wall, so only the top end of each aisle is a seat. Re-run the reachability BFS over many random seatings after changing `SEATS`.
- Positions hard-coded elsewhere, which you must update if the map changes:
  - `SEATS` and `FIXED_SEATS` (`[floor, x, y, facing]`)
  - the player start in `newState()` (`p:`)
  - the chandelier position in `render()` (`drawChandelier(ctx, 27 * T + 8, 8 * T + 4, …)`)
  - the back-to-back desk seam in `tiles.js` (`f === 0 && y === 9 && x >= 21 && x <= 24`)
  - the arrival tiles in `changeFloor()` (derived from the `U`/`V` positions)
- A new tile char needs: a `LEGEND` entry, a `case` in `tiles.js` `drawTile()`, and, if it is wall-like, the `WALLISH` set in `tiles.js`.

## Quests (`TASKS` in game.js)
A template function returns `{ kind: 'chore'|'emergency', title, duration (s), steps, doneMsg?, onStart?, onEnd?, onDone?, tutorial? }`.
- Returning `null` means "can't spawn now", for example when the needed resident is hidden.
- `onStart` returning false aborts the spawn.

Each step is either `{ at: target }` or `{ any: [targets] }` (any order). The rest is optional:

| Field | Meaning |
|---|---|
| `give` | item added to the hands |
| `need` | item required, consumed when the step finishes |
| `follow` | the escorted visitor must be nearby |
| `fx(task, key)` | side effect |
| `say` | message shown when the step is done |
| `hint` | task-list text |
| `tip` | tutorial-style dialog shown when the step starts |
| `inside` | map char the escorted visitor must be standing on, e.g. `'m'` = inside the meeting room |
| `wait` | seconds; a timed step with no target that completes by itself (e.g. the plumber working) |

Targets can be:
- a spot id;
- `'npc:Name'` for a resident;
- `'visitor'` for this quest's visitor;
- `'phone'`, which is done anywhere with the 📱 button or A. The marker shows above Maike.

Lines written `"Name: text"` are shown with that person's portrait.

Fixed desks (`FIXED_SEATS`): Frank and Juan-Claude upstairs, Gabriele at the back-to-back desks downstairs. These are their real desks, not hints. Quests that involve fixed-desk residents work well, because the player knows where to find them.

Visitor names come from a shuffled bag (`nextVisitorName()`), so they don't repeat.

Tutorial: `TASKS.tutorial` (the tour) ends at the entrance. Its `onDone` starts `TASKS.tutorialPhone`, the 📱 welcome email. Both are `tutorial: true`, which freezes the clock. In `endTask`, `doneMsg` is shown **before** `onDone` runs, so a follow-up quest's messages come after it.

Testing note: when the browser pane is hidden, `requestAnimationFrame` doesn't fire, so the clock won't move in scripted tests. Check state flags instead.

NPCs that move on their own (`updateWalkers`):
- `sendAway(n)` walks an NPC out through the entrance and removes them (the plumber after the fix).
- `walkInToDesk(n)` brings a resident in from the entrance to a free ground-floor seat from `SEATS` (Bruno after the tedee quest).

- `walkHome(n)` walks a resident back to `n.home` (saved before a quest moved them), using the stairs if needed: they walk to the stairs, then appear at the other end. `n.homeT` delays it (seconds). Used by the meeting quest: Charlotte and Frank stand in the meeting room during it; afterwards Frank walks home and Charlotte has her meeting for 25 s first. `home`/`homeT` are in `NPC_FIELDS`.
- `onStart` must return true (any falsy value aborts the quest).

Walkers path-find with BFS, wait while Maike blocks the way, and glide between tiles. `onEnd(task, ok)` receives the outcome.

Flow: `spawnTask` → queue (if the screen is full) → `startTask` → `initStep` → `interact` advances steps → `endTask(ok)`.
- Random emergencies come from `EMERGENCIES`. Scheduled quests come from `SCHEDULE` (in-game minutes after 09:00).
- To add an emergency: write the template, add its key to `EMERGENCIES`, then run the regression check.
- **Warm-up** (`warmupOver()`, `S.warmupDone`): the first posters quest is a gentle start. No other quest (scheduled or emergency) arrives until the first new poster is hung (or the posters quest ends). Then an overdue big job comes ~5 s later and the first emergency ~25 s after the warm-up.
- **Guided markers**: a step can have `guide(task)` returning which of `task.remaining` get markers. The posters use `posterGuide()`: north wall by the stairs first, then the kitchen, then the last one downstairs, so the arrows never send you back downstairs while the kitchen poster is waiting. The checklist hint still lists all three and any order still works.
- `EMERGENCY_GATES[key]` can hold an emergency back until a condition is true. Example: `fork` waits for `S.postersDone`, which the posters quest's `onEnd` sets whether it was finished or timed out. Gate flags that matter mid-day must be in `STATE_FIELDS`.

## Interaction and messages
- `interact(hit, explicit)`. `explicit` is true only for an A press. Bumping into **furniture** only does quest steps (and the secret note), with no flavor text. Bumping into **residents** starts a chat, but at most once per person every 6 s (`S.lastChat`), because talking to residents matters and spam was a complaint.
- Small talk comes from `chatLine(name)`: 20% a line from `SPECIAL_LINES[name]`, 20% a moment-dependent line from `contextLines()` (morning, evening, lights out, brunch out, new posters, and cinema at most once a day via `S.cinemaTalk`, since cinema night is her own passion and asking too often feels like trying too hard), otherwise the next line from a shuffled bag of `RESIDENT_LINES`. Keep new lines warm, never teasing a real person's habits (the old Frank speakerphone quest was removed for that reason).
- Every `toast()` also goes into `S.log` (max 80 entries), shown newest first by the 📜 button (`openLog()`, which pauses).
- A with nothing in front of you: phone job if one is pending, otherwise `skipDialog()`.

## Screen layout (phone)
- The dialog box sits **below** the map, never on top of it, so it can't hide Maike. Its space is always reserved (`visibility`, not `display`), so the layout doesn't jump.
- `resize()` caps the map at `min(42% of height, height - 380px)` (450px on touch screens) so everything fits down to 360×640.
- On touch screens (`pointer: coarse`), `#app` gets 58px extra bottom padding so the D-pad and A/B sit well above Android's back/home gesture area.
- **Android back = pause, not exit**: `armBackTrap()` pushes one history entry during a user tap (Start, resume, closing the log). The back gesture pops it, and `popstate` pauses the game. Browsers ignore history entries added without a tap, so only re-arm from tap handlers. `beforeunload` asks "Leave site?" while a day is running.
- If you add UI below the map, re-check 375×667 and 360×640 with a long tip message.

## Autosave
- `saveGame()` writes `localStorage['maike-save']` every 2 s, plus on `visibilitychange` (hidden) and `pagehide`. `endGame` and `startGame` clear it. The title screen shows "Continue your day (HH:MM)" when a save exists (`continueGame()`).
- Saved data: the fields in `STATE_FIELDS`, Maike's position, NPCs (`NPC_FIELDS`), quests as `{key, params, i, t, remaining, waitT, visitor name}`, and which quest owns the follower.
- **Quests are rebuilt from `TASKS[key](params)`.** So every random choice inside a quest template must be stored in its `p` argument (`const n = (p.n ||= pickResident())`), or a restored quest won't match the saved one. World side effects (darkness, hidden Bruno, spawned visitors) live in the saved state, so `onStart` is NOT re-run on restore. `RESTORING` makes `residentAvailable()` return true while rebuilding.
- If you add state that matters mid-day, add it to `STATE_FIELDS` (or `NPC_FIELDS`), and bump `SAVE_VERSION` if old saves would break.

## Pause and sound
- `S.userPaused` is the player's pause (⏸ button / Esc, pause card). `S.paused` is the automatic pause while the tab is hidden. Both stop `update()`, dialogs and particles.
- `SOUND.muted` (persisted in `localStorage['maike-muted']`, toggled with 🔊 or M) sets the master gain to 0 (`audioApplyMute()`).
- `SOUND.musicOff` (persisted in `localStorage['maike-music-off']`, toggled with ♫ or N) silences only the music bus (`AUDIO.music`). Sound effects keep playing.
- Audio starts on the Start / Skip tap (`audioInit()` in `startGame`), as browser autoplay rules require. Pause, the log and a hidden tab suspend the AudioContext (`audioPause`).
- Sound events: new quest = phone ring, emergency = alert, step = chime, last step = fanfare, fail = sad slide, refused action = "nope", A on things = select blip, walking into a wall = thud, stairs = scale run, phone = boop, secret note = sparkle arpeggio, mood < 25 = heartbeat, dialog typing = blips (pitch per speaker).
- Checking audio in a scripted test: attach an `AnalyserNode` to `AUDIO.master` and measure RMS.

## Tuning (`CFG`)
| Setting | Value | Effect |
|---|---|---|
| `SEC_PER_HOUR` | 40 | the day takes 6 min |
| `MAX_ACTIVE` / `MAX_ACTIVE_PM` | 2 / 3 | quests on screen at once (morning / from 12:00) |
| `RELEASE_GAP` | 3 s | breather before the next queued quest |
| `DRAIN_CHORE` / `DRAIN_EMERG` | 0.25 / 0.42 | mood lost per second per open quest |
| `CALM_REGEN` | 0.05 | mood regained per second while no quest is open |
| `CALM_MAX` | 8 | with nothing open or queued, the next emergency comes within 8 in-game minutes (~5 s), so fast players get more to do instead of idling at a full bar |
| `IDLE_GRACE` / `IDLE_RAMP` / `IDLE_MAX` | 25 / 20 / 3 | idle penalty: after 25 s without finishing a quest step (`S.sinceStep`), the drain grows by ×1 every 20 s, up to ×3. Standing idle loses the day in about 2 min |
| `FAIL_HIT` / `DONE_BONUS` | 18 / 11 | mood lost on a fail / refill on a finish. The refill scales with the room left: `DONE_BONUS × (100 − mood) / 50` (22 at mood 0, 11 at 50, ~2 at 90), so a fast player never sits at a full bar and a low bar recovers |
| `EM_GAP_EARLY` / `EM_GAP_LATE` | [42, 62] / [24, 36] | in-game minutes between emergencies at 09:00 / at 18:00 |
| `HANDS` | 3 | items Maike can carry |

Emergency timers were cut to 85% in playtest 4.

**Balance check (bot simulation)**: `tools/balance-sim.js` (paste into the console, run `runAll()`). A scripted player handles one quest at a time, spending `HANDS_ON` seconds × speed on each, plus an idle player. Real players are much faster than the bot (they handle several quests on one walk), so the bot's speeds read low. Playtest 8 tuning, with the warm-up (10 days each):
- very quick (0.5×): always wins, mood ending ~70–80 with dips to ~55. Roughly how the person testing it plays;
- quick (0.62×): always wins, mood ending ~50–70 with dips to ~20–50;
- steady (0.75×): wins about 7 in 10, often scraping by;
- average (1×): loses;
- idle: loses after about 170 s (only the posters are open during the warm-up).
Testing tip: the local server lets the browser cache the scripts, so after editing, run `await fetch('/game.js', {cache: 'reload'})` before reloading the page, and check `CFG` holds the new values.
The bot has a hard cliff (once it can't keep up, fails snowball), so trust playtests over it near the edge.
Re-run it after any tuning change (the snippet pattern is in the regression check above).

Playtest 1 found it too fast and got the queue. Playtest 2 found quest spacing good but the game too easy, so the drain went up. Mood states (Thrilled, Productive, Cranky, Depressed) are in `MOOD_STATES`.

## Deploy
- GitHub: `Shricky-Tick/maike-saves-the-day` (private).
- Vercel: import the repo, Framework "Other", no build command, output = repo root. `.vercelignore` limits the deploy to `index.html`, `audio.js`, `game.js`, `sprites.js` and `tiles.js`.
- Then make a QR code for the URL.
- Commit messages end with the `Co-Authored-By` line the session asks for. Don't push unless asked.
