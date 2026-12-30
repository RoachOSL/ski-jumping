import { expect, test } from 'vitest'
import { LARGE_HILL } from '../content/hill.ts'
import { LARGE_HILL_SCORING } from '../content/scoring.ts'
import { distancePoints, lengthToLead, totalPoints } from './scoring.ts'

const K_POINT = LARGE_HILL.kPoint

test('awards points for the distance from the K point', () => {
  expect(distancePoints(120, K_POINT, LARGE_HILL_SCORING)).toBe(60)
  expect(distancePoints(128, K_POINT, LARGE_HILL_SCORING)).toBe(74.4)
  expect(distancePoints(123.5, K_POINT, LARGE_HILL_SCORING)).toBe(66.3)
  expect(distancePoints(100, K_POINT, LARGE_HILL_SCORING)).toBe(24)
})

test('never goes below zero points', () => {
  expect(distancePoints(80, K_POINT, LARGE_HILL_SCORING)).toBe(0)
})

test('adds the judges points to the distance points', () => {
  expect(totalPoints(128, 55, K_POINT, LARGE_HILL_SCORING)).toBe(129.4)
})

test('finds the shortest length that is longer than the leader', () => {
  expect(lengthToLead(129.4, 54, K_POINT, LARGE_HILL_SCORING)).toBe(129)
  expect(totalPoints(128.5, 54, K_POINT, LARGE_HILL_SCORING)).toBe(129.3)
  expect(totalPoints(129, 54, K_POINT, LARGE_HILL_SCORING)).toBe(130.2)
})

test('a tie with the leader is not a lead', () => {
  expect(totalPoints(130, 54, K_POINT, LARGE_HILL_SCORING)).toBe(132)
  expect(lengthToLead(132, 54, K_POINT, LARGE_HILL_SCORING)).toBe(130.5)
})

test('finds the length to lead a lower score', () => {
  expect(totalPoints(112, 54, K_POINT, LARGE_HILL_SCORING)).toBe(99.6)
  expect(totalPoints(112.5, 54, K_POINT, LARGE_HILL_SCORING)).toBe(100.5)
  expect(lengthToLead(100, 54, K_POINT, LARGE_HILL_SCORING)).toBe(112.5)
})
