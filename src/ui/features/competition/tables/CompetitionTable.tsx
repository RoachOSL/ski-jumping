import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import type { PresentStanding } from '@/competition/competition.ts'
import { Button } from '@/ui/shared/components/Button.tsx'
import { Panel } from '@/ui/shared/components/Panel.tsx'
import { PanelTitle } from '@/ui/shared/components/PanelTitle.tsx'
import { NextButton } from '@/ui/shared/components/NextButton.tsx'
import { StandingsTable } from './StandingsTable.tsx'

type CompetitionTableProps = {
  standings: PresentStanding[]
  roundCount: number
  highlightedId: string | null
  title: string
  nextLabel: string
  onNext: () => void
  onMenu: (() => void) | null
}

export function CompetitionTable({
  standings,
  roundCount,
  highlightedId,
  title,
  nextLabel,
  onNext,
  onMenu,
}: CompetitionTableProps) {
  const { t } = useTranslation()
  const titleId = useId()

  return (
    <Panel
      className="absolute top-22 left-1/2 w-250 -translate-x-1/2"
      aria-labelledby={titleId}
    >
      <PanelTitle id={titleId} isAboveTable>
        {title}
      </PanelTitle>
      <StandingsTable
        standings={standings}
        roundCount={roundCount}
        highlightedId={highlightedId}
      />
      <div className="flex border-t border-outline">
        {onMenu && (
          <Button
            variant="secondary"
            className="h-14 flex-1 rounded-none border-0 border-r border-outline text-2xl"
            onClick={onMenu}
          >
            {t('backToMenu')}
          </Button>
        )}
        <NextButton
          className="flex h-14 flex-1 items-center justify-center gap-4 rounded-none border-0 text-2xl"
          onClick={onNext}
        >
          {nextLabel}
        </NextButton>
      </div>
    </Panel>
  )
}
