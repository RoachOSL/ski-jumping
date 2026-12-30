export const METRE_PARTS = [
  'inrun',
  'takeOff',
  'position',
  'balance',
  'landing',
  'wind',
] as const

export type MetrePart = (typeof METRE_PARTS)[number]

export type MetreAmounts = Record<MetrePart, number>

const SMALLEST_HIGHLIGHTED_LOSS = 0.05

export function findWorstPart(metres: MetreAmounts): MetrePart | null {
  const worst = METRE_PARTS.reduce((current, part) =>
    metres[part] < metres[current] ? part : current,
  )
  return metres[worst] <= -SMALLEST_HIGHLIGHTED_LOSS ? worst : null
}

export function barShare(metres: MetreAmounts, part: MetrePart): number {
  const largest = Math.max(...METRE_PARTS.map((each) => Math.abs(metres[each])))
  return largest === 0 ? 0 : Math.abs(metres[part]) / largest
}
