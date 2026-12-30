export type WindSetting = {
  id: 'none' | 'light' | 'steady' | 'tailwind' | 'side' | 'gusts' | 'strong'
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

export const LIGHT_WIND: WindSetting = {
  ...CALM,
  id: 'light',
  headwind: 0.5,
  crosswind: 0.2,
}

export const COMPETITION_WIND = LIGHT_WIND

export const CHANGING_WIND: WindSetting = {
  id: 'gusts',
  headwind: 0.45,
  crosswind: 0.3,
  driftStrength: 1.3,
  gustStrength: 0.85,
}

export const STRONG_WIND: WindSetting = {
  ...CALM,
  id: 'strong',
  headwind: 2.2,
  gustStrength: 1.4,
}

export const WIND_SETTINGS: WindSetting[] = [
  CALM,
  LIGHT_WIND,
  { ...CALM, id: 'steady', headwind: 1.5 },
  { ...CALM, id: 'tailwind', headwind: -1.5 },
  { ...CALM, id: 'side', crosswind: 1.5 },
  CHANGING_WIND,
  STRONG_WIND,
]
