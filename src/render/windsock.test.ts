import { expect, test } from 'vitest'
import { windsockLift } from './windsock.ts'

test.each([
  { wind: 'no wind', speed: 0, lift: 0 },
  { wind: 'half of a noticeable wind', speed: 0.25, lift: 0.25 },
  { wind: 'a noticeable wind', speed: 0.5, lift: 0.5 },
  { wind: 'a medium wind', speed: 1.75, lift: 0.75 },
  { wind: 'the full wind', speed: 3, lift: 1 },
  { wind: 'a wind above the full one', speed: 5, lift: 1 },
])('$wind lifts the windsock to $lift of the way', ({ speed, lift }) => {
  expect(windsockLift(speed)).toBeCloseTo(lift)
})
