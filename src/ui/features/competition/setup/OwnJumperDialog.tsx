import { useId } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useTranslation } from 'react-i18next'
import { numberedJumperSchema } from '@/competition/numberedJumper.ts'
import type { NumberedJumper } from '@/content/competition.ts'
import { LanguageButton } from '@/ui/i18n/LanguageButton.tsx'
import { Button } from '@/ui/shared/components/Button.tsx'
import { GameDialog } from '@/ui/shared/components/GameDialog.tsx'
import {
  CountryField,
  FormError,
  NameField,
  NumberField,
} from './FormFields.tsx'
import { ignoreHeldEnter } from './ignoreHeldEnter.ts'

type OwnJumperDialogProps = {
  jumper: NumberedJumper
  isCovered: boolean
  onSave: (jumper: NumberedJumper) => void
  onClose: () => void
}

export function OwnJumperDialog({
  jumper,
  isCovered,
  onSave,
  onClose,
}: OwnJumperDialogProps) {
  const { t } = useTranslation()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<NumberedJumper>({
    resolver: zodResolver(numberedJumperSchema),
    defaultValues: jumper,
  })
  const numberErrorId = useId()
  const nameErrorId = useId()
  const numberInvalid = Boolean(errors.number)
  const firstNameInvalid = Boolean(errors.firstName)
  const lastNameInvalid = Boolean(errors.lastName)
  const nameInvalid = firstNameInvalid || lastNameInvalid

  return (
    <GameDialog
      title={t('ownJumper.title')}
      isCovered={isCovered}
      onClose={onClose}
      className="w-195"
    >
      <form
        noValidate
        onSubmit={(event) => void handleSubmit(onSave)(event)}
        onKeyDown={ignoreHeldEnter}
      >
        <div className="grid grid-cols-[4.5rem_repeat(3,minmax(0,1fr))] items-end gap-3">
          <NumberField
            registration={register('number', { valueAsNumber: true })}
            invalid={numberInvalid}
            describedBy={numberErrorId}
          />
          <NameField
            name="firstName"
            registration={register('firstName')}
            invalid={firstNameInvalid}
            describedBy={nameErrorId}
          />
          <NameField
            name="lastName"
            registration={register('lastName')}
            invalid={lastNameInvalid}
            describedBy={nameErrorId}
          />
          <CountryField registration={register('country')} />
        </div>
        <OwnJumperErrors
          numberErrorId={numberInvalid ? numberErrorId : null}
          nameErrorId={nameInvalid ? nameErrorId : null}
        />
        <div className="mt-5 flex justify-end">
          <Button type="submit" className="h-12 w-47.5">
            {t('ownJumper.confirm')}
          </Button>
        </div>
      </form>
      <LanguageButton className="top-3 right-7 h-11" />
    </GameDialog>
  )
}

type OwnJumperErrorsProps = {
  numberErrorId: string | null
  nameErrorId: string | null
}

function OwnJumperErrors({ numberErrorId, nameErrorId }: OwnJumperErrorsProps) {
  const { t } = useTranslation()

  return (
    <div className="mt-2.5 flex h-6 gap-6">
      {numberErrorId && (
        <FormError id={numberErrorId}>{t('ownJumper.numberNeeded')}</FormError>
      )}
      {nameErrorId && (
        <FormError id={nameErrorId}>
          {t('startCompetition.nameNeeded')}
        </FormError>
      )}
    </div>
  )
}
