import { expect, test } from 'vitest'
import { summarizeErrors } from './flightErrors.ts'

test('tells the direction and the size of the errors', () => {
  expect(summarizeErrors([-2, 1, -2, 1, -2, 1])?.whole).toEqual({
    mean: -0.5,
    size: Math.sqrt(2.5),
  })
})

test('splits the flight into three equal parts', () => {
  expect(summarizeErrors([2, 2, 0, 0, -5, -5])).toMatchObject({
    start: { mean: 2, size: 2 },
    middle: { mean: 0, size: 0 },
    end: { mean: -5, size: 5 },
  })
})

test('does not judge a flight that is too short to split', () => {
  expect(summarizeErrors([])).toBeNull()
  expect(summarizeErrors([1, 2])).toBeNull()
})
