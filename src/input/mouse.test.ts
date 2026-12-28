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

function moveMouse(movementX: number, movementY: number) {
  window.dispatchEvent(
    Object.assign(new Event('pointermove'), { movementX, movementY }),
  )
}

test('keeps a movement made right after the click in the same frame', () => {
  const mouse = createMouseInput(canvas, () => {})
  mouse.capture()
  moveMouse(0, HALF_PULL)
  click()
  moveMouse(0, HALF_PULL)

  expect(mouse.readCommand()).toEqual({ press: true, pull: 0.5, side: 0 })
  expect(mouse.readCommand()).toEqual({ press: true, pull: 1, side: 0 })
  mouse.dispose()
})

test('the same movement to the side steers less on the inrun than in flight', () => {
  const mouse = createMouseInput(canvas, () => {})
  mouse.capture()
  moveMouse(100, 0)
  const inrunSide = mouse.readCommand().side
  mouse.startFlight()
  moveMouse(100, 0)
  const flightSide = mouse.readCommand().side - inrunSide

  expect(inrunSide / flightSide).toBeCloseTo(0.8, 2)
  mouse.dispose()
})
