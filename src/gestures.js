import { rings, signet, glovePlate, clayPalm } from './handDetails.js'
import { temperament } from './temperament.js'
import { hands, posture } from './poise.js'
import { close as snugSleeve } from './limbCuts.js'
import { palm as fittedPalm } from './fittedLimbs.js'
import { braid, collar } from './swordBindings.js'
import { Quaternion, Matrix4 } from 'three'
import { V, PI, TAU, sin, cos, clamp, tint, array, CLOTH, METAL } from './geo.js'

const SKIN = 22,
  LEATHER = 23,
  glove = 0x453531,
  cuff = 0x31313a,
  iron = 0x201c24
function wrap(b, y0, y1, r, c, m = CLOTH, n = 20) {
  b.lathe(
    0,
    0,
    0,
    [
      [y0, r * 0.91],
      [y0 + 0.004, r],
      [y1 - 0.004, r],
      [y1, r * 0.97],
    ],
    c,
    m,
    n,
  )
}
export function sleeve(b, v, s) {
  const { character, hi, skin } = v,
    n = hi ? 32 : 12
  if (character === 'naruto') {
    const rows = [
      [-0.265, 0.051],
      [-0.256, 0.061],
      [-0.238, 0.057],
      [-0.191, 0.062],
      [-0.178, 0.073],
      [-0.162, 0.078],
      [-0.139, 0.072],
      [-0.126, 0.081],
      [-0.09, 0.075],
      [-0.071, 0.068],
      [-0.047, 0.082],
      [-0.027, 0.076],
      [0.009, 0.074],
      [0.046, 0.044],
    ]
    b.lathe(
      0,
      0,
      0,
      rows,
      (i, j) => tint(cuff, [0.44, 0.63, 0.88, 1, 0.76, 1, 0.68, 0.94, 0.98, 0.71, 1, 0.94, 0.77, 0.71][j]),
      CLOTH,
      n,
      (p, a, j) => {
        if (j >= 4) {
          p.x += 0.004 * sin(7 * a + j * 0.59)
          p.y += 0.012 * sin(3 * a + j * 0.96)
          p.z += 0.006 * cos(4 * a - 0.79 * j)
        }
      },
    )
    wrap(b, -0.258, -0.183, 0.061, 0x26262c, CLOTH, n)
    for (let y of [-0.261, -0.19]) wrap(b, y, y + 0.009, 0.063, 0x41404a, CLOTH, n)
    if (hi)
      for (let i = 0; i < 34; i++) {
        let a = (TAU * i) / 34
        b.pipe(
          [V(0.061 * cos(a), -0.25, 0.061 * sin(a)), V(0.061 * cos(a), -0.192, 0.061 * sin(a))],
          0.0017,
          cuff,
          CLOTH,
          4,
        )
      }
  } else {
    const slim = character === 'sakura'
    const rows = [
      [-0.264, 0.027, 0.028],
      [-0.253, 0.032, 0.031],
      [-0.236, 0.031, 0.032],
      [-0.213, 0.034, 0.038],
      [-0.185, 0.037, 0.04],
      [-0.153, 0.04, 0.043],
      [-0.128, 0.045, 0.045],
      [-0.102, 0.05, 0.052],
      [-0.083, 0.052, 0.056],
      [-0.058, 0.051, 0.056],
      [-0.03, 0.047, 0.05],
      [-0.013, 0.044, 0.048],
      [0.008, 0.043, 0.046],
      [0.025, 0.036, 0.038],
      [0.039, 0.02, 0.025],
    ]
    b.place(
      0,
      0,
      0,
      0,
      () =>
        b.lathe(
          0,
          0,
          0,
          rows,
          (i, j) => tint(skin, 0.91 + 0.074 * sin((PI * j) / 14) - 0.068 * cos((i * TAU) / n)),
          SKIN,
          n,
          (p, a, j) => {
            p.x += s * 0.004 * sin(j * 0.247)
            p.z += 0.0032 * sin(j * 0.233) + 0.0023 * cos(3 * a) * sin(j * 0.228)
          },
        ),
      slim ? [0.927, 1, 0.938] : 1,
    )
    if (slim) {
      const elbow = [
        [-0.077, 0.055],
        [-0.074, 0.061],
        [-0.069, 0.062],
        [-0.063, 0.061],
        [-0.046, 0.063],
        [-0.022, 0.059],
        [-0.012, 0.063],
        [0.008, 0.06],
        [0.024, 0.054],
      ]
      const rows = elbow.map(([y, w], j) =>
        array(n, (i) => {
          const a = (i * TAU) / n
          const pinch = 0.0024 * cos(3 * a + j * 0.672)
          return V((w + pinch) * sin(a), y + 0.004 * sin(a * 2), 0.003 + (w + pinch) * cos(a))
        }),
      )
      b.skin(rows, (i, j) => tint(0xe4bbb1, [0.71, 0.89, 1, 0.94, 0.99, 0.85, 0.96, 0.91, 0.86][j]), CLOTH)
      if (hi) {
        rim(b, rows[2], 0.0018, 0xb98983, CLOTH)
        rim(b, rows[6], 0.0015, 0xcfa099, CLOTH)
      }
    } else {
      b.ball(0, -0.004, 0.003, 0.045, 0.047, 0.046, tint(skin, 0.955), SKIN, hi ? 19 : 10)
    }
    const cuff = slim
      ? [
          [-0.274, 0.036, 0.04],
          [-0.269, 0.042, 0.044],
          [-0.26, 0.043, 0.043],
          [-0.249, 0.042, 0.044],
          [-0.234, 0.043, 0.045],
          [-0.228, 0.044, 0.046],
          [-0.222, 0.044, 0.045],
          [-0.218, 0.039, 0.042],
        ]
      : [
          [-0.269, 0.033, 0.034],
          [-0.262, 0.04, 0.041],
          [-0.251, 0.04, 0.041],
          [-0.244, 0.038, 0.04],
          [-0.221, 0.042, 0.044],
          [-0.185, 0.046, 0.048],
          [-0.153, 0.054, 0.056],
          [-0.129, 0.057, 0.06],
          [-0.116, 0.059, 0.06],
          [-0.108, 0.06, 0.062],
          [-0.104, 0.057, 0.059],
        ]
    const wrist = cuff.map(([y, w, d], j) =>
      array(n, (i) => {
        const a = (i * TAU) / n
        const fold = 0.001 * sin(j * 0.88 + 4 * a)
        return V((w + fold) * sin(a), y + 0.0026 * sin(2 * a + 0.36 * j), (d + fold) * cos(a))
      }),
    )
    const leather = slim ? 0x493632 : 0x282630,
      edge = slim ? 0x261d1e : 0x141321
    b.skin(wrist, (i, j) => tint(leather, 0.93 + 0.079 * sin(j * 2.7)), slim ? LEATHER : CLOTH)
    rim(b, wrist[1], 0.0023, edge)
    rim(b, wrist.at(-2), 0.0025, edge)
    if (hi) {
      for (let j of [2, wrist.length - 3]) {
        const row = wrist[j]
        for (let i = 0; i < row.length; i += 2)
          b.pipe([row[i], row[i + 1]], 0.00096, slim ? 0xac8373 : 0x5c5768, CLOTH, 4)
      }
      for (const i of [2, n - 2])
        b.pipe(
          wrist.map((row) => row[i]),
          0.0015,
          edge,
          LEATHER,
          4,
        )
      if (slim)
        b.place(s * 0.043, -0.242, 0, s * PI * 0.5, () => {
          b.box(0, 0, 0, 0.048, 0.025, 0.007, 0x563e30, 0.002, LEATHER)
          b.ball(0, 0, 0.006, 0.005, 0.005, 0.0035, 0x9b816c, METAL, 10)
        })
    }
  }
}
export function sword(b, v) {
  if (v.character !== 'sasuke') return
  // Local handle centre at the grip. The four edges converge into a curved tip.
  const shaft = 0x19191e
  b.pipe([V(0, -0.153, 0), V(0, 0.138, 0)], 0.02, shaft, LEATHER, 14)
  for (let y of [-0.156, -0.142, 0.127]) wrap(b, y, y + 0.008, 0.022, 0x3c3b42, METAL)
  b.box(0, 0.142, 0, 0.062, 0.015, 0.037, iron, 0.006, METAL)
  if (v.hi) {
    braid(b, -0.131, 0.116, 0.02, 6, 0x484255)
    collar(b, -0.142, 0.024, 0.024, 0x95806a)
    collar(b, 0.124, 0.024, 0.018, 0x95806a)
    for (let i of [-1, 1]) b.box(i * 0.023, 0.141, 0, 0.005, 0.017, 0.041, 0x4c494d, 0.0015, METAL)
    b.box(0, 0.162, 0, 0.041, 0.018, 0.012, 0x948681, 0.0019, METAL)
  }
  const section = [0, 0.05, 0.38, 0.68, 0.825, 0.858, 0.887]
  const profiles = section.map((t, i) => {
    let r = i === 6 ? 0.001 : i === 5 ? 0.01 : 0.018
    let x = i === 6 ? 0.024 : i === 5 ? 0.01 : 0
    return [
      [-r, 0],
      [-0.5 * r, -0.003],
      [0.46 * r, -0.004],
      [r, 0],
      [0.47 * r, 0.004],
      [-0.5 * r, 0.003],
    ].map(([u, z]) => V(x + u, 0.149 + t, z))
  })
  b.skin(profiles, (i) => [0xe9e5d7, 0xa9abb0, 0xebece7, 0xe1e5e9, 0x9b9ba0, 0xf5ebd7][i], METAL, false)
  if (v.hi) {
    for (const s of [-1, 1]) {
      b.pipe(
        [
          V(-0.005, 0.177, 0.0034 * s),
          V(-0.005, 0.197, 0.0034 * s),
          V(-0.005, 0.96, 0.0034 * s),
          V(0.005, 1.004, 0.0034 * s),
        ],
        [0.0001, 0.0013, 0.0013, 0.0001],
        0x556272,
        METAL,
      )
      const wave = linePath(92, (u) => V(0.011 + 0.0018 * sin(51 * u), 0.172 + 0.795 * u, s * 0.003))
      b.pipe(wave, 0.00067, 0xd3e0ef, METAL, 4)
    }
  }
}
// Analytic arm posing. Upper and lower lengths match the skeleton, including
// the hand's pivot at the end of the forearm. All targets are chest-relative.
const down = V(0, -1, 0)
const neutral = [-1, 1].map(s => new Quaternion().setFromRotationMatrix(
  new Matrix4().makeBasis(V(0, 0, -s), down, V(-s, 0, 0)),
))
export { pose as poseHand }
function pose(limb, p, pole, tip, normal) {
  const a = -limb.forearm.position.y,
    b = -limb.wrist.position.y
  let target = p.clone().sub(limb.arm.position),
    l = clamp(target.length(), 0.082, a + b - 0.0001)
  target.setLength(l)
  const r = (a * a + l * l - b * b) / (2 * l)
  const off = pole.addScaledVector(target, -pole.dot(target) / (l * l))
  const elbow = target
    .clone()
    .setLength(r)
    .add(off.setLength(Math.sqrt(Math.max(0, a * a - r * r))))
  const axis = target.sub(elbow).normalize()
  const upperAxis = elbow.normalize()
  // Keep the resident swordsman's closed hand aligned to the hilt.
  if (limb.gripping) {
    const upper = new Quaternion().setFromUnitVectors(down, upperAxis)
    const fore = new Quaternion().setFromUnitVectors(down, axis)
    const y = tip.normalize(), x = y.clone().cross(normal).normalize()
    const hand = new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x,y,x.clone().cross(y)))
    limb.arm.quaternion.copy(upper)
    limb.forearm.quaternion.copy(upper).invert().multiply(fore)
    limb.wrist.quaternion.copy(fore).invert().multiply(hand)
    return
  }
  // The elbow bends in the plane selected by the pole. Roll the forearm
  // about its own length, leaving only flexion at the wrist. Otherwise
  // turning an open palm up can turn the glove through the entire sleeve.
  const hinge = upperAxis.clone().cross(axis).normalize()
  const frame = new Matrix4()
  const upper = limb.arm.quaternion.setFromRotationMatrix(
    frame.makeBasis(hinge,upperAxis.clone().negate(),upperAxis.clone().cross(hinge)),
  )
  const fore = limb.forearm.quaternion.setFromRotationMatrix(
    frame.makeBasis(hinge,axis.clone().negate(),axis.clone().cross(hinge)),
  )
  const direction = tip.normalize()
  const alignment = direction.dot(axis)
  if (alignment < .77) {
    direction.addScaledVector(axis,-alignment).setLength(.638).addScaledVector(axis,.77).normalize()
  }
  const flexion = limb.wrist.quaternion.setFromUnitVectors(axis,direction)
  const inner = hinge.multiplyScalar(-limb.s).applyQuaternion(flexion)
  const roll = Math.atan2(normal.dot(direction.cross(inner)), normal.dot(inner))
  const twist = clamp(roll, -1.52, 1.52)
  fore.multiply(new Quaternion().setFromAxisAngle(down,twist))
  flexion.premultiply(fore.clone().invert()).multiply(fore).multiply(neutral[limb.s>0?1:0])
  fore.premultiply(upper.clone().invert())
}
export function signature(r, v, t, breath, armed = false) {
  // Gait already counter-rotates a playable character's neck. Compensate
  // for releasing the walking twist so they still face the target.
  if (v.character && v.playable) r.head.rotation.y += 0.57 * r.chest.rotation.y
  r.chest.rotation.y *= 0.32
  if (!v.character) return
  const g = cue(r, t, temperament(v.character))
  if (v.legend) return legendPose(r, v, t, breath, g, armed)
  if (v.character === 'sakura') return cherryPose(r, t, breath, g, armed, v.playable)
  if (v.character === 'sasuke') return hawkPose(r, t, breath, g, armed, v.playable)
  if (v.character !== 'naruto') return
  const rest = 1 - g.first - g.second
  const cycle = (t + .21 * sin(t * .62)) % 7.92
  // A seal belongs to the practice beat. When talking, a loose fist
  // punctuates a promise and the other hand opens to invite a reply.
  const seal = accent(cycle, 2.71, 0.57, 0.86, 0.81) * rest
  const impulse = g.emphasis
  const pledge = g.first * (.72 + .28 * impulse)
  const invite = g.second * (.68 + .32 * impulse)
  const nod = accent(cycle, 2.31, 0.53, 0.36, 0.61) * rest
  r.chest.rotation.y += rest * 0.23 * (1 - seal)
  r.chest.rotation.x -= nod * 0.112 + impulse * .045
  r.head.rotation.y -= rest * 0.18 * (1 - seal)
  r.head.rotation.x += 0.064 * rest - nod * 0.14 - impulse * .051
  if (armed) return
  for (const limb of r.sides) {
    const s = limb.s
    const front = s > 0
    const y = 0.023 * breath
    const goal = front ? V(0.037, 0.395 + y, -0.326) : V(-0.078, 0.492 + y, -0.235)
    const pole = front ? V(0.732, -0.557, -0.16) : V(-0.818, -0.505, -0.019)
    const tip = front ? V(-0.22, 1, 0.164) : V(1, 0.044, 0.06)
    const palm = front ? V(-1, 0.03, 0.38) : V(0.036, 0.83, 0.474)
    goal.lerp(front ? V(0.206, 0.144, -0.095) : V(-0.257, -0.044, -0.099), 1 - seal)
    goal.z -= 0.46 * seal * (1 - seal)
    pole.lerp(V(s * 0.68, -0.57, 0.42), 1 - seal)
    tip.lerp(V(-s * 0.34, -0.89, -0.56), 1 - seal)
    tip.z -= 2.1 * seal * (1 - seal)
    palm.lerp(V(-s, 0, 0.31), 1 - seal)
    const speech = front ? pledge : invite
    if (speech > .001) {
      goal.lerp(front ? V(.125,.398 + impulse*.054,-.281) : V(-.324,.257 + .098*impulse,-.368), speech)
      goal.z -= .45 * speech * (1 - speech)
      tip.lerp(front ? V(-.28,.88,-.41) : V(-.24,.45,-1), speech)
      tip.z -= 2 * speech * (1 - speech)
      palm.lerp(front ? V(-1,.03,.38) : V(.45,.94,.13), speech)
      pole.lerp(V(.61*s,-.69,.06), speech)
    }
    const rate = limb.initGesture ? g.rate : 1
    flex(limb, .065 * (1 - seal) + (front ? 0 : .76 * invite), front ? .90 * pledge : 0, rate)
    const sign = limb.flex[2] || 0
    limb.flex[2] = sign + rate * (seal - sign)
    settle(limb, goal, pole, tip, palm, g)
  }
}
const ease = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t))
const linePath = (n, f) => array(n, (i) => f(i / (n - 1), i))
const rim = (b, row, r, c, m = LEATHER) => b.pipe([...row, row[0]], r, c, m, 6)
const gripCenter = V(0, 0.081, 0.029)

// Digit paths use the metacarpal, three phalanges and a rounded fingertip.
// Poses share a topology. Cache local geometry once, then blend it before
// the crowd skinning pass so that fingers stay attached under wrist rolls.
export function hand(b, v, s) {
  const sakura = v.character === 'sakura',
    naruto = v.character === 'naruto',
    hilt = !sakura && !naruto && !v.legend && !v.playable && s > 0,
    signs = !v.playable && (v.poise?.form === 'salute' || v.poise?.form === 'seal'),
    open = naruto || sakura || v.legend || v.playable,
    mitts = v.character === 'kabuto' || (v.jacket === 'flak' && v.gloves && v.sleeves !== 'armour'),
    covered = sakura || v.gloves || mitts,
    ring = rings[v.character]
  const dye = sakura ? glove : covered ? 0x292a37 : v.skin,
    m = covered ? LEATHER : SKIN
  const segments = v.hi ? 14 : v.mid ? 9 : 6
  const scale = sakura ? 0.949 : v.character === 'zabuza' ? 1.087 : 1
  const warp = (p, a) => {
    p.x += s * 0.0031 * sin(a) ** 2
    p.y -= 0.0045 * (0.5 - sin(a) * s * 0.5)
  }
  if (v.character === 'gaara' || (v.legend && v.character !== 'lee' && snugSleeve(v)))
    fittedPalm(b, v, s, dye, m)
  else
    b.lathe(
      0,
      0,
      0,
      [
        [-0.019, 0.03, 0.027],
        [0.001, 0.032, 0.026],
        [0.014, 0.033, 0.024],
        [0.027, 0.038, 0.023],
        [0.041, 0.043, 0.023],
        [0.058, 0.044, 0.022],
        [0.067, 0.041, 0.019],
        [0.076, 0.038, 0.012],
        [0.08, 0.031, 0.009],
      ],
      (i, j) => tint(dye, [0.82, 0.91, 0.93, 0.97, 1, 0.99, 0.94, 0.87, 0.73][j]),
      m,
      v.hi ? 30 : 14,
      warp,
    )
  b.ball(0.018 * s, 0.032, 0.012, 0.02, 0.026, 0.016, tint(dye, 0.96), m, v.hi ? 12 : 6)
  if (v.mid && mitts) glovePlate(b, v, s)
  if (v.mid && v.character === 'deidara') clayPalm(b, s)
  if (v.character === 'lee') {
    // The last two wraps cross the back of the hand. The thumb and all
    // finger joints stay free, including while forming a seal.
    const n = v.hi ? 24 : 12
    const bands = [
      [-0.011, 0.033, 0.031, 0.75],
      [0.001, 0.036, 0.031, 1.02],
      [0.015, 0.037, 0.029, 0.97],
      [0.016, 0.037, 0.029, 0.76],
      [0.02, 0.04, 0.031, 1.02],
      [0.035, 0.045, 0.03, 0.95],
      [0.037, 0.044, 0.03, 0.77],
      [0.04, 0.046, 0.031, 1.04],
      [0.053, 0.046, 0.028, 0.97],
      [0.055, 0.043, 0.023, 0.82],
    ].map(([y, w, d, k], j) =>
      array(n, (i) => {
        const a = (i * TAU) / n
        const x = sin(a) * s
        const dip = (j < 4 ? 0.008 : -0.009) * x - 0.013 * clamp(x) ** 3
        return V(w * sin(a) + s * 0.002, y + dip, d * cos(a))
      }),
    )
    b.skin(
      bands,
      (i, j) => tint(0xe4e1d7, [0.82, 1, 0.97, 0.72, 1.04, 0.97, 0.78, 1.05, 0.97, 0.69][j]),
      CLOTH,
    )
    if (v.hi) rim(b, bands[8], 0.0011, 0xcac7bf, CLOTH)
  }
  if (sakura) {
    wrap(b, -0.013, 0.014, 0.036, 0x382823, LEATHER, v.hi ? 28 : 12)
    wrap(b, 0.005, 0.012, 0.0375, 0x644d42, LEATHER, v.hi ? 28 : 12)
    if (v.hi) {
      const rows = linePath(9, (t) =>
        linePath(11, (u) => {
          const x = 0.034 * (u * 2 - 1)
          return V(x, 0.012 + t * (0.047 + 0.007 * sin(u * PI)), -0.026 + 0.009 * (x / 0.034) ** 2)
        }),
      )
      b.skin(rows, (i, j) => tint(0x513b36, 1 - 0.051 * Math.abs(i - 5)), LEATHER, true, false)
      b.pipe(rows.at(-1), 0.0017, 0x291e1c, LEATHER, 5)
      for (let i of [1, 4, 7, 9]) {
        const thread = rows.map((r) => r[i])
        b.pipe(thread, 0.00112, 0x352724, LEATHER, 5)
        for (let j = 0; j < thread.length - 1; j += 2)
          b.pipe([thread[j], thread[j + 1]], 0.00067, 0x9c7760, LEATHER, 4)
      }
    }
  }
  if (v.hi && v.legend && !covered) {
    // The shallow extensor ridges fan out over the back of the hand. They
    // stop before the articulated knuckles and follow the palm in every grip.
    for (let i = 0; i < 4; i++) {
      const x = (1.5 - i) * s
      const vein = linePath(9, (t) =>
        V(
          x * (0.009 + 0.011 * t),
          0.021 + 0.042 * t - 0.002 * i,
          -(0.0218 - 0.0034 * t) * Math.sqrt(1 - (0.34 * x) ** 2),
        ),
      )
      b.pipe(
        vein,
        [0.0002, 0.0014, 0.0021, 0.0024, 0.0026, 0.0023, 0.0019, 0.0015, 0.0001],
        tint(v.skin, 1.023),
        SKIN,
        5,
      )
    }
  }
  const first = b.p.length
  // Playable fighters have independent weights for an open hand, a fist,
  // the two-finger seal and a grip around the X axis of the palm.
  const handShape = (mode) => {
    for (let f = 0; f <= 4; f++) {
      const thumb = f === 4
      const width = scale * [0.0108, 0.0106, 0.0102, 0.0094, 0.0134][f]
      const len = scale * [0.078, 0.084, 0.079, 0.065, 0.067][f]
      const x = (1.5 - f) * 0.0205 * s * scale
      const center = V(x, [0.064, 0.067, 0.064, 0.059, 0.009][f], 0)
      // 0 is the resting pose, 1 opens the palm or indicates a target,
      // 2 makes a fist or extends the first two fingers for a fire seal.
      const rest = sakura
        ? s > 0
          ? [0.131, 0.32, 0.54, 0.79]
          : [0.86, 1.14, 1.35, 1.51]
        : [0.57, 0.79, 0.91, 1.04]
      const curl =
        mode === 3
          ? f < 2
            ? 0.025
            : 1.43
          : mode === 0
            ? rest[f]
            : open && (!signs || mode === 1)
              ? mode === 1
                ? 0.126 + 0.073 * f
                : 1.55
              : f < mode
                ? 0.025
                : 1.43
      const spread = mode === 0 ? (sakura && s > 0 ? 0.144 : 0.055) : mode === 1 && open ? 0.12 : 0.009
      let centers
      if (thumb) {
        const close = hilt || mode >= 2 || (!open && mode === 1)
        // The pad rests on the palm. Sweep the two free phalanges
        // outwards for a guard and across the fingers for a closed grip.
        const relaxed = mode === 0
        const base = V(0.032 * s, 0.036, 0.019)
        const knuckle = V((close ? 0.047 : relaxed ? 0.049 : 0.055) * s, 0.057, close ? 0.044 : 0.032)
        const tip = close
          ? V(0.006 * s, 0.081, 0.055)
          : relaxed
            ? V(0.048 * s, 0.09, 0.042)
            : V(0.07 * s, 0.09, 0.036)
        const arc = V((close ? 0.007 : 0.002) * s, 0.002, 0.001)
        centers = [
          V(0.013 * s, 0.009, 0.006),
          V(0.022 * s, 0.024, 0.013),
          base,
          base.clone().lerp(knuckle, 0.46),
          base.clone().lerp(knuckle, 0.82),
          knuckle,
          ...[0.29, 0.53, 0.736, 0.886, 1].map((t) =>
            knuckle
              .clone()
              .lerp(tip, t)
              .addScaledVector(arc, sin(t * PI)),
          ),
        ]
      } else if (open && !signs && mode === 2) {
        centers = linePath(11, (t) => {
          const angle = -0.68 + 4.44 * t
          return V(x, 0.077 + 0.022 * sin(angle) - 0.002 * f, 0.017 - 0.023 * cos(angle))
        })
      } else if (hilt || mode === 4) {
        centers = linePath(11, (t) => {
          const angle = -0.67 + 3.99 * t
          return V(
            x + 0.0013 * sin(t * PI),
            gripCenter.y + 0.03 * sin(angle),
            gripCenter.z - 0.029 * cos(angle),
          )
        })
      } else {
        const joints = [center]
        for (let j = 0; j < 3; j++) {
          const a = curl * [0.366, 1.218, 1.91][j]
          joints.push(
            joints[j]
              .clone()
              .addScaledVector(V((x * spread) / 0.021, cos(a), sin(a)), len * [0.484, 0.315, 0.201][j]),
          )
        }
        centers = [
          joints[0].clone().add(V(0, -0.008, 0)),
          joints[0],
          joints[0].clone().lerp(joints[1], 0.35),
          joints[0].clone().lerp(joints[1], 0.782),
          joints[1],
          joints[1].clone().lerp(joints[2], 0.53),
          joints[2],
          joints[2].clone().lerp(joints[3], 0.38),
          joints[2].clone().lerp(joints[3], 0.78),
          joints[3],
          joints[3].clone().lerp(joints[2], -0.254),
        ]
      }
      const rows = centers.map((p, j) => {
        const axis = centers[Math.min(j + 1, 10)]
          .clone()
          .sub(centers[Math.max(0, j - 1)])
          .normalize()
        const i = thumb ? V(0, 0, 1) : V(1, 0, 0)
        const k = i.clone().cross(axis).normalize()
        i.crossVectors(axis, k).normalize()
        const w =
          width *
          (thumb
            ? [1.28, 1.26, 1.175, 1.025, 0.973, 1.006, 0.912, 0.86, 0.813, 0.617, 0.013][j]
            : [1.12, 1.06, 1.014, 0.935, 1, 0.886, 0.955, 0.893, 0.825, 0.677, 0.009][j])
        return array(segments, (l) => {
          const a = (TAU * l) / segments
          return p
            .clone()
            .addScaledVector(i, w * sin(a))
            .addScaledVector(k, w * cos(a))
        })
      })
      const uncovered = mitts || !covered
      const color = uncovered ? v.skin : dye
      b.skin(
        rows,
        (i, j) => tint(color, [0.8, 0.956, 1, 0.91, 0.979, 0.93, 0.98, 0.977, 1, 0.97, 0.92][j]),
        uncovered ? SKIN : m,
      )
      if (mitts) {
        const loops = rows.slice(0, 4).map((r, j) => r.map((p) => p.clone().lerp(centers[j], -0.081)))
        b.skin(loops, (i, j) => tint(dye, [0.92, 1, 1.07, 0.89][j]), LEATHER)
        if (v.hi) rim(b, loops[3], 0.00115, 0x171727)
      }
      if (v.hi) {
        if (ring && ring[0] === s && ring[1] === f) signet(b, ring, rows, centers, thumb, s)
        if (!uncovered) {
          rim(b, rows[4], 0.00085, 0x322522)
          b.pipe(
            rows.slice(1, 9).map((r) => r[segments / 2]),
            0.00091,
            0x72594c,
            LEATHER,
            4,
          )
        } else if (!thumb) {
          if (v.legend) {
            for (const step of [4, 7]) {
              const fold = rows[step].slice(5, 10).map((p) => p.clone().lerp(centers[step], -0.017))
              b.pipe(fold, 0.00038, tint(v.skin, 0.81), SKIN, 4)
            }
          }
          const nail = rows.slice(6, 10).map((r, j) =>
            r.slice(5, 10).map((p, i) => {
              const edge = Math.abs(i - 2) / 2
              const t = [0.46 + 0.22 * edge, 0, 0, 0.19 * edge][j]
              const k = j === 3 ? 8 : j + 7
              const q = p.clone().lerp(rows[k][i + 5], t)
              return q.lerp(centers[j + 6].clone().lerp(centers[k], t), -0.054)
            }),
          )
          b.skin(nail, (i, j) => tint(ring?.[3] ?? v.skin, j === 3 ? 1.088 : 1.046), SKIN, true, false)
        }
      }
    }
  }
  handShape(0)
  if (hilt || !v.mid) return
  const end = b.p.length,
    firstIndex = b.idx.length,
    firstColor = b.c.length
  const morph = {
    s,
    first,
    end,
    states: [{ p: Float32Array.from(b.p.slice(first)), n: Float32Array.from(b.n.slice(first)) }],
  }
  for (let k = 1; k <= (v.playable ? 4 : naruto ? 3 : 2); k++) {
    handShape(k)
    morph.states.push({ p: Float32Array.from(b.p.splice(end)), n: Float32Array.from(b.n.splice(end)) })
    b.c.length = firstColor
    b.idx.length = firstIndex
  }
  ;(b.teamDigits ??= []).push(morph)
}
export function fingers(r, b, bindP, bindN) {
  if (!r.teamBeat) return
  if (b.swingTails) {
    for (let d of b.swingTails) {
      d.rest ??= bindP.slice(d.first, d.end)
      const beat = r.teamBeat,
        t = beat.last
      const drift = 0.018 * sin(t * 1.94 + 0.34 * d.s) + 0.029 * beat.second - 0.041 * beat.first
      for (let j = d.first, i = 0; j < d.end; j += 3, i += 3) {
        const f = ease((0.06 - d.rest[i + 1]) / 0.35)
        bindP[j] = d.rest[i] + f * drift
        bindP[j + 2] = d.rest[i + 2] + 0.012 * f * cos(1.37 * t + 0.37 * d.s)
      }
    }
  }
  if (!b.teamDigits) return
  for (let d of b.teamDigits) {
    const [base, a, z, sign] = d.states
    const weights = r.sides[d.s > 0 ? 1 : 0].flex
    if (!weights) continue
    const x = weights[0],
      y = weights[1],
      u = sign ? weights[2] || 0 : 0,
      w = 1 - x - y - u
    for (let j = d.first, i = 0; j < d.end; j++, i++) {
      bindP[j] = w * base.p[i] + x * a.p[i] + y * z.p[i] + (u ? u * sign.p[i] : 0)
      bindN[j] = w * base.n[i] + x * a.n[i] + y * z.n[i] + (u ? u * sign.n[i] : 0)
    }
  }
}
// Ease into a new line from the actual pose, including when a player skips
// the previous line halfway through a movement.
function cue(r, t, profile) {
  const beat = (r.teamBeat ??= { last: t, first: 0, second: 0 })
  const dt = clamp(t - beat.last, 0, 0.142)
  beat.last = t
  const rate = 1 - Math.exp(-dt * 7.9)
  const speaking = r.talking ?? r.speech > 0
  beat.first += ((speaking && r.line !== 1 ? 1 : 0) - beat.first) * rate
  beat.second += ((speaking && r.line === 1 ? 1 : 0) - beat.second) * rate
  beat.age = r.elapsed ?? 0
  beat.profile = profile
  const age = beat.age * (profile?.tempo || 1)
  // Follow the voice through a cut. Micro accents support longer phrases
  // without triggering a full gesture on every syllable.
  const emphasis = accent(age,.1,.49,.46,.74) + .68 * accent(age,2.25,.39,.33,.6)
  const pulse = speaking ? .69 * emphasis + .31 * (r.beat || 0) : 0
  beat.emphasis = (beat.emphasis || 0) + rate * (pulse - (beat.emphasis || 0))
  beat.rate = rate
  return beat
}
function flex(limb, x, y, rate) {
  const weights = (limb.flex ??= [0, 0])
  const divisor = Math.max(1, x + y)
  weights[0] += rate * (x / divisor - weights[0])
  weights[1] += rate * (y / divisor - weights[1])
}
function settle(limb, goal, pole, direction, normal, beat) {
  const rot = (limb.frames ??= [new Quaternion(), new Quaternion(), new Quaternion()])
  pose(limb, goal, pole, direction, normal)
  const u = limb.initGesture ? beat.rate : 1
  for (const [i, node] of [limb.arm, limb.forearm, limb.wrist].entries()) {
    const q = rot[i]
    // A skipped sentence can abruptly change the elbow pole. Limit the
    // angular speed relative to elapsed time, including on slow devices.
    const delta = limb.initGesture ? q.angleTo(node.quaternion) : 0
    q.slerp(node.quaternion, delta > 1.17 ? u * 1.17 / delta : u)
    node.quaternion.copy(rot[i])
  }
  limb.initGesture = true
}
function accent(t, start, rise, hold, fall) {
  const u = t - start
  return ease(u / rise) * (1 - ease((u - rise - hold) / fall))
}
function cherryPose(r, t, breath, g, armed, playable) {
  const [left, right] = r.sides
  const { first, second, age } = g
  const rate = playable ? 1 : g.rate
  const speak = first + second,
    rest = 1 - speak
  const sway = sin(1.48 * t),
    turn = cos(0.93 * t + 0.27 * sin(t))
  const cycle = (t + 0.44) % 7.83
  const raise = accent(cycle, 1.63, 0.76, 1.15, 0.87)
  const catchCuff = accent(cycle, 1.85, 0.69, 0.78, 0.78)
  const tug = accent(cycle, 2.61, 0.23, 0.17, 0.43) * rest
  const glance = accent((t + 1.6) % 9.21, 6.6, 0.44, 0.67, 0.67) * rest
  const water = first * accent(age, 0.08, 0.51, 0.89, 0.73)
  const lift = first * accent(age, 1.72, 0.87, 1.26, 0.94)
  const pinch = second * accent(age, 0.18, 0.45, 1.14, 0.42)
  const adjust = second * accent(age, 0.32, 0.46, 1.09, 0.54)
  const tighten = adjust * accent(age, 0.97, 0.24, 0.24, 0.31)
  const fist = second * (0.62 + 0.38 * accent(age, 2.4, 0.28, 0.46, 0.91))
  const punch = second * accent(age, 3.55, 0.29, 0.12, 0.58)
  r.head.rotation.x +=
    -0.094 * water - 0.064 * tug - 0.16 * glance - 0.067 * pinch + 0.057 * lift + 0.043 * punch
  r.head.rotation.y += -0.214 * water - 0.138 * glance - 0.064 * turn * rest
  r.head.rotation.z += 0.086 * lift - 0.112 * fist - 0.051 * sway
  r.chest.rotation.z += -0.049 * turn - 0.067 * lift + 0.045 * fist
  r.chest.rotation.y += 0.069 * sway + 0.141 * water - 0.109 * fist
  r.chest.rotation.x += -0.032 * water - 0.079 * punch + 0.036 * lift
  const stand = (1 - raise) * rest
  const free = (1 - catchCuff) * rest
  r.chest.rotation.y += 0.235 * stand
  r.chest.rotation.z += 0.103 * stand
  r.head.rotation.y -= 0.231 * stand
  r.head.rotation.x += 0.047 * stand - 0.064 * catchCuff * rest
  if (armed) return
  right.arm.position.y = 0.472 + 0.005 * breath + 0.012 * lift + 0.008 * sway
  left.arm.position.y = 0.465 - 0.005 * sway + 0.006 * tug
  const wrist = V(0.158 + 0.019 * turn, 0.516 + 0.018 * breath + 0.019 * tug, -0.246 + 0.01 * sway)
  wrist.lerp(
    V(0.233 + 0.106 * water, 0.327 - 0.045 * water + 0.156 * lift + 0.012 * breath, -0.341 - 0.06 * lift),
    first,
  )
  wrist.lerp(
    V(0.167 + 0.019 * sway, 0.471 + 0.04 * fist + 0.038 * pinch + 0.021 * breath, -0.24 - 0.107 * punch),
    second,
  )
  const aim = V(0.19 + 0.19 * sway, 1, 0.15)
    .lerp(V(0.59 + 0.23 * water, 0.147 + 0.25 * lift, -0.75), first)
    .lerp(V(0.042, 1, -0.26), second)
  const palm = V(-0.348, 0.14, 1)
    .lerp(V(-0.2, 0.96, 0.06), first)
    .lerp(V(-0.69, 0.035, 0.68), second)
  wrist.lerp(V(0.251 + 0.008 * sway, -0.039 + 0.01 * breath, -0.124), stand)
  wrist.z -= 0.58 * stand * (1 - stand)
  aim.lerp(V(-0.19, -0.94, -0.38), stand)
  aim.z -= 2.7 * stand * (1 - stand)
  palm.lerp(V(-1, 0.05, 0.16), stand)
  settle(right, wrist, V(0.86 - 0.44 * stand, -1, 0.21 + 0.16 * stand), aim, palm, g)
  const grip = Math.min(1, fist * 1.65) * (1 - pinch * 0.728)
  flex(right, first * (0.82 + 0.13 * lift), 0.49 * stand + 0.77 * tug + grip, rate)
  const l = V(0.063 + 0.012 * turn, 0.441 + 0.013 * breath - 0.034 * tug, -0.293 + 0.012 * sway)
  l.lerp(V(-0.217 - 0.027 * water, 0.095 + 0.047 * lift, -0.094 - 0.048 * lift), first)
  l.lerp(V(-0.059, 0.208 + 0.088 * pinch + 0.017 * sway, -0.225 - 0.054 * pinch), second)
  // Follow the cuff as the right forearm rises. Close the other hand
  // over the leather, tug down and release just before the punch.
  l.lerp(wrist.clone().add(V(-0.087, -0.084 - 0.021 * tighten, -0.054)), adjust)
  const point = V(1, 0.35 + 0.12 * sway, 0.19)
    .lerp(V(-0.22, -0.86, -0.38), first)
    .lerp(V(0.91, 0.27, -0.23), second)
    .lerp(V(0.94, 0.31, 0.05), adjust)
  const facing = V(-0.11, 0.12, 1)
    .lerp(V(0.88, 0.09, 0.18), first)
    .lerp(V(0.02, 1, 0.08), second)
    .lerp(V(0.08, -0.06, 1), adjust)
  l.lerp(V(-0.182, 0.169 + 0.005 * breath, -0.061), free)
  l.z -= 0.51 * free * (1 - free)
  point.lerp(V(0.44, -0.59, -0.72), free)
  facing.lerp(V(1, 0.1, 0.42), free)
  settle(left, l, V(-0.87, -0.79, 0.25 + 0.54 * first + 0.27 * free), point, facing, g)
  const spread = 0.52 * free + 0.42 * first + 0.71 * (second - adjust)
  flex(left, spread, 0.09 * tug + 0.49 * adjust + 0.165 * tighten, rate)
}
const bladeRotate = new Quaternion().setFromAxisAngle(V(0, 0, 1), -PI * 0.5)
function hawkPose(r, t, breath, g, armed, playable) {
  const [left, right] = r.sides
  const { first, second, age, rate } = g
  const rest = 1 - first - second
  const weight = sin(0.873 * t + 0.32 * sin(1.83 * t))
  const parry = rest * accent((t + 0.141) % 8.27, 3.62, 0.76, 0.62, 1.16)
  const watch = rest * accent((t + 0.26) % 8.27, 2.67, 0.43, 1.94, 0.76)
  const indicate = first * accent(age, 0.12, 0.56, 1.31, 0.83)
  const seal = second * accent(age, 0.11, 0.44, 1.67, 0.72)
  const next = second * accent(age, 1.99, 0.29, 0.62, 0.68)
  const gesture = indicate + seal
  r.head.rotation.y += 0.186 * watch - 0.263 * indicate + 0.241 * next - 0.051 * weight
  r.head.rotation.x += -0.053 * watch + 0.043 * indicate - 0.082 * seal + 0.021 * weight
  r.head.rotation.z += -0.029 * weight - 0.06 * indicate + 0.054 * next
  r.chest.rotation.y += 0.071 * weight - 0.12 * watch + 0.11 * indicate - 0.094 * next
  r.chest.rotation.x += -0.043 * parry - 0.036 * gesture
  r.chest.rotation.z += 0.036 * weight + 0.047 * watch
  r.chest.rotation.y -= (0.32 - 0.17 * parry) * rest
  r.head.rotation.y += (0.247 - 0.13 * parry) * rest
  r.head.rotation.x -= 0.079 * rest
  if (armed) return
  right.arm.position.y = 0.466 + 0.006 * breath + 0.016 * parry
  left.arm.position.y = 0.471 - 0.007 * weight + 0.016 * gesture
  if (playable) {
    // When the blade is sheathed the right hand rests against the rope,
    // rises to the collar after a glance, then falls back against the knot.
    const wrist = V(0.137, 0.132 + 0.012 * breath, -0.193).lerp(V(0.079, 0.455, -0.226), parry)
    wrist.z -= 0.29 * parry * (1 - parry)
    const tip = V(-0.72, -0.57, -0.21).lerp(V(-0.46, 0.89, 0.16), parry)
    settle(right, wrist, V(0.66, -0.63, 0.38 - 0.58 * parry), tip, V(-0.45, -0.12, 0.96), g)
    flex(right, 0.094, 0.24 * parry, 1)
  } else {
    const hilt = V(0.374 + 0.012 * weight, 0.075 + 0.012 * breath, -0.304 - 0.012 * weight)
    hilt.lerp(V(0.368, 0.299, -0.397), parry)
    hilt.lerp(V(0.386, 0.105 + 0.018 * breath, -0.327), first + second)
    const axis = V(-0.635, -0.66 + 0.027 * weight, -0.592).lerp(V(-0.95, 0.046, -0.42), parry)
    axis.lerp(V(-0.57, -0.767, -0.565), first + second).normalize()
    const tip = V(0.51, -0.742, -0.496)
    tip.addScaledVector(axis, -tip.dot(axis))
    right.gripping = true
    settle(right, hilt, V(1, -0.85, 0.114), tip, axis.clone().cross(tip), g)
  }
  const l = playable ? V(-.287, -.049, -.063 - .038 * watch)
    : V(-0.298 + 0.011 * weight, -0.026 + 0.026 * parry, -0.112 - 0.026 * weight)
  l.lerp(V(-0.284, 0.231 + 0.014 * breath, -0.345), indicate)
  l.lerp(V(-0.092, 0.407 + 0.014 * breath, -0.239), seal)
  l.z -= .44 * gesture * (1 - gesture)
  const point = V(-0.029, -1, -0.142)
    .lerp(V(-0.68, 0.189, -0.67), indicate)
    .lerp(V(0.145, 1, -0.037), seal)
  point.z -= 2.6 * gesture * (1 - gesture)
  const facing = V(0.88, 0, 0.395)
    .lerp(V(0.31, -0.92, 0.34), indicate)
    .lerp(V(0.627, -0.047, 0.753), seal)
  settle(left, l, V(-0.84, -0.63, 0.65), point, facing, g)
  if (playable) {
    flex(left, .64 * indicate, (.13 + .42 * watch) * (1 - gesture), 1)
    left.flex[2] = seal
  } else flex(left, indicate, seal, rate)
}
export function positionBlade(r) {
  const wrist = r.sides[1].wrist
  r.item.position.copy(gripCenter).applyMatrix4(wrist.matrixWorld).sub(r.base.position)
  r.item.quaternion.setFromRotationMatrix(wrist.matrixWorld).multiply(bladeRotate)
  r.item.updateMatrixWorld()
}

// A resting contact has its own release. Keep a hand planted on the
// hip or beneath a raised elbow, and lift only the unencumbered hand.
function speakingHand(v, beat, s, goal, pole, dir, normal, open, curl) {
  const { energy, style, lead } = beat.profile
  const { first, second, emphasis } = beat
  const form = v.poise.form
  const primary = s === (form === 'hip' ? -lead : lead)
  const brisk = style === 'bright' || style === 'bold'
  const lively = brisk || style === 'rhythm'
  const reserved = style === 'still' || style === 'quiet' || style === 'shy'
  const folded = form === 'cross'
  // Keep the folded arms of the reserved speakers closed. Only the
  // upper cuff releases on more emphatic lines from the other speakers.
  if (folded && (!primary || energy < .66) || form === 'salute' || form === 'fingertips' ||
      form === 'chin' && v.character === 'shikamaru') return [open,curl]
  const rhythm = .5 + .5 * sin(beat.age * 6.4 + (primary ? 0 : PI))
  const pulse = style === 'rhythm' ? .55 * emphasis + .45 * rhythm : emphasis
  const support = lively && form !== 'hip' ? .37 : style === 'guide' ? .19 : 0
  const role = primary ? first + .83 * second : support * (.32 * first + second)
  const adjust = form === 'glasses' ? accent(beat.age,.19,.41,.62,.58) * second : 0
  const weight = clamp(role * ((reserved ? .25 : .42) * energy + .615 * pulse)) * (1 - adjust)
  if (weight < .001) return [open,curl]
  const force = style === 'command' || style === 'proud'
  const broad = style === 'guide' || style === 'gentle'
  const fist = primary && (v.character === 'lee' || v.character === 'guy' || style === 'bold' && second > first)
  const x = fist ? .17 : reserved ? .16 : broad ? .286 : .238 + .062 * pulse
  const y = fist ? .377 : force ? .233 : broad ? .19 : .259
  const z = reserved ? .28 : force ? .41 : fist ? .316 : .362
  const swing = 4 * weight * (1 - weight)
  goal.lerp(V(s*x, y + pulse * energy * .108, -z - pulse * .058),weight)
  goal.z -= (folded ? .102 : .054) * swing
  pole.lerp(V(.61*s,-.68,.11),weight)
  dir.lerp(fist ? V(-s*.23,.99,-.35) : V(.12*s,force ? .08 : .33,-1),weight)
  dir.z -= .48 * swing
  normal.lerp(fist ? V(-s,.09,.04) : force ? V(-.48*s,-.72,-.34) : V(-.44*s,.94,.39),weight)
  return [open*(1-weight) + (fist ? 0 : .62 + .18*pulse)*weight,
    curl*(1-weight) + (fist ? .94 : style === 'craft' ? .104 : 0)*weight]
}

// The wrists are targets in the chest frame. Keep the elbow poles outside
// the coat, and blend to an open palm or a two-finger sign during dialogue.
function legendPose(r, v, t, breath, beat, armed) {
  const phase = t * (1.11 + 0.056 * (v.id % 8)) + v.id * 2.71
  const drift = sin(phase) * 0.011
  const { first, second, age, profile } = beat
  const speak = first + second
  const stress = beat.emphasis
  const pose = v.stance
  const reach = v.waist + 0.131
  const rush = pose === 'ready' || v.poise?.form === 'rush'
  const shy = v.poise?.form === 'fingertips'
  const pace = (rush ? 1.13 : pose === 'still' || pose === 'fold' ? .9 : 1) * (.58 + .42 * profile.tempo)
  const cycle = (pace * t + ((v.id * 0.718) % 6.44)) % (7.4 + (v.id % 9) * 0.18)
  const glance = accent(cycle, 1.08, 0.49, 1.81, 0.83) * (1 - speak)
  const lift = accent(cycle, 1.45, 0.82, pose === 'think' ? 2.01 : 1.15, 0.99)
  const tap = accent(cycle, 2.48, 0.21, 0.12, 0.36) + (shy ? accent(cycle, 3.18, 0.21, 0.1, 0.3) : 0)
  if (v.poise) posture(r, v, phase, glance, lift * (1 - speak))
  r.chest.rotation.y += 0.047 * cos(phase) + (first - second) * 0.073
  r.head.rotation.x += speak * (.018 * sin(age * 4.65 * profile.tempo) - stress * .079 * profile.energy) - (pose === 'shy' ? .069 : 0)
  r.head.rotation.z += speak * profile.tilt * (.3 + .39 * stress)
  r.head.rotation.z += (pose === 'think' ? 0.08 : 0.031) * cos(phase * 0.81)
  if (armed) return
  for (const limb of r.sides) {
    const { s } = limb
    const goal = V(s * reach, -0.022, -0.098 - s * drift * 2)
    const pole = V(s * 0.53, -0.55, 0.13)
    const dir = V(s * 0.06, -1, -0.21)
    const normal = V(-s, 0.01, 0.08)
    let spread = 0,
      curl = 0
    if (v.poise) {
      // Release a resting contact only as far as the phrase calls for.
      const thinking = v.character === 'shikamaru'
      const hold = shy ? .42 + .48 * stress : thinking ? .98 - .062 * stress :
        v.poise.form === 'glasses' ? accent(age,.31,.52,.33,.61) * second : .14 + .18 * stress
      const action = lift + speak * (hold - lift)
      const fingerBeat = tap * (1 - speak) + stress * speak
      ;[spread, curl] = hands(v, s, goal, pole, dir, normal, drift, breath, action, fingerBeat)
      if (speak > .001) [spread,curl] = speakingHand(v, beat, s, goal, pole, dir, normal, spread, curl)
    }
    goal.y += 0.007 * breath + 0.004 * cos(phase + s)
    flex(limb, spread, curl, limb.initGesture && !v.playable ? beat.rate : 1)
    settle(limb, goal, pole, dir, normal, beat)
  }
}
