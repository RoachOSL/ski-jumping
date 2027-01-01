import { NO_VALUE } from '../utils/noValue.ts'
import { useId, type ReactNode } from 'react'
import { cn } from '../utils/cn.ts'
import { Panel } from './Panel.tsx'
import { PanelTitle } from './PanelTitle.tsx'
import { RankedRow } from './RankedRow.tsx'

type Column<Row> = { className: string; show: (row: Row) => ReactNode }

type RankedPanelProps<Row> = {
  title: string
  width: string
  grid: string
  columns: Column<Row>[]
  rows: Row[]
  places?: { count: number; emptyText: string }
}

export function RankedPanel<
  Row extends { id: string | number; place: number },
>({ title, width, grid, columns, rows, places }: RankedPanelProps<Row>) {
  const titleId = useId()
  const emptyPlaces = Array.from(
    { length: Math.max(0, (places?.count ?? 0) - rows.length) },
    (_, index) => rows.length + index + 1,
  )

  return (
    <Panel
      className={cn('absolute top-6 left-6', width)}
      aria-labelledby={titleId}
    >
      <PanelTitle id={titleId}>{title}</PanelTitle>
      {rows.length === 0 && places && (
        <p className="sr-only">{places.emptyText}</p>
      )}
      <ol className="m-0 list-none p-0 text-xl tabular-nums">
        {rows.map((row) => (
          <RankedRow key={row.id} rank={row.place} columns={grid}>
            {columns.map(({ className, show }) => (
              <span key={className} className={className}>
                {show(row)}
              </span>
            ))}
          </RankedRow>
        ))}
        {emptyPlaces.map((place) => (
          <RankedRow key={`empty-${place}`} rank={place} columns={grid} isEmpty>
            {columns.map(({ className }) => (
              <span key={className} className={className}>
                {NO_VALUE}
              </span>
            ))}
          </RankedRow>
        ))}
      </ol>
    </Panel>
  )
}
