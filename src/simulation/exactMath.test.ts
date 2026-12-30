import { expect, test } from 'vitest'
import {
  cosine,
  PI,
  shareBetween,
  sine,
  speedIntoSlope,
  tangent,
} from './exactMath.ts'

test('the own trigonometry agrees with the built-in one', () => {
  for (let angle = -8; angle <= 8; angle += 0.013) {
    expect(sine(angle)).toBeCloseTo(Math.sin(angle), 9)
    expect(cosine(angle)).toBeCloseTo(Math.cos(angle), 9)
  }
  for (let angle = -1.2; angle <= 1.2; angle += 0.013) {
    expect(tangent(angle)).toBeCloseTo(Math.tan(angle), 8)
  }
  expect(PI).toBe(Math.PI)
})

test.each([
  {
    name: 'straight down on flat ground',
    velocity: [0, -3],
    slope: 0,
    speed: 3,
  },
  {
    name: 'straight down on a slope',
    velocity: [0, -5],
    slope: -0.75,
    speed: 4,
  },
  { name: 'along the slope', velocity: [4, -3], slope: -0.75, speed: 0 },
])(
  'the speed into the slope: $name',
  ({ velocity: [x = 0, y = 0], slope, speed }) => {
    expect(speedIntoSlope(x, y, slope)).toBeCloseTo(speed, 9)
  },
)

test.each([
  { name: 'before the start', from: 2, to: 6, value: 1, share: 0 },
  { name: 'at a quarter', from: 2, to: 6, value: 3, share: 0.25 },
  { name: 'after the end', from: 2, to: 6, value: 7, share: 1 },
  { name: 'falling, at a quarter', from: 6, to: 2, value: 5, share: 0.25 },
  { name: 'falling, before the start', from: 6, to: 2, value: 7, share: 0 },
])('the share between two values: $name', ({ from, to, value, share }) => {
  expect(shareBetween(from, to, value)).toBe(share)
})
