import { sandVessel } from './castRivals.js'
import { sharkBlade, braid, collar } from './swordBindings.js'
import { weaponFor } from './combos.js'
import { V, array, sin, cos, tint, CLOTH, METAL, WOOD, PI, TAU } from './geo.js'

const iron = 0x32313a,
  steel = 0x999ba1,
  brass = 0xc39c56,
  ivory = 0xe6d9bb,
  wrap = 0x493438,
  hide = 23
const curve = (n, f) => array(n, (i) => f(i / (n - 1), i))
function spool(b, v, y, r, h, c, m = CLOTH) {
  b.lathe(
    0,
    y,
    0,
    [
      [-h / 2, r * 0.91],
      [-h * 0.455, r],
      [h * 0.455, r],
      [h / 2, r * 0.91],
    ],
    (i, j) => tint(c, [0.65, 0.96, 1, 0.91][j]),
    m,
    v.hi ? 22 : v.mid ? 12 : 7,
  )
}
function handle(b, v, h, r, c = wrap) {
  spool(b, v, h * 0.5, r, h, c, hide)
  for (let y of [0, h]) spool(b, v, y, r * 1.164, 0.019, brass, METAL)
  if (v.mid) braid(b, 0.009, h - 0.009, r, Math.max(3, Math.round(h * 21)), tint(c, 1.58), v.hi)
}
function scroll(b, v, r = 0.147, h = 0.81) {
  spool(b, v, 0, r, h, 0xddb984)
  spool(b, v, 0, r + 0.004, h * 0.89, 0x854633)
  spool(b, v, 0, r + 0.006, h * 0.54, 0xc3b89e)
  for (let s of [-1, 1]) {
    const y = s * h * 0.5
    spool(b, v, y * 0.92, r + 0.012, 0.044, 0x733937, hide)
    spool(b, v, y * 0.997, r + 0.008, 0.026, iron, METAL)
    spool(b, v, y * 1.04, r * 0.32, 0.061, brass, METAL)
    // A continuous paper spiral is visible beneath the metal end cap.
    if (v.hi) {
      const winding = curve(159, (t) => {
        const a = t * TAU * 5,
          radius = r * (0.344 + 0.627 * t)
        return V(radius * sin(a), y + s * 0.014, radius * cos(a))
      })
      b.pipe(winding, r * 0.056, ivory, CLOTH, 5)
    }
    const rail = y * 0.41
    spool(b, v, rail, r + 0.014, 0.049, wrap, hide)
    if (v.mid)
      for (const edge of [-1, 1]) {
        const welt = curve(v.hi ? 46 : 22, (t) =>
          V((r + 0.013) * sin(t * TAU), rail + edge * 0.018, (r + 0.013) * cos(t * TAU)),
        )
        b.pipe(welt, 0.0023, tint(brass, 0.915), METAL, 4)
      }
  }
  if (v.mid) {
    // Paper seals follow the curvature of the scroll. Offset ink strokes
    // are laid along that same radius, including the red stamp.
    for (let i = 0; i < 8; i++) {
      const point = (x, y, d = 0) => {
        const angle = (TAU * i) / 8 + x * 0.26
        const radius = r + 0.009 + d
        return V(radius * sin(angle), y * h * 0.158, radius * cos(angle))
      }
      const paper = curve(7, (t) => curve(v.hi ? 9 : 5, (u) => point(2 * u - 1, 2 * t - 1)))
      b.skin(paper, (i, j) => tint(0xe4cc9d, 0.931 + 0.042 * sin(j + i)), CLOTH, true, false)
      const brush = (x, y, x1, y1, c = 0x50342b, w = 0.0021) => {
        const path = curve(v.hi ? 6 : 3, (t) => point(x + (x1 - x) * t, y + (y1 - y) * t, 0.0017))
        b.pipe(path, w, c, CLOTH, 4)
      }
      for (const sign of [-1, 1]) brush(-1, sign, 1, sign, 0x77382e)
      for (let j = 0; j < 3; j++) {
        const q = 0.65 - 0.568 * j
        brush(-0.56, q, 0.524, q + 0.051)
        brush(-0.22, q + 0.15, 0.04, q - 0.212)
        brush(0.18, q - 0.067, 0.41 * sin(i + j), q - 0.24)
      }
      brush(0.226, -0.789, 0.62, -0.789, 0x9b2b22, 0.0064)
    }
  }
}
function scythe(b, v) {
  spool(b, v, -0.015, 0.018, 1.47, iron, METAL)
  for (let j = 0; j < 3; j++) {
    const d = 0.413 - 0.087 * j,
      h = 0.707 - 0.128 * j
    spool(b, v, h, 0.026, 0.076, steel, METAL)
    const blade = curve(13, (t) =>
      array(5, (i) =>
        V(
          t * d + 0.005,
          h - d * 0.52 * t * t + (0.034 - 0.016 * i) * (1 - 0.985 * t ** 4),
          i === 0 || i === 4 ? 0.008 : 0.015,
        ),
      ),
    )
    for (let s of [-1, 1]) {
      const face = blade.map((row) => row.map((p) => V(p.x, p.y, p.z * s)))
      b.skin(
        face,
        (i, j) => (i === 4 ? 0xd4cbbc : i === 0 ? 0x551b2b : j === 5 || j === 8 ? 0x383440 : 0xb22a39),
        METAL,
        true,
        false,
      )
    }
    for (let i of [0, 4])
      b.pipe(
        blade.map((row) => V(row[i].x, row[i].y, 0)),
        0.009,
        i === 4 ? 0xccc1b7 : 0x53242e,
        METAL,
      )
  }
  handle(b, v, 0.231, 0.021)
  b.ring(0, -0.765, 0, 0.022, 0.026, 0.007, steel, METAL, 12)
}
function puppet(b, v) {
  const n = v.hi ? 24 : v.mid ? 14 : 9
  const rows = [
    [-0.511, 0.044],
    [-0.453, 0.079],
    [-0.399, 0.07],
    [-0.32, 0.104],
    [-0.287, 0.118],
    [-0.178, 0.154],
    [-0.117, 0.151],
    [0.014, 0.193],
    [0.109, 0.185],
    [0.185, 0.173],
    [0.327, 0.158],
    [0.39, 0.125],
    [0.426, 0.078],
  ]
  b.lathe(0, 0, 0, rows, (i, j) => tint(0xb9a68b, 0.89 + 0.073 * cos(j * 1.4)), CLOTH, n)
  if (v.mid)
    for (let j = 1; j < rows.length; j++) {
      const [y0, r0] = rows[j - 1],
        [y, r] = rows[j]
      const strips = Math.ceil((y - y0) / 0.033)
      for (let i = 0; i < strips; i++)
        b.pipe(
          curve(26, (t) => {
            const a = TAU * t,
              f = (i + t) / strips,
              k = r0 + f * (r - r0)
            return V(k * sin(a), y0 + f * (y - y0) + 0.009 * cos(a * 2.0 + j), k * cos(a))
          }),
          0.004,
          tint(ivory, 0.68 + 0.093 * sin(j * 3.1)),
          CLOTH,
          4,
        )
    }
  for (let i = 0; i < 19; i++) {
    const a = (TAU * i) / 19
    b.pipe(
      [
        V(0.073 * sin(a), 0.367, 0.073 * cos(a)),
        V(0.097 * sin(a), 0.429, 0.097 * cos(a)),
        V(0.187 * sin(a + 0.19), 0.484 + 0.036 * cos(a * 11), 0.187 * cos(a + 0.19)),
      ],
      [0.038, 0.033, 0.0005],
      0x251e22,
      CLOTH,
      6,
    )
  }
}
function giantSword(b, v, shark) {
  if (shark) return sharkBlade(b, v)
  // Split the blade into two strips around the circular opening so that
  // the sky, the robe and the opponent remain visible through both faces.
  const n = v.hi ? 28 : v.mid ? 14 : 8
  const bore = curve(n + 1, (t) => [-0.523 - 0.046 * cos(PI * t), 0.046 * sin(PI * t)])
  const notch = curve(n + 1, (t) => [0.131 - 0.089 * cos(PI * t), 0.119 - 0.087 * sin(PI * t)])
  const sections = [
    [-0.774, -0.118, 0.002],
    [-0.759, -0.117, 0.034],
    [-0.743, -0.114, 0.061],
    [-0.706, -0.108, 0.118],
    [-0.651, -0.089, 0.179],
    [-0.596, -0.032, 0.225],
    ...bore.map(([y, w]) => [y, w, 0.238]),
    ...notch.map(([y, w]) => [y, 0, 0.119 + w]),
    [0.264, 0, 0.238],
    [0.285, 0, 0.235],
  ]
  const metal = 0x9197a2
  b.skin(
    sections.map(([y, w, width]) => {
      const tip = width - 0.119,
        root = Math.max(w, tip - 0.032)
      return [
        V(w, y, 0.014),
        V(root, y, 0.014),
        V(tip, y, 0.0008),
        V(tip, y, -0.0008),
        V(root, y, -0.014),
        V(w, y, -0.014),
      ]
    }),
    (i) => [metal, 0xc3cfda, 0xe6eaf0, 0xc3cfda, metal][i],
    METAL,
    false,
    false,
  )
  b.skin(
    sections.map(([y, w]) => [
      V(-Math.abs(w), y, 0.014),
      V(-0.119, y, 0.014),
      V(-0.119, y, -0.014),
      V(-Math.abs(w), y, -0.014),
    ]),
    (i) => (i % 2 ? iron : metal),
    METAL,
    false,
    false,
  )
  for (const s of [-1, 1]) {
    b.skin(
      bore.map(([y, w]) => [V(s * w, y, 0.014), V(s * w, y, -0.014)]),
      iron,
      METAL,
      true,
      false,
    )
    b.ring(0, -0.523, 0.014 * s, 0.046, 0.046, 0.002, steel, METAL, n + 1, 5)
    b.pipe(
      [V(-0.105, -0.737, s * 0.014), V(-0.105, -0.673, s * 0.014), V(-0.105, 0.255, s * 0.014)],
      [0.0001, 0.0018, 0.0018],
      iron,
      METAL,
      5,
    )
    for (const y of [0.23, 0.258]) b.ball(-0.096, y, s * 0.014, 0.007, 0.007, 0.003, steel, METAL, 8)
    for (const x of [-0.128, 0.128]) b.ball(x, 0.29, s * 0.027, 0.009, 0.009, 0.003, brass, METAL, 8)
  }
  b.box(0, 0.29, 0, 0.308, 0.038, 0.053, iron, 0.007, METAL)
  spool(b, v, 0.334, 0.021, 0.095, steel, METAL)
  collar(b, 0.331, 0.038, 0.059, steel)
  b.place(0, 0.339, 0, 0, () => handle(b, v, 0.455, 0.024, 0x26334e))
  if (v.hi) {
    for (const y of [0.344, 0.545, 0.774]) collar(b, y, 0.028, 0.052, 0x9396a0)
    for (const sign of [-1, 1]) {
      const line = (x, y) => V(x, y, 0.01418 * sign)
      for (let i = 0; i < 20; i++) {
        const u = (i * 0.618) % 1,
          y = -0.35 + 0.0234 * i
        const x = -0.09 + 0.114 * u
        b.pipe(
          [line(x, y), line(x + 0.028, y + 0.009), line(x + 0.033, y + 0.014)],
          [0.0001, 0.00052, 0.0001],
          i % 2 ? 0xa9aeb6 : 0x767d85,
          METAL,
          4,
        )
      }
      b.ring(0, -0.523, 0.01428 * sign, 0.048, 0.048, 0.0011, 0x383c46, METAL, 46, 5)
      b.pipe(
        [line(-0.09, -0.685), line(-0.09, -0.602), line(-0.09, 0.206)],
        [0.0001, 0.0011, 0.0015],
        0xb0b6be,
        METAL,
        5,
      )
    }
  }
}
function katana(b, v) {
  spool(b, v, -0.152, 0.026, 0.799, 0x2d2632, hide)
  for (let y of [-0.54, -0.208, 0.19]) spool(b, v, y, 0.029, 0.024, brass, METAL)
  spool(b, v, 0.248, 0.076, 0.018, iron, METAL)
  b.place(0, 0.257, 0, 0, () => handle(b, v, 0.248, 0.021, 0x664642))
}
function fan(b, v) {
  const ivory = 0xebe4cc
  const rows = curve(12, (t) =>
    array(19, (i) => {
      const a = 0.069 * (i - 9)
      const r = 0.141 + t * 0.806
      return V(sin(a) * r, -0.339 + r * cos(a), 0.018 * (i % 2))
    }),
  )
  b.skin(rows, (i, j) => (j < 3 ? iron : tint(ivory, i % 2 ? 0.91 : 1)), CLOTH, true, false)
  for (let i = 0; i < 19; i += 2)
    b.pipe([V(0, -0.339, 0), rows.at(-1)[i]], 0.0062, i % 18 === 0 ? 0x322d30 : 0xa59c83, WOOD)
  // The purple moons follow each pleat on both sides of the cloth.
  for (const side of [-1, 1]) {
    for (const t of [-0.405, 0, 0.405]) {
      const moons = curve(v.mid ? 25 : 12, (u) => {
        const phi = PI * (u - 0.5),
          a = t + 0.119 * sin(phi),
          fold = (a / 0.069 + 9) % 2
        const height = 0.018 * (1 - Math.abs(1 - fold)) + side * 0.001
        return [1, -1].map((s) => {
          const r = 0.752 + s * 0.092 * cos(phi)
          return V(r * sin(a), -0.339 + r * cos(a), height)
        })
      })
      b.skin(moons, 0x765086, CLOTH, false, false)
    }
  }
  for (const t of [0.918, 0.944])
    b.pipe(
      array(19, (i) => {
        const a = 0.069 * (i - 9)
        return V(t * sin(a), -0.339 + t * cos(a), 0.018 * (i % 2))
      }),
      0.004,
      t > 0.93 ? iron : brass,
      METAL,
    )
  b.ball(0, -0.34, 0, 0.039, 0.039, 0.029, brass, METAL, 10)
}
export function equipment(b, v) {
  const { gear } = v
  if (!gear) return
  // Playable tools attach to a movable socket. The artist's scroll and
  // Gaara's gourd stay on the costume while the active tool moves.
  if (v.playable && weaponFor(v.character) && !['gourd', 'brush', 'blades'].includes(gear)) return
  switch (gear) {
    case 'gourd':
      sandVessel(b, v)
      break
    case 'scroll':
      b.place(0, 0.328, 0.295, [0, 0, 1.532], () => scroll(b, v))
      break
    case 'brush':
      b.place(-0.046, 0.266, 0.192, [0, 0, 0.819], () => scroll(b, v, 0.063, 0.496))
      if (v.playable) break
      b.place(-0.092, 0.25, 0.264, [0, 0, 0.864], () => {
        spool(b, v, 0, 0.013, 0.769, 0x6a4839, WOOD)
        spool(b, v, 0.376, 0.018, 0.062, brass, METAL)
        b.lathe(
          0,
          0.402,
          0,
          [
            [0, 0.023],
            [0.048, 0.025],
            [0.137, 0.002, undefined, 0.019],
          ],
          ink,
          CLOTH,
          10,
        )
      })
      break
    case 'katana':
      b.place(0, 0.274, 0.197, [0, 0, -0.72], () => katana(b, v))
      break
    case 'scythe':
      b.place(-0.112, 0.189, 0.247, [0, 0, 0.732], () => scythe(b, v))
      break
    case 'puppet':
      b.place(0.013, 0.247, 0.305, [0, 0, -0.635], () => puppet(b, v))
      break
    case 'blades':
      for (let i = v.playable ? -2 : -3; i <= (v.playable ? 2 : 3); i++)
        b.place(
          i * 0.024,
          0.303,
          0.253 - 0.019 * Math.abs(i),
          [0, 0, 0.347 * i + 0.044],
          () => katana(b, v),
          0.931,
        )
      break
    case 'fan':
      b.place(0.127, 0.081, 0.224, [0, 0, -0.294], () => fan(b, v))
      break
    case 'staff':
      b.place(0, 0.224, 0.165, [0, 0, -0.802], () => {
        spool(b, v, 0, 0.017, 1.55, 0x443650, METAL)
        for (let s of [-1, 1]) spool(b, v, s * 0.76, 0.019, 0.041, steel, METAL)
      })
      break
    case 'samehada':
    case 'cleaver':
      b.place(0, 0.23, gear === 'samehada' ? 0.308 : 0.251, [0, 0, 0.78], () =>
        giantSword(b, v, gear === 'samehada'),
      )
      break
  }
}
const ink = 0x22232c

export { scythe, giantSword, fan, handle, spool, puppet }
