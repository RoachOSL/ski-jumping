import type { JumpExplanation } from '../simulation/explainJump.ts'
import type { LandingStyle } from '../simulation/jump.ts'

const SMALLEST_COUNTED_LOSS = 1

export const JUMP_PARTS = ['inrun', 'takeOff', 'flight', 'landing'] as const

export function findMainLoss(metres: JumpExplanation['metres']) {
  const lowest = Math.min(...JUMP_PARTS.map((part) => metres[part]))
  if (lowest > -SMALLEST_COUNTED_LOSS) {
    return null
  }
  return JUMP_PARTS.find((part) => metres[part] === lowest) ?? null
}

export function chooseTip(
  metres: JumpExplanation['metres'],
  landingStyle: LandingStyle,
) {
  if (landingStyle === 'fall') {
    return null
  }
  const tipWithoutLoss = landingStyle === 'touch' ? 'touch' : 'none'
  return findMainLoss(metres) ?? tipWithoutLoss
}
