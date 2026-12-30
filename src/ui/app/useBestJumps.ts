import { useCallback, useRef, useState } from 'react'
import { scoreJump } from '@/competition/scoreJump.ts'
import type { WindSetting } from '@/content/wind.ts'
import type { JumpExplanation } from '@/simulation/jump/explainJump.ts'
import {
  addJump,
  NO_JUMPS,
  type BestJumps,
  type RankedBy,
} from '@/ui/shared/bestJumps.ts'
import type { JumpMode } from './JumpModeSwitch.tsx'

export type CurrentJump = { windId: WindSetting['id']; mode: JumpMode }

const NO_JUMPS_YET: Record<JumpMode, BestJumps> = {
  'free-jump': NO_JUMPS,
  competition: NO_JUMPS,
  training: NO_JUMPS,
}

const RANKED_BY: Record<JumpMode, RankedBy> = {
  'free-jump': 'points',
  competition: 'points',
  training: 'distance',
}

export function useBestJumps(mode: JumpMode, firstWindId: WindSetting['id']) {
  const currentJumpRef = useRef<CurrentJump>({ windId: firstWindId, mode })
  const [jumpsByMode, setJumpsByMode] = useState(NO_JUMPS_YET)

  const setCurrentJump = useCallback((jump: CurrentJump) => {
    currentJumpRef.current = jump
  }, [])

  const addResult = useCallback(
    (explanation: JumpExplanation, counts: boolean) => {
      const { mode: jumpMode, windId } = currentJumpRef.current
      const { distance, landingStyle } = explanation.result
      const jump = {
        distance,
        landingStyle,
        points: scoreJump(explanation).total,
        wind: windId,
      }
      setJumpsByMode((previous) => ({
        ...previous,
        [jumpMode]: addJump(
          previous[jumpMode],
          jump,
          counts,
          RANKED_BY[jumpMode],
        ),
      }))
    },
    [],
  )

  return { bestJumps: jumpsByMode[mode], setCurrentJump, addResult }
}
