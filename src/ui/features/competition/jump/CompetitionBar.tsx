import { Trans, useTranslation } from 'react-i18next'
import type { Athlete } from '@/content/competition.ts'
import type { JumpResult } from '@/simulation/jump/jump.ts'
import type { JumpScore } from '@/competition/scoreJump.ts'
import { Panel } from '@/ui/shared/components/Panel.tsx'
import { cn } from '@/ui/shared/utils/cn.ts'
import { createOneDecimalFormat } from '@/ui/shared/utils/oneDecimalFormat.ts'
import { JumperCells, ValueCell } from './BarCells.tsx'

export type CompetitionBarProps = {
  athlete: Athlete
  number: number
  result: Pick<JumpResult, 'distance' | 'landingStyle'>
  score: JumpScore
  place: number | null
  isRecord: boolean
  isWatched: boolean
}

export function CompetitionBar({
  score,
  isRecord,
  isWatched,
  ...jump
}: CompetitionBarProps) {
  const { t } = useTranslation()
  const hasFall = jump.result.landingStyle === 'fall'

  return (
    <div className="absolute bottom-6 left-67 grid w-225 gap-1">
      {(hasFall || isRecord) && (
        <div className={cn('flex gap-2', isWatched && 'ml-41')}>
          {hasFall && <Tag text={t('result.landing.fall')} />}
          {isRecord && <Tag text={t('result.record')} />}
        </div>
      )}
      <JumperRow {...jump} />
      <PointsRow score={score} />
    </div>
  )
}

function Tag({ text }: { text: string }) {
  return (
    <Panel
      as="div"
      className="flex h-10 items-center px-4 text-xl font-bold whitespace-nowrap"
    >
      {text}
    </Panel>
  )
}

function JumperRow({
  athlete,
  number,
  result,
  place,
}: Pick<CompetitionBarProps, 'athlete' | 'number' | 'result' | 'place'>) {
  const { t, i18n } = useTranslation()
  const format = createOneDecimalFormat(i18n.language)

  return (
    <Panel
      as="div"
      surface="title"
      className="grid h-25 grid-cols-[6.25rem_1fr_9rem_15.625rem_6.875rem]"
    >
      <JumperCells number={number} athlete={athlete} size="large" />
      <div className="flex items-center justify-center border-l border-border bg-value text-[4rem]/none font-extrabold tabular-nums whitespace-nowrap">
        <span>
          <Trans
            t={t}
            i18nKey="competitionResult.length"
            values={{ metres: format.format(result.distance) }}
            components={{ unit: <span className="text-[1.625rem]" /> }}
          />
        </span>
      </div>
      <ValueCell
        label={t('standings.place')}
        value={place}
        spokenText={
          place === null ? undefined : t('competitionResult.place', { place })
        }
        size="large"
        surface="place"
      />
    </Panel>
  )
}

function PointsRow({ score }: { score: JumpScore }) {
  const { t, i18n } = useTranslation()
  const format = createOneDecimalFormat(i18n.language)
  const signedFormat = createOneDecimalFormat(i18n.language, {
    signDisplay: 'exceptZero',
  })

  return (
    <Panel as="div">
      <dl className="m-0 grid h-19 grid-cols-[12.5rem_10.625rem_10.625rem_1fr] divide-x divide-border">
        <PointsCell
          label={t('competitionResult.distance')}
          value={format.format(score.distancePoints)}
        />
        <PointsCell
          label={t('competitionResult.marks')}
          value={format.format(score.judgesPoints)}
        />
        <PointsCell
          label={t('competitionResult.wind')}
          value={signedFormat.format(score.windPoints)}
        />
        <PointsCell
          label={t('competitionResult.points')}
          value={format.format(score.total)}
          isTotal
        />
      </dl>
    </Panel>
  )
}

type PointsCellProps = { label: string; value: string; isTotal?: boolean }

function PointsCell({ label, value, isTotal = false }: PointsCellProps) {
  return (
    <div
      className={cn(
        'flex items-center justify-between gap-3',
        isTotal ? 'bg-value px-7.5' : 'px-4',
      )}
    >
      <dt className="text-lg font-semibold text-muted-foreground">{label}</dt>
      <dd
        className={cn(
          'm-0 tabular-nums',
          isTotal
            ? 'text-[2.625rem]/none font-extrabold'
            : 'text-[1.625rem]/none font-bold',
        )}
      >
        {value}
      </dd>
    </div>
  )
}
