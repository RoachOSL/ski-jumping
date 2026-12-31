import { useTranslation } from 'react-i18next'
import type { Athlete, CountryCode } from '@/content/competition.ts'
import type { JumpScore } from '@/competition/scoreJump.ts'
import type { JumpResult } from '@/simulation/jump/jump.ts'
import { CompetitionBar, type Placing } from './CompetitionBar.tsx'
import { JudgesMarks } from './JudgesMarks.tsx'
import { NextButton } from './NextButton.tsx'

type CompetitionResultProps = {
  athlete: Athlete
  judges: CountryCode[]
  result: Pick<JumpResult, 'distance' | 'landingStyle'>
  score: JumpScore
  placing: Placing | null
  isRecord: boolean
  onNext: () => void
}

export function CompetitionResult({
  athlete,
  judges,
  result,
  score,
  placing,
  isRecord,
  onNext,
}: CompetitionResultProps) {
  const { t } = useTranslation()

  return (
    <section aria-labelledby="result-title" className="absolute inset-0">
      <h2 id="result-title" className="sr-only">
        {t('result.title')}
      </h2>
      <CompetitionBar
        athlete={athlete}
        result={result}
        score={score}
        placing={placing}
        isRecord={isRecord}
      />
      <JudgesMarks judges={judges} marks={score.marks} />
      <NextButton
        className="group absolute right-67 bottom-6 flex h-45 w-40 flex-col items-center justify-center gap-2.5 text-[1.625rem]/tight"
        onClick={onNext}
      >
        <NextArrow />
        {t('competitionResult.next')}
      </NextButton>
    </section>
  )
}

function NextArrow() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 40"
      className="h-10 w-6 fill-none stroke-current stroke-6 transition duration-150 motion-reduce:transition-none group-hover:translate-x-1"
    >
      <path d="M3 3L20 20L3 37" />
    </svg>
  )
}
