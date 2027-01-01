import { useTranslation } from 'react-i18next'
import { BEST_JUMP_COUNT, type BestJump } from '@/ui/shared/utils/bestJumps.ts'
import { goodLengthToLead } from './leaders.ts'
import { LeadersPanel } from './LeadersPanel.tsx'

type BestFreeJumpsProps = { jumps: BestJump[]; averageHeadwind: number }

export function BestFreeJumps({ jumps, averageHeadwind }: BestFreeJumpsProps) {
  const { t } = useTranslation()
  const best = jumps[0]
  const lengthToImprove = best
    ? goodLengthToLead(best.points, averageHeadwind)
    : null

  return (
    <LeadersPanel
      title={t('bestJumps.title')}
      places={{ count: BEST_JUMP_COUNT, emptyText: t('bestJumps.empty') }}
      rows={jumps.map(({ wind, ...jump }, index) => ({
        ...jump,
        place: index + 1,
        description: t(`wind.${wind}`),
      }))}
      target={
        lengthToImprove === null
          ? null
          : { label: t('bestFreeJumps.toImprove'), length: lengthToImprove }
      }
    />
  )
}
