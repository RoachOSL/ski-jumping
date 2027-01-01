import {
  STRONGEST_RIVAL_SKILL,
  WEAKEST_RIVAL_SKILL,
} from '../content/competition.ts'
import { mix } from '../simulation/exactMath.ts'
import type { PlayerSkill } from '../simulation/jump/computerPlayer.ts'

export function skillOfLevel(level: number): PlayerSkill {
  const between = (field: keyof typeof WEAKEST_RIVAL_SKILL) =>
    mix(WEAKEST_RIVAL_SKILL[field], STRONGEST_RIVAL_SKILL[field], level)
  return {
    reactionDelay: between('reactionDelay'),
    takeOffSpread: between('takeOffSpread'),
    landingLead: between('landingLead'),
    landingSpread: between('landingSpread'),
    aimSpread: between('aimSpread'),
    overleanSpread: between('overleanSpread'),
    balanceChangeWhileLanding: between('balanceChangeWhileLanding'),
    heldPull: null,
    correctsInrun: true,
    avoidsHardTelemark: true,
    ignoresWind: false,
  }
}
