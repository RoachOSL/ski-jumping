import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { MOST_JUMPERS } from '@/competition/competitionChoices.ts'
import {
  COUNTRIES,
  DEFAULT_JUMPER,
  type Jumper,
} from '@/content/competition.ts'
import { Button } from '@/ui/shared/Button.tsx'
import { NameField, SelectField } from './FormFields.tsx'

type Row = { id: number; jumper: Jumper }

const NEW_JUMPER: Jumper = {
  firstName: '',
  lastName: '',
  country: DEFAULT_JUMPER.country,
}

type JumperListProps = { jumpers: Jumper[] }

export function JumperList({ jumpers }: JumperListProps) {
  const { t } = useTranslation()
  const [rows, setRows] = useState<Row[]>(() =>
    jumpers.map((jumper, index) => ({ id: index, jumper })),
  )
  const listRef = useRef<HTMLDivElement>(null)
  const addRef = useRef<HTMLDivElement>(null)
  const focusTarget = useRef<'new' | 'add' | null>(null)

  useEffect(() => {
    const target = focusTarget.current
    focusTarget.current = null
    if (target === 'new') {
      focusLastFirstName(listRef.current)
    } else if (target === 'add') {
      addRef.current?.querySelector('button')?.focus()
    }
  }, [rows])

  function add() {
    focusTarget.current = 'new'
    setRows((current) => [
      ...current,
      { id: nextId(current), jumper: NEW_JUMPER },
    ])
  }

  function remove(id: number) {
    focusTarget.current = 'add'
    setRows((current) => current.filter((row) => row.id !== id))
  }

  const canAdd = rows.length < MOST_JUMPERS
  const canRemove = rows.length >= 2

  return (
    <div ref={listRef} className="col-span-2 grid gap-5">
      {rows.map((row, index) => (
        <JumperRow
          key={row.id}
          row={row}
          number={index + 1}
          canRemove={canRemove}
          onRemove={remove}
        />
      ))}
      {canAdd && (
        <div ref={addRef}>
          <Button
            type="button"
            variant="secondary"
            className="h-12 w-full"
            onClick={(event) => isFirstClick(event) && add()}
          >
            {t('startCompetition.addJumper')}
          </Button>
        </div>
      )}
    </div>
  )
}

type JumperRowProps = {
  row: Row
  number: number
  canRemove: boolean
  onRemove: (id: number) => void
}

function JumperRow({ row, number, canRemove, onRemove }: JumperRowProps) {
  const { t } = useTranslation()
  const hideLabel = number > 1
  const columns = canRemove
    ? 'grid-cols-[repeat(3,minmax(0,1fr))_auto]'
    : 'grid-cols-3'
  return (
    <fieldset className="m-0 min-w-0 border-0 p-0">
      <legend className="sr-only">
        {t('startCompetition.jumper', { number })}
      </legend>
      <div className={`grid items-end gap-x-4 ${columns}`}>
        <NameField
          name="firstName"
          defaultValue={row.jumper.firstName}
          hideLabel={hideLabel}
        />
        <NameField
          name="lastName"
          defaultValue={row.jumper.lastName}
          hideLabel={hideLabel}
        />
        <SelectField
          name="country"
          defaultValue={row.jumper.country}
          hideLabel={hideLabel}
        >
          {COUNTRIES.map((country) => (
            <option key={country} value={country}>
              {t(`country.${country}`)}
            </option>
          ))}
        </SelectField>
        {canRemove && (
          <Button
            type="button"
            variant="secondary"
            className="h-12"
            aria-label={t('startCompetition.removeJumper', { number })}
            onClick={(event) => isFirstClick(event) && onRemove(row.id)}
          >
            ×
          </Button>
        )}
      </div>
    </fieldset>
  )
}

function isFirstClick({ detail: clicksInARow }: MouseEvent): boolean {
  return clicksInARow <= 1
}

function nextId(rows: Row[]): number {
  return Math.max(-1, ...rows.map((row) => row.id)) + 1
}

function focusLastFirstName(root: HTMLElement | null) {
  const inputs = root?.querySelectorAll<HTMLInputElement>(
    'input[name="firstName"]',
  )
  inputs?.[inputs.length - 1]?.focus()
}
