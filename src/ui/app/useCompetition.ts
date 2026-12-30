import { useState } from 'react'
import {
  addJump,
  createCompetition,
  findNextJump,
  playRivals,
  type Competition,
  type JumpStart,
  type PlayedJump,
} from '@/competition/competition.ts'
import { readJumpParameters } from '@/ui/features/settings/jumpTuning.ts'
import { randomSeed } from './randomSeed.ts'

export function useCompetition() {
  const [competition, setCompetition] = useState<Competition | null>(null)
  const [isRoundOver, setIsRoundOver] = useState(false)

  function prepareJump(): JumpStart {
    const running =
      competition && findNextJump(competition)
        ? competition
        : createCompetition(randomSeed())
    const prepared = playRivals(
      running,
      nextJumpOf(running).round,
      readJumpParameters().tuning,
    )
    setCompetition(prepared)
    setIsRoundOver(false)
    return nextJumpOf(prepared).start
  }

  function finishRound(playerJump: PlayedJump) {
    if (!competition) {
      return
    }
    const { round } = nextJumpOf(competition)
    setCompetition(
      playRivals(
        addJump(competition, playerJump),
        round,
        readJumpParameters().tuning,
      ),
    )
    setIsRoundOver(true)
  }

  function endCompetition() {
    setCompetition(null)
  }

  return {
    competition,
    isRoundOver,
    prepareJump,
    finishRound,
    endCompetition,
  }
}

function nextJumpOf(competition: Competition) {
  const next = findNextJump(competition)
  if (!next) {
    throw new Error('The competition is already finished')
  }
  return next
}
