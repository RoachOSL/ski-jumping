import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import {
  athleteInFocus,
  presentRound,
  rankEverybody,
  type Competition,
} from '@/competition/competition.ts'
import { Panel } from '@/ui/shared/components/Panel.tsx'
import { PanelTitle } from '@/ui/shared/components/PanelTitle.tsx'
import { roundNameKey } from '../roundNameKey.ts'
import { StandingsTable } from './StandingsTable.tsx'

type PresentTableProps = { competition: Competition; hasJustJumped: boolean }

export function PresentTable({
  competition,
  hasJustJumped,
}: PresentTableProps) {
  const { t } = useTranslation()
  const titleId = useId()
  const round = presentRound(competition)

  return (
    <Panel
      className="absolute top-22 left-1/2 z-10 w-250 -translate-x-1/2"
      aria-labelledby={titleId}
    >
      <PanelTitle id={titleId} isAboveTable>
        {t(`roundName.${roundNameKey(round)}`)}
      </PanelTitle>
      <StandingsTable
        standings={rankEverybody(competition)}
        roundCount={competition.roundCount}
        highlightedId={athleteInFocus(competition, hasJustJumped)?.id ?? null}
      />
    </Panel>
  )
}
