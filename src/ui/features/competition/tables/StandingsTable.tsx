import { NO_VALUE } from '@/ui/shared/utils/noValue.ts'
import { useTranslation } from 'react-i18next'
import type { PresentStanding } from '@/competition/competition.ts'
import { cn } from '@/ui/shared/utils/cn.ts'
import { createOneDecimalFormat } from '@/ui/shared/utils/oneDecimalFormat.ts'
import { Country } from '../Country.tsx'

type StandingsTableProps = {
  standings: PresentStanding[]
  roundCount: number
  highlightedId: string | null
}

export function StandingsTable({
  standings,
  roundCount,
  highlightedId,
}: StandingsTableProps) {
  const { i18n } = useTranslation()
  const format = createOneDecimalFormat(i18n.language)
  const rounds = Array.from({ length: roundCount }, (_, index) => index + 1)

  return (
    <table className="w-full border-collapse text-xl whitespace-nowrap tabular-nums">
      <TableHead rounds={rounds} />
      <tbody>
        {standings.map((standing) => (
          <StandingRow
            key={standing.athlete.id}
            standing={standing}
            isHighlighted={standing.athlete.id === highlightedId}
            rounds={rounds}
            format={format}
          />
        ))}
      </tbody>
    </table>
  )
}

function TableHead({ rounds }: { rounds: readonly number[] }) {
  const { t } = useTranslation()
  return (
    <thead>
      <tr className="h-11">
        <th scope="col" className="pr-3 pl-6 text-left">
          {t('standings.place')}
        </th>
        <th scope="col" className="px-3 text-left">
          {t('standings.athlete')}
        </th>
        <th scope="col" className="px-3 text-left">
          {t('standings.country')}
        </th>
        {rounds.map((round) => (
          <th key={round} scope="col" className="px-3 text-right">
            {t('standings.jump', { round })}
          </th>
        ))}
        <th scope="col" className="pl-3 pr-6 text-right">
          {t('standings.points')}
        </th>
      </tr>
    </thead>
  )
}

type StandingRowProps = {
  standing: PresentStanding
  isHighlighted: boolean
  rounds: readonly number[]
  format: Intl.NumberFormat
}

function StandingRow({
  standing,
  isHighlighted,
  rounds,
  format,
}: StandingRowProps) {
  const { t } = useTranslation()

  return (
    <tr
      aria-current={isHighlighted ? 'true' : undefined}
      className={cn(
        'h-11 border-t border-border',
        isHighlighted && 'bg-highlight font-bold',
      )}
    >
      <td className="pr-3 pl-6">{standing.place ?? NO_VALUE}</td>
      <td className="px-3">{standing.athlete.name}</td>
      <td className="px-3">
        <Country code={standing.athlete.country} />
      </td>
      {rounds.map((round) => {
        const metres = standing.distances[round - 1]
        return (
          <td key={round} className="px-3 text-right">
            {metres === undefined
              ? null
              : t('result.length', { metres: format.format(metres) })}
          </td>
        )
      })}
      <td className="pl-3 pr-6 text-right font-bold">
        {standing.distances.length === 0
          ? NO_VALUE
          : format.format(standing.points)}
      </td>
    </tr>
  )
}
