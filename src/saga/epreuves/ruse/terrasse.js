import { Group } from 'three'
import { Batch, V, array, tint, sin, cos, PI, TAU, STONE, WOOD, CLOTH, LIGHT, METAL } from '../../../geo.js'
import { vary } from '../../../stallWares.js'

// A street that climbs, or a town of canals, has no level square. The set then
// brings its own: a terrace of cut stone on a slope, a landing stage on water.
//   p: { x, y, z, r, low, wet }   y the floor, low the lowest ground around, wet over water
const tones = { iwa: 0xa58a68, kumo: 0x949aa3, suna: 0xc7a677, konoha: 0x959a90 }
const dark = 0x4b3a2c, plank = 0x9a7650, rope = 0xc9ad7a, paper = 0xffdc9a
const shade = (c, i, k = 0) => tint(c, 0.84 + 0.28 * vary(i, k))

export function terrace(s, p) {
  const town = s.ctx.game?.env?.place?.id, stone = !p.wet && !['kiri', 'ame'].includes(town), b = new Batch(), g = new Group(), r = p.r
  const depth = (a, d = r + 0.12) => {
    const y = p.feel(p.x + d * sin(a), p.z + d * cos(a))
    return Math.min(-0.12, Math.max(-3.4, (Number.isFinite(y) ? y : p.low) - p.y))
  }
  const c = tones[town] ?? tones.konoha
  g.position.set(p.x, p.y, p.z)
  ;(stone ? masonry : landing)(b, r, depth, c)
  // Where one could fall, posts and a rope. The side of the arriving player stays open.
  const n = Math.round((TAU * r) / 1.75), posts = array(n, (i) => ({ a: p.yaw + (i * TAU) / n, i })).map((q) => ({ ...q, on: q.i > 1 && q.i < n - 1 && depth(q.a, r + 0.7) < -0.75 }))
  for (const q of posts) if (q.on) post(b, (r - 0.16) * sin(q.a), (r - 0.16) * cos(q.a), stone ? c : 0, q.i)
  const rails = []
  posts.forEach((q, i) => {
    const next = posts[(i + 1) % n]
    if (!q.on || !next.on) return
    const at = (k, up) => { const a = q.a + (TAU / n) * k; return V((r - 0.16) * sin(a), up, (r - 0.16) * cos(a)) }
    for (const up of [0.84, 0.46]) b.pipe(array(7, (k) => at(k / 6, up - 0.09 * sin((k / 6) * PI))), 0.024, rope, CLOTH, 6)
    const a = q.a + PI / n
    rails.push({ x: p.x + (r - 0.16) * sin(a), z: p.z + (r - 0.16) * cos(a), w: ((r - 0.16) * PI) / n, d: 0.08, a, top: p.y + 0.95, h: 0.95 })
  })
  b.mesh(g, s.mat)
  s.root.add(g)
  return { g, rails }
}

function post(b, x, z, stone, i) {
  if (stone) b.lathe(x, 0, z, [[-0.05, 0.17], [0.12, 0.17], [0.16, 0.12], [0.78, 0.105], [0.84, 0.15], [0.93, 0.15], [1.01, 0.05]], (k, j) => shade(stone, k + i, j), STONE, 8, null, false)
  else {
    b.lathe(x, 0, z, [[-0.6, 0.1], [0.9, 0.092], [0.97, 0.06]], (k) => shade(dark, k, i), WOOD, 9)
    for (const y of [0.42, 0.46, 0.8, 0.84]) b.place(x, y, z, [PI / 2, 0, 0], () => b.ring(0, 0, 0, 0.1, 0.1, 0.021, rope, CLOTH, 12, 5))
  }
  if (i % 3) return
  // One post in three carries a small lantern.
  b.box(x, 1.05, z, 0.19, 0.025, 0.19, dark, 0.006, WOOD)
  b.lathe(x, 1.06, z, [[0, 0.055], [0.05, 0.095], [0.17, 0.095], [0.22, 0.055]], (k, j) => (j % 3 ? paper : tint(paper, 0.86)), LIGHT, 12)
  b.lathe(x, 1.28, z, [[0, 0.075], [0.03, 0.08], [0.07, 0.015]], dark, METAL, 10)
}

// Cut blocks, course after course, leaning in a little, under rings of flagstones.
function masonry(b, r, depth, c) {
  const n = Math.round((TAU * r) / 0.82), rise = 0.36
  for (let i = 0; i < n; i++) for (let k = 0; ; k++) {
    const a = ((i + (k % 2) / 2) * TAU) / n, foot = depth(a), top = -0.13 - k * rise
    if (top < foot - 0.35 && k) break
    const wide = (TAU * r) / n - 0.022, out = r - 0.17 + 0.035 * k + 0.03 * vary(i, k)
    b.place(out * sin(a), top - rise / 2, out * cos(a), a, () => b.box(0, 0, 0, wide * (1 + 0.006 * k), rise - 0.018, 0.34, shade(c, i * 3, k), 0.028, STONE))
  }
  const m = Math.round((TAU * r) / 1.1)
  for (let i = 0; i < m; i++) {
    const a = (i * TAU) / m
    b.place((r - 0.12) * sin(a), -0.066, (r - 0.12) * cos(a), a, () => b.box(0, 0, 0, (TAU * r) / m - 0.02, 0.132, 0.44, shade(tint(c, 1.08), i, 5), 0.02, STONE))
  }
  const inner = r - 0.35, rings = Math.max(2, Math.round(inner / 0.95)), wide = inner / rings, gap = 0.012
  for (let ring = 0; ring < rings; ring++) {
    const r0 = ring * wide + 0.01, r1 = (ring + 1) * wide - 0.012, slabs = Math.max(5, Math.round((TAU * (r0 + r1)) / 2 / 1.05))
    for (let i = 0; i < slabs; i++) {
      const a0 = (i * TAU) / slabs + ring * 0.41, a1 = a0 + TAU / slabs, up = -0.012 + 0.012 * vary(i, ring), tone = shade(c, i + 7, ring)
      const line = (d, inset, y) => array(4, (k) => { const e = Math.min(0.2, (gap + inset) / Math.max(0.3, d)), a = a0 + e + ((a1 - a0 - 2 * e) * k) / 3; return V(d * sin(a), y, d * cos(a)) })
      const loop = (inset, y) => [...line(r0 + inset, inset, y), ...line(r1 - inset, inset, y).reverse()]
      const high = loop(0.02, up)
      b.skin([loop(0, -0.14), loop(0, up - 0.018), high], tone, STONE, false)
      for (let k = 0; k < 3; k++) b.face(high[k], high[k + 1], high[6 - k], high[7 - k], tone, STONE)
    }
  }
}

// Planks on beams, beams on piles, and the piles go down into the water.
function landing(b, r, depth) {
  const wide = 0.27, count = Math.floor((2 * r) / wide)
  for (let i = 0; i < count; i++) {
    const x = -r + (i + 0.5) * ((2 * r) / count), half = Math.sqrt(Math.max(0, r * r - x * x)) - 0.03 * vary(i, 1)
    if (half < 0.25) continue
    const parts = half > 3.4 ? 3 : half > 1.6 ? 2 : 1, cut = 0.5 * (vary(i, 2) - 0.5)
    for (let k = 0; k < parts; k++) {
      const z0 = -half + (2 * half * k) / parts + (k ? cut : 0), z1 = -half + (2 * half * (k + 1)) / parts + (k < parts - 1 ? cut : 0)
      b.box(x, -0.03 - 0.008 * vary(i, k + 3), (z0 + z1) / 2, wide - 0.016, 0.05, z1 - z0 - 0.014, shade(plank, i, k), 0.007, WOOD)
      for (const z of [z0 + 0.12, z1 - 0.12]) for (const q of [-0.07, 0.07]) b.ball(x + q, -0.004, z, 0.011, 0.006, 0.011, 0x2d2a28, METAL, 5)
    }
  }
  for (const z of [-0.72, -0.36, 0, 0.36, 0.72]) b.box(0, -0.16, z * r, 2 * r * Math.sqrt(1 - z * z) - 0.24, 0.19, 0.15, shade(dark, z * 9, 2), 0.015, WOOD)
  const n = Math.round((TAU * r) / 1.75)
  for (let i = 0; i < n; i++) {
    const a = ((i + 0.5) * TAU) / n, d = r - 0.22, foot = depth(a, d) - 1.1
    b.place((r - 0.05) * sin(a), -0.13, (r - 0.05) * cos(a), a, () => b.box(0, 0, 0, (TAU * r) / n + 0.05, 0.2, 0.09, shade(dark, i, 4), 0.012, WOOD))
    b.lathe(d * sin(a), 0, d * cos(a), [[foot, 0.14], [-0.5, 0.125], [-0.08, 0.12]], (k) => shade(dark, k, i), WOOD, 9)
    // Old rope balls, so that no boat scratches the wood.
    if (i % 3 === 1) {
      b.ball((r + 0.1) * sin(a), -0.24, (r + 0.1) * cos(a), 0.12, 0.15, 0.12, shade(rope, i), CLOTH, 9)
      b.pipe([V((r + 0.06) * sin(a), -0.1, (r + 0.06) * cos(a)), V((r - 0.02) * sin(a), -0.01, (r - 0.02) * cos(a))], 0.016, rope, CLOTH, 5)
    }
  }
}
