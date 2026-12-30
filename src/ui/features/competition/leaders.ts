import { LEADERS, type Leader } from '@/content/competition.ts'
import { LARGE_HILL } from '@/content/hill.ts'
import { GOOD_MARK, LARGE_HILL_SCORING } from '@/content/scoring.ts'
import {
  lengthToLead,
  placeAmong,
  totalPoints,
  windPoints,
} from '@/simulation/scoring/scoring.ts'

export function leaderPoints({ distance, judgesPoints }: Leader): number {
  return totalPoints(
    { distance, judgesPoints, windPoints: 0 },
    LARGE_HILL.kPoint,
    LARGE_HILL_SCORING,
  )
}

export function placeAmongLeaders(points: number): number {
  return placeAmong(points, LEADERS.map(leaderPoints))
}

export function goodLengthToLead(
  pointsToBeat: number,
  averageHeadwind: number,
): number {
  return lengthToLead(
    pointsToBeat,
    {
      judgesPoints: GOOD_MARK * LARGE_HILL_SCORING.countedMarks,
      windPoints: windPoints(averageHeadwind, LARGE_HILL_SCORING),
    },
    LARGE_HILL.kPoint,
    LARGE_HILL_SCORING,
  )
}
