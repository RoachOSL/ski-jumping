import {
  COMMON_SCORING,
  DISTANCE_SCORING,
  type ScoringRules,
} from '../content/scoring.ts'

export function scoringRulesFor(kPoint: number): ScoringRules {
  const distanceRules = DISTANCE_SCORING.find(
    ({ fromKPoint, belowKPoint }) =>
      kPoint >= fromKPoint && kPoint < belowKPoint,
  )
  if (!distanceRules) {
    throw new Error(`The rules give no points for a K ${kPoint} hill`)
  }
  const { kPointPoints, pointsPerMetre } = distanceRules
  return { ...COMMON_SCORING, kPointPoints, pointsPerMetre }
}
