import { expect, test } from 'vitest'
import { DEGREE } from '../simulation/exactMath.ts'
import { rateError } from './flightRating.ts'

test.each([
  { mean: 1.4, size: 1.4, rating: 'good' },
  { mean: 1.5, size: 1.5, rating: 'upright' },
  { mean: 2, size: 4, rating: 'upright' },
  { mean: -2, size: 4, rating: 'flat' },
  { mean: 1.9, size: 4, rating: 'unsteady' },
  { mean: -1.9, size: 4, rating: 'unsteady' },
])(
  'rates a position off by $mean° with the size $size° as $rating',
  ({ mean, size, rating }) => {
    const error = { mean: mean * DEGREE, size: size * DEGREE }
    expect(rateError(error, 'position')).toBe(rating)
  },
)

test.each([
  { mean: 0.14, size: 0.14, rating: 'good' },
  { mean: 0.15, size: 0.15, rating: 'right' },
  { mean: 0.2, size: 0.4, rating: 'right' },
  { mean: -0.2, size: 0.4, rating: 'left' },
  { mean: 0.19, size: 0.4, rating: 'swaying' },
  { mean: -0.19, size: 0.4, rating: 'swaying' },
])(
  'rates a balance off by $mean with the size $size as $rating',
  ({ mean, size, rating }) => {
    expect(rateError({ mean, size }, 'balance')).toBe(rating)
  },
)
