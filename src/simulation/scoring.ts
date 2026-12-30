import type { ScoringRules } from '../content/scoring.ts'

const TENTHS_PER_UNIT = 10
const HALF_METRE = 0.5

function toTenths(value: number): number {
  return Math.round(value * TENTHS_PER_UNIT)
}

function distancePointsTenths(
  distance: number,
  kPoint: number,
  rules: ScoringRules,
): number {
  const gain = Math.round((distance - kPoint) * toTenths(rules.pointsPerMetre))
  return Math.max(0, toTenths(rules.kPointPoints) + gain)
}

export function distancePoints(
  distance: number,
  kPoint: number,
  rules: ScoringRules,
): number {
  return distancePointsTenths(distance, kPoint, rules) / TENTHS_PER_UNIT
}

export function totalPoints(
  distance: number,
  judgesPoints: number,
  kPoint: number,
  rules: ScoringRules,
): number {
  const points =
    distancePointsTenths(distance, kPoint, rules) + toTenths(judgesPoints)
  return points / TENTHS_PER_UNIT
}

export function lengthToLead(
  leaderPoints: number,
  judgesPoints: number,
  kPoint: number,
  rules: ScoringRules,
): number {
  let distance = 0
  while (totalPoints(distance, judgesPoints, kPoint, rules) <= leaderPoints) {
    distance += HALF_METRE
  }
  return distance
}
