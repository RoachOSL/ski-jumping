export const TUNING = {
  gravity: 9.81, // m/s²
  airDensity: 1.2, // kg/m³
  mass: 70, // kg, with equipment

  inrunFriction: 0.0175,
  crouchDragArea: 0.2, // m²
  inrunImbalanceDragArea: 0.22, // m², added when fully off balance

  bestTakeOffSpeed: 2.8, // m/s
  weakestTakeOffSpeed: 1.2, // m/s
  takeOffErrorTolerance: 0.09, // s, an error that halves the push
  takeOffWindow: 0.3, // s before and after the edge
  lateTakeOffLimit: 0.15, // s after the edge, then no push at all
  takeOffImbalanceLoss: 0.15, // share of the push lost

  bestLiftArea: 0.87, // m²
  bestDragArea: 0.64, // m²
  liftLossAngleDegrees: 34, // a lean error that halves the lift
  uprightDragAngleDegrees: 50, // a lean error that doubles the drag
  imbalanceLiftLoss: 0.35, // share of the lift lost when tipping

  uprightLeanDegrees: 46, // mouse not pulled
  flattestLeanDegrees: 8, // mouse pulled fully
  earlyBestLeanDegrees: 26,
  lateBestLeanDegrees: 36,
  bestLeanRiseTime: 4, // s, from the early to the late best lean
  headwindLeanShiftDegrees: -1.2, // per m/s of headwind
  leanResponseTime: 0.14, // s
  balanceResponseTime: 0.12, // s

  inrunDrift: 0.65, // share of the balance range at full shaking
  inrunFullDriftSpeed: 20, // m/s
  inrunDriftFadeDistance: 30, // m before the edge
  calmFlightDrift: 0.12, // share of the balance range
  gustDrift: 0.35, // share of the balance range per m/s

  landingTime: 0.4, // s
  landingLiftArea: 0.35, // m²
  landingDragArea: 0.95, // m²
  telemarkMovement: 0.18, // share of the mouse range
  telemarkMemorySpeed: 0.4, // mouse range forgotten per second
  telemarkLateWindow: 0.15, // s after the press
  safeLandingProgress: 0.75, // share of the landing time
  fallLandingProgress: 0.3, // share of the landing time
  hardestTelemarkImpact: 8.2, // m/s into the slope
  hardestTwoFootImpact: 9.4, // m/s into the slope

  outrunDragArea: 1.4, // m²
  brakingDeceleration: 6, // m/s²
  uprightSpeed: 1, // m/s, the jump is over below it
}

export type Tuning = typeof TUNING
