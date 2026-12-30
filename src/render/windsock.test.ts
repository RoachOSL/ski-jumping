import { expect, test } from 'vitest'
import { filledStripes, windEffect, windsockLift } from './windsock.ts'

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

test.each([
  { speed: 0, stripes: 0 },
  { speed: 0.5, stripes: 1 },
  { speed: 1.5, stripes: 3 },
  { speed: 2.4, stripes: 4 },
  { speed: 3, stripes: 5 },
  { speed: 5, stripes: 5 },
])('a wind of $speed m/s fills $stripes stripes', ({ speed, stripes }) => {
  expect(filledStripes(speed)).toBe(stripes)
})

test.each([
  { wind: 'a headwind', headwind: 0.5, effect: 'helps' },
  { wind: 'a tailwind', headwind: -0.5, effect: 'hurts' },
  { wind: 'a headwind too weak to feel', headwind: 0.1, effect: 'neutral' },
  { wind: 'a tailwind too weak to feel', headwind: -0.1, effect: 'neutral' },
])('$wind counts as $effect', ({ headwind, effect }) => {
  expect(windEffect(headwind)).toBe(effect)
})
