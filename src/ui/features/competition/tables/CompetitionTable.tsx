import { useTranslation } from 'react-i18next'
import type { Standing } from '@/competition/competition.ts'
import { Button } from '@/ui/shared/components/Button.tsx'
import { Panel } from '@/ui/shared/components/Panel.tsx'
import { NextButton } from '../NextButton.tsx'
import { StandingsTable } from './StandingsTable.tsx'

const TITLE_ID = 'standings-title'

type CompetitionTableProps = {
  standings: Standing[]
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

  return (
    <Panel
      className="absolute top-1/2 left-1/2 w-max min-w-230 -translate-1/2"
      aria-labelledby={TITLE_ID}
    >
      <h2
        id={TITLE_ID}
        className="m-0 px-6 py-4 text-[1.375rem]/tight font-bold"
      >
        {title}
      </h2>
      <StandingsTable
        standings={standings}
        roundCount={roundCount}
        highlightedId={highlightedId}
      />
      <div className="flex justify-end gap-4 border-t border-border px-6 py-4">
        {onMenu && (
          <Button
            variant="secondary"
            className="px-6 py-3 text-xl"
            onClick={onMenu}
          >
            {t('backToMenu')}
          </Button>
        )}
        <NextButton
          className="flex items-center gap-4 px-6 py-3 text-xl"
          onClick={onNext}
        >
          {nextLabel}
        </NextButton>
      </div>
    </Panel>
  )
}
