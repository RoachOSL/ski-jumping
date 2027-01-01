import { expect, test } from 'vitest'
import { aJumpSetup } from '../../test/mothers/jumpMother.ts'
import { leansInFlight } from '../../test/utils/leansInFlight.ts'
import { DEGREE } from '../../shared/exactMath.ts'
import { STEP } from './jump.ts'
import { TEST_PLAYERS } from './testPlayers.ts'

const JUMPS = 40
const SHORT_MOMENT = 0.3
const LARGEST_NATURAL_CHANGE = 12

function largestChangeInDegrees(leans: number[]): number {
  const steps = Math.round(SHORT_MOMENT / STEP)
  const changes = leans
    .slice(steps)
    .map((lean, index) => Math.abs(lean - (leans[index] ?? NaN)) / DEGREE)
  return Math.max(...changes)
}

test('an average player never folds up suddenly in flight', () => {
  const changes = Array.from({ length: JUMPS }, (_, index) =>
    largestChangeInDegrees(
      leansInFlight(aJumpSetup({ seed: index + 1 }), TEST_PLAYERS.average),
    ),
  )

  expect(Math.max(...changes)).toBeLessThan(LARGEST_NATURAL_CHANGE)
})
