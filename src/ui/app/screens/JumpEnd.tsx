import {
  addJump,
  isRival,
  placeOfLastJump,
  startNumberOf,
} from '@/competition/competition.ts'
import { scoreJump } from '@/competition/scoreJump.ts'
import type { JumpExplanation } from '@/simulation/jump/explainJump.ts'
import { CompetitionResult } from '@/ui/features/competition/jump/CompetitionResult.tsx'
import { RoundResult } from '@/ui/features/competition/tables/RoundResult.tsx'
import { ResultPanel } from '@/ui/features/training/ResultPanel.tsx'
import type { JumpMode } from '../modes/jumpMode.ts'
import type { useJumpModes } from '../modes/useJumpModes.ts'

type JumpEndProps = {
  mode: JumpMode
  modes: Pick<
    ReturnType<typeof useJumpModes>,
    | 'player'
    | 'ownJumper'
    | 'freeJump'
    | 'competition'
    | 'isRoundOver'
    | 'leaveCompetition'
  >
  explanation: JumpExplanation
  isRecord: boolean
  placeOnList: number | null
  showsClickMark: boolean
  onNext: () => void
}

export function JumpEnd({
  mode,
  modes: {
    player,
    ownJumper,
    freeJump,
    competition,
    isRoundOver,
    leaveCompetition,
  },
  explanation,
  isRecord,
  placeOnList,
  showsClickMark,
  onNext,
}: JumpEndProps) {
  if (mode === 'training') {
    return (
      <ResultPanel
        explanation={explanation}
        isRecord={isRecord}
        showsClickMark={showsClickMark}
        onAgain={onNext}
      />
    )
  }
  const score = scoreJump(explanation)
  const shared = { result: explanation.result, score, isRecord, onNext }
  if (mode === 'free-jump') {
    return (
      <CompetitionResult
        {...shared}
        athlete={player}
        number={ownJumper.number}
        isWatched={false}
        judges={freeJump.judges}
        place={placeOnList}
      />
    )
  }
  if (!competition) {
    return null
  }
  if (isRoundOver) {
    return (
      <RoundResult
        competition={competition}
        onNext={onNext}
        onMenu={leaveCompetition}
      />
    )
  }
  const jumped = addJump(competition, explanation)
  const athlete = jumped.jumps.at(-1)?.athlete ?? player
  return (
    <CompetitionResult
      {...shared}
      athlete={athlete}
      number={startNumberOf(competition, athlete)}
      isWatched={isRival(athlete)}
      judges={competition.judges}
      place={placeOfLastJump(jumped)}
    />
  )
}
