import { CONTROL_SETTINGS } from '../content/controls.ts'
import type { Command } from '../simulation/jump.ts'

const LEFT_BUTTON = 0

export type MouseInput = {
  readCommand: () => Command
  restart: (side: number) => void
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

  element.addEventListener(
    'pointerdown',
    (event) => {
      if (event.button === LEFT_BUTTON) {
        isHeld = true
        hasNewPress = true
      }
    },
    { signal },
  )
  window.addEventListener(
    'pointerup',
    (event) => {
      if (event.button === LEFT_BUTTON) {
        isHeld = false
      }
    },
    { signal },
  )
  window.addEventListener(
    'pointermove',
    (event) => {
      if (!isSteering) {
        return
      }
      pull += event.movementY / CONTROL_SETTINGS.pixelsForFullPull
      side += event.movementX / CONTROL_SETTINGS.pixelsForFullSide
    },
    { signal },
  )
  document.addEventListener(
    'pointerlockchange',
    () => {
      if (document.pointerLockElement !== element) {
        onReleased()
      }
    },
    { signal },
  )

  return {
    readCommand() {
      const press = isHeld || hasNewPress
      hasNewPress = false
      return { press, pull, side }
    },
    restart(newSide) {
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
      if (document.pointerLockElement === element) {
        document.exitPointerLock()
      }
    },
    dispose() {
      listeners.abort()
      if (document.pointerLockElement === element) {
        document.exitPointerLock()
      }
    },
  }
}
