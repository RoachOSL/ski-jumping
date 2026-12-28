import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  CAMERA_SETTINGS,
  changeCameraSmoothing,
  changeCameraView,
  type CameraView,
  type CameraViewName,
} from '../content/camera.ts'

import { Button } from './Button.tsx'
import { Panel } from './Panel.tsx'
type Range = { min: number; max: number; step: number }

const VIEWS: CameraViewName[] = ['inrun', 'flight', 'landing']
const RANGES: Record<keyof CameraView, Range> = {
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
    <Panel
      as="details"
      className="absolute top-18 left-4 max-h-[calc(100dvh-190px)] overflow-auto rounded-[10px] px-4 py-2.5 text-sm/normal"
    >
      <summary className="cursor-pointer">{t('camera.title')}</summary>
      {VIEWS.map((view) => (
        <fieldset key={view} className="my-2 rounded-lg border border-border">
          <legend>{t(`camera.view.${view}`)}</legend>
          {FIELDS.map((field) => (
            <Slider
              key={field}
              label={t(`camera.field.${field}`)}
              range={RANGES[field]}
              value={settings[view][field]}
              onChange={(value) => changeView(view, field, value)}
            />
          ))}
        </fieldset>
      ))}
      <Slider
        label={t('camera.smoothing')}
        range={SMOOTHING}
        value={settings.smoothing}
        onChange={changeSmoothing}
      />
      <Button
        className="mt-2"
        type="button"
        onClick={() =>
          void navigator.clipboard.writeText(JSON.stringify(settings, null, 2))
        }
      >
        {t('camera.copy')}
      </Button>
    </Panel>
  )
}

type SliderProps = {
  label: string
  range: Range
  value: number
  onChange: (value: number) => void
}

function Slider({ label, range, value, onChange }: SliderProps) {
  return (
    <label className="grid grid-cols-[160px_120px_36px] items-center gap-2">
      {label}
      <input
        type="range"
        {...range}
        value={value}
        onChange={(event) => onChange(event.target.valueAsNumber)}
      />
      <output>{value}</output>
    </label>
  )
}
