import { pointsToLead, type Competition } from '@/competition/competition.ts'
import { LARGE_HILL_SCORING } from '@/competition/scoreJump.ts'
import { LARGE_HILL } from '@/content/hill.ts'
import { GOOD_MARK } from '@/content/scoring.ts'
import {
  HALF_METRE,
  lengthToLead,
  windPoints,
} from '@/simulation/scoring/scoring.ts'
import type { BestJump } from '@/ui/shared/utils/bestJumps.ts'

export function goodLengthToLead(
  pointsToBeat: number,
  averageHeadwind: number,
): number | null {
  const length = lengthToLead(
    pointsToBeat,
    {
      judgesPoints: GOOD_MARK * LARGE_HILL_SCORING.countedMarks,
      windPoints: windPoints(averageHeadwind, LARGE_HILL_SCORING),
    },
    LARGE_HILL.kPoint,
    LARGE_HILL_SCORING,
  )
  return length > 0 ? length : null
}

export function findLengthToTopTheList(
  [best]: BestJump[],
  averageHeadwind: number,
): number | null {
  return best ? goodLengthToLead(best.points, averageHeadwind) : null
}

export function findLengthToLead(competition: Competition): number | null {
  const points = pointsToLead(competition)
  return points === null
    ? null
    : goodLengthToLead(points, competition.wind.headwind)
}

export function findLengthToBeLongest(longest: number | null): number | null {
  return longest === null ? null : longest + HALF_METRE
}
