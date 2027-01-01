import type { KeyboardEvent } from 'react'
import { useForm, type UseFormRegister } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import {
  competitionChoicesSchema,
  RIVAL_COUNTS,
  ROUND_COUNTS,
  type CompetitionChoices,
} from '@/competition/competitionChoices.ts'
import { Button } from '@/ui/shared/components/Button.tsx'
import { GameDialog } from '@/ui/shared/components/GameDialog.tsx'
import { FORM_COLUMNS, SelectField } from './FormFields.tsx'
import { JumperList } from './JumperList.tsx'

type StartCompetitionProps = {
  choices: CompetitionChoices
  isCovered: boolean
  onStart: (choices: CompetitionChoices) => void
  onCancel: () => void
}

export function StartCompetition({
  choices,
  isCovered,
  onStart,
  onCancel,
}: StartCompetitionProps) {
  const { t } = useTranslation()
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CompetitionChoices>({
    resolver: zodResolver(competitionChoicesSchema),
    defaultValues: choices,
  })

  return (
    <GameDialog
      title={t('startCompetition.title')}
      isCovered={isCovered}
      onClose={onCancel}
      className="mt-37.5 w-210"
    >
      <form
        noValidate
        onSubmit={(event) => void handleSubmit(onStart)(event)}
        onKeyDown={ignoreHeldEnter}
        className="grid gap-6"
      >
        <CountFields register={register} />
        <JumperList control={control} register={register} errors={errors} />
        <div className="mt-1 flex justify-end gap-3">
          <Button
            variant="secondary"
            className="h-12 w-47.5"
            onClick={onCancel}
          >
            {t('startCompetition.cancel')}
          </Button>
          <Button type="submit" className="h-12 w-47.5">
            {t('startCompetition.confirm')}
          </Button>
        </div>
      </form>
    </GameDialog>
  )
}

type CountFieldsProps = { register: UseFormRegister<CompetitionChoices> }

function CountFields({ register }: CountFieldsProps) {
  return (
    <div className={FORM_COLUMNS}>
      <SelectField
        name="rivalCount"
        registration={register('rivalCount', { valueAsNumber: true })}
      >
        <CountOptions counts={RIVAL_COUNTS} />
      </SelectField>
      <SelectField
        name="roundCount"
        registration={register('roundCount', { valueAsNumber: true })}
      >
        <CountOptions counts={ROUND_COUNTS} />
      </SelectField>
    </div>
  )
}

function CountOptions({ counts }: { counts: readonly number[] }) {
  return counts.map((count) => (
    <option key={count} value={count}>
      {count}
    </option>
  ))
}

function ignoreHeldEnter(event: KeyboardEvent) {
  if (event.repeat && event.key === 'Enter') {
    event.preventDefault()
  }
}
