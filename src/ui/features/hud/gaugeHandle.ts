import type { JumpState } from '@/simulation/jump/jump.ts'

export type GaugeHandle = { update: (state: JumpState) => void }
