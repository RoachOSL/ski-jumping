import { expect, test } from 'vitest'
import { DEGREE } from '../simulation/exactMath.ts'
import {
  leanCorrection,
  leanFieldBottom,
  leanFieldTop,
  leanShare,
} from './leanGauge.ts'

test('the marker shows the lean from the upright top to the flattest bottom', () => {
  expect(leanShare(46 * DEGREE)).toBeCloseTo(0)
  expect(leanShare(33 * DEGREE)).toBeCloseTo(0.5)
  expect(leanShare(20 * DEGREE)).toBeCloseTo(1)
})

test('the marker stays on the bar beyond both ends of the scale', () => {
  expect(leanShare(60 * DEGREE)).toBeCloseTo(0)
  expect(leanShare(5 * DEGREE)).toBeCloseTo(1)
})

test('the marker moves evenly along the bar', () => {
  const nearUpright = leanShare(44 * DEGREE) - leanShare(46 * DEGREE)
  const nearFlat = leanShare(22 * DEGREE) - leanShare(24 * DEGREE)

  expect(nearUpright).toBeCloseTo(0.0769, 4)
  expect(nearFlat).toBeCloseTo(0.0769, 4)
  expect(nearUpright).toBeCloseTo(nearFlat)
})

test('the field moves with the best lean while the marker stands still', () => {
  expect(leanFieldTop(25 * DEGREE)).toBeCloseTo(0.7308, 4)
  expect(leanFieldBottom(25 * DEGREE)).toBeCloseTo(0.8846, 4)
  expect(leanFieldTop(38 * DEGREE)).toBeCloseTo(0.2308, 4)
  expect(leanFieldBottom(38 * DEGREE)).toBeCloseTo(0.3846, 4)
})

test('the field stays on the bar at the flattest best lean', () => {
  expect(leanFieldTop(19 * DEGREE)).toBeCloseTo(0.9615, 4)
  expect(leanFieldBottom(19 * DEGREE)).toBeCloseTo(1)
})

test('the cue points back to the best lean from either side', () => {
  expect(leanCorrection(28 * DEGREE, 25 * DEGREE)).toBe('pullBack')
  expect(leanCorrection(22 * DEGREE, 25 * DEGREE)).toBe('pushForward')
  expect(leanCorrection(26 * DEGREE, 25 * DEGREE)).toBe('holdPosition')
  expect(leanCorrection(28 * DEGREE, 38 * DEGREE)).toBe('pushForward')
})
