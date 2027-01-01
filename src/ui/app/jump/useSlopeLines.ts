import { useEffect } from 'react'
import type { Competition } from '@/competition/competition.ts'
import type { SlopeLines } from '@/render/slopeLines.ts'
import { findLengthToLead } from '@/ui/features/competition/leaders/leaders.ts'
import type { BestJumps } from '@/ui/shared/utils/bestJumps.ts'
import type { JumpMode } from '../modes/jumpMode.ts'

export function chooseSlopeLines(
  mode: JumpMode,
  jumps: Pick<BestJumps, 'longest' | 'last'>,
  competition: Competition | null,
): SlopeLines {
  if (mode === 'competition') {
    return {
      longest: null,
      toBeat: competition ? findLengthToLead(competition) : null,
    }
  }
  const { longest, last } = jumps
  return {
    longest,
    toBeat: last === longest ? null : last,
  }
}

export function useSlopeLines(
  showSlopeLines: (lines: SlopeLines) => void,
  mode: JumpMode,
  jumps: BestJumps,
  competition: Competition | null,
) {
  const { longest, toBeat } = chooseSlopeLines(mode, jumps, competition)
  useEffect(() => {
    showSlopeLines({ longest, toBeat })
  }, [showSlopeLines, longest, toBeat])
}
