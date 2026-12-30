import { clamp, mix } from '../simulation/exactMath.ts'
import { STRONGEST_WIND } from '../simulation/wind.ts'

const NOTICEABLE_SPEED = 0.5
const NOTICEABLE_LIFT = 0.5

export function windsockLift(speed: number): number {
  if (speed <= NOTICEABLE_SPEED) {
    return (speed / NOTICEABLE_SPEED) * NOTICEABLE_LIFT
  }
  const share = (speed - NOTICEABLE_SPEED) / (STRONGEST_WIND - NOTICEABLE_SPEED)
  return mix(NOTICEABLE_LIFT, 1, clamp(share, 0, 1))
}
