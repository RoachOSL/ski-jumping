import type { Tuning } from '../../content/tuning.ts'
import { mix, shareBetween } from '../../shared/exactMath.ts'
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
  const hardestCleanImpact = hardestTelemarkImpact(tuning, balance)
  if (impactSpeed <= hardestCleanImpact) {
    return CLEAN_TELEMARK
  }
  const isFarOffBalance = Math.abs(balance) > tuning.fallTelemarkBalanceShare
  const isTooHardWhenSteady =
    impactSpeed > tuning.hardestSteadyTelemarkImpactSpeed
  const landingFault =
    isTooHardWhenSteady && !isFarOffBalance
      ? 'hard-telemark'
      : 'unsteady-telemark'
  if (impactSpeed <= hardestCleanImpact + tuning.slidingSkiExcessSpeed) {
    return { landingStyle: 'sliding-ski', landingFault }
  }
  return { landingStyle: isFarOffBalance ? 'fall' : 'touch', landingFault }
}
