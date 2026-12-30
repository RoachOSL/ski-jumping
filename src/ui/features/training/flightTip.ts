import { TUNING } from '@/content/tuning.ts'
import { DEGREE } from '@/simulation/exactMath.ts'
import type { JumpExplanation } from '@/simulation/jump/explainJump.ts'
import {
  FLIGHT_MOMENTS,
  meanOf,
  type FlightError,
  type FlightErrors,
  type FlightMoment,
} from '@/simulation/jump/flightErrors.ts'
import type { WindSample } from '@/simulation/wind/averageWind.ts'
import type { LandingStyle } from '@/simulation/jump/jump.ts'
import {
  rateError,
  type FlightMistake,
  type FlightPart,
} from './flightRating.ts'

const SMALLEST_COUNTED_LOSS = 1
const SHARE_OF_AVERAGE_THAT_STANDS_OUT = 1.25
const LARGEST_SHARE_LEFT_WITHOUT_WIND = 0.7

type FlightMetres = Pick<JumpExplanation['metres'], FlightPart>

type IgnoredWind = 'headwind' | 'tailwind'

type FlightTip =
  | {
      moment: FlightMoment
      mistake: Exclude<FlightMistake, 'unsteady' | 'swaying'>
    }
  | { ignoredWind: IgnoredWind }

export function chooseFlightTip(
  explanation: Pick<JumpExplanation, FlightPart | 'flightWind'> & {
    metres: FlightMetres
  },
  landingStyle: LandingStyle,
): FlightTip | null {
  const part = findCostlierPart(explanation.metres)
  const errors = explanation[part]
  const isLossCounted = explanation.metres[part] <= -SMALLEST_COUNTED_LOSS
  if (landingStyle === 'fall' || !isLossCounted || !errors) {
    return null
  }
  const ignoredWind =
    part === 'position'
      ? findIgnoredWind(errors.whole, explanation.flightWind)
      : null
  if (ignoredWind) {
    return { ignoredWind }
  }
  const moment = findWorstMoment(errors)
  const standsOut =
    errors[moment].size >= errors.whole.size * SHARE_OF_AVERAGE_THAT_STANDS_OUT
  const { mistake } = rateError(errors[moment], part)
  if (
    !standsOut ||
    !mistake ||
    mistake === 'unsteady' ||
    mistake === 'swaying'
  ) {
    return null
  }
  return { moment, mistake }
}

function findIgnoredWind(
  positionError: FlightError,
  flightWind: WindSample[],
): IgnoredWind | null {
  const { grade } = rateError(positionError, 'position')
  if (flightWind.length === 0 || grade === 'veryGood') {
    return null
  }
  const { mean, size } = positionError
  const headwind = meanOf(flightWind.map((sample) => sample.headwind))
  const errorOfIgnoring = -TUNING.headwindLeanShiftDegrees * DEGREE * headwind
  const sizeWithoutWind = Math.sqrt(
    size ** 2 - 2 * mean * errorOfIgnoring + errorOfIgnoring ** 2,
  )
  if (sizeWithoutWind > size * LARGEST_SHARE_LEFT_WITHOUT_WIND) {
    return null
  }
  return headwind > 0 ? 'headwind' : 'tailwind'
}

function findCostlierPart({ position, balance }: FlightMetres): FlightPart {
  return position <= balance ? 'position' : 'balance'
}

function findWorstMoment(errors: FlightErrors): FlightMoment {
  return FLIGHT_MOMENTS.reduce((worst, moment) =>
    errors[moment].size > errors[worst].size ? moment : worst,
  )
}
