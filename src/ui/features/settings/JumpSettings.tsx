import { useTranslation } from 'react-i18next'
import { Panel } from '@/ui/shared/components/Panel.tsx'
import { PanelTitle } from '@/ui/shared/components/PanelTitle.tsx'
import { Select } from '@/ui/shared/components/Select.tsx'
import {
  COMPETITION_WIND,
  TRAINING_WINDS,
  type TrainingWind,
} from './trainingWind.ts'

export type JumpAids = { training: boolean; clickMark: boolean }

const AIDS = ['training', 'clickMark'] as const
const TITLE_ID = 'training-title'

type JumpSettingsProps = {
  windId: TrainingWind
  aids: JumpAids
  onWindChange: (windId: TrainingWind) => void
  onAidsChange: (aids: JumpAids) => void
}

export function JumpSettings({
  windId,
  aids,
  onWindChange,
  onAidsChange,
}: JumpSettingsProps) {
  const { t } = useTranslation()

  return (
    <Panel
      className="absolute top-22 right-6 w-[25.5625rem] text-xl"
      aria-labelledby={TITLE_ID}
    >
      <PanelTitle id={TITLE_ID}>{t('trainingTitle')}</PanelTitle>
      <div className="grid gap-1 px-5 pt-1 pb-2">
        <label className="flex h-15 items-center justify-between gap-4 font-semibold">
          {t('windDay')}
          <span className="w-52.5">
            <Select
              value={windId}
              onChange={(event) => {
                const chosen = TRAINING_WINDS.find(
                  (id) => id === event.target.value,
                )
                if (chosen) onWindChange(chosen)
              }}
            >
              {TRAINING_WINDS.map((id) => (
                <option key={id} value={id}>
                  {id === COMPETITION_WIND
                    ? t('competitionWind')
                    : t(`wind.${id}`)}
                </option>
              ))}
            </Select>
          </span>
        </label>
        {AIDS.map((aid) => (
          <button
            key={aid}
            type="button"
            role="switch"
            aria-checked={aids[aid]}
            onClick={() => onAidsChange({ ...aids, [aid]: !aids[aid] })}
            className="group flex h-14 w-full cursor-pointer items-center justify-between gap-4 border-0 bg-transparent p-0 text-left font-semibold text-foreground"
          >
            {t(aid)}
            <span
              aria-hidden="true"
              className="outlined flex h-7.5 w-14 shrink-0 items-center bg-field px-[0.1875rem] transition duration-150 group-aria-checked:justify-end group-aria-checked:bg-primary motion-reduce:transition-none"
            >
              <span className="h-5.5 w-6 rounded-xs bg-muted-foreground group-aria-checked:bg-field" />
            </span>
          </button>
        ))}
      </div>
    </Panel>
  )
}
