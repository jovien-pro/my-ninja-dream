import { bristles } from './bijuSculpt.js'
import { Coat, both, ivory } from './beastSculpt.js'
import { limbsV4 } from './summonForms.js'
import { sin, cos, mix, tint, TAU } from './geo.js'

const frogSkin = {
  gamabunta: 0xad5947,
  gamahiro: 0x5ca7a9,
  gamamaru: 0xbb8368,
  gamatatsu: 0xfcc149,
  kosuke: 0xb53542,
  fukasaku: 0x9ca85f,
  shima: 0xede397,
  gama: 0xcc6346,
  gamaken: 0xcd465c,
}
export { frogSkin }
const skins = {
  ...frogSkin,
  isobu: 0x746777,
  ibuse: 0x774f40,
  tora: 0xb48060,
  kyodaigumo: 0x201c24,
  pochi: 0xf8f2e7,
  shu: 0xf5ece2,
  enma: 0x42412a,
  shukaku: 0xc79c70,
  songoku: 0xb72d20,
  jubi: 0x625153,
  kokuo: 0xe9eff5,
  genbu: 0x877d61,
  ninkame: 0xad4651,
  baku: 0xc28446,
  matatabi: 0x244eb2,
}
const dark = 0x291e28
function toes(b, key, style, foot, s, pad, tone) {
  const [x, y, z] = foot,
    soft = style === 'prowl' || style === 'pounce'
  const ape = key === 'enma' || key === 'songoku'
  const long = ape || style === 'toad' || style === 'horror' || key === 'shukaku'
  const hoof = key === 'kokuo'
  const half = soft ? 0.94 : hoof ? 0.85 : long ? 1.19 : 1.04
  const length = pad * (long ? 1.76 : soft ? 1.12 : 1.27)
  if (ape) tone = key === 'enma' ? 0xb57846 : 0xa7936b
  if (hoof) {
    b.lathe(
      x,
      0,
      z,
      [
        [2, pad, pad * 1.14, 0, -0.17 * pad],
        [pad * 0.18, pad * 1.01, pad * 1.14, 0, -0.165 * pad],
        [pad * 0.84, pad * 0.83, pad * 0.89],
        [pad * 1.15, pad * 0.69, pad * 0.73],
      ],
      (i, j) => (j === 0 ? tint(0x536e86, 0.86) : 0x8298ab),
      23,
      24,
    )
    b.line(
      [
        [x, 2, z - pad * 1.34],
        [x, 70, z - pad * 1.16],
        [x, 97, z - pad],
      ],
      [2, 5, 1],
      dark,
    )
    return
  }
  const sole = y * 0.773
  b.ball(x, sole, z, half * pad, sole - 1, length, tint(tone, 0.92), 22, 20)
  if (style === 'island' || style === 'shell') {
    b.lathe(
      x,
      y * 1.56,
      z,
      [
        [-y * 0.31, pad * 1.18, pad * 1.16],
        [-y * 0.25, pad * 1.202, pad * 1.17],
        [0.3 * y, pad * 1.13, pad * 1.12],
        [0.45 * y, pad * 1.045, pad],
      ],
      key === 'ninkame' ? 0xe29046 : key === 'ibuse' ? 0x4f302a : key === 'isobu' ? 0x9891a5 : 0x62513f,
      2,
      20,
    )
  }
  const count = ape || style === 'horror' || style === 'toad' ? 5 : 4
  for (let j = 0; j < count; j++) {
    const u = (j - (count - 1) * 0.5) / (count - 1)
    const outer = 1 - 1.11 * u * u
    const xx = x + s * pad * (long ? 2.16 : 1.58) * u
    const zz = z - length * outer * (long ? 1.546 : 1.052)
    const w = pad * (long ? 0.235 : 0.309)
    const h = Math.min(y * 0.68, w * 1.15)
    const tintA = key === 'matatabi' ? 0x497dda : tint(tone, 1.04)
    const tipY = 1 + h * 0.84
    b.line(
      [
        [x + s * pad * u, 0.83 * y, z - 0.313 * pad],
        [xx, 0.88 * y, mix(z, zz, 0.685)],
        [xx, tipY, zz],
      ],
      [w, w * 0.934, h * 0.79],
      tintA,
      22,
      10,
      3,
    )
    b.ball(xx, tipY, zz, w * 0.957, h * 0.812, w * 1.031, tintA, 22, 12)
    if (!soft && style !== 'toad') {
      const fingernail = ape ? 0.675 : 1
      b.line(
        [
          [xx, tipY + h * 0.31, zz - 0.266 * w],
          [xx, tipY + h * 0.367, zz - w * fingernail],
          [xx, 3, zz - w * 1.73 * fingernail],
        ],
        [0.44 * w, 0.37 * w, 0.028 * w],
        key === 'matatabi' || key === 'baku' || key === 'shukaku' ? dark : ivory,
        23,
        10,
        2,
      )
    }
  }
}

// The high knee of an arachnid folds above the hip. Tag the links
// explicitly because sorting the mesh by altitude cannot recover the bend.
function spiderLegs(root, mat, profile) {
  const b = new Coat(root, mat),
    links = []
  const tone = skins.kyodaigumo
  for (const chain of [profile.fore, profile.hind, profile.midFront, profile.midRear])
    for (const side of both) {
      const starts = []
      const points = chain.map(([x, y, z]) => [side * x, y, z])
      for (let i = 0; i < 3; i++) {
        const p = points[i],
          q = points[i + 1]
        starts.push(b.p.length)
        const at = (t) => p.map((a, j) => mix(a, q[j], t))
        const r = [39, 74, 89][i]
        b.line(
          [p, at(0.13), at(0.37), at(0.82), q],
          [i ? r * 0.84 : 6, r * 0.683, r * 0.84, r, r * 0.79],
          tone,
          23,
          14,
          2,
        )
        b.ball(...q, r * 1.064, r * 1.071, r * 1.016, 0x2d2330, 23, 16)
        if (i === 0) b.line([[p[0], 1, p[2]], p, at(0.23)], [1, 11, 33], 0x837981, 23, 10)
        if (i === 2)
          b.line([at(0.6), at(0.63), at(0.71), at(0.75)], [r, r * 1.01, r * 1.1, r], 0xd87e3c, 21, 14)
        for (let k = 0; k < 6; k++) {
          const a = at(0.22 + 0.131 * k),
            n = at(0.07 + 0.131 * k)
          const end = [n[0] + side * r * 0.85, n[1] + r * 1.119, n[2] + r * sin(k) * 1.21]
          b.lock(
            a,
            [a[0] + r * 0.42 * side, a[1] + r * 0.69, a[2] + r * 0.81 * sin(k)],
            end,
            r * 0.301,
            tint(tone, 1.08 + 0.164 * sin(k)),
            22,
          )
        }
      }
      links.push([...starts, b.p.length])
    }
  const mesh = b.finish()
  mesh.name = 'paws'
  mesh.userData.links = links
}
export function legs(root, mat, key) {
  const profile = limbsV4[key]
  if (!profile) return
  if (profile.midFront) return spiderLegs(root, mat, profile)
  const b = new Coat(root, mat),
    style = profile.style
  const frog = style === 'toad',
    shell = style === 'island' || style === 'shell'
  const ape = style === 'gorilla' || key === 'enma'
  for (const s of both)
    for (const front of profile.fore ? [true, false] : [false]) {
      const [foot, ankle, knee, hip] = (front ? profile.fore : profile.hind).map(([x, y, z]) => [s * x, y, z])
      const tone = skins[key]
      const thick = shell
        ? 0.336
        : frog
          ? 0.251
          : key === 'shukaku'
            ? 0.29
            : key === 'enma'
              ? 0.129
              : key === 'kokuo'
                ? 0.112
                : key === 'jubi'
                  ? 0.164
                  : key === 'baku'
                    ? 0.192
                    : 0.159
      const r = hip[1] * thick * (key === 'songoku' && front ? 1.19 : front ? 0.971 : 1.036)
      const mid = (a, b, t) => a.map((v, i) => mix(v, b[i], t))
      const calf = mid(ankle, knee, 0.69)
      const thigh = mid(knee, hip, 0.65)
      const ends = [foot, ankle, calf, knee, thigh, hip]
      const limb = key === 'baku' ? 0xe0b57a : tone
      const material = key === 'matatabi' ? 21 : 22
      // Smooth changes of cross-section through the tarsus and stifle.
      const nodes = []
      const widths = []
      const radii = frog
        ? [0.63, 0.65, 0.69, 0.97, 1.24, 1]
        : shell
          ? [0.99, 0.951, 0.994, 0.99, 1.02, 1.11]
          : key === 'kokuo'
            ? [0.54, 0.48, 0.571, 0.66, 1.14, 1.26]
            : [0.614, 0.614, 0.84, 0.859, 1.126, 1.206]
      for (let j = 0; j < 5; j++) {
        const from = ends[j],
          to = ends[j + 1]
        for (let i = 0; i < 4; i++) {
          const w = i / 4
          const q = mid(from, to, w)
          nodes.push(q)
          widths.push(r * mix(radii[j], radii[j + 1], w * w * (3 - 2 * w)))
        }
      }
      nodes.push(hip)
      widths.push(r * radii[5])
      b.line(
        nodes,
        widths,
        (i, j) =>
          tint(
            key === 'baku' && j > 10 ? tone : limb,
            0.934 + 0.075 * cos((TAU * i) / 18) + 0.035 * sin(0.64 * j),
          ),
        material,
        18,
      )
      b.ball(...hip, r * 1.222, r * 1.306, r * 1.215, tone, material, 22)
      if (key !== 'kokuo' && key !== 'matatabi' && key !== 'songoku')
        b.ball(...knee, r * 0.937, r * 1.115, r * 0.937, limb, material, 18)
      if (key === 'matatabi' || key === 'songoku' || key === 'kokuo') {
        const fire = key === 'matatabi',
          ram = key === 'kokuo'
        bristles(
          b,
          knee,
          hip,
          [s * r * 0.491, r * (fire ? 1.16 : -0.617), r * 1.07],
          r * 1.028,
          fire ? 0x356ed1 : ram ? 0xd4e1ee : tone,
          fire ? 22 : 14,
          s,
        )
        if (fire) {
          for (let j = 4; j < 19; j += 3) {
            const [x, y, z] = nodes[j],
              q = widths[j]
            const at = (a, h, u) => [x + s * u * q * sin(a), y + h * q, z + q * u * cos(a)]
            b.line(
              [
                at(2.814, -0.64, 1),
                at(2.01, -0.21, 1.061),
                at(1.47, 0, 1.06),
                at(1.55, 0.37, 1.09),
                at(1.924, 0.183, 1.011),
              ],
              [1, 0.124 * q, 0.117 * q, 0.103 * q, 0.02 * q],
              0x0b1638,
              21,
              8,
              4,
            )
            b.lock(
              at(1.11, 0, 0.4),
              at(1.226, 0.523, 1.051),
              at(0.959, 1.343, 1.441),
              q * 0.281,
              0x52abf2,
              21,
            )
          }
        }
      }
      // Species-specific skin marks are attached to the same weighted vertices
      // as the limb; they cannot be left behind when the IK changes the bend.
      if (key === 'matatabi' || key === 'shukaku' || key === 'gama' || key === 'jubi') {
        for (let j = 5; j < 18; j += 4) {
          const [x, y, z] = nodes[j],
            q = widths[j]
          for (const sign of both) {
            const c = key === 'matatabi' ? 0x112451 : key === 'jubi' ? 0x352a36 : 0x293f5d
            b.line(
              [
                [x + s * 0.79 * q, y - 0.21 * q, z + 0.08 * q],
                [x + s * 0.69 * q, y + 0.12 * q, z + sign * 0.744 * q],
                [x + s * 0.13 * q, y + 0.22 * q, z + sign * 0.991 * q],
                [x - s * 0.6 * q, y + 0.38 * q, z + sign * 0.54 * q],
              ],
              [0.028 * q, 0.121 * q, 0.076 * q, 0.005 * q],
              c,
              0,
              7,
              3,
            )
          }
        }
      }
      if (key === 'baku') {
        for (let j = 5; j < 10; j += 3)
          b.line(
            [nodes[j - 1], nodes[j], nodes[j + 1]],
            [widths[j - 1] * 1.012, widths[j] * 1.027, widths[j + 1] * 1.012],
            tone,
            22,
            18,
          )
      }
      if (key === 'enma') {
        b.line([ankle, calf, knee], [0.733 * r, 0.911 * r, 0.932 * r], 0xcfc5b2, 2, 20)
        for (let j = 4; j <= 11; j++) {
          const h = nodes[j][1]
          b.lathe(
            nodes[j][0],
            h,
            nodes[j][2],
            [
              [0, widths[j] * 1.021],
              [8, widths[j] * 1.032],
            ],
            0x625b5a,
            2,
            16,
          )
        }
      }
      if (shell) {
        for (let j = 6; j < 18; j += 3) {
          const [a, h, c] = nodes[j],
            q = widths[j]
          for (let k = -2; k <= 2; k++) {
            const angle = k * 0.632 + j * 0.33
            const center = [a + s * q * 0.968 * cos(angle), h, c + q * 0.983 * sin(angle)]
            b.ball(
              ...center,
              0.235 * q,
              0.245 * q,
              0.218 * q,
              tint(tone, 0.77 + 0.131 * sin(2.431 * j + k)),
              22,
              8,
            )
          }
        }
      }
      if (key === 'matatabi' || key === 'shukaku' || ape || key === 'kokuo') {
        for (let k = 0; k < 8; k++) {
          const p = nodes[10 + k],
            q = widths[10 + k]
          const dx = s * (0.451 + 0.424 * (k % 2))
          const dy = key === 'matatabi' ? 1 : -1
          const a = [p[0] + q * dx, p[1], p[2] + q * 0.436]
          b.lock(
            a,
            [a[0] + q * 0.23 * s, p[1] + q * 0.32 * dy, a[2] + q * 0.34],
            [a[0] + q * 0.366 * s, p[1] + q * 0.92 * dy, a[2] + q * 0.834],
            q * 0.311,
            tint(tone, k % 2 ? 0.978 : 1.138),
            material,
          )
        }
      }
      toes(b, key, style, foot, s, r * (frog ? 0.738 : ape ? 0.672 : shell ? 0.901 : 0.809), limb)
    }
  // Flatten only the pad's lower surface. A circular wrist section
  // can otherwise protrude beneath the sole of a low-slung turtle.
  for (let j = 1; j < b.p.length; j += 3) {
    const y = b.p[j]
    if (y < 8) b.p[j] = 0.5 + 7.5 * Math.exp((y - 8) / 7.5)
  }
  b.finish().name = 'paws'
}
