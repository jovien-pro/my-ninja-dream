import { V, tint, sin, cos, max, TAU, LEAF } from './geo.js'

const frost = 0xeef6ff
const greens = [
  [0x24483a, 0x4c7c50, 0x86a862],
  [0x2f4c2e, 0x5f8646, 0x9bb35e],
  [0x20443c, 0x43735a, 0x7ba56f],
  [0x2b4836, 0x537a4e, 0x8fa964],
]
const leaf = { cell: 0.496, inset: 0.002 }
function vertex(b, p, n, c, u, v) {
  b.uvs ??= []
  while (b.uvs.length < (b.p.length / 3) * 2) b.uvs.push(0, 0)
  b.uvs.push(leaf.inset + leaf.cell * u, leaf.inset + leaf.cell * v)
  b.add(p, n, c, LEAF)
}
// A ring of boughs seen from a distance: one scalloped cone, its tips lower
// than the hollows between them.
export function skirt(b, top, r0, r1, drop, sides, phase, inner, outer) {
  const rows = []
  for (let i = 0; i <= sides; i++) {
    const a = phase + (i * TAU) / sides,
      out = V(sin(a), 0, cos(a)),
      k = i % sides
    const reach = r1 * (1 + 0.11 * sin(k * 2.6 + phase * 3))
    rows.push([
      top.clone().addScaledVector(out, r0),
      top
        .clone()
        .addScaledVector(out, reach)
        .add(V(0, -drop * (1 + 0.16 * cos(k * 3.7 + phase)), 0)),
      out,
    ])
  }
  for (let i = 0; i < sides; i++) {
    const k = b.p.length / 3,
      u = i % 2 ? 1 : 0
    for (const [j, s] of [
      [i, 0.05],
      [i + 1, 0.95],
    ]) {
      const [a, z, out] = rows[j]
      vertex(b, a, V(out.x * 0.5, 0.9, out.z * 0.5).normalize(), inner, u + s, 0.42)
      vertex(b, z, V(out.x * 0.8, 0.62, out.z * 0.8).normalize(), outer, u + s, 0.87)
    }
    b.idx.push(k, k + 1, k + 3, k, k + 3, k + 2)
  }
}

// Whorls of drooping boughs around a tapered, slightly leaning trunk. A bough
// is a small roof of needles: a lit ridge and two eaves hanging in shade.
export function cedar(b, x, y, z, h, snow = false, detail = 1) {
  let state = (x * 31419 + z * 154591 + h * 3451) | 0
  const dice = () => (state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296
  const phase = dice() * TAU,
    spread = 0.255 + dice() * 0.075
  const trunk = (t) => V(x + h * t * t * 0.052 * sin(phase), y + t * h, z + h * t * 0.036 * cos(phase))
  const [dark, body, sun] = greens[Math.floor(dice() * greens.length)]
  const bark = 0x6f5846
  b.pipe(
    [-0.051, 0.03, 0.12, 0.6, 0.97].filter((_, i) => detail || i !== 2).map(trunk),
    [0.043, 0.027, 0.02, 0.0105, 0.002].filter((_, i) => detail || i !== 2).map((r) => r * h),
    bark,
    17,
    detail ? 8 : 5,
  )
  const tiers = detail ? 11 : 9
  for (let i = 0; i < tiers; i++) {
    const q = i / tiers,
      t = 0.16 + 0.79 * (1 - (1 - q) ** 1.42)
    const reach = h * spread * (1.045 - t) ** 0.9 * (i ? 1 : 0.92)
    const lift = 0.88 + 0.28 * q
    const p = trunk(t + 0.035)
    if (!detail) {
      const white = snow && i > 0
      skirt(b, p, h * 0.008, reach * 1.04, reach * (0.64 + 0.7 * q), i < 3 ? 9 : i < 6 ? 8 : 6, phase + i * 1.3, white ? frost : tint(dark, 1.2 * lift), tint(white ? 0x9fb8ad : body, lift))
      continue
    }
    // Close the heart of the tree behind the open boughs.
    skirt(b, p, h * 0.01, reach * 0.68, reach * (0.5 + 0.5 * q), 6, phase + i, tint(dark, 0.82), tint(dark, 1.1 * lift))
    const boughs = max(5, Math.round((snow ? 8.3 : 9.4) - 4.4 * q))
    for (let j = 0; j < boughs; j++) {
      const a = phase + i * 0.87 + ((j + 0.4 * (dice() - 0.5)) * TAU) / boughs
      const f = V(sin(a), 0, cos(a)),
        w = V(cos(a), 0, -sin(a))
      const r = reach * (0.86 + 0.26 * dice()),
        fall = 0.48 + 0.16 * dice() + 0.24 * q,
        wide = r * (0.42 + 0.06 * dice() + 0.1 * q),
        root = trunk(t + 0.03 + 0.024 * (dice() - 0.5)),
        tone = lift * (0.9 + 0.22 * dice())
      const start = b.p.length / 3,
        u = dice() < 0.5 ? 0 : 1
      // The tip sweeps back up under the new growth.
      for (const [s, bend, half] of [
        [0.04, 0, 0.34],
        [0.56, 0.62, 1],
        [1.04, 0.92, 0.5],
      ]) {
        const ridge = root
          .clone()
          .addScaledVector(f, r * s)
          .add(V(0, -r * fall * bend, 0))
        const white = snow && s > 0.1
        for (const e of [-1, 0, 1]) {
          const v = ridge.clone().addScaledVector(w, e * wide * half)
          if (e) v.y -= wide * half * 0.52
          const n = V(0, e ? 0.62 : 1, 0)
            .addScaledVector(f, 0.35 + 0.3 * s)
            .addScaledVector(w, e * 0.62)
          const c = e
            ? tint(s > 0.8 ? body : dark, tone * (1.02 + 0.2 * s))
            : white
              ? frost
              : tint(s > 0.8 ? sun : body, tone * (0.72 + 0.4 * s))
          vertex(b, v, n.normalize(), c, u + 0.5 + 0.46 * e, 0.3 + 0.55 * s)
        }
      }
      for (let k = 0; k < 2; k++)
        for (let e = 0; e < 2; e++) {
          const c = start + k * 3 + e
          b.idx.push(c, c + 1, c + 4, c, c + 4, c + 3)
        }
      if (snow) {
        // A cushion of snow rides on the outer half of the bough.
        const at = (s, e) =>
          root
            .clone()
            .addScaledVector(f, r * s)
            .addScaledVector(w, e * wide * 0.62)
            .add(V(0, -r * fall * (s < 0.5 ? 0.3 : 0.86) + r * 0.045 - Math.abs(e) * wide * 0.24, 0))
        const c = b.p.length / 3
        for (const [s, e, m, v] of [
          [0.3, -1, 0.1, 0.42],
          [0.3, 1, 0.9, 0.42],
          [0.94, 1, 0.9, 0.84],
          [0.94, -1, 0.1, 0.84],
        ])
          vertex(b, at(s, e), V(e * w.x * 0.3 + f.x * 0.3, 1, e * w.z * 0.3 + f.z * 0.3).normalize(), frost, u + m, v)
        b.idx.push(c, c + 1, c + 2, c, c + 2, c + 3)
      }
    }
  }
  // The leader keeps its needles up to the very tip.
  const tip = trunk(1),
    girth = h * 0.03
  for (let i = 0; i < (detail ? 4 : 2); i++) {
    const a = phase + (i * TAU) / (detail ? 8 : 4),
      w = V(sin(a) * girth, 0, cos(a) * girth),
      k = b.p.length / 3
    for (const [s, v, half] of [
      [-0.1, 0.42, 1],
      [0.034, 0.84, 0.16],
    ])
      for (const e of [-1, 1]) {
        const q = tip.clone().addScaledVector(w, e * half)
        q.y += h * s
        const n = V(e * w.x, girth * 0.8, e * w.z).normalize()
        vertex(b, q, n, snow && v > 0.5 ? frost : tint(v > 0.5 ? sun : body, 1), 0.5 + 0.44 * e, v)
      }
    b.idx.push(k, k + 1, k + 3, k, k + 3, k + 2)
  }
}
