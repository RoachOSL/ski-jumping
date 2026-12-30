import type { JumpExplanation } from '@/simulation/jump/explainJump.ts'
import {
  FLIGHT_MOMENTS,
  type FlightErrors,
  type FlightMoment,
} from '@/simulation/jump/flightErrors.ts'
import type { LandingStyle } from '@/simulation/jump/jump.ts'
import {
  rateError,
  type FlightMistake,
  type FlightPart,
} from './flightRating.ts'

const SMALLEST_COUNTED_LOSS = 1
const SHARE_OF_AVERAGE_THAT_STANDS_OUT = 1.25

type FlightMetres = Pick<JumpExplanation['metres'], FlightPart>

type FlightTip = {
  moment: FlightMoment
  mistake: Exclude<FlightMistake, 'unsteady' | 'swaying'>
}

export function chooseFlightTip(
  explanation: Pick<JumpExplanation, FlightPart> & { metres: FlightMetres },
  landingStyle: LandingStyle,
): FlightTip | null {
  const part = findCostlierPart(explanation.metres)
  const errors = explanation[part]
  const isLossCounted = explanation.metres[part] <= -SMALLEST_COUNTED_LOSS
  if (landingStyle === 'fall' || !isLossCounted || !errors) {
    return null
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

function findCostlierPart({ position, balance }: FlightMetres): FlightPart {
  return position <= balance ? 'position' : 'balance'
}

function findWorstMoment(errors: FlightErrors): FlightMoment {
  return FLIGHT_MOMENTS.reduce((worst, moment) =>
    errors[moment].size > errors[worst].size ? moment : worst,
  )
}
