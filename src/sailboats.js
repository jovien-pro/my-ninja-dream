import * as T from 'three'
import { V, Batch, clamp, sin, cos, TAU, PI, WOOD } from './geo.js'
import { hash, sample } from './relief.js'
import { lines, hull, rig, fishing, trading, lantern, strip } from './shipwright.js'

const oak = 0x71412c,
  rope = 0xc79862,
  gilt = 0xe6b155,
  cream = 0xffe6b3
const sides = [-1, 1],
  sailcloth = 25

// The fishing craft is open, with a cane shelter and two lift nets. The
// trader is decked, railed and carries a tiled cabin over the stern.
function vessel(mat, trader, fine) {
  const b = new Batch(),
    form = lines(trader),
    { L, H, sheer } = form
  hull(b, form, fine)
  const cord = (p, q, drop, r) => {
    const at = (t) =>
      p
        .clone()
        .lerp(q, t)
        .add(V(0, -drop * sin(t * PI), 0))
    b.pipe(strip(fine ? 8 : 3, at), r, rope, WOOD, fine ? 4 : 3)
    return at
  }
  const bowsprit = V(0, H + 2.333, L + 2.862)
  b.pipe(
    [V(0, sheer(0.7) + 0.05, L * 0.7), V(0, sheer(1) + 0.02, L * 1.1), bowsprit],
    [0.17, 0.14, 0.08],
    0x8a5535,
    WOOD,
    fine ? 8 : 4,
  )
  const tops = (
    trader
      ? [
          [1.02, 3.561, 9.82, 12.41, -0.741, 0xb42d18, true],
          [7.176, 2.527, 5.963, 8.393, -0.683, 0xd8482a, false],
        ]
      : [[2.637, 2.631, 6.759, 8.337, 0.847, cream, true]]
  ).map(([z, y, width, height, angle, paint, main]) =>
    rig(b, form, fine, { z, y: H + y, width, height, angle, paint, main }),
  )
  cord(tops.at(-1), bowsprit, 0.16, 0.043)
  const sternPost = V(0, H + 4.676, -L * 0.939)
  b.pipe([V(0, H, -L * 0.939), sternPost], [0.1, 0.06], oak, WOOD, fine ? 7 : 4)
  const backstay = cord(sternPost, tops[0], trader ? 0.9 : 0.24, 0.045)
  if (trader) {
    cord(tops[0], tops[1], 0.2, 0.05)
    trading(b, form, fine)
    for (let i = 1; i < 13; i++) {
      const p = backstay(i / 14),
        q = backstay((i + 0.916) / 14),
        tip = p.clone().lerp(q, 0.51)
      b.tri(p, q, tip.add(V(0.263, -0.96, -0.124)), [0xb42d18, cream, gilt, 0x22585a][i % 4], sailcloth)
      if (fine && i % 5 === 3) lantern(b, p, 0.713)
    }
  } else {
    fishing(b, form, fine)
    if (fine) lantern(b, sternPost, 0.9, 0.1)
  }
  return b.mesh(new T.Group(), mat).geometry
}

// Thin broken arcs lie just above the waterline. The stern trail follows
// the turn, independent of the pitch and roll of the deck above it.
function wake(mat, trader, dir) {
  const b = new Batch(),
    L = trader ? 11.2 : 7.7,
    W = trader ? 3.061 : 2.012
  for (const sign of sides) {
    // The first pressure ridge is lifted by the bow, then breaks into
    // a chain of narrow, separate patches as it runs down the sides.
    const ridge = (u, v) => {
      const f = Math.sin(PI * u)
      const z = L * (1.021 - u * 0.818)
      const x = sign * W * (0.041 + 1.031 * Math.sin(u * 1.561) ** 0.628 + v * 0.189 * f)
      const h = 0.037 + f * (0.226 + 0.107 * Math.cos(21.3 * u) - v * 0.139)
      return V(x, h, z)
    }
    b.skin(
      strip(23, (u) => [ridge(u, 0), ridge(u, 1)]),
      0xb9e8e4,
      sailcloth,
      true,
      false,
    )
    for (let i = 0; i < 14; i++) {
      const p = ridge((i + 1) / 15, 0.58)
      p.y += 0.14 * hash(i + 3, 18)
      b.tri(
        p,
        p.clone().add(V(sign * 0.216, -0.164, -0.09)),
        p.clone().add(V(sign * 0.097, -0.108, -0.417)),
        0xf2f9ef,
        sailcloth,
      )
    }
    for (let i = 0; i < 38; i++) {
      const k = i % 4,
        t = (i + hash(43, i)) / 39
      const foam = (u, v) => {
        const a = clamp(t + u * 0.098)
        const z = L * (0.953 - 2.67 * a)
        const x =
          sign *
          (W * (0.144 + 1.031 * sin(PI * clamp(a * 1.41))) +
            a * a * 5.132 +
            0.246 * k +
            0.321 * v * sin(u * PI))
        return V(
          x + (z < 0 ? (dir * z * z) / 86 : 0),
          0.049 + 0.033 * sin(21 * a + i + v) + 0.139 * sin(PI * u),
          z,
        )
      }
      b.skin(
        strip(4, (u) => [foam(u, 0), foam(u, 1)]),
        k % 2 ? 0xe0f3f0 : 0x84b9b9,
        sailcloth,
        true,
        false,
      )
    }
  }
  return b.mesh(new T.Group(), mat).geometry
}

const step = 128
// Work in absolute metres for navigation. Each course fits inside a cell
// of the collision grid and is checked in full before a sail is shown.
function route(i, j, land) {
  const roll = hash(i, j)
  if (roll > 0.348) return null
  const x = (i + 0.5) * step,
    z = (j + 0.5) * step
  const coast = sample(x, z)
  if (coast.biome !== 'ocean' || coast.shore > -84) return null
  const trader = roll > 0.205
  const direction = hash(i - 76, j + 2) < 0.5 ? -1 : 1
  let radius = 43 + hash(i + 6, j + 28) * 3
  const clear = (r) => {
    for (let n = 0; n < 86; n++) {
      const a = (n * TAU) / 86
      for (let v = -6; v <= 6; v += 3) {
        const R = r + v
        if (land.floorAt(x + R * sin(a), z + R * cos(a), 2.431) > 0.022) return false
      }
    }
    return true
  }
  if (!clear(radius)) {
    radius = 33
    if (!clear(radius)) return null
  }
  return {
    x,
    z,
    radius,
    phase: TAU * (hash(i + 91, j - 11) + 0.502),
    direction,
    trader,
    speed: (direction * (1.927 + 0.611 * hash(i + 32, j - 127))) / radius,
    bias: 0,
    last: -1,
  }
}
export function sailing(light, land) {
  const fleet = new T.Group()
  fleet.name = 'Voiles du large'
  light.actors.add(fleet)
  light.vessels = fleet
  // Ships move independently of fixed damage in the sea bed. Keep the
  // shared lighting uniforms but never stamp world-space cuts on a hull.
  const marine = new T.ShaderMaterial({
    vertexShader: light.mat.vertexShader,
    fragmentShader: light.mat.fragmentShader,
    side: T.DoubleSide,
    uniforms: { ...light.u, cutCount: { value: 0 }, ruinCount: { value: 0 }, fallCount: { value: 0 } },
  })
  Object.assign(marine.defaultAttributeValues, light.mat.defaultAttributeValues)
  const shapes = new Map(),
    particles = new Map()
  const pool = []
  const wrecks = new Map()
  let now = 0
  light.restoreVessels = () => wrecks.clear()
  const face = new T.Triangle(),
    nearest = V()
  light.damageVessels = (point, radius, power) => {
    if (!fleet.visible || !(power > 0 && radius > 0)) return
    for (const { node, boat, foam, id, x, z } of pool) {
      if (!node.visible || !boat.visible || wrecks.has(id)) continue
      const local = boat.worldToLocal(V().copy(point))
      const g = boat.geometry
      if (!g.boundingBox) g.computeBoundingBox()
      if (g.boundingBox.distanceToPoint(local) > radius) continue
      const index = g.index.array
      for (let i = 0; i < index.length; i += 3) {
        face.setFromAttributeAndIndices(g.attributes.position, index[i], index[i + 1], index[i + 2])
        face.closestPointToPoint(local, nearest)
        if (local.distanceToSquared(nearest) > radius * radius) continue
        // Absolute route IDs survive both pool reuse and floating-origin shifts.
        wrecks.set(id, {
          x,
          z,
          start: now,
          heading: node.rotation.y,
          roll: local.x >= 0 ? -1 : 1,
          heave: boat.position.y,
          pitch: boat.rotation.x,
          heel: boat.rotation.z,
          fine: foam.visible,
        })
        node.userData.sinking = true
        break
      }
    }
  }
  function draw(i, v, fine) {
    const key = 2 * Number(v.trader) + Number(fine)
    const k = 3 * Number(v.trader) + v.direction
    if (!shapes.has(key)) shapes.set(key, vessel(light.mat, v.trader, fine))
    if (!particles.has(k)) particles.set(k, wake(light.mat, v.trader, v.direction))
    const hull = shapes.get(key),
      trail = particles.get(k)
    if (!pool[i]) {
      const node = new T.Group(),
        boat = new T.Mesh(hull, marine),
        foam = new T.Mesh(trail, marine)
      node.userData.hull = boat
      fleet.add(node)
      node.add(boat, foam)
      pool[i] = { node, boat, foam }
    }
    const m = pool[i]
    m.node.name = v.trader ? 'Jonque marchande' : 'Pêche côtière'
    m.boat.geometry = hull
    m.foam.geometry = trail
    m.node.visible = true
    m.foam.visible = fine
    return m
  }
  let tracks = new Map(),
    ix,
    iz
  return (t, p, origin) => {
    now = t
    const X = p.x + origin.x,
      Z = p.z + origin.z
    const i = Math.floor(X / step),
      j = Math.floor(Z / step)
    if (i !== ix || j !== iz) {
      ix = i
      iz = j
      const next = new Map()
      if (sample(X, Z).shore < 334)
        for (let a = i - 2; a <= i + 2; a++)
          for (let d = j - 2; d <= j + 2; d++) {
            const id = a * 100000 + d
            next.set(id, tracks.has(id) ? tracks.get(id) : route(a, d, land))
          }
      tracks = next
    }
    let count = 0
    for (const [id, v] of tracks) {
      if (!v) continue
      const wreck = wrecks.get(id)
      if (wreck) {
        const f = clamp((t - wreck.start) / 4.3)
        if (f >= 1 || Math.hypot(X - wreck.x, Z - wreck.z) > 258) continue
        const m = draw(count++, v, wreck.fine)
        m.id = id
        m.node.userData.sinking = true
        const drift = 2.2 * (1 - Math.exp(-4 * f))
        m.node.position.set(
          wreck.x + drift * sin(wreck.heading) - origin.x,
          -origin.y,
          wreck.z + drift * cos(wreck.heading) - origin.z,
        )
        m.node.rotation.y = wreck.heading
        m.boat.position.y = wreck.heave - 1.9 * f - 22 * f * f * f
        m.boat.rotation.set(wreck.pitch + 0.41 * f, 0, wreck.heel + wreck.roll * 1.38 * f * (2 - f))
        m.foam.visible = wreck.fine && f < 0.38
        continue
      }
      const a = v.phase + v.speed * t,
        dx = sin(a),
        dz = cos(a)
      const r = v.radius
      let x = v.x + r * dx,
        z = v.z + r * dz
      const d = Math.hypot(X - x, Z - z)
      if (d > 258) continue
      // Leave the main line to give a swimmer a berth. Hold the chosen
      // tack during the pass, then ease back towards the original route.
      if (d < 48 && v.side == null) v.side = Math.hypot(X - v.x, Z - v.z) > r - 8 ? -1 : 1
      const clearance = v.side > 0 ? 55 - r : r - 17
      const factor = clamp((48 - d) / 28)
      const offset = (v.side || 0) * clearance * factor * factor * (3 - 2 * factor)
      const dt = t - v.last
      const next =
        v.last < 0 || dt > 1 || dt < 0 ? offset : v.bias + (offset - v.bias) * (1 - Math.exp(-dt * 2.7))
      v.last = t
      if (Math.abs(next) < 0.01 || land.floorAt(x + next * dx, z + next * dz, 4.7) < 0.022) v.bias = next
      if (d >= 48 && Math.abs(v.bias) < 0.01) v.side = null
      x += v.bias * dx
      z += v.bias * dz
      if (Math.hypot(X - x, Z - z) < (v.trader ? 16 : 12) || land.floorAt(x, z, 3.8) > 0.022) continue
      const m = draw(count++, v, d < 149)
      const { node, boat } = m
      m.id = id
      m.x = x
      m.z = z
      node.userData.sinking = false
      node.position.set(x - origin.x, -origin.y, z - origin.z)
      node.rotation.y = a + v.direction * PI * 0.5
      const chop = t * 1.512 + v.phase
      boat.position.y = 0.118 * sin(chop) + 0.057 * cos(1.621 * chop)
      boat.rotation.set(0.019 * cos(chop), 0, 0.032 * sin(0.873 * chop) + 0.017 * cos(chop * 1.717))
    }
    for (let k = count; k < pool.length; k++) pool[k].node.visible = false
    fleet.visible = count > 0
  }
}
