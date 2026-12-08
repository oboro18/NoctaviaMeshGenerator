import { useSyncExternalStore } from 'react'
import type * as THREE from 'three'
import type { EffectMeshParams } from './generators/effectMeshGenerator'

// Noctavia edition: small shared store for features added in this fork, so they do not
// need to be threaded through every component prop.

export interface ExtrasState {
  /** UV scroll speed (UV units per second) */
  uvScrollU: number
  uvScrollV: number
  /** Preview the texture with additive blending, like a VFX material */
  additivePreview: boolean
}

let state: ExtrasState = { uvScrollU: 0, uvScrollV: 0.35, additivePreview: false }
const listeners = new Set<() => void>()

export const extras = {
  get: (): ExtrasState => state,
  set(patch: Partial<ExtrasState>): void {
    state = { ...state, ...patch }
    listeners.forEach((listener) => listener())
  },
  subscribe(listener: () => void): () => void {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },
}

export const useExtras = (): ExtrasState => useSyncExternalStore(extras.subscribe, extras.get)

/** The viewport registers how it builds the displayed geometry (UV rotation, pivot, vertex colors...). */
type GeometryFactory = (params: EffectMeshParams) => THREE.BufferGeometry
let geometryFactory: GeometryFactory | null = null
export const setGeometryFactory = (factory: GeometryFactory | null): void => {
  geometryFactory = factory
}
export const getGeometryFactory = (): GeometryFactory | null => geometryFactory

/** Mesh types whose pieces can carry a per-piece random value in vertex color. */
export const PIECE_COLOR_MESH_TYPES = new Set(['rock', 'debris', 'rockRing', 'crystal', 'spikes'])

// ---------------------------------------------------------------------------
// Minimal ZIP writer (stored, no compression) for batch exports
// ---------------------------------------------------------------------------
const CRC_TABLE = (() => {
  const table = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    table[n] = c >>> 0
  }
  return table
})()

const crc32 = (bytes: Uint8Array): number => {
  let c = 0xffffffff
  for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 255] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

export function createZip(files: Array<{ name: string; text: string }>): Blob {
  const encoder = new TextEncoder()
  const parts: Uint8Array[] = []
  const central: Uint8Array[] = []
  let offset = 0
  for (const file of files) {
    const name = encoder.encode(file.name)
    const data = encoder.encode(file.text)
    const crc = crc32(data)
    const local = new Uint8Array(30 + name.length)
    const lv = new DataView(local.buffer)
    lv.setUint32(0, 0x04034b50, true)
    lv.setUint16(4, 20, true)
    lv.setUint16(6, 0x0800, true) // UTF-8 names
    lv.setUint32(14, crc, true)
    lv.setUint32(18, data.length, true)
    lv.setUint32(22, data.length, true)
    lv.setUint16(26, name.length, true)
    local.set(name, 30)
    const header = new Uint8Array(46 + name.length)
    const hv = new DataView(header.buffer)
    hv.setUint32(0, 0x02014b50, true)
    hv.setUint16(4, 20, true)
    hv.setUint16(6, 20, true)
    hv.setUint16(8, 0x0800, true)
    hv.setUint32(16, crc, true)
    hv.setUint32(20, data.length, true)
    hv.setUint32(24, data.length, true)
    hv.setUint16(28, name.length, true)
    hv.setUint32(42, offset, true)
    header.set(name, 46)
    parts.push(local, data)
    central.push(header)
    offset += local.length + data.length
  }
  const centralSize = central.reduce((sum, item) => sum + item.length, 0)
  const end = new Uint8Array(22)
  const ev = new DataView(end.buffer)
  ev.setUint32(0, 0x06054b50, true)
  ev.setUint16(8, files.length, true)
  ev.setUint16(10, files.length, true)
  ev.setUint32(12, centralSize, true)
  ev.setUint32(16, offset, true)
  return new Blob([...parts, ...central, end] as BlobPart[], { type: 'application/zip' })
}
