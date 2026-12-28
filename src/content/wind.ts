export type WindSetting = {
  id: 'none' | 'steady' | 'gusts'
  headwind: number
  gustStrength: number
}

export const WIND_SETTINGS: WindSetting[] = [
  { id: 'none', headwind: 0, gustStrength: 0 },
  { id: 'steady', headwind: 1.5, gustStrength: 0 },
  { id: 'gusts', headwind: 0.5, gustStrength: 1.5 },
]

export const CALM: WindSetting = { id: 'none', headwind: 0, gustStrength: 0 }
