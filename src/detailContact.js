import { Matrix4, Sphere, Vector3 } from 'three'
import { CLOTH, LEAF, SIGN, SOIL, STONE, WATER } from './geo.js'

const { abs, min, max, floor, sqrt } = Math
const blocks = new WeakMap()
const stride = 3 * 32
const size = 16,
  pad = 0.5
const cell = (x) => floor(x / 2)

// People and effects live outside staticWorld. Ignore flexible props,
// cutouts, ground handled by terrain(), water and cosmetic rubble.
function solid(type) {
  return (
    type < 28 &&
    type !== CLOTH &&
    type !== LEAF &&
    type !== SIGN &&
    type !== SOIL &&
    type !== WATER &&
    type !== 18 &&
    type !== 19 &&
    type !== 25 &&
    (type < 21 || type > 23)
  )
}

// Batches keep the triangles of a prop together. Cache bounds of short
// runs in local space, including for all copies of an instanced mesh.
function pages(g) {
  const { position, pigment } = g.attributes
  const cached = blocks.get(g)
  if (
    cached &&
    cached.position === position.version &&
    cached.index === g.index.version &&
    cached.pigment === pigment.version
  )
    return cached.list
  const ids = g.index.array,
    p = position.array,
    ink = pigment.array
  const spans = []
  for (let first = 0; first < ids.length; first += stride) {
    const end = min(ids.length, first + stride)
    let x0 = Infinity,
      y0 = Infinity,
      z0 = Infinity,
      x1 = -Infinity,
      y1 = -Infinity,
      z1 = -Infinity
    let bark = false
    for (let i = first; i < end; i += 3) {
      const type = ink[ids[i] * 4 + 3]
      if (type !== WATER && !solid(type)) continue
      if (type === 17) bark = true
      for (let j = i; j < i + 3; j++) {
        const k = ids[j] * 3
        x0 = min(x0, p[k])
        x1 = max(x1, p[k])
        y0 = min(y0, p[k + 1])
        y1 = max(y1, p[k + 1])
        z0 = min(z0, p[k + 2])
        z1 = max(z1, p[k + 2])
      }
    }
    if (x1 >= x0)
      spans.push(
        first,
        (x0 + x1) / 2,
        (y0 + y1) / 2,
        (z0 + z1) / 2,
        (x1 - x0) / 2,
        (y1 - y0) / 2,
        (z1 - z0) / 2,
        +bark,
      )
  }
  const list = Float64Array.from(spans)
  blocks.set(g, { position: position.version, index: g.index.version, pigment: pigment.version, list })
  return list
}

export function detailContact(light, dents) {
  const center = new Vector3(Infinity, Infinity, Infinity)
  const sphere = new Sphere(),
    transform = new Matrix4()
  const a = new Vector3(),
    b = new Vector3(),
    c = new Vector3(),
    root = new Vector3()
  const bins = Array.from({ length: size * size }, () => ({ runs: [], faces: null, water: [] }))
  const instanceBounds = new WeakMap()
  const wood = []
  let left, back, lastX, lastZ, lastMargin, lastHead, lastY, revision
  function nearby(bound, matrix) {
    sphere.copy(bound).applyMatrix4(matrix)
    return sphere.distanceToPoint(center) < 30
  }

  // A 32 m window includes the full camera boom, with room for a dash
  // before the next refresh. Store only run references until a cell is used.
  function add(g, matrix, instance) {
    const list = pages(g),
      m = matrix.elements
    let mesh
    for (let i = 0; i < list.length; i += 8) {
      const px = list[i + 1],
        py = list[i + 2],
        pz = list[i + 3],
        rx = list[i + 4],
        ry = list[i + 5],
        rz = list[i + 6]
      const x = m[0] * px + m[4] * py + m[8] * pz + m[12]
      const w = abs(m[0]) * rx + abs(m[4]) * ry + abs(m[8]) * rz + pad
      if (abs(x - center.x) > w + 18) continue
      const z = m[2] * px + m[6] * py + m[10] * pz + m[14]
      const d = abs(m[2]) * rx + abs(m[6]) * ry + abs(m[10]) * rz + pad
      if (abs(z - center.z) > d + 18) continue
      const y = m[1] * px + m[5] * py + m[9] * pz + m[13]
      const h = abs(m[1]) * rx + abs(m[5]) * ry + abs(m[9]) * rz
      if (abs(y - center.y) > h + 18) continue
      mesh ??= { g, matrix: matrix.clone(), instance }
      if (list[i + 7]) wood.push(mesh, list[i])
      const u0 = max(0, cell(x - w) - left),
        u1 = min(size - 1, cell(x + w) - left)
      const v0 = max(0, cell(z - d) - back),
        v1 = min(size - 1, cell(z + d) - back)
      for (let v = v0; v <= v1; v++)
        for (let u = u0; u <= u1; u++) bins[v * size + u].runs.push(mesh, list[i])
    }
  }
  function visit(o) {
    if (
      !o.isMesh ||
      o.material !== light.mat ||
      !o.material.visible ||
      o.userData.cliff ||
      o.name.startsWith('Horizon')
    )
      return
    const g = o.geometry
    if (!g.index || !g.attributes.pigment || !g.drawRange.count) return
    if (!g.boundingSphere) g.computeBoundingSphere()
    if (!o.isInstancedMesh) {
      if (nearby(g.boundingSphere, o.matrixWorld)) add(g, o.matrixWorld, false)
      return
    }
    // Streaming can refill an existing instance buffer in a different
    // sector. Three.js keeps the previous sphere until it is recomputed.
    const saved = instanceBounds.get(o)
    if (!o.boundingSphere || saved?.version !== o.instanceMatrix.version || saved?.count !== o.count) {
      o.computeBoundingSphere()
      instanceBounds.set(o, { version: o.instanceMatrix.version, count: o.count })
    }
    if (!nearby(o.boundingSphere, o.matrixWorld)) return
    for (let i = 0; i < o.count; i++) {
      o.getMatrixAt(i, transform)
      transform.premultiply(o.matrixWorld)
      if (nearby(g.boundingSphere, transform)) add(g, transform, true)
    }
  }
  function invalidate() {
    wood.length = 0
    lastX = undefined
    center.set(Infinity, Infinity, Infinity)
    for (const bin of bins) {
      bin.runs.length = 0
      bin.water.length = 0
      bin.faces = null
    }
  }
  function update(x, y, z) {
    if (abs(x - center.x) < 3 && abs(z - center.z) < 3 && abs(y - center.y) < 4) return
    invalidate()
    center.set(x, y, z)
    left = cell(x) - size / 2
    back = cell(z) - size / 2
    light.staticWorld.updateMatrixWorld()
    light.staticWorld.traverseVisible(visit)
  }

  function expand(bin, u, v) {
    const faces = []
    const x0 = u * 2 - pad,
      z0 = v * 2 - pad,
      x1 = x0 + 2 + 2 * pad,
      z1 = z0 + 2 + 2 * pad
    const { runs } = bin
    for (let j = 0; j < runs.length; j += 2) {
      const { g, matrix, instance } = runs[j]
      const ids = g.index.array
      const { position, pigment, anchor } = g.attributes
      const { start, count } = g.drawRange
      const first = runs[j + 1],
        end = min(first + stride, ids.length, start + count)
      for (let i = max(start, first); i < end; i += 3) {
        const type = pigment.array[ids[i] * 4 + 3]
        if (type !== WATER && !solid(type)) continue
        a.fromBufferAttribute(position, ids[i]).applyMatrix4(matrix)
        b.fromBufferAttribute(position, ids[i + 1]).applyMatrix4(matrix)
        c.fromBufferAttribute(position, ids[i + 2]).applyMatrix4(matrix)
        const lx = min(a.x, b.x, c.x),
          hx = max(a.x, b.x, c.x)
        if (lx > x1 || hx < x0) continue
        const lz = min(a.z, b.z, c.z),
          hz = max(a.z, b.z, c.z)
        if (lz > z1 || hz < z0) continue
        const low = min(a.y, b.y, c.y),
          high = max(a.y, b.y, c.y)
        if (low > center.y + 18 || high < center.y - 18) continue
        // Flush stone inlays sit a few millimetres above the authored street.
        if (type === STONE && low > -0.1 && high < 0.07) continue
        let rx, rz
        if (type === 17) {
          if (anchor && root.fromBufferAttribute(anchor, ids[i]).lengthSq() > 0) {
            root.applyMatrix4(matrix)
            rx = root.x
            rz = root.z
          } else if (instance) {
            rx = matrix.elements[12]
            rz = matrix.elements[14]
          }
        }
        const ux = b.x - a.x,
          uy = b.y - a.y,
          uz = b.z - a.z
        const vx = c.x - a.x,
          vy = c.y - a.y,
          vz = c.z - a.z
        const det = ux * vz - vx * uz
        const nx = uy * vz - vy * uz,
          nz = ux * vy - vx * uy
        const steep = det * det * 3 < nx * nx + nz * nz
        if (type === WATER) {
          // Keep the basins of the coastal towns separate from solid collision.
          // Ignore fountain jets, vertical banks and narrow decorative puddles.
          if (abs(det) > .12 && !steep)
            bin.water.push({ x: a.x, y: a.y, z: a.z, ux, uy, uz, vx, vy, vz, det })
          continue
        }
        faces.push({
          lx,
          hx,
          lz,
          hz,
          low,
          high,
          type,
          rx,
          rz,
          x: a.x,
          y: a.y,
          z: a.z,
          ux,
          uy,
          uz,
          vx,
          vy,
          vz,
          det,
          steep,
        })
      }
    }
    bin.faces = faces
    return faces
  }

  // Intersect an edge with the player's vertical cylinder. Retain the two
  // extreme heights and their positions, including for a vertical edge.
  let low, high, ax, az, bx, bz
  function edge(x, y, z, dx, dy, dz, r2) {
    const d = dx * dx + dz * dz
    const f = x * x + z * z - r2
    let t0 = 0,
      t1 = 1
    if (d > 1e-12) {
      const dot = -(x * dx + z * dz),
        delta = dot * dot - d * f
      if (delta < 0) return
      const span = sqrt(delta)
      t0 = max(0, (dot - span) / d)
      t1 = min(1, (dot + span) / d)
      if (t0 > t1) return
    } else if (f > 0) return
    if (dy < 0) {
      const t = t1
      t1 = t0
      t0 = t
    }
    if (y + t0 * dy < low) {
      low = y + t0 * dy
      ax = x + t0 * dx
      az = z + t0 * dz
    }
    if (y + t1 * dy > high) {
      high = y + t1 * dy
      bx = x + t1 * dx
      bz = z + t1 * dz
    }
  }

  function sample(x, z, margin, head) {
    const u = cell(x),
      v = cell(z)
    if (u < left || u >= left + size || v < back || v >= back + size) return -Infinity
    const bin = bins[(v - back) * size + (u - left)]
    if (!bin.runs.length) return -Infinity
    // A slim contact radius leaves room for the shoulders next to trim,
    // while the diameter still exceeds the longest dash substep (0.423 m).
    const radius = min(margin, 0.265),
      r2 = radius * radius
    let h = -Infinity
    for (const f of bin.faces ?? expand(bin, u, v)) {
      if (
        f.low > head ||
        f.high <= h ||
        x < f.lx - radius ||
        z < f.lz - radius ||
        x > f.hx + radius ||
        z > f.hz + radius
      )
        continue
      // Keep trunks solid. The shader hides outlying roots and branches
      // near the player, including the ones that hang across a rooftop.
      if (f.type === 17 && f.rx !== undefined && (x - f.rx) ** 2 + (z - f.rz) ** 2 > 2.35 ** 2) continue
      const dx = x - f.x,
        dz = z - f.z
      // Walkable slopes are sampled directly under the feet. This avoids
      // floating above inclined tiles, bridge planks and rocky ground.
      if (abs(f.det) > 1e-10) {
        const s = (dx * f.vz - dz * f.vx) / f.det,
          t = (dz * f.ux - dx * f.uz) / f.det
        if (s >= -1e-6 && t >= -1e-6 && s + t <= 1.000001) {
          const y = f.y + s * f.uy + t * f.vy
          if (y <= head && y > h && !dents.excised(x, y, z, f.type, f.rx, f.rz)) h = y
        }
      }
      if (!f.steep || f.high <= h) continue
      // Trim and tile ends use the centre sample only. Preserve long rails.
      if (f.high - f.low < 0.23 && max(f.hx - f.lx, f.hz - f.lz) < 1.2) continue
      low = Infinity
      high = -Infinity
      edge(-dx, f.y, -dz, f.ux, f.uy, f.uz, r2)
      edge(-dx, f.y, -dz, f.vx, f.vy, f.vz, r2)
      edge(f.ux - dx, f.y + f.uy, f.uz - dz, f.vx - f.ux, f.vy - f.uy, f.vz - f.uz, r2)
      if (low > head || high <= h) continue
      // Test the actual touched point. A hole at chest height can leave
      // both the top of a wall and its foundation intact.
      const y = min(head, high)
      const t = high === low ? 0 : (y - low) / (high - low)
      if (!dents.excised(x + ax + (bx - ax) * t, y, z + az + (bz - az) * t, f.type, f.rx, f.rz)) h = high
    }
    return h
  }

  // The axis sweep often reuses the landing probe. A blast can change that
  // result immediately without changing the triangle index.
  function contact(x, z, margin, head, point) {
    if (!Number.isFinite(center.x) || head === -Infinity) return -Infinity
    const radius = margin ?? (point ? 0 : 0.437)
    if (
      revision === dents.version &&
      lastX === x &&
      lastZ === z &&
      lastMargin === radius &&
      lastHead === head
    )
      return lastY
    revision = dents.version
    lastX = x
    lastZ = z
    lastMargin = radius
    lastHead = head
    lastY = sample(x, z, radius, head)
    return lastY
  }
  function covers(x, z, head) {
    return abs(center.x - x) < 12 && abs(center.z - z) < 12 && abs(center.y - head) < 13
  }
  // Read only the bark pages on a directed jump. These are the same transformed
  // triangles as the collision probes, even for streamed and instanced trees.
  function branches(visit) {
    for (let j = 0; j < wood.length; j += 2) {
      const { g, matrix, instance } = wood[j]
      const ids = g.index.array, { position, pigment, anchor } = g.attributes
      const { start, count } = g.drawRange
      const end = min(wood[j + 1] + stride, ids.length, start + count)
      for (let i = max(start, wood[j + 1]); i < end; i += 3) {
        if (pigment.array[ids[i] * 4 + 3] !== 17) continue
        if (anchor && root.fromBufferAttribute(anchor, ids[i]).lengthSq() > 0) root.applyMatrix4(matrix)
        else if (instance) root.setFromMatrixPosition(matrix)
        else continue
        if (abs(root.x - center.x) > 18 || abs(root.z - center.z) > 18) continue
        a.fromBufferAttribute(position, ids[i]).applyMatrix4(matrix)
        b.fromBufferAttribute(position, ids[i + 1]).applyMatrix4(matrix)
        c.fromBufferAttribute(position, ids[i + 2]).applyMatrix4(matrix)
        const x = (a.x + b.x + c.x) / 3, z = (a.z + b.z + c.z) / 3, y = (a.y + b.y + c.y) / 3
        const radius = (x - root.x) ** 2 + (z - root.z) ** 2
        // Skip roots, trunks, tiny twigs and the outer tips hidden by the foliage shader.
        if (y - root.y < 1.65 || radius < .72 ** 2 || radius > 2.26 ** 2) continue
        const area = abs((b.x - a.x) * (c.z - a.z) - (b.z - a.z) * (c.x - a.x))
        if (area < .008 || dents.excised(x, y, z, 17, root.x, root.z)) continue
        visit(x, y, z, area)
      }
    }
  }
  function water(x, y, z) {
    if (!covers(x, z, y)) return null
    const u = cell(x), v = cell(z)
    const bin = bins[(v - back) * size + (u - left)]
    if (!bin.faces) expand(bin, u, v)
    for (const f of bin.water) {
      const dx = x - f.x, dz = z - f.z
      const s = (dx * f.vz - dz * f.vx) / f.det, t = (dz * f.ux - dx * f.uz) / f.det
      if (s < -1e-6 || t < -1e-6 || s + t > 1.000001) continue
      const h = f.y + s * f.uy + t * f.vy
      if (h >= y - .013 && h < y + .24) return h
    }
    return null
  }
  return { update, floor: contact, invalidate, covers, branches, water }
}
