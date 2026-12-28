export type Basis = 'confirmed' | 'estimated' | 'first-guess'

export type MarkedValue = { value: number; basis: Basis; note: string }

export function confirmed(value: number, note: string): MarkedValue {
  return { value, basis: 'confirmed', note }
}

export function estimated(value: number, note: string): MarkedValue {
  return { value, basis: 'estimated', note }
}

export function firstGuess(value: number, note: string): MarkedValue {
  return { value, basis: 'first-guess', note }
}

export function valuesOf<Name extends string>(
  marked: Record<Name, MarkedValue>,
): Record<Name, number> {
  return Object.fromEntries(
    Object.entries<MarkedValue>(marked).map(([name, { value }]) => [
      name,
      value,
    ]),
  ) as Record<Name, number>
}
