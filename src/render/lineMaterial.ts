import { DoubleSide, MeshBasicMaterial } from 'three'

export function createLineMaterial(color: number): MeshBasicMaterial {
  return new MeshBasicMaterial({ color, side: DoubleSide })
}
