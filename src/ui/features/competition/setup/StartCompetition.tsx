import { useEffect, useRef, type KeyboardEvent } from 'react'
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
import { SelectField } from './FormFields.tsx'
import { JumperList } from './JumperList.tsx'

const TITLE_ID = 'start-competition-title'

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
  const dialogRef = useRef<HTMLDialogElement>(null)
  const {
    control,
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CompetitionChoices>({
    resolver: zodResolver(competitionChoicesSchema),
    defaultValues: choices,
  })

  useEffect(() => {
    if (isCovered) {
      dialogRef.current?.close()
    } else {
      dialogRef.current?.showModal()
    }
  }, [isCovered])

  function cancelUnlessCovered() {
    const isShownAgain = dialogRef.current?.open === true
    if (!isCovered && !isShownAgain) {
      onCancel()
    }
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={TITLE_ID}
      onClose={cancelUnlessCovered}
      className="m-auto w-200 border-0 bg-background p-8 text-foreground backdrop:bg-overlay"
    >
      <h2 id={TITLE_ID} className="m-0 text-2xl font-extrabold">
        {t('startCompetition.title')}
      </h2>
      <form
        noValidate
        onSubmit={(event) => void handleSubmit(onStart)(event)}
        onKeyDown={ignoreHeldEnter}
        className="mt-6 grid grid-cols-2 gap-x-4 gap-y-5"
      >
        <JumperList control={control} register={register} errors={errors} />
        <CountFields register={register} />
        <Button
          variant="secondary"
          className="mt-3 h-12"
          onClick={() => dialogRef.current?.close()}
        >
          {t('startCompetition.cancel')}
        </Button>
        <Button type="submit" className="mt-3 h-12">
          {t('startCompetition.confirm')}
        </Button>
      </form>
    </dialog>
  )
}

type CountFieldsProps = { register: UseFormRegister<CompetitionChoices> }

function CountFields({ register }: CountFieldsProps) {
  return (
    <>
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
    </>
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
