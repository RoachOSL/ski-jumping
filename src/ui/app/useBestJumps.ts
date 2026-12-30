import { useCallback, useRef, useState } from 'react'
import { CALM, type WindSetting } from '@/content/wind.ts'
import type { JumpResult } from '@/simulation/jump/jump.ts'
import {
  addJump,
  NO_JUMPS,
  type BestJumps,
} from '@/ui/features/training/bestJumps.ts'
import type { JumpMode } from './JumpModeSwitch.tsx'

export type CurrentJump = { windId: WindSetting['id']; mode: JumpMode }

const NO_JUMPS_YET: Record<JumpMode, BestJumps> = {
  'free-jump': NO_JUMPS,
  competition: NO_JUMPS,
  training: NO_JUMPS,
}

export function useBestJumps(mode: JumpMode) {
  const currentJumpRef = useRef<CurrentJump>({ windId: CALM.id, mode })
  const [jumpsByMode, setJumpsByMode] = useState(NO_JUMPS_YET)

  const setCurrentJump = useCallback((jump: CurrentJump) => {
    currentJumpRef.current = jump
  }, [])

  const addResult = useCallback((result: JumpResult, counts: boolean) => {
    const jump = currentJumpRef.current
    setJumpsByMode((previous) => ({
      ...previous,
      [jump.mode]: addJump(previous[jump.mode], result, jump.windId, counts),
    }))
  }, [])

  return { bestJumps: jumpsByMode[mode], setCurrentJump, addResult }
}
