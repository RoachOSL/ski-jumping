import { expect, test } from 'vitest'
import { addJump, NO_JUMPS, type BestJumps } from './bestJumps.ts'

function addDistances(jumps: BestJumps, distances: number[]): BestJumps {
  return distances.reduce(
    (previous, distance) =>
      addJump(previous, { distance, landingStyle: 'telemark' }, 'none', true),
    jumps,
  )
}

test('the first safe jump is on the list with its wind and is a record', () => {
  const next = addJump(
    NO_JUMPS,
    { distance: 90, landingStyle: 'touch' },
    'light',
    true,
  )

  expect(next).toEqual({
    list: [{ id: 1, distance: 90, wind: 'light' }],
    isRecord: true,
    nextId: 2,
  })
})

test.each([
  {
    name: 'a longer jump comes first and is a record',
    distance: 120.5,
    wind: 'none',
    list: [
      { id: 2, distance: 120.5, wind: 'none' },
      { id: 1, distance: 120, wind: 'none' },
    ],
    isRecord: true,
  },
  {
    name: 'an equal jump comes after the earlier one and is not a record',
    distance: 120,
    wind: 'steady',
    list: [
      { id: 1, distance: 120, wind: 'none' },
      { id: 2, distance: 120, wind: 'steady' },
    ],
    isRecord: false,
  },
] as const)('$name', ({ distance, wind, list, isRecord }) => {
  const first = addDistances(NO_JUMPS, [120])
  const next = addJump(
    first,
    { distance, landingStyle: 'telemark' },
    wind,
    true,
  )

  expect(next).toEqual({ list, isRecord, nextId: 3 })
})

test.each([
  { name: 'a fall', landingStyle: 'fall', countsForRecord: true },
  {
    name: 'a jump that does not count',
    landingStyle: 'telemark',
    countsForRecord: false,
  },
] as const)('$name is left out', ({ landingStyle, countsForRecord }) => {
  const first = addDistances(NO_JUMPS, [120])
  const next = addJump(
    first,
    { distance: 140, landingStyle },
    'none',
    countsForRecord,
  )

  expect(next).toEqual({
    list: [{ id: 1, distance: 120, wind: 'none' }],
    isRecord: false,
    nextId: 2,
  })
})

const FIVE_LONGEST = [
  { id: 5, distance: 104, wind: 'none' },
  { id: 4, distance: 103, wind: 'none' },
  { id: 6, distance: 102.5, wind: 'none' },
  { id: 3, distance: 102, wind: 'none' },
  { id: 2, distance: 101, wind: 'none' },
]

test.each([
  {
    name: 'a jump between them pushes out the shortest one',
    distances: [100, 101, 102, 103, 104, 102.5],
  },
  {
    name: 'a jump shorter than all of them is not added',
    distances: [100, 101, 102, 103, 104, 102.5, 90],
  },
])('with five jumps on the list $name', ({ distances }) => {
  expect(addDistances(NO_JUMPS, distances)).toMatchObject({
    list: FIVE_LONGEST,
    isRecord: false,
  })
})
