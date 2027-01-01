import type { PlayedJump } from '../../competition/competition.ts'
import { LARGE_HILL } from '../../content/hill.ts'
import { TUNING } from '../../content/tuning.ts'
import { CALM } from '../../content/wind.ts'
import type { FlightErrors } from '../../simulation/jump/flightErrors.ts'
import { createHill } from '../../simulation/jump/hill.ts'
import type { JumpSetup } from '../../simulation/jump/jump.ts'

const hill = createHill(LARGE_HILL)

export function aJumpSetup(changes: Partial<JumpSetup> = {}): JumpSetup {
  return { hill, tuning: TUNING, wind: CALM, seed: 1, ...changes }
}

export function aPlayedJump(distance: number, windStart = 0): PlayedJump {
  return {
    seed: 1,
    windStart,
    result: { distance, landingStyle: 'telemark' },
    position: null,
    balance: null,
    flightWind: [{ distance, headwind: 0 }],
  }
}

export function flightErrorsOf(size: number): FlightErrors {
  const error = { mean: 0, size }
  return { whole: error, start: error, middle: error, end: error }
}
