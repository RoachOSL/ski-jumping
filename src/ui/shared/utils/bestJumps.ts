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
  last: number | null
  lastPlace: number | null
  isRecord: boolean
  nextId: number
}

export type RankedBy = 'distance' | 'points'

export type FinishedJump = Omit<BestJump, 'id'> &
  Pick<JumpResult, 'landingStyle'>

export const BEST_JUMP_COUNT = 5

export const NO_JUMPS: BestJumps = {
  list: [],
  longest: null,
  last: null,
  lastPlace: null,
  isRecord: false,
  nextId: 1,
}

export function addJump(
  jumps: BestJumps,
  { landingStyle, ...jump }: FinishedJump,
  counts: boolean,
  rankedBy: RankedBy,
): BestJumps {
  if (!counts) {
    return { ...jumps, lastPlace: null, isRecord: false }
  }
  if (landingStyle === 'fall') {
    return {
      ...jumps,
      last: jump.distance,
      lastPlace: null,
      isRecord: false,
    }
  }
  const isRecord = jumps.longest === null || jump.distance > jumps.longest
  const list = [...jumps.list, { ...jump, id: jumps.nextId }]
    .sort((ranked, otherRanked) => otherRanked[rankedBy] - ranked[rankedBy])
    .slice(0, BEST_JUMP_COUNT)
  const lastIndex = list.findIndex(({ id }) => id === jumps.nextId)
  return {
    list,
    longest: isRecord ? jump.distance : jumps.longest,
    last: jump.distance,
    lastPlace: lastIndex < 0 ? null : lastIndex + 1,
    isRecord,
    nextId: jumps.nextId + 1,
  }
}
