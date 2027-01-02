import { useState } from 'react'
import {
  athleteOf,
  athletesOf,
  type Athlete,
  type NumberedJumper,
} from '@/content/competition.ts'
import { CALM, type WindSetting } from '@/content/wind.ts'
import type { CompetitionChoices } from '@/competition/competitionChoices.ts'
import type { JumpStart, RecordedRivalJump } from '@/competition/competition.ts'
import {
  drawCompetition,
  type DrawnCompetition,
} from '@/competition/drawCompetition.ts'
import type { JumpExplanation } from '@/simulation/jump/explainJump.ts'
import { createRandom } from '@/shared/random.ts'
import {
  COMPETITION_WIND,
  drawTrainingWind,
  type TrainingWind,
} from '@/ui/features/settings/trainingWind.ts'
import type { JumpMode } from './jumpMode.ts'
import { randomSeed } from '../randomSeed.ts'
import { useCompetition } from './useCompetition.ts'
import { useSavedGame } from './useSavedGame.ts'

type JumpModesGame = {
  startJump: (start: JumpStart, mode: JumpMode, player?: Athlete) => void
  watchJump: (recorded: RecordedRivalJump, mode: JumpMode) => void
  skipWatchedJump: () => void
  keepJumpsAfterRename: (player: Athlete, renamed: Athlete) => void
}

type ChosenWind = { id: TrainingWind; drawn: WindSetting }

const NO_WIND: ChosenWind = { id: CALM.id, drawn: CALM }

export function useJumpModes(
  mode: JumpMode,
  setMode: (mode: JumpMode) => void,
  {
    startJump,
    watchJump,
    skipWatchedJump,
    keepJumpsAfterRename,
  }: JumpModesGame,
  firstFreeJump: DrawnCompetition,
) {
  const [trainingWind, setTrainingWind] = useState<ChosenWind>(NO_WIND)
  const [freeJump, setFreeJump] = useState(firstFreeJump)
  const { choices, keepChoices, ...ownJumper } = useSavedGame()
  const player = athleteOf(ownJumper.ownJumper, 0)
  const [isChoosing, setIsChoosing] = useState(false)
  const { startCompetition, endCompetition, ...running } = useCompetition({
    startJump: (start, player) => startJump(start, 'competition', player),
    watchJump: (recorded) => watchJump(recorded, 'competition'),
    skipWatchedJump,
  })

  function keepOwnJumper(changed: NumberedJumper) {
    keepJumpsAfterRename(player, athleteOf(changed, 0))
    ownJumper.keepOwnJumper(changed)
  }

  function confirmChoices(chosen: CompetitionChoices) {
    keepChoices(chosen)
    setIsChoosing(false)
    setMode('competition')
    const { guests, ...counts } = chosen
    const players = athletesOf([ownJumper.ownJumper, ...guests])
    startCompetition({ players, ...counts })
  }

  function changeMode(nextMode: JumpMode) {
    if (nextMode === 'competition' && !running.isRunning) {
      setIsChoosing(true)
      return
    }
    setMode(nextMode)
    switch (nextMode) {
      case 'training':
        startJump(startIn(trainingWind.drawn), nextMode)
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

  function changeWind(id: TrainingWind) {
    const drawn = drawTrainingWind(id, createRandom(randomSeed()))
    setTrainingWind({ id, drawn })
    startJump(startIn(drawn), mode)
  }

  function restartJump() {
    if (mode === 'training') {
      changeWind(trainingWind.id)
    } else {
      changeMode(mode)
    }
  }

  function startNextJump() {
    const wind = mode === 'training' ? trainingWind.drawn : freeJump.wind
    startJump(startIn(wind), mode)
  }

  function goOn(explanation: JumpExplanation | null) {
    switch (mode) {
      case 'training':
        if (trainingWind.id === COMPETITION_WIND) {
          changeWind(trainingWind.id)
        } else {
          startNextJump()
        }
        break
      case 'free-jump':
        startNextJump()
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
    ...ownJumper,
    keepOwnJumper,
    player,
    choices,
    isChoosing,
    confirmChoices,
    cancelChoices: () => setIsChoosing(false),
    trainingWind,
    freeJump,
    competition: running.competition,
    isRoundOver: running.isRoundOver,
    watchedRival: running.watchedRival,
    isPlayerStillToJump: running.isPlayerStillToJump,
    skipRival: running.skipRival,
    skipRivals: running.skipRivals,
    changeMode,
    leaveCompetition,
    changeWind,
    restartJump,
    goOn,
  }
}

export function drawFreeJump() {
  return drawCompetition(createRandom(randomSeed()))
}

function startIn(wind: WindSetting): JumpStart {
  return { wind, seed: randomSeed() }
}
