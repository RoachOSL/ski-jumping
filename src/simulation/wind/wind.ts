import type { WindSetting } from '../../content/wind.ts'
import { vectorLength } from '../../shared/exactMath.ts'
import {
  createOscillation,
  type Oscillation,
  type Random,
} from '../../shared/random.ts'

export type WindVector = { headwind: number; crosswind: number }

export const STRONGEST_WIND = 3

export function windSpeed(headwind: number, crosswind: number): number {
  return vectorLength(headwind, crosswind)
}

const DRIFT_RATE = 0.12

export function createWindField(
  { headwind, crosswind, gustStrength, driftStrength }: WindSetting,
  random: Random,
) {
  const along = createOscillation(random)
  const across = createOscillation(random)

  function variation(wave: Oscillation, time: number): number {
    const gust = gustStrength === 0 ? 0 : gustStrength * wave(time)
    const drift =
      driftStrength === 0 ? 0 : driftStrength * wave(time * DRIFT_RATE)
    return gust + drift
  }

  return (time: number, target: WindVector) => {
    const rawHeadwind = headwind + variation(along, time)
    const rawCrosswind = crosswind + variation(across, time)
    const speed = windSpeed(rawHeadwind, rawCrosswind)
    const factor = speed > STRONGEST_WIND ? STRONGEST_WIND / speed : 1
    target.headwind = rawHeadwind * factor
    target.crosswind = rawCrosswind * factor
  }
}
