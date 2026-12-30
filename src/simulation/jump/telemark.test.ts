import { describe, expect, test } from 'vitest'
import { LARGE_HILL } from '../../content/hill.ts'
import { TUNING } from '../../content/tuning.ts'
import { steadyHeadwind } from '../../test/winds.ts'
import { createHill } from './hill.ts'
import type { JumpResult, JumpSetup } from './jump.ts'
import { playJump, replayJump, TEST_PLAYERS } from './testPlayers.ts'

const hill = createHill(LARGE_HILL)
const STEADY = 0
const SLIGHTLY_SHAKY = 0.15
const SHAKY = 0.4
const SHAKES = [STEADY, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, SHAKY]

type LandingAttempt = {
  headwind: number
  shake: number
  triesTelemark?: boolean
}

function land({
  headwind,
  shake,
  triesTelemark = true,
}: LandingAttempt): JumpResult | null {
  const setup: JumpSetup = {
    hill,
    tuning: { ...TUNING, calmFlightDriftShare: 0 },
    wind: steadyHeadwind(headwind),
    seed: 1,
  }
  const { commands } = playJump(setup, {
    ...TEST_PLAYERS.perfect,
    avoidsHardTelemark: !triesTelemark,
  })
  const landingPress = commands.findLastIndex(({ press }) => press)
  return replayJump(
    setup,
    commands.map((command, index) =>
      index >= landingPress
        ? { ...command, side: command.side + shake }
        : command,
    ),
  ).state.result
}

function largestSafeShake(headwind: number): number {
  return Math.max(
    ...SHAKES.filter(
      (shake) => land({ headwind, shake })?.landingStyle === 'telemark',
    ),
  )
}

describe('a telemark', () => {
  test('is safe before the hill size even for a shaky jumper', () => {
    const result = land({ headwind: -2, shake: SHAKY })

    expect(result?.distance).toBeLessThan(hill.hillSize)
    expect(result?.landingStyle).toBe('telemark')
  })

  test('forgives less shaking the longer the jump is', () => {
    const safeShakes = [-0.5, 0.5, 1.2].map(largestSafeShake)

    expect(safeShakes).toEqual([...safeShakes].sort((a, b) => b - a))
    expect(new Set(safeShakes).size).toBe(safeShakes.length)
  })

  test.each([
    {
      name: 'a shaky jumper falls because of the balance',
      attempt: { headwind: 1, shake: SLIGHTLY_SHAKY },
      landingStyle: 'fall',
      fallCause: 'unsteady-telemark',
    },
    {
      name: 'a jumper shaken to the other side falls as well',
      attempt: { headwind: 1, shake: -SLIGHTLY_SHAKY },
      landingStyle: 'fall',
      fallCause: 'unsteady-telemark',
    },
    {
      name: 'a steady jumper stands',
      attempt: { headwind: 1, shake: STEADY },
      landingStyle: 'telemark',
      fallCause: null,
    },
    {
      name: 'a shaky jumper stands on two feet',
      attempt: { headwind: 2.5, shake: SLIGHTLY_SHAKY, triesTelemark: false },
      landingStyle: 'two-feet',
      fallCause: null,
    },
    {
      name: 'nobody makes one after the longest flight',
      attempt: { headwind: 2.5, shake: STEADY },
      landingStyle: 'fall',
      fallCause: 'hard-telemark',
    },
  ])('far down the hill $name', ({ attempt, landingStyle, fallCause }) => {
    expect(land(attempt)).toMatchObject({ landingStyle, fallCause })
  })
})
