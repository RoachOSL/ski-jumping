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
      {WIND_SETTINGS.map((setting) => (
        <Button
          key={setting.id}
          type="button"
          aria-pressed={setting.id === wind.id}
          onClick={() => onWindChange(setting)}
        >
          {t(`wind.${setting.id}`)}
        </Button>
      ))}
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
