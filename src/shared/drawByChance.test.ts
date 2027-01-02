import { expect, test } from 'vitest'
import { drawByChance } from './drawByChance.ts'

const options = ['a', 'b', 'c']

const drawCases: readonly { draw: number; expected: string }[] = [
  { draw: 0, expected: 'a' },
  { draw: 0.24, expected: 'a' },
  { draw: 0.25, expected: 'b' },
  { draw: 0.74, expected: 'b' },
  { draw: 0.75, expected: 'c' },
  { draw: 0.999, expected: 'c' },
]

test.each(drawCases)(
  'draws $expected for a draw of $draw',
  ({ draw, expected }) => {
    const chances = [1, 2, 1]
    expect(
      drawByChance(
        options,
        (_, index) => chances[index] ?? 0,
        () => draw,
      ),
    ).toBe(expected)
  },
)

test('skips options with zero chance for a draw of 0', () => {
  const chances = [0, 1, 0]
  const result = drawByChance(
    options,
    (_, index) => chances[index] ?? 0,
    () => 0,
  )
  expect(result).toBe('b')
})

test('returns the last positive option when rounding leaves nothing', () => {
  const chances = [1, 1, 0]
  const result = drawByChance(
    options,
    (_, index) => chances[index] ?? 0,
    () => 1,
  )
  expect(result).toBe('b')
})

test('throws when the list is empty', () => {
  expect(() =>
    drawByChance(
      [],
      () => 1,
      () => 0,
    ),
  ).toThrow(Error)
})

test('throws when no chance is above 0', () => {
  expect(() =>
    drawByChance(
      options,
      () => 0,
      () => 0,
    ),
  ).toThrow(Error)
})

test('calls random exactly once', () => {
  let calls = 0
  const chances = [1, 2, 1]
  drawByChance(
    options,
    (_, index) => chances[index] ?? 0,
    () => {
      calls += 1
      return 0
    },
  )
  expect(calls).toBe(1)
})
