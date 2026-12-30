import { expect, test } from 'vitest'
import { LARGE_HILL_SCORING } from '../../content/scoring.ts'
import { averageHeadwind, type WindSample } from './averageWind.ts'

const K_POINT = 100

function average(samples: WindSample[]): number {
  return averageHeadwind(samples, K_POINT, LARGE_HILL_SCORING.windMeasurements)
}

function samplesUpTo(
  end: number,
  windAt: (distance: number) => number,
): WindSample[] {
  const distances = Array.from({ length: end + 1 }, (_, distance) => distance)
  return distances.map((distance) => ({ distance, headwind: windAt(distance) }))
}

test.each([
  {
    name: 'a steady headwind',
    flightEnd: 110,
    windAt: () => 1.5,
    expected: 1.5,
  },
  { name: 'a steady tailwind', flightEnd: 110, windAt: () => -1, expected: -1 },
  {
    name: 'a gust in the middle counts more',
    flightEnd: 110,
    windAt: (distance: number) => (distance >= 40 && distance <= 59 ? 2 : 0),
    expected: 0.8,
  },
  {
    name: 'a gust at the start counts less',
    flightEnd: 110,
    windAt: (distance: number) => (distance < 20 ? 2 : 0),
    expected: 0.2,
  },
  {
    name: 'a gust only after the last place does not count',
    flightEnd: 110,
    windAt: (distance: number) => (distance >= 106 ? 2 : 0),
    expected: 0,
  },
  {
    name: 'a short jump uses only the places it reached',
    flightEnd: 50,
    windAt: (distance: number) => (distance >= 40 ? 1 : 0),
    expected: 0.5,
  },
  {
    name: 'a jump that reaches no place',
    flightEnd: 5,
    windAt: () => 2,
    expected: 0,
  },
])('$name', ({ flightEnd, windAt, expected }) => {
  expect(average(samplesUpTo(flightEnd, windAt))).toBeCloseTo(expected, 9)
})

test('counts the sample exactly at a place', () => {
  const samples = [
    { distance: 9.9, headwind: 3 },
    { distance: 10, headwind: 1 },
    { distance: 10.1, headwind: 2 },
  ]
  expect(average(samples)).toBeCloseTo(1, 9)
})
