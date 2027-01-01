import { useTranslation } from 'react-i18next'
import { BEST_JUMP_COUNT, type BestJump } from '@/ui/shared/utils/bestJumps.ts'
import { LeadersPanel } from './LeadersPanel.tsx'

export function BestFreeJumps({ jumps }: { jumps: BestJump[] }) {
  const { t } = useTranslation()

  return (
    <LeadersPanel
      title={t('bestJumps.title')}
      places={{ count: BEST_JUMP_COUNT, emptyText: t('bestJumps.empty') }}
      rows={jumps.map(({ wind, ...jump }, index) => ({
        ...jump,
        place: index + 1,
        description: t(`wind.${wind}`),
      }))}
    />
  )
}
