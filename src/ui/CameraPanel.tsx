import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  CAMERA_SETTINGS,
  changeCameraSmoothing,
  changeCameraView,
  type CameraView,
  type CameraViewName,
} from '../content/camera.ts'

const VIEWS: CameraViewName[] = ['inrun', 'flight', 'landing']
const RANGES: Record<
  keyof CameraView,
  { min: number; max: number; step: number }
> = {
  distance: { min: 2, max: 20, step: 0.5 },
  height: { min: 0.5, max: 10, step: 0.1 },
  lookAhead: { min: 0, max: 40, step: 1 },
  lookHeight: { min: -8, max: 5, step: 0.1 },
  fieldOfView: { min: 35, max: 90, step: 1 },
}
const FIELDS = [
  'distance',
  'height',
  'lookAhead',
  'lookHeight',
  'fieldOfView',
] as const
const SMOOTHING = { min: 0.5, max: 12, step: 0.5 }

export function CameraPanel() {
  const { t } = useTranslation()
  const [settings, setSettings] = useState(() =>
    structuredClone(CAMERA_SETTINGS),
  )

  function changeView(
    view: CameraViewName,
    field: keyof CameraView,
    value: number,
  ) {
    changeCameraView(view, field, value)
    setSettings(structuredClone(CAMERA_SETTINGS))
  }

  function changeSmoothing(value: number) {
    changeCameraSmoothing(value)
    setSettings(structuredClone(CAMERA_SETTINGS))
  }

  return (
    <details className="camera-panel">
      <summary>{t('camera.title')}</summary>
      {VIEWS.map((view) => (
        <fieldset key={view}>
          <legend>{t(`camera.view.${view}`)}</legend>
          {FIELDS.map((field) => (
            <label key={field}>
              {t(`camera.field.${field}`)}
              <input
                type="range"
                {...RANGES[field]}
                value={settings[view][field]}
                onChange={(event) =>
                  changeView(view, field, event.target.valueAsNumber)
                }
              />
              <output>{settings[view][field]}</output>
            </label>
          ))}
        </fieldset>
      ))}
      <label>
        {t('camera.smoothing')}
        <input
          type="range"
          {...SMOOTHING}
          value={settings.smoothing}
          onChange={(event) => changeSmoothing(event.target.valueAsNumber)}
        />
        <output>{settings.smoothing}</output>
      </label>
      <button
        type="button"
        onClick={() =>
          void navigator.clipboard.writeText(JSON.stringify(settings, null, 2))
        }
      >
        {t('camera.copy')}
      </button>
    </details>
  )
}
