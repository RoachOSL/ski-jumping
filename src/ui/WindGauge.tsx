import { useImperativeHandle, useRef, type Ref } from 'react'
import { useTranslation } from 'react-i18next'
import type { JumpState } from '../simulation/jump.ts'
import { flagAngle, flagLength, shownWindSpeed, windKind } from './windFlag.ts'
import { writeText } from './writeText.ts'

export type WindGaugeHandle = {
  update: (state: Pick<JumpState, 'headwind' | 'sideGust'>) => void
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
    side: t('hud.windKind.side'),
  }

  useImperativeHandle(ref, () => ({
    update({ headwind, sideGust }) {
      const kind = windKind(headwind, sideGust)
      gaugeRef.current?.setAttribute('data-kind', kind)
      flagRef.current?.setAttribute(
        'transform',
        `rotate(${flagAngle(headwind, sideGust)}) scale(1 ${flagLength(headwind, sideGust)})`,
      )
      writeText(kindRef.current, kindTexts[kind])
      writeText(speedRef.current, shownWindSpeed(headwind, sideGust).toFixed(1))
    },
  }))

  return (
    <div ref={gaugeRef} className="wind-gauge">
      <svg viewBox="-40 -40 80 80" aria-hidden="true">
        <circle className="wind-rim" r="38" />
        <path ref={flagRef} className="wind-flag" d="M-13 0 L0 -37 L13 0 Z" />
        <circle className="wind-pole" r="4" />
      </svg>
      <p>
        <span className="wind-label">{t('hud.wind')}</span>
        <strong ref={kindRef} />
        <span>
          <span ref={speedRef} /> {t('hud.windUnit')}
        </span>
      </p>
    </div>
  )
}
