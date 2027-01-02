import { useTranslation } from 'react-i18next'
import type { CountryCode } from '@/content/competition.ts'
import { CompetitionBar, type CompetitionBarProps } from './CompetitionBar.tsx'
import { JudgesMarks } from './JudgesMarks.tsx'
import { NextButton } from '@/ui/shared/components/NextButton.tsx'

type CompetitionResultProps = CompetitionBarProps & {
  judges: CountryCode[]
  onNext: () => void
}

export function CompetitionResult({
  judges,
  onNext,
  ...bar
}: CompetitionResultProps) {
  const { t } = useTranslation()

  return (
    <section aria-labelledby="result-title" className="absolute inset-0">
      <h2 id="result-title" className="sr-only">
        {t('result.title')}
      </h2>
      <div className="absolute bottom-6 left-1/2 flex w-254 -translate-x-126 items-end justify-between">
        <CompetitionBar {...bar} />
        <NextButton
          className="flex h-45 w-28 flex-col items-center justify-center gap-3 text-[1.625rem]/tight"
          onClick={onNext}
        >
          {t('competitionResult.next')}
        </NextButton>
      </div>
      <JudgesMarks judges={judges} marks={bar.score.marks} />
    </section>
  )
}
