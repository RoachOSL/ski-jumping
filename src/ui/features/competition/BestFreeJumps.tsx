import { useTranslation } from 'react-i18next'
import type { BestJump } from '@/ui/shared/bestJumps.ts'
import { goodLengthToLead } from './leaders.ts'
import { LeadersPanel } from './LeadersPanel.tsx'

type BestFreeJumpsProps = { jumps: BestJump[]; averageHeadwind: number }

export function BestFreeJumps({ jumps, averageHeadwind }: BestFreeJumpsProps) {
  const { t } = useTranslation()
  const best = jumps[0]

  return (
    <LeadersPanel
      title={t('bestFreeJumps.title')}
      emptyText={t('bestJumps.empty')}
      rows={jumps.map(({ wind, ...jump }, index) => ({
        ...jump,
        place: index + 1,
        description: t(`wind.${wind}`),
      }))}
      target={
        best
          ? {
              label: t('bestFreeJumps.toImprove'),
              length: goodLengthToLead(best.points, averageHeadwind),
            }
          : null
      }
    />
  )
}
