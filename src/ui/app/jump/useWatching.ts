import { useEffect, useState, type RefObject } from 'react'
import type { RecordedRivalJump } from '@/competition/competition.ts'
import type { Game } from '@/game.ts'
import type { JumpMode } from '../modes/jumpMode.ts'
import type { CurrentJump } from './useBestJumps.ts'

export function useWatching(
  gameRef: RefObject<Game | null>,
  prepareScreen: (nextJump: CurrentJump) => void,
) {
  const [watchSpeed, setWatchSpeed] = useState(1)

  useEffect(() => {
    gameRef.current?.setWatchSpeed(watchSpeed)
  }, [gameRef, watchSpeed])

  function watchJump(recorded: RecordedRivalJump, mode: JumpMode) {
    prepareScreen({ windId: recorded.setup.wind.id, mode })
    gameRef.current?.watchJump(recorded)
  }

  return {
    watchSpeed,
    setWatchSpeed,
    watchJump,
    skipWatchedJump: () => gameRef.current?.skipWatchedJump(),
  }
}
