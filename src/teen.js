import { CatmullRomCurve3 } from 'three'
import { fabricTension } from './drapery.js'
import { V, array, PI, TAU, sin, cos, tint, CLOTH, METAL, clamp } from './geo.js'
import { kidArm, kidHand, kidSleeve, kidJacket } from './kid.js'
import { kidHip, kidThigh, kidCalf, kidSandal } from './kidLegs.js'

const coal = 0x31303a,
  ink = 0x15141c,
  thread = 0x666372
const skin = 22,
  leather = 23
const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x))
const closed = (r) => [...r, r[0]]
const path = (n, f) => array(n, (i) => f(i / (n - 1)))
function edge(b, row, r = 0.002, c = ink) {
  b.pipe(row, r, c, CLOTH, 6)
}
function sewing(b, row, c = thread) {
  let next = 0.002
  for (let j = 1; j < row.length; j++) {
    const p = row[j - 1],
      q = row[j],
      d = q.distanceTo(p)
    for (; next < d; next += 0.008)
      b.pipe([p.clone().lerp(q, next / d), p.clone().lerp(q, (next + 0.0048) / d)], 0.00093, c, CLOTH, 4)
    next -= d
  }
}
// Recut the same patterns over the adult joints, preserving the underlying
// stitching, fingertip blend shapes and the ankle contact geometry.
function tailor(b, make, fit) {
  const start = b.p.length
  make()
  const p = V()
  for (let i = start; i < b.p.length; i += 3) {
    const k = (i * 4) / 3
    const [r, g, d, m] = [b.c[k], b.c[k + 1], b.c[k + 2], b.c[k + 3]]
    p.fromArray(b.p, i)
    const c = fit(p, m, r, g, d)
    p.toArray(b.p, i)
    if (c !== undefined) {
      b.c[k] = c >> 16
      b.c[k + 1] = (c >> 8) & 255
      b.c[k + 2] = c & 255
    }
  }
}
function lower(p, m, r, g, d) {
  if (m === skin || m === METAL) return
  if (m === leather) return tint(coal, 0.42 + g * 0.0089)
  if (r > g * 1.17) return ((r * 0.946) << 16) | ((g * 0.91) << 8) | Math.min(255, d + 7)
  if (g > 152) return tint(0xe1dfd9, g / 238)
}
export function teenHip(b, armor = true) {
  if (armor) hipGear(b)
  tailor(b, () => kidHip(b), lower)
}
export function teenThigh(b, s, armor = true) {
  tailor(
    b,
    () => kidThigh(b, s),
    (p, ...c) => {
      const t = smooth((-p.y - 0.042) / 0.13) * smooth((0.426 + p.y) / 0.108)
      p.x *= 1 - 0.087 * t
      p.z *= 1 - 0.064 * t
      if (armor && s > 0 && p.x > 0.092 && c[0] === leather) {
        p.z -= 0.043 * smooth((p.x - 0.092) / 0.033)
      }
      return lower(p, ...c)
    },
  )
}
export function teenCalf(b, s, armor = true) {
  tailor(
    b,
    () => kidCalf(b, s),
    (p, ...c) => {
      const t = smooth((-p.y - 0.045) / 0.104) * smooth((0.306 + p.y) / 0.063)
      p.x *= 1 - 0.132 * t
      p.z *= 1 - 0.113 * t
      p.y -= 0.019 * t
      return lower(p, ...c)
    },
  )
}
export function teenSandal(b, s, armor = true) {
  tailor(b, () => kidSandal(b, s), lower)
}

function sleeve(p, m, r, g, d) {
  if (m === skin || m === METAL) return
  if (g > 150 && d < 150) return thread
  return tint(coal, 0.18 + (0.78 * r) / 230)
}
export function teenSleeve(b, s, armor = true) {
  if (armor) return armoredSleeve(b, s)

  tailor(
    b,
    () => kidSleeve(b, s),
    (p, ...c) => {
      if (c[0] === skin) return
      const cuff = smooth((-p.y - 0.1) / 0.115)
      p.x *= 1 - 0.15 * cuff
      p.z *= 1 - 0.15 * cuff
      p.y -= 0.026 * cuff
      return sleeve(p, ...c)
    },
  )
}
export function teenArm(b, s, armor = true) {
  if (armor) return armoredArm(b, s)

  tailor(
    b,
    () => kidArm(b, s),
    (p, m, r, g, d) => {
      const t = smooth((p.y + 0.24) / 0.16)
      p.x *= 1 + 0.052 * t
      p.z *= 1 + 0.057 * t
      if (s < 0 && p.x < -0.078 && Math.hypot(p.y + 0.067, p.z) < 0.047) {
        if (g > 190) return 0xdbcab7
        if (r === 155 && g === 68) return 0x8c362e
      }
      return sleeve(p, m, r, g, d)
    },
  )
  if (s < 0) {
    const rows = [
      [-0.174, 0.076, 0.079],
      [-0.17, 0.085, 0.087],
      [-0.165, 0.086, 0.088],
      [-0.132, 0.087, 0.089],
      [-0.124, 0.087, 0.09],
      [-0.12, 0.08, 0.08],
    ].map(([y, w, d]) =>
      array(48, (i) => {
        const a = (TAU * i) / 48
        return V(w * sin(a), y + 0.008 * cos(a), d * cos(a))
      }),
    )
    b.skin(rows, (i, j) => tint(0x413744, [0.49, 0.89, 0.98, 1, 0.91, 0.56][j]), leather)
    for (let j of [1, 4]) edge(b, closed(rows[j]))
    sewing(b, closed(rows[2]))
    b.place(-0.086, -0.145, 0, -PI * 0.5, () => {
      b.box(0, 0, 0, 0.097, 0.04, 0.013, 0x231e21, 0.005, leather)
      b.box(0, 0, 0.009, 0.088, 0.032, 0.012, 0x86736a, 0.004, METAL)
      for (let i of [-1, 1]) b.ball(i * 0.034, 0, 0.016, 0.0045, 0.0045, 0.0029, ink, METAL, 10)
    })
  }
}
export function teenJacket(b, armor = true) {
  if (armor) return armoredJacket(b)

  tailor(
    b,
    () => kidJacket(b),
    (p, m, r, g, d) => {
      if (m === skin || m === METAL || (p.z > 0 && p.y < 0.096 && p.x < -0.045 && r > g)) return
      if (p.z > 0.125 && p.y > 0.244 && r > 1.8 * g && d > g * 0.7) return
      if (p.y > 0.472) {
        const t = smooth((p.y - 0.472) / 0.091)
        p.x *= 1 - 0.18 * t
        p.z *= 1 - 0.167 * t
        p.y -= 0.012 * t
      }
      if (p.y > 0.343 || (p.z < 0 && Math.abs(p.x) < 0.039) || d > r || g > 185)
        return tint(coal, 0.487 + (0.513 * Math.max(r, d)) / 201)
      return lower(p, m, r, g, d)
    },
  )
}
const border = 0x311f25,
  brown = 0x6a3730,
  copper = 0xd67337,
  bullion = 0xdbaa61
const bronze = 0x81634e,
  steel = 0x858897,
  plate = 0xc6c8cf,
  lace = 0xa4351d,
  bone = 0xffe6bd
const jacket = 0xff892d,
  crimson = 0xaf392d,
  under = 0x413742
const stud = (b, x, y, z, r = 0.005, col = bronze) => b.ball(x, y, z, r, r, r, col, METAL, 10)
function pipe(b, row, r, c, m = leather) {
  b.pipe(row, r, c, m, 8)
}
function harness(b, profile, c, m = leather, n = 56, bend = () => 1) {
  const rows = profile.map(([y, w, d], j) =>
    array(n, (i) => {
      const a = (TAU * i) / n
      const p = V(w * sin(a), y, d * cos(a))
      p.tint = bend(p, a, j, i) ?? 1
      return p
    }),
  )
  b.skin(rows, (i, j) => tint(c, (profile[j][3] ?? 1) * rows[j][i].tint), m)
  return rows
}

function frame(b, points, r, c, m = leather) {
  pipe(b, closed(points), r, c, m)
}
function gloves(b, s) {
  const glove = harness(
    b,
    [
      [-0.079, 0.012, 0.034, 0.59],
      [-0.069, 0.023, 0.04, 0.9],
      [-0.061, 0.026, 0.043],
      [-0.041, 0.029, 0.045],
      [-0.021, 0.028, 0.041],
      [-0.005, 0.028, 0.038, 0.72],
      [0.007, 0.03, 0.037],
      [0.022, 0.03, 0.035],
    ],
    0x362a33,
    leather,
    32,
    (p, a) => {
      p.y += 0.004 * cos(a)
      p.x -= s * 0.002
    },
  )
  frame(b, glove[1], 0.0025, ink)
  frame(b, glove[5], 0.0037, brown)
  frame(b, glove[7], 0.003, border)
  b.skin([glove[7], glove[7].map((p) => V(p.x * 0.18, 0.023, p.z * 0.18))], 0x322933, leather)
  b.place(s * 0.027, -0.043, 0, s * PI * 0.5, () => {
    b.box(0, 0, 0, 0.068, 0.046, 0.009, ink, 0.006, leather)
    b.box(0, 0, 0.004, 0.064, 0.043, 0.007, 0x44333b, 0.004, leather)
    for (let i of [-1, 1]) stud(b, i * 0.024, 0.012, 0.009, 0.0039)
    for (let i of [-1, 0, 1]) edge(b, [V(0.015 * i, -0.013, 0.008), V(0.019 * i, 0.008, 0.008)], 0.0014, ink)
  })
}
export function teenHand(b, s, fingers = [], armor = true) {
  kidHand(b, s, fingers)
  if (!armor) return
  const end = b.p.length
  gloves(b, s)
  if (s > 0) return
  // Keep the vertex order used by the hand seal. Only the relaxed end of
  // the blend changes, so opening the left palm never snaps the fingers.
  for (const [i, f] of fingers.entries()) {
    const len = [0.079, 0.086, 0.076, 0.063][i],
      w = [0.0105, 0.0104, 0.01, 0.009][i]
    const base = V(0.004, -[0.061, 0.064, 0.061, 0.056][i], f.z)
    const bend = [0.663, 0.58, 0.46, 0.356][i]
    const rings = (f.end - f.start) / (14 * 3)
    const centers = path(rings, (t) => {
      const u = t <= 0.8 ? t * 1.12 : t < 1 ? 0.963 : 1,
        a = bend * u - 0.09
      return base.clone().add(V(len * u * sin(a), -len * u * cos(a), 0.007 * (i - 1.45) * u))
    })
    for (let j = 0; j < rings; j++) {
      const axis = centers[Math.min(j + 1, rings - 1)]
        .clone()
        .sub(centers[Math.max(0, j - 1)])
        .normalize()
      const u = axis
        .clone()
        .cross(V(0, 0, 1))
        .normalize()
      const v = u.clone().cross(axis).normalize()
      const radius = w * [1.21, 1.14, 1.05, 1, 1.03, 0.96, 0.98, 0.93, 0.87, 0.72, 0.125][j]
      for (let k = 0; k < 14; k++) {
        const idx = f.start + 3 * (j * 14 + k),
          angle = (TAU * k) / 14
        const normal = u.clone().multiplyScalar(sin(angle)).addScaledVector(v, cos(angle))
        centers[j].clone().addScaledVector(normal, radius).toArray(b.p, idx)
        if (j > 8) normal.addScaledVector(axis, j === 10 ? 8 : 0.71).normalize()
        normal.toArray(b.n, idx)
        const shade = 1 - 0.29 * smooth((Math.abs(normal.z) - 0.59) / 0.35)
        for (let l = 0; l < 3; l++) b.c[(idx * 4) / 3 + l] *= shade
      }
    }
  }
  for (let i = fingers[3].end; i < end; i += 3) {
    const t = smooth((-b.p[i + 1] - 0.038) / 0.048)
    b.p[i] += 0.01 * t
    b.p[i + 1] -= 0.01 * t
    b.p[i + 2] -= 0.025 * t
  }
  b.ball(0.026, -0.042, -0.029, 0.018, 0.021, 0.015, 0xe7a475, skin, 16)
  b.ball(0.018, -0.056, 0, 0.0145, 0.023, 0.039, 0xe9a97e, skin, 24)
  const edgeLoop = path(17, (t) => {
    const a = PI * t
    return V(0.033 * sin(a), -0.046 + 0.006 * sin(a), 0.044 * cos(a))
  })
  pipe(b, edgeLoop, 0.0026, border)
}
// The hilt runs along local Z through the curled fingers.
export function teenGrip(b, s) {
  gloves(b, s)
  for (let i = 0; i < 4; i++) {
    const z = (i - 1.5) * 0.021,
      r = i === 3 ? 0.0095 : 0.0108
    const curl = path(14, (t) => {
      const a = -0.62 + t * 4
      return V(
        s * (-0.024 + (0.031 + 0.011 * (1 - t) ** 4) * cos(a)),
        -0.076 - 0.029 * sin(a),
        z + 0.003 * sin(t * PI),
      )
    })
    const first = b.p.length
    b.pipe(
      curl,
      curl.map((_, j) => r * (1 + 0.07 * cos(j * 1.35))),
      0xebb186,
      skin,
      14,
    )
    // The inside edges between neighbouring fingers receive very little light.
    for (let k = first; k < b.p.length; k += 3) {
      const crevice = smooth((Math.abs(b.n[k + 2]) - 0.58) / 0.39)
      for (let j = 0; j < 3; j++) b.c[(k * 4) / 3 + j] *= 1 - 0.41 * crevice
    }
    b.ball(...curl.at(-1).toArray(), r, r, r, 0xf2bc94, skin, 12)
    pipe(b, curl.slice(0, 8), 0.0121, 0x342b32)
  }
  const thumb = [
    V(-s * 0.013, -0.024, -0.016),
    V(-s * 0.029, -0.039, -0.033),
    V(-s * 0.05, -0.055, -0.042),
    V(-s * 0.062, -0.069, -0.036),
    V(-s * 0.062, -0.081, -0.016),
  ]
  pipe(b, thumb.slice(0, 3), [0.019, 0.018, 0.016], 0x35252a)
  b.pipe(thumb.slice(2), [0.015, 0.014, 0.011], 0xe8a97e, skin, 14)
  b.ball(...thumb.at(-1).toArray(), 0.011, 0.011, 0.011, 0xeab38b, skin, 12)
}
// Inset iron bands bow out at the centre, with a folded rim and lacquer pins.
function scalePlate(b, w, h) {
  const face = ([v, t]) =>
    path(17, (u) =>
      V(w * (u - 0.5), h * (v - 0.11 * (1 - Math.abs(2 * u - 1))), t - 0.013 * (2 * u - 1) ** 2),
    )
  const rows = [
    [-0.49, 0],
    [-0.47, 0.007],
    [-0.42, 0.012],
    [-0.1, 0.014],
    [-0.047, 0.012],
    [0, 0.01],
    [0.05, 0.012],
    [0.38, 0.014],
    [0.47, 0.008],
    [0.495, 0],
  ].map(face)
  const rim = rows[0].concat(
    rows.slice(1, -1).map((r) => r.at(-1)),
    [...rows.at(-1)].reverse(),
    rows
      .slice(1, -1)
      .map((r) => r[0])
      .reverse(),
  )
  b.skin(
    rows,
    (i, j) => tint(steel, [0.51, 0.94, 1.34, 1.26, 0.75, 0.49, 0.98, 1.34, 1.08, 0.61][j]),
    METAL,
    true,
    false,
  )
  frame(b, rim, 0.006, border)
  frame(
    b,
    rim.map((p) => p.clone().add(V(0, 0, 0.004))),
    0.0037,
    steel,
    METAL,
  )
  for (const i of [-1, 1]) {
    const x = w * 0.292 * i
    b.box(x, 0.19 * h, 0.012, 0.013, 0.028, 0.01, brown, 0.002, leather)
    b.box(x, 0.19 * h, 0.019, 0.009, 0.023, 0.008, lace, 0.002, leather)
    stud(b, x, -0.277 * h, 0.012, 0.0051, bronze)
  }
}
function hipGear(b) {
  const belt = harness(
    b,
    [
      [-0.064, 0.205, 0.157, 0.61],
      [-0.046, 0.208, 0.16, 0.9],
      [0.014, 0.204, 0.161],
      [0.049, 0.205, 0.151],
      [0.073, 0.194, 0.148, 0.7],
    ],
    0x49332b,
    leather,
  )
  frame(b, belt[0], 0.005, ink)
  frame(b, belt[4], 0.004, border)
  for (let s of [-1, 1]) {
    const covering = [
      [-0.134, 0.221, 0.169],
      [-0.085, 0.221, 0.168],
      [-0.035, 0.208, 0.161],
    ].map(([y, w, d], j) =>
      path(31, (t) => {
        const a = s * (0.34 + (PI - 0.68) * t)
        return V(w * sin(a), y + (0.087 - 0.043 * j) * cos(a) ** 4, d * cos(a))
      }),
    )
    b.skin(covering, 0x645135, CLOTH, true, false)
    edge(b, covering[0], 0.005, 0x44332b)
    b.place(s * 0.186, -0.101, 0.087, [0.13, 1.01 * s, 0], () => {
      b.box(0, 0, 0, 0.129, 0.15, 0.032, border, 0.009, leather)
      b.box(0, 0, 0.014, 0.112, 0.128, 0.031, 0x684034, 0.007, leather)
      for (let i of [-1, 1]) stud(b, i * 0.038, 0.021, 0.033, 0.007, bronze)
    })
    b.place(
      s * 0.222,
      -0.186,
      0.052,
      [-0.08, 0.39 * s, -0.83 * s],
      () => {
        b.lathe(
          0,
          -0.15,
          0,
          [
            [0, 0.047],
            [0.004, 0.047],
          ],
          border,
          leather,
          28,
        )
        const rings = harness(
          b,
          [
            [-0.15, 0.049, 0.049],
            [-0.121, 0.052, 0.052],
            [-0.112, 0.055, 0.055],
            [-0.1, 0.051, 0.051],
            [0.072, 0.053, 0.053],
            [0.103, 0.051, 0.051],
          ],
          s === 1 ? crimson : 0x493141,
        )
        for (let j of [1, 3, 4, 5]) frame(b, rings[j], 0.0042, j === 4 || j === 1 ? bullion : border)
        for (let i of [1, 3]) {
          const row = rings[i].map((p) => V(p.x, p.y + 0.006, p.z))
          sewing(b, closed(row), 0xeaa86e)
        }
        b.lathe(
          0,
          0.1,
          0,
          [
            [0, 0.049],
            [0.011, 0.046],
            [0.015, 0.042],
          ],
          bone,
          CLOTH,
          32,
        )
        b.lathe(
          0,
          0.115,
          0,
          [
            [0, 0.029],
            [0.004, 0.028],
          ],
          0x282534,
          leather,
          32,
        )
        for (let y of [-0.068, 0.022]) {
          const wrap = harness(
            b,
            [
              [y - 0.014, 0.055, 0.055],
              [y + 0.014, 0.055, 0.055],
            ],
            0x75614d,
          )
          frame(b, wrap[0], 0.0021, border)
          frame(b, wrap[1], 0.0021, border)
        }
      },
      1.18,
    )
  }
  for (let i = 0; i < 10; i++) {
    const theta = (TAU * i) / 10
    b.place(0.222 * sin(theta), 0.011, 0.173 * cos(theta), theta, () => {
      if (i % 2 !== 0 || i === 0) scalePlate(b, 0.133, 0.119)
      else {
        b.box(0, 0, 0, 0.112, 0.081, 0.013, border, 0.006, leather)
        b.box(0, 0, 0.007, 0.109, 0.073, 0.018, steel, 0.006, METAL)
        for (let k of [-1, 1])
          pipe(b, [V(0.052 * k, -0.026, 0.017), V(0, 0, 0.024), V(-0.052 * k, 0.026, 0.017)], 0.0053, lace)
      }
    })
  }
}
function crest(b, r, base, spiral) {
  // The recessed cord and the dark rolled edge stay legible in silhouette.
  b.ball(0, 0, -0.003, r, r, 0.012, border, leather, 20)
  b.ball(0, 0, 0.003, r * 0.91, r * 0.91, 0.009, base, CLOTH, 20)
  b.ring(0, 0, 0.006, r * 0.92, r * 0.92, 0.0028, bullion, METAL, 32, 5)
  const coil = path(54, (t) => {
    const a = 3.38 * PI * t + 1.73
    const radius = r * (0.78 - 0.706 * t)
    return V(radius * sin(a), radius * cos(a), 0.009 + 0.004 * t)
  })
  edge(b, coil, r * 0.104, spiral)
  edge(b, coil.map(p => V(p.x, p.y + 0.003, p.z + r * 0.06)), r * 0.034, 0xff7840)
}
function armoredJacket(b) {
  const strap = sashPath()
  b.lathe(
    0,
    0,
    0,
    [
      [0.457, 0.076, 0.073],
      [0.56, 0.058, 0.06],
      [0.657, 0.065, 0.062],
    ],
    0xebb186,
    skin,
    32,
  )
  const torso = harness(
    b,
    [
      [0, 0.182, 0.128, 0.58],
      [0.052, 0.195, 0.145, 0.69],
      [0.082, 0.189, 0.144],
      [0.104, 0.198, 0.143, 0.93],
      [0.125, 0.189, 0.135, 0.83],
      [0.157, 0.181, 0.13],
      [0.177, 0.184, 0.131, 0.83],
      [0.192, 0.18, 0.129, 0.71],
      [0.235, 0.19, 0.139],
      [0.29, 0.201, 0.145],
      [0.367, 0.19, 0.127],
      [0.428, 0.196, 0.116],
      [0.47, 0.196, 0.104],
      [0.52, 0.139, 0.084],
      [0.55, 0.085, 0.081, 0.61],
    ],
    under,
    CLOTH,
    80,
    (p, a, j) => {
      const t = sin(3 * a + 0.87 * j)
      p.y += 0.006 * t
      const cloth = fabricTension(sin(a), -cos(a), p.y, 0.22, false)
      p.x += sin(a) * (0.003 * cos(5 * a + j * 0.43) + 0.78 * cloth.fold)
      p.z += cos(a) * (0.66 * cloth.fold + 0.83 * cloth.anatomy)
      // The undershirt is compressed beneath the shell and shoulder straps.
      const covered = smooth((p.y - 0.231) / 0.045)
      p.x *= 1 - 0.074 * covered
      p.z *= 1 - 0.09 * covered
      return (0.934 + 0.05 * t + 0.79 * cloth.shade) * strap.contact(p)
    },
  )
  for (let i of [25, 31, 34, 37, 46, 54]) {
    edge(
      b,
      torso.slice(0, 9).map((r) => r[i]),
      i === 34 ? 0.013 : 0.006,
      i === 34 ? ink : 0x75676a,
    )
  }
  const cords = torso.slice(1, 10).map((r, i) => {
    const q = r[i % 2 ? 32 : 36].clone()
    q.z -= 0.014
    stud(b, q.x, q.y, q.z + 0.004, 0.007, bronze)
    return q
  })
  pipe(b, cords, 0.006, border)
  pipe(
    b,
    cords.map((p) => p.clone().add(V(0, 0, -0.004))),
    0.0042,
    lace,
  )
  const vest = harness(
    b,
    [
      [0.246, 0.185, 0.146, 0.73],
      [0.252, 0.196, 0.152, 0.86],
      [0.266, 0.201, 0.152],
      [0.299, 0.204, 0.151],
      [0.332, 0.204, 0.154],
      [0.37, 0.205, 0.154],
      [0.397, 0.208, 0.152],
      [0.434, 0.216, 0.14],
      [0.468, 0.219, 0.122],
      [0.492, 0.211, 0.118],
      [0.516, 0.184, 0.104],
      [0.537, 0.127, 0.089],
      [0.555, 0.074, 0.07, 0.63],
    ],
    jacket,
    CLOTH,
    80,
    (p, a, j) => {
      p.y += 0.011 * sin(2 * a + 0.13 * j) + 0.007 * cos(a * 3 - 0.58 * j)
      const shoulder = smooth((p.y - 0.37) / 0.053)
      const cloth = fabricTension(sin(a), -cos(a), p.y, 0.22, false)
      const fold = 0.004 * sin(5 * a + 0.75 * j) + 0.0023 * sin(7 * a + 0.5 * j) + 0.58 * shoulder * cloth.fold
      p.x += sin(a) * fold
      p.z += cos(a) * (fold + 0.46 * shoulder * cloth.anatomy) + 0.054 * smooth((p.y - 0.474) / 0.042) * smooth((-cos(a) - 0.871) / 0.076)
      const neckShadow = smooth((p.y - 0.418) / 0.093) * cos(a) ** 2
      return (0.99 + fold * 12 + shoulder * (0.52 * cloth.shade - 0.25 * neckShadow)) * strap.contact(p)
    },
  )
  frame(b, vest[6], 0.0029, brown)
  // Two moulded chest plates and the larger rear vest panel.
  const joins = [9, 20, 29, 39, 50, 60, 71]
  const bevel = array(80, (i) => {
    const distance = Math.min(...joins.map((k) => Math.abs(i - k)))
    return smooth(distance / 2.5)
  })
  const bib = harness(
    b,
    [
      [0.232, 0.189, 0.145, 0.61],
      [0.241, 0.203, 0.156, 0.86],
      [0.249, 0.207, 0.158, 0.986],
      [0.283, 0.208, 0.159],
      [0.329, 0.211, 0.161],
      [0.364, 0.217, 0.159],
      [0.382, 0.215, 0.157, 0.94],
      [0.391, 0.21, 0.154, 0.78],
    ],
    0xcd4324,
    leather,
    80,
    (p, a, j, i) => {
      const curve = cos(a) ** 2
      // Round each panel towards the raised binding and recess the joins.
      // Limit the crown to the clearance under the metalwork and the strap.
      const crown = sin((j * PI) / 7) * bevel[i]
      p.x += 0.0037 * sin(a) * crown
      p.z += 0.0026 * cos(a) * crown
      // Bend by actual height. The last three rings are very close together
      // and bending by row number turned the upper lip inside out at the sides.
      const rise = clamp((p.y - 0.232) / 0.159)
      p.y += 0.008 * sin(3 * a) + 0.012 * curve - 0.071 * (1 - curve) * rise ** 1.4
      return (0.762 + 0.312 * crown + 0.042 * cos(6 * a)) * strap.contact(p)
    },
  )
  for (const j of [1, 6]) {
    frame(b, bib[j], 0.0056, border)
    frame(
      b,
      bib[j].map((p) => V(p.x * 1.024, p.y, p.z * 1.024)),
      0.0035,
      j === 6 ? bone : 0xe79160,
    )
  }
  const rim = bib.at(-1)
  b.skin([rim, rim.map((p) => V(0.9 * p.x, p.y - 0.004, 0.9 * p.z))], brown, leather)
  sewing(b, closed(bib[2]), 0xeeac73)
  for (const i of joins)
    edge(
      b,
      bib.map((r) => r[i]),
      0.0036,
      brown,
    )
  // The smaller swirls follow the curve of the lacquered plates.
  for (const [a, y, size] of [
    [3.71, 0.283, 0.029],
    [3.93, 0.334, 0.021],
    [2.5, 0.317, 0.033],
    [2.94, 0.284, 0.026],
    [0.63, 0.304, 0.024],
    [-0.77, 0.331, 0.033],
  ]) {
    const pattern = path(52, (t) => {
      const radius = size * (1 - t),
        u = a + (radius * sin(10 * t)) / 0.191
      return V(0.214 * sin(u), y + radius * cos(10 * t), 0.164 * cos(u))
    })
    edge(b, pattern, 0.0046, 0xf6af60)
  }
  b.place(-0.071, 0.332, -0.157, PI + 0.28, () => crest(b, 0.057, 0xeb401f, 0x491929))
  b.place(-0.05, 0.361, 0.159, -0.21, () => crest(b, 0.081, 0xee4025, 0x451729))
  const neck = harness(
    b,
    [
      [0.463, 0.107, 0.116],
      [0.521, 0.095, 0.089],
      [0.573, 0.089, 0.084],
      [0.61, 0.086, 0.084],
    ],
    under,
    CLOTH,
    48,
  )
  for (let r of neck) frame(b, r, 0.003, border)
  // A cutaway at the front of the high collar frames the chin.
  const collar = [
    [0.45, 0.132, 0.137],
    [0.458, 0.137, 0.138],
    [0.497, 0.128, 0.123],
    [0.54, 0.122, 0.113],
    [0.583, 0.117, 0.11],
    [0.599, 0.113, 0.108],
  ].map(([y, w, d], j) =>
    path(58, (t) => {
      const a = (t - 0.5) * (TAU - 0.69 - 0.059 * j)
      const fold = 0.009 * sin((j * PI) / 5) * sin(4 * a + j * 0.64)
      // Flare the back of the stand collar over the shoulder yoke,
      // and roll the bottom edge back into the vest. A loose lining
      // used to leave a strip of empty space below the nape.
      const rear = smooth((cos(a) + 0.12) / 0.74)
      const foot = rear * [0.82, 1, 0.66, 0.11, 0, 0][j]
      const spread = 0.055 * foot
      const roll = rear * [0.010, 0.019, 0.016, 0.009, 0.002, 0][j]
      const p = V((w + fold + spread) * sin(a),
        y + 0.009 * cos(a) + foot * (0.049 * sin(a) ** 2 - 0.018),
        (d + fold + roll) * cos(a))
      const pressure = smooth((p.x - 0.045) / 0.033) * smooth((p.z - 0.005) / 0.043)
      p.z -= 0.023 * pressure * smooth((0.536 - y) / 0.063)
      p.dye = 1.03 + fold * 13 - 0.16 * Math.max(0, -cos(a)) ** 3 - 0.26 * (1 - j / 5) +
        rear * [-0.24, 0.12, -0.02, 0.03, 0, 0][j]
      p.dye *= strap.contact(p)
      return p
    }),
  )
  b.skin(collar, (i, j) => tint(jacket, collar[j][i].dye), CLOTH, true, false)
  // The cutaway exposes the inside of the stand collar, especially when
  // looking down at the player. Close its two ends and turn the rim in.
  const lining = collar.map((r) => r.map((p) => V(0.934 * p.x, p.y - 0.003, 0.934 * p.z)))
  // Return the underside through the orange cloth. Both edges share
  // the same chest space and follow the curve when the torso turns.
  const roll = collar[0].map((p) => V(0.84 * p.x, p.y - 0.006, 0.83 * p.z))
  b.skin([roll, collar[0]], 0x983f27, CLOTH, true, false)
  const rear = collar[1].slice(14, 44).map((p, i) => {
    const turn = smooth((3 - Math.min(i, 29 - i)) / 3)
    return V(p.x * (1 - 0.12 * turn), p.y - turn * 0.006, p.z * (1 - 0.18 * turn))
  })
  pipe(b, rear, 0.0045, 0x8e3924)
  edge(b, rear.map(p => V(p.x * 1.009, p.y + 0.005, p.z * 1.009)), 0.0026, 0xffb358)
  b.skin(lining.slice().reverse(), (i, j) => tint(under, 0.94 - 0.066 * j), CLOTH, true, false)
  b.skin([collar.at(-1), lining.at(-1)], brown, leather, true, false)
  for (const i of [0, collar[0].length - 1])
    b.skin([collar.map((r) => r[i]), lining.map((r) => r[i])], brown, leather, true, false)
  const piping = collar
    .slice(0, -1)
    .map((r) => r[0])
    .concat(
      collar.at(-1),
      collar
        .slice(0, -1)
        .map((r) => r.at(-1))
        .reverse(),
    )
  pipe(b, piping, 0.0074, border)
  pipe(
    b,
    piping.map((p) => V(p.x * 1.035, p.y + 0.003, p.z * 1.035)),
    0.0043,
    bone,
  )
  for (let j of [0, 1]) {
    const y = 0.487 + j * 0.056,
      z = -0.14 + 0.025 * j,
      w = j === 1 ? 0.06 : 0.082
    b.box(0, y, z, w * 2, 0.031, 0.018, border, 0.004, leather)
    b.box(0, y, z - 0.007, w * 1.91, 0.022, 0.012, lace, 0.002, leather)
    for (let i of [-1, 1]) stud(b, w * 0.88 * i, y, z - 0.014, 0.006, bronze)
  }
  sash(b, strap.line)
}
function sashPath() {
  const anchors = [
    [-0.194, 0.164, 0],
    [-0.178, 0.167, -0.074],
    [-0.135, 0.173, -0.113],
    [-0.066, 0.183, -0.14],
    [-0.009, 0.202, -0.158],
    [0.038, 0.234, -0.172],
    [0.069, 0.274, -0.172],
    [0.092, 0.326, -0.165],
    [0.117, 0.381, -0.154],
    [0.129, 0.431, -0.127],
    [0.143, 0.494, -0.1],
    [0.145, 0.53, -0.071],
    [0.141, 0.543, -0.034],
    [0.139, 0.549, 0.018],
    [0.133, 0.539, 0.069],
    [0.119, 0.508, 0.105],
    [0.098, 0.431, 0.138],
    [0.069, 0.377, 0.162],
    [0.039, 0.318, 0.164],
    [-0.01, 0.272, 0.164],
    [-0.082, 0.216, 0.146],
    [-0.143, 0.186, 0.118],
    [-0.181, 0.175, 0.064],
  ].map((p) => V(...p))
  const line = new CatmullRomCurve3(anchors, true).getPoints(2 * anchors.length).slice(0, -1)
  // The strap and the three layers underneath share a bone. Bake their
  // narrow contact shadow once, measured from the actual strap centreline.
  const contact = (p) => {
    let d2 = 0.065 ** 2
    for (const q of line) d2 = Math.min(d2, q.distanceToSquared(p))
    return 0.58 + 0.42 * smooth((Math.sqrt(d2) - 0.034) / 0.031)
  }
  return { line, contact }
}
function sash(b, line) {
  const ribbon = line.map((p, j) => {
    const axis = line[(j + 1) % line.length]
      .clone()
      .sub(line[(j + line.length - 1) % line.length])
      .normalize()
    const outward = V(0.28 * p.x, Math.max(0, p.y - 0.469) * 1.8, p.z)
    if (p.x < -0.14) outward.x = 0.72 * p.x
    outward.normalize()
    const tangent = axis.clone().cross(outward).normalize()
    return path(13, (u) =>
      p
        .clone()
        .addScaledVector(tangent, (u - 0.5) * 0.068)
        .addScaledVector(outward, 0.005 + 0.004 * sin(u * PI)),
    )
  })
  ribbon.push(ribbon[0])
  b.skin(
    ribbon,
    (i) =>
      [
        border,
        bronze,
        0xb78857,
        0xbe9163,
        0xba8d62,
        0x916145,
        0x604130,
        0x916145,
        0xba8d62,
        0xbe9163,
        0xb78857,
        bronze,
        border,
      ][i],
    leather,
    true,
    false,
  )
  for (let i of [0, 12])
    pipe(
      b,
      ribbon.map((r) => r[i]),
      0.0037,
      border,
    )
  for (let i of [2, 10])
    sewing(
      b,
      ribbon.map((r) => r[i]),
      0xeabc83,
    )
  b.place(0.131, 0.453, -0.134, [0.39, -0.295, -0.189], () => {
    for (let i of [-1, 1]) {
      b.box(i * 0.044, 0, 0, 0.01, 0.079, 0.014, steel, 0.003, METAL)
      b.box(0, i * 0.034, 0, 0.094, 0.011, 0.014, steel, 0.002, METAL)
    }
    b.box(0, 0.01, -0.004, 0.007, 0.054, 0.009, bronze, 0.002, METAL)
  })
}
function armoredArm(b, s) {
  const base = harness(
    b,
    [
      [-0.35, 0.033, 0.036],
      [-0.323, 0.061, 0.062],
      [-0.284, 0.073, 0.071],
      [-0.227, 0.068, 0.071],
      [-0.167, 0.069, 0.075],
      [-0.122, 0.069, 0.074],
      [-0.07, 0.075, 0.078],
      [0.018, 0.059, 0.059],
    ],
    under,
    CLOTH,
    48,
  )
  for (let j of [2, 4, 5]) frame(b, base[j], 0.003, border)
  const rows = harness(
    b,
    [
      [-0.126, 0.077, 0.081, 0.61],
      [-0.12, 0.084, 0.085, 0.82],
      [-0.108, 0.085, 0.087],
      [-0.08, 0.087, 0.09],
      [-0.051, 0.088, 0.092],
      [-0.026, 0.085, 0.09],
      [0, 0.081, 0.084],
      [0.025, 0.075, 0.074],
      [0.05, 0.06, 0.063],
      [0.073, 0.042, 0.044],
      [0.081, 0.018, 0.021],
      [0.079, 0.001, 0.001],
    ],
    jacket,
    CLOTH,
    48,
    (p, a, j) => {
      p.y += 0.006 * sin(2 * a - j * 0.196)
      p.x -= s * 0.021 * smooth((p.y + 0.031) / 0.11)
      const f = 0.006 * sin(4 * a + j * 0.98) * smooth((0.04 - p.y) / 0.091)
      p.x += sin(a) * f
      p.z += cos(a) * f
      return 0.96 + f * 10
    },
  )
  // Rolled, overlapping leather scales wrap the sleeve caps. The upper
  // binding is sewn directly onto the jacket, the lower one stands proud.
  for (const [j, dye] of [[1, 0x592634], [3, 0x94332b]]) {
    const facing = path(5, (t) => rows[j].map((p, i) => {
      const q = p.clone().lerp(rows[j + 2][i], t)
      const curve = 1.108 - 0.093 * t + 0.045 * sin(t * PI)
      return V(q.x * curve, q.y - 0.014 + t * 0.009, q.z * curve)
    }))
    b.skin(facing, (i, k) => tint(dye, [0.61, 1, 1.18, 1, 0.81][k]), leather)
    b.skin([facing[0], rows[j]], border, leather)
    frame(b, facing[0], 0.0043, border)
    frame(b, facing[1], 0.0026, bullion)
    for (const i of [5, 19]) {
      const p = facing[2][s < 0 ? 48 - i : i]
      stud(b, p.x, p.y, p.z, 0.008, bullion)
    }
  }
  b.place(s * 0.088, -0.022, -0.026, s * 1.87, () => crest(b, 0.044, 0xcd3023, 0x351523))
  for (let i of [5, 19])
    edge(
      b,
      rows.slice(1, 10).map((r) => r[s < 0 ? 48 - i : i]),
      0.0024,
      brown,
    )
  const laces = path(9, (t) => {
    const a = PI - (0.4 + 0.68 * (Math.round(t * 8) % 2)) * s
    return V(0.077 * sin(a), -0.273 + 0.14 * t, 0.079 * cos(a))
  })
  for (let q of laces) stud(b, q.x, q.y, q.z, 0.006, bronze)
  pipe(b, laces, 0.0039, lace)
  if (s > 0)
    for (let y of [-0.213, -0.148])
      b.place(0.065, y, -0.041, [0, PI * 0.698, 0], () => scalePlate(b, 0.131, 0.078))
}
function armoredSleeve(b, s) {
  const arm = harness(
    b,
    [
      [-0.277, 0.034, 0.039, 0.71],
      [-0.261, 0.045, 0.047],
      [-0.231, 0.048, 0.057],
      [-0.201, 0.051, 0.056],
      [-0.128, 0.063, 0.071],
      [-0.071, 0.067, 0.073],
      [-0.04, 0.074, 0.076],
      [-0.011, 0.077, 0.078],
      [-0.0105, 0.074, 0.075],
    ],
    0x893b29,
    leather,
    48,
    (p, a, j) => {
      p.y += 0.004 * sin(2 * a + j * 0.54)
      return 0.93 + 0.064 * sin(4 * a + j)
    },
  )
  // Let the dark shirt meet the bracer under its binding, even with
  // a bent elbow. The leather should not poke through the shirt.
  const inside = arm[8].map(p => V(p.x * 0.54, 0.023, p.z * 0.54))
  b.skin([arm[8], inside], under, CLOTH)
  for (const j of [1, 2, 6, 7]) frame(b, arm[j], j === 7 ? 0.0065 : 0.004, border)
  frame(b, arm[3], 0.005, copper)
  for (const i of [6, 17, 30, 43]) {
    const seam = arm.slice(3, 7).map((row) => row[i])
    pipe(b, seam, 0.0027, border)
    sewing(
      b,
      arm.slice(3, 7).map((row) => row[i + 1]),
      0xdb9451,
    )
  }
  b.place(0.06 * s, -0.133, 0, [0.1, PI * 0.5 * s, 0.12 * s], () => {
    b.box(0, 0, 0, 0.093, 0.198, 0.016, border, 0.008, leather)
    b.box(0, 0, 0.012, 0.087, 0.188, 0.014, plate, 0.006, METAL)
    for (let k of [-1, 1]) {
      stud(b, 0, 0.079 * k, 0.021, 0.006, lace)
      edge(b, [V(k * 0.036, -0.077, 0.02), V(k * 0.036, 0.077, 0.02)], 0.0019, steel)
    }
  })
  b.place(0.046 * s, -0.245, 0, PI * 0.5 * s, () => b.box(0, 0, 0, 0.073, 0.032, 0.016, bronze, 0.004, METAL))
}
