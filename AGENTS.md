# Ski jumping

A single-player ski jumping game in the browser: one jumper's way from junior to champion, seen from behind the jumper's back, with a realistic look. All names are invented.

**Status: planning. There is no code yet, and none is written until the user says so.** The stages and the user's decisions are in `D:/Projekty/agent-kit/plans/ski-jumping/long-term-plan.md`; read it before any work here. The sources and formulas are in `game-dev-research.md` next to it.

## Stack file

The files are in `D:/Projekty/agent-kit`.

- `rules/domains/game.md`, and `rules/domains/frontend.md` for the menus
- `rules/stacks/frontend/react-ts.md`, then `rules/stacks/game/threejs.md`

## Versions

Three.js with the WebGL renderer, TypeScript, Vite, and React for the menus only. The exact versions, the package manager settings and the commands are not chosen yet. Write them here when the project is set up.

## Decisions that change the code

- **One application with folders, as in `threejs.md` (Structure), not packages.** `simulation` becomes a package when a second program needs it.
- **No backend, accounts or network calls.** Multiplayer is decided after the single-player game is released.
- **Saved games are read and written in one place**, because a desktop version may later store them in files. The save holds a list of jumpers, with one entry for now.
- **Own shaders are few and in one folder in `render`**, because they would have to be rewritten for WebGPU. Both renderers are compared at the end of stage 2.
- **Camera distance, height, angle and smoothing are values in one settings file** and can be changed while the game runs. The user chooses the final ones by playing.
- **A new player reaches the first jump without any settings**, and the jump screen has no control that can break the hill.
- **Easy to play, hard to master.** After every change of the physics or the controls, the test players must still jump the lengths given in the plan; a player who knows only the basics flies about 90 m on the K 120 hill, never 120 m.
- **Every number of the simulation has a mark:** confirmed by a source, estimated, or a first guess.
- **After the user has changed a `.blend` file by hand, that file is the source.** A script must not overwrite it.
- The interface exists in Polish and English.

## Overrides

- **Override of `domains/frontend.md` (every screen works from 320 px):** the play view supports computers only, from 1280 × 720, played with a mouse; the keyboard comes later. On a smaller screen it shows a message instead of the game. The menus follow the original rule.

## Performance

- **Target on the user's PC (RTX 5070, Ryzen 7 5700X3D) at 1920 × 1080:** 60 frames a second, with the slowest 1 % of frames under 16.7 ms. A weaker laptop reaches 60 with reduced quality; which one is unknown — ask.
- Measure after each larger visual feature, with nothing else using the graphics card.
- Asset limits: not set yet. Set them before the first model or texture is added in stage 2.

## Licences

- **Each borrowed texture, model, sound, font or piece of code gets an entry in `ATTRIBUTIONS.md` on the day it is added.** Which licences are allowed, and the audit required before the game is shown to anybody, are in the plan, "Licences and authors".
- **Do not copy, download or depend on Extreme Ski Jumping.** The user allows only ideas from its documents.
- `LICENSE` reserves all rights for our own code and assets. Borrowed ones keep their own licences. The user decides again before the game is released.
