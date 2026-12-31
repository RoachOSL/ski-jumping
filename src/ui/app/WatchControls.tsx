import { placeBeforeJump } from '@/competition/competition.ts'
import { findLengthToLead } from '@/ui/features/competition/leaders.ts'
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
    'competition' | 'watchedRival' | 'isPlayerStillToJump' | 'skipRivals'
  >
  isJumping: boolean
}

export function WatchControls({
  watching,
  modes,
  isJumping,
}: WatchControlsProps) {
  if (!modes.watchedRival || !modes.competition) {
    return null
  }
  return (
    <WatchPanel
      athlete={modes.watchedRival}
      speed={watching.watchSpeed}
      isJumping={isJumping}
      isPlayerStillToJump={modes.isPlayerStillToJump}
      place={placeBeforeJump(modes.competition)}
      lengthToLead={findLengthToLead(modes.competition)}
      onSpeedChange={watching.setWatchSpeed}
      onSkipJump={watching.skipWatchedJump}
      onSkipRivals={modes.skipRivals}
    />
  )
}
