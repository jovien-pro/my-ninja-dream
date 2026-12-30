import { newHair } from './v4Hair.js'
import { newCuts } from './v4Tailoring.js'
import { V, array, sin, cos, clamp, PI, TAU, tint, mix, CLOTH, METAL } from './geo.js'
import { leeCrop, gaaraCrop } from './castCrops.js'
import { hairBrush, crown } from './hairFlow.js'
import { ornaments } from './castOrnaments.js'

const sides = [-1, 1]
// The fabric knot is concealed under these hoods, hats or long cuts.
const tuckedKnot = new Set([
  'ameyuri',
  'chocho',
  'deidara',
  'denki',
  'gozu',
  'hanzo',
  'hashirama',
  'hayate',
  'iwashi',
  'jinin',
  'kagura',
  'kakuzu',
  'kankuro',
  'kurenai',
  'kurotsuchi',
  'meizu',
  'neji',
  'sai',
  'shino',
  'shizuma',
  'tatsuma',
  'torifu',
  'toroi',
])
const hairMat = 21,
  leather = 23,
  ink = 0x191825
const noise = (i) => 0.5 + 0.5 * sin(7.23 * i + 2.28 * sin(i * 1.23))
const P = (x, y, z) => V(-x * 0.001, y * 0.001, -z * 0.001)

// Insignia are engraved on the same curved, riveted plate as Team 7.
// The crossed-out emblems also retain the original village marks.
export function bandMark(b, v, mark, plate) {
  function stroke(path, r = 1.86) {
    b.pipe(
      path.map(([x, y]) => mark(x, y)),
      r * 0.001,
      ink,
      23,
      6,
    )
  }
  if (v.slash) {
    b.pipe(
      array(19, (i) => plate((i - 9) / 9.6, 0.01 + 0.025 * cos(i * 0.51), 2.1)),
      0.00225,
      ink,
      23,
      5,
    )
  }
  switch (v.band) {
    case 'sound':
      stroke([
        [-0.24, -0.56],
        [-0.24, 0.89],
        [0.49, 0.62],
        [0.68, 0.22],
      ])
      stroke(
        array(14, (i) => [-0.49 + 0.278 * cos((TAU * i) / 13), -0.53 + 0.195 * sin((TAU * i) / 13)]),
        2.52,
      )
      break
    case 'rain':
      for (const x of [-0.8, -0.27, 0.27, 0.8])
        stroke([
          [x, -0.85],
          [x, 0.85],
        ])
      break
    case 'star':
      stroke(
        array(11, (i) => [
          sin((TAU * i) / 10) * (i % 2 ? 0.409 : 1),
          cos((TAU * i) / 10) * (i % 2 ? 0.409 : 1),
        ]),
      )
      break
    case 'sand':
      stroke([
        [-0.62, 0.84],
        [0.62, 0.84],
        [0.61, 0.39],
        [0.33, -0.1],
        [0.64, -0.51],
        [0.64, -0.86],
        [-0.64, -0.86],
        [-0.64, -0.51],
        [-0.33, -0.1],
        [-0.61, 0.39],
        [-0.62, 0.84],
      ])
      break
    case 'mist':
      for (let x of [-0.9, -0.3, 0.3, 0.9])
        stroke(
          [
            [x - 0.12, -0.66],
            [x + 0.12, -0.29],
            [x - 0.06, 0.24],
            [x + 0.11, 0.65],
          ],
          1.54,
        )
      break
    case 'rock':
      stroke([
        [-1, -0.55],
        [-0.63, 0.18],
        [-0.18, 0.18],
        [0.05, 0.68],
        [0.58, 0.68],
        [1, -0.55],
        [-1, -0.55],
      ])
      stroke([
        [-0.18, 0.18],
        [0.1, -0.54],
      ])
      break
    case 'cloud':
      stroke([
        [-1, -0.49],
        [-0.94, -0.66],
        [-0.29, -0.66],
        [-0.13, -0.39],
        [-0.27, -0.16],
        [-0.53, -0.16],
        [-0.64, 0.01],
        [-0.48, 0.21],
        [0.29, 0.21],
        [0.44, 0.45],
        [0.29, 0.65],
        [-0.01, 0.65],
      ])
      stroke([
        [0.19, -0.37],
        [0.85, -0.37],
        [0.96, -0.13],
        [0.78, 0.05],
        [0.62, 0.05],
      ])
      break
    case 'fall':
      stroke([
        [-1, 0.3],
        [-0.31, -0.15],
        [-0.31, -0.72],
      ])
      stroke([
        [1, 0.3],
        [0.31, -0.15],
        [0.31, -0.72],
      ])
      stroke([
        [0, 0.76],
        [0, 0.12],
      ])
      break
    case 'oil':
      stroke([
        [-0.96, 0.82],
        [-0.62, 0.61],
      ])
      stroke([
        [-1, 0.25],
        [-0.7, 0.07],
      ])
      stroke([
        [-0.98, -0.84],
        [-0.59, -0.3],
      ])
      stroke(
        [
          [-0.34, -0.81],
          [-0.34, 0.44],
          [0.91, 0.44],
          [0.91, -0.81],
          [-0.34, -0.81],
        ],
        2.25,
      )
      stroke(
        [
          [0.28, 0.97],
          [0.28, -0.83],
        ],
        2.12,
      )
      stroke(
        [
          [-0.28, -0.19],
          [0.87, -0.19],
        ],
        2.12,
      )
      break
    default:
      return false
  }
  return true
}

// The plate rides over Zabuza's left temple. Both the engraving and the
// rivets follow its local arc, independent of the bias of the tied fabric.
function mistProtector(b, v) {
  const n = v.hi ? 72 : v.mid ? 42 : 22,
    shade = 0x27232f
  const center = (a) => 64 - 15 * sin(a) - 22 * clamp(-cos(a)) + 4 * sin(2 * a)
  const frame = (a, h, lift) => {
    const s = sin(a),
      c = cos(a),
      rear = clamp(-c)
    const width = 106.5 + 5 * rear - 4 * (h / 39) ** 2
    return P((width + lift) * s, center(a) + h, (121 + 34 * rear + lift) * c)
  }
  const cloth = (a, t, d = 0) => {
    const stretch = 0.5 + 0.5 * cos(a + 2.03)
    const h = (36 + 5 * stretch) * t + 3.2 * sin(3 * a + t * 0.81) + 6.7 * sin(a * 2 - 0.5) * t
    const fold = stretch * (2.76 * sin(5 * t - 4 * a) + 1.18 * cos(9 * t - 3 * a))
    return frame(a, h, 2.52 + fold - 4 * t ** 12 + d)
  }
  const m = v.hi ? 18 : 8
  const rows = array(m + 1, (j) => array(n, (i) => cloth((i * TAU) / n, (2 * j) / m - 1)))
  b.skin(
    rows,
    (i, j) => tint(shade, 0.97 + 0.13 * sin(i * 0.27 + j * 1.1) - 0.33 * (j === 0 || j === m)),
    CLOTH,
  )
  if (v.hi) {
    for (const t of [-0.91, 0.91]) {
      b.pipe(
        array(n + 1, (i) => cloth((i * TAU) / n, t, 0.41)),
        0.00076,
        tint(shade, 1.53),
        CLOTH,
        4,
      )
    }
  }
  const plate = (x, y, d = 0) => frame(0.67 + 0.535 * x, 22.3 * y - 1.6 * x, 8 + d)
  const rim = (x, y, d) => plate(x * (1 - 0.056 * y ** 8), y * (1 - 0.142 * x ** 10), d)
  const N = v.hi ? 31 : 13
  const panel = array(11, (j) =>
    array(N, (i) => {
      const x = (2 * i) / (N - 1) - 1,
        y = j / 5 - 1
      return rim(x, y, -4 * Math.max(Math.abs(x) ** 14, Math.abs(y) ** 10))
    }),
  )
  b.skin(
    panel,
    (i, j) =>
      j === 0 || j === 10 || i === 0 || i === N - 1
        ? 0x575560
        : tint(0xbab9be, 0.93 + 0.086 * sin(i * 0.28 - j * 0.21)),
    METAL,
    true,
    false,
  )
  if (!v.mid) return
  for (const s of [-1, 1]) {
    if (v.hi)
      b.pipe(
        array(N, (i) => rim((i * 2) / (N - 1) - 1, s, -2.1)),
        0.0012,
        0x35323b,
        METAL,
        5,
      )
    for (const j of [-1, 0, 1]) {
      const p = plate(0.839 * s, 0.57 * j, 0.2)
      b.ball(p.x, p.y, p.z, 0.00271, 0.00271, 0.00271, 0x46454b, METAL, 8)
      if (v.hi) b.ball(p.x - 0.0015, p.y + 0.00062, p.z - 0.00145, 0.0014, 0.0014, 0.0014, 0xcacccd, METAL, 7)
    }
  }
  for (let j = 0; j < 4; j++) {
    const mark = array(15, (i) => {
      const t = i / 14
      return plate((j - 1.5) * 0.205 + 0.047 * sin(TAU * t - 0.3), 1.26 * t - 0.63, 0.94)
    })
    b.pipe(mark, 0.00169, ink, 23, 6)
  }
  // Two flattened cloth ends leave the knot behind the ear, on the
  // opposite side to the plate. The inner edge curls back on itself.
  const knot = frame(-2.01, -16, 11)
  b.ball(knot.x, knot.y, knot.z, 0.024, 0.022, 0.023, shade, CLOTH, 14)
  for (const s of [-1, 1]) {
    const length = s === 1 ? 238 : 195
    const rows = array(24, (j) =>
      array(7, (i) => {
        const f = j / 23,
          u = (i - 3) / 3,
          angle = f * 2.9 + s * 0.61
        const w = (13.74 + 1.93 * sin(4 * f)) * (1 - 0.45 * f ** 5) * u
        const x = -107 - 11 * sin(3.21 * f) + s * f * 9 + sin(angle) * w
        const z = -67 - 31 * sin(3 * f) + s * 18 * f + cos(angle) * w + 1.5 * cos(3 * u)
        return P(x, 52 - length * f + u * f * 8, z)
      }),
    )
    b.skin(rows, (i, j) => tint(shade, 0.97 + 0.15 * cos(i * 0.86 + j * 0.19)), CLOTH, true, false)
    if (v.hi)
      for (const edge of [0, 6])
        b.pipe(
          rows.map((r) => r[edge]),
          0.00098,
          tint(shade, 0.68),
          CLOTH,
          5,
        )
  }
}

export function castHair(b, v, p, protector) {
  const { hi, mid, character: id } = v
  const hair = p.hair
  const resolution = hi ? 36 : mid ? 18 : 10
  const band = p.band
  const tie = !tuckedKnot.has(id)
  const rear = (t, r = 1) => [sin(t) * r, 0, cos(t) * r]
  const ball = (x, y, z, w, h, d, c = hair, m = hairMat, n = hi ? 18 : mid ? 10 : 6) =>
    b.ball(-0.001 * x, 0.001 * y, -0.001 * z, 0.001 * w, 0.001 * h, 0.001 * d, c, m, n)
  const pipe = (path, r, c = ink, m = hairMat, n = hi ? 6 : 4) =>
    b.pipe(
      path.map((q) => P(...q)),
      Array.isArray(r) ? r.map((x) => x * 0.001) : r * 0.001,
      c,
      m,
      n,
    )
  const blade = hairBrush(b, v, hair)
  function scalp(height = 150, line = 55, fullness = 1, dye = hair) {
    crown(b, v, p, height, line, fullness, dye, blade)
  }
  // An arc of tapered locks, opening away from the head and falling
  // toward the nape. Bend controls the offset of the ends at the shoulders.
  function fall(length, spread = 121, count = 15, bend = 0, turn = 0, col = hair) {
    const start = 1.28 + turn,
      stop = TAU - 1.28 - turn
    for (let i = 0; i < count; i++) {
      const a = mix(start, stop, i / (count - 1)),
        x = sin(a),
        z = cos(a)
      const q = noise(i * 4.73 + length),
        ry = length * (0.93 + 0.116 * q) - 24 * x * x
      const endZ = z * (133 + Math.max(0, length - 160) * 0.14) - 14 - 0.12 * length
      const gathered = id === 'deidara' || id === 'neji'
      blade(
        [x * 51, 114, z * 57 - 5],
        [x * (length > 160 ? 132 : 120), 135 + q * 8, z * 168 - 7],
        [x * (109 + 0.18 * spread), -ry * 0.68, z * (151 + length * 0.065) - 21],
        [spread * x + 13 * sin(8 * a) + bend, -ry, endZ + 15 * (q - 0.5) - (gathered ? 28 : 0)],
        27 + 9 * q,
        [x, 0, z],
        tint(col, 0.88 + 0.13 * q),
        0.41,
        0.18,
      )
      if (mid && length > 105 && i > 0) {
        const t = a - 0.09,
          u = sin(t),
          v = cos(t),
          drop = ry * (0.64 + 0.19 * q)
        blade(
          [u * 40, 129, v * 61 - 8],
          [u * 136, 128, v * 181 - 17],
          [u * (127 + 0.142 * spread), -0.55 * drop, v * (171 + length * 0.072) - 19],
          [u * (spread + 8) + bend * 0.82, -drop, v * (141 + length * 0.134) - 31],
          20 + 8 * q,
          [u, 0, v],
          tint(col, 0.94 + 0.12 * noise(i)),
          0.37,
          0.08,
        )
      }
      if (hi && !gathered)
        blade(
          [x * 98, 63, z * 124 - 7],
          [x * 120, 34, z * 144 - 15],
          [x * 132, -ry * 0.74, z * 172 - 22],
          [spread * x + 21 * sin(a * 8.34) + bend, -ry - 10 - 25 * q, endZ],
          7 + 7 * q,
          [x, 0, z],
          tint(col, 1.14),
        )
    }
  }
  function temple(s, length = 83, x = 86, width = 18, z = 81, dye = hair, bend = 0) {
    const overBand = band && length > 58
    blade(
      [s * (overBand ? 51 : 66), overBand ? 116 : 94, 64],
      [s * (overBand ? 111 : 94), overBand ? 113 : 75, overBand ? 106 : 96],
      [s * (x + 9) + bend * 0.2, -length * 0.54, z + 9],
      [x * s + bend, -length, z],
      width,
      [s * 0.61, 0, 1],
      dye,
      0.48,
    )
    if (hi && width > 13)
      blade(
        [s * (overBand ? 59 : 69), overBand ? 112 : 78, 59],
        [s * (overBand ? 107 : 96), overBand ? 111 : 45, overBand ? 112 : 95],
        [s * (x + 7) + bend * 0.33, -length * 0.46, z + 11],
        [(x - 9) * s + bend, -length * 0.81, z + 13],
        width * 0.38,
        [s * 0.61, 0, 1],
        tint(dye, 1.08),
      )
  }
  function bang(rootX, endX, endY, width, offset = 0, depth = 0, c = hair, blunt = 0) {
    const z = band ? 142 : 121
    const tipZ = z + depth - 31 * (Math.abs(endX) / 92) ** 2
    const reach = band ? 152 : id === 'inari' ? 113 : 136
    blade(
      [rootX * 0.84, 121, 21],
      [rootX + offset * 0.74, (id === 'inari' ? 121 : 165) - (Math.abs(rootX) / 75) ** 2 * 15, reach + depth],
      [endX * 0.78 + rootX * 0.22 + offset, mix(endY, 119, 0.51), tipZ + (endY < 0 ? 17 : 10)],
      [endX, endY, tipZ],
      width,
      [endX * 0.004, 0, 1],
      c,
      0.39,
      blunt,
    )
  }
  function split(part = -4, length = 61, width = 24, spread = 73) {
    for (const s of sides) {
      bang(part + s * 10, spread * s, -length, width, 27 * s, 0)
      bang(part + s * 22, s * (spread + 22), -length * 0.83, width * 0.72, 33 * s, -12, tint(hair, 0.91))
      if (hi) bang(part + s * 7, (spread - 16) * s, -length * 0.75, width * 0.32, 18 * s, 5, tint(hair, 1.12))
    }
  }
  function fringe(lengths, shift = 0, width = 17, blunt = 0, depth = 0) {
    lengths.forEach((y, i) => {
      const x = 75 * ((2 * i) / (lengths.length - 1) - 1)
      const tousle = Math.max(0, 1 - 2 * blunt)
      const direction = Math.sign(x + shift)
      const bend = tousle * (9 * direction + 8 * sin(i * 5 + shift))
      bang(
        x * 0.68 - shift - bend,
        x + 0.59 * bend,
        y,
        width + 4 * sin(i * 4),
        shift * 0.33 + 0.23 * bend,
        depth + 5 * tousle * sin(i * 2.9 + shift),
        tint(hair, 0.94 + 0.13 * noise(i)),
        blunt,
      )
    })
  }
  // The silhouette is drawn at three depths. The first layer follows the
  // skull above the headband, then the second curls out behind the ears.
  // The last breaks up the skyline with a fan leaning into the part.
  function spikes(height, width, lean = 0, scale = 1, n = 10, roughness = 0.15) {
    const low = ['sasori', 'mitsuki', 'toneri', 'kawaki', 'kiba', 'zetsu'].includes(id)
    const high = ['jugo', 'boro', 'asuma', 'tobirama'].includes(id)
    const silver = id === 'kakashi'
    // Keep the roots of the lateral locks on the same bias as the cloth.
    // In particular the left edge of Kakashi's protector sits considerably
    // higher than the right when his eye is covered.
    function rim(x, z) {
      const rear = clamp(-z)
      return (p.bandY ?? 59) + 35 + 6 * x * x - 31 * rear - (p.bandTilt ?? 0) * x
    }
    const count = mid ? 13 : 7
    for (let i = 0; i < count; i++) {
      const a = mix(1.05, TAU - 1.05, i / (count - 1))
      const q = noise(2.26 * i + height),
        k = noise(i * 5 + width)
      const x = sin(a),
        z = cos(a),
        back = clamp(-z)
      const base = band ? rim(x, z) : (low ? 42 : high ? 81 : 65) - 25 * back
      const turn = a + 0.21 * (q - 0.5) + 0.19 * x
      const reach = width * (0.82 + 0.17 * q)
      const radius = 148 + scale * 31
      const endY = base + (high ? 33 : low ? -13 : 1) + 48 * (k - 0.47) - 16 * back
      const out = [x, 0.56, z]
      const tip = [sin(turn) * reach + lean * 0.11, endY, cos(turn) * radius - 19]
      if (silver && z < -0.32) tip[1] += 19
      if (silver && x < -0.55) tip[0] *= 0.84
      blade(
        [x * 52, 94, z * 62 - 9],
        [x * 91, base + 27, z * 121 - 9],
        [x * 112 + lean * 0.11, base + 9 + q * 23, z * 146 - 4],
        tip,
        26 + 7 * q,
        out,
        tint(hair, 0.91 + 0.09 * k),
        0.66,
      )
      if (!mid) continue
      const upper = mix(base, height, 0.47 + q * 0.26) - 5
      blade(
        [x * 24, 108, z * 32 - 17],
        [x * 61, 129 + 7 * back, z * 91 - 5],
        [x * 89 + lean * 0.27, upper - 11, z * 128],
        [x * reach + lean * 0.48, upper + 25 * k, z * (radius - 6) - 3],
        29 + 10 * k,
        [x, 0.68, z],
        tint(hair, 0.97 + 0.13 * q),
        0.77,
      )
      if (hi && !band && (low || i % 2 === 0)) {
        // Without a band the point is visible over the ear.
        const level = endY - 47 - 13 * q
        blade(
          [x * 62, 89, z * 73 - 5],
          [x * 98, base + 27, z * 131 - 6],
          [x * 112, level + 26, z * 152 - 4],
          [x * (reach - 6), level, z * radius - 12],
          16 + 4 * k,
          out,
          tint(hair, 0.86 + 0.11 * k),
          0.51,
        )
      }
    }
    const tips = mid ? n : 7
    for (let i = 0; i < tips; i++) {
      const a = PI * (i / (tips - 1) - 0.5),
        x = sin(a),
        y = cos(a)
      const q = noise(i * 3.47 + width),
        k = noise(i * 7.1 + lean)
      const rootY = band ? rim(x * 0.81, y) : 73 - 14 * x * x
      const h = mix(rootY, height, y) + roughness * height * (k - 0.41) + lean * x * 0.25
      const endX = width * x * (0.96 + roughness * (q - 0.51)) + lean * y + 14 * (q - 0.5)
      if (silver && i === 0) continue
      const z = 50 - 76 * k - 41 * y
      blade(
        [28 * x, 96, 26],
        [67 * x + lean * 0.17, 114 + 23 * y, 56],
        [0.68 * endX - 6, 0.69 * h + 38, z + 38],
        [endX, h, z],
        29 * scale + 6 + 4 * q,
        [0.25 * x, 0.15, 1],
        tint(hair, 0.96 + q * 0.14),
        0.79,
      )
      if (mid && i < tips - 1 && !silver) {
        const edge = endX * 0.91 + 16 + 12 * (q - 0.5)
        const baseX = 77 * x - lean * 0.11
        const baseZ = 96 - 48 * x * x
        const endY = Math.max(rootY + 9, h - 24 + 16 * k)
        blade(
          [baseX, rootY - 10, baseZ],
          [baseX + lean * 0.14, mix(rootY, endY, 0.44), baseZ + 34],
          [edge * 0.68, endY - 17, 103 - 19 * x * x],
          [edge, endY, 51 + 23 * q],
          21 + 7 * q,
          [0.37 * x, 0, 1],
          tint(hair, 1.01 + 0.08 * k),
          0.58,
        )
      }
    }
  }
  function knot(x, y, z, r, dye = hair, c = 0x343448) {
    ball(x, y, z, r, r * 0.91, r * 0.96, dye)
    ball(x, y - r * 0.61, z + 6, r * 0.71, r * 0.26, r * 0.8, c, CLOTH)
    if (hi)
      for (let k = 0; k < 8; k++) {
        const a = (k * TAU) / 8,
          dx = sin(a),
          dz = cos(a)
        blade(
          [x, y - r * 0.69, z + 1],
          [x + r * 1.5 * dx, y - r * 0.5, z + 1.5 * r * dz],
          [x + r * 1.22 * sin(a + 1.02), y + r, z + r * 1.24 * cos(a + 1.02)],
          [x - r * 0.32 * dx, y + r * 0.89, z - r * 0.32 * dz],
          r * 0.55,
          [dx, 0, dz],
          dye,
          0.53,
        )
      }
  }
  function pony(x, y, z, r, len, lean = 0, col = hair) {
    knot(x, y, z, r, col)
    const count = mid ? 10 : 5
    for (let i = 0; i < count; i++) {
      const a = (TAU * i) / count,
        dx = sin(a),
        dz = cos(a),
        q = noise(i + 1)
      blade(
        [x + r * 0.48 * dx, y, z + r * 0.4 * dz],
        [x + dx * r * 1.9 + lean * 0.33, y + 1.38 * r, z + dz * r * 1.6 - 72],
        [x + dx * r * 1.35 + lean, y - len * 0.73, z + dz * r * 1.44 - 122],
        [x + lean + dx * r * 0.94, y - len * (0.86 + 0.25 * q), z + dz * r - 94 - 48 * q],
        r * 0.67 + 4,
        [dx, 0, dz],
        tint(col, 0.92 + 0.15 * q),
        0.77,
      )
    }
  }
  function fan(x, y, z, r, length, dx, dy, dz, dye = hair) {
    knot(x, y, z, r * 0.77, dye)
    const n = hi ? 10 : mid ? 7 : 5
    for (let i = 0; i < n; i++) {
      const a = (i * TAU) / n,
        xx = cos(a),
        yy = sin(a),
        q = noise(i + x)
      const tip = [
        x + length * dx + r * (1.52 + 0.67 * q) * xx,
        y + length * dy + r * (1.38 + 0.55 * noise(i * 3)) * yy,
        z + length * dz - r * (0.43 + 0.75 * q),
      ]
      blade(
        [x, y, z],
        [x + dx * r + xx * r, y + dy * r + yy * r, z + dz * r],
        [
          mix(x, tip[0], 0.69) + yy * r * 0.39,
          mix(y, tip[1], 0.67) - xx * r * 0.28,
          mix(z, tip[2], 0.72) - 13 * q,
        ],
        tip,
        r * 0.71,
        [xx, yy, 0.46],
        tint(dye, 1.12 - 0.18 * q),
        0.74,
      )
    }
  }
  function combed(part = 0, front = 66, dye = hair) {
    const jagged = id === 'shikamaru' || id === 'shikadai'
    if (jagged) {
      // These short points lie flat against the forehead. Build a single
      // continuous hairline so there are no gaps or floating bangs.
      const spikes = id === 'shikamaru' ? 14 : 12
      const n = spikes * (hi ? 4 : 2)
      const rows = hi ? 17 : 9
      const section = (i, j) => {
        const u = (i * 2) / n - 1
        const f = j / (rows - 1)
        const edge = Math.abs(2 * (((i * spikes) / n) % 1) - 1)
        const angle = u * 1.49 - 0.073 * Math.sin(u * 3) * Math.sin(f * PI)
        const part = f ** 7 * (1 - edge)
        const spike = part * (16 + 8 * noise(Math.floor((i * spikes) / n)))
        const a = angle + part * 0.044
        const h = front + 14 - 48 * u ** 4 - (id === 'shikadai' ? 5 : 0)
        const t = f * Math.acos((h - 19 - spike) / 122)
        const lift = 2.1 * (1 - edge) * sin(t) * (1 - part) + 2.2 * sin(PI * f)
        const r = sin(t) ** 0.76
        return P(
          (p.width + 8 + lift) * sin(a) * r,
          19 + (122 + lift) * cos(t),
          (131 + lift) * cos(a) * r - 10 - 13 * (1 - r),
        )
      }
      b.skin(
        array(rows, (j) => array(n + 1, (i) => section(i, j))),
        (i, j) => tint(dye, 0.88 + 0.13 * noise(i) + 0.13 * sin((PI * j) / rows)),
        hairMat,
        true,
        false,
      )
      return
    }
    const count = mid ? 14 : 7
    for (let i = 0; i < count; i++) {
      const x = ((i / (count - 1)) * 2 - 1) * 86
      const f = x / 88,
        q = noise(i * 4.2)
      const depth = Math.sqrt(1 - 0.97 * f * f)
      const edge = front - 28 * f * f - 4 - 7 * q
      const tip = [x + (q - 0.5) * 7, edge, (band ? 100 : 111) * depth]
      const tilt = id === 'ino' ? 16 : id === 'daemon' ? -17 : part
      // The visible edges are the tips of the combed sections. Their
      // roots gather behind the forehead and roll back into the knot.
      blade(
        [x * 0.49 + part, 84 + 17 * q, -112 + 28 * f * f],
        [x * 0.94 + part, 188 - 42 * f * f, -25],
        [x * 1.14 + tilt * 0.36, 137 - 55 * f * f, 157 * depth],
        tip,
        mid ? 19 : 27,
        [f * 0.84, 0.82, depth],
        tint(dye, 0.91 + 0.12 * q),
        0.49,
      )
      if (hi)
        blade(
          [x * 0.55 + part, 106, -86],
          [x * 0.91 + part, 184 - 38 * f * f, 9],
          [x * 1.15 + tilt * 0.32, 121 - 42 * f * f, 159 * depth],
          [tip[0] - 3, edge + 4 + 7 * q, tip[2] + 2],
          6,
          [f * 0.8, 0.61, depth],
          tint(dye, 1.19),
          0.51,
        )
    }
  }
  // Head coverings and close-cropped scalps are handled separately.
  if (newCuts[id]) {
    newHair(v, p, {
      blade,
      temple,
      fall,
      spikes,
      fringe,
      combed,
      knot,
      pony,
      fan,
      split,
      bang,
      ball,
      pipe,
      scalp,
      band: () =>
        id === 'zabuza'
          ? mistProtector(b, v)
          : protector(
              b,
              {
                ...v,
                band,
                tie,
                bandColor: p.bandColor,
                bandTilt: p.bandTilt,
                bandY: p.bandY,
                slash: p.slash,
              },
              P,
            ),
    })
    return ornaments(b, v, p, { P, ball, pipe, blade, resolution })
  }
  const covered = [
    'lee',
    'guy',
    'metal',
    'hinata',
    'himawari',
    'shino',
    'gaara',
    'chiriku',
    'hiruzen',
    'teuchi',
    'kankuro',
    'kakuzu',
    'isshiki',
    'hidari',
    'iwabee',
    'matsuri',
    'victor',
    'kawaki',
    'jura',
    'jigen',
  ]
  const tight = ['shikamaru', 'hidan', 'amado', 'bee', 'daemon', 'ino', 'koji'].includes(id)
  if (!covered.includes(id))
    scalp(
      tight ? 138 : 149,
      id === 'kaguya' ? 78 : ['shikamaru', 'shikadai', 'ino', 'hidan'].includes(id) ? 86 : 57,
      tight ? 0.976 : 1,
      id === 'choji' ? p.bandColor : hair,
    )
  if (band)
    protector(
      b,
      { ...v, band, tie, bandColor: p.bandColor, bandTilt: p.bandTilt, bandY: p.bandY, slash: p.slash },
      P,
    )
  switch (id) {
    case 'anko':
      fan(11, 117, -82, 49, 82, 0.08, 0.56, -0.69)
      for (const s of sides) temple(s, 91, 77, 25, 76)
      fringe([15, 36, 23, 47, 14, 26, 41, 22], 22, 18)
      blade(
        [-16, 127, 14],
        [-54, 154, 121],
        [19, 83, 147],
        [59, 39, 131],
        28,
        [0, 0, 1],
        tint(hair, 1.06),
        0.41,
      )
      break
    case 'choji':
      for (const s of sides) {
        fan(s * 69, 102, 19, 30, 72, 0.72 * s, 0.74, 0.1)
        temple(s, 13, 91, 14, 53)
      }
      break
    case 'gaara':
      gaaraCrop(b, v, hair)
      break
    case 'hinata':
      leeCrop(b, v, hair, { ends: [24, 28, 31, 33, 32, 29, 24], width: 0, drop: 45, shine: 0.77 })
      fall(412, 153, 19, -11, 0.26)
      for (const s of sides) {
        temple(s, 196, 89, 24, 91, hair, -8 * s)
        temple(s, 157, 101, 19, 51, hair, -4 * s)
        blade(
          [s * 33, 121, -5],
          [s * 149, 149, -66],
          [s * 132, -72, -58],
          [s * 121, -246, -104],
          32,
          [s, 0.12, 0.43],
          hair,
          0.59,
        )
      }
      break
    case 'iruka':
      fan(0, 100, -108, 38, 77, -0.18, 0.81, -0.97)
      for (const s of sides) temple(s, 27, 84, 11, 45)
      break
    case 'kabuto':
      fan(-6, -48, -124, 24, 76, -0.42, -0.49, -1)
      split(1, 17, 22, 63)
      bang(-24, -29, 2, 12, -7, 4)
      break
    case 'kakashi':
      // The sweep on top leans opposite the band. Order the points
      // along the rim, so the white tips clear the forehead plate.
      spikes(243, 163, 63, 1.08, 11, 0.13)
      for (const [x, endX, endY, z, width] of [
        [-83, -93, 171, 47, 21],
        [-73, -60, 201, 28, 22],
        [-55, -34, 196, 81, 24],
        [-40, 4, 223, 52, 28],
        [-18, 30, 200, 86, 24],
        [0, 69, 239, 51, 26],
        [14, 102, 215, 83, 27],
        [42, 137, 186, 61, 27],
        [53, 161, 147, 54, 25],
        [76, 158, 111, 32, 25],
        [79, 143, 73, 12, 19],
        [73, 129, 25, -5, 15],
      ]) {
        const y = 81 - 0.59 * x,
          depth = 102 - 0.005 * x * x
        blade(
          [x, y - 11, depth],
          [x + 5, y + 31, depth + 25],
          [mix(x, endX, 0.54), endY - 36, z + 39],
          [endX, endY, z],
          width,
          [x * 0.003, 0.13, 1],
          tint(hair, 0.97 + 0.07 * noise(x)),
          0.65,
        )
      }
      for (let i = 0; i < 7; i++) {
        const x = (i - 3) * 31,
          q = noise(3 * i + 1)
        const h = 98 + 36 * q - x * 0.49
        blade(
          [x * 0.44, 92, -56],
          [x * 0.63, 127, -106],
          [x + 24, h, -157],
          [x + 47, h - 24, -182 + x * x * 0.003],
          27,
          [x * 0.006, 0.56, -1],
          tint(hair, 0.94 + 0.07 * q),
          0.69,
        )
      }
      for (const s of sides) {
        temple(s, 25, 87, 14, 49)
        for (let i = 0; i < (s < 0 ? 2 : 4); i++) {
          const y = -14 + 31 * i
          const d = noise(i + 11 * s)
          blade(
            [s * 55, 74, -18],
            [s * 86, y + 39, -33],
            [s * 111, y + 17, -63],
            [s * (126 + 21 * d), y + 17 * d, -91 - i * 18],
            20 + 4 * d,
            [s, 0.28, 0.22],
            tint(hair, 0.87 + 0.12 * d),
            0.71,
          )
        }
      }
      break
    case 'kiba':
      spikes(174, 151, -4, 0.82, 14, 0.22)
      for (let s of sides) {
        for (let i = 0; i < 6; i++)
          blade(
            [s * 76, 95 - i * 15, 13],
            [s * 104, 72 - i * 19, 25],
            [s * 121, 52 - i * 24, 25],
            [s * (141 - i * 5), 27 - i * 31, 29 - 8 * i],
            23,
            [s * 0.22, 0, 1],
            hair,
            0.74,
          )
        temple(s, 91, 84, 17, 74)
      }
      fringe([18, 37, 44, 47, 51, 36, 22], 10, 18)
      break
    case 'orochimaru':
      fall(437, 132, 19, -18)
      split(17, 188, 28, 81)
      bang(26, -15, -69, 9, -14, 9)
      break
    case 'lee':
      leeCrop(b, v, hair)
      break
    case 'guy':
      leeCrop(b, v, hair, { ends: [31, 33, 38, 41, 38, 34, 32], width: 2, drop: 81, shine: 0.88 })
      for (const s of sides) temple(s, 83, 78, 15, 62)
      break
    case 'metal':
      leeCrop(b, v, hair, { ends: [31, 36, 32, 24, 30, 35, 31], width: -4, drop: 23, ear: -3, shine: 1.04 })
      break
    case 'shikamaru':
      fan(0, 120, -91, 46, 103, 0.08, 0.71, -0.86)
      combed(4, 64)
      break
    case 'shino':
      scalp(142, 50, 0.98)
      break
    case 'shizune':
      fall(139, 101, 15, 5)
      bang(-24, 17, 1, 25, -4)
      bang(-18, 50, 24, 24, 8)
      bang(24, 70, 7, 22, 17)
      bang(-28, -65, -41, 25, -24)
      for (const s of sides) temple(s, 156, 76, 23, 68)
      break
    case 'tsunade':
      split(-6, 99, 26, 72)
      for (const s of sides)
        for (let i = 0; i < 4; i++)
          blade(
            [s * (8 + 9 * i), 126, 30],
            [s * 86, 158 - i * 7, 72],
            [s * 121, 52 - i * 2, 24 - i * 27],
            [s * 88, -31, -78 - i * 8],
            24,
            [s, 0.18, 0.47],
            tint(hair, 1.04 - 0.038 * i),
            0.4,
          )
      for (const s of sides) {
        pony(75 * s, -26, -95, 30, 278, 55 * s)
        temple(s, 128, 78, 21, 77)
      }
      break
    case 'amado':
      combed(-21, 74)
      blade([38, 68, 85], [8, 166, 135], [-80, 166, 112], [-102, 84, 21], 39, [0, 0.6, 1], hair, 0.68)
      for (const s of sides) temple(s, 77, 84, 14, 38)
      break
    case 'boro': {
      spikes(187, 119, -4, 0.8, 11, 0.22)
      for (let j = 0; j < 7; j++) {
        const x = 18 * j - 54
        blade(
          [x, 62, 99 - x * x * 0.008],
          [x, 89, 132 - x * x * 0.006],
          [x + 5, 128, 96],
          [x + 9, 147 + 33 * noise(j), 66],
          23,
        )
      }
      break
    }
    case 'code':
      for (const s of sides)
        for (let k = 0; k < 4; k++) {
          blade(
            [s * 72, 103 - k * 26, 45],
            [s * 136, 27 - k * 25, 56],
            [s * 147, 23 - k * 21, 48],
            [s * (138 - k * 5), 84 - k * 38, 50],
            27,
            [0.4 * s, 0, 1],
          )
        }
      bang(-17, -31, -83, 28, -10, 5)
      bang(11, -12, -23, 14, -3, 13)
      bang(38, 59, -48, 23, 35)
      blade([43, 106, 49], [42, 181, 64], [20, 171, 8], [30, 198, 16], 28)
      break
    case 'danzo':
      for (let j = 0; j < 9; j++) {
        const x = 19 * j - 76
        blade([x * 0.89, 73, 4], [x, 113, 62], [x * 1.07, 129, 75], [x * 1.2, 139 + noise(j) * 22, 61], 21)
      }
      break
    case 'deidara':
      fan(14, 142, -60, 47, 108, 0.8, 0.44, -0.7)
      fall(205, 97, 14, 8, 0.24)
      bang(-24, 49, -132, 45, 19, 12)
      bang(6, 86, -111, 32, 16, 11)
      if (hi) bang(-15, 68, -96, 13, 23, 19, tint(hair, 1.08))
      break
    case 'haku':
      knot(0, 126, -66, 53)
      for (const s of sides) {
        temple(s, 182, 77, 16, 80)
        blade([s * 20, 129, -58], [s * 57, 123, -88], [s * 117, 110, -115], [s * 147, 156, -108], 13)
      }
      break
    case 'hashirama':
      fall(451, 144, 18, -9, 0.19)
      for (const s of sides) temple(s, 102, 66, 8, 90)
      break
    case 'hidan':
      combed(-5, 58)
      fall(91, 106, 12, -5, 0.43)
      break
    case 'hidari':
      bang(5, -16, -111, 24, -3, 8)
      break
    case 'jiraiya':
      spikes(220, 184, -5, 1.21, 12, 0.21)
      for (const s of sides) {
        temple(s, 232, 92, 28, 95)
        temple(s, 172, 119, 26, 74)
        for (let i = 0; i < 6; i++)
          blade(
            [s * 51, 108 - i * 15, -13],
            [s * 108, 101 - i * 21, 8],
            [s * 143, 88 - i * 34, 10 - 8 * i],
            [s * (198 - 9 * i + 16 * noise(i + s)), 50 - 47 * i, 19 - i * 12],
            32,
            [s * 0.28, 0, 1],
            tint(hair, 0.94 + 0.07 * noise(2 * i + s)),
            0.79,
          )
      }
      for (let j = 0; j < (mid ? 21 : 10); j++) {
        const a = (TAU * j) / (mid ? 21 : 10),
          f = noise(j + 2)
        blade(
          [57 * sin(a), 42 + 53 * cos(a), -41],
          [115 * sin(a), 88 + 91 * cos(a), -213],
          [168 * sin(a), -34 + 106 * cos(a), -311],
          [187 * sin(a), -365 + 118 * cos(a) + 94 * f, -313 - 75 * f],
          44 + 19 * f,
          [sin(a), cos(a), -0.4],
          tint(hair, 1.08 - 0.22 * f),
          0.76,
        )
        if (mid) {
          const x = sin(a),
            y = cos(a)
          blade(
            [69 * x, 61 + 51 * y, -83],
            [142 * x, 51 + 116 * y, -167],
            [162 * x, 3 + 116 * y, -274],
            [(193 + 21 * f) * x, -131 + 171 * y + 71 * f, -312 - 73 * f],
            33 + 16 * f,
            [x, y, -0.21],
            tint(hair, 0.94 + 0.09 * f),
            0.69,
          )
        }
      }
      break
    case 'jugo':
      spikes(229, 155, 8, 1, 11, 0.24)
      for (let j = 0; j < 8; j++) {
        const x = 18 * j - 63
        blade(
          [x, 53, 102 - x * x * 0.007],
          [x, 91, 133 - x * x * 0.006],
          [x * 1.2, 137, 94],
          [x * 1.47, 167 + 59 * noise(j * 5), 55],
          18,
        )
      }
      for (let s of sides) temple(s, 74, 89, 13, 41)
      break
    case 'kaguya':
      fall(877, 227, 22, 28, -0.04)
      for (const s of sides) {
        temple(s, 416, 107, 21, 94, hair, s * 15)
        temple(s, 479, 129, 24, 83, hair, s * 41)
      }
      break
    case 'karin':
      fall(301, 133, 18, 21)
      split(10, 127, 23, 89)
      bang(-12, -19, 5, 13, -8)
      for (let j = 0; j < 6; j++)
        blade(
          [-56, 110 - j * 13, 45],
          [-102, 95 - j * 29, 56],
          [-120, 84 - j * 31, 27],
          [-146 + 7 * sin(j), 96 - j * 37, 23],
          24,
        )
      break
    case 'bee':
      combed(5, 63)
      for (const s of sides) {
        temple(s, 67, 86, 13, 47)
        for (let j = 0; j < 4; j++)
          blade(
            [s * 79, 34, -8],
            [s * 106, -9, -41],
            [s * 102, -56, -49],
            [s * (119 - j * 9), -64 - 17 * j, -45 - j * 14],
            17,
          )
      }
      break
    case 'kisame':
      // Raked blue-black fins rise from the upper edge of the protector.
      for (let j = 0; j < (mid ? 3 : 2); j++) {
        const count = mid ? 13 : 7
        for (let i = 0; i < count; i++) {
          const f = (i * 2) / (count - 1) - 1,
            q = noise(13 * j + i * 2.7),
            d = Math.sqrt(1 - 0.81 * f * f)
          const x = f * 88,
            h = 119 + (69 - 16 * j) * d - 26 * f * f + 43 * q
          blade(
            [x * 0.95, 76 - 18 * f * f, (86 - 46 * j) * d],
            [x * 1.16, 100 + 28 * d, (149 - 66 * j) * d],
            [x * 1.21 + 6 * q, h - 35, (90 - 79 * j) * d],
            [x * 1.33 + 20 * (q - 0.35), h, 37 - 77 * j - 45 * q],
            (mid ? 15 : 23) + 8 * q,
            [f * 0.75, 0.42, 1],
            tint(hair, 0.87 + 0.33 * q),
            0.79,
          )
        }
      }
      for (const s of sides) {
        for (let j = 0; j < 6; j++) {
          const q = noise(j * 2.8)
          blade(
            [s * 76, 57 - j * 13, -18],
            [s * 114, 66 - j * 14, -57],
            [s * (117 + 8 * q), 83 - j * 20, -116],
            [s * (114 - 7 * j), 115 - j * 23, -167 - 31 * q],
            19 + q * 8,
            [s, 0.18, 0.28],
            tint(hair, 0.81 + 0.26 * q),
            0.63,
          )
        }
        temple(s, 88, 84, 14, 61, hair, s * 6)
        temple(s, 51, 79, 9, 65, hair, s * 7)
      }
      break
    case 'konan':
      knot(-62, 126, 18, 56)
      fall(138, 113, 16, -3)
      split(-19, 117, 25, 83)
      bang(-32, -13, 15, 13, 0)
      break
    case 'kushina':
      fall(623, 179, 22, 22)
      split(27, 203, 28, 91)
      for (const s of sides) temple(s, 292, 97, 22, 99, hair, s * 37)
      bang(19, -60, 9, 24, 2, 4)
      break
    case 'matsuri':
      // The Two Blue Vortex design has two swept, tapering black lobes
      // instead of ordinary hair. The upper one turns back over the crown.
      scalp(143, 46, 1.02)
      for (const s of sides) {
        const n = hi ? 28 : mid ? 13 : 7
        b.skin(
          array(n, (i) => {
            const t = i / (n - 1),
              f = sin(PI * t),
              r = (1 - t ** 3.8) * (61 - 16 * f) + 0.44
            const x = s * (25 + 248 * t)
            const y = 77 + 54 * f + 30 * sin(t * PI * 1.74) + (s < 0 ? 1 : 101) * t
            const z = -19 - 97 * t - 38 * sin(PI * t)
            return array(hi ? 15 : 7, (j) => {
              const a = (j * TAU) / (hi ? 15 : 7),
                w = r * (1 + 0.029 * cos(a * 7 + t * 16))
              return P(x - s * 22 * sin(a) * cos(t * 3), y + w * sin(a), z + w * cos(a))
            })
          }),
          (i, j) => tint(hair, 0.87 + 0.19 * sin(i * 1.38 + j * 0.43)),
          leather,
        )
        temple(s, 50, 82, 16, 56)
      }
      break
    case 'minato':
      spikes(222, 162, -7, 1.08, 12, 0.1)
      bang(8, -87, 11, 25, -19, 7)
      bang(15, -55, 45, 24, -23, 8)
      bang(9, -34, 24, 14, -15, 3)
      bang(8, 21, 61, 17, -3, 5)
      bang(6, 51, 32, 21, 9, 6)
      bang(24, 89, 2, 27, 12, 4)
      for (const s of sides) {
        temple(s, 209, 94, 28, 95, hair, s * 6)
        temple(s, 149, 112, 23, 65, hair, s * 5)
        temple(s, 83, 82, 16, 97, hair, -10 * s)
      }
      break
    case 'nagato':
      fall(202, 108)
      split(20, 139, 28, 77)
      bang(-15, -39, -154, 40, -9)
      bang(-28, -57, -127, 32, -21, 3)
      bang(-2, -6, -93, 13, 3, 11)
      break
    case 'obito':
      spikes(189, 147, 0, 0.91, 9, 0.18)
      break
    case 'rin':
      fall(115, 98, 15)
      for (const s of sides) temple(s, 121, 72, 24, 77)
      break
    case 'shisui':
      spikes(163, 123, 8, 0.72, 13, 0.21)
      for (const s of sides) temple(s, 21, 84, 10, 53)
      break
    case 'suigetsu':
      fall(166, 109)
      fringe([13, 15, 26, -37, 24, 14, 11], 6, 19)
      for (const s of sides) temple(s, 149, 71, 22, 84, tint(hair, 1.09))
      break
    case 'temari':
      for (const s of sides) {
        fan(79 * s, 107, -36, 31, 75, 0.62 * s, 0.73, -0.69)
        fan(83 * s, -5, -84, 33, 84, 0.75 * s, -0.65, -0.48)
      }
      split(7, 54, 23, 72)
      bang(-2, -57, 8, 16, -1, 7)
      break
    case 'tobirama':
      spikes(195, 153, 13, 1.02, 14, 0.23)
      break
    case 'toneri':
      spikes(178, 132, 23, 0.82, 11, 0.25)
      fringe([22, 17, 29, -5, 18, 20, 10], -18, 18)
      for (const s of sides) temple(s, 121, 80, 23, 72)
      break
    case 'yamato':
      spikes(160, 115, 5, 0.77, 14, 0.15)
      break
    case 'zetsu':
      spikes(173, 125, 0, 0.78, 15, 0.25)
      break
    case 'asuma':
      spikes(202, 145, -31, 1, 11, 0.17)
      for (const s of sides) temple(s, 75, 84, 16, 31)
      break
    case 'ayame':
      pony(0, -29, -125, 33, 132, -44)
      for (const s of sides) temple(s, 89, 74, 13, 71)
      bang(21, -47, -34, 24, -13)
      bang(7, -68, -80, 23, -25)
      bang(35, 65, 21, 21, 16)
      break
    case 'boruto':
      spikes(191, 148, 8, 0.93, 9, 0.17)
      for (const s of sides) {
        bang(s * 9, s * 79, -31, 39, s * 27, 6)
        bang(s * 17, s * 96, 8, 21, s * 27, -15)
      }
      bang(4, 2, -3, 30, -4, 6)
      blade([0, 136, 18], [-18, 170, 22], [9, 215, 5], [31, 214, 11], 10)
      break
    case 'chocho':
      for (const s of sides) fan(76 * s, 101, -63, 37, 93, 0.71 * s, 0.61, -1)
      fall(235, 162, 15, -18, 0.16)
      bang(4, 38, -96, 37, 27, 8)
      bang(37, 76, -76, 24, 30, 5)
      break
    case 'daemon':
      combed(-8, 69)
      for (let i = 0; i < 4; i++) bang(-58 + 8 * i, -78 + i * 8, 49, 6, -4, 4, 0xe06f96, 0.42)
      for (const s of sides)
        blade([s * 78, 73, 3], [s * 104, 82, 17], [s * 117, 57, 20], [s * 131, 84, 23], 17)
      break
    case 'deepa':
      fall(123, 125, 16, 6)
      split(-18, 59, 30, 85)
      bang(28, -16, 11, 22, -5)
      for (const s of sides) {
        temple(s, 83, 91, 19, 66)
        for (let j = 0; j < 4; j++)
          blade(
            [s * 72, 103 - 9 * j, 31],
            [s * 106, 89 - 18 * j, 53],
            [s * (128 - 6 * j), 7 - 11 * j, -11],
            [s * (132 - 9 * j), 34 - 28 * j, -35],
            22,
            [s, 0, 0.38],
          )
      }
      break
    case 'delta':
      split(0, 41, 31, 88)
      for (const s of sides)
        for (let i = 0; i < 3; i++) {
          const y = 92 - i * 42
          blade(
            [s * 57, y, 35],
            [s * 87, y - 59, 78],
            [s * (157 + 7 * i), y - 77, 28],
            [s * (145 - i * 7), y + 9, -1],
            35,
            [s * 0.31, 0, 1],
            hair,
            0.76,
          )
          blade(
            [s * 65, y + 21, -52],
            [s * 112, y - 39, -119],
            [s * 155, y - 83, -65],
            [s * 144, y - 18, 8],
            43,
            [s, 0, -0.28],
            hair,
            0.73,
          )
          blade(
            [s * 62, y + 2, -66],
            [s * 84, y - 21, -128],
            [s * 130, y - 89, -5],
            [s * 130, y - 25, 35],
            32,
            [s, 0, 0.2],
            tint(hair, 1.09),
            0.61,
          )
        }
      break
    case 'denki':
      fall(72, 113, 13, -13)
      fan(35, 123, -57, 20, 63, 0.51, 0.73, -0.35)
      fringe([23, 36, 53, 56, 35, 22], -16, 16)
      for (const s of sides) temple(s, 102, 80, 17, 56)
      break
    case 'himawari':
      leeCrop(b, v, hair, { ends: [32, 36, 36, 38, 38, 39, 32], width: 3, drop: 45, shine: 0.69 })
      for (const s of sides)
        for (let j = 0; j < 3; j++) {
          blade(
            [s * 67, 54 - 26 * j, -1],
            [s * 120, 0 - j * 32, 22],
            [s * 133, -39 - j * 24, 16],
            [s * (146 - 5 * j), -23 - j * 38, 5],
            33,
          )
        }
      blade([0, 131, 39], [10, 161, 68], [-29, 185, 66], [-39, 182, 38], 6)
      break
    case 'ino':
      pony(0, 119, -79, 44, 253, 71)
      combed(12, 85)
      blade([31, 112, 3], [18, 195, 128], [-111, 58, 136], [-66, -174, 84], 40, [-0.41, 0, 1], hair, 0.47)
      blade(
        [35, 117, 6],
        [38, 168, 103],
        [-69, 78, 144],
        [-28, -112, 128],
        34,
        [-0.12, 0, 1],
        tint(hair, 1.06),
        0.41,
      )
      blade(
        [16, 123, 7],
        [-34, 173, 88],
        [-112, 71, 81],
        [-93, -95, 64],
        24,
        [-0.43, 0, 1],
        tint(hair, 0.97),
        0.52,
      )
      break
    case 'inojin':
      fan(16, -43, -116, 23, 78, 0.4, -0.54, -1)
      fringe([2, 17, 36, 8, 27, 19, 36], -18, 20)
      break
    case 'itachi':
      pony(0, -39, -151, 24, 227, 16)
      for (const s of sides) {
        blade(
          [s * 4, 124, 21],
          [s * 41, 171, 126],
          [s * 106, 52, 136],
          [s * 69, -126, 95],
          25,
          [s * 0.27, 0, 1],
          hair,
          0.41,
        )
        blade(
          [s * 4, 127, 25],
          [s * 25, 164, 120],
          [s * 69, 73, 157],
          [s * 48, -49, 114],
          13,
          [s * 0.28, 0, 1],
          tint(hair, 1.21),
          0.41,
        )
      }
      for (const s of sides) temple(s, 127, 91, 23, 58)
      break
    case 'iwabee':
      bang(-14, 38, -59, 9, 6, 2)
      break
    case 'jigen':
      scalp(145, 73, 1)
      pony(0, 10, -127, 18, 241, 0)
      blade([0, 99, 68], [0, 84, 113], [0, 73, 114], [0, 52, 111], 31)
      break
    case 'jura':
      scalp(145, 81, 1)
      for (let j = 0; j < 5; j++)
        blade(
          [-68, 90, 8 + j * 4],
          [-14, 131, 42 + j * 12],
          [51, 125, 92],
          [71 - j * 9, 66 - j * 2, 76 + j * 9],
          26,
          [0, 0.49, 1],
          tint(hair, 1.1 - 0.04 * j),
          0.49,
        )
      break
    case 'koji':
      pony(0, 38, -122, 37, 142, 59)
      combed(-7, 68)
      break
    case 'kawaki':
      scalp(142, 57, 0.986, 0xd7b25c)
      spikes(181, 141, 16, 0.91, 11, 0.16)
      fringe([31, 28, 9, 18, -19, 28, 19], 17, 17)
      for (let i = 0; i < 5; i++)
        blade(
          [-72, 48, -34 + i * 17],
          [-100, 31, -41 + i * 17],
          [-105, 20, -42 + i * 19],
          [-100, -13, -31 + i * 20],
          21,
          [-1, 0, 0],
          0xe0bb61,
        )
      break
    case 'konohamaru':
      spikes(181, 142, 27, 0.91, 12, 0.21)
      for (const s of sides) temple(s, 31, 83, 12, 47)
      break
    case 'kurenai':
      fall(308, 156, 18, -38)
      split(0, 121, 34, 72)
      bang(18, 9, -12, 9, 14, 4)
      for (const s of sides)
        for (let i = 0; i < 3; i++) {
          blade(
            [s * 69, 95 - i * 45, 15],
            [s * 91, 29 - i * 31, 76],
            [s * 152, 23 - i * 42, 54],
            [s * (149 - i * 9), 88 - i * 51, 27],
            25,
          )
        }
      break
    case 'madara':
      // The mane opens out from an off-centre part. Wide tresses at
      // the shoulders carry a second, looser layer of upswept points.
      fall(449, 196, 20, 7)
      for (const s of sides) {
        for (let i = 0; i < 10; i++) {
          const q = noise(i * 1.4 + s),
            u = noise(6.6 * i + s * 5)
          blade(
            [s * 61, 116 - i * 18, -9],
            [s * 131, 96 - i * 32, 47 - i * 8],
            [s * (143 + 23 * q), 95 - i * 33, -23 - i * 7],
            [s * (153 + q * 61), 74 - i * 44 + u * 49, -96 - i * 5],
            26 + 13 * u,
            [s * 0.45, 0.09, 1],
            tint(hair, 0.81 + 0.29 * q),
            0.71,
          )
          if (hi)
            blade(
              [s * 82, 91 - i * 19, 1],
              [s * 148, 52 - i * 31, 31],
              [s * (155 + 23 * q), 49 - i * 37, 2],
              [s * (155 + 51 * q), 32 - i * 35 + 27 * q, -52],
              10 + 8 * u,
              [s * 0.39, 0.04, 1],
              tint(hair, 1.19),
            )
        }
        // Stagger the roots behind the crown so that the part stays
        // full also when the head is turned away from the viewer.
        for (let i = 0; i < 5; i++) {
          const f = i / 4,
            q = noise(17.2 * i + 6 * s)
          blade(
            [s * 46, 109 - i * 11, -38],
            [s * 103, 135 - i * 12, -28],
            [s * (114 + 45 * f), 158 - 76 * f, -84],
            [s * (137 + 58 * f), 183 - 106 * f + 17 * q, -132],
            26 + 12 * q,
            [s * 0.22, 0, 1],
            tint(hair, 0.87 + 0.21 * q),
            0.79,
          )
        }
        for (let i = 0; i < 9; i++) {
          const f = i / 8,
            q = noise(i * 1.98 + 3 * s),
            x = 37 * f * s + 8
          blade(
            [x * 0.4, 109, 24 - 9 * i],
            [x * 1.25, 144 + 47 * q, 99 - 9 * i],
            [s * (23 + 129 * f), 172 + 39 * q, 73 - 13 * i],
            [s * (24 + 159 * f) + 29 * q - 7, 222 - 101 * f + 48 * q, 12 - 16 * i],
            22 + 7 * q,
            [s * 0.21, 0.19, 1],
            tint(hair, 0.96 + 0.23 * q),
            0.8,
          )
        }
      }
      for (let j = 0; j < 6; j++) {
        const f = j / 5,
          q = noise(j + 34)
        blade(
          [15, 108, 28],
          [35 + 28 * f, 112 + 17 * q, 104],
          [83 + 28 * f, 116 + 48 * q, 96 - 32 * f],
          [125 + 41 * f, 169 + 27 * q - 65 * f, 34 - 89 * f],
          18 + 6 * q,
          [0.1, 0.38, 1],
          tint(hair, 0.96 + 0.19 * q),
          0.71,
        )
      }
      // A diagonal curtain crosses his left eye but clears the nose and mouth.
      blade([31, 112, 62], [-7, 167, 119], [-55, 32, 145], [-73, -131, 124], 35, [-0.29, 0, 1], hair, 0.49)
      blade([12, 117, 43], [-32, 138, 130], [-88, 46, 99], [-92, -101, 96], 27, [-0.44, 0, 1], hair, 0.43)
      blade(
        [46, 125, 55],
        [26, 142, 123],
        [-28, 22, 144],
        [-50, -61, 126],
        18,
        [-0.16, 0, 1],
        tint(hair, 1.1),
        0.47,
      )
      blade([26, 107, 74], [89, 147, 118], [67, 2, 111], [101, -123, 91], 23, [0.46, 0, 1], hair, 0.5)
      blade([62, 86, 42], [117, 75, 78], [89, -66, 72], [120, -166, 89], 24, [0.55, 0, 1], hair, 0.62)
      blade([55, 61, 73], [93, 43, 123], [72, -109, 102], [93, -178, 99], 11, [0.25, 0, 1], tint(hair, 1.12))
      break
    case 'mitsuki':
      spikes(173, 136, 3, 0.84, 11, 0.25)
      fringe([11, 31, 21, 36, 47, 29, 23], 14, 19)
      blade([-24, 125, 31], [-40, 142, 89], [13, 79, 134], [-9, -9, 127], 21, [0, 0, 1], hair, 0.5)
      for (const s of sides) temple(s, 99, 77, 18, 72)
      break
    case 'neji':
      fall(307, 103, 16, 15, 0.24)
      for (const s of sides) temple(s, 167, 84, 19, 84, hair, s * 6)
      pony(0, -235, -129, 26, 88, 26)
      break
    case 'sai':
      fall(51, 99, 12)
      for (const s of sides) temple(s, 55, 80, 14, 62)
      fringe([32, 23, 46, 54, 36, 30], 0, 12)
      break
    case 'sarada':
      fall(123, 97, 13, 23)
      bang(-12, 87, -88, 37, 17, 8)
      bang(-29, 101, -58, 30, 21, 5)
      bang(-19, 66, 12, 29, 11, 13)
      for (let j = 0; j < 3; j++)
        blade([0, 9, -113], [36, -22, -161], [94, -109, -108], [143, -105 - j * 28, -83], 25, [1, 0, -0.8])
      break
    case 'sasori':
      spikes(170, 133, 9, 0.79, 15, 0.24)
      fringe([13, 35, 19, 28, 21, 39, 12, 26, 33, 20, 30], -7, 15)
      blade(
        [24, 114, 34],
        [13, 151, 108],
        [-30, 103, 116],
        [-61, 48, 105],
        28,
        [0, 0, 1],
        tint(hair, 1.11),
        0.36,
      )
      blade([-7, 117, 29], [26, 155, 99], [73, 84, 108], [86, 27, 83], 23, [0.25, 0, 1], hair, 0.46)
      for (const s of sides) temple(s, 62, 81, 12, 57)
      break
    case 'shikadai':
      fan(0, 126, -109, 37, 107, 0.14, 0.77, -0.49)
      combed(2, 61)
      break
    case 'sumire':
      fall(134, 105, 14)
      for (let j = 0; j < 9; j++) {
        const x = (j - 4) * 16.5
        blade(
          [x, 78, 87],
          [x * 0.93, 63, 131 - x * x * 0.005],
          [x, 48, 116 - x * x * 0.005],
          [x, 21 + 6 * sin(3.2 * j), 116 - x * x * 0.006],
          13,
          [x * 0.005, 0, 1],
          hair,
          0.47,
          0.44,
        )
      }
      for (const s of sides) {
        temple(s, 142, 77, 25, 73)
        pony(s * 67, -68, -87, 23, 182, s * 36)
      }
      break
    case 'tenten':
      for (const s of sides) {
        knot(s * 93, 101, -17, 50)
        temple(s, 42, 84, 15, 59)
        bang(s * 61, s * 73, 12, 11, 10 * s)
      }
      break
    case 'victor':
      for (const s of sides) {
        for (let j = 0; j < 5; j++)
          blade(
            [s * 68, 72 - j * 11, 43 - j * 12],
            [s * 103, 93 - j * 14, 41 - j * 19],
            [s * 96, 32 - j * 9, -19 - j * 20],
            [s * (106 - j * 5), 17 - j * 15, -49 - j * 19],
            23,
            [s, 0, 0.17],
            tint(hair, 0.95 + 0.11 * sin(j * 2.7)),
            0.55,
          )
        blade([s * 47, 80, 38], [s * 65, 124, 75], [s * 108, 72, 41], [s * 123, 52, 9], 22)
      }
      break
  }
  ornaments(b, v, p, { P, ball, pipe, blade, resolution })
}
