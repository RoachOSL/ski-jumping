import { useTranslation } from 'react-i18next'
import { addJump, type PlayedJump } from '@/competition/competition.ts'
import { PresentTable } from '@/ui/features/competition/tables/PresentTable.tsx'
import { Panel } from '@/ui/shared/components/Panel.tsx'
import { TABLE_KEY, useHeldKey } from '@/ui/shared/hooks/useHeldKey.ts'
import type { useJumpModes } from '../modes/useJumpModes.ts'

type TableOnKeyProps = {
  modes: Pick<ReturnType<typeof useJumpModes>, 'competition' | 'isRoundOver'>
  explanation: PlayedJump | null
  isAvailable: boolean
}

export function TableOnKey({
  modes,
  explanation,
  isAvailable,
}: TableOnKeyProps) {
  const isShown =
    isAvailable && modes.competition !== null && !modes.isRoundOver
  const isHeld = useHeldKey(TABLE_KEY, isShown)
  if (!isShown || !modes.competition) {
    return null
  }
  const competition =
    explanation === null
      ? modes.competition
      : addJump(modes.competition, explanation)
  return isHeld ? (
    <PresentTable
      competition={competition}
      hasJustJumped={explanation !== null}
    />
  ) : (
    <TableHint />
  )
}

function TableHint() {
  const { t } = useTranslation()

  return (
    <Panel className="pointer-events-none absolute top-6 left-1/2 flex -translate-x-1/2 items-center gap-3.5 px-5 py-3.5 text-lg font-semibold">
      <kbd className="grid h-8 place-items-center bg-primary px-2 font-bold text-primary-foreground [font-family:inherit]">
        {TABLE_KEY}
      </kbd>
      {t('presentTable.hint')}
    </Panel>
  )
}
