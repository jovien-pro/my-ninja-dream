import {
  V,
  PI,
  TAU,
  sin,
  cos,
  abs,
  min,
  max,
  mix,
  clamp,
  tint,
  array,
  WOOD,
  CLOTH,
  METAL,
  GOLD,
  LIGHT,
} from './geo.js'
import { sign } from './ink.js'

const sides = [-1, 1],
  brass = 0xdca54c,
  iron = 0x2b2a33,
  lacquer = 0x39211d,
  paper = 0xffecc8
// Single dark characters of the ink sheet, used as handwriting.
const glyphs = [5, 16, 20, 26, 29, 31, 32, 34, 35]

// Cushions take the opposite warmth of the rug they lie on.
export const against = (c) => (c >> 16 > (c & 255) ? 0x3f6a80 : 0xcf8a3f)

// Details draw from their own sequence. The shared one also places the
// furniture, so an extra leaf must never move a table.
export function dice(seed) {
  let s = Math.imul(Math.round(seed * 97) + 11, 0x9e3779b1) >>> 0
  return (a = 0, c = 1) => {
    s = (s + 0x6d2b79f5) >>> 0
    let t = Math.imul(s ^ (s >>> 15), s | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return a + ((c - a) * ((t ^ (t >>> 14)) >>> 0)) / 4294967296
  }
}

// Round a few key rows of a profile into a continuous curve.
export function curve(keys, per = 3) {
  const out = []
  for (let k = 0; k < keys.length - 1; k++) {
    const p = [-1, 0, 1, 2].map((o) => keys[clamp(k + o, 0, keys.length - 1)])
    for (let i = 0; i < per; i++) {
      const t = i / per
      out.push(
        p[1].map(
          (v, n) =>
            v +
            0.5 *
              t *
              (p[2][n] - p[0][n] + t * (2 * p[0][n] - 5 * v + 4 * p[2][n] - p[3][n] + t * (3 * (v - p[2][n]) + p[3][n] - p[0][n]))),
        ),
      )
    }
  }
  out.push(keys.at(-1))
  return out
}

// Height and radius of the thrown pots, for a height of one.
const pots = [
  [[0, 0.17], [0.05, 0.18], [0.36, 0.31], [0.6, 0.29], [0.76, 0.14], [0.92, 0.095], [1, 0.135]],
  [[0, 0.15], [0.05, 0.16], [0.26, 0.31], [0.5, 0.335], [0.74, 0.25], [0.87, 0.135], [0.94, 0.13], [1, 0.16]],
  [[0, 0.2], [0.05, 0.215], [0.24, 0.28], [0.42, 0.22], [0.62, 0.095], [0.86, 0.068], [1, 0.125]],
  [[0, 0.17], [0.05, 0.19], [0.23, 0.29], [0.42, 0.21], [0.52, 0.125], [0.67, 0.185], [0.82, 0.12], [0.93, 0.07], [1, 0.1]],
  [[0, 0.15], [0.05, 0.155], [0.34, 0.205], [0.66, 0.315], [0.81, 0.255], [0.9, 0.1], [0.95, 0.095], [1, 0.13]],
]

export function craft(b) {
  const ringAt = (x, y, z, a, e, r, k) =>
    array(4 * (k + 1), (n) => {
      const q = Math.floor(n / (k + 1)),
        t = ((q + (n % (k + 1)) / k) * PI) / 2
      const sx = q === 0 || q === 3 ? 1 : -1,
        sz = q < 2 ? 1 : -1
      return V(x + sx * (a - r) + r * cos(t), y, z + sz * (e - r) + r * sin(t))
    })
  function cap(row, sign, c, m) {
    const at = b.p.length / 3,
      n = V(0, sign, 0)
    for (const p of row) b.add(p, n, c, m)
    for (let i = 2; i < row.length; i++) b.idx.push(at, at + i - 1, at + i)
  }
  // A board with worn corners. Its sides stay flat, only the arrises are eased.
  function slab(x, y, z, w, h, d, c, { r = 0.03, lip = 0.012, k = 1, mat = WOOD } = {}) {
    const a = w / 2,
      e = d / 2,
      t = min(lip, h * 0.48, a * 0.8, e * 0.8),
      R = min(r, a * 0.98, e * 0.98)
    const rows = [
      [-h / 2, t],
      [t - h / 2, 0],
      [h / 2 - t, 0],
      [h / 2, t],
    ].map(([dy, s]) => ringAt(x, y + dy, z, a - s, e - s, max(R - s * 0.6, 0.002), k))
    b.skin(rows, c, mat)
    cap(rows[0], -1, c, mat)
    cap(rows[3], 1, c, mat)
  }
  // A squared limb through rows of [x, y, z, width, depth], for tapered and bowed legs.
  function limb(rows, c, mat = WOOD) {
    const loft = rows.map(([x, y, z, w, d = w]) => ringAt(x, y, z, w / 2, d / 2, min(w, d) * 0.2, 1))
    b.skin(loft, c, mat)
    cap(loft[0], -1, c, mat)
    cap(loft.at(-1), 1, c, mat)
  }
  // Turned pieces facing +Z. The back sits against a board and is left open.
  function boss(x, y, z, rows, c, mat = METAL, n = 14) {
    const loft = rows.map(([r, dz]) => array(n, (i) => V(x + r * sin((i * TAU) / n), y + r * cos((i * TAU) / n), z + dz)))
    b.skin(loft, c, mat)
    const at = b.p.length / 3,
      face = V(0, 0, 1),
      last = loft.length - 1
    for (const [i, p] of loft[last].entries()) b.add(p, face, typeof c === 'function' ? c(i, last) : c, mat)
    for (let i = 2; i < n; i++) b.idx.push(at, at + i - 1, at + i)
  }
  // An apron cut to a shallow cloud curve between two legs, facing +Z.
  function apron(x, top, z, w, drop, rise, c, t = 0.05) {
    const n = 10
    b.skin(
      array(n + 1, (i) => {
        const u = (i / n) * 2 - 1,
          X = x + (u * w) / 2,
          y = top - drop + rise * (1 - u ** 6)
        return [V(X, top, z), V(X, y, z), V(X, y, z - t)]
      }),
      c,
      WOOD,
      false,
      false,
    )
  }
  const sheet = (nu, nv, at, c, mat = CLOTH) =>
    b.skin(array(nv + 1, (j) => array(nu + 1, (i) => at(i / nu, j / nv, i, j))), c, mat, true, false)

  // Planked table with breadboard ends. Low ones stand on bowed legs, taller
  // ones on tapered legs tied by a pegged stretcher.
  function table(x, z, w, d, h, top, leg) {
    const low = h < 0.6,
      frame = tint(leg, 1.3),
      groove = tint(top, 0.52)
    const lx = w / 2 - 0.14,
      lz = d / 2 - 0.13
    slab(x, h - 0.043, z, w, 0.086, d, top, { r: 0.045, lip: 0.021, k: 2 })
    for (const i of sides) {
      const end = x + i * (w / 2 - min(0.17, w * 0.16))
      b.box(end, h, z, 0.009, 0.004, d - 0.05, groove, 0, WOOD)
      for (const j of sides) {
        const X = x + i * lx,
          Z = z + j * lz
        b.box((end + x + (i * w) / 2) / 2, h, z + j * d * 0.28, 0.055, 0.005, 0.03, groove, 0, WOOD)
        if (low)
          limb(
            [
              [X - i * 0.01, h - 0.075, Z - j * 0.01, 0.17],
              [X + i * 0.022, h * 0.66, Z + j * 0.022, 0.15],
              [X - i * 0.012, h * 0.3, Z - j * 0.012, 0.086],
              [X + i * 0.012, 0.045, Z + j * 0.012, 0.1],
              [X + i * 0.024, 0, Z + j * 0.024, 0.118],
            ],
            leg,
          )
        else
          limb(
            [
              [X, h - 0.075, Z, 0.128],
              [X, h - 0.24, Z, 0.122],
              [X + i * 0.014, 0.05, Z + j * 0.012, 0.086],
              [X + i * 0.014, 0, Z + j * 0.012, 0.094],
            ],
            leg,
          )
      }
      apron(x, h - 0.08, z + i * (lz + 0.035), 2 * lx - 0.1, low ? 0.13 : 0.16, 0.072, frame, i * 0.05)
      b.box(x + i * lx, h - 0.14, z, 0.05, 0.12, 2 * lz - 0.1, frame, 0, WOOD)
      if (low) continue
      b.box(x + i * (lx + 0.008), 0.2, z, 0.05, 0.07, 2 * lz, leg, 0, WOOD)
      b.box(x + i * (lx + 0.045), 0.2, z, 0.05, 0.035, 0.07, top, 0, WOOD)
    }
    if (!low) b.box(x, 0.2, z, 2 * lx + 0.12, 0.055, 0.06, leg, 0, WOOD)
  }
  // Frame-and-panel front facing +Z, each field raised inside its rails.
  function panels(x, y, z, w, h, n, c) {
    const cell = w / n
    b.box(x, y, z - 0.03, w, h, 0.04, tint(c, 0.62), 0, WOOD)
    for (const s of sides) b.box(x, y + s * (h / 2 - 0.035), z + 0.004, w, 0.07, 0.056, tint(c, 1.08), 0.01, WOOD)
    for (let i = 0; i <= n; i++)
      b.box(x - w / 2 + cell * i + (i ? (i === n ? -0.035 : 0) : 0.035), y, z, 0.07, h, 0.056, c, 0.01, WOOD)
    for (let i = 0; i < n; i++)
      b.place(x + cell * (i + 0.5) - w / 2, y, z - 0.004, [PI / 2, 0, 0], () =>
        slab(0, 0, 0, cell - 0.13, 0.03, h - 0.2, tint(c, 0.94), { r: 0.012, lip: 0.018 }),
      )
  }
  // Cast-iron kettle: hobnailed belly, seam under the shoulder, S-shaped
  // spout and a bamboo grip bound to the bail. The spout points to +X.
  const belly = curve([[0, 0.12], [0.035, 0.165], [0.095, 0.207], [0.155, 0.207], [0.212, 0.168], [0.236, 0.122]], 2)
  function kettle(x, y, z, scale) {
    b.place(
      x,
      y,
      z,
      0,
      () => {
        b.lathe(0, 0, 0, [...belly, [0.246, 0.122], [0.248, 0.108]], (_, j) => (j === 8 ? 0x3d3a42 : iron), METAL, 26, (p, a, j, i) => {
          const nail = j > 1 && j < 8 ? ((i + j) % 2 ? 1.022 : 0.99) : 1
          p.set(p.x * nail, p.y, p.z * nail)
        })
        b.pipe([V(0.15, 0.085, 0), V(0.225, 0.105, 0), V(0.265, 0.165, 0), V(0.292, 0.222, 0), V(0.335, 0.25, 0)], [0.07, 0.052, 0.034, 0.027, 0.029], iron, METAL, 9)
        b.lathe(0, 0.246, 0, [[0, 0.119], [0.012, 0.121], [0.024, 0.1], [0.036, 0.03], [0.05, 0.018], [0.062, 0.031], [0.076, 0.026], [0.082, 0.008]], brass, METAL, 16)
        const hoop = (a) => V(-0.178 * cos(a), 0.2 + 0.262 * sin(a) ** 0.82, 0)
        for (const s of sides) b.ball(s * 0.17, 0.205, 0, 0.026, 0.026, 0.026, iron, METAL, 8)
        b.pipe(array(11, (i) => hoop((PI * i) / 10)), 0.0115, iron, METAL, 5)
        b.pipe(array(7, (i) => hoop(PI * (0.29 + 0.07 * i))), [0.014, 0.022, 0.021, 0.023, 0.021, 0.022, 0.014], 0xa3763f, WOOD, 7)
      },
      scale,
    )
  }
  // Glazed bowl of tea on its lacquer saucer.
  function cup(x, y, z, s = 1) {
    b.place(
      x,
      y,
      z,
      0,
      () => {
        b.lathe(0, 0, 0, [[0, 0.09], [0.012, 0.135], [0.02, 0.142], [0.015, 0.128]], 0x5b2c1c, WOOD, 16)
        b.lathe(0, 0.015, 0, [[0, 0.052], [0.014, 0.05], [0.02, 0.072], [0.05, 0.095], [0.1, 0.104], [0.13, 0.106], [0.132, 0.097], [0.112, 0.093]], (_, j) => (j < 2 ? 0xa3764f : j > 4 ? 0x4c8580 : paper), 0, 18)
        b.place(0, 0.129, 0, [-PI / 2, 0, 0], () => boss(0, 0, 0, [[0.094, 0], [0.093, 0.001]], 0x79983c, 0, 16))
      },
      s,
    )
  }
  // Pot of brushes: bamboo handles, a brass collar and a loaded tip.
  function brushPot(x, y, z, heights, gap, size = 1) {
    b.place(
      x,
      y,
      z,
      0,
      () => {
        b.lathe(0, 0, 0, [[0, 0.072], [0.014, 0.081], [0.164, 0.08], [0.168, 0.087], [0.194, 0.086], [0.196, 0.072], [0.13, 0.068]], (_, j) => (j > 2 && j < 5 ? brass : j > 4 ? 0x15141c : 0x2f3550), 0, 18)
        for (const [i, h] of heights.entries()) {
          const n = i - (heights.length - 1) / 2,
            at = (t) => V(n * gap * t, 0.05 + (h - 0.05) * t, [0.034, -0.036, 0.018][i % 3] * t)
          b.pipe([at(0), at(0.93)], [0.011, 0.013], i % 3 === 1 ? 0x8a3b2a : 0xb57846, WOOD, 5)
          b.pipe([at(0.92), at(1)], [0.0155, 0.0165], brass, METAL, 6)
          b.pipe([at(1), at(1.05), at(1.13), at(1.25)], [0.017, 0.024, 0.017, 0.001], i % 3 === 1 ? 0xd9c4a2 : 0x232531, CLOTH, 7)
        }
      },
      size,
    )
  }

  // A stuffed seat: full in the middle, pinched at the four corners and
  // drawn in by a tuft of thread.
  function cushion(x, y, z, w, h, d, c, { trim = tint(c, 1.45), tuft = brass, n = 8, ears = true } = {}) {
    const lay = (u, v, up, drop = 0) => {
      const s = sin((u - 0.5) * PI),
        t = sin((v - 0.5) * PI)
      const full = ((1 - abs(s) ** 2.6) * (1 - abs(t) ** 2.6)) ** 0.52
      const dip = tuft ? 0.34 * Math.exp(-(s * s + t * t) * 16) : 0
      const crease = 0.05 * sin(13 * s * t) * (1 - full) * full
      return V(
        x + ((s * w) / 2) * (1 - 0.07 * (1 - t * t)),
        y - h * 0.16 + up * (up > 0 ? h * 0.66 : h * 0.34) * (full * (1 - dip) + crease) - drop,
        z + ((t * d) / 2) * (1 - 0.07 * (1 - s * s)),
      )
    }
    const fade = (i, j, m) => tint(c, 0.74 + 0.36 * min(1, (2.6 * min(i, j, m - i, m - j)) / m))
    sheet(n, n, (u, v) => lay(u, v, 1), (i, j) => fade(i, j, n))
    sheet(3, 3, (u, v) => lay(u, v, -1), tint(c, 0.7))
    const edge = [
      [0, 0, 1, 0],
      [1, 0, 0, 1],
      [1, 1, -1, 0],
      [0, 1, 0, -1],
    ].flatMap(([u, v, du, dv]) => array(n - 3, (i) => lay(u + (du * i) / (n - 3), v + (dv * i) / (n - 3), 1)))
    b.pipe([...edge, edge[0]], min(0.012, h * 0.055 + 0.002), trim, CLOTH, 4)
    if (ears)
      for (const s of sides)
        for (const t of sides) {
          const p = V(x + (s * w) / 2, y - h * 0.16, z + (t * d) / 2)
          b.pipe([p, p.clone().add(V(s * 0.02, -0.006, t * 0.02)), p.clone().add(V(s * 0.045, -0.028, t * 0.045))], [0.007, 0.015, 0.018], tuft ?? trim, CLOTH, 5)
        }
    if (!tuft) return
    const top = y - h * 0.16 + h * 0.66 * 0.66
    for (const a of [0.5, 2.6])
      b.pipe([V(x - 0.045 * cos(a), top + 0.004, z - 0.045 * sin(a)), V(x, top + 0.012, z), V(x + 0.045 * cos(a), top + 0.004, z + 0.045 * sin(a))], [0.004, 0.009, 0.004], tuft, CLOTH, 4)
  }

  // Bedding laid over a mattress. The quilt puffs between its rows of stitches
  // and falls over the sides in soft, uneven folds. Head at -Z.
  function quilt(x, top, z, w, d, drop, c, { trim = brass, motif = null, seed = 1, cells = [4, 5], swell = 0.05, wave = 0.022 } = {}) {
    const roll = dice(seed + x * 3 + z),
      p1 = roll(0, 6),
      p2 = roll(0, 6)
    const reach = w / 2 + drop,
      flat = w / 2 - 0.05
    const at = (s, v, lift = 0) => {
      const out = abs(s) * reach,
        side = Math.sign(s) || 1
      const foot = clamp((v - 0.94) / 0.06)
      const u = min(1, out / flat)
      const puff = (abs(sin(PI * cells[0] * (u * 0.5 + 0.5))) * abs(sin(PI * cells[1] * min(1, v / 0.96)))) ** 0.45 * clamp(v * 9, 0.25)
      // Quarter turn at the edge of the mattress, then a hanging skirt.
      const over = max(0, out - flat),
        bend = min(1, over / 0.09)
      const X = min(out, flat) + 0.06 * sin((bend * PI) / 2)
      const fall = over < 0.09 ? 0.055 * (1 - cos((bend * PI) / 2)) : 0.055 + over - 0.09
      // Folds only billow outwards, never into the mattress.
      const fold = wave * clamp(over / 0.12) * (0.9 + 0.65 * sin(v * 17 + p1 * side) + 0.35 * sin(v * 29 + p2))
      return V(
        x + side * (X + fold + 0.004) + 0.008 * sin(v * 6 + p1),
        top - swell * (1 - puff) * (1 - bend) - fall - foot * foot * 0.075 + 0.008 * sin(s * 3.1 + v * 5 + p2) + lift,
        z + d * (v - 0.5) + foot * 0.012,
      )
    }
    const across = [-1, -0.94, -0.87, ...array(13, (i) => mix(-0.8, 0.8, i / 12)), 0.87, 0.94, 1]
    const along = [0, 0.02, ...array(14, (j) => 0.065 + (j * 0.82) / 13), 0.905, 0.91, 0.945, 0.95, 0.98, 1]
    b.skin(
      along.map((v) => across.map((s) => at(s, v))),
      (i, j) => {
        const v = along[j]
        if (trim && v > 0.907 && v < 0.947) return trim
        const s = abs(across[i]) * reach
        return tint(c, s > flat + 0.05 ? 0.78 : 0.94 + 0.09 * sin(i * 2.6 + j * 1.9))
      },
      CLOTH,
      true,
      false,
    )
    if (!motif) return
    // Printed blossoms lie on the cloth between the stitches.
    for (let i = 0; i < 6; i++)
      for (let j = 0; j < 4; j++) {
        const s = ((j - 1.5) / 4 + (i % 2 ? 0.07 : -0.07)) * 1.42 * (flat / reach) * 1.1,
          v = 0.12 + i * 0.137
        const r = 0.05 + 0.014 * ((i * 5 + j * 3) % 3)
        for (let k = 0; k < 5; k++) {
          const a = (k * TAU) / 5 + i + j
          const q = (t, e) => at(s + (e * sin(t)) / reach, v + (e * cos(t)) / d, 0.006)
          b.face(q(a, r * 0.16), q(a + 0.5, r * 0.72), q(a, r), q(a - 0.5, r * 0.72), motif, CLOTH)
        }
      }
  }

  // The turned-back end of a sheet, with a rounded lip.
  function turndown(x, top, z, w, d, fall, c) {
    const flat = w / 2 - 0.02
    sheet(
      14,
      5,
      (u, v) => {
        const s = u * 2 - 1,
          out = abs(s) * (flat + fall),
          over = clamp((out - flat) / fall)
        return V(
          x + Math.sign(s) * (min(out, flat) + 0.035 * sin((over * PI) / 2) + 0.01 * over * sin(v * 9)),
          top - fall * over ** 1.4 - 0.05 * (v > 0.99 || v < 0.01) + 0.007 * sin(s * 11 + v * 3) * (1 - over),
          z + d * (v - 0.5),
        )
      },
      (i, j) => tint(c, j === 4 ? 0.9 : j % 2 ? 1 : 0.96),
    )
  }

  // A folded length of cloth. The fold is a full round at the front and the
  // layers show at both ends.
  function folded(x, y, z, w, h, d, c) {
    const r = h / 2,
      front = z + d / 2 - r
    const edge = [V(0, y + h, z - d / 2), V(0, y + h, z), ...array(5, (i) => V(0, y + r + r * cos((i * PI) / 4), front + r * sin((i * PI) / 4))), V(0, y, z), V(0, y, z - d / 2)]
    const row = (e) => edge.map((p) => V(x + e, p.y + (abs(e) > w * 0.49 ? (p.y > y + r ? -0.007 : 0.007) : 0), p.z))
    b.skin([-0.5, -0.475, 0.475, 0.5].map((e) => row(e * w)), (i) => tint(c, 0.78 + 0.22 * clamp((edge[i].y - y) / h)), CLOTH)
    for (const s of sides) {
      const X = x + (s * w) / 2,
        at = b.p.length / 3
      for (const p of row((s * w) / 2)) b.add(p, V(s, 0, 0), tint(c, 0.72), CLOTH)
      for (let i = 2; i < edge.length; i++) b.idx.push(at, at + i - 1, at + i)
      for (const v of [0.3, 0.52, 0.74]) b.face(V(X + s * 0.002, y + h * v, z - d / 2), V(X + s * 0.002, y + h * v, front), V(X + s * 0.002, y + h * (v + 0.05), front), V(X + s * 0.002, y + h * (v + 0.05), z - d / 2), tint(c, 0.4), CLOTH)
    }
  }

  // Drawer and door furniture, facing +Z: round plate, studs and a drop handle.
  function pull(x, y, z, s = 1, plate = iron, metal = brass) {
    boss(x, y, z, [[0.066 * s, 0], [0.055 * s, 0.011]], plate, METAL, 10)
    for (const t of sides) b.box(x + t * 0.05 * s, y + 0.008 * s, z + 0.017, 0.022 * s, 0.022 * s, 0.03, metal, 0, METAL)
    b.pipe(
      [-1, -0.88, 0, 0.88, 1].map((u, i) => V(x + u * 0.052 * s, y + [0.004, -0.036, -0.058, -0.036, 0.004][i] * s, z + 0.03)),
      0.009 * s,
      metal,
      METAL,
      4,
    )
  }
  // Iron corner straps nailed on a chest or a cupboard.
  function strap(x, y, z, sx, sy, s = 0.13) {
    b.box(x - (sx * s) / 2, y, z, s, 0.036, 0.012, iron, 0, METAL)
    b.box(x, y - (sy * s) / 2, z, 0.036, s, 0.012, iron, 0, METAL)
    b.box(x - sx * s * 0.9, y, z + 0.004, 0.02, 0.02, 0.012, brass, 0, METAL)
    b.box(x, y - sy * s * 0.9, z + 0.004, 0.02, 0.02, 0.012, brass, 0, METAL)
  }

  // A thrown and glazed pot. The glaze stops short of the foot in runs.
  function jar(x, y, z, size, glaze, { shape = 0, n = 18, clay = 0xa8744f, tone = tint(glaze, 0.7), per = 2 } = {}) {
    const keys = pots[shape % pots.length],
      wall = curve(keys, per),
      roll = dice(x * 7 + y * 5 + z + shape),
      lean = roll(0, TAU)
    const wide = (h) => {
      const k = max(1, wall.findIndex((p) => p[0] >= h)),
        [p, q] = [wall[k - 1], wall[k]]
      return mix(p[1], q[1], (h - p[0]) / (q[0] - p[0]))
    }
    const run = (a) => 0.15 + 0.035 * sin(a * 3 + lean) + 0.03 * max(0, sin(a * 5 + 2 * lean)),
      mouth = keys.at(-1)[1]
    const rows = [...wall.filter((p) => p[0] < 0.1), [0.15, 0], [0.15, 0], [0.2, 0], ...wall.filter((p) => p[0] > 0.28), [0.985, mouth - 0.035], [0.9, keys.at(-2)[1] * 0.72]]
    const edge = rows.findIndex((p) => p[1] === 0),
      last = rows.length
    b.place(x, y, z, lean, () =>
      b.lathe(
        0,
        0,
        0,
        rows,
        (i, j) => {
          if (j <= edge) return tint(clay, j ? 1 : 0.7)
          if (j >= last - 1) return 0x2a2226
          if (j === edge + 1 || rows[j][0] > 0.95) return tone
          return tint(glaze, 0.93 + 0.12 * rows[j][0] + 0.05 * sin(i * 1.4 + j + lean))
        },
        0,
        n,
        (p, a, j) => {
          // Two rows meet on the edge of the glaze, which keeps its line crisp.
          if (j < edge || j > edge + 2) return
          const h = run(a) + (j === edge + 2 ? 0.045 : 0),
            r = wide(h) + (j > edge ? 0.006 : 0)
          p.set(r * sin(a), h, r * cos(a))
        },
      ),
      size,
    )
  }

  // One open blossom around a direction, petals cupped towards the light.
  function bloom(at, axis, r, c, { petals = 5, heart = 0xf2b43c, cup = 0.35 } = {}) {
    const up = axis.clone().normalize(),
      u = V(0.31, 0.2, 0.93).cross(up).normalize(),
      v = up.clone().cross(u)
    const out = (a, e, h) => at.clone().addScaledVector(u, sin(a) * e).addScaledVector(v, cos(a) * e).addScaledVector(up, h)
    const half = (PI / petals) * 0.96
    for (let i = 0; i < petals; i++) {
      const a = (i * TAU) / petals,
        root = out(a, r * 0.08, 0),
        tip = out(a, r * 0.94, r * cup)
      const ridge = out(a, r * 0.6, r * cup * 0.42)
      for (const s of sides) {
        const e = out(a + s * half * 0.86, r * 0.68, r * cup * 0.8),
          f = out(a + s * half * 0.42, r, r * cup * 1.08)
        b.tri(root, ridge, e, tint(c, s > 0 ? 0.92 : 1), CLOTH)
        b.face(ridge, e, f, tip, tint(c, s > 0 ? 1.03 : 1.1), CLOTH)
      }
    }
    b.ball(at.x + up.x * r * 0.1, at.y + up.y * r * 0.1, at.z + up.z * r * 0.1, r * 0.2, r * 0.2, r * 0.2, heart, 0, 6)
  }

  // A leaf folded along its midrib and bending under its own weight.
  function blade(root, turn, length, width, rise, bend, c, n = 3) {
    const rows = []
    let x = 0,
      y = 0,
      a = rise
    for (let j = 0; j <= n; j++) {
      const t = j / n,
        half = (width / 2) * (j === n ? 0.02 : sin(PI * (0.16 + 0.78 * t)) ** 0.8)
      const at = (s) => V(root.x + sin(turn) * x + cos(turn) * s * half, root.y + y + abs(s) * half * 0.3, root.z + cos(turn) * x - sin(turn) * s * half)
      rows.push([at(-1), at(0), at(1)])
      a -= bend / n
      x += (cos(a) * length) / n
      y += (sin(a) * length) / n
    }
    b.skin(rows, (i, j) => tint(c, i === 1 ? 1.22 : 0.86 + 0.1 * j), 0, true, false)
  }

  // Cut stems in a jar. The caller sets where each one ends.
  function posy(ends, mouth, seed, colors) {
    const roll = dice(seed),
      woody = roll() < 0.5
    for (const [i, end] of ends.entries()) {
      const mid = V(mix(mouth.x, end.x, 0.4), mix(mouth.y, end.y, 0.56), mix(mouth.z, end.z, 0.45))
      const elbow = V(mix(mid.x, end.x, 0.55) + roll(-0.05, 0.05), mix(mid.y, end.y, 0.5) + roll(0, 0.05), mix(mid.z, end.z, 0.5))
      b.pipe([mouth, mid, elbow, end], woody ? [0.028, 0.021, 0.015, 0.008] : [0.017, 0.015, 0.012, 0.01], woody ? 0x4d3227 : 0x55763a, woody ? WOOD : 0, 5)
      const c = colors[i % colors.length],
        facing = V(end.x - mouth.x, 0.55, 0.5 + end.z)
      if (woody) {
        bloom(end, facing, 0.125, c)
        for (let k = 0; k < 2; k++) {
          const p = (k ? mid : elbow).clone().lerp(k ? elbow : end, roll(0.2, 0.8)),
            s = roll() < 0.5 ? -1 : 1
          const twig = p.clone().add(V(s * roll(0.06, 0.13), roll(0.03, 0.11), roll(-0.04, 0.1)))
          b.pipe([p, twig], [0.01, 0.005], 0x4d3227, WOOD, 4)
          bloom(twig, V(s, 0.4, 0.8), roll(0.075, 0.105), c)
        }
      } else {
        bloom(end, facing, 0.165, c, { petals: 8, cup: 0.24, heart: 0xd98a2c })
        for (let k = 0; k < 2; k++) blade(mouth.clone().lerp(mid, 0.45 + 0.5 * k), roll(0, TAU), roll(0.24, 0.38), 0.085, 0.9, 1.3, k ? 0x6f9440 : 0x4a7439)
      }
    }
  }

  // Upright book with its spine towards +Z: rounded back, raised bands, a
  // title label, and pages just below the boards.
  function book(x, y, z, t, h, d, c, { label = paper, band = brass, tilt = 0 } = {}) {
    b.place(x, y, z, [0, 0, tilt], () => {
      const a = t / 2 - 0.003
      const back = [V(-a, 0, -0.014), V(-a * 0.55, 0, 0), V(a * 0.55, 0, 0), V(a, 0, -0.014)]
      const level = [0, 0.09, 0.125, 0.8, 0.835, 1]
      b.skin(
        level.map((e) => back.map((p) => V(p.x, e * h, p.z))),
        (i, j) => (j === 1 || j === 3 ? band : tint(c, i === 1 ? 1.06 : 0.82)),
        CLOTH,
        false,
        false,
      )
      for (const s of sides) b.face(V(s * a, 0, -0.014), V(s * a, 0, -d), V(s * a, h, -d), V(s * a, h, -0.014), tint(c, 0.72), CLOTH)
      b.face(V(-a, h, -0.014), V(a, h, -0.014), V(a, h, -d), V(-a, h, -d), tint(c, 0.62), CLOTH)
      b.face(V(-a * 0.7, h + 0.002, -0.022), V(a * 0.7, h + 0.002, -0.022), V(a * 0.7, h + 0.002, -d), V(-a * 0.7, h + 0.002, -d), paper, 0)
      if (label) b.face(V(-a * 0.5, h * 0.5, 0.003), V(a * 0.5, h * 0.5, 0.003), V(a * 0.5, h * 0.75, 0.003), V(-a * 0.5, h * 0.75, 0.003), label, 0)
    })
  }
  // The same book lying flat, spine to +Z, with a thread-sewn edge.
  function volume(x, y, z, w, h, d, c, { sewn = false } = {}) {
    b.box(x, y + h / 2, z - 0.006, w - 0.026, h - 0.018, d - 0.028, paper)
    b.box(x, y + h * 0.42, z - 0.006, w - 0.024, 0.004, d - 0.026, 0xc9ab7c)
    b.box(x, y + 0.006, z, w, 0.012, d, c, 0, CLOTH)
    // Only the book on top of a pile shows its rounded corners.
    if (sewn) slab(x, y + h - 0.006, z, w, 0.013, d, c, { r: 0.012, lip: 0.004, mat: CLOTH })
    else b.box(x, y + h - 0.006, z, w, 0.013, d, c, 0, CLOTH)
    b.skin(
      [-0.5, 0.5].map((u) => array(4, (i) => V(x + u * w, y + 0.006 + ((h - 0.012) * i) / 3, z + d / 2 - 0.012 + 0.016 * sin((i * PI) / 3)))),
      tint(c, 0.86),
      CLOTH,
      true,
      false,
    )
    const mark = (X, Z, u, v, m) => b.face(V(X - u / 2, y + h + 0.003, Z - v / 2), V(X + u / 2, y + h + 0.003, Z - v / 2), V(X + u / 2, y + h + 0.003, Z + v / 2), V(X - u / 2, y + h + 0.003, Z + v / 2), m)
    b.face(V(x - w * 0.34, y + h * 0.25, z + d / 2 + 0.004), V(x - w * 0.14, y + h * 0.25, z + d / 2 + 0.004), V(x - w * 0.14, y + h * 0.75, z + d / 2 + 0.004), V(x - w * 0.34, y + h * 0.75, z + d / 2 + 0.004), brass)
    if (!sewn) return
    mark(x, z + d / 2 - 0.045, w * 0.98, 0.005, paper)
    for (let i = 0; i < 5; i++) mark(x + w * (i / 4 - 0.5) * 0.92, z + d / 2 - 0.022, 0.005, 0.045, paper)
    mark(x + w * 0.3, z - d * 0.16, w * 0.16, d * 0.44, paper)
  }
  // Rolled manuscript along Z with its silk wrapper, tie and turned knob.
  function roll(x, y, z, length, r, c) {
    const n = r > 0.08 ? 14 : 10
    b.place(x, y, z, [PI / 2, 0, 0], () => {
      b.lathe(
        0,
        0,
        0,
        [
          [-length, r * 0.96],
          [-0.006, r],
          [0, r * 0.93],
          [-0.008, r * 0.66],
          [0.004, r * 0.34],
          [0.044, r * 0.36],
          [0.056, r * 0.14],
        ],
        (_, j) => (j < 2 ? c : j < 4 ? (j % 2 ? 0xd9b98a : paper) : lacquer),
        CLOTH,
        n,
      )
      const tie = (h) => array(n, (i) => V(r * 1.03 * sin((i * TAU) / n), h, r * 1.03 * cos((i * TAU) / n)))
      b.skin([tie(-length * 0.36 - 0.012), tie(-length * 0.36 + 0.012)], brass, CLOTH)
    })
  }

  // One column of brush writing on a flat sheet, read from the far edge down.
  function script(x, y, z, n, size, first) {
    b.place(x, y, z, [-PI / 2, 0, 0], () => {
      for (let k = 0; k < n; k++) sign(b, 0, -size * (k + 0.5), 0, size * 1.05, size, glyphs[(first + k * 4) % glyphs.length])
    })
  }

  // A sheet lifting at its corners, brushed in columns from right to left.
  function letter(x, y, z, turn, lines, w = 0.31, d = 0.395) {
    b.place(x, y, z, turn, () => {
      const lift = (u, v) => 0.004 + 0.044 * max(0, abs(u) + abs(v) - 1.2) ** 2 * (u * v < 0 ? 1 : 0.4)
      sheet(4, 4, (u, v) => V((u - 0.5) * w, lift(u * 2 - 1, v * 2 - 1), (v - 0.5) * d), paper, 0)
      lines.forEach((h, i) => script(w * 0.33 - (i * w * 0.7) / max(1, lines.length - 1), 0.01, -d * 0.37, Math.round(h / 0.042), 0.041, i * 5))
      b.box(-w * 0.35, 0.009, d * 0.35, w * 0.13, 0.003, w * 0.13, 0xc23623)
    })
  }

  // Bamboo hoops hold the paper out. It sags inwards between each of them.
  function lantern(x, y, z, r, color, tassel = null) {
    const rows = [],
      hoops = 8
    const wide = (t) => r * (1 - 0.4 * abs(t) ** 3.4)
    for (let i = 0; i <= hoops; i++) {
      const t = (i / hoops) * 2 - 1
      if (i) rows.push([(t - 1 / hoops) * 1.28 * r, wide(t - 1 / hoops) * 0.965, 1])
      rows.push([(t * 1.28 - 0.026) * r, wide(t), 0], [(t * 1.28 + 0.026) * r, wide(t), 0])
    }
    b.lathe(x, y, z, rows.map(([h, e]) => [h, e]), (_, j) => (rows[j][2] ? color : tint(color, 0.62)), LIGHT, 18)
    for (const s of sides) {
      const e = [
        [1.25, 0.67],
        [1.27, 0.71],
        [1.36, 0.71],
        [1.42, 0.6],
      ].map(([h, w]) => [h * r * s, w * r])
      b.lathe(x, y, z, s > 0 ? e : e.reverse(), (_, j) => ((s > 0 ? j === 1 : j === 2) ? brass : lacquer), WOOD, 16)
    }
    if (tassel === null) return
    const foot = y - 1.42 * r
    b.pipe([V(x, foot, z), V(x, foot - 0.2 * r, z)], 0.007, brass, CLOTH, 4)
    b.ball(x, foot - 0.27 * r, z, 0.09 * r, 0.1 * r, 0.09 * r, brass, GOLD, 8)
    b.lathe(x, foot - 0.95 * r, z, [[0, 0.17 * r], [0.3 * r, 0.12 * r], [0.6 * r, 0.05 * r]], tassel, CLOTH, 10, (p, a) => (p.y += 0.03 * r * sin(a * 5)))
  }

  // House plants in a glazed pot on its saucer, for a size of one.
  // Three habits: arching palm, broad aspidistra, tufted canes. Leaves stay
  // within half a metre of the stem, as pots stand close to the walls.
  function foliage(kind, stems, glaze) {
    b.lathe(0, 0, 0, [[0, 0.13], [0.024, 0.158], [0.018, 0.13]], tint(glaze, 0.72), 0, 16)
    b.lathe(
      0,
      0.018,
      0,
      [[0, 0.093], [0.02, 0.106], [0.09, 0.143], [0.176, 0.153], [0.184, 0.167], [0.206, 0.167], [0.192, 0.146]],
      (_, j) => (j > 5 ? 0x33231d : j > 3 ? tint(glaze, 1.25) : j === 0 ? 0x8a5a41 : glaze),
      0,
      16,
    )
    for (const [i, { h, lean, leaves }] of stems.entries()) {
      const a = i * 2.399
      if (kind === 1) {
        // Two leaves from each crown, straight out of the soil.
        for (const k of [0, 1]) {
          const turn = a + k * 1.3,
            H = h * (k ? 0.72 : 1),
            out = 0.03 + (lean + 0.05 * k) * 0.22
          const root = V(0.05 * sin(turn), 0.2, 0.05 * cos(turn)),
            neck = V(root.x + sin(turn) * out, 0.22 + H * 0.3, root.z + cos(turn) * out)
          b.pipe([root, neck], [0.012, 0.008], 0x5d7a35, 0, 4)
          blade(neck, turn, H * 0.8, 0.13 + 0.03 * k, 1.5 - lean * 0.6, 0.6 + lean * 0.8, leaves[k].c, 4)
        }
        continue
      }
      if (kind === 2 && i > 4) break
      const reach = kind === 2 ? lean * 0.75 : lean * 0.8 + 0.09,
        top = kind === 2 ? h * 0.9 : h * 1.06
      const at = (t) => V(sin(a) * (0.03 + reach * t ** 1.7), 0.2 + top * (t - (kind === 2 ? 0 : 0.17 * t ** 3)), cos(a) * (0.03 + reach * t ** 1.7))
      b.pipe([0, 0.4, 0.75, 1].map(at), kind === 2 ? [0.017, 0.016, 0.014, 0.01] : [0.014, 0.011, 0.008, 0.004], kind === 2 ? 0x8b8a45 : 0x5b7134, 0, 5)
      for (let k = 0; k < (kind === 2 ? 12 : 9); k++) {
        const { c, turn, rise } = leaves[k % 6]
        if (kind === 2) blade(at(0.7 + 0.027 * k), a + k * 2.4 + turn * 0.1, 0.27 - 0.007 * k, 0.045, 0.54 + 0.06 * k + 0.14 * rise, 1.6, c)
        else blade(at(0.42 + 0.0725 * k), k === 8 ? a : a + (k % 2 ? 1 : -1) * (1.2 - 0.07 * k) + turn * 0.05, 0.235 - 0.009 * k, 0.05, 0.45 + 0.22 * rise, 1.15, c, 2)
      }
    }
  }

  return { table, panels, kettle, cup, brushPot, slab, limb, boss, apron, sheet, cushion, quilt, turndown, folded, pull, strap, jar, bloom, blade, posy, book, volume, roll, script, letter, lantern, foliage }
}
