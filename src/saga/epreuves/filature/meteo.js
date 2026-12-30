import * as T from 'three'
import { troop, mist, pools, shaft } from '../action/props.js'
import { leafHeap, rubble } from './formes.js'
import { flat, beside } from './rue.js'

// The twist, seen and felt. The numbers live in regles.js.
//   zones      places that hide, besides the crowd
//   gusting    the wind: nobody turns round, and no group holds together
//   heard(h)   what the hero has just stepped into, or null
//   lit(h)     the hero stands in the light of the tower
export function weather(st, map, rules, line, length, dust) {
  const { root, mat, floor, luck } = st, zones = [], heaps = [], extra = []
  const flatMat = (color, opacity) => new T.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: T.DoubleSide })
  let gust = null, wait = rules.gust ? rules.gust.every * 0.6 : 0, beam = null, clock = 0, wet = 0

  if (rules.crunch) for (let s = 14, i = 0; s < length - 6; s += 13, i++) {
    const at = line.at(s), q = beside(map, at, at.yaw, (i % 2 ? 1 : -1) * 1.3)
    heaps.push({ ...q, y: floor(q.x, q.z, st.hero().y), r: 1.5, quiet: 0 })
  }
  if (rules.rubble) for (let i = 0; i < rules.rubble; i++) {
    const at = line.at(((i + 0.6) / rules.rubble) * length), q = beside(map, at, at.yaw, i % 2 ? 2.8 : -2.8)
    zones.push({ ...q, y: floor(q.x, q.z, st.hero().y), r: 2.4, how: 'gravats' })
  }
  if (heaps.length) {
    const m = troop(root, mat, heaps.length, leafHeap)
    heaps.forEach((h, i) => m.set(i, { ...h, yaw: i * 1.7 }))
  }
  if (zones.length) {
    const m = troop(root, mat, zones.length, rubble)
    zones.forEach((z, i) => m.set(i, { ...z, yaw: i * 2.1 }))
  }
  // Fog and flood are laid along the walk, the rest follows the hero. Three banks for
  // each stretch of street: one in the middle, two along the walls.
  const lay = (every, side, each) => {
    const spots = []
    for (let s = 0, i = 0; s < length && spots.length < 120; s += every, i++) for (let k = 0; k < side.length; k++) {
      const at = line.at(Math.min(length, s + luck.range(-1.5, 1.5))), q = beside(map, at, at.yaw, side[k] + luck.range(-1, 1))
      spots.push({ x: q.x, z: q.z, y: floor(q.x, q.z, st.hero().y), ...each(i, k) })
    }
    return spots
  }
  if (rules.twist === 'brume') mist(root, lay(5.5, [-3.2, 0, 3.2], () => ({ w: luck.range(3.4, 5.6), h: luck.range(1.15, 1.75) })))
  if (rules.twist === 'crue') pools(root, lay(4.5, [-1.6, 1.8], () => ({ r: luck.range(1.6, 3.4) })).map((q, i) => ({ ...q, y: q.y + 0.05 + 0.004 * (i % 5) })))
  if (rules.twist === 'pluie') {
    const n = 220, mesh = new T.InstancedMesh(new T.BoxGeometry(0.012, 0.5, 0.012), flatMat(0xcfe0ec, 0.42), n), m = new T.Matrix4()
    mesh.frustumCulled = false
    root.add(mesh)
    const drops = Array.from({ length: n }, () => ({ x: luck.range(-11, 11), z: luck.range(-11, 11), y: luck.range(0, 9) }))
    extra.push((time, dt) => {
      const h = st.hero()
      drops.forEach((d, i) => {
        d.y -= dt * 15
        if (d.y < 0) d.y += 9
        mesh.setMatrixAt(i, m.makeTranslation(h.x + d.x, h.y + d.y, h.z + d.z))
      })
      mesh.instanceMatrix.needsUpdate = true
    })
  }
  if (rules.beam) {
    const light = shaft(root, rules.beam)
    beam = { x: line.at(0).x, z: line.at(0).z, y: 0, light, s: 0 }
  }

  return {
    zones, heaps,
    get gusting() { return gust?.on ?? false },
    get coming() { return !!gust && !gust.on },
    get beam() { return beam },
    lit: (h) => !!beam && Math.hypot(h.x - beam.x, h.z - beam.z) < rules.beam,
    hides: (h) => zones.find((z) => Math.hypot(h.x - z.x, h.z - z.z) < z.r) ?? null,
    heard(h, gap, dt) {
      if (h.grounded === false || !(h.speed > 0.6)) return null
      if (rules.crunch && gap < rules.crunch) for (const p of heaps) {
        if (p.quiet > 0 || Math.hypot(h.x - p.x, h.z - p.z) > p.r) continue
        p.quiet = 2.5
        dust.spray({ x: h.x, y: h.y, z: h.z }, { count: 18, color: 0xc4702f, speed: 2.6, up: 3, size: 0.1, fall: 6 })
        return 'feuilles'
      }
      if (rules.splash && gap < rules.splash && h.speed > 7) {
        wet += dt
        dust.spray({ x: h.x, y: h.y, z: h.z }, { count: 2, color: 0xbfd6e4, speed: 2.4, up: 3, size: 0.06, life: 0.4 })
        if (wet > 0.55) {
          wet = -1.6
          return 'eclaboussure'
        }
      } else wet = Math.min(0, wet + dt)
      return null
    },
    update(dt, time, { mark = null, s = 0, calm = false } = {}) {
      clock += dt
      for (const h of heaps) h.quiet = Math.max(0, h.quiet - dt)
      for (const f of extra) f(time, dt)
      const h = st.hero()
      if (rules.gust) {
        if (!gust && (wait -= calm ? 0 : dt) <= 0) gust = { on: false, left: rules.gust.warn, a: luck.range(0, 6.28) }
        else if (gust) {
          gust.left -= dt
          if (gust.on && Math.random() < 0.8) dust.spray({ x: h.x - Math.cos(gust.a) * 9 + (Math.random() - 0.5) * 14, y: h.y + Math.random() * 2, z: h.z - Math.sin(gust.a) * 9 + (Math.random() - 0.5) * 14 }, { count: 3, color: 0xd8cfae, speed: 13, up: 1.2, size: 0.06, fall: 0.6, life: 1 })
          if (gust.left <= 0) {
            if (gust.on) {
              gust = null
              wait = rules.gust.every
            } else gust = { ...gust, on: true, left: rules.gust.last }
          }
        }
      }
      if (rules.twist === 'sable' && Math.random() < dt * 5) dust.spray({ x: h.x + (Math.random() - 0.5) * 16, y: h.y, z: h.z + (Math.random() - 0.5) * 16 }, { count: 4, color: 0xd9b877, speed: 3.4, up: 1, size: 0.05, fall: 1, life: 1.6 })
      if (rules.twist === 'feuilles' && Math.random() < dt * 3) dust.spray({ x: h.x + (Math.random() - 0.5) * 14, y: h.y + 4, z: h.z + (Math.random() - 0.5) * 14 }, { count: 2, color: 0xcf7f35, speed: 1.5, up: 0.4, size: 0.08, fall: 1.6, life: 2.4 })
      if (beam && mark) {
        // Slow enough to walk out of. It lingers on the way behind the Hat.
        const at = line.at(Math.max(0, calm ? s + 20 : s - 11 + 11 * Math.sin(clock * 0.33))), k = 1 - Math.exp(-dt * 1.4)
        beam.x += (at.x + 2.4 * Math.sin(clock * 0.5) - beam.x) * k
        beam.z += (at.z + 2.4 * Math.cos(clock * 0.43) - beam.z) * k
        beam.y = floor(beam.x, beam.z, mark.y)
        if (Math.abs(beam.y - mark.y) > 3) beam.y = mark.y
        beam.light.place(beam, { x: beam.x - 14, y: beam.y + 26, z: beam.z + 9 })
      }
    },
  }
}
