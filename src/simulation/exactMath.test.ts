import { expect, test } from 'vitest'
import { cosine, PI, sine, speedIntoSlope, tangent } from './exactMath.ts'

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
