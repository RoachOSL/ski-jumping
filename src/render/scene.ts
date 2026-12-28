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
import type { Hill } from '../simulation/hill.ts'
import { createCameraRig } from './cameraRig.ts'
import { createHillView } from './hillView.ts'
import { createJumperView, type JumperFrame } from './jumperView.ts'

const HIGHEST_PIXEL_RATIO = 2
const SKY = 0xb9cbdc
const SHADOW_BOX = 7
const SUN = { side: 6, height: 30, back: 9 }

export type GameScene = {
  draw: (frame: JumperFrame, elapsed: number) => void
  startJump: () => void
  showRecord: (distance: number | null) => void
  setLoop: (loop: ((time: number) => void) | null) => void
  dispose: () => void
}

export function createGameScene(
  canvas: HTMLCanvasElement,
  hill: Hill,
  cameraSettings: CameraSettings,
  hasReducedMotion: () => boolean,
): GameScene {
  const renderer = new WebGLRenderer({ canvas, antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, HIGHEST_PIXEL_RATIO))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = PCFShadowMap

  const scene = new Scene()
  scene.background = new Color(SKY)
  scene.fog = new Fog(SKY, 120, 520)
  scene.add(new HemisphereLight(0xffffff, 0x94a6b8, 1.75))
  const sun = new DirectionalLight(0xfff1dc, 1.9)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.camera.left = -SHADOW_BOX
  sun.shadow.camera.right = SHADOW_BOX
  sun.shadow.camera.top = SHADOW_BOX
  sun.shadow.camera.bottom = -SHADOW_BOX
  sun.shadow.camera.near = 5
  sun.shadow.camera.far = 60
  sun.shadow.bias = -0.0005
  sun.shadow.normalBias = 0.03
  scene.add(sun, sun.target)

  const hillView = createHillView(hill)
  const jumper = createJumperView(hasReducedMotion)
  const rig = createCameraRig(
    cameraSettings,
    hillView.groundAt,
    hasReducedMotion,
  )
  scene.add(hillView.group, jumper.group)

  const resize = new ResizeObserver(() => {
    const { clientWidth, clientHeight } = canvas
    if (clientWidth > 0 && clientHeight > 0) {
      renderer.setSize(clientWidth, clientHeight, false)
      rig.camera.aspect = clientWidth / clientHeight
      rig.camera.updateProjectionMatrix()
    }
  })
  resize.observe(canvas)

  return {
    draw(frame, elapsed) {
      jumper.update(frame, elapsed)
      rig.update(frame, elapsed)
      const ground = hillView.groundAt(frame.x)
      sun.target.position.set(0, ground, -frame.x)
      sun.position.set(SUN.side, ground + SUN.height, -frame.x + SUN.back)
      renderer.render(scene, rig.camera)
    },
    startJump: () => rig.jumpToTarget(),
    showRecord: (distance) => hillView.showRecord(distance),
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
