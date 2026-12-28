import {
  BoxGeometry,
  CapsuleGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  SphereGeometry,
  type BufferGeometry,
} from 'three'
import { TUNING } from '../content/tuning.ts'
import type { LandingStyle, Phase } from '../simulation/jump.ts'

const SHIN = 0.45
const THIGH = 0.45
const TORSO = 0.55
const SKI_SPACING = 0.17
const SKI_SHIFT_WHEN_OPEN = 1.1
const SKI_HEIGHT = 0.03
const ANKLE_HEIGHT = 0.06
const STRIDE_LENGTH = 0.42
const POSE_SPEED = 11
const FULL_SKI_OPENING = 0.28
const UPRIGHT_LEAN = (TUNING.uprightLeanDegrees * Math.PI) / 180
const OPEN_SKIS_LEAN = (TUNING.earlyBestLeanDegrees * Math.PI) / 180
const CALM_SHAKE = 0.012
const UNBALANCED_SHAKE = 0.05
const SHAKE_SPEED = 55
const FULL_SHAKE_AFTER = 40

export type JumperFrame = {
  phase: Phase
  x: number
  y: number
  slope: number
  lean: number
  balance: number
  landingProgress: number
  isTelemark: boolean
  landingStyle: LandingStyle | null
}

type Pose = {
  shin: number
  thigh: number
  torso: number
  arm: number
  ski: number
  skiOpening: number
  stride: number
}

type PoseName = keyof Pose

const POSE_NAMES: PoseName[] = [
  'shin',
  'thigh',
  'torso',
  'arm',
  'ski',
  'skiOpening',
  'stride',
]

export type JumperView = {
  group: Group
  update: (frame: JumperFrame, elapsed: number) => void
  dispose: () => void
}

export function createJumperView(hasReducedMotion: () => boolean): JumperView {
  const suit = new MeshStandardMaterial({ color: 0x39434d, roughness: 0.8 })
  const helmet = new MeshStandardMaterial({ color: 0xe07a1f, roughness: 0.5 })
  const wood = new MeshStandardMaterial({ color: 0xe07a1f, roughness: 0.6 })
  const geometries: BufferGeometry[] = []
  const group = new Group()

  function addPart(
    parent: Group,
    geometry: BufferGeometry,
    material: MeshStandardMaterial,
  ) {
    const mesh = new Mesh(geometry, material)
    mesh.castShadow = true
    parent.add(mesh)
    geometries.push(geometry)
    return mesh
  }

  function addLimb(parent: Group, length: number, radius: number) {
    return addPart(
      parent,
      new CapsuleGeometry(radius, length - radius, 4, 10).translate(
        0,
        length / 2,
        0,
      ),
      suit,
    )
  }

  const legs = [-1, 1].map((direction) => {
    const ski = new Group()
    ski.position.set(direction * SKI_SPACING, SKI_HEIGHT, 0)
    addPart(ski, new BoxGeometry(0.11, 0.03, 2.5), wood).position.z = -0.15
    const shin = new Group()
    shin.position.set(direction * SKI_SPACING, ANKLE_HEIGHT, 0)
    addLimb(shin, SHIN, 0.075)
    const thigh = new Group()
    thigh.position.y = SHIN
    addLimb(thigh, THIGH, 0.095)
    shin.add(thigh)
    group.add(ski, shin)
    return { direction, ski, shin, thigh }
  })

  const torso = new Group()
  addLimb(torso, TORSO, 0.17)
  const head = addPart(torso, new SphereGeometry(0.14, 16, 12), helmet)
  head.position.y = TORSO + 0.2
  const arms = [-1, 1].map((direction) => {
    const arm = new Group()
    arm.position.set(direction * 0.23, TORSO, 0)
    addLimb(arm, 0.6, 0.05)
    torso.add(arm)
    return { direction, arm }
  })
  group.add(torso)

  const pose: Pose = createPose()
  const target: Pose = createPose()
  let shakeTime = 0
  let inrunStart = 0

  function update(frame: JumperFrame, elapsed: number) {
    setTarget(target, frame)
    const share = 1 - Math.exp(-POSE_SPEED * elapsed)
    for (const name of POSE_NAMES) {
      pose[name] += (target[name] - pose[name]) * share
    }

    if (frame.phase === 'gate') {
      inrunStart = frame.x
    }
    shakeTime += elapsed
    const shake =
      frame.phase === 'inrun' && !hasReducedMotion()
        ? (CALM_SHAKE + UNBALANCED_SHAKE * Math.abs(frame.balance)) *
          Math.min(1, (frame.x - inrunStart) / FULL_SHAKE_AFTER)
        : 0

    const isFallen = frame.landingStyle === 'fall' && frame.phase !== 'flight'
    const sideways =
      frame.phase === 'inrun' ? frame.balance * 0.16 : frame.balance * 0.4
    group.position.set(sideways, frame.y, -frame.x)
    group.rotation.z = isFallen ? 1.2 : -frame.balance * 0.35

    const hipForward = SHIN * Math.sin(pose.shin) + THIGH * Math.sin(pose.thigh)
    const hipUp = SHIN * Math.cos(pose.shin) + THIGH * Math.cos(pose.thigh)
    for (const { direction, ski, shin, thigh } of legs) {
      const step = direction * pose.stride * STRIDE_LENGTH
      const footForward = step * Math.cos(pose.ski)
      const footUp = step * Math.sin(pose.ski)
      const skiShake =
        shake * Math.sin(shakeTime * SHAKE_SPEED + direction * 0.9)
      ski.rotation.set(
        pose.ski,
        skiShake - direction * pose.skiOpening,
        0,
        'YXZ',
      )
      ski.position.set(
        direction * (SKI_SPACING + pose.skiOpening * SKI_SHIFT_WHEN_OPEN),
        SKI_HEIGHT + footUp,
        -footForward,
      )
      shin.position.y = ANKLE_HEIGHT + footUp
      shin.position.z = -footForward

      const forward = hipForward - footForward
      const up = hipUp - footUp
      const legLength = Math.min(Math.hypot(forward, up), SHIN + THIGH)
      const legTilt = Math.atan2(forward, up)
      const kneeBend = Math.acos(legLength / (SHIN + THIGH))
      shin.rotation.x = -(legTilt + kneeBend)
      thigh.rotation.x = 2 * kneeBend
    }
    torso.position.set(0, ANKLE_HEIGHT + hipUp, -hipForward)
    torso.rotation.x = -pose.torso
    for (const { direction, arm } of arms) {
      arm.rotation.set(pose.arm, 0, -direction * 0.12)
    }
  }

  return {
    group,
    update,
    dispose() {
      geometries.forEach((geometry) => geometry.dispose())
      suit.dispose()
      helmet.dispose()
      wood.dispose()
    },
  }
}

function createPose(): Pose {
  return {
    shin: 1,
    thigh: -0.5,
    torso: 1.9,
    arm: 3,
    ski: 0,
    skiOpening: 0,
    stride: 0,
  }
}

function setTarget(target: Pose, frame: JumperFrame) {
  const direction = Math.atan(frame.slope)
  if (frame.phase === 'gate') {
    setBodyPose(target, -direction, 0.3, -1.2, 0.5, 2.6)
    target.ski = direction
  } else if (frame.phase === 'inrun') {
    setBodyPose(target, -direction, 0.65, -0.95, 1.4, 3.05)
    target.ski = direction
  } else if (frame.phase === 'flight') {
    const tilt = Math.PI / 2 - (direction + frame.lean)
    const landing = frame.landingProgress
    target.shin = mix(tilt, 0.35, landing)
    target.thigh = mix(tilt, 0.1, landing)
    target.torso = mix(tilt + 0.12, 0.4, landing)
    target.arm = mix(3, 1.7, landing)
    target.ski = mix(direction + frame.lean * 0.6, direction, landing)
    target.skiOpening = mix(
      FULL_SKI_OPENING * openShare(frame.lean),
      0,
      landing,
    )
    target.stride = frame.isTelemark ? landing : 0
    return
  } else {
    setBodyPose(target, -direction, 0.55, -0.45, 0.25, 1.7)
    target.ski = direction
    target.stride = frame.landingStyle === 'telemark' ? 0.8 : 0
    target.skiOpening = 0
    return
  }
  target.skiOpening = 0
  target.stride = 0
}

function openShare(lean: number): number {
  const share = (UPRIGHT_LEAN - lean) / (UPRIGHT_LEAN - OPEN_SKIS_LEAN)
  return Math.min(1, Math.max(0, share))
}

function setBodyPose(
  target: Pose,
  tilt: number,
  shin: number,
  thigh: number,
  torso: number,
  arm: number,
) {
  target.shin = tilt + shin
  target.thigh = tilt + thigh
  target.torso = tilt + torso
  target.arm = arm
}

function mix(from: number, to: number, share: number): number {
  return from + (to - from) * share
}
