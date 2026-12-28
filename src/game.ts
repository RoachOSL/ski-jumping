import { CAMERA_SETTINGS } from './content/camera.ts'
import { LARGE_HILL } from './content/hill.ts'
import { TUNING } from './content/tuning.ts'
import { CALM, type WindSetting } from './content/wind.ts'
import { createMouseInput } from './input/mouse.ts'
import { createGameScene } from './render/scene.ts'
import type { JumperFrame } from './render/jumperView.ts'
import { takeOffRise } from './render/takeOffRise.ts'
import { explainJump, type JumpExplanation } from './simulation/explainJump.ts'
import { createHill } from './simulation/hill.ts'
import { mix } from './simulation/exactMath.ts'
import { isRiding, type JumpState, type Phase } from './simulation/jump.ts'
import {
  createRecordedJump,
  type RecordedJump,
} from './simulation/recordedJump.ts'
import { createStepClock } from './simulation/stepClock.ts'

export type GameEvents = {
  onPhase: (phase: Phase) => void
  onFrame: (state: JumpState) => void
  onResult: (explanation: JumpExplanation) => void
  onPause: () => void
  onGraphicsLost: () => void
}

export type Game = {
  startJump: (wind: WindSetting, seed: number) => void
  pause: () => void
  showRecord: (distance: number | null) => void
  showClickMark: (x: number | null) => void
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
  const clock = createStepClock()
  const listeners = new AbortController()
  const { signal } = listeners

  let jump: RecordedJump | null = null
  let phase: Phase = 'gate'
  let isPaused = false
  const before = createFrame()
  const drawn = createFrame()

  function startJump(wind: WindSetting, seed: number) {
    jump = createRecordedJump({ hill, tuning: TUNING, wind, seed })
    mouse.resetSteering()
    phase = jump.state.phase
    clock.restart()
    isPaused = false
    copyFrame(before, jump.state)
    scene.startJump()
    events.onPhase(phase)
  }

  function pause() {
    if (!isPaused && isRiding(phase)) {
      isPaused = true
      mouse.release()
      events.onPause()
    }
  }

  function advanceJump(stepEnd: number) {
    if (!jump) {
      return
    }
    copyFrame(before, jump.state)
    jump.advance(mouse.readCommand(stepEnd))
    if (jump.state.phase !== phase) {
      handlePhaseChange(jump)
    }
  }

  function handlePhaseChange(current: RecordedJump) {
    phase = current.state.phase
    events.onPhase(phase)
    if (phase === 'inrun') {
      mouse.capture()
    }
    if (phase === 'flight') {
      mouse.startFlight()
    }
    if (phase === 'outrun') {
      mouse.release()
      events.onResult(explainJump(current.setup, current.commands, CALM))
    }
  }

  function drawFrame(time: number) {
    const elapsed = clock.passTime(time)
    if (!jump) {
      return
    }
    if (!isPaused) {
      clock.runSteps(time, advanceJump)
    }
    blendFrame(drawn, before, jump.state, clock.shareOfNextStep())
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
    pause,
    showRecord: scene.showRecord,
    showClickMark: scene.showClickMark,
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
    takeOffRise: 0,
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
  target.takeOffRise = takeOffRise(state)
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
  target.x = mix(before.x, state.x, share)
  target.y = mix(before.y, state.y, share)
  target.takeOffRise = mix(before.takeOffRise, takeOffRise(state), share)
  target.slope = mix(before.slope, state.slope, share)
  target.lean = mix(before.lean, state.lean, share)
  target.balance = mix(before.balance, state.balance, share)
}
