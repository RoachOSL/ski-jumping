import { expect, test } from 'vitest'
import { LARGE_HILL } from '../content/hill.ts'
import { TUNING } from '../content/tuning.ts'
import { CALM } from '../content/wind.ts'
import { findLengthProblems, measureLengths, playManyJumps } from './balance.ts'
import { createHill } from './hill.ts'
import { TEST_PLAYERS } from './testPlayers.ts'

const HELD_PULLS = [0.4, 0.45, 0.5, 0.55, 0.6, 0.65, 0.7]
const JUMPS_PER_PULL = 25
const SMALLEST_GAIN_FROM_CORRECTIONS = 6

const setup = { hill: createHill(LARGE_HILL), tuning: TUNING, wind: CALM }

test.each(['average', 'very-good', 'perfect'] as const)(
  'the %s player jumps the planned lengths',
  (id) => {
    const lengths = measureLengths(playManyJumps(setup, TEST_PLAYERS[id]))

    expect(findLengthProblems(id, lengths)).toEqual([])
  },
)

test('one pull held through the whole flight is clearly shorter than corrections', () => {
  const medianOf = (heldPull: number | null) =>
    measureLengths(
      playManyJumps(
        setup,
        { ...TEST_PLAYERS.perfect, heldPull },
        JUMPS_PER_PULL,
      ),
    ).median
  const bestHeld = Math.max(...HELD_PULLS.map(medianOf))

  expect(medianOf(null) - bestHeld).toBeGreaterThanOrEqual(
    SMALLEST_GAIN_FROM_CORRECTIONS,
  )
})

test('the basic player jumps the planned lengths and always lands safely', () => {
  const jumps = playManyJumps(setup, TEST_PLAYERS.basic)
  const lengths = measureLengths(jumps)

  expect(findLengthProblems('basic', lengths)).toEqual([])
  expect(lengths.longest).toBeLessThan(120)
  expect(new Set(jumps.map(({ result }) => result?.landingStyle))).toEqual(
    new Set(['two-feet']),
  )
})
