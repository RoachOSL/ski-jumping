import { clamp, DEGREE } from '../simulation/exactMath.ts'

const LARGEST_SHOWN_ERROR = 26 * DEGREE
const ERROR_WHERE_SCALE_TIGHTENS = 22 * DEGREE

export function leanMarkerShare(leanError: number): number {
  const share = 0.5 - tighten(leanError) / (2 * tighten(LARGEST_SHOWN_ERROR))
  return clamp(share, 0, 1)
}

function tighten(error: number): number {
  return error / (Math.abs(error) + ERROR_WHERE_SCALE_TIGHTENS)
}
