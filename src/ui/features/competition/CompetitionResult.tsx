import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import type { CountryCode } from '@/content/competition.ts'
import type { JumpExplanation } from '@/simulation/jump/explainJump.ts'
import { Button } from '@/ui/shared/Button.tsx'
import { CompetitionBar } from './CompetitionBar.tsx'
import { scoreCompetitionJump } from './competitionScore.ts'
import { JudgesMarks } from './JudgesMarks.tsx'
import { NEXT_KEY } from '@/ui/shared/useGameKey.ts'

type CompetitionResultProps = {
  judges: CountryCode[]
  explanation: JumpExplanation
  isRecord: boolean
  onNext: () => void
}

export function CompetitionResult({
  judges,
  explanation,
  isRecord,
  onNext,
}: CompetitionResultProps) {
  const { t } = useTranslation()
  const nextRef = useRef<HTMLButtonElement>(null)
  const score = scoreCompetitionJump(explanation)

  useEffect(() => {
    nextRef.current?.focus()
  }, [])

  return (
    <section aria-labelledby="result-title" className="absolute inset-0">
      <h2 id="result-title" className="sr-only">
        {t('result.title')}
      </h2>
      <CompetitionBar
        result={explanation.result}
        score={score}
        isRecord={isRecord}
      />
      <JudgesMarks judges={judges} marks={score.marks} />
      <Button
        ref={nextRef}
        variant="primary"
        className="group absolute right-67 bottom-6 flex h-45 w-40 flex-col items-center justify-center gap-2.5 text-[1.625rem]/tight"
        onClick={onNext}
      >
        <NextArrow />
        {t('competitionResult.next')}
        <kbd
          aria-hidden="true"
          className="border-2 px-3 py-0.5 text-base/tight font-semibold [font-family:inherit]"
        >
          {NEXT_KEY}
        </kbd>
      </Button>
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
