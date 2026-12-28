export const LEFT = -1
export const RIGHT = 1
export const SIDES = [LEFT, RIGHT] as const

export type Side = (typeof SIDES)[number]
