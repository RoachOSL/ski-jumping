import { expect, test } from 'vitest'
import { COMPETITION_DAY_CHANCES } from '../content/competitionWind.ts'
import type { WindDay } from '../content/wind.ts'
import { createRandom } from '../simulation/random.ts'
import { drawCompetitionWind } from './competitionWind.ts'

const DRAWN_DAYS: { drawn: number; id: WindDay['id'] }[] = [
  { drawn: 0, id: 'almostCalm' },
  { drawn: 0.1499, id: 'almostCalm' },
  { drawn: 0.15, id: 'light' },
  { drawn: 0.2999, id: 'light' },
  { drawn: 0.3001, id: 'medium' },
  { drawn: 0.3749, id: 'medium' },
  { drawn: 0.3751, id: 'tailwind' },
  { drawn: 0.5249, id: 'tailwind' },
  { drawn: 0.5251, id: 'side' },
  { drawn: 0.5999, id: 'side' },
  { drawn: 0.6001, id: 'changing' },
  { drawn: 0.9999, id: 'changing' },
]

const SEED_COUNT = 4000
const LOWEST_CHANGING_SHARE = 0.37
const HIGHEST_CHANGING_SHARE = 0.43

test('the chances add up to 100', () => {
  const total = Object.values(COMPETITION_DAY_CHANCES).reduce(
    (sum, chance) => sum + chance,
    0,
  )
  expect(total).toBe(100)
})

test.each(DRAWN_DAYS)(
  'the first drawn number $drawn chooses $id',
  ({ drawn, id }) => {
    expect(drawCompetitionWind(() => drawn).id).toBe(id)
  },
)

test('changing is drawn in about forty percent of the seeds', () => {
  let changingCount = 0
  for (let seed = 0; seed < SEED_COUNT; seed += 1) {
    if (drawCompetitionWind(createRandom(seed)).id === 'changing') {
      changingCount += 1
    }
  }
  const share = changingCount / SEED_COUNT
  expect(share).toBeGreaterThanOrEqual(LOWEST_CHANGING_SHARE)
  expect(share).toBeLessThanOrEqual(HIGHEST_CHANGING_SHARE)
})

test('the same seed gives the same wind', () => {
  const seed = 1
  expect(drawCompetitionWind(createRandom(seed))).toEqual(
    drawCompetitionWind(createRandom(seed)),
  )
})
