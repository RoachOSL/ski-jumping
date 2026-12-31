import {
  BoxGeometry,
  ConeGeometry,
  DoubleSide,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  Vector3,
  type BufferGeometry,
  type Material,
} from 'three'
import { mix } from '../simulation/exactMath.ts'
import type { Hill } from '../simulation/jump/hill.ts'
import { createRandom } from '../simulation/random.ts'
import type { WindVector } from '../simulation/wind/wind.ts'
import {
  createCrossLine,
  createLandingMarks,
  type LineShape,
} from './landingMarks.ts'
import { landingHalfWidth } from './landingWidth.ts'
import { createLineMaterial } from './lineMaterial.ts'
import { LEFT, RIGHT, SIDES, type Side } from './side.ts'
import { createSurface, spread } from './surface.ts'
import { createWindFlags, WIND_POLE_HEIGHT } from './windFlags.ts'

const INRUN_HALF_WIDTH = 1.4
const PLATFORM_LENGTH = 9
const TERRAIN = { halfWidth: 260, behindStart: 60, beyondEnd: 150 }
const TERRAIN_UNDER_INRUN = { depth: 3.4, growth: 0.1, growsUntil: 40 }
const TERRAIN_UNDER_LANDING = 0.4
const INRUN_WALL = { below: 2, above: 0.45 }
const GROOVE = { side: 0.17, halfWidth: 0.07, lift: 0.015 }
const START_BAR = { above: 0.5, behind: 0.45 }
const LINE_LIFT = 0.04
const LONGEST_LINE = { thickness: 0.5, lift: 0.06 }
const LINE_TO_BEAT = { thickness: 1, lift: 0.06 }
const CLICK_MARK = { height: 0.04, length: 0.5, lift: 0.08 }
const WIND_FLAGS = {
  afterBar: 6,
  beforeEdge: 8,
  besideSlope: 0.6,
  landingDistances: [25, 55, 85, 115, 145],
}
const TREE_COUNT = 700
const TREE_SEED = 5
const FOREST = { nearest: 24, depth: 180 }
const TREE_SIZE = { smallest: 0.7, range: 0.9 }

const COLOURS = {
  snow: 0xeaf0f6,
  terrain: 0xd5dbe1,
  inrun: 0xe3e8ee,
  groove: 0x9fb0c0,
  wall: 0x59636e,
  edge: 0xd7263d,
  yours: 0x1d6fd8,
  toBeat: 0x2b9348,
  tree: 0x47565a,
}

export type SlopeLines = {
  longest: number | null
  toBeat: number | null
}

export type HillView = {
  group: Group
  groundAt: (x: number) => number
  showSlopeLines: (lines: SlopeLines) => void
  showClickMark: (x: number | null) => void
  updateWind: (wind: WindVector) => void
  dispose: () => void
}

type SlopeLine = { mesh: Mesh; dispose: () => void }

export function createHillView(hill: Hill): HillView {
  const { inrun, landing } = hill
  const group = new Group()
  const disposables: { dispose: () => void }[] = []
  let slopeLines: SlopeLine[] = []
  const farEnd = landing.endX + TERRAIN.beyondEnd
  const inrunPositions = [
    inrun.startX - PLATFORM_LENGTH,
    ...spread(inrun.startX, 0, 0.5),
  ]

  addTerrain()
  addLandingSlope()
  addInrun()
  addTakeOffEdge()
  addStartBar()
  const clickMark = addClickMark()
  addLandingMarks()
  addTrees()
  const windFlags = addWindFlags()

  function addWindFlags() {
    const positions = [
      inrun.startX + WIND_FLAGS.afterBar,
      inrun.startX / 2,
      -WIND_FLAGS.beforeEdge,
    ].map(
      (x) =>
        new Vector3(INRUN_HALF_WIDTH, inrun.heightAt(x) + WIND_POLE_HEIGHT, -x),
    )
    for (const distance of WIND_FLAGS.landingDistances) {
      const x = hill.xAtDistance(distance)
      positions.push(
        new Vector3(
          -landingHalfWidth(x) - WIND_FLAGS.besideSlope,
          terrainHeightAt(x) + WIND_POLE_HEIGHT,
          -x,
        ),
      )
    }
    const flags = createWindFlags(positions)
    group.add(flags.group)
    disposables.push(flags)
    return flags
  }

  function addTerrain() {
    addFlatSurface(
      spread(inrun.startX - TERRAIN.behindStart, farEnd, 2),
      () => TERRAIN.halfWidth,
      terrainHeightAt,
      createSurfaceMaterial(COLOURS.terrain),
    )
  }

  function addLandingSlope() {
    addFlatSurface(
      spread(0, farEnd, 1),
      landingHalfWidth,
      landing.heightAt,
      createSurfaceMaterial(COLOURS.snow),
    )
  }

  function addInrun() {
    addFlatSurface(
      inrunPositions,
      () => INRUN_HALF_WIDTH,
      inrunHeightAt,
      createSurfaceMaterial(COLOURS.inrun),
    )
    for (const direction of SIDES) {
      addInrunWall(direction)
      addGroove(direction)
    }
  }

  function addInrunWall(direction: Side) {
    const side = direction * INRUN_HALF_WIDTH
    add(
      createSurface(
        inrunPositions,
        (x) => ({ side, height: inrunHeightAt(x) - INRUN_WALL.below }),
        (x) => ({ side, height: inrunHeightAt(x) + INRUN_WALL.above }),
      ),
      createSurfaceMaterial(COLOURS.wall),
    )
  }

  function addGroove(direction: Side) {
    const middle = direction * GROOVE.side
    const heightAt = (x: number) => inrunHeightAt(x) + GROOVE.lift
    add(
      createSurface(
        inrunPositions,
        (x) => ({ side: middle - GROOVE.halfWidth, height: heightAt(x) }),
        (x) => ({ side: middle + GROOVE.halfWidth, height: heightAt(x) }),
      ),
      createSurfaceMaterial(COLOURS.groove),
    )
  }

  function addTakeOffEdge() {
    addFlatSurface(
      [-0.5, 0],
      () => INRUN_HALF_WIDTH,
      (x) => inrunHeightAt(x) + LINE_LIFT,
      createLineMaterial(COLOURS.edge),
    )
    add(
      createSurface(
        [-INRUN_HALF_WIDTH, INRUN_HALF_WIDTH],
        () => ({ side: 0, height: 0 }),
        () => ({ side: 0, height: -3.2 }),
      ).rotateY(Math.PI / 2),
      createSurfaceMaterial(COLOURS.wall),
    )
  }

  function addStartBar() {
    const bar = add(
      new BoxGeometry(INRUN_HALF_WIDTH * 2, 0.08, 0.2),
      createSurfaceMaterial(COLOURS.edge),
    )
    bar.position.set(
      0,
      inrun.heightAt(inrun.startX) + START_BAR.above,
      -inrun.startX + START_BAR.behind,
    )
    bar.updateMatrix()
  }

  function addClickMark() {
    const mark = add(
      new BoxGeometry(
        INRUN_HALF_WIDTH * 2,
        CLICK_MARK.height,
        CLICK_MARK.length,
      ),
      createLineMaterial(COLOURS.yours),
    )
    mark.visible = false
    return mark
  }

  function moveClickMark(x: number) {
    const slope = inrun.slopeAt(Math.min(x, 0))
    const height = inrunHeightAt(Math.min(x, 0)) + slope * Math.max(x, 0)
    clickMark.position.set(0, height + CLICK_MARK.lift, -x)
    clickMark.rotation.x = Math.atan(slope)
    clickMark.updateMatrix()
  }

  function addLandingMarks() {
    const marks = createLandingMarks(hill)
    group.add(marks.group)
    disposables.push(marks)
  }

  function addSlopeLine(distance: number, shape: LineShape, color: number) {
    const geometry = createCrossLine(hill, distance, shape)
    const material = createLineMaterial(color)
    const mesh = addMesh(geometry, material)
    slopeLines.push({
      mesh,
      dispose: () => {
        geometry.dispose()
        material.dispose()
      },
    })
  }

  function clearSlopeLines() {
    slopeLines.forEach((line) => {
      group.remove(line.mesh)
      line.dispose()
    })
    slopeLines = []
  }

  function addTrees() {
    const geometry = new ConeGeometry(1.6, 7, 6).translate(0, 3.5, 0)
    const material = new MeshStandardMaterial({
      color: COLOURS.tree,
      roughness: 1,
    })
    const trees = new InstancedMesh(geometry, material, TREE_COUNT)
    const random = createRandom(TREE_SEED)
    const matrix = new Matrix4()
    for (let index = 0; index < TREE_COUNT; index++) {
      const x = mix(inrun.startX, farEnd, random())
      const direction = random() < 0.5 ? LEFT : RIGHT
      const side =
        direction * (FOREST.nearest + random() * random() * FOREST.depth)
      const size = TREE_SIZE.smallest + random() * TREE_SIZE.range
      matrix.makeScale(size, size, size)
      matrix.setPosition(side, terrainHeightAt(x), -x)
      trees.setMatrixAt(index, matrix)
    }
    trees.computeBoundingSphere()
    group.add(trees)
    disposables.push(trees, geometry, material)
  }

  function addFlatSurface(
    positions: number[],
    halfWidthAt: (x: number) => number,
    heightAt: (x: number) => number,
    material: Material,
  ) {
    return add(
      createSurface(
        positions,
        (x) => ({ side: -halfWidthAt(x), height: heightAt(x) }),
        (x) => ({ side: halfWidthAt(x), height: heightAt(x) }),
      ),
      material,
    )
  }

  function add(geometry: BufferGeometry, material: Material) {
    disposables.push(geometry, material)
    return addMesh(geometry, material)
  }

  function addMesh(geometry: BufferGeometry, material: Material) {
    const mesh = new Mesh(geometry, material)
    mesh.receiveShadow = true
    mesh.matrixAutoUpdate = false
    group.add(mesh)
    return mesh
  }

  function terrainHeightAt(x: number): number {
    if (x >= 0) {
      return landing.heightAt(x) - TERRAIN_UNDER_LANDING
    }
    const { depth, growth, growsUntil } = TERRAIN_UNDER_INRUN
    return inrun.heightAt(x) - depth + Math.max(x, -growsUntil) * growth
  }

  function inrunHeightAt(x: number): number {
    return inrun.heightAt(Math.max(x, inrun.startX))
  }

  return {
    group,
    groundAt: (x) =>
      x < 0 ? inrun.heightAt(x) : landing.heightAt(Math.min(x, landing.endX)),
    showSlopeLines(lines) {
      clearSlopeLines()
      if (lines.longest !== null) {
        addSlopeLine(lines.longest, LONGEST_LINE, COLOURS.yours)
      }
      if (lines.toBeat !== null) {
        addSlopeLine(lines.toBeat, LINE_TO_BEAT, COLOURS.toBeat)
      }
    },
    showClickMark(x) {
      clickMark.visible = x !== null
      if (x !== null) {
        moveClickMark(x)
      }
    },
    updateWind: windFlags.update,
    dispose() {
      clearSlopeLines()
      disposables.forEach((item) => item.dispose())
    },
  }
}

function createSurfaceMaterial(color: number): MeshStandardMaterial {
  return new MeshStandardMaterial({ color, roughness: 0.95, side: DoubleSide })
}
