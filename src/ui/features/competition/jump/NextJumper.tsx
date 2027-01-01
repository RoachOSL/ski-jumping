import { useTranslation } from 'react-i18next'
import type { Athlete } from '@/content/competition.ts'
import { Panel } from '@/ui/shared/components/Panel.tsx'
import { PlaceCell } from './CompetitionBar.tsx'
import { Country } from '../Country.tsx'
import { TargetLength } from '../leaders/LeadersPanel.tsx'

const TITLE_ID = 'next-jumper-title'

export type JumpTarget = {
  place: number | null
  lengthToLead: number | null
}

type NextJumperProps = { athlete: Athlete } & JumpTarget

export function NextJumper(props: NextJumperProps) {
  return (
    <Panel
      className="pointer-events-none absolute bottom-28 left-1/2 w-130 -translate-x-1/2"
      aria-labelledby={TITLE_ID}
    >
      <JumperCard {...props} titleId={TITLE_ID} />
    </Panel>
  )
}

export function JumperCard({
  athlete,
  place,
  lengthToLead,
  titleId,
}: NextJumperProps & { titleId: string }) {
  const { t } = useTranslation()

  return (
    <>
      <div className="flex h-18">
        {place !== null && (
          <div className="grid w-19 shrink-0">
            <PlaceCell
              place={place}
              description={t('watch.placeSoFar', { place })}
              size="normal"
            />
          </div>
        )}
        <h2
          id={titleId}
          className="m-0 flex min-w-0 flex-1 items-center bg-result-name px-6 text-[1.625rem]/tight font-extrabold"
        >
          <span className="line-clamp-2 min-w-0 wrap-anywhere">
            {athlete.name}
          </span>
        </h2>
        <div className="flex w-30 shrink-0 items-center justify-center bg-result-country text-[1.375rem] font-bold">
          <Country code={athlete.country} />
        </div>
      </div>
      {lengthToLead !== null && (
        <TargetLength label={t('leaders.toLead')} length={lengthToLead} />
      )}
    </>
  )
}
