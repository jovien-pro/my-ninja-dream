import { V, array, sin, cos, clamp, PI, TAU, tint, mix } from './geo.js'

const material = 21
const P = (x, y, z) => V(-x * 0.001, y * 0.001, -z * 0.001)
const noise = (i) => 0.5 + 0.5 * sin(i * 16.23 + 4.9 * sin(i * 0.83))
const ease = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x))

// The longitudinal coordinate follows the comb, including on the fine
// split ends and highlights. Keep all layers in the head's hair batch so
// the same displacement is applied in a sprint or on a landing.
export function tuft(
  b,
  { hi, mid },
  section,
  color,
  q,
  cut = false,
  fine = false,
  compact = false,
  sweep = false,
) {
  // Long locks benefit more from subdivisions along the curve than around
  // it. Round off the underside as well, so it reads in side and rear views.
  const rolled = hi && !fine && !cut
  const cols = rolled ? 6 : hi && !fine ? 8 : mid && !compact ? 4 : 2
  const steps = hi ? (fine ? 8 : cut ? 17 : sweep ? 16 : 12) : mid ? (fine ? 4 : compact ? 5 : 6) : 3
  const rows = array(steps, (j) => {
    const t = j / (steps - 1)
    const row = array(cols + 1, (i) => section(t, (2 * i) / cols - 1, 0))
    if (rolled) row.push(section(t, 0.7, -0.63), section(t, 0, -1), section(t, -0.7, -0.63))
    else row.push(section(t, 0, -1))
    return row
  })
  b.skin(
    rows,
    (i, j) => {
      const u = (2 * i) / cols - 1,
        f = j / (steps - 1)
      const gleam = 0.096 * sin(PI * f) + 0.035 * cos(5 * u + f + 7 * q)
      return tint(color, i > cols ? 0.72 : 0.98 + gleam - 0.19 * Math.abs(u) ** 3)
    },
    material,
  )
  if (cut) {
    const end = rows.at(-1)
    for (let i = 0; i < cols; i++) b.tri(end[i], end[i + 1], end.at(-1), tint(color, 0.59), material)
  }
  if (!hi || fine) return
  // At the ends, a few stray hairs part company with the main lock.
  const strokes = cut ? 4 : 2
  for (let k = 0; k < strokes; k++) {
    const r = noise(9 * q + k),
      fine = k === 0,
      split = k === strokes - 1
    const u = split ? (q < 0.5 ? 0.89 : -0.89) : ((2 * (k + 0.32 + r * 0.31)) / (strokes - 1) - 1) * 0.81
    const samples = cut ? 13 : sweep ? 10 : 8
    const stripe = array(samples, (j) => {
      const t = j / (samples - 1)
      const w = (fine ? 0.052 : 0.069) * (0.03 + sin(PI * t) ** 0.58)
      const f = mix(0.13 + r * 0.27, split ? 1 : 0.79 + 0.18 * r, t)
      const drift = 0.056 * sin(4 * f + 8 * r) + (split ? (q - 0.5) * 0.64 * t ** 5 : 0)
      return [-1, 1].map((s) => section(f, u + drift + s * w, 0.069 * sin(PI * t)))
    })
    b.skin(stripe, tint(color, fine ? 1.29 : 0.66 + 0.3 * r), material, true, false)
  }
}

// A round silhouette, but a very different cut above the brows, over the
// ears and at the nape. Meridian angles are measured down from the whorl.
export function leeCrop(b, v, hair, cut = {}) {
  const { hi, mid } = v
  const columns = hi ? 60 : mid ? 32 : 16
  const polar = (y) => Math.acos((y - 17) / 134)
  const point = (angle, f, lift) => {
    const r = sin(f)
    const a = angle + (0.29 + 0.12 * sin(2 * angle)) * (1 - r) + 0.083 * cos(1.7 * f) * sin(3 * angle + 1.2)
    const ear = (cut.ear ?? 8) * Math.exp(-((cos(a) / 0.39) ** 2) - ((f - 1.83) / 0.44) ** 2)
    const crest = 12 * Math.exp(-((f / 0.99) ** 2))
    const x = (104 + (cut.width ?? 0) + crest + ear + lift) * sin(a) * r + 8 * (1 - r)
    const z = (131 + 0.53 * crest + lift - 8 * clamp(cos(a)) ** 2 * r ** 4) * cos(a) * r - 9 - 18 * (1 - r)
    return P(x, 17 + (134 + lift + 6.7 * Math.exp(-((f / 0.51) ** 2))) * cos(f), z)
  }
  // Shadowed undercut, tucked inside the outside locks.
  b.skin(
    array(hi ? 15 : 9, (j) =>
      array(columns, (i) => {
        const a = (i * TAU) / columns
        const hem = 58 - 98 * ease((0.79 - cos(a)) / 0.62) - 26 * ease(-cos(a))
        return point(a, mix(0.003, polar(hem), j / (hi ? 14 : 8)), -1.5)
      }),
    ),
    tint(hair, 0.72),
    material,
  )
  // Place the reflection over the same arc on neighbouring locks, with
  // narrow gaps, tapered interruptions and different glints at each edge.
  function shine(section, a, end, q, start) {
    if (!mid) return
    const middle = (0.86 + 0.014 * sin(4 * a) + 0.088 * (1 - cos(2 * a)) + 0.023 * q - start) / (end - start)
    const span = (0.058 + 0.027 * q) / (end - start)
    const n = hi ? 9 : 4
    function stroke(from, to, light, notch = 0) {
      const track = array(5, (j) => {
        const t = j / 4
        const base = middle + (2 * t - 1) * span
        const y = section(base, 0, 0.18).y
        return array(n, (i) => {
          const s = i / (n - 1)
          const u = mix(from, to, s) + (t - 0.5) * 0.095
          // Keep the glint's upper edge straight over the raised ridge.
          const slope = 0.119 * (end - start)
          const arc = (section(base, u, 0.18).y - y) / slope
          const cut = (i === 6 && hi ? notch * t : 0) + 0.14 * u * sin(2 * a) + u * u * (1 - 2 * t) * 0.6
          return section(base + arc - span * cut, u, 0.18)
        })
      })
      b.skin(
        track,
        (i, j) => tint(0xc7d5e0, light * (0.87 + 0.12 * sin((j * PI) / 4) + 0.07 * cos((9 * i) / n))),
        material,
        true,
        false,
      )
    }
    const light = (cut.shine ?? 1) * (0.65 + 0.17 * q) * clamp(cos(a) * 1.26)
    const split = hi && q < 0.5
    stroke(-0.74, split ? 0.11 : 0.73, light, q > 0.81 ? 0.72 : 0)
    if (split) stroke(0.34, 0.71, light * 0.87)
  }
  function sector(a, half, hem, k, fringe, second = false) {
    const q = noise(k),
      end = polar(hem),
      start = second ? 0.26 + 0.34 * q : 0.02
    const lift = (fringe ? 5 : second ? 7 : 3) + 2.8 * q
    function section(t, u, h) {
      const f = mix(start, end, t)
      const halfWidth = fringe ? 1.24 - 0.37 * t ** 7 : 1.46 - 1.31 * t ** 5.5
      const drift = (q - 0.5) * (0.14 * sin(t * PI) + (fringe ? 0.026 : 0.11) * t ** 6)
      const angle = a + drift + half * u * halfWidth
      const cut = fringe ? (u * (q - 0.5) - 0.16 * u * u + 0.11 * sin(3.8 * u + k)) * 0.031 * t ** 7 : 0
      const ridge = 1 - u * u + 0.1 * cos(6 * u - 5 * q + t)
      const curl = t ** 4 * (fringe ? 2 : 3 + 3 * q)
      const height = lift - curl + (fringe ? 3.4 : 5.7) * ridge + h * 13
      const volume = ease(t * (second ? 3.1 : 4.3)) * (fringe ? 1 : 1 - t ** 7 * 0.91)
      return point(angle, f + cut, mix(second ? -3 : 1, height, Math.max(0.025, volume)))
    }
    const dye = v.character === 'hinata' ? 1.03 + 0.13 * q : (second ? 1.19 : 1.08) + 0.27 * q
    tuft(b, v, section, tint(hair, dye), q, fringe)
    if (fringe || (second && cos(a) > 0.42)) shine(section, a, end, q, start)
  }
  const cuts = [-0.795, -0.565, -0.32, -0.158, 0.114, 0.387, 0.556, 0.794]
  const ends = cut.ends ?? [33, 35, 38, 39, 38, 35, 33]
  ends.forEach((y, i) => sector((cuts[i] + cuts[i + 1]) / 2, (cuts[i + 1] - cuts[i]) / 2, y, i, true))
  const count = mid ? 21 : 12,
    stride = (TAU - 1.53) / count
  for (let i = 0; i < count; i++) {
    const a = 0.765 + (i + 0.5) * stride
    const k = i + 19,
      drop = ease((0.74 - cos(a)) / 0.49)
    const hem = 12 - (cut.drop ?? 75) * drop - 22 * clamp(-cos(a)) - 15 * noise(k + 3)
    sector(a, stride * 0.58, hem, k, false)
    if (mid && i > 0 && i < count - 1) {
      sector(
        a - stride * 0.39,
        stride * (0.43 + 0.25 * noise(k)),
        hem + 19 + 21 * noise(k + 8),
        k + 73,
        false,
        true,
      )
    }
  }
}

// The part over Gaara's left temple is the origin of the entire fringe.
// Four overlapping rows fan out backwards from the same whorl. The lowest
// row faces down towards the neck, leaving the ears free in profile.
export function gaaraCrop(b, v, hair) {
  const { hi, mid } = v
  const n = hi ? 54 : mid ? 30 : 14
  b.skin(
    array(10, (j) =>
      array(n, (i) => {
        const a = (i * TAU) / n,
          x = sin(a),
          z = cos(a)
        const mark = Math.exp(-(((x - 0.46) / 0.29) ** 2))
        const hem = 12 + (54 + 18 * mark) * ease((z - 0.19) / 0.53) - 74 * ease((-z - 0.07) / 0.86)
        const f = mix(0.003, Math.acos((hem - 18) / 125), j / 9)
        return P(99 * sin(f) * x, 18 + 125 * cos(f), 128 * sin(f) * z - 11)
      }),
    ),
    tint(hair, 0.69),
    material,
  )

  let count = 0
  // Parallel guides along the cubic give both edges a common tapered
  // point. A small roll in the cross-section breaks up reflected light.
  function spike(a, b1, c, tip, w, outward, shade = 1, depth = 0.52) {
    const q = noise(++count)
    const root = V(...a),
      next = V(...b1),
      end = V(...tip),
      before = V(...c)
    const dr = next.clone().sub(root),
      dm = before.clone().sub(next),
      de = end.clone().sub(before)
    const normal = V(...outward).normalize()
    function section(t, u, h) {
      const r = 1 - t,
        bow = sin(t * PI)
      const tangent = dr
        .clone()
        .multiplyScalar(r * r)
        .addScaledVector(dm, 2 * r * t)
        .addScaledVector(de, t * t)
        .normalize()
      const axis = tangent
        .clone()
        .cross(normal)
        .normalize()
        .applyAxisAngle(tangent, (q - 0.5) * 0.77 * t)
      const front = axis.clone().cross(tangent)
      const radius = w * (0.008 + 0.83 * r + 0.31 * bow)
      const ridge = 0.91 - 0.76 * Math.abs(u - (q - 0.5) * 0.34) ** 1.45 + 0.067 * sin(7 * u + 3 * q + t)
      const pos = root
        .clone()
        .multiplyScalar(r ** 3)
        .addScaledVector(next, 3 * r * r * t)
        .addScaledVector(before, 3 * r * t * t)
        .addScaledVector(end, t ** 3)
      pos
        .addScaledVector(axis, radius * (u + (q - 0.5) * 0.22 * bow))
        .addScaledVector(front, radius * depth * (ridge + h * 1.67))
      return P(pos.x, pos.y, pos.z)
    }
    tuft(b, v, section, tint(hair, shade * (0.88 + 0.17 * q)), q)
  }
  function layer(start, steps, generate) {
    for (let i = 0; i < steps; i++) {
      const q = noise(3.21 * i + start),
        k = noise(2.42 * i - start)
      const a = mix(start, TAU - start, i / (steps - 1)) + (q - 0.5) * 0.054
      const ray = (y, x, z, s = 0) => [sin(a + s) * x, y, cos(a + s) * z - 12]
      generate(ray, q, k, [sin(a), 0, cos(a)], i)
    }
  }
  layer(1.86, mid ? 12 : 7, (r, q, k, out) => {
    spike(
      r(45, 76, 108),
      r(-14, 110, 147),
      r(-44, 93 + 13 * k, 121),
      r(-75 - 19 * q, 76 + 9 * k, 91 + 15 * k, 0.12 * (k - 0.5)),
      22,
      out,
      0.76,
    )
  })
  layer(1.44, mid ? 15 : 8, (r, q, k, out, i) => {
    const side = i % 2 ? 1 : -1
    spike(
      r(101, 53, 85),
      r(76, 99, 144),
      r(11, 104, 143),
      r(-43 + 37 * k, 108 + 17 * q, 136 + 13 * q, 0.14 * side),
      24 + 6 * k,
      out,
      0.87,
    )
  })
  layer(1.25, mid ? 14 : 8, (r, q, k, out, i) => {
    const dir = i % 2 ? -1 : 1
    spike(
      r(126, 37, 44),
      r(103, 95, 134),
      r(36, 105, 143),
      r(10 + 42 * q, 123 + 17 * k, 146 + 21 * k, 0.15 * dir),
      27,
      out,
      0.96,
    )
  })
  layer(1.23, mid ? 12 : 7, (r, q, k, out, i) => {
    spike(
      r(131, 27, 42),
      r(143, 73, 102),
      r(76, 92, 124),
      r(69 + 48 * k, 121 + 22 * q, 146 + 21 * q, i % 2 ? 0.16 : -0.16),
      28,
      [out[0], 0.25, out[2]],
      1.03,
    )
  })
  // Uneven hooked points along the skyline, each ending at a different
  // depth from the brow so a profile shows more than one serrated edge.
  const forward = [0, 0, 1]
  for (const [x, y, z, lean] of [
    [-111, 138, -44, 17],
    [-84, 161, -72, 17],
    [-71, 167, -17, 20],
    [-44, 173, -62, 21],
    [-32, 180, 9, 14],
    [-3, 169, -61, -18],
    [14, 183, -25, -15],
    [47, 170, 11, -14],
    [73, 161, -47, -22],
    [104, 149, -10, -24],
  ]) {
    spike(
      [0.3 * x, 107, 14],
      [0.44 * x, 131, z + 23],
      [x * 0.68 + lean, y - 30, z + 12],
      [x, y, z],
      25,
      forward,
      1.04,
      0.71,
    )
  }
  for (const s of [-1, 1]) {
    const side = [s * 0.19, 0, 1]
    spike([12 * s, 108, 32], [50 * s, 150, 61], [90 * s, 100, 54], [s * 124, 116 + s * 6, 33], 27, side, 1.09)
    spike([27 * s, 116, 43], [93 * s, 117, 86], [98 * s, 78, 40], [s * 134, 77 - s * 7, 53], 26, side, 1.02)
    spike([51 * s, 92, 55], [98 * s, 95, 74], [103 * s, 44, 55], [s * 133, 39 + s * 7, 27], 23, side, 0.96)
    spike([68 * s, 72, 48], [99 * s, 65, 45], [100 * s, 19, 42], [s * 119, 2 - s * 7, 33], 22, side, 0.82)
    spike(
      [67 * s, 68, 39],
      [96 * s, 59, 65],
      [85 * s, 21, 47],
      [86 * s, -18 + 4 * s, 32],
      18,
      [0.58 * s, 0, 1],
      0.82,
    )
  }
  // Swivel the crown across the part, covering the short roots on the brow.
  spike([35, 116, 8], [21, 151, 66], [-39, 118, 90], [-103, 108, 62], 27, [0, 0.42, 1], 1.13)
  spike([51, 111, 15], [14, 151, 69], [-13, 123, 98], [-74, 89, 92], 24, [0, 0.32, 1], 1.04)
  spike([36, 122, 4], [12, 156, 56], [-24, 148, 59], [-72, 144, 49], 21, [0, 0.34, 1], 1.02)
  spike([9, 106, 13], [25, 155, 48], [64, 137, 88], [95, 107, 66], 24, [0, 0.4, 1], 1.08)
  // Start high on the skull, flow diagonally across the forehead, then
  // shorten sharply to expose the inscription at portrait x = +46 mm.
  for (const [x, y, z, w, rootX] of [
    [-85, -5, 50, 16, -59],
    [-78, 13, 76, 21, -35],
    [-68, 34, 91, 18, -18],
    [-56, 20, 103, 19, -2],
    [-36, 31, 113, 22, 6],
    [-30, 44, 117, 13, 17],
    [-17, 21, 116, 19, 21],
    [6, 32, 116, 19, 34],
    [19, 48, 114, 15, 42],
  ]) {
    spike(
      [rootX, 112, 37],
      [rootX + 10, 143, 97],
      [(x + rootX) * 0.5 - 10, 78, z + 12],
      [x, y, z],
      w,
      [x * 0.005, 0, 1],
      1.04,
      0.45,
    )
  }
  spike([35, 117, 38], [42, 142, 95], [5, 106, 122], [-19, 53, 117], 16, [0, 0.12, 1], 1.13, 0.38)
  spike([36, 114, 36], [42, 145, 91], [54, 107, 117], [76, 80, 87], 16, [0.21, 0.18, 1], 1.04, 0.44)
  spike([34, 121, 39], [25, 158, 88], [7, 120, 112], [-41, 85, 110], 18, [0, 0.12, 1], 1.08, 0.39)
  spike([33, 122, 53], [61, 128, 92], [72, 75, 104], [69, 32, 89], 15, [0.42, 0, 1], 1.06, 0.46)
  spike([46, 115, 47], [77, 112, 101], [86, 55, 80], [76, 7, 72], 21, [0.42, 0, 1], 1, 0.46)
  spike([51, 103, 54], [93, 96, 68], [88, 57, 77], [96, 14, 55], 16, [0.52, 0, 1], 0.96)
}
