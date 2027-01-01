import { useState } from 'react'
import { DEFAULT_JUMPER } from '@/content/competition.ts'
import type { CompetitionChoices } from '@/competition/competitionChoices.ts'
import {
  DEFAULT_JUMPER_NUMBER,
  type OwnJumper,
} from '@/competition/ownJumper.ts'
import { loadGame, saveGame, type SavedGame } from './savedGame.ts'

export function useSavedGame() {
  const [game, setGame] = useState(loadGame)
  const [isNaming, setIsNaming] = useState(game.ownJumper === null)
  const { choices } = game

  function keep(changed: SavedGame) {
    saveGame(changed)
    setGame(changed)
  }

  function keepOwnJumper(ownJumper: OwnJumper) {
    const { firstName, lastName, country } = ownJumper
    const jumpers = [
      { firstName, lastName, country },
      ...choices.jumpers.slice(1),
    ]
    keep({ ownJumper, choices: { ...choices, jumpers } })
    setIsNaming(false)
  }

  return {
    choices,
    keepChoices: (chosen: CompetitionChoices) =>
      keep({ ...game, choices: chosen }),
    ownJumper: game.ownJumper ?? {
      ...(choices.jumpers[0] ?? DEFAULT_JUMPER),
      number: DEFAULT_JUMPER_NUMBER,
    },
    isNaming,
    startNaming: () => setIsNaming(true),
    stopNaming: () => setIsNaming(false),
    keepOwnJumper,
  }
}
