import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import type { Athlete } from '@/content/competition.ts'
import type { WindSetting } from '@/content/wind.ts'
import { createGame, type Game, type GameEvents } from '@/game.ts'
import type { JumpStart } from '@/competition/competition.ts'
import type { SlopeLines } from '@/render/slopeLines.ts'
import type { JumpExplanation } from '@/simulation/jump/explainJump.ts'
import type { Phase } from '@/simulation/jump/jump.ts'
import type { GaugeHandle } from '@/ui/features/hud/gaugeHandle.ts'
import { readJumpParameters } from '@/ui/features/settings/jumpTuning.ts'
import type { JumpMode } from '../modes/jumpMode.ts'
import { randomSeed } from '../randomSeed.ts'
import { useBestJumps, type CurrentJump } from './useBestJumps.ts'
import { useWatching } from './useWatching.ts'

export function useGame(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  hudRef: RefObject<GaugeHandle | null>,
  isCovered: boolean,
  mode: JumpMode,
  firstWind: WindSetting,
  showsClickMark: boolean,
) {
  const gameRef = useRef<Game>(null)
  const [phase, setPhase] = useState<Phase>('gate')
  const [isPaused, setIsPaused] = useState(false)
  const [hasLostGraphics, setHasLostGraphics] = useState(false)
  const { clickMarkX, showResult, clearResult, ...jumpResult } = useJumpResult(
    mode,
    showsClickMark,
  )

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) {
      return
    }
    const game = startGame(canvas, firstWind, {
      onPhase: setPhase,
      onFrame: (state) => hudRef.current?.update(state),
      onResult: showResult,
      onPause: () => setIsPaused(true),
      onGraphicsLost: () => setHasLostGraphics(true),
    })
    gameRef.current = game

    function endGame() {
      gameRef.current = null
      game?.dispose()
    }

    return endGame
  }, [canvasRef, hudRef, firstWind, showResult])

  const showSlopeLines = useGameView(gameRef, clickMarkX, isCovered)
  const watching = useWatching(gameRef, prepareScreen)

  function startJump(start: JumpStart, mode: JumpMode, player?: Athlete) {
    prepareScreen({ mode, player })
    gameRef.current?.startJump(start)
  }

  function prepareScreen(nextJump: CurrentJump) {
    clearResult(nextJump)
    setIsPaused(false)
  }

  function resume() {
    setIsPaused(false)
    gameRef.current?.resume()
  }

  function pause() {
    gameRef.current?.pause()
  }

  return {
    phase,
    ...jumpResult,
    isPaused,
    hasLostGraphics,
    showSlopeLines,
    ...watching,
    startJump,
    pause,
    resume,
  }
}

function useJumpResult(mode: JumpMode, showsClickMark: boolean) {
  const [explanation, setExplanation] = useState<JumpExplanation | null>(null)
  const [clickX, setClickX] = useState<number | null>(null)
  const { bestJumps, setCurrentJump, addResult, keepJumpsAfterRename } =
    useBestJumps(mode)

  const showResult = useCallback(
    (result: JumpExplanation, countsForRecord: boolean) => {
      setExplanation(result)
      setClickX(result.takeOffClick?.x ?? null)
      addResult(result, countsForRecord)
    },
    [addResult],
  )

  function clearResult(nextJump: CurrentJump) {
    setCurrentJump(nextJump)
    setExplanation(null)
    if (nextJump.mode !== mode) {
      setClickX(null)
    }
  }

  const clickMarkX = showsClickMark ? clickX : null
  return {
    explanation,
    clickMarkX,
    bestJumps,
    showResult,
    clearResult,
    keepJumpsAfterRename,
  }
}

function useGameView(
  gameRef: RefObject<Game | null>,
  clickMarkX: number | null,
  isCovered: boolean,
) {
  useEffect(() => {
    gameRef.current?.showClickMark(clickMarkX)
  }, [gameRef, clickMarkX])

  useEffect(() => {
    if (isCovered) {
      gameRef.current?.pause()
    }
  }, [gameRef, isCovered])

  return useCallback(
    (lines: SlopeLines) => gameRef.current?.showSlopeLines(lines),
    [gameRef],
  )
}

function startGame(
  canvas: HTMLCanvasElement,
  firstWind: WindSetting,
  events: GameEvents,
): Game | null {
  try {
    const game = createGame(
      canvas,
      events,
      import.meta.env.DEV ? readJumpParameters : undefined,
    )
    game.startJump({ wind: firstWind, seed: randomSeed() })
    return game
  } catch (error) {
    console.error(error)
    events.onGraphicsLost()
    return null
  }
}
