import { useEffect, useRef, useState, type RefObject } from 'react'
import { useTranslation } from 'react-i18next'
import { CALM, WIND_SETTINGS, type WindSetting } from '../content/wind.ts'
import {
  createGame,
  type Game,
  type GameEvents,
  type JumpStart,
} from '../game.ts'
import type { JumpExplanation } from '../simulation/explainJump.ts'
import type { Phase } from '../simulation/jump.ts'
import { CameraPanel } from './CameraPanel.tsx'
import { Hud, type HudHandle } from './Hud.tsx'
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
  const [isTraining, setIsTraining] = useState(false)
  const {
    phase,
    explanation,
    longest,
    isPaused,
    hasLostGraphics,
    startJump,
    resume,
  } = useGame(canvasRef, hudRef, isCovered)

  if (hasLostGraphics) {
    return <GraphicsLostNotice />
  }

  const flightHint = isTraining ? 'trainingFlight' : 'flight'
  const isWaiting = phase === 'gate' && !explanation

  return (
    <div className="game" inert={isCovered}>
      <canvas ref={canvasRef} className="game-canvas" />
      <Hud ref={hudRef} phase={phase} isTraining={isTraining} />
      {isWaiting && (
        <JumpSettings
          wind={wind}
          isTraining={isTraining}
          onWindChange={(setting) => {
            setWind(setting)
            startJump('gate', setting)
          }}
          onTrainingChange={setIsTraining}
        />
      )}
      {(phase === 'gate' || phase === 'inrun' || phase === 'flight') && (
        <p className="hint">
          {t(`hint.${phase === 'flight' ? flightHint : phase}`)}
        </p>
      )}
      {isPaused && (
        <button type="button" className="pause" onClick={resume}>
          {t('paused')}
        </button>
      )}
      {import.meta.env.DEV && (isWaiting || explanation) && <CameraPanel />}
      {explanation && (
        <ResultPanel
          explanation={explanation}
          isRecord={longest.isNew}
          onAgain={() => startJump('close-to-edge', wind)}
          onFromTop={() => startJump('gate', wind)}
        />
      )}
    </div>
  )
}

function useGame(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  hudRef: RefObject<HudHandle | null>,
  isCovered: boolean,
) {
  const gameRef = useRef<Game>(null)
  const [phase, setPhase] = useState<Phase>('gate')
  const [explanation, setExplanation] = useState<JumpExplanation | null>(null)
  const [longest, setLongest] = useState<LongestJump>({
    distance: null,
    isNew: false,
  })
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
      onResult: (result) => {
        setExplanation(result)
        setLongest((previous) => updateLongestJump(previous, result.result))
      },
      onPause: () => setIsPaused(true),
      onGraphicsLost: () => setHasLostGraphics(true),
    })
    if (!game) {
      return
    }
    gameRef.current = game
    game.startJump('gate', CALM, randomSeed())
    return () => {
      gameRef.current = null
      game.dispose()
    }
  }, [canvasRef, hudRef])

  useEffect(() => {
    gameRef.current?.showRecord(longest.distance)
  }, [longest.distance])

  useEffect(() => {
    if (isCovered) {
      gameRef.current?.pause()
    }
  }, [isCovered])

  function startJump(start: JumpStart, wind: WindSetting) {
    setExplanation(null)
    setIsPaused(false)
    gameRef.current?.startJump(start, wind, randomSeed())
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

type JumpSettingsProps = {
  wind: WindSetting
  isTraining: boolean
  onWindChange: (wind: WindSetting) => void
  onTrainingChange: (isTraining: boolean) => void
}

function JumpSettings({
  wind,
  isTraining,
  onWindChange,
  onTrainingChange,
}: JumpSettingsProps) {
  const { t } = useTranslation()
  return (
    <div className="wind-choice" role="group" aria-label={t('jumpSettings')}>
      {WIND_SETTINGS.map((setting) => (
        <button
          key={setting.id}
          type="button"
          aria-pressed={setting.id === wind.id}
          onClick={() => onWindChange(setting)}
        >
          {t(`wind.${setting.id}`)}
        </button>
      ))}
      <button
        type="button"
        className="training"
        aria-pressed={isTraining}
        onClick={() => onTrainingChange(!isTraining)}
      >
        {t('training')}
      </button>
    </div>
  )
}

function GraphicsLostNotice() {
  const { t } = useTranslation()
  return (
    <Notice
      title={t('graphicsLost.title')}
      description={t('graphicsLost.description')}
    >
      <button type="button" onClick={() => window.location.reload()}>
        {t('graphicsLost.reload')}
      </button>
    </Notice>
  )
}

function startGame(canvas: HTMLCanvasElement, events: GameEvents): Game | null {
  try {
    return createGame(canvas, events)
  } catch (error) {
    console.error(error)
    events.onGraphicsLost()
    return null
  }
}
