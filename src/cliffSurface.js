const { min, max, abs, floor } = Math

// The cliff has undercuts. A height map would close the passages underneath
// the brows and shelves. Keep a compact x/z index into the render triangles
// so the player, camera and projectiles can all query the same column.
export function indexCliff(solids, mesh, first = 0) {
  if (!solids || !mesh) return
  mesh.userData.cliff = true
  const p = mesh.geometry.attributes.position.array
  // Ignore any alternate rendering indices appended after the full relief.
  const ids = mesh.geometry.index.array.subarray(0, mesh.geometry.drawRange.count)
  let left = Infinity,
    right = -Infinity,
    back = Infinity,
    front = -Infinity
  let bottom = Infinity,
    h = -Infinity
  for (let i = first; i < ids.length; i++) {
    const j = ids[i] * 3
    left = min(left, p[j])
    right = max(right, p[j])
    bottom = min(bottom, p[j + 1])
    h = max(h, p[j + 1])
    back = min(back, p[j + 2])
    front = max(front, p[j + 2])
  }

  const col = (x) => floor((x - left) * 2)
  const row = (z) => floor((z - back) * 2)
  const width = col(right) + 1
  const offsets = new Uint32Array(width * (row(front) + 1) + 1)
  // Count references first, then fill each cell backwards from its end
  // offset. Only triangle indices are duplicated across cell boundaries.
  function bin(faces) {
    for (let i = first; i < ids.length; i += 3) {
      const a = ids[i] * 3,
        b = ids[i + 1] * 3,
        c = ids[i + 2] * 3
      const x0 = col(min(p[a], p[b], p[c])),
        x1 = col(max(p[a], p[b], p[c]))
      const z0 = row(min(p[a + 2], p[b + 2], p[c + 2])),
        z1 = row(max(p[a + 2], p[b + 2], p[c + 2]))
      for (let j = z0; j <= z1; j++)
        for (let k = j * width + x0; k <= j * width + x1; k++) {
          if (faces) faces[--offsets[k]] = i
          else offsets[k]++
        }
    }
  }
  bin()
  for (let i = 1; i < offsets.length; i++) offsets[i] += offsets[i - 1]
  const faces = new Uint32Array(offsets.at(-1))
  bin(faces)

  function column(x, z, head = Infinity) {
    // Fast travel has no previous height. Land above the rock even when
    // the chosen map point lies in the middle of the plateau.
    if (head === -Infinity) head = Infinity
    if (head < bottom || x < left || x > right || z < back || z > front) return -Infinity
    const k = col(x) + width * row(z)
    let below = -Infinity,
      above = Infinity,
      inside = false
    for (let n = offsets[k]; n < offsets[k + 1]; n++) {
      const i = faces[n]
      const a = ids[i] * 3,
        b = ids[i + 1] * 3,
        c = ids[i + 2] * 3
      const dx = x - p[a],
        dz = z - p[a + 2]
      const ux = p[b] - p[a],
        uz = p[b + 2] - p[a + 2]
      const vx = p[c] - p[a],
        vz = p[c + 2] - p[a + 2]
      const det = ux * vz - uz * vx
      if (abs(det) < 1e-9) continue
      const u = (dx * vz - dz * vx) / det
      if (u < -1e-6 || u > 1.000001) continue
      const v = (dz * ux - dx * uz) / det
      if (v < -1e-6 || u + v > 1.000001) continue
      const y = p[a + 1] + u * (p[b + 1] - p[a + 1]) + v * (p[c + 1] - p[a + 1])
      if (y <= head) below = max(below, y)
      else if (y < above) {
        above = y
        // The first face above the probe is either an exit from solid rock
        // (upward normal) or the underside of an overhang, with air below.
        inside = det < 0
      }
    }
    return inside ? above : below
  }

  solids.push({
    x: (left + right) / 2,
    z: (back + front) / 2,
    w: (right - left) / 2,
    d: (front - back) / 2,
    h,
    overhead: true,
    column,
  })
}
