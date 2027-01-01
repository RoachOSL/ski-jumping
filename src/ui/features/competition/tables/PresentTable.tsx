import { useTranslation } from 'react-i18next'
import {
  athleteInFocus,
  presentRound,
  rankEverybody,
  type Competition,
} from '@/competition/competition.ts'
import { Panel } from '@/ui/shared/components/Panel.tsx'
import { StandingsTable } from './StandingsTable.tsx'

const TITLE_ID = 'present-table-title'

type PresentTableProps = { competition: Competition; hasJustJumped: boolean }

export function PresentTable({
  competition,
  hasJustJumped,
}: PresentTableProps) {
  const { t } = useTranslation()
  const round = presentRound(competition)

  return (
    <Panel
      className="absolute top-4 left-1/2 z-10 w-max min-w-230 -translate-x-1/2"
      aria-labelledby={TITLE_ID}
    >
      <h2
        id={TITLE_ID}
        className="m-0 px-6 py-4 text-[1.375rem]/tight font-bold"
      >
        {t('presentTable.title', { round })}
      </h2>
      <StandingsTable
        standings={rankEverybody(competition)}
        roundCount={competition.roundCount}
        highlightedId={athleteInFocus(competition, hasJustJumped)?.id ?? null}
      />
    </Panel>
  )
}
