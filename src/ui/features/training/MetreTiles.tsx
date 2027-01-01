import type { TFunction } from 'i18next'
import { useTranslation } from 'react-i18next'
import type { JumpExplanation } from '@/simulation/jump/explainJump.ts'
import { cn } from '@/ui/shared/utils/cn.ts'
import { describeFlightPart, describeTakeOff } from './describeJump.ts'
import {
  barShare,
  findWorstPart,
  METRE_PARTS,
  type MetrePart,
} from './metreTiles.ts'
import { createOneDecimalFormat } from '@/ui/shared/utils/oneDecimalFormat.ts'

type MetreTilesProps = { explanation: JumpExplanation }

export function MetreTiles({ explanation }: MetreTilesProps) {
  const { t, i18n } = useTranslation()
  const worst = findWorstPart(explanation.metres)
  const distanceFormat = createOneDecimalFormat(i18n.language)
  const changeFormat = createOneDecimalFormat(i18n.language, {
    signDisplay: 'exceptZero',
  })

  return (
    <section className="px-8 pt-5 pb-7.5" aria-labelledby="metres-title">
      <h3
        id="metres-title"
        className="m-0 mb-4 text-[1.375rem]/tight font-bold"
      >
        {t('result.metres')}
      </h3>
      <ul className="m-0 grid list-none grid-cols-6 gap-1.5 p-0">
        {METRE_PARTS.map((part) => (
          <MetreTile
            key={part}
            part={part}
            explanation={explanation}
            isWorst={part === worst}
            word={describePart(part, explanation, distanceFormat, t)}
            changeFormat={changeFormat}
            t={t}
          />
        ))}
      </ul>
    </section>
  )
}

type MetreTileProps = {
  part: MetrePart
  explanation: JumpExplanation
  isWorst: boolean
  word: string | null
  changeFormat: Intl.NumberFormat
  t: TFunction
}

function MetreTile({
  part,
  explanation,
  isWorst,
  word,
  changeFormat,
  t,
}: MetreTileProps) {
  const share = barShare(explanation.metres, part)
  const barClass = isWorst ? 'bg-primary' : 'bg-foreground'
  return (
    <li
      className="flex min-h-63 flex-col bg-background/40 p-3.5 text-lg/tight data-worst:bg-highlight"
      data-worst={isWorst ? '' : undefined}
    >
      <strong>{t(`result.part.${part}`)}</strong>
      {word && <span className="text-muted-foreground">{word}</span>}
      <span className="mt-auto text-[2.125rem]/none font-extrabold italic tabular-nums whitespace-nowrap">
        {t('result.length', {
          metres: changeFormat.format(explanation.metres[part]),
        })}
      </span>
      <span aria-hidden="true" className="mt-6 h-2 bg-gauge-track">
        <span
          className={cn('block h-full', barClass)}
          style={{ width: `${share * 100}%` }}
        />
      </span>
    </li>
  )
}

function describePart(
  part: MetrePart,
  explanation: JumpExplanation,
  distanceFormat: Intl.NumberFormat,
  t: TFunction,
): string | null {
  if (part === 'takeOff') {
    return describeTakeOff(explanation, distanceFormat, t)
  }
  if (part === 'position' || part === 'balance') {
    return describeFlightPart(explanation, part, t)
  }
  if (part === 'landing') {
    return t(`result.landing.${explanation.result.landingStyle}`)
  }
  return null
}
