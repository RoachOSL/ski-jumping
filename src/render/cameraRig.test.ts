import { Vector3 } from 'three'
import { expect, test } from 'vitest'
import { CAMERA_SETTINGS } from '../content/camera.ts'
import { LARGE_HILL } from '../content/hill.ts'
import { TUNING } from '../content/tuning.ts'
import { CALM } from '../content/wind.ts'
import { createHill } from '../simulation/hill.ts'
import { createJump, NO_COMMAND, STEP } from '../simulation/jump.ts'
import { createCameraRig } from './cameraRig.ts'
import { takeOffRise } from './takeOffRise.ts'

const hill = createHill(LARGE_HILL)

function heightOnScreen(takeOffTuning: Partial<typeof TUNING>, delay: number) {
  const jump = createJump({
    hill,
    tuning: { ...TUNING, ...takeOffTuning },
    wind: CALM,
    seed: 1,
    perfect: { inrun: true, takeOff: true, position: true, balance: true },
  })
  const { camera, update } = createCameraRig(
    CAMERA_SETTINGS,
    (x) => (x < 0 ? hill.inrun.heightAt(x) : hill.landing.heightAt(x)),
    () => false,
  )
  jump.advance({ ...NO_COMMAND, press: true })
  while (
    jump.state.phase === 'inrun' ||
    jump.state.time < jump.state.edgeTime + delay
  ) {
    jump.advance(NO_COMMAND)
    const { state } = jump
    update(
      { ...state, landingStyle: null, takeOffRise: takeOffRise(state) },
      STEP,
    )
  }
  camera.updateMatrixWorld()
  const { x, y } = jump.state
  return new Vector3(0, y, -x).project(camera).y
}

const SPOILED = { bestTakeOffSpeed: TUNING.weakestTakeOffSpeed }

test('a good take-off lifts the jumper in the picture', () => {
  expect(heightOnScreen({}, 0.6)).toBeGreaterThan(
    heightOnScreen(SPOILED, 0.6) + 0.1,
  )
})
