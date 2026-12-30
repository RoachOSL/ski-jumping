import {
  BoxGeometry,
  CylinderGeometry,
  DoubleSide,
  DynamicDrawUsage,
  Group,
  InstancedMesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  type Vector3,
} from 'three'
import { mix } from '../simulation/exactMath.ts'
import { windSpeed, type WindVector } from '../simulation/wind.ts'
import {
  filledStripes,
  WINDSOCK_COLOURS,
  WINDSOCK_STRIPES,
  windEffect,
  windsockLift,
} from './windsock.ts'

export const WIND_POLE_HEIGHT = 3.4
const WINDSOCK = {
  length: 2.5,
  mouthRadius: 0.5,
  tailRadius: 0.22,
  sides: 12,
}

export function createWindFlags(positions: Vector3[]) {
  const poles = createPoles(positions)
  const stripes = Array.from({ length: WINDSOCK_STRIPES }, (_, index) =>
    createStripe(index, positions.length),
  )
  const group = new Group()
  group.add(poles, ...stripes)
  const placement = new Object3D()
  placement.rotation.order = 'YXZ'

  return {
    group,
    update({ headwind, crosswind }: WindVector) {
      const speed = windSpeed(headwind, crosswind)
      placement.rotation.y = Math.atan2(-headwind, crosswind)
      placement.rotation.z = (-(1 - windsockLift(speed)) * Math.PI) / 2
      placeAll(stripes, positions, placement)
      colourStripes(stripes, speed, headwind)
    },
    dispose() {
      for (const mesh of [poles, ...stripes]) {
        mesh.dispose()
        mesh.geometry.dispose()
        mesh.material.dispose()
      }
    },
  }
}

function createPoles(positions: Vector3[]) {
  const geometry = new BoxGeometry(0.08, WIND_POLE_HEIGHT, 0.08).translate(
    0,
    -WIND_POLE_HEIGHT / 2,
    0,
  )
  const material = new MeshBasicMaterial({ color: 0x414c59 })
  const poles = new InstancedMesh(geometry, material, positions.length)
  placeAll([poles], positions, new Object3D())
  return poles
}

function createStripe(index: number, count: number) {
  const length = WINDSOCK.length / WINDSOCK_STRIPES
  const radiusAt = (stripe: number) =>
    mix(WINDSOCK.mouthRadius, WINDSOCK.tailRadius, stripe / WINDSOCK_STRIPES)
  const geometry = new CylinderGeometry(
    radiusAt(index + 1),
    radiusAt(index),
    length,
    WINDSOCK.sides,
    1,
    true,
  )
    .rotateZ(-Math.PI / 2)
    .translate((index + 0.5) * length, 0, 0)
  const material = new MeshStandardMaterial({ roughness: 1, side: DoubleSide })
  const stripe = new InstancedMesh(geometry, material, count)
  stripe.instanceMatrix.setUsage(DynamicDrawUsage)
  stripe.frustumCulled = false
  stripe.matrixAutoUpdate = false
  return stripe
}

function placeAll(
  meshes: InstancedMesh[],
  positions: Vector3[],
  placement: Object3D,
) {
  let index = 0
  for (const position of positions) {
    placement.position.copy(position)
    placement.updateMatrix()
    for (const mesh of meshes) {
      mesh.setMatrixAt(index, placement.matrix)
    }
    index++
  }
  for (const mesh of meshes) {
    mesh.instanceMatrix.needsUpdate = true
  }
}

function colourStripes(
  stripes: ReturnType<typeof createStripe>[],
  speed: number,
  headwind: number,
) {
  const filled = filledStripes(speed)
  const filledColour = WINDSOCK_COLOURS[windEffect(headwind)]
  let index = 0
  for (const stripe of stripes) {
    stripe.material.color.setHex(
      index < filled ? filledColour : WINDSOCK_COLOURS.empty,
    )
    index++
  }
}
