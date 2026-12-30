import { expect, test } from 'vitest'
import { LARGE_HILL } from '../content/hill.ts'
import { LARGE_HILL_SCORING } from '../content/scoring.ts'
import { distancePoints, lengthToLead, totalPoints } from './scoring.ts'

const K_POINT = LARGE_HILL.kPoint

test.each([
  { name: 'at the K point', distance: 120, points: 60 },
  { name: 'behind the K point', distance: 128, points: 74.4 },
  { name: 'at half a metre', distance: 123.5, points: 66.3 },
  { name: 'before the K point', distance: 100, points: 24 },
  { name: 'too short for any points', distance: 80, points: 0 },
])('a landing $name, $distance m, gives $points points', (jump) => {
  expect(distancePoints(jump.distance, K_POINT, LARGE_HILL_SCORING)).toBe(
    jump.points,
  )
})

test('adds the judges points to the distance points', () => {
  expect(totalPoints(128, 55, K_POINT, LARGE_HILL_SCORING)).toBe(129.4)
})

test.each([
  {
    name: 'half a metre less is not enough',
    leader: 129.4,
    length: 129,
    pointsBefore: 129.3,
    points: 130.2,
  },
  {
    name: 'a tie is not a lead',
    leader: 132,
    length: 130.5,
    pointsBefore: 132,
    points: 132.9,
  },
  {
    name: 'a leader before the K point',
    leader: 100,
    length: 112.5,
    pointsBefore: 99.6,
    points: 100.5,
  },
])('$length m lead over $leader points: $name', (lead) => {
  const pointsAt = (distance: number) =>
    totalPoints(distance, 54, K_POINT, LARGE_HILL_SCORING)

  expect(lengthToLead(lead.leader, 54, K_POINT, LARGE_HILL_SCORING)).toBe(
    lead.length,
  )
  expect(pointsAt(lead.length - 0.5)).toBe(lead.pointsBefore)
  expect(pointsAt(lead.length)).toBe(lead.points)
})
