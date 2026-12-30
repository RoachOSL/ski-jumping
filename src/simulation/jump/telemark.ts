import type { Tuning } from '../../content/tuning.ts'
import { mix, shareBetween } from '../exactMath.ts'
import type { LandingVerdict } from './jump.ts'

export const CLEAN_TELEMARK: LandingVerdict = {
  landingStyle: 'telemark',
  landingFault: null,
}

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

export function judgeTelemark(
  tuning: Tuning,
  impactSpeed: number,
  balance: number,
): LandingVerdict {
  const excess = impactSpeed - hardestTelemarkImpact(tuning, balance)
  if (excess <= 0) {
    return CLEAN_TELEMARK
  }
  const isFarOffBalance = Math.abs(balance) > tuning.fallTelemarkBalanceShare
  const isTooHardWhenSteady =
    impactSpeed > tuning.hardestSteadyTelemarkImpactSpeed
  const landingFault =
    isTooHardWhenSteady && !isFarOffBalance
      ? 'hard-telemark'
      : 'unsteady-telemark'
  if (excess <= tuning.slidingSkiExcessSpeed) {
    return { landingStyle: 'sliding-ski', landingFault }
  }
  return { landingStyle: isFarOffBalance ? 'fall' : 'touch', landingFault }
}
