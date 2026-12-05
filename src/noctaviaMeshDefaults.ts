import type { EffectMeshParams, EffectMeshType } from './generators/effectMeshGenerator'

// Default parameters for the mesh types added in the Noctavia edition.
// Shared by the mesh type <select> (ControlPanel) and the thumbnail grid (meshTypeTemplates).
export const NOCTAVIA_MESH_DEFAULT_PARAMS: Partial<Record<EffectMeshType, EffectMeshParams>> = {
  feather: {
    divisions: 24,
    widthDivisions: 4,
    thickness: 1.1,
    length: 3,
    curve: 0.4,
    topCurve: 0.3,
    taper: 0,
    spread: 0.35,
    twist: 0,
    waveCount: 1,
    seed: 0,
    yClip: 0,
    cylinderScale: 1,
  },
  star: {
    divisions: 40,
    widthDivisions: 2,
    thickness: 1.2,
    length: 3,
    curve: 1,
    topCurve: 0,
    taper: 0,
    spread: 0,
    twist: 0,
    waveCount: 5,
    seed: 0,
    yClip: 0,
    cylinderScale: 1,
  },
  flatSpiral: {
    divisions: 96,
    widthDivisions: 2,
    thickness: 0.35,
    length: 3,
    curve: 0,
    topCurve: 0,
    taper: 0,
    endTaper: 0.8,
    spread: 0,
    twist: 0,
    waveCount: 2.5,
    seed: 0,
    yClip: 0,
    cylinderScale: 1,
  },
}

export const isNoctaviaMeshType = (meshType: EffectMeshType): boolean =>
  meshType in NOCTAVIA_MESH_DEFAULT_PARAMS
