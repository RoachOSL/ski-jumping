import { NO_VALUE } from '@/ui/shared/utils/noValue.ts'
import { useTranslation } from 'react-i18next'
import type { PresentStanding } from '@/competition/competition.ts'
import { cn } from '@/ui/shared/utils/cn.ts'
import { createOneDecimalFormat } from '@/ui/shared/utils/oneDecimalFormat.ts'
import { AlignedNumber } from '../AlignedNumber.tsx'
import { Country } from '../Country.tsx'
import { FittingName } from '../FittingName.tsx'
import { PlaceMedal } from '../PlaceMedal.tsx'
import { COLUMN_LINE } from '../tableLines.ts'
import { findFirstRowBelowCut } from './findFirstRowBelowCut.ts'
import { useOwnRowInSight } from './useOwnRowInSight.ts'

const HEAD_CELL =
  'sticky top-0 z-1 h-10 border-b border-b-outline bg-background p-0 text-left text-base font-semibold text-muted-foreground'

const BODY_CELL =
  'h-11 border-t border-t-border p-0 text-left [tr:first-child>&]:border-t-0 [tr[data-below-cut]>&]:border-t-3 [tr[data-below-cut]>&]:border-t-outline'

type StandingsTableProps = {
  standings: PresentStanding[]
  roundCount: number
  highlightedId: string | null
}

export function StandingsTable({
  standings,
  roundCount,
  highlightedId,
}: StandingsTableProps) {
  const { t, i18n } = useTranslation()
  const format = createOneDecimalFormat(i18n.language)
  const rounds = Array.from({ length: roundCount }, (_, index) => index + 1)
  const firstRowBelowCut = findFirstRowBelowCut(standings, roundCount)
  const scrollRef = useOwnRowInSight(
    standings.findIndex(({ athlete }) => athlete.id === highlightedId),
  )

  return (
    <div
      ref={scrollRef}
      tabIndex={0}
      role="group"
      aria-label={t('standings.title')}
      className="standings-scroll max-h-131 overflow-y-auto"
    >
      <table className="w-full table-fixed border-separate border-spacing-0 text-xl font-medium whitespace-nowrap tabular-nums">
        <colgroup>
          <col className="w-24" />
          <col />
          <col className="w-27.5" />
          {rounds.map((round) => (
            <col key={round} className="w-27" />
          ))}
          <col className="w-27.5" />
        </colgroup>
        <TableHead rounds={rounds} />
        <tbody>
          {standings.map((standing, index) => (
            <StandingRow
              key={standing.athlete.id}
              standing={standing}
              isHighlighted={standing.athlete.id === highlightedId}
              isFirstBelowCut={index === firstRowBelowCut}
              rounds={rounds}
              format={format}
            />
          ))}
        </tbody>
      </table>
    </div>
  )
}

function TableHead({ rounds }: { rounds: readonly number[] }) {
  const { t } = useTranslation()
  return (
    <thead>
      <tr>
        <th scope="col" className={cn(HEAD_CELL, 'pl-5')}>
          {t('standings.place')}
        </th>
        <th scope="col" className={cn(HEAD_CELL, COLUMN_LINE)}>
          {t('standings.athlete')}
        </th>
        <th scope="col" className={cn(HEAD_CELL, COLUMN_LINE)}>
          {t('standings.country')}
        </th>
        {rounds.map((round) => (
          <th key={round} scope="col" className={cn(HEAD_CELL, COLUMN_LINE)}>
            {t('standings.jump', { round })}
          </th>
        ))}
        <th scope="col" className={cn(HEAD_CELL, COLUMN_LINE)}>
          {t('standings.points')}
        </th>
      </tr>
    </thead>
  )
}

type StandingRowProps = {
  standing: PresentStanding
  isHighlighted: boolean
  isFirstBelowCut: boolean
  rounds: readonly number[]
  format: Intl.NumberFormat
}

function StandingRow({
  standing,
  isHighlighted,
  isFirstBelowCut,
  rounds,
  format,
}: StandingRowProps) {
  const { t } = useTranslation()

  return (
    <tr
      aria-current={isHighlighted ? 'true' : undefined}
      data-below-cut={isFirstBelowCut || undefined}
      className={cn(isHighlighted && 'bg-highlight')}
    >
      <td className={cn(BODY_CELL, 'pl-5')}>
        {standing.place === null ? (
          NO_VALUE
        ) : (
          <PlaceMedal place={standing.place} />
        )}
      </td>
      <td className={cn(BODY_CELL, COLUMN_LINE, 'pr-3')}>
        <FittingName athlete={standing.athlete} />
      </td>
      <td className={cn(BODY_CELL, COLUMN_LINE)}>
        <Country code={standing.athlete.country} />
      </td>
      {rounds.map((round) => {
        const metres = standing.distances[round - 1]
        return (
          <td key={round} className={cn(BODY_CELL, COLUMN_LINE)}>
            {metres === undefined ? (
              NO_VALUE
            ) : (
              <AlignedNumber width="metres">
                {t('result.length', { metres: format.format(metres) })}
              </AlignedNumber>
            )}
          </td>
        )
      })}
      <td className={cn(BODY_CELL, COLUMN_LINE)}>
        {standing.distances.length === 0 ? (
          NO_VALUE
        ) : (
          <AlignedNumber width="points">
            {format.format(standing.points)}
          </AlignedNumber>
        )}
      </td>
    </tr>
  )
}
