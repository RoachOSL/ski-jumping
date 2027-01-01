import { useState } from 'react'
import { DEFAULT_JUMPER } from '@/content/competition.ts'
import type { CompetitionChoices } from '@/competition/competitionChoices.ts'
import {
  DEFAULT_JUMPER_NUMBER,
  replaceJumper,
  type OwnJumper,
} from '@/competition/ownJumper.ts'
import { loadGame, saveGame, type SavedGame } from './savedGame.ts'

export function useSavedGame() {
  const [game, setGame] = useState(loadGame)
  const [isNaming, setIsNaming] = useState(game.ownJumper === null)
  const { choices } = game
  const ownJumper = game.ownJumper ?? {
    ...(choices.jumpers[0] ?? DEFAULT_JUMPER),
    number: DEFAULT_JUMPER_NUMBER,
  }

  function keep(changed: SavedGame) {
    saveGame(changed)
    setGame(changed)
  }

  function keepOwnJumper(changed: OwnJumper) {
    const jumpers = replaceJumper(choices.jumpers, ownJumper, changed)
    keep({ ownJumper: changed, choices: { ...choices, jumpers } })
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
