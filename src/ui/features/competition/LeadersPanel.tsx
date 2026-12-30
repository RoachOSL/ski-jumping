import { useTranslation } from 'react-i18next'
import type { Athlete } from '@/content/competition.ts'
import { Country } from './Country.tsx'
import { createOneDecimalFormat } from '@/ui/shared/oneDecimalFormat.ts'
import { Panel } from '@/ui/shared/Panel.tsx'
import { RankedRow } from '@/ui/shared/RankedRow.tsx'

const TITLE_ID = 'leaders-title'

type LeaderRow = Athlete & { place: number; distance: number; points: number }

type LeadersPanelProps = {
  title: string
  rows: LeaderRow[]
  toLead: number | null
}

export function LeadersPanel({ title, rows, toLead }: LeadersPanelProps) {
  const { t, i18n } = useTranslation()
  const format = createOneDecimalFormat(i18n.language)

  return (
    <Panel className="absolute top-6 left-6 w-131" aria-labelledby={TITLE_ID}>
      <h2
        id={TITLE_ID}
        className="m-0 px-6 py-4 text-[1.375rem]/tight font-bold"
      >
        {title}
      </h2>
      <ol className="m-0 list-none p-0 text-xl tabular-nums">
        {rows.map(({ name, country, distance, points, place }) => (
          <RankedRow
            key={name}
            rank={place}
            columns="grid-cols-[3.5rem_1fr_5.75rem_5.5rem_5.5rem]"
          >
            <span className="px-3.5">{name}</span>
            <Country code={country} />
            <span className="text-right">
              {t('result.length', { metres: format.format(distance) })}
            </span>
            <span className="pr-6 text-right font-bold">
              <span aria-hidden="true">{format.format(points)}</span>
              <span className="sr-only">
                {t('leaders.points', { points: format.format(points) })}
              </span>
            </span>
          </RankedRow>
        ))}
      </ol>
      {toLead !== null && (
        <p className="m-0 flex items-center justify-between bg-background/40 px-6 py-4 text-xl">
          {t('leaders.toLead')}
          <strong className="text-[2.5rem]/none font-extrabold italic tabular-nums whitespace-nowrap">
            {t('result.length', { metres: format.format(toLead) })}
          </strong>
        </p>
      )}
    </Panel>
  )
}
