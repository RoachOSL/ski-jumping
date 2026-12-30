import { TUNING } from '../content/tuning.ts'
import { DEGREE, shareBetween } from '../simulation/exactMath.ts'

const UPRIGHT_LEAN = TUNING.uprightLeanDegrees * DEGREE
const OPEN_SKIS_LEAN = TUNING.uprightBestLeanDegrees * DEGREE

export function openShare(lean: number): number {
  return shareBetween(UPRIGHT_LEAN, OPEN_SKIS_LEAN, lean)
}
