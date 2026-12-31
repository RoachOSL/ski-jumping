import { expect, test } from 'vitest'
import {
  createCompetition,
  type Competition,
} from '@/competition/competition.ts'
import { COMPETITION_SETUP } from '@/content/competition.ts'
import { CALM } from '@/content/wind.ts'
import { findLengthToLead } from './leaders.ts'

function competitionLedWith(points: number, headwind: number): Competition {
  const competition = createCompetition(1, COMPETITION_SETUP)
  const jumps = competition.firstRoundOrder.slice(0, 1).map((athlete) => ({
    athlete,
    round: 1,
    distance: 120,
    points,
    windStart: 0,
  }))
  return { ...competition, wind: { ...CALM, headwind }, jumps }
}

test.each([
  { name: 'without wind', points: 120, headwind: 0, length: 123.5 },
  { name: 'with a headwind', points: 120, headwind: 1, length: 127.5 },
  { name: 'when any length is enough', points: 20, headwind: 0, length: null },
])('the length to lead $name', ({ points, headwind, length }) => {
  expect(findLengthToLead(competitionLedWith(points, headwind))).toBe(length)
})
