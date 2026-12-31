import { JUDGE_COUNT } from '../content/competition.ts'
import { LARGE_HILL } from '../content/hill.ts'
import { JUDGING } from '../content/scoring.ts'
import type { JumpResult } from '../simulation/jump/jump.ts'
import { giveMarks, type JudgedJump } from '../simulation/scoring/judging.ts'
import {
  distancePoints,
  judgeMarks,
  sumCountedMarks,
  totalPoints,
  windPoints,
  type JudgedMark,
} from '../simulation/scoring/scoring.ts'
import {
  averageHeadwind,
  type WindSample,
} from '../simulation/wind/averageWind.ts'
import { scoringRulesFor } from './hillScoring.ts'

export const LARGE_HILL_SCORING = scoringRulesFor(LARGE_HILL.kPoint)

export type ScoredJump = JudgedJump & {
  result: Pick<JumpResult, 'distance' | 'landingStyle'>
  flightWind: WindSample[]
}

export type JumpScore = {
  marks: JudgedMark[]
  judgesPoints: number
  distancePoints: number
  windPoints: number
  total: number
}

export function scoreJump(jump: ScoredJump): JumpScore {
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
  return {
    marks,
    judgesPoints,
    distancePoints: distancePoints(
      distance,
      LARGE_HILL.kPoint,
      LARGE_HILL_SCORING,
    ),
    windPoints: pointsForWind,
    total: totalPoints(
      { distance, judgesPoints, windPoints: pointsForWind },
      LARGE_HILL.kPoint,
      LARGE_HILL_SCORING,
    ),
  }
}
