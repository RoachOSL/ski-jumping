import type { ReactNode } from 'react'
import type { Athlete } from '@/content/competition.ts'
import { cn } from '@/ui/shared/utils/cn.ts'
import { NO_VALUE } from '@/ui/shared/utils/noValue.ts'
import { splitNamesakeNumber } from '@/ui/shared/utils/splitNamesakeNumber.ts'
import { Country } from '../Country.tsx'
import { StartNumber } from './StartNumber.tsx'

const LONG_NAME_LENGTH = 20

const SIZES = {
  normal: {
    name: 'text-[1.625rem]/[1.1]',
    longName: 'text-[1.625rem]/[1.1]',
    country: 'text-[1.375rem]',
    label: 'text-base/tight',
    value: 'text-[1.75rem]/none',
  },
  large: {
    name: 'text-3xl/[1.1]',
    longName: 'text-2xl/[1.1]',
    country: 'text-[1.625rem]',
    label: 'text-lg/tight',
    value: 'text-[2.625rem]/none',
  },
}

const VALUE_SURFACES = { value: 'bg-value', place: 'bg-place' }

type CellSize = keyof typeof SIZES

type JumperCellsProps = {
  number: number
  athlete: Athlete
  size: CellSize
  titleId?: string
}

export function JumperCells({
  number,
  athlete,
  size,
  titleId,
}: JumperCellsProps) {
  const NameElement = titleId ? 'h2' : 'p'
  const { ownName, namesakeNumber } = splitNamesakeNumber(athlete.name)
  const isLongName = athlete.name.length > LONG_NAME_LENGTH

  return (
    <>
      <StartNumber number={number} />
      <NameElement
        id={titleId}
        className={cn(
          'm-0 flex min-w-0 items-center bg-title px-5 font-extrabold',
          isLongName ? SIZES[size].longName : SIZES[size].name,
        )}
      >
        <span className="line-clamp-2 min-w-0 wrap-anywhere">{ownName}</span>
        {namesakeNumber && (
          <span className="shrink-0 whitespace-pre">{namesakeNumber}</span>
        )}
      </NameElement>
      <div
        className={cn(
          'flex items-center justify-center bg-title font-bold',
          SIZES[size].country,
        )}
      >
        <Country code={athlete.country} size={size} />
      </div>
    </>
  )
}

type ValueCellProps = {
  label: string
  value: ReactNode
  spokenText?: string
  size: CellSize
  surface?: keyof typeof VALUE_SURFACES
}

export function ValueCell({
  label,
  value,
  spokenText,
  size,
  surface = 'value',
}: ValueCellProps) {
  const isHidden = spokenText === undefined ? undefined : true

  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-1 border-l border-border whitespace-nowrap',
        VALUE_SURFACES[surface],
      )}
    >
      {spokenText && <span className="sr-only">{spokenText}</span>}
      <span
        aria-hidden={isHidden}
        className={cn('font-semibold text-muted-foreground', SIZES[size].label)}
      >
        {label}
      </span>
      <span
        aria-hidden={isHidden}
        className={cn('font-extrabold tabular-nums', SIZES[size].value)}
      >
        {value ?? NO_VALUE}
      </span>
    </div>
  )
}
