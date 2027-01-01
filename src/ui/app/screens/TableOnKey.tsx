import { useTranslation } from 'react-i18next'
import { addJump, type PlayedJump } from '@/competition/competition.ts'
import { PresentTable } from '@/ui/features/competition/tables/PresentTable.tsx'
import { HintPanel } from '@/ui/shared/components/HintPanel.tsx'
import { KeyCap } from '@/ui/shared/components/KeyCap.tsx'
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
    <HintPanel
      symbol={<KeyCap>{TABLE_KEY}</KeyCap>}
      className="top-6 left-1/2 -translate-x-1/2 text-xl"
    >
      {t('presentTable.hint')}
    </HintPanel>
  )
}
