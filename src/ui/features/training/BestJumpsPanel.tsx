import { useTranslation } from 'react-i18next'
import type { BestJump } from '@/ui/shared/bestJumps.ts'
import { createOneDecimalFormat } from '@/ui/shared/oneDecimalFormat.ts'
import { Panel } from '@/ui/shared/Panel.tsx'
import { RankedRow } from '@/ui/shared/RankedRow.tsx'

const TITLE_ID = 'best-jumps-title'

type BestJumpsPanelProps = { jumps: BestJump[] }

export function BestJumpsPanel({ jumps }: BestJumpsPanelProps) {
  const { t, i18n } = useTranslation()
  const format = createOneDecimalFormat(i18n.language)

  return (
    <Panel className="absolute top-6 left-6 w-105" aria-labelledby={TITLE_ID}>
      <h2
        id={TITLE_ID}
        className="m-0 px-6 py-4 text-[1.375rem]/tight font-bold"
      >
        {t('bestJumps.title')}
      </h2>
      {jumps.length === 0 ? (
        <p className="m-0 border-t border-border px-6 py-3 text-lg">
          {t('bestJumps.empty')}
        </p>
      ) : (
        <ol className="m-0 list-none p-0 text-xl tabular-nums">
          {jumps.map(({ id, distance, wind }, index) => (
            <RankedRow
              key={id}
              rank={index + 1}
              columns="grid-cols-[3.5rem_1fr_auto]"
            >
              <span className="px-3.5">{t(`wind.${wind}`)}</span>
              <span className="pr-6 font-bold">
                {t('result.length', { metres: format.format(distance) })}
              </span>
            </RankedRow>
          ))}
        </ol>
      )}
    </Panel>
  )
}
