import { DEGREE } from '../simulation/exactMath.ts'
import { windSpeed } from '../simulation/wind.ts'

export type WindKind =
  'calm' | 'headwind' | 'tailwind' | 'fromLeft' | 'fromRight'

const WEAKEST_NAMED_WIND = 0.2
const WIND_FOR_FULL_NEEDLE = 4
const STRONG_WIND_SPEED = 2

export function windKind(headwind: number, crosswind: number): WindKind {
  if (windSpeed(headwind, crosswind) < WEAKEST_NAMED_WIND) {
    return 'calm'
  }
  if (Math.abs(crosswind) > Math.abs(headwind)) {
    return crosswind > 0 ? 'fromLeft' : 'fromRight'
  }
  return headwind > 0 ? 'headwind' : 'tailwind'
}

export function needleAngle(headwind: number, crosswind: number): number {
  return Math.atan2(crosswind, -headwind) / DEGREE
}

export function needleLength(headwind: number, crosswind: number): number {
  if (windKind(headwind, crosswind) === 'calm') {
    return 0
  }
  return Math.min(windSpeed(headwind, crosswind) / WIND_FOR_FULL_NEEDLE, 1)
}

export function isStrongWind(headwind: number, crosswind: number): boolean {
  return windSpeed(headwind, crosswind) >= STRONG_WIND_SPEED
}
