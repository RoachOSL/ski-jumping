import type { CountryCode } from '@/content/competition.ts'
import {
  addJump,
  placeOfPlayer,
  type Competition,
} from '@/competition/competition.ts'
import { scoreJump } from '@/competition/scoreJump.ts'
import type { JumpExplanation } from '@/simulation/jump/explainJump.ts'
import { CompetitionResult } from '@/ui/features/competition/CompetitionResult.tsx'
import { placeAmongLeaders } from '@/ui/features/competition/leaders.ts'
import { RoundResult } from '@/ui/features/competition/RoundResult.tsx'
import { ResultPanel } from '@/ui/features/training/ResultPanel.tsx'
import type { JumpMode } from './JumpModeSwitch.tsx'

type JumpEndProps = {
  mode: JumpMode
  freeJumpJudges: CountryCode[]
  competition: Competition | null
  isRoundOver: boolean
  explanation: JumpExplanation
  isRecord: boolean
  showsClickMark: boolean
  onNext: () => void
}

export function JumpEnd({
  mode,
  freeJumpJudges,
  competition,
  isRoundOver,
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
        judges={freeJumpJudges}
        place={placeAmongLeaders(score.total)}
      />
    )
  }
  if (!competition) {
    return null
  }
  return isRoundOver ? (
    <RoundResult competition={competition} onNext={onNext} />
  ) : (
    <CompetitionResult
      {...shared}
      judges={competition.judges}
      place={placeOfPlayer(addJump(competition, explanation))}
    />
  )
}
