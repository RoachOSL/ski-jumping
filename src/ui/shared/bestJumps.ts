import type { WindSetting } from '@/content/wind.ts'
import type { JumpResult } from '@/simulation/jump/jump.ts'

export type BestJump = {
  id: number
  distance: number
  points: number
  wind: WindSetting['id']
}

export type BestJumps = {
  list: BestJump[]
  longest: number | null
  isRecord: boolean
  nextId: number
}

export type RankedBy = 'distance' | 'points'

export type FinishedJump = Omit<BestJump, 'id'> &
  Pick<JumpResult, 'landingStyle'>

const MAX_JUMPS = 5

export const NO_JUMPS: BestJumps = {
  list: [],
  longest: null,
  isRecord: false,
  nextId: 1,
}

export function addJump(
  jumps: BestJumps,
  { landingStyle, ...jump }: FinishedJump,
  counts: boolean,
  rankedBy: RankedBy,
): BestJumps {
  if (!counts || landingStyle === 'fall') {
    return { ...jumps, isRecord: false }
  }
  const isRecord = jumps.longest === null || jump.distance > jumps.longest
  const list = [...jumps.list, { ...jump, id: jumps.nextId }]
    .sort((ranked, otherRanked) => otherRanked[rankedBy] - ranked[rankedBy])
    .slice(0, MAX_JUMPS)
  return {
    list,
    longest: isRecord ? jump.distance : jumps.longest,
    isRecord,
    nextId: jumps.nextId + 1,
  }
}
