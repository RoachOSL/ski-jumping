import { Trans, useTranslation } from 'react-i18next'
import { PLAYER } from '../content/competition.ts'
import type { JumpResult } from '../simulation/jump.ts'
import type { CompetitionScore } from './competitionScore.ts'
import { Country } from './Country.tsx'
import { createOneDecimalFormat } from './oneDecimalFormat.ts'

const TITLE_ID = 'result-title'
const NO_WIND_POINTS = '–'

type CompetitionBarProps = {
  result: Pick<JumpResult, 'distance' | 'landingStyle'>
  score: CompetitionScore
  isRecord: boolean
}

export function CompetitionBar({
  result,
  score,
  isRecord,
}: CompetitionBarProps) {
  const { t } = useTranslation()
  const hasFall = result.landingStyle === 'fall'
  const hasTags = hasFall || isRecord

  return (
    <section
      aria-labelledby={TITLE_ID}
      className="absolute bottom-6 left-6 grid w-[78.375rem] gap-1"
    >
      <h2 id={TITLE_ID} className="sr-only">
        {t('result.title')}
      </h2>
      {hasTags && (
        <div className="flex gap-1">
          {hasFall && <Tag text={t('result.landing.fall')} />}
          {isRecord && <Tag text={t('result.record')} />}
        </div>
      )}
      <UpperRow result={result} place={score.place} />
      <LowerRow score={score} />
    </section>
  )
}

function Tag({ text }: { text: string }) {
  return (
    <p className="m-0 bg-primary px-4 py-1.5 text-[1.1875rem] font-bold text-primary-foreground">
      {text}
    </p>
  )
}

function UpperRow({
  result,
  place,
}: {
  result: CompetitionBarProps['result']
  place: number
}) {
  const { t, i18n } = useTranslation()
  const format = createOneDecimalFormat(i18n.language)

  return (
    <div className="grid h-25 grid-cols-[6.25rem_1fr_10rem_20.625rem] backdrop-blur-[7px]">
      <div className="flex items-center justify-center bg-primary text-[3.25rem]/none font-extrabold italic tabular-nums text-primary-foreground">
        <span aria-hidden="true">{place}</span>
        <span className="sr-only">
          {t('competitionResult.place', { place })}
        </span>
      </div>
      <div className="flex min-w-0 items-center bg-result-name px-7.5 text-[2.625rem]/tight font-extrabold">
        <span className="truncate">{PLAYER.name}</span>
      </div>
      <div className="flex items-center justify-center bg-result-country text-[1.625rem] font-bold">
        <Country code={PLAYER.country} size="large" />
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

function LowerRow({ score }: { score: CompetitionScore }) {
  const { t, i18n } = useTranslation()
  const format = createOneDecimalFormat(i18n.language)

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
        value={NO_WIND_POINTS}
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
