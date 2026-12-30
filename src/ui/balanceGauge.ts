import { TUNING } from '../content/tuning.ts'
import { DEGREE, clamp } from '../simulation/exactMath.ts'
import type { Phase } from '../simulation/jump.ts'

const ARC_HALF_ANGLE = 0.4
const ARC_HALF_ANGLE_DEGREES = ARC_HALF_ANGLE / DEGREE
const STEADY_FLIGHT_BALANCE_SHARE = 0.21
export const ARC_CENTRE_X = 200
export const ARC_CENTRE_Y = -364
const ARC_RADIUS = 420

export function balanceAngle(balance: number): number {
  return -clamp(balance, -1, 1) * ARC_HALF_ANGLE_DEGREES
}

export function freeBalanceShare(phase: Phase): number {
  return phase === 'inrun'
    ? TUNING.inrunFreeBalanceShare
    : STEADY_FLIGHT_BALANCE_SHARE
}

export function arcPath(share: number): string {
  const angle = share * ARC_HALF_ANGLE
  const offset = ARC_RADIUS * Math.sin(angle)
  const y = ARC_CENTRE_Y + ARC_RADIUS * Math.cos(angle)
  const left = ARC_CENTRE_X - offset
  const right = ARC_CENTRE_X + offset
  return `M${left} ${y}A${ARC_RADIUS} ${ARC_RADIUS} 0 0 0 ${right} ${y}`
}
