import { useEffect, useRef, useState, type RefObject } from 'react'
import { useTranslation } from 'react-i18next'
import type { CountryCode } from '@/content/competition.ts'
import { CALM, type WindSetting } from '@/content/wind.ts'
import { createGame, type Game, type GameEvents } from '@/game.ts'
import type { JumpExplanation } from '@/simulation/jump/explainJump.ts'
import {
  isRiding,
  type Phase,
  type RidingPhase,
} from '@/simulation/jump/jump.ts'
import { createRandom } from '@/simulation/random.ts'
import { Button } from '@/ui/shared/Button.tsx'
import { CompetitionResult } from '@/ui/features/competition/CompetitionResult.tsx'
import { drawCompetition } from '@/ui/features/competition/drawCompetition.ts'
import { GateScreen } from './GateScreen.tsx'
import type { GaugeHandle } from '@/ui/features/hud/gaugeHandle.ts'
import { Hud } from '@/ui/features/hud/Hud.tsx'
import type { JumpAids } from '@/ui/features/settings/JumpSettings.tsx'
import type { JumpMode } from './JumpModeSwitch.tsx'
import { readJumpParameters } from '@/ui/features/settings/jumpTuning.ts'
import { Notice } from './Notice.tsx'
import { Panel } from '@/ui/shared/Panel.tsx'
import { RestartHint } from './RestartHint.tsx'
import { ResultPanel } from '@/ui/features/training/ResultPanel.tsx'
import { drawTrainingWind } from '@/ui/features/settings/trainingWind.ts'
import { useBestJumps } from './useBestJumps.ts'
import { useShownExplanation } from './useShownExplanation.ts'
import { NEXT_KEY, RESTART_KEY, useGameKey } from '@/ui/shared/useGameKey.ts'

const SEED_COUNT = 2 ** 32
const NO_AIDS: JumpAids = { training: false, clickMark: false }

function randomSeed(): number {
  return Math.floor(Math.random() * SEED_COUNT)
}

type GameViewProps = { isCovered: boolean }

export function GameView({ isCovered }: GameViewProps) {
  const { t } = useTranslation()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const hudRef = useRef<GaugeHandle>(null)
  const [mode, setMode] = useState<JumpMode>('training')
  const [trainingWind, setTrainingWind] = useState(CALM)
  const [competition, setCompetition] = useState(() =>
    drawCompetition(createRandom(randomSeed())),
  )
  const [aids, setAids] = useState<JumpAids>(NO_AIDS)
  const isTraining = mode === 'training'
  const nextWind = isTraining ? trainingWind : competition.wind
  const activeAids = isTraining ? aids : NO_AIDS
  const {
    phase,
    explanation,
    bestJumps,
    isPaused,
    hasLostGraphics,
    startJump,
    resume,
  } = useGame(canvasRef, hudRef, isCovered, mode, activeAids.clickMark)
  const shownExplanation = useShownExplanation(explanation, mode)
  const showsRidingHints = isTraining && isRiding(phase)
  const startNextJump = () => startJump(nextWind, mode)
  useGameKey(RESTART_KEY, showsRidingHints && !isCovered, startNextJump)
  useGameKey(NEXT_KEY, shownExplanation !== null && !isCovered, startNextJump)

  function changeMode(nextMode: JumpMode) {
    setMode(nextMode)
    if (nextMode === 'training') {
      startJump(trainingWind, nextMode)
      return
    }
    const drawnCompetition = drawCompetition(createRandom(randomSeed()))
    setCompetition(drawnCompetition)
    startJump(drawnCompetition.wind, nextMode)
  }

  function changeWind(id: WindSetting['id']) {
    const drawnWind = drawTrainingWind(id, createRandom(randomSeed()))
    setTrainingWind(drawnWind)
    startJump(drawnWind, mode)
  }

  if (hasLostGraphics) {
    return <GraphicsLostNotice />
  }

  const isWaiting = phase === 'gate' && !explanation

  return (
    <div className="relative h-dvh overflow-hidden" inert={isCovered}>
      <canvas ref={canvasRef} className="block size-full" />
      {!shownExplanation && (
        <Hud ref={hudRef} phase={phase} isTraining={activeAids.training} />
      )}
      {isWaiting && (
        <GateScreen
          mode={mode}
          jumps={bestJumps.list}
          windId={trainingWind.id}
          competitionHeadwind={competition.wind.headwind}
          aids={aids}
          onModeChange={changeMode}
          onWindChange={changeWind}
          onAidsChange={setAids}
        />
      )}
      {showsRidingHints && <RidingHints phase={phase} />}
      {isPaused && (
        <Button type="button" variant="overlay" onClick={resume}>
          {t('paused')}
        </Button>
      )}
      {shownExplanation && (
        <JumpEnd
          mode={mode}
          judges={competition.judges}
          explanation={shownExplanation}
          isRecord={bestJumps.isRecord}
          showsClickMark={activeAids.clickMark}
          onNext={startNextJump}
        />
      )}
    </div>
  )
}

function RidingHints({ phase }: { phase: RidingPhase }) {
  const { t } = useTranslation()
  return (
    <>
      <Panel className="pointer-events-none absolute top-6 left-1/2 -translate-x-1/2 px-6.5 py-3.5 text-xl font-semibold whitespace-nowrap">
        {t(`hint.${phase}`)}
      </Panel>
      <RestartHint />
    </>
  )
}

type JumpEndProps = {
  mode: JumpMode
  judges: CountryCode[]
  explanation: JumpExplanation
  isRecord: boolean
  showsClickMark: boolean
  onNext: () => void
}

function JumpEnd({
  mode,
  judges,
  explanation,
  isRecord,
  showsClickMark,
  onNext,
}: JumpEndProps) {
  if (mode === 'competition') {
    return (
      <CompetitionResult
        judges={judges}
        explanation={explanation}
        isRecord={isRecord}
        onNext={onNext}
      />
    )
  }
  return (
    <ResultPanel
      explanation={explanation}
      isRecord={isRecord}
      showsClickMark={showsClickMark}
      onAgain={onNext}
    />
  )
}

function useGame(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  hudRef: RefObject<GaugeHandle | null>,
  isCovered: boolean,
  mode: JumpMode,
  showsClickMark: boolean,
) {
  const gameRef = useRef<Game>(null)
  const [phase, setPhase] = useState<Phase>('gate')
  const [explanation, setExplanation] = useState<JumpExplanation | null>(null)
  const [clickX, setClickX] = useState<number | null>(null)
  const [isPaused, setIsPaused] = useState(false)
  const [hasLostGraphics, setHasLostGraphics] = useState(false)
  const { bestJumps, setCurrentJump, addResult } = useBestJumps(mode)
  const bestDistance = bestJumps.list[0]?.distance ?? null

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) {
      return
    }
    const game = startGame(canvas, {
      onPhase: setPhase,
      onFrame: (state) => hudRef.current?.update(state),
      onResult: (result, countsForRecord) => {
        setExplanation(result)
        setClickX(result.takeOffClick?.x ?? null)
        addResult(result.result, countsForRecord)
      },
      onPause: () => setIsPaused(true),
      onGraphicsLost: () => setHasLostGraphics(true),
    })
    if (!game) {
      return
    }
    gameRef.current = game
    game.startJump(CALM, randomSeed())
    return () => {
      gameRef.current = null
      game.dispose()
    }
  }, [canvasRef, hudRef, addResult])

  useEffect(() => {
    gameRef.current?.showRecord(bestDistance)
  }, [bestDistance])

  useEffect(() => {
    gameRef.current?.showClickMark(showsClickMark ? clickX : null)
  }, [showsClickMark, clickX])

  useEffect(() => {
    if (isCovered) {
      gameRef.current?.pause()
    }
  }, [isCovered])

  function startJump(wind: WindSetting, mode: JumpMode) {
    setCurrentJump({ windId: wind.id, mode })
    setExplanation(null)
    setIsPaused(false)
    gameRef.current?.startJump(wind, randomSeed())
  }

  function resume() {
    setIsPaused(false)
    gameRef.current?.resume()
  }

  return {
    phase,
    explanation,
    bestJumps,
    isPaused,
    hasLostGraphics,
    startJump,
    resume,
  }
}

function GraphicsLostNotice() {
  const { t } = useTranslation()
  return (
    <Notice
      title={t('graphicsLost.title')}
      description={t('graphicsLost.description')}
    >
      <Button type="button" onClick={() => window.location.reload()}>
        {t('graphicsLost.reload')}
      </Button>
    </Notice>
  )
}

function startGame(canvas: HTMLCanvasElement, events: GameEvents): Game | null {
  try {
    return createGame(
      canvas,
      events,
      import.meta.env.DEV ? readJumpParameters : undefined,
    )
  } catch (error) {
    console.error(error)
    events.onGraphicsLost()
    return null
  }
}
