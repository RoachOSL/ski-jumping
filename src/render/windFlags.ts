import {
  BoxGeometry,
  DynamicDrawUsage,
  Group,
  InstancedMesh,
  MeshBasicMaterial,
  Object3D,
  type Vector3,
} from 'three'
import { windSpeed, type WindVector } from '../simulation/wind.ts'

export const WIND_POLE_HEIGHT = 2.8
const FLAG_LENGTH = 1.65
const FLAG_WIDTH = 0.55
const FULL_EXTENSION_SPEED = 3

export function createWindFlags(positions: Vector3[]) {
  const poleGeometry = new BoxGeometry(0.08, WIND_POLE_HEIGHT, 0.08).translate(
    0,
    -WIND_POLE_HEIGHT / 2,
    0,
  )
  const flagGeometry = new BoxGeometry(FLAG_LENGTH, FLAG_WIDTH, 0.1).translate(
    FLAG_LENGTH / 2,
    -FLAG_WIDTH / 2,
    0,
  )
  const poleMaterial = new MeshBasicMaterial({ color: 0x414c59 })
  const flagMaterial = new MeshBasicMaterial({ color: 0xff8b27 })
  const poles = new InstancedMesh(poleGeometry, poleMaterial, positions.length)
  const flags = new InstancedMesh(flagGeometry, flagMaterial, positions.length)
  const group = new Group()
  const placement = new Object3D()
  placement.rotation.order = 'YXZ'
  flags.instanceMatrix.setUsage(DynamicDrawUsage)
  flags.frustumCulled = false
  for (const [index, position] of positions.entries()) {
    placement.position.copy(position)
    placement.updateMatrix()
    poles.setMatrixAt(index, placement.matrix)
  }
  group.add(poles, flags)

  return {
    group,
    update({ headwind, crosswind }: WindVector) {
      const speed = windSpeed(headwind, crosswind)
      const extension = Math.min(speed / FULL_EXTENSION_SPEED, 1)
      placement.rotation.y = Math.atan2(-headwind, crosswind)
      placement.rotation.z = (-(1 - extension) * Math.PI) / 2
      for (const [index, position] of positions.entries()) {
        placement.position.copy(position)
        placement.updateMatrix()
        flags.setMatrixAt(index, placement.matrix)
      }
      flags.instanceMatrix.needsUpdate = true
    },
    dispose() {
      poles.dispose()
      flags.dispose()
      poleGeometry.dispose()
      flagGeometry.dispose()
      poleMaterial.dispose()
      flagMaterial.dispose()
    },
  }
}
