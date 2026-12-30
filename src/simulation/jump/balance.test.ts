import { describe, expect, test } from 'vitest'
import { LARGE_HILL } from '../../content/hill.ts'
import { TUNING } from '../../content/tuning.ts'
import { CALM, WIND_DAYS } from '../../content/wind.ts'
import { steadyHeadwind, STRONG_WIND } from '../../test/winds.ts'
import {
  findLengthProblems,
  measureLengths,
  playJumpsOfDay,
  playManyJumps,
} from './balance.ts'
import { createHill } from './hill.ts'
import { TEST_PLAYERS } from './testPlayers.ts'

const HELD_PULLS = [0.4, 0.45, 0.5, 0.55, 0.6, 0.65, 0.7]
const JUMPS_PER_PULL = 25
const JUMPS_PER_DAY = 60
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

describe('ignoring the wind', () => {
  const medianLoss = (headwind: number) => {
    const windySetup = { ...setup, wind: steadyHeadwind(headwind) }
    const medianOf = (ignoresWind: boolean) =>
      measureLengths(
        playManyJumps(
          windySetup,
          { ...TEST_PLAYERS.perfect, ignoresWind },
          JUMPS_PER_PULL,
        ),
      ).median
    return medianOf(false) - medianOf(true)
  }

  test.each([
    { wind: 'a medium headwind', headwind: 1.5 },
    { wind: 'a medium tailwind', headwind: -1.5 },
  ])('costs a few metres in $wind', ({ headwind }) => {
    const loss = medianLoss(headwind)

    expect(loss).toBeGreaterThanOrEqual(2)
    expect(loss).toBeLessThanOrEqual(12)
  })

  test('costs nothing without wind', () => {
    expect(medianLoss(0)).toBe(0)
  })
})

test('a jumper in the best position can still make a telemark in a strong tailwind', () => {
  const windySetup = { ...setup, wind: steadyHeadwind(-2.5) }
  const jumps = playManyJumps(windySetup, TEST_PLAYERS.perfect, JUMPS_PER_PULL)

  expect(new Set(jumps.map((jump) => jump.result?.landingStyle))).toEqual(
    new Set(['telemark']),
  )
})

describe('a strong wind', () => {
  const jumpInStrongWind = (id: keyof typeof TEST_PLAYERS, count?: number) =>
    measureLengths(
      playManyJumps({ ...setup, wind: STRONG_WIND }, TEST_PLAYERS[id], count),
    )

  test('carries a very good player to 145 m only with luck', () => {
    const { bestTenth, longest } = jumpInStrongWind('very-good')

    expect(bestTenth).toBeLessThan(145)
    expect(longest).toBeGreaterThanOrEqual(145)
  })

  test('carries nobody too far', () => {
    expect(jumpInStrongWind('average', 100).longest).toBeLessThan(145)
    expect(jumpInStrongWind('perfect', 100).longest).toBeLessThan(153)
  })
})

describe.each(WIND_DAYS)('on the day $id', (day) => {
  const jumpOnDay = (id: keyof typeof TEST_PLAYERS) =>
    playJumpsOfDay(setup, day, TEST_PLAYERS[id], JUMPS_PER_DAY)

  test('nobody is carried too far', () => {
    expect(measureLengths(jumpOnDay('average')).longest).toBeLessThan(145)
    expect(measureLengths(jumpOnDay('perfect')).longest).toBeLessThan(153)
  })

  test('a very good player lands without a fault', () => {
    const faults = jumpOnDay('very-good').filter(
      ({ result }) => result?.landingFault !== null,
    )

    expect(faults).toHaveLength(0)
  })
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
