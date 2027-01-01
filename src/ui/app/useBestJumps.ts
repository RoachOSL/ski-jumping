import { useCallback, useState } from 'react'
import { scoreJump } from '@/competition/scoreJump.ts'
import type { Athlete } from '@/content/competition.ts'
import type { WindSetting } from '@/content/wind.ts'
import type { JumpExplanation } from '@/simulation/jump/explainJump.ts'
import {
  addJump,
  NO_JUMPS,
  type BestJumps,
  type FinishedJump,
  type RankedBy,
} from '@/ui/shared/utils/bestJumps.ts'
import type { JumpMode } from './JumpModeSwitch.tsx'

export type CurrentJump = {
  windId: WindSetting['id']
  mode: JumpMode
  player?: Athlete
}

export type JumpLists = {
  current: CurrentJump
  byKey: Record<string, BestJumps>
}

const RANKED_BY: Record<JumpMode, RankedBy> = {
  'free-jump': 'points',
  competition: 'points',
  training: 'distance',
}

export function useBestJumps(mode: JumpMode, firstWindId: WindSetting['id']) {
  const [lists, setLists] = useState<JumpLists>({
    current: { windId: firstWindId, mode },
    byKey: {},
  })

  const setCurrentJump = useCallback((current: CurrentJump) => {
    setLists((previous) => ({ ...previous, current }))
  }, [])

  const addResult = useCallback(
    (explanation: JumpExplanation, counts: boolean) => {
      const { distance, landingStyle } = explanation.result
      const points = scoreJump(explanation).total
      setLists((previous) =>
        addToCurrentList(previous, { distance, landingStyle, points }, counts),
      )
    },
    [],
  )

  return { bestJumps: currentListOf(lists), setCurrentJump, addResult }
}

export function currentListOf({ current, byKey }: JumpLists): BestJumps {
  return byKey[listKeyOf(current)] ?? NO_JUMPS
}

export function addToCurrentList(
  lists: JumpLists,
  jump: Omit<FinishedJump, 'wind'>,
  counts: boolean,
): JumpLists {
  const { current, byKey } = lists
  const next = addJump(
    currentListOf(lists),
    { ...jump, wind: current.windId },
    counts,
    RANKED_BY[current.mode],
  )
  return { current, byKey: { ...byKey, [listKeyOf(current)]: next } }
}

function listKeyOf({ mode, player }: CurrentJump): string {
  return player ? `${mode}/${player.name}/${player.country}` : mode
}
