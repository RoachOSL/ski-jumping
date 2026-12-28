import type { WindSetting } from '../content/wind.ts'
import {
  createJump,
  STEP,
  type Command,
  type JumpResult,
  type JumpSetup,
  type JumpState,
  type Perfection,
} from './jump.ts'

export type PathPoint = { distance: number; height: number }

export type JumpExplanation = {
  result: JumpResult
  takeOffError: number | null
  meanLeanError: number
  meanLeanErrorSize: number
  metres: {
    inrun: number
    takeOff: number
    flight: number
    landing: number
    wind: number
  }
  path: PathPoint[]
  bestPath: PathPoint[]
}

const LONGEST_JUMP_TIME = 60
const LEAN_SETTLING_TIME = 0.35
const PATH_INTERVAL = 12
const CALM_WIND: WindSetting = { id: 'none', headwind: 0, gustStrength: 0 }
const NO_COMMAND: Command = { press: false, pull: 0, side: 0 }

export function explainJump(
  setup: JumpSetup,
  commands: Command[],
): JumpExplanation {
  const actual = trace(setup, commands)
  const distanceWith = (perfect: Partial<Perfection>) =>
    trace({ ...setup, perfect }, commands)
  const withLanding = distanceWith({ landing: true })
  const withTakeOff = distanceWith({ landing: true, takeOff: true })
  const withInrun = distanceWith({
    landing: true,
    takeOff: true,
    inrun: true,
  })
  const best = distanceWith({
    landing: true,
    inrun: true,
    takeOff: true,
    flight: true,
  })
  const withoutWind = trace({ ...setup, wind: CALM_WIND }, commands)

  return {
    result: actual.result,
    takeOffError: actual.takeOffError,
    meanLeanError: actual.meanLeanError,
    meanLeanErrorSize: actual.meanLeanErrorSize,
    metres: {
      takeOff: lengthOf(withLanding) - lengthOf(withTakeOff),
      inrun: lengthOf(withTakeOff) - lengthOf(withInrun),
      flight: lengthOf(withInrun) - lengthOf(best),
      landing: lengthOf(actual) - lengthOf(withLanding),
      wind: lengthOf(actual) - lengthOf(withoutWind),
    },
    path: actual.path,
    bestPath: best.path,
  }
}

type Trace = {
  result: JumpResult
  takeOffError: number | null
  meanLeanError: number
  meanLeanErrorSize: number
  path: PathPoint[]
}

function trace(setup: JumpSetup, commands: Command[]): Trace {
  const { state, advance } = createJump(setup)
  const lastCommand = commands.at(-1) ?? NO_COMMAND
  const path: PathPoint[] = []
  let leanErrors = 0
  let leanErrorSizes = 0
  let leanSteps = 0
  for (let index = 0; index * STEP < LONGEST_JUMP_TIME; index++) {
    advance(commands[index] ?? lastCommand)
    if (state.result) {
      path.push({ distance: state.result.exactDistance, height: 0 })
      return {
        result: state.result,
        takeOffError: state.takeOffError,
        meanLeanError: leanSteps > 0 ? leanErrors / leanSteps : 0,
        meanLeanErrorSize: leanSteps > 0 ? leanErrorSizes / leanSteps : 0,
        path,
      }
    }
    if (state.phase === 'flight' && index % PATH_INTERVAL === 0) {
      path.push({
        distance: setup.hill.distanceAt(state.x),
        height: state.height,
      })
    }
    if (isSettledInFlight(state)) {
      leanErrors += state.lean - state.bestLean
      leanErrorSizes += Math.abs(state.lean - state.bestLean)
      leanSteps++
    }
  }
  throw new Error('The recorded commands do not end with a landing')
}

function isSettledInFlight(state: JumpState): boolean {
  return (
    state.phase === 'flight' &&
    state.time - state.edgeTime > LEAN_SETTLING_TIME &&
    state.landingPressTime === null
  )
}

function lengthOf(jump: Trace): number {
  return jump.result.exactDistance
}
