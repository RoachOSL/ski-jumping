import { useCallback, useState } from 'react'
import { scoreJump } from '@/competition/scoreJump.ts'
import type { Athlete } from '@/content/competition.ts'
import type { JumpExplanation } from '@/simulation/jump/explainJump.ts'
import {
  addJump,
  NO_JUMPS,
  type BestJumps,
  type FinishedJump,
} from '@/ui/shared/utils/bestJumps.ts'
import type { JumpMode } from '../modes/jumpMode.ts'

export type CurrentJump = {
  mode: JumpMode
  player?: Athlete
}

export type JumpLists = {
  current: CurrentJump
  byKey: Record<string, BestJumps>
}

export function useBestJumps(mode: JumpMode) {
  const [lists, setLists] = useState<JumpLists>({
    current: { mode },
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

  function keepJumpsAfterRename(player: Athlete, renamed: Athlete) {
    setLists((previous) => copyJumpsToNewName(previous, player, renamed))
  }

  return {
    bestJumps: currentListOf(lists),
    setCurrentJump,
    addResult,
    keepJumpsAfterRename,
  }
}

export function currentListOf({ current, byKey }: JumpLists): BestJumps {
  return byKey[listKeyOf(current)] ?? NO_JUMPS
}

export function addToCurrentList(
  lists: JumpLists,
  jump: FinishedJump,
  counts: boolean,
): JumpLists {
  const { current, byKey } = lists
  const next = addJump(currentListOf(lists), jump, counts)
  return { current, byKey: { ...byKey, [listKeyOf(current)]: next } }
}

export function copyJumpsToNewName(
  lists: JumpLists,
  player: Athlete,
  renamed: Athlete,
): JumpLists {
  const { current, byKey } = lists
  const jumps = byKey[listKeyOf({ mode: 'competition', player })]
  const newKey = listKeyOf({ mode: 'competition', player: renamed })
  const hasLongerUnderNewName =
    (byKey[newKey]?.longest ?? 0) > (jumps?.longest ?? 0)
  if (!jumps || hasLongerUnderNewName) {
    return lists
  }
  return { current, byKey: { ...byKey, [newKey]: jumps } }
}

function listKeyOf({ mode, player }: CurrentJump): string {
  return player ? `${mode}/${player.name}/${player.country}` : mode
}
