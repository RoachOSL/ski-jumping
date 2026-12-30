import { expect, test } from 'vitest'
import { averageHeadwind, type WindSample } from './averageWind.ts'

const K_POINT = 100

function samplesUpTo(
  end: number,
  windAt: (distance: number) => number,
): WindSample[] {
  const distances = Array.from({ length: end + 1 }, (_, distance) => distance)
  return distances.map((distance) => ({ distance, headwind: windAt(distance) }))
}

test.each([
  ['a steady headwind', 110, () => 1.5, 1.5],
  ['a steady tailwind', 110, () => -1, -1],
  [
    'a gust in the middle counts more',
    110,
    (distance: number) => (distance >= 40 && distance <= 59 ? 2 : 0),
    0.8,
  ],
  [
    'a gust at the start counts less',
    110,
    (distance: number) => (distance < 20 ? 2 : 0),
    0.2,
  ],
  [
    'a gust only after the last place does not count',
    110,
    (distance: number) => (distance >= 106 ? 2 : 0),
    0,
  ],
  [
    'a short jump uses only the places it reached',
    50,
    (distance: number) => (distance >= 40 ? 1 : 0),
    0.5,
  ],
  ['a jump that reaches no place', 5, () => 2, 0],
])('%s', (_name, end, windAt, expected) => {
  expect(averageHeadwind(samplesUpTo(end, windAt), K_POINT)).toBeCloseTo(
    expected,
    9,
  )
})

test('counts the sample exactly at a place', () => {
  const samples = [
    { distance: 9.9, headwind: 3 },
    { distance: 10, headwind: 1 },
    { distance: 10.1, headwind: 2 },
  ]
  expect(averageHeadwind(samples, K_POINT)).toBeCloseTo(1, 9)
})
