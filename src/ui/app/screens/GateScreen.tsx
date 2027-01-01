import { useTranslation } from 'react-i18next'
import { cn } from '@/ui/shared/utils/cn.ts'
import type { BestJump } from '@/ui/shared/utils/bestJumps.ts'
import { BestJumpsPanel } from '@/ui/features/training/BestJumpsPanel.tsx'
import { CameraPanel } from '@/ui/features/settings/CameraPanel.tsx'
import { PRIMARY_LOOK } from '@/ui/shared/components/Button.tsx'
import {
  JumpSettings,
  type JumpAids,
} from '@/ui/features/settings/JumpSettings.tsx'
import type { JumpMode } from '../modes/jumpMode.ts'
import { JumpModeSwitch } from '../modes/JumpModeSwitch.tsx'
import { JumpTuningPanel } from '@/ui/features/settings/JumpTuningPanel.tsx'
import { EndCompetition } from '@/ui/features/competition/EndCompetition.tsx'
import { CompetitionLeaders } from '@/ui/features/competition/leaders/CompetitionLeaders.tsx'
import { BestFreeJumps } from '@/ui/features/competition/leaders/BestFreeJumps.tsx'
import { NextJumper } from '@/ui/features/competition/jump/NextJumper.tsx'
import { findLengthToLead } from '@/ui/features/competition/leaders/leaders.ts'
import {
  findNextJump,
  placeBeforeJump,
  type Competition,
} from '@/competition/competition.ts'
import type { useJumpModes } from '../modes/useJumpModes.ts'

type GateScreenProps = {
  mode: JumpMode
  isCovered: boolean
  jumps: BestJump[]
  modes: Pick<
    ReturnType<typeof useJumpModes>,
    | 'trainingWind'
    | 'freeJump'
    | 'competition'
    | 'changeMode'
    | 'leaveCompetition'
    | 'changeWind'
  >
  aids: JumpAids
  onAidsChange: (aids: JumpAids) => void
}

export function GateScreen({
  mode,
  isCovered,
  jumps,
  modes,
  aids,
  onAidsChange,
}: GateScreenProps) {
  const { t } = useTranslation()
  const isTraining = mode === 'training'

  return (
    <>
      <JumpModeSwitch mode={mode} onChange={modes.changeMode} />
      {isTraining && (
        <>
          <BestJumpsPanel jumps={jumps} />
          <JumpSettings
            windId={modes.trainingWind.id}
            aids={aids}
            onWindChange={modes.changeWind}
            onAidsChange={onAidsChange}
          />
        </>
      )}
      {mode === 'free-jump' && (
        <BestFreeJumps
          jumps={jumps}
          averageHeadwind={modes.freeJump.wind.headwind}
        />
      )}
      {mode === 'competition' && modes.competition && (
        <>
          <CompetitionLeaders competition={modes.competition} />
          <OwnTurn competition={modes.competition} />
          <EndCompetition
            isCovered={isCovered}
            onEnd={modes.leaveCompetition}
          />
        </>
      )}
      <p
        className={cn(
          'pointer-events-none absolute bottom-6 left-1/2 m-0 grid h-19 -translate-x-1/2 place-items-center text-2xl whitespace-nowrap',
          PRIMARY_LOOK,
        )}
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

function OwnTurn({ competition }: { competition: Competition }) {
  const next = findNextJump(competition)
  return (
    next && (
      <NextJumper
        athlete={next.athlete}
        place={placeBeforeJump(competition)}
        lengthToLead={findLengthToLead(competition)}
      />
    )
  )
}
