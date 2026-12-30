import { TUNING } from '@/content/tuning.ts'
import { clamp, DEGREE } from '@/simulation/exactMath.ts'
import { leanLimits } from '@/simulation/jump/jump.ts'

const { uprightLean, leanRange } = leanLimits(TUNING)
const LEAN_TOLERANCE = 2 * DEGREE

export function leanShare(lean: number): number {
  return clamp((uprightLean - lean) / leanRange, 0, 1)
}

export function leanFieldTop(bestLean: number): number {
  return leanShare(bestLean + LEAN_TOLERANCE)
}

export function leanFieldBottom(bestLean: number): number {
  return leanShare(bestLean - LEAN_TOLERANCE)
}

export function leanCorrection(lean: number, bestLean: number) {
  if (lean - bestLean > LEAN_TOLERANCE) {
    return 'pullBack'
  }
  if (bestLean - lean > LEAN_TOLERANCE) {
    return 'pushForward'
  }
  return 'holdPosition'
}
