import { useEffect, useRef, useState, type RefObject } from 'react'
import { useTranslation } from 'react-i18next'
import { CALM, COMPETITION_WIND, type WindSetting } from '../content/wind.ts'
import { createGame, type Game, type GameEvents } from '../game.ts'
import type { JumpExplanation } from '../simulation/explainJump.ts'
import { isRiding, type Phase } from '../simulation/jump.ts'
import { addJump, NO_JUMPS, type BestJumps } from './bestJumps.ts'
import { Button } from './Button.tsx'
import { CompetitionResult } from './CompetitionResult.tsx'
import { GateScreen } from './GateScreen.tsx'
import type { GaugeHandle } from './gaugeHandle.ts'
import { Hud } from './Hud.tsx'
import type { JumpAids } from './JumpSettings.tsx'
import type { JumpMode } from './JumpModeSwitch.tsx'
import { readJumpParameters } from './jumpTuning.ts'
import { Notice } from './Notice.tsx'
import { Panel } from './Panel.tsx'
import { RestartHint } from './RestartHint.tsx'
import { ResultPanel } from './ResultPanel.tsx'
import { useRestartKey } from './useRestartKey.ts'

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
  const [wind, setWind] = useState(CALM)
  const [aids, setAids] = useState<JumpAids>(NO_AIDS)
  const isTraining = mode === 'training'
  const nextWind = isTraining ? wind : COMPETITION_WIND
  const activeAids = isTraining ? aids : NO_AIDS
  const {
    phase,
    explanation,
    bestJumps,
    isPaused,
    hasLostGraphics,
    startJump,
    resume,
  } = useGame(canvasRef, hudRef, isCovered, activeAids.clickMark)
  const showsRidingHints = isTraining && isRiding(phase)
  useRestartKey(showsRidingHints && !isCovered, () => startJump(nextWind))

  function changeMode(nextMode: JumpMode) {
    setMode(nextMode)
    startJump(nextMode === 'training' ? wind : COMPETITION_WIND)
  }

  if (hasLostGraphics) {
    return <GraphicsLostNotice />
  }

  const isWaiting = phase === 'gate' && !explanation

  return (
    <div className="relative h-dvh overflow-hidden" inert={isCovered}>
      <canvas ref={canvasRef} className="block size-full" />
      {!explanation && (
        <Hud ref={hudRef} phase={phase} isTraining={activeAids.training} />
      )}
      {isWaiting && (
        <GateScreen
          mode={mode}
          jumps={bestJumps.list}
          wind={wind}
          aids={aids}
          onModeChange={changeMode}
          onWindChange={(setting) => {
            setWind(setting)
            startJump(setting)
          }}
          onAidsChange={setAids}
        />
      )}
      {showsRidingHints && (
        <Panel className="pointer-events-none absolute top-6 left-1/2 -translate-x-1/2 px-6.5 py-3.5 text-xl font-semibold whitespace-nowrap">
          {t(`hint.${phase}`)}
        </Panel>
      )}
      {showsRidingHints && <RestartHint />}
      {isPaused && (
        <Button type="button" variant="overlay" onClick={resume}>
          {t('paused')}
        </Button>
      )}
      {explanation && (
        <JumpEnd
          mode={mode}
          explanation={explanation}
          isRecord={bestJumps.isRecord}
          showsClickMark={activeAids.clickMark}
          onNext={() => startJump(nextWind)}
        />
      )}
    </div>
  )
}

type JumpEndProps = {
  mode: JumpMode
  explanation: JumpExplanation
  isRecord: boolean
  showsClickMark: boolean
  onNext: () => void
}

function JumpEnd({
  mode,
  explanation,
  isRecord,
  showsClickMark,
  onNext,
}: JumpEndProps) {
  if (mode === 'competition') {
    return (
      <CompetitionResult
        result={explanation.result}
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
  showsClickMark: boolean,
) {
  const gameRef = useRef<Game>(null)
  const windIdRef = useRef(CALM.id)
  const [phase, setPhase] = useState<Phase>('gate')
  const [explanation, setExplanation] = useState<JumpExplanation | null>(null)
  const [bestJumps, setBestJumps] = useState<BestJumps>(NO_JUMPS)
  const [clickX, setClickX] = useState<number | null>(null)
  const [isPaused, setIsPaused] = useState(false)
  const [hasLostGraphics, setHasLostGraphics] = useState(false)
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
        const windId = windIdRef.current
        setExplanation(result)
        setClickX(result.takeOffClick?.x ?? null)
        setBestJumps((previous) =>
          addJump(previous, result.result, windId, countsForRecord),
        )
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
  }, [canvasRef, hudRef])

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

  function startJump(wind: WindSetting) {
    windIdRef.current = wind.id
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
