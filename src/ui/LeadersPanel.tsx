import { useTranslation } from 'react-i18next'
import { LEADERS } from '../content/competition.ts'
import { LARGE_HILL } from '../content/hill.ts'
import { GOOD_MARK, LARGE_HILL_SCORING } from '../content/scoring.ts'
import { lengthToLead, totalPoints } from '../simulation/scoring.ts'
import { Country } from './Country.tsx'
import { createOneDecimalFormat } from './oneDecimalFormat.ts'
import { Panel } from './Panel.tsx'

const TITLE_ID = 'leaders-title'

export function LeadersPanel() {
  const { t, i18n } = useTranslation()
  const format = createOneDecimalFormat(i18n.language)
  const rows = LEADERS.map(({ name, country, distance, judgesPoints }) => ({
    name,
    country,
    distance,
    points: totalPoints(
      distance,
      judgesPoints,
      LARGE_HILL.kPoint,
      LARGE_HILL_SCORING,
    ),
  }))
  const leaderPoints = Math.max(...rows.map(({ points }) => points))
  const toLead = lengthToLead(
    leaderPoints,
    GOOD_MARK * LARGE_HILL_SCORING.countedMarks,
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
          <li
            key={name}
            className="grid h-12 grid-cols-[3.5rem_1fr_auto_5.5rem_5.5rem] items-center border-t border-border first:bg-highlight first:font-bold"
          >
            <span
              className={`grid h-full place-items-center font-bold ${
                index === 0 ? 'bg-primary text-primary-foreground' : ''
              }`}
            >
              {index + 1}
            </span>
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
          </li>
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
