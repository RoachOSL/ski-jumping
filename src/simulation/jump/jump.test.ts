import { describe, expect, test } from 'vitest'
import { LARGE_HILL } from '../../content/hill.ts'
import { TUNING } from '../../content/tuning.ts'
import { CALM } from '../../content/wind.ts'
import { GUSTY_WIND, steadyHeadwind } from '../../test/winds.ts'
import { DEGREE, KILOMETRES_PER_HOUR } from '../../shared/exactMath.ts'
import { createHill } from './hill.ts'
import {
  createJump,
  leanLimits,
  LONGEST_JUMP_TIME,
  NO_COMMAND,
  STEP,
  type Command,
  type JumpResult,
  type JumpSetup,
  type Perfection,
} from './jump.ts'
import { playJump } from './computerPlayer.ts'
import { replayJump, TEST_PLAYERS } from './testPlayers.ts'

const hill = createHill(LARGE_HILL)
const ALL_PERFECT: Perfection = {
  inrun: true,
  takeOff: true,
  position: true,
  balance: true,
  landing: true,
}

function setupOf(changes: Partial<JumpSetup> = {}): JumpSetup {
  return { hill, tuning: TUNING, wind: CALM, seed: 1, ...changes }
}

function rideToKnownEdge() {
  const jump = createJump(setupOf({ perfect: { inrun: true } }))
  const { edgeTime } = playJump(jump.setup, TEST_PLAYERS.perfect).jump.state
  jump.advance({ ...NO_COMMAND, press: true })
  jump.advance(NO_COMMAND)
  return { jump, edgeTime }
}

function runToResult(
  setup: JumpSetup,
  commandAt: (time: number) => Command = () => NO_COMMAND,
): JumpResult {
  const jump = createJump(setup)
  jump.advance({ ...NO_COMMAND, press: true })
  while (!jump.state.result) {
    jump.advance(commandAt(jump.state.time))
  }
  return jump.state.result
}

describe('jump', () => {
  test('keeps the energy without friction and air', () => {
    const jump = createJump(
      setupOf({
        tuning: { ...TUNING, inrunFriction: 0, airDensity: 0 },
      }),
    )
    const drop = hill.inrun.heightAt(hill.inrun.startX)
    jump.advance({ ...NO_COMMAND, press: true })
    while (jump.state.phase === 'inrun') {
      jump.advance(NO_COMMAND)
    }
    const expected = Math.sqrt(2 * TUNING.gravity * drop)
    expect(Math.abs(jump.state.edgeSpeed - expected)).toBeLessThan(0.05)
  })

  test('reaches a real inrun speed', () => {
    const { state } = playJump(setupOf(), TEST_PLAYERS.perfect).jump

    expect(state.edgeSpeed * KILOMETRES_PER_HOUR).toBeGreaterThan(90)
    expect(state.edgeSpeed * KILOMETRES_PER_HOUR).toBeLessThan(97)
  })

  test('is exact enough with the chosen step', () => {
    const distance = runToResult(
      setupOf({ perfect: ALL_PERFECT }),
    ).exactDistance
    const finer = runToResult(
      setupOf({ perfect: ALL_PERFECT, step: STEP / 10 }),
    ).exactDistance

    expect(Math.abs(distance - finer)).toBeLessThan(0.1)
  })

  test('goes further with headwind and shorter with tailwind', () => {
    const [tailwind, calm, headwind] = [-2, 0, 2].map(
      (speed) =>
        runToResult(
          setupOf({ perfect: ALL_PERFECT, wind: steadyHeadwind(speed) }),
        ).exactDistance,
    )

    expect(calm).toBeGreaterThan(Number(tailwind) + 5)
    expect(headwind).toBeGreaterThan(Number(calm) + 5)
  })

  test('replays to exactly the same state', () => {
    const setup = setupOf({ wind: GUSTY_WIND, seed: 12 })
    const { jump, commands } = playJump(setup, TEST_PLAYERS.average)

    expect(replayJump(setup, commands).state).toEqual(jump.state)
  })

  test('a steady crosswind pushes the balance in its direction', () => {
    function balanceAfterTakeOff(crosswind: number, side: number) {
      const { state, advance } = createJump(
        setupOf({
          wind: { ...CALM, id: 'side', crosswind },
          tuning: { ...TUNING, calmFlightDriftShare: 0 },
          perfect: { inrun: true, takeOff: true },
        }),
      )
      advance({ ...NO_COMMAND, press: true })
      while (state.phase === 'inrun') advance(NO_COMMAND)
      while (state.time - state.edgeTime < 1) advance({ ...NO_COMMAND, side })
      return state.balance
    }

    const pushedRight = balanceAfterTakeOff(1.5, 0)
    expect(pushedRight).toBeGreaterThan(0.1)
    expect(balanceAfterTakeOff(-1.5, 0)).toBeCloseTo(-pushedRight)
    expect(Math.abs(balanceAfterTakeOff(1.5, -0.15))).toBeLessThan(pushedRight)
  })

  test('without a landing press ends with a fall', () => {
    expect(runToResult(setupOf()).landingStyle).toBe('fall')
  })

  test.each([
    { name: 'is clean without wind', wind: CALM, landingStyle: 'telemark' },
    {
      name: 'is not clean in a headwind that carries too far',
      wind: steadyHeadwind(2.5),
      landingStyle: 'touch',
    },
  ])('the telemark of the perfect player $name', ({ wind, landingStyle }) => {
    const { state } = playJump(setupOf({ wind }), {
      ...TEST_PLAYERS.perfect,
      avoidsHardTelemark: false,
    }).jump

    expect(state.result?.landingStyle).toBe(landingStyle)
  })

  test('the perfect player lands on two feet when a telemark would be too hard', () => {
    const { state } = playJump(
      setupOf({ wind: steadyHeadwind(2.5) }),
      TEST_PLAYERS.perfect,
    ).jump

    expect(state.result?.landingStyle).toBe('two-feet')
  })

  test.each([
    {
      name: 'in time',
      readyShare: 0.9,
      landingStyle: 'telemark',
      landingFault: null,
    },
    {
      name: 'a little late',
      readyShare: 0.5,
      landingStyle: 'touch',
      landingFault: 'late-landing',
    },
    {
      name: 'far too late',
      readyShare: 0.1,
      landingStyle: 'fall',
      landingFault: 'late-landing',
    },
  ])('a landing started $name ends as $landingStyle', (landing) => {
    const { state } = playJump(setupOf(), {
      ...TEST_PLAYERS.perfect,
      landingLead: landing.readyShare * TUNING.landingTime,
      landingSpread: 0,
    }).jump

    expect(state.result).toMatchObject({
      landingStyle: landing.landingStyle,
      landingFault: landing.landingFault,
    })
  })

  test('the ground can be too hard even for two feet', () => {
    const { state } = playJump(
      setupOf({
        wind: steadyHeadwind(2.5),
        tuning: { ...TUNING, hardestTwoFootImpactSpeed: 8.9 },
      }),
      TEST_PLAYERS.perfect,
    ).jump

    expect(state.result).toMatchObject({
      landingStyle: 'fall',
      landingFault: 'hard-landing',
    })
  })

  test('rewards a push close to the edge', () => {
    const edgeTime = playJump(setupOf(), TEST_PLAYERS.perfect).jump.state
      .edgeTime
    const [early, slightlyEarly, exact, late] = [-0.2, -0.05, 0, 0.2].map(
      (error) =>
        runToResult(
          setupOf({
            perfect: {
              inrun: true,
              position: true,
              balance: true,
              landing: true,
            },
          }),
          (time) => ({
            ...NO_COMMAND,
            press: Math.abs(time - edgeTime - error) < 0.02,
          }),
        ).exactDistance,
    )

    expect(exact).toBeGreaterThan(Number(slightlyEarly))
    expect(slightlyEarly).toBeGreaterThan(Number(early))
    expect(exact).toBeGreaterThan(Number(late))
  })

  describe('skis not kept straight on the inrun', () => {
    const rideWith = (side: number) => {
      const jump = createJump(
        setupOf({
          tuning: {
            ...TUNING,
            inrunDriftShare: 0,
            inrunTugChance: 0,
            inrunSlipSharePerSecond: 0,
          },
          perfect: {
            takeOff: true,
            position: true,
            balance: true,
            landing: true,
          },
        }),
      )
      jump.advance({ ...NO_COMMAND, press: true })
      while (!jump.state.result) {
        jump.advance({ ...NO_COMMAND, side })
      }
      return jump.state
    }
    const straight = rideWith(0)
    const speedLostWith = (side: number) =>
      (straight.edgeSpeed - rideWith(side).edgeSpeed) * KILOMETRES_PER_HOUR

    test('cost nothing inside the bright field', () => {
      expect(speedLostWith(TUNING.inrunFreeBalanceShare)).toBe(0)
      expect(speedLostWith(-TUNING.inrunFreeBalanceShare)).toBe(0)
    })

    test('cost more speed the further they are from the field', () => {
      const lossNear = speedLostWith(0.25)
      const lossFurther = speedLostWith(0.5)
      const lossFar = speedLostWith(1)

      expect(lossNear).toBeGreaterThan(0.5)
      expect(lossFurther).toBeGreaterThan(lossNear * 3)
      expect(lossFar).toBeGreaterThan(lossFurther * 1.8)
    })

    test('shorten the jump', () => {
      expect(straight.result?.distance).toBeGreaterThan(
        Number(rideWith(0.35).result?.distance) + 12,
      )
    })
  })

  test('the inrun tugs only in some jumps, at a random moment and gently', () => {
    const rides = Array.from({ length: 200 }, (_, index) => {
      const jump = createJump(
        setupOf({
          seed: index + 1,
          tuning: { ...TUNING, inrunDriftShare: 0, inrunSlipSharePerSecond: 0 },
        }),
      )
      jump.advance({ ...NO_COMMAND, press: true })
      let strongest = 0
      let moment = 0
      while (jump.state.phase === 'inrun') {
        jump.advance(NO_COMMAND)
        if (Math.abs(jump.state.balance) > strongest) {
          strongest = Math.abs(jump.state.balance)
          moment = jump.state.time
        }
      }
      return { strongest, moment }
    })
    const calmRides = rides.filter(({ strongest }) => strongest === 0)
    const tuggedRides = rides.filter(({ strongest }) => strongest > 0.16)
    const earlyTugs = tuggedRides.filter(({ moment }) => moment < 3.2)
    const lateTugs = tuggedRides.filter(({ moment }) => moment > 3.8)

    expect(Math.max(...rides.map(({ strongest }) => strongest))).toBeLessThan(
      0.48,
    )
    expect(calmRides.length).toBeGreaterThan(rides.length * 0.25)
    expect(tuggedRides.length).toBeGreaterThan(rides.length * 0.55)
    expect(earlyTugs.length).toBeGreaterThan(tuggedRides.length * 0.2)
    expect(lateTugs.length).toBeGreaterThan(tuggedRides.length * 0.2)
  })

  test('keeping the skis straight on the inrun pays off', () => {
    const meanEdgeSpeed = (correctsInrun: boolean) => {
      const speeds = Array.from({ length: 60 }, (_, seed) => {
        const skill = { ...TEST_PLAYERS.average, correctsInrun }
        return playJump(setupOf({ seed }), skill).jump.state.edgeSpeed
      })
      const sum = speeds.reduce((total, speed) => total + speed, 0)
      return (sum / speeds.length) * KILOMETRES_PER_HOUR
    }

    expect(meanEdgeSpeed(true)).toBeGreaterThan(meanEdgeSpeed(false) + 0.3)
  })

  test('nothing tugs right after the start from the bar', () => {
    const balanceAfterStart = (seed: number, inrunTugChance: number) => {
      const jump = createJump(
        setupOf({ seed, tuning: { ...TUNING, inrunTugChance } }),
      )
      jump.advance({ ...NO_COMMAND, press: true })
      while (jump.state.time < 1.4) {
        jump.advance(NO_COMMAND)
      }
      return jump.state.balance
    }

    for (let seed = 1; seed <= 200; seed++) {
      expect(balanceAfterStart(seed, 1)).toBe(balanceAfterStart(seed, 0))
    }
  })

  test('the jumper follows the mouse at once after the take-off', () => {
    const jump = createJump(
      setupOf({ perfect: { inrun: true, takeOff: true } }),
    )
    jump.advance({ ...NO_COMMAND, press: true })
    while (jump.state.phase === 'inrun') {
      jump.advance(NO_COMMAND)
    }
    const { uprightLean, leanRange } = leanLimits(TUNING)
    const clickAndPull = { press: true, pull: 1, side: 0 }
    jump.advance({ ...clickAndPull, pull: 0 })
    const pullStart = jump.state.time
    while (jump.state.time < pullStart + 0.1) {
      jump.advance(clickAndPull)
    }

    expect(uprightLean - jump.state.lean).toBeGreaterThan(leanRange * 0.7)
  })

  test.each([
    { what: 'after an early click', clickAt: -0.2, pullAt: -0.1, counted: 0.8 },
    { what: 'before an early click', clickAt: -0.1, pullAt: -0.2, counted: 0 },
    { what: 'before a late click', clickAt: 0.1, pullAt: 0.05, counted: 0.8 },
    {
      what: 'on the inrun, click late',
      clickAt: 0.1,
      pullAt: -0.1,
      counted: 0,
    },
    {
      what: 'after the edge, no click',
      clickAt: 9,
      pullAt: 0.05,
      counted: 0.8,
    },
  ])(
    'the mouse pulled $what moves the jumper by $counted of a pull',
    ({ clickAt, pullAt, counted }) => {
      const { uprightLean, leanRange } = leanLimits(TUNING)
      const { jump, edgeTime } = rideToKnownEdge()
      while (jump.state.time < edgeTime + 1) {
        const sinceEdge = jump.state.time - edgeTime
        jump.advance({
          ...NO_COMMAND,
          press: sinceEdge > clickAt,
          pull: sinceEdge > pullAt ? 0.8 : 0,
        })
      }

      expect(jump.state.lean).toBeCloseTo(uprightLean - leanRange * counted, 3)
    },
  )

  test('the ski position costs nothing in the first 120 ms after take-off', () => {
    const fallingSpeedAfter = (
      duration: number,
      pull: number,
      fullLeanPenaltyTime = TUNING.fullLeanPenaltyTime,
    ) => {
      const jump = createJump(
        setupOf({
          tuning: { ...TUNING, fullLeanPenaltyTime },
          perfect: { inrun: true, takeOff: true },
        }),
      )
      jump.advance({ ...NO_COMMAND, press: true })
      while (jump.state.phase === 'inrun') {
        jump.advance(NO_COMMAND)
      }
      jump.advance({ ...NO_COMMAND, press: true })
      while (jump.state.time < jump.state.edgeTime + duration) {
        jump.advance({ ...NO_COMMAND, pull })
      }
      return -jump.state.velocityY
    }

    expect(fallingSpeedAfter(0.115, 0)).toBe(fallingSpeedAfter(0.115, 1))
    expect(fallingSpeedAfter(0.21, 0)).toBeLessThan(
      fallingSpeedAfter(0.21, 0, 0.14),
    )
    expect(fallingSpeedAfter(0.23, 0)).toBeGreaterThan(
      fallingSpeedAfter(0.23, 1),
    )
  })

  test('a lean too flat costs clearly less than one equally too upright', () => {
    const flyWithLeanError = (errorDegrees: number) => {
      const { uprightLean, leanRange } = leanLimits(TUNING)
      const jump = createJump(
        setupOf({ perfect: { inrun: true, takeOff: true, landing: true } }),
      )
      jump.advance({ ...NO_COMMAND, press: true })
      while (!jump.state.result) {
        const { phase, bestLean, time, edgeTime } = jump.state
        const isSteering = phase === 'flight' && time - edgeTime > 0.2
        const lean = bestLean + errorDegrees * DEGREE
        const pull = isSteering ? (uprightLean - lean) / leanRange : 0
        jump.advance({ ...NO_COMMAND, pull })
      }
      return jump.state.result.exactDistance
    }
    const best = flyWithLeanError(0)
    const lossWhenFlat = best - flyWithLeanError(-5)
    const lossWhenUpright = best - flyWithLeanError(5)

    expect(lossWhenFlat).toBeGreaterThan(3)
    expect(lossWhenFlat).toBeLessThan(lossWhenUpright * 0.7)
  })

  test('a late push fades and then does not happen at all', () => {
    const pushAfterEdge = (delay: number) => {
      const jump = createJump(setupOf({ perfect: { inrun: true } }))
      jump.advance({ ...NO_COMMAND, press: true })
      while (!jump.state.result) {
        const { phase, time, edgeTime } = jump.state
        const sinceEdge = time + STEP - edgeTime
        const press =
          phase === 'flight' && sinceEdge >= delay && sinceEdge < delay + 0.05
        jump.advance({ ...NO_COMMAND, press })
      }
      return jump.state
    }
    const [exact, slightlyLate, late, missed] = [0, 0.06, 0.13, 0.2].map(
      pushAfterEdge,
    )

    expect(slightlyLate?.takeOffSpeed).toBeLessThan(Number(exact?.takeOffSpeed))
    expect(slightlyLate?.takeOffSpeed).toBeGreaterThan(1.5)
    expect(late?.takeOffSpeed).toBeGreaterThan(0)
    expect(late?.takeOffSpeed).toBeLessThan(0.8)
    expect(missed?.takeOffSpeed).toBe(0)
    expect(missed?.takeOffError).toBeNull()
    expect(missed?.landingPressTime).toBeNull()
    expect(missed?.result?.distance).toBeLessThan(60)
  })

  test('does not take a second click at the edge for a landing', () => {
    const jump = createJump(setupOf())
    jump.advance({ ...NO_COMMAND, press: true })
    while (jump.state.phase !== 'flight') {
      jump.advance(NO_COMMAND)
    }
    for (let index = 0; index < 40; index++) {
      jump.advance({ ...NO_COMMAND, press: index % 10 < 5 })
    }

    expect(jump.state.takeOffPressTime).not.toBeNull()
    expect(jump.state.landingPressTime).toBeNull()
  })

  describe('decides what a click near the edge means', () => {
    const setup = setupOf({ perfect: { inrun: true } })
    const { edgeTime } = playJump(setup, TEST_PLAYERS.perfect).jump.state

    function clickAt(...offsets: number[]) {
      const jump = createJump(setup)
      jump.advance({ ...NO_COMMAND, press: true })
      while (!jump.state.result) {
        const sinceEdge = jump.state.time - edgeTime
        const press = offsets.some(
          (offset) => sinceEdge >= offset && sinceEdge < offset + 0.03,
        )
        jump.advance({ ...NO_COMMAND, press })
      }
      return jump.state
    }

    test('a good take-off is soon clearly higher than a spoiled one', () => {
      const heightAfterHalfSecond = (offset: number) => {
        const jump = createJump(setup)
        jump.advance({ ...NO_COMMAND, press: true })
        while (jump.state.time < edgeTime + 0.5) {
          const sinceEdge = jump.state.time - edgeTime
          const press = Math.abs(sinceEdge - offset) < 0.02
          jump.advance({ ...NO_COMMAND, press })
        }
        return jump.state.height
      }

      expect(
        heightAfterHalfSecond(0) - heightAfterHalfSecond(-0.4),
      ).toBeGreaterThan(1)
    })

    test('a click within 25 ms of the edge gives the whole push', () => {
      const best = TUNING.bestTakeOffSpeed

      expect(clickAt(-0.025).takeOffSpeed).toBeCloseTo(best, 6)
      expect(clickAt(0.025).takeOffSpeed).toBeCloseTo(best, 6)
    })

    test('a click 0.1 s too early costs a perfect flight only a few metres', () => {
      const lengthAfterClick = (offset: number) => {
        const perfect = {
          inrun: true,
          position: true,
          balance: true,
          landing: true,
        }
        return runToResult(setupOf({ perfect }), (time) => ({
          ...NO_COMMAND,
          press: Math.abs(time - edgeTime - offset) < 0.012,
        })).exactDistance
      }
      const loss = lengthAfterClick(0) - lengthAfterClick(-0.1)

      expect(loss).toBeGreaterThan(3)
      expect(loss).toBeLessThan(7)
    })

    test('remembers where a click was that came too late or too early', () => {
      const late = clickAt(0.3, 0.45)
      const early = clickAt(-0.7)

      expect(late.takeOffPressTime).toBeNull()
      expect(late.takeOffClick?.time).toBeCloseTo(edgeTime + 0.3, 1)
      expect(late.takeOffClick?.x).toBeGreaterThan(5)
      expect(early.takeOffClick?.x).toBeLessThan(-15)
      expect(clickAt(-0.7, 0).takeOffClick?.x).toBeCloseTo(0, 0)
      expect(clickAt(0, 0.3).takeOffClick?.x).toBeCloseTo(0, 0)
    })

    test('a click 0.4 s before the edge is an early take-off', () => {
      const { takeOffError, takeOffSpeed } = clickAt(-0.4)

      expect(takeOffError).toBeCloseTo(-0.4, 1)
      expect(takeOffSpeed).toBeGreaterThan(TUNING.weakestTakeOffSpeed)
    })

    test('a click 0.7 s before the edge does not use up the take-off', () => {
      expect(clickAt(-0.7).takeOffPressTime).toBeNull()
      expect(clickAt(-0.7, 0).takeOffError).toBeCloseTo(0, 1)
    })

    test('a click 0.4 s after the edge does not start the landing', () => {
      expect(clickAt(0.4).landingPressTime).toBeNull()
    })

    test('a click 0.6 s after the edge starts the landing', () => {
      expect(clickAt(0.6).landingPressTime).not.toBeNull()
    })
  })

  test('can be steered and landed after a missed take-off', () => {
    const missTakeOffAndPull = (pull: number) => {
      const jump = createJump(setupOf({ perfect: { inrun: true } }))
      jump.advance({ ...NO_COMMAND, press: true })
      while (!jump.state.result) {
        const { phase, time, edgeTime, height } = jump.state
        const sinceEdge = phase === 'flight' ? time - edgeTime : 0
        const isLanding = sinceEdge > 1 && height < 5
        jump.advance({
          press: isLanding,
          pull: sinceEdge > 0.2 && !isLanding ? pull : 0,
          side: 0,
        })
      }
      return jump.state
    }
    const upright = missTakeOffAndPull(0)
    const steered = missTakeOffAndPull(0.5)

    expect(steered.takeOffSpeed).toBe(0)
    expect(steered.lean).toBeLessThan(upright.lean - 0.2)
    expect(steered.result?.distance).toBeGreaterThan(
      Number(upright.result?.distance),
    )
    expect(steered.isTelemark).toBe(true)
  })

  test.each([
    { forwardMovement: 0.25, isTelemark: true },
    { forwardMovement: 0.2, isTelemark: false },
  ])(
    'a quick forward movement of $forwardMovement makes a telemark: $isTelemark',
    ({ forwardMovement, isTelemark }) => {
      const flightPull = 0.4
      const jump = createJump(setupOf({ perfect: { inrun: true } }))
      jump.advance({ ...NO_COMMAND, press: true })
      while (!jump.state.result) {
        const { phase, time, edgeTime, height } = jump.state
        const sinceEdge = phase === 'flight' ? time - edgeTime : 0
        const isLanding = sinceEdge > 1 && height < 5
        const pull = isLanding ? flightPull - forwardMovement : flightPull
        jump.advance({
          press: isLanding,
          pull: sinceEdge > 0.2 ? pull : 0,
          side: 0,
        })
      }

      expect(jump.state.isTelemark).toBe(isTelemark)
    },
  )

  test.each([
    { wind: 'calm air', headwind: 0, seconds: 2, bestLean: 31.5 },
    { wind: 'a light headwind', headwind: 1, seconds: 2, bestLean: 29 },
    { wind: 'a light tailwind', headwind: -1, seconds: 2, bestLean: 34 },
    { wind: 'the strongest headwind', headwind: 3, seconds: 1, bestLean: 22 },
    { wind: 'the strongest tailwind', headwind: -3, seconds: 3, bestLean: 39 },
  ])(
    'the best lean after $seconds s in $wind is $bestLean degrees',
    ({ headwind, seconds, bestLean }) => {
      const jump = createJump(
        setupOf({ wind: steadyHeadwind(headwind), perfect: ALL_PERFECT }),
      )
      jump.advance({ ...NO_COMMAND, press: true })
      const isTooEarly = () =>
        jump.state.phase !== 'flight' ||
        jump.state.time - jump.state.edgeTime < seconds
      while (isTooEarly() && !jump.state.result) {
        jump.advance(NO_COMMAND)
      }

      expect(jump.state.result).toBeNull()
      expect(jump.state.bestLean / DEGREE).toBeCloseTo(bestLean, 0)
    },
  )

  test('a full pull goes only a little flatter than the best lean', () => {
    const jump = createJump(setupOf({ wind: steadyHeadwind(2) }))
    jump.advance({ ...NO_COMMAND, press: true })
    let sinceEdge = 0
    for (
      let time = 0;
      sinceEdge < 1 && time < LONGEST_JUMP_TIME;
      time += STEP
    ) {
      jump.advance({ ...NO_COMMAND, pull: sinceEdge > 0.2 ? 1 : 0 })
      const { phase, edgeTime } = jump.state
      sinceEdge = phase === 'flight' ? jump.state.time - edgeTime : 0
    }
    const flatterBy = (jump.state.bestLean - jump.state.lean) / DEGREE

    expect(sinceEdge).toBeGreaterThanOrEqual(1)
    expect(flatterBy).toBeGreaterThan(3)
    expect(flatterBy).toBeLessThan(8)
  })

  test('stays valid with extreme commands', () => {
    const extremes = [-1e6, 0, 1e6]
    for (const pull of extremes) {
      for (const side of extremes) {
        const jump = createJump(setupOf({ wind: GUSTY_WIND }))
        for (let index = 0; index < 40 / STEP; index++) {
          const isFlipped = Math.floor(index / 50) % 2 === 0
          jump.advance({
            press: isFlipped,
            pull: isFlipped ? pull : -pull,
            side: isFlipped ? side : -side,
          })
          expect(Number.isFinite(jump.state.x + jump.state.y)).toBe(true)
        }
        expect(jump.state.phase).toBe('finished')
      }
    }
  })
})

describe('fixed recordings', () => {
  type Movement = [time: number, pull: number, side: number]

  const CORRECTED_FLIGHT: Movement[] = [
    [3.5, 0, 0.19],
    [4, 0, 0.63],
    [4.5, 0, 0.26],
    [5, 0, -0.06],
    [5.5, 0, -0.4],
    [6, 0, -0.04],
    [6.4, 0.82, 0.08],
    [7, 0.68, -0.1],
    [7.5, 0.78, -0.32],
    [8, 0.8, -0.16],
    [8.5, 0.64, -0.13],
    [9, 0.6, -0.28],
    [9.5, 0.55, 0.3],
    [10, 0.27, 0.48],
    [10.5, 0.42, 0.43],
  ]
  const ONE_MOVEMENT: Movement[] = [[6.4, 0.5, 0]]

  function replayRecording(clicks: number[], movements: Movement[]) {
    const jump = createJump(setupOf({ wind: GUSTY_WIND, seed: 7 }))
    for (let step = 0; !jump.state.result; step++) {
      const time = step * STEP
      const [, pull, side] = movements.findLast(([start]) => start <= time) ?? [
        0, 0, 0,
      ]
      const press = clicks.some((click) => time >= click && time < click + 0.08)
      jump.advance({ press, pull, side })
    }
    const { exactDistance, landingStyle } = jump.state.result
    return `${exactDistance.toFixed(6)} ${landingStyle}`
  }

  test('land where they landed before the last change of the physics', () => {
    const telemarkPress = 10
    expect({
      telemark: replayRecording(
        [0, 6.17, telemarkPress],
        [
          ...CORRECTED_FLIGHT.filter(([time]) => time < telemarkPress),
          [telemarkPress, 0, 0],
        ],
      ),
      twoFeet: replayRecording([0, 6.1, 9.9], ONE_MOVEMENT),
      noLanding: replayRecording([0, 6.25], CORRECTED_FLIGHT),
    }).toMatchInlineSnapshot(`
      {
        "noLanding": "108.364096 fall",
        "telemark": "101.520191 telemark",
        "twoFeet": "122.036313 two-feet",
      }
    `)
  })
})
