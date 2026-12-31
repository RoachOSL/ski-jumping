import { useTranslation } from 'react-i18next'
import {
  findNextJump,
  idOfAthlete,
  pointsToLead,
  rankAthletes,
  type Competition,
} from '@/competition/competition.ts'
import { Country } from './Country.tsx'
import { goodLengthToLead } from './leaders.ts'
import { LeadersPanel } from './LeadersPanel.tsx'

const SHOWN_PLACES = 5

export function CompetitionLeaders({
  competition,
}: {
  competition: Competition
}) {
  const { t } = useTranslation()
  const standings = rankAthletes(competition)
  const shownRound = competition.jumps.at(-1)?.round
  const nextRound = findNextJump(competition)?.round
  const isRoundRunning = shownRound === nextRound
  const pointsToBeat = isRoundRunning ? pointsToLead(competition) : null

  return (
    <LeadersPanel
      title={
        shownRound === undefined
          ? t('leaders.playerOpens')
          : t(isRoundRunning ? 'leaders.round' : 'standings.afterRound', {
              round: shownRound,
            })
      }
      rows={standings
        .slice(0, SHOWN_PLACES)
        .map(({ athlete, place, distances, points }) => ({
          id: idOfAthlete(athlete),
          description: (
            <span className="grid grid-cols-[1fr_4.875rem]">
              {athlete.name}
              <Country code={athlete.country} />
            </span>
          ),
          place,
          distance: distances.at(-1) ?? 0,
          points,
        }))}
      target={
        pointsToBeat === null
          ? null
          : {
              label: t('leaders.toLead'),
              length: goodLengthToLead(pointsToBeat, competition.wind.headwind),
            }
      }
    />
  )
}
