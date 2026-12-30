import { JUDGE_COUNT, LEADERS, type Competitor } from '@/content/competition.ts'
import { LARGE_HILL } from '@/content/hill.ts'
import { JUDGING, LARGE_HILL_SCORING } from '@/content/scoring.ts'
import {
  averageHeadwind,
  type WindSample,
} from '@/simulation/wind/averageWind.ts'
import type { JumpResult } from '@/simulation/jump/jump.ts'
import { giveMarks, type JudgedJump } from '@/simulation/scoring/judging.ts'
import {
  distancePoints,
  judgeMarks,
  placeAmong,
  sumCountedMarks,
  totalPoints,
  windPoints,
  type JudgedMark,
} from '@/simulation/scoring/scoring.ts'

export function leaderPoints({
  distance,
  judgesPoints,
}: Pick<Competitor, 'distance' | 'judgesPoints'>): number {
  return totalPoints(
    { distance, judgesPoints, windPoints: 0 },
    LARGE_HILL.kPoint,
    LARGE_HILL_SCORING,
  )
}

type CompetitionJump = JudgedJump & {
  result: Pick<JumpResult, 'distance' | 'landingStyle'>
  flightWind: WindSample[]
}

export type CompetitionScore = {
  marks: JudgedMark[]
  judgesPoints: number
  distancePoints: number
  windPoints: number
  total: number
  place: number
}

export function scoreCompetitionJump(jump: CompetitionJump): CompetitionScore {
  const { distance } = jump.result
  const marks = judgeMarks(
    giveMarks(jump, JUDGE_COUNT, JUDGING),
    LARGE_HILL_SCORING,
  )
  const judgesPoints = sumCountedMarks(marks)
  const pointsForWind = windPoints(
    averageHeadwind(
      jump.flightWind,
      LARGE_HILL.kPoint,
      LARGE_HILL_SCORING.windMeasurements,
    ),
    LARGE_HILL_SCORING,
  )
  const total = totalPoints(
    { distance, judgesPoints, windPoints: pointsForWind },
    LARGE_HILL.kPoint,
    LARGE_HILL_SCORING,
  )
  return {
    marks,
    judgesPoints,
    distancePoints: distancePoints(
      distance,
      LARGE_HILL.kPoint,
      LARGE_HILL_SCORING,
    ),
    windPoints: pointsForWind,
    total,
    place: placeAmong(total, LEADERS.map(leaderPoints)),
  }
}
