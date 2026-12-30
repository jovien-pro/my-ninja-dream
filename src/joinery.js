import { V, WOOD, METAL, CLOTH, LIGHT, TAU, sin, cos, tint } from './geo.js'
import { sign } from './ink.js'

// Only the near-field batch carries the depth of the recesses. The original
// flat panels remain as the exact distant silhouette of the same windows.
const iron = 0x433830,
  oak = 0x875334,
  brass = 0xb4844d
const bar = (b, x, y, z, w, h, d, c = oak, m = WOOD) => b.box(x, y, z, w, h, d, c, 0, m)
function mount(b, house, x, y, z, draw) {
  b.matrix = house.matrix
  b.rot = house.rot
  b.id = false
  b.place(x, y, z, 0, () => {
    const m = b.matrix.elements
    let k = Math.floor(Math.abs(79337 * sin(m[12] * 19.41 + m[14] * 7.31 + m[13] * 0.421)))
    draw(k)
  })
}
function plants(b, w, y, z, key) {
  const pot = [0xa35436, 0x855739, 0x516960, 0xad6d40][key % 4]
  bar(b, 0, y + 0.078, z, w, 0.16, 0.223, pot)
  bar(b, 0, y + 0.148, z, w + 0.039, 0.05, 0.255, tint(pot, 1.26))
  bar(b, 0, y + 0.173, z, w - 0.058, 0.015, 0.201, 0x412c21)
  for (const s of [-1, 1]) {
    const x = s * w * 0.349
    bar(b, x, y - 0.045, z - 0.057, 0.043, 0.095, 0.25, iron, METAL)
    bar(b, x, y + 0.04, z + 0.117, 0.043, 0.198, 0.028, iron, METAL)
  }
  const palette = [0x386038, 0x66823e, 0x89aa4a, 0x678639, 0x487541]
  // Every blade has a ridge and a curved tip. A single batch also carries
  // the blossom clusters, so planters require no extra materials or draws.
  for (let i = 0; i < Math.floor(w * 31); i++) {
    const t = key + i * 2.39
    const root = V(((i % 11) - 5) * w * 0.078, y + 0.179, z + 0.056 * cos(t * 5))
    const tip = root.clone().add(V(0.133 * cos(t), 0.133 + 0.155 * sin(t * 7), 0.135 * sin(t)))
    const mid = root
      .clone()
      .lerp(tip, 0.55)
      .add(V(0, 0.049, 0))
    const lateral = V(0.035 * sin(t), 0, -0.035 * cos(t))
    const c = palette[i % 5]
    const ridge = mid.clone().add(V(0.011 * cos(t), 0.012, 0.011 * sin(t)))
    for (const s of [-1, 1]) {
      const edge = mid.clone().addScaledVector(lateral, s)
      b.tri(root, ridge, edge, tint(c, 0.73), 0)
      b.tri(edge, ridge, tip, tint(c, s > 0 ? 1.12 : 0.9), 0)
    }
    if (i % 7 === 0 && i > 0) {
      const flower = key % 2 ? 0xea6445 : 0xffe6aa
      b.tri(
        tip,
        tip.clone().add(V(0.023, 0.026, 0.004)),
        tip.clone().add(V(-0.033, 0.026, 0.004)),
        0xffb837,
        CLOTH,
      )
      for (let j = 0; j < 5; j++) {
        const a = (TAU * j) / 5
        b.tri(
          tip,
          tip.clone().add(V(0.049 * sin(a), 0.048 * cos(a), 0.026)),
          tip.clone().add(V(0.043 * sin(a + 0.97), 0.042 * cos(a + 0.97), 0.021)),
          flower,
          CLOTH,
        )
      }
    }
  }
}
function slats(b, w, z, k) {
  const count = 5 + (k % 7),
    h = count * 0.085
  const color = k % 2 ? 0xbc8e52 : 0x967141
  for (let j = 0; j < count; j++)
    bar(b, 0, 2.486 - 0.085 * j, z, w, 0.074, 0.026, tint(color, 1 - 0.115 * (j % 3)))
  bar(b, 0, 2.503 - h, z, w + 0.035, 0.061, 0.071, 0x63442e)
  for (let s of [-1, 1]) bar(b, s * w * 0.362, 2.509 - h * 0.5, z + 0.02, 0.014, h, 0.016, iron)
}
function cooler(b, y) {
  const shell = 0xc7b99b
  for (let s of [-1, 1]) bar(b, s * 0.316, y - 0.252, 0.19, 0.05, 0.067, 0.37, iron, METAL)
  bar(b, 0, y, 0.178, 0.911, 0.477, 0.309, shell, METAL)
  bar(b, 0, y + 0.237, 0.172, 0.935, 0.029, 0.354, 0xe2d6ae, METAL)
  bar(b, 0.197, y, 0.34, 0.422, 0.419, 0.015, 0x313a39, METAL)
  for (let r of [0.084, 0.136, 0.181, 0.205]) b.ring(0.197, y, 0.359, r, r, 0.008, 0xb7af97, METAL, 16, 4)
  for (let s of [-1, 1])
    b.place(0.197, y, 0.364, [0, 0, s * 0.784], () => bar(b, 0, 0, 0, 0.022, 0.541, 0.014, shell, METAL))
  for (let i = 0; i < 6; i++)
    bar(b, -0.248, y - 0.157 + i * 0.057, 0.34, 0.302, 0.017, 0.024, 0x786e5b, METAL)
  b.pipe(
    [V(-0.422, y, 0.219), V(-0.52, y, 0.214), V(-0.544, y + 0.078, 0.176), V(-0.544, y + 0.172, -0.014)],
    0.03,
    0x665c4d,
    METAL,
    6,
  )
}
export function windowTrim(b, house, x, y, z, w, post, shutter, covered, curved) {
  mount(b, house, x, y, z, (k) => {
    const lo = curved ? 0.969 : 0.922,
      head = curved ? 2.585 : 2.536
    const top = curved ? 0.062 : 0.175
    const aged = tint(post, 1.29)
    bar(b, 0, head, top, w + 0.203, 0.103, 0.182, post)
    bar(b, 0, lo, top + 0.035, w + 0.22, 0.094, 0.234, aged)
    if (curved) {
      bar(b, 0, 0.913, 0.135, w + 0.229, 0.07, 0.323, post)
      if (!shutter) bar(b, 0, 2.073, 0.089, w, 0.063, 0.078, post)
    }
    for (const s of [-1, 1]) {
      bar(b, s * (w * 0.5 + 0.027), (lo + head) * 0.5, top, 0.072, head - lo, 0.112, aged)
      bar(b, s * w * 0.38, lo - 0.143, top + 0.01, 0.095, 0.151, 0.153, post)
    }
    if (!shutter) {
      if (k % 3 !== 0 || !curved) bar(b, 0, 1.779, top + 0.012, 0.044, 1.522, 0.063, post)
      if (k % 4 === 0) {
        for (const s of [-1, 1]) bar(b, s * 0.266 * w, 1.78, top + 0.012, 0.03, 1.531, 0.052, post)
        bar(b, 0, 1.58, top + 0.047, w, 0.037, 0.046, post)
      }
      if (k % 7 === 2 && (curved || w < 1.83)) slats(b, w, top + 0.091, k)
      if ((k % 7 === 1 || k % 7 === 6) && (!covered || curved))
        plants(b, w * 0.842, lo + 0.048, curved ? 0.179 : 0.225, k)
    } else {
      for (let i = 0; i < 7; i++) bar(b, 0, 1.094 + i * 0.198, top + 0.026, w, 0.071, 0.072, aged)
      for (const s of [-1, 1]) bar(b, s * 0.337 * w, 1.744, top + 0.074, 0.046, 1.502, 0.056, post)
    }
    if (!covered && house.matrix.elements[13] + y > 2.91 && k % 10 === 0) cooler(b, 0.51)
    if (curved && k % 5 === 1 && !covered) {
      const canvas = [0xad4529, 0x2d655b, 0x315271][k % 3]
      b.place(0, 2.635, 0.202, [0.386, 0, 0], () => bar(b, 0, 0, 0, w + 0.21, 0.071, 0.459, canvas, CLOTH))
      bar(b, 0, 2.5, 0.409, w + 0.21, 0.114, 0.032, canvas, CLOTH)
      bar(b, 0, 2.469, 0.428, w + 0.211, 0.022, 0.014, 0xf5d394, CLOTH)
    }
  })
}
export function entryTrim(b, house, z, w, s) {
  mount(b, house, 0, 0, z, (key) => {
    const edge = s * (w / 2 - 0.078),
      latch = -s * (w * 0.5 - 0.164)
    bar(b, edge, 1.334, 0.287, 0.144, 2.681, 0.148, 0x582e20)
    for (const y of [0.271, 0.982, 2.348, 2.569]) bar(b, 0, y, 0.298, w, 0.099, 0.075, oak)
    for (let i = -2; i <= 2; i++) bar(b, i * w * 0.15, 1.66, 0.301, 0.037, 1.317, 0.077, 0xa46038)
    for (const y of [1.315, 1.987]) bar(b, 0, y, 0.316, w, 0.05, 0.048, 0x6a3625)
    bar(b, latch, 1.154, 0.342, 0.137, 0.427, 0.051, iron, METAL)
    bar(b, latch, 1.183, 0.391, 0.046, 0.289, 0.061, brass, METAL)
    for (let j = -2; j <= 2; j++) bar(b, j * w * 0.211, 2.816, 0.456, 0.144, 0.051, 1.161, 0x39464b, METAL)
    bar(b, 0, 2.713, 1.038, w * 1.17, 0.169, 0.085, 0x503328)
    const cloth = s < 0 ? 0xa13d27 : 0x9c3923
    for (let j = -1; j <= 1; j++) {
      const x = j * w * 0.314
      bar(b, x, 2.337, 0.624, w * 0.307, 0.566, 0.026, cloth, CLOTH)
      bar(b, x, 2.101, 0.644, w * 0.307, 0.032, 0.011, 0xe8c08b, CLOTH)
    }
    sign(b, 0, 2.379, 0.646, 0.348, 0.377, s < 0 ? 6 : 7)
    bar(b, edge, 2.439, 0.863, 0.057, 0.414, 0.057, iron)
    b.lathe(
      edge,
      2.045,
      0.863,
      [
        [-0.209, 0.09],
        [-0.186, 0.146],
        [-0.113, 0.169],
        [0.102, 0.171],
        [0.194, 0.133],
        [0.222, 0.088],
      ],
      0xff5523,
      LIGHT,
      10,
    )
    for (let i = -2; i <= 2; i++)
      b.lathe(
        edge,
        2.045 + i * 0.064,
        0.863,
        [
          [0, 0.174],
          [0.011, 0.174],
        ],
        0xa53218,
        CLOTH,
        10,
      )
    for (const dy of [-0.21, 0.218])
      b.lathe(
        edge,
        2.045 + dy,
        0.863,
        [
          [-0.037, 0.111],
          [0.037, 0.111],
        ],
        iron,
        METAL,
        8,
      )
  })
}

export function shopTrim(b, house, x, w, post) {
  mount(b, house, x, 0, 0, () => {
    for (const s of [-1, 1]) bar(b, s * (w / 2 - 0.078), 1.366, 0.288, 0.061, 2.213, 0.072, tint(post, 1.31))
    for (let k = 1; k < 5; k++)
      bar(b, -w / 2 + 0.09 + (k * (w - 0.18)) / 5, 1.756, 0.284, 0.037, 1.553, 0.043, 0x603322)
    for (let k = 0; k < 3; k++) bar(b, 0, 1.09 + k * 0.448, 0.305, w - 0.146, 0.043, 0.039, 0x653625)
    bar(b, 0, 0.931, 0.273, w - 0.08, 0.082, 0.14, tint(post, 1.18))
    bar(b, 0, 0.289, 0.277, w - 0.084, 0.063, 0.071, iron, METAL)
    const handle = w * 0.396
    bar(b, handle, 1.184, 0.312, 0.061, 0.419, 0.03, iron, METAL)
    for (const s of [-1, 1]) bar(b, handle, 1.185 + s * 0.133, 0.346, 0.049, 0.043, 0.057, brass, METAL)
    bar(b, handle, 1.18, 0.368, 0.028, 0.295, 0.042, brass, METAL)
  })
}
