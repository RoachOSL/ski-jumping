import { useEffect, useRef, type MouseEvent } from 'react'
import { useTranslation } from 'react-i18next'
import {
  useFieldArray,
  type Control,
  type FieldErrors,
  type UseFormRegister,
} from 'react-hook-form'
import {
  MOST_JUMPERS,
  type CompetitionChoices,
} from '@/competition/competitionChoices.ts'
import { COUNTRIES, DEFAULT_JUMPER } from '@/content/competition.ts'
import { cn } from '@/ui/shared/utils/cn.ts'
import { Button } from '@/ui/shared/components/Button.tsx'
import { NameField, SelectField } from './FormFields.tsx'

const NEW_JUMPER = {
  firstName: '',
  lastName: '',
  country: DEFAULT_JUMPER.country,
}

type JumperListProps = {
  control: Control<CompetitionChoices>
  register: UseFormRegister<CompetitionChoices>
  errors: FieldErrors<CompetitionChoices>
}

export function JumperList({ control, register, errors }: JumperListProps) {
  const { t } = useTranslation()
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'jumpers',
  })
  const addRef = useRef<HTMLDivElement>(null)
  const focusAdd = useRef(false)

  useEffect(() => {
    if (focusAdd.current) {
      focusAdd.current = false
      addRef.current?.querySelector('button')?.focus()
    }
  }, [fields])

  function add() {
    append(NEW_JUMPER, { shouldFocus: true })
  }

  function removeJumper(index: number) {
    focusAdd.current = true
    remove(index)
  }

  const canAdd = fields.length < MOST_JUMPERS
  const canRemove = fields.length >= 2

  return (
    <div className="col-span-2 grid gap-5">
      {fields.map((field, index) => (
        <JumperRow
          key={field.id}
          id={field.id}
          index={index}
          register={register}
          firstNameInvalid={Boolean(errors.jumpers?.[index]?.firstName)}
          lastNameInvalid={Boolean(errors.jumpers?.[index]?.lastName)}
          canRemove={canRemove}
          onRemove={removeJumper}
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
  id: string
  index: number
  register: UseFormRegister<CompetitionChoices>
  firstNameInvalid: boolean
  lastNameInvalid: boolean
  canRemove: boolean
  onRemove: (index: number) => void
}

function JumperRow({
  id,
  index,
  register,
  firstNameInvalid,
  lastNameInvalid,
  canRemove,
  onRemove,
}: JumperRowProps) {
  const { t } = useTranslation()
  const number = index + 1
  const hideLabel = index > 0
  const nameErrorId = `jumper-${id}-name-error`
  const showsNameNeeded = firstNameInvalid || lastNameInvalid
  const columns = canRemove
    ? 'grid-cols-[repeat(3,minmax(0,1fr))_auto]'
    : 'grid-cols-3'
  return (
    <fieldset className="m-0 min-w-0 border-0 p-0">
      <legend className="sr-only">
        {t('startCompetition.jumper', { number })}
      </legend>
      <div className={cn('grid items-end gap-x-4', columns)}>
        <NameField
          name="firstName"
          registration={register(`jumpers.${index}.firstName`)}
          hideLabel={hideLabel}
          invalid={firstNameInvalid}
          describedBy={nameErrorId}
        />
        <NameField
          name="lastName"
          registration={register(`jumpers.${index}.lastName`)}
          hideLabel={hideLabel}
          invalid={lastNameInvalid}
          describedBy={nameErrorId}
        />
        <SelectField
          name="country"
          registration={register(`jumpers.${index}.country`)}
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
            onClick={(event) => isFirstClick(event) && onRemove(index)}
          >
            ×
          </Button>
        )}
      </div>
      {showsNameNeeded && <NameNeededMessage id={nameErrorId} />}
    </fieldset>
  )
}

function NameNeededMessage({ id }: { id: string }) {
  const { t } = useTranslation()
  return (
    <p id={id} role="alert" className="m-0 mt-2 text-base font-semibold">
      {t('startCompetition.nameNeeded')}
    </p>
  )
}

function isFirstClick({ detail: clicksInARow }: MouseEvent): boolean {
  return clicksInARow <= 1
}
