import { expect, test } from 'vitest'
import { LARGE_HILL } from '../content/hill.ts'
import { LARGE_HILL_SCORING } from '../content/scoring.ts'
import {
  distancePoints,
  judgeMarks,
  lengthToLead,
  placeAmong,
  sumCountedMarks,
  totalPoints,
} from './scoring.ts'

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

test.each([
  {
    name: 'one lowest and one highest',
    marks: [17, 18, 18.5, 19, 17.5],
    counted: [false, true, true, false, true],
  },
  {
    name: 'equal highest marks',
    marks: [18, 18.5, 18, 17.5, 18.5],
    counted: [true, true, true, false, false],
  },
  {
    name: 'equal lowest marks',
    marks: [17.5, 17.5, 18, 18.5, 18],
    counted: [false, true, true, false, true],
  },
  {
    name: 'all marks equal',
    marks: [18, 18, 18, 18, 18],
    counted: [false, true, true, true, false],
  },
])('drops marks: $name', ({ marks, counted }) => {
  const judged = judgeMarks(marks, LARGE_HILL_SCORING)

  expect(judged.map(({ mark }) => mark)).toEqual(marks)
  expect(judged.map(({ isCounted }) => isCounted)).toEqual(counted)
})

test('sums the counted marks of 18, 18.5, 18, 17.5, 18.5 to 54.5', () => {
  const marks = judgeMarks([18, 18.5, 18, 17.5, 18.5], LARGE_HILL_SCORING)

  expect(sumCountedMarks(marks)).toBe(54.5)
})

test.each([
  { name: 'a clear lead', points: 130, place: 1 },
  { name: 'a tie shares the place', points: 128, place: 2 },
  { name: 'behind two leaders', points: 125, place: 3 },
  { name: 'behind all leaders', points: 90, place: 4 },
])(
  '$points points take place $place among 129.4, 128 and 120: $name',
  (result) => {
    expect(placeAmong(result.points, [129.4, 128, 120])).toBe(result.place)
  },
)
