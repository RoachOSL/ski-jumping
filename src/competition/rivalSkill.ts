import { mix } from '../simulation/exactMath.ts'
import type { PlayerSkill } from '../simulation/jump/computerPlayer.ts'

const WEAKEST_SKILL: PlayerSkill = {
  reactionDelay: 0.25,
  takeOffSpread: 0.095,
  landingLead: 0.6,
  landingSpread: 0.15,
  aimSpread: 1.05,
  heldPull: null,
  correctsInrun: true,
  avoidsHardTelemark: true,
  balanceChangeWhileLanding: 0.12,
  ignoresWind: false,
}

const STRONGEST_SKILL = {
  reactionDelay: 0.18,
  takeOffSpread: 0.022,
  landingLead: 0.48,
  landingSpread: 0.05,
  aimSpread: 0.2,
}

export function skillOfLevel(level: number): PlayerSkill {
  const between = (field: keyof typeof STRONGEST_SKILL) =>
    mix(WEAKEST_SKILL[field], STRONGEST_SKILL[field], level)
  return {
    ...WEAKEST_SKILL,
    reactionDelay: between('reactionDelay'),
    takeOffSpread: between('takeOffSpread'),
    landingLead: between('landingLead'),
    landingSpread: between('landingSpread'),
    aimSpread: between('aimSpread'),
  }
}
