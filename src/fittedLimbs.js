import { V, array, tint, sin, cos, TAU, clamp, mix, CLOTH } from './geo.js'

const SKIN = 22,
  LEATHER = 23
const sq = (x) => x * x
const bell = (x) => Math.exp(-sq(x))
const ease = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x))
const linen = 0xe5e2d9
export const tailored = (v) => v.character === 'lee' || v.character === 'gaara'

// Sections in millimetres. Offset the centre of each one independently
// to trace the muscles, instead of widening the whole arm or leg equally.
// Entries are height, width and depth radii, back and lateral offsets,
// local dye, and an optional wave carried through the folds of a garment.
export function shell(b, v, s, profile, color, mat, warp, joint) {
  const n = v.hi ? (v.character === 'zabuza' ? 64 : 32) : v.mid ? 16 : 8
  const start = b.p.length
  const rings = profile.map(([y, w, d, z = 0, x = 0, k = 1, tilt = 0], j) =>
    array(n, (i) => {
      const a = (TAU * i) / n
      const front = -cos(a),
        outer = s * sin(a)
      const p = V(s * x + w * sin(a), y + tilt * (0.68 * outer + 0.38 * sin(2 * a + s * 0.4)), z - d * front)
      p.shade = k
      warp?.(p, a, front, outer, j)
      p.multiplyScalar(0.001)
      return p
    }),
  )
  b.skin(rings, (i, j) => tint(color, rings[j][i].shade), mat)
  if (joint) {
    const { knee, lower, pivot, hand, root } = joint
    // Exactly the same tangent across both sides of the common row.
    for (let j = 0; j < profile.length; j++) {
      if (joint.hip && profile[j][0] > -150) {
        const first = start + j * n * 3
        const weight = ease((profile[j][0] + 150) / 239)
        ;(b.flexRings ??= []).push({ first, end: first + n * 3, side: s, hip: true, lower: true, weight })
        continue
      }
      const wrist = hand || (root !== undefined && profile[j][0] < root + 48)
      const gap = Math.abs(profile[j][0] - (wrist && !hand ? root : pivot))
      const weight = 0.5 * ease(1 - gap / (wrist ? 38 : knee ? 73 : 57))
      if (!weight) continue
      const first = start + j * n * 3
      if (gap < 0.001) {
        for (let i = 0; i < n; i++) {
          const a = (TAU * i) / n
          V(sin(a) / profile[j][1], 0, cos(a) / profile[j][2])
            .normalize()
            .toArray(b.n, first + 3 * i)
        }
      }
      ;(b.flexRings ??= []).push({
        first,
        end: first + n * 3,
        side: s,
        knee,
        wrist,
        lower: wrist ? hand : lower,
        weight,
      })
    }
  }
  return rings
}

export function piping(b, r, c, w = 0.0013, m = CLOTH) {
  b.pipe([...r, r[0]], w, c, m, 5)
}

// Break up the long planes on the sides of the biceps and quadriceps.
// A narrow dark return above each raised fold gives it a legible edge.
export function crease(p, a, axis, distance, width, amount) {
  const u = distance / width
  if (Math.abs(u) > 3.2) return
  const pull = Math.max(0, cos(a - axis)) ** 2
  const lip = bell(u + 0.54),
    valley = bell((u - 0.55) * 1.46)
  const lift = amount * (lip - 0.8 * valley) * pull
  p.x += sin(a) * lift
  p.z += cos(a) * lift
  p.shade *= 1 + pull * (0.096 * lip - 0.24 * valley)
}

export function arm(b, v, s) {
  const lee = v.character === 'lee',
    pivot = v.playable ? -304 : -301
  const profile = lee
    ? [
        [pivot, 42, 45],
        [pivot + 12, 42, 46, 1],
        [pivot + 24, 43, 47, 2],
        [pivot + 36, 44, 47, 2, 0, 0.98, 2],
        [-257, 45, 48, 1, 1, 0.95, 3],
        [-244, 46, 50, 1, 1, 1.04, 5],
        [-234, 47, 53, 0, 1, 0.95, 6],
        [-218, 49, 56, -1, 1, 1.02, 6],
        [-193, 51, 60, -2, 1],
        [-163, 53, 62, -2, 2],
        [-130, 52, 61, -1, 2],
        [-107, 52, 59, 1, 2, 0.95],
        [-89, 54, 62, 1, 3],
        [-70, 58, 66, 2, 4],
        [-52, 62, 69, 2, 5],
        [-24, 65, 71, 1, 5],
        [1, 65, 70, 0, 2],
        [25, 57, 64, 0, -5],
        [44, 47, 55, 1, -17],
        [56, 36, 37, 2, -27],
        [60, 8, 11, 2, -35],
      ]
    : [
        [pivot, 37, 39],
        [pivot + 14, 37, 40, 1],
        [pivot + 25, 38, 40, 2],
        [pivot + 40, 39, 42, 1],
        [-248, 41, 46],
        [-230, 43, 49, -2],
        [-209, 45, 52, -2],
        [-175, 47, 54, -1],
        [-144, 48, 54],
        [-107, 46, 49],
        [-96, 30, 30],
      ]
  shell(
    b,
    v,
    s,
    profile,
    lee ? v.top : v.skin,
    lee ? CLOTH : SKIN,
    (p, a, f, o) => {
      const y = p.y
      const belly = bell((y + 177) / 61) * ease((y - pivot) / 54)
      p.z -= belly * (lee ? 4 : 1.5) * clamp(f) ** 3
      p.x -= s * belly * (lee ? 3 : 0.7) * clamp(o)
      p.shade *= 1 - belly * 0.09 * clamp(o) * clamp(f + 0.45)
      if (!lee) return
      crease(p, a, Math.PI, y + 235 + o * 19, 11, 3.8)
      crease(p, a, 0, y + 96 - 22 * o, 13, 3.4)
      crease(p, a, s * 1.42, y + 75 - 31 * f, 10, 2.4)
    },
    { pivot },
  )
  if (lee) return
  // A translucent-looking network of real crossing threads over the arm.
  if (v.mid) {
    const count = v.hi ? 15 : 10
    for (let i = 0; i < count; i++)
      for (let d of [-1, 1]) {
        const points = array(11, (j) => {
          const u = j / 10,
            a = (TAU * i) / count + d * 1.63 * u
          return V((0.0458 + 0.005 * u) * sin(a), -0.229 + 0.083 * u, -0.002 + (0.053 + 0.0054 * u) * cos(a))
        })
        b.pipe(points, 0.00135, 0x443c44, CLOTH, 4)
      }
  }
  for (const [y, w, d] of [
    [-0.229, 0.0455, 0.053],
    [-0.224, 0.046, 0.054],
  ]) {
    const row = array(v.n, (i) => V(w * sin((i * TAU) / v.n), y, -0.002 + d * cos((i * TAU) / v.n)))
    piping(b, row, 0x3e3337, 0.00165)
  }
  const cuff = shell(
    b,
    v,
    s,
    [
      [-164, 49, 56, 0, 0, 0.54, 6],
      [-162, 65, 72, 0, 0, 0.95, 7],
      [-157, 67, 74, 0, 0, 1.09, 7],
      [-148, 67, 74, 0, 0, 0.93, 6],
      [-138, 65, 72, 0, 0, 0.9, 6],
      [-119, 66, 75, 0, 0, 1.03, 5],
      [-97, 63, 73, 0, 1, 1, 5],
      [-79, 66, 73, 1, 1, 0.96, 4],
      [-60, 68, 76, 1, 2, 1, 3],
      [-25, 70, 77, 1, 3],
      [2, 69, 76, 1, 1],
      [24, 60, 67, 0, -4],
      [42, 51, 56, 0, -16],
      [52, 34, 41, 0, -26],
      [55, 7, 9, 0, -35],
    ],
    v.top,
    CLOTH,
    (p, a, f, o) => {
      crease(p, a, s * 1.74, p.y + 112 + 25 * f, 15, 7)
      crease(p, a, 3.12, p.y + 70 + 34 * o, 18, 6)
      p.shade *= 1 + 0.065 * cos(a * 5)
    },
  )
  if (v.mid) piping(b, cuff[2], tint(v.top, 1.34))
}

// Each turn has its own pitch, raised lip and shadow under the overlap.
// The widths follow the wrist, forearm and calf rather than a straight cone.
export function tape(b, v, s, stations, turns, color = linen) {
  const count = v.hi ? turns : v.mid ? Math.ceil(turns * 0.7) : 3
  const step = (stations.at(-1)[0] - stations[0][0]) / count
  const sections = []
  for (let i = 0; i < count; i++) {
    const slope = step * (0.34 * sin(1.46 * i + s) + 0.32 * s)
    for (const [t, h, light] of [
      [0, 0, 0.7],
      [0.108, 1.85, 1.045],
      [0.86, 1.02, 0.985],
    ]) {
      const y = stations[0][0] + step * (i + t)
      const j = stations.findIndex((row) => row[0] >= y)
      const hi = stations[j],
        lo = stations[Math.max(0, j - 1)]
      const u = (y - lo[0]) / (hi[0] - lo[0] || 1)
      sections.push([
        y,
        mix(lo[1], hi[1], u) + h,
        mix(lo[2], hi[2], u) + h,
        mix(lo[3] || 0, hi[3] || 0, u),
        0,
        light * (0.97 + 0.026 * sin(i * 1.61)),
        mix(slope, step * (0.34 * sin(1.46 * (i + 1) + s) + 0.32 * s), t),
      ])
    }
  }
  const [y0, w0, d0, z0] = stations[0],
    [y, w, d, z] = stations.at(-1)
  sections.unshift([y0 - 1, w0 - 6, d0 - 6, z0, 0, 0.73])
  sections.push([y, w + 2, d + 2, z, 0, 1], [y + 2, w - 5, d - 5, z, 0, 0.76])
  shell(b, v, s, sections, color, CLOTH, (p, a, f, o, i) => {
    const fade = clamp(Math.min(i, sections.length - i - 1) * 0.34)
    p.y += fade * step * 0.36 * cos(a + (0.42 * i) / 3)
    p.shade *= 1 + 0.022 * sin(5 * a + 0.1 * i)
  })
}

export function forearm(b, v, s) {
  const lee = v.character === 'lee',
    end = v.playable ? -267 : -256
  const body = [
    [end - 12, 21, 19],
    [end - 5, 26, 23],
    [end, 28, 25],
    [end + 17, 29, 25],
    [end + 40, 30, 26],
    [-190, 33, 30],
    [-157, 37, 36, 1],
    [-131, 40, 41, 2],
    [-107, 43, 45, 2],
    [-85, 45, 48, 3],
    [-64, 45, 48, 4],
    [-55, 44, 47, 4],
    [-42, 42, 44, 3],
    [-27, 39, 41, 2],
    [-16, 38, 40, 1],
    [-8, 37, 39],
    [0, 37, 39],
  ]
  if (!lee) body.splice(0, 3, [end, 29, 25], [end + 9, 29, 25])
  if (lee)
    for (const r of body) {
      r[1] += 5
      r[2] += 6
    }
  shell(
    b,
    v,
    s,
    body,
    lee ? v.top : v.skin,
    lee ? CLOTH : SKIN,
    (p, a, f, o) => {
      const q = bell((p.y + 122) / 66) * ease(-p.y / 50) * ease((p.y - end) / 38)
      p.x += s * q * 2.7
      if (lee && p.y < end + 10) p.shade = 0.84
      if (!lee) {
        p.shade *= 1 - 0.074 * bell((p.y + 114) / 78) * clamp(-o + 0.16)
        p.shade *= 1 - 0.072 * bell((p.y + 33) / 24) * clamp(f)
      }
      p.shade *= 1 - 0.063 * q * Math.max(0, sin(a * 3 + p.y * 0.014))
      if (lee) crease(p, a, 3.14, p.y + 35 + o * 10, 10, 3.5)
    },
    { lower: true, pivot: 0, root: lee ? undefined : end },
  )
  if (lee)
    tape(
      b,
      v,
      s,
      [
        [end - 7, 35, 32],
        [end + 30, 36, 33],
        [-197, 40, 37],
        [-143, 48, 46, 2],
        [-106, 53, 54, 2],
        [-76, 54, 57, 3],
        [-55, 53, 55, 3],
        [-44, 51, 54, 3],
      ],
      10,
    )
}

// Both knees meet at a common cross-section. Above it the front plane of
// the quadriceps descends into a narrower patella, with a higher outer head.
// All waistlines share a cut. The upper edge is pinned to the pelvis,
// while the hem, knee and inner panels travel with the legs.
export function thigh(b, v, s, cut) {
  const lee = v.character === 'lee',
    pivot = v.playable ? -426 : -423
  const fitted = [
    [pivot, 53, 60],
    [pivot + 14, 54, 60, -1],
    [pivot + 27, 54, 60, -2],
    [pivot + 42, 53, 59, -1],
    [-368, 51, 58],
    [-356, 52, 59, 1, 1, 0.97, 2],
    [-342, 54, 62, 1, 1, 1.02, 3],
    [-326, 56, 66, 2, 1],
    [-309, 59, 71, 2, 1],
    [-282, 64, 76, 2, 2],
    [-242, 71, 83, 2, 2],
    [-191, 76, 89, 2, 0],
    [-162, 79, 92, 2, -1],
    [-140, 81, 94, 2, -2],
    [-121, 83, 95, 2, -3],
    [-108, 84, 97, 2, -4],
    [-92, 85, 99, 3, -6],
    [-79, 86, 100, 4, -8],
    [-65, 87, 102, 5, -10],
    [-53, 88, 103, 5, -10],
    [-40, 89, 105, 6, -11],
    [-28, 89, 107, 6, -12],
    [-15, 89, 107, 6, -13],
    [0, 88, 108, 5, -12],
    [21, 86, 105, 4, -13],
    [45, 83, 100, 3, -15],
    [65, 77, 98, 1, -17],
    [89, 74, 95, 0, -18],
  ]
  const loose = [
    [pivot, 72, 78],
    [pivot + 15, 72, 79, -1],
    [pivot + 28, 73, 80, -2],
    [pivot + 43, 76, 80, 0, 0, 0.98, 2],
    [-362, 77, 80, 1, 0, 1.04, 5],
    [-347, 75, 78, 2, 0, 0.94, 7],
    [-332, 73, 78, 3, 0, 0.9, 8],
    [-318, 76, 82, 3, 0, 1.07, 8],
    [-295, 77, 85, 4, 0, 1, 7],
    [-266, 79, 88, 4, 0, 1, 4],
    [-232, 82, 91, 5, 1],
    [-198, 86, 95, 5, 0],
    [-173, 88, 98, 5, -1],
    [-150, 90, 101, 6, -2],
    [-123, 93, 105, 6, -3],
    [-101, 94, 107, 6, -5],
    [-81, 95, 108, 5, -6],
    [-64, 95, 107, 5, -7],
    [-40, 93, 104, 4, -9],
    [0, 85, 94, 4, -12],
    [30, 74, 86, 4, -14],
    [55, 52, 70, 2, -20],
    [76, 12, 19, 0, -24],
  ]
  const narrow = lee || cut?.narrow
  let panel = narrow ? fitted : loose
  if (cut) {
    // Loose fabric tapers into the same fitted rise under the belt.
    panel = [...panel.filter(([y]) => y < -140), ...fitted.filter(([y]) => y >= -140)]
    if (cut.shorts)
      panel = [
        [-233, 78, 87, 3, 1, 0.61, 4],
        [-231, 89, 99, 3, 1, 1, 4],
        [-224, 90, 100, 3, 1, 1.05, 4],
        [-216, 89, 99, 3, 1, 0.92, 3],
        ...panel.filter(([y]) => y > -215),
      ]
    panel = panel.map(([y, w, d, z, x, k, t]) => {
      const rise = ease((y + 330) / 190)
      const scale = mix(cut.knee, cut.hip, rise)
      return [y, w * scale, d * scale, z, x, k, t]
    })
  }
  const waistX = cut ? v.waist * 1000 + 6 : 149
  const waistZ = cut ? 107 * (v.waist / 0.15) ** 0.67 : 108
  return shell(
    b,
    v,
    s,
    panel,
    v.pants,
    CLOTH,
    (p, a, f, o) => {
      const y = p.y
      const fall = ease((y - pivot) / 55) * ease((32 - y) / 96)
      if (v.character === 'zabuza') {
        const billow = ease((y - pivot) / 86) * ease((-y - 22) / 163)
        p.x += sin(a) * billow * (12 + 6 * clamp(o))
        p.z += cos(a) * billow * 14
        crease(p, a, 3.14, y + 365 + 24 * o, 12, 8 * billow)
      }
      if (narrow) {
        p.x += s * fall * (3 * bell((y + 243) / 87) * clamp(o) - 5 * bell((y + 313) / 47) * clamp(-o))
        p.z -= fall * clamp(f) ** 2 * (6 * bell((y + 231) / 88) + 3.5 * o)
        p.shade *= 1 - 0.087 * fall * bell((o - 0.58 + (0.002 * y + 0.4)) / 0.23) * clamp(f + 0.4)
        crease(p, a, 0, y + 337 - 28 * o, 11, 4)
      } else {
        const flute = cos(6 * a + 0.003 * y + sin(3 * a + s)) + 0.44 * sin(9 * a + 0.009 * y)
        p.x += sin(a) * fall * 4 * flute
        p.z += cos(a) * fall * 4 * flute
        p.shade *= 1 + 0.105 * flute * fall
        crease(p, a, s * 1.74, y + 326 - 37 * f, 15, 8)
        crease(p, a, 0, y + 304 - 43 * o, 22, 6)
        crease(p, a, 3.14, y + 116 + 46 * o, 17, 9)
        crease(p, a, 3.14, y + 68 + 11 * o, 10, 5)
      }
      if (lee || cut) {
        // Unroll the upper leg into half a waistband and the shared inseam.
        // Both legs terminate on exactly the same curve down the midline.
        if (y > -140) {
          const u = (y + 140) / 229
          const theta = Math.acos(clamp(o, -1, 1))
          const outside = theta <= Math.PI * 0.75
          const angle = Math.min(theta / 0.75, Math.PI)
          const inner = clamp((theta * 4) / Math.PI - 3)
          const seamZ = -Math.sign(f) * cos(inner * Math.PI * 0.5)
          // Tuck the top of the trouser panel under the jacket. The
          // pelvis and chest twist independently, particularly in guard.
          // Preserve the crotch and the exposed width below the waist.
          const tuck = cut && v.character !== 'zabuza' ? ease((y + 21) / 110) : 0
          const targetX = outside ? (waistX - 30 * tuck) * cos(angle / 2) : 0
          const targetZ = (outside ? -Math.sign(f) * sin(angle / 2) : seamZ) * (waistZ - 23 * tuck)
          const targetY = (v.playable ? 101 : 89) - 169 * sin(inner * Math.PI * 0.5)
          const spread = ease(u)
          p.x = mix(p.x, s * (targetX - 95), spread)
          p.z = mix(p.z, targetZ, spread)
          p.y = mix(p.y, targetY, u < 1 ? u * 0.68 + 0.32 * u ** 2 : 1)
          // Let the inside bend into the crotch sooner than the outer plane.
          p.y -= u * (1 - u) * 106
          p.shade *= 1 - 0.15 * ease((y - 28) / 62)
          if (u < 1) {
            crease(p, a, Math.PI, p.y + 83 + 33 * o, 11, 4)
            crease(p, a, Math.PI, p.y + 46 + 45 * o, 12, 4)
            crease(p, a, Math.PI, p.y + 13 - 32 * o, 10, 4)
            crease(p, a, 0, p.y + 71 + 45 * o, 16, 5)
          }
        }
      }
      p.shade *= 1 - 0.19 * clamp(-o) * ease((y + 319) / 237)
    },
    { knee: true, pivot, hip: lee || !!cut },
  )
}

export function legwarmer(b, v, s) {
  // Ribbed orange knit gathering above the sandal. Shift the flutes
  // around the shin so their folds break differently on either foot.
  const dye = 0xdb8747
  const rows = shell(
    b,
    v,
    s,
    [
      [-368, 49, 53, 0, 0, 0.7, 1],
      [-367, 58, 60, 0, 0, 0.93, 2],
      [-359, 60, 62, 0, 0, 1.01, 2],
      [-345, 58, 62, 0, 0, 0.93, 3],
      [-336, 54, 59, 0, 0, 0.77, 4],
      [-326, 55, 61, 1, 0, 0.84, 4],
      [-317, 64, 69, 2, 0, 1, 8],
      [-306, 70, 76, 4, 0, 1.09, 12],
      [-292, 68, 74, 5, 0, 0.95, 13],
      [-280, 62, 69, 6, 0, 0.85, 12],
      [-265, 64, 71, 7, 0, 1.01, 12],
      [-245, 67, 75, 8, 0, 1, 9],
      [-215, 70, 78, 9, 0, 1, 5],
      [-178, 73, 81, 10],
      [-141, 75, 83, 10],
      [-104, 75, 83, 7],
      [-83, 74, 81, 6, 0, 0.95, 3],
      [-73, 72, 78, 4, 0, 0.92, 3],
      [-66, 74, 79, 4, 0, 1, 3],
      [-58, 76, 81, 3, 0, 1.04, 3],
      [-48, 75, 80, 3, 0, 1.05, 3],
      [-46, 70, 75, 3, 0, 0.8, 3],
      [-50, 48, 54, 3, 0, 0.54, 3],
    ],
    dye,
    CLOTH,
    (p, a, f, o, j) => {
      const y = p.y
      const phase = 8 * a + 0.54 * sin(3 * a + s) + 0.39 * sin(y * 0.039 + s) + s * 0.002 * y
      const flute = clamp(0.5 + 0.5 * cos(phase))
      const fold = 3 - 8 * flute ** 2.5
      p.x += sin(a) * fold
      p.z += cos(a) * fold
      p.shade *= 1.07 - 0.31 * flute ** 2.5 - 0.06 * o * o
      crease(p, a, s * 1.43, y + 282 + 34 * f, 13, 7.3)
      crease(p, a, 3.14, y + 315 + 24 * o, 10, 6)
      if (j >= 16) p.y += 3 * cos(3 * a + s)
    },
  )
  if (v.mid) {
    piping(b, rows[2], tint(dye, 0.79))
    piping(b, rows[18], tint(dye, 0.81))
    if (v.hi)
      for (let k = 0; k < 8; k++) {
        const seam = rows.slice(2, 21).map((row) => row[4 * k])
        b.pipe(seam, 0.00145, tint(dye, 0.61), CLOTH, 5)
      }
  }
}

export function calf(b, v, s) {
  const lee = v.character === 'lee'
  const profile = lee
    ? [
        [-361, 42, 46],
        [-188, 56, 61, 8],
        [-113, 59, 65, 6],
        [-73, 57, 62, 4],
        [-60, 55, 60, 4],
        [-44, 53, 58, 2],
        [-28, 52, 58, 1],
        [-14, 53, 60],
        [0, 53, 60],
      ]
    : [
        [-227, 51, 55, 4, 0, 0.55, 4],
        [-222, 61, 66, 5, 0, 0.83, 4],
        [-211, 63, 68, 6, 0, 0.94, 5],
        [-201, 66, 71, 8, 0, 1.04, 6],
        [-193, 64, 70, 9, 0, 0.78, 8],
        [-183, 69, 77, 10, 0, 0.92, 9],
        [-169, 82, 87, 10, 0, 1.08, 13],
        [-150, 85, 92, 11, 0, 1, 15],
        [-133, 81, 88, 10, 0, 0.97, 11],
        [-117, 75, 83, 8, 0, 0.89, 9],
        [-102, 77, 84, 7, 0, 0.98, 7],
        [-82, 80, 86, 5, 0, 1.05, 6],
        [-67, 79, 84, 4, 0, 1, 5],
        [-52, 75, 81, 3, 0, 0.93, 4],
        [-40, 73, 79, 2, 0, 1, 3],
        [-28, 72, 78, 1],
        [-14, 72, 78],
        [0, 72, 78],
      ]
  const cloth = shell(
    b,
    v,
    s,
    profile,
    v.pants,
    CLOTH,
    (p, a, f, o) => {
      if (lee) return
      const y = p.y
      const wrinkle = 3.8 * cos(6 * a + sin(3 * a) + 0.014 * y) * ease(-y / 72)
      p.x += sin(a) * wrinkle
      p.z += cos(a) * wrinkle
      p.shade *= 1 + 0.024 * wrinkle
      crease(p, a, 3.14, y + 126 + 41 * o, 17, 8)
      crease(p, a, 0, y + 162 - 39 * o, 15, 8)
      crease(p, a, 1.48 * s, y + 75 + 22 * f, 13, 7)
    },
    { knee: true, lower: true, pivot: 0 },
  )
  if (lee) legwarmer(b, v, s)
  else {
    if (v.mid) piping(b, cloth[2], tint(v.pants, 0.75))
    tape(
      b,
      v,
      s,
      [
        [-355, 42, 48],
        [-310, 44, 50],
        [-258, 48, 55, 3],
        [-208, 53, 59, 5],
      ],
      6,
    )
  }
  const leather = lee ? 0x253960 : 0x382f31
  const ankle = shell(
    b,
    v,
    s,
    [
      [-426, 36, 43],
      [-405, 46, 53],
      [-387, 48, 55],
      [-379, 49, 56],
      [-368, 47, 54, 0, 0, 0.92],
      [-357, 49, 55],
      [-350, 50, 56],
      [-341, 50, 56],
      [-340, 41, 43, 0, 0, 0.62],
    ],
    leather,
    LEATHER,
  )
  if (v.mid) piping(b, ankle[6], tint(leather, 1.36), 0.0014, LEATHER)
}

// Trace the heel of the palm all the way to the common wrist row.
// The digits keep the existing pose targets for the grip and hand signs.
export function palm(b, v, s, dye = v.skin, material = SKIN) {
  shell(
    b,
    v,
    s,
    [
      [0, 29, 25],
      [8, 30, 24],
      [17, 33, 23],
      [28, 37, 22],
      [41, 41, 21],
      [54, 43, 20],
      [65, 41, 18],
      [73, 37, 13, 0, 0, 0.94],
      [78, 31, 9, 0, 0, 0.78],
    ],
    dye,
    material,
    (p, a, f, o) => {
      const amount = ease(p.y / 44)
      p.x += s * amount * 2.7 * sin(a) ** 2
      p.y -= amount * 3.1 * (1 - o)
      const tendons = cos(11 * o)
      if (v.character === 'zabuza') {
        p.x += sin(a) * amount * 2.7
        p.z += cos(a) * amount * 2.2
      }
      p.z -= amount * clamp(f) * tendons * 0.83
      p.shade *= 1 + clamp(f) * amount * 0.043 * tendons
    },
    { hand: true, pivot: 0 },
  )
}
