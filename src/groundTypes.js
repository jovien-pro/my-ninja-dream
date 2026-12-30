import { nearRoads, bend } from './relief.js'
import { clamp } from './geo.js'

// Per vertex, including the shared edges of streamed tiles. These are
// physical traits, not integer region IDs. The weights interpolate across
// every triangle even when the camera is in the neighbouring country.
//                          Damp,   rock,   drift,   snow
export const soils = {
  forest: [0.28, 0.12, 0, 0],
  desert: [0, 0.11, 1, 0],
  marsh: [1, 0.04, 0, 0],
  jungle: [0.72, 0.12, 0, 0],
  plains: [0.11, 0.04, 0, 0],
  coast: [0.31, 0.06, 0.82, 0],
  rain: [0.98, 0.46, 0, 0],
  mist: [0.59, 0.54, 0, 0],
  alpine: [0.23, 1, 0.05, 0.03],
  cloud: [0.56, 0.78, 0, 0],
  volcanic: [0.05, 0.96, 0.54, 0],
  snow: [0.24, 0.38, 0, 1],
  ocean: [0.6, 0.07, 0.92, 0],
}

// Align stone courses, wheel ruts and cross-planks with the actual curved
// road. Keep metres relative to a whole 32 m repeat per tile to preserve
// sub-centimetre detail several thousand kilometres away from Konoha.
export function trackAxis(x, z, X, Z, store, k) {
  let nearest = 13,
    second = 13
  for (const e of nearRoads(x, z)) {
    const u = x - e.x,
      v = z - e.z
    const cross = u * e.nx + v * e.nz
    if (Math.abs(cross) > 32) continue
    const t = v * e.nx - u * e.nz
    if (t < 0 || t > e.length) continue
    const dist = cross - bend(e, t)
    if (Math.abs(dist) >= nearest) {
      second = Math.min(second, Math.abs(dist))
      continue
    }
    second = nearest
    nearest = Math.abs(dist)
    const origin = (Z - e.z) * e.nx - (X - e.x) * e.nz
    store[k] = dist
    store[k + 1] = t - 32 * Math.floor(origin / 32)
    const f = clamp((Math.min(t, e.length - t) - 5) / 14)
    store[k + 2] = f * e.nx
    store[k + 3] = f * e.nz
  }
  const weight = clamp((second - nearest - 1) / 5)
  store[k + 2] *= weight
  store[k + 3] *= weight
}
