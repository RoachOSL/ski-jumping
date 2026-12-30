import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import type { JumpExplanation } from '@/simulation/jump/explainJump.ts'
import type { LandingVerdict } from '@/simulation/jump/jump.ts'
import { Button } from '@/ui/shared/Button.tsx'
import { JumpProfile } from './JumpProfile.tsx'
import { MetreTiles } from './MetreTiles.tsx'
import { createOneDecimalFormat } from '@/ui/shared/oneDecimalFormat.ts'
import { Panel } from '@/ui/shared/Panel.tsx'
import { TakeOffStrip } from './TakeOffStrip.tsx'
import { chooseFlightTip } from './flightTip.ts'

type ResultPanelProps = {
  explanation: JumpExplanation
  isRecord: boolean
  showsClickMark: boolean
  onAgain: () => void
}

export function ResultPanel({
  explanation,
  isRecord,
  showsClickMark,
  onAgain,
}: ResultPanelProps) {
  return (
    <Panel
      className="absolute inset-0 grid grid-cols-[26.875rem_1fr]"
      aria-labelledby="result-title"
    >
      <ResultSide
        explanation={explanation}
        isRecord={isRecord}
        showsClickMark={showsClickMark}
        onAgain={onAgain}
      />
      <div className="grid min-h-0 grid-rows-[1fr_auto]">
        <JumpProfile
          path={explanation.path}
          bestPath={explanation.bestPath}
          distance={explanation.result.distance}
        />
        <MetreTiles explanation={explanation} />
      </div>
    </Panel>
  )
}

function ResultSide({
  explanation,
  isRecord,
  showsClickMark,
  onAgain,
}: ResultPanelProps) {
  const { t, i18n } = useTranslation()
  const againRef = useRef<HTMLButtonElement>(null)
  const { result, takeOffClick } = explanation
  const distanceFormat = createOneDecimalFormat(i18n.language)

  useEffect(() => {
    againRef.current?.focus()
  }, [])

  return (
    <div className="flex min-h-0 flex-col gap-5 overflow-auto px-7.5 py-8">
      <h2 id="result-title" className="sr-only">
        {t('result.title')}
      </h2>
      <p className="m-0 text-[5.75rem]/none font-extrabold italic tabular-nums whitespace-nowrap">
        {t('result.length', {
          metres: distanceFormat.format(result.distance),
        })}
      </p>
      <p className="m-0 text-2xl font-bold">
        {t(`result.landing.${result.landingStyle}`)}
      </p>
      {result.landingFault && (
        <p className="m-0 text-lg">
          {t(`result.landingFault.${result.landingFault}`)}
        </p>
      )}
      {isSaferOnTwoFeet(result) && (
        <p className="m-0 text-lg">{t('result.twoFeetAdvice')}</p>
      )}
      {isRecord && (
        <p className="m-0 w-fit bg-primary px-4 py-1.5 text-lg font-bold text-primary-foreground">
          {t('result.record')}
        </p>
      )}
      {showsClickMark && takeOffClick && <TakeOffStrip x={takeOffClick.x} />}
      <FlightTip explanation={explanation} />
      <div className="mt-auto">
        <Button
          ref={againRef}
          type="button"
          variant="primary"
          className="h-16 w-full text-xl"
          onClick={onAgain}
        >
          {t('result.again')}
        </Button>
      </div>
    </div>
  )
}

function isSaferOnTwoFeet({ landingStyle, landingFault }: LandingVerdict) {
  const isTelemarkFault =
    landingFault === 'hard-telemark' || landingFault === 'unsteady-telemark'
  return isTelemarkFault && landingStyle !== 'sliding-ski'
}

function FlightTip({ explanation }: Pick<ResultPanelProps, 'explanation'>) {
  const { t } = useTranslation()
  const tip = chooseFlightTip(explanation, explanation.result.landingStyle)
  if (!tip) {
    return null
  }
  const text =
    'ignoredWind' in tip
      ? t(`result.tip.ignoredWind.${tip.ignoredWind}`)
      : t(`result.tip.${tip.mistake}`, {
          moment: t(`result.tip.moment.${tip.moment}`),
        })
  return <p className="m-0 text-lg">{text}</p>
}
