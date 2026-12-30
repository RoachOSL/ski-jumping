import { PerspectiveCamera, Vector3 } from 'three'
import {
  LANDING_IS_NEAR,
  type CameraSettings,
  type CameraView,
} from '../content/camera.ts'
import { clamp, mix } from '../simulation/exactMath.ts'
import type { JumperFrame } from './jumperView.ts'

const LOWEST_ABOVE_GROUND = 0.9
const VIEW_NAMES: (keyof CameraView)[] = [
  'distance',
  'height',
  'lookAhead',
  'lookHeight',
  'fieldOfView',
]

export type CameraRig = {
  camera: PerspectiveCamera
  update: (frame: JumperFrame, elapsed: number) => void
  snapToJumper: () => void
}

export function createCameraRig(
  settings: CameraSettings,
  groundAt: (x: number) => number,
  hasReducedMotion: () => boolean,
): CameraRig {
  const camera = new PerspectiveCamera(settings.inrun.fieldOfView, 1, 0.1, 900)
  const view = { ...settings.inrun }
  const flightView = { ...settings.flight }
  const lookTarget = new Vector3()
  let direction = 0
  let mustSnap = true

  function update(frame: JumperFrame, elapsed: number) {
    approachView(frame, elapsed)
    placeCamera(frame)
    camera.fov = hasReducedMotion()
      ? settings.inrun.fieldOfView
      : view.fieldOfView
    camera.updateProjectionMatrix()
  }

  function approachView(frame: JumperFrame, elapsed: number) {
    const target = viewForPhase(frame)
    const share = mustSnap ? 1 : 1 - Math.exp(-settings.smoothing * elapsed)
    mustSnap = false
    for (const name of VIEW_NAMES) {
      view[name] = mix(view[name], target[name], share)
    }
    direction = mix(direction, Math.atan(frame.slope), share)
  }

  function viewForPhase(frame: JumperFrame): CameraView {
    switch (frame.phase) {
      case 'gate':
      case 'inrun':
        return settings.inrun
      case 'flight':
        return updateFlightView(frame)
      case 'outrun':
      case 'finished':
        return settings.landing
    }
  }

  function updateFlightView({ x, y }: JumperFrame): CameraView {
    const closeness =
      shareOfWay(LANDING_IS_NEAR.metresFromTakeOff, x) *
      shareOfWay(LANDING_IS_NEAR.metresAboveSnow, y - groundAt(x))
    for (const name of VIEW_NAMES) {
      flightView[name] = mix(
        settings.flight[name],
        settings.beforeLanding[name],
        closeness,
      )
    }
    return flightView
  }

  function placeCamera({ x, y, takeOffRise }: JumperFrame) {
    const followedY = y - takeOffRise
    const ahead = Math.cos(direction)
    const upward = Math.sin(direction)
    const cameraX = x - view.distance * ahead
    const cameraHeight = followedY - view.distance * upward + view.height
    const lowestHeight = groundAt(cameraX) + LOWEST_ABOVE_GROUND
    camera.position.set(0, Math.max(cameraHeight, lowestHeight), -cameraX)
    lookTarget.set(
      0,
      followedY + view.lookAhead * upward + view.lookHeight,
      -(x + view.lookAhead * ahead),
    )
    camera.lookAt(lookTarget)
  }
  return {
    camera,
    update,
    snapToJumper() {
      mustSnap = true
    },
  }
}

function shareOfWay(
  { from, to }: { from: number; to: number },
  value: number,
): number {
  return clamp((value - from) / (to - from), 0, 1)
}
