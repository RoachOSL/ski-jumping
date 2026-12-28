import { useEffect, useRef, useState, type RefObject } from 'react'
import { useTranslation } from 'react-i18next'
import { CALM, type WindSetting } from '../content/wind.ts'
import { createGame, type Game, type GameEvents } from '../game.ts'
import type { JumpExplanation } from '../simulation/explainJump.ts'
import type { Phase } from '../simulation/jump.ts'
import { Button } from './Button.tsx'
import { CameraPanel } from './CameraPanel.tsx'
import { Hud, type HudHandle } from './Hud.tsx'
import { JumpSettings } from './JumpSettings.tsx'
import { readJumpParameters } from './jumpTuning.ts'
import { JumpTuningPanel } from './JumpTuningPanel.tsx'
import { updateLongestJump, type LongestJump } from './longestJump.ts'
import { Notice } from './Notice.tsx'
import { ResultPanel } from './ResultPanel.tsx'

const SEED_COUNT = 2 ** 32

function randomSeed(): number {
  return Math.floor(Math.random() * SEED_COUNT)
}

type GameViewProps = { isCovered: boolean }

export function GameView({ isCovered }: GameViewProps) {
  const { t } = useTranslation()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const hudRef = useRef<HudHandle>(null)
  const [wind, setWind] = useState(CALM)
  const [aids, setAids] = useState({ training: false, clickMark: false })
  const {
    phase,
    explanation,
    longest,
    isPaused,
    hasLostGraphics,
    startJump,
    resume,
  } = useGame(canvasRef, hudRef, isCovered, aids.clickMark)

  if (hasLostGraphics) {
    return <GraphicsLostNotice />
  }

  const flightHint = aids.training ? 'trainingFlight' : 'flight'
  const isWaiting = phase === 'gate' && !explanation

  return (
    <div className="relative h-dvh overflow-hidden" inert={isCovered}>
      <canvas ref={canvasRef} className="block size-full" />
      <Hud ref={hudRef} phase={phase} isTraining={aids.training} />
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
      {(phase === 'gate' || phase === 'inrun' || phase === 'flight') && (
        <p
          data-phase={phase}
          className="pointer-events-none absolute bottom-5 left-1/2 m-0 max-w-[60%] -translate-x-1/2 rounded-[10px] bg-panel px-4.5 py-3 text-center data-[phase=inrun]:max-w-[46%]"
        >
          {t(`hint.${phase === 'flight' ? flightHint : phase}`)}
        </p>
      )}
      {isPaused && (
        <Button type="button" variant="overlay" onClick={resume}>
          {t('paused')}
        </Button>
      )}
      {import.meta.env.DEV && (isWaiting || explanation) && (
        <aside className="absolute top-18 left-4 grid max-h-[calc(100dvh-190px)] w-100 content-start gap-2 overflow-auto">
          <CameraPanel />
          <JumpTuningPanel />
        </aside>
      )}
      {explanation && (
        <ResultPanel
          explanation={explanation}
          isRecord={longest.isNew}
          showsClickMark={aids.clickMark}
          onAgain={() => startJump(wind)}
        />
      )}
    </div>
  )
}

function useGame(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  hudRef: RefObject<HudHandle | null>,
  isCovered: boolean,
  showsClickMark: boolean,
) {
  const gameRef = useRef<Game>(null)
  const [phase, setPhase] = useState<Phase>('gate')
  const [explanation, setExplanation] = useState<JumpExplanation | null>(null)
  const [longest, setLongest] = useState<LongestJump>({
    distance: null,
    isNew: false,
  })
  const [clickX, setClickX] = useState<number | null>(null)
  const [isPaused, setIsPaused] = useState(false)
  const [hasLostGraphics, setHasLostGraphics] = useState(false)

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
        setLongest((previous) =>
          updateLongestJump(previous, result.result, countsForRecord),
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
    gameRef.current?.showRecord(longest.distance)
  }, [longest.distance])

  useEffect(() => {
    gameRef.current?.showClickMark(showsClickMark ? clickX : null)
  }, [showsClickMark, clickX])

  useEffect(() => {
    if (isCovered) {
      gameRef.current?.pause()
    }
  }, [isCovered])

  function startJump(wind: WindSetting) {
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
    longest,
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
