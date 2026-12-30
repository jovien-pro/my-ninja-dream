import { BufferAttribute } from 'three'
import { Batch, V, TAU, sin, cos, clamp, tint, max, min, abs } from './geo.js'
import { afterglow, coolingTime } from './fracturePalette.js'

const brokenRock = 28
const grid = 0.25
const shades = {
  fire: 0x704132,
  blueFire: 0x464451,
  blackFire: 0x2d2338,
  blackBolt: 0x52485e,
  crystal: 0x96536a,
  lightning: 0x6a6367,
  earth: 0x966f4d,
  sand: 0xc49962,
  ice: 0x819cae,
  shadow: 0x5e4d59,
  lava: 0x884327,
  sun: 0x764331,
  beast: 0x66505b,
  beastwind: 0x705461,
  sunwind: 0xa66442,
  magnet: 0xb48c58,
  steam: 0x908586,
  sage: 0x9f7150,
  water: 0x54605f,
  frog: 0x7d6953,
  wind: 0xa7947a,
  rasengan: 0x88796b,
}
export function palette(style) {
  return shades[style] || 0x937760
}

// A shared analytic surface for the animation, footsteps and collision
// probes. The depth is smooth at the bottom, with a bank at the edge.
export function offset(x, z, hole) {
  const dx = x - hole.x,
    dz = z - hole.z
  const d2 = (dx * dx + dz * dz) / (hole.r * hole.r)
  if (d2 > 1.44) return 0
  const fault = sin(dx * 1.3 + dz * 0.72) * cos(dz * 1.63 - dx * 0.54) + sin(3.2 * dx + 2.67 * dz) * 0.32
  const t = d2 * (1 - (0.066 + fault * 0.06) * clamp(d2 * 1.3))
  const bowl = max(0, 1 - t)
  const bank = max(0, 1 - abs(t - 0.92) * 2.64)
  return bank * bank * min(0.23, hole.r * 0.046) - bowl * Math.sqrt(bowl) * hole.depth
}

function random(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

// Low, fractured chunks with split facets rather than a second particle
// system. A mix of loose stone, plaster shards, tiles and broken rafters.
function stone(batch, rand, x, y, z, scale, hue) {
  const rows = [[], []]
  const n = 4 + Math.floor(3 * rand())
  const phase = TAU * rand()
  for (let i = 0; i < n; i++) {
    const a = phase + (TAU * (i + 0.4 * rand())) / n
    const radius = scale * (0.55 + 0.5 * rand())
    const dx = cos(a) * radius,
      dz = sin(a) * radius
    rows[0].push(V(x + dx, y - 0.41 * scale, z + dz))
    rows[1].push(V(x + dx * 0.7, y + (0.17 + 0.53 * rand()) * scale, z + dz * 0.66))
  }
  batch.skin(rows, tint(hue, 0.83), brokenRock, false)
  for (let i = 2; i < n; i++) batch.tri(rows[1][0], rows[1][i - 1], rows[1][i], hue, brokenRock)
}

export function ejecta(parent, mat, soil, cuts, ruins, river) {
  const around = (x, z, reach) =>
    cuts.filter((h) => h.r > 0 && abs(h.x - x) <= 1.25 * h.r + reach && abs(h.z - z) <= 1.25 * h.r + reach)
  function clear(record) {
    if (!record.mesh) return
    record.mesh.removeFromParent()
    record.mesh.geometry.dispose()
    record.mesh = null
  }
  function deposit(batch, seed) {
    // Older holes predate the rubble. Only a later impact can cut it.
    if (!batch.p.length) return
    batch.uvs = new Float32Array((batch.p.length / 3) * 2)
    for (let i = 0; i < batch.uvs.length; i += 2) batch.uvs[i] = seed
    const mesh = batch.mesh(parent, mat)
    mesh.geometry.userData.born = seed
    return mesh
  }
  function crater(h) {
    const b = new Batch()
    const heat = []
    const size = h.r * 1.23 + 0.57
    const near = around(h.x, h.z, size)
    const rand = random(h.seed)
    // Every cut lands on the same lattice. Ownership of an overlapping
    // cell always goes to the first cut, and its vertices use the deepest
    // of all adjacent bowls. No z fighting or stacked floors on repeat hits.
    function owner(x, z) {
      for (const other of near)
        if ((x - other.x) ** 2 + (z - other.z) ** 2 < (other.r * 1.23 + 0.33) ** 2) return other
    }
    function sample(x, z, stone = false) {
      let deep = 0,
        rim = 0,
        radius = Infinity,
        closest = h
      for (const other of near) {
        const d = Math.hypot(x - other.x, z - other.z) / other.r
        if (d <= radius) {
          radius = d
          closest = other
        }
        const dy = offset(x, z, other)
        deep = min(deep, dy)
        rim = max(rim, dy)
      }
      const grain = 0.5 * sin(113.72 * x + 94.21 * z) + 0.5 * cos(37.521 * z - 83.357 * x)
      const ridge = 0.043 * grain + 0.039 * sin(x * 7.3 + z * 3.8)
      const y =
        soil(x, z) + (deep || rim) + ridge - 0.195 * clamp((radius - 1.035) * 7) - (river(x, z) ? 0.56 : 0)
      if (stone) return y
      const light = 0.46 + 0.55 * clamp(radius) + 0.24 * grain + 0.073 * cos(x * 4.12 - 2.72 * z)
      return { v: V(x, y, z), color: tint(closest.hue, light), closest, radius }
    }
    const minX = Math.floor((h.x - size) / grid),
      minZ = Math.floor((h.z - size) / grid)
    const endX = Math.ceil((h.x + size) / grid),
      endZ = Math.ceil((h.z + size) / grid)
    const width = endX - minX + 1
    const seen = new Int32Array(width * (endZ - minZ + 1)).fill(-1)
    function vertex(i, j) {
      const k = (j - minZ) * width + i - minX
      if (seen[k] !== -1) return seen[k]
      const { v, color, closest, radius } = sample(i * grid, j * grid)
      seen[k] = b.p.length / 3
      b.add(v, V(0, 1, 0), color, 29)
      heat.push(closest, radius)
      return seen[k]
    }
    for (let i = minX; i < endX; i++) {
      for (let j = minZ; j < endZ; j++) {
        if (owner((i + 0.5) * grid, (j + 0.5) * grid) !== h) continue
        const a = vertex(i, j),
          c = vertex(i, j + 1),
          d = vertex(i + 1, j + 1),
          e = vertex(i + 1, j)
        if ((i + j) & 1) b.idx.push(a, c, d, d, e, a)
        else b.idx.push(a, c, e, c, d, e)
      }
    }
    for (let i = 0; i < 13 + h.r * 17; i++) {
      const angle = rand() * TAU
      const r = h.r * (0.84 + 0.33 * rand() - (i % 5 === 1 ? 0.57 * rand() : 0))
      const x = h.x + r * cos(angle),
        z = h.z + r * sin(angle)
      const s = 0.057 + min(0.57, 0.086 * h.r) * rand() ** 2
      const color = tint(h.hue, 0.59 + 0.88 * rand())
      if (!river(x, z) && owner(x, z) === h) stone(b, rand, x, sample(x, z, true), z, s, color)
    }
    // Displaced plates tilt up towards the blast. Their outer ends embed
    // in the undisturbed bank. Leave gaps where another cut took the rim.
    const plates = Math.floor(9 + min(35, h.r * 4))
    for (let i = 0; i < plates; i++) {
      if (rand() < 0.24 || h.r < 0.93) continue
      const start = ((i + 0.06 + 0.2 * rand()) * TAU) / plates
      const end = ((i + 0.72 + 0.26 * rand()) * TAU) / plates
      const inner = 0.81 + 0.14 * rand()
      const lift = min(0.37, h.r * 0.114) * (0.44 + 0.65 * rand())
      function corner(angle, distance, height) {
        const x = h.x + cos(angle) * h.r * distance,
          z = h.z + sin(angle) * h.r * distance
        if (river(x, z) || owner(x, z) !== h) return
        return V(x, sample(x, z, true) + height, z)
      }
      const top = [
        corner(start, inner, lift),
        corner(end, inner + 0.04 * rand(), lift * 0.71),
        corner(end, 1.08 + rand() * 0.1, 0.035),
        corner(start, 1.05 + rand() * 0.09, 0.052),
      ]
      if (top.some((p) => !p)) continue
      const foot = top.map((p) => p.clone().setY(p.y - lift - 0.135))
      const color = tint(h.hue, 0.87 + 0.44 * rand())
      b.face(...top, color, brokenRock)
      b.skin([foot, top], tint(color, 0.59), brokenRock, false)
    }
    const mesh = deposit(b, h.seed)
    if (!mesh) return
    const geometry = mesh.geometry
    // Per vertex, so the hottest region of an overlapping bowl belongs
    // to the nearest impact, even on a mesh owned by an older excavation.
    const frames = new Float32Array(geometry.attributes.position.count * 4)
    for (let i = 0; i < heat.length; i += 2) {
      const cut = heat[i]
      const glow = afterglow(cut.style)
      if (glow) frames.set(glow, i * 2)
      frames[i * 2 + 3] = heat[i + 1]
      geometry.attributes.uv.setXY(i / 2, cut.time, coolingTime(cut.style))
    }
    geometry.setAttribute('trailFrame', new BufferAttribute(frames, 4))
    geometry.computeVertexNormals()
    return mesh
  }
  function rubble(o) {
    const b = new Batch(),
      rand = random(o.seed)
    const near = around(o.x, o.z, o.w + o.d + 2.5)
    const count = min(345, 39 + Math.floor(o.w * o.d * 6.7))
    for (let i = 0; i < count; i++) {
      // Draw the outline of the old foundations with denser deposits.
      let a = 2 * rand() - 1,
        d = 2 * rand() - 1
      if (i % 2 === 0) {
        if (rand() > 0.5) a = Math.sign(a) * (0.56 + 0.4 * rand())
        else d = Math.sign(d) * (0.56 + 0.4 * rand())
      }
      const x = o.x + a * o.w * o.c + d * o.d * o.s
      const z = o.z - a * o.w * o.s + d * o.d * o.c
      const scale = 0.11 + 0.91 * rand() ** 2
      const color = tint([0xb68765, 0x836757, 0xb4a592, 0x60595b, 0xbfa280][i % 5], 0.66 + 0.61 * rand())
      let deep = 0
      for (const h of near) deep = min(deep, offset(x, z, h))
      const y = max(o.base, soil(x, z)) + deep
      if (i % 7 === 0) {
        const len = 0.59 + 1.98 * rand()
        b.place(x, y + 0.09, z, [0.27 * rand(), TAU * rand(), 0.64 * rand() - 0.32], () =>
          b.box(0, 0, 0, len, 0.138, 0.218, tint(0x754836, 0.67 + rand() * 0.8), 0.026, brokenRock),
        )
      } else stone(b, rand, x, y, z, scale, color)
    }
    return deposit(b, o.born)
  }

  for (const h of cuts) {
    if (h.r <= 0) continue
    const stamp = around(h.x, h.z, h.r * 1.23 + 0.57)
      .map((item) => item.seed)
      .join(',')
    if (h.mesh && h.stamp === stamp) continue
    clear(h)
    h.mesh = crater(h)
    h.stamp = stamp
  }
  for (const o of ruins) {
    if (!o.fallen) continue
    const stamp = around(o.x, o.z, o.w + o.d + 2.5)
      .map((item) => item.seed)
      .join(',')
    if (o.mesh && o.stamp === stamp) continue
    clear(o)
    o.mesh = rubble(o)
    o.stamp = stamp
  }
}
