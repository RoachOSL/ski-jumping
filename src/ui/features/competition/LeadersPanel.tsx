import { useTranslation } from 'react-i18next'
import { LEADERS } from '@/content/competition.ts'
import { LARGE_HILL } from '@/content/hill.ts'
import { GOOD_MARK, LARGE_HILL_SCORING } from '@/content/scoring.ts'
import { lengthToLead, windPoints } from '@/simulation/scoring/scoring.ts'
import { leaderPoints } from './competitionScore.ts'
import { Country } from './Country.tsx'
import { createOneDecimalFormat } from '@/ui/shared/oneDecimalFormat.ts'
import { Panel } from '@/ui/shared/Panel.tsx'
import { RankedRow } from '@/ui/shared/RankedRow.tsx'

const TITLE_ID = 'leaders-title'

export function LeadersPanel({ averageHeadwind }: { averageHeadwind: number }) {
  const { t, i18n } = useTranslation()
  const format = createOneDecimalFormat(i18n.language)
  const rows = LEADERS.map((leader) => ({
    ...leader,
    points: leaderPoints(leader),
  }))
  const mostPoints = Math.max(...rows.map(({ points }) => points))
  const toLead = lengthToLead(
    mostPoints,
    {
      judgesPoints: GOOD_MARK * LARGE_HILL_SCORING.countedMarks,
      windPoints: windPoints(averageHeadwind, LARGE_HILL_SCORING),
    },
    LARGE_HILL.kPoint,
    LARGE_HILL_SCORING,
  )

  return (
    <Panel className="absolute top-6 left-6 w-131" aria-labelledby={TITLE_ID}>
      <h2
        id={TITLE_ID}
        className="m-0 px-6 py-4 text-[1.375rem]/tight font-bold"
      >
        {t('leaders.title')}
      </h2>
      <ol className="m-0 list-none p-0 text-xl tabular-nums">
        {rows.map(({ name, country, distance, points }, index) => (
          <RankedRow
            key={name}
            rank={index + 1}
            columns="grid-cols-[3.5rem_1fr_5.75rem_5.5rem_5.5rem]"
          >
            <span className="px-3.5">{name}</span>
            <Country code={country} />
            <span className="text-right">
              {t('result.length', { metres: format.format(distance) })}
            </span>
            <span className="pr-6 text-right font-bold">
              <span aria-hidden="true">{format.format(points)}</span>
              <span className="sr-only">
                {t('leaders.points', { points: format.format(points) })}
              </span>
            </span>
          </RankedRow>
        ))}
      </ol>
      <p className="m-0 flex items-center justify-between bg-background/40 px-6 py-4 text-xl">
        {t('leaders.toLead')}
        <strong className="text-[2.5rem]/none font-extrabold italic tabular-nums whitespace-nowrap">
          {t('result.length', { metres: format.format(toLead) })}
        </strong>
      </p>
    </Panel>
  )
}
