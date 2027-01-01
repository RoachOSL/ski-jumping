import { useTranslation } from 'react-i18next'
import {
  athleteInFocus,
  findNextJump,
  rankAthletes,
  type Competition,
} from '@/competition/competition.ts'
import { CompetitionTable } from './CompetitionTable.tsx'

type RoundResultProps = {
  competition: Competition
  onNext: () => void
  onMenu: () => void
}

export function RoundResult({ competition, onNext, onMenu }: RoundResultProps) {
  const { t } = useTranslation()
  const isFinal = findNextJump(competition) === null
  const round = competition.jumps.at(-1)?.round

  return (
    <CompetitionTable
      standings={rankAthletes(competition)}
      roundCount={competition.roundCount}
      highlightedId={athleteInFocus(competition, true)?.id ?? null}
      title={
        isFinal ? t('standings.final') : t('standings.afterRound', { round })
      }
      nextLabel={
        isFinal ? t('standings.newCompetition') : t('competitionResult.next')
      }
      onNext={onNext}
      onMenu={isFinal ? onMenu : null}
    />
  )
}
