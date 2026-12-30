export type ScoringRules = {
  kPointPoints: number
  pointsPerMetre: number
  countedMarks: number
}

export const LARGE_HILL_SCORING: ScoringRules = {
  kPointPoints: 60,
  pointsPerMetre: 1.8,
  countedMarks: 3,
}

export const GOOD_MARK = 18
