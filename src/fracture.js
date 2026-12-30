import { Group } from 'three'
import { V, clamp, abs, sin, cos, min, max } from './geo.js'
import { damageGrid } from './damageGrid.js'
import { FALLS } from './fractureShaders.js'
import { offset, palette, ejecta } from './ejecta.js'

// Records live in absolute coordinates. Only the local working set goes
// to the GPU or owns geometry, so travelling does not heal a village.
export function fracture({ light, env, sim, onCollapse, onShear }) {
  const { u } = light
  const { origin } = env
  const soil = env.soil
  const cuts = [],
    structures = new Map()
  const deposits = new Group()
  light.staticWorld.add(deposits)
  const tracked = V(Infinity, 0, Infinity)
  let holes = [],
    ruins = [],
    falling = [],
    serial = 0
  let shadowTimer = 0,
    version = 0

  const grid = damageGrid(u)
  const near = (x, z) => !!grid.get(x, z)
  const empty = []
  const hitsAt = (x, z) => grid.get(x, z)?.holes ?? empty
  const failuresAt = (x, z) => grid.get(x, z)?.ruins ?? empty
  const uprooted = (x, z) => hitsAt(x, z).some((h) => (x - h.x) ** 2 + (z - h.z) ** 2 < h.rootRadius ** 2)
  const river = (x, z) => env.leaf && abs(x) < 148 && abs(z - 24) < 6.71
  function inside(o, x, z) {
    const dx = x - o.x,
      dz = z - o.z
    return abs(o.c * dx - o.s * dz) <= o.w && abs(o.s * dx + o.c * dz) <= o.d
  }
  function roof(x, z, y) {
    for (const o of failuresAt(x, z)) {
      if (y <= o.base + o.lintel || y > o.top || !inside(o, x, z)) continue
      if (o.fallen) return -Infinity
      y = max(o.base, y - o.sink - (x - o.x) * o.leanX - (z - o.z) * o.leanZ)
    }
    return y
  }
  // Cut each layer independently. When a blast goes through the full
  // thickness of a lintel, its lower rim is in mid-air, not a new ledge.
  // Descend through overlapping holes until we find material underfoot.
  function surface(x, z, height, margin, head, under = -Infinity) {
    let bed,
      depression = 0,
      rim = 0
    const probe = min(height, head === -Infinity ? height : head)
    let bottom = height
    let again
    do {
      again = false
      for (const h of hitsAt(x, z)) {
        const d2 = (x - h.x) ** 2 + (z - h.z) ** 2
        if (d2 > (h.radius * 1.24) ** 2) continue
        const at = min(bottom, probe)
        if (h.r && d2 < 1.44 * h.r * h.r) {
          bed ??= soil(x, z)
          const delta = offset(x, z, h)
          depression = min(depression, delta)
          rim = max(rim, delta)
          if (d2 < h.r * h.r && at < h.ground + 1.2 + 0.65 * h.radius) bottom = min(bottom, bed)
        }
        // The circular cross-section needs enough room on both sides
        // of the player. A seam between two facing hits stays walkable.
        const chord = h.radius * h.radius - d2 - min(0.44, margin) ** 2
        if (chord <= 0) continue
        const extent = Math.sqrt(chord)
        if (at <= h.y - extent || at > h.y + extent) continue
        bed ??= soil(x, z)
        if (h.y - extent < bottom) {
          bottom = h.y - extent
          again = bottom > bed + 0.23
        }
      }
      if (bottom < under) return -Infinity
    } while (again)
    if (bed === undefined || bottom > bed + 0.23) return bottom
    return bed + (depression || rim)
  }
  // Same discard tests as fractureEdge in the colour and depth passes.
  // A second projectile can travel through an existing opening.
  function excised(x, y, z, type = 0, rootX, rootZ, born = 0) {
    if (type >= 29 || type === 11) return false
    const rooted = (type === 3 || type === 17) && Number.isFinite(rootX) && Number.isFinite(rootZ)
    if (rooted && uprooted(rootX, rootZ)) return true
    if (!near(x, z)) return false
    const leaves = type === 3 || type === 17
    const floor = type === 5 || type === 19
    if (!leaves && !floor && type !== 28) {
      for (const o of failuresAt(x, z)) {
        if (y > o.base + o.lintel + 0.022 && y <= o.top && inside(o, x, z)) return true
      }
    }
    for (const h of hitsAt(x, z)) {
      if (type === 28 && h.seed <= born) continue
      const d2 = (x - h.x) ** 2 + (z - h.z) ** 2
      if (d2 > (h.radius + 1) ** 2) continue
      if (d2 < h.r * h.r) {
        if (leaves && !rooted && y < h.ground + 18) return true
        if (y < h.ground + 1.2 + 0.65 * h.radius && y > h.ground - 2 - h.radius) return true
      }
      if (!h.r && (type === 19 || (type === 5 && y < h.ground + 0.07))) continue
      if (d2 + (y - h.y) ** 2 < h.radius * h.radius) return true
    }
    return false
  }
  function terrain(x, z) {
    const y = soil(x, z)
    return near(x, z) ? surface(x, z, y, 0, y) : y
  }
  function removed(o) {
    const x = o.x - origin.x,
      z = o.z - origin.z
    // Streamed trees have a single root, independent of how far out the
    // crown extends. A relay instead keeps its collision until it falls.
    if (o.tree) return uprooted(x, z)
    return failuresAt(x, z).some((item) => item.fallen && inside(item, x, z))
  }
  sim.setDamage({ near, roof, surface, removed, uprooted })
  // Keep the walkable paths authored by the crowd system. Only alter
  // contacts that actually fall inside an excavation.
  if (light.celMat)
    light.celMat.userData.footing = (x, y, z) => (near(x, z) ? surface(x, z, y, 0.21, y + 1.75) : y)

  function dispose(record) {
    record.mesh?.geometry.dispose()
    record.mesh?.removeFromParent()
    record.mesh = null
  }
  function localize(o) {
    o.x = o.X - origin.x
    o.z = o.Z - origin.z
    if (o.radius) {
      o.y = o.Y - origin.y
      o.ground = o.G - origin.y
    } else {
      o.base = o.G - origin.y
      o.top = o.Y - origin.y
    }
    return o
  }
  function publish() {
    version++
    // Animate the first few entries only. Completed collapses only cost
    // a footprint test in the fragment stage, never a vertex transform.
    ruins = [...falling, ...ruins.filter((o) => o.fallen)]
    grid.publish(holes, ruins, falling)
    updateMotion()
    ejecta(deposits, light.mat, soil, holes, ruins, river)
    light.invalidate()
  }
  function refresh(x, z) {
    // Keep every strike in the rendered sector, including overlapping
    // sword cuts. A distant sector can be rebuilt from absolute records.
    const select = (items) => {
      const result = []
      for (const item of items) {
        localize(item)
        if ((item.x - x) ** 2 + (item.z - z) ** 2 <= 860 ** 2) result.push(item)
        else dispose(item)
      }
      return result
    }
    holes = select(cuts)
    ruins = select([...structures.values()].filter((o) => o.fallen))
    tracked.set(x, 0, z)
    publish()
  }
  function shift(x = 0, z = 0) {
    // A warp can precede sim.reset by one frame, so the old local player
    // position cannot be used to shortlist damage for the new district.
    for (const object of structures.values()) {
      if (object.failed) {
        object.fallen = true
        object.born ??= serial
      }
      dispose(object)
    }
    for (const h of holes) dispose(h)
    falling.length = 0
    refresh(x, z)
  }

  function structureKey(b) {
    return [b.x + origin.x, b.z + origin.z, b.h + origin.y, b.w, b.d]
      .map((n) => Math.round(n * 100))
      .join('/')
  }
  function applyLoss(b, point, power, ground, loss, delay) {
    const key = structureKey(b)
    const prev = structures.get(key)
    if (prev?.failed) return false
    const high = (b.cover ?? b.h) - ground
    const size = Math.sqrt(b.w * b.d)
    const extra = b.pad ?? clamp(size * 0.28, 0.18, 1.76)
    const obj = prev || {
      X: b.x + origin.x,
      Z: b.z + origin.z,
      Y: b.cover !== undefined ? b.cover + origin.y : b.h + origin.y + max(1.05, min(5.5, high * 0.33)),
      lintel: b.gate ? b.low - 0.08 - ground : b.deck ? max(0, b.h - 0.77 - ground) : 0,
      G: ground + origin.y,
      w: b.w + extra,
      d: b.d + extra,
      c: cos(b.a || 0),
      s: sin(b.a || 0),
      loss: 0,
      seed: ++serial,
    }
    structures.set(key, obj)
    obj.loss += loss
    if (obj.loss < 1) return false
    const dx = point.x - b.x,
      dz = point.z - b.z
    const span = max(1, Math.hypot(dx, dz))
    obj.failed = true
    obj.power = power
    obj.age = -delay
    obj.duration = 0.39 + Math.sqrt(high / 23)
    obj.tiltX = dx / span
    obj.tiltZ = dz / span
    obj.sink = obj.leanX = obj.leanZ = 0
    localize(obj)
    if (falling.length < FALLS) falling.push(obj)
    return true
  }
  function weaken(point, radius, power) {
    let lostPier = false
    const roadside = env.roadside?.(point.x, point.z, radius)
    for (const b of roadside?.length ? [...sim.solids, ...roadside] : sim.solids) {
      if (
        b.detail ||
        b.kind === 'tree' ||
        b.kind === 'pine' ||
        (b.column && !b.gate) ||
        (b.surface && b.kind !== 'house') ||
        (b.deck && !['gallery', 'skywalk'].includes(b.kind)) ||
        b.medallion ||
        max(b.w, b.d) > 24 ||
        b.w * b.d < 0.32
      )
        continue
      let dx = point.x - b.x,
        dz = point.z - b.z
      if (abs(dx) > b.w + b.d + radius || abs(dz) > b.w + b.d + radius) continue
      const c = cos(b.a || 0),
        s = sin(b.a || 0)
      const x = max(0, abs(c * dx - s * dz) - b.w)
      const z = max(0, abs(s * dx + c * dz) - b.d)
      const lateral = b.round ? max(0, Math.hypot(dx, dz) - b.w) : Math.hypot(x, z)
      if (lateral >= radius) continue
      const ground = soil(b.x, b.z)
      const high = (b.cover ?? b.h) - ground
      if (high < 0.73 || high > 67 || high < 0.18 * max(b.w, b.d)) continue
      const outside = Math.hypot(
        lateral,
        max(
          0,
          point.y - (b.cover ?? (b.deck ? b.h + 1.25 : b.h)),
          (b.gate ? b.low : b.deck ? b.h - 0.55 : ground) - point.y,
        ),
      )
      if (outside >= radius) continue
      const size = Math.sqrt(b.w * b.d)
      // A foundation strike costs much more support than a chimney hit.
      // Successive impacts accumulate, even after leaving the area.
      const support = b.deck ? 0 : clamp((point.y - ground - radius * 0.55) / high)
      const ratio = min(2, radius / (0.84 * size + 1.34))
      const loss =
        (0.17 + power * 0.91) * ratio ** 1.66 * (1 - 0.76 * support) * (1 - outside / radius) ** 1.3
      if (loss < 0.008) continue
      const failed = applyLoss(b, point, power, ground, loss, outside * 0.028)
      if (failed && b.pier) lostPier = true
    }
    // A hit at street level cannot reach the lintel directly. Once the last
    // support gives way, let the span follow it through the same fall queue.
    if (!lostPier) return
    const piers = sim.solids.filter((b) => b.pier)
    if (piers.length !== 2 || !piers.every((b) => structures.get(structureKey(b))?.failed)) return
    const span = sim.solids.find((b) => b.gate)
    if (span) applyLoss(span, point, power, soil(span.x, span.z), 1, 0.22)
  }

  function hit(point, radius, power = 1, style = '') {
    if (!(radius > 0) || !(power > 0) || !Number.isFinite(point.x + point.y + point.z + radius)) return false
    radius = clamp(radius, 0.52, 24)
    power = clamp(power)
    const { x, y, z } = point
    const g = soil(x, z)
    // waterY is also the reflection plane in dry towns. Only the open
    // sea and the river need to retain their old floor at the surface.
    const wet = river(x, z) || (!env.place && g < u.waterY.value - 0.07)
    // A follow-up blow to the exposed soil can dig into the first crater.
    // Keep an airy detonation above a crater from lowering it by accident.
    let existing = 0
    if (y < g - 0.06) for (const hole of holes) if (hole.r > 0) existing = max(existing, -offset(x, z, hole))
    const dig = min(existing, max(0, g - y))
    const dy = (y - g + dig) / radius
    const r =
      style === 'blade' || wet || dy > 0.98 || dy < -1.02
        ? 0
        : max(0.54, 0.958 * radius * Math.sqrt(max(0, 1 - dy * dy)))
    const depth = min(5.8, 0.68 * r, dig + r * (0.18 + 0.226 * power))
    const h = localize({
      X: x + origin.x,
      Y: y + origin.y,
      Z: z + origin.z,
      G: g + origin.y,
      radius,
      // Blows near the foot of a trunk uproot the entire tree. A higher
      // hit only tears the affected branches out of its canopy.
      rootRadius: max(r, abs(y - g - 1.06) < 1.34 ? radius * 0.96 : 0),
      depth,
      r,
      wet,
      style,
      time: u.time?.value ?? 0,
      seed: ++serial,
      hue: palette(style),
    })
    light.damageVessels?.(point, radius, power)
    weaken(point, radius, power)
    for (let i = cuts.length - 1; i >= 0; i--) {
      const other = cuts[i]
      if (other.radius > radius || other.depth > depth) continue
      const d = Math.hypot(h.X - other.X, h.Y - other.Y, h.Z - other.Z)
      if (
        d + other.radius <= radius &&
        (!other.r || d + other.r <= r) &&
        (!other.rootRadius || d + other.rootRadius <= h.rootRadius)
      ) {
        dispose(other)
        cuts.splice(i, 1)
      }
    }
    cuts.push(h)
    refresh(x, z)
    return h
  }
  function updateMotion() {
    falling.forEach((o, i) => {
      const f = clamp(o.age / o.duration)
      const lean = sin(f * Math.PI) * 0.127
      o.sink = f * f * (o.top - o.base + 0.6)
      o.leanX = lean * o.tiltX
      o.leanZ = lean * o.tiltZ
      u.fallTravel.value[i].set(o.sink, o.leanX, o.leanZ, lean * 2.8)
    })
  }
  function update(dt) {
    if (!cuts.length) return
    const p = sim.p
    if ((p.x - tracked.x) ** 2 + (p.z - tracked.z) ** 2 > 48 ** 2) refresh(p.x, p.z)
    if (!falling.length) return
    let changed = false
    for (let i = falling.length - 1; i >= 0; i--) {
      const o = falling[i]
      o.age += dt
      if (o.age >= 0.22 * o.duration && !o.cracked) {
        o.cracked = true
        onShear?.(V(o.x, o.base, o.z), min(10, Math.sqrt(o.w * o.d)), o.power, o)
      }
      if (o.age >= 0.6 * o.duration && !o.reported) {
        o.reported = true
        onCollapse?.(V(o.x, o.base, o.z), min(10, Math.sqrt(o.w * o.d)), o.power, o)
      }
      if (o.age < o.duration) continue
      o.fallen = true
      o.born = serial
      falling.splice(i, 1)
      changed = true
    }
    if (changed) {
      for (const o of structures.values()) {
        if (falling.length >= FALLS) break
        if (o.failed && !o.fallen && !falling.includes(o)) falling.push(o)
      }
      refresh(p.x, p.z)
    } else {
      updateMotion()
      shadowTimer -= dt
      if (shadowTimer <= 0) {
        shadowTimer = 0.104
        light.invalidate()
      }
    }
  }
  function reset() {
    light.restoreVessels?.()
    for (const h of holes) dispose(h)
    for (const o of ruins) dispose(o)
    structures.clear()
    holes = []
    ruins = []
    cuts.length = falling.length = 0
    serial = 0
    publish()
    sim.p.y = max(sim.p.y, sim.floor(sim.p.x, sim.p.z))
  }
  return {
    hit,
    excised,
    uprooted,
    terrain,
    get version() {
      return version
    },
    shift,
    update,
    reset,
    solid(x, y, z, margin = 0.06) {
      return y <= sim.floor(x, z, margin, y, true) + margin
    },
    get count() {
      return cuts.length
    },
    get collapsed() {
      return ruins.filter((o) => o.fallen).length
    },
  }
}
