export type WindMeasurement = { share: number; weight: number }

export type ScoringRules = {
  kPointPoints: number
  pointsPerMetre: number
  countedMarks: number
  metresPerWindSpeed: { headwind: number; tailwind: number }
  windMeasurements: WindMeasurement[]
}

export const LARGE_HILL_SCORING: ScoringRules = {
  kPointPoints: 60,
  pointsPerMetre: 1.8,
  countedMarks: 3,
  metresPerWindSpeed: { headwind: 4.1, tailwind: 4.5 },
  windMeasurements: [
    { share: 0.1, weight: 10 },
    { share: 0.26, weight: 10 },
    { share: 0.42, weight: 20 },
    { share: 0.57, weight: 20 },
    { share: 0.73, weight: 15 },
    { share: 0.89, weight: 15 },
    { share: 1.05, weight: 10 },
  ],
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
    'sliding-ski': number
    'two-feet': number
    touch: number
    fall: number
  }
}

export const JUDGING: JudgingRules = {
  highestMark: 20,
  markStep: 0.5,
  faultsNotSimulated: 1,
  largestJudgeDifference: 0.75,
  positionErrorDegrees: { smallestSeen: 1.5, worst: 14, mostPoints: 2.5 },
  balanceError: { smallestSeen: 0.1, worst: 0.5, mostPoints: 1 },
  landingPoints: {
    telemark: 0,
    'sliding-ski': 1.5,
    'two-feet': 3,
    touch: 4.5,
    fall: 10,
  },
}
