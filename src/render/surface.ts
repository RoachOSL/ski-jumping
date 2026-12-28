import { BufferGeometry, Float32BufferAttribute } from 'three'

export type EdgePoint = { side: number; height: number }

export function createSurface(
  positions: number[],
  leftAt: (x: number) => EdgePoint,
  rightAt: (x: number) => EdgePoint,
): BufferGeometry {
  const vertices: number[] = []
  const indices: number[] = []
  positions.forEach((x, row) => {
    const left = leftAt(x)
    const right = rightAt(x)
    vertices.push(left.side, left.height, -x, right.side, right.height, -x)
    if (row > 0) {
      const before = (row - 1) * 2
      const current = row * 2
      indices.push(before, before + 1, current)
      indices.push(before + 1, current + 1, current)
    }
  })
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(vertices, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  return geometry
}

export function spread(from: number, to: number, spacing: number): number[] {
  const count = Math.max(1, Math.ceil((to - from) / spacing))
  return Array.from(
    { length: count + 1 },
    (_, index) => from + ((to - from) * index) / count,
  )
}
