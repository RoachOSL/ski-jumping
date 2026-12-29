import { DEGREE } from '../simulation/exactMath.ts'
import type { FlightError } from '../simulation/flightErrors.ts'

export const FLIGHT_PARTS = ['position', 'balance'] as const

export type FlightPart = (typeof FLIGHT_PARTS)[number]

export type FlightRating =
  'good' | 'unsteady' | 'swaying' | 'upright' | 'flat' | 'left' | 'right'

const POSITION_ERROR_LIMIT_DEGREES = 1.5

const ERROR_LIMIT = {
  position: POSITION_ERROR_LIMIT_DEGREES * DEGREE,
  balance: 0.15,
}

const RATINGS = {
  position: { changing: 'unsteady', positive: 'upright', negative: 'flat' },
  balance: { changing: 'swaying', positive: 'right', negative: 'left' },
} as const

export function rateError(
  { mean, size }: FlightError,
  part: FlightPart,
): FlightRating {
  if (size < ERROR_LIMIT[part]) {
    return 'good'
  }
  if (Math.abs(mean) < size / 2) {
    return RATINGS[part].changing
  }
  return mean > 0 ? RATINGS[part].positive : RATINGS[part].negative
}
