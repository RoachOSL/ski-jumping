import { clamp, DEGREE } from './exactMath.ts'
import {
  createJump,
  STEP,
  type Command,
  type Jump,
  type JumpSetup,
  type JumpState,
} from './jump.ts'
import { createRandom } from './random.ts'

export type PlayerSkill = {
  id: 'basic' | 'average' | 'very-good' | 'perfect'
  reactionDelay: number
  takeOffSpread: number
  landingLead: number
  landingSpread: number
  aimSpread: number
  correctsFlight: boolean
  correctsInrun: boolean
}

export const TEST_PLAYERS: Record<PlayerSkill['id'], PlayerSkill> = {
  basic: {
    id: 'basic',
    reactionDelay: 0.25,
    takeOffSpread: 0.06,
    landingLead: 0.7,
    landingSpread: 0.15,
    aimSpread: 0,
    correctsFlight: false,
    correctsInrun: false,
  },
  average: {
    id: 'average',
    reactionDelay: 0.25,
    takeOffSpread: 0.075,
    landingLead: 0.6,
    landingSpread: 0.12,
    aimSpread: 0.6,
    correctsFlight: true,
    correctsInrun: true,
  },
  'very-good': {
    id: 'very-good',
    reactionDelay: 0.18,
    takeOffSpread: 0.022,
    landingLead: 0.48,
    landingSpread: 0.05,
    aimSpread: 0.14,
    correctsFlight: true,
    correctsInrun: true,
  },
  perfect: {
    id: 'perfect',
    reactionDelay: 0,
    takeOffSpread: 0,
    landingLead: 0.4,
    landingSpread: 0,
    aimSpread: 0,
    correctsFlight: true,
    correctsInrun: true,
  },
}

const PRESS_DURATION = 0.08
const TELEMARK_PULL_CHANGE = 0.3
const AIM_CHANGE_INTERVAL = 0.5
const LONGEST_JUMP_TIME = 60
const PLAYER_SEED_OFFSET = 7919
const BALANCE_CORRECTION_SPEED = 3
const PULL_CHANGE_SPEED = 5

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
  const leanRange =
    (tuning.uprightLeanDegrees - tuning.flattestLeanDegrees) * DEGREE
  const uprightLean = tuning.uprightLeanDegrees * DEGREE

  let pull = 0
  let side = 0
  let aimError = 0
  let nextAimChange = 0
  let pressUntil = 0
  let hasTakenOff = false
  let isLanding = false

  function nextCommand(state: JumpState): Command {
    const seenBestLean = delayed(seenLeans, state.bestLean)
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
      pull -= skill.correctsFlight ? TELEMARK_PULL_CHANGE : 0
    } else if (skill.correctsFlight && seenBestLean > 0) {
      const wanted = (uprightLean - seenBestLean) / leanRange + aimError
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

  function timeToGround(state: JumpState): number {
    const closing =
      state.velocityX * hill.landing.slopeAt(state.x) - state.velocityY
    return closing > 0 ? state.height / closing : Infinity
  }

  return nextCommand
}
