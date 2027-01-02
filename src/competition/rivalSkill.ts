import {
  GRADES,
  RIVAL_MISTAKES,
  RIVAL_STEADY_SKILL,
  type Grade,
  type GradeChances,
  type JumpPart,
  type MistakeRange,
  type RivalChances,
} from '../content/rivalMistakes.ts'
import { createRandom, type Random } from '../shared/random.ts'
import { SEED_OFFSETS } from '../shared/seedOffsets.ts'
import type { PlayerSkill } from '../simulation/jump/computerPlayer.ts'

export function drawRivalSkill(
  chances: RivalChances,
  jumpSeed: number,
): PlayerSkill {
  const random = createRandom(jumpSeed + SEED_OFFSETS.rival)
  const drawMistake = (part: JumpPart) =>
    drawFromRanges(
      RIVAL_MISTAKES[part][drawGrade(chances[part], random)],
      random,
    )
  return {
    ...RIVAL_STEADY_SKILL,
    takeOffDelay: drawMistake('takeOff'),
    takeOffSpread: 0,
    overlean: drawMistake('flight'),
    balanceReactionDelay: drawMistake('balance'),
    landingLead: drawMistake('landing'),
    landingSpread: 0,
    heldPull: null,
    correctsInrun: true,
    avoidsHardTelemark: true,
    ignoresWind: false,
  }
}

export function drawGrade(chances: GradeChances, random: Random): Grade {
  let remaining = random() * chances.reduce((sum, chance) => sum + chance, 0)
  return (
    GRADES.find((_, index) => {
      remaining -= chances[index] ?? 0
      return remaining < 0
    }) ?? 'weak'
  )
}

function drawFromRanges(
  ranges: readonly MistakeRange[],
  random: Random,
): number {
  const wholeWidth = ranges.reduce((sum, { from, to }) => sum + to - from, 0)
  let remaining = random() * wholeWidth
  for (const { from, to } of ranges) {
    if (remaining <= to - from) {
      return from + remaining
    }
    remaining -= to - from
  }
  return ranges.at(-1)?.to ?? 0
}
