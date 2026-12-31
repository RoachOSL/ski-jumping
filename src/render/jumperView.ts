import {
  BoxGeometry,
  CapsuleGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  SphereGeometry,
  type BufferGeometry,
} from 'three'
import { mix } from '../simulation/exactMath.ts'
import type { LandingStyle, Phase } from '../simulation/jump/jump.ts'
import { LEFT, RIGHT, type Side } from './side.ts'
import { openShare } from './skiOpening.ts'

const SHIN = 0.45
const THIGH = 0.45
const TORSO = 0.55
const ARM = { shoulder: 0.23, spread: 0.12 }
const HEAD_ABOVE_TORSO = 0.2
const SKI_SPACING = 0.17
const SKI_SHIFT_WHEN_OPEN = 1.1
const SKI_HEIGHT = 0.03
const ANKLE_HEIGHT = 0.06
const STRIDE_LENGTH = 0.42
const POSE_SPEED = 18
const FULL_SKI_OPENING = 0.28
const CALM_SHAKE = 0.012
const UNBALANCED_SHAKE = 0.05
const SHAKE_SPEED = 55
const FULL_SHAKE_AFTER = 40
const SHAKE_DELAY_BETWEEN_SKIS = 0.9
const SIDEWAYS_ON_INRUN = 0.16
const SIDEWAYS_AFTER_TAKE_OFF = 0.4
const TILT_WHEN_UNBALANCED = 0.35
const TILT_WHEN_FALLEN = 1.2

export type JumperFrame = {
  phase: Phase
  x: number
  y: number
  flightTime: number
  takeOffRise: number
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
  tilt: number
  skiTurn: number
  handReach: number
}

type PoseName = keyof Pose

type BodyPose = Pick<Pose, 'shin' | 'thigh' | 'torso' | 'arm'>

const GATE_POSE: BodyPose = { shin: 0.3, thigh: -1.2, torso: 0.5, arm: 2.6 }
const INRUN_POSE: BodyPose = { shin: 0.65, thigh: -0.95, torso: 1.4, arm: 3.05 }
const LANDING_POSE: BodyPose = { shin: 0.35, thigh: 0.1, torso: 0.4, arm: 1.7 }
const OUTRUN_POSE: BodyPose = {
  shin: 0.55,
  thigh: -0.45,
  torso: 0.25,
  arm: 1.7,
}
const SUPPORTED_POSE: BodyPose = {
  shin: 0.85,
  thigh: -1.15,
  torso: 1.45,
  arm: 4.2,
}
const FLIGHT_ARM = 3
const FLIGHT_TORSO_BEND = 0.12
const FLIGHT_SKI_LIFT = 0.6
const TELEMARK_STRIDE = 0.8
const SLIDING_SKI_STRIDE = 1
const SLIDING_SKI_TURN = 0.4
const TILT_ON_HAND = 0.3
const HAND_REACH = 0.7

const POSE_NAMES: PoseName[] = [
  'shin',
  'thigh',
  'torso',
  'arm',
  'ski',
  'skiOpening',
  'stride',
  'tilt',
  'skiTurn',
  'handReach',
]

type Leg = { direction: Side; ski: Group; shin: Group; thigh: Group }

export type JumperView = {
  group: Group
  update: (frame: JumperFrame, elapsed: number) => void
  dispose: () => void
}

export function createJumperView(hasReducedMotion: () => boolean): JumperView {
  const { group, legs, torso, arms, dispose } = createBody()
  const pose = createPose()
  const target = createPose()
  let shakeTime = 0
  let inrunStart = 0
  let hipForward = 0
  let hipUp = 0

  function update(frame: JumperFrame, elapsed: number) {
    if (frame.phase === 'gate') {
      inrunStart = frame.x
    }
    shakeTime += elapsed
    updateTargetPose(target, frame)
    approachTarget(elapsed)
    placeJumper(frame)
    placeHip()
    const shake = shakeStrength(frame)
    for (const leg of legs) {
      placeLeg(leg, shake)
    }
    placeUpperBody()
  }

  function approachTarget(elapsed: number) {
    const share = 1 - Math.exp(-POSE_SPEED * elapsed)
    for (const name of POSE_NAMES) {
      pose[name] = mix(pose[name], target[name], share)
    }
  }

  function shakeStrength(frame: JumperFrame): number {
    if (frame.phase !== 'inrun' || hasReducedMotion()) {
      return 0
    }
    return (
      (CALM_SHAKE + UNBALANCED_SHAKE * Math.abs(frame.balance)) *
      Math.min(1, (frame.x - inrunStart) / FULL_SHAKE_AFTER)
    )
  }

  function placeJumper({ phase, x, y, balance, landingStyle }: JumperFrame) {
    const isFallen = landingStyle === 'fall' && phase !== 'flight'
    const sideways =
      balance *
      (phase === 'inrun' ? SIDEWAYS_ON_INRUN : SIDEWAYS_AFTER_TAKE_OFF)
    group.position.set(sideways, y, -x)
    group.rotation.z = isFallen
      ? TILT_WHEN_FALLEN
      : pose.tilt - balance * TILT_WHEN_UNBALANCED
  }

  function placeHip() {
    hipForward = SHIN * Math.sin(pose.shin) + THIGH * Math.sin(pose.thigh)
    hipUp = SHIN * Math.cos(pose.shin) + THIGH * Math.cos(pose.thigh)
  }

  function placeLeg(leg: Leg, shake: number) {
    const step = leg.direction * pose.stride * STRIDE_LENGTH
    const footForward = step * Math.cos(pose.ski)
    const footUp = step * Math.sin(pose.ski)
    placeSki(leg, footForward, footUp, shake)
    leg.shin.position.y = ANKLE_HEIGHT + footUp
    leg.shin.position.z = -footForward
    bendKnee(leg, hipForward - footForward, hipUp - footUp)
  }

  function placeSki(
    { direction, ski }: Leg,
    footForward: number,
    footUp: number,
    shake: number,
  ) {
    const skiShake =
      shake *
      Math.sin(shakeTime * SHAKE_SPEED + direction * SHAKE_DELAY_BETWEEN_SKIS)
    const turn = direction === RIGHT ? pose.skiTurn : 0
    ski.rotation.set(
      pose.ski,
      skiShake - direction * pose.skiOpening - turn,
      0,
      'YXZ',
    )
    ski.position.set(
      direction * (SKI_SPACING + pose.skiOpening * SKI_SHIFT_WHEN_OPEN),
      SKI_HEIGHT + footUp,
      -footForward,
    )
  }

  function placeUpperBody() {
    torso.position.set(0, ANKLE_HEIGHT + hipUp, -hipForward)
    torso.rotation.x = -pose.torso
    for (const { direction, arm } of arms) {
      const reach = Math.max(0, direction * pose.handReach)
      arm.rotation.set(pose.arm, 0, -direction * (ARM.spread + reach))
    }
  }

  return { group, update, dispose }
}

function bendKnee({ shin, thigh }: Leg, forward: number, up: number) {
  const legLength = Math.min(Math.hypot(forward, up), SHIN + THIGH)
  const legTilt = Math.atan2(forward, up)
  const kneeBend = Math.acos(legLength / (SHIN + THIGH))
  shin.rotation.x = -(legTilt + kneeBend)
  thigh.rotation.x = 2 * kneeBend
}

function createBody() {
  const suit = new MeshStandardMaterial({ color: 0x39434d, roughness: 0.8 })
  const helmet = new MeshStandardMaterial({ color: 0xe07a1f, roughness: 0.5 })
  const wood = new MeshStandardMaterial({ color: 0xe07a1f, roughness: 0.6 })
  const geometries: BufferGeometry[] = []
  const group = new Group()
  const legs = [createLeg(LEFT), createLeg(RIGHT)]
  const torso = createTorso()
  const arms = [createArm(LEFT), createArm(RIGHT)]

  function createLeg(direction: Side): Leg {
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
  }

  function createTorso(): Group {
    const torso = new Group()
    addLimb(torso, TORSO, 0.17)
    const head = addPart(torso, new SphereGeometry(0.14, 16, 12), helmet)
    head.position.y = TORSO + HEAD_ABOVE_TORSO
    group.add(torso)
    return torso
  }

  function createArm(direction: Side) {
    const arm = new Group()
    arm.position.set(direction * ARM.shoulder, TORSO, 0)
    addLimb(arm, 0.6, 0.05)
    torso.add(arm)
    return { direction, arm }
  }

  function addLimb(parent: Group, length: number, radius: number) {
    const limb = new CapsuleGeometry(radius, length - radius, 4, 10)
    addPart(parent, limb.translate(0, length / 2, 0), suit)
  }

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

  function dispose() {
    geometries.forEach((geometry) => geometry.dispose())
    suit.dispose()
    helmet.dispose()
    wood.dispose()
  }

  return { group, legs, torso, arms, dispose }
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
    tilt: 0,
    skiTurn: 0,
    handReach: 0,
  }
}

function updateTargetPose(target: Pose, frame: JumperFrame) {
  switch (frame.phase) {
    case 'gate':
      setPoseOnSnow(target, GATE_POSE, frame.slope)
      break
    case 'inrun':
      setPoseOnSnow(target, INRUN_POSE, frame.slope)
      break
    case 'flight':
      setFlightPose(target, frame)
      break
    case 'outrun':
    case 'finished':
      setOutrunPose(target, frame)
      break
  }
}

function setOutrunPose(target: Pose, frame: JumperFrame) {
  setPoseOnSnow(target, OUTRUN_POSE, frame.slope)
  switch (frame.landingStyle) {
    case 'telemark':
      target.stride = TELEMARK_STRIDE
      break
    case 'sliding-ski':
      target.stride = SLIDING_SKI_STRIDE
      target.skiTurn = SLIDING_SKI_TURN
      break
    case 'touch':
      setPoseOnSnow(target, SUPPORTED_POSE, frame.slope)
      target.stride = frame.isTelemark ? TELEMARK_STRIDE : 0
      target.tilt =
        frame.balance * TILT_WHEN_UNBALANCED -
        supportingSide(frame.balance) * TILT_ON_HAND
      target.handReach = supportingSide(frame.balance) * HAND_REACH
      break
    case 'two-feet':
    case 'fall':
    case null:
      break
  }
}

function supportingSide(balance: number): Side {
  return balance > 0 ? RIGHT : LEFT
}

function setPoseOnSnow(target: Pose, body: BodyPose, slope: number) {
  const direction = Math.atan(slope)
  target.shin = body.shin - direction
  target.thigh = body.thigh - direction
  target.torso = body.torso - direction
  target.arm = body.arm
  target.ski = direction
  target.skiOpening = 0
  target.stride = 0
  target.tilt = 0
  target.skiTurn = 0
  target.handReach = 0
}

function setFlightPose(target: Pose, frame: JumperFrame) {
  const { lean, landingProgress } = frame
  const direction = Math.atan(frame.slope)
  const tilt = Math.PI / 2 - (direction + lean)
  const skiInFlight = direction + lean * FLIGHT_SKI_LIFT
  const openingInFlight = FULL_SKI_OPENING * openShare(frame.flightTime)

  target.shin = mix(tilt, LANDING_POSE.shin, landingProgress)
  target.thigh = mix(tilt, LANDING_POSE.thigh, landingProgress)
  target.torso = mix(
    tilt + FLIGHT_TORSO_BEND,
    LANDING_POSE.torso,
    landingProgress,
  )
  target.arm = mix(FLIGHT_ARM, LANDING_POSE.arm, landingProgress)
  target.ski = mix(skiInFlight, direction, landingProgress)
  target.skiOpening = mix(openingInFlight, 0, landingProgress)
  target.stride = frame.isTelemark ? landingProgress : 0
  target.tilt = 0
  target.skiTurn = 0
  target.handReach = 0
}
