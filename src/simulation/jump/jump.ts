import type { Tuning } from '../../content/tuning.ts'
import type { WindSetting } from '../../content/wind.ts'
import {
  clamp,
  shareBetween,
  cosine,
  DEGREE,
  mix,
  sine,
  vectorLength,
} from '../../shared/exactMath.ts'
import { speedIntoSlope } from './speedIntoSlope.ts'
import type { Hill } from './hill.ts'
import { createInrunTug } from './inrunTug.ts'
import { createOscillation, createRandom } from '../../shared/random.ts'
import { CLEAN_TELEMARK, judgeTelemark } from './telemark.ts'
import type { TrackSample } from './track.ts'
import { createWindField, type WindVector } from '../wind/wind.ts'

export const SIMULATION_VERSION = 18
export const STEP = 1 / 240
export const LONGEST_JUMP_TIME = 60

const FLAT_SLOPE = 0.02

export type Command = {
  press: boolean
  pull: number
  side: number
}

export const NO_COMMAND: Readonly<Command> = { press: false, pull: 0, side: 0 }

export type Phase = 'gate' | 'inrun' | 'flight' | 'outrun' | 'finished'

export type RidingPhase = Extract<Phase, 'inrun' | 'flight'>

export type LandingStyle =
  'telemark' | 'sliding-ski' | 'two-feet' | 'touch' | 'fall'

export type LandingFault =
  | 'no-landing'
  | 'late-landing'
  | 'hard-landing'
  | 'hard-telemark'
  | 'unsteady-telemark'

export type LandingVerdict = {
  landingStyle: LandingStyle
  landingFault: LandingFault | null
}

export type JumpResult = LandingVerdict & {
  distance: number
  exactDistance: number
  impactSpeed: number
  flightTime: number
}

export type Perfection = {
  inrun: boolean
  takeOff: boolean
  position: boolean
  balance: boolean
  landing: boolean
}

export type JumpSetup = {
  hill: Hill
  tuning: Tuning
  wind: WindSetting
  seed: number
  windStart?: number
  windSeed?: number
  step?: number
  perfect?: Partial<Perfection>
}

const CLEAN_TWO_FEET: LandingVerdict = {
  landingStyle: 'two-feet',
  landingFault: null,
}

export type TakeOffClick = { time: number; x: number }

export type JumpState = WindVector & {
  phase: Phase
  time: number
  windTime: number
  x: number
  y: number
  velocityX: number
  velocityY: number
  trackLength: number
  speed: number
  slope: number
  lean: number
  bestLean: number
  balance: number
  height: number
  edgeSpeed: number
  edgeTime: number
  takeOffClick: TakeOffClick | null
  takeOffPressTime: number | null
  takeOffError: number | null
  takeOffSpeed: number
  landingPressTime: number | null
  landingProgress: number
  isTelemark: boolean
  result: JumpResult | null
}

export type Jump = {
  setup: JumpSetup
  state: JumpState
  advance: (command: Command) => void
}

export function isRiding(phase: Phase): phase is RidingPhase {
  return phase === 'inrun' || phase === 'flight'
}

export function timeSincePush({
  time,
  edgeTime,
  takeOffPressTime,
}: Pick<JumpState, 'time' | 'edgeTime' | 'takeOffPressTime'>): number {
  return Math.max(0, time - Math.max(edgeTime, takeOffPressTime ?? edgeTime))
}

export function scoredDistance(exactDistance: number): number {
  return Math.floor(exactDistance * 2) / 2
}

export function bestLeanWithoutWind(tuning: Tuning, flightTime: number) {
  const rise = clamp(flightTime / tuning.bestLeanRiseTime, 0, 1)
  return (
    DEGREE * mix(tuning.earlyBestLeanDegrees, tuning.lateBestLeanDegrees, rise)
  )
}

export function leanLimits(tuning: Tuning) {
  return {
    uprightLean: tuning.uprightLeanDegrees * DEGREE,
    leanRange:
      (tuning.uprightLeanDegrees - tuning.flattestLeanDegrees) * DEGREE,
  }
}

export function createJump(setup: JumpSetup): Jump {
  const { hill, tuning, wind } = setup
  const step = setup.step ?? STEP
  const perfect: Perfection = {
    inrun: false,
    takeOff: false,
    position: false,
    balance: false,
    landing: false,
    ...setup.perfect,
  }
  const random = createRandom(setup.seed)
  const inrunDrift = createOscillation(random)
  const flightDrift = createOscillation(random)
  const windRandom =
    setup.windSeed === undefined ? random : createRandom(setup.windSeed)
  const sampleWind = createWindField(wind, windRandom)
  const inrunTug = createInrunTug(random, tuning)

  const position: TrackSample = { x: 0, y: 0, slope: 0, curvature: 0 }
  const state = createState(hill, setup.windStart ?? 0)
  sampleWind(state.windTime, state)
  const { uprightLean, leanRange } = leanLimits(tuning)

  let isPressHeld = false
  let isFollowingPull = false
  let pullOrigin = 0
  let sideOrigin = 0
  let inrunSlip = 0
  let recentPull = 0
  let accelerationX = 0
  let accelerationY = 0
  let windSlope = 0
  let windAcross = 1

  function advance(command: Command) {
    const isPressed = command.press && !isPressHeld
    isPressHeld = command.press
    state.time += step
    updateWind()

    switch (state.phase) {
      case 'gate':
        waitAtGate(command, isPressed)
        break
      case 'inrun':
        advanceInrun(command, isPressed)
        break
      case 'flight':
        advanceFlight(command, isPressed)
        break
      case 'outrun':
        advanceOutrun()
        break
      case 'finished':
        break
    }
  }

  function waitAtGate(command: Command, isPressed: boolean) {
    sideOrigin = command.side
    if (isPressed) {
      state.phase = 'inrun'
      state.time = 0
    }
  }

  function updateWind() {
    state.windTime += step
    sampleWind(state.windTime, state)
  }

  function advanceInrun(command: Command, isPressed: boolean) {
    const remaining = hill.inrun.length - state.trackLength
    steerBalance(command.side, inrunDriftBefore(remaining), perfect.inrun)
    updateInrunSlip()
    updatePullOrigin(command)
    if (isPressed) {
      registerTakeOffPress()
    }

    const acceleration = inrunAcceleration()
    const travelled = state.speed * step + 0.5 * acceleration * step * step
    if (travelled < remaining) {
      state.speed += acceleration * step
      state.trackLength += travelled
      placeOnTrack()
      return
    }

    const inrunShare = clamp(remaining / travelled, 0, 1)
    state.speed += acceleration * step * inrunShare
    isFollowingPull = state.takeOffPressTime !== null
    leaveEdge(state.time - step * (1 - inrunShare))
    moveInAir(step * (1 - inrunShare))
  }

  function inrunDriftBefore(remaining: number): number {
    const calming =
      clamp(state.speed / tuning.inrunFullDriftSpeed, 0, 1) *
      clamp(remaining / tuning.inrunDriftFadeDistance, 0, 1)
    const drift =
      tuning.inrunDriftShare * inrunDrift(state.time) + inrunTug(state.time)
    return calming * (drift + inrunSlip)
  }

  function updateInrunSlip() {
    const change =
      Math.sign(state.balance) *
      distanceFromFreeBalance() *
      tuning.inrunSlipSharePerSecond *
      step
    const limit = tuning.strongestInrunSlipShare
    inrunSlip = clamp(inrunSlip + change, -limit, limit)
  }

  function inrunAcceleration(): number {
    const middleOfStep = state.trackLength + 0.5 * state.speed * step
    hill.inrun.sampleAtLength(middleOfStep, position)
    const imbalanceDragArea =
      tuning.inrunImbalanceDragArea * distanceFromFreeBalance()
    return trackAcceleration(
      state.speed,
      tuning.crouchDragArea + imbalanceDragArea,
    )
  }

  function distanceFromFreeBalance(): number {
    const freeShare = tuning.inrunFreeBalanceShare
    return Math.max(0, Math.abs(state.balance) - freeShare) / (1 - freeShare)
  }

  function registerTakeOffPress() {
    if (state.takeOffPressTime !== null) {
      return
    }
    rememberTakeOffClick()
    const remaining = hill.inrun.length - state.trackLength
    if (remaining < state.speed * tuning.earliestTakeOffPressBeforeEdge) {
      state.takeOffPressTime = state.time
    }
  }

  function rememberTakeOffClick() {
    state.takeOffClick = { time: state.time, x: state.x }
  }

  function updatePullOrigin({ pull }: Command) {
    const isWaitingForClick =
      state.phase === 'inrun' && state.takeOffPressTime === null
    pullOrigin = isWaitingForClick ? pull : clamp(pullOrigin, pull - 1, pull)
  }

  function leaveEdge(edgeTime: number) {
    state.phase = 'flight'
    state.edgeTime = edgeTime
    state.edgeSpeed = state.speed
    state.trackLength = 0
    state.x = 0
    state.y = 0
    state.velocityX = state.speed * cosine(hill.tableAngle)
    state.velocityY = -state.speed * sine(hill.tableAngle)
    state.lean = uprightLean
    if (perfect.takeOff) {
      state.takeOffPressTime = edgeTime
    }
    if (state.takeOffPressTime !== null) {
      applyTakeOffPush(state.takeOffPressTime)
    }
  }

  function applyTakeOffPush(pressTime: number) {
    const error = pressTime - state.edgeTime
    const freeError = tuning.perfectTakeOffTimeError
    const costlyError = Math.max(0, Math.abs(error) - freeError)
    const relativeError = costlyError / tuning.takeOffTimeTolerance
    const timing = 1 / (1 + relativeError * relativeError)
    const remainingPush =
      1 - shareBetween(freeError, tuning.lateTakeOffTimeLimit, error)
    const steadiness =
      1 - tuning.takeOffImbalanceLossShare * state.balance * state.balance
    state.takeOffError = error
    state.takeOffSpeed =
      steadiness *
      remainingPush *
      mix(tuning.weakestTakeOffSpeed, tuning.bestTakeOffSpeed, timing)
    state.velocityX += state.takeOffSpeed * sine(hill.tableAngle)
    state.velocityY += state.takeOffSpeed * cosine(hill.tableAngle)
  }

  function advanceFlight(command: Command, isPressed: boolean) {
    const flightTime = state.time - state.edgeTime
    const pull = updatePullSinceTakeOff(command, flightTime)
    updateBestLean(flightTime)
    steerLean(pull)
    const isLandingPerfectly =
      perfect.landing && state.landingPressTime !== null
    steerBalance(
      command.side,
      (tuning.calmFlightDriftShare * flightDrift(state.time) +
        tuning.crosswindDriftShare * state.crosswind) *
        clamp(flightTime, 0, 1),
      perfect.balance || isLandingPerfectly,
    )

    if (isPressed) {
      if (flightTime < tuning.earliestLandingPressAfterEdge) {
        handleLateTakeOffPress()
      } else if (state.landingPressTime === null) {
        state.landingPressTime = state.time
      }
    }
    updateLandingProgress(pull)
    moveInAir(step)
  }

  function handleLateTakeOffPress() {
    const hasClickedAfterEdge =
      state.takeOffClick !== null && state.takeOffClick.time > state.edgeTime
    if (state.takeOffPressTime === null && !hasClickedAfterEdge) {
      rememberTakeOffClick()
    }
    if (isFollowingPull) {
      return
    }
    if (state.takeOffPressTime === null) {
      state.takeOffPressTime = state.time
      applyTakeOffPush(state.time)
    }
    isFollowingPull = true
  }

  function updatePullSinceTakeOff(
    command: Command,
    flightTime: number,
  ): number {
    updatePullOrigin(command)
    if (flightTime >= tuning.lateTakeOffTimeLimit) {
      isFollowingPull = true
    }
    return isFollowingPull ? command.pull - pullOrigin : 0
  }

  function updateBestLean(flightTime: number) {
    if (state.landingPressTime !== null) {
      return
    }
    const windShift = DEGREE * tuning.headwindLeanShiftDegrees * state.headwind
    state.bestLean = clamp(
      bestLeanWithoutWind(tuning, flightTime) + windShift,
      DEGREE * tuning.flattestBestLeanDegrees,
      DEGREE * tuning.uprightBestLeanDegrees,
    )
  }

  function steerLean(pull: number) {
    if (state.landingProgress > 0 && !perfect.position) {
      return
    }
    const target = perfect.position
      ? leanOfGoodPlayer()
      : uprightLean - leanRange * pull
    state.lean = mix(state.lean, target, responseShare(tuning.leanResponseTime))
  }

  function leanOfGoodPlayer(): number {
    const hasReacted = state.time - state.edgeTime >= tuning.goodReactionTime
    return hasReacted ? state.bestLean : uprightLean
  }

  function steerBalance(side: number, drift: number, isPerfect: boolean) {
    sideOrigin = clamp(sideOrigin, side - 1, side + 1)
    const target = isPerfect ? 0 : clamp(drift + side - sideOrigin, -1, 1)
    state.balance = mix(
      state.balance,
      target,
      responseShare(tuning.balanceResponseTime),
    )
  }

  function responseShare(responseTime: number): number {
    return step / (responseTime + 0.5 * step)
  }

  function updateLandingProgress(pull: number) {
    recentPull = Math.max(
      pull,
      recentPull - tuning.telemarkForgottenSharePerSecond * step,
    )
    if (state.landingPressTime === null) {
      return
    }
    const sincePress = state.time - state.landingPressTime
    if (
      sincePress <= tuning.telemarkLateTimeWindow &&
      recentPull - pull >= tuning.telemarkMovementShare
    ) {
      state.isTelemark = true
    }
    state.landingProgress = clamp(sincePress / tuning.landingTime, 0, 1)
  }

  function moveInAir(duration: number) {
    const startX = state.x
    const startY = state.y
    windSlope = hill.landing.slopeAt(startX)
    windAcross = 1 / vectorLength(1, windSlope)
    accelerateInAir(state.velocityX, state.velocityY)
    accelerateInAir(
      state.velocityX + 0.5 * duration * accelerationX,
      state.velocityY + 0.5 * duration * accelerationY,
    )
    state.x += duration * (state.velocityX + 0.5 * duration * accelerationX)
    state.y += duration * (state.velocityY + 0.5 * duration * accelerationY)
    state.velocityX += duration * accelerationX
    state.velocityY += duration * accelerationY
    state.speed = vectorLength(state.velocityX, state.velocityY)
    state.slope = state.velocityY / state.velocityX
    state.height = state.y - hill.landing.heightAt(state.x)
    if (state.height <= 0 || state.x >= hill.landing.endX) {
      touchDown(startX, startY)
    }
  }

  function accelerateInAir(velocityX: number, velocityY: number) {
    const airX = velocityX + state.headwind * windAcross
    const airY = velocityY + state.headwind * windAcross * windSlope
    const airSpeed = vectorLength(airX, airY)
    const pressure = (0.5 * tuning.airDensity * airSpeed) / tuning.mass
    const drag = pressure * dragArea()
    const lift = pressure * liftArea()
    accelerationX = -drag * airX - lift * airY
    accelerationY = -drag * airY + lift * airX - tuning.gravity
  }

  function liftArea(): number {
    const isTooFlat = state.lean < state.bestLean
    const lossAngleDegrees = isTooFlat
      ? tuning.flatLiftLossAngleDegrees
      : tuning.uprightLiftLossAngleDegrees
    const error = costlyLeanError() / (lossAngleDegrees * DEGREE)
    const steadiness =
      1 - tuning.imbalanceLiftLossShare * state.balance * state.balance
    const accuracy = 1 / (1 + error * error)
    const flying =
      tuning.bestLiftArea *
      steadiness *
      mix(tuning.wrongLeanLiftShare, 1, accuracy)
    return blendLanding(flying, tuning.landingLiftArea)
  }

  function costlyLeanError(): number {
    const penaltyShare = shareBetween(
      tuning.freeLeanTime,
      tuning.fullLeanPenaltyTime,
      timeSincePush(state),
    )
    return (state.lean - state.bestLean) * penaltyShare
  }

  function dragArea(): number {
    const error = costlyLeanError() / (tuning.uprightDragAngleDegrees * DEGREE)
    const excess = Math.max(0, error)
    return blendLanding(
      tuning.bestDragArea * (1 + excess * excess),
      tuning.landingDragArea,
    )
  }

  function blendLanding(flying: number, standing: number): number {
    const progress = perfect.landing ? 0 : state.landingProgress
    return mix(flying, standing, progress)
  }

  function touchDown(startX: number, startY: number) {
    const startHeight = startY - hill.landing.heightAt(startX)
    const share = clamp(startHeight / (startHeight - state.height), 0, 1)
    const x = mix(startX, state.x, share)
    const slope = hill.landing.slopeAt(x)
    const stretch = vectorLength(1, slope)
    const impactSpeed = speedIntoSlope(state.velocityX, state.velocityY, slope)
    const exactDistance = hill.distanceAt(x)

    state.result = {
      exactDistance,
      distance: scoredDistance(exactDistance),
      ...judgeLanding(impactSpeed),
      impactSpeed,
      flightTime: state.time - state.edgeTime,
    }
    state.speed = (state.velocityX + state.velocityY * slope) / stretch
    state.trackLength = hill.landing.lengthAt(x)
    state.height = 0
    state.phase = 'outrun'
    hill.landing.sampleAtLength(state.trackLength, position)
    placeOnTrack(hill.landing)
  }

  function judgeLanding(impactSpeed: number): LandingVerdict {
    if (perfect.landing) {
      return CLEAN_TELEMARK
    }
    const fallCause = findFallCause(impactSpeed)
    if (fallCause) {
      return { landingStyle: 'fall', landingFault: fallCause }
    }
    const verdict = state.isTelemark
      ? judgeTelemark(tuning, impactSpeed, state.balance)
      : CLEAN_TWO_FEET
    const isLate = state.landingProgress < tuning.safeLandingProgress
    return isLate && verdict.landingStyle !== 'fall'
      ? { landingStyle: 'touch', landingFault: 'late-landing' }
      : verdict
  }

  function findFallCause(impactSpeed: number): LandingFault | null {
    if (state.landingPressTime === null) {
      return 'no-landing'
    }
    if (state.landingProgress < tuning.fallLandingProgress) {
      return 'late-landing'
    }
    return impactSpeed > tuning.hardestTwoFootImpactSpeed
      ? 'hard-landing'
      : null
  }

  function advanceOutrun() {
    hill.landing.sampleAtLength(state.trackLength, position)
    const isOnFlat = position.slope > -FLAT_SLOPE
    const acceleration =
      trackAcceleration(state.speed, tuning.outrunDragArea) -
      (isOnFlat ? tuning.brakingDeceleration : 0)
    state.speed = Math.max(0, state.speed + acceleration * step)
    state.trackLength += state.speed * step
    placeOnTrack(hill.landing)
    if (
      state.speed < tuning.jumpEndSpeed ||
      state.trackLength >= hill.landing.length
    ) {
      state.phase = 'finished'
    }
  }

  function trackAcceleration(speed: number, area: number): number {
    const stretch = vectorLength(1, position.slope)
    const pressing = Math.max(
      0,
      tuning.gravity / stretch + speed * speed * position.curvature,
    )
    return (
      (-tuning.gravity * position.slope) / stretch -
      tuning.inrunFriction * pressing -
      (0.5 * tuning.airDensity * area * speed * speed) / tuning.mass
    )
  }

  function placeOnTrack(track = hill.inrun) {
    track.sampleAtLength(state.trackLength, position)
    const stretch = vectorLength(1, position.slope)
    state.x = position.x
    state.y = position.y
    state.slope = position.slope
    state.velocityX = state.speed / stretch
    state.velocityY = (state.speed * position.slope) / stretch
  }

  return { setup, state, advance }
}

function createState(hill: Hill, windTime: number): JumpState {
  return {
    phase: 'gate',
    time: 0,
    windTime,
    x: hill.inrun.startX,
    y: hill.inrun.heightAt(hill.inrun.startX),
    velocityX: 0,
    velocityY: 0,
    trackLength: 0,
    speed: 0,
    slope: hill.inrun.slopeAt(hill.inrun.startX),
    lean: 0,
    bestLean: 0,
    balance: 0,
    headwind: 0,
    crosswind: 0,
    height: 0,
    edgeSpeed: 0,
    edgeTime: 0,
    takeOffClick: null,
    takeOffPressTime: null,
    takeOffError: null,
    takeOffSpeed: 0,
    landingPressTime: null,
    landingProgress: 0,
    isTelemark: false,
    result: null,
  }
}
