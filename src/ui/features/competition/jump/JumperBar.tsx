import { useTranslation } from 'react-i18next'
import type { Athlete } from '@/content/competition.ts'
import { Panel } from '@/ui/shared/components/Panel.tsx'
import { createOneDecimalFormat } from '@/ui/shared/utils/oneDecimalFormat.ts'
import { JumperCells, ValueCell } from './BarCells.tsx'

const TITLE_ID = 'jumper-bar-title'

export type JumperBarProps = {
  athlete: Athlete
  number: number
  place: number | null
  lengthToLead: number | null
}

export function JumperBar({
  athlete,
  number,
  place,
  lengthToLead,
}: JumperBarProps) {
  const { t, i18n } = useTranslation()
  const format = createOneDecimalFormat(i18n.language)

  return (
    <Panel
      surface="title"
      className="pointer-events-none absolute bottom-6 left-1/2 grid h-19 w-200 -translate-x-1/2 grid-cols-[4.75rem_1fr_7rem_8.75rem_5rem]"
      aria-labelledby={TITLE_ID}
    >
      <JumperCells
        number={number}
        athlete={athlete}
        size="normal"
        titleId={TITLE_ID}
      />
      <ValueCell
        label={t('jumperBar.toLead')}
        value={
          lengthToLead === null
            ? null
            : t('result.length', { metres: format.format(lengthToLead) })
        }
        size="normal"
      />
      <ValueCell
        label={t('standings.place')}
        value={place}
        spokenText={
          place === null ? undefined : t('jumperBar.placeSoFar', { place })
        }
        size="normal"
        surface="place"
      />
    </Panel>
  )
}
