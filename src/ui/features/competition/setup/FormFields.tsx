import type { ReactNode } from 'react'
import type { UseFormRegisterReturn } from 'react-hook-form'
import { useTranslation } from 'react-i18next'
import {
  LONGEST_NAME,
  type ChoiceField,
} from '@/competition/competitionChoices.ts'
import { Select } from '@/ui/shared/components/Select.tsx'
import { cn } from '@/ui/shared/utils/cn.ts'

export const FORM_COLUMNS =
  'grid grid-cols-[repeat(3,minmax(0,1fr))_3rem] items-end gap-x-3'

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
        className="form-field"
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

type FieldProps = { label: string; hideLabel?: boolean; children: ReactNode }

function Field({ label, hideLabel = false, children }: FieldProps) {
  return (
    <label className="grid gap-1.5 text-lg/tight font-semibold text-muted-foreground">
      <span className={cn(hideLabel && 'sr-only')}>{label}</span>
      {children}
    </label>
  )
}
