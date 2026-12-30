import { useState } from 'react'
import {
  addJump,
  createCompetition,
  findNextJump,
  playRivals,
  type Competition,
  type JumpStart,
} from '@/competition/competition.ts'
import type { ScoredJump } from '@/competition/scoreJump.ts'
import { randomSeed } from './randomSeed.ts'

export function useCompetition() {
  const [competition, setCompetition] = useState<Competition | null>(null)
  const [isRoundOver, setIsRoundOver] = useState(false)

  function prepareJump(): JumpStart {
    const running =
      competition && findNextJump(competition)
        ? competition
        : createCompetition(randomSeed())
    const prepared = playRivals(running, nextJumpOf(running).round)
    setCompetition(prepared)
    setIsRoundOver(false)
    return nextJumpOf(prepared).start
  }

  function finishRound(playerJump: ScoredJump) {
    if (!competition) {
      return
    }
    const { round } = nextJumpOf(competition)
    setCompetition(playRivals(addJump(competition, playerJump), round))
    setIsRoundOver(true)
  }

  return { competition, isRoundOver, prepareJump, finishRound }
}

function nextJumpOf(competition: Competition) {
  const next = findNextJump(competition)
  if (!next) {
    throw new Error('The competition is already finished')
  }
  return next
}
