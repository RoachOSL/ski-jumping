import { useEffect, useRef, type KeyboardEvent, type SubmitEvent } from 'react'
import { useTranslation } from 'react-i18next'
import {
  readChoices,
  RIVAL_COUNTS,
  ROUND_COUNTS,
  type CompetitionChoices,
} from '@/competition/competitionChoices.ts'
import { Button } from '@/ui/shared/Button.tsx'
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
  choices: { jumpers, rivalCount, roundCount },
  isCovered,
  onStart,
  onCancel,
}: StartCompetitionProps) {
  const { t } = useTranslation()
  const dialogRef = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (isCovered) {
      dialogRef.current?.close()
    } else {
      dialogRef.current?.showModal()
    }
  }, [isCovered])

  function cancelUnlessCovered() {
    if (!isCovered) {
      onCancel()
    }
  }

  function start(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    onStart(choicesOf(event.currentTarget))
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
        onSubmit={start}
        onKeyDown={ignoreHeldKey}
        className="mt-6 grid grid-cols-2 gap-x-4 gap-y-5"
      >
        <JumperList jumpers={jumpers} />
        <SelectField name="rivalCount" defaultValue={rivalCount}>
          <CountOptions counts={RIVAL_COUNTS} />
        </SelectField>
        <SelectField name="roundCount" defaultValue={roundCount}>
          <CountOptions counts={ROUND_COUNTS} />
        </SelectField>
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

function choicesOf(form: HTMLFormElement): CompetitionChoices {
  const fields = new FormData(form)
  const firstNames = fields.getAll('firstName')
  const lastNames = fields.getAll('lastName')
  const countries = fields.getAll('country')
  const jumpers = firstNames.map((firstName, index) => ({
    firstName,
    lastName: lastNames[index],
    country: countries[index],
  }))
  return readChoices({
    jumpers,
    rivalCount: Number(fields.get('rivalCount')),
    roundCount: Number(fields.get('roundCount')),
  })
}

function CountOptions({ counts }: { counts: readonly number[] }) {
  return counts.map((count) => (
    <option key={count} value={count}>
      {count}
    </option>
  ))
}

function ignoreHeldKey(event: KeyboardEvent) {
  if (event.repeat && event.key === 'Enter') {
    event.preventDefault()
  }
}
