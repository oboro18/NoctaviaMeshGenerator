import * as THREE from 'three'
import type { EffectMeshParams } from './effectMeshGenerator'

// ---------------------------------------------------------------------------
// Noctavia additions: procedural rocks for VFX
//   rock      : a single rock (also works as a big shard)
//   debris    : scattered low-poly shards for explosions / impacts
//   rockRing  : rocks placed in a ring to hide the base of an effect
// Rocks are faceted (each triangle has its own vertices).
// UVs use an octahedral projection of each rock's own (undisplaced) sphere direction:
//   - the whole rock fits in 0..1 once, so every rock dissolves the same way
//   - the upper half is one continuous patch (no seams); the only seams are
//     4 short lines on the underside, which is usually hidden or clipped
//   - distance from the UV centre follows height (top = centre, bottom = corners),
//     so a diamond gradient texture gives a top-to-bottom dissolve
// ---------------------------------------------------------------------------

interface RockShape {
  size: number
  roughness: number
  flatness: number
  detail: number
  bottomClip: number
  seed: number
  sharp?: boolean
}

interface RockPlacement {
  position: THREE.Vector3
  rotation: THREE.Euler
}

/** Single rock. length = size, divisions = detail, curve = roughness, spread = flatness, yClip = flat bottom. */
export function generateRockMesh(params: EffectMeshParams): THREE.BufferGeometry {
  const shape: RockShape = {
    size: Math.max(params.length, 0.01),
    roughness: THREE.MathUtils.clamp(params.curve, 0, 2),
    flatness: Math.max(0, params.spread),
    detail: getDetail(params),
    bottomClip: THREE.MathUtils.clamp(params.yClip, 0, 1),
    seed: Math.floor(params.seed),
  }
  const builder = new FacetedBuilder()
  builder.piece = createRandom(shape.seed * 31 + 7)()
  builder.addRock(shape, { position: new THREE.Vector3(), rotation: new THREE.Euler() }, true)
  return builder.build()
}

/**
 * Debris: shards scattered around the origin.
 * waveCount = count, length = scatter diameter, thickness = shard size,
 * topCurve = vertical scatter, curve = roughness, spread = flatness, taper = size variation.
 */
export function generateDebrisMesh(params: EffectMeshParams): THREE.BufferGeometry {
  const count = THREE.MathUtils.clamp(Math.round(params.waveCount), 1, 64)
  const scatterRadius = Math.max(params.length * 0.5, 0)
  const baseSize = Math.max(params.thickness, 0.01)
  const verticalScatter = Math.max(params.topCurve, 0)
  const sizeVariation = THREE.MathUtils.clamp(params.taper, 0, 1)
  const random = createRandom(params.seed * 7919 + 17)
  const builder = new FacetedBuilder()

  for (let i = 0; i < count; i++) {
    const angle = random() * Math.PI * 2
    const distance = Math.sqrt(random()) * scatterRadius
    const size = baseSize * THREE.MathUtils.lerp(1, 0.35 + random() * 0.65, sizeVariation)
    builder.piece = random()
    builder.addRock(
      {
        size,
        roughness: THREE.MathUtils.clamp(params.curve, 0, 2),
        flatness: Math.max(0, params.spread) + random() * 0.6,
        detail: getDetail(params),
        bottomClip: 0,
        seed: Math.floor(params.seed) * 131 + i * 17,
        sharp: true,
      },
      {
        position: new THREE.Vector3(
          Math.cos(angle) * distance,
          (random() - 0.35) * verticalScatter * Math.max(scatterRadius, baseSize),
          Math.sin(angle) * distance
        ),
        rotation: new THREE.Euler(random() * Math.PI * 2, random() * Math.PI * 2, random() * Math.PI * 2),
      },
      false
    )
  }

  return builder.build()
}

/**
 * Rock ring: rocks sitting on y = 0 around a circle, for hiding the base of pillars / tornados.
 * waveCount = count, length = ring diameter, thickness = rock size, taper = size variation,
 * curve = roughness, spread = flatness, yClip = flat bottom, twist = position jitter.
 */
export function generateRockRingMesh(params: EffectMeshParams): THREE.BufferGeometry {
  const count = THREE.MathUtils.clamp(Math.round(params.waveCount), 3, 64)
  const ringRadius = Math.max(params.length * 0.5, 0.01)
  const baseSize = Math.max(params.thickness, 0.01)
  const sizeVariation = THREE.MathUtils.clamp(params.taper, 0, 1)
  const jitter = THREE.MathUtils.clamp(Math.abs(params.twist), 0, 2)
  const random = createRandom(params.seed * 104729 + 3)
  const builder = new FacetedBuilder()

  for (let i = 0; i < count; i++) {
    const angle = ((i + (random() - 0.5) * 0.6 * jitter) / count) * Math.PI * 2
    const radius = ringRadius * (1 + (random() - 0.5) * 0.3 * jitter)
    const size = baseSize * THREE.MathUtils.lerp(1, 0.45 + random() * 0.55, sizeVariation)
    builder.piece = random()
    builder.addRock(
      {
        size,
        roughness: THREE.MathUtils.clamp(params.curve, 0, 2),
        flatness: Math.max(0, params.spread),
        detail: getDetail(params),
        bottomClip: Math.max(THREE.MathUtils.clamp(params.yClip, 0, 1), 0.15),
        seed: Math.floor(params.seed) * 977 + i * 31,
      },
      {
        position: new THREE.Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius),
        rotation: new THREE.Euler(0, random() * Math.PI * 2, 0),
      },
      true
    )
  }

  return builder.build()
}

function getDetail(params: EffectMeshParams): number {
  // divisions slider 1..5 -> icosahedron detail 0..4
  return THREE.MathUtils.clamp(Math.round(params.divisions) - 1, 0, 4)
}

class FacetedBuilder {
  private positions: number[] = []
  private uvs: number[] = []
  private pieces: number[] = []
  /** per-piece random value (0..1), written to the pieceRandom attribute */
  piece = 0

  addRock(shape: RockShape, placement: RockPlacement, sitOnGround: boolean): void {
    const { vertices, directions, triangles } = createRockVertices(shape)

    if (sitOnGround) {
      let minY = Infinity
      for (const vertex of vertices) minY = Math.min(minY, vertex.y)
      for (const vertex of vertices) vertex.y -= minY
    }

    const matrix = new THREE.Matrix4().compose(
      placement.position,
      new THREE.Quaternion().setFromEuler(placement.rotation),
      new THREE.Vector3(1, 1, 1)
    )
    const world = vertices.map((vertex) => vertex.clone().applyMatrix4(matrix))
    const centroid = new THREE.Vector3()

    for (const [ia, ib, ic] of triangles) {
      // One fold quadrant per triangle so triangles on the underside never straddle a seam.
      centroid.copy(directions[ia]).add(directions[ib]).add(directions[ic])
      const signX = centroid.x >= 0 ? 1 : -1
      const signZ = centroid.z >= 0 ? 1 : -1

      for (const index of [ia, ib, ic]) {
        const vertex = world[index]
        this.positions.push(vertex.x, vertex.y, vertex.z)
        this.pieces.push(this.piece)
        const [u, v] = octahedralUV(directions[index], signX, signZ)
        this.uvs.push(u, v)
      }
    }
  }

  build(): THREE.BufferGeometry {
    const geometry = new THREE.BufferGeometry()
    const vertexCount = this.positions.length / 3
    const indices = new Uint32Array(vertexCount)
    for (let i = 0; i < vertexCount; i++) indices[i] = i

    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.positions), 3))
    geometry.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(this.uvs), 2))
    geometry.setAttribute('pieceRandom', new THREE.BufferAttribute(new Float32Array(this.pieces), 1))
    geometry.setIndex(new THREE.BufferAttribute(indices, 1))
    geometry.computeVertexNormals()
    return geometry
  }
}

/**
 * Octahedral mapping of a unit direction into 0..1.
 * Upper hemisphere -> inner diamond (continuous). Lower hemisphere folds out to the corners;
 * signX / signZ pick the corner so a whole triangle stays in one quadrant.
 */
function octahedralUV(direction: THREE.Vector3, signX: number, signZ: number): [number, number] {
  const sum = Math.abs(direction.x) + Math.abs(direction.y) + Math.abs(direction.z) || 1
  const x = direction.x / sum
  const y = direction.y / sum
  const z = direction.z / sum
  let px = x
  let pz = z
  if (y < 0) {
    // Fold for the chosen quadrant, written linearly so it also extends smoothly past the
    // quadrant edge (a triangle crossing x = 0 or z = 0 keeps its shape instead of collapsing).
    px = signX * (1 - signZ * z)
    pz = signZ * (1 - signX * x)
  }
  return [px * 0.5 + 0.5, pz * 0.5 + 0.5]
}

function createRockVertices(shape: RockShape): {
  vertices: THREE.Vector3[]
  directions: THREE.Vector3[]
  triangles: Array<[number, number, number]>
} {
  const base = new THREE.IcosahedronGeometry(1, shape.detail)
  const position = base.getAttribute('position')
  const vertices: THREE.Vector3[] = []
  const lookup = new Map<string, number>()
  const triangles: Array<[number, number, number]> = []

  // Weld the non-indexed icosahedron so displacement keeps the surface closed.
  for (let i = 0; i < position.count; i += 3) {
    const triangle: number[] = []
    for (let k = 0; k < 3; k++) {
      const x = position.getX(i + k)
      const y = position.getY(i + k)
      const z = position.getZ(i + k)
      const key = `${x.toFixed(4)},${y.toFixed(4)},${z.toFixed(4)}`
      let index = lookup.get(key)
      if (index === undefined) {
        index = vertices.length
        vertices.push(new THREE.Vector3(x, y, z))
        lookup.set(key, index)
      }
      triangle.push(index)
    }
    triangles.push([triangle[0], triangle[1], triangle[2]])
  }
  base.dispose()

  const random = createRandom(shape.seed * 2654435761 + 1013)
  const offset = new THREE.Vector3(random() * 100, random() * 100, random() * 100)
  const aspect = new THREE.Vector3(
    0.8 + random() * 0.45,
    (0.75 + random() * 0.35) / (1 + shape.flatness),
    0.8 + random() * 0.45
  )
  const lumpAmount = 0.28 + shape.roughness * 0.12
  const detailAmount = shape.roughness * 0.22
  const radius = shape.size * 0.5

  const directions = vertices.map((vertex) => vertex.clone().normalize())
  for (const vertex of vertices) {
    const direction = vertex.clone().normalize()
    const lump = fbm(direction.clone().multiplyScalar(1.3).add(offset), 2)
    let detail = fbm(direction.clone().multiplyScalar(3.4).add(offset), 3)
    if (shape.sharp) detail = Math.abs(detail) * 2 - 0.5
    const scale = Math.max(0.35, 1 + lump * lumpAmount + detail * detailAmount)
    vertex.copy(direction.multiplyScalar(scale * radius).multiply(aspect))
  }

  if (shape.bottomClip > 0) {
    let minY = Infinity
    let maxY = -Infinity
    for (const vertex of vertices) {
      minY = Math.min(minY, vertex.y)
      maxY = Math.max(maxY, vertex.y)
    }
    const cutY = THREE.MathUtils.lerp(minY, (minY + maxY) * 0.5, shape.bottomClip)
    for (const vertex of vertices) vertex.y = Math.max(vertex.y, cutY)
  }

  return { vertices, directions, triangles }
}

function createRandom(seed: number): () => number {
  let state = (Math.floor(seed) >>> 0) || 0x9e3779b9
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function hash3(x: number, y: number, z: number): number {
  const value = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453123
  return (value - Math.floor(value)) * 2 - 1
}

function valueNoise(point: THREE.Vector3): number {
  const ix = Math.floor(point.x)
  const iy = Math.floor(point.y)
  const iz = Math.floor(point.z)
  const fx = point.x - ix
  const fy = point.y - iy
  const fz = point.z - iz
  const ux = fx * fx * (3 - 2 * fx)
  const uy = fy * fy * (3 - 2 * fy)
  const uz = fz * fz * (3 - 2 * fz)
  const lerp = THREE.MathUtils.lerp

  const x00 = lerp(hash3(ix, iy, iz), hash3(ix + 1, iy, iz), ux)
  const x10 = lerp(hash3(ix, iy + 1, iz), hash3(ix + 1, iy + 1, iz), ux)
  const x01 = lerp(hash3(ix, iy, iz + 1), hash3(ix + 1, iy, iz + 1), ux)
  const x11 = lerp(hash3(ix, iy + 1, iz + 1), hash3(ix + 1, iy + 1, iz + 1), ux)
  return lerp(lerp(x00, x10, uy), lerp(x01, x11, uy), uz)
}

function fbm(point: THREE.Vector3, octaves: number): number {
  let sum = 0
  let amplitude = 0.5
  let total = 0
  const p = point.clone()
  for (let i = 0; i < octaves; i++) {
    sum += valueNoise(p) * amplitude
    total += amplitude
    amplitude *= 0.5
    p.multiplyScalar(2.03)
  }
  return sum / total
}
