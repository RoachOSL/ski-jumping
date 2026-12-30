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

test('a longer jump comes first and is a record', () => {
  const first = addJump(
    NO_JUMPS,
    { distance: 120, landingStyle: 'telemark' },
    'none',
    true,
  )
  const next = addJump(
    first,
    { distance: 120.5, landingStyle: 'telemark' },
    'none',
    true,
  )

  expect(next).toEqual({
    list: [
      { id: 2, distance: 120.5, wind: 'none' },
      { id: 1, distance: 120, wind: 'none' },
    ],
    isRecord: true,
    nextId: 3,
  })
})

test('an equal jump comes after the earlier one and is not a record', () => {
  const first = addJump(
    NO_JUMPS,
    { distance: 120, landingStyle: 'telemark' },
    'none',
    true,
  )
  const next = addJump(
    first,
    { distance: 120, landingStyle: 'telemark' },
    'steady',
    true,
  )

  expect(next).toEqual({
    list: [
      { id: 1, distance: 120, wind: 'none' },
      { id: 2, distance: 120, wind: 'steady' },
    ],
    isRecord: false,
    nextId: 3,
  })
})

test('a fall does not count and is not a record', () => {
  const first = addJump(
    NO_JUMPS,
    { distance: 120, landingStyle: 'telemark' },
    'none',
    true,
  )
  const next = addJump(
    first,
    { distance: 140, landingStyle: 'fall' },
    'none',
    true,
  )

  expect(next).toEqual({
    list: [{ id: 1, distance: 120, wind: 'none' }],
    isRecord: false,
    nextId: 2,
  })
})

test('a jump that does not count is left out', () => {
  const first = addJump(
    NO_JUMPS,
    { distance: 120, landingStyle: 'telemark' },
    'none',
    true,
  )
  const next = addJump(
    first,
    { distance: 140, landingStyle: 'telemark' },
    'none',
    false,
  )

  expect(next).toEqual({
    list: [{ id: 1, distance: 120, wind: 'none' }],
    isRecord: false,
    nextId: 2,
  })
})

test('only the five longest jumps stay, in order', () => {
  const afterFive = addDistances(NO_JUMPS, [100, 101, 102, 103, 104])
  const afterShorter = addDistances(afterFive, [102.5])

  expect(afterShorter.list).toEqual([
    { id: 5, distance: 104, wind: 'none' },
    { id: 4, distance: 103, wind: 'none' },
    { id: 6, distance: 102.5, wind: 'none' },
    { id: 3, distance: 102, wind: 'none' },
    { id: 2, distance: 101, wind: 'none' },
  ])
  expect(afterShorter.isRecord).toBe(false)

  const afterTooShort = addDistances(afterShorter, [90])

  expect(afterTooShort.list).toEqual([
    { id: 5, distance: 104, wind: 'none' },
    { id: 4, distance: 103, wind: 'none' },
    { id: 6, distance: 102.5, wind: 'none' },
    { id: 3, distance: 102, wind: 'none' },
    { id: 2, distance: 101, wind: 'none' },
  ])
})
