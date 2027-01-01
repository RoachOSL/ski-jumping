import { expect, test } from 'vitest'
import { COUNTRIES, JUDGE_COUNT } from '../../content/competition.ts'
import { createRandom } from '../../shared/random.ts'
import { drawJudges } from './drawJudges.ts'

const SEEDS = Array.from({ length: 200 }, (_, index) => index + 1)

function drawWithSeed(seed: number) {
  return drawJudges(COUNTRIES, JUDGE_COUNT, createRandom(seed))
}

test('each judge comes from a different country', () => {
  const countryCounts = SEEDS.map((seed) => new Set(drawWithSeed(seed)).size)

  expect(new Set(countryCounts)).toEqual(new Set([JUDGE_COUNT]))
})

test('every country has a judge in some competition', () => {
  const drawn = new Set(SEEDS.flatMap(drawWithSeed))

  expect([...drawn].sort()).toEqual([...COUNTRIES].sort())
})

test.each([
  { name: 'the lowest number', drawn: 0, judges: ['A', 'B'] },
  { name: 'the highest number', drawn: 0.9999, judges: ['C', 'B'] },
])('$name draws $judges', ({ drawn, judges }) => {
  expect(drawJudges(['A', 'B', 'C'], 2, () => drawn)).toEqual(judges)
})

test('the same seed draws the same judges', () => {
  expect(drawWithSeed(1)).toEqual(drawWithSeed(1))
})
