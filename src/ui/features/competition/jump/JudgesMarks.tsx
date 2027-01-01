import { useTranslation } from 'react-i18next'
import type { CountryCode } from '@/content/competition.ts'
import type { JudgedMark } from '@/simulation/scoring/scoring.ts'
import { Panel } from '@/ui/shared/components/Panel.tsx'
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
  const delay = REVEAL_BASE_SECONDS + position * REVEAL_STEP_SECONDS

  return (
    <Panel
      as="li"
      surface={mark.isCounted ? 'highlight' : 'plain'}
      className="grid h-15.5 animate-reveal-mark grid-cols-[6.875rem_1fr] items-center text-[1.625rem] motion-reduce:animate-none"
      style={{ animationDelay: `${delay}s` }}
    >
      <span className="flex pl-4 text-[1.375rem] font-bold">
        <Country code={country} />
      </span>
      <span className="text-center italic tabular-nums">
        <span className={cn(!mark.isCounted && 'line-through')}>
          {format.format(mark.mark)}
        </span>
        {!mark.isCounted && (
          <span className="sr-only">{` ${t('competitionResult.notCounted')}`}</span>
        )}
      </span>
    </Panel>
  )
}
