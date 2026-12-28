import { expect, test } from 'vitest'
import { LARGE_HILL } from '../content/hill.ts'
import { TUNING } from '../content/tuning.ts'
import { CALM } from '../content/wind.ts'
import { findLengthProblems, measureLengths, playManyJumps } from './balance.ts'
import { createHill } from './hill.ts'
import { TEST_PLAYERS } from './testPlayers.ts'

const setup = { hill: createHill(LARGE_HILL), tuning: TUNING, wind: CALM }

test.each(['average', 'very-good', 'perfect'] as const)(
  'the %s player jumps the planned lengths',
  (id) => {
    const lengths = measureLengths(playManyJumps(setup, TEST_PLAYERS[id]))

    expect(findLengthProblems(id, lengths)).toEqual([])
  },
)

test('the basic player jumps the planned lengths and always lands safely', () => {
  const jumps = playManyJumps(setup, TEST_PLAYERS.basic)
  const lengths = measureLengths(jumps)

  expect(findLengthProblems('basic', lengths)).toEqual([])
  expect(lengths.longest).toBeLessThan(120)
  expect(new Set(jumps.map(({ result }) => result?.landingStyle))).toEqual(
    new Set(['two-feet']),
  )
})
