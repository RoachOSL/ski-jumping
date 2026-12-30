import type { Tuning } from '../../content/tuning.ts'
import type { WindSetting } from '../../content/wind.ts'
import {
  createJump,
  leanLimits,
  LONGEST_JUMP_TIME,
  NO_COMMAND,
  STEP,
  type Command,
  type JumpResult,
  type JumpSetup,
  type JumpState,
  type Perfection,
} from './jump.ts'
import type { WindSample } from '../wind/averageWind.ts'
import { summarizeErrors, type FlightErrors } from './flightErrors.ts'

export type PathPoint = { distance: number; height: number }

export type ExplainedClick = { error: number; x: number; isCounted: boolean }

export type MeasuredJump = {
  windStart: number
  result: JumpResult
  takeOffClick: ExplainedClick | null
  leanDelay: number | null
  position: FlightErrors | null
  balance: FlightErrors | null
  flightWind: WindSample[]
  path: PathPoint[]
}

export type JumpExplanation = MeasuredJump & {
  seed: number
  metres: {
    inrun: number
    takeOff: number
    position: number
    balance: number
    landing: number
    wind: number
  }
  bestPath: PathPoint[]
}

const LEAN_SETTLING_TIME = 0.6
const PATH_INTERVAL = 12

const PERFECT_LANDING = { landing: true }
const PERFECT_TAKE_OFF_TOO = { ...PERFECT_LANDING, takeOff: true }
const PERFECT_INRUN_TOO = { ...PERFECT_TAKE_OFF_TOO, inrun: true }
const PERFECT_POSITION_TOO = { ...PERFECT_INRUN_TOO, position: true }
const PERFECT_BALANCE_TOO = { ...PERFECT_POSITION_TOO, balance: true }

export function explainJump(
  setup: JumpSetup,
  commands: Command[],
  calmWind: WindSetting,
): JumpExplanation {
  const actual = measureJump(setup, commands)
  const inTimeWithPerfectInrun = skipLostInrunTime(setup, commands)
  const replayWithPerfect = (perfect: Partial<Perfection>) =>
    measureJump(
      { ...setup, perfect },
      perfect.inrun ? inTimeWithPerfectInrun : commands,
    )
  const withLanding = replayWithPerfect(PERFECT_LANDING)
  const withTakeOff = replayWithPerfect(PERFECT_TAKE_OFF_TOO)
  const withInrun = replayWithPerfect(PERFECT_INRUN_TOO)
  const withPosition = replayWithPerfect(PERFECT_POSITION_TOO)
  const best = replayWithPerfect(PERFECT_BALANCE_TOO)
  const bestWithoutWind = measureJump(
    { ...setup, wind: calmWind, perfect: PERFECT_BALANCE_TOO },
    inTimeWithPerfectInrun,
  )

  return {
    ...actual,
    seed: setup.seed,
    metres: {
      takeOff: lossBetween(withLanding, withTakeOff),
      inrun: lossBetween(withTakeOff, withInrun),
      position: lossBetween(withInrun, withPosition),
      balance: lossBetween(withPosition, best),
      landing: lossBetween(actual, withLanding),
      wind: distanceOf(best) - distanceOf(bestWithoutWind),
    },
    bestPath: best.path,
  }
}

function skipLostInrunTime(setup: JumpSetup, commands: Command[]): Command[] {
  const lostSteps =
    countStepsToEdge(setup, commands) -
    countStepsToEdge({ ...setup, perfect: { inrun: true } }, commands)
  return [...commands.slice(0, 1), ...commands.slice(1 + lostSteps)]
}

function countStepsToEdge(setup: JumpSetup, commands: Command[]): number {
  const { state, advance } = createJump(setup)
  return commands.findIndex((command) => {
    advance(command)
    return state.phase === 'flight'
  })
}

export function measureJump(
  setup: JumpSetup,
  commands: Command[],
): MeasuredJump {
  const { state, advance } = createJump(setup)
  const lastCommand = commands.at(-1) ?? NO_COMMAND
  const path: PathPoint[] = []
  const leanErrors: number[] = []
  const balanceErrors: number[] = []
  const flightWind: WindSample[] = []
  let leanDelay: number | null = null
  for (let index = 0; index * STEP < LONGEST_JUMP_TIME; index++) {
    advance(commands[index] ?? lastCommand)
    if (state.result) {
      const distance = state.result.exactDistance
      flightWind.push({ distance, headwind: state.headwind })
      path.push({ distance, height: 0 })
      return {
        windStart: setup.windStart ?? 0,
        result: state.result,
        takeOffClick: explainTakeOffClick(state),
        leanDelay,
        position: summarizeErrors(leanErrors),
        balance: summarizeErrors(balanceErrors),
        flightWind,
        path,
      }
    }
    if (state.phase === 'flight') {
      const distance = setup.hill.distanceAt(state.x)
      flightWind.push({ distance, headwind: state.headwind })
      if (index % PATH_INTERVAL === 0) {
        path.push({ distance, height: state.height })
      }
    }
    if (leanDelay === null && hasLeanedForward(state, setup.tuning)) {
      leanDelay = state.time - state.edgeTime
    }
    if (isSettledInFlight(state)) {
      leanErrors.push(state.lean - state.bestLean)
      balanceErrors.push(state.balance)
    }
  }
  throw new Error('The recorded commands do not end with a landing')
}

function explainTakeOffClick({
  takeOffClick,
  takeOffPressTime,
  edgeTime,
}: JumpState): ExplainedClick | null {
  return (
    takeOffClick && {
      error: takeOffClick.time - edgeTime,
      x: takeOffClick.x,
      isCounted: takeOffPressTime !== null,
    }
  )
}

function hasLeanedForward(state: JumpState, tuning: Tuning): boolean {
  const { uprightLean } = leanLimits(tuning)
  const isCloserToBest = state.lean - state.bestLean < uprightLean - state.lean
  return state.phase === 'flight' && isCloserToBest
}

function isSettledInFlight(state: JumpState): boolean {
  return (
    state.phase === 'flight' &&
    state.time - state.edgeTime > LEAN_SETTLING_TIME &&
    state.landingPressTime === null
  )
}

function lossBetween(jump: MeasuredJump, improvedJump: MeasuredJump): number {
  return Math.min(0, distanceOf(jump) - distanceOf(improvedJump))
}

function distanceOf(jump: MeasuredJump): number {
  return jump.result.exactDistance
}
