import { Box3, Mesh, SphereGeometry, Vector3, type Object3D } from 'three'
import { expect, test } from 'vitest'
import { TUNING } from '../content/tuning.ts'
import { DEGREE } from '../simulation/exactMath.ts'
import { createJumperView, type JumperFrame } from './jumperView.ts'
import { LEFT, RIGHT } from './side.ts'

const SETTLED_AFTER = 5
const LARGEST_GAP = 0.05

const TOUCH_FRAME: JumperFrame = {
  phase: 'outrun',
  x: 0,
  y: 0,
  flightTime: 0,
  takeOffRise: 0,
  slope: -0.4,
  lean: 0,
  balance: 0,
  landingProgress: 1,
  isTelemark: true,
  landingStyle: 'touch',
}

const UPRIGHT_FLIGHT: JumperFrame = {
  ...TOUCH_FRAME,
  phase: 'flight',
  lean: TUNING.uprightLeanDegrees * DEGREE,
  landingProgress: 0,
  isTelemark: false,
  landingStyle: null,
}

const FRAME_TIME = 1 / 60

function widthAfterTakeOff(seconds: number): number {
  const view = createJumperView(() => true)
  for (let flightTime = 0; flightTime <= seconds; flightTime += FRAME_TIME) {
    view.update({ ...UPRIGHT_FLIGHT, flightTime }, FRAME_TIME)
  }
  const { x } = new Box3().setFromObject(view.group).getSize(new Vector3())
  view.dispose()
  return x
}

function findLowestHand(frame: JumperFrame) {
  const view = createJumperView(() => true)
  view.update(frame, SETTLED_AFTER)
  view.group.updateMatrixWorld(true)
  const points = upperBodyPoints(view.group)
  view.dispose()
  const heights = points.map(
    ({ y, z }) => (y + frame.slope * z) / Math.hypot(1, frame.slope),
  )
  const height = Math.min(...heights)
  const sideways = points[heights.indexOf(height)]?.x ?? 0
  return { height, side: Math.sign(sideways) }
}

function upperBodyPoints(body: Object3D): Vector3[] {
  const upperBody = body.children.find((part) =>
    part.children.some(
      (child) =>
        child instanceof Mesh && child.geometry instanceof SphereGeometry,
    ),
  )
  const points: Vector3[] = []
  upperBody?.traverse((part) => {
    if (part instanceof Mesh) {
      const positions = part.geometry.getAttribute('position')
      for (let index = 0; index < positions.count; index += 1) {
        points.push(
          part.localToWorld(
            new Vector3().fromBufferAttribute(positions, index),
          ),
        )
      }
    }
  })
  return points
}

test.each([
  { name: 'steady', balance: 0, slope: -0.4, side: LEFT },
  { name: 'falling to the left', balance: -0.6, slope: -0.4, side: LEFT },
  { name: 'falling to the right', balance: 0.6, slope: -0.4, side: RIGHT },
  { name: 'on the steepest snow', balance: 0.3, slope: -0.7, side: RIGHT },
  { name: 'on flat snow', balance: 0.3, slope: 0, side: RIGHT },
])('a jumper $name puts the hand on the snow', ({ balance, slope, side }) => {
  const hand = findLowestHand({ ...TOUCH_FRAME, balance, slope })

  expect(Math.abs(hand.height)).toBeLessThan(LARGEST_GAP)
  expect(hand.side).toBe(side)
})

test('the skis go into a V soon after the take-off also when the player does not move the mouse', () => {
  expect(widthAfterTakeOff(0.5)).toBeGreaterThan(widthAfterTakeOff(0) + 0.5)
})
