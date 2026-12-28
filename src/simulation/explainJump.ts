import type { WindSetting } from '../content/wind.ts'
import {
  createJump,
  LONGEST_JUMP_TIME,
  NO_COMMAND,
  STEP,
  type Command,
  type JumpResult,
  type JumpSetup,
  type JumpState,
  type Perfection,
} from './jump.ts'

export type PathPoint = { distance: number; height: number }

export type ExplainedClick = { error: number; x: number; isCounted: boolean }

type Trace = {
  result: JumpResult
  takeOffClick: ExplainedClick | null
  meanLeanError: number | null
  meanLeanErrorSize: number | null
  path: PathPoint[]
}

export type JumpExplanation = Trace & {
  metres: {
    inrun: number
    takeOff: number
    flight: number
    landing: number
    wind: number
  }
  bestPath: PathPoint[]
}

const LEAN_SETTLING_TIME = 0.6
const PATH_INTERVAL = 12

export function explainJump(
  setup: JumpSetup,
  commands: Command[],
  calmWind: WindSetting,
): JumpExplanation {
  const actual = replayAndMeasure(setup, commands)
  const inTimeWithPerfectInrun = skipLostInrunTime(setup, commands)
  const replayWithPerfect = (perfect: Partial<Perfection>) =>
    replayAndMeasure(
      { ...setup, perfect },
      perfect.inrun ? inTimeWithPerfectInrun : commands,
    )
  const withLanding = replayWithPerfect({ landing: true })
  const withTakeOff = replayWithPerfect({ landing: true, takeOff: true })
  const withInrun = replayWithPerfect({
    landing: true,
    takeOff: true,
    inrun: true,
  })
  const best = replayWithPerfect({
    landing: true,
    inrun: true,
    takeOff: true,
    flight: true,
  })
  const withoutWind = replayAndMeasure({ ...setup, wind: calmWind }, commands)

  return {
    ...actual,
    metres: {
      takeOff: distanceOf(withLanding) - distanceOf(withTakeOff),
      inrun: distanceOf(withTakeOff) - distanceOf(withInrun),
      flight: distanceOf(withInrun) - distanceOf(best),
      landing: distanceOf(actual) - distanceOf(withLanding),
      wind: distanceOf(actual) - distanceOf(withoutWind),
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

function replayAndMeasure(setup: JumpSetup, commands: Command[]): Trace {
  const { state, advance } = createJump(setup)
  const lastCommand = commands.at(-1) ?? NO_COMMAND
  const path: PathPoint[] = []
  const leanErrors: number[] = []
  for (let index = 0; index * STEP < LONGEST_JUMP_TIME; index++) {
    advance(commands[index] ?? lastCommand)
    if (state.result) {
      path.push({ distance: state.result.exactDistance, height: 0 })
      return {
        result: state.result,
        takeOffClick: explainTakeOffClick(state),
        meanLeanError: meanOf(leanErrors),
        meanLeanErrorSize: meanOf(leanErrors.map(Math.abs)),
        path,
      }
    }
    if (state.phase === 'flight' && index % PATH_INTERVAL === 0) {
      const distance = setup.hill.distanceAt(state.x)
      path.push({ distance, height: state.height })
    }
    if (isSettledInFlight(state)) {
      leanErrors.push(state.lean - state.bestLean)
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

function meanOf(values: number[]): number | null {
  const sum = values.reduce((total, value) => total + value, 0)
  return values.length > 0 ? sum / values.length : null
}

function isSettledInFlight(state: JumpState): boolean {
  return (
    state.phase === 'flight' &&
    state.time - state.edgeTime > LEAN_SETTLING_TIME &&
    state.landingPressTime === null
  )
}

function distanceOf(jump: Trace): number {
  return jump.result.exactDistance
}
