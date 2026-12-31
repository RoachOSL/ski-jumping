import { Vector3 } from 'three'
import { expect, test } from 'vitest'
import { CAMERA_SETTINGS } from '../content/camera.ts'
import { LARGE_HILL } from '../content/hill.ts'
import { TUNING } from '../content/tuning.ts'
import { CALM } from '../content/wind.ts'
import { createHill } from '../simulation/jump/hill.ts'
import { createJump, NO_COMMAND, STEP } from '../simulation/jump/jump.ts'
import { createCameraRig } from './cameraRig.ts'
import { takeOffRise } from './takeOffRise.ts'

const hill = createHill(LARGE_HILL)

const MOST_METRES_CLOSER_PER_SECOND = 3
const NOTICEABLY_CLOSER = 0.5
const LOWEST_VISIBLE = -0.95
const SPOILED = { bestTakeOffSpeed: TUNING.weakestTakeOffSpeed }
const FLIGHTS = [
  { name: 'long', tuning: {} },
  { name: 'short', tuning: SPOILED },
]

type Shot = {
  timeInFlight: number
  distance: number
  fieldOfView: number
  jumperOnScreen: number
  groundOnScreen: number
}

function groundAt(x: number) {
  return x < 0 ? hill.inrun.heightAt(x) : hill.landing.heightAt(x)
}

function filmFlight(
  takeOffTuning: Partial<typeof TUNING> = {},
  hasReducedMotion = false,
): Shot[] {
  const jump = createJump({
    hill,
    tuning: { ...TUNING, ...takeOffTuning },
    wind: CALM,
    seed: 1,
    perfect: { inrun: true, takeOff: true, position: true, balance: true },
  })
  const { camera, update } = createCameraRig(
    CAMERA_SETTINGS,
    groundAt,
    () => hasReducedMotion,
  )
  const shots: Shot[] = []
  jump.advance({ ...NO_COMMAND, press: true })
  while (jump.state.phase === 'inrun' || jump.state.phase === 'flight') {
    jump.advance(NO_COMMAND)
    const { state } = jump
    update(
      { ...state, landingStyle: null, takeOffRise: takeOffRise(state) },
      STEP,
    )
    if (state.phase === 'flight') {
      camera.updateMatrixWorld()
      const jumper = new Vector3(0, state.y, -state.x)
      const ground = new Vector3(0, groundAt(state.x), -state.x)
      shots.push({
        timeInFlight: state.time - state.edgeTime,
        distance: camera.position.distanceTo(jumper),
        fieldOfView: camera.fov,
        jumperOnScreen: jumper.project(camera).y,
        groundOnScreen: ground.project(camera).y,
      })
    }
  }
  return shots
}

function shotAfter(shots: Shot[], delay: number): Shot {
  const shot = shots.find(({ timeInFlight }) => timeInFlight >= delay)
  if (!shot) {
    throw new Error(`The flight is shorter than ${delay} s`)
  }
  return shot
}

function shotBeforeLanding(shots: Shot[]): Shot {
  return shotAfter(shots, Math.max(...shots.map((s) => s.timeInFlight)))
}

test('a good take-off lifts the jumper in the picture', () => {
  expect(shotAfter(filmFlight(), 0.6).jumperOnScreen).toBeGreaterThan(
    shotAfter(filmFlight(SPOILED), 0.6).jumperOnScreen + 0.1,
  )
})

test.each(FLIGHTS)(
  'the camera comes closer before the end of a $name flight',
  ({ tuning }) => {
    const shots = filmFlight(tuning)
    const farthest = Math.max(...shots.map(({ distance }) => distance))
    expect(shotBeforeLanding(shots).distance).toBeLessThan(
      farthest - NOTICEABLY_CLOSER,
    )
  },
)

test.each(FLIGHTS)(
  'the camera never jumps closer in a $name flight',
  ({ tuning }) => {
    const shots = filmFlight(tuning)
    const speeds = shots
      .slice(1)
      .map((shot, i) => ((shots[i]?.distance ?? 0) - shot.distance) / STEP)
    expect(Math.max(...speeds)).toBeLessThan(MOST_METRES_CLOSER_PER_SECOND)
  },
)

test.each([
  ...FLIGHTS.map((flight) => ({ ...flight, hasReducedMotion: false })),
  ...FLIGHTS.map(({ name, tuning }) => ({
    name: `${name} (reduced motion)`,
    tuning,
    hasReducedMotion: true,
  })),
])(
  'the snow under the jumper stays visible in a flight: $name',
  ({ tuning, hasReducedMotion }) => {
    const lowest = filmFlight(tuning, hasReducedMotion)
      .filter(({ timeInFlight }) => timeInFlight > 0.4)
      .map(({ groundOnScreen }) => groundOnScreen)
    expect(Math.min(...lowest)).toBeGreaterThan(LOWEST_VISIBLE)
  },
)

test('with reduced motion the angle of view never changes', () => {
  const angles = filmFlight({}, true).map(({ fieldOfView }) => fieldOfView)
  expect(new Set(angles).size).toBe(1)
})
