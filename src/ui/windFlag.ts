import { DEGREE, vectorLength } from '../simulation/exactMath.ts'

export type WindKind = 'calm' | 'headwind' | 'tailwind' | 'side'

const WEAKEST_NAMED_WIND = 0.2
const WIND_FOR_FULL_FLAG = 4

export function windSpeed(headwind: number, sideGust: number): number {
  return vectorLength(headwind, sideGust)
}

export function windKind(headwind: number, sideGust: number): WindKind {
  if (windSpeed(headwind, sideGust) < WEAKEST_NAMED_WIND) {
    return 'calm'
  }
  if (Math.abs(sideGust) > Math.abs(headwind)) {
    return 'side'
  }
  return headwind > 0 ? 'headwind' : 'tailwind'
}

export function flagAngle(headwind: number, sideGust: number): number {
  return Math.atan2(sideGust, -headwind) / DEGREE
}

export function flagLength(headwind: number, sideGust: number): number {
  if (windKind(headwind, sideGust) === 'calm') {
    return 0
  }
  return Math.min(windSpeed(headwind, sideGust) / WIND_FOR_FULL_FLAG, 1)
}
