import { CONTROL_SETTINGS } from '../content/controls.ts'
import type { Command } from '../simulation/jump.ts'

const LEFT_BUTTON = 0

export type MouseInput = {
  readCommand: () => Command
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
  let newPress: Command | null = null

  element.addEventListener('pointerdown', pressButton, { signal })
  window.addEventListener('pointerup', releaseButton, { signal })
  window.addEventListener('pointermove', steer, { signal })
  document.addEventListener('pointerlockchange', reportLostLock, { signal })

  function pressButton(event: PointerEvent) {
    if (event.button === LEFT_BUTTON) {
      isHeld = true
      newPress = { press: true, pull, side }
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
      side += event.movementX / pixelsForFullSide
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
      const command = newPress ?? { press: isHeld, pull, side }
      newPress = null
      return command
    },
    resetSteering() {
      pull = 0
      side = 0
      pixelsForFullSide = CONTROL_SETTINGS.pixelsForFullSideOnInrun
      isHeld = false
      newPress = null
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
