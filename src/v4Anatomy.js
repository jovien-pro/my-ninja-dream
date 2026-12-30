import { Batch, V, array, group, tint, PI, sin, cos, CLOTH, METAL } from './geo.js'
import { face, locks } from './portraits.js'

// Secondary chains stay attached to the same chest bones as the fighting rig.
// Each level of detail binds fresh geometry to the existing chain.
function spider(rig) {
  const arms = []
  for (const s of [-1, 1])
    for (const tier of [0, 1]) {
      const upper = group(rig.chest, s * (0.151 - 0.02 * tier), 0.351 - 0.115 * tier, 0.068)
      const lower = group(upper, 0, -0.268, 0)
      const palm = group(lower, 0, -0.246, 0)
      arms.push({ upper, lower, palm, s, tier })
    }
  return {
    arms,
    animate(t, state, release, cast) {
      for (const { upper, lower, palm, s, tier } of arms) {
        const phase = t * 3.2 + s * 1.35 + tier * 2.6
        const lift = state?.combat || release || cast > 0 ? 0.43 : 0
        const reach = lift * (0.5 + 0.5 * sin(phase * 3.3))
        upper.rotation.set(
          -0.42 + 0.2 * tier + reach,
          0.28 * s + reach * s,
          s * (1.46 - 0.61 * tier + 0.07 * sin(phase) + lift * 0.66),
        )
        lower.rotation.set(
          1.48 - 0.41 * tier + 0.15 * cos(phase) - reach * 1.38,
          s * 0.12,
          s * (0.54 - 0.68 * tier + 0.08 * sin(phase)),
        )
        palm.rotation.set(0.16 + 0.27 * sin(phase), s * 0.36, s * (0.45 - 0.74 * tier))
      }
    },
  }
}
function upperArm(b, v) {
  b.lathe(
    0,
    0,
    0,
    [
      [-0.299, 0.002],
      [-0.283, 0.034],
      [-0.26, 0.041],
      [-0.218, 0.043],
      [-0.16, 0.054],
      [-0.122, 0.053],
      [-0.08, 0.049],
      [-0.03, 0.064],
      [0.009, 0.061],
      [0.046, 0.043],
      [0.062, 0.003],
    ],
    v.skin,
    22,
    v.n,
  )
  b.lathe(
    0,
    0,
    0,
    [
      [-0.097, 0.052],
      [-0.092, 0.056],
      [-0.061, 0.058],
      [-0.057, 0.054],
    ],
    v.pants,
    CLOTH,
    v.n,
  )
}
function lowerArm(b, v) {
  b.lathe(
    0,
    0,
    0,
    [
      [-0.255, 0.026],
      [-0.191, 0.035],
      [-0.133, 0.041],
      [-0.085, 0.054],
      [-0.048, 0.053],
      [0, 0.043],
      [0.03, 0.022],
      [0.036, 0.003],
    ],
    v.skin,
    22,
    v.n,
  )
  b.lathe(
    0,
    0,
    0,
    [
      [-0.253, 0.032],
      [-0.25, 0.035],
      [-0.201, 0.037],
      [-0.138, 0.046],
      [-0.13, 0.044],
    ],
    v.pants,
    CLOTH,
    v.n,
  )
  for (const d of [0.144, 0.194, 0.224])
    b.lathe(
      0,
      -d,
      0,
      [
        [0, 0.049 - 0.118 * (d - 0.14)],
        [0.009, 0.049 - 0.118 * (d - 0.14)],
      ],
      0xb8ab96,
      METAL,
      v.n,
    )
}
function spiderHand(b, v, s) {
  b.ball(0, -0.031, 0, 0.033, 0.052, 0.022, v.skin, 22, v.mid ? 12 : 8)
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * 0.016 * s,
      y = -0.115 + 0.008 * Math.abs(i - 1)
    b.pipe(
      [
        V(x, -0.052, 0),
        V(x * 1.27, -0.083, 0),
        V(x * 1.34, y, -0.015),
        V(x * 1.24, y - 0.013, -0.033),
        V(x * 1.23, y - 0.013, -0.037),
      ],
      [0.011, 0.009, 0.008, 0.007, 0.002],
      v.skin,
      22,
      v.hi ? 8 : 5,
    )
  }
  b.pipe(
    [
      V(-s * 0.018, -0.015, 0),
      V(-s * 0.045, -0.045, -0.01),
      V(-s * 0.051, -0.063, -0.027),
      V(-s * 0.043, -0.077, -0.036),
    ],
    [0.016, 0.014, 0.011, 0.006],
    v.skin,
    22,
  )
}
function wings(rig) {
  const pairs = []
  for (const s of [-1, 1])
    for (const i of [0, 1]) pairs.push({ node: group(rig.chest, s * 0.061, 0.405 - i * 0.061, 0.118), s, i })
  return {
    pairs,
    animate(t, state, release, cast) {
      const active = (state && !state.grounded) || release || cast > 0
      for (const { node, s, i } of pairs) {
        const sweep = active ? 0.47 * sin(29 * t + i * 0.45) : 0.095 * sin(4 * t + i * 0.71)
        node.rotation.set(
          0.09,
          -s * (0.24 + sweep + 0.14 * i),
          s * (0.47 - 0.95 * i + 0.055 * sin(t * 3 + i)),
        )
      }
    },
  }
}
function membrane(b, v, s) {
  const n = v.hi ? 27 : 13
  const pt = (t, u) =>
    V(
      s * t * 0.511,
      0.101 * u * (0.5 + t) * Math.pow(Math.max(0.0008, sin(PI * t)), 0.67) + 0.055 * t * t,
      0.09 * t + 0.042 * sin(PI * t) * (1 - u * u),
    )
  const line = (u) => array(n, (i) => pt(i / (n - 1), u))
  const web = array(7, (i) => line(i / 3 - 1))
  b.skin(
    web,
    (i, j) => tint(j === 0 || j === 6 ? 0x417469 : 0xaed0a0, 0.87 + 0.13 * cos(i * 0.61)),
    CLOTH,
    true,
    false,
  )
  for (const u of [-1, 0, 1]) b.pipe(line(u), u === 0 ? 0.0032 : 0.005, 0x325653, CLOTH, 5)
  if (v.mid)
    for (const u of [-1, 1])
      for (let i = 1; i < 6; i++)
        b.pipe(
          array(7, (j) => pt(i * 0.134 + j * 0.031, (u * j) / 6)),
          0.0016,
          0x598677,
          CLOTH,
          4,
        )
}
function twinHead(b, v) {
  // Keep the second head out of the primary facial morph ranges.
  const twin = new Batch()
  face(twin, v)
  locks(twin, v)
  const first = b.p.length / 3
  for (const key of ['p', 'n', 'c']) for (const x of twin[key]) b[key].push(x)
  for (const i of twin.idx) b.idx.push(first + i)
  b.ball(0, -0.111, 0, 0.08, 0.105, 0.07, v.skin, 22, 12)
}
export function extraParts(rig, v, part) {
  switch (v.character) {
    case 'kidomaru': {
      rig.extra ??= spider(rig)
      for (const { upper, lower, palm, s } of rig.extra.arms) {
        part(upper, upperArm)
        part(lower, lowerArm)
        part(palm, spiderHand, s)
      }
      break
    }
    case 'fuu': {
      rig.extra ??= wings(rig)
      for (const { node, s, i } of rig.extra.pairs) {
        if (i) node.scale.setScalar(0.81)
        part(node, membrane, s)
      }
      break
    }
    case 'sakon': {
      if (!rig.extra) {
        const head = group(rig.chest, 0, 0.566, 0.193)
        head.scale.setScalar(0.88)
        rig.extra = {
          head,
          animate(t) {
            head.rotation.set(-0.17 + 0.038 * cos(2 * t), PI + 0.23 * sin(1.3 * t), 0.15)
          },
        }
      }
      part(rig.extra.head, twinHead)
      break
    }
  }
  rig.extra?.animate(0)
}
