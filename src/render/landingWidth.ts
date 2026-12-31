const LANDING_HALF_WIDTH = { atTable: 6, growth: 0.07, growsUntil: 130 }

export function landingHalfWidth(x: number): number {
  const { atTable, growth, growsUntil } = LANDING_HALF_WIDTH
  return atTable + Math.min(x, growsUntil) * growth
}
