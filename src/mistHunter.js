import { V, array, tint, PI, TAU, sin, cos, clamp, mix, CLOTH, METAL } from './geo.js'
import { shell, crease } from './fittedLimbs.js'

const skin = 22,
  leather = 23,
  pewter = 0xb3b4b8,
  slate = 0x383c4e,
  dark = 0x35292a
const sq = (t) => t * t
const g = (t) => Math.exp(-t * t)
const smooth = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t))
const line = (n, f) => array(n + 1, (i) => f(i / n, i))
const sides = [-1, 1]
const edge = (b, row, r, c, m = CLOTH) => b.pipe([...row, row[0]], r, c, m, 5)
// Horizontal sections in mm, measured up from the hip pivot. Interpolate the
// front of the rib cage and the back independently. Use the same function for
// the skin, the edges of the leather and the metal fasteners.
const chest = [
  [44, 152, 108, 116],
  [103, 145, 98, 109],
  [151, 140, 96, 103],
  [192, 141, 96, 99],
  [248, 149, 102, 102],
  [312, 164, 108, 113],
  [371, 182, 112, 121],
  [418, 192, 109, 119],
  [449, 203, 103, 112],
  [477, 217, 96, 101],
  [502, 214, 84, 91],
  [519, 181, 74, 85],
  [541, 131, 65, 75],
  [565, 84, 59, 63],
  [586, 66, 54, 57],
  [622, 61, 57, 55],
  [654, 57, 55, 56],
]
function sample(profile, y) {
  let j = 0
  while (j < profile.length - 2 && profile[j + 1][0] < y) j++
  const prev = profile[Math.max(0, j - 1)],
    a = profile[j],
    b = profile[j + 1],
    next = profile[Math.min(profile.length - 1, j + 2)]
  const span = b[0] - a[0],
    t = clamp((y - a[0]) / span)
  return a.slice(1).map((w, i) => {
    i++
    return (
      mix(w, b[i], smooth(t)) +
      t *
        (1 - t) *
        span *
        (((1 - t) * (b[i] - prev[i])) / (b[0] - prev[0]) - (t * (next[i] - w)) / (next[0] - a[0]))
    )
  })
}
function surface(h, y, front = true, lift = 0) {
  const [w, depth, back] = sample(chest, y)
  const x = Math.abs(h * w)
  const f = Math.sqrt(Math.max(0, 1 - h * h))
  let k = 1,
    d = 0
  if (front) {
    const centre = g(x / 9),
      ribs = g((y - 396) / 105)
    const pec = g((x - 86) / 81) * g((y - 409 - 0.085 * x) / 66)
    const cleft = centre * ribs
    const bottom = g((y - 351 - 0.00085 * sq(x - 55)) / 9) * g((x - 83) / 89)
    const collar = g((y - 503 - 0.153 * x) / 8) * g((x - 63) / 71)
    const hollow = g((y - 518) / 14) * g(x / 31)
    const ridge = g((x - 18 - 0.52 * (y - 524)) / 9) * g((y - 569) / 52)
    const pit = g((x - 170 + 0.29 * (449 - y)) / 10) * g((y - 428) / 48)
    d = 24 * pec - 7 * cleft - 5 * bottom + 4.4 * collar - 6 * hollow + 5 * ridge - 6 * pit
    k =
      1 +
      0.036 * pec -
      0.128 * cleft -
      0.219 * bottom +
      0.038 * collar -
      0.154 * hollow +
      0.045 * ridge -
      0.131 * pit
    const side = g((x - 115) / 29) * g((y - 279) / 93)
    const wall = g((x - 84) / 11) * g((y - 236) / 103)
    const channel = centre * g((y - 236) / 100)
    d += 5 * side - 3.1 * wall - 2.9 * channel
    k -= 0.072 * wall + 0.079 * channel
    for (const [u, b] of [
      [315, 32],
      [257, 31],
      [193, 44],
    ]) {
      const pad = g((x - 39) / 42) * g((y - u + 0.13 * x) / b)
      const groove = g((x - 40) / 54) * g((y - u + b * 0.92 + 0.112 * x) / 6)
      d += 11 * pad - 1.42 * groove
      k += 0.032 * pad - 0.071 * groove
    }
    for (let i = 0; i < 3; i++) {
      const serratus = g((x - 123) / 30) * g((y - 328 + 30 * i - 0.521 * (x - 125)) / 8)
      d -= 3.9 * serratus
      k -= 0.131 * serratus
    }
    const navel = g(x / 6) * g((y - 174) / 7)
    d -= 5 * navel
    k -= 0.278 * navel
  } else {
    const spine = g(x / 14) * g((y - 347) / 213)
    const lumbar = g((x - 42) / 35) * g((y - 270) / 124)
    const shoulder = g((x - 113) / 51) * g((y - 428) / 72)
    const trap = g((x - 47) / 39) * g((y - 467) / 90)
    const line = g((x - 57 - 0.31 * (y - 356)) / 11) * g((y - 388) / 59)
    const lat = g((x - 122) / 61) * g((y - 334) / 103)
    d = 8 * lumbar - 9 * spine + 10 * shoulder + 11 * trap - 4 * line + 9 * lat
    k = 1 - 0.143 * spine + 0.037 * shoulder - 0.083 * line - 0.041 * g((y - 296 + 0.359 * x) / 11) * lat
  }
  const z = (front ? depth : back) * f + f * d + lift
  const p = V(h * w * 0.001, y * 0.001, (front ? -1 : 1) * z * 0.001)
  p.tone = mix(1, k, f) - 0.09 * smooth((Math.abs(h) - 0.78) / 0.22) - 0.11 * smooth((151 - y) / 33)
  return p
}
function straps(b, v) {
  const n = v.hi ? 45 : v.mid ? 26 : 11
  const color = 0x222942
  // Four edges emerge from the breast buckle and travel over the shoulders.
  const paths = [
    (t) => [-99 + 106 * t, 112 + 250 * t, 38, -15],
    (t) => [6 + 108 * t, 360 + 169 * t, 36, -18],
    (t) => [7 - 127 * t, 358 + 169 * t, 33, 23],
  ]
  function sidePoint(fn, t, u, front) {
    const [x, y, dx, dy] = fn(t)
    const level = y + u * dy
    const w = sample(chest, level)[0]
    return surface(clamp((x + u * dx) / w, -0.986, 0.986), level, front, 6 + 3 * (1 - u * u))
  }
  for (const front of [true, false]) {
    for (const fn of paths) {
      const rows = line(n, (t) => line(9, (q) => sidePoint(fn, t, (q * 2 - 1) * (front ? 1 : -1), front)))
      b.skin(
        rows,
        (i, j) => tint(color, 1 - 0.28 * sq(i / 4.5 - 1) + 0.04 * sin(j * 0.39)),
        leather,
        true,
        false,
      )
      if (!v.mid) continue
      for (const i of [0, 9]) {
        b.pipe(
          rows.map((r) => r[i]),
          0.0028,
          0x151625,
          leather,
          6,
        )
        const rail = rows.map((r) => r[i ? 8 : 1])
        b.pipe(rail, 0.00085, 0x69667a, leather, 4)
        if (v.hi) for (let j = 1; j < n; j += 2) b.pipe([rail[j - 1], rail[j]], 0.001, 0x9a8b7b, CLOTH, 4)
      }
    }
  }
  // The leather turns across each trapezius; interpolate the last front and
  // back edge of the stitched panels to keep the throat clear.
  for (const sign of sides) {
    const fn = paths[sign > 0 ? 1 : 2]
    const rows = line(18, (t) =>
      line(9, (u) => {
        const a = sidePoint(fn, 1, u * 2 - 1, true),
          z = sidePoint(fn, 1, u * 2 - 1, false)
        const p = a.lerp(z, 0.5 - 0.5 * cos(PI * t))
        p.y += (0.023 + 0.014 * (1 - u * sign)) * sin(PI * t)
        return p
      }),
    )
    b.skin(rows, color, leather, true, false)
    for (const i of [0, 9])
      b.pipe(
        rows.map((r) => r[i]),
        0.0023,
        0x13182a,
        leather,
        5,
      )
  }
  b.place(0.004, 0.365, -0.142, [0.083, 0.024, -0.432], () => {
    b.box(0, 0, 0.002, 0.091, 0.102, 0.018, slate, 0.007, METAL)
    b.box(0, 0, -0.008, 0.086, 0.096, 0.008, pewter, 0.006, METAL)
    for (const s of sides)
      for (const y of [-0.034, 0, 0.034]) {
        b.ball(0.031 * s, y, -0.012, 0.004, 0.004, 0.0024, 0x444756, METAL, 9)
        b.ball(0.031 * s, y, -0.013, 0.0025, 0.0025, 0.0021, 0x878899, METAL, 9)
      }
  })
}
function waist(b, v) {
  const n = v.hi ? 72 : v.mid ? 36 : 20
  const profile = [
    [0.061, 0.165, 0.112],
    [0.067, 0.178, 0.12],
    [0.08, 0.177, 0.121],
    [0.115, 0.167, 0.114],
    [0.128, 0.162, 0.113],
    [0.135, 0.154, 0.106],
  ]
  const rows = profile.map(([y, w, d]) =>
    array(n, (i) => {
      const a = (TAU * i) / n
      return V(w * sin(a), y + 0.005 * cos(2 * a + 0.63), d * cos(a))
    }),
  )
  b.skin(rows, (i, j) => tint(v.pants, [0.71, 0.96, 1, 0.95, 1.08, 0.82][j]), CLOTH)
  for (const j of [1, 4]) edge(b, rows[j], 0.0025, slate)
  if (v.mid)
    for (let i = 0; i < n; i += v.hi ? 3 : 2)
      b.pipe(
        rows.slice(1, 5).map((r) => r[i].clone().multiplyScalar(1.007)),
        0.00179,
        slate,
        CLOTH,
        5,
      )
  b.place(0, 0.085, -0.124, [0.107, 0, 0], () => {
    b.box(0, 0, 0, 0.046, 0.09, 0.014, v.pants, 0.004, CLOTH)
    for (const y of [-0.022, 0.017]) {
      b.ball(0, y, -0.007, 0.008, 0.008, 0.004, 0x232839, METAL, 10)
      b.ball(0, y, -0.01, 0.0057, 0.0057, 0.003, pewter, METAL, 10)
    }
  })
}
export function mistTorso(b, v) {
  const rows = line(v.hi ? 91 : v.mid ? 41 : 22, (u) =>
    array(v.hi ? 96 : v.mid ? 48 : 20, (i) => {
      const a = (i * TAU) / (v.hi ? 96 : v.mid ? 48 : 20)
      return surface(sin(a), 58 + 592 * u, cos(a) < 0)
    }),
  )
  b.skin(rows, (i, j) => tint(v.skin, rows[j][i].tone), skin)
  straps(b, v)
  waist(b, v)
}

// The mottled fabric runs through the elbow, under the leather cuffs. Its
// patches follow anatomical rings on both sides of the animated seam.
function dye(b, start, rows, s, offset, fade) {
  const n = rows[0].length
  for (let j = 0; j < rows.length; j++) {
    const row = rows[j]
    for (let i = 0; i < n; i++) {
      const p = row[i],
        a = (TAU * i) / n
      const y = p.y + offset,
        u = 3 * a + s * 1.76
      const mask =
        sin(39 * y + 2.54 * sin(2 * a + s) + 0.85 * cos(5 * a + 67 * y)) +
        0.62 * cos(u - 18 * y) +
        0.35 * sin(8 * a + 9 * y) +
        0.24 * cos(7 * a - 121 * y)
      const ink = mask > 0.18 ? 0x41332f : mask > 0.04 ? 0x6e554b : 0xe4ddda
      const c = tint(fade(p.y) || ink, p.shade * (0.964 + 0.028 * cos(a * 8 + y * 27)))
      const q = start + 4 * (j * n + i)
      b.c[q] = c >> 16
      b.c[q + 1] = (c >> 8) & 255
      b.c[q + 2] = c & 255
      b.c[q + 3] = CLOTH
    }
  }
}
function densify(v, points) {
  if (!v.hi) return points
  const rows = []
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      z = points[i],
      n = Math.max(1, Math.ceil((z[0] - a[0]) / 3.4))
    for (let j = 0; j < n; j++)
      rows.push(array(6, (k) => mix(a[k] ?? (k === 5 ? 1 : 0), z[k] ?? (k === 5 ? 1 : 0), j / n)))
  }
  return [...rows, points.at(-1)]
}
export function mistArm(b, v, s) {
  const pivot = v.playable ? -304 : -301,
    w = 44 * (v.shoulder / 0.18)
  const start = b.c.length
  const rows = shell(
    b,
    v,
    s,
    densify(v, [
      [pivot, w, 1.12 * w],
      [pivot + 14, 52, 58],
      [pivot + 30, 53, 59, 1],
      [pivot + 48, 55, 61, 1],
      [-238, 55, 62, 2],
      [-218, 56, 66, 2],
      [-207, 59, 68],
      [-190, 61, 70],
      [-185, 60, 70],
      [-184, 63, 73, 0, 0, 0.79],
      [-180, 64, 74],
      [-163, 65, 75],
      [-160, 64, 75],
      [-159, 60, 71],
      [-146, 59, 69, -1],
      [-123, 59, 70, 0, 1],
      [-103, 61, 72, 1, 1],
      [-87, 68, 76, 1, 1],
      [-66, 74, 81, 1, 2],
      [-44, 76, 84, 2, 2],
      [-16, 80, 87, 0, 0],
      [4, 75, 82, 0, -5],
      [25, 71, 76, 0, -6],
      [41, 58, 62, 0, -12],
      [56, 41, 43, 0, -17],
      [64, 29, 25, 0, -19],
      [67, 3, 3, 0, -21],
    ]),
    v.skin,
    skin,
    (p, a, f, o) => {
      const y = p.y,
        u = smooth((y - pivot) / 47) * smooth((66 - y) / 62)
      const bicep = g((y + 154 + 17 * o) / 63) * clamp(f) ** 2,
        tri = g((y + 157 - 29 * o) / 72) * clamp(-f)
      const notch = g((y + 77 + 41 * o - 17 * f) / 12) * clamp(o + 0.4)
      const side = g((f - 0.334) / 0.158) * clamp(o) * g((y + 148) / 87)
      p.z += u * (7 * tri - 8 * bicep)
      p.x += u * s * (4.4 * o * g((y + 29) / 59) - 5 * notch - 5 * side)
      p.shade *= 1 + u * (0.043 * bicep - 0.134 * notch - 0.137 * side - 0.071 * clamp(-o))
    },
    { pivot },
  )
  const count = rows.findIndex((r) => r[0].y > -0.159)
  dye(b, start, rows.slice(0, count), s, -pivot * 0.001, (y) => (y > -0.187 ? dark : null))
  if (v.mid)
    for (const d of [-0.181, -0.163])
      edge(
        b,
        rows.find((r) => r[0].y >= d),
        0.00148,
        0x211c23,
        leather,
      )
}
export function mistForearm(b, v, s) {
  const root = v.playable ? -267 : -256,
    w = 44 * (v.shoulder / 0.18)
  const start = b.c.length
  const rows = shell(
    b,
    v,
    s,
    densify(v, [
      [root, 29, 25],
      [root + 5, 31, 29],
      [root + 7, 38, 34],
      [root + 10, 40, 36],
      [root + 25, 41, 38],
      [root + 28, 40, 37],
      [root + 29, 37, 35],
      [root + 49, 39, 40],
      [-181, 43, 44, -2],
      [-158, 46, 49, -2],
      [-134, 50, 53, -3],
      [-108, 55, 59, -3],
      [-87, 59, 63, -3],
      [-68, 61, 66, -2, 2],
      [-54, 60, 65, -1, 2],
      [-41, 57, 63, 1],
      [-26, 54, 60, 1],
      [-12, 51, 58],
      [0, w, w * 1.12],
    ]),
    0xebe4da,
    CLOTH,
    (p, a, f, o) => {
      const u = smooth(-p.y / 69) * smooth((p.y - root) / 48)
      const tension = 1.63 * cos(4 * a + p.y * 0.008) + sin(9 * a + p.y * 0.014)
      p.x += u * (tension * sin(a) + s * 2.7 * g((p.y + 123 + 24 * o) / 42))
      p.z += u * tension * cos(a)
      p.shade *= 1 + 0.044 * u * tension
      crease(p, a, s * 1.58, p.y + 79 - 15 * f, 10, 3 * u)
    },
    { pivot: 0, lower: true, root },
  )
  dye(b, start, rows, s, 0, (y) => (y < root * 0.001 + 0.029 ? dark : null))
}
export function mistShin(b, v, s) {
  const k = clamp((v.waist / 0.157) ** 0.43, 0.9, 1.15)
  const start = b.c.length
  const rows = shell(
    b,
    v,
    s,
    densify(v, [
      [-421, 43, 51],
      [-389, 44, 52],
      [-359, 46, 52, 1],
      [-334, 49, 54, 3],
      [-316, 46, 52, 3],
      [-289, 47, 53, 4],
      [-268, 51, 58, 5],
      [-236, 57, 64, 8],
      [-207, 60, 68, 9],
      [-173, 64, 72, 9],
      [-151, 66, 74, 8],
      [-145, 65, 72, 8],
      [-142, 68, 76, 8],
      [-128, 68, 76, 8],
      [-123, 65, 74, 7],
      [-117, 70, 78, 7],
      [-111, 77, 82, 6],
      [-99, 81, 87, 6],
      [-84, 79, 87, 5],
      [-72, 74, 78, 5],
      [-62, 77, 84, 5],
      [-46, 79, 85, 4],
      [-32, 74, 83, 2],
      [-16, 73, 82, 1],
      [0, 72 * k, 78 * k],
    ]),
    v.pants,
    CLOTH,
    (p, a, f, o) => {
      const t = smooth(-p.y / 34)
      const folds = cos(a * 6 + 0.015 * p.y) + 0.54 * cos(a * 9 + p.y * 0.029)
      p.x += 2.6 * t * folds * sin(a)
      p.z += 2.7 * t * folds * cos(a)
      p.shade *= 1 + t * 0.081 * folds
      crease(p, a, s * 1.56, p.y + 79 + 27 * f, 8, 7.8 * t)
      crease(p, a, 3.1416, p.y + 66 - 37 * o, 11, 8.2 * t)
      crease(p, a, 3.1416, p.y + 336 + 19 * o, 9, 5.3 * t)
    },
    { pivot: 0, lower: true, knee: true },
  )
  const j = rows.findIndex((r) => r[0].y > -0.123)
  dye(b, start, rows.slice(0, j), s, 0.3, (y) => (y > -0.144 || y < -0.403 ? dark : null))
  if (v.mid) {
    for (const y of [-0.141, -0.126])
      edge(
        b,
        rows.find((r) => r[0].y >= y),
        0.0021,
        0x251c22,
        leather,
      )
    stripes(b, v, s, rows.slice(j), start * 0.75 + j * rows[0].length * 3)
  }
}
// Pin narrow woven stripes to the actual pleats. The copies of the skin
// weights keep them flush against the moving pelvis, knee and leg.
export function stripes(b, v, s, rows, origin) {
  if (!v.mid) return
  const n = rows[0].length
  const weights = new Map(b.flexRings.map((w) => [w.first, w]))
  for (let i = 0; i < n; i += Math.max(2, n / 16)) {
    const first = b.p.length
    const lines = rows.map((row, j) => {
      const p = row[i]
      const before = row[(i + n - 1) % n],
        next = row[(i + 1) % n]
      const z = V(next.z - before.z, 0, before.x - next.x)
        .normalize()
        .multiplyScalar(-0.00168)
      const pt = (q) =>
        p
          .clone()
          .lerp(q, Math.min(0.25, 0.00152 / (p.distanceTo(q) || 1)))
          .add(z)
      return [pt(before), pt(next)]
    })
    b.skin(lines, slate, CLOTH, true, false)
    for (let j = 0; j < rows.length; j++) {
      const w = weights.get(origin + j * n * 3)
      if (!w) continue
      // Finish the stripe a millimetre short of both joint lines. Blend its
      // positions, normals and weights at the same fractional ring index.
      const inset = j === 0 ? 1 : j === rows.length - 1 ? -1 : 0
      const base = first + j * 6
      let weight = w.weight
      if (inset) {
        const other = weights.get(origin + (j + inset) * n * 3)
        const t = clamp(0.001 / Math.max(0.001, rows[j][i].distanceTo(rows[j + inset][i])))
        weight = mix(weight, other?.weight || 0, t)
        for (const data of [b.p, b.n])
          for (let q = 0; q < 6; q++) data[base + q] = mix(data[base + q], data[base + q + inset * 6], t)
      }
      b.flexRings.push({ ...w, first: base, end: base + 6, weight })
    }
  }
}
