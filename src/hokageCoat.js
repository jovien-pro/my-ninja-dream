import { V, PI, sin, cos, clamp, array, tint, mix, CLOTH } from './geo.js'

const ivory = 0xfff9eb,
  red = 0xbf2938,
  plum = 0x4c3b51
const line = (n, fn) => array(n, (i) => fn(i / (n - 1)))
// Distance from the waist, radii, front opening and rearward drift.
// The coat clears the scroll pockets and flares behind the raised knee.
// Keep all the hems within the fighter's cloth deformation volume.
const sections = [
  [-0.596, 0.411, 0.264, 1.073, 0.122],
  [-0.38, 0.361, 0.242, 0.928, 0.084],
  [-0.16, 0.317, 0.211, 0.721, 0.036],
  [-0.04, 0.248, 0.181, 0.686, 0.011],
  [0.07, 0.212, 0.169, 0.558, 0.005],
  [0.2, 0.19, 0.154, 0.48, 0],
  [0.32, 0.193, 0.186, 0.385, 0.004],
  [0.414, 0.21, 0.194, 0.395, 0.01],
  [0.473, 0.217, 0.162, 0.421, 0.005],
  [0.505, 0.213, 0.162, 0.449, 0],
  [0.535, 0.194, 0.163, 0.514, 0],
  [0.557, 0.181, 0.164, 0.58, 0.002],
]

function point(u, y, lift = 0) {
  let i = 1
  while (i + 1 < sections.length && y > sections[i][0]) i++
  const from = sections[i - 1],
    to = sections[i]
  const at = (k) => mix(from[k], to[k], clamp((y - from[0]) / (to[0] - from[0])))
  const a = (2 * u - 1) * (PI - at(3))
  const drape = clamp(0.125 - y) * 1.38
  const side = Math.abs(sin(a))
  const gather = sin(7 * a + y * 1.91) + 0.6 * cos(13 * a - y * 3.2)
  const fold = gather * (0.005 + drape * 0.019) * (0.31 + side)
  const p = V(
    (at(1) + fold + lift) * sin(a),
    y + drape * (0.026 * sin(4 * a) + 0.084 * (1 - cos(a))) - 0.014 * side ** 2,
    at(4) + (at(2) + fold + lift) * cos(a),
  )
  p.shade = 0.974 + fold * 5.3 - 0.218 * side ** 4
  return p
}

// Vertical embroidery 四代目火影. Each stroke follows the surface even
// around the small of the back and the flared bottom of the coat.
const glyphs = [
  ['11 18', '11 81 88', '41 44 26', '61 65 76', '18 88'],
  ['41 23 05', '24 29', '34 92', '51 64 76 88 98 96', '71 82'],
  ['11 19', '11 81 89', '14 84', '16 86', '18 88'],
  ['13 25', '83 65', '51 55 37 19', '55 77 99'],
  [
    '11 14 54 51 11',
    '13 53',
    '35 34',
    '15 55',
    '16 17 57 56 16',
    '37 39 29',
    '28 19',
    '48 59',
    '91 63',
    '94 66',
    '97 69',
  ],
]

function inscription(b) {
  glyphs.forEach((glyph, j) => {
    for (const stroke of glyph) {
      const corners = stroke
        .split(' ')
        .map((pair) => V((+pair[0] - 4.5) * 0.012, 0.443 - j * 0.135 - +pair[1] * 0.012))
      const points = [corners[0]]
      for (let i = 1; i < corners.length; i++) {
        const a = corners[i - 1],
          z = corners[i]
        points.push(a.clone().lerp(z, 0.5), z)
      }
      b.pipe(
        points.map((p) => point(0.5 + p.x / (1.13 + 0.46 * clamp(-p.y * 6)), p.y, 0.002)),
        points.map((_, i) => (i === points.length - 1 ? 0.003 : 0.0065)),
        red,
        CLOTH,
        6,
      )
    }
  })
}

export function hokageCoat(b, v) {
  const count = v.hi ? 89 : v.mid ? 43 : 19
  const levels = []
  for (let j = 0; j < sections.length - 1; j++) {
    const y = sections[j][0],
      next = sections[j + 1][0]
    const n = Math.ceil((next - y) / (v.hi ? 0.042 : 0.106))
    for (let i = 0; i < n; i++) levels.push(mix(y, next, i / n))
  }
  levels.push(sections.at(-1)[0])
  const rows = levels.map((y) => line(count, (u) => point(u, y)))
  b.skin(rows, (i, j) => tint(ivory, rows[j][i].shade), CLOTH, true, false)
  const flameCount = 13
  const hem = sections[0][0]
  const band = [0, 0.012, 0.036, 0.047].map((dy) => line(count, (u) => point(u, hem + dy, 0.003)))
  b.skin(band, (i, j) => tint(red, band[j][i].shade), CLOTH, true, false)
  if (v.mid) {
    // Roots share one continuous band. Each pointed tongue has a
    // separate curling tip, so it remains legible from a grazing angle.
    for (let k = 0; k < flameCount; k++) {
      const height = 0.119 + 0.024 * sin(k * 3.36)
      const flame = line(v.hi ? 12 : 7, (t) =>
        line(v.hi ? 7 : 4, (u) => {
          const w = (1 - t) * (0.489 - 0.097 * sin(6 * t))
          const x = k + 0.5 + 0.124 * sin(7 * t) + w * (2 * u - 1)
          return point(x / flameCount, hem + 0.043 + height * t, 0.004)
        }),
      )
      b.skin(flame, (i, j) => tint(red, flame[j][i].shade), CLOTH, true, false)
    }
    for (const i of [0, count - 1]) {
      const edge = rows.map((r) => r[i])
      const facing = edge.map((p) => V(p.x * 0.967, p.y, p.z + 0.014))
      b.skin([edge, facing], 0xb4a8aa, CLOTH, true, false)
      b.pipe(edge, 0.0032, 0xb8a89b, CLOTH, 6)
    }
    const lining = levels.filter((y) => y <= 0.1).map((y) => line(count, (u) => point(u, y, -0.0065)))
    b.skin(lining, 0xddd2c9, CLOTH, true, false)
    inscription(b)
  }
  // The collar shares the last row of the shoulder yoke, even at
  // low detail. Turn it back inwards and close both binding edges.
  const roll = [
    [0.571, 0.18, 0.165, 0.612],
    [0.596, 0.188, 0.169, 0.671],
    [0.64, 0.203, 0.177, 0.735],
    [0.675, 0.223, 0.185, 0.804],
  ].map(([y, w, d, spread]) =>
    line(count, (u) => {
      const a = (2 * u - 1) * (PI - spread)
      return V(w * sin(a), y - 0.022 * clamp(-cos(a)) - 0.009 * sin(a) ** 2, d * cos(a) + 0.004)
    }),
  )
  roll.unshift(rows.at(-1))
  const lining = roll.map((row) => row.map((p) => V(p.x * 0.936, p.y - 0.004, p.z * 0.914)))
  b.skin(roll, (i, j) => tint(ivory, [0.59, 0.74, 0.9, 0.97, 1.048][j]), CLOTH, true, false)
  b.skin(lining, plum, CLOTH, true, false)
  b.skin([roll.at(-1), lining.at(-1)], ivory, CLOTH, true, false)
  b.pipe(roll.at(-1), 0.0045, 0xeaded2, CLOTH, 5)
  for (const i of [0, count - 1]) {
    const rim = roll.map((r) => r[i])
    b.skin([rim, lining.map((r) => r[i])], 0xd4c9bd, CLOTH, true, false)
    b.pipe(rim, 0.0032, 0xb8a89b, CLOTH, 6)
  }
  b.lathe(
    0,
    0,
    0,
    [
      [0.52, 0.082],
      [0.557, 0.068],
      [0.61, 0.056],
    ],
    0x213a55,
    CLOTH,
    v.n,
  )
}
