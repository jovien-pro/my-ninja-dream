import { Group } from 'three'
import { Batch, CLOTH, GOLD, METAL, STONE, TAU, V, WOOD, array, cos, mix, sin, tint } from '../../../geo.js'
import { curve } from '../../../loft.js'
import { latte } from './flotte.js'

// What five armies bring to a gate, and what five cities bring behind it.
// `lieux` lists places { x, y, z, yaw, lean }: a row of things is one mesh.
const wave = (i) => 0.5 + 0.5 * sin(i * 78.233 + 1.7)
const ICI = [{ x: 0, y: 0, z: 0 }], iron = 0x4b5159, rope = 0xd2bd8c, straw = 0xc9a75c
function finish(b, celMat, parent) {
  const g = new Group()
  b.mesh(g, celMat)
  parent?.add(g)
  return g
}
const range = (b, lieux, draw) => lieux.forEach((l, i) => b.place(l.x, l.y ?? 0, l.z, [l.lean ?? 0, l.yaw ?? 0, l.roll ?? 0], () => draw(i)))

// A ladder made this week: two bamboos, rungs tied one by one, and the hooks of
// a butcher at the top. The foot is at the origin, it leans with `lean`.
export function echelle(parent, celMat, { long = 8, lieux = ICI } = {}) {
  const b = new Batch(), n = Math.round(long / 0.34)
  range(b, lieux, (q) => {
    for (const s of [-1, 1]) {
      const rows = []
      for (let y = 0; y < long; y += 0.38) { const r = 0.036 - 0.0014 * y; rows.push([y, r], [y + 0.35, r * 0.985], [y + 0.362, r * 1.16], [y + 0.374, r * 1.02]) }
      b.lathe(s * 0.24, 0, 0, rows, (i, j) => tint(0xb79a55, (j % 4 > 1 ? 0.76 : 0.92) + 0.12 * wave(Math.floor(j / 4) * 3 + s + q) + 0.05 * wave(i)), WOOD, 9)
      b.pipe(curve([[s * 0.24, long - 0.1, 0], [s * 0.24, long + 0.14, -0.02], [s * 0.24, long + 0.2, -0.13], [s * 0.24, long + 0.1, -0.24], [s * 0.24, long + 0.02, -0.25]], 10), array(11, (i) => 0.017 - 0.0011 * i), iron, METAL, 7)
    }
    for (let i = 0; i < n; i++) {
      const y = 0.3 + ((long - 0.5) * i) / (n - 1), t = 0.016 * (wave(i * 3 + q) - 0.5), old = wave(i * 7 + q) > 0.86
      b.pipe([V(-0.31, y - t, -0.03), V(0, y - 0.006, -0.033), V(0.31, y + t, -0.03)], 0.0185, old ? 0x7a5530 : tint(0x9c7446, 0.86 + 0.26 * wave(i + q)), WOOD, 7)
      for (const s of [-1, 1]) for (const e of [-1, 1]) b.pipe(array(9, (k) => { const a = (k * TAU) / 8; return V(s * 0.24 + e * 0.02 + 0.03 * cos(a) * e, y + s * t + 0.034 * cos(a), -0.012 + 0.052 * sin(a)) }), 0.0062, tint(rope, 0.86 + 0.16 * wave(i + s)), CLOTH, 4)
    }
  })
  return finish(b, celMat, parent)
}
// The ram. It is the beam that struck the great bell of their own city: the
// bell went silent, nobody knew what else to do with it. 5.6 m, towards -Z,
// hung from ropes that twelve people hold. `prises` says where they stand.
export function belier(parent, celMat) {
  const b = new Batch(), L = 2.8, R = 0.235, bark = 0x7b5030
  b.place(0, 0, 0, [Math.PI / 2, 0, 0], () => {
    // Along +Y here, which is +Z outside: the striking end is at the bottom.
    b.lathe(0, 0, 0, array(29, (j) => { const y = mix(-L, L, j / 28), w = y < -L + 0.3 ? mix(0.9, 1, (y + L) / 0.3) : 1; return [y, R * w * (1 + 0.015 * sin(j * 1.7)), R * w * (1 + 0.015 * cos(j * 2.3))] }), (i, j) => tint(bark, 0.78 + 0.3 * wave(i * 5.3) + 0.08 * wave(j * 2.1 + i)), WOOD, 26)
    b.lathe(0, -L, 0, [[-0.035, 0.03], [-0.032, 0.12], [-0.018, 0.19], [0.0, 0.212]], (i, j) => tint(0xa8794a, 0.72 + 0.09 * j + 0.1 * wave(i)), WOOD, 26)
    for (const y of [-L + 0.24, -L + 0.62, 1.9]) b.lathe(0, y, 0, [[-0.05, R * 1.005], [-0.045, R * 1.045], [0.045, R * 1.045], [0.05, R * 1.005]], 0x8b6a3a, GOLD, 26)
    for (const y of [-L + 0.24, -L + 0.62]) for (let i = 0; i < 12; i++) b.ball(R * 1.05 * sin((i * TAU) / 12), y, R * 1.05 * cos((i * TAU) / 12), 0.014, 0.014, 0.014, 0x5c4630, METAL, 6)
  })
  // The thick straw rope of the bell tower, with its three tassels.
  for (let k = 0; k < 2; k++) b.pipe(array(41, (i) => { const a = (i * TAU) / 40; return V((R + 0.045) * sin(a) + 0.016 * cos(a * 14 + k * Math.PI) * sin(a), (R + 0.045) * cos(a) + 0.016 * cos(a * 14 + k * Math.PI) * cos(a), -1.62 + 0.026 * sin(a * 14 + k * Math.PI)) }), 0.034, tint(straw, 0.94 + 0.1 * k), CLOTH, 7)
  for (const a of [-0.55, 0, 0.55]) b.place(0.28 * sin(a), -0.28 * cos(a), -1.62, [0, 0, a * 0.3], () => b.lathe(0, 0, 0, [[-0.3, 0.052], [-0.28, 0.046], [-0.1, 0.03], [-0.07, 0.02], [0, 0.026]], (i) => tint(straw, 0.8 + 0.3 * wave(i * 3)), CLOTH, 12))
  const prises = []
  for (let i = 0; i < 6; i++) {
    const z = -1.95 + 0.78 * i
    // A sling under the beam, up to a wooden grip on each side.
    b.pipe(curve([[-0.58, 0.16, z], [-0.34, 0.02, z], [-0.2, -0.17, z], [0, -0.265, z], [0.2, -0.17, z], [0.34, 0.02, z], [0.58, 0.16, z]], 22), 0.016, tint(rope, 0.86 + 0.18 * wave(i)), CLOTH, 6)
    for (const s of [-1, 1]) {
      b.place(s * 0.585, 0.17, z, [Math.PI / 2, 0, 0], () => b.lathe(0, 0, 0, [[-0.1, 0.014], [-0.085, 0.021], [0.085, 0.021], [0.1, 0.014]], 0x5d3a21, WOOD, 8))
      prises.push({ x: s * 0.72, z, side: s })
    }
  }
  return Object.assign(finish(b, celMat, parent), { prises })
}
// A slab of the wall of names of Iwa: 1.1 by 1.8 m, engraved in columns.
export function dalles(parent, celMat, { lieux = ICI } = {}) {
  const b = new Batch()
  range(b, lieux, (q) => {
    const W = 1.08, H = 1.78 + 0.1 * wave(q * 3), D = 0.15, n = 7, base = [0x8f8a80, 0x857f78, 0x98917f][q % 3]
    const chip = (x, y) => 0.012 * wave(x * 31 + y * 17 + q)
    latte(b, array(n + 1, (j) => { const y = (H * j) / n, w = W / 2 - (j === n ? 0.04 : 0); return [V(-w + chip(1, j), y, D / 2), V(w - chip(2, j), y, D / 2), V(w - chip(3, j), y, -D / 2), V(-w + chip(4, j), y, -D / 2)] }), (i, j) => tint(base, 0.94 + 0.08 * wave(i * 3 + j * 5 + q)), STONE)
    // Names cut in the stone, on the side of the enemy. Some lines are fresh.
    for (let c = 0; c < 4; c++) {
      let y = H - 0.2
      const x = -0.36 + 0.24 * c
      for (let k = 0; y > 0.22 + 0.3 * wave(c + q * 3); k++) {
        const h = 0.05 + 0.03 * wave(k * 3.1 + c + q), fresh = wave(c * 7 + q * 5) > 0.7
        // Two syllables of chisel: bars, posts, slants, never twice the same.
        for (let s = 0; s < 4; s++) {
          const u = wave(k * 5.3 + s * 11.7 + c * 3.1 + q * 1.9), v = wave(k * 2.9 + s * 4.3 + c * 8.7 + q), turn = u < 0.4 ? 0 : u < 0.72 ? Math.PI / 2 : (v - 0.5) * 2
          b.place(x + 0.05 * (v - 0.5), y - h * (0.12 + 0.25 * s), -D / 2 - 0.001, [0, 0, turn], () => b.box(0, 0, 0, 0.026 + 0.05 * v, 0.0095, 0.003, fresh ? 0xd8d0be : 0x4d4842, 0, STONE))
        }
        y -= h + 0.05
      }
    }
    b.ball(-0.3 + 0.5 * wave(q), 0.02, 0.05, 0.3, 0.05, 0.14, 0x5f5344, STONE, 8)
  })
  return finish(b, celMat, parent)
}
// The great sail of the Aigrette, hoisted above the roofs so that people know
// who came. Mast 15 m at the origin; the sail faces -Z and swells that way.
export function grandeVoile(parent, celMat) {
  const b = new Batch(), W = 9.4, H = 10.6, Y = 3.6, NU = 32, NV = 40
  b.lathe(0, 0, 0.16, [[0, 0.19], [3, 0.185], [9, 0.15], [15, 0.085], [15.2, 0.12], [15.35, 0.02]], (i, j) => tint(0x8a6238, 0.84 + 0.2 * wave(i * 3) + 0.03 * j), WOOD, 16)
  for (let y = 1; y < 15; y += 1.7) b.lathe(0, y, 0.16, [[-0.06, 0.19 - 0.006 * y], [-0.05, 0.205 - 0.006 * y], [0.05, 0.205 - 0.006 * y], [0.06, 0.19 - 0.006 * y]], rope, CLOTH, 16)
  const bosse = (u, v) => 0.95 * sin(Math.PI * u) * sin(Math.PI * Math.min(1, v * 0.86 + 0.1)) ** 0.8 + 0.05 * sin(v * Math.PI * 14) * sin(Math.PI * u)
  const point = (u, v, d = 0) => V((u - 0.5) * W * (1 - 0.1 * v), Y + H * v - 0.24 * sin(Math.PI * u) * (1 - v), -bosse(u, v) - d)
  // The bird was painted with a broom, in one go: standing, one leg up.
  const traits = [
    [[-1.5, 5.1, 0.5], [-0.2, 5.6, 1.15]], [[-0.2, 5.6, 1.15], [0.7, 5.9, 0.75]], [[-2.7, 4.35, 0.08], [-1.5, 5.1, 0.5]],
    [[0.7, 5.9, 0.62], [1.35, 6.7, 0.3]], [[1.35, 6.7, 0.3], [1.05, 7.5, 0.24]], [[1.05, 7.5, 0.24], [0.75, 8.2, 0.23]], [[0.75, 8.2, 0.23], [1.15, 8.75, 0.3]], [[1.15, 8.75, 0.3], [1.5, 8.7, 0.16]],
    [[1.5, 8.7, 0.12], [2.85, 8.35, 0.02]], [[1.0, 8.95, 0.08], [-0.1, 8.75, 0.02]], [[1.0, 8.9, 0.07], [0.0, 8.45, 0.02]],
    [[0.05, 4.6, 0.13], [0.15, 2.9, 0.075]], [[0.15, 2.9, 0.075], [0.05, 1.2, 0.08]], [[0.05, 1.2, 0.08], [0.75, 1.02, 0.03]], [[0.05, 1.2, 0.08], [-0.5, 1.05, 0.03]],
    [[-0.35, 4.6, 0.12], [-0.95, 3.4, 0.07]], [[-0.95, 3.4, 0.07], [-0.2, 2.75, 0.06]],
  ]
  const paint = (i, j) => tint(0xf3ecdc, (i % 8 === 0 ? 0.88 : 0.95) + 0.06 * wave(Math.floor(i / 8) * 3 + Math.floor(j / 10) * 7) - (j < 2 ? 0.1 * wave(i * 1.7) : 0))
  const rows = array(NV + 1, (j) => array(NU + 1, (i) => point(i / NU, j / NV)))
  b.skin(rows.map((r) => [...r].reverse()), (i, j) => paint(NU - i, j), CLOTH, true, false)
  b.skin(rows.map((r) => r.map((p) => p.clone().add(V(0, 0, 0.012)))), (i, j) => tint(paint(i, j), 0.9), CLOTH, true, false)
  // One stroke: a ribbon of ink with round ends, laid on the swollen cloth. The
  // ink went through, paler, to the other side.
  for (const [q, [[ax, ay, ra], [bx, by, rb]]] of traits.entries()) {
    const long = Math.hypot(bx - ax, by - ay), ex = (bx - ax) / long, ey = (by - ay) / long, n = 8 + Math.ceil(long * 5)
    const bande = (d) => array(n + 1, (j) => {
      const s = mix(-ra, long + rb, 0.5 - 0.5 * cos((Math.PI * j) / n)), t = Math.min(1, Math.max(0, s / long)), hors = s < 0 ? -s / ra : s > long ? (s - long) / rb : 0, w = mix(ra, rb, t) * Math.sqrt(Math.max(0, 1 - hors * hors)) * (1 + 0.05 * sin(j * 2.7 + q))
      return array(7, (i) => { const k = (i / 3 - 1) * w, x = ax + ex * s - ey * k, y = ay + ey * s + ex * k; return point(x / W / (1 - 0.1 * (y / H)) + 0.5, y / H, d) })
    })
    const encre = (i, j) => tint(0x24405c, 0.86 + 0.24 * wave(i * 2.3 + q * 5) + 0.06 * wave(j))
    b.skin(bande(0.02 + 0.0015 * (q % 5)).map((r) => [...r].reverse()), encre, CLOTH, true, false)
    b.skin(bande(-0.024 - 0.0015 * (q % 5)), (i, j) => tint(0x8a9aa8, 0.9 + 0.1 * wave(i + j)), CLOTH, true, false)
  }
  // Yard, boom, battens, bolt ropes, and the sheets that hold it all.
  for (const [v, r] of [[1, 0.085], [0, 0.095]]) b.place(0, Y + H * v + (v ? 0.05 : -0.05), 0.03, [0, 0, Math.PI / 2], () => b.lathe(0, 0, 0, [[-W * 0.54, r * 0.6], [0, r], [W * 0.54, r * 0.6]], 0x7a5530, WOOD, 12))
  for (const v of [0.2, 0.4, 0.6, 0.8]) b.pipe(array(25, (i) => point(i / 24, v, 0.03)), 0.028, 0xb79a55, WOOD, 6)
  for (const u of [0, 1]) b.pipe(array(25, (j) => point(u, j / 24, 0.005)), 0.024, rope, CLOTH, 6)
  for (const s of [-1, 1]) { b.pipe([V(s * W * 0.52, Y - 0.05, 0.03), V(s * W * 0.6, 0.1, 2.2)], 0.022, rope, CLOTH, 6); b.pipe([V(0, 15, 0.16), V(s * 5.4, 0.1, 4.4)], 0.02, rope, CLOTH, 6) }
  return finish(b, celMat, parent)
}
