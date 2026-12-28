import { describe, expect, test } from 'vitest'
import { LARGE_HILL } from '../content/hill.ts'
import { TUNING } from '../content/tuning.ts'
import { CALM, type WindSetting } from '../content/wind.ts'
import { DEGREE, KILOMETRES_PER_HOUR } from './exactMath.ts'
import { createHill } from './hill.ts'
import {
  createJump,
  LONGEST_JUMP_TIME,
  NO_COMMAND,
  STEP,
  type Command,
  type JumpResult,
  type JumpSetup,
  type Perfection,
} from './jump.ts'
import { playJump, replayJump, TEST_PLAYERS } from './testPlayers.ts'

const hill = createHill(LARGE_HILL)
const ALL_PERFECT: Perfection = {
  inrun: true,
  takeOff: true,
  flight: true,
  landing: true,
}
const GUSTS: WindSetting = { id: 'gusts', headwind: 0.5, gustStrength: 1.5 }

function setupOf(changes: Partial<JumpSetup> = {}): JumpSetup {
  return { hill, tuning: TUNING, wind: CALM, seed: 1, ...changes }
}

function headwindOf(headwind: number): WindSetting {
  return { id: 'steady', headwind, gustStrength: 0 }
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

function medianDistance(skill: keyof typeof TEST_PLAYERS): number {
  const distances: number[] = []
  for (let seed = 1; seed <= 41; seed++) {
    const { state } = playJump(setupOf({ seed }), TEST_PLAYERS[skill]).jump
    distances.push(state.result?.distance ?? NaN)
  }
  distances.sort((shorter, longer) => shorter - longer)
  return distances[20] ?? NaN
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
        runToResult(setupOf({ perfect: ALL_PERFECT, wind: headwindOf(speed) }))
          .exactDistance,
    )

    expect(calm).toBeGreaterThan(Number(tailwind) + 5)
    expect(headwind).toBeGreaterThan(Number(calm) + 5)
  })

  test('replays to exactly the same state', () => {
    const setup = setupOf({ wind: GUSTS, seed: 12 })
    const { jump, commands } = playJump(setup, TEST_PLAYERS.average)

    expect(replayJump(setup, commands).state).toEqual(jump.state)
  })

  test('without a landing press ends with a fall', () => {
    expect(runToResult(setupOf()).landingStyle).toBe('fall')
  })

  test('rewards a push close to the edge', () => {
    const edgeTime = playJump(setupOf(), TEST_PLAYERS.perfect).jump.state
      .edgeTime
    const [early, slightlyEarly, exact, late] = [-0.2, -0.05, 0, 0.2].map(
      (error) =>
        runToResult(
          setupOf({
            perfect: { inrun: true, flight: true, landing: true },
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

  test('loses speed and metres when the skis are not kept straight', () => {
    const rideWith = (side: number) => {
      const jump = createJump(
        setupOf({
          tuning: { ...TUNING, inrunDriftShare: 0 },
          perfect: { takeOff: true, flight: true, landing: true },
        }),
      )
      jump.advance({ ...NO_COMMAND, press: true })
      while (!jump.state.result) {
        jump.advance({ ...NO_COMMAND, side })
      }
      return jump.state
    }
    const straight = rideWith(0)
    const crooked = rideWith(0.6)

    expect(
      (straight.edgeSpeed - crooked.edgeSpeed) * KILOMETRES_PER_HOUR,
    ).toBeGreaterThan(3)
    expect(straight.result?.distance).toBeGreaterThan(
      Number(crooked.result?.distance) + 12,
    )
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
    const [exact, slightlyLate, late, missed] = [0, 0.03, 0.1, 0.2].map(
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
          (offset) => Math.abs(sinceEdge - offset) < 0.02,
        )
        jump.advance({ ...NO_COMMAND, press })
      }
      return jump.state
    }

    test('a click 0.4 s before the edge is an early take-off', () => {
      const { takeOffError, takeOffSpeed } = clickAt(-0.4)

      expect(takeOffError).toBeCloseTo(-0.4, 1)
      expect(takeOffSpeed).toBeGreaterThan(1)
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

  test('a full pull goes only a little flatter than the best lean', () => {
    const jump = createJump(setupOf({ wind: headwindOf(2) }))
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
        const jump = createJump(setupOf({ wind: GUSTS }))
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

describe('test players', () => {
  test.each([
    ['basic', 80, 100],
    ['average', 105, 120],
    ['very-good', 125, 135],
    ['perfect', 136, 143],
  ] as const)('%s lands between %i and %i m', (skill, shortest, longest) => {
    const distance = medianDistance(skill)

    expect(distance).toBeGreaterThanOrEqual(shortest)
    expect(distance).toBeLessThanOrEqual(longest)
  })

  test('land where they landed before the last change', () => {
    const distances = Object.values(TEST_PLAYERS).map((skill) => {
      const { state } = playJump(setupOf({ wind: GUSTS, seed: 7 }), skill).jump
      return state.result?.exactDistance.toFixed(6)
    })

    expect(distances).toMatchInlineSnapshot(`
      [
        "87.073894",
        "121.787939",
        "132.013304",
        "138.048850",
      ]
    `)
  })

  test('the basic player lands safely every time', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const { state } = playJump(setupOf({ seed }), TEST_PLAYERS.basic).jump
      expect(state.result?.landingStyle).toBe('two-feet')
      expect(state.result?.distance).toBeLessThan(120)
    }
  })
})
