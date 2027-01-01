import { CALM, type WindSetting } from '../../content/wind.ts'

export const GUSTY_WIND: WindSetting = {
  id: 'changing',
  headwind: 0.45,
  crosswind: 0.3,
  driftStrength: 1.3,
  gustStrength: 0.85,
}

export const STEADY_LIGHT_WIND: WindSetting = {
  ...CALM,
  id: 'light',
  headwind: 0.5,
  crosswind: 0.2,
}

export function steadyHeadwind(headwind: number): WindSetting {
  return { ...CALM, id: 'medium', headwind }
}

export const STRONG_WIND: WindSetting = {
  ...CALM,
  id: 'medium',
  headwind: 2.2,
  gustStrength: 1.4,
}
