import { afterEach, expect, test } from 'vitest'
import { CONTROL_SETTINGS } from '../content/controls.ts'
import { TUNING } from '../content/tuning.ts'
import {
  DEFAULT_JUMP_PARAMETERS,
  exportJumpParameters,
  readJumpParameters,
  setJumpParameters,
} from './jumpTuning.ts'

afterEach(() => setJumpParameters(DEFAULT_JUMP_PARAMETERS))

test('editing and exporting values leaves the original game settings intact', () => {
  const defaults = readJumpParameters()
  const fullLeanPenaltyTime = 0.125
  const pixelsForFullPull = 190

  setJumpParameters({
    tuning: { ...defaults.tuning, fullLeanPenaltyTime },
    controls: { ...defaults.controls, pixelsForFullPull },
  })

  expect(JSON.parse(exportJumpParameters(readJumpParameters()))).toEqual({
    TUNING: { fullLeanPenaltyTime },
    CONTROL_SETTINGS: { pixelsForFullPull },
  })
  expect(TUNING).toEqual(defaults.tuning)
  expect(CONTROL_SETTINGS).toEqual(defaults.controls)
  expect(JSON.parse(exportJumpParameters(defaults))).toEqual({
    TUNING: {},
    CONTROL_SETTINGS: {},
  })
})
