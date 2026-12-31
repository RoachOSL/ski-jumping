import { Trans, useTranslation } from 'react-i18next'
import type { Athlete } from '@/content/competition.ts'
import type { JumpResult } from '@/simulation/jump/jump.ts'
import type { JumpScore } from '@/competition/scoreJump.ts'
import { Country } from './Country.tsx'
import { createOneDecimalFormat } from '@/ui/shared/oneDecimalFormat.ts'

const LONGEST_LARGE_NAME = 14

export type Placing = { place: number; athleteCount: number }

type CompetitionBarProps = {
  athlete: Athlete
  result: Pick<JumpResult, 'distance' | 'landingStyle'>
  score: JumpScore
  placing: Placing | null
  isRecord: boolean
}

export function CompetitionBar({
  athlete,
  result,
  score,
  placing,
  isRecord,
}: CompetitionBarProps) {
  const { t } = useTranslation()
  const hasFall = result.landingStyle === 'fall'
  const hasTags = hasFall || isRecord

  return (
    <div className="absolute right-108 bottom-6 left-67 grid gap-1">
      {hasTags && (
        <div className="flex gap-1">
          {hasFall && <Tag text={t('result.landing.fall')} />}
          {isRecord && <Tag text={t('result.record')} />}
        </div>
      )}
      <JumperRow athlete={athlete} result={result} placing={placing} />
      <PointsRow score={score} />
    </div>
  )
}

function Tag({ text }: { text: string }) {
  return (
    <p className="m-0 bg-primary px-4 py-1.5 text-[1.1875rem] font-bold text-primary-foreground">
      {text}
    </p>
  )
}

function JumperRow({
  athlete,
  result,
  placing,
}: Pick<CompetitionBarProps, 'athlete' | 'result' | 'placing'>) {
  const { t, i18n } = useTranslation()
  const format = createOneDecimalFormat(i18n.language)
  const nameSize =
    athlete.name.length > LONGEST_LARGE_NAME
      ? 'text-[1.625rem]/tight'
      : 'text-[2.625rem]/tight'
  const columns =
    placing === null
      ? 'grid-cols-[1fr_9rem_16.5rem]'
      : 'grid-cols-[6.25rem_1fr_9rem_16.5rem]'

  return (
    <div className={`grid h-25 backdrop-blur-[7px] ${columns}`}>
      {placing && <PlaceCell {...placing} />}
      <div
        className={`flex min-w-0 items-center bg-result-name px-7.5 font-extrabold ${nameSize}`}
      >
        <span className="line-clamp-2 min-w-0 wrap-anywhere">
          {athlete.name}
        </span>
      </div>
      <div className="flex items-center justify-center bg-result-country text-[1.625rem] font-bold">
        <Country code={athlete.country} size="large" />
      </div>
      <div className="flex items-center justify-center bg-result-length text-[4rem]/none font-extrabold italic tabular-nums whitespace-nowrap">
        <span>
          <Trans
            t={t}
            i18nKey="competitionResult.length"
            values={{ metres: format.format(result.distance) }}
            components={{ unit: <span className="text-[2rem]" /> }}
          />
        </span>
      </div>
    </div>
  )
}

function PlaceCell({ place, athleteCount }: Placing) {
  const { t } = useTranslation()
  return (
    <div className="bg-primary text-primary-foreground">
      <p className="sr-only">
        {t('competitionResult.place', { place, athleteCount })}
      </p>
      <div
        aria-hidden="true"
        className="flex h-full flex-col items-center justify-center text-base/tight font-semibold tabular-nums"
      >
        <span>{t('standings.place')}</span>
        <span className="text-[2.75rem]/none font-extrabold italic">
          {place}
        </span>
        <span>{t('competitionResult.athleteCount', { athleteCount })}</span>
      </div>
    </div>
  )
}

function PointsRow({ score }: { score: JumpScore }) {
  const { t, i18n } = useTranslation()
  const format = createOneDecimalFormat(i18n.language)
  const signedFormat = createOneDecimalFormat(i18n.language, {
    signDisplay: 'exceptZero',
  })

  return (
    <dl className="m-0 grid h-19 grid-cols-4 bg-result-points backdrop-blur-[7px]">
      <PointsCell
        label={t('competitionResult.distance')}
        value={format.format(score.distancePoints)}
      />
      <PointsCell
        label={t('competitionResult.marks')}
        value={format.format(score.judgesPoints)}
        hasBorder
      />
      <PointsCell
        label={t('competitionResult.wind')}
        value={signedFormat.format(score.windPoints)}
        hasBorder
      />
      <PointsCell
        label={t('competitionResult.points')}
        value={format.format(score.total)}
        hasBorder
        isTotal
      />
    </dl>
  )
}

type PointsCellProps = {
  label: string
  value: string
  hasBorder?: boolean
  isTotal?: boolean
}

function PointsCell({
  label,
  value,
  hasBorder = false,
  isTotal = false,
}: PointsCellProps) {
  const border = hasBorder ? 'border-l border-foreground/25' : ''
  const background = isTotal ? 'bg-result-total' : ''
  const labelColor = isTotal ? 'text-foreground' : 'text-muted-foreground'
  const valueSize = isTotal
    ? 'text-[2.625rem]/none font-extrabold italic'
    : 'text-2xl font-bold'

  return (
    <div
      className={`flex items-center justify-between gap-2.5 px-6.5 ${border} ${background}`}
    >
      <dt className={`text-lg ${labelColor}`}>{label}</dt>
      <dd className={`m-0 tabular-nums ${valueSize}`}>{value}</dd>
    </div>
  )
}
