import { expect, test } from 'vitest'
import { flightTimeOf, openShare } from './skiOpening.ts'

test.each([
  { name: 'together at the edge', flightTime: 0, share: 0 },
  { name: 'half open on the way', flightTime: 0.15, share: 0.5 },
  { name: 'fully open after 0.3 s', flightTime: 0.3, share: 1 },
  { name: 'still open late in the flight', flightTime: 4, share: 1 },
])('the skis are $name', ({ flightTime, share }) => {
  expect(openShare(flightTime)).toBeCloseTo(share)
})

test('the time on the inrun does not count as flight', () => {
  expect(flightTimeOf({ phase: 'inrun', time: 5, edgeTime: 0 })).toBe(0)
})

test('the flight time runs from the edge', () => {
  expect(flightTimeOf({ phase: 'flight', time: 7, edgeTime: 5 })).toBe(2)
})
