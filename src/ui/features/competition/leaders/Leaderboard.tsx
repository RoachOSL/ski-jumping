import { useId } from 'react'
import { useTranslation } from 'react-i18next'
import type { Athlete } from '@/content/competition.ts'
import { Panel } from '@/ui/shared/components/Panel.tsx'
import { PanelTitle } from '@/ui/shared/components/PanelTitle.tsx'
import { cn } from '@/ui/shared/utils/cn.ts'
import { NO_VALUE } from '@/ui/shared/utils/noValue.ts'
import { createOneDecimalFormat } from '@/ui/shared/utils/oneDecimalFormat.ts'
import { AlignedNumber } from '../AlignedNumber.tsx'
import { Country } from '../Country.tsx'
import { FittingName } from '../FittingName.tsx'
import { PlaceMedal } from '../PlaceMedal.tsx'
import { COLUMN_LINE } from '../tableLines.ts'

export const SHOWN_PLACES = 5

export type LeaderboardRow = {
  id: string | number
  place: number
  athlete: Pick<Athlete, 'name' | 'country'>
  distance: number
  points: number
  isHighlighted: boolean
}

type LeaderboardProps = {
  title: string
  rows: LeaderboardRow[]
}

export function Leaderboard({ title, rows }: LeaderboardProps) {
  const titleId = useId()
  const { i18n } = useTranslation()
  const format = createOneDecimalFormat(i18n.language)
  const shownRows = rows.slice(0, SHOWN_PLACES)
  const emptyPlaces = Array.from(
    { length: SHOWN_PLACES - shownRows.length },
    (_, index) => shownRows.length + index + 1,
  )

  return (
    <Panel className="absolute top-6 left-6 w-131" aria-labelledby={titleId}>
      <PanelTitle id={titleId} isAboveTable>
        {title}
      </PanelTitle>
      <table className="w-full table-fixed border-collapse text-xl font-medium tabular-nums">
        <colgroup>
          <col className="w-19" />
          <col />
          <col className="w-23" />
          <col className="w-26" />
          <col className="w-20" />
        </colgroup>
        <LeaderboardHead />
        <tbody>
          {shownRows.map((row) => (
            <TakenRow key={row.id} row={row} format={format} />
          ))}
          {emptyPlaces.map((place) => (
            <EmptyRow key={`empty-${place}`} place={place} />
          ))}
        </tbody>
      </table>
    </Panel>
  )
}

function LeaderboardHead() {
  const { t } = useTranslation()

  return (
    <thead>
      <tr className="h-10 border-b border-outline text-base font-semibold text-muted-foreground">
        <th scope="col" className="p-0 pl-5 text-left">
          {t('standings.place')}
        </th>
        <th scope="col" className={cn('p-0 text-left', COLUMN_LINE)}>
          {t('standings.athlete')}
        </th>
        <th scope="col" className={cn('p-0 text-left', COLUMN_LINE)}>
          {t('standings.country')}
        </th>
        <th scope="col" className={cn('p-0 text-left', COLUMN_LINE)}>
          {t('leaders.length')}
        </th>
        <th scope="col" className={cn('p-0 text-left', COLUMN_LINE)}>
          {t('standings.points')}
        </th>
      </tr>
    </thead>
  )
}

type TakenRowProps = {
  row: LeaderboardRow
  format: Intl.NumberFormat
}

function TakenRow({ row, format }: TakenRowProps) {
  const { t } = useTranslation()
  const { athlete, place } = row

  return (
    <tr
      aria-current={row.isHighlighted ? 'true' : undefined}
      className={cn(
        'h-12 border-t border-border first:border-t-0',
        row.isHighlighted && 'bg-highlight',
      )}
    >
      <td className="p-0 pl-5 text-left">
        <PlaceMedal place={place} />
      </td>
      <td className={cn('p-0 pr-3 text-left', COLUMN_LINE)}>
        <FittingName name={athlete.name} />
      </td>
      <td className={cn('p-0 text-left', COLUMN_LINE)}>
        <Country code={athlete.country} />
      </td>
      <td className={cn('p-0 text-left', COLUMN_LINE)}>
        <AlignedNumber width="metres">
          {t('result.length', { metres: format.format(row.distance) })}
        </AlignedNumber>
      </td>
      <td className={cn('p-0 text-left', COLUMN_LINE)}>
        <AlignedNumber width="points">
          {format.format(row.points)}
        </AlignedNumber>
      </td>
    </tr>
  )
}

function EmptyRow({ place }: { place: number }) {
  return (
    <tr
      aria-hidden="true"
      className="h-12 border-t border-border first:border-t-0 text-muted-foreground"
    >
      <td className="p-0 pl-5 text-left">
        <span>{place}</span>
      </td>
      <td className={cn('p-0 pr-3 text-left', COLUMN_LINE)}>{NO_VALUE}</td>
      <td className={cn('p-0 text-left', COLUMN_LINE)}>{NO_VALUE}</td>
      <td className={cn('p-0 text-left', COLUMN_LINE)}>{NO_VALUE}</td>
      <td className={cn('p-0 text-left', COLUMN_LINE)}>{NO_VALUE}</td>
    </tr>
  )
}
