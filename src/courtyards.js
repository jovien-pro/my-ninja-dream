import { Group, InstancedMesh, Matrix4 } from 'three'
import { Batch, V, rand, pick, seedGeometry, tint, WOOD, GOLD, METAL, LIGHT, TAU } from './geo.js'
import { patio } from './patio.js'
import { props } from './patioProps.js'
import { grove } from './trees.js'
import { hash } from './relief.js'
import { doorway } from './doorways.js'

const { abs, min, max, sin, cos, hypot, floor, atan2, PI, sqrt } = Math
const at = (x, z, a, u, v) => ({ x: x + u * cos(a) + v * sin(a), z: z + v * cos(a) - u * sin(a) })
// A rectangular parcel is sampled with overlapping discs. This also handles
// round keeps, rotated houses, decks and water without an axis-aligned moat.
function register() {
  const bins = new Map()
  function take(o) {
    const c = cos(o.a || 0),
      s = sin(o.a || 0),
      r = hypot(o.w, o.d) + 0.12
    const entry = { ...o, c, s }
    for (let i = floor((o.x - r) / 16); i <= floor((o.x + r) / 16); i++)
      for (let j = floor((o.z - r) / 16); j <= floor((o.z + r) / 16); j++) {
        const n = i * 100 + j
        if (!bins.has(n)) bins.set(n, [])
        bins.get(n).push(entry)
      }
  }
  function free(x, z, r) {
    if (x * x + z * z > (182 - r) ** 2) return false
    const extent = r * r
    for (let i = floor((x - r) / 16); i <= floor((x + r) / 16); i++)
      for (let j = floor((z - r) / 16); j <= floor((z + r) / 16); j++) {
        const q = bins.get(i * 100 + j)
        if (!q) continue
        for (const o of q) {
          const u = x - o.x,
            v = z - o.z
          if (o.round) {
            if (u * u + v * v < (r + o.w) ** 2) return false
          } else {
            const dx = max(0, abs(u * o.c - v * o.s) - o.w),
              dz = max(0, abs(u * o.s + v * o.c) - o.d)
            if (dx * dx + dz * dz < extent) return false
          }
        }
      }
    return true
  }
  return { take, free }
}

// A few straw blades, dropped leaves and gravel catch the lowest light.
// Their roots follow the planter rather than floating over the street.
function fringe(b, index, dye) {
  const state = seedGeometry(32073 + 2017 * index + dye.tile)
  const dry = ['oasis', 'mesa', 'ruin'].includes(dye.profile)
  const winter = dye.profile === 'snow'
  for (let i = 0; i < 6; i++) {
    const x = rand(-2.32, 2.32),
      z = rand(1.218, 1.56)
    const col = pick(
      winter ? [0x889675, 0x75876d] : dry ? [0xb6863f, 0xa08848] : [0x71873b, 0x627e31, 0x6b833f],
    )
    for (let j = 0; j < 7; j++) {
      const a = j * 2.39 + index,
        s = sin(a),
        c = cos(a),
        r = rand(0.036, 0.16)
      const u = x + c * r,
        v = z - s * r,
        h = rand(0.094, 0.295) * (index < 4 ? 1 : 0.59)
      const tip = V(u + c * r, h, v - s * r)
      b.tri(
        V(u - 0.023 * s, -0.022, v - 0.023 * c),
        V(u + 0.023 * s, -0.022, v + 0.023 * c),
        tip,
        tint(col, rand(0.71, 1.49)),
        18,
      )
    }
  }
  for (let i = 0; i < 23; i++) {
    const x = rand(-2.31, 2.31),
      z = 1.332 + 1.944 * rand() ** 3
    const a = rand(0, TAU),
      u = cos(a),
      v = sin(a),
      r = rand(0.029, 0.095)
    const col = pick(
      dry ? [0xbd935e, 0x8c6441, 0x927752] : [0xb9934c, 0x9e7139, 0x766636, 0xc2833b, 0x666345],
    )
    const A = V(x + u * r, 0.014, z - v * r),
      B = V(x - u * r, 0.009, z + v * r),
      C = V(x + v * r * 0.47, 0.019, z + u * r * 0.47),
      D = V(x - v * r * 0.47, 0.022, z - u * r * 0.47)
    b.tri(A, B, C, col, 2)
    b.tri(A, D, B, tint(col, 0.71), 2)
  }
  seedGeometry(state)
}

function lamps(b, site, dye) {
  const iron = site.style === 'iron' || site.style === 'modern'
  const pole = iron ? 0x363739 : tint(dye.trim, 1.04),
    mat = iron ? METAL : WOOD
  const p = (x, y, z, w, h, d, c = pole, m = mat) => b.box(x, y, z, w, h, d, c, 0, m)
  p(0, 3.54, 0, 0.17, 7.08, 0.17)
  p(0, 0.37, 0, 0.34, 0.74, 0.34, 0x655b53, 0)
  p(0, 6.6, 0, 1.87, 0.174, 0.18)
  p(0, 4.52, 0.04, 0.16, 0.154, 1.49)
  b.pipe([V(0, 3.81, 0), V(0, 4.52, 0.654)], 0.055, pole, mat, 5)
  for (const x of [-0.74, 0.74]) {
    p(x, 6.83, 0, 0.144, 0.364, 0.144, 0xc3b291, METAL)
    p(x, 6.98, 0, 0.174, 0.109, 0.174, pole)
  }
  p(0, 4.19, 0.626, 0.045, 0.58, 0.045)
  b.lathe(
    0,
    3.69,
    0.626,
    [
      [-0.38, 0.164],
      [-0.273, 0.246],
      [0.22, 0.246],
      [0.38, 0.159],
    ],
    0xffb351,
    LIGHT,
    9,
  )
  for (const i of [-1, 1]) {
    p(0, 3.69 + i * 0.365, 0.626, 0.361, 0.081, 0.361)
    p(0, 3.69 + i * 0.24, 0.626, 0.456, 0.034, 0.456, dye.accent, METAL)
    p(0, 0.89 + i * 0.071, 0, 0.204, 0.052, 0.204, dye.accent, GOLD)
  }
}
function span(b, p, q, dye, festive) {
  const length = hypot(p.x - q.x, p.z - q.z)
  const dx = (q.z - p.z) / length,
    dz = (p.x - q.x) / length
  for (const v of [-1, 1]) {
    const sag = rand(0.036, 0.073) * length
    const link = (t) =>
      V(
        p.x + (q.x - p.x) * t + dx * v * 0.745,
        6.94 - 4 * t * (1 - t) * sag,
        p.z + (q.z - p.z) * t + dz * v * 0.745,
      )
    const line = Array.from({ length: 11 }, (_, i) => link(i * 0.1))
    b.pipe(line, 0.026, 0x332832, METAL, 4)
    if (v === 1 && festive) {
      const size = floor(length / 1.26),
        colors = [dye.accent, 0xf6d298, dye.tile, 0xce5437]
      for (let j = 1; j < size - 1; j++) {
        const a = link((j - 0.28) / size),
          c = link((j + 0.28) / size)
        const tip = link(j / size)
        tip.y -= 0.797
        b.tri(a, c, tip, colors[j % 4], 25)
      }
    }
  }
}

export function courtyards(parent, material, site, dye, solids, blocked, shot, houseKit) {
  const seed = seedGeometry(floor(hash(site.z + 1, site.x + 7) * 4294967295))
  try {
    const ruins = site.style === 'ruins',
      dry = site.style === 'desert' || ruins
    const { take, free } = register()
    for (const o of [...solids, ...(solids.foliage || []), ...blocked]) take(o)
    take({ x: 0, z: 68, w: 5.2, d: 90 })
    take({ x: shot.x, z: shot.z, w: 8, d: 8, round: true })
    // Keep arrival views, the market plaza and approaches to gates open.
    for (let i = 0; i < 8; i++) {
      const p = at(shot.x, shot.z, shot.yaw, 0, -8 * i)
      take({ ...p, w: 6 + i, d: 5 + i, round: true })
    }
    take({ x: 0, z: 7, w: 24, d: 23, round: true })
    const kits = [],
      bins = new Group(),
      wires = new Batch()
    for (let i = 0; i < 8; i++) {
      const b = new Batch()
      if (i < 4) patio(b, site, dye, i)
      else props(b, site, dye, i - 4)
      fringe(b, i, dye)
      kits.push({ g: b.mesh(bins, material).geometry, records: [] })
    }
    const post = new Batch()
    lamps(post, site, dye)
    kits.push({ g: post.mesh(bins, material).geometry, records: [] })
    for (let i = 0; i < 2; i++) {
      const b = new Batch()
      grove(
        b,
        0,
        0,
        0,
        6.08 + i * 1.721,
        i === 1 && ['spring', 'forest', 'tea', 'grass', 'waterfall'].includes(site.style),
        false,
      )
      kits.push({ g: b.mesh(bins, material).geometry, records: [] })
    }
    const dwellings = []
    if (!ruins)
      for (let i = 0; i < 8; i++) {
        const kit = houseKit(bins, i)
        kits.push({ ...kit, records: [] })
      }
    const entries = [],
      poles = []
    const walks = (solids.walks = [])
    function walk(p, q, w) {
      const dx = q.x - p.x,
        dz = q.z - p.z
      walks.push({ x: (p.x + q.x) / 2, z: (p.z + q.z) / 2, a: atan2(dx, dz), w, d: hypot(dx, dz) / 2 })
    }
    function place(kit, x, z, a, k, ky, shape) {
      const o = {
        ...shape,
        x,
        z,
        a,
        w: shape.w * k,
        d: shape.d * k,
        h: shape.h * ky,
        slope: (shape.slope || 0) * ky,
      }
      const matrix = new Matrix4()
        .makeRotationY(a)
        .scale(V(k, ky, k))
        .setPosition(x, 0, z)
      kits[kit].records.push({ x, z, matrix })
      solids.push(o)
      take(o)
      return o
    }
    function door(o) {
      const { x, z, d } = o,
        a = o.a ?? atan2(-x, 15 - z)
      const entry = at(x, z, a, 0, d + 3.45)
      entries.push(entry)
      walk(at(x, z, a, 0, d - 0.5), entry, 1.06)
      take({ ...at(x, z, a, 0, d + 1.702), a, w: 1.55, d: 2.33 })
      dwellings.push({ x, z, w: o.w, d, a, round: o.round })
    }
    for (const o of solids) {
      if (o.h < 4 || o.h > 23 || min(o.w, o.d) < 3.15 || max(o.w, o.d) > 10 || hypot(o.x, o.z) < 35) continue
      if (o.a != null || (o.round && o.slope)) door(o)
    }
    const original = dwellings.length
    const plaza = site.id === 'jomae'
    const compass = 2.27
    const centre = [-44, 87]
    // The Jômae locksmiths trade in an open, oblong court behind the keep.
    // Other towns keep their own foreshortened arrival and workshop courts.
    const lanePoint = (u, v) => at(...centre, compass, u, v)
    const goal = plaza ? 126 : site.style === 'grass' || site.style === 'tea' ? 80 : 111
    if (!ruins) {
      // Probe outer voids first, then fit small row houses in the remaining
      // holes. No early exit based on how many of the original rings filled.
      const off = rand(0, TAU)
      for (let j = 0; j < 2048; j++) {
        const a = off + 2.39996323 * j
        const r = sqrt(41 ** 2 + (((j * 193) % 2048) / 2048) * (177 ** 2 - 41 ** 2))
        const x = sin(a) * r,
          z = cos(a) * r
        if (plaza && hypot(x + 44, z - 87) < 23) continue
        const outer = r > 120
        if (!outer && dwellings.length - original > goal * 0.58) continue
        if (!free(x, z, 6.7)) continue
        const id = 11 + floor(rand(0, 8)),
          shape = kits[id].shape
        const k = rand(0.862, 1.122),
          ky = rand(0.891, 1.109)
        if (!free(x, z, hypot(shape.d, shape.w) * k + (outer ? 3.5 : 4.7))) continue
        let direction = atan2(-x, -z) + rand(-0.423, 0.423)
        if (j % 3 === 0) direction += PI * 0.5
        const o = place(id, x, z, direction, k, ky, shape)
        doorway(solids, x, z, direction, o.d + 0.72 * k)
        door(o)
        if (dwellings.length - original >= goal) break
      }
    }
    const low = [0.54, 1.05, 1.07, 1.02, 2.77, 1.95, 2.88, 2.983]
    function group(id, { x, z }, a, k = 1) {
      const c = cos(a),
        s = sin(a),
        side = k * 1.655,
        reach = k * 1.537 + 0.21
      if (
        !free(x, z, reach) ||
        !free(x + c * side, z - s * side, reach) ||
        !free(x - c * side, z + s * side, reach)
      )
        return false
      place(id, x, z, a, k, k, { w: id < 4 ? 2.5 : 2.35, d: 1.223, h: low[id], garden: id < 4 })
      if (id > 4) walk(at(x, z, a, 0, 1), at(x, z, a, 0, 4.12), 1.46)
      return true
    }
    function pole({ x, z }, a) {
      if (!free(x, z, 1.12)) return
      const o = place(8, x, z, a, 1, 1, { w: 0.177, d: 0.177, h: 7.03, round: true })
      poles.push(o)
      return o
    }
    if (plaza) {
      solids.marketLane = { x: centre[0], z: centre[1], yaw: compass, half: 13 }
      walk(lanePoint(0, -16), lanePoint(0, 18), 3.12)
      walk(lanePoint(-14, 4), lanePoint(16, 4), 2.1)
      for (const side of [-1, 1]) {
        for (let i = 0; i < 5; i++) {
          const v = -12 + i * 6.02
          const id = (side < 0 ? [1, 6, 5, 0, 3] : [2, 7, 0, 6, 1])[i]
          group(
            id,
            lanePoint(side * (8.17 + 0.47 * cos(v)), v + 0.38 * side),
            compass - side * PI * 0.5 + 0.039 * sin(i),
          )
        }
        for (const v of [-9.1, 9.1]) pole(lanePoint(side * 4.97, v), compass - side * PI * 0.5)
      }
    }
    // Long edges of each house are aligned with the neighbouring garden.
    // A gate opening is left at its actual door, even for rotated façades.
    for (const o of dwellings) {
      const start = floor(rand() * 4)
      let n = 0
      for (let side = 0; side < 4; side++) {
        const i = (side + start) % 4
        const angle = o.a + i * PI * 0.5
        const w = i % 2 ? o.d : o.w,
          d = i % 2 ? o.w : o.d
        const offset = i === 0 ? (w - 2.02) * pick([-1, 1]) : rand(-w * 0.54, w * 0.54)
        const k = rand(0.793, 1.103)
        const pivot = at(o.x, o.z, angle, offset, d + rand(2.36, 3.12))
        const id = ruins ? 3 : rand() < (i === 0 ? 0.73 : 0.29) ? floor(rand(4, 8)) : floor(rand(0, 4))
        if (group(id, pivot, angle, k)) n++
        if (n === 2 + (start === 1)) break
      }
      if (!ruins && rand() < 0.659) {
        for (const side of [1, -1]) {
          const p = at(o.x, o.z, o.a, (o.w + 1.16) * side, o.d + 3.79)
          if (poles.every((q) => (q.x - p.x) ** 2 + (q.z - p.z) ** 2 > 11 ** 2) && pole(p, o.a)) break
        }
      }
    }
    // In larger residual pockets, face stalls and orchards towards an alley
    // instead of lining everything up with the global axes.
    if (!ruins)
      for (let i = 0; i < 528; i++) {
        const a = rand(0, TAU),
          r = sqrt(rand(42 * 42, 179 * 179)),
          x = r * sin(a),
          z = r * cos(a)
        if (!free(x, z, 3.81)) continue
        if (plaza && hypot(x + 44, z - 87) < 9.7) continue
        if (!dry && rand() < 0.438) {
          const k = rand(0.81, 1.431)
          place(pick([9, 10]), x, z, a, k, k, { w: 0.24, d: 0.24, h: 5, round: true, garden: true })
        } else {
          const angle = a + PI + rand(-0.45, 0.45)
          const id = pick([0, 1, 2, 3, 4, 5, 6, 6, 7])
          group(id, { x, z }, angle, rand(0.87, 1.073))
          if (i % 3) group(pick([0, 1, 2, 4, 5]), at(x, z, angle, 5.97, 0), angle + 0.13)
        }
      }
    // Join neighbouring doorsteps. Soil and planting masks interrupt the
    // paving where it reaches a courtyard.
    for (let i = 0; i < entries.length; i++) {
      const p = entries[i]
      const near = entries
        .map((q, j) => ({ q, j, d: (q.x - p.x) ** 2 + (q.z - p.z) ** 2 }))
        .filter((o) => o.j !== i && o.d < 36 ** 2)
      near.sort((a, b) => a.d - b.d)
      for (const o of near.slice(0, 3)) {
        if (o.j < i) continue
        walk(p, o.q, rand(1.13, 2.19))
      }
    }
    const ends = new Set()
    if (plaza && poles.length >= 4) {
      for (const [a, b] of [
        [0, 2],
        [1, 3],
        [0, 1],
        [2, 3],
      ]) {
        if (hypot(poles[a].x - poles[b].x, poles[a].z - poles[b].z) < 21)
          span(wires, poles[a], poles[b], dye, (a === 0 && b === 2) || (a === 1 && b === 3))
      }
      for (const p of poles.slice(0, 4)) ends.add(p)
    }
    for (const p of poles) {
      if (ends.has(p)) continue
      const near = poles
        .filter((q) => p !== q)
        .sort((a, b) => (a.x - p.x) ** 2 + (a.z - p.z) ** 2 - ((b.x - p.x) ** 2 + (b.z - p.z) ** 2))
      for (const q of near.slice(0, 4)) {
        const len = hypot(q.x - p.x, q.z - p.z)
        if (len > 36 || ends.has(q)) continue
        let clear = true
        for (let j = 2; j < len - 1.6; j += 1.72) {
          const x = p.x + ((q.x - p.x) * j) / len,
            z = p.z + ((q.z - p.z) * j) / len
          if (dwellings.some((o) => abs(o.x - x) < o.w + 0.6 && abs(o.z - z) < o.d + 0.6)) {
            clear = false
            break
          }
        }
        if (!clear) continue
        span(wires, p, q, dye, rand() < 0.21)
        break
      }
      ends.add(p)
    }
    wires.mesh(parent, material)
    // Share 19 procedural meshes across all blocks. The closest street
    // furnishings are selected at walking time, beyond the range of lamps.
    const dynamic = []
    for (let i = 0; i < kits.length; i++) {
      const { g, records } = kits[i]
      if (!records.length) {
        g.dispose()
        continue
      }
      const mesh = new InstancedMesh(g, material, records.length)
      mesh.name = 'Cours · ' + i
      for (let j = 0; j < records.length; j++) mesh.setMatrixAt(j, records[j].matrix)
      mesh.computeBoundingSphere()
      parent.add(mesh)
      if (i < 8) dynamic.push({ mesh, records })
    }
    const info = (parent.userData.courts = {
      houses: dwellings.length - original,
      gardens: solids.filter((o) => o.garden).length,
      furnishings: dynamic.reduce((n, g) => n + g.records.length, 0),
      links: walks.length,
    })
    let oldX = Infinity,
      oldZ = Infinity
    info.refresh = (x, z) => {
      if ((x - oldX) ** 2 + (z - oldZ) ** 2 < 10 ** 2) return false
      oldX = x
      oldZ = z
      for (const { mesh, records } of dynamic) {
        let n = 0
        for (const r of records)
          if ((x - r.x) ** 2 + (z - r.z) ** 2 < 142 ** 2) mesh.setMatrixAt(n++, r.matrix)
        mesh.count = n
        mesh.instanceMatrix.needsUpdate = true
      }
      return true
    }
  } finally {
    seedGeometry(seed)
  }
}
