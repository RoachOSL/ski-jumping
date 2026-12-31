import { useTranslation } from 'react-i18next'
import type { BestJump } from '@/ui/shared/bestJumps.ts'
import { BestJumpsPanel } from '@/ui/features/training/BestJumpsPanel.tsx'
import { CameraPanel } from '@/ui/features/settings/CameraPanel.tsx'
import { PRIMARY_LOOK } from '@/ui/shared/Button.tsx'
import {
  JumpSettings,
  type JumpAids,
} from '@/ui/features/settings/JumpSettings.tsx'
import type { TrainingWind } from '@/ui/features/settings/trainingWind.ts'
import { JumpModeSwitch, type JumpMode } from './JumpModeSwitch.tsx'
import { JumpTuningPanel } from '@/ui/features/settings/JumpTuningPanel.tsx'
import type { Competition } from '@/competition/competition.ts'
import { EndCompetition } from '@/ui/features/competition/EndCompetition.tsx'
import { CompetitionLeaders } from '@/ui/features/competition/CompetitionLeaders.tsx'
import { BestFreeJumps } from '@/ui/features/competition/BestFreeJumps.tsx'

type GateScreenProps = {
  mode: JumpMode
  jumps: BestJump[]
  trainingWind: TrainingWind
  freeJumpHeadwind: number
  competition: Competition | null
  aids: JumpAids
  onModeChange: (mode: JumpMode) => void
  onCompetitionEnd: () => void
  onWindChange: (wind: TrainingWind) => void
  onAidsChange: (aids: JumpAids) => void
}

export function GateScreen({
  mode,
  jumps,
  trainingWind,
  freeJumpHeadwind,
  competition,
  aids,
  onModeChange,
  onCompetitionEnd,
  onWindChange,
  onAidsChange,
}: GateScreenProps) {
  const { t } = useTranslation()
  const isTraining = mode === 'training'

  return (
    <>
      <JumpModeSwitch mode={mode} onChange={onModeChange} />
      {isTraining && (
        <>
          <BestJumpsPanel jumps={jumps} />
          <JumpSettings
            wind={trainingWind}
            aids={aids}
            onWindChange={onWindChange}
            onAidsChange={onAidsChange}
          />
        </>
      )}
      {mode === 'free-jump' && (
        <BestFreeJumps jumps={jumps} averageHeadwind={freeJumpHeadwind} />
      )}
      {mode === 'competition' && competition && (
        <>
          <CompetitionLeaders competition={competition} />
          <EndCompetition onEnd={onCompetitionEnd} />
        </>
      )}
      <p
        className={`pointer-events-none absolute bottom-6 left-1/2 m-0 grid h-19 -translate-x-1/2 place-items-center text-2xl whitespace-nowrap ${PRIMARY_LOOK}`}
      >
        {t('hint.gate')}
      </p>
      {import.meta.env.DEV && isTraining && (
        <aside className="absolute top-6 left-1/2 grid max-h-[calc(100dvh-10rem)] w-96 -translate-x-1/2 content-start gap-2 overflow-auto">
          <CameraPanel />
          <JumpTuningPanel />
        </aside>
      )}
    </>
  )
}
