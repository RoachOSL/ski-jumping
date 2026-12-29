import { CONTROL_SETTINGS, type ControlSettings } from '../content/controls.ts'
import { TUNING, type Tuning } from '../content/tuning.ts'
import type { JumpParameters } from '../game.ts'

type TuningSlider<Key> = {
  key: Key
  min: number
  max: number
  step: number
  unit: 'ms' | 'px' | 'share'
}

export const PHYSICS_SLIDERS = [
  { key: 'inrunDriftShare', min: 0, max: 0.6, step: 0.01, unit: 'share' },
  { key: 'inrunTugChance', min: 0, max: 1, step: 0.05, unit: 'share' },
  { key: 'lateTakeOffTimeLimit', min: 40, max: 300, step: 5, unit: 'ms' },
  { key: 'fullLeanPenaltyTime', min: 105, max: 250, step: 5, unit: 'ms' },
  { key: 'leanResponseTime', min: 20, max: 250, step: 5, unit: 'ms' },
] as const satisfies readonly TuningSlider<keyof Tuning>[]

export const CONTROL_SLIDERS = [
  { key: 'pixelsForFullPull', min: 50, max: 600, step: 1, unit: 'px' },
  { key: 'pixelsForFullSideOnInrun', min: 50, max: 800, step: 1, unit: 'px' },
  { key: 'pixelsForFullSideInFlight', min: 50, max: 800, step: 1, unit: 'px' },
] as const satisfies readonly TuningSlider<keyof ControlSettings>[]

export const DEFAULT_JUMP_PARAMETERS: JumpParameters = Object.freeze({
  tuning: Object.freeze({ ...TUNING }),
  controls: Object.freeze({ ...CONTROL_SETTINGS }),
})

let parameters = DEFAULT_JUMP_PARAMETERS

export function readJumpParameters(): JumpParameters {
  return parameters
}

export function setJumpParameters(next: JumpParameters) {
  parameters = next
}

export function exportJumpParameters({ tuning, controls }: JumpParameters) {
  return JSON.stringify(
    {
      TUNING: changedValues(PHYSICS_SLIDERS, tuning, TUNING),
      CONTROL_SETTINGS: changedValues(
        CONTROL_SLIDERS,
        controls,
        CONTROL_SETTINGS,
      ),
    },
    null,
    2,
  )
}

function changedValues<Key extends string>(
  sliders: readonly TuningSlider<Key>[],
  current: Record<Key, number>,
  defaults: Record<Key, number>,
) {
  return Object.fromEntries(
    sliders
      .filter(({ key }) => current[key] !== defaults[key])
      .map(({ key }) => [key, current[key]]),
  )
}
