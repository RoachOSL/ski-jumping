import type { PlayerSkill } from './computerPlayer.ts'
import { createJump, type Command, type Jump, type JumpSetup } from './jump.ts'

export type TestPlayerId = 'basic' | 'average' | 'very-good' | 'perfect'

export type TestPlayer = PlayerSkill & { id: TestPlayerId }

export const TEST_PLAYERS: Record<TestPlayerId, TestPlayer> = {
  basic: {
    id: 'basic',
    reactionDelay: 0.25,
    takeOffSpread: 0.06,
    landingLead: 0.7,
    landingSpread: 0.15,
    aimSpread: 0,
    overleanSpread: 0,
    heldPull: 0,
    correctsInrun: false,
    avoidsHardTelemark: false,
    balanceChangeWhileLanding: 0.12,
    ignoresWind: false,
  },
  average: {
    id: 'average',
    reactionDelay: 0.25,
    takeOffSpread: 0.075,
    landingLead: 0.6,
    landingSpread: 0.12,
    aimSpread: 0.92,
    overleanSpread: 0,
    heldPull: null,
    correctsInrun: true,
    avoidsHardTelemark: false,
    balanceChangeWhileLanding: 0.12,
    ignoresWind: false,
  },
  'very-good': {
    id: 'very-good',
    reactionDelay: 0.18,
    takeOffSpread: 0.022,
    landingLead: 0.48,
    landingSpread: 0.05,
    aimSpread: 0.21,
    overleanSpread: 0,
    heldPull: null,
    correctsInrun: true,
    avoidsHardTelemark: true,
    balanceChangeWhileLanding: 0.12,
    ignoresWind: false,
  },
  perfect: {
    id: 'perfect',
    reactionDelay: 0,
    takeOffSpread: 0,
    landingLead: 0.4,
    landingSpread: 0,
    aimSpread: 0,
    overleanSpread: 0,
    heldPull: null,
    correctsInrun: true,
    avoidsHardTelemark: true,
    balanceChangeWhileLanding: 0.06,
    ignoresWind: false,
  },
}

export function replayJump(setup: JumpSetup, commands: Command[]): Jump {
  const jump = createJump(setup)
  for (const command of commands) {
    jump.advance(command)
  }
  return jump
}
