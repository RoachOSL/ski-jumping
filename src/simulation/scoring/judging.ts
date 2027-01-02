import type { FaultRule, JudgingRules } from '../../content/scoring.ts'
import { clamp, DEGREE, shareBetween } from '../../shared/exactMath.ts'
import type { JumpExplanation } from '../jump/explainJump.ts'
import type { FlightErrors } from '../jump/flightErrors.ts'
import type { JumpResult } from '../jump/jump.ts'
import { createRandom, type Random } from '../../shared/random.ts'
import { drawByChance } from '../../shared/drawByChance.ts'
import { SEED_OFFSETS } from '../../shared/seedOffsets.ts'

export type JudgedJump = Pick<
  JumpExplanation,
  'seed' | 'position' | 'balance'
> & { result: Pick<JumpResult, 'landingStyle'> }

export function giveMarks(
  jump: JudgedJump,
  judgeCount: number,
  rules: JudgingRules,
): number[] {
  const mark = markBeforeJudges(jump, rules)
  const random = createRandom(jump.seed + SEED_OFFSETS.judges)
  return Array.from({ length: judgeCount }, () =>
    judgeMark(mark, rules, random),
  )
}

function markBeforeJudges(jump: JudgedJump, rules: JudgingRules): number {
  const points =
    outrunPoints(jump.seed, rules.outrun) +
    positionPoints(jump.position, rules.positionErrorDegrees) +
    balancePoints(jump.balance, rules.balanceError) +
    rules.landingPoints[jump.result.landingStyle]
  return roundToStep(rules.highestMark - points, rules.markStep)
}

function outrunPoints(seed: number, outrun: JudgingRules['outrun']): number {
  const drawOutrun = createRandom(seed + SEED_OFFSETS.outrun)
  const isClean = drawOutrun() < outrun.cleanChance
  return isClean ? outrun.cleanPoints : outrun.usualPoints
}

function positionPoints(
  position: FlightErrors | null,
  rule: FaultRule,
): number {
  return position === null
    ? rule.mostPoints
    : faultPoints(position.whole.size / DEGREE, rule)
}

function balancePoints(balance: FlightErrors | null, rule: FaultRule): number {
  return balance === null
    ? rule.mostPoints
    : faultPoints(balance.whole.size, rule)
}

function faultPoints(error: number, rule: FaultRule): number {
  return shareBetween(rule.smallestSeen, rule.worst, error) * rule.mostPoints
}

function judgeMark(mark: number, rules: JudgingRules, random: Random): number {
  const difference = drawByChance(
    rules.judgeDifferences,
    (option) => option.chance,
    random,
  ).points
  return clamp(mark + difference, 0, rules.highestMark)
}

function roundToStep(value: number, step: number): number {
  return Math.round(value / step) * step
}
