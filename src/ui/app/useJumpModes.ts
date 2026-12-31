import { useState } from 'react'
import { CALM, type WindSetting } from '@/content/wind.ts'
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
  const { enterCompetition, endCompetition, ...running } = useCompetition({
    startJump: (start) => startJump(start, 'competition'),
    watchJump: (recorded) => watchJump(recorded, 'competition'),
    skipWatchedJump,
  })

  function changeMode(nextMode: JumpMode) {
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
        enterCompetition()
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
        running.goOn(explanation)
        break
    }
  }

  return {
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
