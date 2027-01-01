import { useState } from 'react'
import {
  addJump,
  createCompetition,
  findNextJump,
  isPlayerStillToJump,
  isRival,
  isRoundFinished,
  playNextRival,
  playRivals,
  recordRivalJump,
  type Competition,
  type CompetitionSetup,
  type JumpStart,
  type PlayedJump,
  type RecordedRivalJump,
} from '@/competition/competition.ts'
import type { Athlete } from '@/content/competition.ts'
import { readJumpParameters } from '@/ui/features/settings/jumpTuning.ts'
import { ignoreLateClicks } from '@/ui/shared/utils/ignoreLateClicks.ts'
import { randomSeed } from '../randomSeed.ts'

export type CompetitionGame = {
  startJump: (start: JumpStart, player: Athlete) => void
  watchJump: (recorded: RecordedRivalJump) => void
  skipWatchedJump: () => void
}

export function useCompetition(game: CompetitionGame) {
  const [competition, setCompetition] = useState<Competition | null>(null)
  const [isRoundOver, setIsRoundOver] = useState(false)
  const next = competition && findNextJump(competition)
  const watchedRival =
    next && !isRoundOver && isRival(next.athlete) ? next.athlete : null

  function startNextJump(running: Competition) {
    ignoreLateClicks()
    setCompetition(running)
    setIsRoundOver(false)
    const { tuning } = readJumpParameters()
    const rivalJump = recordRivalJump(running, tuning)
    if (rivalJump) {
      game.watchJump(rivalJump)
    } else {
      const { start, athlete } = nextJumpOf(running)
      game.startJump(start, athlete)
    }
  }

  function resumeCompetition() {
    if (competition) {
      startNextJump(competition)
    }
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
      resumeCompetition()
    }
  }

  function skipRival() {
    if (competition) {
      goOnWithoutWatching(
        playNextRival(competition, readJumpParameters().tuning),
      )
    }
  }

  function skipRivals() {
    if (competition && next) {
      const { tuning } = readJumpParameters()
      goOnWithoutWatching(playRivals(competition, next.round, tuning))
    }
  }

  function goOnWithoutWatching(jumped: Competition) {
    game.skipWatchedJump()
    goOnAfter(jumped)
  }

  return {
    competition,
    isRoundOver,
    watchedRival,
    isPlayerStillToJump:
      competition !== null && isPlayerStillToJump(competition),
    isRunning: next !== null,
    startCompetition: (setup: CompetitionSetup) =>
      startNextJump(createCompetition(randomSeed(), setup)),
    resumeCompetition,
    goOn,
    skipRival,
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
