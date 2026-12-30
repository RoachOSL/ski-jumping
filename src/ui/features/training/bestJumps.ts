import type { WindSetting } from '@/content/wind.ts'
import type { JumpResult } from '@/simulation/jump/jump.ts'

export type BestJump = {
  id: number
  distance: number
  wind: WindSetting['id']
}

export type BestJumps = {
  list: BestJump[]
  isRecord: boolean
  nextId: number
}

const MAX_JUMPS = 5

export const NO_JUMPS: BestJumps = {
  list: [],
  isRecord: false,
  nextId: 1,
}

export function addJump(
  jumps: BestJumps,
  { distance, landingStyle }: Pick<JumpResult, 'distance' | 'landingStyle'>,
  wind: WindSetting['id'],
  counts: boolean,
): BestJumps {
  if (!counts || landingStyle === 'fall') {
    return { ...jumps, isRecord: false }
  }
  const best = jumps.list[0]
  const isRecord = !best || distance > best.distance
  const jump: BestJump = { id: jumps.nextId, distance, wind }
  const list = [...jumps.list, jump]
    .sort((a, b) => b.distance - a.distance)
    .slice(0, MAX_JUMPS)
  return { list, isRecord, nextId: jumps.nextId + 1 }
}
