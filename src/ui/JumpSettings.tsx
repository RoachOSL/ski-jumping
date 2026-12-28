import { useTranslation } from 'react-i18next'
import { WIND_SETTINGS, type WindSetting } from '../content/wind.ts'

import { Button } from './Button.tsx'
export type JumpAids = { training: boolean; clickMark: boolean }

const AIDS = ['training', 'clickMark'] as const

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
    <div
      className="absolute top-4 left-4 flex flex-wrap gap-2"
      role="group"
      aria-label={t('jumpSettings')}
    >
      <label className="flex items-center gap-2 rounded-lg border border-border bg-background px-3 text-foreground">
        {t('windPreset')}
        <select
          className="rounded border border-border bg-background px-2 py-1 text-foreground focus-visible:outline-ring"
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
        <Button
          key={aid}
          type="button"
          aria-pressed={aids[aid]}
          onClick={() => onAidsChange({ ...aids, [aid]: !aids[aid] })}
        >
          {t(aid)}
        </Button>
      ))}
    </div>
  )
}
