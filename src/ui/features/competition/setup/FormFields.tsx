import type { ReactNode } from 'react'
import type { UseFormRegisterReturn } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import {
  LONGEST_NAME,
  type ChoiceField,
} from '@/competition/competitionChoices.ts'
import { cn } from '@/ui/shared/utils/cn.ts'

const FIELD =
  'h-12 w-full border border-muted-foreground bg-white px-3 text-lg text-foreground [font-family:inherit] focus-visible:outline-3 focus-visible:outline-ring'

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
      <input
        {...registration}
        maxLength={LONGEST_NAME}
        autoComplete="off"
        spellCheck={false}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? describedBy : undefined}
        onFocus={(event) => event.currentTarget.select()}
        className={FIELD}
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
      <select {...registration} className={FIELD}>
        {children}
      </select>
    </Field>
  )
}

type FieldProps = { label: string; hideLabel?: boolean; children: ReactNode }

function Field({ label, hideLabel = false, children }: FieldProps) {
  return (
    <label className="grid gap-1.5 text-lg font-semibold">
      <span className={cn(hideLabel && 'sr-only')}>{label}</span>
      {children}
    </label>
  )
}
