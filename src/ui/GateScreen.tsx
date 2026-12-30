import { useTranslation } from 'react-i18next'
import type { WindSetting } from '../content/wind.ts'
import type { BestJump } from './bestJumps.ts'
import { BestJumpsPanel } from './BestJumpsPanel.tsx'
import { CameraPanel } from './CameraPanel.tsx'
import { JumpSettings, type JumpAids } from './JumpSettings.tsx'
import { JumpModeSwitch, type JumpMode } from './JumpModeSwitch.tsx'
import { JumpTuningPanel } from './JumpTuningPanel.tsx'
import { LeadersPanel } from './LeadersPanel.tsx'

type GateScreenProps = {
  mode: JumpMode
  jumps: BestJump[]
  windId: WindSetting['id']
  competitionHeadwind: number
  aids: JumpAids
  onModeChange: (mode: JumpMode) => void
  onWindChange: (windId: WindSetting['id']) => void
  onAidsChange: (aids: JumpAids) => void
}

export function GateScreen({
  mode,
  jumps,
  windId,
  competitionHeadwind,
  aids,
  onModeChange,
  onWindChange,
  onAidsChange,
}: GateScreenProps) {
  const { t } = useTranslation()
  const isTraining = mode === 'training'

  return (
    <>
      <JumpModeSwitch mode={mode} onChange={onModeChange} />
      {isTraining ? (
        <>
          <BestJumpsPanel jumps={jumps} />
          <JumpSettings
            windId={windId}
            aids={aids}
            onWindChange={onWindChange}
            onAidsChange={onAidsChange}
          />
        </>
      ) : (
        <LeadersPanel averageHeadwind={competitionHeadwind} />
      )}
      <p className="pointer-events-none absolute bottom-6 left-1/2 m-0 grid h-19 -translate-x-1/2 place-items-center bg-primary px-10 text-2xl font-extrabold whitespace-nowrap text-primary-foreground">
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
