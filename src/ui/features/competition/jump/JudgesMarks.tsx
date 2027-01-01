import { useTranslation } from 'react-i18next'
import type { CountryCode } from '@/content/competition.ts'
import type { JudgedMark } from '@/simulation/scoring/scoring.ts'
import { cn } from '@/ui/shared/utils/cn.ts'
import { Country } from '../Country.tsx'
import { createOneDecimalFormat } from '@/ui/shared/utils/oneDecimalFormat.ts'

const REVEAL_BASE_SECONDS = 0.3
const REVEAL_STEP_SECONDS = 0.25

type JudgesMarksProps = { judges: CountryCode[]; marks: JudgedMark[] }

export function JudgesMarks({ judges, marks }: JudgesMarksProps) {
  const { t } = useTranslation()

  return (
    <ol
      aria-label={t('competitionResult.judges')}
      className="absolute top-24 right-6 w-61 grid gap-1 m-0 list-none p-0"
    >
      {judges.map((country, position) => {
        const mark = marks[position]
        return (
          mark && (
            <JudgeMark
              key={country}
              country={country}
              mark={mark}
              position={position}
            />
          )
        )
      })}
    </ol>
  )
}

type JudgeMarkProps = {
  country: CountryCode
  mark: JudgedMark
  position: number
}

function JudgeMark({ country, mark, position }: JudgeMarkProps) {
  const { t, i18n } = useTranslation()
  const format = createOneDecimalFormat(i18n.language)
  const markBackground = mark.isCounted ? 'bg-mark' : 'bg-mark-dropped'
  const countryBackground = mark.isCounted
    ? 'bg-mark-country'
    : 'bg-mark-dropped'
  const numberStyle = mark.isCounted
    ? 'font-extrabold'
    : 'font-semibold line-through decoration-3'
  const delay = REVEAL_BASE_SECONDS + position * REVEAL_STEP_SECONDS

  return (
    <li
      className="grid h-15.5 grid-cols-[6.875rem_1fr] items-center backdrop-blur-[9px] animate-reveal-mark motion-reduce:animate-none"
      style={{ animationDelay: `${delay}s` }}
    >
      <span
        className={cn(
          'flex h-full items-center justify-center text-[1.375rem] font-bold',
          countryBackground,
        )}
      >
        <Country code={country} />
      </span>
      <span
        className={cn(
          'flex h-full items-center justify-center text-[2rem]/none italic tabular-nums',
          markBackground,
        )}
      >
        <span className={numberStyle}>{format.format(mark.mark)}</span>
        {!mark.isCounted && (
          <span className="sr-only">{` ${t('competitionResult.notCounted')}`}</span>
        )}
      </span>
    </li>
  )
}
