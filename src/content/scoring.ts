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

export const FIXED_MARKS = {
  landed: [18, 18.5, 18, 17.5, 18.5],
  fallen: [9, 9.5, 9, 8.5, 9.5],
}
