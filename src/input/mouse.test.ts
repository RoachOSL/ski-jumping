import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { CONTROL_SETTINGS } from '../content/controls.ts'
import { createMouseInput } from './mouse.ts'

const HALF_PULL = CONTROL_SETTINGS.pixelsForFullPull / 2

const canvas = Object.assign(new EventTarget(), {
  requestPointerLock: () => Promise.resolve(),
}) as unknown as HTMLElement

beforeEach(() => {
  vi.stubGlobal('window', new EventTarget())
  vi.stubGlobal('document', new EventTarget())
})

afterEach(() => {
  vi.unstubAllGlobals()
})

function click() {
  canvas.dispatchEvent(Object.assign(new Event('pointerdown'), { button: 0 }))
}

function pullMouse(pixels: number) {
  window.dispatchEvent(
    Object.assign(new Event('pointermove'), {
      movementX: 0,
      movementY: pixels,
    }),
  )
}

test('keeps a movement made right after the click in the same frame', () => {
  const mouse = createMouseInput(canvas, () => {})
  mouse.capture()
  pullMouse(HALF_PULL)
  click()
  pullMouse(HALF_PULL)

  expect(mouse.readCommand()).toEqual({ press: true, pull: 0.5, side: 0 })
  expect(mouse.readCommand()).toEqual({ press: true, pull: 1, side: 0 })
  mouse.dispose()
})
