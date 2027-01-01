import { expect, test } from 'vitest'
import type { Competition } from '@/competition/competition.ts'
import { PLAYER } from '@/content/competition.ts'
import { CALM } from '@/content/wind.ts'
import {
  aCompetition,
  aCompetitionJump,
} from '@/test/mothers/competitionMother.ts'
import {
  findLengthToBeLongest,
  findLengthToLead,
  findLengthToTopTheList,
} from './leaders.ts'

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

test.each([
  { name: 'no wind', points: 129.4, averageHeadwind: 0, length: 129 },
  { name: 'a headwind', points: 129.4, averageHeadwind: 1, length: 133 },
  { name: 'a tailwind', points: 129.4, averageHeadwind: -2, length: 120 },
  { name: 'a weaker best', points: 111.4, averageHeadwind: 0, length: 119 },
  {
    name: 'a best that any landed jump beats',
    points: 45,
    averageHeadwind: 0,
    length: null,
  },
])(
  'with $name the top of the own list needs $length m',
  ({ points, averageHeadwind, length }) => {
    const best = { id: 1, distance: 118, points, wind: 'light' } as const

    expect(findLengthToTopTheList([best], averageHeadwind)).toBe(length)
  },
)

test('an empty own list has no length to beat', () => {
  expect(findLengthToTopTheList([], 0)).toBeNull()
})

test('the longest jump has to be beaten by half a metre, not equalled', () => {
  expect(findLengthToBeLongest(120)).toBe(120.5)
})
