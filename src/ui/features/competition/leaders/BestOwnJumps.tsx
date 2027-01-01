import { useTranslation } from 'react-i18next'
import type { Athlete } from '@/content/competition.ts'
import type { BestJump } from '@/ui/shared/utils/bestJumps.ts'
import { Leaderboard } from './Leaderboard.tsx'

type BestOwnJumpsProps = {
  jumps: BestJump[]
  lastPlace: number | null
  athlete: Athlete
}

export function BestOwnJumps({ jumps, lastPlace, athlete }: BestOwnJumpsProps) {
  const { t } = useTranslation()
  const rows = jumps.map((jump, index) => {
    const place = index + 1
    return {
      id: jump.id,
      place,
      athlete,
      distance: jump.distance,
      points: jump.points,
      isHighlighted: place === lastPlace,
    }
  })
  const board = <Leaderboard title={t('bestJumps.title')} rows={rows} />

  if (jumps.length === 0) {
    return (
      <>
        <p className="sr-only">{t('bestJumps.empty')}</p>
        {board}
      </>
    )
  }

  return board
}
