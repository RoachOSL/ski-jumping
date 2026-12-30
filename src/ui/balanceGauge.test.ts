import { expect, test } from 'vitest'
import { arcPath, balanceAngle, freeBalanceShare } from './balanceGauge.ts'

test('a level balance leaves the marker upright', () => {
  expect(balanceAngle(0)).toBeCloseTo(0)
})

test('a positive balance turns the marker to the right, a negative one to the left', () => {
  expect(balanceAngle(1)).toBeCloseTo(-22.918, 2)
  expect(balanceAngle(-1)).toBeCloseTo(22.918, 2)
  expect(balanceAngle(0.5)).toBeCloseTo(-11.459, 2)
})

test('a balance beyond the scale stays at the end of the arc', () => {
  expect(balanceAngle(3)).toBeCloseTo(-22.918, 2)
})

test('the free balance is tighter on the inrun than in flight', () => {
  expect(freeBalanceShare('inrun')).toBe(0.18)
  expect(freeBalanceShare('flight')).toBe(0.21)
})

test('the full arc starts and ends at the edges of the scale', () => {
  const match = arcPath(1).match(
    /^M(-?[\d.]+) (-?[\d.]+)A.* (-?[\d.]+) (-?[\d.]+)$/,
  )
  const [, startX, startY, endX, endY] = match ?? []

  expect(Number(startX)).toBeCloseTo(36.4, 1)
  expect(Number(startY)).toBeCloseTo(22.8, 1)
  expect(Number(endX)).toBeCloseTo(363.6, 1)
  expect(Number(endY)).toBeCloseTo(22.8, 1)
})
