import {
  addJump,
  placeOfLastJump,
  rankAthletes,
} from '@/competition/competition.ts'
import { scoreJump } from '@/competition/scoreJump.ts'
import type { JumpExplanation } from '@/simulation/jump/explainJump.ts'
import { CompetitionResult } from '@/ui/features/competition/CompetitionResult.tsx'
import { RoundResult } from '@/ui/features/competition/RoundResult.tsx'
import { ResultPanel } from '@/ui/features/training/ResultPanel.tsx'
import type { JumpMode } from './JumpModeSwitch.tsx'
import type { useJumpModes } from './useJumpModes.ts'

type JumpEndProps = {
  mode: JumpMode
  modes: Pick<
    ReturnType<typeof useJumpModes>,
    'player' | 'freeJump' | 'competition' | 'isRoundOver' | 'leaveCompetition'
  >
  explanation: JumpExplanation
  isRecord: boolean
  showsClickMark: boolean
  onNext: () => void
}

export function JumpEnd({
  mode,
  modes: { player, freeJump, competition, isRoundOver, leaveCompetition },
  explanation,
  isRecord,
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
        judges={freeJump.judges}
        placing={null}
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
  return (
    <CompetitionResult
      {...shared}
      athlete={jumped.jumps.at(-1)?.athlete ?? player}
      judges={competition.judges}
      placing={{
        place: placeOfLastJump(jumped),
        athleteCount: rankAthletes(jumped).length,
      }}
    />
  )
}
