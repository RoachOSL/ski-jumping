// Metres, seconds and kilograms, unless the name says otherwise.
// Shares and progress go from 0 to 1.
export const TUNING = {
  gravity: 9.81,
  airDensity: 1.2,
  mass: 70,

  inrunFriction: 0.0175,
  crouchDragArea: 0.2,
  inrunFreeBalanceShare: 0.18,
  inrunImbalanceDragArea: 0.5,

  bestTakeOffSpeed: 3.3,
  weakestTakeOffSpeed: 0.5,
  perfectTakeOffTimeError: 0.03,
  takeOffTimeTolerance: 0.12, // an error beyond the perfect one that halves the push
  earliestTakeOffPressBeforeEdge: 0.5,
  earliestLandingPressAfterEdge: 0.5,
  lateTakeOffTimeLimit: 0.15,
  takeOffImbalanceLossShare: 0.15,

  bestLiftArea: 0.855,
  bestDragArea: 0.64,
  wrongLeanLiftShare: 0.77, // kept however wrong the lean is
  uprightLiftLossAngleDegrees: 6, // a lean error that takes half of the lift that can be lost
  flatLiftLossAngleDegrees: 10.4,
  uprightDragAngleDegrees: 70, // a lean error that doubles the drag
  imbalanceLiftLossShare: 0.35,

  uprightLeanDegrees: 46,
  flattestLeanDegrees: 20,
  earlyBestLeanDegrees: 25,
  lateBestLeanDegrees: 38,
  bestLeanRiseTime: 4,
  flattestBestLeanDegrees: 22,
  uprightBestLeanDegrees: 39,
  headwindLeanShiftDegrees: -2.5, // for each m/s of headwind
  leanResponseTime: 0.08,
  freeLeanTime: 0.12,
  fullLeanPenaltyTime: 0.22,
  goodReactionTime: 0.2,
  balanceResponseTime: 0.12,

  inrunDriftShare: 0.19,
  inrunSlipSharePerSecond: 1.6,
  strongestInrunSlipShare: 0.5,
  inrunTugChance: 0.65,
  weakestInrunTugShare: 0.25,
  strongestInrunTugShare: 0.4,
  earliestInrunTugTime: 2.2,
  latestInrunTugTime: 5,
  inrunTugDuration: 1.4,
  inrunFullDriftSpeed: 10,
  inrunDriftFadeDistance: 30,
  calmFlightDriftShare: 0.12,
  crosswindDriftShare: 0.35, // for each m/s of crosswind

  landingTime: 0.4,
  landingLiftArea: 0.35,
  landingDragArea: 0.95,
  telemarkMovementShare: 0.247,
  telemarkForgottenSharePerSecond: 0.55,
  telemarkLateTimeWindow: 0.158,
  safeLandingProgress: 0.75,
  fallLandingProgress: 0.3,
  hardestSteadyTelemarkImpactSpeed: 8.8,
  hardestShakyTelemarkImpactSpeed: 7.2,
  shakyTelemarkBalanceShare: 0.3,
  slidingSkiExcessSpeed: 0.4,
  fallTelemarkBalanceShare: 0.6,
  hardestTwoFootImpactSpeed: 9.4,

  outrunDragArea: 1.4,
  brakingDeceleration: 6,
  jumpEndSpeed: 1,
}

export type Tuning = typeof TUNING
