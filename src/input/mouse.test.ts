import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { CONTROL_SETTINGS } from '../content/controls.ts'
import { createStepClock } from '../simulation/jump/stepClock.ts'
import { createMouseInput, type MouseInput } from './mouse.ts'

const HALF_PULL = CONTROL_SETTINGS.pixelsForFullPull / 2

const canvas = Object.assign(new EventTarget(), {
  requestPointerLock: () => Promise.resolve(),
}) as unknown as HTMLElement

let mouse: MouseInput

beforeEach(() => {
  vi.stubGlobal('window', new EventTarget())
  vi.stubGlobal('document', new EventTarget())
  mouse = createMouseInput(canvas, () => {})
  mouse.capture()
})

afterEach(() => {
  mouse.dispose()
  vi.unstubAllGlobals()
})

function send(target: EventTarget, type: string, time: number, values: object) {
  const event = Object.assign(new Event(type), values)
  Object.defineProperty(event, 'timeStamp', { value: time })
  target.dispatchEvent(event)
}

function press(time: number) {
  send(canvas, 'pointerdown', time, { button: 0 })
}

function letGo(time: number) {
  send(window, 'pointerup', time, { button: 0 })
}

function moveMouse(time: number, movementX: number, movementY: number) {
  send(window, 'pointermove', time, { movementX, movementY })
}

test('keeps a movement made right after the click in the same step', () => {
  moveMouse(1, 0, HALF_PULL)
  press(2)
  moveMouse(3, 0, HALF_PULL)

  expect(mouse.readCommand(4)).toEqual({ press: true, pull: 0.5, side: 0 })
  expect(mouse.readCommand(8)).toEqual({ press: true, pull: 1, side: 0 })
})

test('the same movement to the side steers less on the inrun than in flight', () => {
  moveMouse(1, 100, 0)
  const inrunSide = mouse.readCommand(4).side
  mouse.startFlight()
  moveMouse(5, 100, 0)
  const flightSide = mouse.readCommand(8).side - inrunSide

  expect(inrunSide / flightSide).toBeCloseTo(0.8, 2)
})

test('an event waits for the step in which it happened', () => {
  press(10)
  letGo(30)

  expect(mouse.readCommand(9).press).toBe(false)
  expect(mouse.readCommand(11).press).toBe(true)
  expect(mouse.readCommand(29).press).toBe(true)
  expect(mouse.readCommand(31).press).toBe(false)
})

test.each([15, 30, 60, 144])(
  'at %i frames a second a click counts in the same step',
  (framesPerSecond) => {
    const clock = createStepClock()
    const presses: boolean[] = []
    press(502)
    for (let frame = 0; frame <= framesPerSecond; frame++) {
      const now = (frame * 1000) / framesPerSecond
      clock.passTime(now, 1)
      clock.runSteps(now, (stepEnd) =>
        presses.push(mouse.readCommand(stepEnd).press),
      )
    }

    expect(presses.indexOf(true)).toBe(120)
  },
)

test('every click made during a long frame is seen', () => {
  press(1)
  letGo(2)
  press(3)
  letGo(4)

  const presses = [5, 6, 7, 8].map((time) => mouse.readCommand(time).press)
  expect(presses).toEqual([true, false, true, false])
})

test('gives the cursor back when the browser locks it after the release', () => {
  const exitPointerLock = vi.fn()
  mouse.release()
  Object.assign(document, { pointerLockElement: canvas, exitPointerLock })
  document.dispatchEvent(new Event('pointerlockchange'))

  expect(exitPointerLock).toHaveBeenCalledOnce()
})

test('a new jump forgets the events that still wait', () => {
  moveMouse(1, 0, HALF_PULL)
  press(2)
  mouse.resetSteering()

  expect(mouse.readCommand(4)).toEqual({ press: false, pull: 0, side: 0 })
})
