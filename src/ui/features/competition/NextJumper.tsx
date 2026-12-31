import { useTranslation } from 'react-i18next'
import type { Athlete } from '@/content/competition.ts'
import { createOneDecimalFormat } from '@/ui/shared/oneDecimalFormat.ts'
import { Panel } from '@/ui/shared/Panel.tsx'
import { Country } from './Country.tsx'

const TITLE_ID = 'next-jumper-title'

export type JumpTarget = {
  place: number | null
  lengthToLead: number | null
}

type NextJumperProps = { athlete: Athlete } & JumpTarget

export function NextJumper({ athlete, ...target }: NextJumperProps) {
  return (
    <Panel
      className="pointer-events-none absolute bottom-28 left-1/2 grid w-120 -translate-x-1/2 gap-3 px-5 py-3.5"
      aria-labelledby={TITLE_ID}
    >
      <h2 id={TITLE_ID} className={JUMPER_TITLE}>
        <JumperName athlete={athlete} />
      </h2>
      <JumpTargetLine {...target} />
    </Panel>
  )
}

export const JUMPER_TITLE =
  'm-0 flex items-center justify-between gap-4 text-[1.375rem]/tight font-bold'

export function JumperName({ athlete }: { athlete: Athlete }) {
  return (
    <>
      {athlete.name}
      <Country code={athlete.country} />
    </>
  )
}

export function JumpTargetLine({ place, lengthToLead }: JumpTarget) {
  const { t, i18n } = useTranslation()
  const format = createOneDecimalFormat(i18n.language)

  if (place === null && lengthToLead === null) {
    return null
  }
  return (
    <p className="m-0 flex justify-between gap-4 text-lg">
      {place !== null && <span>{t('watch.placeSoFar', { place })}</span>}
      {lengthToLead !== null && (
        <span>
          {t('watch.toLead', {
            length: t('result.length', { metres: format.format(lengthToLead) }),
          })}
        </span>
      )}
    </p>
  )
}
