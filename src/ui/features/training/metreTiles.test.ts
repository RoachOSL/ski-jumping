import { expect, test } from 'vitest'
import { barShare, findWorstPart, type MetreAmounts } from './metreTiles.ts'

const NO_METRES: MetreAmounts = {
  inrun: 0,
  takeOff: 0,
  position: 0,
  balance: 0,
  landing: 0,
  wind: 0,
}

test('picks the largest loss as the worst part', () => {
  const metres: MetreAmounts = {
    inrun: -1.2,
    takeOff: -3.4,
    position: -6.9,
    balance: -2.5,
    landing: -0.4,
    wind: -1.8,
  }

  expect(findWorstPart(metres)).toBe('position')
})

test('does not pick a gain as the worst but gives it the longest bar', () => {
  const metres: MetreAmounts = {
    ...NO_METRES,
    position: -2,
    balance: -7.5,
    wind: 9,
  }

  expect(findWorstPart(metres)).toBe('balance')
  expect(barShare(metres, 'wind')).toBe(1)
})

test('finds no worst part and no bar when every value is zero', () => {
  expect(findWorstPart(NO_METRES)).toBeNull()
  expect(barShare(NO_METRES, 'balance')).toBe(0)
})

test('ignores the largest loss when it is only 4 cm', () => {
  expect(findWorstPart({ ...NO_METRES, position: -0.04 })).toBeNull()
})

test('scales a bar by the largest amount', () => {
  const metres: MetreAmounts = { ...NO_METRES, position: -0.6, balance: -6 }

  expect(barShare(metres, 'position')).toBeCloseTo(0.1, 5)
})
