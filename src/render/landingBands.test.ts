import { expect, test } from 'vitest'
import { LARGE_HILL } from '../content/hill.ts'
import { createHill } from '../simulation/jump/hill.ts'
import { landingBands } from './landingBands.ts'

const hill = createHill(LARGE_HILL)
const { blue, red, green } = landingBands(hill)

test('the red band runs from the K point to the hill size', () => {
  expect(red.from).toBe(120)
  expect(red.to).toBeCloseTo(133.3, 1)
})

test('the blue band is as long as the red one and ends at the K point', () => {
  expect(blue.from).toBeCloseTo(106.7, 1)
  expect(blue.to).toBe(120)
})

test('the green band is as long as the red one and ends at the fall line', () => {
  expect(green.to - green.from).toBeCloseTo(red.to - red.from)
  expect(hill.landing.slopeAt(hill.xAtDistance(green.to) + 0.1)).toBeCloseTo(0)
  expect(hill.landing.slopeAt(hill.xAtDistance(green.from))).toBeLessThan(-0.05)
})
