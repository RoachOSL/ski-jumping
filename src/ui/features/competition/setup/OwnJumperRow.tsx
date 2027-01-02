import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { NumberedJumper } from '@/content/competition.ts'
import { cn } from '@/ui/shared/utils/cn.ts'
import { FIELD_STYLE, FORM_COLUMNS } from './FormFields.tsx'

type OwnJumperRowProps = { ownJumper: NumberedJumper }

export function OwnJumperRow({ ownJumper }: OwnJumperRowProps) {
  const { t } = useTranslation()
  const { number, firstName, lastName, country } = ownJumper
  return (
    <dl className={cn(FORM_COLUMNS, 'm-0')}>
      <OwnValue label={t('ownJumper.number')}>{number}</OwnValue>
      <OwnValue label={t('startCompetition.firstName')}>{firstName}</OwnValue>
      <OwnValue label={t('startCompetition.lastName')}>{lastName}</OwnValue>
      <OwnValue label={t('startCompetition.country')}>
        {t(`country.${country}`)}
      </OwnValue>
    </dl>
  )
}

type OwnValueProps = { label: string; children: ReactNode }

function OwnValue({ label, children }: OwnValueProps) {
  return (
    <div className={cn(FIELD_STYLE, 'min-w-0')}>
      <dt>{label}</dt>
      <dd className="m-0 h-12 truncate text-xl/12 text-foreground">
        {children}
      </dd>
    </div>
  )
}
