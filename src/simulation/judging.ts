import type { FaultRule, JudgingRules } from '../content/scoring.ts'
import { clamp, DEGREE } from './exactMath.ts'
import type { JumpExplanation } from './explainJump.ts'
import type { FlightErrors } from './flightErrors.ts'
import type { JumpResult } from './jump.ts'
import { createRandom, type Random } from './random.ts'

const JUDGES_SEED_OFFSET = 104729

export type JudgedJump = Pick<
  JumpExplanation,
  'seed' | 'position' | 'balance'
> & { result: Pick<JumpResult, 'landingStyle'> }

export function giveMarks(
  jump: JudgedJump,
  judgeCount: number,
  rules: JudgingRules,
): number[] {
  const points = jumpPoints(jump, rules)
  const random = createRandom(jump.seed + JUDGES_SEED_OFFSET)
  return Array.from({ length: judgeCount }, () =>
    judgeMark(points, rules, random),
  )
}

function jumpPoints(jump: JudgedJump, rules: JudgingRules): number {
  return (
    rules.faultsNotSimulated +
    positionPoints(jump.position, rules.positionErrorDegrees) +
    balancePoints(jump.balance, rules.balanceError) +
    rules.landingPoints[jump.result.landingStyle]
  )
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
  const share = clamp(
    (error - rule.smallestSeen) / (rule.worst - rule.smallestSeen),
    0,
    1,
  )
  return share * rule.mostPoints
}

function judgeMark(
  points: number,
  rules: JudgingRules,
  random: Random,
): number {
  const difference = (random() * 2 - 1) * rules.largestJudgeDifference
  const mark = roundToStep(
    rules.highestMark - points + difference,
    rules.markStep,
  )
  return clamp(mark, 0, rules.highestMark)
}

function roundToStep(value: number, step: number): number {
  return Math.round(value / step) * step
}
