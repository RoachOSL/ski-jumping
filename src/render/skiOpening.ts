import { TUNING } from '../content/tuning.ts'
import { clamp, DEGREE } from '../simulation/exactMath.ts'

const UPRIGHT_LEAN = TUNING.uprightLeanDegrees * DEGREE
const OPEN_SKIS_LEAN = TUNING.lateBestLeanDegrees * DEGREE

export function openShare(lean: number): number {
  const share = (UPRIGHT_LEAN - lean) / (UPRIGHT_LEAN - OPEN_SKIS_LEAN)
  return clamp(share, 0, 1)
}
