import { WatchPanel } from '@/ui/features/competition/WatchPanel.tsx'
import type { useJumpModes } from './useJumpModes.ts'
import type { useWatching } from './useWatching.ts'

type WatchControlsProps = {
  watching: Pick<
    ReturnType<typeof useWatching>,
    'watchSpeed' | 'setWatchSpeed' | 'skipWatchedJump'
  >
  modes: Pick<
    ReturnType<typeof useJumpModes>,
    'watchedRival' | 'isPlayerStillToJump' | 'skipRivals'
  >
  isJumping: boolean
}

export function WatchControls({
  watching,
  modes,
  isJumping,
}: WatchControlsProps) {
  return (
    modes.watchedRival && (
      <WatchPanel
        athlete={modes.watchedRival}
        speed={watching.watchSpeed}
        isJumping={isJumping}
        isPlayerStillToJump={modes.isPlayerStillToJump}
        onSpeedChange={watching.setWatchSpeed}
        onSkipJump={watching.skipWatchedJump}
        onSkipRivals={modes.skipRivals}
      />
    )
  )
}
