import { useState } from 'react'
import { CALM, type WindSetting } from '@/content/wind.ts'
import type { JumpStart } from '@/competition/competition.ts'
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

export function useJumpModes(
  mode: JumpMode,
  setMode: (mode: JumpMode) => void,
  startJump: (start: JumpStart, mode: JumpMode) => void,
  firstFreeJump: DrawnCompetition,
) {
  const [trainingWind, setTrainingWind] = useState(CALM)
  const [freeJump, setFreeJump] = useState(firstFreeJump)
  const { competition, isRoundOver, prepareJump, finishRound, endCompetition } =
    useCompetition()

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
        startJump(prepareJump(), nextMode)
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
        if (explanation && !isRoundOver) {
          finishRound(explanation)
        } else {
          startJump(prepareJump(), mode)
        }
        break
    }
  }

  return {
    trainingWind,
    freeJump,
    competition,
    isRoundOver,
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
