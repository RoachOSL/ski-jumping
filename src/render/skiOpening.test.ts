import { expect, test } from 'vitest'
import { TUNING } from '../content/tuning.ts'
import { DEGREE } from '../simulation/exactMath.ts'
import { openShare } from './skiOpening.ts'

test('the skis are together when upright and fully open through a well flown jump', () => {
  expect(openShare(TUNING.uprightLeanDegrees * DEGREE)).toBe(0)
  expect(openShare(TUNING.earlyBestLeanDegrees * DEGREE)).toBe(1)
  expect(openShare(TUNING.lateBestLeanDegrees * DEGREE)).toBe(1)
})
