import { CAMERA_SETTINGS } from './content/camera.ts'
import { LARGE_HILL } from './content/hill.ts'
import { CONTROL_SETTINGS, type ControlSettings } from './content/controls.ts'
import { TUNING, type Tuning } from './content/tuning.ts'
import { CALM } from './content/wind.ts'
import { createMouseInput } from './input/mouse.ts'
import type { SlopeLines } from './render/slopeLines.ts'
import { createGameScene } from './render/scene.ts'
import type { JumperFrame } from './render/jumperView.ts'
import { takeOffRise } from './render/takeOffRise.ts'
import {
  explainJump,
  type JumpExplanation,
} from './simulation/jump/explainJump.ts'
import type { JumpStart, RecordedRivalJump } from './competition/competition.ts'
import { createHill } from './simulation/jump/hill.ts'
import { mix } from './shared/exactMath.ts'
import {
  isRiding,
  STEP,
  type Command,
  type JumpState,
  type Phase,
} from './simulation/jump/jump.ts'
import {
  createCommandReader,
  createRecordedJump,
  type RecordedJump,
} from './simulation/jump/recordedJump.ts'
import { createStepClock } from './simulation/jump/stepClock.ts'

const RIVAL_WAIT_ON_THE_BAR = 2.5

export type GameEvents = {
  onPhase: (phase: Phase) => void
  onFrame: (state: JumpState) => void
  onResult: (explanation: JumpExplanation, countsForRecord: boolean) => void
  onPause: () => void
  onGraphicsLost: () => void
}

export type JumpParameters = Readonly<{
  tuning: Readonly<Tuning>
  controls: Readonly<ControlSettings>
}>

export type Game = {
  startJump: (start: JumpStart) => void
  watchJump: (recorded: RecordedRivalJump) => void
  setWatchSpeed: (speed: number) => void
  skipWatchedJump: () => void
  pause: () => void
  showSlopeLines: (lines: SlopeLines) => void
  showClickMark: (x: number | null) => void
  resume: () => void
  dispose: () => void
}

export function createGame(
  canvas: HTMLCanvasElement,
  events: GameEvents,
  readParameters?: () => JumpParameters,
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
  let countsForRecord = true
  let readWatchedCommand: (() => Command) | null = null
  let watchSpeed = 1
  let waitOnTheBar = 0
  const before = createFrame()
  const drawn = createFrame()

  function startJump(start: JumpStart) {
    readWatchedCommand = null
    waitOnTheBar = 0
    countsForRecord = true
    begin(createRecordedJump({ hill, tuning: TUNING, ...start }))
  }

  function watchJump({ setup, commands }: RecordedRivalJump) {
    readWatchedCommand = createCommandReader(commands)
    waitOnTheBar = RIVAL_WAIT_ON_THE_BAR
    countsForRecord = false
    begin(createRecordedJump(setup))
  }

  function begin(started: RecordedJump) {
    jump = started
    mouse.resetSteering()
    phase = jump.state.phase
    mouse.release()
    clock.restart()
    isPaused = false
    copyFrame(before, jump.state)
    scene.startJump()
    events.onPhase(phase)
  }

  function pause() {
    const isWatchingStart = readWatchedCommand !== null && phase === 'gate'
    if (!isPaused && (isWatchingStart || isRiding(phase))) {
      isPaused = true
      mouse.release()
      events.onPause()
    }
  }

  function advanceJump(stepEnd: number) {
    if (!jump) {
      return
    }
    if (waitOnTheBar > 0) {
      waitOnTheBar -= STEP
      return
    }
    const command = readWatchedCommand?.() ?? mouse.readCommand(stepEnd)
    const isPlayerLeaving =
      !readWatchedCommand && phase === 'gate' && command.press
    if (readParameters && isPlayerLeaving) {
      jump = prepareJump(jump, readParameters())
    }
    copyFrame(before, jump.state)
    jump.advance(command)
    if (jump.state.phase !== phase) {
      handlePhaseChange(jump)
    }
  }

  function prepareJump(
    current: RecordedJump,
    { tuning, controls }: JumpParameters,
  ): RecordedJump {
    mouse.setControls(controls)
    countsForRecord =
      matchesDefaults(tuning, TUNING) &&
      matchesDefaults(controls, CONTROL_SETTINGS)
    if (countsForRecord) {
      return current
    }
    return createRecordedJump({
      ...current.setup,
      tuning: { ...tuning },
      windStart: current.state.windTime,
    })
  }

  function handlePhaseChange(current: RecordedJump) {
    phase = current.state.phase
    events.onPhase(phase)
    if (phase === 'inrun' && !readWatchedCommand) {
      mouse.capture()
    }
    if (phase === 'flight') {
      mouse.startFlight()
    }
    if (phase === 'outrun') {
      mouse.release()
      events.onResult(
        explainJump(current.setup, current.commands, CALM),
        countsForRecord,
      )
    }
  }

  function skipWatchedJump() {
    while (readWatchedCommand && jump && !jump.state.result) {
      advanceJump(0)
    }
  }

  function drawFrame(time: number) {
    const elapsed = clock.passTime(time, readWatchedCommand ? watchSpeed : 1)
    if (!jump) {
      return
    }
    if (!isPaused) {
      clock.runSteps(time, advanceJump)
    }
    blendFrame(drawn, before, jump.state, clock.shareOfNextStep())
    scene.draw(drawn, isPaused ? 0 : elapsed, jump.state)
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
    watchJump,
    setWatchSpeed(speed) {
      watchSpeed = speed
    },
    skipWatchedJump,
    pause,
    showSlopeLines: scene.showSlopeLines,
    showClickMark: scene.showClickMark,
    resume() {
      isPaused = false
      if (!readWatchedCommand) {
        mouse.capture()
      }
    },
    dispose() {
      listeners.abort()
      mouse.dispose()
      scene.dispose()
    },
  }
}

function matchesDefaults<Settings extends Record<string, number>>(
  settings: Settings,
  defaults: Settings,
): boolean {
  for (const key in defaults) {
    if (settings[key] !== defaults[key]) {
      return false
    }
  }
  return true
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
