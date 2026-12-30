import { CLIFF, STONE, WOOD } from './geo.js'

const { min, max, abs, floor, sin, cos } = Math
const cell = (x) => floor(0.5 * x)
const key = (u, v) => u * 128 + v
// Build one small spatial index per detailed mesh, shared by its instances.
// A vertical sample only visits projected triangles in a 2 m square.
// This also matches the inclined steps and naturally broken rock shelves.
const fields = new WeakMap()
function field(g, kind) {
  const pos = g.attributes.position.array
  const indices = g.index.array
  const ids = g.attributes.pigment.array
  const bins = new Map()
  let reach = 0
  for (let n = 0; n < indices.length; n += 3) {
    const material = ids[indices[n] * 4 + 3]
    if (material !== CLIFF && material !== STONE && (kind !== 'house' || material !== WOOD)) continue
    const a = indices[n] * 3,
      b = indices[n + 1] * 3,
      c = indices[n + 2] * 3
    const x = pos[a],
      z = pos[a + 2],
      h = pos[a + 1]
    const dx = pos[b] - x,
      dz = pos[b + 2] - z,
      ex = pos[c] - x,
      ez = pos[c + 2] - z
    const det = dx * ez - ex * dz
    if (abs(det) < 0.00015) continue
    // Wood is used for balconies and for thin decorative beams. Only
    // horizontal balcony boards are part of the walkable structure.
    if (material === WOOD && (abs(det) < 0.14 || abs(pos[b + 1] - h) + abs(pos[c + 1] - h) > 0.1)) continue
    const f = {
      x,
      z,
      h,
      ax: ez / det,
      az: -ex / det,
      bx: -dz / det,
      bz: dx / det,
      dh: pos[b + 1] - h,
      eh: pos[c + 1] - h,
    }
    reach = max(reach, Math.hypot(x, z), Math.hypot(x + dx, z + dz), Math.hypot(x + ex, z + ez))
    for (let i = cell(x + min(0, dx, ex)); i <= cell(x + max(0, dx, ex)); i++)
      for (let j = cell(z + min(0, dz, ez)); j <= cell(z + max(0, dz, ez)); j++) {
        const id = key(i, j)
        if (!bins.has(id)) bins.set(id, [])
        bins.get(id).push(f)
      }
  }
  function probe(x, z) {
    const faces = bins.get(key(cell(x), cell(z)))
    let h = -Infinity
    if (faces)
      for (const f of faces) {
        const dx = x - f.x,
          dz = z - f.z
        const u = f.ax * dx + f.az * dz
        if (u < -0.00001 || u > 1.00001) continue
        const v = f.bx * dx + f.bz * dz
        if (v < -0.00001 || u + v > 1.00001) continue
        h = max(h, f.h + u * f.dh + v * f.eh)
      }
    return h
  }
  return { probe, reach }
}
export function landing(o, g) {
  if (!fields.has(g)) fields.set(g, field(g, o.kind))
  const { probe, reach } = fields.get(g)
  const c = cos(o.a) / o.k,
    s = sin(o.a) / o.k
  return {
    ...o,
    w: reach * o.k,
    d: reach * o.k,
    round: true,
    surface(x, z) {
      const u = x - o.x,
        v = z - o.z
      return o.y + o.ky * probe(c * u - s * v, s * u + c * v)
    },
  }
}
