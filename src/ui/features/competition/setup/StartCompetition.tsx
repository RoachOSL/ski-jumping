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
  competitionChoicesSchema,
  FEWEST_RIVALS,
  mostRivalsFor,
  ROUND_COUNTS,
  type CompetitionChoices,
} from '@/competition/competitionChoices.ts'
import { Button } from '@/ui/shared/components/Button.tsx'
import { GameDialog } from '@/ui/shared/components/GameDialog.tsx'
import { OptionSwitch } from '@/ui/shared/components/OptionSwitch.tsx'
import { FORM_COLUMNS, SliderField } from './FormFields.tsx'
import { ignoreHeldEnter } from './ignoreHeldEnter.ts'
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
    getValues,
    setValue,
    handleSubmit,
    formState: { errors },
  } = useForm<CompetitionChoices>({
    resolver: zodResolver(competitionChoicesSchema),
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
        <JumperList
          control={control}
          register={register}
          errors={errors}
          onAdd={makeRoomFor}
        />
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
  const jumpers = useWatch({ control, name: 'jumpers' })
  const rivalCount = useWatch({ control, name: 'rivalCount' })
  return (
    <div className={FORM_COLUMNS}>
      <div className="col-span-2">
        <SliderField
          name="rivalCount"
          registration={register('rivalCount', { valueAsNumber: true })}
          min={FEWEST_RIVALS}
          max={mostRivalsFor(jumpers.length)}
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
    <div className="grid gap-1.5 text-lg/tight font-semibold text-muted-foreground">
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
