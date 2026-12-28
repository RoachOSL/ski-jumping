import { CAMERA_SETTINGS } from './content/camera.ts'
import { LARGE_HILL } from './content/hill.ts'
import { TUNING } from './content/tuning.ts'
import { CALM, type WindSetting } from './content/wind.ts'
import { createMouseInput } from './input/mouse.ts'
import { createGameScene } from './render/scene.ts'
import type { JumperFrame } from './render/jumperView.ts'
import { explainJump, type JumpExplanation } from './simulation/explainJump.ts'
import { createHill } from './simulation/hill.ts'
import {
  createJump,
  STEP,
  type Command,
  type Jump,
  type JumpState,
  type Phase,
} from './simulation/jump.ts'

const LONGEST_CATCH_UP = 0.25
const QUICK_START_BEFORE_EDGE = 75
const QUICK_START_STEERING = 3

export type GameEvents = {
  onPhase: (phase: Phase) => void
  onFrame: (state: JumpState) => void
  onResult: (explanation: JumpExplanation) => void
  onPause: () => void
  onGraphicsLost: () => void
}

export type JumpStart = 'gate' | 'close-to-edge'

export type Game = {
  startJump: (start: JumpStart, wind: WindSetting, seed: number) => void
  showRecord: (distance: number | null) => void
  resume: () => void
  dispose: () => void
}

export function createGame(
  canvas: HTMLCanvasElement,
  events: GameEvents,
): Game {
  const hill = createHill(LARGE_HILL)
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const scene = createGameScene(
    canvas,
    hill,
    CAMERA_SETTINGS,
    () => reducedMotion.matches,
  )
  const mouse = createMouseInput(canvas, pause)
  const listeners = new AbortController()
  const { signal } = listeners

  let jump: Jump | null = null
  let commands: Command[] = []
  let phase: Phase = 'gate'
  let isPaused = false
  let accumulated = 0
  let previousTime: number | null = null
  const before = createFrame()
  const drawn = createFrame()

  function startJump(start: JumpStart, wind: WindSetting, seed: number) {
    jump = createJump({ hill, tuning: TUNING, wind, seed })
    commands = []
    const side = start === 'close-to-edge' ? rideTowardsEdge(jump) : 0
    mouse.resetSteering(side)
    phase = jump.state.phase
    accumulated = 0
    isPaused = false
    copyFrame(before, jump.state)
    scene.startJump()
    events.onPhase(phase)
    if (phase === 'inrun') {
      mouse.capture()
    }
  }

  function rideTowardsEdge({ state, advance }: Jump): number {
    const start = hill.inrun.length - QUICK_START_BEFORE_EDGE
    let side = 0
    while (state.trackLength < start) {
      const command = { press: state.phase === 'gate', pull: 0, side }
      commands.push(command)
      advance(command)
      side -= state.balance * STEP * QUICK_START_STEERING
    }
    return side
  }

  function pause() {
    if (!isPaused && (phase === 'inrun' || phase === 'flight')) {
      isPaused = true
      mouse.release()
      events.onPause()
    }
  }

  function advanceJump(current: Jump) {
    copyFrame(before, current.state)
    const command = mouse.readCommand()
    commands.push(command)
    current.advance(command)
    if (current.state.phase !== phase) {
      handlePhaseChange(current)
    }
  }

  function handlePhaseChange(current: Jump) {
    phase = current.state.phase
    events.onPhase(phase)
    if (phase === 'inrun') {
      mouse.capture()
    }
    if (phase === 'outrun') {
      mouse.release()
      events.onResult(explainJump(current.setup, commands, CALM))
    }
  }

  function drawFrame(time: number) {
    const elapsed = Math.min(
      (time - (previousTime ?? time)) / 1000,
      LONGEST_CATCH_UP,
    )
    previousTime = time
    if (!jump) {
      return
    }
    if (!isPaused) {
      accumulated += elapsed
      while (accumulated >= STEP) {
        advanceJump(jump)
        accumulated -= STEP
      }
    }
    blendFrame(drawn, before, jump.state, accumulated / STEP)
    scene.draw(drawn, isPaused ? 0 : elapsed)
    events.onFrame(jump.state)
  }

  function pauseWhenHidden() {
    if (document.hidden) {
      pause()
    }
  }

  function stopAfterLostGraphics(event: Event) {
    event.preventDefault()
    scene.setLoop(null)
    mouse.release()
    events.onGraphicsLost()
  }

  window.addEventListener('blur', pause, { signal })
  document.addEventListener('visibilitychange', pauseWhenHidden, { signal })
  canvas.addEventListener('webglcontextlost', stopAfterLostGraphics, { signal })
  scene.setLoop(drawFrame)

  return {
    startJump,
    showRecord: scene.showRecord,
    resume() {
      isPaused = false
      mouse.capture()
    },
    dispose() {
      listeners.abort()
      mouse.dispose()
      scene.dispose()
    },
  }
}

function createFrame(): JumperFrame {
  return {
    phase: 'gate',
    x: 0,
    y: 0,
    slope: 0,
    lean: 0,
    balance: 0,
    landingProgress: 0,
    isTelemark: false,
    landingStyle: null,
  }
}

function copyFrame(target: JumperFrame, state: JumpState) {
  target.x = state.x
  target.y = state.y
  target.slope = state.slope
  target.lean = state.lean
  target.balance = state.balance
}

function blendFrame(
  target: JumperFrame,
  before: JumperFrame,
  state: JumpState,
  share: number,
) {
  target.phase = state.phase
  target.landingProgress = state.landingProgress
  target.isTelemark = state.isTelemark
  target.landingStyle = state.result?.landingStyle ?? null
  target.x = before.x + (state.x - before.x) * share
  target.y = before.y + (state.y - before.y) * share
  target.slope = before.slope + (state.slope - before.slope) * share
  target.lean = before.lean + (state.lean - before.lean) * share
  target.balance = before.balance + (state.balance - before.balance) * share
}
