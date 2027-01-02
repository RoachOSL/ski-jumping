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

The files are in `D:/Projekty/agent-kit/rules`: `domains/game.md` (main), `domains/frontend.md`, `domains/visual-design.md`, then `stacks/frontend/react-ts.md` and `stacks/game/threejs.md`. Read those of your task (`rules/general.md` §12, Reading by task), and those of every line that a larger task touches:

- **Every change of code:** `react-ts.md`, the sections Automatic checks, TypeScript, Testing, Conventions, and Tool behaviour without TanStack Query and Kubb.
- **Physics, wind, points, controls** (`src/simulation`, `src/content`, `src/input`): `game.md`; here `docs/how-ski-jumping-works.md`, and `docs/physics-sources.md` when a number changes.
- **Competition and rivals** (`src/competition`, `rivals.ts`, `rivalMistakes.ts`): `game.md`; here `docs/screens-and-competition.md`.
- **Scene, camera, models, sound, loop** (`src/render`, `src/game.ts`): `game.md`, `threejs.md`, and `visual-design.md` for what is drawn; here `docs/screens-and-competition.md` for the lines on the slope and the order of the jumps.
- **Menus, panels, gauges, texts** (`src/ui`): `frontend.md` without Generated API contracts and Permissions, `visual-design.md`, all of `react-ts.md` except Routing and permissions, and the sections Feel, Accessibility and sound of `game.md`; here `docs/screens-and-competition.md`.
- **Browser tests** (`e2e`): `frontend.md`, Testing; here `docs/screens-and-competition.md` for what the screens should do.

## Versions

TypeScript 6.0 (strict), Three.js 0.187 with the WebGL renderer, React 19 for the menus only, React Hook Form 7 with Zod 4 for forms, Vite 8, Vitest 5, Playwright 1.66 with the installed Edge, Node 26 (`.nvmrc`). The exact versions are pinned in `package.json`.

## Layout

- `src/shared` holds plain TypeScript that every part of the game uses: `exactMath.ts`, `random.ts` and `seedOffsets.ts`. It imports nothing else of the game. Code lies in the lowest folder that covers everybody who uses it, so what only the menus share is in `src/ui/shared`, divided into `components`, `hooks` and `utils`.
- `src/simulation` calculates the jump without Three.js, React or the browser. It has the folders `jump`, `wind` and `scoring` (the judges and the points). In `jump`, `jump.ts` is the jump itself, `explainJump.ts` replays the recorded commands with one part made perfect at a time, `computerPlayer.ts` plays a jump without a person, `testPlayers.ts` holds the skills of the players used in tests, and `balance.ts` holds the lengths those players must reach, for the tests and `npm run simulate` alike.
- `src/competition` runs a competition: who jumps when, the jumps of the rivals, the wind and the judges that all share, and the ranking. It joins `content` with `simulation` and shows nothing. `competitionBalance.ts` plays whole competitions to measure who wins, for the tests and `npm run simulate`.
- `src/content` holds the data: the hill, the wind, every number of the simulation (`tuning.ts`), the camera and the controls.
- `src/render`, `src/input` and `src/ui` are the scene, the mouse and the menus. `src/game.ts` joins them and owns the loop. The folders inside `src/ui` are described in `docs/screens-and-competition.md`.
- `src/test` holds the helpers that only tests use: example objects in `src/test/mothers` (an object goes there when a second file needs it, and a test overrides only what it is about), and helpers that do something, such as `playSeason`, in `src/test/utils`. Steps that several browser tests use are in `e2e/jumpSteps.ts`.
- Shared formulas are in `src/shared/exactMath.ts` (`clamp`, `mix`, `shareBetween`, `vectorLength`, `DEGREE`) and `src/simulation/jump/speedIntoSlope.ts`. When a new formula appears twice, move it there and teach the rule `shared-helpers` to recognize it.
- **ESLint guards the structure and the size, so fix the code and never raise a limit:**
  - imports that break the borders between the folders, a feature of `src/ui` that imports another one, game code that imports from `src/test`, and a file in the wrong folder of `src/ui/shared` or `src/test`;
  - a folder with more than 15 code files, tests not counted; a function longer than 45 lines, or 70 in `src/ui` (named inner functions and blank lines do not count, so a `create…` function with many small steps passes);
  - a function of at least 4 lines that stands in two files, also under another name, and a second copy of a shared formula;
  - an unnamed number in a calculation (`x * 0.35`). Obvious numbers (`CLEAR_NUMBERS` in `eslint.config.js`), plain arguments such as the sizes of a box, the menus and the bit mixing in `src/shared/random.ts` need no name;
  - an object that a test writes out by hand although a mother returns its type. It reads the types from the mothers, so a new mother is covered by itself;
  - classes joined in a template literal instead of with `cn()` from `src/ui/shared/utils/cn.ts`, which only joins the texts and does not settle two classes that set the same property;
  - in the browser tests: browser code longer than 5 lines inside a test, a text searched for more than twice in one file, and `querySelector(…)?.`.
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
- Every random stream made from the same seed needs its own offset, and it stands in `SEED_OFFSETS` (`src/shared/seedOffsets.ts`). Two equal offsets give identical draws; a test compares only the ones in that object, so an offset written anywhere else is not checked.
- To try the game without a texture or a model, rename the files and not their folder: a running dev server watches the folder, and the rename is refused.

## Decisions that change the code

Those about the screens, the kinds of jumps and the rivals are in `docs/screens-and-competition.md`. Three of them are easy to break from elsewhere: athletes are compared by `id`, never by name; the round is never worked out from the number of jumps; and training help never appears in a free or a competition jump.

- **One application with folders, as in `threejs.md` (Structure), not packages.** `simulation` becomes a package when a second program needs it.
- **No backend, accounts or network calls.** Multiplayer is decided after the single-player game is released.
- **Saved games are read and written in one place**, because a desktop version may later store them in files. The save holds the player's own ski jumper, the list of people of the last competition and its size (`src/ui/app/modes/savedGame.ts`). The save carries `version`, and a change of its format raises it, converts the older versions and keeps a test with a save of each. What is read is checked field by field, and a wrong field gets its default and a warning in the console.
- **Own shaders are few and in one folder in `render`**, because they would have to be rewritten for WebGPU. Both renderers are compared at the end of stage 2.
- **Camera distance, height, angle and smoothing are values in one settings file** and can be changed while the game runs. The user chooses the final ones by playing.
- **Nothing in the jump happens for the player.** The skis open only as far as the player pulls the mouse; skis that open by themselves after the take-off were tried and rejected. This holds for every movement, the take-off and any other help.
- **The player reads plain words and metres,** never degrees or other numbers that say nothing to them.
- **Easy to play, hard to master.** After every change of the physics or the controls, the test players must still jump the lengths given in the plan; a player who knows only the basics flies about 90 m on the K 120 hill, never 120 m.
- **The `e2e/walkThrough….spec.ts` tests go through the whole game and press every button.** A new button that no walk presses makes them fail, so add a step for it. `checkScreen` of `e2e/walk.ts` also finds cut texts, covered buttons, and errors and warnings in the console; call it on every new screen.
- **`e2e/longestTexts.spec.ts` checks that the longest names and the widest numbers are not cut, in both languages.** Add a new panel with names or numbers to it.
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
