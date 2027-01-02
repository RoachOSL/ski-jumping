import { useEffect, useRef, type MouseEvent } from 'react'
import { useTranslation } from 'react-i18next'
import {
  useFieldArray,
  type Control,
  type FieldErrors,
  type UseFormGetValues,
  type UseFormRegister,
} from 'react-hook-form'
import {
  MOST_GUESTS,
  NUMBER_TAKEN,
  peopleCountWith,
  type CompetitionChoices,
} from '@/competition/competitionChoices.ts'
import { lowestFreeNumber } from '@/competition/numberedJumper.ts'
import { DEFAULT_JUMPER } from '@/content/competition.ts'
import { Button } from '@/ui/shared/components/Button.tsx'
import {
  CountryField,
  FormError,
  FORM_COLUMNS,
  NameField,
  NumberField,
} from './FormFields.tsx'

const NEW_GUEST = {
  firstName: '',
  lastName: '',
  country: DEFAULT_JUMPER.country,
}

const GUEST_NUMBERS = Array.from(
  { length: MOST_GUESTS },
  (_, index) => `guests.${index}.number` as const,
)

type GuestListProps = {
  ownNumber: number
  control: Control<CompetitionChoices>
  register: UseFormRegister<CompetitionChoices>
  getValues: UseFormGetValues<CompetitionChoices>
  errors: FieldErrors<CompetitionChoices>
  onAdd: (peopleCount: number) => void
}

export function GuestList({
  ownNumber,
  control,
  register,
  getValues,
  errors,
  onAdd,
}: GuestListProps) {
  const { t } = useTranslation()
  const { fields, append, remove } = useFieldArray({ control, name: 'guests' })
  const addRef = useRef<HTMLDivElement>(null)
  const focusAdd = useRef(false)

  useEffect(() => {
    if (focusAdd.current) {
      focusAdd.current = false
      addRef.current?.querySelector('button')?.focus()
    }
  }, [fields])

  function add() {
    onAdd(peopleCountWith(fields.length + 1))
    const takenNumbers = getValues('guests').map(({ number }) => number)
    const number = lowestFreeNumber([ownNumber, ...takenNumbers])
    append(
      { ...NEW_GUEST, number },
      { focusName: `guests.${fields.length}.firstName` },
    )
  }

  function removeGuest(index: number) {
    focusAdd.current = true
    remove(index)
  }

  return (
    <div className="grid gap-3">
      {fields.map((field, index) => (
        <GuestRow
          key={field.id}
          id={field.id}
          index={index}
          register={register}
          numberError={errors.guests?.[index]?.number?.message}
          firstNameInvalid={Boolean(errors.guests?.[index]?.firstName)}
          lastNameInvalid={Boolean(errors.guests?.[index]?.lastName)}
          onRemove={removeGuest}
        />
      ))}
      {fields.length < MOST_GUESTS && (
        <div ref={addRef} className={FORM_COLUMNS}>
          <Button
            type="button"
            variant="secondary"
            className="col-span-4 h-12"
            onClick={(event) => isFirstClick(event) && add()}
          >
            {t('startCompetition.addJumper')}
          </Button>
        </div>
      )}
    </div>
  )
}

type GuestRowProps = {
  id: string
  index: number
  register: UseFormRegister<CompetitionChoices>
  numberError: string | undefined
  firstNameInvalid: boolean
  lastNameInvalid: boolean
  onRemove: (index: number) => void
}

function GuestRow({
  id,
  index,
  register,
  numberError,
  firstNameInvalid,
  lastNameInvalid,
  onRemove,
}: GuestRowProps) {
  const { t } = useTranslation()
  const number = peopleCountWith(index + 1)
  const numberErrorId = `guest-${id}-number-error`
  const nameErrorId = `guest-${id}-name-error`
  return (
    <fieldset className="m-0 min-w-0 border-0 p-0">
      <legend className="sr-only">
        {t('startCompetition.jumper', { number })}
      </legend>
      <div className={FORM_COLUMNS}>
        <NumberField
          registration={register(`guests.${index}.number`, {
            valueAsNumber: true,
            deps: GUEST_NUMBERS,
          })}
          hideLabel
          invalid={numberError !== undefined}
          describedBy={numberErrorId}
        />
        <NameField
          name="firstName"
          registration={register(`guests.${index}.firstName`)}
          hideLabel
          invalid={firstNameInvalid}
          describedBy={nameErrorId}
        />
        <NameField
          name="lastName"
          registration={register(`guests.${index}.lastName`)}
          hideLabel
          invalid={lastNameInvalid}
          describedBy={nameErrorId}
        />
        <CountryField
          registration={register(`guests.${index}.country`)}
          hideLabel
        />
        <Button
          type="button"
          variant="icon"
          aria-label={t('startCompetition.removeJumper', { number })}
          onClick={(event) => isFirstClick(event) && onRemove(index)}
        >
          <Cross />
        </Button>
      </div>
      <GuestErrors
        numberError={numberError}
        numberErrorId={numberErrorId}
        nameErrorId={firstNameInvalid || lastNameInvalid ? nameErrorId : null}
      />
    </fieldset>
  )
}

type GuestErrorsProps = {
  numberError: string | undefined
  numberErrorId: string
  nameErrorId: string | null
}

function GuestErrors({
  numberError,
  numberErrorId,
  nameErrorId,
}: GuestErrorsProps) {
  const { t } = useTranslation()
  if (numberError === undefined && !nameErrorId) {
    return null
  }
  return (
    <div className="mt-2.5 flex gap-6">
      {numberError !== undefined && (
        <FormError id={numberErrorId}>
          {numberError === NUMBER_TAKEN
            ? t('startCompetition.numberTaken')
            : t('ownJumper.numberNeeded')}
        </FormError>
      )}
      {nameErrorId && (
        <FormError id={nameErrorId}>
          {t('startCompetition.nameNeeded')}
        </FormError>
      )}
    </div>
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
