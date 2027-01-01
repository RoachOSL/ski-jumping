import { expect, test } from 'vitest'
import { addJump, NO_JUMPS, type BestJumps } from './bestJumps.ts'

const LANDED = { landingStyle: 'telemark', points: 100, wind: 'none' } as const

function addDistances(jumps: BestJumps, distances: number[]): BestJumps {
  return distances.reduce(
    (previous, distance) =>
      addJump(previous, { ...LANDED, distance }, true, 'distance'),
    jumps,
  )
}

function idsOf({ list }: BestJumps): number[] {
  return list.map(({ id }) => id)
}

test('the first safe jump is on the list with its wind and is a record', () => {
  const next = addJump(
    NO_JUMPS,
    { distance: 90, points: 51.5, landingStyle: 'touch', wind: 'light' },
    true,
    'distance',
  )

  expect(next).toEqual({
    list: [{ id: 1, distance: 90, points: 51.5, wind: 'light' }],
    longest: 90,
    last: 90,
    lastPlace: 1,
    isRecord: true,
    nextId: 2,
  })
})

test.each([
  {
    name: 'a longer jump comes first and is a record',
    distance: 120.5,
    ids: [2, 1],
    longest: 120.5,
    isRecord: true,
  },
  {
    name: 'an equal jump comes after the earlier one and is not a record',
    distance: 120,
    ids: [1, 2],
    longest: 120,
    isRecord: false,
  },
])('$name', ({ distance, ids, longest, isRecord }) => {
  const next = addDistances(NO_JUMPS, [120, distance])

  expect(idsOf(next)).toEqual(ids)
  expect(next).toMatchObject({ longest, isRecord })
})

test.each([
  {
    name: 'a longer jump with fewer points comes second and is a record',
    jump: { distance: 125, points: 118 },
    ids: [1, 2],
    longest: 125,
    isRecord: true,
  },
  {
    name: 'a shorter jump with more points comes first and is not a record',
    jump: { distance: 118, points: 121 },
    ids: [2, 1],
    longest: 120,
    isRecord: false,
  },
])('ranked by points $name', ({ jump, ids, longest, isRecord }) => {
  const first = addJump(
    NO_JUMPS,
    { ...LANDED, distance: 120, points: 120 },
    true,
    'points',
  )
  const next = addJump(first, { ...LANDED, ...jump }, true, 'points')

  expect(idsOf(next)).toEqual(ids)
  expect(next).toMatchObject({ longest, isRecord })
})

test('the longest jump stays the record after it leaves the list', () => {
  const longButPoor = addJump(
    NO_JUMPS,
    { ...LANDED, distance: 140, points: 50 },
    true,
    'points',
  )
  const fiveBetter = [101, 102, 103, 104, 105].reduce(
    (jumps, distance) =>
      addJump(jumps, { ...LANDED, distance }, true, 'points'),
    longButPoor,
  )

  const next = addJump(fiveBetter, { ...LANDED, distance: 130 }, true, 'points')

  expect(idsOf(next)).not.toContain(1)
  expect(next).toMatchObject({ longest: 140, isRecord: false })
})

test.each([
  {
    name: 'a fall',
    landingStyle: 'fall',
    countsForRecord: true,
    last: 140,
  },
  {
    name: 'a jump that does not count',
    landingStyle: 'telemark',
    countsForRecord: false,
    last: 120,
  },
] as const)('$name is left out', ({ landingStyle, countsForRecord, last }) => {
  const first = addDistances(NO_JUMPS, [120])
  const next = addJump(
    first,
    { ...LANDED, distance: 140, landingStyle },
    countsForRecord,
    'distance',
  )

  expect(next).toEqual({ ...first, isRecord: false, last, lastPlace: null })
})

test('a shorter jump is the last one, but not the longest', () => {
  const next = addDistances(NO_JUMPS, [120, 110])

  expect(next).toMatchObject({ longest: 120, last: 110 })
})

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
  const next = addDistances(NO_JUMPS, distances)

  expect(next.list.map(({ distance }) => distance)).toEqual([
    104, 103, 102.5, 102, 101,
  ])
  expect(next.isRecord).toBe(false)
})

test.each([
  { name: 'the best jump', distance: 130, place: 1 },
  { name: 'a middle jump', distance: 115, place: 2 },
  { name: 'a jump too short for the list', distance: 90, place: null },
])('$name has the place $place', ({ distance, place }) => {
  const jumps = addDistances(NO_JUMPS, [120, 110, 105, 100, 95, distance])

  expect(jumps.lastPlace).toBe(place)
})

test('a fall after a good jump has no place', () => {
  const jumps = addJump(
    addDistances(NO_JUMPS, [120]),
    { ...LANDED, distance: 125, landingStyle: 'fall' },
    true,
    'distance',
  )

  expect(jumps.lastPlace).toBeNull()
})
