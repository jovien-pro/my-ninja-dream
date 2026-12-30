import { sin, cos, TAU, PI, mix, step, abs, array, blend, add, track } from './moule.js'
import { CLOTH, LEATHER } from './matiere.js'
import { BONE, drape, cord, ribbon } from './corps.js'
import { only } from './vestiaire.js'

const ivory = 0xfff3d9,
  lacquer = 0xbc2426,
  wine = 0x791827,
  gold = 0xe6b551,
  night = 0x171b30

// A curved metal plate over a fitted fabric band. All coordinates in this
// section are relative to the chin and get the same transform as the hair.
export function headband(m, comb, grade, deep) {
  const count = m.many(48, 22)
  m.grid(
    7,
    count,
    (i, j) => {
      const a = (TAU * i) / count,
        t = j / 6
      const p = comb.ring(a, 124 + 47 * t - 20 * (1 - cos(a)), 13 + 2 * sin(PI * t))
      return { p, c: j === 0 || j === 6 ? deep : night, kind: CLOTH }
    },
    { loop: true },
  )
  const width = m.many(26, 12)
  m.grid(7, width, (i, j) => {
    const u = i / (width - 1),
      a = mix(-0.83, 0.83, u),
      x = abs(2 * u - 1),
      t = j / 6
    const h = 125 + (40 - 8 * step(0.82, 1, x)) * t + 2 * step(0.82, 1, x) - 8 * x * x
    const p = comb.ring(a, h, 19 + 3 * sin(PI * t))
    return { p, c: j === 0 || j === 6 ? 0x4b5065 : grade === 3 ? 0xe8c885 : 0xbbc5d3, kind: LEATHER, uv: [0.5 + 0.285 * (u - 0.5), 0.108 * (1 - t)] }
  })
}

// The red crown is a stack of flared elliptical rings. The brim lifts in
// front, leaving the eyes clear even when the head tilts down.
export function kasa(m) {
  const n = m.many(72, 40)
  const rings = [
    [2, 2, 272, gold],
    [40, 42, 272, gold],
    [44, 46, 268, wine],
    [64, 67, 259, lacquer],
    [105, 108, 234, 0xe03c28],
    [145, 148, 198, lacquer],
    [192, 188, 153, 0xac1d26],
    [203, 196, 147, wine],
    [205, 198, 144, gold],
    [205, 198, 139, gold],
    [202, 195, 135, wine],
    [196, 191, 134, ivory],
    [180, 176, 139, ivory],
    [120, 120, 165, 0xa15a3a],
    [77, 78, 185, night],
  ]
  const at = (a, rx, rz, y) => [sin(a) * rx, y - 9 + cos(a) * (0.037 * rz) + (4 * cos(2 * a) * rx) / 205, cos(a) * rz - 6]
  m.grid(
    rings.length,
    n,
    (i, j) => {
      const [rx, rz, y, color] = rings[j],
        a = (i / n) * TAU
      return { p: at(a, rx, rz, y), c: color, kind: CLOTH, shade: 0.93 + 0.07 * cos(12 * a) }
    },
    { loop: true },
  )
  if (m.fine > 0.5)
    for (let i = 1; i < 12; i++) {
      const a = (i / 12) * TAU
      cord(
        m,
        rings.slice(2, 8).map(([x, z, y]) => at(a, x, z, y + 1)),
        1.45,
        { c: i % 3 === 0 ? gold : 0x9c2025, n: 10, sides: 4 },
      )
    }
  // An ivory cartouche spans the crown. The stroke order is in insignes.js.
  const shape = track([
    [0, 60, 74, 269],
    [0.35, 72, 131, 227],
    [1, 84, 196, 146],
  ])
  const cols = m.many(24, 12),
    rows = m.many(18, 9)
  const badge = (u, t) => {
    const [w, r, h] = shape(t),
      a = ((u - 0.5) * 2 * w) / r
    return at(a, r, r, h + 5)
  }
  m.grid(rows, cols, (i, j) => {
    const u = i / (cols - 1),
      t = j / (rows - 1)
    return { p: badge(u, t), c: ivory, kind: CLOTH, uv: [0.162 + (u - 0.5) * 0.24, 0.747 + (t - 0.5) * 0.32] }
  })
  for (const u of [0, 1])
    cord(
      m,
      array(9, (i) => badge(u, i / 8)),
      2.65,
      { c: gold, n: 14, sides: 5 },
    )
  // Pleated side curtains. The lower ends ease towards the chest as the
  // head turns, using the same fall weight as a long lock of hair.
  for (const s of [-1, 1]) {
    const rows = m.many(16, 7),
      cols = m.many(19, 9)
    m.grid(rows, cols, (i, j) => {
      const u = i / (cols - 1),
        t = j / (rows - 1),
        a = s * mix(0.81 + 0.12 * t, 2.52, u)
      const r = 132 + 14 * t + 6 * cos(6 * PI * u + t * 2) + 7 * t * sin(PI * u)
      const h = mix(158, 1 + 31 * u + 9 * cos(u * TAU), t)
      return {
        p: [sin(a) * r, h, cos(a) * r - 11 - 17 * t],
        c: j === rows - 2 ? gold : j === rows - 1 ? wine : ivory,
        kind: CLOTH,
        more: [0.08 * t * t, 0.89 + 0.1 * cos(6 * PI * u + t * 2), 0.73 * t * t, 0],
      }
    })
  }
}

// An open mantle. The front follows the upper arms only over the shoulder.
// The back follows the waist and the two skirt joints, keeping the sleeves
// outside the cloth and letting the player see the hands during a seal.
export function mantle(m, B, accent) {
  const shape = track([
    [0, 1440, 82, 84, 66, 0.68],
    [0.045, 1423, 163, 110, 95, 0.7],
    [0.105, 1380, B.armX + 68, 132, 116, 0.71],
    [0.155, 1318, B.armX + 63, 161, 96, 1.05],
    [0.26, 1200, 235, 195, 28, 1.86],
    [0.4, 1045, 249, 199, 4, 1.84],
    [0.62, 816, 274, 225, 5, 1.88],
    [0.88, 496, 302, 265, 14, 1.98],
    [1, 337, 345, 307, 15, 1.93],
  ])
  const at = (u, t) => {
    const [y, w, d, z, a] = shape(t),
      h = mix(a, TAU - a, u),
      k = cos(h)
    const fold = (3 + 13 * t) * sin(11 * h + 8 * t) * (0.35 + 0.65 * step(0, 0.68, abs(sin(h))))
    return [
      (w + fold) * sin(h),
      y + step(0.72, 1, t) * (36 * sin(h) ** 2 + 11 * sin(8 * h)) + 18 * sin(h) ** 2 * step(0.22, 0, t),
      -12 + (k > 0 ? z : d + fold) * k - 38 * step(0.25, 0.42, t),
    ]
  }
  const bone = (p, u, t) => {
    const arm = 0.7 * step(119, 208, abs(p[0])) * step(0.28, 0.11, t),
      bend = step(0.16, 0.33, t),
      fly = step(0.39, 0.75, t),
      side = step(-65, 65, p[0])
    if (arm > 0)
      return [
        [BONE.chest, (1 - arm) * (1 - bend)],
        [BONE[p[0] > 0 ? 'armL' : 'armR'], arm],
        [BONE.waist, bend * (1 - arm)],
      ]
    return [
      [BONE.chest, 1 - bend],
      [BONE.waist, bend * (1 - fly)],
      [BONE.skirtBL, bend * fly * side],
      [BONE.skirtBR, bend * fly * (1 - side)],
    ]
  }
  drape(m, {
    rows: 44,
    cols: 62,
    at,
    core: true,
    paint: () => ivory,
    lining: wine,
    trim: gold,
    keep: true,
    thick: 5,
    bone,
    // A broad cloth catches the same wind as the scarf. Taper both the
    // front corners and the shoulder seam to zero motion.
    trail: (u, t) => step(0.19, 1, t) * (0.66 + 0.26 * sin(PI * u) + 0.08 * cos(6 * PI * u)),
    uv: (u, t) => [0.34 + 0.64 * u, 0.55 + 0.435 * t],
    shade: (u, t) => 0.956 + 0.035 * cos(22 * PI * u + 3 * t) + 0.009 * sin(6 * PI * u),
  })
  // High rolled collar of crimson silk with a light shell.
  const rim = (u, t) => {
    const h = mix(0.72 + 0.18 * t, TAU - 0.72 - 0.18 * t, u)
    const r = 103 + 50 * t + 8 * sin(PI * t)
    return [sin(h) * r, 1385 - 42 * cos(h) + t * (95 - 6 * cos(h)), -25 + cos(h) * (r + 14)]
  }
  drape(m, { rows: 11, cols: 50, at: rim, core: true, bone: only('chest'), paint: () => ivory, lining: lacquer, trim: gold, thick: 6, keep: true })
  cord(
    m,
    array(33, (i) => rim(i / 32, 1)),
    4,
    { n: 56, c: gold, sides: 6, bone: only('chest') },
  )
  // Loops are fitted to the chest rather than stretched through the lapels.
  for (const [y, r, c] of [
    [1276, 6, gold],
    [1249, 4.2, ivory],
  ]) {
    const chain = array(17, (i) => {
      const x = i / 8 - 1
      return B.at(x * 1.03, mix(y, 1361, x * x), 34 + 4 * x * x)
    })
    cord(m, chain, r, { c, n: 42, sides: 7, twist: 30, bone: B.torsoBone })
  }
  for (const s of [-1, 1]) {
    const A = B.at(s * 1.03, 1361, 42)
    // Let the white front edge run down from the collar into the brooch.
    ribbon(m, [rim(s > 0 ? 0 : 1, 0.45), add(A, [s * 2, 16, -14]), add(A, [s * 6, 1, 1])], 24, {
      c: ivory,
      edge: gold,
      out: () => [0, 0, 1],
      bone: B.torsoBone,
      n: 13,
      bow: 0.05,
    })
    cord(m, [A, add(A, [s * 9, -19, 8]), add(A, [s * 15, -68, 12]), add(A, [s * 16, -91, 12])], (t) => 4 + 6 * step(0.31, 0.43, t), {
      n: 18,
      sides: 9,
      c: (t) => (t < 0.39 ? gold : t > 0.87 ? accent : blend(wine, lacquer, t)),
      bone: B.torsoBone,
    })
  }
}

// Separately cut cuirass lames, with a raised ridge, bevels and laced sides.
export function armour(m, B, main, deep) {
  const tone = 0x29354e,
    blue = 0x415170
  const raised = (a, t, index) => {
    const q = abs(sin(a)),
      edge = step(0.25, 0.93, q)
    const y = 1111 + index * 47 + t * (index === 4 ? 66 : 49) + edge * (12 + index * 4) - 11 * (1 - step(0, 0.5, q))
    return B.at(a, y, 24 + 8 * (1 - t) + 6 * (1 - step(0, 0.45, q)))
  }
  const cols = m.many(58, 26)
  for (let k = 0; k < 5; k++) {
    const rows = [0, 0.05, 0.11, 0.21, 0.78, 0.95, 1]
    m.grid(
      rows.length,
      cols,
      (i, j) => {
        const a = (i / cols) * TAU,
          p = raised(a, rows[j], k)
        const c = [night, k === 4 || k === 0 ? gold : deep, blue, blend(blue, tone, 0.3), tone, night, k === 4 ? gold : night][j]
        return { p, c, kind: LEATHER, bone: B.torsoBone(p), shade: 0.9 + 0.1 * cos(6 * a) }
      },
      { loop: true },
    )
  }
  for (const s of [-1, 1]) {
    const A = (a, y, o = 36) => B.at(s * a, y, o)
    ribbon(m, [A(2.42, 1290), A(2.24, 1389), A(1.59, 1418), A(1, 1391), A(0.85, 1301)], 47, {
      c: deep,
      edge: gold,
      bone: B.torsoBone,
      kind: LEATHER,
      out: (p) => [p[0], 65, p[2]],
      bow: 0.07,
    })
    for (const a of [0.73, 2.38]) {
      for (let k = 0; k < 4; k++)
        for (const r of [-1, 1]) {
          const end = (l, v) => add(raised(s * (a + 0.085 * l), v ? 0.34 : 0.53, v ? k + 1 : k), [s * 8, 0, a > 1.5 ? -10 : 11])
          cord(m, [end(r, 0), A(a, 1151 + k * 47, 46 + (r > 0 ? 5 : 0)), end(-r, 1)], 3.7, {
            n: 8,
            sides: 5,
            c: k === 3 ? gold : main,
            twist: 4,
            bone: B.torsoBone,
          })
        }
    }
    const hold = only(s > 0 ? 'armL' : 'armR')
    // A compact leather dome closes the guard over the deltoid.
    const cap = m.many(34, 12)
    m.grid(
      9,
      cap,
      (i, j) => {
        const h = (i / cap) * TAU,
          f = (0.5 * PI * j) / 8
        return {
          p: [s * (B.armX - 3 + 62 * sin(f) * cos(h)), 1344 + 68 * cos(f), 69 * sin(f) * sin(h) - 4],
          c: j === 7 ? gold : tone,
          kind: LEATHER,
          bone: hold(),
        }
      },
      { loop: true },
    )
    // Shoulder guards telescope away from the neck.
    for (let k = 0; k < 3; k++) {
      const rows = [0, 0.06, 0.12, 0.8, 1],
        w = m.many(26, 13)
      m.grid(rows.length, w, (i, j) => {
        const h = mix(-1.88, 1.88, i / (w - 1)),
          t = rows[j]
        const y = 1391 - k * 53 - 58 * t - 14 * h * h
        const reach = 57 + 10 * k + 13 * t
        return {
          p: [s * (B.armX + reach * cos(h)), y, (67 + 6 * k + 6 * t) * sin(h) - 3],
          kind: LEATHER,
          bone: hold(),
          c: [gold, deep, blue, tone, gold][j],
        }
      })
    }
    cord(m, [A(0.18, 1360, 39), A(0.51, 1378, 40), A(0.85, 1393, 42), A(1.24, 1406, 38)], 3, { c: gold, n: 16, bone: B.torsoBone })
  }
}
