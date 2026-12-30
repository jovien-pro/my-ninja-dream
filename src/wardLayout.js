import { province } from './provinces.js'
import { sections } from './wardHomes.js'
import { random2, point, street, edge, ward, first, stride } from './cityPlans.js'
const { abs, PI, floor, round, sin, cos, hypot, atan2, max, min } = Math
const TAU = PI * 2
const halls = new Set(['school', 'fan', 'court', 'bath', 'gate', 'hospital', 'forge', 'kiln', 'cistern'])
const trades = new Set(['bazaar', 'fish', 'artisan', 'mill', 'crane', 'forge', 'kiln'])
const parks = new Set(['shrine', 'garden', 'hospital', 'bath'])
export function neighborhoods(p, places, emit) {
  const { profile, trade } = province(p.site.id),
    types = sections(p)
  const sand = profile === 'oasis',
    mountain = ['peak', 'mesa', 'ruin'].includes(profile)
  const woods = ['field', 'falls', 'garden', 'bath'].includes(profile),
    factory = ['mill', 'metro'].includes(profile)
  const evergreen = ['peak', 'snow', 'keep', 'mesa'].includes(profile)
  const markets = ['festival', 'port', 'dock'].includes(profile),
    formal = ['keep', 'palace', 'metro'].includes(profile)
  const occupied = new Map(),
    supports = []
  const aerial =
    profile === 'peak' ||
    profile === 'metro' ||
    profile === 'mill' ||
    profile === 'falls' ||
    profile === 'island'
  // Check spans after placing both the buildings and roadside objects.
  // Include earlier bridges in the index so low crossings cannot overlap.
  const obstacles = new Map()
  function add(kind, x, z, a, num, k, ky) {
    const o = emit(kind, x, z, a, num, k, ky)
    if (aerial && o.w) {
      const key = floor(x / 32) * 512 + floor(z / 32)
      if (!obstacles.has(key)) obstacles.set(key, [])
      obstacles.get(key).push(o)
    }
    return o
  }
  function clearSpan(a, span) {
    const { x, z, y, b, angle, L } = span,
      c = cos(angle),
      s = sin(angle)
    const w = L / 2 - 2.27,
      d = 1.74
    const ix = floor(x / 32),
      iz = floor(z / 32)
    for (let i = ix - 2; i <= ix + 2; i++)
      for (let j = iz - 2; j <= iz + 2; j++) {
        const group = obstacles.get(i * 512 + j)
        if (!group) continue
        for (const o of group) {
          if (o === a || o === b || abs(o.x - x) > 46 || abs(o.z - z) > 46) continue
          const tree = o.kind === 'pine' || o.kind === 'tree'
          const shape = o.kind === 'house' ? types[o.num] : null
          const equipment = shape ? o.ky * max(shape.works ? 2.46 : 0.35, shape.stacks[0]?.h ?? 0) : 0
          const top = tree ? o.y + o.ky * (o.kind === 'pine' ? 14.4 : 10) : o.h + equipment
          // Reserve headroom on the lower walkway in either build order.
          if (o.deck ? abs(o.h - y) > 3.3 : top < y - 2.1) continue
          const dx = o.x - x,
            dz = o.z - z
          const along = abs(dx * c - dz * s),
            across = abs(dx * s + dz * c)
          if (o.round) {
            const radius = tree ? 2.36 * o.k : o.w
            if (max(0, along - w) ** 2 + max(0, across - d) ** 2 <= radius ** 2) return false
          } else {
            // Separating axes of the deck and the neighbouring rectangle.
            const u = abs(cos(o.a - angle)),
              v = abs(sin(o.a - angle))
            if (along > w + u * o.w + v * o.d || across > d + v * o.w + u * o.d) continue
            const t = cos(o.a),
              r = sin(o.a)
            if (abs(dx * t - dz * r) <= o.w + u * w + v * d && abs(dx * r + dz * t) <= o.d + v * w + u * d)
              return false
          }
        }
      }
    return true
  }
  function reserve(x, z, r) {
    const i = floor(x / 32),
      j = floor(z / 32)
    for (let row = i - 1; row <= i + 1; row++)
      for (let col = j - 1; col <= j + 1; col++) {
        const group = occupied.get(row * 512 + col)
        if (group) for (const o of group) if ((o.x - x) ** 2 + (o.z - z) ** 2 < (o.r + r) ** 2) return false
      }
    const k = i * 512 + j
    if (!occupied.has(k)) occupied.set(k, [])
    occupied.get(k).push({ x, z, r })
    return true
  }
  // The ceremonial axes open either onto a courtyard, a garden or a souk.
  for (const d of places) {
    const a = d.yaw,
      busy = trades.has(d.kind),
      quiet = parks.has(d.kind)
    const put = (u, v, k, n = 0, s = 1, angle = 0) => {
      const o = add(k, d.x + u * cos(a) + v * sin(a), d.z - u * sin(a) + v * cos(a), a + angle, n, s)
      if (k === 'house') reserve(o.x, o.z, types[n].extent * s + 0.65)
      return o
    }
    const monument = add(d.kind, d.tx, d.tz, a)
    for (const side of [-1, 1]) {
      const face = (-side * PI) / 2
      if (halls.has(d.kind)) {
        const foot = put(side * 10, -25, 'foot')
        Object.assign(foot, { h: monument.y + 9, w: 5.3, d: 4.71, round: false })
      }
      const tree = sand ? 'statue' : evergreen ? 'pine' : 'tree'
      const petals = !evergreen && !sand && (quiet || profile === 'festival')
      put(side * 17.6, -14, tree, petals ? 1 : 0, 1.24, face)
      put(side * 22, -23.3, tree, 0, 1.43, face)
      put(side * (factory ? 7.51 : 9.3), -12.1, factory ? 'signal' : 'lantern', 0, 0.91)
      if (!busy && !markets && quiet) put(side * 6.37, -12.42, 'signal', 1, 0.84, 0)
      put(side * 7.9, -6.8, 'patio', quiet ? 1 : busy ? 2 : 0, 0.94, face)
      if ((busy || markets) && (side < 0 || trade === 'fish' || trade === 'loom' || markets)) {
        for (let q = 0; q < 3; q++)
          put(
            side * (11.7 + sin(q)),
            -4.3 + 6.6 * q,
            'market',
            (q + d.i + (side === 1 ? 0 : 1)) % 4,
            1,
            face + 0.13 * cos(q),
          )
      } else {
        put(side * 12.64, 1.89, tree, petals ? 1 : 0, 1.13, face)
        put(side * 10.4, 6.6, 'patio', quiet || side === 1 ? 0 : 1, 0.95, face)
        put(side * 19, 6.8, side === 1 && !quiet ? 'cart' : tree, 0, 0.98, face)
      }
      put(side * 19.7, -5.7, 'house', (p.seed + d.i + side + 2) % 16, 0.94, face)
      put(side * 18.77, 17.1, 'house', (p.seed + d.i + side + 8) % 16, 1.08, face + 0.19 * side)
      if (!quiet) put(side * 9.02, 14.67, 'signal', factory ? 0 : 1, 1.01, face)
      if (sand || factory) put(side * 14.64, -11, 'signal', 0, 1.12, face)
      for (let i = 0; i < 8; i++)
        put(
          side * (12 + sin(i * 3.4) * 1.12),
          -11.9 + i * 0.87,
          sand ? 'brush' : i % 3 ? 'blossoms' : 'bramble',
          0,
          0.69 + 0.38 * cos(i * 1.17),
        )
    }
  }
  const protectedLot = (x, z) =>
    places.some(
      (d) => (x - d.x) ** 2 + (z - d.z) ** 2 < 27 ** 2 || (x - d.tx) ** 2 + (z - d.tz) ** 2 < 27 ** 2,
    )
  const green = (x, z, t, k, v) => {
    const kind = evergreen || (!markets && v < 0.23) ? 'pine' : 'tree'
    if (sand || (factory && v < 0.44)) add(sand ? 'boulder' : 'patio', x, z, t, sand ? 0 : 2, k)
    else add(kind, x, z, t, kind === 'tree' && v > 0.86 ? 1 : 0, k)
    for (let q = 0; q < (woods ? 3 : 2); q++) {
      const a = t + q * 2.39
      add(
        sand ? 'brush' : (v + q * 0.17) % 1 > 0.6 ? 'bramble' : v > 0.23 ? 'blossoms' : 'fern',
        x + sin(a) * 1.43 * k,
        z + cos(a) * 1.43 * k,
        a,
        0,
        (0.72 + 0.6 * v) * k,
      )
    }
  }
  // Pick an irregular constellation of blocks. A single block shares an
  // orientation and relative density but has its own courts and height falloff.
  const cores = round((p.radius * p.radius - 185 ** 2) * (formal ? 0.0041 : woods ? 0.0031 : 0.0038))
  for (let i = 0; i < cores; i++) {
    const dice = (k) => random2(p.seed + i * 353, k + 62)
    const theta = dice(0) * TAU
    const r = Math.sqrt(202 ** 2 + (p.radius ** 2 - 202 ** 2) * dice(1))
    const center = point(p, r, theta)
    if (edge(p, center.x, center.z) > 17) continue
    const district = ward(p, center.x, center.z)
    const terrace =
      sin(0.019 * center.x + p.phase) + cos(0.028 * center.z) + sin(0.036 * (center.x + center.z) - p.phase)
    const garden =
      terrace < (woods ? -0.83 : factory ? -2.25 : -1.64) || (parks.has(district.kind) && dice(34) < 0.26)
    const industrial = trades.has(district.kind) || factory
    const offset = (dice(4) - 0.5) * (formal ? 0.26 : markets ? 0.52 : 1.04)
    const angle = formal ? (round((theta * 4) / PI) * PI) / 4 + offset : theta + offset
    const height = 0.98 + 0.123 * terrace + 0.19 * dice(6)
    const pattern = floor(dice(7) * 16)
    const cap = mountain ? 5 : woods ? 4 : 6
    for (let j = 0; j < cap; j++) {
      const u = (key) => dice(123 + j * 37 + key)
      const radius = j === 0 ? 0 : 12.87 + 9.76 * u(0),
        arc = angle + (j * TAU) / (cap - 1) + u(5) * 0.49
      const x = center.x + radius * sin(arc),
        z = center.z + radius * cos(arc)
      const dist2 = x * x + z * z
      if (dist2 < 193 ** 2 || (abs(x) < 12 && z > 0 && z < 256) || edge(p, x, z) > -6 || protectedLot(x, z))
        continue
      const road = street(p, x, z)
      if (road.canal || road.gap < 8.31) continue
      const turn = angle + (j > 0 ? (round(((arc - angle) * 2) / PI) * PI) / 2 : 0) + PI + (u(1) - 0.5) * 0.23
      const nature = garden || u(2) < (woods ? 0.24 : factory ? 0.073 : 0.138)
      if (nature) {
        if (mountain && road.gap > 19 && u(3) < 0.443) {
          const k = 0.58 + 0.6 * u(4)
          if (reserve(x, z, k * 11.92)) add('ridge', x, z, turn, pattern % 3, k, 0.52 + 1.6 * u(6))
        } else if (reserve(x, z, 3.54)) green(x, z, turn, 0.65 + u(8) * 0.89, u(9))
        continue
      }
      const variant = (pattern + j * (industrial ? 3 : 5) + district.i + 1) % types.length
      const shape = types[variant],
        k = (j === 0 ? 1.03 : 0.76) + u(4) * 0.36
      const span = shape.extent * k
      if (road.gap < span + 6.43) continue
      if (!reserve(x, z, span + 0.65)) continue
      const ky = max(0.73, height * (j === 0 ? 1.16 : 0.92) + u(7) * 0.14)
      const house = add('house', x, z, turn, variant, k, ky)
      if (aerial) {
        const cell = occupied.get(floor(x / 32) * 512 + floor(z / 32))
        cell.at(-1).house = house
        if (j === 0 || u(12) < 0.19) supports.push(house)
      }
    }
  }
  // Human-scale infill along the winding main streets. Leave junctions and
  // the foreground of every district address open for pedestrians.
  for (let i = 0; i < p.count; i++) {
    const r = first + i * stride,
      slots = round((r * TAU) / 13.7)
    for (let j = 0; j < slots; j++) {
      const u = (k) => random2(p.seed + i * 59329 + j, k + 713)
      const t = ((j + u(4) * 0.7) * TAU) / slots
      const side = u(0) > 0.5 ? 1 : -1
      const { x, z } = point(p, r + side * (8.18 + u(1) * 1.64), t)
      if (x * x + z * z < 201 ** 2 || edge(p, x, z) > -6 || protectedLot(x, z) || street(p, x, z).gap < 7.01)
        continue
      const q = point(p, r, t),
        a = atan2(q.x - x, q.z - z)
      const v = u(2)
      if (v < 0.17 && reserve(x, z, 0.49)) add('lantern', x, z, a, 0, 0.79 + 0.34 * u(3))
      else if (v < (markets ? 0.54 : 0.32) && reserve(x, z, 2.88))
        add('market', x, z, a, floor(u(5) * 4), 0.84 + 0.23 * u(6))
      else if (v < 0.535 && reserve(x, z, 2.36))
        add('patio', x, z, a, trade === 'herb' ? 1 : floor(u(7) * 3), 0.87 + u(6) * 0.18)
      else if (v > 0.59 && reserve(x, z, 2.48)) green(x, z, a, 0.56 + 0.52 * u(5), u(4))
    }
  }
  // The upper network links nearby towers at the closest shared landing.
  // Reject paths that would cut through another house or civic plaza.
  const taken = new Set()
  for (const a of supports) {
    if (taken.has(a)) continue
    const i = floor(a.x / 32),
      j = floor(a.z / 32)
    const nearby = []
    for (let ix = i - 2; ix <= i + 2; ix++)
      for (let iz = j - 2; iz <= j + 2; iz++) {
        const sector = occupied.get(ix * 512 + iz)
        if (sector) for (const o of sector) if (o.house && o.house !== a) nearby.push(o.house)
      }
    let best = Infinity,
      span
    for (const b of nearby) {
      const dx = b.x - a.x,
        dz = b.z - a.z
      const d2 = dx * dx + dz * dz
      if (d2 < 23 ** 2 || d2 > 46 ** 2 || taken.has(b)) continue
      const x = (a.x + b.x) * 0.5,
        z = (a.z + b.z) * 0.5
      if (protectedLot(x, z) || places.some((d) => (x - d.x) ** 2 + (z - d.z) ** 2 < 40 ** 2)) continue
      const L = Math.sqrt(d2)
      const y = min(a.h - types[a.num].rise * a.ky, b.h - types[b.num].rise * b.ky) - 3.18
      if (y < max(a.y, b.y) + 7.3) continue
      const score = abs(L - 31) + abs(a.h - b.h) * 0.23
      if (score >= best) continue
      if (
        nearby.some(
          (o) =>
            o !== b &&
            o.h >= y &&
            abs((o.x - x) * dx + (o.z - z) * dz) < d2 * 0.5 &&
            abs((o.x - x) * dz - (o.z - z) * dx) < (o.w + 1.97) * L,
        )
      )
        continue
      best = score
      span = { x, z, L, y, b, angle: atan2(-dz, dx) }
    }
    if (!span || !clearSpan(a, span)) continue
    const { x, z, L, y, b, angle } = span
    taken.add(a)
    taken.add(b)
    const w = L / 2 - 2.27
    const walk = add('skywalk', x, z, angle, 0, w / 12, 1)
    Object.assign(walk, { deck: true, w, h: y, y, round: false, d: 1.174 })
  }
}

// Infill only after the last overhead span has found its supports. Reserve
// the whole projection of each walkway, not just its piers or its midpoint.
export function courtyards(plan, pieces, emit) {
  const { profile, trade } = province(plan.site.id)
  const industrial = profile === 'mill' || profile === 'metro' || trade === 'forge'
  const wild = ['field', 'falls', 'garden'].includes(profile)
  const stone = plan.style === 'iwa'
  const radial = plan.radius
  const homes = sections(plan)
  const cells = new Map()
  function occupy(x, z, r) {
    const id = floor(x / 24) * 512 + floor(z / 24)
    let group = cells.get(id)
    if (!group) cells.set(id, (group = []))
    group.push(x, z, r)
  }
  for (const d of plan.districts) {
    if (d.kind === 'center' || d.kind === 'caravan') continue
    occupy(d.x, d.z, 13.21)
    occupy(d.tx, d.tz, 14.2)
    occupy((d.x + d.tx) / 2, (d.z + d.tz) / 2, 8.7)
  }
  for (const o of pieces) {
    if (o.deck) {
      for (let u = -o.w; u <= o.w; u += 3.5) occupy(o.x + cos(o.a) * u, o.z - sin(o.a) * u, 3.8)
      continue
    }
    const r =
      o.kind === 'house'
        ? o.round
          ? o.w + 0.86
          : hypot(o.w, o.d) + 0.32
        : o.kind === 'tree' || o.kind === 'pine'
          ? 1.84 * o.k
          : o.kind === 'ridge'
            ? o.w * 1.24
            : o.kind === 'market'
              ? 2.63
              : o.kind === 'tent'
                ? 2.71
                : o.kind === 'patio'
                  ? 2.4
                  : o.kind === 'cart'
                    ? 1.84
                    : o.w || 0.73
    if (r > 1 || o.kind === 'lantern' || o.kind === 'signal') occupy(o.x, o.z, r)
  }
  function space(x, z, limit, minimum) {
    if (limit < minimum) return 0
    const ix = floor(x / 24),
      iz = floor(z / 24)
    for (let i = ix - 1; i <= ix + 1; i++)
      for (let j = iz - 1; j <= iz + 1; j++) {
        const group = cells.get(i * 512 + j)
        if (!group) continue
        for (let n = 0; n < group.length; n += 3) {
          const dx = x - group[n],
            dz = z - group[n + 1],
            r = group[n + 2]
          const d = dx * dx + dz * dz
          if (d < (r + minimum) ** 2) return 0
          if (d < (r + limit) ** 2) limit = Math.sqrt(d) - r
        }
      }
    return limit
  }
  // Successive candidates spiral out from the city edge of the original
  // set. The largest remaining pockets admit a full-size dwelling.
  const extent = radial * radial - 196 * 196
  const count = round(extent * 0.031)
  for (let i = 0; i < count; i++) {
    const seed = plan.seed + i * 10031
    const angle = i * 2.39996323 + plan.phase + (random2(seed, 177) - 0.5) * 0.064
    const radius = Math.sqrt(196 * 196 + (extent * (i + 0.5)) / count)
    const v = random2(seed, 193)
    const center = point(plan, radius, angle)
    const x = center.x,
      z = center.z
    if (x * x + z * z < 201 ** 2 || (abs(x) < 14 && z > 0 && z < 282)) continue
    if (plan.style === 'leaf' && edge(plan, x, z) > -9) continue
    if (stone && z > 0 && z < 319 && abs(x) < 18) continue
    const lane = street(plan, x, z)
    if (lane.gap < 8.59 || lane.canal) continue
    const room = space(x, z, min(10.21, lane.gap - 5.77, radial - radius), 2.84)
    if (room < 2.84) continue
    // Face open courts towards the nearest road. Stay clear of canals
    // and windswept corners where the surrounding path curves sharply.
    const delta = street(plan, x + 0.36, z).gap - lane.gap
    const slope = street(plan, x, z + 0.36).gap - lane.gap
    const turn = atan2(-delta, -slope) + 0.216 * (random2(seed, 55) - 0.5)
    const pick = random2(seed, 217)
    let size = min(1.38, room / 4.967)
    if (room > 6.16 && v < (wild ? 0.46 : industrial ? 0.71 : 0.63)) {
      const n = floor(pick * (stone ? 12 : 16))
      const scale = min(0.93, room / (stone ? 8.21 : homes[n].extent + 1.23))
      if (scale > 0.706) {
        const house = emit('house', x, z, turn, n, scale, 0.704 + 0.183 * random2(seed, 711))
        house.annex = true
        occupy(x, z, (stone ? 8.13 : homes[n].extent + 0.93) * scale)
        continue
      }
    }
    const style =
      room < 4.07 ? 5 : pick < 0.192 ? 0 : pick < 0.394 ? 1 : pick < 0.658 ? 2 : pick < 0.813 ? 3 : 4
    if (style === 5) size = min(1.29, room / 3.37)
    const sn = sin(turn),
      cs = cos(turn)
    const width = (style === 5 ? 2.95 : 3.72) * size
    const depth = (style === 5 ? 0.73 : 3.12) * size
    if (lane.gap < 15 || plan.wet) {
      let safe = true
      for (const q of [-width, width])
        for (const d of [-depth, depth]) {
          const corner = street(plan, x + q * cs + d * sn, z - q * sn + d * cs)
          if (corner.canal || corner.gap < 5.29) safe = false
        }
      if (!safe) continue
    }
    emit('yard', x, z, turn, style, size, size)
    occupy(x, z, style === 5 ? 3 * size : 4.83 * size)
  }
  // Short, interrupted frontages keep the junctions legible and leave
  // openings between neighbouring compounds. Screen each end separately.
  function frontage(p, q, seed, ring) {
    const tangent = atan2(p.z - q.z, q.x - p.x)
    const s = sin(tangent),
      c = cos(tangent)
    for (const side of [-1, 1]) {
      const variant = random2(seed, 727 + side)
      if (variant < 0.085) continue
      const inset = (ring ? 8.76 : 6.93) + 1.126 * random2(seed, 183 + side)
      const x = p.x + s * inset * side,
        z = p.z + c * inset * side
      if (x * x + z * z < 201 ** 2 || (abs(x) < 14 && z > 0 && z < 282)) continue
      if (plan.style === 'leaf' && edge(plan, x, z) > -5) continue
      if (stone && z > 0 && z < 319 && abs(x) < 18) continue
      const size = 0.862 + 0.487 * random2(seed, 64 + side)
      const reach = 2.43 * size
      if (!space(x, z, reach, reach)) continue
      const front = street(plan, x, z)
      if (front.gap < (ring ? 7.167 : 5.887) || front.canal) continue
      const end1 = street(plan, x - c * reach, z + s * reach)
      if (end1.gap < 5.923 || end1.canal) continue
      const end2 = street(plan, x + c * reach, z - s * reach)
      if (end2.gap < 5.923 || end2.canal) continue
      const num = variant < 0.433 ? 5 : variant < (wild ? 0.91 : 0.768) ? 6 : 7
      emit('yard', x, z, tangent + (side > 0 ? PI : 0), num, size, 0.892 + 0.22 * variant)
      occupy(x, z, reach + 0.39)
    }
  }
  for (let i = 0; i < plan.count; i++) {
    const r = first + i * stride,
      slots = round((TAU * r) / 10.93)
    for (let j = 0; j < slots; j++) {
      const seed = plan.seed + i * 100000 + j
      const a = (TAU * (j + 0.342 * random2(seed, 71))) / slots
      frontage(point(plan, r, a), point(plan, r, a + 0.001), seed, true)
    }
  }
  for (let i = 0; i < plan.spokes; i++) {
    const spoke = (r) =>
      point(plan, r, (TAU * i) / plan.spokes - plan.phase - 0.148 * sin(0.005 * r + plan.phase))
    for (let j = 0; 204 + 9.153 * j < plan.radius - 1; j++) {
      const key = plan.seed + i * 37661 + 821 * j
      const r = 204 + 9.153 * j + 1.273 * random2(key, 672)
      frontage(spoke(r), spoke(r + 0.1), key, false)
    }
  }
}
