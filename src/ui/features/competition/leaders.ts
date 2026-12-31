import { pointsToLead, type Competition } from '@/competition/competition.ts'
import { LARGE_HILL_SCORING } from '@/competition/scoreJump.ts'
import { LARGE_HILL } from '@/content/hill.ts'
import { GOOD_MARK } from '@/content/scoring.ts'
import { lengthToLead, windPoints } from '@/simulation/scoring/scoring.ts'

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

export function findLengthToLead(competition: Competition): number | null {
  const points = pointsToLead(competition)
  return points === null
    ? null
    : goodLengthToLead(points, competition.wind.headwind)
}
