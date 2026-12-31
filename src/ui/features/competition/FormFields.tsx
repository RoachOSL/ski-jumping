import type { ComponentProps, ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import {
  LONGEST_NAME,
  type ChoiceField,
} from '@/competition/competitionChoices.ts'

const NOT_BLANK = String.raw`.*\S.*`

const FIELD =
  'h-12 w-full border border-muted-foreground bg-white px-3 text-lg text-foreground [font-family:inherit] focus-visible:outline-3 focus-visible:outline-ring'

type NameFieldProps = {
  name: ChoiceField
  defaultValue: string
  hideLabel?: boolean
}

export function NameField({
  name,
  defaultValue,
  hideLabel = false,
}: NameFieldProps) {
  const { t } = useTranslation()
  return (
    <Field label={t(`startCompetition.${name}`)} hideLabel={hideLabel}>
      <input
        name={name}
        defaultValue={defaultValue}
        required
        pattern={NOT_BLANK}
        maxLength={LONGEST_NAME}
        autoComplete="off"
        spellCheck={false}
        onFocus={(event) => event.currentTarget.select()}
        onInput={(event) => event.currentTarget.setCustomValidity('')}
        onInvalid={(event) =>
          event.currentTarget.setCustomValidity(
            t('startCompetition.nameNeeded'),
          )
        }
        className={FIELD}
      />
    </Field>
  )
}

type SelectFieldProps = Pick<
  ComponentProps<'select'>,
  'defaultValue' | 'children'
> & { name: ChoiceField; hideLabel?: boolean }

export function SelectField({
  name,
  hideLabel = false,
  ...props
}: SelectFieldProps) {
  const { t } = useTranslation()
  return (
    <Field label={t(`startCompetition.${name}`)} hideLabel={hideLabel}>
      <select {...props} name={name} className={FIELD} />
    </Field>
  )
}

type FieldProps = { label: string; hideLabel?: boolean; children: ReactNode }

function Field({ label, hideLabel = false, children }: FieldProps) {
  return (
    <label className="grid gap-1.5 text-lg font-semibold">
      <span className={hideLabel ? 'sr-only' : ''}>{label}</span>
      {children}
    </label>
  )
}
