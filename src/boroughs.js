import { geometry } from './architecture.js'
import { gardenFootprint } from './wardGardens.js'
import { neighborhoods, courtyards } from './wardLayout.js'
import { rooftop, sections } from './wardHomes.js'
import { promenade } from './wardKit.js'
import { landing } from './landing.js'
import { InstancedMesh, Group, Matrix4, Color } from 'three'
import { V } from './geo.js'
import { caravan, first, stride, point, elevation, edge, random2, street, ward } from './cityPlans.js'
import { mass, escarpment } from './rockLanes.js'
import { understory } from './understory.js'
const stoneKit = new Set(['house', 'ridge', 'market', 'flags', 'gallery'])
const borders = new Set(['bramble', 'boulder', 'brush', 'blossoms', 'fern'])
const { abs, PI, floor, min, max, sin, cos, hypot, atan2, round } = Math
const TAU = 2 * PI
const towerHeights = {
  sky: 76,
  spire: 69,
  gate: 16,
  court: 19,
  school: 19,
  fan: 19,
  shrine: 27,
  garden: 27,
  hospital: 26,
  bath: 19,
  light: 40,
  forge: 42,
  kiln: 20,
  cistern: 27,
  arena: 12,
  mill: 24,
  crane: 26,
}
// Lots are in a curved coordinate system. Street widths remain in metres
// even as the bend, spacing, road junctions and buildable area change.
export function parcels(plan) {
  const pieces = [],
    places = plan.districts.slice(1).filter((d) => d.kind !== 'caravan')
  const rockCity = plan.style === 'iwa'
  // Suppress twins on the same street. Pack two rings of recent
  // floor plans into a pair of 16-bit masks. The replacement can
  // only be smaller than the original lot, keeping all lanes open.
  const neighborhoodsByCell = new Map()
  const shapes = rockCity ? Array.from({ length: 12 }, (_, i) => mass(i)) : sections(plan)
  const fit = (o, q) =>
    rockCity
      ? min(1, o.radius / q.radius)
      : min(1, o.extent / q.extent, (o.w + 0.17) / q.w, (o.d + 0.17) / q.d)
  const alternatives = shapes.map((o, i) => {
    const choices = []
    for (let k = 1; k < shapes.length; k++) {
      const n = (i + k * 5) % shapes.length,
        q = shapes[n]
      if ((!rockCity || q.roof !== 3) && fit(o, q) >= 0.779) choices.push(n)
    }
    return choices
  })
  function residenceAt(x, z, number) {
    if (rockCity && (number === 9 || x * x + z * z < 206 ** 2)) return number
    const ix = floor(x / 45),
      iz = floor(z / 45),
      key = ix * 512 + iz
    let close = 0,
      nearby = 0
    for (let a = -1; a <= 1; a++)
      for (let b = -1; b <= 1; b++) {
        const others = neighborhoodsByCell.get(key + a * 512 + b)
        if (!others) continue
        for (const q of others) {
          const dist = (q.x - x) ** 2 + (q.z - z) ** 2
          if (dist < 33 ** 2) close |= 1 << q.n
          if (dist < 45 ** 2) nearby |= 1 << q.n
        }
      }
    let n = number
    if (nearby & (1 << n)) {
      const choices = alternatives[n]
      const offset = floor(random2(x, z) * choices.length)
      for (let i = 0; i < choices.length; i++) {
        const option = choices[(i + offset) % choices.length]
        if (!(nearby & (1 << option))) {
          n = option
          break
        }
        if (!(close & (1 << option)) && close & (1 << n)) n = option
      }
    }
    if (!neighborhoodsByCell.has(key)) neighborhoodsByCell.set(key, [])
    neighborhoodsByCell.get(key).push({ x, z, n })
    return n
  }
  function add(kind, x, z, a, num = 0, k = 1, ky = k) {
    const y = elevation(plan, x, z)
    // Keep stair runs away from both the front of a stall and the footway.
    if (rockCity && kind === 'house' && mass(num).roof === 3 && street(plan, x, z).gap < 12.5 * k + 2.7)
      num = num === 6 ? 3 : 0
    if (kind === 'house') {
      const chosen = residenceAt(x, z, num)
      if (chosen !== num) {
        k *= fit(shapes[num], shapes[chosen])
        num = chosen
      }
    }
    const obj = { kind, x, y, z, a, num, k, ky }
    if (kind === 'market') Object.assign(obj, { w: 2.03 * k, d: 1.26 * k, h: y + 3.46 * ky })
    else if (kind === 'yard') gardenFootprint(obj)
    else if (rockCity && kind === 'house') {
      const body = mass(num)
      Object.assign(obj, {
        h: y + ky * (body.height + 0.23),
        round: true,
        w: k * body.radius * 0.92,
        d: k * body.radius * 0.92,
      })
    } else if (kind === 'house') {
      rooftop(plan, obj)
    } else if (kind === 'patio') {
      Object.assign(obj, {
        h: y + ky * [1.11, 2.3, 3.3][num],
        w: k * [2.42, 1.39, 1.6][num],
        d: k * [0.55, 1.39, 0.24][num],
        round: num === 1,
      })
    } else if (kind === 'ridge') Object.assign(obj, { w: k * 8.74, d: k * 8.74, h: y + ky * 34, round: true })
    else if (kind === 'tree' || kind === 'pine')
      Object.assign(obj, { w: k * 0.47, d: k * 0.47, h: y + k * 5, round: true })
    else if (
      !borders.has(kind) &&
      kind !== 'flags' &&
      kind !== 'signal' &&
      !['lantern', 'cart', 'beacon', 'statue', 'torii', 'tent'].includes(kind)
    ) {
      const r = kind === 'arena' ? 14.8 : kind === 'crane' ? 4.37 : 7.22
      Object.assign(obj, { h: y + (towerHeights[kind] || 14), w: r, d: r, round: true })
    }
    pieces.push(obj)
    return obj
  }
  if (!rockCity) {
    neighborhoods(plan, places, add)
    courtyards(plan, pieces, add)
    return pieces
  }
  for (const d of places) {
    const a = d.yaw
    add(d.kind, d.tx, d.tz, a)
    for (const side of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        const x = d.x + cos(a) * side * 18.7 + sin(a) * (9 - i * 11),
          z = d.z - sin(a) * side * 18.7 + cos(a) * (9 - i * 11)
        add(
          i === 1 ? 'lantern' : plan.style === 'suna' ? 'statue' : i === 2 ? 'tree' : 'pine',
          x,
          z,
          a + (side * PI) / 2,
          i % 2,
          1.04,
        )
      }
      const x = d.x + cos(a) * side * 12,
        z = d.z - sin(a) * side * 12
      add(
        d.kind === 'bazaar' || d.kind === 'fish' || d.kind === 'artisan' ? 'tent' : 'cart',
        x,
        z,
        a - side * PI * 0.5,
      )
    }
    if (d.kind === 'arena') continue
    if (['school', 'fan', 'court', 'bath', 'gate', 'hospital', 'forge', 'kiln', 'cistern'].includes(d.kind))
      for (const side of [-1, 1])
        pieces.push({
          kind: 'foot',
          x: d.tx + cos(a) * side * 10,
          z: d.tz - sin(a) * side * 10,
          h: elevation(plan, d.tx, d.tz) + 9,
          w: 5.3,
          d: 4.71,
          a,
        })
  }
  // Keep the curved through-streets and marked plazas. In the passes
  // between them, pack compounds by separation, not by a row of slots.
  const occupied = new Map()
  function space(x, z, r, put = false) {
    const i = floor(x / 32),
      j = floor(z / 32)
    if (put) {
      const key = i * 512 + j
      if (!occupied.has(key)) occupied.set(key, [])
      occupied.get(key).push({ x, z, r })
      return true
    }
    for (let u = i - 1; u <= i + 1; u++)
      for (let v = j - 1; v <= j + 1; v++) {
        const group = occupied.get(u * 512 + v)
        if (group) for (const o of group) if ((x - o.x) ** 2 + (z - o.z) ** 2 < (o.r + r) ** 2) return false
      }
    return true
  }
  const rocky = ['suna', 'iwa', 'kumo', 'desert', 'stone', 'ruins'].includes(plan.style)
  const conifer = ['kumo', 'iron', 'stone', 'snow', 'sound'].includes(plan.style)
  const count = plan.count
  for (let i = 0; i < count; i++) {
    const r = first + i * stride
    const slots = round((r * TAU) / (plan.style === 'kumo' ? 27 : rockCity ? 19 : 22))
    const phase = random2(plan.seed, i) * TAU
    for (let j = 0; j < slots; j++) {
      const id = i * 10000 + j
      const t = phase + (j * TAU) / slots
      const mid = point(plan, r, t)
      if (edge(plan, mid.x, mid.z) > -12) continue
      const near = point(plan, r, t + 0.001)
      const yaw = atan2(mid.z - near.z, near.x - mid.x)
      const special = places.find((d) => hypot(d.x - mid.x, d.z - mid.z) < 79)
      const district = ward(plan, mid.x, mid.z)
      const country = plan.style
      for (const side of [-1, 1]) {
        const dice = (q) => random2(plan.seed + id, side * 237 + q)
        const a = t + ((side * TAU) / slots) * (0.168 + (dice(124) - 0.5) * 0.51)
        const { x, z } = point(plan, r + side * (13.7 + 11.31 * dice(1)), a)
        if (hypot(x, z) < 212 || edge(plan, x, z) > -6 || street(plan, x, z).gap < 9.5) continue
        if (
          special &&
          (hypot(special.x - x, special.z - z) < 34 || hypot(special.tx - x, special.tz - z) < 29)
        )
          continue
        const turn = yaw + (side > 0 ? PI : 0) + (dice(6) - 0.5) * 0.24
        const dens =
          district.kind === 'garden' ? 0.57 : ['mill', 'shrine'].includes(district.kind) ? 0.31 : 0.105
        const variety = sin(a * 17 + i) + cos(a * 3 + 1.23 * i)
        const decorate = variety > 1.63 || dice(2) < dens
        if (rockCity) {
          if (!space(x, z, 7.3) || street(plan, x, z).gap < 11.34) continue
          space(x, z, 7.3, true)
          if (decorate && dice(9) > 0.28)
            add('ridge', x, z, turn, floor(dice(48) * 5), 0.67 + dice(4) * 0.4, 0.48 + dice(5) * 0.81)
          else if (decorate) add('tree', x, z, turn, 0, 0.49 + dice(4) * 0.57)
          else
            add(
              'house',
              x,
              z,
              turn,
              floor(dice(7) * 12),
              0.76 + dice(3) * 0.36,
              0.79 + 0.41 * dice(4) + 0.09 * variety,
            )
        } else if (decorate && country !== 'ame' && country !== 'modern') {
          if (rocky) add('ridge', x, z, turn, 0, 0.62 + dice(4) * 0.26, 0.52 + dice(5) * 1.75)
          else add(conifer ? 'pine' : 'tree', x, z, turn, dice(5) < 0.2 ? 1 : 0, 0.53 + dice(3) * 0.84)
        } else {
          const n = (floor(dice(7) * 5) + district.i + 2) % 8
          const scale = 0.83 + dice(3) * 0.32
          const tall = 1 + 0.13 * variety + 0.16 * (i % 3) + 0.24 * dice(4)
          add('house', x, z, turn, n, scale, max(0.86, tall))
        }
        if (side === -1 && j % 2 === 0 && !special) {
          const q = point(plan, r - 6.88, t)
          add(j % 6 === 0 ? 'cart' : 'lantern', q.x, q.z, yaw)
        }
        if (side === 1 && dice(9) > 0.41 && !special) {
          const q = point(plan, r + 7.61, t)
          add(dice(10) > 0.5 ? 'statue' : 'beacon', q.x, q.z, yaw)
        }
      }
      if (rocky && i === count - 1 && j % 6 !== 0 && street(plan, mid.x, mid.z).gap < 3) {
        const p = point(plan, r + 49, t)
        if (edge(plan, p.x, p.z) > 30 || street(plan, p.x, p.z).gap < 13) continue
        add('ridge', p.x, p.z, yaw, 0, 1.52, 1.42 + random2(plan.seed + 67, id) * 1.85)
      }
    }
  }
  // The first belt closes the gap between each hand-drawn centre and
  // the radial quarters. The valley mouth of Iwa runs all the way down
  // to the old town, with gaps for a road and two cross streets.
  const outer = rockCity ? plan.radius : 306
  for (let i = 0; i < Math.ceil(outer / 18); i++) {
    const radius = 106 + i * 18
    if (radius > outer) break
    const trials = Math.round(radius * (rockCity ? (radius < 258 ? 1.67 : 0.66) : 0.51))
    for (let j = 0; j < trials; j++) {
      const dice = (q) => random2(plan.seed + i * 6007 + j * 3, q + 551)
      const t = dice(0) * TAU
      const dist = radius + 18 * dice(1)
      const x = dist * sin(t),
        z = dist * cos(t)
      const near = z > 98 && abs(x) < 142 && dist < 251
      if ((!rockCity && dist < 190) || (rockCity && !near && dist < 193) || dist > plan.radius * 1.14)
        continue
      if (near && rockCity && z < 108 + 6 * Math.cos(x * 0.17)) continue
      if (plan.style === 'leaf' && (abs(x) < 182 || abs(z) < 8.7)) continue
      if (edge(plan, x, z) > -18 || street(plan, x, z).gap < (dist < 217 ? 8 : 9.55)) continue
      if (places.some((d) => hypot(d.x - x, d.z - z) < 38 || hypot(d.tx - x, d.tz - z) < 34)) continue
      if (!rockCity && dist > 231) continue
      if (rockCity && abs(x - caravan(z)) < 12 && z > 0 && z < 266) continue
      if (!rockCity && abs(x) < 10 && z > 0) continue
      const a = atan2(x, z)
      const strata = cos(0.041 * x + 0.025 * z) + sin(0.057 * z) + 0.61 * cos(x * 0.088)
      const innerRoad = near && abs(x - caravan(z)) < 38
      const turn = innerRoad
        ? (x > 0 ? -PI / 2 : PI / 2) + (dice(6) - 0.5) * 0.61
        : a + PI + (dice(6) - 0.5) * 1.4
      const r = dice(2)
      const ridge = rocky && !innerRoad && ((strata > 0.94 && r < 0.51) || r < 0.087)
      const tree = !ridge && r > (rockCity && near ? 0.864 : 0.74)
      if (!rockCity && dist > 217 && !tree) continue
      const k = tree ? 0.41 + 0.5 * dice(7) : ridge ? 0.68 + 0.44 * dice(7) : 0.641 + 0.52 * dice(7)
      const sz = tree ? 2.54 : ridge ? 10 * k : 6.82 * k
      if (rockCity && street(plan, x, z).gap < (ridge ? sz * 1.41 + 4 : sz + 3.06)) continue
      if (!space(x, z, sz)) continue
      space(x, z, sz, true)
      if (ridge)
        add(
          'ridge',
          x,
          z,
          turn,
          rockCity ? floor(dice(12) * 5) : 0,
          k,
          (0.431 + 0.618 * dice(8) + 0.22 * strata) * (near ? 0.69 : 1),
        )
      else if (tree) {
        if (!['desert', 'suna', 'ame', 'modern', 'ruins'].includes(plan.style))
          add(conifer ? 'pine' : 'tree', x, z, turn, 0, k)
        else if (dice(5) < 0.51) add('tent', x, z, turn)
      } else {
        const num = floor(dice(9) * (rockCity ? 12 : 8))
        add('house', x, z, turn, num, k, 0.81 + 0.32 * dice(4))
      }
    }
  }
  if (rockCity) {
    // Where the inner ravines open out on the plateau, outlying gardens
    // and pockets of low masonry interrupt long unbroken slopes.
    for (let i = 0; i < 890; i++) {
      const dice = (q) => random2(i + 1317, q + 44)
      const theta = dice(0) * TAU,
        r = 167 + 188 * dice(1)
      const x = sin(theta) * r,
        z = cos(theta) * r
      const gap = street(plan, x, z).gap
      if (gap < 6.2 || (r < 194 && z < 105) || (abs(x) < 87 && z < 231) || !space(x, z, 3.8)) continue
      const k = 0.48 + 0.536 * dice(3)
      if (gap > 8.6 && space(x, z, 6) && dice(4) < 0.36) {
        add('house', x, z, theta + PI, 8, 0.694 + 0.14 * dice(5), 0.72 + 0.35 * dice(4))
        space(x, z, 5.9, true)
      } else if (dice(2) < 0.66) {
        add('tree', x, z, theta, 0, k)
        space(x, z, 3.72, true)
      }
    }
    // Two small bazaars with an open, visible junction between them.
    for (const [i, z] of [105, 127, 164, 203, 231].entries()) {
      add('flags', caravan(z), z, -0.134 * cos(z * 0.043), i % 3)
    }
    for (const side of [-1, 1]) {
      for (const [j, mark] of [112, 119, 135, 141, 164, 172, 179, 187, 198, 226, 237].entries()) {
        const z = mark + side * (j % 3 === 0 ? 1.57 : -0.45)
        const a = atan2(caravan(z + 0.5) - caravan(z - 0.5), 1)
        const x = caravan(z) + side * (6.19 + 0.57 * cos(1.34 * j))
        if (
          !space(x, z, 1.94) ||
          abs(z - 151 - 8 * sin(x * 0.033)) < 7 ||
          abs(z - 209 - 9 * cos(x * 0.038)) < 7
        )
          continue
        if ((j === 8 && side === 1) || (j === 4 && side === -1)) continue
        add(
          'market',
          x,
          z,
          a - side * PI * 0.5,
          (j + (side > 0 ? 1 : 3)) % 4,
          0.889 + 0.134 * random2(j, side),
        )
        space(x, z, 2.7, true)
      }
    }
    // Select the tall houses on each bank of a crossing. Keep the deck
    // level with the lower parapet, with enough headroom for traffic below.
    const courtyards = pieces.filter((o) => o.kind === 'house' && o.z > 100 && o.z < 239 && abs(o.x) < 110)
    for (const [x, z] of [
      [0, 137],
      [-7, 191],
      [-57, 164],
      [62, 131],
      [68, 198],
    ]) {
      const ends = [-1, 1].map(
        (side) =>
          courtyards
            .filter((o) => side * (o.x - x) > 9 && o.h - o.y > 6)
            .sort((a, b) => hypot(a.x - x - side * 17, a.z - z) - hypot(b.x - x - side * 17, b.z - z))[0],
      )
      const [left, right] = ends
      if (!left || !right) continue
      const length = hypot(right.x - left.x, right.z - left.z)
      const h = min(left.h, right.h) - 0.127
      const cx = (left.x + right.x) / 2,
        cz = (left.z + right.z) / 2
      if (length < 23 || length > 47 || h - elevation(plan, cx, cz) < 5.9 || abs(cz - z) > 8) continue
      const a = atan2(left.z - right.z, right.x - left.x)
      const w = length / 2 - 1.72
      pieces.push({
        kind: 'gallery',
        deck: true,
        x: cx,
        z: cz,
        y: h,
        h,
        w,
        d: 1.415,
        num: x ? 1 : 0,
        k: w / 16,
        ky: 1,
        a,
      })
    }
    // Scatter talus and climbing plants in pockets beyond the tracks. Each
    // item has its own ground anchor so they follow the slope of each lot.
    for (let i = 0; i < 1480; i++) {
      const dice = (q) => random2(i + 127, plan.seed + q)
      const theta = dice(0) * TAU,
        r = 104 + 192 * dice(1)
      const x = sin(theta) * r,
        z = cos(theta) * r
      const gap = street(plan, x, z).gap
      if (
        (z < 101 && r < 192) ||
        gap < 5.4 ||
        !space(x, z, 1.1) ||
        places.some((d) => hypot(d.x - x, d.z - z) < 27)
      )
        continue
      const size = 0.49 + dice(2) * min(3.21, (gap - 4) * 0.53)
      add('boulder', x, z, theta, 0, size, size * (0.54 + 0.71 * dice(3)))
      for (let j = 0; j < 3; j++) {
        const a = dice(7 + j) * TAU
        const u = x + 0.71 * size * sin(a),
          v = z + 0.71 * size * cos(a)
        if (street(plan, u, v).gap < 4.2) continue
        add(
          j === 0 && dice(9) > 0.45 ? 'bramble' : 'brush',
          u,
          v,
          a,
          0,
          (0.72 + dice(j + 15)) * (1 + 0.26 * size),
        )
      }
    }
  }
  courtyards(plan, pieces, add)
  return pieces
}
export function boroughs(parent, mat, mobile = false) {
  const root = new Group()
  parent.add(root)
  const zones = new Map()
  // Keep the instance buffers and the ordered parcels that populated them
  // across a streaming step. The plan owns the parcel objects until we leave.
  const instances = new Map()
  let cache = new Map(),
    lots = [],
    plan,
    px = Infinity,
    pz = Infinity,
    blocks = []
  function clear() {
    for (const { mesh } of instances.values()) mesh.dispose()
    instances.clear()
    for (const mesh of root.children) if (!mesh.isInstancedMesh) mesh.geometry.dispose()
    root.clear()
  }
  function update(next, x, z, force = false) {
    const changed = plan !== next
    if (changed) {
      clear()
      for (const geom of cache.values()) geom.dispose()
      cache.clear()
      plan = next
      lots = plan ? parcels(plan) : []
      // Short courts make up a large fraction of a city's plots. Cull
      // whole groups before measuring individual distances when moving.
      zones.clear()
      for (const o of lots) {
        const radius = o.kind === 'yard' ? 175 : o.kind === 'house' && !o.annex ? 734 : 543
        const u = floor(o.x / 192),
          v = floor(o.z / 192)
        const id = (u * 512 + v) * 1000 + radius
        let cell = zones.get(id)
        if (!cell)
          zones.set(id, (cell = { x: 192 * u + 96, z: 192 * v + 96, r2: (radius + 136) ** 2, items: [] }))
        cell.items.push(o)
      }
      blocks = []
    }
    if (!plan) return changed
    if (!force && !changed && (x - px) ** 2 + (z - pz) ** 2 < 32 ** 2) return false
    px = x
    pz = z
    for (const mesh of root.children) if (!mesh.isInstancedMesh) mesh.geometry.dispose()
    root.clear()
    const outer = plan.style !== 'iwa'
    // Keep the walkable parcels and their collision volumes intact.
    // The outermost houses are well beyond the player's interaction range.
    const skyline = outer ? (mobile ? 528 : 734) : 543
    if (outer) promenade(root, mat, plan, x, z)
    const batches = new Map()
    blocks = []
    for (const cell of zones.values()) {
      if ((cell.x - x) ** 2 + (cell.z - z) ** 2 > cell.r2) continue
      for (const o of cell.items) {
        const d = (o.x - x) ** 2 + (o.z - z) ** 2
        if (d > (o.kind === 'house' ? skyline : 543) ** 2) continue
        if ((o.kind === 'patio' || o.kind === 'signal') && d > 131 ** 2) continue
        if (
          o.w &&
          d < 155 ** 2 &&
          !(plan.style === 'iwa' && d < 66 ** 2 && (o.kind === 'house' || o.kind === 'ridge'))
        )
          blocks.push(o)
        if (o.kind === 'foot') continue
        if (d > 98 ** 2 && ['cart', 'statue', 'beacon', 'tent', 'lantern', 'torii'].includes(o.kind)) continue
        if (d > (plan.style === 'iwa' ? 276 : 225) ** 2 && (o.kind === 'tree' || o.kind === 'pine')) continue
        if (borders.has(o.kind) && d > (o.kind === 'boulder' ? 168 : 108) ** 2) continue
        if ((o.kind === 'market' || o.kind === 'flags') && d > 172 ** 2) continue
        const special = plan.style === 'iwa' && stoneKit.has(o.kind)
        if (o.kind === 'yard' && d > 175 ** 2) continue
        if (o.annex && d > 391 ** 2) continue
        let lod =
          o.kind === 'yard'
            ? d < 46 ** 2
              ? 0
              : d < 96 ** 2
                ? 1
                : 2
            : o.annex
              ? d < 48 ** 2
                ? 0
                : d < 113 ** 2
                  ? 1
                  : d < 217 ** 2
                    ? 2
                    : 3
              : outer && o.kind === 'house' && d > 373 ** 2
                ? 3
                : borders.has(o.kind)
                  ? 0
                  : special
                    ? d < 66 ** 2
                      ? 0
                      : d < 140 ** 2
                        ? 1
                        : d < 289 ** 2
                          ? 2
                          : 3
                    : d < 86 ** 2
                      ? 0
                      : d < 189 ** 2
                        ? 1
                        : 2
        // Iwa uses detailed meshes as walkable surfaces. Keep its transition
        // distances unchanged, as well as the collision volumes above.
        if (mobile && !special && !o.annex && ['house', 'tree', 'pine'].includes(o.kind)) {
          if (o.kind === 'house' && d > 265 ** 2) lod = 3
          else if (d > 128 ** 2) lod = 2
          else if (d > 56 ** 2) lod = 1
        }
        const key = o.kind + '/' + o.num + '/' + lod
        if (!batches.has(key)) batches.set(key, [])
        batches.get(key).push(o)
      }
    }
    for (const [key, record] of instances) {
      if (batches.has(key)) continue
      record.mesh.dispose()
      instances.delete(key)
    }
    const transform = new Matrix4(), scale = V(), pigment = new Color()
    for (const [key, items] of batches) {
      const item = items[0]
      if (!cache.has(key))
        cache.set(
          key,
          borders.has(item.kind)
            ? understory(item.kind, mat)
            : plan.style === 'iwa' && stoneKit.has(item.kind)
              ? escarpment(item.kind, item.num, +key.at(-1), mat)
              : geometry(plan, item.kind, item.num, +key.at(-1), mat, mobile),
        )
      let record = instances.get(key)
      if (!record || record.mesh.instanceMatrix.count < items.length) {
        record?.mesh.dispose()
        const mesh = new InstancedMesh(cache.get(key), mat, Math.ceil(items.length * 1.25))
        mesh.name = key
        record = { mesh, items: [] }
        instances.set(key, record)
      }
      const { mesh, items: previous } = record
      root.add(mesh)
      if (plan.style === 'iwa' && key.endsWith('/0') && ['house', 'ridge', 'boulder'].includes(item.kind))
        for (const v of items)
          if ((v.x - x) ** 2 + (v.z - z) ** 2 < 66 ** 2) blocks.push(landing(v, mesh.geometry))
      if (items.length === previous.length && items.every((v, i) => v === previous[i])) continue
      record.items = items
      mesh.count = items.length
      items.forEach((v, i) => {
        if (v === previous[i]) return
        if (item.kind === 'house') {
          // Pigment variations follow a parcel, independent of LOD and
          // stream order. Adjacent walls catch similar warm or cool tones.
          const sun = 0.965 + 0.196 * (random2(v.x, v.z) - 0.5)
          const ochre = 0.055 * sin(v.x * 0.036 + v.z * 0.027) + 0.076 * (random2(v.z, v.x) - 0.5)
          mesh.setColorAt(i, pigment.setRGB(sun + ochre, sun + 0.029 * cos(v.z * 0.89), sun - ochre * 0.89))
        }
        mesh.setMatrixAt(
          i,
          transform
            .makeRotationY(v.a)
            .scale(scale.set(v.k, v.ky, v.kind === 'gallery' || v.kind === 'skywalk' ? 1 : (v.kz ?? v.k)))
            .setPosition(v.x, v.y, v.z),
        )
      })
      mesh.instanceMatrix.needsUpdate = true
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
      mesh.computeBoundingSphere()
      if (mesh.boundingBox) mesh.computeBoundingBox()
    }
    return true
  }
  return {
    update,
    get solids() {
      return blocks
    },
    get lots() {
      return lots
    },
    root,
  }
}
