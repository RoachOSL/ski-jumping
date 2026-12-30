import { expect, test } from 'vitest'
import { CALM } from '../content/wind.ts'
import { createRandom } from '../simulation/random.ts'
import { drawTrainingWind, TRAINING_WINDS } from './trainingWind.ts'

test.each(TRAINING_WINDS)('the choice %s gives a wind of that kind', (id) => {
  expect(drawTrainingWind(id, createRandom(1)).id).toBe(id)
})

test('training without wind has no wind at all', () => {
  expect(drawTrainingWind('none', createRandom(1))).toBe(CALM)
})
