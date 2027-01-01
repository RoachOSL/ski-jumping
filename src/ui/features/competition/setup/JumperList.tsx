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
import { DEFAULT_JUMPER } from '@/content/competition.ts'
import { Button } from '@/ui/shared/components/Button.tsx'
import {
  CountryField,
  FormError,
  FORM_COLUMNS,
  NameField,
} from './FormFields.tsx'

const NEW_JUMPER = {
  firstName: '',
  lastName: '',
  country: DEFAULT_JUMPER.country,
}

type JumperListProps = {
  control: Control<CompetitionChoices>
  register: UseFormRegister<CompetitionChoices>
  errors: FieldErrors<CompetitionChoices>
  onAdd: (jumperCount: number) => void
}

export function JumperList({
  control,
  register,
  errors,
  onAdd,
}: JumperListProps) {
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
    onAdd(fields.length + 1)
    append(NEW_JUMPER, { shouldFocus: true })
  }

  function removeJumper(index: number) {
    focusAdd.current = true
    remove(index)
  }

  const canAdd = fields.length < MOST_JUMPERS
  const canRemove = fields.length >= 2

  return (
    <div className="grid gap-3">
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
        <div ref={addRef} className={FORM_COLUMNS}>
          <Button
            type="button"
            variant="secondary"
            className="col-span-3 h-12"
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
  return (
    <fieldset className="m-0 min-w-0 border-0 p-0">
      <legend className="sr-only">
        {t('startCompetition.jumper', { number })}
      </legend>
      <div className={FORM_COLUMNS}>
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
        <CountryField
          registration={register(`jumpers.${index}.country`)}
          hideLabel={hideLabel}
        />
        {canRemove && (
          <Button
            type="button"
            variant="icon"
            aria-label={t('startCompetition.removeJumper', { number })}
            onClick={(event) => isFirstClick(event) && onRemove(index)}
          >
            <Cross />
          </Button>
        )}
      </div>
      {showsNameNeeded && (
        <div className="mt-2.5">
          <FormError id={nameErrorId}>
            {t('startCompetition.nameNeeded')}
          </FormError>
        </div>
      )}
    </fieldset>
  )
}

function Cross() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      className="size-4 fill-none stroke-current stroke-3"
    >
      <path d="M2 2l16 16M18 2L2 18" />
    </svg>
  )
}

function isFirstClick({ detail: clicksInARow }: MouseEvent): boolean {
  return clicksInARow <= 1
}
