import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { createOneDecimalFormat } from '@/ui/shared/utils/oneDecimalFormat.ts'
import { RankedPanel } from '@/ui/shared/components/RankedPanel.tsx'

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
  places?: { count: number; emptyText: string }
}

export function LeadersPanel({ title, rows, places }: LeadersPanelProps) {
  const { t, i18n } = useTranslation()
  const format = createOneDecimalFormat(i18n.language)

  return (
    <RankedPanel
      title={title}
      width="w-131"
      grid="grid-cols-[3.5rem_1fr_5.5rem_5.5rem]"
      rows={rows}
      places={places}
      columns={[
        { className: 'px-3.5', show: ({ description }) => description },
        {
          className: 'text-right',
          show: ({ distance }) =>
            t('result.length', { metres: format.format(distance) }),
        },
        {
          className: 'pr-6 text-right font-bold',
          show: ({ points }) => (
            <PointsWithSpokenUnit formattedPoints={format.format(points)} />
          ),
        },
      ]}
    />
  )
}

function PointsWithSpokenUnit({
  formattedPoints,
}: {
  formattedPoints: string
}) {
  const { t } = useTranslation()

  return (
    <>
      <span aria-hidden="true">{formattedPoints}</span>
      <span className="sr-only">
        {t('leaders.points', { points: formattedPoints })}
      </span>
    </>
  )
}
