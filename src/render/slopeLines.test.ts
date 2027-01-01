import { expect, test } from 'vitest'
import {
  contrastBetween,
  SMALLEST_READABLE_CONTRAST,
} from '../test/utils/contrast.ts'
import { EDGE_COLOUR, SLOPE_LINE_LOOKS } from './slopeLines.ts'

const { longest, toBeat } = SLOPE_LINE_LOOKS

test.each([
  { name: 'longest jump', color: longest.color },
  { name: 'length to beat', color: toBeat.color },
])('the line of the $name stands out from its edge', ({ color }) => {
  expect(contrastBetween(color, EDGE_COLOUR)).toBeGreaterThanOrEqual(
    SMALLEST_READABLE_CONTRAST,
  )
})

test('the edge of the longest jump covers a length to beat next to it', () => {
  expect(longest.edge.lift).toBeGreaterThan(toBeat.line.lift)
})

test('the length to beat stays visible under the longest jump', () => {
  const smallestDifference = 0.5
  const visible =
    smallestDifference + toBeat.line.thickness / 2 - longest.edge.thickness / 2

  expect(visible).toBeGreaterThanOrEqual(0.5)
})
