import { expect, test } from 'vitest'
import { LARGE_HILL } from '../../content/hill.ts'
import { JUDGING } from '../../content/scoring.ts'
import { TUNING } from '../../content/tuning.ts'
import { CALM } from '../../content/wind.ts'
import { STEADY_LIGHT_WIND } from '../../test/winds.ts'
import { DEGREE } from '../../shared/exactMath.ts'
import { explainJump } from '../jump/explainJump.ts'
import type { FlightErrors } from '../jump/flightErrors.ts'
import { createHill } from '../jump/hill.ts'
import type { JumpSetup, LandingStyle } from '../jump/jump.ts'
import { giveMarks, type JudgedJump } from './judging.ts'
import { playJump } from '../jump/computerPlayer.ts'
import { TEST_PLAYERS } from '../jump/testPlayers.ts'

const JUDGE_COUNT = 5
const NO_JUDGE_DIFFERENCE = { ...JUDGING, largestJudgeDifference: 0 }
const SEEDS = Array.from({ length: 50 }, (_, index) => index + 1)
const PLAYER_SEEDS = SEEDS.slice(0, 20)

const hill = createHill(LARGE_HILL)
const setup: JumpSetup = {
  hill,
  tuning: TUNING,
  wind: STEADY_LIGHT_WIND,
  seed: 1,
}

function flightErrors(size: number): FlightErrors {
  const error = { mean: 0, size }
  return { whole: error, start: error, middle: error, end: error }
}

function makeJump({
  positionDegrees,
  balance,
  landingStyle,
}: {
  positionDegrees: number | null
  balance: number | null
  landingStyle: LandingStyle
}): JudgedJump {
  return {
    seed: 1,
    result: { landingStyle },
    position:
      positionDegrees === null ? null : flightErrors(positionDegrees * DEGREE),
    balance: balance === null ? null : flightErrors(balance),
  }
}

const JUMP_BETWEEN_TWO_MARKS = makeJump({
  positionDegrees: 2.75,
  balance: 0.05,
  landingStyle: 'telemark',
})

const CLEAN_JUMP = makeJump({
  positionDegrees: 1,
  balance: 0.05,
  landingStyle: 'telemark',
})

test.each([
  {
    name: 'a clean flight with a telemark',
    positionDegrees: 1,
    balance: 0.05,
    landingStyle: 'telemark',
    marks: [19],
  },
  {
    name: 'four fifths of the worst position',
    positionDegrees: 11.5,
    balance: 0.05,
    landingStyle: 'telemark',
    marks: [17],
  },
  {
    name: 'a position beyond the worst',
    positionDegrees: 20,
    balance: 0.05,
    landingStyle: 'telemark',
    marks: [16.5],
  },
  {
    name: 'half of the worst balance',
    positionDegrees: 1,
    balance: 0.3,
    landingStyle: 'telemark',
    marks: [18.5],
  },
  {
    name: 'a landing on two feet',
    positionDegrees: 1,
    balance: 0.05,
    landingStyle: 'two-feet',
    marks: [16],
  },
  {
    name: 'a telemark with a ski that slid away',
    positionDegrees: 1,
    balance: 0.05,
    landingStyle: 'sliding-ski',
    marks: [17.5],
  },
  {
    name: 'a hand on the snow',
    positionDegrees: 1,
    balance: 0.05,
    landingStyle: 'touch',
    marks: [14.5],
  },
  {
    name: 'a fall',
    positionDegrees: 1,
    balance: 0.05,
    landingStyle: 'fall',
    marks: [9],
  },
  {
    name: 'a flight too short to be measured',
    positionDegrees: null,
    balance: null,
    landingStyle: 'two-feet',
    marks: [12.5],
  },
] as const)('$name', (jump) => {
  expect(giveMarks(makeJump(jump), 1, NO_JUDGE_DIFFERENCE)).toEqual(jump.marks)
})

test('judges give the same marks to the same jump', () => {
  expect(giveMarks(CLEAN_JUMP, JUDGE_COUNT, JUDGING)).toEqual(
    giveMarks(CLEAN_JUMP, JUDGE_COUNT, JUDGING),
  )
})

test('the differences between the judges change from jump to jump', () => {
  const marks = SEEDS.map((seed) =>
    giveMarks({ ...CLEAN_JUMP, seed }, JUDGE_COUNT, JUDGING).join(),
  )

  expect(new Set(marks).size).toBeGreaterThan(1)
})

test('judges differ by at most one and a half points', () => {
  const spreads = SEEDS.map((seed) => {
    const jump = { ...JUMP_BETWEEN_TWO_MARKS, seed }
    const marks = giveMarks(jump, JUDGE_COUNT, JUDGING)
    return Math.max(...marks) - Math.min(...marks)
  })

  expect(Math.max(...spreads)).toBe(1.5)
})

test('marks are given in halves', () => {
  const marks = SEEDS.flatMap((seed) =>
    giveMarks({ ...CLEAN_JUMP, seed }, JUDGE_COUNT, JUDGING),
  )
  const notHalves = marks.filter((mark) => !Number.isInteger(mark * 2))

  expect(notHalves).toEqual([])
})

test.each([
  { skill: 'perfect', lowest: 18.5, highest: 19.5 },
  { skill: 'very-good', lowest: 18, highest: 19.5 },
  { skill: 'average', lowest: 16, highest: 19 },
] as const)(
  'an $skill jump keeps its marks between $lowest and $highest',
  ({ skill, lowest, highest }) => {
    const marks = PLAYER_SEEDS.flatMap((seed) => {
      const seededSetup = { ...setup, seed }
      const { commands } = playJump(seededSetup, TEST_PLAYERS[skill])
      const explanation = explainJump(seededSetup, commands, CALM)
      return explanation.result.landingStyle === 'telemark'
        ? giveMarks(explanation, JUDGE_COUNT, JUDGING)
        : []
    })

    expect(marks).not.toEqual([])
    expect(Math.min(...marks)).toBeGreaterThanOrEqual(lowest)
    expect(Math.max(...marks)).toBeLessThanOrEqual(highest)
  },
)
