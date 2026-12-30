import { clamp, mix } from '../simulation/exactMath.ts'

export const WINDSOCK_STRIPES = 5
export const WINDSOCK_COLOURS = {
  empty: 0xf4f4ef,
  helps: 0x1f9d4d,
  hurts: 0xd62f2f,
  neutral: 0xef6c22,
}

const NOTICEABLE_SPEED = 0.5
const NOTICEABLE_LIFT = 0.5
const FULL_SPEED = 3
const WEAKEST_EFFECT = 0.2

export type WindEffect = 'helps' | 'hurts' | 'neutral'

export function windsockLift(speed: number): number {
  if (speed <= NOTICEABLE_SPEED) {
    return (speed / NOTICEABLE_SPEED) * NOTICEABLE_LIFT
  }
  const share = (speed - NOTICEABLE_SPEED) / (FULL_SPEED - NOTICEABLE_SPEED)
  return mix(NOTICEABLE_LIFT, 1, clamp(share, 0, 1))
}

export function filledStripes(speed: number): number {
  const share = clamp(speed / FULL_SPEED, 0, 1)
  return Math.round(share * WINDSOCK_STRIPES)
}

export function windEffect(headwind: number): WindEffect {
  if (Math.abs(headwind) < WEAKEST_EFFECT) {
    return 'neutral'
  }
  return headwind > 0 ? 'helps' : 'hurts'
}
