# Where the numbers of the physics come from

The numbers are in `src/content/tuning.ts`, `src/content/hill.ts` and `src/content/scoring.ts`. This page names the source of those that have one. All others are our own estimates and first guesses, and may be changed freely while tuning the game.

## Sources

1. [FIS Construction Norm 2018](https://assets.fis-ski.com/f/252177/5ba64e29f2/construction-norm-2018-2.pdf): how real hills are built.
2. [Luhtanen, wind tunnel and simulation for K 90](https://ojs.ub.uni-konstanz.de/cpa/article/view/2940/2787): measured flight positions and air forces.
3. [Funato and Sakurai, 2026](https://doi.org/10.3389/fspor.2026.1784281): a review of the research on ski jumping.
4. [FIS guidelines for judges, 2024](https://assets.fis-ski.com/f/252177/x/727b866905/judgingguidelines-2024-09-26.pdf): how the marks are given.
5. [FIS competition rules, Book III Ski Jumping, October 2026](https://assets.fis-ski.com/f/252177/x/c67426c343/icr-ski-jumping-2024_e_clean.pdf): the points for the distance and the markings on the slope.

## Flight and inrun

| Value                  | In the game | In the source                                                                         |
| ---------------------- | ----------- | ------------------------------------------------------------------------------------- |
| `inrunFriction`        | 0.0175      | 1° for iced tracks (1)                                                                |
| `bestTakeOffSpeed`     | 3.3 m/s     | simulated with 2.6 and 3.0 m/s (2); raised to make a good take-off visible            |
| `bestLiftArea`         | 0.855 m²    | about 0.7 m², calculated from 430 N at 32 m/s (3); raised to reach the wanted lengths |
| `bestDragArea`         | 0.64 m²     | gives a lift to drag of 1.36; measured 1.25 ± 0.11 (2)                                |
| `earlyBestLeanDegrees` | 25°         | skis at 27.1 ± 3.0° to the air (2)                                                    |
| `landingTime`          | 0.4 s       | the landing starts 0.4 s before the contact (3)                                       |

## Hill

| Value               | In the game | In the source                                    |
| ------------------- | ----------- | ------------------------------------------------ |
| `kPoint`            | 120 m       | a large hill has K 99–130 (1)                    |
| `heightToLength`    | 0.575       | between K / 800 + 0.400 and K / 1000 + 0.480 (1) |
| `inrunAngleDegrees` | 35°         | at most 37° (1)                                  |
| `outrunLength`      | 120 m       | at least 45 m (1)                                |

## Points and judges' marks

`DISTANCE_SCORING` holds `kPointPoints` and `pointsPerMetre` for every size of hill, from articles 433.2 and 454.4.4 of the rules (5); our K 120 hill gets 60 and 1.8. `countedMarks` (3) is an official rule as well, but no link to its source is recorded yet. All of them are described in `how-ski-jumping-works.md`, "Scoring". `metresPerWindSpeed` (4.1 m from the front, 4.5 m from behind) is measured in our own simulation, because the wind has to be worth what it gives in this game. `windMeasurements`, the seven places and their weights, follow the real wind compensation; no link to their source is recorded yet either.

| Value                             | In the game | In the source                                                |
| --------------------------------- | ----------- | ------------------------------------------------------------ |
| `highestMark`                     | 20          | 20 (4)                                                       |
| `markStep`                        | 0.5         | 0.5 (4)                                                      |
| `positionErrorDegrees.mostPoints` | 2.5         | 0.5–3 for the position (4)                                   |
| `balanceError.mostPoints`         | 1           | 0.5–1 for the balance (4)                                    |
| `landingPoints['sliding-ski']`    | 1.5         | 0.5–1.5 for a weak telemark (4)                              |
| `landingPoints['two-feet']`       | 3           | 3 without a telemark (4)                                     |
| `landingPoints.touch`             | 4.5         | at most 5 for the landing (4)                                |
| `landingPoints.fall`              | 10          | 7 for a fall in the outrun and at most 5 for the landing (4) |
