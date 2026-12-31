import { useCallback, useEffect, useRef, useState, type RefObject } from 'react'
import type { WindSetting } from '@/content/wind.ts'
import { createGame, type Game, type GameEvents } from '@/game.ts'
import type { JumpStart } from '@/competition/competition.ts'
import type { JumpExplanation } from '@/simulation/jump/explainJump.ts'
import type { Phase } from '@/simulation/jump/jump.ts'
import type { GaugeHandle } from '@/ui/features/hud/gaugeHandle.ts'
import { readJumpParameters } from '@/ui/features/settings/jumpTuning.ts'
import type { BestJumps } from '@/ui/shared/bestJumps.ts'
import type { JumpMode } from './JumpModeSwitch.tsx'
import { drawStart } from './jumpStart.ts'
import { useBestJumps, type CurrentJump } from './useBestJumps.ts'
import { useJumpStarts } from './useJumpStarts.ts'

export function useGame(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  hudRef: RefObject<GaugeHandle | null>,
  isCovered: boolean,
  mode: JumpMode,
  firstWind: WindSetting,
  showsClickMark: boolean,
) {
  const gameRef = useRef<Game>(null)
  const [firstStart] = useState(() => drawStart(firstWind))
  const [phase, setPhase] = useState<Phase>('gate')
  const [isPaused, setIsPaused] = useState(false)
  const [hasLostGraphics, setHasLostGraphics] = useState(false)
  const { explanation, clickMarkX, bestJumps, showResult, clearResult } =
    useJumpResult(mode, firstWind.id, showsClickMark)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) {
      return
    }
    const game = startGame(canvas, firstStart, {
      onPhase: setPhase,
      onFrame: (state) => hudRef.current?.update(state),
      onResult: showResult,
      onPause: () => setIsPaused(true),
      onGraphicsLost: () => setHasLostGraphics(true),
    })
    gameRef.current = game
    return () => {
      gameRef.current = null
      game?.dispose()
    }
  }, [canvasRef, hudRef, firstStart, showResult])

  useGameView(gameRef, bestJumps, clickMarkX, isCovered)
  const starts = useJumpStarts(gameRef, firstStart, mode, prepareScreen)

  function prepareScreen(nextJump: CurrentJump) {
    clearResult(nextJump)
    setIsPaused(false)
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
    ...starts,
    resume,
  }
}

function useJumpResult(
  mode: JumpMode,
  firstWindId: WindSetting['id'],
  showsClickMark: boolean,
) {
  const [explanation, setExplanation] = useState<JumpExplanation | null>(null)
  const [clickX, setClickX] = useState<number | null>(null)
  const { bestJumps, setCurrentJump, addResult } = useBestJumps(
    mode,
    firstWindId,
  )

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
  return { explanation, clickMarkX, bestJumps, showResult, clearResult }
}

function useGameView(
  gameRef: RefObject<Game | null>,
  bestJumps: BestJumps,
  clickMarkX: number | null,
  isCovered: boolean,
) {
  useEffect(() => {
    gameRef.current?.showRecord(bestJumps.longest)
  }, [gameRef, bestJumps.longest])

  useEffect(() => {
    gameRef.current?.showClickMark(clickMarkX)
  }, [gameRef, clickMarkX])

  useEffect(() => {
    if (isCovered) {
      gameRef.current?.pause()
    }
  }, [gameRef, isCovered])
}

function startGame(
  canvas: HTMLCanvasElement,
  firstStart: JumpStart,
  events: GameEvents,
): Game | null {
  try {
    const game = createGame(
      canvas,
      events,
      import.meta.env.DEV ? readJumpParameters : undefined,
    )
    game.startJump(firstStart)
    return game
  } catch (error) {
    console.error(error)
    events.onGraphicsLost()
    return null
  }
}
