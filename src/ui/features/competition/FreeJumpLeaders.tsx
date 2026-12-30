import { useTranslation } from 'react-i18next'
import { LEADERS } from '@/content/competition.ts'
import { goodLengthToLead, leaderPoints } from './leaders.ts'
import { LeadersPanel } from './LeadersPanel.tsx'

type FreeJumpLeadersProps = { averageHeadwind: number }

export function FreeJumpLeaders({ averageHeadwind }: FreeJumpLeadersProps) {
  const { t } = useTranslation()
  const rows = LEADERS.map((leader, index) => ({
    ...leader,
    place: index + 1,
    points: leaderPoints(leader),
  }))
  const mostPoints = Math.max(...rows.map(({ points }) => points))

  return (
    <LeadersPanel
      title={t('leaders.title')}
      rows={rows}
      toLead={goodLengthToLead(mostPoints, averageHeadwind)}
    />
  )
}
