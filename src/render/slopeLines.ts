import { Group, Mesh } from 'three'
import type { Hill } from '../simulation/jump/hill.ts'
import { createCrossLine, type LineShape } from './landingMarks.ts'
import { createLineMaterial } from './lineMaterial.ts'

export type SlopeLines = {
  longest: number | null
  toBeat: number | null
}

type SlopeLineLook = { color: number; line: LineShape; edge: LineShape }

type SlopeLinesView = {
  group: Group
  show: (lines: SlopeLines) => void
  dispose: () => void
}

export const EDGE_COLOUR = 0xffffff

export const SLOPE_LINE_LOOKS: Record<keyof SlopeLines, SlopeLineLook> = {
  toBeat: {
    color: 0x2b9348,
    edge: { thickness: 1.3, lift: 0.07 },
    line: { thickness: 1, lift: 0.09 },
  },
  longest: {
    color: 0x1d6fd8,
    edge: { thickness: 0.8, lift: 0.11 },
    line: { thickness: 0.5, lift: 0.13 },
  },
}

export function createSlopeLines(hill: Hill): SlopeLinesView {
  const group = new Group()
  let disposables: { dispose: () => void }[] = []

  function addLine(distance: number | null, look: SlopeLineLook) {
    if (distance === null) {
      return
    }
    addStrip(distance, look.edge, EDGE_COLOUR)
    addStrip(distance, look.line, look.color)
  }

  function addStrip(distance: number, shape: LineShape, color: number) {
    const geometry = createCrossLine(hill, distance, shape)
    const material = createLineMaterial(color)
    const mesh = new Mesh(geometry, material)
    mesh.matrixAutoUpdate = false
    group.add(mesh)
    disposables.push(geometry, material)
  }

  function clear() {
    group.clear()
    disposables.forEach((item) => item.dispose())
    disposables = []
  }

  return {
    group,
    show({ longest, toBeat }) {
      clear()
      addLine(toBeat, SLOPE_LINE_LOOKS.toBeat)
      addLine(longest, SLOPE_LINE_LOOKS.longest)
    },
    dispose: clear,
  }
}
