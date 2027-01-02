import { useState } from 'react'
import {
  DEFAULT_NUMBERED_JUMPER,
  type NumberedJumper,
} from '@/content/competition.ts'
import type { CompetitionChoices } from '@/competition/competitionChoices.ts'
import { loadGame, saveGame, type SavedGame } from './savedGame.ts'

export function useSavedGame() {
  const [game, setGame] = useState(loadGame)
  const [isNaming, setIsNaming] = useState(game.ownJumper === null)
  const { choices } = game
  const ownJumper = game.ownJumper ?? DEFAULT_NUMBERED_JUMPER

  function keep(changed: SavedGame) {
    saveGame(changed)
    setGame(changed)
  }

  function keepOwnJumper(changed: NumberedJumper) {
    keep({ ...game, ownJumper: changed })
    setIsNaming(false)
  }

  return {
    choices,
    keepChoices: (chosen: CompetitionChoices) =>
      keep({ ...game, choices: chosen }),
    ownJumper,
    isNaming,
    startNaming: () => setIsNaming(true),
    stopNaming: () => setIsNaming(false),
    keepOwnJumper,
  }
}
