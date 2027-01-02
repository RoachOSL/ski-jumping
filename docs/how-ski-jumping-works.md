# How ski jumping works

What research says about real ski jumping, and what it means for the game. The source of each number used in the code is in [physics-sources.md](physics-sources.md). Notes under "For the game" are conclusions or ideas, and the code does not have to follow all of them yet.

## The phases of a jump

| Phase        | What matters                             | Values for a large hill                                                                     |
| ------------ | ---------------------------------------- | ------------------------------------------------------------------------------------------- |
| Inrun        | gate, friction, air drag, crouch         | about 26 m/s (93 km/h) at the edge, about 80 km/h on a medium and 100 km/h on a flying hill |
| Take-off     | timing and power                         | the movement lasts 0.25–0.3 s, the peak force is about 1,200 N                              |
| Early flight | reaching the position without extra drag | lift to drag about 0.7 at first and 1.2 after the first second                              |
| Flight       | angles of the body and the skis, wind    | lift about 430 N and drag about 360 N near the landing                                      |
| Landing      | the moment when it starts, the telemark  | starts 0.4 s before the contact at about 32 m/s, the impact is 1.5–3 times the body mass    |

The position 17 m after the take-off explains 84 % of the distance. The inrun speed together with the knee angle explains 51.4 % on an HS 106 hill. Source: [Funato and Sakurai, 2026](https://doi.org/10.3389/fspor.2026.1784281).

**For the game:** the first second after the edge decides most, so the controls have to be the most precise there.

## The model of the flight

The jumper is a point with mass that moves in a vertical plane. Two air forces and gravity act on it.

```
airVelocity  = velocity − wind
drag         = ½ · airDensity · dragArea(position) · airSpeed²    against airVelocity
lift         = ½ · airDensity · liftArea(position) · airSpeed²    perpendicular to airVelocity
acceleration = (drag + lift) / mass + gravity
```

Research uses the same model, with areas measured in a wind tunnel. A physics engine is not needed. It would add a second source of truth and make the result harder to repeat.

## The position in flight

A flat position pays off early and costs length late. Right after the edge the speed is almost horizontal, so low drag keeps it. Later the jumper falls steeply, and then lift and even drag hold them up.

| Time after the edge | Best angle of the skis to the air | Lift coefficient | Drag coefficient |
| ------------------- | --------------------------------- | ---------------- | ---------------- |
| 0.5–0.7 s           | about 18°                         | 0.53             | 0.29–0.41        |
| 1.5 s               | about 30°                         | 0.61             | 0.39             |
| 2–2.2 s             | about 33°                         | 0.67–0.78        | 0.50–0.57        |
| 3 s                 | about 38°                         | not read         | not read         |
| from 3.5–4 s        | up to 45°                         | 0.72–0.82        | 0.65–0.69        |

The angles are read from a graph of a calculated optimum for a flying hill ([Jung, Staat, Müller, 2014](https://congress.cimne.com/iacm-eccomas2014/admin/files/filePaper/p584.pdf)). The coefficients come from two jumps on an HS 140 hill ([Virmavirta and Kivekäs, 2022](https://jyx.jyu.fi/jyx/Record/jyx_123456789_80866)).

- **Too flat gives little lift.** A single ski at 10° has a lift to drag ratio of 3.4 and a lift of only 0.19. At 28° the ratio is 1.6 and the lift 0.80 ([Cao and others, 2022](https://pmc.ncbi.nlm.nih.gov/articles/PMC9495398/)).
- **The best ratio is unstable.** Positions with a high lift to drag ratio lack stability. Lift is largest at about 40°, close to the stall ([Akashi and others, 2016](https://ojs.ub.uni-konstanz.de/cpa/article/view/6858/6155)).

## Styles of jumpers

There is no single best position. The two jumps in the table above were both 133 m long, one with low drag early and the other with more drag early and more lift late. The authors of the calculated optimum also found several ways to comparable lengths.

- **Speed or height:** on an HS 140 hill a World Cup jumper who kept the horizontal speed reached 101.2 m, and a jumper from a lower series who slowed the fall reached 99.8 m. The study had only three jumpers ([Jølstad and others, 2023](https://pmc.ncbi.nlm.nih.gov/articles/PMC10728078/)).
- **Kobayashi, Beijing 2022:** he stretches first, which costs drag for a moment. Then he reaches a good lift to drag ratio earlier than others and keeps it. Late in the flight his angle grows steadily, at a higher risk of a stall. The authors of the simulation call the differences individual and no position better than another ([JST](https://sj.jst.go.jp/stories/2022/s0325-01p.html)).
- **Janda and Funaki:** the "flat flight", with the trunk far forward and the head below the ski tips ([skijumping.pl, 2007](https://www.skijumping.pl/wiadomosci/7118/skoki-narciarskie-8211-jak-to-dziala---czyli-jak-to-mozliwe-ze-oni-tak-daleko-skacza---cz3-ostatnia/)).
- **Morgenstern:** the "wing", with the body arched above the skis and the hips raised (the same article).
- **Stoch, Vikersund 2016:** after a too aggressive take-off he had "zero height, but speed", kept the low arc and reached 185 m ([interview](https://www.skijumping.pl/wiadomosci/21001/Kamil-Stoch-Chodzi-o-udane-skoki/)).

No measured angles were found for Małysz, Ammann, Schmitt and Stoch.

## Wind

A headwind makes the jump longer and a tailwind shorter. The numbers are for a wind that blows through the whole flight on an HS 140 hill ([Virmavirta and Kivekäs, 2022](https://jyx.jyu.fi/jyx/Record/jyx_123456789_80866)).

| Wind along the hill | −2 m/s  | −1 m/s  | 0     | +1 m/s  | +2 m/s  |
| ------------------- | ------- | ------- | ----- | ------- | ------- |
| Length              | 117.1 m | 125.6 m | 133 m | 139.4 m | 144.7 m |

- The wind matters most in the middle of the flight, at 50–70 % of the distance.
- A headwind only in the first 30 m helps a jumper with low drag and slightly harms one with high drag.
- The best angle is smaller in a headwind and larger in a tailwind ([Jung, Müller, Staat, 2019](https://lida.sport-iat.de/dsv-ssnk/Record/4054363?lng=en), only the abstract was read).

## Weight, take-off and length

Best position in the wind tunnel: skis at 27.1 ± 3.0° to the air, legs 41.8°, trunk 21.7°, arms 22.7°, V angle 26.8°. Lift to drag is 1.25 ± 0.11 at 29–30 m/s. The jumpers weighed 62.4 ± 6.1 kg and their equipment 14.9 ± 1.3 kg. They were 175 cm tall with skis of 255 cm.

Lengths on a K 90 hill at 84 km/h without wind, read from charts and therefore approximate:

| Take-off speed | 60 kg  | 65 kg | 70 kg | 75 kg  | 80 kg |
| -------------- | ------ | ----- | ----- | ------ | ----- |
| 2.6 m/s        | 93.5 m | 87 m  | 80 m  | 74 m   | 68 m  |
| 3.0 m/s        | 98.5 m | 94 m  | 90 m  | 84.5 m | 80 m  |

One kilogram costs about 1.3 m at the lower take-off speed. Source: [Luhtanen, wind tunnel and simulation for K 90](https://ojs.ub.uni-konstanz.de/cpa/article/view/2940/2787).

**For the game:** the effect of weight is strong, so all jumpers get a similar mass and differ in skill. "Lose weight" must not become a way to win.

## Snow friction and wax

- The friction coefficient is 0.005–0.035 in a review and 0.023–0.139 in a study of freestyle skiing. It is lowest around −3 °C and grows in colder snow and near 0 °C ([Frontiers](https://doi.org/10.3389/fmech.2021.728722), [arXiv 2212.08524](https://arxiv.org/abs/2212.08524)).
- The FIS norm uses 1° (about 0.017) for tracks of ice or ceramic and 3° (about 0.052) for tracks of snow.

**For the game:** each wax has a best temperature and gets worse away from it. Real tracks are iced, so the honest effect is a few metres at most.

## The hill

Source: [FIS Construction Norm 2018](https://assets.fis-ski.com/f/252177/5ba64e29f2/construction-norm-2018-2.pdf). Lengths are in metres and angles in degrees. `w` is the distance to the K point, and `HS = w / 0.9`.

| Class  | HS       | K        |
| ------ | -------- | -------- |
| Small  | up to 49 | up to 44 |
| Medium | 50–84    | 45–75    |
| Normal | 85–109   | 76–98    |
| Large  | 110–145  | 99–130   |
| Flying | from 185 | from 166 |

- **Inrun:** the straight part has 30–35°, at most 37°, and from 25° on hills under K 90. Then comes a curve that tightens gradually to the radius `r1`, and a straight table at an angle of `w / 30 + 7.4` (± 0.5). The force in the curve is at most 70 % above the weight. Gates have equal steps of at most 0.40 m in height, and number 1 is the lowest.
- **Landing slope:** height to length `h / n` is between `w / 800 + 0.400` and `w / 1000 + 0.480`. The knoll is a cubic curve from `β0 = βP / 6` to P. From P to L it is an arc of a circle, then a parabola to the flat. `βP = β + 0.5α − 2.5`, at most 37°. The force in the last curve is at most 1.8 g.
- **Outrun:** at least 45 m.
- **Judges' tower:** at 0.60–0.80 `w` along the hill and 0.25–0.50 `w` to the side. It is also a natural place for a television camera.
- **Wind and gate factors:** they come from a simulation. The norm takes one third of the length lost with a 3 m shorter inrun, and one third of the change at ±3 m/s, separately for headwind and tailwind. The game can calculate them for every invented hill.

The norm gives no example of the table length, the table height and the angle β.

**For the game:** a hill that breaks the norm is rejected, unless it is marked as a fantasy hill. Each hill needs an automatic trial jump, because a slope that is too flat ends every jump at the same place.

## Scoring

- A jump to the K point is worth 60 points, on flying hills 120. Each metre more or less changes it by the points in the table below, and the points for the distance never fall below zero. The length is measured to 0.5 m.
- Five judges give up to 20 points each. The highest and the lowest note are dropped.
- A headwind takes points away and a tailwind adds them. A lower gate adds points.

| K point of the hill (m) | Points for a metre |
| ----------------------- | ------------------ |
| 20–24                   | 4.8                |
| 25–29                   | 4.4                |
| 30–34                   | 4.0                |
| 35–39                   | 3.6                |
| 40–49                   | 3.2                |
| 50–59                   | 2.8                |
| 60–69                   | 2.4                |
| 70–79                   | 2.2                |
| 80–99                   | 2.0                |
| 100–134                 | 1.8                |
| 135–164                 | 1.6                |
| from 180 (ski flying)   | 1.2                |

The rules give no value for K 165–179, so the game rejects such a hill. Source: articles 432.2, 433.2, 433.3 and 454.4.4 of the [FIS competition rules](https://assets.fis-ski.com/f/252177/x/c67426c343/icr-ski-jumping-2024_e_clean.pdf) of October 2026.

**Markings on the landing slope** (articles 417.3 and 417.4 of the same rules):

- Lines across the slope every 5 m, from 10 m before P to the hill size (HS).
- Bands at both sides, each as long as the way from K to HS: blue ends at K, red goes from K to HS, and green ends at the fall line. Green therefore does not start at HS.
- HS has its own red marking, and the fall line crosses the outrun, usually at the end of the curve.
- World Cup competitions also show the "to beat" line, the length needed for the lead. The rules name no colour for the line at K.

**In the game** the K line is red, the HS line is red and dashed, and the lines every 5 m start at 60 m. Green is kept for the "to beat" line, so HS is red in the graph of a training jump too.

Each judge starts from 20 and deducts in steps of 0.5: at most 5 points for the flight, 5 for the landing and 7 for the outrun. Source: [FIS guidelines for judges](https://assets.fis-ski.com/f/252177/x/727b866905/judgingguidelines-2024-09-26.pdf) of 2024.

| Part    | Fault                         | Deduction                                    |
| ------- | ----------------------------- | -------------------------------------------- |
| Flight  | Position of the body and skis | 0.5–3                                        |
| Flight  | Balance                       | 0.5–1                                        |
| Flight  | Arms and legs                 | 0.5–1                                        |
| Flight  | Skis not in one plane         | 0.5–1                                        |
| Landing | Approach                      | 0.5–1.5                                      |
| Landing | Telemark                      | 0.5–1.5 for a weak one, 3 when there is none |
| Landing | Body out of balance           | 0.5–1.5                                      |
| Landing | Skis apart or not parallel    | 0.5–1                                        |
| Outrun  | Small faults                  | 0.5–1.5                                      |
| Outrun  | Clear faults                  | 2–2.5                                        |
| Outrun  | One hand on the snow          | 3                                            |
| Outrun  | Almost a fall                 | 4–5                                          |
| Outrun  | Fall                          | 7                                            |

**In the game** the marks come from the jump, and the limits are in `src/content/scoring.ts`:

- **Position:** nothing up to 1.5° from the best lean, then evenly up to 2.5 points at 14°. **Balance:** nothing up to 0.1 of the way to the end of the bar, then evenly up to 1 point at 0.5. Both errors are the root mean square from 0.6 s after the edge to the landing click, so a short large error costs more than the same error spread evenly.
- **Landing:** a telemark costs nothing, a telemark with a ski that slid away 1.5 points, two feet 3, and a hand on the snow 4.5, after a landing that was not quite ready or a telemark that was too hard. A fall costs 10 points, and the deduction for the outrun comes on top, as after every landing.
- **The outrun costs one point, or half a point in 30% of the jumps.** The approach to the landing and the outrun are not simulated, so chance decides, once for each jump, and all judges see the same outrun.
- **Each judge differs by chance:** 40% give the mark that the jump earned, 15% half a point more, 15% half a point less, 15% one point more and 15% one point less, but never more than 20. Two judges can be 2 points apart. The five judges of a competition come from five different countries, drawn from ten. The differences and the outrun are drawn from the seed of the jump, so the same jump always gets the same marks.

Measured on 2027-01-02 over 150 jumps in a steady light wind of 0.5 m/s, the middle 80% of the marks for a telemark are 18.5–20 for the perfect test player, 18–20 for the very good one and 17–19 for the average one. Landing on two feet, the average player gets 14–16. About every sixth mark for a telemark of the perfect or the very good player is a 20.

**Points for the wind in the game.** The wind along the hill is measured where the jumper flies, at seven places between 10% and 105% of the K point. The places count 10, 10, 20, 20, 15, 15 and 10%, and a place that the jumper did not reach does not count. Wind from the side gives no points. The average is multiplied by the metres that the wind gives in our simulation: 4.1 m for each 1 m/s from the front and 4.5 m from behind. Those metres are worth 1.8 points each, so 1 m/s from the front takes 7.4 points and 1 m/s from behind adds 8.1. The rates are in `src/content/scoring.ts`. The rivals have fixed results without wind points, and "To lead you need about" counts with the average wind of the day.

Measured on 2026-12-30 in version 13 with the very good test player, 60 jumps on each day: how much the wind changed the result, in points, as a median.

| Day                   | Without the points for the wind | With them |
| --------------------- | ------------------------------- | --------- |
| Almost calm           | 0.6                             | 0.1       |
| Light under the skis  | 4.3                             | 0.2       |
| Medium under the skis | 10.2                            | 0.4       |
| From behind           | 6.6                             | 0.2       |
| From the side         | 0.7                             | 0.3       |
| Changing              | 4.5                             | 0.9       |

## What our simulation does

Measured on 2026-12-28 on the K 120 hill (`SIMULATION_VERSION` 7), with a perfect inrun, take-off and landing. The jumper keeps the same distance from the best lean until the landing, and minus means flatter.

| Lean from the best | −10°    | −5°     | −3°     | 0°      | +3°     | +5°     | +10°    | +15°    |
| ------------------ | ------- | ------- | ------- | ------- | ------- | ------- | ------- | ------- |
| Headwind 2 m/s     | 133.2 m | 141.3 m | 145.4 m | 148.5 m | 141.2 m | 132.2 m | 117.1 m | 110.0 m |
| Calm               | 124.2 m | 133.2 m | 137.4 m | 140.4 m | 133.4 m | 125.1 m | 111.5 m | 105.6 m |
| Tailwind 2 m/s     | 115.5 m | 124.6 m | 128.4 m | 131.2 m | 124.9 m | 117.4 m | 105.5 m | 100.9 m |

The player cannot lean flatter than 20°, so −10° is reached only in the later part of the flight.

- **A small error costs little, the next degrees cost much:** in a calm 1° takes less than 1 m, 2° about 2–3 m and 3° about 3–7 m. Far from the best lean the loss grows slowly, so that a beginner still lands safely.
- **Too flat costs less than too upright:** 5° too flat takes about 7 m and 5° too upright about 15 m. Up to version 6 both took about 15 m, and a player who leaned a little too far lost the flight.
- **One position for the whole flight is not enough.** The best lean rises from 25° to 38°. The best single pull of the mouse gives about 134 m, and constant corrections 140 m. A test in `balance.test.ts` guards this difference.
- A lean that is 5° too flat only in the first second gives 139.4 m, still less than the best 140.4 m.
- **Take-off timing.** The game accepts a click from about 500 ms before the edge until 150 ms after it. Timing within 30 ms of the edge gives full strength for the current balance. A click 100 ms too early costs 3–7 m. Since version 17 the pull of the mouse counts from the click, or from the edge when the click is late, so a pull made in one movement with the click is not lost. Before, a full opening of the skis started 100 ms before the edge ended at 41% for the whole flight. A movement on the inrun before the click still does not count.
- **Ski position after take-off.** In version 12, the first 120 ms after the edge, or after the click when it comes later, are free of lean penalties. The penalty then builds up and takes full effect at 220 ms. The mouse moves the jumper only from the edge: a movement between the click and the edge does nothing.
- **The metres of the flight position in version 12.** The result compares the jump with a good player who starts to lean 200 ms after the edge and then keeps the best lean. That player leans at once, while a real one needs time to pull the mouse, so an earlier start can still lose about half a metre. A flight better than that of the good player shows 0 m, never a gain. Starting to lean 400 ms after the edge costs about 2–4 m, depending on how fast the mouse is pulled. The result says "reached too late" when the jumper is halfway to the best lean later than 420 ms after the edge, which is a loss of about 2 m or more.
- **Telemark in version 12.** The mouse has to move forward by about 52 pixels, quickly, around the landing click, 5% less than before. The movement counts only down to the upright position. In calm air the best position at the end of the flight leaves about 65 pixels for it, so a jumper who already flies too upright cannot make a telemark.
- **Zero is the best result for the technique.** The inrun, the take-off, the position, the balance and the landing show only lost metres. A click about 20 ms after the edge counts as perfect and could make the jump up to 0.6 m longer than a click exactly at the edge, which looked like a reward for being late. Only the wind can add metres.
- **Wind direction in version 10.** The part along the hill changes the speed of the air and the best lean. Wind across the hill pushes the jumper off balance and calls for a mouse correction in the opposite direction. Changing wind adds slow variation and shorter gusts in both directions. The wind moves while the jumper waits on the bar, and a recording keeps the time at which the jumper started so a replay gets the same wind.
- **The wind and the best lean in version 14.** Each m/s of headwind moves the best lean 2.5° flatter and each m/s of tailwind 2.5° more upright, about twice as much as before (1.2°), so the wind has to be flown and not only watched. The best lean stays between 22° and 39°: flatter would leave no room on the position gauge, and more upright none for the movement of a telemark. The direction is real, and the size is set by feel. Measured on 2026-12-30 over 80 jumps for each day, everything else perfect: the metres lost by a jumper who flies as if there were no wind, as a median and for the worst tenth.

  | Day                   | Version 13   | Version 14    |
  | --------------------- | ------------ | ------------- |
  | Medium under the skis | 2.2 m, 3.7 m | 8.7 m, 13.2 m |
  | Light under the skis  | 0.3 m, 0.8 m | 1.6 m, 3.8 m  |
  | From behind           | 0.3 m, 0.8 m | 1.2 m, 2.7 m  |
  | Changing              | 0.3 m, 1.1 m | 1.4 m, 4.4 m  |

  A jumper who follows the wind loses nothing compared with version 13, and one who follows it 0.25 s late loses 0.1–0.3 m. The training result shows the metres of the wind for a well flown jump, and names the wind when ignoring it explains at least 30% of the mistake in the position, unless the position was very good. It judges the average wind of the flight, so it stays silent when the wind turned around in the air.

- **Wind days in version 13.** A day has one average speed, one average direction and one side, drawn when the day is chosen. They stay for every jump until another day is chosen, and only the gusts differ. The changes around the average are small, except on the changing day, where the wind can turn around during one jump; the numbers are in `src/content/wind.ts`. The whole wind never passes 3 m/s. A wind from the front or from behind is 10–25° off the line of the hill, so on average it pushes a little to one side. In a weak wind the gusts can turn that side for a moment.
- **The wind of a competition** is drawn once and stays for all its jumps. It changes smoothly from one jumper to the next, who starts 3 seconds of wind later. The wind also goes on while the player waits on the bar. The free jump draws its wind the same way each time the player enters it. The changing day comes in 40% of the competitions, almost calm, light and from behind in 15% each, medium and from the side in 7.5% each. The numbers are in `src/content/competitionWind.ts`.
- **Lengths on the wind days,** measured on 2026-12-30 in version 14, 250 jumps for each, a new wind of that day in every jump:

  | Day                   | Median of the average player | Median of the very good player | Median and longest of the perfect player |
  | --------------------- | ---------------------------- | ------------------------------ | ---------------------------------------- |
  | No wind               | 117 m                        | 135.5 m                        | 139.5 m, 139.5 m                         |
  | Almost calm           | 117 m                        | 135.5 m                        | 140 m, 141 m                             |
  | Light under the skis  | 119 m                        | 137.5 m                        | 142 m, 143.5 m                           |
  | Medium under the skis | 122.5 m                      | 140.5 m                        | 145 m, 147.5 m                           |
  | From behind           | 113.5 m                      | 131.5 m                        | 136 m, 139 m                             |
  | From the side         | 116 m                        | 135 m                          | 139.5 m, 141 m                           |
  | Changing              | 116.5 m                      | 133.5 m                        | 139 m, 147 m                             |

- **The wind turns less often** since version 18, on every day, because its turns felt too frequent. The slow variation is a third slower, and the gusts are weaker on all days but the medium one. Measured on 2027-01-01 over 1500 winds, the direction turns in 10 seconds by about 150° in total on the changing day (245° in version 17), 265° on the almost calm day (500°) and 60–75° on the others (70–105°). On the changing day the wind passes from the front to the back or the other way 0.8 times instead of 1.4. The median lengths of the test players changed by at most 1 m.

- **The risk of a telemark in version 16** grows with the length and with the shaking of the jumper at the moment of the landing. A steady jumper makes a clean telemark up to an impact of 8.8 m/s, at about 148 m. The further the balance is from the middle, the lower the limit, down to 7.2 m/s at 0.3 of the way to the end of the bar. Up to 0.4 m/s above the limit one ski slides away, and above that the jumper supports themselves with a hand on the snow. Only a jumper whose balance is further than 0.6 of the way to the end of the bar falls instead of using the hand. There is no luck in it. In version 15 every telemark above the limit was a fall, which was too strict for a player with a good balance. An impact above 9.4 m/s is still a fall, also on two feet. Measured on 2026-12-30 over 3600 jumps on all wind days, for the shaking of the test players and for three times as much:

  | Length      | Test players: ski slides, hand, fall | Three times as shaky: ski slides, hand, fall |
  | ----------- | ------------------------------------ | -------------------------------------------- |
  | below 134 m | 0%, 0%, 0%                           | 1%, 0%, 0.2%                                 |
  | 134–136.5 m | 0%, 0%, 0%                           | 7%, 1%, 0.8%                                 |
  | 137–139.5 m | 0%, 0%, 0%                           | 8%, 4%, 0.9%                                 |
  | 140–142.5 m | 1%, 0%, 0%                           | 13%, 9%, 0.6%                                |
  | 143–145.5 m | 4%, 1%, 0%                           | 32%, 12%, 0%                                 |
  | 146–148.5 m | 30%, 2%, 0%                          | 43%, 38%, 0%                                 |

  Two feet cost 3 points from each judge, a ski that slides away 1.5 and a hand on the snow 4.5, so two feet are the better choice only when the hand is likely. The careful test players still choose two feet whenever they expect that the telemark would not be clean. They expect the balance to move further while they land, by 0.12 (very good) or 0.06 (perfect).

- **The mistakes of the rivals** are drawn before each jump, separately for the take-off, the flight, the balance and the landing. Each rival has own chances for a perfect, good, average and weak part, and the grade decides only how large the mistake is. At the take-off a perfect click gives the full push, a good one at least 90% of it, an average one 70–90% and a weak one less than 70%. The simulation counts a click in steps of 1/240 s, so a click close to a limit can give up to 4 percentage points more than its grade says, but never less. Nobody has a perfect take-off in more than 40% of the jumps. Measured on 2027-01-02 in version 18 over 320 competitions of 50 jumpers with the average test player and 161 with the very good one:

  | Who                                      | Wins  | Podium | In the second round |
  | ---------------------------------------- | ----- | ------ | ------------------- |
  | The favourite, against an average player | 23%   | 50%    | 93%                 |
  | The second to the fifth rival            | 6–12% | 15–30% | 77–87%              |
  | The weakest rival                        | 0%    | 0%     | 34%                 |
  | An average player                        | 0%    | 0%     | 31%                 |
  | A very good player                       | 34%   | 68%    | 99%                 |

  The shares are exact to about 6 percentage points, and those of the very good player to about 7.

- **Close to reality:** the best lean rises during the flight and is smaller in a headwind. The effect of the wind has a similar size, between 8 and 10 m for 2 m/s here and 12 to 16 m in the study.
- **Different from reality:** the loss around the best lean is steeper than measured, on purpose, because the flight has to need constant attention. A flatter position never lowers the drag below that of the best lean, so it never pays off, not even in the first second. The best lean is also one curve for everybody, without styles.

The lean in the game is not exactly the angle of the skis to the air, so the degrees cannot be copied from research.
