import * as THREE from 'three'
import type { EffectMeshParams } from './effectMeshGenerator'

// ---------------------------------------------------------------------------
// Noctavia additions (2): crystal / spikes / lightning strip / cone / chess
//   crystal        : a cluster of faceted crystals growing from the ground
//   spikes         : spikes bursting out of the ground (eruption / ice / darkness)
//   lightningStrip : a flat zig-zag bolt with sharp corners and branches
//   cone           : an open cone for muzzle flashes, beam tips and shock cones
//   chess          : lathe-built chess pieces (pawn, rook, bishop, queen, king)
// Winding follows the rest of the tool: outward / +Z faces are front faces.
// ---------------------------------------------------------------------------

type Vec2 = [number, number]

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

/** Collects triangles with explicit UVs. Faceted: every triangle owns its vertices. */
class FacetBuilder {
  positions: number[] = []
  uvs: number[] = []
  pieces: number[] = []
  /** per-piece random value (0..1), written to the pieceRandom attribute */
  piece = 0

  tri(a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3, ua: Vec2, ub: Vec2, uc: Vec2): void {
    this.positions.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z)
    this.uvs.push(ua[0], ua[1], ub[0], ub[1], uc[0], uc[1])
    this.pieces.push(this.piece, this.piece, this.piece)
  }

  quad(b0: THREE.Vector3, t0: THREE.Vector3, b1: THREE.Vector3, t1: THREE.Vector3, ub0: Vec2, ut0: Vec2, ub1: Vec2, ut1: Vec2): void {
    // (b0, t0, b1) and (b1, t0, t1): front faces point along (t0 - b0) x (b1 - b0)
    this.tri(b0, t0, b1, ub0, ut0, ub1)
    this.tri(b1, t0, t1, ub1, ut0, ut1)
  }

  build(): THREE.BufferGeometry {
    const geometry = new THREE.BufferGeometry()
    const count = this.positions.length / 3
    const index = new Uint32Array(count)
    for (let i = 0; i < count; i++) index[i] = i
    geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.positions), 3))
    geometry.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(this.uvs), 2))
    geometry.setAttribute('pieceRandom', new THREE.BufferAttribute(new Float32Array(this.pieces), 1))
    geometry.setIndex(new THREE.BufferAttribute(index, 1))
    geometry.computeVertexNormals()
    return geometry
  }
}

function mergeGeometries(parts: THREE.BufferGeometry[]): THREE.BufferGeometry {
  const positions: number[] = []
  const uvs: number[] = []
  const indices: number[] = []
  let offset = 0
  for (const part of parts) {
    const pos = part.getAttribute('position')
    const uv = part.getAttribute('uv')
    for (let i = 0; i < pos.count; i++) {
      positions.push(pos.getX(i), pos.getY(i), pos.getZ(i))
      uvs.push(uv ? uv.getX(i) : 0, uv ? uv.getY(i) : 0)
    }
    const index = part.getIndex()
    if (index) for (let i = 0; i < index.count; i++) indices.push(index.getX(i) + offset)
    else for (let i = 0; i < pos.count; i++) indices.push(i + offset)
    offset += pos.count
    part.dispose()
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(positions), 3))
  geometry.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uvs), 2))
  geometry.setIndex(new THREE.BufferAttribute(new Uint32Array(indices), 1))
  geometry.computeVertexNormals()
  return geometry
}

/** Front copy plus a reversed-winding copy, for the double-sided toggle. */
export function makeDoubleSided(source: THREE.BufferGeometry): THREE.BufferGeometry {
  const pos = source.getAttribute('position')
  const uv = source.getAttribute('uv')
  const index = source.getIndex()
  const positions: number[] = []
  const uvs: number[] = []
  const indices: number[] = []
  for (let copy = 0; copy < 2; copy++) {
    for (let i = 0; i < pos.count; i++) {
      positions.push(pos.getX(i), pos.getY(i), pos.getZ(i))
      uvs.push(uv ? uv.getX(i) : 0, uv ? uv.getY(i) : 0)
    }
  }
  const tri = index ? index.count : pos.count
  const at = (i: number) => (index ? index.getX(i) : i)
  for (let i = 0; i < tri; i += 3) indices.push(at(i), at(i + 1), at(i + 2))
  for (let i = 0; i < tri; i += 3) indices.push(at(i) + pos.count, at(i + 2) + pos.count, at(i + 1) + pos.count)
  source.dispose()
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(positions), 3))
  geometry.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uvs), 2))
  geometry.setIndex(new THREE.BufferAttribute(new Uint32Array(indices), 1))
  geometry.computeVertexNormals()
  return geometry
}

function placement(position: THREE.Vector3, yaw: number, tiltDir: THREE.Vector3, tilt: number, scale: number): THREE.Matrix4 {
  const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw)
  if (tilt !== 0 && tiltDir.lengthSq() > 0) {
    // tilt the +Y axis toward tiltDir
    const axis = new THREE.Vector3(0, 1, 0).cross(tiltDir).normalize()
    q.premultiply(new THREE.Quaternion().setFromAxisAngle(axis, tilt))
  }
  return new THREE.Matrix4().compose(position, q, new THREE.Vector3(scale, scale, scale))
}

// ---------------------------------------------------------------------------
// Crystal cluster
//   divisions = sides, length = height, thickness = width, waveCount = count,
//   curve = tip length, spread = outward tilt, taper = size variation,
//   topCurve = cluster area, seed
// ---------------------------------------------------------------------------
function addCrystal(b: FacetBuilder, sides: number, h: number, w: number, tipRatio: number, m: THREE.Matrix4, random: () => number) {
  const bodyTop = h * (1 - tipRatio)
  const sink = -0.15 * w
  const twist = random() * Math.PI * 2
  const ring = (y: number, r: number, i: number) =>
    new THREE.Vector3(Math.cos(twist + (i / sides) * Math.PI * 2) * r, y, Math.sin(twist + (i / sides) * Math.PI * 2) * r).applyMatrix4(m)
  const apex = new THREE.Vector3((random() - 0.5) * w * 0.15, h, (random() - 0.5) * w * 0.15).applyMatrix4(m)
  for (let i = 0; i < sides; i++) {
    const u0 = i / sides
    const u1 = (i + 1) / sides
    const b0 = ring(sink, w, i)
    const b1 = ring(sink, w, i + 1)
    const t0 = ring(bodyTop, w * 0.86, i)
    const t1 = ring(bodyTop, w * 0.86, i + 1)
    const vt = (bodyTop - sink) / (h - sink)
    b.quad(b0, t0, b1, t1, [u0, 0], [u0, vt], [u1, 0], [u1, vt])
    b.tri(t0, apex, t1, [u0, vt], [(u0 + u1) / 2, 1], [u1, vt])
  }
}

export function generateCrystalMesh(params: EffectMeshParams): THREE.BufferGeometry {
  const sides = THREE.MathUtils.clamp(Math.round(params.divisions), 3, 8)
  const count = THREE.MathUtils.clamp(Math.round(params.waveCount), 1, 32)
  const height = Math.max(params.length, 0.05)
  const width = Math.max(params.thickness, 0.02)
  const tipRatio = THREE.MathUtils.clamp(params.curve, 0.05, 0.95)
  const tiltAmount = THREE.MathUtils.clamp(params.spread, 0, 3) * 0.45
  const variation = THREE.MathUtils.clamp(params.taper, 0, 1)
  const area = width * (1 + Math.max(0, params.topCurve) * 3)
  const random = createRandom(params.seed * 7349 + 11)
  const b = new FacetBuilder()

  for (let k = 0; k < count; k++) {
    let position = new THREE.Vector3()
    let dir = new THREE.Vector3(1, 0, 0)
    let scale = 1
    let tilt = 0
    if (k > 0) {
      const angle = k * 2.39996 + random() * 0.8
      const dist = area * (0.35 + 0.65 * Math.sqrt(random()))
      dir = new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle))
      position = dir.clone().multiplyScalar(dist)
      scale = THREE.MathUtils.lerp(0.8, 0.3 + 0.55 * random(), variation) * (1 - 0.25 * (dist / Math.max(area, 0.001)))
      tilt = tiltAmount * (0.35 + 0.65 * random())
    } else {
      tilt = tiltAmount * 0.15 * random()
      dir = new THREE.Vector3(random() - 0.5, 0, random() - 0.5)
    }
    const m = placement(position, random() * Math.PI * 2, dir, tilt, scale)
    b.piece = random()
    addCrystal(b, sides, height, width * 0.5, tipRatio, m, random)
  }
  return b.build()
}

// ---------------------------------------------------------------------------
// Ground spikes
//   divisions = sides, length = height, thickness = width, waveCount = count,
//   spread = area, topCurve = outward tilt, curve = bend, taper = height variation, seed
// ---------------------------------------------------------------------------
function addSpike(b: FacetBuilder, sides: number, h: number, w: number, bend: number, m: THREE.Matrix4) {
  const rows = 6
  const pt = (t: number, i: number) => {
    const r = w * Math.pow(1 - t, 1.15)
    const a = (i / sides) * Math.PI * 2
    return new THREE.Vector3(Math.cos(a) * r + bend * h * t * t, h * t - 0.1 * w, Math.sin(a) * r).applyMatrix4(m)
  }
  for (let j = 0; j < rows; j++) {
    const t0 = j / rows
    const t1 = (j + 1) / rows
    for (let i = 0; i < sides; i++) {
      const u0 = i / sides
      const u1 = (i + 1) / sides
      if (j === rows - 1) {
        b.tri(pt(t0, i), pt(1, i), pt(t0, i + 1), [u0, t0], [(u0 + u1) / 2, 1], [u1, t0])
      } else {
        b.quad(pt(t0, i), pt(t1, i), pt(t0, i + 1), pt(t1, i + 1), [u0, t0], [u0, t1], [u1, t0], [u1, t1])
      }
    }
  }
}

export function generateSpikesMesh(params: EffectMeshParams): THREE.BufferGeometry {
  const sides = THREE.MathUtils.clamp(Math.round(params.divisions), 3, 8)
  const count = THREE.MathUtils.clamp(Math.round(params.waveCount), 1, 64)
  const height = Math.max(params.length, 0.05)
  const width = Math.max(params.thickness, 0.02)
  const area = Math.max(0, params.spread) * height * 0.6
  const tiltAmount = Math.max(0, params.topCurve) * 0.55
  const bend = THREE.MathUtils.clamp(params.curve, 0, 2) * 0.25
  const variation = THREE.MathUtils.clamp(params.taper, 0, 1)
  const random = createRandom(params.seed * 9157 + 5)
  const b = new FacetBuilder()

  for (let k = 0; k < count; k++) {
    const angle = k * 2.39996 + random() * 0.6
    const dist = k === 0 ? 0 : area * Math.sqrt((k + random() * 0.8) / count)
    const dir = new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle))
    const rel = area > 0 ? dist / area : 0
    const h = height * (1 - 0.45 * rel) * THREE.MathUtils.lerp(1, 0.45 + 0.55 * random(), variation)
    const w = width * (0.75 + 0.5 * random()) * (1 - 0.3 * rel)
    const tilt = tiltAmount * rel * (0.7 + 0.6 * random())
    // local +X (bend direction) faces outward
    const yaw = -angle
    const m = placement(dir.clone().multiplyScalar(dist), yaw, dir, tilt, 1)
    b.piece = random()
    addSpike(b, sides, h, w * 0.5, bend, m)
  }
  return b.build()
}

// ---------------------------------------------------------------------------
// Lightning strip (flat, XY plane, faces +Z like the plane mesh)
//   length, thickness = width, waveCount = corners, curve = amplitude,
//   taper = tip taper, spread = branch count, topCurve = branch length, seed
// ---------------------------------------------------------------------------
function stripGeometry(points: THREE.Vector2[], widthAt: (u: number) => number, uStart: number, uScale: number): THREE.BufferGeometry {
  const lengths = [0]
  for (let i = 1; i < points.length; i++) lengths.push(lengths[i - 1] + points[i].distanceTo(points[i - 1]))
  const total = Math.max(lengths[lengths.length - 1], 1e-6)
  const positions: number[] = []
  const uvs: number[] = []
  const indices: number[] = []
  for (let i = 0; i < points.length; i++) {
    const prev = points[Math.max(0, i - 1)]
    const next = points[Math.min(points.length - 1, i + 1)]
    const dPrev = points[i].clone().sub(prev)
    const dNext = next.clone().sub(points[i])
    if (dPrev.lengthSq() === 0) dPrev.copy(dNext)
    if (dNext.lengthSq() === 0) dNext.copy(dPrev)
    dPrev.normalize()
    dNext.normalize()
    const nPrev = new THREE.Vector2(dPrev.y, -dPrev.x)
    const nNext = new THREE.Vector2(dNext.y, -dNext.x)
    const miter = nPrev.clone().add(nNext).normalize()
    const miterScale = Math.min(2.2, 1 / Math.max(miter.dot(nNext), 0.2))
    const u = lengths[i] / total
    const w = widthAt(u) * miterScale
    for (const v of [0, 1]) {
      const p = points[i].clone().addScaledVector(miter, (0.5 - v) * w)
      positions.push(p.x, p.y, 0)
      uvs.push(uStart + u * uScale, 1 - v)
    }
  }
  for (let i = 0; i < points.length - 1; i++) {
    const a = 2 * i
    const b = a + 1
    const c = a + 2
    const d = a + 3
    indices.push(a, c, b, b, c, d)
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(positions), 3))
  geometry.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(uvs), 2))
  geometry.setIndex(indices)
  return geometry
}

export function generateLightningStripMesh(params: EffectMeshParams): THREE.BufferGeometry {
  const length = Math.max(params.length, 0.05)
  const width = Math.max(params.thickness, 0.005)
  const corners = THREE.MathUtils.clamp(Math.round(params.waveCount), 2, 32)
  const amp = Math.max(0, params.curve) * length * 0.16
  const taper = THREE.MathUtils.clamp(params.taper, 0, 1)
  const branches = THREE.MathUtils.clamp(Math.round(params.spread), 0, 8)
  const branchLen = Math.max(0, params.topCurve)
  const random = createRandom(params.seed * 6151 + 3)

  const main: THREE.Vector2[] = []
  for (let i = 0; i <= corners; i++) {
    const t = i / corners
    const jitterY = i === 0 || i === corners ? 0 : (random() - 0.5) * (length / corners) * 0.5
    const x = i === 0 ? 0 : (random() * 2 - 1) * amp * (0.6 + 0.4 * Math.sin(Math.PI * t))
    main.push(new THREE.Vector2(x, -length / 2 + t * length + jitterY))
  }
  const mainWidth = (u: number) => width * (1 - taper * u * 0.9)
  const parts = [stripGeometry(main, mainWidth, 0, 1)]

  for (let k = 0; k < branches; k++) {
    const startIndex = 1 + Math.floor(random() * Math.max(1, corners - 2))
    const start = main[startIndex].clone()
    const along = main[Math.min(corners, startIndex + 1)].clone().sub(start).normalize()
    const side = random() < 0.5 ? -1 : 1
    const angle = side * (0.4 + random() * 0.55)
    const dir = along.clone().rotateAround(new THREE.Vector2(), angle)
    const blen = length * 0.35 * branchLen * (0.5 + random() * 0.5)
    if (blen <= 0.001) continue
    const segs = Math.max(2, Math.round(corners * 0.5))
    const pts = [start]
    const normal = new THREE.Vector2(dir.y, -dir.x)
    for (let i = 1; i <= segs; i++) {
      const t = i / segs
      pts.push(start.clone().addScaledVector(dir, blen * t).addScaledVector(normal, (random() * 2 - 1) * amp * 0.45 * Math.sin(Math.PI * t)))
    }
    const w0 = mainWidth(startIndex / corners) * 0.65
    const uStart = startIndex / corners
    parts.push(stripGeometry(pts, (u) => w0 * (1 - u * 0.95), uStart, blen / length))
  }
  return mergeGeometries(parts)
}

// ---------------------------------------------------------------------------
// Open cone (apex at y = 0, opening toward +Y)
//   length = height, thickness = opening radius, spread = base radius ratio,
//   curve = flare curve, topCurve = rim wave, waveCount = rim wave count,
//   twist, divisions = height segments, widthDivisions = radial segments (x4)
// ---------------------------------------------------------------------------
export function generateConeMesh(
  params: EffectMeshParams,
  createGrid: (l: number, w: number, f: (u: number, v: number) => THREE.Vector3) => THREE.BufferGeometry
): THREE.BufferGeometry {
  const heightSegments = Math.max(1, Math.floor(params.divisions))
  const radialSegments = Math.max(8, Math.floor(params.widthDivisions * 4))
  const height = Math.max(params.length, 0.01)
  const rim = Math.max(params.thickness, 0.005)
  const base = THREE.MathUtils.clamp(params.spread, 0, 1)
  const power = Math.pow(2, (THREE.MathUtils.clamp(params.curve, 0, 2) - 1) * 1.6)
  const waveAmp = Math.max(0, params.topCurve) * 0.15
  const waves = Math.max(1, Math.round(params.waveCount))
  return createGrid(heightSegments, radialSegments, (u, v) => {
    const phi = v * Math.PI * 2 + u * params.twist * Math.PI
    const t = Math.pow(u, power)
    const wave = Math.sin(phi * waves) * waveAmp * u * u
    const r = Math.max(rim * THREE.MathUtils.lerp(base, 1, t) * (1 + wave), 0.0005)
    return new THREE.Vector3(Math.cos(phi) * r, height * u + wave * height * 0.4, Math.sin(phi) * r)
  })
}

// ---------------------------------------------------------------------------
// Chess pieces (lathe). waveCount = piece (1 pawn, 2 rook, 3 bishop, 4 queen, 5 king),
// length = height, thickness = width scale, divisions = radial segments
// ---------------------------------------------------------------------------
interface ProfilePoint { r: number; y: number; tag?: 'crenel' | 'crown' }

const arc = (cy: number, rx: number, ry: number, from: number, to: number, steps: number): ProfilePoint[] => {
  const out: ProfilePoint[] = []
  for (let i = 0; i <= steps; i++) {
    const a = THREE.MathUtils.degToRad(from + ((to - from) * i) / steps)
    out.push({ r: Math.max(0, Math.cos(a) * rx), y: cy + Math.sin(a) * ry })
  }
  out[out.length - 1].r = to >= 90 ? 0 : out[out.length - 1].r
  return out
}
const P = (r: number, y: number, tag?: ProfilePoint['tag']): ProfilePoint => ({ r, y, tag })
const base = (rb: number): ProfilePoint[] => [P(0, 0), P(rb, 0), P(rb, 0.04), P(rb * 0.92, 0.07), P(rb * 0.85, 0.09)]

function chessProfile(piece: number): ProfilePoint[] {
  switch (piece) {
    case 2: // rook
      return [...base(0.4), P(0.3, 0.12), P(0.24, 0.18), P(0.22, 0.6), P(0.3, 0.64), P(0.3, 0.68), P(0.32, 0.7),
        P(0.32, 0.9, 'crenel'), P(0.24, 0.9, 'crenel'), P(0.24, 0.8), P(0, 0.8)]
    case 3: // bishop
      return [...base(0.36), P(0.26, 0.12), P(0.15, 0.2), P(0.1, 0.5), P(0.2, 0.53), P(0.2, 0.56), P(0.11, 0.58),
        ...arc(0.73, 0.15, 0.17, -70, 75, 9), P(0.03, 0.905), ...arc(0.95, 0.042, 0.042, -60, 90, 5)]
    case 4: // queen
      return [...base(0.38), P(0.28, 0.12), P(0.16, 0.2), P(0.11, 0.58), P(0.22, 0.62), P(0.22, 0.65), P(0.13, 0.68),
        P(0.15, 0.74), P(0.25, 0.86, 'crown'), P(0.19, 0.85), P(0.12, 0.88), P(0.06, 0.9), ...arc(0.94, 0.045, 0.045, -40, 90, 5)]
    case 5: // king (cross added separately)
      return [...base(0.4), P(0.29, 0.12), P(0.17, 0.2), P(0.12, 0.6), P(0.23, 0.64), P(0.23, 0.67), P(0.14, 0.7),
        P(0.16, 0.76), P(0.26, 0.86), P(0.22, 0.88), P(0.12, 0.9), P(0.04, 0.91), P(0, 0.91)]
    default: // pawn
      return [...base(0.36), P(0.27, 0.12), P(0.17, 0.2), P(0.12, 0.38), P(0.11, 0.47), P(0.2, 0.5), P(0.2, 0.535),
        P(0.12, 0.56), ...arc(0.71, 0.17, 0.17, -62, 90, 10)]
  }
}

function boxGeometry(min: THREE.Vector3, max: THREE.Vector3, uvOf?: (p: THREE.Vector3, out: THREE.Vector3) => Vec2): THREE.BufferGeometry {
  const b = new FacetBuilder()
  const c = (x: number, y: number, z: number) => new THREE.Vector3(x ? max.x : min.x, y ? max.y : min.y, z ? max.z : min.z)
  // corners in order around the face; triangles are flipped if needed so they face `out`
  const face = (q: THREE.Vector3[], out: THREE.Vector3) => {
    const n = new THREE.Vector3().subVectors(q[1], q[0]).cross(new THREE.Vector3().subVectors(q[2], q[0]))
    const pts = n.dot(out) >= 0 ? q : [q[0], q[3], q[2], q[1]]
    const uv: Vec2[] = uvOf ? pts.map((p) => uvOf(p, out)) : [[0, 0], [1, 0], [1, 1], [0, 1]]
    b.tri(pts[0], pts[1], pts[2], uv[0], uv[1], uv[2])
    b.tri(pts[0], pts[2], pts[3], uv[0], uv[2], uv[3])
  }
  face([c(0, 0, 1), c(1, 0, 1), c(1, 1, 1), c(0, 1, 1)], new THREE.Vector3(0, 0, 1))
  face([c(0, 0, 0), c(1, 0, 0), c(1, 1, 0), c(0, 1, 0)], new THREE.Vector3(0, 0, -1))
  face([c(1, 0, 0), c(1, 0, 1), c(1, 1, 1), c(1, 1, 0)], new THREE.Vector3(1, 0, 0))
  face([c(0, 0, 0), c(0, 0, 1), c(0, 1, 1), c(0, 1, 0)], new THREE.Vector3(-1, 0, 0))
  face([c(0, 1, 0), c(1, 1, 0), c(1, 1, 1), c(0, 1, 1)], new THREE.Vector3(0, 1, 0))
  face([c(0, 0, 0), c(1, 0, 0), c(1, 0, 1), c(0, 0, 1)], new THREE.Vector3(0, -1, 0))
  return b.build()
}

export function generateChessMesh(
  params: EffectMeshParams,
  createGridRows: (uRows: number[], w: number, f: (u: number, v: number, i: number) => THREE.Vector3) => THREE.BufferGeometry
): THREE.BufferGeometry {
  const piece = THREE.MathUtils.clamp(Math.round(params.waveCount), 1, 5)
  const radial = THREE.MathUtils.clamp(Math.round(params.divisions), 8, 96)
  const source = chessProfile(piece)
  const top = piece === 5 ? 1.12 : Math.max(...source.map((p) => p.y))
  const H = Math.max(params.length, 0.05) / top
  const W = H * Math.max(params.thickness, 0.05)

  // UV U follows the real length along the silhouette (world units), so every band of the
  // piece gets texture in proportion to its size instead of one row per profile point.
  const world = source.map((p) => new THREE.Vector2(p.r * W, p.y * H))
  const cumulative = [0]
  for (let i = 1; i < world.length; i++) cumulative.push(cumulative[i - 1] + world[i].distanceTo(world[i - 1]))
  const total = Math.max(cumulative[cumulative.length - 1], 1e-6)

  // Duplicate sharp corners so shading stays crisp there (same position and UV, split normals).
  const profile: ProfilePoint[] = []
  const uRows: number[] = []
  for (let i = 0; i < source.length; i++) {
    profile.push(source[i])
    uRows.push(cumulative[i] / total)
    if (i > 0 && i < source.length - 1) {
      const d0 = world[i].clone().sub(world[i - 1]).normalize()
      const d1 = world[i + 1].clone().sub(world[i]).normalize()
      if (d0.dot(d1) < Math.cos(THREE.MathUtils.degToRad(40))) {
        profile.push(source[i])
        uRows.push(cumulative[i] / total)
      }
    }
  }

  const lathe = createGridRows(uRows, radial, (_u, v, i) => {
    const p = profile[i]
    const phi = v * Math.PI * 2
    let y = p.y
    if (p.tag === 'crenel' && THREE.MathUtils.euclideanModulo((phi / (Math.PI * 2)) * 6 + 0.25, 1) < 0.45) y = 0.83
    if (p.tag === 'crown') y += 0.07 * Math.pow(Math.max(0, Math.cos(phi * 8)), 3)
    return new THREE.Vector3(Math.cos(phi) * p.r * W, y * H, Math.sin(phi) * p.r * W)
  })
  lathe.computeVertexNormals()
  if (piece !== 5) return lathe

  // King's cross: planar UVs at the same texel density as the lathe, placed just past its top.
  const s = (x: number) => x * W
  const yBase = 0.89 * H
  const uvOf = (p: THREE.Vector3, out: THREE.Vector3): Vec2 => {
    const along = (p.y - yBase) / total
    const across = Math.abs(out.x) > 0.5 ? p.z / total : Math.abs(out.y) > 0.5 ? p.z / total : p.x / total
    const alongY = Math.abs(out.y) > 0.5 ? p.x / total : along
    return [1.02 + alongY, 0.5 + across]
  }
  const crossV = boxGeometry(new THREE.Vector3(s(-0.035), yBase, s(-0.035)), new THREE.Vector3(s(0.035), 1.12 * H, s(0.035)), uvOf)
  const crossH = boxGeometry(new THREE.Vector3(s(-0.11), 0.985 * H, s(-0.035)), new THREE.Vector3(s(0.11), 1.045 * H, s(0.035)), uvOf)
  return mergeGeometries([lathe, crossV, crossH])
}

export const CHESS_PIECE_NAMES_JA = ['ポーン', 'ルーク', 'ビショップ', 'クイーン', 'キング']
export const CHESS_PIECE_NAMES_EN = ['Pawn', 'Rook', 'Bishop', 'Queen', 'King']
