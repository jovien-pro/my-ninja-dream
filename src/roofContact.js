import { min, max, abs } from './geo.js'

// Capture the drawn triangles before the batch is flushed. A vertical probe
// only needs their XZ barycentric transform and the three vertex heights.
// Small bins keep the query independent of the number of tiles in the city.
export function roofContact(batch, first) {
  const pos = batch.p,
    ids = batch.idx,
    grid = new Map()
  const cell = (x) => Math.floor(x / 2)
  const data = []
  let x0 = Infinity,
    z0 = Infinity,
    x1 = -Infinity,
    z1 = -Infinity,
    low = Infinity,
    high = -Infinity
  for (let i = first; i < ids.length; i += 3) {
    const a = ids[i] * 3,
      b = ids[i + 1] * 3,
      c = ids[i + 2] * 3
    const x = pos[a],
      z = pos[a + 2],
      y = pos[a + 1]
    const ux = pos[b] - x,
      uz = pos[b + 2] - z,
      vx = pos[c] - x,
      vz = pos[c + 2] - z
    const det = ux * vz - uz * vx
    if (abs(det) < 1e-8) continue
    const loX = min(x, pos[b], pos[c]),
      hiX = max(x, pos[b], pos[c])
    const loZ = min(z, pos[b + 2], pos[c + 2]),
      hiZ = max(z, pos[b + 2], pos[c + 2])
    x0 = min(x0, loX)
    x1 = max(x1, hiX)
    z0 = min(z0, loZ)
    z1 = max(z1, hiZ)
    low = min(low, y, pos[b + 1], pos[c + 1])
    high = max(high, y, pos[b + 1], pos[c + 1])
    const off = data.length
    data.push(x, z, vz / det, -vx / det, -uz / det, ux / det, y, pos[b + 1] - y, pos[c + 1] - y)
    for (let gx = cell(loX); gx <= cell(hiX); gx++)
      for (let gz = cell(loZ); gz <= cell(hiZ); gz++) {
        const key = gx * 1024 + gz
        if (!grid.has(key)) grid.set(key, [])
        grid.get(key).push(off)
      }
  }
  return profile(grid, Float32Array.from(data), x0, z0, x1, z1, low, high)
}

function profile(grid, p, x0, z0, x1, z1, low, high) {
  function column(x, z, head, range) {
    if (head < low) return -Infinity
    const list = grid.get(Math.floor(x / 2) * 1024 + Math.floor(z / 2))
    if (!list) return -Infinity
    let top = -Infinity,
      under = Infinity
    for (const i of list) {
      const dx = x - p[i],
        dz = z - p[i + 1]
      const u = dx * p[i + 2] + dz * p[i + 3]
      if (u < -0.0001 || u > 1.0001) continue
      const v = dx * p[i + 4] + dz * p[i + 5]
      if (v < -0.0001 || u + v > 1.0001) continue
      const y = p[i + 6] + u * p[i + 7] + v * p[i + 8]
      under = min(under, y)
      top = max(top, y)
    }
    if (range) range.under = under
    return head >= under ? top : -Infinity
  }
  return {
    x: (x0 + x1) / 2,
    z: (z0 + z1) / 2,
    w: (x1 - x0) / 2,
    d: (z1 - z0) / 2,
    h: high,
    overhead: true,
    low,
    column,
  }
}
