import { useState } from 'react'
import {
  addJump,
  createCompetition,
  findNextJump,
  isPlayerStillToJump,
  isRival,
  isRivalFollowedByRival,
  isRoundFinished,
  playRivals,
  recordRivalJump,
  type Competition,
  type JumpStart,
  type PlayedJump,
  type RecordedRivalJump,
} from '@/competition/competition.ts'
import { readJumpParameters } from '@/ui/features/settings/jumpTuning.ts'
import { randomSeed } from './randomSeed.ts'

export type CompetitionGame = {
  startJump: (start: JumpStart) => void
  watchJump: (recorded: RecordedRivalJump) => void
  skipWatchedJump: () => void
}

export function useCompetition(game: CompetitionGame) {
  const [competition, setCompetition] = useState<Competition | null>(null)
  const [isRoundOver, setIsRoundOver] = useState(false)
  const next = competition && findNextJump(competition)

  function startNextJump(running: Competition) {
    setCompetition(running)
    setIsRoundOver(false)
    const { tuning } = readJumpParameters()
    const rivalJump = recordRivalJump(running, tuning)
    if (rivalJump) {
      game.watchJump(rivalJump)
    } else {
      game.startJump(nextJumpOf(running).start)
    }
  }

  function enterCompetition() {
    startNextJump(
      competition && next ? competition : createCompetition(randomSeed()),
    )
  }

  function goOnAfter(jumped: Competition) {
    if (isRoundFinished(jumped)) {
      setCompetition(jumped)
      setIsRoundOver(true)
    } else {
      startNextJump(jumped)
    }
  }

  function goOn(finishedJump: PlayedJump | null) {
    if (competition && finishedJump && !isRoundOver) {
      goOnAfter(addJump(competition, finishedJump))
    } else {
      enterCompetition()
    }
  }

  function skipRivals() {
    if (competition && next) {
      game.skipWatchedJump()
      const { tuning } = readJumpParameters()
      goOnAfter(playRivals(competition, next.round, tuning))
    }
  }

  return {
    competition,
    isRoundOver,
    watchedRival:
      next && !isRoundOver && isRival(next.athlete) ? next.athlete : null,
    goesOnByItself:
      competition !== null &&
      !isRoundOver &&
      isRivalFollowedByRival(competition),
    isPlayerStillToJump:
      competition !== null && isPlayerStillToJump(competition),
    enterCompetition,
    goOn,
    skipRivals,
    endCompetition: () => setCompetition(null),
  }
}

function nextJumpOf(competition: Competition) {
  const next = findNextJump(competition)
  if (!next) {
    throw new Error('The competition is already finished')
  }
  return next
}
