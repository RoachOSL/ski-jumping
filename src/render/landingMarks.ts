import {
  CanvasTexture,
  Group,
  Mesh,
  MeshBasicMaterial,
  PlaneGeometry,
  SRGBColorSpace,
  type BufferGeometry,
} from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import type { Hill } from '../simulation/jump/hill.ts'
import { landingBands, type LandingBand } from './landingBands.ts'
import { landingHalfWidth } from './landingWidth.ts'
import { createLineMaterial } from './lineMaterial.ts'
import { SIDES } from './side.ts'
import { createSurface, spread } from './surface.ts'

const FIRST_MARKED_DISTANCE = 60
const LAST_BOARD_DISTANCE = 150
const LINE_STEP = 5
const BOARD_STEP = 10
const METRE_LINE = { thickness: 0.12, lift: 0.04 }
const MAIN_LINE = { thickness: 0.45, lift: 0.05 }
const DASH = { length: 1.2, gap: 0.8 }
const BAND = { width: 0.9, lift: 0.03 }
const BOARD = { besideSlope: 1.8, above: 1.1 }

const COLOURS = {
  metreLine: 0x8fa3b5,
  red: 0xd7263d,
  blue: 0x1d5fbf,
  green: 0x2b9348,
  fallLine: 0x47565a,
}

export type LandingMarks = { group: Group; dispose: () => void }
export type LineShape = { thickness: number; lift: number }

export function createLandingMarks(hill: Hill): LandingMarks {
  const group = new Group()
  const disposables: { dispose: () => void }[] = []

  addMetreLines()
  add(createCrossLine(hill, hill.kPoint, MAIN_LINE), COLOURS.red)
  add(createDashedLine(hill, hill.hillSize, MAIN_LINE), COLOURS.red)
  add(
    createDashedLine(hill, hill.fallLineDistance, MAIN_LINE),
    COLOURS.fallLine,
  )
  const { blue, red, green } = landingBands(hill)
  add(createSideBands(hill, blue), COLOURS.blue)
  add(createSideBands(hill, red), COLOURS.red)
  add(createSideBands(hill, green), COLOURS.green)
  distancesUntil(LAST_BOARD_DISTANCE, BOARD_STEP).forEach(addBoards)

  function addMetreLines() {
    const lines = distancesUntil(hill.hillSize, LINE_STEP)
      .filter((distance) => distance !== hill.kPoint)
      .map((distance) => createCrossLine(hill, distance, METRE_LINE))
    add(join(lines), COLOURS.metreLine)
  }

  function addBoards(distance: number) {
    const texture = createNumberTexture(String(distance))
    const material = new MeshBasicMaterial({ map: texture })
    const geometry = new PlaneGeometry(2.4, 1.2)
    disposables.push(texture, material, geometry)
    const x = hill.xAtDistance(distance)
    for (const direction of SIDES) {
      const board = new Mesh(geometry, material)
      board.position.set(
        direction * (landingHalfWidth(x) + BOARD.besideSlope),
        hill.landing.heightAt(x) + BOARD.above,
        -x,
      )
      group.add(board)
    }
  }

  function add(geometry: BufferGeometry, color: number) {
    const material = createLineMaterial(color)
    const mesh = new Mesh(geometry, material)
    mesh.matrixAutoUpdate = false
    group.add(mesh)
    disposables.push(geometry, material)
  }

  return {
    group,
    dispose: () => disposables.forEach((item) => item.dispose()),
  }
}

export function createCrossLine(
  hill: Hill,
  distance: number,
  shape: LineShape,
): BufferGeometry {
  const halfWidth = landingHalfWidth(hill.xAtDistance(distance))
  return createLinePart(hill, distance, shape, -halfWidth, halfWidth)
}

function createDashedLine(
  hill: Hill,
  distance: number,
  shape: LineShape,
): BufferGeometry {
  const halfWidth = landingHalfWidth(hill.xAtDistance(distance))
  const dashes: BufferGeometry[] = []
  for (
    let start = -halfWidth;
    start < halfWidth;
    start += DASH.length + DASH.gap
  ) {
    const end = Math.min(start + DASH.length, halfWidth)
    dashes.push(createLinePart(hill, distance, shape, start, end))
  }
  return join(dashes)
}

function createLinePart(
  hill: Hill,
  distance: number,
  { thickness, lift }: LineShape,
  leftSide: number,
  rightSide: number,
): BufferGeometry {
  const x = hill.xAtDistance(distance)
  const heightAt = (position: number) => hill.landing.heightAt(position) + lift
  return createSurface(
    [x - thickness / 2, x + thickness / 2],
    (position) => ({ side: leftSide, height: heightAt(position) }),
    (position) => ({ side: rightSide, height: heightAt(position) }),
  )
}

function createSideBands(hill: Hill, { from, to }: LandingBand) {
  const positions = spread(hill.xAtDistance(from), hill.xAtDistance(to), 1)
  const heightAt = (x: number) => hill.landing.heightAt(x) + BAND.lift
  return join(
    SIDES.map((direction) =>
      createSurface(
        positions,
        (x) => ({ side: direction * landingHalfWidth(x), height: heightAt(x) }),
        (x) => ({
          side: direction * (landingHalfWidth(x) - BAND.width),
          height: heightAt(x),
        }),
      ),
    ),
  )
}

function join(parts: BufferGeometry[]): BufferGeometry {
  const joined = mergeGeometries(parts)
  parts.forEach((part) => part.dispose())
  return joined
}

function distancesUntil(last: number, step: number): number[] {
  const count = Math.floor((last - FIRST_MARKED_DISTANCE) / step) + 1
  return Array.from(
    { length: count },
    (_, index) => FIRST_MARKED_DISTANCE + index * step,
  )
}

function createNumberTexture(text: string): CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 128
  const context = canvas.getContext('2d')
  if (context) {
    context.fillStyle = '#26323d'
    context.fillRect(0, 0, 256, 128)
    context.fillStyle = '#ffffff'
    context.font = 'bold 96px sans-serif'
    context.textAlign = 'center'
    context.textBaseline = 'middle'
    context.fillText(text, 128, 68)
  }
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  return texture
}
