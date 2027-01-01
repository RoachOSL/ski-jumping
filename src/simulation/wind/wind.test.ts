import { expect, test } from 'vitest'
import { CALM, type WindSetting } from '../../content/wind.ts'
import { createRandom, type Random } from '../../shared/random.ts'
import {
  createWindField,
  STRONGEST_WIND,
  windSpeed,
  type WindVector,
} from './wind.ts'

function windAtTime(
  setting: WindSetting,
  time: number,
  random: Random,
): WindVector {
  const field = createWindField(setting, random)
  const target: WindVector = { headwind: 0, crosswind: 0 }
  field(time, target)
  return target
}

test.each([
  {
    name: 'a wind below the limit is unchanged',
    headwind: 1.5,
    crosswind: -2,
  },
  {
    name: 'a wind at the limit is unchanged',
    headwind: 3,
    crosswind: 0,
  },
])('$name', ({ headwind, crosswind }) => {
  const setting: WindSetting = { ...CALM, headwind, crosswind }
  const wind = windAtTime(setting, 0, createRandom(1))
  expect(wind.headwind).toBe(headwind)
  expect(wind.crosswind).toBe(crosswind)
})

test('a wind above the limit keeps its direction', () => {
  const setting: WindSetting = { ...CALM, headwind: -6, crosswind: 8 }
  const wind = windAtTime(setting, 0, createRandom(1))
  expect(wind.headwind).toBeCloseTo(-1.8, 9)
  expect(wind.crosswind).toBeCloseTo(2.4, 9)
})

test('a gusty wind never exceeds the limit and reaches it', () => {
  const setting: WindSetting = {
    ...CALM,
    headwind: 2.5,
    driftStrength: 1.3,
    gustStrength: 0.85,
  }
  const field = createWindField(setting, createRandom(1))
  const target: WindVector = { headwind: 0, crosswind: 0 }
  const step = 0.05
  const duration = 60
  const steps = duration / step
  const tolerance = 1e-9
  let reachedLimit = false
  for (let index = 0; index <= steps; index++) {
    field(index * step, target)
    const speed = windSpeed(target.headwind, target.crosswind)
    expect(speed).toBeLessThanOrEqual(STRONGEST_WIND + tolerance)
    if (speed >= STRONGEST_WIND - tolerance) {
      reachedLimit = true
    }
  }
  expect(reachedLimit).toBe(true)
})
