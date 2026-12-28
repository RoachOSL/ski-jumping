import { CONTROL_SETTINGS } from '../content/controls.ts'
import type { Command } from '../simulation/jump.ts'

const LEFT_BUTTON = 0

export type MouseInput = {
  readCommand: () => Command
  resetSteering: (side: number) => void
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
  let isSteering = false
  let isHeld = false
  let hasNewPress = false

  element.addEventListener('pointerdown', pressButton, { signal })
  window.addEventListener('pointerup', releaseButton, { signal })
  window.addEventListener('pointermove', steer, { signal })
  document.addEventListener('pointerlockchange', reportLostLock, { signal })

  function pressButton(event: PointerEvent) {
    if (event.button === LEFT_BUTTON) {
      isHeld = true
      hasNewPress = true
    }
  }

  function releaseButton(event: PointerEvent) {
    if (event.button === LEFT_BUTTON) {
      isHeld = false
    }
  }

  function steer(event: PointerEvent) {
    if (isSteering) {
      pull += event.movementY / CONTROL_SETTINGS.pixelsForFullPull
      side += event.movementX / CONTROL_SETTINGS.pixelsForFullSide
    }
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
    readCommand() {
      const press = isHeld || hasNewPress
      hasNewPress = false
      return { press, pull, side }
    },
    resetSteering(newSide) {
      pull = 0
      side = newSide
      isHeld = false
      hasNewPress = false
    },
    capture() {
      isSteering = true
      element.requestPointerLock()?.catch(() => undefined)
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
