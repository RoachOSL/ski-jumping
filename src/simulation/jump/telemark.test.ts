import { describe, expect, test } from 'vitest'
import { LARGE_HILL } from '../../content/hill.ts'
import { TUNING } from '../../content/tuning.ts'
import { aJumpSetup } from '../../test/mothers/jumpMother.ts'
import { steadyHeadwind } from '../../test/mothers/windMother.ts'
import { createHill } from './hill.ts'
import type { JumpResult } from './jump.ts'
import { judgeTelemark } from './telemark.ts'
import { playJump } from './computerPlayer.ts'
import { replayJump, TEST_PLAYERS } from './testPlayers.ts'

const hill = createHill(LARGE_HILL)
const STEADY = 0
const SLIGHTLY_SHAKY = 0.15
const SHAKY = 0.4
const VERY_SHAKY = 1
const LATE_LANDING_LEAD = 0.25
const SHAKES = [STEADY, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.35, SHAKY]

type LandingAttempt = {
  headwind: number
  shake: number
  triesTelemark?: boolean
  landingLead?: number
}

function land({
  headwind,
  shake,
  triesTelemark = true,
  landingLead = TEST_PLAYERS.perfect.landingLead,
}: LandingAttempt): JumpResult | null {
  const setup = aJumpSetup({
    tuning: { ...TUNING, calmFlightDriftShare: 0 },
    wind: steadyHeadwind(headwind),
  })
  const { commands } = playJump(setup, {
    ...TEST_PLAYERS.perfect,
    avoidsHardTelemark: !triesTelemark,
    landingLead,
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

  test('ends in a fall far off balance even when the landing is also late', () => {
    const result = land({
      headwind: 1,
      shake: VERY_SHAKY,
      landingLead: LATE_LANDING_LEAD,
    })

    expect(result).toMatchObject({
      landingStyle: 'fall',
      landingFault: 'unsteady-telemark',
    })
  })

  test('forgives less shaking the longer the jump is', () => {
    const safeShakes = [-0.5, 0.5, 1.2].map(largestSafeShake)

    expect(safeShakes).toEqual([...safeShakes].sort((a, b) => b - a))
    expect(new Set(safeShakes).size).toBe(safeShakes.length)
  })

  test.each([
    {
      name: 'one ski of a shaky jumper slides away',
      attempt: { headwind: 1, shake: SLIGHTLY_SHAKY },
      landingStyle: 'sliding-ski',
      landingFault: 'unsteady-telemark',
    },
    {
      name: 'a ski slides away on the other side as well',
      attempt: { headwind: 1, shake: -SLIGHTLY_SHAKY },
      landingStyle: 'sliding-ski',
      landingFault: 'unsteady-telemark',
    },
    {
      name: 'a steady jumper stands',
      attempt: { headwind: 1, shake: STEADY },
      landingStyle: 'telemark',
      landingFault: null,
    },
    {
      name: 'a shaky jumper stands on two feet',
      attempt: { headwind: 2.5, shake: SLIGHTLY_SHAKY, triesTelemark: false },
      landingStyle: 'two-feet',
      landingFault: null,
    },
    {
      name: 'nobody makes a clean one after the longest flight',
      attempt: { headwind: 2.5, shake: STEADY },
      landingStyle: 'sliding-ski',
      landingFault: 'hard-telemark',
    },
  ])('far down the hill $name', ({ attempt, landingStyle, landingFault }) => {
    expect(land(attempt)).toMatchObject({ landingStyle, landingFault })
  })
})

describe('the harder and the shakier a telemark is, the worse it ends', () => {
  test.each([
    { impact: 8.8, balance: 0, style: 'telemark', fault: null },
    { impact: 8.9, balance: 0, style: 'sliding-ski', fault: 'hard-telemark' },
    { impact: 9.2, balance: 0, style: 'sliding-ski', fault: 'hard-telemark' },
    { impact: 9.3, balance: 0, style: 'touch', fault: 'hard-telemark' },
    { impact: 7.9, balance: 0.15, style: 'telemark', fault: null },
    {
      impact: 8.3,
      balance: 0.15,
      style: 'sliding-ski',
      fault: 'unsteady-telemark',
    },
    {
      impact: 8.4,
      balance: 0.15,
      style: 'sliding-ski',
      fault: 'unsteady-telemark',
    },
    {
      impact: 8.5,
      balance: -0.15,
      style: 'touch',
      fault: 'unsteady-telemark',
    },
    { impact: 8.7, balance: 0.59, style: 'touch', fault: 'unsteady-telemark' },
    { impact: 7.1, balance: 0.9, style: 'telemark', fault: null },
    {
      impact: 7.5,
      balance: 0.9,
      style: 'sliding-ski',
      fault: 'unsteady-telemark',
    },
    { impact: 7.7, balance: 0.61, style: 'fall', fault: 'unsteady-telemark' },
    { impact: 7.7, balance: -0.61, style: 'fall', fault: 'unsteady-telemark' },
    { impact: 9.3, balance: 0.9, style: 'fall', fault: 'unsteady-telemark' },
  ] as const)(
    'an impact of $impact m/s with the balance at $balance: $style',
    ({ impact, balance, style, fault }) => {
      expect(judgeTelemark(TUNING, impact, balance)).toEqual({
        landingStyle: style,
        landingFault: fault,
      })
    },
  )
})
