import { useEffect, useRef, useState, type RefObject } from 'react'
import { useTranslation } from 'react-i18next'
import { CALM, type WindSetting } from '../content/wind.ts'
import { createGame, type Game, type GameEvents } from '../game.ts'
import type { JumpExplanation } from '../simulation/explainJump.ts'
import { isRiding, type Phase } from '../simulation/jump.ts'
import { addJump, NO_JUMPS, type BestJumps } from './bestJumps.ts'
import { BestJumpsPanel } from './BestJumpsPanel.tsx'
import { Button } from './Button.tsx'
import { CameraPanel } from './CameraPanel.tsx'
import type { GaugeHandle } from './gaugeHandle.ts'
import { Hud } from './Hud.tsx'
import { JumpSettings } from './JumpSettings.tsx'
import { readJumpParameters } from './jumpTuning.ts'
import { JumpTuningPanel } from './JumpTuningPanel.tsx'
import { Notice } from './Notice.tsx'
import { Panel } from './Panel.tsx'
import { ResultPanel } from './ResultPanel.tsx'

const SEED_COUNT = 2 ** 32

function randomSeed(): number {
  return Math.floor(Math.random() * SEED_COUNT)
}

type GameViewProps = { isCovered: boolean }

export function GameView({ isCovered }: GameViewProps) {
  const { t } = useTranslation()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const hudRef = useRef<GaugeHandle>(null)
  const [wind, setWind] = useState(CALM)
  const [aids, setAids] = useState({ training: false, clickMark: false })
  const {
    phase,
    explanation,
    bestJumps,
    isPaused,
    hasLostGraphics,
    startJump,
    resume,
  } = useGame(canvasRef, hudRef, isCovered, aids.clickMark)

  if (hasLostGraphics) {
    return <GraphicsLostNotice />
  }

  const isWaiting = phase === 'gate' && !explanation

  return (
    <div className="relative h-dvh overflow-hidden" inert={isCovered}>
      <canvas ref={canvasRef} className="block size-full" />
      {!explanation && (
        <Hud ref={hudRef} phase={phase} isTraining={aids.training} />
      )}
      {isWaiting && <BestJumpsPanel jumps={bestJumps.list} />}
      {isWaiting && (
        <JumpSettings
          wind={wind}
          aids={aids}
          onWindChange={(setting) => {
            setWind(setting)
            startJump(setting)
          }}
          onAidsChange={setAids}
        />
      )}
      {isWaiting && (
        <p className="pointer-events-none absolute bottom-6 left-1/2 m-0 grid h-19 -translate-x-1/2 place-items-center bg-primary px-10 text-2xl font-extrabold whitespace-nowrap text-primary-foreground">
          {t('hint.gate')}
        </p>
      )}
      {isRiding(phase) && (
        <Panel className="pointer-events-none absolute top-6 left-1/2 -translate-x-1/2 px-6.5 py-3.5 text-xl font-semibold whitespace-nowrap">
          {t(`hint.${phase}`)}
        </Panel>
      )}
      {isPaused && (
        <Button type="button" variant="overlay" onClick={resume}>
          {t('paused')}
        </Button>
      )}
      {import.meta.env.DEV && isWaiting && (
        <aside className="absolute top-6 left-1/2 grid max-h-[calc(100dvh-10rem)] w-96 -translate-x-1/2 content-start gap-2 overflow-auto">
          <CameraPanel />
          <JumpTuningPanel />
        </aside>
      )}
      {explanation && (
        <ResultPanel
          explanation={explanation}
          isRecord={bestJumps.isRecord}
          showsClickMark={aids.clickMark}
          onAgain={() => startJump(wind)}
        />
      )}
    </div>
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
