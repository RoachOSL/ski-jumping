import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { createOneDecimalFormat } from '@/ui/shared/oneDecimalFormat.ts'
import { Panel } from '@/ui/shared/Panel.tsx'
import { RankedRow } from '@/ui/shared/RankedRow.tsx'

const TITLE_ID = 'leaders-title'

type LeaderRow = {
  id: string | number
  place: number
  description: ReactNode
  distance: number
  points: number
}

type LeadersPanelProps = {
  title: string
  rows: LeaderRow[]
  target: { label: string; length: number } | null
  emptyText?: string
}

export function LeadersPanel({
  title,
  rows,
  target,
  emptyText,
}: LeadersPanelProps) {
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
      {rows.length === 0 && emptyText && (
        <p className="m-0 border-t border-border px-6 py-3 text-lg">
          {emptyText}
        </p>
      )}
      <ol className="m-0 list-none p-0 text-xl tabular-nums">
        {rows.map(({ id, description, distance, points, place }) => (
          <RankedRow
            key={id}
            rank={place}
            columns="grid-cols-[3.5rem_1fr_5.5rem_5.5rem]"
          >
            <span className="px-3.5">{description}</span>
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
      {target && target.length > 0 && (
        <p className="m-0 flex items-center justify-between bg-background/40 px-6 py-4 text-xl">
          {target.label}
          <strong className="text-[2.5rem]/none font-extrabold italic tabular-nums whitespace-nowrap">
            {t('result.length', { metres: format.format(target.length) })}
          </strong>
        </p>
      )}
    </Panel>
  )
}
