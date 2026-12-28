export type WindSetting = {
  id: 'none' | 'steady' | 'gusts' | 'strong'
  headwind: number
  gustStrength: number
}

export const CALM: WindSetting = { id: 'none', headwind: 0, gustStrength: 0 }

export const STRONG_WIND: WindSetting = {
  id: 'strong',
  headwind: 2.2,
  gustStrength: 1.4,
}

export const WIND_SETTINGS: WindSetting[] = [
  CALM,
  { id: 'steady', headwind: 1.5, gustStrength: 0 },
  { id: 'gusts', headwind: 0.5, gustStrength: 1.5 },
  STRONG_WIND,
]
