import { useTranslation } from 'react-i18next'
import type { BestJumps } from '@/ui/shared/utils/bestJumps.ts'
import { CameraPanel } from '@/ui/features/settings/CameraPanel.tsx'
import { HintPanel } from '@/ui/shared/components/HintPanel.tsx'
import { MouseClick } from '@/ui/shared/components/MouseClick.tsx'
import {
  JumpSettings,
  type JumpAids,
} from '@/ui/features/settings/JumpSettings.tsx'
import type { JumpMode } from '../modes/jumpMode.ts'
import { JumpModeSwitch } from '../modes/JumpModeSwitch.tsx'
import { JumpTuningPanel } from '@/ui/features/settings/JumpTuningPanel.tsx'
import { ChangeJumperButton } from '@/ui/features/competition/setup/ChangeJumperButton.tsx'
import { EndCompetition } from '@/ui/features/competition/EndCompetition.tsx'
import { CompetitionLeaders } from '@/ui/features/competition/leaders/CompetitionLeaders.tsx'
import { BestOwnJumps } from '@/ui/features/competition/leaders/BestOwnJumps.tsx'
import { JumperBar } from '@/ui/features/competition/jump/JumperBar.tsx'
import {
  findLengthToLead,
  findLengthToTopTheList,
} from '@/ui/features/competition/leaders/leaders.ts'
import {
  findNextJump,
  placeBeforeJump,
  startNumberOf,
  type Competition,
} from '@/competition/competition.ts'
import type { useJumpModes } from '../modes/useJumpModes.ts'

type GateScreenProps = {
  mode: JumpMode
  isCovered: boolean
  jumps: BestJumps
  modes: Pick<
    ReturnType<typeof useJumpModes>,
    | 'trainingWind'
    | 'freeJump'
    | 'player'
    | 'ownJumper'
    | 'startNaming'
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
  const wind = isTraining ? modes.trainingWind.drawn : modes.freeJump.wind

  return (
    <>
      <JumpModeSwitch mode={mode} onChange={modes.changeMode} />
      {isTraining && (
        <JumpSettings
          windId={modes.trainingWind.id}
          aids={aids}
          onWindChange={modes.changeWind}
          onAidsChange={onAidsChange}
        />
      )}
      {mode !== 'competition' && (
        <>
          <BestOwnJumps
            jumps={jumps.list}
            lastPlace={jumps.lastPlace}
            athlete={modes.player}
          />
          <JumperBar
            athlete={modes.player}
            number={modes.ownJumper.number}
            place={jumps.lastPlace}
            lengthToLead={findLengthToTopTheList(jumps.list, wind.headwind)}
          />
          <ChangeJumperButton
            athlete={modes.player}
            onClick={modes.startNaming}
          />
        </>
      )}
      {mode === 'competition' && modes.competition && (
        <>
          <CompetitionLeaders competition={modes.competition} />
          <OwnTurn competition={modes.competition} />
          <EndCompetition
            variant="corner"
            isCovered={isCovered}
            onEnd={modes.leaveCompetition}
          />
        </>
      )}
      <HintPanel
        symbol={<MouseClick />}
        className="bottom-29 left-1/2 -translate-x-1/2 text-[1.375rem]"
      >
        {t('hint.gate')}
      </HintPanel>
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
      <JumperBar
        athlete={next.athlete}
        number={startNumberOf(competition, next.athlete)}
        place={placeBeforeJump(competition)}
        lengthToLead={findLengthToLead(competition)}
      />
    )
  )
}
