import { expect, test } from 'vitest'
import type { Competition } from '@/competition/competition.ts'
import { PLAYER } from '@/content/competition.ts'
import { CALM } from '@/content/wind.ts'
import {
  aCompetition,
  aCompetitionJump,
} from '@/test/mothers/competitionMother.ts'
import { findLengthToLead } from './leaders.ts'

function competitionLedWith(points: number, headwind: number): Competition {
  const [athlete = PLAYER] = aCompetition().firstRoundOrder
  return aCompetition({
    wind: { ...CALM, headwind },
    jumps: [aCompetitionJump({ athlete, points })],
  })
}

test.each([
  { name: 'without wind', points: 120, headwind: 0, length: 123.5 },
  { name: 'with a headwind', points: 120, headwind: 1, length: 127.5 },
  { name: 'when any length is enough', points: 20, headwind: 0, length: null },
])('the length to lead $name', ({ points, headwind, length }) => {
  expect(findLengthToLead(competitionLedWith(points, headwind))).toBe(length)
})
