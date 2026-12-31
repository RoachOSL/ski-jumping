import { expect, test } from 'vitest'
import { CALM } from '@/content/wind.ts'
import { createRandom } from '@/simulation/random.ts'
import {
  COMPETITION_WIND,
  drawTrainingWind,
  WIND_KINDS,
} from './trainingWind.ts'

test.each(WIND_KINDS)('the choice %s gives a wind of that kind', (id) => {
  expect(drawTrainingWind(id, createRandom(1)).id).toBe(id)
})

test('training without wind has no wind at all', () => {
  expect(drawTrainingWind('none', createRandom(1))).toBe(CALM)
})

test('the wind of a competition is drawn from more than one kind of day', () => {
  const random = createRandom(1)
  const days = Array.from(
    { length: 50 },
    () => drawTrainingWind(COMPETITION_WIND, random).id,
  )

  expect(new Set(days).size).toBeGreaterThan(3)
})
