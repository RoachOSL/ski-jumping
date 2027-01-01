import {
  isRival,
  placeBeforeJump,
  startNumberOf,
  type Competition,
} from '@/competition/competition.ts'
import { findLengthToLead } from '@/ui/features/competition/leaders/leaders.ts'
import { WatchPanel } from '@/ui/features/competition/jump/WatchPanel.tsx'
import type { useJumpModes } from '../modes/useJumpModes.ts'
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
      number={startNumberOf(modes.competition, modes.watchedRival)}
      speed={watching.watchSpeed}
      isJumping={isJumping}
      skipsTo={
        modes.isPlayerStillToJump ? playersOf(modes.competition) : 'results'
      }
      place={placeBeforeJump(modes.competition)}
      lengthToLead={findLengthToLead(modes.competition)}
      onSpeedChange={watching.setWatchSpeed}
      onSkipJump={watching.skipWatchedJump}
      onSkipRivals={modes.skipRivals}
    />
  )
}

function playersOf({ firstRoundOrder }: Competition) {
  const players = firstRoundOrder.filter((athlete) => !isRival(athlete))
  return players.length === 1 ? 'only-player' : 'any-player'
}
