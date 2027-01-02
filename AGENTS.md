# Ski jumping

A single-player ski jumping game in the browser: one jumper's way from junior to champion, seen from behind the jumper's back, with a realistic look. All names are invented.

**Status: the jump, the training and a competition against rivals are playable; the model of the jumper, snow, forest and sound (stage 2) are not started.** The stages and the user's decisions are in `D:/Projekty/agent-kit/plans/ski-jumping/long-term-plan.md`; read it before any work here. Research on building the game (engine, graphics, sound, similar games) is in `game-dev-research.md` next to it.

## Goals of the game

Check every new feature and every change of the feel against them.

1. **How a jump feels comes before full realism.**
2. **A casual player has fun from the first jumps,** without long training.
3. **Somebody who makes 1,000 jumps a week clearly sees that they are better,** and still has something to play for.
4. **Apart from that, the game is as realistic as possible.**
5. **Every choice shows its price before it is made,** and the game never helps or hinders in secret. Example: a tired jumper jumps worse, and the player knows it before the competition.
6. **When two goals collide, the user decides.**

## Stack file

The files are in `D:/Projekty/agent-kit`.

- `rules/domains/game.md`, `rules/domains/frontend.md` for the menus, and `rules/domains/visual-design.md` for everything drawn on the screen
- `rules/stacks/frontend/react-ts.md`, then `rules/stacks/game/threejs.md`

## Versions

TypeScript 6.0 (strict), Three.js 0.187 with the WebGL renderer, React 19 for the menus only, React Hook Form 7 with Zod 4 for forms, Vite 8, Vitest 5, Playwright 1.66 with the installed Edge, Node 26 (`.nvmrc`). The exact versions are pinned in `package.json`.

## Layout

- `src/shared` holds plain TypeScript that every part of the game uses: `exactMath.ts` and `random.ts`. It imports nothing else of the game, and ESLint reports it. Code lies in the lowest folder that covers everybody who uses it, so what only the menus share is in `src/ui/shared`.
- `src/simulation` calculates the jump without Three.js, React or the browser. It has the folders `jump`, `wind` and `scoring` (the judges and the points). In `jump`, `jump.ts` is the jump itself, `explainJump.ts` replays the recorded commands with one part made perfect at a time, `computerPlayer.ts` plays a jump without a person, `testPlayers.ts` holds the skills of the players used in tests, and `balance.ts` holds the lengths those players must reach, for the tests and `npm run simulate` alike.
- `src/competition` runs a competition: who jumps when, the jumps of the rivals, the wind and the judges that all share, and the ranking. It joins `content` with `simulation` and shows nothing. `competitionBalance.ts` plays whole competitions to measure who wins, for the tests and `npm run simulate`.
- `src/content` holds the data: the hill, the wind, every number of the simulation (`tuning.ts`), the camera and the controls.
- `src/render`, `src/input` and `src/ui` are the scene, the mouse and the menus. `src/game.ts` joins them and owns the loop. ESLint reports an import that breaks these borders.
- `src/test` holds the helpers that only tests use. `src/test/mothers` makes example objects (`aStanding({ place: 2 })`): a function with defaults, and a test overrides only what it is about, so the numbers that it checks stay visible in it. An object goes there when a second file needs it. `src/test/utils` holds helpers that do something, such as `playSeason`. ESLint reports a file in the wrong one, game code that imports from `src/test`, and an object that a test writes out by hand although a mother returns its type. It reads the types from the mothers, so a new mother is covered by itself.
- ESLint reports a function of at least 4 lines that stands in two files, also under another name. Keep one in the lowest folder that covers both files.
- `src/ui` has a folder for each part of the menus: `features/hud` (the gauges during the jump), `features/training` (the result of a training jump), `features/competition` and `features/settings`. `shared` holds what several of them use, and `app` joins them into the start screen and the game view. `features/competition` is divided by what the player sees: `setup` (the windows that ask for the own ski jumper and for the competition), `jump` (the panels before, during and after a jump), `tables` and `leaders` (the list of five, the same in all three kinds of jumps); what several of them use lies directly in it. `app` has `modes` (the kind of jump, the running competition and the saved choices), `jump` (the running game, the watched jumps, the best jumps and the lines) and `screens` (what covers the play view before, between and after the jumps). A feature never imports another feature, and ESLint reports it.
- `src/ui/shared` is divided by what a file is: `components`, `hooks` (`use….ts`) and `utils` (plain functions, one file for each, named after what it does). ESLint reports a file in the wrong one.
- ESLint reports a folder with more than 15 code files, tests not counted. Divide it by feature instead of raising the limit.
- ESLint reports a function longer than 45 lines, or 70 in `src/ui`. Named inner functions and blank lines do not count, so a `create…` function with many small steps passes. Split the function instead of raising the limit.
- ESLint reports an unnamed number in a calculation (`x * 0.35`). Obvious numbers (`CLEAR_NUMBERS` in `eslint.config.js`), plain arguments such as the sizes of a box, the menus and the bit mixing in `src/shared/random.ts` need no name.
- Classes of an element are joined with `cn()` from `src/ui/shared/utils/cn.ts`, never in a template literal; ESLint reports it. It only joins the texts and does not settle two classes that set the same property.
- In the browser tests ESLint reports browser code longer than 5 lines inside a test, a text searched for more than twice in one file, and `querySelector(…)?.`. Steps that several test files use are in `e2e/jumpSteps.ts`.
- Shared formulas are in `src/shared/exactMath.ts` (`clamp`, `mix`, `shareBetween`, `vectorLength`, `DEGREE`) and `src/simulation/jump/speedIntoSlope.ts`, and ESLint reports a second copy of them. When a new formula appears twice, move it there and teach the rule `shared-helpers` to recognize it.
- In `simulation` x points forward, y points up and the edge of the take-off is (0, 0). In the scene forward is −z.

## Commands

- `npm run dev` starts the game. Only there is a "Camera" panel, on the start screen, that changes the camera while the game runs.
- `npm run lint`, `npm run format:check`, `npm test`, `npm run build`; one test file: `npm test -- src/simulation/jump/jump.test.ts`
- `npm run simulate` lets the test players make thousands of jumps and prints the lengths and the places in whole competitions, also for each kind of wind day, in about two minutes.
- `npm run e2e` builds the game and plays it in Edge. On a workstation it draws with the graphics card in two browsers at once; in CI (`CI` is set) it draws with the processor in one, and the tests are divided among four jobs that run at once. The check "Browser tests", which a merge requires, passes only when all four parts pass. Do not raise the number of browsers or force the software renderer locally: four of them kept the processor at 100% for a minute.

## How to verify a change

- All of the commands above; CI runs the same ones.
- After a change of the physics or the controls compare `npm run simulate` with the lengths in the plan. The fixed recordings in `jump.test.ts` fail on every change of the calculation, but not on a change of the test players; update them only for an intended one, and raise `SIMULATION_VERSION` with it.
- After a visual change look at screenshots of the inrun, the flight and the landing. The browser tests do not judge the look.

## Traps

- Files in `simulation`, `content` and `scripts` import each other with a relative path and the `.ts` extension, because Node runs them directly.
- The browser tests only simulate the pointer lock, because a real one can take the cursor away from the person at the computer. Check the real lock by playing.
- The browser tests draw with the processor (`--use-angle=swiftshader`), at about 11 frames a second. They say nothing about performance.
- A fixed `Math.random` in a browser test chooses the order of the starts from all rivals of `src/content/rivals.ts`. When their number changes, work out the draws in `e2e/jumpSteps.ts` and in the specs again, and leave the expectations alone.
- `Math.sin` and similar functions may differ between browsers, so the simulation uses `exactMath.ts`.
- Every random stream made from the same seed needs its own offset (`…_SEED_OFFSET`). Two equal offsets give identical draws and nothing fails, so search for all of them before adding one.
- To try the game without a texture or a model, rename the files and not their folder: a running dev server watches the folder, and the rename is refused.

## Decisions that change the code

- **One application with folders, as in `threejs.md` (Structure), not packages.** `simulation` becomes a package when a second program needs it.
- **No backend, accounts or network calls.** Multiplayer is decided after the single-player game is released.
- **Saved games are read and written in one place**, because a desktop version may later store them in files. The save holds the player's own ski jumper, the list of people of the last competition and its size (`src/ui/app/modes/savedGame.ts`). The save carries `version`, and a change of its format raises it, converts the older versions and keeps a test with a save of each. What is read is checked field by field, and a wrong field gets its default and a warning in the console.
- **Own shaders are few and in one folder in `render`**, because they would have to be rewritten for WebGPU. Both renderers are compared at the end of stage 2.
- **Camera distance, height, angle and smoothing are values in one settings file** and can be changed while the game runs. The user chooses the final ones by playing.
- **A new player answers one question before the first jump: who their ski jumper is.** The window is filled in already, so Enter or Escape is enough. After an answer the game never asks again, and the button in the bottom right corner changes it. There are no other settings before the first jump, and the jump screen has no control that can break the hill.
- **Nothing in the jump happens for the player.** The skis open only as far as the player pulls the mouse; skis that open by themselves after the take-off were tried and rejected. This holds for every movement, the take-off and any other help.
- **The player reads plain words and metres,** never degrees or other numbers that say nothing to them.
- **Easy to play, hard to master.** After every change of the physics or the controls, the test players must still jump the lengths given in the plan; a player who knows only the basics flies about 90 m on the K 120 hill, never 120 m.
- **The gauge of the best flight position is shown only in training jumps.** In a normal jump it would make the game too easy. The mark of the last take-off click is a separate option, also only in training. A free jump and a competition jump have no hints and no training help.
- **The lines on the slope answer one question each.** In a competition only the green line is drawn: the length that whoever jumps next needs for the lead, the same number as in the bar. In training and in the free jump the blue line is the longest own jump and the green one the last own jump, also one that ended in a fall; when both are the same jump, only the blue one is drawn. The green line is thicker and both have a white edge, so that colour is not the only difference, and there is no line when any length is enough for the lead.
- **Everything on the screen is built from the shared elements in `src/ui/shared/components`:** `Button` (its variants hold every look of a button), `NextButton`, `ButtonGroup`, `OptionSwitch`, `Select`, `Slider`, `Panel`, `PanelTitle`, `HintPanel`, `GameDialog` (every window over the game), `WindowTitle`, `KeyCap` and `Tooltip`. The colours are names in `src/ui/styles.css`. A screen or a window has one main button in full blue and all others are light. Panels are opaque, with a black outline of 1 px and corners of 3 px. A hint, also the one at the bar, is a plain panel and never looks like a button.
- **The focus mark shows only after Tab moved the focus** (`useTabFocusMark.ts`). The browser's own rule also showed it after a click followed by any key, such as Shift. Do not add `focus-visible:` classes to single elements.
- **The ring of the speed shows the speed of the inrun only.** After the edge its number stays as it was there and the coloured parts fade, because the speed in the air tells the player nothing they can use. The green part is the speed of a faultless inrun (`bestEdgeSpeed` in `hill.ts`), and a test compares it with the simulation.
- **Only the speed and the wind have slanted numbers,** because they change during a jump. The green of the gauges means that the player hits the target, so the needle of the wind has its own green.
- **The `e2e/walkThrough….spec.ts` tests go through the whole game and press every button.** A new button that no walk presses makes them fail, so add a step for it. `checkScreen` of `e2e/walk.ts` also finds cut texts, covered buttons, and errors and warnings in the console; call it on every new screen.
- **`e2e/longestTexts.spec.ts` checks that the longest names and the widest numbers are not cut, in both languages.** Add a new panel with names or numbers to it.
- **There are three kinds of jumps.** Training has hints and its own wind setting. Until the first training jump ends, the hints also explain the shaking and the opening of the skis; the page forgets it when it is opened again. The free jump is one jump with marks, and the game starts with it. The own best jumps are ranked by points in the free jump and in training. A window before the competition asks for the names and the countries of one to four people, who take turns at one computer, 1 to 49 rivals and 1 to 4 rounds, with two rounds against 49 rivals as the default. A competition has at most 50 ski jumpers (`LARGEST_COMPETITION`), so each added person leaves room for one rival fewer. Every round after the first goes from the last place to the first, and only the best 30 of the round before start in it, with everybody who shares place 30 (`LAST_ADVANCING_PLACE` in `src/competition/competition.ts`). People can drop out like the rivals, and whoever drops out keeps their place below those who jumped. So rounds differ in length: never work out the round from the number of jumps. The player may have the name of a rival, so athletes are compared by their `id`, never by name, and people with the same name and country get a number after the name. The longest competition jump is the exception: it is kept for each person by name and country, because the `id` of a person is only their place on the list of one competition. A competition waits while the player trains, and the player can end it early, after a question, which leads to a free jump.
- **A paused jump can be started again only in training and in the free jump,** and it draws a new wind. In a competition a second try would be cheating, so its pause offers only the end of the competition. Escape does not resume a paused jump, because the browser captures the mouse again only after a click. The training wind "As in a competition" draws a new day after each finished jump, with the chances of a competition.
- **A watched jump of a rival is a replay of the commands that its counted result comes from.** The speed and the skipping change only how fast the same steps are made, so they never change a result. The own jump always runs at normal speed, and a watched jump never sets a record. Three seconds after the result of a rival the game goes on by itself, to the next rival, to the bar for the own jump or to the table of the round. The own jump still waits at the bar for a click, and a press right after any change of the jumper is ignored (`ignoreLateClicks.ts`), so that a late or double click on "Next" or on a skipping button does not start it. Skipping a jump leads straight to the next ski jumper, without the result; the result shows only after a watched jump.
- **The bar at the bottom is the same in all three kinds of jumps** (`JumperBar.tsx`): start number, name, country, the length needed for the lead and the place. A missing value is a dash. Only the bar says the length for the lead, not the list of the leaders. In a free jump and in training the place is that of the last jump on the own list, and it is a dash after a fall and after a jump too short for the list.
- **During the jump of a rival the bar is about that rival, and the buttons above it change the speed or skip.** The list of the best five stays on the screen until the result. The rival first sits on the bar for 2.5 seconds (`RIVAL_WAIT_ON_THE_BAR` in `src/game.ts`), divided by the speed of watching; the jump itself stands still meanwhile, so the wait changes neither the wind nor the result. The whole present table shows while Tab is held: during the jumps of the rivals, after a result and at the gate, but not during the own jump. There Tab does not move the focus; `Shift + Tab` still does. The tables highlight one row: the only person of the competition, or, when several people take turns, whoever is jumping or has just jumped, also a rival.
- **The rivals jump in the same simulation as the player,** with the same wind, judges and points. Each rival has chances in percent for a perfect, good, average and weak take-off, flight, balance and landing (`chances` in `src/content/rivals.ts`). Before each jump every part draws its grade and then a mistake from the range of that grade (`src/content/rivalMistakes.ts`), so only the size of the mistake is drawn and never the result. To make a rival stronger, weaker or different in style, change only their chances. A rival leans too far forward by the same amount through a whole jump, with small corrections; a new error every half second made the skis close and open in flight, which looked unnatural. After a change of the physics, the chances or the ranges, `npm run simulate` must still show a favourite who usually wins, but not always. The balance gauge is hidden during the jump of a rival, because its marker moves by itself and looks like the player's own cursor gone wild.
- **Everything learned about real ski jumping goes to `docs/how-ski-jumping-works.md`, with its source, so that nobody searches for it again:** physics, styles of jumpers, hills, rules and curiosities, and results measured with our simulation, with the date and the `SIMULATION_VERSION`. Look there before searching the web and before changing the flight, and update its last section when the version changes.
- **A change of `uprightLeanDegrees` or `flattestLeanDegrees` also changes the feel of the mouse, the telemark and the test players,** because the pull is a share of that range. Scale `pixelsForFullPull`, the `telemark…Share` values, the numbers in `testPlayers.ts`, the pulls in `computerPlayer.ts` and the `aimSpread` and the flight ranges in `src/content/rivalMistakes.ts` with it.
- **The numbers of the simulation are plain values.** Which of them come from a source is in `docs/physics-sources.md`; all others may be tuned freely. Change that page together with a number it names.
- **After the user has changed a `.blend` file by hand, that file is the source.** A script must not overwrite it.
- **The interface uses one font, Barlow Condensed, kept in `public/fonts/barlow-condensed` together with its licence `OFL.txt`.** The licence requires both to be shipped together, so never move or delete one without the other. Only the weights 600, 700 and 800 and the italic 800 exist, and the font has no arrow →. The distance boards on the slope are drawn on a canvas and still use the font of the system.
- The interface exists in Polish and English.

## Overrides

- **Override of `rules/general.md` §8 (no comments):** `src/content/tuning.ts` and `hill.ts` state their units once, at the top. A unit that differs is in the name (`…Degrees`, `…Share`). A single number gets a short comment only when its name cannot say what it does.
- **Override of `domains/frontend.md` (every screen works from 320 px):** the play view supports computers only, from 1280 × 720, played with a mouse; the keyboard comes later. On a smaller screen it shows a message instead of the game. The menus follow the original rule.

## Performance

- **Target on the user's PC (RTX 5070, Ryzen 7 5700X3D) at 1920 × 1080:** 60 frames a second, with the slowest 1 % of frames under 16.7 ms. A weaker laptop reaches 60 with reduced quality; which one is unknown — ask.
- Measure after each larger visual feature, with nothing else using the graphics card.
- Asset limits: not set yet. Set them before the first model or texture is added in stage 2.

## Licences

- **Each borrowed texture, model, sound, font or piece of code gets an entry in `ATTRIBUTIONS.md` on the day it is added.** Which licences are allowed, and the audit required before the game is shown to anybody, are in the plan, "Licences and authors".
- **Do not copy, download or depend on Extreme Ski Jumping.** The user allows only ideas from its documents.
- `LICENSE` reserves all rights for our own code and assets. Borrowed ones keep their own licences. The user decides again before the game is released.
