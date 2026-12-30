import { expect, test } from 'vitest'
import { WIND_DAYS } from './wind.ts'

const STRONGEST_AVERAGE_WIND = 3
const FROM_BEHIND = 180

function isOrderedWithin(
  { from, to }: { from: number; to: number },
  highest: number,
): boolean {
  return 0 <= from && from <= to && to <= highest
}

function isStrength(value: number): boolean {
  return Number.isFinite(value) && value >= 0
}

test.each(WIND_DAYS)('the day $id has only possible values', (day) => {
  expect({
    speed: isOrderedWithin(day.speed, STRONGEST_AVERAGE_WIND),
    degreesFromFront: isOrderedWithin(day.degreesFromFront, FROM_BEHIND),
    driftStrength: isStrength(day.driftStrength),
    gustStrength: isStrength(day.gustStrength),
  }).toEqual({
    speed: true,
    degreesFromFront: true,
    driftStrength: true,
    gustStrength: true,
  })
})

test('every wind day has its own id', () => {
  const ids = WIND_DAYS.map(({ id }) => id)
  expect(ids).toEqual([...new Set(ids)])
})
