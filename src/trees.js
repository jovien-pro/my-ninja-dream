import { Batch, V, rand, pick, tint, mix, sin, cos, TAU, seedGeometry, clamp, LEAF } from './geo.js'
const barkID = 17
// Habits of the valley's species. Heights are fractions of the trunk curve,
// radii fractions of the size of the tree. A negative arch drops the boughs.
const species = {
  cherry: { low: 1.1, top: 1.9, wide: 1.74, flat: 0.62, puff: [0.32, 0.54], arch: 0.2, tiers: 0 },
  camphor: { low: 1.2, top: 2.24, wide: 1.6, flat: 0.74, puff: [0.24, 0.62], arch: 0.1, tiers: 0 },
  beech: { low: 1.12, top: 2.5, wide: 1.22, flat: 0.92, puff: [0.24, 0.54], arch: -0.04, tiers: 0 },
  maple: { low: 1.12, top: 2.14, wide: 1.62, flat: 0.4, puff: [0.32, 0.58], arch: 0.12, tiers: 4 },
  pine: { low: 1.12, top: 2.3, wide: 1.44, flat: 0.32, puff: [0.36, 0.58], arch: 0.03, tiers: 5 },
}
// Shaded heart of the crown, body colour, leaves in full sun.
const greens = [
  [0x35552f, 0x7fa045, 0xc3d26b],
  [0x2f5638, 0x659149, 0xa9c764],
  [0x3a5a2b, 0x809a3f, 0xcfd16a],
  [0x2b5040, 0x5d9257, 0xa2cc78],
]
const needles = [
  [0x24443a, 0x4d7a51, 0x8fae66],
  [0x2a473a, 0x5b8054, 0xa0b26a],
]
// Skylight cools the blossom, so its dyes are warmer than the flower.
const petals = [
  [0xffa0b2, 0xffbac4, 0xffddd8],
  [0xffaeb9, 0xffc8ca, 0xffe9df],
  [0xff96aa, 0xffacb9, 0xffd0cd],
]
export function blend(a, b, t) {
  const channel = (s) => mix((a >> s) & 255, (b >> s) & 255, t) << s
  return channel(16) | channel(8) | channel(0)
}
export function tone([dark, body, sun], k) {
  return k < 0.5 ? blend(dark, body, clamp(k * 2)) : blend(body, sun, clamp(k * 2 - 1))
}
// A card of leaves, bent at close range. Normals and tones come from the
// bouquet that carries it, so its own plane never shows.
export function spray(b, p, axis, side, size, mass, tones, light, flower, u, flip, near = false) {
  const start = b.p.length / 3,
    n = near ? 2 : 1
  b.uvs ??= []
  while (b.uvs.length < start * 2) b.uvs.push(0, 0)
  const bow = axis.clone().cross(side).multiplyScalar(size * 0.34)
  for (let j = 0; j <= n; j++)
    for (let i = 0; i <= n; i++) {
      const s = (2 * i) / n - 1,
        t = (2 * j) / n - 1
      const q = p
        .clone()
        .addScaledVector(side, size * s)
        .addScaledVector(axis, size * 0.86 * t)
      if (near) q.addScaledVector(bow, 1 - s * s - t * t)
      const normal = q.clone().sub(mass.p).divideScalar(mass.r)
      const lit = 0.5 + (0.5 * normal.y) / mass.flat
      normal.y += flower ? 1.1 : 0.42
      normal.addScaledVector(mass.out, 0.3).normalize()
      b.add(q, normal, tone(tones, clamp(lit * 0.8 + light)), LEAF)
      // The flowering half of the atlas is cropped above its bare twigs.
      b.uvs.push(u + 0.016 + 0.468 * (flip ? 1 - i / n : i / n), flower ? 0.64 + (0.29 * j) / n : 0.085 + (0.35 * j) / n)
      if (i && j) {
        const k = start + j * (n + 1) + i
        b.idx.push(k - n - 2, k - n - 1, k, k - n - 2, k, k - 1)
      }
    }
}
export function grove(b, x, y, z, r, blossom = false, detail = true) {
  const first = b.p.length
  const saved = seedGeometry(Math.floor(x * 81947 + z * 19381 + r * 64279))
  const bark = blossom
    ? pick([0x7d5c55, 0x76564d, 0x83645c])
    : pick([0x7d6350, 0x716152, 0x846a4f, 0x77695a])
  const near = detail && r > 4.49 && Math.abs(z - 65) < 1.9 && Math.abs(x) < 15 && y > 5
  const kind = blossom ? 'cherry' : rand() < 0.26 ? 'pine' : pick(['camphor', 'maple', 'beech', 'camphor'])
  const { low, top, wide, flat, puff, arch, tiers } = species[kind]
  const pine = kind === 'pine'
  const tones = pick(blossom ? petals : pine ? needles : greens)
  const height = r * rand(0.92, 1.14)
  const p = V(x, y, z),
    twist = rand(0, TAU)
  const lean = pine ? 0.16 : 0.03
  function trunk(f) {
    const bend = lean * f * f * sin(f * 2.3 + twist * 2)
    return p
      .clone()
      .add(
        V(
          r * (0.087 * sin(f * 3 + twist) - 0.063 * sin(twist) + bend),
          height * f,
          r * (0.083 * cos(f * 3.4 + twist) - bend * 0.6),
        ),
      )
  }
  const girth = (f) => {
    const steps = [
      [-0.09, 0.15],
      [0.07, 0.124],
      [0.39, 0.1],
      [0.79, 0.083],
      [1.05, 0.066],
      [1.41, 0.046],
      [1.84, 0.02],
      [2.5, 0.004],
    ]
    const i = Math.max(1, steps.findIndex(([t]) => t >= f))
    const [f0, r0] = steps[i - 1],
      [f1, r1] = steps[i]
    return r * mix(r0, r1, clamp((f - f0) / (f1 - f0)))
  }
  // The foot of the trunk swells into buttresses, each continued by a root.
  const roots = Array.from({ length: 5 }, (_, i) => twist + (i + rand(-0.26, 0.26)) * (TAU / 5))
  const crest = mix(low, top, 0.72)
  const sides = detail ? 12 : 7
  b.skin(
    (detail
      ? [-0.089, -0.015, 0.035, 0.09, 0.17, 0.33, 0.62, 0.92, 1.26, crest]
      : [-0.089, 0.03, 0.13, 0.5, 1, crest]
    ).map((f) => {
      const c = trunk(f),
        w = girth(f),
        flare = Math.exp(-Math.max(0, f) * 9.5)
      return Array.from({ length: sides }, (_, i) => {
        const a = (i * TAU) / sides
        let swell = 0
        for (const v of roots) swell += Math.max(0, cos(a - v)) ** (detail ? 9 : 3)
        const k = w * (1 + flare * (0.14 + (detail ? 0.9 : 0.36) * swell) + 0.05 * sin(a * 3 + f * 4))
        return c.clone().add(V(k * sin(a), 0, k * cos(a)))
      })
    }),
    (i, j) => tint(bark, 0.86 + 0.05 * j),
    barkID,
  )
  if (detail)
    for (const a of roots) {
      const reach = r * rand(0.34, 0.52),
        out = V(sin(a), 0, cos(a)),
        side = V(cos(a), 0, -sin(a)).multiplyScalar(r * rand(-0.07, 0.07))
      const at = (d, h) => trunk(0).addScaledVector(out, d).add(V(0, h * r, 0))
      b.pipe(
        [at(0.08 * r, 0.1), at(0.19 * r, 0.026), at(reach * 0.76, -0.014).add(side), at(reach, -0.088).add(side)],
        [0.062 * r, 0.056 * r, 0.036 * r, 0.01 * r],
        tint(bark, 0.88),
        barkID,
        5,
      )
    }
  // Place the bouquets on the envelope of the crown, then grow a bough to
  // each of them from the nearest limb below.
  const count = near ? 34 : detail ? 28 : 10,
    limbs = detail ? 7 : 5
  // The larger bouquets of light trees sit closer in, for the same outline.
  const spread = r * wide * (detail ? 1 : 0.8)
  const masses = []
  for (let j = 0; j < count; j++) {
    let s = (j + 0.5) / count
    if (tiers) s = (Math.floor(s * tiers) + 0.5 + rand(-0.09, 0.09)) / tiers
    // Bouquets gather around the main limbs and leave daylight between them.
    const a = twist + ((((j * 3) % limbs) + rand(-0.27, 0.27)) * TAU) / limbs + s * 1.1 + 0.5 * (j % 2) * s
    const size = r * mix(...puff, rand() ** 1.3) * (1.12 - 0.26 * s) * (detail ? 1 : 1.2)
    const dome = Math.sqrt(1 - (s * 0.97) ** 2) * (kind === 'beech' ? 0.72 + 0.62 * sin(s * 2.5) : 1)
    const reach = Math.max(0, spread * dome * rand(0.8, 1.06) - size * 0.4) * (j % 4 === 3 ? 0.62 : 1)
    const out = V(sin(a), 0, cos(a))
    const c = trunk(mix(low, top, s) + rand(-0.05, 0.05)).addScaledVector(out, reach)
    c.y += 0.45 * (size * flat - r * 0.24) - (tiers ? (0.1 * reach * reach) / r : 0)
    masses.push({ p: c, r: size, flat, out: out.multiplyScalar(1 - 0.6 * s).setY(s), s, reach })
  }
  const nodes = []
  for (let f = low * 0.55; f < crest; f += 0.11) nodes.push({ p: trunk(f), w: girth(f) })
  for (const m of [...masses].sort((a, b) => a.s - b.s || a.reach - b.reach)) {
    const tip = m.p.clone()
    tip.y -= m.r * m.flat * 0.35
    let from,
      best = Infinity
    for (const n of nodes) {
      const d = n.p.distanceTo(tip)
      const cost = d + 2.2 * Math.max(0, n.p.y - tip.y + 0.32 * d)
      if (cost < best) {
        best = cost
        from = n
      }
    }
    const span = from.p.distanceTo(tip),
      w = Math.min(from.w * 0.72, r * (0.024 + (0.034 * span) / spread))
    const at = (t, lift) => from.p.clone().lerp(tip, t).add(V(0, span * lift, 0))
    const knee = at(0.36, arch * 0.62 - 0.03).add(V(rand(-0.06, 0.06) * span, 0, rand(-0.06, 0.06) * span))
    const bow = at(0.73, arch * 0.7)
    b.pipe(
      [from.p, knee, bow, tip],
      [w, w * 0.78, w * 0.5, w * 0.2],
      tint(bark, 0.96 + 0.16 * m.s),
      barkID,
      detail ? (w > r * 0.036 ? 6 : 4) : 3,
    )
    nodes.push({ p: knee, w: w * 0.78 }, { p: bow, w: w * 0.5 })
    if (detail)
      for (let k = 0; k < 2; k++) {
        const a = k * 2.6 + m.s * 17
        const end = m.p.clone().add(V(sin(a) * m.r * 0.72, m.r * flat * (0.4 - 0.5 * k), cos(a) * m.r * 0.72))
        b.pipe([bow.clone().lerp(tip, 0.3 * k + 0.1), end], [w * 0.36, w * 0.07], tint(bark, 1.06), barkID, 3)
      }
  }
  // Share the cards between the bouquets according to their surface.
  const area = masses.reduce((sum, m) => sum + m.r * m.r, 0)
  // Larger sprays cover the same crown with fewer transparent layers.
  // Trunks, branch positions and the generator state outside this tree stay identical.
  const cards = b.layoutOnly ? 0 : b.compact ? (near ? 930 : detail ? 870 : 90) : near ? 1900 : detail ? 2480 : 202
  const size = b.compact ? (near ? 0.48 : detail ? 0.62 : 0.84) : near ? 0.36 : detail ? 0.4 : 0.64
  for (const m of masses) {
    const density = Math.round((cards * m.r * m.r) / area)
    const scale = m.r * size
    const light = 0.2 * m.s - (blossom ? -0.08 : 0.06) + rand(-0.05, 0.05)
    for (let k = 0; k < density; k++) {
      const e = 1 - (1.6 * (k + 0.5)) / density,
        ring = Math.sqrt(1 - e * e),
        a = k * 2.39996 + m.s * 40 + rand(-0.2, 0.2)
      const n = V(ring * sin(a), e, ring * cos(a))
      // One card in four stands on edge to fringe the outline. The others
      // are shingles: they lie along the bouquet and close its surface. Pale
      // blossom shows every shadow, so it carries fewer of the former.
      const fringe = k % (blossom ? 9 : 4) === 0
      const loc = m.p.clone().add(V(n.x, n.y * flat, n.z).multiplyScalar(m.r * rand(blossom ? 0.84 : 0.7, fringe ? 0.86 : 1)))
      const roll = V(rand(-1, 1), rand(-1, 1), rand(-1, 1))
      const face = fringe ? roll.cross(n) : n.clone().addScaledVector(roll, blossom ? 0.24 : 0.62)
      const up = fringe ? n.clone().setY(n.y + 0.3) : V(n.x * 0.6 + rand(-0.6, 0.6), 1, n.z * 0.6 + rand(-0.6, 0.6))
      const side = up.cross(face)
      if (side.lengthSq() < 0.01) side.set(face.z, 0.1, -face.x)
      side.normalize()
      const axis = face.cross(side).normalize()
      spray(
        b,
        loc,
        axis,
        side,
        scale * rand(0.78, 1.2),
        m,
        tones,
        light + rand(-0.07, 0.07),
        blossom,
        rand() > 0.5 ? 0.5 : 0,
        rand() > 0.5,
        near,
      )
    }
  }
  const root = trunk(0.045).applyMatrix4(b.matrix)
  if (root.lengthSq() > 0) (b.roots ??= []).push([first, b.p.length, root])
  if (b.skyline) {
    // At long range the crown keeps its shape and colours with crossed
    // sprays at the original branch tips, sharing the same damage anchor.
    const far = b.skyline, start = far.p.length
    far.pipe([trunk(0), trunk(crest)], [r * 0.12, r * 0.025], bark, barkID, 4)
    for (const m of masses) {
      const angle = m.s * 17
      const axis = V(0, 0.45 + m.flat * 0.7, 0)
      const side = V(cos(angle), 0, sin(angle))
      spray(far, m.p, axis, side, m.r * 1.3, m, tones, 0.2 * m.s, blossom, 0, false)
      if (!detail) spray(far, m.p, axis, V(-side.z, 0, side.x), m.r * 1.3, m, tones, 0.2 * m.s, blossom, 0.5, true)
    }
    far.roots ??= []
    far.roots.push([start, far.p.length, root])
  }
  seedGeometry(saved)
}

// Ground plants grow in clumps along the water and in openings in the forest.
export function understory(world, mat, detail, mobile = false) {
  const b = new Batch(mobile)
  // Keep the inner loops indexed. Nested iterators here crash the WebKit
  // 26.5 JavaScript compiler during startup on the mobile and desktop builds.
  const joints = mobile ? [0, 0.42] : [0, 0.36, 0.72]
  function grasses(x, z, flowers, scale = 1) {
    const count = mobile ? rand(6, 14) : rand(12, 28)
    const col = pick([0x607a35, 0x788c37, 0x52632d, 0x697b31, 0x77873e])
    for (let i = 0; i < count; i++) {
      let a = rand(0, TAU),
        dx = cos(a),
        dz = sin(a),
        h = rand(0.118, 0.52) * scale,
        w = rand(0.006, 0.018) * scale * (mobile ? 1.4 : 1)
      const root = V(x + rand(-0.29, 0.29), -0.014, z + rand(-0.29, 0.29)),
        tip = root.clone().add(V(dx * h * 0.78, h * rand(0.42, 0.93), dz * h * 0.78))
      const ax = V(-dz * w, 0, w * dx)
      const c = tint(col, rand(0.77, 1.22))
      const normal = V(-dx * 0.479, 0.881, -dz * 0.479)
      // The blade rises, then gives way: joints follow that arc to its tip.
      for (let j = 0; j < joints.length; j++) {
        const t = joints[j]
        const k = b.p.length / 3,
          p = root.clone().lerp(tip, t)
        p.y += h * 0.85 * t * (1 - t)
        for (let s = -1; s <= 1; s += 2)
          b.add(p.clone().addScaledVector(ax, s * (1 - 0.55 * t * t)), normal, tint(c, 0.557 + 1.16 * t * (1 - 0.35 * t)), 18)
        if (j) b.idx.push(k - 2, k - 1, k + 1, k - 2, k + 1, k)
      }
      const index = b.p.length / 3
      b.add(tip, V(-dx * 0.3, 0.94, -dz * 0.3), tint(c, 1.391), 18)
      b.idx.push(index - 2, index - 1, index)
      if (flowers && i % 5 === 0) {
        const color = pick([0xffcb70, 0xfff0cc, 0xf4a4b9])
        for (let k = 0; k < 5; k++) {
          const v = (k * TAU) / 5
          const petal = (a, r, y) => tip.clone().add(V(r * cos(v + a), y, r * sin(v + a)))
          b.face(tip, petal(0, 0.036, 0.022), petal(0.46, 0.05, 0.03), petal(0.91, 0.036, 0.016), color, 18)
        }
      }
    }
  }
  for (let s of [-1, 1]) {
    for (let group = 0; group < 8; group++) {
      for (let i = 0; i < 76; i++) {
        let x = rand(-16, 16) + (group - 3.5) * 32
        if ([0, 56, 104].some((v) => Math.abs(Math.abs(x) - v) < 5.4)) continue
        grasses(x, 24 + s * rand(7.43, 8.85), rand() < 0.08)
      }
      const mesh = b.mesh(world, mat)
      if (mesh) detail.push({ mesh, p: V((group - 3.5) * 32, 0, 24), limit: 63 })
    }
    for (let i = 0; i < (mobile ? 920 : 1290); i++) {
      const x = s * rand(2.51, 13),
        z = rand(144, 191)
      let h = 0.76 + 0.29 * sin(x * 3 + z * 0.55) + 0.21 * cos(z * 2.7 + x * 0.913)
      grasses(x, z, rand() < 0.078, h * rand(0.49, 1.46))
    }
    // Tiny fallen petals, ochre leaf litter and seeds lodged between the paving stones.
    for (let i = 0; i < (mobile ? 1200 : 2100); i++) {
      const x = s * (2.45 + rand(-1, 1) * rand(0.1, 2.4)),
        z = rand(145, 183)
      const a = rand(0, TAU),
        v = V(cos(a), 0, sin(a)),
        w = V(-sin(a), 0, cos(a))
      const root = V(x, x * s < 2.4 ? 0.058 : 0.003, z)
      const length = rand(0.012, 0.065)
      v.multiplyScalar(length)
      w.multiplyScalar(length * rand(0.31, 0.6))
      const tip = root.clone().add(v)
      tip.y += rand(0.001, 0.008)
      const color = tint(pick([0x67512a, 0x96673f, 0xf5b8af, 0xe29b9c, 0x9b912f]), rand(0.65, 1.15))
      b.face(root.clone().sub(v), root.clone().add(w), tip, root.clone().sub(w), color, 2)
    }
    detail.push({ mesh: b.mesh(world, mat), p: V(0, 0, 168), limit: 69 })
  }
}
