import { Batch, V, METAL, PI, TAU, sin, cos, abs, mix, tint, array } from './geo.js'
import { hash } from './relief.js'
import { smooth, blend, spline, sweep, rings, tube, curve, onSkin } from './loft.js'

// Deer and ibex of the meadows. The tables below are side views in metres,
// facing +Z: [back z, back y, belly z, belly y, half width, widest point].
const HIDE = 23

const deerTrunk = [
  [-0.602, 0.93, -0.602, 0.9, 0.004, 0.5],
  [-0.598, 0.985, -0.592, 0.82, 0.062, 0.5],
  [-0.566, 1.026, -0.555, 0.745, 0.108, 0.46],
  [-0.5, 1.055, -0.49, 0.7, 0.139, 0.42],
  [-0.4, 1.073, -0.39, 0.69, 0.15, 0.42],
  [-0.27, 1.064, -0.25, 0.692, 0.146, 0.5],
  [-0.13, 1.048, -0.1, 0.668, 0.158, 0.54],
  [0.01, 1.044, 0.05, 0.638, 0.168, 0.54],
  [0.12, 1.058, 0.18, 0.619, 0.161, 0.52],
  [0.2, 1.082, 0.3, 0.632, 0.144, 0.5],
  [0.255, 1.097, 0.405, 0.69, 0.134, 0.52],
  [0.29, 1.112, 0.468, 0.78, 0.121, 0.54],
  [0.322, 1.142, 0.492, 0.875, 0.101, 0.54],
  [0.362, 1.196, 0.508, 0.97, 0.082, 0.54],
  [0.408, 1.266, 0.53, 1.07, 0.069, 0.52],
  [0.448, 1.338, 0.558, 1.17, 0.061, 0.5],
  [0.48, 1.402, 0.588, 1.255, 0.057, 0.5],
  [0.51, 1.462, 0.612, 1.318, 0.056, 0.5],
  [0.555, 1.492, 0.63, 1.36, 0.045, 0.46],
]
const stagTrunk = [
  [-0.61, 0.95, -0.61, 0.91, 0.004, 0.5],
  [-0.606, 1.005, -0.6, 0.82, 0.07, 0.5],
  [-0.572, 1.05, -0.56, 0.74, 0.122, 0.46],
  [-0.505, 1.08, -0.49, 0.69, 0.158, 0.42],
  [-0.4, 1.096, -0.39, 0.675, 0.17, 0.42],
  [-0.27, 1.088, -0.25, 0.67, 0.168, 0.5],
  [-0.13, 1.078, -0.1, 0.638, 0.185, 0.54],
  [0.01, 1.08, 0.05, 0.602, 0.196, 0.54],
  [0.12, 1.1, 0.19, 0.583, 0.19, 0.52],
  [0.195, 1.13, 0.32, 0.598, 0.176, 0.5],
  [0.24, 1.148, 0.435, 0.655, 0.168, 0.52],
  [0.27, 1.164, 0.515, 0.745, 0.158, 0.54],
  [0.298, 1.19, 0.553, 0.845, 0.144, 0.56],
  [0.332, 1.236, 0.576, 0.94, 0.128, 0.57],
  [0.374, 1.296, 0.596, 1.03, 0.113, 0.56],
  [0.417, 1.356, 0.612, 1.12, 0.098, 0.54],
  [0.458, 1.412, 0.622, 1.21, 0.083, 0.52],
  [0.505, 1.464, 0.628, 1.29, 0.07, 0.5],
  [0.555, 1.493, 0.634, 1.35, 0.046, 0.46],
]
const ibexTrunk = [
  [-0.585, 0.825, -0.585, 0.785, 0.004, 0.5],
  [-0.582, 0.87, -0.575, 0.695, 0.074, 0.5],
  [-0.545, 0.909, -0.535, 0.61, 0.13, 0.46],
  [-0.475, 0.935, -0.465, 0.55, 0.165, 0.44],
  [-0.375, 0.947, -0.365, 0.525, 0.18, 0.46],
  [-0.25, 0.938, -0.23, 0.51, 0.184, 0.52],
  [-0.11, 0.925, -0.08, 0.478, 0.196, 0.55],
  [0.03, 0.925, 0.07, 0.447, 0.204, 0.55],
  [0.14, 0.943, 0.2, 0.432, 0.196, 0.53],
  [0.215, 0.971, 0.33, 0.448, 0.18, 0.51],
  [0.262, 0.991, 0.435, 0.505, 0.17, 0.52],
  [0.2976, 1.0091, 0.5094, 0.5773, 0.158, 0.54],
  [0.3312, 1.0328, 0.5488, 0.662, 0.143, 0.55],
  [0.3689, 1.0635, 0.5731, 0.7424, 0.127, 0.55],
  [0.4105, 1.1007, 0.5925, 0.8134, 0.113, 0.54],
  [0.4521, 1.1349, 0.6099, 0.8797, 0.1, 0.52],
  [0.4918, 1.1616, 0.6262, 0.9412, 0.088, 0.5],
  [0.5294, 1.177, 0.6406, 0.993, 0.074, 0.5],
  [0.57, 1.182, 0.657, 1.03, 0.048, 0.5],
]
const deerHead = [
  [0.51, 1.43, 0.54, 1.385, 0.02, 0.5],
  [0.522, 1.475, 0.58, 1.341, 0.05, 0.46],
  [0.552, 1.504, 0.617, 1.312, 0.071, 0.42],
  [0.594, 1.515, 0.652, 1.297, 0.079, 0.36],
  [0.638, 1.508, 0.686, 1.295, 0.078, 0.32],
  [0.681, 1.483, 0.718, 1.296, 0.068, 0.35],
  [0.722, 1.45, 0.752, 1.297, 0.056, 0.4],
  [0.763, 1.421, 0.786, 1.296, 0.0475, 0.45],
  [0.803, 1.401, 0.82, 1.294, 0.0435, 0.48],
  [0.84, 1.388, 0.848, 1.296, 0.044, 0.5],
  [0.869, 1.374, 0.866, 1.303, 0.04, 0.5],
  [0.886, 1.35, 0.88, 1.322, 0.024, 0.5],
  [0.889, 1.34, 0.887, 1.332, 0.004, 0.5],
]
// Shorter, deeper and Roman-nosed.
const ibexHead = [
  [0.53, 1.135, 0.562, 1.075, 0.024, 0.5],
  [0.546, 1.182, 0.606, 1.024, 0.062, 0.46],
  [0.582, 1.212, 0.652, 0.99, 0.081, 0.42],
  [0.625, 1.224, 0.694, 0.971, 0.089, 0.36],
  [0.671, 1.222, 0.732, 0.962, 0.087, 0.32],
  [0.716, 1.205, 0.765, 0.957, 0.077, 0.35],
  [0.758, 1.18, 0.796, 0.953, 0.066, 0.4],
  [0.799, 1.15, 0.826, 0.95, 0.058, 0.45],
  [0.838, 1.117, 0.852, 0.948, 0.053, 0.48],
  [0.872, 1.084, 0.872, 0.95, 0.05, 0.5],
  [0.897, 1.052, 0.885, 0.96, 0.043, 0.5],
  [0.908, 1.022, 0.898, 0.982, 0.026, 0.5],
  [0.909, 1.008, 0.904, 0.998, 0.004, 0.5],
]
// Limbs: [front z, back z, y, half width, x], from inside the trunk down to the coronet.
const deerFore = [
  [0.31, 0.22, 1.02, 0.012, 0.075],
  [0.365, 0.175, 0.955, 0.045, 0.084],
  [0.412, 0.158, 0.87, 0.06, 0.09],
  [0.42, 0.163, 0.79, 0.062, 0.093],
  [0.384, 0.178, 0.71, 0.054, 0.095],
  [0.348, 0.205, 0.635, 0.043, 0.095],
  [0.327, 0.232, 0.55, 0.034, 0.094],
  [0.316, 0.249, 0.47, 0.0275, 0.092],
  [0.315, 0.2545, 0.415, 0.027, 0.091],
  [0.3165, 0.2545, 0.38, 0.028, 0.0905],
  [0.308, 0.259, 0.338, 0.0225, 0.09],
  [0.3, 0.263, 0.27, 0.0182, 0.089],
  [0.299, 0.262, 0.19, 0.0178, 0.088],
  [0.304, 0.253, 0.137, 0.0212, 0.087],
  [0.313, 0.255, 0.107, 0.0222, 0.087],
  [0.324, 0.271, 0.074, 0.02, 0.087],
  [0.338, 0.279, 0.046, 0.0245, 0.087],
]
const deerHind = [
  [-0.36, -0.5, 1.03, 0.012, 0.07],
  [-0.305, -0.562, 0.97, 0.05, 0.08],
  [-0.262, -0.602, 0.885, 0.066, 0.088],
  [-0.24, -0.606, 0.8, 0.07, 0.092],
  [-0.238, -0.588, 0.725, 0.064, 0.094],
  [-0.262, -0.563, 0.655, 0.052, 0.095],
  [-0.305, -0.545, 0.59, 0.041, 0.095],
  [-0.355, -0.533, 0.53, 0.0325, 0.094],
  [-0.4, -0.532, 0.478, 0.0275, 0.093],
  [-0.434, -0.54, 0.436, 0.0265, 0.092],
  [-0.45, -0.53, 0.4, 0.0262, 0.091],
  [-0.452, -0.508, 0.35, 0.0222, 0.09],
  [-0.444, -0.49, 0.28, 0.0185, 0.089],
  [-0.43, -0.474, 0.195, 0.018, 0.088],
  [-0.417, -0.471, 0.14, 0.0212, 0.087],
  [-0.403, -0.464, 0.107, 0.0222, 0.087],
  [-0.389, -0.447, 0.074, 0.02, 0.087],
  [-0.374, -0.438, 0.046, 0.0245, 0.087],
]
// The mountain legs are set on the same joints, but much stouter below them.
const ibexFore = [
  [0.31, 0.21, 0.905, 0.012, 0.08],
  [0.375, 0.165, 0.841, 0.052, 0.09],
  [0.43, 0.146, 0.758, 0.07, 0.098],
  [0.436, 0.15, 0.675, 0.073, 0.103],
  [0.4, 0.165, 0.602, 0.066, 0.106],
  [0.366, 0.195, 0.533, 0.055, 0.106],
  [0.344, 0.22, 0.464, 0.046, 0.105],
  [0.332, 0.237, 0.399, 0.0395, 0.103],
  [0.331, 0.243, 0.355, 0.039, 0.102],
  [0.332, 0.244, 0.321, 0.04, 0.1015],
  [0.322, 0.249, 0.282, 0.034, 0.101],
  [0.314, 0.252, 0.225, 0.0285, 0.1],
  [0.314, 0.25, 0.169, 0.028, 0.099],
  [0.32, 0.24, 0.137, 0.032, 0.098],
  [0.329, 0.243, 0.107, 0.0325, 0.098],
  [0.338, 0.257, 0.076, 0.03, 0.098],
  [0.352, 0.265, 0.048, 0.034, 0.098],
]
const ibexHind = [
  [-0.35, -0.49, 0.905, 0.012, 0.08],
  [-0.29, -0.553, 0.854, 0.056, 0.09],
  [-0.24, -0.594, 0.776, 0.076, 0.1],
  [-0.216, -0.6, 0.693, 0.081, 0.105],
  [-0.218, -0.583, 0.62, 0.075, 0.107],
  [-0.246, -0.56, 0.556, 0.063, 0.107],
  [-0.29, -0.545, 0.5, 0.052, 0.106],
  [-0.338, -0.538, 0.45, 0.0435, 0.105],
  [-0.38, -0.54, 0.408, 0.0385, 0.103],
  [-0.412, -0.547, 0.374, 0.037, 0.102],
  [-0.429, -0.536, 0.34, 0.0365, 0.101],
  [-0.432, -0.514, 0.296, 0.032, 0.1],
  [-0.425, -0.495, 0.238, 0.028, 0.099],
  [-0.413, -0.482, 0.179, 0.0275, 0.098],
  [-0.402, -0.481, 0.133, 0.032, 0.098],
  [-0.388, -0.475, 0.107, 0.0325, 0.098],
  [-0.375, -0.458, 0.076, 0.03, 0.098],
  [-0.36, -0.45, 0.048, 0.034, 0.098],
]
// Bend of the limbs while a foot is off the ground: [y, z, angle] of the
// carpus and fetlock in front, of the stifle and hock behind.
const deerJoints = [
  [
    [0.395, 0.284, 1.3],
    [0.137, 0.279, 0.75],
  ],
  [
    [0.7, -0.33, 0.8],
    [0.425, -0.5, -1],
  ],
]
const ibexJoints = [
  [
    [0.335, 0.288, 1.2],
    [0.137, 0.28, 0.6],
  ],
  [
    [0.585, -0.32, 0.75],
    [0.36, -0.5, -0.95],
  ],
]
const red = { fur: 0xb8672f, back: 0x8a4522, belly: 0xf0dcb8, shin: 0xa9602f, patch: 0xf6e7c8, ear: 0xecc9a4 }
export const breeds = [
  {
    name: 'Biche',
    ...red,
    trunk: deerTrunk,
    head: deerHead,
    fore: deerFore,
    hind: deerHind,
    joints: deerJoints,
    hip: 0.857,
    graze: [1.962, 0.3],
    dock: 0.98,
    neck: [0.978, 0.291],
    poll: [1.398, 0.593],
    spots: true,
    ears: 1,
  },
  {
    name: 'Bouquetin',
    fur: 0x8f7355,
    back: 0x5a4433,
    belly: 0xe9dcc3,
    shin: 0x4d3a2d,
    patch: 0xe9dcc3,
    ear: 0xd9b796,
    trunk: ibexTrunk,
    head: ibexHead,
    fore: ibexFore,
    hind: ibexHind,
    joints: ibexJoints,
    hip: 0.79,
    graze: [1.45, 0.5],
    dock: 0.9,
    neck: [0.86, 0.32],
    poll: [1.107, 0.63],
    goat: true,
    ears: 0.74,
  },
  {
    name: 'Cerf',
    ...red,
    fur: 0x9c5529,
    back: 0x6b3519,
    shin: 0x7c4527,
    mane: 0x6d3b20,
    trunk: stagTrunk,
    head: deerHead,
    fore: deerFore.map(([a, b, y, w, x]) => [a + 0.006, b - 0.008, y, w * 1.14, x * 1.04]),
    hind: deerHind.map(([a, b, y, w, x]) => [a + 0.006, b - 0.008, y, w * 1.14, x * 1.04]),
    joints: deerJoints,
    hip: 0.857,
    graze: [1.962, 0.3],
    dock: 0.98,
    neck: [0.978, 0.291],
    poll: [1.398, 0.593],
    spots: true,
    ears: 0.92,
    antlers: true,
  },
]
breeds.push({ ...breeds[2], fur: 0xb48a5d, back: 0x7f5c3b, shin: 0x8d6943, mane: 0x8a6644 })

export function herdBody(breed, material, parent) {
  const b = new Batch(),
    track = []
  // One entry per ring of the skin. The weights say how far it follows each joint.
  const mark = (part, from, size, weights) => {
    for (let offset = from, j = 0; offset < b.p.length; offset += size * 3, j++)
      track.push({ part, offset, end: Math.min(b.p.length, offset + size * 3), w: weights(j) })
  }
  const solid = (part, draw, w = [1, 1, 1]) => {
    const from = b.p.length
    draw()
    mark(part, from, (b.p.length - from) / 3, () => w)
  }
  const coat = (rows, paint, part, weights, grain = 1) => {
    const from = b.p.length
    sweep(b, rows, paint, HIDE, grain)
    mark(part, from, rows[0].length, weights)
  }
  const speck = (p, k = 0.1) =>
    1 - k / 2 + k * hash(Math.round(p.x * 71 + p.y * 13), Math.round(p.z * 67 + p.y * 29))
  const { fur, back, belly, shin, patch, goat, mane } = breed

  // Rump, ribcage, withers and neck are one skin, up to the back of the skull.
  const line = spline(breed.trunk, 2),
    neckAt = 20
  const ribs = rings(line, 20)
  const bend = (j) => smooth(neckAt - 2, neckAt + 9, j)
  const skull = (j) => smooth(line.length - 6, line.length - 1, j)
  const hideAt = (p, t, j) => {
    const neck = smooth(neckAt - 2, neckAt + 5, j)
    let c = blend(fur, back, smooth(0.3, 0, t) * (1 - 0.45 * neck))
    c = blend(c, belly, smooth(0.68, 0.86, t) * (1 - neck) * smooth(-0.6, -0.5, p.z))
    if (goat)
      c = blend(c, back, 0.75 * smooth(0.1, 0, abs(t - 0.64)) * smooth(0.24, 0.1, p.z) * smooth(-0.34, -0.2, p.z))
    if (mane) c = blend(c, mane, neck * smooth(0.1, 0.62, t))
    else c = blend(c, belly, smooth(0.8, 0.94, t) * smooth(neckAt + 6, neckAt + 11, j))
    // Pale mirror under the tail, edged in dark.
    const mirror = smooth(-0.55, -0.585, p.z) * smooth(0.115, 0.075, abs(p.x))
    c = blend(c, back, 0.7 * smooth(-0.5, -0.545, p.z) * (1 - mirror) * smooth(0.13, 0.09, abs(p.x)))
    return tint(blend(c, patch, mirror), speck(p))
  }
  const heights = Array.from({ length: 20 }, (_, i) => (1 - cos((i * TAU) / 20)) / 2)
  coat(ribs, (p, i, j) => hideAt(p, heights[i], j), 'spine', (j) => [bend(j), skull(j), 0])
  if (breed.spots) solid('back', () => dapple(b, ribs, belly))
  if (mane) ruff()

  coat(
    rings(spline(goat ? goatTail : deerTail, 2), 10),
    (p, i, j) => tint(cos((i * TAU) / 10) > (goat ? -0.4 : 0.35) ? blend(fur, back, goat ? 1 : 0.4) : patch, speck(p)),
    'tail',
    (j) => [smooth(0, 6, j), 0, 0],
  )
  solid('head', () => face(b, breed, speck))
  for (let index = 0; index < 4; index++) leg(index)

  // Winter ruff of the stag: three fluted layers of hair, each ending in uneven points.
  function ruff() {
    const strands = 30
    for (const [top, low, drop] of [
      [36, 31, 0.05],
      [33, 27, 0.065],
      [30, 22, 0.085],
    ]) {
      const from = b.p.length,
        steps = 5
      const rows = array(steps + 2, (n) => {
        const t = Math.min(1, n / steps),
          j = mix(top, low, t)
        return array(strands + 1, (q) => {
          const k = strands - q,
            i = 4.6 + (10.8 * k) / strands,
            p = onSkin(ribs, j, i)
          const out = p.clone().sub(onSkin(ribs, j, i + 10)).normalize(),
            lock = 1 - (k % 2) * 0.9,
            edge = smooth(0, 5, Math.min(k, q))
          p.addScaledVector(out, edge * (0.004 + 0.016 * t + 0.0075 * t * lock) - 0.003)
          // Every other column runs on past the hem and closes it into a point.
          if (n > steps) {
            const l = lock * (0.55 + 0.7 * hash(k, low)) * edge
            p.add(V(0.1 * out.x * l * drop, -l * drop, -0.35 * l * drop * out.z))
          }
          return p
        })
      })
      b.skin(
        rows,
        (k, n) => tint(blend(mane, back, (n / 6) * 0.5), (k % 2 ? 0.86 : 1.08) - 0.06 * hash(k, top)),
        HIDE,
        true,
        false,
      )
      mark('spine', from, strands + 1, (n) => {
        const j = mix(top, low, Math.min(1, n / steps))
        return [bend(j), skull(j), 0]
      })
    }
  }
  // Take the light and the colour of the flank where a limb comes out of it.
  function graft(from, size, reach) {
    const skin = 60 * line.length
    for (let i = from; i < from + reach * size * 3; i += 3) {
      const k = smooth(reach, reach * 0.35, (i - from) / (3 * size))
      let best = 1,
        near = 0
      for (let j = 0; j < skin; j += 3) {
        const d = (b.p[i] - b.p[j]) ** 2 + (b.p[i + 1] - b.p[j + 1]) ** 2 + (b.p[i + 2] - b.p[j + 2]) ** 2
        if (d < best) {
          best = d
          near = j
        }
      }
      const n = V(...array(3, (d) => mix(b.n[i + d], b.n[near + d], k))).normalize()
      n.toArray(b.n, i)
      const q = (i / 3) * 4,
        o = (near / 3) * 4
      const dye = smooth(reach * 0.62, reach * 0.3, (i - from) / (3 * size))
      for (let d = 0; d < 3; d++) b.c[q + d] = Math.round(mix(b.c[q + d], b.c[o + d], dye))
    }
  }
  function leg(index) {
    const front = index < 2,
      s = index % 2 ? -1 : 1
    const table = spline(front ? breed.fore : breed.hind, 2),
      cols = 12
    const rows = table.map(([zf, zb, y, w, x], j) =>
      array(cols, (i) => {
        const a = (i * TAU) / cols,
          c = cos(a)
        // Tendons: the cannon is narrower behind than in front.
        const thin = j > 14 ? 0.8 + 0.2 * smooth(-1, 0.6, c) : 1
        return V(s * (x + w * thin * sin(a)), y, (zf + zb) / 2 + ((zf - zb) / 2) * c)
      }),
    )
    const [knee, ankle] = front ? [18, 26] : [9, 18]
    const paint = (p, i, j) => {
      const a = (i * TAU) / cols,
        inner = smooth(0.1, 0.9, -sin(a))
      let c = blend(fur, shin, smooth(12, 20, j))
      if (goat) c = blend(c, belly, smooth(14, 18, j) * smooth(0.1, -0.7, cos(a)))
      else c = blend(c, belly, inner * smooth(0.99, 0.88, p.y) * 0.75 * smooth(24, 12, j))
      if (!front) {
        const seat = smooth(-0.53, -0.58, p.z) * smooth(0.7, 0.8, p.y) * smooth(0.13, 0.085, abs(p.x))
        c = blend(c, patch, seat)
      }
      return tint(blend(c, back, 0.7 * smooth(25, 29, j)), speck(p, 0.08))
    }
    const from = b.p.length
    coat(rows, paint, index, (j) => [
      smooth(0, front ? 9 : 8, j),
      smooth(knee - 3, knee + 2, j),
      smooth(ankle - 2, ankle + 2, j),
    ], 0.3)
    graft(from, cols, 11)
    solid(index, () => hoof(b, table.at(-1), s, goat ? 1.3 : 1, breed))
  }

  const mesh = b.mesh(parent, material)
  return { geometry: mesh.geometry, track }
}
const deerTail = [
  [-0.545, 1.005, -0.555, 0.955, 0.02],
  [-0.592, 1.0, -0.58, 0.93, 0.034],
  [-0.632, 0.968, -0.598, 0.893, 0.04],
  [-0.65, 0.91, -0.61, 0.85, 0.034],
  [-0.644, 0.85, -0.618, 0.82, 0.018],
  [-0.632, 0.808, -0.627, 0.804, 0.002],
]
const goatTail = [
  [-0.53, 0.895, -0.54, 0.845, 0.02],
  [-0.582, 0.893, -0.57, 0.828, 0.03],
  [-0.62, 0.87, -0.591, 0.802, 0.031],
  [-0.632, 0.826, -0.6, 0.776, 0.025],
  [-0.625, 0.785, -0.604, 0.758, 0.012],
  [-0.616, 0.752, -0.611, 0.75, 0.002],
]

// Flat, hand-placed marks that hug the ribs, in two broken rows.
function dapple(b, ribs, color) {
  for (const s of [-1, 1])
    for (let k = 0; k < 17; k++) {
      const row = k % 3,
        u = 5.4 + k * 0.86 + 0.5 * hash(k, 41 + s),
        v = 2.05 + row * 1.25 + 0.5 * hash(k, 17 + s)
      const size = 0.011 + 0.006 * hash(k, 5)
      const c = onSkin(ribs, u, s * v),
        along = onSkin(ribs, u + 0.4, s * v).sub(c).normalize(),
        n = V()
          .crossVectors(onSkin(ribs, u, s * v + 0.4).sub(c), along)
          .normalize()
      if (n.x * s < 0) n.negate()
      const across = V().crossVectors(n, along),
        base = b.p.length / 3
      b.add(c.addScaledVector(n, 0.0035), n, color, HIDE)
      for (let i = 0; i < 7; i++) {
        const a = (i * TAU) / 7
        b.add(
          c
            .clone()
            .addScaledVector(along, cos(a) * size * 1.35)
            .addScaledVector(across, sin(a) * size)
            .addScaledVector(n, -0.002),
          n,
          color,
          HIDE,
        )
        b.idx.push(base, base + 1 + i, base + 1 + ((i + 1) % 7))
      }
    }
}

// Two pointed toes with a real gap, and the pair of dew claws behind.
function hoof(b, [zf, zb, y, w, x], s, k, { back }) {
  const horn = 0x2b211d,
    z = (zf + zb) / 2
  for (const t of [-1, 1]) {
    const toe = [
      [y + 0.008, 0.03, 0.026, 0.0125],
      [y - 0.004, 0.036, 0.029, 0.0155],
      [y * 0.5, 0.05, 0.032, 0.0172],
      [0.006, 0.066, 0.034, 0.0185],
      [0, 0.062, 0.031, 0.016],
      [0, 0.004, 0.002, 0.001],
    ].map(([h, front, rear, half], j) =>
      array(9, (i) => {
        const a = (i * TAU) / 9,
          c = cos(a),
          tip = c > 0 ? 1 - 0.5 * c * c : 1
        const side = sin(a) * half * tip
        // The inner walls are flat and only touch near the coronet.
        return V(
          s * x + k * (t * (0.0118 + 0.0007 * j) + (side * t < 0 ? side * 0.6 : side) - t * 0.0025 * max0(c)),
          h,
          z + k * (c > 0 ? c * front : c * rear),
        )
      }),
    )
    sweep(b, toe, (p, i, j) => (j ? tint(horn, 0.9 + 0.12 * j) : back), HIDE, 0.1)
    const claw = tube(
      [V(s * x + t * w * 0.5, y + 0.063, zb - 0.002), V(s * x + t * w * 0.62, y + 0.05, zb - 0.0135), V(s * x + t * w * 0.6, y + 0.036, zb - 0.015)],
      [0.005 * k, 0.0062 * k, 0.0012],
      6,
    )
    sweep(b, claw, () => blend(horn, back, 0.35), HIDE, 0.05)
  }
}
const max0 = (x) => (x > 0 ? x : 0)

function face(b, breed, speck) {
  const { fur, back, belly, ear, goat, antlers } = breed,
    dark = 0x241a17
  const table = spline(breed.head, 2),
    cols = 18
  const dy = goat ? -0.289 : 0,
    dz = goat ? 0.03 : 0
  // Dished between the eyes, with a cheekbone and a hollow in front of it.
  const rows = rings(table, cols, (p, a, j, t) => {
    const s = Math.sign(p.x),
      side = abs(sin(a))
    p.x += s * side * 0.006 * smooth(5, 8, j) * smooth(12, 9, j) * smooth(0.6, 0.3, t)
    p.x -= s * side * 0.006 * smooth(9, 12, j) * smooth(17, 13, j) * smooth(0.2, 0.5, t)
    p.y -= 0.004 * smooth(0.9, 1, cos(a)) * smooth(8, 11, j) * smooth(18, 13, j)
  })
  const paint = (p, i, j) => {
    const a = (i * TAU) / cols,
      t = (1 - cos(a)) / 2
    let c = blend(fur, back, 0.55 * smooth(0.35, 0.05, t) * smooth(16, 6, j))
    c = blend(c, back, 0.35 * smooth(14, 20, j))
    c = blend(c, belly, smooth(mix(0.8, 0.66, smooth(8, 18, j)), 0.95, t))
    // A pale band behind the nose and a black wet nose, broad on top.
    c = blend(c, belly, 0.85 * smooth(18.5, 20, j) * smooth(0.25, 0.5, t))
    return tint(blend(c, dark, smooth(20.2, 21, j) * smooth(0.74, 0.62, t)), speck(p, 0.07))
  }
  sweep(b, rows, paint, HIDE, 0.4)
  const last = breed.head.at(-3)
  const tipZ = last[0],
    tipY = last[1]
  for (const s of [-1, 1]) {
    // Comma-shaped nostrils, cut in the sides of the nose.
    sweep(
      b,
      tube(
        curve(
          [
            [s * 0.013, tipY - 0.022, tipZ + 0.011],
            [s * 0.0235, tipY - 0.017, tipZ + 0.003],
            [s * 0.0335, tipY - 0.022, tipZ - 0.012],
          ],
          4,
        ),
        [0.002, 0.0052, 0.0058, 0.004, 0.001],
        6,
      ),
      () => 0x0c0808,
      HIDE,
    )
    // Lips, from the philtrum to the corner under the cheek.
    const lip = (j, t) => {
      const [z, y, vz, vy, w] = table[j],
        q = 1 - 2 * t
      return [s * (w * Math.sqrt(1 - q * q) + 0.0012), y + (vy - y) * t, z + (vz - z) * t]
    }
    sweep(
      b,
      tube(curve([lip(22, 0.7), lip(20, 0.72), lip(18, 0.72), lip(16, 0.7), lip(14, 0.7)], 8), [0.0006, 0.0022, 0.0024, 0.0024, 0.0022, 0.002, 0.0018, 0.0012, 0.0004], 5),
      () => 0x4a3026,
      HIDE,
    )
    eye(b, V(s * (goat ? 0.0795 : 0.069), 1.441 + dy, 0.669 + dz), s, goat ? 1.22 : 1.24, breed)
    auricle(b, s, breed, dy, dz, ear)
  }
  if (goat) {
    horns(b)
    // Beard: a flat lock with a few separate points.
    for (const [x, z, l] of [[0, 0.79, 1], [0.014, 0.775, 0.76], [-0.013, 0.77, 0.7], [0.002, 0.758, 0.62]])
      sweep(
        b,
        tube(curve([[x * 0.6, 0.972, z], [x, 0.915, z - 0.004], [x * 0.8, 0.972 - 0.15 * l, z - 0.03]], 5), [0.012, 0.0165, 0.0155, 0.011, 0.006, 0.0008], 7),
        (p, i, j) => tint(blend(back, 0x2e231d, j / 5), speck(p)),
        HIDE,
      )
  }
  if (antlers) rack(b)
}

// A big wet eye under a brow ridge: dark iris, slit of light, pale surround.
function eye(b, c, s, k, { fur, back, belly }) {
  b.place(c.x, c.y, c.z, [0.1, s * 1.27, s * -0.12], () => {
    const almond = (r, h, z) =>
      array(12, (i) => {
        const a = (i * TAU) / 12
        return V(r * cos(a), h * sin(a) + 0.12 * r * cos(a) * -s, z - 0.35 * r * abs(cos(a)) ** 3)
      })
    const bed = [almond(0.036 * k, 0.03 * k, -0.007), almond(0.031 * k, 0.025 * k, 0.0025), almond(0.0225 * k, 0.0185 * k, 0.004)]
    sweep(b, bed, (p, i, j) => (j === 0 ? fur : j === 1 ? blend(fur, belly, 0.62) : 0x1c1311), HIDE)
    b.ball(0, 0, -0.0045 * k, 0.0218 * k, 0.0186 * k, 0.0155 * k, 0x1d110c, METAL, 12, (p) => {
      p.y -= 0.12 * p.x * s
    })
    b.ball(-0.006 * k, 0.0066 * k, 0.0088 * k, 0.0046 * k, 0.0046 * k, 0.0024 * k, 0xffffff, HIDE, 8)
    b.ball(0.006 * k, -0.0058 * k, 0.0085 * k, 0.0024 * k, 0.0022 * k, 0.0018 * k, 0xbfa694, HIDE, 6)
    // Upper lid with a dark lash line that gives the gaze its direction.
    const lid = (r, y, z) =>
      array(7, (i) => {
        const a = PI * (0.03 + (0.94 * i) / 6)
        return V(r * k * cos(a), k * y * sin(a) - 0.12 * r * k * cos(a) * s, k * (z - 0.007 * abs(cos(a)) ** 3))
      })
    sweep(b, tube(lid(0.0242, 0.0196, 0.0055), [0.001, 0.003, 0.0038, 0.004, 0.0038, 0.003, 0.001].map((r) => r * k), 5), () => 0x140d0b, HIDE)
    sweep(b, tube(lid(0.0275, 0.0243, 0.0025), [0.0008, 0.003, 0.0045, 0.005, 0.0045, 0.003, 0.0008].map((r) => r * k), 6), () => blend(fur, back, 0.2), HIDE)
  })
}

// Leaf-shaped cup. The outer skin and the hollow meet on a thin rim.
function auricle(b, s, { fur, back, ears: k, goat }, dy, dz, lining) {
  const base = V(s * 0.05, 1.476 + dy, 0.562 + dz),
    tip = V(s * (0.05 + 0.196 * k), 1.476 + dy + (goat ? 0.045 : 0.135 * k), 0.562 + dz - 0.03 * k)
  const L = tip.clone().sub(base),
    open = V(s * 0.12, -0.42, 0.9)
  open.addScaledVector(L, -open.dot(L) / L.lengthSq()).normalize()
  const S = V().crossVectors(L, open).normalize()
  const cols = 14
  const rows = array(9, (j) => {
    const t = j / 8,
      w = k * [0.019, 0.028, 0.038, 0.0445, 0.0455, 0.041, 0.031, 0.0175, 0.0015][j],
      d = k * [0.03, 0.036, 0.035, 0.031, 0.026, 0.02, 0.013, 0.007, 0.001][j]
    const c = base.clone().addScaledVector(L, t).addScaledVector(open, 0.014 * sin(t * PI))
    return array(cols, (i) => {
      const outer = i < 8,
        u = outer ? -1 + (2 * i) / 7 : 1 - (2 * (i - 7)) / 7
      const depth = outer ? -d * (1 - u * u) : -d * (1 - u * u) * 0.76 + 0.001
      return c
        .clone()
        .addScaledVector(S, w * u)
        .addScaledVector(open, depth)
    })
  })
  sweep(
    b,
    rows,
    (p, i, j) =>
      i === 0 || i === 7 ? blend(fur, back, 0.5 + j * 0.06) : i < 7 ? blend(fur, back, j / 9) : blend(lining, blend(fur, back, 0.5), i === 8 || i === 13 ? 0.25 : j / 24),
    HIDE,
    0.2,
  )
}

// Scimitar horns. Knots are raised on the front face only and fade at the tip.
function horns(b) {
  for (const s of [-1, 1]) {
    const n = 44
    const path = curve(
      [
        [s * 0.035, 1.19, 0.628],
        [s * 0.044, 1.3, 0.648],
        [s * 0.072, 1.46, 0.612],
        [s * 0.118, 1.588, 0.49],
        [s * 0.172, 1.64, 0.31],
        [s * 0.222, 1.605, 0.125],
        [s * 0.256, 1.52, 0.004],
      ],
      n,
    )
    const knot = (j) => (j < 3 || j > 35 ? 0 : Math.max(0, cos(((j - 3) * TAU) / 4)) * smooth(37, 30, j))
    const rows = path.map((c, j) => {
      const t = j / n,
        T = V().subVectors(path[Math.min(n, j + 1)], path[Math.max(0, j - 1)]).normalize(),
        X = V(1, 0, 0).addScaledVector(T, -T.x).normalize(),
        F = V().crossVectors(T, X)
      const r = 0.042 * (1 - t ** 1.7) ** 0.8 + 0.0015
      return array(9, (i) => {
        const a = (i * TAU) / 9,
          front = max0(-cos(a))
        return c
          .clone()
          .addScaledVector(X, sin(a) * r * 0.78)
          .addScaledVector(F, cos(a) * r * (1 + 0.3 * front * knot(j)))
      })
    })
    sweep(b, rows, (p, i, j) => blend(tint(0x6e5742, 0.82 + 0.38 * knot(j)), 0x2d231d, smooth(22, 44, j)), HIDE, 0.15)
  }
}

// Royal antlers: a beam that sweeps out and back, brow, bez and trez tines, and a crown.
function rack(b) {
  const horn = 0x7a5a3b,
    ivory = 0xe8d6b2
  const branch = (points, r0, r1, n, whole = false) => {
    const path = curve(points, n)
    const r = path.map((_, j) => {
      const t = j / n
      return whole ? r0 + (r1 - r0) * t : r0 * (1 - t) ** 0.72 + 0.0012
    })
    sweep(b, tube(path, r, 7, (a, j) => 1 + 0.07 * sin(a * 3 + j * 0.8)), (p, i, j) => tint(blend(horn, ivory, whole ? 0.25 * (j / n) : smooth(0.15, 0.95, j / n)), 0.94 + 0.12 * hash(j, i)), HIDE, 0.1)
  }
  for (const s of [-1, 1]) {
    // Rosette at the foot of the beam.
    sweep(
      b,
      tube([V(s * 0.043, 1.496, 0.6), V(s * 0.047, 1.507, 0.599), V(s * 0.051, 1.519, 0.597), V(s * 0.054, 1.528, 0.595)], [0.019, 0.0295, 0.0285, 0.018], 12, (a, j) => 1 + 0.12 * sin(a * 6) * (j % 3 ? 1 : 0)),
      () => 0x5d432e,
      HIDE,
    )
    branch(
      [
        [s * 0.041, 1.48, 0.601],
        [s * 0.07, 1.575, 0.578],
        [s * 0.146, 1.678, 0.512],
        [s * 0.222, 1.765, 0.47],
        [s * 0.262, 1.86, 0.478],
      ],
      0.026,
      0.019,
      14,
      true,
    )
    for (const [r, n, ...p] of [
      [0.019, 8, [s * 0.056, 1.54, 0.588], [s * 0.07, 1.575, 0.67], [s * 0.088, 1.64, 0.738], [s * 0.096, 1.716, 0.752]],
      [0.0155, 7, [s * 0.09, 1.61, 0.56], [s * 0.128, 1.648, 0.624], [s * 0.158, 1.72, 0.66], [s * 0.166, 1.78, 0.655]],
      [0.017, 7, [s * 0.192, 1.73, 0.485], [s * 0.238, 1.762, 0.552], [s * 0.27, 1.835, 0.582], [s * 0.276, 1.89, 0.572]],
      [0.018, 7, [s * 0.258, 1.838, 0.475], [s * 0.262, 1.9, 0.51], [s * 0.244, 1.966, 0.532], [s * 0.232, 2.0, 0.532]],
      [0.018, 7, [s * 0.261, 1.845, 0.477], [s * 0.288, 1.9, 0.462], [s * 0.324, 1.955, 0.464], [s * 0.34, 1.99, 0.474]],
      [0.017, 7, [s * 0.259, 1.84, 0.476], [s * 0.262, 1.895, 0.43], [s * 0.264, 1.94, 0.386], [s * 0.262, 1.97, 0.366]],
    ])
      branch(p, r, 0, n)
  }
}
