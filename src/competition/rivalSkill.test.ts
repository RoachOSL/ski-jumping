import { expect, test } from 'vitest'
import { JUDGE_COUNT } from '../content/competition.ts'
import { RIVALS } from '../content/rivals.ts'
import {
  GRADES,
  RIVAL_MISTAKES,
  type Grade,
  type GradeChances,
  type RivalChances,
} from '../content/rivalMistakes.ts'
import { JUDGING } from '../content/scoring.ts'
import { TUNING } from '../content/tuning.ts'
import { DEGREE, mix } from '../shared/exactMath.ts'
import { createRandom } from '../shared/random.ts'
import { playJump } from '../simulation/jump/computerPlayer.ts'
import { giveMarks } from '../simulation/scoring/judging.ts'
import { someRivalChances } from '../test/mothers/jumperMother.ts'
import { aJumpSetup, flightErrorsOf } from '../test/mothers/jumpMother.ts'
import { leansInFlight } from '../test/utils/leansInFlight.ts'
import { drawCompetitionWind } from './competitionWind.ts'
import { drawGrade, drawRivalSkill } from './rivalSkill.ts'

const JUMPS = 40
const DRAWS = 4000
const HALF_OPEN_SKIS_LEAN =
  mix(TUNING.uprightBestLeanDegrees, TUNING.uprightLeanDegrees, 0.5) * DEGREE
const CHANCES: GradeChances = [5, 22, 43, 30]
const PERFECT_TAKE_OFF_LIMIT = 0.03
const SMALLEST_PUSH_SHARE = { perfect: 0.99, good: 0.9, average: 0.7, weak: 0 }
const LARGEST_PUSH_SHARE = { perfect: 1, good: 0.99, average: 0.9, weak: 0.7 }

function seeds(count: number): number[] {
  return Array.from({ length: count }, (_, index) => index + 1)
}

function mostUprightLean(chances: RivalChances, seed: number): number {
  const wind = drawCompetitionWind(createRandom(seed))
  const setup = aJumpSetup({ wind, seed })
  return Math.max(...leansInFlight(setup, drawRivalSkill(chances, seed)))
}

test.each(RIVALS)(
  '$name never closes the skis from the take-off to the landing',
  ({ chances }) => {
    const leans = seeds(JUMPS).map((seed) => mostUprightLean(chances, seed))

    expect(Math.max(...leans)).toBeLessThan(HALF_OPEN_SKIS_LEAN)
  },
)

test.each(GRADES.map((grade, index) => ({ grade, chance: CHANCES[index] })))(
  'the grade "$grade" comes as often as its chance of $chance% says',
  ({ grade, chance = 0 }) => {
    const random = createRandom(1)
    const drawn = seeds(DRAWS).filter(
      () => drawGrade(CHANCES, random) === grade,
    )

    expect((drawn.length / DRAWS) * 100).toBeCloseTo(chance, -0.5)
  },
)

function pushShareOf(takeOffDelay: number): number {
  const skill = drawRivalSkill(someRivalChances(), 1)
  const { jump } = playJump(aJumpSetup(), { ...skill, takeOffDelay })
  return jump.state.takeOffSpeed / TUNING.bestTakeOffSpeed
}

const TAKE_OFFS = GRADES.flatMap((grade) =>
  RIVAL_MISTAKES.takeOff[grade].map(({ from, to }) => ({
    grade,
    takeOffDelay: (from + to) / 2,
  })),
)

test.each(TAKE_OFFS)(
  'a take-off $takeOffDelay s from the edge is $grade',
  ({ grade, takeOffDelay }) => {
    const pushShare = pushShareOf(takeOffDelay)

    expect(pushShare).toBeGreaterThanOrEqual(SMALLEST_PUSH_SHARE[grade])
    expect(pushShare).toBeLessThanOrEqual(LARGEST_PUSH_SHARE[grade])
  },
)

const TAKE_OFF_LIMITS = GRADES.flatMap((grade) =>
  RIVAL_MISTAKES.takeOff[grade].flatMap(({ from, to }) => [
    { grade, takeOffDelay: from },
    { grade, takeOffDelay: to },
  ]),
)

test.each(TAKE_OFF_LIMITS)(
  'a take-off $takeOffDelay s from the edge has at least the push of a $grade one',
  ({ grade, takeOffDelay }) => {
    expect(pushShareOf(takeOffDelay)).toBeGreaterThanOrEqual(
      SMALLEST_PUSH_SHARE[grade],
    )
  },
)

const ALWAYS: Record<Grade, GradeChances> = {
  perfect: [100, 0, 0, 0],
  good: [0, 100, 0, 0],
  average: [0, 0, 100, 0],
  weak: [0, 0, 0, 100],
}

const PARTS = [
  { part: 'takeOff', field: 'takeOffDelay' },
  { part: 'flight', field: 'overlean' },
  { part: 'balance', field: 'balanceReactionDelay' },
  { part: 'landing', field: 'landingLead' },
] as const

const PARTS_AND_GRADES = PARTS.flatMap(({ part, field }) =>
  GRADES.map((grade) => ({ part, field, grade })),
)

test.each(PARTS_AND_GRADES)(
  'a rival whose $part is always $grade makes only mistakes of that size',
  ({ part, field, grade }) => {
    const chances = someRivalChances({ [part]: ALWAYS[grade] })
    const mistakes = seeds(JUMPS).map(
      (seed) => drawRivalSkill(chances, seed)[field],
    )
    const ranges = RIVAL_MISTAKES[part][grade]

    expect(
      mistakes.filter(
        (mistake) =>
          !ranges.some(({ from, to }) => mistake >= from && mistake <= to),
      ),
    ).toEqual([])
  },
)

test('a weak take-off is sometimes too early and sometimes too late', () => {
  const chances = someRivalChances({ takeOff: ALWAYS.weak })
  const delays = seeds(JUMPS).map(
    (seed) => drawRivalSkill(chances, seed).takeOffDelay,
  )

  expect(Math.min(...delays)).toBeLessThan(0)
  expect(Math.max(...delays)).toBeGreaterThan(0)
})

test('mistakes of one grade are spread over its whole range', () => {
  const chances = someRivalChances({ flight: ALWAYS.weak })
  const [range = { from: 0, to: 0 }] = RIVAL_MISTAKES.flight.weak
  const mistakes = seeds(JUMPS).map(
    (seed) => drawRivalSkill(chances, seed).overlean,
  )
  const quarter = (range.to - range.from) / 4

  expect(Math.min(...mistakes)).toBeLessThan(range.from + quarter)
  expect(Math.max(...mistakes)).toBeGreaterThan(range.to - quarter)
})

test('the judges are not stricter for a jump without mistakes', () => {
  const sameFlight = {
    position: flightErrorsOf(0),
    balance: flightErrorsOf(0),
    result: { landingStyle: 'telemark' },
  } as const
  const chances = someRivalChances({ takeOff: [50, 0, 0, 50] })
  const averageMark = (isWeak: boolean) => {
    const marks = seeds(DRAWS)
      .filter(
        (seed) =>
          Math.abs(drawRivalSkill(chances, seed).takeOffDelay) >
            PERFECT_TAKE_OFF_LIMIT ===
          isWeak,
      )
      .flatMap((seed) =>
        giveMarks({ ...sameFlight, seed }, JUDGE_COUNT, JUDGING),
      )
    return marks.reduce((sum, mark) => sum + mark, 0) / marks.length
  }

  expect(averageMark(true)).toBeCloseTo(averageMark(false), 1)
})
