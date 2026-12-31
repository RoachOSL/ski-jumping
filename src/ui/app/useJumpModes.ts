import { useState } from 'react'
import { athleteOf } from '@/content/competition.ts'
import { CALM, type WindSetting } from '@/content/wind.ts'
import type { CompetitionChoices } from '@/competition/competitionChoices.ts'
import type { JumpStart, RecordedRivalJump } from '@/competition/competition.ts'
import {
  drawCompetition,
  type DrawnCompetition,
} from '@/competition/drawCompetition.ts'
import type { JumpExplanation } from '@/simulation/jump/explainJump.ts'
import { createRandom } from '@/simulation/random.ts'
import { drawTrainingWind } from '@/ui/features/settings/trainingWind.ts'
import type { JumpMode } from './JumpModeSwitch.tsx'
import { randomSeed } from './randomSeed.ts'
import { loadChoices, saveChoices } from './savedGame.ts'
import { useCompetition } from './useCompetition.ts'

type JumpModesGame = {
  startJump: (start: JumpStart, mode: JumpMode) => void
  watchJump: (recorded: RecordedRivalJump, mode: JumpMode) => void
  skipWatchedJump: () => void
}

export function useJumpModes(
  mode: JumpMode,
  setMode: (mode: JumpMode) => void,
  { startJump, watchJump, skipWatchedJump }: JumpModesGame,
  firstFreeJump: DrawnCompetition,
) {
  const [trainingWind, setTrainingWind] = useState(CALM)
  const [freeJump, setFreeJump] = useState(firstFreeJump)
  const [choices, setChoices] = useState(loadChoices)
  const [isChoosing, setIsChoosing] = useState(false)
  const { startCompetition, endCompetition, ...running } = useCompetition({
    startJump: (start) => startJump(start, 'competition'),
    watchJump: (recorded) => watchJump(recorded, 'competition'),
    skipWatchedJump,
  })

  function confirmChoices(chosen: CompetitionChoices) {
    saveChoices(chosen)
    setChoices(chosen)
    setIsChoosing(false)
    setMode('competition')
    const { jumper, ...counts } = chosen
    startCompetition({ player: athleteOf(jumper), ...counts })
  }

  function changeMode(nextMode: JumpMode) {
    if (nextMode === 'competition' && !running.isRunning) {
      setIsChoosing(true)
      return
    }
    setMode(nextMode)
    switch (nextMode) {
      case 'training':
        startJump(startIn(trainingWind), nextMode)
        break
      case 'free-jump': {
        const drawn = drawFreeJump()
        setFreeJump(drawn)
        startJump(startIn(drawn.wind), nextMode)
        break
      }
      case 'competition':
        running.resumeCompetition()
        break
    }
  }

  function leaveCompetition() {
    endCompetition()
    changeMode('free-jump')
  }

  function changeWind(id: WindSetting['id']) {
    const drawnWind = drawTrainingWind(id, createRandom(randomSeed()))
    setTrainingWind(drawnWind)
    startJump(startIn(drawnWind), mode)
  }

  function goOn(explanation: JumpExplanation | null) {
    switch (mode) {
      case 'training':
        startJump(startIn(trainingWind), mode)
        break
      case 'free-jump':
        startJump(startIn(freeJump.wind), mode)
        break
      case 'competition':
        if (running.isRunning) {
          running.goOn(explanation)
        } else {
          setIsChoosing(true)
        }
        break
    }
  }

  return {
    player: athleteOf(choices.jumper),
    choices,
    isChoosing,
    confirmChoices,
    cancelChoices: () => setIsChoosing(false),
    trainingWind,
    freeJump,
    competition: running.competition,
    isRoundOver: running.isRoundOver,
    watchedRival: running.watchedRival,
    goesOnByItself: running.goesOnByItself,
    isPlayerStillToJump: running.isPlayerStillToJump,
    skipRivals: running.skipRivals,
    changeMode,
    leaveCompetition,
    changeWind,
    goOn,
  }
}

export function drawFreeJump() {
  return drawCompetition(createRandom(randomSeed()))
}

function startIn(wind: WindSetting): JumpStart {
  return { wind, seed: randomSeed() }
}
