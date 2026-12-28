import type { JumpResult } from '../simulation/jump.ts'

export type LongestJump = { distance: number | null; isNew: boolean }

export function updateLongestJump(
  longest: LongestJump,
  { distance, landingStyle }: Pick<JumpResult, 'distance' | 'landingStyle'>,
  countsForRecord = true,
): LongestJump {
  const isNew =
    countsForRecord &&
    landingStyle !== 'fall' &&
    (longest.distance === null || distance > longest.distance)
  return { distance: isNew ? distance : longest.distance, isNew }
}
