import { clamp, mix } from '../simulation/exactMath.ts'

const NOTICEABLE_SPEED = 0.5
const NOTICEABLE_LIFT = 0.5
const FULL_SPEED = 3

export function windsockLift(speed: number): number {
  if (speed <= NOTICEABLE_SPEED) {
    return (speed / NOTICEABLE_SPEED) * NOTICEABLE_LIFT
  }
  const share = (speed - NOTICEABLE_SPEED) / (FULL_SPEED - NOTICEABLE_SPEED)
  return mix(NOTICEABLE_LIFT, 1, clamp(share, 0, 1))
}
