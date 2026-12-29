import { expect, test } from 'vitest'
import { DEGREE } from '../simulation/exactMath.ts'
import { rateError } from './flightRating.ts'

test.each([
  { mean: 1.4, size: 1.4, grade: 'veryGood', mistake: null },
  { mean: 1.6, size: 1.6, grade: 'good', mistake: null },
  { mean: 2.9, size: 2.9, grade: 'good', mistake: null },
  { mean: 3.1, size: 3.1, grade: 'slight', mistake: 'upright' },
  { mean: 4.9, size: 4.9, grade: 'slight', mistake: 'upright' },
  { mean: -5.1, size: 5.1, grade: 'clear', mistake: 'flat' },
  { mean: -8.9, size: 8.9, grade: 'clear', mistake: 'flat' },
  { mean: 9.1, size: 9.1, grade: 'strong', mistake: 'upright' },
  { mean: 2.1, size: 4, grade: 'slight', mistake: 'upright' },
  { mean: -2.1, size: 4, grade: 'slight', mistake: 'flat' },
  { mean: 1.9, size: 4, grade: 'slight', mistake: 'unsteady' },
  { mean: -1.9, size: 4, grade: 'slight', mistake: 'unsteady' },
])(
  'rates a position off by $mean° with the size $size° as $grade $mistake',
  ({ mean, size, grade, mistake }) => {
    const error = { mean: mean * DEGREE, size: size * DEGREE }
    expect(rateError(error, 'position')).toEqual({ grade, mistake })
  },
)

test.each([
  { mean: 0.09, size: 0.09, grade: 'veryGood', mistake: null },
  { mean: 0.11, size: 0.11, grade: 'good', mistake: null },
  { mean: 0.19, size: 0.19, grade: 'good', mistake: null },
  { mean: 0.21, size: 0.21, grade: 'slight', mistake: 'right' },
  { mean: -0.29, size: 0.29, grade: 'slight', mistake: 'left' },
  { mean: -0.31, size: 0.31, grade: 'clear', mistake: 'left' },
  { mean: 0.49, size: 0.49, grade: 'clear', mistake: 'right' },
  { mean: 0.51, size: 0.51, grade: 'strong', mistake: 'right' },
  { mean: 0.19, size: 0.4, grade: 'clear', mistake: 'swaying' },
  { mean: -0.19, size: 0.4, grade: 'clear', mistake: 'swaying' },
])(
  'rates a balance off by $mean with the size $size as $grade $mistake',
  ({ mean, size, grade, mistake }) => {
    expect(rateError({ mean, size }, 'balance')).toEqual({ grade, mistake })
  },
)
