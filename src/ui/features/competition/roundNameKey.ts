const ROUND_NAME_KEYS = ['first', 'second', 'third', 'fourth'] as const

export function roundNameKey(round: number) {
  const key = ROUND_NAME_KEYS[round - 1]
  if (!key) {
    throw new Error(`There is no name for round ${round}`)
  }
  return key
}
