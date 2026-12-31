import { useRef, type RefObject } from 'react'
import type { JumpStart } from '@/competition/competition.ts'
import type { Game } from '@/game.ts'
import type { JumpMode } from './JumpModeSwitch.tsx'
import { restartInSameWind } from './jumpStart.ts'
import type { CurrentJump } from './useBestJumps.ts'
import { useWatching } from './useWatching.ts'

export function useJumpStarts(
  gameRef: RefObject<Game | null>,
  firstStart: JumpStart,
  currentMode: JumpMode,
  prepareScreen: (nextJump: CurrentJump) => void,
) {
  const lastStartRef = useRef(firstStart)
  const watching = useWatching(gameRef, prepareScreen)

  function startJump(start: JumpStart, mode: JumpMode) {
    lastStartRef.current = start
    prepareScreen({ windId: start.wind.id, mode })
    gameRef.current?.startJump(start)
  }

  return {
    ...watching,
    startJump,
    restartJump: () =>
      startJump(restartInSameWind(lastStartRef.current), currentMode),
  }
}
