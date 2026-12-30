import { CONTROL_SETTINGS, type ControlSettings } from '../content/controls.ts'
import type { Command } from '../simulation/jump/jump.ts'

const LEFT_BUTTON = 0

export type MouseInput = {
  readCommand: (stepEnd: number) => Command
  resetSteering: () => void
  setControls: (settings: ControlSettings) => void
  startFlight: () => void
  capture: () => void
  release: () => void
  dispose: () => void
}

export function createMouseInput(
  element: HTMLElement,
  onReleased: () => void,
): MouseInput {
  const listeners = new AbortController()
  const { signal } = listeners
  let pull = 0
  let side = 0
  let controls = CONTROL_SETTINGS
  let isInFlight = false
  let isSteering = false
  let isHeld = false
  let waitingEvents: PointerEvent[] = []

  element.addEventListener('pointerdown', keepButton, { signal })
  window.addEventListener('pointerup', keepButton, { signal })
  window.addEventListener('pointermove', keepMovement, { signal })
  document.addEventListener('pointerlockchange', handleLockChange, { signal })

  function keepButton(event: PointerEvent) {
    if (event.button === LEFT_BUTTON) {
      waitingEvents.push(event)
    }
  }

  function keepMovement(event: PointerEvent) {
    if (isSteering) {
      waitingEvents.push(event)
    }
  }

  function applyEventsUntil(stepEnd: number) {
    let hasButtonChanged = false
    while (!hasButtonChanged) {
      const [event] = waitingEvents
      if (!event || event.timeStamp > stepEnd) {
        return
      }
      waitingEvents.shift()
      if (event.type === 'pointermove') {
        steer(event)
      } else {
        isHeld = event.type === 'pointerdown'
        hasButtonChanged = true
      }
    }
  }

  function steer(event: PointerEvent) {
    const pixelsForFullSide = isInFlight
      ? controls.pixelsForFullSideInFlight
      : controls.pixelsForFullSideOnInrun
    pull += event.movementY / controls.pixelsForFullPull
    side += event.movementX / pixelsForFullSide
  }

  function handleLockChange() {
    if (document.pointerLockElement !== element) {
      onReleased()
    } else if (!isSteering) {
      unlockPointer()
    }
  }

  function unlockPointer() {
    if (document.pointerLockElement === element) {
      document.exitPointerLock()
    }
  }
  return {
    readCommand(stepEnd) {
      applyEventsUntil(stepEnd)
      return { press: isHeld, pull, side }
    },
    resetSteering() {
      pull = 0
      side = 0
      isInFlight = false
      isHeld = false
      waitingEvents = []
    },
    setControls(settings) {
      controls = { ...settings }
    },
    startFlight() {
      isInFlight = true
    },
    capture() {
      isSteering = true
      element.requestPointerLock()?.catch(onReleased)
    },
    release() {
      isSteering = false
      unlockPointer()
    },
    dispose() {
      listeners.abort()
      unlockPointer()
    },
  }
}
