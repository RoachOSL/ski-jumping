import { PerspectiveCamera, Vector3 } from 'three'
import type { CameraSettings, CameraView } from '../content/camera.ts'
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
  jumpToTarget: () => void
}

export function createCameraRig(
  settings: CameraSettings,
  groundAt: (x: number) => number,
  hasReducedMotion: () => boolean,
): CameraRig {
  const camera = new PerspectiveCamera(settings.inrun.fieldOfView, 1, 0.1, 900)
  const view = { ...settings.inrun }
  const lookTarget = new Vector3()
  let direction = 0
  let mustJump = true

  function update(frame: JumperFrame, elapsed: number) {
    const target = viewOf(settings, frame)
    const share = mustJump ? 1 : 1 - Math.exp(-settings.smoothing * elapsed)
    mustJump = false
    for (const name of VIEW_NAMES) {
      view[name] += (target[name] - view[name]) * share
    }
    direction += (Math.atan(frame.slope) - direction) * share

    const ahead = Math.cos(direction)
    const upward = Math.sin(direction)
    const cameraX = frame.x - view.distance * ahead
    const cameraHeight = frame.y - view.distance * upward + view.height
    camera.position.set(
      0,
      Math.max(cameraHeight, groundAt(cameraX) + LOWEST_ABOVE_GROUND),
      -cameraX,
    )
    lookTarget.set(
      0,
      frame.y + view.lookAhead * upward + view.lookHeight,
      -(frame.x + view.lookAhead * ahead),
    )
    camera.lookAt(lookTarget)
    camera.fov = hasReducedMotion()
      ? settings.inrun.fieldOfView
      : view.fieldOfView
    camera.updateProjectionMatrix()
  }

  return {
    camera,
    update,
    jumpToTarget() {
      mustJump = true
    },
  }
}

function viewOf(settings: CameraSettings, frame: JumperFrame): CameraView {
  if (frame.phase === 'flight') {
    return settings.flight
  }
  if (frame.phase === 'outrun' || frame.phase === 'finished') {
    return settings.landing
  }
  return settings.inrun
}
