export type ScoringRules = {
  kPointPoints: number
  pointsPerMetre: number
  countedMarks: number
  metresPerWindSpeed: { headwind: number; tailwind: number }
}

export const LARGE_HILL_SCORING: ScoringRules = {
  kPointPoints: 60,
  pointsPerMetre: 1.8,
  countedMarks: 3,
  metresPerWindSpeed: { headwind: 4.1, tailwind: 4.5 },
}

export const GOOD_MARK = 18

export type FaultRule = {
  smallestSeen: number
  worst: number
  mostPoints: number
}

export type JudgingRules = {
  highestMark: number
  markStep: number
  faultsNotSimulated: number
  largestJudgeDifference: number
  positionErrorDegrees: FaultRule
  balanceError: FaultRule
  landingPoints: {
    telemark: number
    'two-feet': number
    touch: number
    fall: number
  }
}

export const JUDGING: JudgingRules = {
  highestMark: 20,
  markStep: 0.5,
  faultsNotSimulated: 1,
  largestJudgeDifference: 0.5,
  positionErrorDegrees: { smallestSeen: 1.5, worst: 12, mostPoints: 3 },
  balanceError: { smallestSeen: 0.1, worst: 0.5, mostPoints: 1 },
  landingPoints: { telemark: 0, 'two-feet': 3, touch: 4.5, fall: 10 },
}
