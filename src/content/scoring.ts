export type WindMeasurement = { share: number; weight: number }

export type ScoringRules = {
  kPointPoints: number
  pointsPerMetre: number
  countedMarks: number
  metresPerWindSpeed: { headwind: number; tailwind: number }
  windMeasurements: WindMeasurement[]
}

export type DistanceScoring = Pick<
  ScoringRules,
  'kPointPoints' | 'pointsPerMetre'
> & { fromKPoint: number; belowKPoint: number }

export const DISTANCE_SCORING: DistanceScoring[] = [
  {
    fromKPoint: 20,
    belowKPoint: 25,
    kPointPoints: 60,
    pointsPerMetre: 4.8,
  },
  {
    fromKPoint: 25,
    belowKPoint: 30,
    kPointPoints: 60,
    pointsPerMetre: 4.4,
  },
  {
    fromKPoint: 30,
    belowKPoint: 35,
    kPointPoints: 60,
    pointsPerMetre: 4,
  },
  {
    fromKPoint: 35,
    belowKPoint: 40,
    kPointPoints: 60,
    pointsPerMetre: 3.6,
  },
  {
    fromKPoint: 40,
    belowKPoint: 50,
    kPointPoints: 60,
    pointsPerMetre: 3.2,
  },
  {
    fromKPoint: 50,
    belowKPoint: 60,
    kPointPoints: 60,
    pointsPerMetre: 2.8,
  },
  {
    fromKPoint: 60,
    belowKPoint: 70,
    kPointPoints: 60,
    pointsPerMetre: 2.4,
  },
  {
    fromKPoint: 70,
    belowKPoint: 80,
    kPointPoints: 60,
    pointsPerMetre: 2.2,
  },
  {
    fromKPoint: 80,
    belowKPoint: 100,
    kPointPoints: 60,
    pointsPerMetre: 2,
  },
  {
    fromKPoint: 100,
    belowKPoint: 135,
    kPointPoints: 60,
    pointsPerMetre: 1.8,
  },
  {
    fromKPoint: 135,
    belowKPoint: 165,
    kPointPoints: 60,
    pointsPerMetre: 1.6,
  },
  {
    fromKPoint: 180,
    belowKPoint: Infinity,
    kPointPoints: 120,
    pointsPerMetre: 1.2,
  },
]

export const COMMON_SCORING: Omit<
  ScoringRules,
  'kPointPoints' | 'pointsPerMetre'
> = {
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
  outrun: { usualPoints: number; cleanPoints: number; cleanChance: number }
  judgeDifferences: readonly { points: number; chance: number }[]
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
  outrun: { usualPoints: 1, cleanPoints: 0.5, cleanChance: 0.3 },
  judgeDifferences: [
    { points: -1, chance: 0.15 },
    { points: -0.5, chance: 0.15 },
    { points: 0, chance: 0.4 },
    { points: 0.5, chance: 0.15 },
    { points: 1, chance: 0.15 },
  ],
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
