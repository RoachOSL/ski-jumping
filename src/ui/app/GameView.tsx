import { useRef, useState, type ComponentProps } from 'react'
import { useTranslation } from 'react-i18next'
import { isRiding, type RidingPhase } from '@/simulation/jump/jump.ts'
import type { GaugeHandle } from '@/ui/features/hud/gaugeHandle.ts'
import { OwnJumperDialog } from '@/ui/features/competition/setup/OwnJumperDialog.tsx'
import { StartCompetition } from '@/ui/features/competition/setup/StartCompetition.tsx'
import { Hud } from '@/ui/features/hud/Hud.tsx'
import type { JumpAids } from '@/ui/features/settings/JumpSettings.tsx'
import { Button } from '@/ui/shared/components/Button.tsx'
import { Panel } from '@/ui/shared/components/Panel.tsx'
import {
  NEXT_KEY,
  PAUSE_KEY,
  RESTART_KEY,
  useGameKey,
} from '@/ui/shared/hooks/useGameKey.ts'
import { GateScreen } from './screens/GateScreen.tsx'
import { JumpEnd } from './screens/JumpEnd.tsx'
import type { JumpMode } from './modes/jumpMode.ts'
import { Notice } from './screens/Notice.tsx'
import { PauseMenu } from './screens/PauseMenu.tsx'
import { RestartHint } from './screens/RestartHint.tsx'
import { TableOnKey } from './screens/TableOnKey.tsx'
import { useSlopeLines } from './jump/useSlopeLines.ts'
import { useAutomaticNext } from './jump/useAutomaticNext.ts'
import { useGame } from './jump/useGame.ts'
import { drawFreeJump, useJumpModes } from './modes/useJumpModes.ts'
import { useShownExplanation } from './jump/useShownExplanation.ts'
import { WatchControls } from './jump/WatchControls.tsx'

const NO_AIDS: JumpAids = { training: false, clickMark: false }

type GameViewProps = { isCovered: boolean }

export function GameView({ isCovered }: GameViewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const hudRef = useRef<GaugeHandle>(null)
  const [mode, setMode] = useState<JumpMode>('free-jump')
  const [firstFreeJump] = useState(drawFreeJump)
  const [aids, setAids] = useState<JumpAids>(NO_AIDS)
  const isTraining = mode === 'training'
  const activeAids = isTraining ? aids : NO_AIDS
  const { phase, explanation, bestJumps, ...game } = useGame(
    canvasRef,
    hudRef,
    isCovered,
    mode,
    firstFreeJump.wind,
    activeAids.clickMark,
  )
  const modes = useJumpModes(mode, setMode, game, firstFreeJump)
  useSlopeLines(game.showSlopeLines, mode, bestJumps, modes.competition)
  const shownExplanation = useShownExplanation(explanation, mode)
  const showsRidingHints = isTraining && isRiding(phase)
  useGameKey(RESTART_KEY, showsRidingHints && !isCovered, modes.restartJump)
  const goOn = useGoingOn(modes, shownExplanation, isCovered)

  if (game.hasLostGraphics) {
    return <GraphicsLostNotice />
  }

  const isWaiting = phase === 'gate' && !explanation && !modes.watchedRival

  return (
    <div className="relative h-dvh overflow-hidden" inert={isCovered}>
      <canvas ref={canvasRef} className="block size-full" />
      {!shownExplanation && (
        <Hud
          ref={hudRef}
          phase={phase}
          isTraining={activeAids.training}
          isWatching={modes.watchedRival !== null}
        />
      )}
      {isWaiting && (
        <GateScreen
          mode={mode}
          isCovered={isCovered}
          jumps={bestJumps}
          modes={modes}
          aids={aids}
          onAidsChange={setAids}
        />
      )}
      {showsRidingHints && <RidingHints phase={phase} jumps={bestJumps} />}
      {shownExplanation && (
        <JumpEnd
          mode={mode}
          modes={modes}
          explanation={shownExplanation}
          isRecord={bestJumps.isRecord}
          placeOnList={bestJumps.lastPlace}
          showsClickMark={activeAids.clickMark}
          onNext={goOn}
        />
      )}
      <Overlays
        mode={mode}
        isCovered={isCovered}
        game={game}
        modes={modes}
        phase={phase}
        explanation={explanation}
      />
    </div>
  )
}

function useGoingOn(
  modes: ReturnType<typeof useJumpModes>,
  shownExplanation: ReturnType<typeof useShownExplanation>,
  isCovered: boolean,
) {
  const canGoOn = shownExplanation !== null && !isCovered && !modes.isChoosing
  useGameKey(NEXT_KEY, canGoOn, goOn)
  useAutomaticNext(canGoOn && modes.watchedRival !== null, goOn)

  function goOn() {
    modes.goOn(shownExplanation)
  }

  return goOn
}

type OverlaysProps = {
  mode: JumpMode
  isCovered: boolean
  game: ComponentProps<typeof WatchControls>['watching'] & {
    pause: () => void
    resume: () => void
    isPaused: boolean
  }
  modes: ReturnType<typeof useJumpModes>
} & Pick<ReturnType<typeof useGame>, 'phase' | 'explanation'>

function Overlays({
  isCovered,
  mode,
  game,
  modes,
  phase,
  explanation,
}: OverlaysProps) {
  const isBetweenOwnJumps =
    modes.watchedRival !== null || phase === 'gate' || explanation !== null
  const isWatchingJump = modes.watchedRival !== null && explanation === null
  useGameKey(
    PAUSE_KEY,
    isWatchingJump && !game.isPaused && !isCovered,
    game.pause,
  )

  if (modes.isNaming) {
    return (
      <OwnJumperDialog
        jumper={modes.ownJumper}
        isCovered={isCovered}
        onSave={modes.keepOwnJumper}
        onClose={modes.stopNaming}
      />
    )
  }
  if (modes.isChoosing) {
    return (
      <StartCompetition
        choices={modes.choices}
        isCovered={isCovered}
        onStart={modes.confirmChoices}
        onCancel={modes.cancelChoices}
      />
    )
  }
  return game.isPaused ? (
    <PauseMenu
      mode={mode}
      isCovered={isCovered}
      onResume={game.resume}
      onRestart={modes.restartJump}
      onMenu={() => modes.changeMode('free-jump')}
      onCompetitionEnd={modes.leaveCompetition}
    />
  ) : (
    <>
      <WatchControls watching={game} modes={modes} isJumping={!explanation} />
      <TableOnKey
        modes={modes}
        explanation={explanation}
        isAvailable={mode === 'competition' && !isCovered && isBetweenOwnJumps}
      />
    </>
  )
}

type RidingHintsProps = {
  phase: RidingPhase
  jumps: ReturnType<typeof useGame>['bestJumps']
}

function RidingHints({ phase, jumps }: RidingHintsProps) {
  const { t } = useTranslation()
  const isFirstJump = jumps.last === null

  return (
    <>
      <Panel className="pointer-events-none absolute top-6 left-1/2 grid h-19 w-190 -translate-x-1/2 content-center text-center text-[1.375rem]/7.5 font-semibold whitespace-nowrap">
        {isFirstJump && <p className="m-0">{t(`firstJumpHint.${phase}`)}</p>}
        <p className="m-0">{t(`hint.${phase}`)}</p>
      </Panel>
      <RestartHint />
    </>
  )
}

function GraphicsLostNotice() {
  const { t } = useTranslation()
  return (
    <Notice
      title={t('graphicsLost.title')}
      description={t('graphicsLost.description')}
    >
      <Button
        className="h-14 text-2xl"
        onClick={() => window.location.reload()}
      >
        {t('graphicsLost.reload')}
      </Button>
    </Notice>
  )
}
