import { CONTROL_SETTINGS } from '../content/controls.ts'
import type { Command } from '../simulation/jump.ts'

const LEFT_BUTTON = 0

export type MouseInput = {
  readCommand: (stepEnd: number) => Command
  resetSteering: () => void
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
  let pixelsForFullSide = CONTROL_SETTINGS.pixelsForFullSideOnInrun
  let isSteering = false
  let isHeld = false
  let waitingEvents: PointerEvent[] = []

  element.addEventListener('pointerdown', keepButton, { signal })
  window.addEventListener('pointerup', keepButton, { signal })
  window.addEventListener('pointermove', keepMovement, { signal })
  document.addEventListener('pointerlockchange', reportLostLock, { signal })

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
    pull += event.movementY / CONTROL_SETTINGS.pixelsForFullPull
    side += event.movementX / pixelsForFullSide
  }

  function reportLostLock() {
    if (document.pointerLockElement !== element) {
      onReleased()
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
      pixelsForFullSide = CONTROL_SETTINGS.pixelsForFullSideOnInrun
      isHeld = false
      waitingEvents = []
    },
    startFlight() {
      pixelsForFullSide = CONTROL_SETTINGS.pixelsForFullSideInFlight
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
