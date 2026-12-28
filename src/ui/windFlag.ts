import { clamp, DEGREE, vectorLength } from '../simulation/exactMath.ts'

export type WindKind = 'calm' | 'headwind' | 'tailwind' | 'side'

const WEAKEST_NAMED_WIND = 0.2
const WIND_FOR_FULL_FLAG = 2
const SHORTEST_FLAG = 0.4

export function windKind(headwind: number, sideGust: number): WindKind {
  if (Math.abs(headwind) >= WEAKEST_NAMED_WIND) {
    return headwind > 0 ? 'headwind' : 'tailwind'
  }
  return Math.abs(sideGust) >= WEAKEST_NAMED_WIND ? 'side' : 'calm'
}

export function shownWindSpeed(headwind: number, sideGust: number): number {
  return windKind(headwind, sideGust) === 'side'
    ? Math.abs(sideGust)
    : Math.abs(headwind)
}

export function flagAngle(headwind: number, sideGust: number): number {
  return Math.atan2(sideGust, -headwind) / DEGREE
}

export function flagLength(headwind: number, sideGust: number): number {
  const strength = vectorLength(headwind, sideGust) / WIND_FOR_FULL_FLAG
  return clamp(strength, SHORTEST_FLAG, 1)
}
