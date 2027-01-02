import { expect, test } from 'vitest'
import { JUDGING } from '../../content/scoring.ts'
import { CALM } from '../../content/wind.ts'
import { aJumpSetup, flightErrorsOf } from '../../test/mothers/jumpMother.ts'
import { STEADY_LIGHT_WIND } from '../../test/mothers/windMother.ts'
import { DEGREE } from '../../shared/exactMath.ts'
import { explainJump } from '../jump/explainJump.ts'
import type { LandingStyle } from '../jump/jump.ts'
import { giveMarks, type JudgedJump } from './judging.ts'
import { playJump } from '../jump/computerPlayer.ts'
import { TEST_PLAYERS } from '../jump/testPlayers.ts'

const JUDGE_COUNT = 5
const NOTHING_RANDOM = {
  ...JUDGING,
  outrun: { ...JUDGING.outrun, cleanChance: 0 },
  judgeDifferences: [{ points: 0, chance: 1 }],
}
const NO_CLEAN_OUTRUN = {
  ...JUDGING,
  outrun: { ...JUDGING.outrun, cleanChance: 0 },
}
const NO_JUDGE_DIFFERENCE = {
  ...JUDGING,
  judgeDifferences: [{ points: 0, chance: 1 }],
}
const SEEDS = Array.from({ length: 50 }, (_, index) => index + 1)
const MANY_SEEDS = Array.from({ length: 4000 }, (_, index) => index + 1)
const PLAYER_SEEDS = SEEDS.slice(0, 20)

const setup = aJumpSetup({ wind: STEADY_LIGHT_WIND })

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
      positionDegrees === null
        ? null
        : flightErrorsOf(positionDegrees * DEGREE),
    balance: balance === null ? null : flightErrorsOf(balance),
  }
}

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
    name: 'a small position fault worth less than a full half',
    positionDegrees: 3,
    balance: 0.05,
    landingStyle: 'telemark',
    marks: [18.5],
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
  expect(giveMarks(makeJump(jump), 1, NOTHING_RANDOM)).toEqual(jump.marks)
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

test('judges differ by at most two points', () => {
  const spreads = SEEDS.map((seed) => {
    const marks = giveMarks(
      { ...CLEAN_JUMP, seed },
      JUDGE_COUNT,
      NO_CLEAN_OUTRUN,
    )
    return Math.max(...marks) - Math.min(...marks)
  })

  expect(Math.max(...spreads)).toBe(2)
})

test('marks are given in halves', () => {
  const marks = SEEDS.flatMap((seed) =>
    giveMarks({ ...CLEAN_JUMP, seed }, JUDGE_COUNT, JUDGING),
  )
  const notHalves = marks.filter((mark) => !Number.isInteger(mark * 2))

  expect(notHalves).toEqual([])
})

test('a clean outrun raises a clean jump to 19.5', () => {
  const rules = {
    ...NOTHING_RANDOM,
    outrun: { ...NOTHING_RANDOM.outrun, cleanChance: 1 },
  }

  expect(giveMarks(CLEAN_JUMP, 1, rules)).toEqual([19.5])
})

test('a clean jump with a one point difference reaches 20', () => {
  const rules = {
    ...NOTHING_RANDOM,
    outrun: { ...NOTHING_RANDOM.outrun, cleanChance: 1 },
    judgeDifferences: [{ points: 1, chance: 1 }],
  }

  expect(giveMarks(CLEAN_JUMP, 1, rules)).toEqual([20])
})

test.each([
  { mark: 18, share: 0.15 },
  { mark: 18.5, share: 0.15 },
  { mark: 19, share: 0.4 },
  { mark: 19.5, share: 0.15 },
  { mark: 20, share: 0.15 },
] as const)(
  'five judges give $mark in a share of $share',
  ({ mark, share }) => {
    const marks = MANY_SEEDS.flatMap((seed) =>
      giveMarks({ ...CLEAN_JUMP, seed }, JUDGE_COUNT, NO_CLEAN_OUTRUN),
    )
    const actualShare =
      marks.filter((value) => value === mark).length / marks.length

    expect(Math.abs(actualShare - share)).toBeLessThan(0.02)
  },
)

test('a clean outrun is drawn in three tenths of clean jumps', () => {
  const marks = MANY_SEEDS.flatMap((seed) =>
    giveMarks({ ...CLEAN_JUMP, seed }, 1, NO_JUDGE_DIFFERENCE),
  )
  const cleanShare = marks.filter((mark) => mark === 19.5).length / marks.length

  expect(Math.abs(cleanShare - 0.3)).toBeLessThan(0.03)
})

test('a clean outrun does not make the judges stricter', () => {
  const marks = MANY_SEEDS.map((seed) => ({ ...CLEAN_JUMP, seed }))
    .filter((jump) => giveMarks(jump, 1, NO_JUDGE_DIFFERENCE)[0] === 19.5)
    .flatMap((jump) => giveMarks(jump, 1, NO_CLEAN_OUTRUN))
  const averageMark = marks.reduce((sum, mark) => sum + mark, 0) / marks.length

  expect(averageMark).toBeCloseTo(19, 1)
})

test('all judges see the same outrun', () => {
  const spreads = SEEDS.map((seed) => {
    const marks = giveMarks(
      { ...CLEAN_JUMP, seed },
      JUDGE_COUNT,
      NO_JUDGE_DIFFERENCE,
    )
    return Math.max(...marks) - Math.min(...marks)
  })

  expect(spreads).toEqual(SEEDS.map(() => 0))
})

test.each([
  { skill: 'perfect', lowest: 18.5, highest: 19 },
  { skill: 'very-good', lowest: 18, highest: 19 },
  { skill: 'average', lowest: 16, highest: 19 },
] as const)(
  'an $skill jump keeps its marks between $lowest and $highest',
  ({ skill, lowest, highest }) => {
    const marks = PLAYER_SEEDS.flatMap((seed) => {
      const seededSetup = { ...setup, seed }
      const { commands } = playJump(seededSetup, TEST_PLAYERS[skill])
      const explanation = explainJump(seededSetup, commands, CALM)
      return explanation.result.landingStyle === 'telemark'
        ? giveMarks(explanation, JUDGE_COUNT, NOTHING_RANDOM)
        : []
    })

    expect(marks).not.toEqual([])
    expect(Math.min(...marks)).toBeGreaterThanOrEqual(lowest)
    expect(Math.max(...marks)).toBeLessThanOrEqual(highest)
  },
)
