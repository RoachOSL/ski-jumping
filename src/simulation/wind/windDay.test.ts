import { describe, expect, test } from 'vitest'
import { WIND_DAYS, type WindDay } from '../../content/wind.ts'
import { createRandom, type Random } from '../../shared/random.ts'
import { windSpeed } from './wind.ts'
import { drawWindOfDay } from './windDay.ts'

function numbersInOrder(values: number[]): Random {
  let index = 0
  return () => {
    const value = values[index]
    index += 1
    return value ?? 0
  }
}

const ROUNDING_ERROR = 1e-9

const mediumDay: WindDay = {
  id: 'medium',
  speed: { from: 1, to: 2 },
  degreesFromFront: { from: 0, to: 180 },
  driftStrength: 0.3,
  gustStrength: 0.2,
}

test.each([
  {
    name: 'the weakest wind straight from the front',
    numbers: [0, 0, 0],
    headwind: 1,
    crosswind: 0,
  },
  {
    name: 'a wind from the left',
    numbers: [0.5, 0.5, 0.49],
    headwind: 0,
    crosswind: 1.5,
  },
  {
    name: 'a wind from the right',
    numbers: [0.5, 0.5, 0.5],
    headwind: 0,
    crosswind: -1.5,
  },
  {
    name: 'a tailwind slightly from the right',
    numbers: [0, 5 / 6, 0.9],
    headwind: -0.8660254,
    crosswind: -0.5,
  },
])('$name', ({ numbers, headwind, crosswind }) => {
  const setting = drawWindOfDay(mediumDay, numbersInOrder(numbers))
  expect(setting.headwind).toBeCloseTo(headwind, 6)
  expect(setting.crosswind).toBeCloseTo(crosswind, 6)
})

test('the setting keeps the id, the drift and the gusts of the day', () => {
  const setting = drawWindOfDay(mediumDay, numbersInOrder([0.5, 0.5, 0.2]))
  expect(setting.id).toBe('medium')
  expect(setting.driftStrength).toBe(0.3)
  expect(setting.gustStrength).toBe(0.2)
})

describe.each(WIND_DAYS)('the day $id', (day) => {
  const settings = Array.from({ length: 200 }, (_, seed) =>
    drawWindOfDay(day, createRandom(seed)),
  )

  test('keeps its range of speed', () => {
    const speeds = settings.map(({ headwind, crosswind }) =>
      windSpeed(headwind, crosswind),
    )

    expect(Math.min(...speeds)).toBeGreaterThanOrEqual(
      day.speed.from - ROUNDING_ERROR,
    )
    expect(Math.max(...speeds)).toBeLessThanOrEqual(
      day.speed.to + ROUNDING_ERROR,
    )
  })

  test('blows from the left on some days and from the right on others', () => {
    const sides = settings.map(({ crosswind }) => Math.sign(crosswind))

    expect(new Set(sides)).toEqual(new Set([-1, 1]))
  })
})

test('the same seed gives an equal setting', () => {
  const first = drawWindOfDay(mediumDay, createRandom(7))
  const second = drawWindOfDay(mediumDay, createRandom(7))
  expect(second).toEqual(first)
})
