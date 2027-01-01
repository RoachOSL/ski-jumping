import { expect, test } from 'vitest'
import { WIND_DAYS } from '../../content/wind.ts'
import { DEGREE } from '../../shared/exactMath.ts'
import { createRandom } from '../../shared/random.ts'
import { createWindField, type WindVector } from './wind.ts'
import { drawWindOfDay } from './windDay.ts'

const SEED_COUNT = 300
const JUMP_SECONDS = 10
const STEPS_PER_SECOND = 20
const FULL_TURN = 360

function directionOf({ headwind, crosswind }: WindVector): number {
  return Math.atan2(crosswind, headwind) / DEGREE
}

function degreesBetween(direction: number, otherDirection: number): number {
  const difference = Math.abs(direction - otherDirection)
  return Math.min(difference, FULL_TURN - difference)
}

function degreesTurnedInJump(id: string, seed: number): number {
  const day = WIND_DAYS.find((windDay) => windDay.id === id)
  if (!day) {
    throw new Error(`There is no wind day ${id}`)
  }
  const random = createRandom(seed)
  const windAt = createWindField(drawWindOfDay(day, random), random)
  const wind: WindVector = { headwind: 0, crosswind: 0 }
  windAt(0, wind)
  let direction = directionOf(wind)
  let turned = 0
  for (let step = 1; step <= JUMP_SECONDS * STEPS_PER_SECOND; step++) {
    windAt(step / STEPS_PER_SECOND, wind)
    const nextDirection = directionOf(wind)
    turned += degreesBetween(direction, nextDirection)
    direction = nextDirection
  }
  return turned
}

test.each([
  { id: 'almostCalm', least: 0, most: 320 },
  { id: 'light', least: 0, most: 90 },
  { id: 'medium', least: 0, most: 90 },
  { id: 'tailwind', least: 0, most: 90 },
  { id: 'side', least: 0, most: 90 },
  { id: 'changing', least: 120, most: 180 },
])(
  'on the day $id the wind turns by $least to $most degrees in a jump',
  ({ id, least, most }) => {
    let turned = 0
    for (let seed = 1; seed <= SEED_COUNT; seed++) {
      turned += degreesTurnedInJump(id, seed)
    }
    const average = turned / SEED_COUNT

    expect(average).toBeGreaterThanOrEqual(least)
    expect(average).toBeLessThanOrEqual(most)
  },
)
