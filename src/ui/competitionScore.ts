import { LEADERS } from '../content/competition.ts'
import { LARGE_HILL } from '../content/hill.ts'
import { FIXED_MARKS, LARGE_HILL_SCORING } from '../content/scoring.ts'
import type { JumpResult } from '../simulation/jump.ts'
import {
  distancePoints,
  judgeMarks,
  placeAmong,
  sumCountedMarks,
  totalPoints,
  type JudgedMark,
} from '../simulation/scoring.ts'

export function hillPoints(distance: number, judgesPoints: number): number {
  return totalPoints(
    distance,
    judgesPoints,
    LARGE_HILL.kPoint,
    LARGE_HILL_SCORING,
  )
}

export type CompetitionScore = {
  marks: JudgedMark[]
  judgesPoints: number
  distancePoints: number
  total: number
  place: number
}

export function scoreCompetitionJump({
  distance,
  landingStyle,
}: Pick<JumpResult, 'distance' | 'landingStyle'>): CompetitionScore {
  const marks = judgeMarks(
    landingStyle === 'fall' ? FIXED_MARKS.fallen : FIXED_MARKS.landed,
    LARGE_HILL_SCORING,
  )
  const judgesPoints = sumCountedMarks(marks)
  const total = hillPoints(distance, judgesPoints)
  return {
    marks,
    judgesPoints,
    distancePoints: distancePoints(
      distance,
      LARGE_HILL.kPoint,
      LARGE_HILL_SCORING,
    ),
    total,
    place: placeAmong(
      total,
      LEADERS.map((leader) => hillPoints(leader.distance, leader.judgesPoints)),
    ),
  }
}
