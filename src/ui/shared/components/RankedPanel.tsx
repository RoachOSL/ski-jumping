import { useId, type ReactNode } from 'react'
import { cn } from '../utils/cn.ts'
import { Panel } from './Panel.tsx'
import { RankedRow } from './RankedRow.tsx'

const EMPTY_CELL = '–'

type Column<Row> = { className: string; show: (row: Row) => ReactNode }

type RankedPanelProps<Row> = {
  title: string
  width: string
  grid: string
  columns: Column<Row>[]
  rows: Row[]
  places?: { count: number; emptyText: string }
  children?: ReactNode
}

export function RankedPanel<
  Row extends { id: string | number; place: number },
>({
  title,
  width,
  grid,
  columns,
  rows,
  places,
  children,
}: RankedPanelProps<Row>) {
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
      <h2
        id={titleId}
        className="m-0 bg-result-name px-6 py-4 text-2xl/tight font-extrabold"
      >
        {title}
      </h2>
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
                {EMPTY_CELL}
              </span>
            ))}
          </RankedRow>
        ))}
      </ol>
      {children}
    </Panel>
  )
}
