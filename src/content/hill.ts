export type HillDefinition = {
  id: string
  name: string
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
  bestEdgeSpeed: number
}

// Lengths, heights and radii are in metres, the speed is in metres per second.
export const LARGE_HILL: HillDefinition = {
  id: 'wolf-ridge',
  name: 'Wolf Ridge',
  kPoint: 120,
  heightToLength: 0.575,
  inrunAngleDegrees: 35,
  inrunLength: 95,
  inrunCurveRadius: 100,
  tableLength: 6.6,
  tableHeight: 3,
  landingAngleDegrees: 33.5,
  landingAreaRadius: 330,
  transitionRadius: 110,
  outrunLength: 120,
  bestEdgeSpeed: 25.97,
}
