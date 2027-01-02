import { useId, useImperativeHandle, useRef, type Ref } from 'react'
import { useTranslation } from 'react-i18next'
import type { GaugeHandle } from './gaugeHandle.ts'
import {
  leanCorrection,
  leanFieldBottom,
  leanFieldTop,
  leanShare,
} from './leanGauge.ts'
import { LitTarget } from './LitTarget.tsx'
import { Panel } from '@/ui/shared/components/Panel.tsx'
import { PanelTitle } from '@/ui/shared/components/PanelTitle.tsx'
import { writeText } from './writeText.ts'

const FIELD_SIZE = 100
const FIELD_PATH = `M${FIELD_SIZE / 2} 0V${FIELD_SIZE}`

export function PositionGauge({ ref }: { ref: Ref<GaugeHandle> }) {
  const { t } = useTranslation()
  const titleId = useId()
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
    <Panel className="absolute top-32.5 right-6 w-55" aria-labelledby={titleId}>
      <PanelTitle id={titleId}>{t('hud.position')}</PanelTitle>
      <div className="grid justify-items-center gap-3.5 px-4 pt-5 pb-3">
        <div
          className="relative box-content h-87.5 w-6 rounded-control border-5 border-gauge-face bg-gauge-track outline-2 outline-outline"
          role="img"
          aria-label={t('hud.position')}
        >
          <div
            ref={fieldRef}
            className="group absolute inset-x-0 border-y-2 border-gauge-mark bg-gauge-target"
          >
            <svg
              className="block size-full"
              viewBox={`0 0 ${FIELD_SIZE} ${FIELD_SIZE}`}
              preserveAspectRatio="none"
            >
              <LitTarget path={FIELD_PATH} width={FIELD_SIZE} />
            </svg>
          </div>
          <div
            ref={markerRef}
            className="absolute -left-3.5 h-3 w-13 -translate-y-1/2 rounded-control bg-gauge-mark outline-2 outline-gauge-face"
          />
        </div>
        <span
          ref={hintRef}
          className="grid h-12.5 content-center text-center text-xl/tight font-semibold"
        />
      </div>
    </Panel>
  )
}
