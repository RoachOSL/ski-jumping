import { expect, test } from 'vitest'
import { LAST_ADVANCING_PLACE } from '@/competition/competition.ts'
import { aStanding } from '@/test/mothers/standingMother.ts'
import { findFirstRowBelowCut } from './findFirstRowBelowCut.ts'

const BELOW_CUT = LAST_ADVANCING_PLACE + 1

function rowsOf(rows: { place: number | null; jumps: number }[]) {
  return rows.map(({ place, jumps }) => ({
    ...aStanding({ distances: Array<number>(jumps).fill(120) }),
    place,
  }))
}

test.each([
  {
    name: 'after the first round it is the first place that does not advance',
    rows: [
      { place: LAST_ADVANCING_PLACE, jumps: 1 },
      { place: BELOW_CUT, jumps: 1 },
      { place: BELOW_CUT + 1, jumps: 1 },
    ],
    expected: 1,
  },
  {
    name: 'everybody who shares place 30 is above it',
    rows: [
      { place: LAST_ADVANCING_PLACE, jumps: 1 },
      { place: LAST_ADVANCING_PLACE, jumps: 1 },
      { place: BELOW_CUT + 1, jumps: 1 },
    ],
    expected: 2,
  },
  {
    name: 'those who still wait are above it',
    rows: [
      { place: 1, jumps: 2 },
      { place: null, jumps: 1 },
      { place: BELOW_CUT, jumps: 1 },
    ],
    expected: 2,
  },
  {
    name: 'place 31 of somebody who jumped in the last round is above it',
    rows: [
      { place: LAST_ADVANCING_PLACE, jumps: 2 },
      { place: BELOW_CUT, jumps: 2 },
      { place: BELOW_CUT + 1, jumps: 1 },
    ],
    expected: 2,
  },
  {
    name: 'there is none when everybody advances',
    rows: [{ place: LAST_ADVANCING_PLACE, jumps: 1 }],
    expected: null,
  },
])('$name', ({ rows, expected }) => {
  expect(findFirstRowBelowCut(rowsOf(rows), 2)).toBe(expected)
})

test('a competition of one round has none', () => {
  const rows = rowsOf([{ place: BELOW_CUT, jumps: 1 }])

  expect(findFirstRowBelowCut(rows, 1)).toBeNull()
})
