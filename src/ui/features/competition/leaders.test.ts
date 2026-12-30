import { expect, test } from 'vitest'
import { LEADERS } from '@/content/competition.ts'
import { leaderPoints, placeAmongLeaders } from './leaders.ts'

const mostPoints = Math.max(...LEADERS.map(leaderPoints))
const leastPoints = Math.min(...LEADERS.map(leaderPoints))

test.each([
  { name: 'more points than every leader', points: mostPoints + 0.1, place: 1 },
  { name: 'as many points as the best leader', points: mostPoints, place: 1 },
  { name: 'fewer points than the best', points: mostPoints - 0.1, place: 2 },
  { name: 'fewer points than all', points: leastPoints - 0.1, place: 6 },
])('$name give place $place', ({ points, place }) => {
  expect(placeAmongLeaders(points)).toBe(place)
})
