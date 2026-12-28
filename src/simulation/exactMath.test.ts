import { expect, test } from 'vitest'
import { cosine, PI, sine, tangent } from './exactMath.ts'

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
