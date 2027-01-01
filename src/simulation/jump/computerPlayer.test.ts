import { expect, test } from 'vitest'
import { LARGE_HILL } from '../../content/hill.ts'
import { TUNING } from '../../content/tuning.ts'
import { CALM } from '../../content/wind.ts'
import { DEGREE } from '../../shared/exactMath.ts'
import { playJump } from './computerPlayer.ts'
import { createHill } from './hill.ts'
import { createJump, STEP } from './jump.ts'
import { TEST_PLAYERS } from './testPlayers.ts'

const JUMPS = 40
const OPENING_TIME = 0.9
const SHORT_MOMENT = 0.3
const LARGEST_NATURAL_CHANGE = 12

const hill = createHill(LARGE_HILL)

function leansInFlight(seed: number): number[] {
  const setup = { hill, tuning: TUNING, wind: CALM, seed }
  const { commands } = playJump(setup, TEST_PLAYERS.average)
  const jump = createJump(setup)
  const leans: number[] = []
  for (const command of commands) {
    jump.advance(command)
    const { phase, time, edgeTime, landingPressTime, lean } = jump.state
    const isSettled = time - edgeTime > OPENING_TIME
    if (phase === 'flight' && isSettled && landingPressTime === null) {
      leans.push(lean)
    }
  }
  return leans
}

function largestChangeInDegrees(leans: number[]): number {
  const steps = Math.round(SHORT_MOMENT / STEP)
  const changes = leans
    .slice(steps)
    .map((lean, index) => Math.abs(lean - (leans[index] ?? NaN)) / DEGREE)
  return Math.max(...changes)
}

test('an average player never folds up suddenly in flight', () => {
  const changes = Array.from({ length: JUMPS }, (_, index) =>
    largestChangeInDegrees(leansInFlight(index + 1)),
  )

  expect(Math.max(...changes)).toBeLessThan(LARGEST_NATURAL_CHANGE)
})
