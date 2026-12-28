import { useImperativeHandle, useRef, type Ref } from 'react'
import { useTranslation } from 'react-i18next'
import { windSpeed, type WindVector } from '../simulation/wind.ts'
import { flagAngle, flagLength, windKind } from './windFlag.ts'
import { writeText } from './writeText.ts'

export type WindGaugeHandle = {
  update: (wind: WindVector) => void
}

export function WindGauge({ ref }: { ref: Ref<WindGaugeHandle> }) {
  const { t } = useTranslation()
  const gaugeRef = useRef<HTMLDivElement>(null)
  const flagRef = useRef<SVGPathElement>(null)
  const kindRef = useRef<HTMLSpanElement>(null)
  const speedRef = useRef<HTMLSpanElement>(null)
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
      gaugeRef.current?.setAttribute('data-kind', kind)
      flagRef.current?.setAttribute(
        'transform',
        `rotate(${flagAngle(headwind, crosswind)}) scale(${flagLength(headwind, crosswind)})`,
      )
      writeText(kindRef.current, kindTexts[kind])
      writeText(speedRef.current, windSpeed(headwind, crosswind).toFixed(1))
    },
  }))

  return (
    <div
      ref={gaugeRef}
      className="flex items-center gap-3 [--flag-color:var(--color-foreground)] data-[kind=headwind]:[--flag-color:var(--color-wind-helps)] data-[kind=tailwind]:[--flag-color:var(--color-wind-harms)]"
    >
      <svg className="size-18" viewBox="-40 -40 80 80" aria-hidden="true">
        <circle className="fill-none stroke-border stroke-2" r="38" />
        <path
          ref={flagRef}
          className="fill-(--flag-color)"
          d="M-13 0 L0 -37 L13 0 Z"
        />
        <circle className="fill-foreground" r="4" />
      </svg>
      <p className="m-0 grid min-w-27 text-foreground">
        <span className="text-muted-foreground">{t('hud.wind')}</span>
        <strong ref={kindRef} className="text-(--flag-color)" />
        <span>
          <span ref={speedRef} /> {t('hud.windUnit')}
        </span>
      </p>
    </div>
  )
}
