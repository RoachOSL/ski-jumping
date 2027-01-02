import { expect, test } from 'vitest'
import { lowestFreeNumber, readNumberedJumper } from './numberedJumper.ts'
import { aNumberedJumper } from '../test/mothers/jumperMother.ts'

test.each([
  { name: 'the smallest', number: 1, expected: 1 },
  { name: 'the largest', number: 99, expected: 99 },
  { name: 'zero', number: 0, expected: 1 },
  { name: 'too large', number: 100, expected: 1 },
  { name: 'a fraction', number: 7.5, expected: 1 },
  { name: 'a text', number: '7', expected: 1 },
])('$name is read as $expected', ({ number, expected }) => {
  expect(readNumberedJumper({ ...aNumberedJumper(), number }).number).toBe(
    expected,
  )
})

test('a wrong number keeps the names and the country', () => {
  const jumper = aNumberedJumper()

  expect(readNumberedJumper({ ...jumper, number: 500 })).toEqual({
    ...jumper,
    number: 1,
  })
})

test.each([
  { takenNumbers: [], expected: 1 },
  { takenNumbers: [1, 2], expected: 3 },
  { takenNumbers: [2], expected: 1 },
  { takenNumbers: [1, 3], expected: 2 },
])(
  'the lowest free number beside $takenNumbers is $expected',
  ({ takenNumbers, expected }) => {
    expect(lowestFreeNumber(takenNumbers)).toBe(expected)
  },
)
