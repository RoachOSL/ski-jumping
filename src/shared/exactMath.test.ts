import { expect, test } from 'vitest'
import { cosine, PI, shareBetween, sine, tangent } from './exactMath.ts'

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
  { name: 'before the start', from: 2, to: 6, value: 1, share: 0 },
  { name: 'at a quarter', from: 2, to: 6, value: 3, share: 0.25 },
  { name: 'after the end', from: 2, to: 6, value: 7, share: 1 },
  { name: 'falling, at a quarter', from: 6, to: 2, value: 5, share: 0.25 },
  { name: 'falling, before the start', from: 6, to: 2, value: 7, share: 0 },
])('the share between two values: $name', ({ from, to, value, share }) => {
  expect(shareBetween(from, to, value)).toBe(share)
})
