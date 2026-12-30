import { expect, test } from 'vitest'
import { scoreCompetitionJump } from './competitionScore.ts'

test.each([
  {
    name: 'a landing at 128.5 m with telemark',
    distance: 128.5,
    landingStyle: 'telemark' as const,
    total: 129.8,
    place: 1,
  },
  {
    name: 'a landing at 120 m with two feet',
    distance: 120,
    landingStyle: 'two-feet' as const,
    total: 114.5,
    place: 6,
  },
  {
    name: 'a fall at 128.5 m',
    distance: 128.5,
    landingStyle: 'fall' as const,
    total: 102.8,
    place: 6,
  },
])('$name scores $total points in place $place', (jump) => {
  const score = scoreCompetitionJump(jump)

  expect({ total: score.total, place: score.place }).toEqual({
    total: jump.total,
    place: jump.place,
  })
})
