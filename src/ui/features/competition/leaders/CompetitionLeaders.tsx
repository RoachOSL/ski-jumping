import { useTranslation } from 'react-i18next'
import {
  athleteInFocus,
  presentRound,
  rankAthletes,
  type Competition,
} from '@/competition/competition.ts'
import { roundNameKey } from '../roundNameKey.ts'
import { Leaderboard, SHOWN_PLACES } from './Leaderboard.tsx'

export function CompetitionLeaders({
  competition,
}: {
  competition: Competition
}) {
  const { t } = useTranslation()
  const round = presentRound(competition)
  const focus = athleteInFocus(competition, false)

  return (
    <Leaderboard
      title={t(`roundName.${roundNameKey(round)}`)}
      rows={rankAthletes(competition)
        .slice(0, SHOWN_PLACES)
        .map(({ athlete, place, distances, points }) => ({
          id: athlete.id,
          place,
          athlete,
          distance: distances.at(-1) ?? 0,
          points,
          isHighlighted: athlete.id === focus?.id,
        }))}
    />
  )
}
