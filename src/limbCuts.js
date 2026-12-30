import { sin, cos, clamp, mix, tint, CLOTH } from './geo.js'
import { crease, shell, piping, thigh, tape, legwarmer } from './fittedLimbs.js'
import { harness, shin } from './gaiters.js'

const SKIN = 22
const bell = (x) => Math.exp(-x * x)
const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x))
const size = (v) => clamp(v.shoulder / 0.18, 0.87, 1.3)
const strong = (v) =>
  [
    'bee',
    'guy',
    'jugo',
    'kisame',
    'iwabee',
    'asuma',
    'boro',
    'deepa',
    'raikage4',
    'raikage2',
    'han',
    'doki',
    'kinshiki',
    'choza',
    'ginkaku',
    'kinkaku',
    'bluebee',
  ].includes(v.character)
export const close = (v) =>
  ['bare', 'short', 'mesh', 'rolled', 'armour', 'layer'].includes(v.sleeves) ||
  (v.jacket === 'flak' && (v.gloves || v.character === 'asuma'))
const flowing = (v) => ['bell', 'wide', 'cloak'].includes(v.sleeves)
const athletic = (v) => v.legs === 'orange' || v.character === 'sai'
const jointWidth = (v) => size(v) * (flowing(v) ? 64 : close(v) ? 44 : athletic(v) ? 46 : 53)

// Trace the biceps, deltoid and triceps separately. Cloth takes up slack
// across the inside of the elbow but remains taut over the shoulder.
export function upper(b, v, s, c, exposed) {
  const pivot = v.playable ? -304 : -301
  const w = jointWidth(v),
    broad = flowing(v),
    k = size(v)
  const muscle = strong(v) ? 1.11 : 1
  const underSleeve = ['rolled', 'mesh', 'short', 'layer'].includes(v.sleeves)
  const cap = k * (underSleeve ? 49 : broad ? 76 : exposed ? 60 : 68)
  const belly = k * (broad ? 68 : exposed ? 49 : athletic(v) ? 51 : 58) * muscle
  const r = [
    [pivot, w, 1.12 * w],
    [pivot + 13, w, 1.12 * w, 1],
    [pivot + 28, w * 0.97, w * 1.1, 2, 1, 0.97],
    [pivot + 41, w * 1.01, w * 1.15, 3, 1, 1.02],
    [-248, w * 1.03, w * 1.17, 4, 0, 0.98],
    [-235, belly * 0.93, belly * 1.08, 4, 1],
    [-219, belly * 0.94, belly * 1.12, 3, 2],
    [-200, belly * 0.98, belly * 1.16, 2, 2],
    [-174, belly, belly * 1.2, 0, 1],
    [-151, belly * 1.02, belly * 1.19, -1, 0],
    [-131, belly, belly * 1.16, -2, 0],
    [-115, belly * 0.99, belly * 1.14, -2, 1, 0.99],
    [-96, mix(belly, cap, 0.28), belly * 1.19, -1, 2],
    [-76, mix(belly, cap, 0.54), cap * 1.073, 0, 4],
    [-53, cap * 0.95, cap * 1.14, 0, 5],
    [-31, cap, cap * 1.16, 0, 4],
    [-12, cap * 1.02, cap * 1.16, 0, 1],
    [7, cap, cap * 1.1, 1, -2],
    [25, cap * 0.91, cap * 0.98, 1, -6],
    [43, cap * 0.76, cap * 0.8, 1, -11],
    [56, cap * 0.53, cap * 0.57, 2, -16],
    [64, cap * 0.33, cap * 0.32, 2, -18],
    [67, 1, 2, 2, -20],
  ]
  return shell(
    b,
    v,
    s,
    r,
    c,
    exposed ? SKIN : CLOTH,
    (p, a, f, o) => {
      const y = p.y,
        u = smooth((y - pivot) / 65) * smooth((66 - y) / 74)
      const head = bell((y + 110 + 49 * o - 14 * f) / 44)
      p.x += sin(a) * u * (5 * o * head - 3 * bell((y + 151) / 17) * clamp(o))
      p.z += u * (5 * bell((y + 193) / 49) * clamp(-f) - 6 * bell((y + 166) / 53) * clamp(f))
      p.shade *=
        1 - u * (0.12 * head * clamp(-o + 0.15) + 0.09 * bell((o - 0.64) / 0.22) * bell((y + 179) / 64))
      // The biceps tapers into the elbow at a different height to the
      // triceps. Compress fabric over the ridge of the upper arm.
      const cut = bell((y + 83 + 46 * o - 17 * f) / 19) * clamp(o + 0.485)
      const flex = clamp(f) ** 2 * bell((y + 163 + 21 * o) / 63)
      const outer = clamp(o) * bell((f - 0.28) / 0.2) * bell((y + 176) / 79)
      const depth = u * (exposed ? 1 : 0.64)
      p.x += s * depth * (2.3 * clamp(o) * bell((y + 16) / 53) - 3 * cut - 2.8 * outer)
      p.z -= depth * 3.1 * flex
      p.shade *= 1 + depth * (0.026 * flex - 0.097 * cut - 0.081 * outer)
      // Leave space under the cap of a short sleeve. A bare shoulder
      // reaches the deltoid apex, the hidden skin ends under the fabric.
      if (underSleeve && y > -96) {
        const seat = smooth((y + 96) / 110)
        p.y -= 0.022 * seat * (y + 96) + 10 * seat
        p.x += s * 8 * seat
        return
      }
      if (exposed) return
      const slack = (broad ? 1.18 : athletic(v) ? 0.55 : 0.85) * u
      crease(p, a, 3.14, y + 250 - 20 * o, 12, slack * 6)
      crease(p, a, 0, y + 224 - 29 * o, 14, slack * 7)
      crease(p, a, 1.57 * s, y + 208 + 37 * f, 17, slack * 6)
      crease(p, a, 3.14, y + 92 + 53 * o, 13, slack * 5)
      crease(p, a, 1.22 * s, y + 121 - 35 * f, 13, slack * 3)
      const ridge = slack * (cos(5 * a + 0.012 * y + s) + 0.46 * cos(9 * a - 0.011 * y))
      p.x += 2.6 * ridge * sin(a)
      p.z += 2.6 * ridge * cos(a)
      p.shade *= 1 + 0.06 * ridge
    },
    { pivot },
  )
}

export function lower(b, v, s, col, cuff, jonin) {
  const w = jointWidth(v),
    wide = flowing(v),
    tight = close(v)
  const wr = v.playable ? -267 : -256
  const r = cuff * 1000
  const base = tight || athletic(v) ? (strong(v) ? 53 : 48) : 60
  const m = base * size(v)
  let rows = wide
    ? [
        [wr - 5, r * 0.98, r * 1.07, 30, 1, 0.77, 5],
        [wr + 1, r, r * 1.09, 30, 1, 1.06, 5],
        [wr + 13, r * 0.99, r * 1.07, 28, 2, 1, 5],
        [wr + 22, r * 0.96, r * 1.04, 27, 2, 0.92, 6],
        [-214, r * 0.94, r * 1.02, 24, 1, 1, 7],
        [-181, r * 0.9, r * 0.98, 21, 0, 1, 7],
        [-149, r * 0.86, r * 0.94, 16, 0, 0.98, 9],
        [-121, r * 0.82, r * 0.91, 12, 1, 1.02, 9],
        [-103, mix(r, w, 0.59), mix(r, w, 0.59) * 1.12, 8, 2],
        [-82, mix(r, w, 0.7), mix(r, w, 0.7) * 1.13, 5, 2],
        [-61, w * 1.07, w * 1.2, 3],
        [-44, w * 1.05, w * 1.17, 3],
      ]
    : [
        [wr, 29, 25],
        [wr + 12, 30, 26, 0, 0, 0.96],
        [wr + 25, 31, 28, 0, 0, 1],
        [wr + 42, 32, 31],
        [-190, m * 0.69, m * 0.7, -1, 1],
        [-167, m * 0.74, m * 0.8, -2, 1],
        [-143, m * 0.8, m * 0.88, -3, 1],
        [-117, m * 0.91, m * 0.99, -4, 2],
        [-93, m * 0.98, m * 1.06, -4, 3],
        [-76, m, m * 1.09, -3, 3],
        [-60, m * 0.99, m * 1.09, -2, 3],
        [-46, mix(m, w, 0.22), mix(m, w, 0.22) * 1.11, -1, 3],
      ]
  if (!tight && !wide)
    rows.splice(
      0,
      4,
      [wr, r * 0.75, r * 0.79, 0, 0, 0.69],
      [wr + 5, r * 0.93, r * 0.97],
      [wr + 23, r * 0.98, r * 1.08],
      [wr + 37, r, r * 1.09, 0, 0, 0.9],
      [-207, r * 1.05, r * 1.11],
    )
  rows.push(
    [-32, mix(w, wide ? w : m, 0.42), mix(w, wide ? w : m, 0.42) * 1.12, 1, 2],
    [-16, w * 1.01, w * 1.14, 1],
    [0, w, w * 1.12],
  )
  // The turned cuff and its hidden return are part of the deforming sleeve.
  // Change material under the lip so the elbow never exposes a bare patch.
  const start = b.c.length
  if (jonin) {
    const f = size(v)
    rows = [
      ...rows.slice(0, 6),
      [-147, 43 * f, 48 * f, -2, 2, 0.77],
      [-142, 46 * f, 52 * f, -2, 2, 0.62],
      [-144, 55 * f, 62 * f, -2, 2, 0.61, 3],
      [-140, 61 * f, 67 * f, -2, 2, 1.04, 3],
      [-125, 62 * f, 69 * f, -3, 3, 1, 3],
      [-113, 58 * f, 65 * f, -3, 3, 0.77, 4],
      [-105, 59 * f, 67 * f, -3, 3, 0.97, 4],
      [-87, 58 * f, 65 * f, -2, 2, 1.02, 4],
      [-73, 56 * f, 63 * f, 0, 2, 0.93, 3],
      [-55, 54 * f, 60 * f, 1, 2],
      ...rows.slice(-3),
    ]
  }
  const surface = shell(
    b,
    v,
    s,
    rows,
    col,
    col === v.skin ? SKIN : CLOTH,
    (p, a, f, o) => {
      const y = p.y
      const u = smooth(-y / 55) * (wide ? 1 : smooth((y - wr) / 58))
      if (jonin && y > -114) {
        crease(p, a, 0, y + 77 - 18 * o, 11, 6 * u)
        crease(p, a, 1.6 * s, y + 96 - 35 * f, 13, 5 * u)
      }
      if (tight) {
        const muscle = bell((y + 104 + 23 * o) / 62)
        p.x += s * u * (2.5 * muscle + 1.5 * o * bell((y + 188) / 36))
        p.shade *=
          1 - u * (0.075 * bell((o - 0.53 - y * 0.0008) / 0.19) * clamp(f + 0.2) + 0.052 * clamp(-o) * muscle)
        return
      }
      p.x += s * u * 1.6 * bell((y + 113 + 18 * o) / 53)
      p.z -= clamp(f) * u * 2.7 * bell((y + 119 + 18 * o) / 43)
      const ridge = u * (cos(6 * a - 0.009 * y + s) + 0.47 * sin(9 * a + 0.009 * y))
      const fold = wide ? 5.8 : 2.7
      p.x += fold * sin(a) * ridge
      p.z += fold * cos(a) * ridge
      p.shade *= 1 + 0.086 * ridge
      crease(p, a, 1.6 * s, y + 114 - 39 * f, 16, 7 * u)
      crease(p, a, 3.14, y + 84 + 28 * o, 13, 5 * u)
      crease(p, a, 0, y + 69 - 34 * o, 11, 6 * u)
      if (!wide) crease(p, a, 1.6 * s, y + 188 + 22 * f, 12, 6 * u)
    },
    { pivot: 0, lower: true, root: tight ? wr : undefined },
  )
  if (jonin) {
    const n = surface[0].length
    for (let j = 7; j < surface.length; j++)
      for (let i = 0; i < n; i++) {
        const idx = start + 4 * (j * n + i)
        const c = tint(v.pants, surface[j][i].shade)
        b.c[idx] = (c >> 16) & 255
        b.c[idx + 1] = (c >> 8) & 255
        b.c[idx + 2] = c & 255
        b.c[idx + 3] = CLOTH
      }
    if (v.mid) piping(b, surface[9], tint(v.pants, 0.59), 0.002)
  }
  return surface
}
const cut = (v) => {
  const narrow = !!(v.fitted || v.legs === 'orange' || v.shorts || v.legs === 'net')
  const knee = clamp((v.waist / 0.157) ** 0.43, 0.9, 1.15)
  const hip = clamp((v.waist / 0.156) ** 0.52, 0.88, 1.17)
  return { knee, hip, narrow, shorts: v.shorts }
}

export function trousers(b, v, s, sock) {
  const shape = cut(v)
  if (v.shorts) {
    const pivot = v.playable ? -426 : -423
    const a = shape.knee
    const stocking = v.legs === 'stocking'
    const cloth = [
      [pivot, 53, 60],
      [pivot + 15, 54, 60, -2],
      [pivot + 32, 53, 59, -2],
      [pivot + 47, 52, 58, -1],
      [-359, 52, 59],
      [-337, 55, 64, 1],
      [-315, 59, 68, 1],
      [-301, 61, 72, 1],
      [-293, 62, 73, 1],
      [-287, 64, 74, 1],
    ]
    const bare = [
      [-285, 63, 73, 1],
      [-264, 67, 78, 2],
      [-238, 70, 82, 2],
      [-198, 74, 87, 1],
    ]
    const flesh = (rows, c, m, joint) =>
      shell(
        b,
        v,
        s,
        rows.map(([y, w, d, z]) => [y, w * a, d * a, z]),
        c,
        m,
        (p, ang, f, o) => {
          const u = smooth((p.y - pivot) / 58)
          p.z -= u * clamp(f) * (o * 3 + 3)
          p.x += s * u * (3 * clamp(o) - 4 * clamp(-o) * bell((p.y + 323) / 41))
          p.shade *= 1 - 0.15 * smooth((p.y + 267) / 39)
        },
        joint,
      )
    const joint = { pivot, knee: true }
    if (stocking) {
      const r = flesh(cloth, sock, CLOTH, joint)
      flesh([[-302, 58, 68, 1], ...bare], v.skin, SKIN)
      if (v.mid) piping(b, r.at(-1), tint(sock, 0.73), 0.003)
    } else flesh([...cloth, ...bare], v.skin, SKIN, joint)
  }
  const rows = thigh(b, v, s, shape)
  if (v.shorts && v.mid) piping(b, rows[1], tint(v.pants, 0.7), 0.002)
  if (v.pouch && s > 0) harness(b, v, s, !!v.shorts)
  return rows
}

export function greave(b, v, s, c, skin) {
  const { legs, pants } = v
  const { narrow, knee } = cut(v)
  const w = knee * (narrow ? 53 : 72),
    d = knee * (narrow ? 60 : 78)
  const cropped = ['cropped', 'wraps', 'geta', 'boots'].includes(legs) && !v.shorts
  const loose = legs === 'loose'
  const k = knee
  const calf = [
    [-416, 41, 49],
    [-379, 40, 47],
    [-344, 39, 45, 1],
    [-317, 38, 44, 2],
    [-284, 39, 47, 3],
    [-249, 42, 51, 5],
    [-216, 45, 54, 7],
    [-188, 49, 58, 9],
    [-164, 53, 61, 10],
    [-142, 56, 63, 10],
    [-119, 57, 62, 9],
    [-92, 56, 61, 8],
    [-74, 54, 59, 6],
    [-55, 53, 58, 4],
  ].map(([y, x, z, o]) => [y, x * k, z * k, o])
  const cap = [
    [-37, w * 0.98, d, 2],
    [-22, w, d * 1.03, 0],
    [-12, w, d * 1.013, 0],
    [0, w, d],
  ]
  let rows
  const folds = (p, a, f, o) => {
    const y = p.y,
      u = smooth(-y / 60)
    const wave = (cos(5 * a - y * 0.009) + 0.38 * sin(8 * a + 0.016 * y)) * u
    p.x += sin(a) * wave * 3.4
    p.z += cos(a) * wave * 3.4
    p.shade *= 1 + 0.07 * wave
    crease(p, a, 0, y + 77 - 28 * o, 13, 6 * u)
    crease(p, a, 1.58 * s, y + 113 + 35 * f, 15, 7 * u)
    crease(p, a, 3.14, y + 159 + 32 * o, 14, 8 * u)
    if (loose) crease(p, a, 1.57 * s, y + 352 - 48 * f, 21, 8 * u)
  }
  if (cropped || loose) {
    const y = loose ? -415 : -210,
      r = k * (loose ? 82 : 65)
    const profile = [
      [y, r - 9, r, 4, 0, 0.58, 4],
      [y + 5, r, r * 1.09, 4, 0, 0.97, 4],
      [y + 16, r + 1, r * 1.1, 5, 0, 1.05, 4],
      [y + 27, r - 2, r * 1.09, 6, 0, 0.85, 6],
      [y + 40, r + 6, r * 1.21, 6, 1, 1, 7],
      [y + 54, r + 9, r * 1.26, 6, 1, 1, 8],
    ]
    if (loose)
      profile.push([-315, r + 3, r * 1.14, 6, 0, 1, 5], [-261, r, r * 1.13, 5], [-182, r, r * 1.11, 4])
    profile.push(
      [-139, 79 * k, 88 * k, 7, 0, 1, 8],
      [-121, 80 * k, 90 * k, 6, 1, 1, 7],
      [-99, 78 * k, 87 * k, 5, 0, 0.98, 6],
      [-83, 75 * k, 84 * k, 4, 1, 0.97, 6],
      [-68, 74 * k, 84 * k, 3, 0, 1, 4],
      [-54, 73 * k, 82 * k, 3],
      ...cap,
    )
    rows = shell(b, v, s, profile, pants, CLOTH, folds, { pivot: 0, knee: true, lower: true })
    if (v.mid) piping(b, rows[1], tint(pants, 0.65), 0.002)
    if (legs === 'boots') shin(b, { ...v, character: 'naruto' }, s, true)
    else if (!loose) shell(b, v, s, calf.slice(0, 9), c, skin ? SKIN : CLOTH)
  } else {
    if (!narrow)
      for (const row of calf) {
        const u = smooth((row[0] + 156) / 125)
        row[1] = mix(row[1], w, u)
        row[2] = mix(row[2], d, u)
      }
    rows = shell(
      b,
      v,
      s,
      [...calf, ...cap],
      c,
      skin ? SKIN : CLOTH,
      (p, a, f, o) => {
        const u = smooth(-p.y / 64) * smooth((p.y + 375) / 119)
        p.x -= s * 3.4 * u * clamp(-o) * bell((p.y + 149) / 59)
        p.z -= u * clamp(f) ** 5 * 2.6
        p.shade *= 1 - 0.083 * u * clamp(f) * bell((o + 0.25) / 0.15)
      },
      { pivot: 0, knee: true, lower: true },
    )
  }
  if (legs === 'orange') legwarmer(b, v, s)
  if (legs === 'wraps' || legs === 'white') {
    const points = [
      [-349, 45, 51],
      [-280, 46, 54, 3],
      [-219, 53, 62, 7],
      [-183, 57, 67, 9],
    ]
    if (legs === 'white') points.push([-139, 63, 70, 10], [-85, 71, 79, 6], [-48, 76, 83, 2])
    tape(
      b,
      v,
      s,
      points.map(([y, x, z, h]) => [y, x * k, z * k, h]),
      legs === 'white' ? 14 : 8,
      0xe0d3bd,
    )
  }
  return rows
}
