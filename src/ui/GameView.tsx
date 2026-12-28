import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { CALM, WIND_SETTINGS } from '../content/wind.ts'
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
import { Notice } from './Notice.tsx'
import { ResultPanel } from './ResultPanel.tsx'

export function GameView() {
  const { t } = useTranslation()
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const hudRef = useRef<HudHandle>(null)
  const gameRef = useRef<Game>(null)
  const jumpCountRef = useRef(0)
  const [phase, setPhase] = useState<Phase>('gate')
  const [explanation, setExplanation] = useState<JumpExplanation | null>(null)
  const [longest, setLongest] = useState<number | null>(null)
  const [isPaused, setIsPaused] = useState(false)
  const [hasLostGraphics, setHasLostGraphics] = useState(false)
  const [wind, setWind] = useState(CALM)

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
        if (result.result.landingStyle !== 'fall') {
          setLongest((previous) =>
            Math.max(previous ?? 0, result.result.distance),
          )
        }
      },
      onPause: () => setIsPaused(true),
      onGraphicsLost: () => setHasLostGraphics(true),
    })
    if (!game) {
      return
    }
    gameRef.current = game
    game.startJump('gate', CALM, nextSeed())
    return () => {
      gameRef.current = null
      game.dispose()
    }
  }, [])

  useEffect(() => {
    gameRef.current?.showRecord(longest)
  }, [longest])

  function nextSeed(): number {
    jumpCountRef.current += 1
    return jumpCountRef.current
  }

  function startJump(start: JumpStart, chosenWind = wind) {
    setExplanation(null)
    setIsPaused(false)
    gameRef.current?.startJump(start, chosenWind, nextSeed())
  }

  function resume() {
    setIsPaused(false)
    gameRef.current?.resume()
  }

  if (hasLostGraphics) {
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

  const isWaiting = phase === 'gate' && !explanation

  return (
    <div className="game">
      <canvas ref={canvasRef} className="game-canvas" />
      <Hud ref={hudRef} phase={phase} />
      {isWaiting && (
        <div className="wind-choice" role="group" aria-label={t('hud.wind')}>
          {WIND_SETTINGS.map((setting) => (
            <button
              key={setting.id}
              type="button"
              aria-pressed={setting.id === wind.id}
              onClick={() => {
                setWind(setting)
                startJump('gate', setting)
              }}
            >
              {t(`wind.${setting.id}`)}
            </button>
          ))}
        </div>
      )}
      {(phase === 'gate' || phase === 'inrun' || phase === 'flight') && (
        <p className="hint">{t(`hint.${phase}`)}</p>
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
          isRecord={
            explanation.result.landingStyle !== 'fall' &&
            explanation.result.distance === longest
          }
          onAgain={() => startJump('close-to-edge')}
          onFromTop={() => startJump('gate')}
        />
      )}
    </div>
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
