import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { JumpParameters } from '../game.ts'
import { Button } from './Button.tsx'
import {
  CONTROL_SLIDERS,
  DEFAULT_JUMP_PARAMETERS,
  exportJumpParameters,
  PHYSICS_SLIDERS,
  readJumpParameters,
  setJumpParameters,
} from './jumpTuning.ts'
import { Panel } from './Panel.tsx'
import { SettingsSlider } from './SettingsSlider.tsx'

const MILLISECONDS_PER_SECOND = 1000

export function JumpTuningPanel() {
  const { t, i18n } = useTranslation()
  const [settings, setSettings] = useState(readJumpParameters)
  const [copyStatus, setCopyStatus] = useState<'copied' | 'manual' | null>(null)
  const format = new Intl.NumberFormat(i18n.language)
  const exportText = exportJumpParameters(settings)

  function change(next: JumpParameters) {
    setJumpParameters(next)
    setSettings(next)
    setCopyStatus(null)
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(exportText)
      setCopyStatus('copied')
    } catch {
      setCopyStatus('manual')
    }
  }

  function physicsSliders() {
    return PHYSICS_SLIDERS.map((field) => {
      const { key, unit } = field
      const scale = unit === 'ms' ? MILLISECONDS_PER_SECOND : 1
      const value = settings.tuning[key] * scale

      return (
        <SettingsSlider
          key={key}
          label={t(`tuning.field.${key}`)}
          range={field}
          value={value}
          displayValue={
            unit === 'ms' ? t('tuning.ms', { value }) : format.format(value)
          }
          onChange={(next) =>
            change({
              ...settings,
              tuning: { ...settings.tuning, [key]: next / scale },
            })
          }
        />
      )
    })
  }

  function controlSliders() {
    return CONTROL_SLIDERS.map((field) => {
      const { key } = field
      const value = settings.controls[key]

      return (
        <SettingsSlider
          key={key}
          label={t(`tuning.field.${key}`)}
          range={field}
          value={value}
          displayValue={t('tuning.px', { value })}
          onChange={(next) =>
            change({
              ...settings,
              controls: { ...settings.controls, [key]: next },
            })
          }
        />
      )
    })
  }

  return (
    <Panel as="details" className="rounded-[10px] px-4 py-2.5 text-sm/normal">
      <summary className="cursor-pointer">{t('tuning.title')}</summary>
      <p className="my-2 text-muted-foreground">{t('tuning.nextJump')}</p>
      <fieldset className="my-2 grid gap-2 rounded-lg border border-border">
        <legend>{t('tuning.physics')}</legend>
        {physicsSliders()}
      </fieldset>
      <fieldset className="my-2 grid gap-2 rounded-lg border border-border">
        <legend>{t('tuning.controls')}</legend>
        {controlSliders()}
      </fieldset>
      <div className="mt-2 flex flex-wrap gap-2">
        <Button type="button" onClick={() => void copy()}>
          {t('tuning.copy')}
        </Button>
        <Button type="button" onClick={() => change(DEFAULT_JUMP_PARAMETERS)}>
          {t('tuning.reset')}
        </Button>
      </div>
      {copyStatus && (
        <p role="status" className="my-2">
          {t(`tuning.${copyStatus}`)}
        </p>
      )}
      {copyStatus === 'manual' && (
        <textarea
          aria-label={t('tuning.copy')}
          className="w-full rounded-lg border border-border bg-background p-2 font-mono"
          rows={6}
          value={exportText}
          readOnly
        />
      )}
    </Panel>
  )
}
