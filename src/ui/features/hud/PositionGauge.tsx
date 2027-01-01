import { useImperativeHandle, useRef, type Ref } from 'react'
import { useTranslation } from 'react-i18next'
import type { GaugeHandle } from './gaugeHandle.ts'
import {
  leanCorrection,
  leanFieldBottom,
  leanFieldTop,
  leanShare,
} from './leanGauge.ts'
import { Panel } from '@/ui/shared/components/Panel.tsx'
import { writeText } from './writeText.ts'

export function PositionGauge({ ref }: { ref: Ref<GaugeHandle> }) {
  const { t } = useTranslation()
  const markerRef = useRef<HTMLDivElement>(null)
  const fieldRef = useRef<HTMLDivElement>(null)
  const hintRef = useRef<HTMLSpanElement>(null)

  useImperativeHandle(ref, () => ({
    update({ lean, bestLean, landingPressTime }) {
      if (markerRef.current) {
        markerRef.current.style.top = `${leanShare(lean) * 100}%`
      }
      const correction = leanCorrection(lean, bestLean)
      if (fieldRef.current) {
        fieldRef.current.style.top = `${leanFieldTop(bestLean) * 100}%`
        fieldRef.current.style.bottom = `${(1 - leanFieldBottom(bestLean)) * 100}%`
        fieldRef.current.toggleAttribute(
          'data-active',
          correction === 'holdPosition',
        )
      }
      writeText(
        hintRef.current,
        landingPressTime === null ? t(`hud.${correction}`) : '',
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
          ref={fieldRef}
          className="absolute inset-x-0 border-y-2 border-gauge-mark bg-gauge-target data-active:bg-gauge-target-active data-active:shadow-[0_0_12px_var(--color-gauge-target-active)] transition-[background-color,box-shadow] duration-300 motion-reduce:transition-none"
        />
        <div
          ref={markerRef}
          className="absolute -left-3.25 h-3 w-13 -translate-y-1/2 rounded-sm border-2 border-background bg-gauge-mark"
        />
      </div>
      <span ref={hintRef} className="min-h-[2lh]" />
    </Panel>
  )
}
