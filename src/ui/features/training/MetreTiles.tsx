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

const MINUS = '−'

type MetreTilesProps = { explanation: JumpExplanation }

export function MetreTiles({ explanation }: MetreTilesProps) {
  const { t, i18n } = useTranslation()
  const worst = findWorstPart(explanation.metres)
  const distanceFormat = createOneDecimalFormat(i18n.language)
  const changeFormat = createOneDecimalFormat(i18n.language, {
    signDisplay: 'exceptZero',
  })

  return (
    <section
      className="border-t border-outline px-7.5 pt-4.5 pb-7.5"
      aria-labelledby="metres-title"
    >
      <h3
        id="metres-title"
        className="m-0 mb-3.5 text-[1.375rem]/tight font-bold"
      >
        {t('result.metres')}
      </h3>
      <ul className="outlined m-0 grid list-none grid-cols-6 overflow-clip p-0">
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
  return (
    <li
      className={cn(
        'flex h-59 flex-col p-3.5 text-xl/[1.2] not-first:border-l not-first:border-outline',
        isWorst ? 'bg-highlight' : 'bg-background',
      )}
    >
      <strong>{t(`result.part.${part}`)}</strong>
      {word && (
        <span className="font-semibold text-muted-foreground">{word}</span>
      )}
      <span className="mt-auto text-[2.25rem]/none font-extrabold italic tabular-nums whitespace-nowrap">
        {t('result.length', {
          metres: changeFormat
            .format(explanation.metres[part])
            .replace('-', MINUS),
        })}
      </span>
      <span
        aria-hidden="true"
        className="mt-4 h-2.5 rounded-control bg-gauge-track"
      >
        <span
          className="block h-full rounded-control bg-foreground"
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
