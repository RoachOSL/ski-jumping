import { useTranslation } from 'react-i18next'
import type { JumpExplanation } from '@/simulation/jump/explainJump.ts'
import type { LandingVerdict } from '@/simulation/jump/jump.ts'
import { NextButton } from '@/ui/shared/components/NextButton.tsx'
import { JumpProfile } from './JumpProfile.tsx'
import { MetreTiles } from './MetreTiles.tsx'
import { createOneDecimalFormat } from '@/ui/shared/utils/oneDecimalFormat.ts'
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
    <section
      className="absolute inset-0 grid grid-cols-[26.875rem_1fr] bg-value"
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
    </section>
  )
}

function ResultSide({
  explanation,
  isRecord,
  showsClickMark,
  onAgain,
}: ResultPanelProps) {
  const { t, i18n } = useTranslation()
  const { result, takeOffClick } = explanation
  const distanceFormat = createOneDecimalFormat(i18n.language)

  return (
    <div className="flex min-h-0 flex-col overflow-auto border-r border-outline px-7.5 pt-7 pb-7.5">
      <h2 id="result-title" className="sr-only">
        {t('result.title')}
      </h2>
      <p className="m-0 text-[5.75rem]/none font-extrabold italic tabular-nums whitespace-nowrap">
        {t('result.length', {
          metres: distanceFormat.format(result.distance),
        })}
      </p>
      <div className="mt-3.5 flex h-10 shrink-0">
        {isRecord && (
          <span className="outlined flex h-10 w-fit items-center bg-title px-3.5 text-xl font-bold">
            {t('result.record')}
          </span>
        )}
      </div>
      <LandingVerdictText verdict={result} />
      <TakeOffSection
        showsClickMark={showsClickMark}
        x={takeOffClick?.x ?? null}
      />
      <FlightTip explanation={explanation} />
      <div className="mt-auto pt-5">
        <NextButton
          className="flex h-16 w-full items-center justify-center gap-4 text-[1.625rem]"
          onClick={onAgain}
        >
          {t('result.again')}
        </NextButton>
      </div>
    </div>
  )
}

function LandingVerdictText({ verdict }: { verdict: LandingVerdict }) {
  const { t } = useTranslation()
  return (
    <>
      <h3 className="m-0 mt-5.5 text-[1.75rem]/tight font-extrabold">
        {t(`result.landing.${verdict.landingStyle}`)}
      </h3>
      <div className="mt-1.5 min-h-[4.875rem] text-xl/[1.625rem] font-semibold">
        {verdict.landingFault && (
          <p className="m-0">
            {t(`result.landingFault.${verdict.landingFault}`)}
          </p>
        )}
        {isSaferOnTwoFeet(verdict) && (
          <p className="m-0">{t('result.twoFeetAdvice')}</p>
        )}
      </div>
    </>
  )
}

function TakeOffSection({
  showsClickMark,
  x,
}: {
  showsClickMark: boolean
  x: number | null
}) {
  const { t } = useTranslation()
  if (!showsClickMark) {
    return null
  }
  return (
    <>
      <h3 className="m-0 mt-5.5 text-[1.375rem]/tight font-bold">
        {t('result.part.takeOff')}
      </h3>
      <TakeOffStrip x={x} />
    </>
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
  return <p className="m-0 mt-5 text-xl/[1.625rem] font-semibold">{text}</p>
}
