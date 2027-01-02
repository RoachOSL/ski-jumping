import {
  useController,
  useForm,
  useWatch,
  type Control,
  type UseFormRegister,
} from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import {
  choicesSchemaFor,
  FEWEST_RIVALS,
  mostRivalsFor,
  peopleCountWith,
  ROUND_COUNTS,
  type CompetitionChoices,
} from '@/competition/competitionChoices.ts'
import type { NumberedJumper } from '@/content/competition.ts'
import { Button } from '@/ui/shared/components/Button.tsx'
import { GameDialog } from '@/ui/shared/components/GameDialog.tsx'
import { OptionSwitch } from '@/ui/shared/components/OptionSwitch.tsx'
import { FIELD_STYLE, FORM_COLUMNS, SliderField } from './FormFields.tsx'
import { GuestList } from './GuestList.tsx'
import { ignoreHeldEnter } from './ignoreHeldEnter.ts'
import { OwnJumperRow } from './OwnJumperRow.tsx'

type StartCompetitionProps = {
  choices: CompetitionChoices
  ownJumper: NumberedJumper
  isCovered: boolean
  onStart: (choices: CompetitionChoices) => void
  onCancel: () => void
}

export function StartCompetition({
  choices,
  ownJumper,
  isCovered,
  onStart,
  onCancel,
}: StartCompetitionProps) {
  const { t } = useTranslation()
  const {
    control,
    register,
    getValues,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm<CompetitionChoices>({
    resolver: zodResolver(choicesSchemaFor(ownJumper.number)),
    defaultValues: choices,
  })

  function makeRoomFor(jumperCount: number) {
    const mostRivals = mostRivalsFor(jumperCount)
    if (getValues('rivalCount') > mostRivals) {
      setValue('rivalCount', mostRivals)
    }
  }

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
        <CountFields control={control} register={register} />
        <div className="grid gap-3">
          <OwnJumperRow ownJumper={ownJumper} />
          <GuestList
            ownNumber={ownJumper.number}
            control={control}
            register={register}
            getValues={getValues}
            errors={errors}
            onAdd={makeRoomFor}
          />
        </div>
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

type CountFieldsProps = {
  control: Control<CompetitionChoices>
  register: UseFormRegister<CompetitionChoices>
}

function CountFields({ control, register }: CountFieldsProps) {
  const guests = useWatch({ control, name: 'guests' })
  const rivalCount = useWatch({ control, name: 'rivalCount' })
  return (
    <div className={FORM_COLUMNS}>
      <div className="col-span-3">
        <SliderField
          name="rivalCount"
          registration={register('rivalCount', { valueAsNumber: true })}
          min={FEWEST_RIVALS}
          max={mostRivalsFor(peopleCountWith(guests.length))}
          shownValue={rivalCount}
        />
      </div>
      <RoundSwitch control={control} />
    </div>
  )
}

function RoundSwitch({ control }: Pick<CountFieldsProps, 'control'>) {
  const { t } = useTranslation()
  const { field } = useController({ control, name: 'roundCount' })
  const label = t('startCompetition.roundCount')
  return (
    <div className={FIELD_STYLE}>
      <span aria-hidden="true">{label}</span>
      <OptionSwitch
        label={label}
        options={ROUND_COUNTS}
        value={field.value}
        textOf={String}
        onChange={field.onChange}
        className="h-12 text-xl"
      />
    </div>
  )
}
