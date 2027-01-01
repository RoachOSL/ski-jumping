import { useImperativeHandle, useRef, type Ref } from 'react'
import { useTranslation } from 'react-i18next'
import { windSpeed } from '@/simulation/wind/wind.ts'
import { Panel } from '@/ui/shared/components/Panel.tsx'
import { GaugeDial } from './GaugeDial.tsx'
import type { GaugeHandle } from './gaugeHandle.ts'
import { createOneDecimalFormat } from '@/ui/shared/utils/oneDecimalFormat.ts'
import {
  needleAngle,
  needleHalfWidth,
  needleLength,
  isStrongWind,
  windKind,
  type WindKind,
} from './windGauge.ts'
import { writeText } from './writeText.ts'

const TICK_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315]
const MAJOR_TICK_STEP = 90
const MAJOR_TICK = { d: 'M0 -37V-31', strokeWidth: 3 }
const MINOR_TICK = { d: 'M0 -37V-34', strokeWidth: 1.6 }
const NEEDLE_BASE_LENGTH = 24
const NEEDLE_LENGTH_GROWTH = 7

function tickShape(angle: number) {
  return angle % MAJOR_TICK_STEP === 0 ? MAJOR_TICK : MINOR_TICK
}

function drawNeedle(
  needle: SVGPathElement,
  kind: WindKind,
  headwind: number,
  crosswind: number,
) {
  needle.toggleAttribute('data-strong', isStrongWind(headwind, crosswind))
  if (kind === 'calm') {
    needle.setAttribute('d', '')
    return
  }
  const strength = needleLength(headwind, crosswind)
  const length = NEEDLE_BASE_LENGTH + NEEDLE_LENGTH_GROWTH * strength
  const halfWidth = needleHalfWidth(headwind, crosswind)
  needle.setAttribute('d', `M${-halfWidth} 0L0 ${-length}L${halfWidth} 0Z`)
  needle.setAttribute(
    'transform',
    `rotate(${needleAngle(headwind, crosswind)})`,
  )
}

export function WindGauge({ ref }: { ref: Ref<GaugeHandle> }) {
  const { t, i18n } = useTranslation()
  const needleRef = useRef<SVGPathElement>(null)
  const kindRef = useRef<HTMLElement>(null)
  const speedRef = useRef<HTMLSpanElement>(null)
  const format = createOneDecimalFormat(i18n.language)
  const kindTexts = {
    calm: t('hud.windKind.calm'),
    headwind: t('hud.windKind.headwind'),
    tailwind: t('hud.windKind.tailwind'),
    fromLeft: t('hud.windKind.fromLeft'),
    fromRight: t('hud.windKind.fromRight'),
  }

  useImperativeHandle(ref, () => ({
    update({ headwind, crosswind }) {
      const kind = windKind(headwind, crosswind)
      if (needleRef.current) {
        drawNeedle(needleRef.current, kind, headwind, crosswind)
      }
      writeText(kindRef.current, kindTexts[kind])
      writeText(speedRef.current, format.format(windSpeed(headwind, crosswind)))
    },
  }))

  return (
    <div className="absolute bottom-6 left-6 grid justify-items-center gap-1">
      <GaugeDial className="size-37">
        <circle
          className="fill-none stroke-gauge-rim"
          r="41.75"
          strokeWidth="5.1"
        />
        {TICK_ANGLES.map((angle) => (
          <path
            key={angle}
            className="stroke-gauge-mark"
            {...tickShape(angle)}
            transform={`rotate(${angle})`}
          />
        ))}
        <path
          ref={needleRef}
          className="fill-wind-mild data-strong:fill-wind-strong"
        />
        <circle className="fill-gauge-mark" r="4" />
      </GaugeDial>
      <span className="sr-only">{t('hud.wind')}</span>
      <strong ref={kindRef} className="sr-only" />
      <Panel
        as="div"
        surface="value"
        className="flex h-9 w-28.5 items-center justify-center"
      >
        <p className="m-0 tabular-nums whitespace-nowrap">
          <span
            ref={speedRef}
            className="text-[1.5625rem]/none font-extrabold italic"
          />{' '}
          <span className="text-lg/none font-semibold text-muted-foreground">
            {t('hud.windUnit')}
          </span>
        </p>
      </Panel>
    </div>
  )
}
