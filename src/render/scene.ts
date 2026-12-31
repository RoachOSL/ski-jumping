import {
  Color,
  DirectionalLight,
  Fog,
  HemisphereLight,
  PCFShadowMap,
  Scene,
  WebGLRenderer,
} from 'three'
import type { CameraSettings } from '../content/camera.ts'
import type { Hill } from '../simulation/jump/hill.ts'
import type { WindVector } from '../simulation/wind/wind.ts'
import { createCameraRig } from './cameraRig.ts'
import { createHillView } from './hillView.ts'
import { createJumperView, type JumperFrame } from './jumperView.ts'
import type { SlopeLines } from './slopeLines.ts'

const HIGHEST_PIXEL_RATIO = 2
const SKY = 0xb9cbdc
const SHADOW_BOX = 7
const SUN = { side: 6, height: 30, back: 9 }

export type GameScene = {
  draw: (frame: JumperFrame, elapsed: number, wind: WindVector) => void
  startJump: () => void
  showSlopeLines: (lines: SlopeLines) => void
  showClickMark: (x: number | null) => void
  setLoop: (loop: ((time: number) => void) | null) => void
  dispose: () => void
}

export function createGameScene(
  canvas: HTMLCanvasElement,
  hill: Hill,
  cameraSettings: CameraSettings,
  hasReducedMotion: () => boolean,
): GameScene {
  const renderer = createRenderer(canvas)
  const scene = createSnowyScene()
  const sun = createSun()
  const hillView = createHillView(hill)
  const jumper = createJumperView(hasReducedMotion)
  const rig = createCameraRig(
    cameraSettings,
    hillView.groundAt,
    hasReducedMotion,
  )
  scene.add(sun, sun.target, hillView.group, jumper.group)

  const resize = new ResizeObserver(fitToCanvas)
  resize.observe(canvas)

  function fitToCanvas() {
    const { clientWidth, clientHeight } = canvas
    if (clientWidth > 0 && clientHeight > 0) {
      renderer.setSize(clientWidth, clientHeight, false)
      rig.camera.aspect = clientWidth / clientHeight
      rig.camera.updateProjectionMatrix()
    }
  }

  function moveSun(x: number) {
    const ground = hillView.groundAt(x)
    sun.target.position.set(0, ground, -x)
    sun.position.set(SUN.side, ground + SUN.height, -x + SUN.back)
  }

  return {
    draw(frame, elapsed, wind) {
      jumper.update(frame, elapsed)
      rig.update(frame, elapsed)
      moveSun(frame.x)
      hillView.updateWind(wind)
      renderer.render(scene, rig.camera)
    },
    startJump: () => rig.snapToJumper(),
    showSlopeLines: (lines) => hillView.showSlopeLines(lines),
    showClickMark: (x) => hillView.showClickMark(x),
    setLoop(loop) {
      void renderer.setAnimationLoop(loop)
    },
    dispose() {
      void renderer.setAnimationLoop(null)
      resize.disconnect()
      hillView.dispose()
      jumper.dispose()
      sun.dispose()
      renderer.dispose()
    },
  }
}

function createRenderer(canvas: HTMLCanvasElement): WebGLRenderer {
  const renderer = new WebGLRenderer({ canvas, antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, HIGHEST_PIXEL_RATIO))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap
  return renderer
}

function createSnowyScene(): Scene {
  const scene = new Scene()
  scene.background = new Color(SKY)
  scene.fog = new Fog(SKY, 120, 520)
  scene.add(new HemisphereLight(0xffffff, 0x94a6b8, 1.75))
  return scene
}

function createSun(): DirectionalLight {
  const sun = new DirectionalLight(0xfff1dc, 1.9)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.bias = -0.0005
  sun.shadow.normalBias = 0.03
  const { camera } = sun.shadow
  camera.left = -SHADOW_BOX
  camera.right = SHADOW_BOX
  camera.top = SHADOW_BOX
  camera.bottom = -SHADOW_BOX
  camera.near = 5
  camera.far = 60
  return sun
}
