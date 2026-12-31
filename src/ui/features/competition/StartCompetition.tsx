import {
  useEffect,
  useRef,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  type SubmitEvent,
} from 'react'
import { useTranslation } from 'react-i18next'
import {
  LONGEST_NAME,
  readChoices,
  RIVAL_COUNTS,
  ROUND_COUNTS,
  type ChoiceField,
  type CompetitionChoices,
} from '@/competition/competitionChoices.ts'
import { COUNTRIES, DEFAULT_JUMPER } from '@/content/competition.ts'
import { Button } from '@/ui/shared/Button.tsx'

const TITLE_ID = 'start-competition-title'
const NOT_BLANK = String.raw`.*\S.*`
const FIELD =
  'h-12 w-full border border-muted-foreground bg-white px-3 text-lg text-foreground [font-family:inherit] focus-visible:outline-3 focus-visible:outline-ring'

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
  const jumper = jumpers[0] ?? DEFAULT_JUMPER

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
    const fields = Object.fromEntries(new FormData(event.currentTarget))
    onStart(
      readChoices({
        jumpers: [
          {
            firstName: fields.firstName,
            lastName: fields.lastName,
            country: fields.country,
          },
        ],
        rivalCount: Number(fields.rivalCount),
        roundCount: Number(fields.roundCount),
      }),
    )
  }

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={TITLE_ID}
      onClose={cancelUnlessCovered}
      className="m-auto w-160 border-0 bg-background p-8 text-foreground backdrop:bg-overlay"
    >
      <h2 id={TITLE_ID} className="m-0 text-2xl font-extrabold">
        {t('startCompetition.title')}
      </h2>
      <form
        onSubmit={start}
        onKeyDown={ignoreHeldKey}
        className="mt-6 grid grid-cols-2 gap-x-4 gap-y-5"
      >
        <NameField name="firstName" defaultValue={jumper.firstName} />
        <NameField name="lastName" defaultValue={jumper.lastName} />
        <SelectField name="country" defaultValue={jumper.country} isWide>
          {COUNTRIES.map((country) => (
            <option key={country} value={country}>
              {t(`country.${country}`)}
            </option>
          ))}
        </SelectField>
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

function NameField({
  name,
  defaultValue,
}: {
  name: ChoiceField
  defaultValue: string
}) {
  const { t } = useTranslation()
  return (
    <Field label={t(`startCompetition.${name}`)}>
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
> & { name: ChoiceField; isWide?: boolean }

function SelectField({ name, isWide = false, ...props }: SelectFieldProps) {
  const { t } = useTranslation()
  return (
    <Field label={t(`startCompetition.${name}`)} isWide={isWide}>
      <select {...props} name={name} className={FIELD} />
    </Field>
  )
}

type FieldProps = { label: string; isWide?: boolean; children: ReactNode }

function Field({ label, isWide = false, children }: FieldProps) {
  return (
    <label
      className={`grid gap-1.5 text-lg font-semibold ${isWide ? 'col-span-2' : ''}`}
    >
      {label}
      {children}
    </label>
  )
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
