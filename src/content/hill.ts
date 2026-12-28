import {
  confirmed,
  estimated,
  firstGuess,
  valuesOf,
  type MarkedValue,
} from './markedValue.ts'

export type HillShape = {
  kPoint: number
  heightToLength: number
  inrunAngleDegrees: number
  inrunLength: number
  inrunCurveRadius: number
  tableLength: number
  tableHeight: number
  landingAngleDegrees: number
  landingAreaRadius: number
  transitionRadius: number
  outrunLength: number
}

export type HillDefinition = HillShape & { id: string; name: string }

const MARKED_LARGE_HILL = {
  kPoint: confirmed(120, 'm, a large hill of the FIS norm'),
  heightToLength: estimated(0.575, 'inside the range of the norm'),
  inrunAngleDegrees: estimated(35, 'at most 37 in the norm'),
  inrunLength: firstGuess(95, 'm, chosen for about 93 km/h at the edge'),
  inrunCurveRadius: estimated(100, 'm'),
  tableLength: estimated(6.6, 'm'),
  tableHeight: estimated(3, 'm'),
  landingAngleDegrees: estimated(33.5, 'at the K point'),
  landingAreaRadius: estimated(330, 'm'),
  transitionRadius: estimated(110, 'm'),
  outrunLength: firstGuess(120, 'm, at least 45 in the check'),
} satisfies Record<keyof HillShape, MarkedValue>

export const LARGE_HILL: HillDefinition = {
  id: 'wolf-ridge',
  name: 'Wolf Ridge',
  ...valuesOf(MARKED_LARGE_HILL),
}
