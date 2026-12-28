import { useTranslation } from 'react-i18next'
import { WIND_SETTINGS, type WindSetting } from '../content/wind.ts'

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
    <div className="wind-choice" role="group" aria-label={t('jumpSettings')}>
      {WIND_SETTINGS.map((setting) => (
        <button
          key={setting.id}
          type="button"
          aria-pressed={setting.id === wind.id}
          onClick={() => onWindChange(setting)}
        >
          {t(`wind.${setting.id}`)}
        </button>
      ))}
      {AIDS.map((aid) => (
        <button
          key={aid}
          type="button"
          className="jump-aid"
          aria-pressed={aids[aid]}
          onClick={() => onAidsChange({ ...aids, [aid]: !aids[aid] })}
        >
          {t(aid)}
        </button>
      ))}
    </div>
  )
}
