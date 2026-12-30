import { useImperativeHandle, useRef, type Ref } from 'react'
import { useTranslation } from 'react-i18next'
import type { GaugeHandle } from './gaugeHandle.ts'
import {
  LEAN_TARGET_TOP,
  leanCorrection,
  leanMarkerShare,
} from './leanGauge.ts'
import { Panel } from './Panel.tsx'
import { writeText } from './writeText.ts'

const LEAN_FIELD = { insetBlock: `${LEAN_TARGET_TOP * 100}%` }

export function PositionGauge({ ref }: { ref: Ref<GaugeHandle> }) {
  const { t } = useTranslation()
  const markerRef = useRef<HTMLDivElement>(null)
  const hintRef = useRef<HTMLSpanElement>(null)

  useImperativeHandle(ref, () => ({
    update({ lean, bestLean, landingPressTime }) {
      const markerShare = leanMarkerShare(lean - bestLean)
      if (markerRef.current) {
        markerRef.current.style.top = `${markerShare * 100}%`
      }
      writeText(
        hintRef.current,
        landingPressTime === null
          ? t(`hud.${leanCorrection(markerShare)}`)
          : '',
      )
    },
  }))

  return (
    <Panel className="absolute top-42.5 right-6 grid w-55 justify-items-center gap-3.5 p-4.5 text-center text-lg">
      <strong>{t('hud.position')}</strong>
      <div
        className="relative h-90 w-6.5 bg-gauge-track"
        role="img"
        aria-label={t('hud.position')}
      >
        <div
          className="absolute inset-x-0 bg-gauge-target"
          style={LEAN_FIELD}
        />
        <div
          ref={markerRef}
          className="absolute -left-3.25 h-3 w-13 -translate-y-1/2 bg-foreground"
        />
      </div>
      <span ref={hintRef} className="min-h-[2.6em]" />
    </Panel>
  )
}
