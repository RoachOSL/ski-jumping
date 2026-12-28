import {
  confirmed,
  estimated,
  firstGuess,
  valuesOf,
  type MarkedValue,
} from './markedValue.ts'

const FUNATO = 'Funato and Sakurai 2026, doi 10.3389/fspor.2026.1784281'
const LUHTANEN = 'Luhtanen, wind tunnel and simulation for K 90'
const FIS_NORM = 'FIS Construction Norm 2018'

const MARKED_TUNING = {
  gravity: confirmed(9.81, 'm/s2'),
  airDensity: estimated(1.2, 'kg/m3, cold air at a few hundred metres'),
  mass: estimated(70, 'kg with equipment'),

  inrunFriction: confirmed(0.0175, `1 degree for iced tracks, ${FIS_NORM}`),
  crouchDragArea: estimated(0.2, 'm2, a deep crouch'),
  inrunImbalanceDragArea: firstGuess(0.12, 'm2 added when fully off balance'),

  bestTakeOffSpeed: estimated(2.8, `m/s, between 2.6 and 3.0 of ${LUHTANEN}`),
  weakestTakeOffSpeed: firstGuess(1.2, 'm/s, a badly timed push'),
  takeOffErrorTolerance: firstGuess(0.09, 's, error that halves the push'),
  takeOffWindow: firstGuess(0.3, 's before and after the edge'),
  takeOffImbalanceLoss: firstGuess(0.15, 'share of the push lost'),

  bestLiftArea: firstGuess(
    0.87,
    `m2, raised for the wanted lengths; 0.7 follows from ${FUNATO}`,
  ),
  bestDragArea: firstGuess(
    0.64,
    `m2, lift to drag 1.36; about 1.25 in ${LUHTANEN}`,
  ),
  liftLossAngleDegrees: firstGuess(34, 'lean error that halves the lift'),
  uprightDragAngleDegrees: firstGuess(50, 'lean error that doubles the drag'),
  imbalanceLiftLoss: firstGuess(0.35, 'share of the lift lost when tipping'),

  uprightLeanDegrees: firstGuess(46, 'to the air, without pulling the mouse'),
  flattestLeanDegrees: firstGuess(8, 'to the air, mouse pulled fully'),
  earlyBestLeanDegrees: estimated(26, 'near the 27.1 of Luhtanen'),
  lateBestLeanDegrees: estimated(36, 'the best angle rises in the flight'),
  bestLeanRiseTime: estimated(4, 's from the edge to the late angle'),
  headwindLeanShiftDegrees: firstGuess(-1.2, 'per m/s of headwind'),
  leanResponseTime: firstGuess(0.14, 's, stable in about 0.5 s after take-off'),
  balanceResponseTime: firstGuess(0.12, 's'),

  inrunDrift: firstGuess(0.55, 'share of the balance range'),
  inrunDriftFadeDistance: firstGuess(30, 'm before the edge'),
  calmFlightDrift: firstGuess(0.12, 'share of the balance range'),
  gustDrift: firstGuess(0.35, 'share of the balance range per m/s'),

  landingTime: estimated(0.4, `s before the contact, ${FUNATO}`),
  landingLiftArea: firstGuess(0.35, 'm2, standing up'),
  landingDragArea: firstGuess(0.95, 'm2, standing up'),
  telemarkMovement: firstGuess(0.18, 'share of the mouse range'),
  telemarkMemorySpeed: firstGuess(0.4, 'mouse range forgotten per second'),
  telemarkLateWindow: firstGuess(0.15, 's after the press'),
  safeLandingProgress: firstGuess(0.75, 'share of the landing time'),
  fallLandingProgress: firstGuess(0.3, 'share of the landing time'),
  hardestTelemarkImpact: firstGuess(8.2, 'm/s into the slope'),
  hardestTwoFootImpact: firstGuess(9.4, 'm/s into the slope'),

  outrunDragArea: firstGuess(1.4, 'm2, standing upright'),
  brakingDeceleration: firstGuess(6, 'm/s2 on the flat'),
  uprightSpeed: firstGuess(1, 'm/s at which the jump is over'),
} satisfies Record<string, MarkedValue>

export type Tuning = Record<keyof typeof MARKED_TUNING, number>

export const TUNING: Tuning = valuesOf(MARKED_TUNING)
