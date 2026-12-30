import { expect, test } from 'vitest'
import { TUNING } from '@/content/tuning.ts'
import { DEGREE } from '@/simulation/exactMath.ts'
import {
  leanCorrection,
  leanFieldBottom,
  leanFieldTop,
  leanShare,
} from './leanGauge.ts'

test.each([
  { place: 'at the top for the most upright lean', degrees: 46, share: 0 },
  { place: 'in the middle for the middle lean', degrees: 33, share: 0.5 },
  { place: 'at the bottom for the flattest lean', degrees: 20, share: 1 },
  { place: 'at the top beyond the upright end', degrees: 60, share: 0 },
  { place: 'at the bottom beyond the flat end', degrees: 5, share: 1 },
])('the marker is $place', ({ degrees, share }) => {
  expect(leanShare(degrees * DEGREE)).toBeCloseTo(share)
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

test.each([
  { wind: 'headwind', degrees: TUNING.flattestBestLeanDegrees },
  { wind: 'tailwind', degrees: TUNING.uprightBestLeanDegrees },
])('the whole field stays on the bar in the strongest $wind', ({ degrees }) => {
  const bestLean = degrees * DEGREE

  expect(leanFieldBottom(bestLean) - leanFieldTop(bestLean)).toBeCloseTo(
    0.1538,
    4,
  )
})

test.each([
  { name: 'too upright', lean: 28, bestLean: 25, cue: 'pullBack' },
  { name: 'too flat', lean: 22, bestLean: 25, cue: 'pushForward' },
  {
    name: 'close to the best lean',
    lean: 26,
    bestLean: 25,
    cue: 'holdPosition',
  },
  {
    name: 'too flat late in the flight',
    lean: 28,
    bestLean: 38,
    cue: 'pushForward',
  },
])('a jumper who is $name sees the cue $cue', ({ lean, bestLean, cue }) => {
  expect(leanCorrection(lean * DEGREE, bestLean * DEGREE)).toBe(cue)
})
