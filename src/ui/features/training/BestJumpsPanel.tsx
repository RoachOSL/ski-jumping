import { useTranslation } from 'react-i18next'
import { BEST_JUMP_COUNT, type BestJump } from '@/ui/shared/utils/bestJumps.ts'
import { createOneDecimalFormat } from '@/ui/shared/utils/oneDecimalFormat.ts'
import { RankedPanel } from '@/ui/shared/components/RankedPanel.tsx'

type BestJumpsPanelProps = { jumps: BestJump[] }

export function BestJumpsPanel({ jumps }: BestJumpsPanelProps) {
  const { t, i18n } = useTranslation()
  const format = createOneDecimalFormat(i18n.language)

  return (
    <RankedPanel
      title={t('bestJumps.title')}
      width="w-105"
      grid="grid-cols-[3.5rem_1fr_auto]"
      rows={jumps.map((jump, index) => ({ ...jump, place: index + 1 }))}
      places={{ count: BEST_JUMP_COUNT, emptyText: t('bestJumps.empty') }}
      columns={[
        { className: 'px-3.5', show: ({ wind }) => t(`wind.${wind}`) },
        {
          className: 'pr-6 font-bold',
          show: ({ distance }) =>
            t('result.length', { metres: format.format(distance) }),
        },
      ]}
    />
  )
}
