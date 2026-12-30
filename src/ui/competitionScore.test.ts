import { expect, test } from 'vitest'
import type { FlightErrors } from '../simulation/flightErrors.ts'
import type { LandingStyle } from '../simulation/jump.ts'
import { sumCountedMarks } from '../simulation/scoring.ts'
import { scoreCompetitionJump } from './competitionScore.ts'

const CLEAN_POSITION = 0.01
const CLEAN_BALANCE = 0.05

function flightErrors(size: number): FlightErrors {
  const error = { mean: 0, size }
  return { whole: error, start: error, middle: error, end: error }
}

function cleanJump(
  distance: number,
  landingStyle: LandingStyle,
  averageHeadwind = 0,
) {
  return {
    seed: 1,
    result: { distance, landingStyle },
    position: flightErrors(CLEAN_POSITION),
    balance: flightErrors(CLEAN_BALANCE),
    averageHeadwind,
  }
}

test.each([
  {
    name: 'a landing at 128.5 m with telemark',
    distance: 128.5,
    landingStyle: 'telemark' as const,
    expectedDistancePoints: 75.3,
  },
  {
    name: 'a landing at 120 m with two feet',
    distance: 120,
    landingStyle: 'two-feet' as const,
    expectedDistancePoints: 60,
  },
  {
    name: 'a fall at 128.5 m',
    distance: 128.5,
    landingStyle: 'fall' as const,
    expectedDistancePoints: 75.3,
  },
])('$name adds the distance points to the judge points', (jump) => {
  const score = scoreCompetitionJump(
    cleanJump(jump.distance, jump.landingStyle),
  )

  expect(score.judgesPoints).toBe(sumCountedMarks(score.marks))
  expect(score.total).toBeCloseTo(
    jump.expectedDistancePoints + score.judgesPoints,
    6,
  )
})

test.each([
  { name: 'a headwind takes points away', averageHeadwind: 1, points: -7.4 },
  { name: 'a tailwind adds points', averageHeadwind: -1, points: 8.1 },
])('$name', ({ averageHeadwind, points }) => {
  const calm = scoreCompetitionJump(cleanJump(128.5, 'telemark'))
  const windy = scoreCompetitionJump(
    cleanJump(128.5, 'telemark', averageHeadwind),
  )

  expect(windy.windPoints).toBe(points)
  expect(windy.total).toBeCloseTo(calm.total + points, 6)
})

test('a strong headwind can take the lead away', () => {
  const places = [0, 2].map(
    (averageHeadwind) =>
      scoreCompetitionJump(cleanJump(132, 'telemark', averageHeadwind)).place,
  )

  expect(places[0]).toBe(1)
  expect(places[1]).toBeGreaterThan(1)
})

test('a very good jump leads and a fall does not', () => {
  const places = [
    scoreCompetitionJump(cleanJump(135, 'telemark')).place,
    scoreCompetitionJump(cleanJump(135, 'fall')).place,
  ]

  expect(places).toEqual([1, 6])
})
