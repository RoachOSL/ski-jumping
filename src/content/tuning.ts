// Metres, seconds and kilograms, unless the name says otherwise.
// Shares and progress go from 0 to 1.
export const TUNING = {
  gravity: 9.81,
  airDensity: 1.2,
  mass: 70,

  inrunFriction: 0.0175,
  crouchDragArea: 0.2,
  inrunImbalanceDragArea: 0.22,

  bestTakeOffSpeed: 2.8,
  weakestTakeOffSpeed: 1.2,
  takeOffTimeTolerance: 0.09, // an error that halves the push
  earliestTakeOffPressBeforeEdge: 0.5,
  earliestLandingPressAfterEdge: 0.5,
  lateTakeOffTimeLimit: 0.15,
  takeOffImbalanceLossShare: 0.15,

  bestLiftArea: 0.87,
  bestDragArea: 0.64,
  liftLossAngleDegrees: 34, // a lean error that halves the lift
  uprightDragAngleDegrees: 50, // a lean error that doubles the drag
  imbalanceLiftLossShare: 0.35,

  uprightLeanDegrees: 46,
  flattestLeanDegrees: 20,
  earlyBestLeanDegrees: 26,
  lateBestLeanDegrees: 36,
  bestLeanRiseTime: 4,
  headwindLeanShiftDegrees: -1.2, // for each m/s of headwind
  leanResponseTime: 0.14,
  balanceResponseTime: 0.12,

  inrunDriftShare: 0.65,
  inrunFullDriftSpeed: 20,
  inrunDriftFadeDistance: 30,
  calmFlightDriftShare: 0.12,
  gustDriftShare: 0.35, // for each m/s of side gust

  landingTime: 0.4,
  landingLiftArea: 0.35,
  landingDragArea: 0.95,
  telemarkMovementShare: 0.26,
  telemarkForgottenSharePerSecond: 0.58,
  telemarkLateTimeWindow: 0.15,
  safeLandingProgress: 0.75,
  fallLandingProgress: 0.3,
  hardestTelemarkImpactSpeed: 8.2,
  hardestTwoFootImpactSpeed: 9.4,

  outrunDragArea: 1.4,
  brakingDeceleration: 6,
  jumpEndSpeed: 1,
}

export type Tuning = typeof TUNING
