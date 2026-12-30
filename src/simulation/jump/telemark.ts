import type { Tuning } from '../../content/tuning.ts'
import { mix, shareBetween } from '../exactMath.ts'

export function hardestTelemarkImpact(tuning: Tuning, balance: number): number {
  const shakiness = shareBetween(
    0,
    tuning.shakyTelemarkBalanceShare,
    Math.abs(balance),
  )
  return mix(
    tuning.hardestSteadyTelemarkImpactSpeed,
    tuning.hardestShakyTelemarkImpactSpeed,
    shakiness,
  )
}
