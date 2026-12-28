import {
  BoxGeometry,
  CanvasTexture,
  ConeGeometry,
  DoubleSide,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PlaneGeometry,
  SRGBColorSpace,
  type BufferGeometry,
  type Material,
} from 'three'
import type { Hill } from '../simulation/hill.ts'
import { createRandom } from '../simulation/random.ts'
import { createSurface, spread } from './surface.ts'

const INRUN_HALF_WIDTH = 1.4
const PLATFORM_LENGTH = 9
const TERRAIN_HALF_WIDTH = 260
const TREE_COUNT = 700
const TREE_SEED = 5
const LINE_LIFT = 0.04

const COLOURS = {
  snow: 0xeaf0f6,
  terrain: 0xd5dbe1,
  inrun: 0xe3e8ee,
  groove: 0x9fb0c0,
  wall: 0x59636e,
  edge: 0xd7263d,
  metreLine: 0x8fa3b5,
  kLine: 0xd7263d,
  hillSizeLine: 0x2b9348,
  recordLine: 0x1d6fd8,
  tree: 0x47565a,
}

export type HillView = {
  group: Group
  groundAt: (x: number) => number
  showRecord: (distance: number | null) => void
  dispose: () => void
}

export function createHillView(hill: Hill): HillView {
  const { inrun, landing } = hill
  const group = new Group()
  const disposables: { dispose: () => void }[] = []
  const farEnd = landing.endX + 150
  const inrunPositions = [
    inrun.startX - PLATFORM_LENGTH,
    ...spread(inrun.startX, 0, 0.5),
  ]
  let recordLine: Mesh | null = null

  addTerrain()
  addLandingSlope()
  addInrun()
  addTakeOffEdge()
  addStartBar()
  addDistanceMarks()
  addTrees()

  function addTerrain() {
    addFlatSurface(
      spread(inrun.startX - 60, farEnd, 2),
      () => TERRAIN_HALF_WIDTH,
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
    for (const direction of [-1, 1]) {
      addInrunWall(direction)
      addGroove(direction)
    }
  }

  function addInrunWall(direction: number) {
    const side = direction * INRUN_HALF_WIDTH
    add(
      createSurface(
        inrunPositions,
        (x) => ({ side, height: inrunHeightAt(x) - 2 }),
        (x) => ({ side, height: inrunHeightAt(x) + 0.45 }),
      ),
      createSurfaceMaterial(COLOURS.wall),
    )
  }

  function addGroove(direction: number) {
    const middle = direction * 0.17
    const heightAt = (x: number) => inrunHeightAt(x) + 0.015
    add(
      createSurface(
        inrunPositions,
        (x) => ({ side: middle - 0.07, height: heightAt(x) }),
        (x) => ({ side: middle + 0.07, height: heightAt(x) }),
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
      inrun.heightAt(inrun.startX) + 0.5,
      -inrun.startX + 0.45,
    )
    bar.updateMatrix()
  }

  function addDistanceMarks() {
    for (let distance = 60; distance <= 150; distance += 10) {
      if (distance !== hill.kPoint) {
        addLine(distance, 0.15, COLOURS.metreLine)
      }
      addBoards(distance)
    }
    addLine(hill.kPoint, 0.4, COLOURS.kLine)
    addLine(hill.hillSize, 0.4, COLOURS.hillSizeLine)
  }

  function addLine(distance: number, thickness: number, color: number) {
    const x = hill.xAtDistance(distance)
    return addFlatSurface(
      [x - thickness / 2, x + thickness / 2],
      landingHalfWidth,
      (position) => landing.heightAt(position) + LINE_LIFT,
      createLineMaterial(color),
    )
  }

  function addBoards(distance: number) {
    const texture = createNumberTexture(String(distance))
    const material = new MeshBasicMaterial({ map: texture })
    const geometry = new PlaneGeometry(2.4, 1.2)
    disposables.push(texture, material, geometry)
    const x = hill.xAtDistance(distance)
    for (const direction of [-1, 1]) {
      const board = new Mesh(geometry, material)
      board.position.set(
        direction * (landingHalfWidth(x) + 1.8),
        landing.heightAt(x) + 1.1,
        -x,
      )
      group.add(board)
    }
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
      const x = inrun.startX + random() * (farEnd - inrun.startX)
      const side = (random() < 0.5 ? -1 : 1) * (24 + random() * random() * 180)
      const size = 0.7 + random() * 0.9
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
    const mesh = new Mesh(geometry, material)
    mesh.receiveShadow = true
    mesh.matrixAutoUpdate = false
    group.add(mesh)
    disposables.push(geometry, material)
    return mesh
  }

  function terrainHeightAt(x: number): number {
    return x < 0
      ? inrun.heightAt(x) - 3.4 + Math.max(x, -40) * 0.1
      : landing.heightAt(x) - 0.4
  }

  function inrunHeightAt(x: number): number {
    return inrun.heightAt(Math.max(x, inrun.startX))
  }

  return {
    group,
    groundAt: (x) =>
      x < 0 ? inrun.heightAt(x) : landing.heightAt(Math.min(x, landing.endX)),
    showRecord(distance) {
      if (recordLine) {
        group.remove(recordLine)
        recordLine = null
      }
      if (distance !== null) {
        recordLine = addLine(distance, 0.5, COLOURS.recordLine)
      }
    },
    dispose() {
      disposables.forEach((item) => item.dispose())
    },
  }
}

function landingHalfWidth(x: number): number {
  return 6 + Math.min(x, 130) * 0.07
}

function createSurfaceMaterial(color: number): MeshStandardMaterial {
  return new MeshStandardMaterial({ color, roughness: 0.95, side: DoubleSide })
}

function createLineMaterial(color: number): MeshBasicMaterial {
  return new MeshBasicMaterial({ color, side: DoubleSide })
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
