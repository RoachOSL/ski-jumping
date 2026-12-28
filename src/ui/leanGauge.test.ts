import { expect, test } from 'vitest'
import { STRONG_WIND } from '../content/wind.ts'
import { TUNING } from '../content/tuning.ts'
import { DEGREE } from '../simulation/exactMath.ts'
import { leanCorrection, leanMarkerShare } from './leanGauge.ts'

const errorAfterTakeOff =
  (TUNING.uprightLeanDegrees - TUNING.earlyBestLeanDegrees) * DEGREE

test('the marker stands in the middle at the best lean', () => {
  expect(leanMarkerShare(0)).toBe(0.5)
})

test('the marker answers the first movement after the take-off, also in the strongest gust', () => {
  const strongestGust = STRONG_WIND.headwind + STRONG_WIND.gustStrength
  const shift = -TUNING.headwindLeanShiftDegrees * strongestGust * DEGREE
  for (const error of [errorAfterTakeOff, errorAfterTakeOff + shift]) {
    const moved = leanMarkerShare(error - 2 * DEGREE) - leanMarkerShare(error)

    expect(moved).toBeGreaterThan(0.015)
  }
})

test('the marker is above the middle when too upright and below when too flat', () => {
  expect(leanMarkerShare(5 * DEGREE)).toBeLessThan(0.35)
  expect(leanMarkerShare(-5 * DEGREE)).toBeGreaterThan(0.65)
  expect(leanMarkerShare(90 * DEGREE)).toBe(0)
  expect(leanMarkerShare(-90 * DEGREE)).toBe(1)
})

test('the training cue points back to the target from either side', () => {
  expect(leanCorrection(leanMarkerShare(3 * DEGREE))).toBe('pullBack')
  expect(leanCorrection(leanMarkerShare(-3 * DEGREE))).toBe('pushForward')
  expect(leanCorrection(leanMarkerShare(DEGREE))).toBe('holdPosition')
})
