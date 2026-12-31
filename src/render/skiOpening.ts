import { shareBetween } from '../simulation/exactMath.ts'
import type { JumpState } from '../simulation/jump/jump.ts'

const OPEN_AFTER_SECONDS = 0.3

export function openShare(flightTime: number): number {
  return shareBetween(0, OPEN_AFTER_SECONDS, flightTime)
}

export function flightTimeOf({
  phase,
  time,
  edgeTime,
}: Pick<JumpState, 'phase' | 'time' | 'edgeTime'>): number {
  return phase === 'flight' ? time - edgeTime : 0
}
