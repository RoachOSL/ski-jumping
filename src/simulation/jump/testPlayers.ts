import { clamp, speedIntoSlope } from '../exactMath.ts'
import {
  bestLeanWithoutWind,
  createJump,
  leanLimits,
  LONGEST_JUMP_TIME,
  STEP,
  type Command,
  type Jump,
  type JumpSetup,
  type JumpState,
} from './jump.ts'
import { createRandom } from '../random.ts'
import { hardestTelemarkImpact } from './telemark.ts'

export type PlayerSkill = {
  id: 'basic' | 'average' | 'very-good' | 'perfect'
  reactionDelay: number
  takeOffSpread: number
  landingLead: number
  landingSpread: number
  aimSpread: number
  heldPull: number | null
  correctsInrun: boolean
  avoidsHardTelemark: boolean
  balanceChangeWhileLanding: number
  ignoresWind: boolean
}

export const TEST_PLAYERS: Record<PlayerSkill['id'], PlayerSkill> = {
  basic: {
    id: 'basic',
    reactionDelay: 0.25,
    takeOffSpread: 0.06,
    landingLead: 0.7,
    landingSpread: 0.15,
    aimSpread: 0,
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
    aimSpread: 0.88,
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
    aimSpread: 0.2,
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
    heldPull: null,
    correctsInrun: true,
    avoidsHardTelemark: true,
    balanceChangeWhileLanding: 0.06,
    ignoresWind: false,
  },
}

const PRESS_DURATION = 0.08
const TELEMARK_PULL_CHANGE = 0.44
const AIM_CHANGE_INTERVAL = 0.5
const PLAYER_SEED_OFFSET = 7919
const BALANCE_CORRECTION_SPEED = 3
const PULL_CHANGE_SPEED = 7.3
const CLOSING_ACCELERATION_WHILE_LANDING = 5.7

export type JumpRecording = { jump: Jump; commands: Command[] }

export function playJump(setup: JumpSetup, skill: PlayerSkill): JumpRecording {
  const jump = createJump(setup)
  const nextCommand = createPlayer(setup, skill)
  const commands: Command[] = []
  while (
    jump.state.phase !== 'finished' &&
    commands.length * STEP < LONGEST_JUMP_TIME
  ) {
    const command = nextCommand(jump.state)
    commands.push(command)
    jump.advance(command)
  }
  return { jump, commands }
}

export function replayJump(setup: JumpSetup, commands: Command[]): Jump {
  const jump = createJump(setup)
  for (const command of commands) {
    jump.advance(command)
  }
  return jump
}

function createPlayer(setup: JumpSetup, skill: PlayerSkill) {
  const { hill, tuning } = setup
  const random = createRandom(setup.seed + PLAYER_SEED_OFFSET)
  const spread = (range: number) => (random() + random() - 1) * range
  const takeOffError = spread(skill.takeOffSpread * 2)
  const landingLead = skill.landingLead + spread(skill.landingSpread)
  const delaySteps = Math.round(skill.reactionDelay / STEP)
  const seenLeans: number[] = []
  const seenBalances: number[] = []
  const { uprightLean, leanRange } = leanLimits(tuning)

  let pull = 0
  let side = 0
  let aimError = 0
  let nextAimChange = 0
  let pressUntil = 0
  let hasTakenOff = false
  let isLanding = false

  function nextCommand(state: JumpState): Command {
    const seenBestLean = delayed(seenLeans, aimedLean(state))
    const seenBalance = delayed(seenBalances, state.balance)
    if (state.phase === 'gate') {
      return { press: true, pull, side }
    }
    if (skill.correctsInrun) {
      side = clamp(side - seenBalance * STEP * BALANCE_CORRECTION_SPEED, -1, 1)
    }
    if (!hasTakenOff && timeSinceEdge(state) >= takeOffError) {
      hasTakenOff = true
      press(state.time)
    }
    if (state.phase === 'flight' && hasTakenOff) {
      steerInFlight(state, seenBestLean)
    }
    return { press: state.time < pressUntil, pull, side }
  }

  function aimedLean(state: JumpState): number {
    return skill.ignoresWind && state.phase === 'flight'
      ? bestLeanWithoutWind(tuning, state.time - state.edgeTime)
      : state.bestLean
  }

  function press(now: number) {
    pressUntil = now + PRESS_DURATION
  }

  function steerInFlight(state: JumpState, seenBestLean: number) {
    if (state.time >= nextAimChange) {
      aimError = spread(skill.aimSpread)
      nextAimChange = state.time + AIM_CHANGE_INTERVAL
    }
    if (isLanding) {
      return
    }
    if (timeToGround(state) <= landingLead) {
      isLanding = true
      press(state.time)
      if (!skill.avoidsHardTelemark || !isTooHardForTelemark(state)) {
        pull = Math.max(0, pull - TELEMARK_PULL_CHANGE)
      }
    } else if (seenBestLean > 0) {
      const bestPull =
        skill.heldPull ?? (uprightLean - seenBestLean) / leanRange
      const wanted = clamp(bestPull + aimError, 0, 1)
      const largestChange = PULL_CHANGE_SPEED * STEP
      pull += clamp(wanted - pull, -largestChange, largestChange)
    }
  }

  function delayed(history: number[], value: number): number {
    history.push(value)
    return history[Math.max(0, history.length - 1 - delaySteps)] ?? value
  }

  function timeSinceEdge(state: JumpState): number {
    if (state.phase === 'inrun') {
      const remaining = hill.inrun.length - state.trackLength
      return state.speed > 1 ? STEP - remaining / state.speed : -Infinity
    }
    return state.phase === 'flight'
      ? state.time + STEP - state.edgeTime
      : -Infinity
  }

  function isTooHardForTelemark(state: JumpState): boolean {
    const { velocityX, velocityY, x } = state
    const expectedImpact =
      speedIntoSlope(velocityX, velocityY, hill.landing.slopeAt(x)) +
      CLOSING_ACCELERATION_WHILE_LANDING * landingLead
    const expectedUnsteadiness =
      Math.abs(state.balance) + skill.balanceChangeWhileLanding
    return expectedImpact > hardestTelemarkImpact(tuning, expectedUnsteadiness)
  }

  function timeToGround(state: JumpState): number {
    const closing =
      state.velocityX * hill.landing.slopeAt(state.x) - state.velocityY
    return closing > 0 ? state.height / closing : Infinity
  }

  return nextCommand
}
