export const JUMP_PARTS = ['takeOff', 'flight', 'balance', 'landing'] as const

export type JumpPart = (typeof JUMP_PARTS)[number]

export const GRADES = ['perfect', 'good', 'average', 'weak'] as const

export type Grade = (typeof GRADES)[number]

export type GradeChances = readonly [
  perfect: number,
  good: number,
  average: number,
  weak: number,
]

export type RivalChances = Record<JumpPart, GradeChances>

export type MistakeRange = { from: number; to: number }

type MistakesOfPart = Record<Grade, readonly MistakeRange[]>

const TAKE_OFF_DELAYS: MistakesOfPart = {
  perfect: [{ from: -0.03, to: 0.026 }],
  good: [
    { from: -0.074, to: -0.03 },
    { from: 0.026, to: 0.037 },
  ],
  average: [
    { from: -0.119, to: -0.074 },
    { from: 0.037, to: 0.057 },
  ],
  weak: [
    { from: -0.17, to: -0.119 },
    { from: 0.057, to: 0.076 },
  ],
}

const FLIGHT_OVERLEANS: MistakesOfPart = {
  perfect: [{ from: 0, to: 0.05 }],
  good: [{ from: 0.05, to: 0.1 }],
  average: [{ from: 0.1, to: 0.2 }],
  weak: [{ from: 0.2, to: 0.35 }],
}

const BALANCE_REACTION_DELAYS: MistakesOfPart = {
  perfect: [{ from: 0.08, to: 0.17 }],
  good: [{ from: 0.17, to: 0.24 }],
  average: [{ from: 0.24, to: 0.3 }],
  weak: [{ from: 0.3, to: 0.37 }],
}

const LANDING_LEADS: MistakesOfPart = {
  perfect: [{ from: 0.38, to: 0.44 }],
  good: [{ from: 0.44, to: 0.52 }],
  average: [{ from: 0.52, to: 0.65 }],
  weak: [
    { from: 0.28, to: 0.32 },
    { from: 0.65, to: 0.8 },
  ],
}

export const RIVAL_MISTAKES: Record<JumpPart, MistakesOfPart> = {
  takeOff: TAKE_OFF_DELAYS,
  flight: FLIGHT_OVERLEANS,
  balance: BALANCE_REACTION_DELAYS,
  landing: LANDING_LEADS,
}

export const RIVAL_STEADY_SKILL = {
  reactionDelay: 0.18,
  aimSpread: 0.05,
  balanceChangeWhileLanding: 0.12,
}
