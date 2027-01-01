import { useTranslation } from 'react-i18next'
import { Panel } from '@/ui/shared/components/Panel.tsx'
import { PanelTitle } from '@/ui/shared/components/PanelTitle.tsx'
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
      className="absolute top-22 right-6 w-90 text-lg"
      aria-labelledby={TITLE_ID}
    >
      <PanelTitle id={TITLE_ID}>{t('trainingTitle')}</PanelTitle>
      <div className="grid gap-1 px-5 py-2">
        <label className="flex h-12 items-center justify-between gap-4">
          {t('windDay')}
          <select
            className="border border-muted-foreground bg-background px-2 py-1 text-foreground"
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
          </select>
        </label>
        {AIDS.map((aid) => (
          <button
            key={aid}
            type="button"
            role="switch"
            aria-checked={aids[aid]}
            onClick={() => onAidsChange({ ...aids, [aid]: !aids[aid] })}
            className="group flex h-12 w-full cursor-pointer items-center justify-between gap-4 border-0 bg-transparent p-0 text-left text-foreground"
          >
            {t(aid)}
            <span
              aria-hidden="true"
              className="flex h-7.5 w-13.5 shrink-0 transition duration-150 motion-reduce:transition-none border border-muted-foreground bg-background p-[0.1875rem] group-aria-checked:justify-end group-aria-checked:border-primary group-aria-checked:bg-primary"
            >
              <span className="size-5.5 bg-muted-foreground group-aria-checked:bg-background" />
            </span>
          </button>
        ))}
      </div>
    </Panel>
  )
}
