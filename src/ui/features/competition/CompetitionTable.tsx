import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { PLAYER, ROUND_COUNT } from '@/content/competition.ts'
import type { Standing } from '@/competition/competition.ts'
import { Button } from '@/ui/shared/Button.tsx'
import { createOneDecimalFormat } from '@/ui/shared/oneDecimalFormat.ts'
import { Panel } from '@/ui/shared/Panel.tsx'
import { NEXT_KEY } from '@/ui/shared/useGameKey.ts'
import { Country } from './Country.tsx'

const TITLE_ID = 'standings-title'

type CompetitionTableProps = {
  standings: Standing[]
  title: string
  nextLabel: string
  onNext: () => void
}

export function CompetitionTable({
  standings,
  title,
  nextLabel,
  onNext,
}: CompetitionTableProps) {
  const { i18n } = useTranslation()
  const format = createOneDecimalFormat(i18n.language)
  const nextRef = useRef<HTMLButtonElement>(null)
  const rounds = Array.from({ length: ROUND_COUNT }, (_, index) => index + 1)

  useEffect(() => {
    nextRef.current?.focus()
  }, [])

  return (
    <Panel
      className="absolute top-6 left-1/2 w-230 -translate-x-1/2"
      aria-labelledby={TITLE_ID}
    >
      <h2
        id={TITLE_ID}
        className="m-0 px-6 py-4 text-[1.375rem]/tight font-bold"
      >
        {title}
      </h2>
      <table className="w-full border-collapse text-xl tabular-nums">
        <TableHead rounds={rounds} />
        <tbody>
          {standings.map((standing) => (
            <StandingRow
              key={standing.athlete.name}
              standing={standing}
              rounds={rounds}
              format={format}
            />
          ))}
        </tbody>
      </table>
      <div className="flex justify-end border-t border-border px-6 py-4">
        <Button
          ref={nextRef}
          variant="primary"
          className="flex items-center gap-4 px-6 py-3 text-xl"
          onClick={onNext}
        >
          {nextLabel}
          <kbd
            aria-hidden="true"
            className="border-2 px-3 py-0.5 text-base/tight font-semibold [font-family:inherit]"
          >
            {NEXT_KEY}
          </kbd>
        </Button>
      </div>
    </Panel>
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
  standing: Standing
  rounds: readonly number[]
  format: Intl.NumberFormat
}

function StandingRow({ standing, rounds, format }: StandingRowProps) {
  const { t } = useTranslation()
  const isPlayer = standing.athlete.name === PLAYER.name

  return (
    <tr
      aria-current={isPlayer ? 'true' : undefined}
      className={`h-11 border-t border-border${isPlayer ? ' bg-highlight font-bold' : ''}`}
    >
      <td className="pr-3 pl-6">{standing.place}</td>
      <td className="px-3">{standing.athlete.name}</td>
      <td className="px-3">
        <Country code={standing.athlete.country} />
      </td>
      {rounds.map((round) => {
        const metres = standing.distances[round - 1]
        return (
          <td key={round} className="px-3 text-right whitespace-nowrap">
            {metres === undefined
              ? null
              : t('result.length', { metres: format.format(metres) })}
          </td>
        )
      })}
      <td className="pl-3 pr-6 text-right font-bold">
        {format.format(standing.points)}
      </td>
    </tr>
  )
}
