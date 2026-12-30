import { useTranslation } from 'react-i18next'
import { WIND_SETTINGS, type WindSetting } from '../content/wind.ts'
import { Panel } from './Panel.tsx'

export type JumpAids = { training: boolean; clickMark: boolean }

const AIDS = ['training', 'clickMark'] as const
const TITLE_ID = 'training-title'

type JumpSettingsProps = {
  wind: WindSetting
  aids: JumpAids
  onWindChange: (wind: WindSetting) => void
  onAidsChange: (aids: JumpAids) => void
}

export function JumpSettings({
  wind,
  aids,
  onWindChange,
  onAidsChange,
}: JumpSettingsProps) {
  const { t } = useTranslation()

  return (
    <Panel
      className="absolute top-22 right-6 grid w-90 gap-1 px-6 pt-4 pb-2.5 text-lg"
      aria-labelledby={TITLE_ID}
    >
      <h2 id={TITLE_ID} className="m-0 text-[1.375rem]/tight font-bold">
        {t('trainingTitle')}
      </h2>
      <label className="flex h-12 items-center justify-between gap-4">
        {t('windPreset')}
        <select
          className="border border-muted-foreground bg-background px-2 py-1 text-foreground focus-visible:outline-3 focus-visible:outline-ring"
          value={wind.id}
          onChange={(event) => {
            const setting = WIND_SETTINGS.find(
              ({ id }) => id === event.target.value,
            )
            if (setting) onWindChange(setting)
          }}
        >
          {WIND_SETTINGS.map(({ id }) => (
            <option key={id} value={id}>
              {t(`wind.${id}`)}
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
          className="group flex h-12 w-full cursor-pointer items-center justify-between gap-4 border-0 bg-transparent p-0 text-left text-foreground focus-visible:outline-3 focus-visible:outline-ring"
        >
          {t(aid)}
          <span
            aria-hidden="true"
            className="flex h-7.5 w-13.5 shrink-0 border border-muted-foreground bg-background p-[0.1875rem] group-aria-checked:justify-end group-aria-checked:border-primary group-aria-checked:bg-primary"
          >
            <span className="size-5.5 bg-muted-foreground group-aria-checked:bg-background" />
          </span>
        </button>
      ))}
    </Panel>
  )
}
