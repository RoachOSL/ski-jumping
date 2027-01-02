import type { ReactNode } from 'react'
import type { UseFormRegisterReturn } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import type { ChoiceField } from '@/competition/competitionChoices.ts'
import { LONGEST_NAME } from '@/competition/numberedJumper.ts'
import { COUNTRIES } from '@/content/competition.ts'
import { Select } from '@/ui/shared/components/Select.tsx'
import { Slider } from '@/ui/shared/components/Slider.tsx'
import { cn } from '@/ui/shared/utils/cn.ts'

export const FORM_COLUMNS =
  'grid grid-cols-[4.5rem_repeat(3,minmax(0,1fr))_3rem] items-end gap-x-3'

export const FIELD_STYLE =
  'grid gap-1.5 text-lg/tight font-semibold text-muted-foreground'

type NameFieldProps = {
  name: ChoiceField
  registration: UseFormRegisterReturn
  hideLabel?: boolean
  invalid?: boolean
  describedBy?: string
}

export function NameField({
  name,
  registration,
  hideLabel = false,
  invalid = false,
  describedBy,
}: NameFieldProps) {
  const { t } = useTranslation()
  return (
    <Field label={t(`startCompetition.${name}`)} hideLabel={hideLabel}>
      <TextInput
        registration={registration}
        maxLength={LONGEST_NAME}
        invalid={invalid}
        describedBy={describedBy}
      />
    </Field>
  )
}

type NumberFieldProps = {
  registration: UseFormRegisterReturn
  hideLabel?: boolean
  invalid?: boolean
  describedBy?: string
}

export function NumberField({
  registration,
  hideLabel = false,
  invalid = false,
  describedBy,
}: NumberFieldProps) {
  const { t } = useTranslation()
  return (
    <Field label={t('ownJumper.number')} hideLabel={hideLabel}>
      <TextInput
        registration={registration}
        maxLength={2}
        inputMode="numeric"
        invalid={invalid}
        describedBy={describedBy}
      />
    </Field>
  )
}

type SelectFieldProps = {
  name: ChoiceField
  registration: UseFormRegisterReturn
  hideLabel?: boolean
  children: ReactNode
}

export function SelectField({
  name,
  registration,
  hideLabel = false,
  children,
}: SelectFieldProps) {
  const { t } = useTranslation()
  return (
    <Field label={t(`startCompetition.${name}`)} hideLabel={hideLabel}>
      <Select {...registration}>{children}</Select>
    </Field>
  )
}

type SliderFieldProps = {
  name: ChoiceField
  registration: UseFormRegisterReturn
  min: number
  max: number
  shownValue: number
}

export function SliderField({
  name,
  registration,
  ...range
}: SliderFieldProps) {
  const { t } = useTranslation()
  return (
    <Field label={t(`startCompetition.${name}`)}>
      <Slider {...registration} {...range} />
    </Field>
  )
}

type CountryFieldProps = {
  registration: UseFormRegisterReturn
  hideLabel?: boolean
}

export function CountryField({
  registration,
  hideLabel = false,
}: CountryFieldProps) {
  const { t } = useTranslation()
  return (
    <SelectField
      name="country"
      registration={registration}
      hideLabel={hideLabel}
    >
      {COUNTRIES.map((country) => (
        <option key={country} value={country}>
          {t(`country.${country}`)}
        </option>
      ))}
    </SelectField>
  )
}

type FormErrorProps = { id: string; children: ReactNode }

export function FormError({ id, children }: FormErrorProps) {
  return (
    <p id={id} role="alert" className="m-0 text-xl/6 font-bold text-error">
      {children}
    </p>
  )
}

type TextInputProps = {
  registration: UseFormRegisterReturn
  maxLength: number
  inputMode?: 'numeric'
  invalid?: boolean
  describedBy?: string
}

function TextInput({
  registration,
  maxLength,
  inputMode,
  invalid = false,
  describedBy,
}: TextInputProps) {
  return (
    <input
      {...registration}
      inputMode={inputMode}
      maxLength={maxLength}
      autoComplete="off"
      spellCheck={false}
      aria-invalid={invalid || undefined}
      aria-describedby={invalid ? describedBy : undefined}
      onFocus={(event) => event.currentTarget.select()}
      className="form-field"
    />
  )
}

type FieldProps = { label: string; hideLabel?: boolean; children: ReactNode }

function Field({ label, hideLabel = false, children }: FieldProps) {
  return (
    <label className={FIELD_STYLE}>
      <span className={cn(hideLabel && 'sr-only')}>{label}</span>
      {children}
    </label>
  )
}
