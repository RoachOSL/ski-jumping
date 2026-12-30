import { expect, test } from 'vitest'
import { LARGE_HILL } from '@/content/hill.ts'
import { createHill } from '@/simulation/jump/hill.ts'
import { createProfile, heightAtDistance } from './jumpProfile.ts'

const hill = createHill(LARGE_HILL)
const SHORTER_JUMP = 130

test('puts the slope at 150 m in the bottom right corner', () => {
  const { positionOf } = createProfile(hill, SHORTER_JUMP)
  const point = positionOf({ distance: 150, height: 0 })

  expect(point.x).toBeCloseTo(1170, 1)
  expect(point.y).toBeCloseTo(400, 1)
})

test('fits a longer jump', () => {
  const { positionOf } = createProfile(hill, 160)
  const end = positionOf({ distance: 170, height: 0 })
  const earlier = positionOf({ distance: 160, height: 0 })

  expect(end.x).toBeCloseTo(1170, 1)
  expect(earlier.x).toBeLessThan(end.x)
})

test('draws a point above the slope higher without moving it sideways', () => {
  const { positionOf } = createProfile(hill, SHORTER_JUMP)
  const onSlope = positionOf({ distance: 100, height: 0 })
  const above = positionOf({ distance: 100, height: 5 })

  expect(above.x).toBe(onSlope.x)
  expect(above.y).toBeLessThan(onSlope.y)
})

test('puts the K-point between 100 m and the hill size', () => {
  const { positionOf } = createProfile(hill, SHORTER_JUMP)
  const hundred = positionOf({ distance: 100, height: 0 })
  const kPoint = positionOf({ distance: hill.kPoint, height: 0 })
  const hillSize = positionOf({ distance: hill.hillSize, height: 0 })

  expect(kPoint.x).toBeGreaterThan(hundred.x)
  expect(kPoint.y).toBeGreaterThan(hundred.y)
  expect(kPoint.x).toBeLessThan(hillSize.x)
  expect(kPoint.y).toBeLessThan(hillSize.y)
})

test('starts the snow outline under the edge', () => {
  const { snowOutline } = createProfile(hill, SHORTER_JUMP)
  const first = firstPointOf(snowOutline)

  expect(first.x).toBe(44)
  expect(first.y).toBeGreaterThan(137)
})

test('reads the height between two points of a flight', () => {
  const path = [
    { distance: 0, height: 3 },
    { distance: 50, height: 5 },
    { distance: 100, height: 0 },
  ]

  expect(heightAtDistance(path, 25)).toBe(4)
  expect(heightAtDistance(path, 50)).toBe(5)
  expect(heightAtDistance(path, 90)).toBeCloseTo(1)
  expect(heightAtDistance(path, 100)).toBe(0)
})

test('gives no height after the landing', () => {
  const path = [
    { distance: 0, height: 3 },
    { distance: 100, height: 0 },
  ]

  expect(heightAtDistance(path, 101)).toBeNull()
})

function firstPointOf(outline: string): { x: number; y: number } {
  const [pointText] = outline.split(' ')
  if (!pointText) {
    throw new RangeError('The outline has no points')
  }
  const [x, y] = pointText.split(',').map(Number)
  if (x === undefined || y === undefined) {
    throw new RangeError('The first point needs two coordinates')
  }
  return { x, y }
}
