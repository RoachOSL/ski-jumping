# Where the numbers of the physics come from

The numbers are in `src/content/tuning.ts` and `src/content/hill.ts`. This page names the source of those that have one. All others are our own estimates and first guesses, and may be changed freely while tuning the game.

## Sources

1. [FIS Construction Norm 2018](https://assets.fis-ski.com/f/252177/5ba64e29f2/construction-norm-2018-2.pdf): how real hills are built.
2. [Luhtanen, wind tunnel and simulation for K 90](https://ojs.ub.uni-konstanz.de/cpa/article/view/2940/2787): measured flight positions and air forces.
3. [Funato and Sakurai, 2026](https://doi.org/10.3389/fspor.2026.1784281): a review of the research on ski jumping.

## Flight and inrun

| Value                  | In the game | In the source                                                                         |
| ---------------------- | ----------- | ------------------------------------------------------------------------------------- |
| `inrunFriction`        | 0.0175      | 1° for iced tracks (1)                                                                |
| `bestTakeOffSpeed`     | 3.3 m/s     | simulated with 2.6 and 3.0 m/s (2); raised to make a good take-off visible            |
| `bestLiftArea`         | 0.858 m²    | about 0.7 m², calculated from 430 N at 32 m/s (3); raised to reach the wanted lengths |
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
