import { expect, test } from 'vitest'
import { speedIntoSlope } from './speedIntoSlope.ts'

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
