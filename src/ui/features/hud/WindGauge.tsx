import { useImperativeHandle, useRef, type Ref } from 'react'
import { useTranslation } from 'react-i18next'
import { windSpeed } from '@/simulation/wind/wind.ts'
import type { GaugeHandle } from './gaugeHandle.ts'
import { createOneDecimalFormat } from '@/ui/shared/oneDecimalFormat.ts'
import {
  needleAngle,
  needleLength,
  isStrongWind,
  windKind,
  type WindKind,
} from './windGauge.ts'
import { writeText } from './writeText.ts'

const TICK_ANGLES = [0, 45, 90, 135, 180, 225, 270, 315]
const MAJOR_TICK_STEP = 90
const MAJOR_TICK = 'M0 -40V-34'
const MINOR_TICK = 'M0 -40V-37'
const NEEDLE_BASE_LENGTH = 17
const NEEDLE_LENGTH_GROWTH = 18
const NEEDLE_BASE_HALF_WIDTH = 5
const NEEDLE_HALF_WIDTH_GROWTH = 2.5

function tickPath(angle: number): string {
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
  const halfWidth = NEEDLE_BASE_HALF_WIDTH + NEEDLE_HALF_WIDTH_GROWTH * strength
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
    <div className="absolute bottom-6 left-6 grid w-37 justify-items-center">
      <svg className="size-37" viewBox="-46 -46 92 92" aria-hidden="true">
        <circle
          className="fill-gauge-face stroke-border"
          r="43"
          strokeWidth="5"
        />
        {TICK_ANGLES.map((angle) => (
          <path
            key={angle}
            className="stroke-gauge-tick"
            strokeWidth="2"
            d={tickPath(angle)}
            transform={`rotate(${angle})`}
          />
        ))}
        <path
          ref={needleRef}
          className="fill-wind-mild data-strong:fill-wind-strong"
        />
        <circle className="fill-foreground" r="4" />
      </svg>
      <span className="sr-only">{t('hud.wind')}</span>
      <strong ref={kindRef} className="sr-only" />
      <p className="relative m-0 -mt-5 rounded-full bg-linear-to-r from-snow to-background px-4.5 pt-2 pb-2.25 leading-none tabular-nums whitespace-nowrap">
        <span ref={speedRef} className="text-[1.75rem]/none font-extrabold" />{' '}
        <span className="text-lg/none">{t('hud.windUnit')}</span>
      </p>
    </div>
  )
}
