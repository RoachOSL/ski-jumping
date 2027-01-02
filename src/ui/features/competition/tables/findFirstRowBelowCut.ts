import {
  LAST_ADVANCING_PLACE,
  type PresentStanding,
} from '@/competition/competition.ts'

export function findFirstRowBelowCut(
  standings: readonly PresentStanding[],
  roundCount: number,
): number | null {
  const index = standings.findIndex(({ place, distances }) => {
    const isBelowLastAdvancing = place !== null && place > LAST_ADVANCING_PLACE
    const hasJumpedInEveryRound = distances.length === roundCount
    return isBelowLastAdvancing && !hasJumpedInEveryRound
  })
  return index === -1 ? null : index
}
