import { useEffect, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import type { JumpExplanation } from '../simulation/explainJump.ts'
import { Button } from './Button.tsx'
import { CompetitionBar } from './CompetitionBar.tsx'
import { scoreCompetitionJump } from './competitionScore.ts'
import { JudgesMarks } from './JudgesMarks.tsx'

type CompetitionResultProps = {
  explanation: JumpExplanation
  isRecord: boolean
  onNext: () => void
}

export function CompetitionResult({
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
      <JudgesMarks marks={score.marks} />
      <Button
        ref={nextRef}
        variant="primary"
        className="absolute right-6 bottom-6 h-45 w-68.5 text-[1.625rem]"
        onClick={onNext}
      >
        {t('competitionResult.next')}
      </Button>
    </section>
  )
}
