export type Range = { from: number; to: number }

export type WindDay = {
  id: 'almostCalm' | 'light' | 'medium' | 'tailwind' | 'side' | 'changing'
  speed: Range
  degreesFromFront: Range
  driftStrength: number
  gustStrength: number
}

export type WindSetting = {
  id: 'none' | WindDay['id']
  headwind: number
  crosswind: number
  driftStrength: number
  gustStrength: number
}

export const CALM: WindSetting = {
  id: 'none',
  headwind: 0,
  crosswind: 0,
  driftStrength: 0,
  gustStrength: 0,
}

export const COMPETITION_WIND: WindSetting = {
  ...CALM,
  id: 'light',
  headwind: 0.5,
  crosswind: 0.2,
}

export const WIND_DAYS: WindDay[] = [
  {
    id: 'almostCalm',
    speed: { from: 0, to: 0.3 },
    degreesFromFront: { from: 0, to: 90 },
    driftStrength: 0.1,
    gustStrength: 0.1,
  },
  {
    id: 'light',
    speed: { from: 0.3, to: 1 },
    degreesFromFront: { from: 10, to: 25 },
    driftStrength: 0.2,
    gustStrength: 0.1,
  },
  {
    id: 'medium',
    speed: { from: 1, to: 2 },
    degreesFromFront: { from: 10, to: 25 },
    driftStrength: 0.3,
    gustStrength: 0.2,
  },
  {
    id: 'tailwind',
    speed: { from: 0.3, to: 1.5 },
    degreesFromFront: { from: 155, to: 170 },
    driftStrength: 0.25,
    gustStrength: 0.15,
  },
  {
    id: 'side',
    speed: { from: 0.5, to: 1.5 },
    degreesFromFront: { from: 80, to: 100 },
    driftStrength: 0.25,
    gustStrength: 0.15,
  },
  {
    id: 'changing',
    speed: { from: 0.5, to: 1.5 },
    degreesFromFront: { from: 0, to: 180 },
    driftStrength: 1,
    gustStrength: 0.7,
  },
]
