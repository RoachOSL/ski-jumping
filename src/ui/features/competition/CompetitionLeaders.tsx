import { useTranslation } from 'react-i18next'
import {
  findNextJump,
  pointsOfPlayer,
  rankAthletes,
  type Competition,
} from '@/competition/competition.ts'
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
  const [leader] = standings
  const shownRound = competition.jumps.at(-1)?.round
  const nextRound = findNextJump(competition)?.round
  const isRoundRunning = shownRound === nextRound
  const pointsToBeat =
    leader && isRoundRunning
      ? leader.points - pointsOfPlayer(competition)
      : null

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
          ...athlete,
          place,
          distance: distances.at(-1) ?? 0,
          points,
        }))}
      toLead={
        pointsToBeat === null
          ? null
          : goodLengthToLead(pointsToBeat, competition.wind.headwind)
      }
    />
  )
}
