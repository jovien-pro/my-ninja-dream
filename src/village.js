import { skylineHouse, villageView } from './villageView.js'
import { lot, storeys, pitched, roundStoreys, drumCap } from './roofscapes.js'
import { province } from './provinces.js'
import { doorway } from './doorways.js'
import {
  Batch,
  seedGeometry,
  TILE,
  V,
  array,
  rand,
  pick,
  tint,
  mix,
  sin,
  cos,
  abs,
  min,
  max,
  PI,
  TAU,
  WOOD,
  ROOF,
  SOIL,
  WATER,
  METAL,
  GLASS,
  LIGHT,
  CLOTH,
  cylinder,
} from './geo.js'
import { roofContact } from './roofContact.js'
import { gatehouse, outerWall } from './gatehouse.js'
import { valley, grove } from './valley.js'
import { sign, spray, words } from './ink.js'
import { entryTrim, windowTrim, shopTrim } from './joinery.js'
const beam = 0x5d3527,
  red = 0xb33622,
  iron = 0x384043,
  gold = 0xd99341,
  cream = 0xf6d89e,
  slate = 0x3c545c
const roofs = [
  0x40746e, 0x446678, 0x385460, 0x748f6d, 0x99392a, 0xac4932, 0xd36533, 0x355266, 0x417469, 0x81433b,
]
const plaster = [0xe6bc8d, 0xd59f6e, 0xe3cc9c, 0xac6850, 0xeed6aa, 0xe5cc9b, 0xcd965b, 0xe6bbb0, 0xd79767]
const pickGlass = () => (rand() < 0.16 ? 0xf9af58 : pick([0x354752, 0x263344, 0x273136, 0x475255, 0x515453]))
const pipe = (b, x, y, z, r, h, c = iron) => cylinder(b, x, y, z, r, h, c, METAL, 10)
const box = (b, x, y, z, w, h, d, c = beam, m = WOOD) => b.box(x, y, z, w, h, d, c, 0, m)
function lantern(b, x, y, z, r, c = 0xff4b20, rich = true) {
  const steps = rich ? 7 : 3
  const rows = array(steps * 2 + 1, (i) => {
    let t = (i - steps) / steps
    return [1.435 * r * t, r * (1.015 - 0.31 * t ** 4)]
  })
  b.lathe(x, y, z, rows, (i, j) => tint(c, j % 2 ? 0.83 : 1), LIGHT, 10)
  for (let s of [-1, 1]) cylinder(b, x, y + 1.4 * s * r - 0.18 * r, z, 0.67 * r, 0.36 * r, iron, 0, 10)
}
function rail(b, x, y, z, w, c = beam) {
  for (let dy of [0.09, 0.82]) box(b, x, y + dy, z, w, 0.085, 0.098, c)
  for (let i = 0; i < Math.floor(w * 2.7); i++)
    box(b, x - w / 2 + 0.12 + i * 0.37, y + 0.45, z, 0.05, 0.79, 0.05, c)
}
function ramenCounter(b) {
  // Lacquered seats, narrow foot rests and a recessed menu shelf.
  const counter = 0xab5e32
  box(b, 0, 1.116, 1.091, 5.85, 0.114, 1.561, 0x6a3620)
  b.box(0, 1.201, 1.074, 5.93, 0.12, 1.705, counter, 0.03, WOOD)
  box(b, 0, 0.687, 0.944, 5.546, 0.79, 0.833, 0x512816)
  for (let k = -13; k <= 13; k++)
    box(b, k * 0.203, 0.69, 1.378, 0.174, 0.777, 0.065, tint(counter, rand(0.65, 1.02)))
  box(b, 0, 0.327, 1.38, 5.53, 0.145, 0.12, beam)
  box(b, 0, 1.944, 0.55, 5.69, 0.105, 0.452, beam)
  for (let x of [-2.471, -1.272, 1.272, 2.471]) {
    const hue = pick([0x326255, 0x89341f, 0x534231])
    for (let i = -1; i <= 1; i++) {
      let f = x + i * 0.231,
        h = rand(0.227, 0.338)
      b.lathe(
        f,
        1.997,
        0.564,
        [
          [0, 0.079],
          [h * 0.76, 0.103],
          [h, 0.052],
          [h + 0.046, 0.052],
        ],
        hue,
        GLAZE,
        10,
      )
      cylinder(b, f, 2.047, 0.564, 0.104, 0.083, cream, 0, 10)
    }
  }
  for (let k = -2; k <= 2; k++) {
    const x = k * 1.03
    b.lathe(
      x,
      0,
      2.279,
      [
        [0, 0.209],
        [0.063, 0.231],
        [0.099, 0.073],
        [0.57, 0.073],
        [0.676, 0.196],
      ],
      0x313236,
      0,
      14,
    )
    b.place(x, 0.248, 2.279, [PI / 2, 0, 0], () =>
      b.ring(0, 0, 0, 0.229, 0.229, 0.02, 0xc0ad8e, METAL, 18, 5),
    )
    b.lathe(
      x,
      0.652,
      2.279,
      [
        [0, 0.291],
        [0.061, 0.312],
        [0.12, 0.311],
        [0.174, 0.267],
      ],
      0x992d21,
      CLOTH,
      18,
    )
    cylinder(b, x, 0.693, 2.279, 0.316, 0.012, 0xe29d4e, 0, 18)
    b.lathe(
      x,
      1.258,
      1.526,
      [
        [0, 0.081],
        [0.042, 0.084],
        [0.104, 0.16],
        [0.197, 0.191],
        [0.201, 0.176],
      ],
      0xf8e8c6,
      GLAZE,
      20,
    )
    cylinder(b, x, 1.438, 1.526, 0.189, 0.014, red, 0, 20)
    cylinder(b, x, 1.46, 1.526, 0.174, 0.006, 0xa8662e)
    for (let i = 0; i < 10; i++)
      b.ball(
        x + rand(-0.089, 0.089),
        1.466,
        1.52 + rand(-0.081, 0.081),
        0.038,
        0.017,
        0.024,
        i % 2 ? 0x789036 : 0xffdf8f,
        0,
        6,
      )
    for (let i = 0; i < 2; i++) {
      b.pipe(
        [V(x + 0.061 + i * 0.036, 1.453, 1.53), V(x + 0.243 + i * 0.068, 1.729, 1.561)],
        [0.006, 0.011],
        0xe5bc7b,
        WOOD,
        6,
      )
    }
    if (k > -2) {
      cylinder(b, x - 0.49, 1.263, 1.29, 0.069, 0.17, 0x76271c, GLAZE, 12)
      cylinder(b, x - 0.49, 1.433, 1.29, 0.074, 0.042, iron)
    }
  }
  for (let j = 0; j < 7; j++) {
    const x = (j - 3) * 0.255
    box(b, x, 1.628, 0.365, 0.236, 0.531, 0.036, tint(cream, rand(0.92, 1.04)))
    sign(b, x, 1.636, 0.39, 0.188, 0.412, [25, 24, 11, 28, 30, 9, 6][j])
  }
}
function stall(b, x, style) {
  b.place(x, 0, 1.127, 0, () => {
    if (style === 0 || style === 2) {
      for (let j = 0; j < 2; j++) {
        const u = j * 0.706
        box(b, u, 0.349, 0, 0.652, 0.664, 0.61, beam)
        for (let k = 0; k < 4; k++)
          box(b, u, 0.111 + k * 0.151, 0.315, 0.695, 0.126, 0.046, tint(0xa87243, rand(0.85, 1.15)))
        for (let s of [-1, 1]) box(b, u + s * 0.288, 0.32, 0.346, 0.071, 0.639, 0.054, 0x70442b)
        if (style === 2) {
          const fruit = j ? 0xeab338 : 0xc0532e
          for (let k = 0; k < 9; k++)
            b.ball(
              u + ((k % 3) - 1) * 0.201,
              0.71,
              (Math.floor(k / 3) - 1) * 0.18,
              0.096,
              0.1,
              0.097,
              tint(fruit, rand(0.91, 1.119)),
              0,
              6,
            )
        }
      }
    } else if (style === 1) {
      for (let s of [0, 0.737]) {
        const h = 0.71 + s * 0.26
        b.lathe(
          s,
          0,
          0,
          [
            [0, 0.269],
            [0.51 * h, 0.342],
            [h, 0.284],
          ],
          (i, j) => tint(0x9a5d34, 0.92 + 0.09 * sin(i * 31.4)),
          WOOD,
          14,
          null,
          false,
        )
        for (let y of [0.143, h - 0.15]) cylinder(b, s, y, 0, 0.326, 0.047, iron, 0, 14)
      }
    } else {
      // Freestanding chalkboard and its two hand-lettered placards.
      b.place(0.431, 0.593, 0.281, [-0.17, 0, 0], () => {
        box(b, 0, 0, 0, 0.768, 1.17, 0.085, beam)
        panel(b, 0, 0.08, 0.063, 0.668, 0.88, 0x181e24)
        for (let i = 0; i < 2; i++) sign(b, (i - 0.5) * 0.291, 0.095, 0.075, 0.239, 0.713, i ? 15 : 3)
      })
      for (let s of [-1, 1])
        b.pipe([V(0.426 + 0.31 * s, 0.018, -0.22), V(0.426 + 0.31 * s, 1.08, 0.182)], 0.042, beam, WOOD, 6)
    }
  })
}
function shop(b, w, id, rich, trim) {
  const post = pick([0x402b21, 0x5a3624, 0x754028, 0x69402c]),
    c = id ? 0x9f291d : pick([0x8e2719, 0x273b57, 0x315e57, 0x913820, 0xb5722b])
  box(b, 0, 1.47, 0.043, w - 0.51, 2.88, 0.18, 0x342726)
  box(b, 0, 0.118, 0.41, w, 0.24, 1.04, 0x948a79, 0)
  let n = Math.round(w / 1.26)
  const glazing = pickGlass()
  for (let i = 0; i < n; i++) {
    const x = ((i - (n - 1) * 0.5) * (w - 0.57)) / n,
      p = (w - 0.65) / n
    if (trim && !id) shopTrim(trim, b, x, p, post)
    box(b, x, 1.47, 0.182, p - 0.078, 2.57, 0.14, post)
    panel(b, x, 1.77, 0.265, p - 0.18, 1.55, i % 4 === 0 || id ? 0xb47c48 : glazing, GLASS)
    for (let k = 1; k <= 4; k++)
      panel(b, x - p / 2 + 0.09 + (k * (p - 0.18)) / 5, 1.76, 0.281, 0.038, 1.61, beam)
    for (let k = 0; k < 4; k++) panel(b, x, 1.09 + k * 0.448, 0.297, p - 0.11, 0.048, beam)
    if (rich) {
      for (let k = 0; k < 3; k++)
        panel(b, x, 0.394 + k * 0.214, 0.267, p - 0.194, 0.179, tint(post, rand(0.76, 1.165)))
      box(b, x + p * 0.396, 1.19, 0.309, 0.031, 0.326, 0.058, 0xae874b, METAL)
    }
  }
  for (let s of [-1, 1]) {
    let x = s * (w / 2 - 0.38)
    box(b, x, 1.69, 0.34, 0.22, 3.38, 0.22, post)
    box(b, x, 2.87, 0.74, 0.15, 0.13, 1.56)
    lantern(b, x, 2.39, 1.26, 0.234, 0xff4b20, rich)
    if (rich) {
      for (let i = 0; i < 7; i++)
        cylinder(
          b,
          x,
          2.39 + (i - 3) * 0.072,
          1.26,
          0.239 - 0.021 * (abs(i - 3) / 3) ** 3,
          0.012,
          0x812a12,
          0,
          12,
        )
      box(b, x, 0.491, 0.384, 0.277, 0.674, 0.351, 0x787263, 0)
    }
  }
  const flip = abs(b.matrix.elements[0]) < 0.5
  b.place(0, 3.14, 0.77, [0.28, 0, 0], () => box(b, 0, 0, 0, w + 0.3, 0.133, 1.88, slate, flip ? TILE : ROOF))
  box(b, 0, 2.899, 1.61, w + 0.38, 0.127, 0.123, post)
  const banners = Math.round(w / 0.85),
    sheet = w / banners
  for (let i = 1; i < banners - 1; i++) {
    let x = (i + 0.5 - banners / 2) * sheet,
      k = rand(0.961, 1.032),
      height = id ? 0.729 : rand(0.57, 0.631)
    let hems = [0, 0.092, 0.146, 0.891, 0.922, 0.976, 1]
    function pt(u, v) {
      return V(
        x + (u - 0.5) * (sheet - 0.031) - v * 0.061,
        2.875 - v * height + 0.016 * sin(x * 3 + u * 5) * v,
        1.598 + (0.019 + 0.022 * v) * cos(u * 8 + x * 0.6) + 0.02 * sin(v * 6) + v * 0.056,
      )
    }
    b.skin(
      hems.map((f) => array(8, (j) => pt(j / 7, f))),
      (j, v) => (v === 4 ? cream : tint(c, k * (0.971 + 0.041 * cos(2 * j + x)))),
      CLOTH,
      true,
      false,
    )
    if (rich)
      for (let s of [-1, 1]) box(b, x + s * sheet * 0.337, 2.852, 1.604, 0.054, 0.159, 0.059, c, CLOTH)
  }
  const index = id || Math.floor(rand(4, words.length)),
    back = index % 3 ? cream : c
  let x = w * 0.326,
    height = words[index].length * 0.64
  box(b, x, 4.48, 1.03, 0.095, 0.089, 2.17)
  box(b, x, 4.3 - height / 2, 1.96, 0.97, height + 0.27, 0.146, beam)
  box(b, x, 4.3 - height / 2, 2.042, 0.84, height + 0.14, 0.033, back)
  sign(b, x, 4.3 - height / 2, 2.064, 0.79, height, index)
  if (rich) {
    for (let s of [-1, 1]) {
      box(b, x + s * 0.339, 4.45, 1.975, 0.026, 0.321, 0.064, iron)
      box(b, x + s * 0.411, 4.3 - height / 2, 2.065, 0.024, height + 0.187, 0.045, gold)
    }
    for (let i = -w * 0.49; i < w * 0.495; i += 0.337)
      box(b, i, 2.864, 1.632, 0.143, 0.101, 0.21, slate, GLAZE)
    stall(b, -w * 0.368, id ? 1 : Math.floor(rand(0, 4)))
  }
  if (id === 2) {
    box(b, 0, 3.73, 0.42, 4.86, 0.99, 0.35, beam)
    box(b, 0, 3.73, 0.606, 4.69, 0.89, 0.031, cream)
    for (let s of [-1, 1]) {
      const X = s * 1.827
      b.ring(X, 3.746, 0.633, 0.31, 0.31, 0.028, red, 0, 26, 6)
      b.ring(X, 3.746, 0.632, 0.247, 0.247, 0.013, red, 0, 26, 5)
      for (let j = 0; j < 3; j++)
        b.pipe(
          array(11, (k) => V(X - 0.174 + k * 0.035, 3.669 + j * 0.076 + 0.027 * sin(k * 0.65), 0.641)),
          0.014,
          red,
          0,
          5,
        )
      box(b, s * 2.497, 3.699, 0.393, 0.132, 1.301, 0.21, beam)
    }
    for (let [i, k] of [36, 37].entries()) sign(b, (i - 0.5) * 0.98, 3.73, 0.632, 0.893, 0.782, k)
    for (let i = 0; i < 4; i++) sign(b, (i - 1.5) * sheet, 2.541, 1.711, 0.59, 0.488, 38 + i)
    ramenCounter(b)
  }
  return index
}
function facade(b, w, h, floors, store, id, rich, trim) {
  let shopSign
  const post = pick([beam, 0x834333, 0x492c21, 0x713f2c]),
    district = pick([0, 1, 2]),
    count = Math.floor(w / 2.63),
    bay = (w - 0.56) / count
  const flip = abs(b.matrix.elements[0]) < 0.5,
    wood = pick([0x623729, 0x75543b, 0x75432b, 0x49332b])
  for (let i = 0; i <= floors; i++) {
    const y = (h * i) / floors
    box(b, 0, y + 0.078, 0.048, w + 0.16, 0.162, 0.13, post)
    if (i === floors) break
    if (!i && store) {
      shopSign = shop(b, w, id, rich, trim)
      continue
    }
    const balcony = i > 0 && rich && rand() < 0.333 && !(id && i === 1)
    const c = pickGlass()
    for (let j = 0; j < count; j++) {
      let x = (j - (count - 1) * 0.5) * bay,
        u = bay * (district === 2 ? 0.811 : 0.69),
        shutter = rand() < 0.131
      const frame = shutter ? wood : post
      if (trim) windowTrim(trim, b, x, y, 0, u, frame, shutter, balcony, false)
      box(b, x, y + 1.74, 0.061, u + 0.15, 1.69, 0.12, frame)
      panel(
        b,
        x,
        y + 1.74,
        0.136,
        u,
        1.48,
        shutter ? tint(wood, 1.23) : rand() < 0.31 ? c : pickGlass(),
        shutter ? WOOD : GLASS,
      )
      if (shutter) {
        for (let k = 0; k < 7; k++) panel(b, x, y + 1.113 + k * 0.205, 0.147, u, 0.037, beam)
      } else {
        panel(b, x, y + 1.74, 0.163, 0.067, 1.49, post)
        panel(b, x, y + 2.061, 0.172, u, 0.064, post)
        if (district === 2)
          for (let s of [-1, 1]) panel(b, x + u * 0.284 * s, y + 1.72, 0.167, 0.041, 1.431, post)
      }
      if (rich) {
        box(b, x, y + 0.91, 0.137, u + 0.34, 0.127, 0.37, post)
        if (!balcony && district === 1) box(b, x, y + 2.65, 0.23, u + 0.48, 0.114, 0.61, slate, GLAZE)
        if ((i + j) % 3 === 1) {
          let X = x + u * 0.301
          for (let k = 0; k < 11; k++)
            panel(b, X, y + 2.434 - k * 0.072, 0.224, u * 0.379, 0.063, tint(0xb28952, rand(0.784, 1.1)))
          box(b, X, y + 1.667, 0.236, u * 0.391, 0.071, 0.082, wood)
        }
      }
    }
    if (balcony) {
      let span = w - 0.294
      box(b, 0, y + 0.32, 0.42, span, 0.17, 0.98, beam)
      rail(b, 0, y + 0.4, 0.91, span, wood)
      for (let s of [-1, 1]) {
        box(b, s * span * 0.49, y + 1.56, 0.891, 0.092, 2.45, 0.094, post)
        box(b, s * span * 0.49, y + 1.215, 0.46, 0.106, 0.08, 0.859, post)
      }
      b.place(0, y + 2.892, 0.572, [0.254, 0, 0], () =>
        box(b, 0, 0, 0, w, 0.123, 1.264, slate, flip ? TILE : ROOF),
      )
    }
  }
  for (let s of [-1, 1]) box(b, s * (w / 2 - 0.051), h / 2, 0.016, 0.18, h, 0.213, post)
  if (district === 0)
    for (let j = 1; j < count; j++) box(b, (j - count * 0.5) * bay, h / 2, 0.083, 0.086, h, 0.142, post)
  if (rich) {
    const px = -w / 2 + 0.274
    pipe(b, px, 0, 0.19, 0.085, h, 0x6a6255)
    for (let i = 0; i < floors; i++) box(b, px, ((i + 0.62) * h) / floors, 0.183, 0.22, 0.077, 0.246, iron)
    b.pipe(
      [V(px, h - 0.861, 0.19), V(px, h - 0.627, 0.219), V(px, h - 0.484, 0.467), V(px, h - 0.243, 0.652)],
      0.09,
      0x6a6255,
      METAL,
      8,
    )
  }
  return shopSign
}
function panel(b, x, y, z, w, h, color, material = WOOD) {
  const a = w / 2,
    k = h / 2
  b.face(V(x - a, y - k, z), V(x + a, y - k, z), V(x + a, y + k, z), V(x - a, y + k, z), color, material)
}

// Swept ridge, curved roof planes and layered timber corbels.
function hip(b, w, d, y, H, c, rich, plan, dye) {
  const a = w / 2 + 0.69,
    r = d / 2 + 0.69,
    e = max(0.58, a - r * rand(0.32, 0.85)),
    size = rich ? 6 : 3
  const flip = abs(b.matrix.elements[0]) < 0.5
  const eaves = rand(0.125, 0.41)
  if (dye && pitched(b, a, r, y, H, c, dye, plan, 'konoha', rich)) return
  for (let k = 0; k < 4; k++) {
    const side = k % 2,
      s = k < 2 ? 1 : -1
    const p = (u, t) => {
      const x = mix(a, e, t),
        z = mix(r, 0.064, t)
      const Y = y + H * (0.74 * t + 0.26 * t * t) + eaves * (1 - t) * u ** 4
      return side ? V(s * x, Y, z * u) : V(x * u, Y, s * z)
    }
    const rings = array(5, (j) => array(size + 1, (i) => p((i * 2) / size - 1, j * 0.25)))
    b.skin(rings, (i, j) => tint(c, 0.87 + 0.041 * j), Boolean(side) !== flip ? TILE : ROOF, true, false)
    const lip = rings[0]
    b.skin(
      [
        lip,
        lip.map((q) => q.clone().add(V(0, -0.153, 0))),
        lip.map((q) =>
          q
            .clone()
            .multiplyScalar(0.96)
            .setY(q.y - 0.241),
        ),
      ],
      tint(c, 0.67),
      GLAZE,
      false,
      false,
    )
    const ridge = array(6, (i) => p(s, i * 0.2).add(V(0, 0.067, 0)))
    if (side) ridge.forEach((v) => (v.z *= -1))
    b.pipe(ridge, 0.117, tint(c, 0.87), GLAZE, 6)
    if (rich) {
      let count = Math.floor((side ? r : a) * 3.3)
      for (let j = 0; j < count; j++) {
        const u = ((j + 0.5) / count) * 2 - 1,
          q = p(u, 0)
        box(b, q.x * 0.936, q.y - 0.28, q.z * 0.936, side ? 0.81 : 0.119, 0.135, side ? 0.119 : 0.81, beam)
      }
    }
  }
  box(b, 0, y - 0.18, 0, 2 * a - 0.52, 0.21, 2 * r - 0.52, 0x513627)
  box(b, 0, y - 0.338, 0, 2 * a - 0.68, 0.105, 2 * r - 0.68, 0x312c29)
  box(b, 0, y + H + 0.03, 0, e * 2 + 0.57, 0.17, 0.37, tint(c, 0.61))
  b.pipe([V(-e - 0.48, y + H + 0.21, 0), V(e + 0.48, y + H + 0.21, 0)], 0.122, c, GLAZE, 8)
  if (rich)
    for (let s of [-1, 1]) {
      const X = (e + 0.33) * s
      for (let i = 0; i < 3; i++)
        box(
          b,
          X,
          y + H + 0.175 + i * 0.109,
          0,
          0.39 - i * 0.073,
          0.11,
          0.5 - i * 0.132,
          tint(c, 0.93 - i * 0.1),
          GLAZE,
        )
    }
}
function tank(b, x, y, z, r, h, col) {
  const bands = tint(iron, 1.19)
  for (let s of [-1, 1]) {
    for (let t of [-1, 1]) box(b, x + s * r * 0.59, y + 0.358, z + t * r * 0.59, 0.125, 1.28, 0.125, iron)
    b.pipe(
      [V(x + s * r * 0.59, y, z + r * 0.59), V(x - s * r * 0.59, y + 0.812, z + r * 0.59)],
      0.051,
      iron,
      0,
      5,
    )
  }
  b.lathe(
    x,
    y + 0.85,
    z,
    [
      [0, 0.93 * r],
      [0.18, r],
      [h, r],
      [h + 0.25, r * 0.78],
    ],
    col,
    0,
    20,
  )
  for (let i = 0; i < 3; i++) cylinder(b, x, y + 1 + i * h * 0.46, z, r + 0.046, 0.086, bands, 0, 20)
  b.lathe(
    x,
    y + h + 0.846,
    z,
    [
      [0, r + 0.12],
      [0.095, r + 0.12],
      [0.399, 0.246 * r],
    ],
    tint(col, 0.71),
    GLAZE,
    20,
  )
  pipe(b, x, y + h + 1.184, z, 0.239, 0.21)
  for (let s of [-1, 1]) pipe(b, x + s * 0.212, y + 0.33, z + r + 0.107, 0.028, h + 1.03)
  for (let i = 0; i < h + 1; i += 0.31) box(b, x, y + 0.33 + i, z + r + 0.107, 0.423, 0.04, 0.039, 0x8e7561)
  pipe(b, x - r - 0.172, y - 0.586, z, 0.097, h + 1.41, 0x706a56)
  box(b, x - r, y + h + 0.68, z, 0.49, 0.18, 0.18, 0x706a56)
}
function drums(b, r, h, col, tiles, trim, plan) {
  const n = Math.round(r * 4.68),
    l = Math.round(h / 3.6),
    a = PI / n,
    side = 2 * r * sin(a),
    rear = h / l,
    storey = rear * 0.69
  const post = pick([0x743824, 0x49332b, 0x62382b]),
    lip = tint(tiles, 0.68),
    aged = tint(col, 0.66)
  const balcony = rand() < 0.52,
    postCount = pick([2, 3]),
    stilt = rand() < 0.37
  cylinder(b, 0, 0, 0, r, h, col, 0, n)
  cylinder(b, 0, 0, 0, r + 0.154, 0.682, 0x807566, 0, n)
  for (let i = 0; i < l; i++) {
    const y = i * rear,
      covered = (i === l - 1 && balcony) || (!i && stilt && l >= 3)
    cylinder(b, 0, y, 0, r + 0.093, 0.176, post, 0, n)
    if (covered) {
      b.lathe(
        0,
        y + 0.41,
        0,
        [
          [0, r + 0.11],
          [0.31, r + 0.94],
          [0.43, r + 0.94],
          [0.52, r],
        ],
        lip,
        0,
        n,
      )
      cylinder(b, 0, y + 0.741, 0, r + 0.956, 0.074, aged, 0, n)
    }
    b.lathe(
      0,
      y + rear - 0.55,
      0,
      [
        [0, r + 0.16],
        [0.09, r + 0.411],
        [0.23, r + 0.411],
        [0.35, r],
      ],
      i === l - 1 ? aged : tiles,
      GLAZE,
      n,
    )
    for (let j = 0; j < n; j++) {
      b.place(0, y, 0, a * (2 * j + 1), () => {
        let z = r * cos(a)
        if (!i && (j === 0 || j === n - 1)) {
          if (trim) entryTrim(trim, b, z, side, j === 0 ? 1 : -1)
          box(b, 0, 1.29, z + 0.122, side, 2.58, 0.294, post)
          for (let k = 0; k < 4; k++)
            box(b, (k - 1.5) * side * 0.24, 1.263, z + 0.243, side * 0.198, 2.49, 0.087, beam)
          box(b, 0, 2.734, z + 0.42, side, 0.157, 1.26, tiles)
        } else {
          let blind = (j + 5 * i) % 9 === 0
          if (trim) windowTrim(trim, b, 0, 0, z, side * 0.803, post, blind, covered, true)
          panel(b, 0, 1.78, z + 0.022, side * 0.921, 1.707, post)
          panel(
            b,
            0,
            1.78,
            z + 0.042,
            side * 0.803,
            1.521,
            blind ? 0x685844 : pickGlass(),
            blind ? WOOD : GLASS,
          )
          panel(b, 0, 2.073, z + 0.053, side * 0.87, 0.071, post)
          if (blind)
            for (let u = 0; u < 7; u++) panel(b, 0, 1.1 + u * 0.199, z + 0.054, side * 0.823, 0.033, beam)
          if (!blind && j % postCount) panel(b, 0, 1.78, z + 0.055, 0.057, 1.6, post)
          if (j % postCount === 0) box(b, -side * 0.5, storey * 0.655, z + 0.02, 0.109, rear, 0.137, post)
        }
        if (covered) {
          box(b, 0, 1.308, z + 0.886, 0.065, 0.824, 0.064, post)
          for (let v of [1.035, 1.657]) box(b, 0, v, z + 0.885, side * 1.165, 0.066, 0.079, post)
        }
      })
    }
  }
  if (plan !== undefined && drumCap(b, r, h, tiles, plan)) return
  b.lathe(
    0,
    h,
    0,
    [
      [-0.38, r + 0.52],
      [-0.26, r + 0.731],
      [-0.19, r + 0.741],
      [-0.123, r + 0.729],
      [0.03, r + 0.71],
      [0.53, r * 0.857],
      [1.087, r * 0.69],
      [1.18, 0.27],
    ],
    (i, j) => tint(tiles, [0.54, 0.59, 0.63, 0.94, 0.836, 0.959, 1, 0.91][j]),
    GLAZE,
    n,
  )
  cylinder(b, 0, h + 1.021, 0, r * 0.699, 0.123, lip, 0, n)
  for (let j = 0; j < n; j++) {
    const t = (j / n) * TAU
    b.pipe(
      [
        V(sin(t) * (r + 0.71), h + 0.06, cos(t) * (r + 0.71)),
        V(sin(t) * r * 0.857, h + 0.55, cos(t) * r * 0.857),
        V(sin(t) * r * 0.69, h + 1.129, cos(t) * r * 0.69),
      ],
      0.058,
      lip,
      GLAZE,
      5,
    )
  }
}
function upperRoom(b, x, y, z, r, c, mat) {
  cylinder(b, x, y, z, r, 2.77, c, 0, 20)
  cylinder(b, x, y + 0.41, z, r + 0.031, 1.83, 0x3f4d57, GLASS, 20)
  for (let i = 0; i < 20; i++)
    b.place(x, y, z, (i * TAU) / 20, () => {
      box(b, 0, 1.17, r, 0.115, 2.14, 0.119, beam)
    })
  for (let dy of [0.37, 1.636, 2.26]) cylinder(b, x, y + dy, z, r + 0.092, 0.126, beam, 0, 20)
  b.lathe(
    x,
    y + 2.53,
    z,
    [
      [-0.051, r + 0.26],
      [0.074, r + 0.487],
      [0.21, r + 0.514],
      [0.851, r * 0.56],
      [1, 0.1],
    ],
    mat,
    GLAZE,
    20,
  )
  for (let j = 0; j < 20; j++) {
    let t = (j / 20) * TAU
    b.pipe(
      [
        V(x + sin(t) * (r + 0.51), y + 2.749, z + cos(t) * (r + 0.51)),
        V(x + sin(t) * r * 0.56, y + 3.428, z + cos(t) * r * 0.56),
      ],
      0.063,
      tint(mat, 0.676),
      GLAZE,
      5,
    )
  }
}
function tower(b, collide) {
  const roof = 0x5c362a,
    outline = 0x352420,
    brass = 0xb88a48,
    vermilion = 0xb73421
  b.place(0, 0, -55, 0, () => {
    for (let i = 0; i < 3; i++) {
      let r = [19, 16, 12][i],
        y = [0, 9, 20][i],
        h = [9, 11, 9][i],
        n = 64
      collide(0, -55, r + 0.988, r + 0.988, y + h + 0.96, true)
      b.place(0, y, 0, 0, () => {
        cylinder(b, 0, 0, 0, r, h, vermilion, 0, n)
        for (let k = 0; k < 2; k++) {
          let dy = 1.48 + k * 4.11
          cylinder(b, 0, dy - 0.22, 0, r + 0.226, 0.31, cream, 0, n)
          cylinder(b, 0, dy + 0.011, 0, r + 0.26, 0.116, outline, 0, n)
          cylinder(b, 0, dy + 2.037, 0, r + 0.208, 0.16, outline, 0, n)
          if (k || i) {
            b.lathe(
              0,
              dy,
              0,
              [
                [-0.77, r],
                [-0.69, r + 0.511],
                [-0.58, r + 0.662],
                [-0.433, r + 0.662],
                [-0.217, r + 0.206],
              ],
              (j, u) => [outline, brass, roof, 0x844435, roof][u],
              GLAZE,
              n,
            )
          }
          for (let j = 0; j < n; j++) {
            const a = ((j + 0.5) / n) * TAU,
              w = (TAU * r) / n
            b.place(0, 0, 0, a, () => {
              const deep = j % 4 === 0
              if (!k) {
                box(b, w * 0.5, h * 0.5, r + 0.092, 0.17, h, 0.236, tint(vermilion, 0.72))
                if (deep) {
                  box(b, 0, h * 0.5, r + 0.188, w * 0.731, h, 0.324, 0xb02d1e)
                  box(b, 0, h * 0.5, r + 0.368, w * 0.514, h, 0.107, 0xca4029)
                  for (let j of [0.57, h - 0.81]) box(b, 0, j, r + 0.325, w * 0.88, 0.28, 0.325, 0x6a2c20)
                }
              }
              if (deep) return
              box(b, 0, dy + 1, r, 0.894 * w, 1.96, 0.163, 0x4a2d24)
              panel(b, 0, dy + 1, r + 0.103, 0.797 * w, 1.72, pickGlass(), GLASS)
              box(b, 0, dy + 1, r + 0.126, 0.062, 1.73, 0.072, cream)
              panel(b, 0, dy + 1.39, r + 0.139, w * 0.83, 0.067, beam)
              for (let s of [-1, 1]) panel(b, w * 0.4 * s, dy + 1, r + 0.112, 0.054, 1.7, tint(cream, 0.804))
              if ((j + 1) % 4 === 0 || j % 4 === 1) panel(b, 0, dy + 0.57, r + 0.136, w * 0.794, 0.063, beam)
            })
          }
        }
        const eave = r + 1.378
        b.lathe(
          0,
          h,
          0,
          [
            [-0.99, r],
            [-0.796, r + 0.36],
            [-0.611, eave - 0.27],
            [-0.566, eave - 0.21],
            [-0.39, eave - 0.21],
            [-0.366, eave],
            [-0.236, eave],
            [-0.124, eave - 0.04],
            [0.051, eave - 0.04],
            [0.614, r - 0.774],
            [1.27, r - 2.46],
          ],
          (k, j) => [outline, beam, 0xb64221, outline, brass, outline, brass, roof, roof, roof, roof][j],
          GLAZE,
          n,
        )
        for (let j = 0; j < 192; j++)
          b.place(0, h, 0, (j / 192) * TAU, () => {
            b.pipe(
              [V(0, 0.045, eave - 0.005), V(0, 0.61, r - 0.76), V(0, 1.309, r - 2.44)],
              0.087,
              0x925141,
              GLAZE,
              6,
            )
            if (j % 2 === 0) {
              box(b, 0, -0.619, r + 0.722, 0.138, 0.22, 1.268, 0x9e5d36)
              box(b, 0, -0.62, eave - 0.008, 0.151, 0.22, 0.038, brass)
            }
            if (j % 3 === 0) box(b, 0, -0.823, r + 0.466, 0.241, 0.287, 0.741, 0x622b21)
          })
        cylinder(b, 0, h - 0.245, 0, eave + 0.018, 0.062, brass, 0, n)
        cylinder(b, 0, h + 1.128, 0, r - 2.393, 0.152, outline, 0, n)
        if (i === 1) cylinder(b, 0, 8.514, 0, r + 0.119, 0.934, tint(vermilion, 0.942), 0, n)
      })
    }
    // Wedge-shaped fired pavers and metal expansion strips on the summit.
    cylinder(b, 0, 29.3, 0, 9.78, 0.975, 0x503329, 0, 64)
    for (let k = 0; k < 14; k++) {
      let R = 9.679 - k * 0.691,
        n = max(8, Math.round((TAU * R) / 1.017)),
        offset = (k % 2) * 0.5
      function point(i, r, h = 30.356) {
        const t = (TAU * (i + offset)) / n
        return V(sin(t) * r, h, cos(t) * r)
      }
      for (let i = 0; i < n; i++) {
        const c = tint(0x986955, 0.842 + 0.124 * sin(k * 2.47 + i * 3.35) + 0.052 * cos(i * 24.32))
        const panel = (gap, h) => [
          point(i + gap, R - gap, h),
          point(i + 1 - gap, R - gap, h),
          point(i + 1 - gap, R - 0.691 + gap, h),
          point(i + gap, R - 0.691 + gap, h),
        ]
        const high = panel(0.015, 30.351)
        b.face(...high, c, GLAZE)
        b.skin([panel(0.004, 30.286), high], tint(c, 0.73), GLAZE, false)
      }
    }
    for (const R of [9.707, 8.296, 6.225, 3.471]) {
      b.place(0, 30.371, 0, [PI * 0.5, 0, 0], () => b.ring(0, 0, 0, R, R, 0.039, 0xaa7d45, METAL, 100, 6))
    }
    for (let i = 0; i < 32; i++)
      b.place(0, 30.344, 0, (i * TAU) / 32, () => {
        box(b, 0, 0, 8.994, 0.147, 0.076, 1.411, 0x76513b, METAL)
        box(b, 0, 0.008, 9.629, 0.257, 0.117, 0.505, 0x876745, METAL)
        for (let j = 0; j < 3; j++)
          cylinder(b, 0, 0.033 + j * 0.01, 8.404 + 0.574 * j, 0.037, 0.039, 0xc3904c, METAL, 8)
      })
    // Vented copper crowns and slender joint bands on the five red roof drums.
    for (let i = -2; i <= 2; i++) {
      const x = i * 3.48,
        h = 6.9 - abs(i) * 0.67
      collide(x, -55, 1.47, 1.47, 30 + h, true)
      b.lathe(
        x,
        30,
        0,
        [
          [0, 1.671],
          [0.531, 1.671],
          [0.676, 1.479],
          [h - 0.627, 1.479],
          [h - 0.457, 1.616],
          [h - 0.35, 1.616],
          [h - 0.24, 1.454],
          [h, 1.671],
          [h + 0.149, 1.644],
          [h + 0.181, 1.121],
        ],
        (j, k) => [roof, outline, vermilion, brass, outline, roof, 0x803928, brass, 0x49332b, 0x171719][k],
        0,
        32,
      )
      for (let j = 0; j < 3; j++) {
        const y = 30.96 + (h - 1.752) * j * 0.5
        cylinder(b, x, y, 0, 1.581, 0.23, outline, 0, 32)
        cylinder(b, x, y + 0.08, 0, 1.595, 0.071, brass, 0, 32)
      }
      for (let j = 0; j < 18; j++)
        b.place(x, 30, 0, (j * TAU) / 18, () => {
          box(b, 0, h * 0.5, 1.476, 0.046, h - 0.89, 0.056, 0x962719)
          box(b, 0, h + 0.191, 0.752, 0.076, 0.067, 0.977, iron)
        })
    }
    // Fire crest, double-lipped gilt frame and forged studs.
    b.place(0, 21, 17.92, [PI / 2, 0, 0], () => {
      for (const [z, r, c] of [
        [-5, 6.82, outline],
        [0.234, 6.611, red],
        [0.391, 6.247, brass],
        [0.564, 5.965, outline],
        [0.59, 5.822, cream],
      ])
        cylinder(b, 0, z, 0, r, z < 0 ? 5.3 : 0.21, c, 0, 88)
    })
    for (const [r, z, d, c] of [
      [6.671, 18.271, 0.105, brass],
      [6.291, 18.521, 0.084, gold],
      [5.86, 18.666, 0.067, brass],
      [5.574, 18.733, 0.029, 0x9a4827],
    ])
      b.ring(0, 21, z, r, r, d, c, 0, 96, 7)
    for (let i = 0; i < 32; i++) {
      const t = (i * TAU) / 32
      b.ball(6.47 * sin(t), 21 + 6.47 * cos(t), 18.399, 0.103, 0.103, 0.08, 0xd18c45, METAL, 8)
    }
    sign(b, 0, 21, 18.754, 9.68, 9.68, 0)
    collide(0, -39.02, 6.73, 2.84, 27.82, false, 0, true)
    collide(0, -55, 9.78, 9.78, 30.36, true)
    for (let s of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        let x = s * (13.9 + i * 1.21),
          H = 14 + i * 1.269
        b.pipe(
          [V(x, 0, 12), V(x, H - 2, 12), V(x, H - 1.01, 11.718), V(x, H - 0.28, 11), V(x, H, 10), V(x, H, 1)],
          [0.59, 0.589, 0.59, 0.594, 0.596, 0.591],
          0xb14a30,
          0,
          16,
        )
        for (let j = 1; j <= 4; j++) {
          cylinder(b, x, j * 3 - 1, 12, 0.667, 0.278, outline, 0, 16)
          cylinder(b, x, j * 3 - 0.843, 12, 0.671, 0.061, brass, 0, 16)
        }
      }
      for (let i = 0; i < 3; i++) box(b, s * (4.59 + i * 0.68), 3, 18.68 - i * 0.17, 0.46, 6, 1, red)
    }
    collide(0, -34.9, 6.12, 2.13, 6.52)
    for (let i = -2; i <= 2; i++) collide(0, -35 + i * 0.45, 5.5, 0.499, 0.14 * (3 - i) + 0.08)
    box(b, 0, 2.4, 19, 8.52, 4.8, 0.53, 0x381e19)
    for (let i = -6; i <= 6; i++) box(b, i * 0.59, 2.11, 19.36, 0.546, 4.27, 0.23, i === 0 ? red : beam)
    for (let s of [-1, 1]) {
      for (let y of [1.01, 2.789, 3.8]) {
        box(b, s * 1.97, y, 19.511, 3.66, 0.155, 0.067, iron)
        for (let j = 1; j <= 6; j++) b.ball(s * 0.58 * j, y, 19.562, 0.04, 0.04, 0.036, brass, METAL, 8)
      }
      b.ring(s * 0.462, 2.021, 19.612, 0.158, 0.18, 0.044, brass, METAL, 24)
      cylinder(b, s * 4.12, 0, 21.098, 0.213, 5.075, red, 0, 16)
      cylinder(b, s * 4.12, 0, 21.098, 0.289, 0.985, outline, 0, 16)
      for (let y of [0.96, 1.137, 4.1, 4.305]) cylinder(b, s * 4.12, y, 21.098, 0.268, 0.096, brass, 0, 16)
      lantern(b, s * 3.534, 3.786, 21.23, 0.359)
      pipe(b, s * 3.534, 4.27, 21.23, 0.029, 0.943)
    }
    box(b, 0, 4.563, 21.163, 11.924, 0.324, 0.364, 0x713226)
    b.place(0, 0, 20, 0, () => hip(b, 11.8, 3, 5.24, 1.48, slate, true))
    for (let i = -2; i <= 2; i++) box(b, 0, 0.14 * (3 - i), 20 + i * 0.45, 11, 0.16, 1, 0x998474, 0)
  })
}
// Giboshi finials in dark bronze, cast in alternating chased and plain bands.
function giboshi(b, x, y, z, rich) {
  const bronze = 0x57534a,
    copper = 0xbe8a44
  b.lathe(
    x,
    y,
    z,
    [
      [0, 0.163],
      [0.046, 0.171],
      [0.062, 0.172],
      [0.104, 0.135],
      [0.169, 0.126],
      [0.184, 0.152],
      [0.205, 0.154],
      [0.213, 0.093],
      [0.242, 0.133],
      [0.304, 0.141],
      [0.36, 0.129],
      [0.432, 0.064],
      [0.49, 0.018],
    ],
    (i, j) => (j === 1 || j === 2 || j === 5 || j === 6 || j === 11 ? copper : bronze),
    METAL,
    rich ? 12 : 7,
  )
}
function bridge(b, x) {
  const timber = 0x703f2d,
    lacquer = 0xa63826,
    base = 0x422820,
    rich = !x
  b.place(x, 0, 24, 0, () => {
    // All rails, beams and posts use the same arch as the walking surface.
    function arch(x, y, w, d, c, m = WOOD) {
      const rows = array(31, (i) => {
        const z = (i - 15) * 0.555,
          Y = deck(z) + y
        return [V(x - w, Y - d, z), V(x - w, Y + d, z), V(x + w, Y + d, z), V(x + w, Y - d, z)]
      })
      b.skin(rows, c, m, false)
    }
    for (let i = -21; i <= 21; i++) {
      let z = i * 0.4,
        y = deck(z),
        angle = Math.atan(z * 0.02934)
      b.place(0, y, z, [angle, 0, 0], () => {
        b.box(0, -0.116, 0, 9.614, 0.227, 0.393 / cos(angle), tint(0x966347, rand(0.82, 1.128)), 0.009, WOOD)
        if (rich)
          for (let s of [-1, 1])
            for (let f of [1.32, 4.217]) {
              const X = f * s + rand(-0.021, 0.021)
              cylinder(b, X, -0.003, 0.014, 0.026, 0.004, 0x56372a, WOOD, 8)
              cylinder(b, X, 0.001, 0.014, 0.019, 0.004, iron, METAL, 6)
            }
      })
      for (let s of [-1, 1]) {
        const X = s * 4.68
        if (i % 5 === 0) {
          box(b, X, y + 0.416, z, 0.259, 1.402, 0.258, lacquer)
          box(b, X, y + 0.07, z, 0.329, 0.279, 0.331, 0x75281c)
          box(b, X, y + 1.068, z, 0.308, 0.085, 0.308, 0x692819)
          for (let f of [0.177, 1.121]) box(b, X, y + f, z, 0.341, 0.036, 0.34, 0xb58345, METAL)
          giboshi(b, X, y + 1.131, z, rich)
        } else if (abs(i) < 21) {
          box(b, X, y + 0.513, z, 0.087, 0.804, 0.084, 0x8c2c1e)
        }
      }
    }
    for (let s of [-1, 1]) {
      const X = s * 4.68
      arch(X, 0.923, 0.082, 0.064, lacquer)
      arch(X, 1.007, 0.102, 0.03, 0x643227)
      arch(X, 0.249, 0.072, 0.062, 0xbb3e25)
      arch(X, 0.065, 0.096, 0.061, 0x703326)
      arch(X, -0.283, 0.166, 0.137, timber)
      arch(X, -0.41, 0.18, 0.042, base)
      arch(1.32 * s, -0.33, 0.142, 0.149, base)
      for (let q of [-1, 1]) {
        const z = q * 3.98,
          Y = deck(z)
        cylinder(b, s * 4.25, -1.23, z, 0.264, Y + 0.836, 0x56352a, WOOD, 10)
        cylinder(b, s * 4.25, -1.23, z, 0.441, 0.988, 0x7d695b, 0, 10)
        box(b, X, Y - 0.247, z, 0.363, 0.407, 0.323, base)
        if (s > 0) box(b, 0, Y - 0.575, z, 9.758, 0.311, 0.333, timber)
        for (let f of [-1, 1])
          b.pipe(
            [V(s * 4.31, -0.258, z), V(s * 4.31, deck(z + f * 1.6) - 0.335, z + f * 1.6)],
            0.123,
            timber,
            WOOD,
            6,
          )
      }
    }
  })
}
export const deck = (z) => max(0, 1.06 * (1 - (z / 8.5) ** 2))
export const bridges = [-104, -56, 0, 56, 104]
// The two cherry trees frame the overlook from small planted roof gardens.
function garden(b, collide, x, y, z, trunkX, trunkZ, size, c) {
  const r = 4.042
  b.place(x, 0, z, (Math.sign(x) * -PI) / 2, () => {
    drums(b, r, y - 1.026, c, slate)
    cylinder(b, 0, y - 0.304, 0, r - 0.436, 0.38, 0x645241, 0, 24)
    cylinder(b, 0, y, 0, r - 0.476, 0.197, 0x5d613e, 0, 24)
    for (let i = 0; i < 24; i++)
      b.place(0, y, 0, (i * TAU) / 24, () => {
        box(b, 0, 0.139, r - 0.499, 0.984, 0.231, 0.241, 0x95836d, 0)
        box(b, 0, 0.588, r - 0.499, 0.125, 0.819, 0.119, beam)
        for (let dy of [0.287, 0.941]) box(b, 0, dy, r - 0.499, 0.986, 0.111, 0.123, red)
      })
  })
  b.place(x - trunkX, 0, z - trunkZ, 0, () => grove(b, trunkX, y + 0.146, trunkZ, size, true))
  collide(x, z, r + 0.29, r + 0.29, y + 0.188, true)
}
function lookoutBase(b, collide) {
  const r = 7.856
  b.place(0, 0, 71, PI, () => {
    cylinder(b, 0, 0, 0, r, 6, 0x9e442f, 0, 36)
    cylinder(b, 0, 0, 0, r + 0.226, 0.791, 0x755c4c, 0, 36)
    cylinder(b, 0, 0.761, 0, r + 0.287, 0.195, 0x958369, 0, 36)
    for (let i = 0; i < 36; i++)
      b.place(0, 0, 0, (i * TAU) / 36, () => {
        const trim = i % 3 === 0
        box(b, 0.681, 3.376, r - 0.027, 0.151, 5.27, 0.172, 0x702e20)
        box(b, 0, 4.478, r - 0.028, 1.399, 2.079, 0.224, 0x4e2c22)
        panel(b, 0, 4.461, r + 0.089, 1.163, 1.791, i % 7 ? 0x324359 : 0xe08140, GLASS)
        panel(b, 0, 4.875, r + 0.102, 1.213, 0.072, beam)
        box(b, 0, 4.479, r + 0.111, 0.078, 1.88, 0.08, beam)
        if (trim) {
          box(b, 0.682, 2.834, r + 0.211, 0.272, 5.703, 0.318, red)
          cylinder(b, 0.682, 0, r + 0.211, 0.279, 0.924, 0x6a6259, 0, 8)
          box(b, 0.67, 5.766, r + 0.358, 0.411, 0.391, 0.899, 0x582e20)
        }
      })
    b.lathe(
      0,
      3.12,
      0,
      [
        [-0.315, r],
        [-0.196, r + 0.615],
        [-0.094, r + 0.649],
        [0.011, r + 0.648],
        [0.273, r],
      ],
      slate,
      GLAZE,
      36,
    )
    b.place(0, 0, r + 0.175, 0, () => {
      box(b, 0, 2.18, 0, 5.682, 4.36, 0.951, 0x40241d)
      for (let i = -1; i <= 1; i++) {
        box(b, 1.546 * i, 2.251, 0.536, 1.505, 3.587, 0.159, 0x7a3d22)
        panel(b, 1.546 * i, 2.521, 0.629, 1.324, 2.281, 0xad6e3f, GLASS)
        for (let k = -2; k <= 2; k++) panel(b, i * 1.546 + k * 0.239, 2.521, 0.649, 0.048, 2.329, beam)
        for (let k = -2; k <= 2; k++) panel(b, i * 1.546, 2.521 + k * 0.474, 0.655, 1.343, 0.049, beam)
      }
      for (let s of [-1, 1]) {
        cylinder(b, s * 2.568, 0, 1.47, 0.168, 4.473, red, 0, 14)
        cylinder(b, s * 2.568, 0, 1.47, 0.219, 0.747, iron)
        lantern(b, s * 2.547, 3.324, 1.798, 0.303)
        pipe(b, s * 2.547, 3.715, 1.798, 0.028, 0.701)
      }
      box(b, 0, 4.234, 1.295, 6.192, 0.287, 1.628, 0x5c311e)
      hip(b, 6.44, 2.8, 4.527, 1.21, slate, true)
      for (let i = 0; i < 3; i++)
        box(b, 0, 0.433 - 0.146 * i, 0.693 + i * 0.427, 5.422, 0.183, 0.686, 0x907865, 0)
    })
  })
  collide(0, 62.76, 2.928, 1.109, 5.742)
}
// Terracotta pans and half-round caps overlap in the downhill direction.
// The first ridge is close enough for the height and wear of each piece to read.
const GLAZE = 14
function lookout(b, collide, add) {
  const castTiles = new Batch(b.compact)
  lookoutBase(b, collide)
  seedGeometry(1955)
  b.place(0, 6, 71, 0, () => {
    drums(b, 7.88, 16.3, 0xb15b3b, slate)
    collide(0, 71, 7.9, 7.9, 16.3, true)
    const base = 0x465964
    box(b, 0, 17.79, 0, 17.38, 0.41, 13.61, 0x42322b)
    for (const s of [-1, 1]) {
      b.place(0, 18.86, s * 3.48, [s * 0.242, 0, 0], () => {
        box(b, 0, -0.058, 0, 17.47, 0.137, 7.14, 0x374850, ROOF)
        for (let i = -26; i <= 26; i += 2) box(b, i * 0.327, -0.237, 0, 0.165, 0.184, 7.3, 0x68442d)
      })
      // The substrate retains its tile shader when the cast relief is out of range.
      castTiles.place(0, 24.86, 71 + s * 3.48, [s * 0.242, 0, 0], () => {
        const row = (x, y, z, cap) =>
          array(7, (i) => {
            let t = i / 6,
              a = t * PI
            return cap
              ? V(x + 0.086 * cos(a), y + 0.078 * sin(a), z)
              : V(x + 0.328 * (t - 0.5), y + 0.039 * (1 - sin(a)), z)
          })
        for (let i = -26; i <= 26; i++) {
          let x = i * 0.327,
            col = tint(base, rand(0.82, 1.08))
          for (let j = 0; j < 14; j++) {
            const dz = (j - 6.5) * 0.51,
              z0 = dz - 0.272,
              z1 = dz + 0.272,
              y = rand(0.029, 0.039)
            const c = tint(col, rand(0.81, 1.16))
            for (let cap = 0; cap < 2; cap++) {
              let X = x + 0.164 * cap,
                h = y + 0.031 * cap
              let rings = [
                row(X, h - 0.006, z0, cap),
                row(X, h + 0.022, z1, cap),
                row(X, h + 0.027, z1 + 0.027, cap),
                row(X, h - 0.017, z1 + 0.03, cap),
              ]
              castTiles.skin(rings, (i, j) => tint(c, [1, 1, 0.78, 0.34][j]), GLAZE, true, false)
            }
          }
        }
      })
      for (const z of [0.492, 0.536]) {
        b.pipe(
          [V(-8.99, 19.917, z * s), V(8.99, 19.917, z * s)],
          0.078,
          tint(base, z === 0.492 ? 0.76 : 0.59),
          GLAZE,
          12,
        )
      }
    }
    box(b, 0, 19.727, 0, 17.92, 0.337, 1.007, 0x202c33)
    const profile = [
      [-0.598, 19.84],
      [-0.595, 19.937],
      [-0.567, 19.975],
      [-0.509, 19.98],
      [-0.47, 19.961],
      [-0.371, 19.982],
      [-0.147, 20.023],
      [0, 20.027],
      [0.147, 20.023],
      [0.371, 19.982],
      [0.47, 19.961],
      [0.509, 19.98],
      [0.567, 19.975],
      [0.595, 19.937],
      [0.598, 19.84],
    ]
    for (let j = -13; j <= 13; j++) {
      const x = j * 0.66,
        c = tint(pick([0x4c626e, 0x48606c, 0x5a6770]), rand(0.89, 1.14))
      const slab = (dx, h) => profile.map(([z, y]) => V(x + dx, y + h + rand(-0.004, 0.004), z))
      const cap = [
        slab(-0.329, -0.089),
        slab(-0.329, -0.022),
        slab(-0.301, -0.004),
        slab(-0.264, 0.001),
        slab(-0.189, 0.002),
        slab(0.157, 0.003),
        slab(0.267, 0.001),
        slab(0.306, -0.002),
        slab(0.33, -0.023),
        slab(0.33, -0.089),
      ]
      b.skin(
        cap,
        (i, k) =>
          tint(
            c,
            [0.31, 0.53, 0.9, 0.99, 1, 0.995, 0.98, 0.89, 0.54, 0.32][k] * (i === 4 || i === 10 ? 0.72 : 1),
          ),
        GLAZE,
        true,
        false,
      )
      if (j % 4 === 2 || j % 4 === -2) {
        b.skin(
          [slab(0.217, 0.007), slab(0.227, 0.016), slab(0.293, 0.016), slab(0.307, 0.009)],
          0x76644b,
          METAL,
          true,
          false,
        )
        for (let s of [-1, 1]) cylinder(b, x + 0.263, 19.979, s * 0.402, 0.027, 0.039, 0xb18648, METAL, 8)
      }
      for (let s of [-1, 1]) {
        let z = 0.546 * s
        b.pipe(
          [
            V(x - 0.327, 19.951, z),
            V(x + 0.296, 19.951, z),
            V(x + 0.315, 19.951, z),
            V(x + 0.331, 19.951, z),
          ],
          [0.065, 0.069, 0.077, 0.077],
          tint(c, 0.87),
          GLAZE,
          12,
        )
      }
    }
    for (let i = 0; i < 196; i++) {
      let x = rand(-6, 6),
        z = rand(-3.3, 2.4),
        y = abs(z) < 0.53 ? 20.035 - 0.136 * abs(z) : 19.83 - 0.245 * abs(z)
      b.place(x, y, z, rand(0, PI), () =>
        b.ball(0, 0, 0, 0.019, 0.008, 0.039, pick([0xff959e, 0xffdac4, 0xe19373]), 0, 6),
      )
    }
  })
  add(castTiles, 52)
  collide(0, 71, 8.66, 6.83, 26.027, false, 2.01)
  garden(b, collide, -13.21, 14.574, 66.1, -11.48, 65.1, 5.39, 0xd19367)
  garden(b, collide, 13.314, 11.914, 65.46, 12.92, 64.9, 5.77, 0xc77550)
}
function pole(b, x, z, h, index) {
  const wood = 0x69402c,
    bracket = 0x403931
  cylinder(b, x, 0, z, 0.151, h, wood, WOOD)
  cylinder(b, x, 0, z, 0.225, 0.539, 0x8c7c69)
  for (let y of [0.52, 0.68, 2.25, h - 2.55, h - 1.88, h - 0.624, h - 0.11])
    pipe(b, x, y, z, 0.163, 0.077, bracket)
  for (let y of [h - 2.06, h - 0.57]) {
    box(b, x, y, z, 2.637, 0.133, 0.178, wood)
    for (let s of [-1, 1]) {
      b.pipe([V(x, y - 0.548, z), V(x + 0.984 * s, y - 0.035, z)], 0.043, bracket, METAL, 5)
      const f = x + s
      b.lathe(
        f,
        y,
        z,
        [
          [0, 0.054],
          [0.136, 0.055],
          [0.138, 0.102],
          [0.176, 0.083],
          [0.217, 0.069],
          [0.223, 0.096],
          [0.263, 0.084],
          [0.282, 0.068],
          [0.354, 0.066],
          [0.368, 0.083],
        ],
        0xcebca0,
        GLAZE,
        7,
      )
      cylinder(b, f, y + 0.361, z, 0.082, 0.037, bracket, 0, 7)
    }
  }
  if (index % 3 === 0) {
    b.box(x, 3.54, z - 0.196, 0.381, 0.597, 0.26, 0x77705e, 0.024, METAL)
    box(b, x, 3.873, z - 0.194, 0.421, 0.084, 0.331, 0x454239)
    for (let j = 0; j < 4; j++) box(b, x, 3.591 + j * 0.044, z - 0.326, 0.28, 0.022, 0.013, bracket)
    b.pipe(
      [
        V(x, 3.276, z - 0.267),
        V(x, 2.954, z - 0.261),
        V(x + 0.227, 2.786, z - 0.115),
        V(x + 0.244, h - 2.339, z - 0.086),
        V(x + 1, h - 1.821, z),
      ],
      0.027,
      bracket,
      0,
      5,
    )
  }
}
// A distant house needs its walls, roof and windows, but most of the fine
// joinery is smaller than one pixel. Group large faces at the start of the
// same index buffer once, without allocating a second copy of the village.
function distantFacade(mesh, distance) {
  const g = mesh.geometry
  const ids = g.index.array, positions = g.attributes.position
  const a = V(), b = V(), c = V()
  const trim = new ids.constructor(ids.length)
  let coarse = 0, fine = 0
  for (let i = 0; i < ids.length; i += 3) {
    a.fromBufferAttribute(positions, ids[i])
    b.fromBufferAttribute(positions, ids[i + 1]).sub(a)
    c.fromBufferAttribute(positions, ids[i + 2]).sub(a)
    if (b.cross(c).lengthSq() >= 0.04) {
      ids[coarse++] = ids[i]
      ids[coarse++] = ids[i + 1]
      ids[coarse++] = ids[i + 2]
    } else {
      trim[fine++] = ids[i]
      trim[fine++] = ids[i + 1]
      trim[fine++] = ids[i + 2]
    }
  }
  ids.set(trim.subarray(0, fine), coarse)
  g.computeBoundingSphere()
  mesh.onBeforeRender = (_, scene, camera) => {
    if (!camera.isPerspectiveCamera) {
      if (camera.right > 100) g.setDrawRange(0, coarse)
      return
    }
    const center = a.copy(g.boundingSphere.center).applyMatrix4(mesh.matrixWorld)
    if (camera.position.distanceToSquared(center) > distance ** 2) g.setDrawRange(0, coarse)
  }
  // Physics, projectiles and destruction always see the full mesh.
  mesh.onAfterRender = () => g.setDrawRange(0, Infinity)
}

export function village(world, mat, mobile = false, stream = false) {
  const solids = [],
    houses = [],
    detail = [],
    stacks = []
  function collide(x, z, w, d, h, round = false, slope = 0, medallion = false) {
    const volume = { x, z, w, d, h, round, slope, medallion }
    solids.push(volume)
    return volume
  }
  const add = (b, limit = 0) => {
    let mesh = b.mesh(world, mat)
    if (limit && mesh) {
      mesh.geometry.computeBoundingSphere()
      detail.push({ mesh, p: mesh.geometry.boundingSphere.center, limit })
    }
    return mesh
  }
  const views = villageView(world, mat, mobile, stream ? buildLot : null)
  valley(add, solids, mobile, views)
  seedGeometry(195)

  let b = new Batch(mobile)
  box(b, 0, -1.23, 0, 595, 0.42, 525, 0x776346, SOIL)
  for (let s of [-1, 1]) {
    box(b, 0, -0.526, 24 + 157 * s, 488, 1.05, 300, 0xd7b481, SOIL)
    for (let i = -48; i <= 48; i++) {
      box(b, i * 3, -0.67, 24 + s * 7, 2.98, 1.5, 0.46, tint(0x968473, rand(0.82, 1.2)), 0)
      box(b, i * 3, 0.127, 24 + s * 7, 3, 0.176, 0.66, 0xbbab94, 0)
    }
  }
  box(b, 0, -0.7, 24, 312, 0.14, 15, 0x378880, WATER)
  add(b)
  for (const x of bridges) {
    bridge(b, x)
    distantFacade(add(b), mobile ? 43 : 79)
  }
  seedGeometry(211)
  tower(b, collide)
  // Cull the tower and the gate independently when looking across the village.
  distantFacade(add(b), mobile ? 85 : 145)
  doorway(solids, 0, -55, 0, 22.3, 'office', 'Bureau du Hokage')
  gatehouse(b, collide, hip, solids)
  distantFacade(add(b), mobile ? 80 : 135)
  seedGeometry(1562)
  lookout(b, collide, add)
  distantFacade(add(b), mobile ? 75 : 125)
  // Walls, distant districts and treeline
  for (let s of [-1, 1])
    for (let i = -9; i <= 9; i++) {
      for (let [x, z, r] of [
        [s * 149, i * 16, PI / 2],
        [i * 16, 145, 0],
      ]) {
        if (r === 0 && (s === -1 || abs(x) < 17)) continue
        if (r !== 0 && z === 0) continue
        // One independently destructible span per rendered wall module.
        const wall = collide(x, z, 8.05, 2.1, 11.84)
        Object.assign(wall, { a: r, cover: 14.25, pad: 0.8 })
        for (let j = -1; j <= 1; j++) {
          const post = collide(x + j * 5.3 * cos(r), z - j * 5.3 * sin(r), 0.36, 2.44, 11.92)
          Object.assign(post, { a: r, detail: true })
        }
        b.place(x, 0, z, r, () => {
          if (r === 0 && abs(x) < 75) outerWall(b, 16)
          box(b, 0, 5.9, 0, 16.1, 11.88, 4.2, 0xbc9774, 0)
          const roofStart = b.idx.length
          box(b, 0, 11.8, 0, 16.1, 0.71, 5.22, red)
          hip(b, 15.2, 4.4, 12.4, 1.28, slate, false)
          solids.push(roofContact(b, roofStart))
          for (let i = -1; i <= 1; i++) box(b, i * 5.3, 5.92, 0, 0.72, 12, 4.87, 0x8c412e)
        })
        const block = views.section('wall/' + s + '/' + r + '/' + Math.floor(i / 4))
        const far = block.batch
        far.place(x, 0, z, r, () => {
          box(far, 0, 5.9, 0, 16.1, 11.88, 4.2, 0xbc9774, 0)
          box(far, 0, 11.8, 0, 16.1, 0.71, 5.22, red)
          box(far, 0, 12.62, 0, 16, 1, 5.4, slate)
        })
        b.skyline = far
        for (let j = 0; j < 5; j++)
          grove(
            b,
            x + (r === 0 ? rand(-9, 9) + (x < 0 ? -8 : 0) : s * rand(6, 23)),
            0,
            z + (r === 0 ? rand(6, 22) : rand(-9, 9)),
            rand(6, 13) * (r === 0 && x < 0 && x > -64 ? 0.54 : 1),
            false,
            false,
          )
        block.streets.push(add(b))
        b.skyline = null
      }
    }
  const districtSeed = 257
  const dye = province('konoha')
  // Every parcel has an independent seed. Record roofs, doors, smoke and
  // collision volumes once. Later passes only rebuild the visible meshes.
  function buildLot(col, row, replay) {
    seedGeometry(districtSeed ^ Math.imul((row + 10) * 37 + col, 0x9e3779b9))
    let x = col * 16 + (col < 0 ? 6.7 : -6.7),
      z = row * 16 + 8
    if (col === 0 || row === 1 || (abs(x) < 23 && z < -28 && z > -85)) return
    if (abs(x) < 19 && abs(z - 71) < 10) return
    if (abs(x) < 17 && z > 116) return
    let central = abs(x) < 53 && z <= 72 && z >= -44
    const ramen = col === -1 && row === 0
    if (abs(x + 56) < 13 && abs(z + 27) < 17) return
    const block = replay || views.district(col, row)
    const b = new Batch(true)
    if (!replay) {
      b.skyline = block.batch
      b.layoutOnly = stream
      if (stream) block.lots.push({ col, row })
    }
    if (!ramen && (rand() < 0.072 || (abs(x) > 90 && rand() < 0.119))) {
      for (let i = 0; i < 3; i++)
        grove(b, x + rand(-6, 6), 0, z + rand(-6, 6), rand(3.2, 6.27), rand() < 0.31, central && !mobile)
      if (!stream || replay) block.streets.push(add(b))
      return
    }
    x += rand(-0.86, 0.86)
    z += rand(-1.6, 1.6)
    let floors = Math.floor(rand(2, central ? 4.7 : 5.8))
    if (abs(x) < 18) floors = rand() < 0.33 ? 3 : 2
    if (ramen) floors = 2
    let h = floors * rand(3.27, 3.69),
      w = rand(8.9, 12.27),
      d = rand(8.31, 11.52)
    let colr = pick(plaster),
      tiles = pick(roofs),
      round = abs(x) < 14 ? row === 2 || row === -2 : rand() < 0.42
    if (row === 0 && col === 1) tiles = 0x5c7067
    if (row === -1 && col === 2) tiles = 0xa34129
    let angle = abs(x) < 16 ? (-Math.sign(x) * PI) / 2 : pick([0, PI / 2, PI, -PI / 2])
    let flip = abs(sin(angle)) > 0.5
    let r = (w + d) * 0.266,
      high = rand(1.58, 2.98)
    let sx = round ? r : (flip ? d : w) * 0.5,
      sz = round ? r : (flip ? w : d) * 0.5
    if (abs(x) < 14) {
      x = Math.sign(x) * 10.06
      if (!round) d = Math.min(10.73, d)
      if (ramen) {
        d = 10.4
        w = 10.32
        z = 8.14
      }
      sx = round ? r : d * 0.5
      sz = round ? r : w * 0.5
    }
    let house
    if (!replay) {
      houses.push({ x, z, sx, sz, round, tiles })
      skylineHouse(block.batch, x, z, angle, w, d, h, floors, round ? r : 0, high, colr, tiles)
      if (ramen) collide(x + sx + 1.154, z, 0.736, 2.922, 1.247)
      house = collide(x, z, sx + 0.345, sz + 0.345, h + (round ? 1.15 : 0), round)
    }
    const trim = central || abs(x) < 15 || (round && abs(x) < 66 && abs(z) < 73) ? new Batch(true) : null
    if (trim) trim.layoutOnly = b.layoutOnly
    b.place(x, 0, z, angle, () => {
      const plan = lot(b, w, d, h)
      if (round) {
        drums(b, r, h, colr, tiles, trim, plan)
        if (!replay) doorway(solids, x, z, angle, r + 0.88)
        roundStoreys(b, r, h, Math.round(r * 4.68), colr, tiles, dye, plan, 'konoha', central)
      } else {
        box(b, 0, h * 0.5, 0, w, h, d, colr, 0)
        box(b, 0, 0.31, 0, w + 0.12, 0.62, d + 0.12, 0x8b7161, 0)
        for (let i = 0; i < 4; i++) {
          let f = i % 2
          b.place(0, 0, 0, (i * PI) / 2, () =>
            b.place(0, 0, (f ? w : d) * 0.5, 0, () => {
              const word = facade(b, f ? d : w, h, floors, !i, ramen ? 2 : null, central || (!i && abs(x) < 75), trim)
              if (!replay && !i) doorway(solids, x, z, angle, d / 2 + (ramen ? 2 : 0.9), word, ramen ? 'Ramen Ichiraku' : undefined)
            }),
          )
        }
        if (!ramen) storeys(b, w / 2, d / 2, h, floors, colr, tiles, dye, plan, 'konoha')
        b.layoutOnly = false
        const roofStart = b.idx.length
        hip(b, w, d, h, high, tiles, central, plan, ramen ? null : dye)
        if (!replay) {
          const profile = roofContact(b, roofStart)
          b.layoutOnly = stream
          house.cover = profile.h + 0.32
          solids.push(profile)
        }
      }
      if (round && rand() < 0.3 && abs(x) > 17) {
        let rad = r * rand(0.423, 0.654),
          baseY = h + 1.12
        upperRoom(b, 0, baseY, 0, rad, colr, tiles)
        if (!replay) collide(x, z, rad + 0.211, rad + 0.211, baseY + 3.43, true)
      } else if (rand() < 0.417) {
        let ox = w * 0.21,
          H = rand(1.72, 3.46),
          r = rand(0.8, 1.59)
        if (!replay) collide(
          x + cos(angle) * ox,
          z - sin(angle) * ox,
          r,
          r,
          h + (round ? 0.97 : high - 0.33) + H + 1.1,
          true,
        )
        tank(
          b,
          ox,
          h + (round ? 0.97 : high - 0.33),
          0,
          r,
          H,
          pick([0x975032, 0x837666, 0x65736f, 0xb5492a]),
        )
      }
      for (let j = 0; j < 2; j++) {
        let X = -w * 0.286 + j * 0.61,
          Z = -d * 0.19,
          Y = h + rand(2, 4)
        if (!replay && !j && (col * col + row) % 3 === 0) stacks.push(V(X, Y, Z).applyMatrix4(b.matrix))
        pipe(b, X, h, Z, 0.215, Y - h, 0x797265)
        pipe(b, X, Y, Z, 0.283, 0.15)
      }
      if (rand() < 0.4) {
        let H = rand(4.62, 7.94)
        pipe(b, 0, h, 0, 0.053, H)
        for (let i = 0; i < 3; i++) box(b, 0, h + H - i * 0.5, 0, 1.81, 0.046, 0.048, iron)
      }
      if (round || rand() < 0.57) {
        for (let j = 0; j < 2; j++) {
          let X = round ? r + 0.36 + j * 0.77 : w * 0.5 + 0.34 + j * 0.63,
            Y = h * (0.68 + j * 0.116)
          b.pipe(
            [V(X, 0, 0.42), V(X, Y - 0.41, 0.42), V(X - 0.33, Y, 0.42), V(X - 1.6, Y, 0.42)],
            0.304,
            0x8c6250,
            0,
            9,
          )
          for (let i = 0; i < Y - 1; i += 2.76) pipe(b, X, i, 0.42, 0.35, 0.167)
        }
      }
    })
    let tx = x + Math.sign(x) * (abs(x) < 14 ? rand(1.7, 3.25) : rand(-2.6, 2.6)),
      tz = z + (row === 2 ? 1 : -1) * min(7.43, sz + 1.43)
    if (rand() < (central ? 0.89 : 0.58)) grove(b, tx, 0, tz, rand(2.6, 5.97), rand() < 0.196, central && !mobile)
    if (stream && !replay) return
    const building = add(b)
    block.streets.push(building)
    distantFacade(building, mobile ? 52 : 105)
    if (trim && trim.p.length) {
      if (replay) {
        const mesh = add(trim)
        mesh.geometry.computeBoundingSphere()
        block.extras.push(mesh)
      } else add(trim, 33)
    }
  }
  for (let row = -7; row <= 7; row++)
    for (let col = -8; col <= 8; col++) buildLot(col, row, null)
  seedGeometry(14275)
  for (let s of [-1, 1]) {
    let h = 8.61
    const poleX = (i) => s * (i === 4 || i === 5 ? 8.76 : i === 3 || i === 6 ? 5.367 : 4.11)
    for (let i = -1; i <= 7; i++) {
      let x = poleX(i),
        z = i * 16 - 1
      pole(b, x, z, h, i)
      if (i < 7)
        for (let k = -1; k <= 1; k++) {
          b.pipe(
            array(13, (j) =>
              V(mix(x, poleX(i + 1), j / 12) + k, h - 0.23 - 1.31 * sin((j * PI) / 12), z + (j * 16) / 12),
            ),
            0.021,
            iron,
            0,
            4,
          )
        }
      if (i % 3 === 0 && s === 1) {
        b.pipe(
          array(15, (j) => V(x - (j * x) / 7, h - 0.23 - 1.41 * sin((j * PI) / 14), z)),
          0.033,
          iron,
        )
        for (let j = -3; j <= 3; j++)
          lantern(b, j * 1.04, h - 0.67 - 1.41 * cos(j * 0.39), z, 0.203, j % 2 ? 0xff4821 : 0xffb94d)
      }
    }
    add(b)
    for (let k = -11; k <= 11; k++) {
      let x = k * 11 + rand(-2, 2)
      if (bridges.every((X) => abs(X - x) > 6)) {
        const block = views.section('bank/' + s + '/' + Math.floor(k / 5))
        b.skyline = block.batch
        grove(b, x, 0, 24 + s * 9.15, rand(2.65, 4.9), rand() < 0.33, !mobile)
        block.streets.push(add(b))
        b.skyline = null
      }
    }
  }
  for (let i = -4; i <= 4; i++)
    for (let j = -3; j <= 4; j++) {
      for (let k = 0; k < 36; k++) {
        let x = i * 32 + rand(-16, 16),
          z = j * 32 + rand(-16, 16)
        if (abs(z - 24) < 7 || abs(x) < 3.7) continue
        for (let q = 0; q < 14; q++) {
          let p = V(x + rand(-0.44, 0.44), 0, z + rand(-0.44, 0.44))
          b.tri(
            p,
            p.clone().add(V(0.063, 0, 0.031)),
            p.clone().add(V(rand(-0.17, 0.17), rand(0.087, 0.38), rand(-0.12, 0.12))),
            pick([0x7d9137, 0x82853e, 0xaca448, 0x526530]),
            0,
          )
        }
      }
      for (let k = 0; k < 98; k++) {
        let x = i * 32 + rand(-16, 16),
          z = j * 32 + rand(-16, 16)
        if (abs(z - 24) > 7) {
          const w = rand(0.025, 0.121),
            h = rand(0.013, 0.052),
            d = rand(0.027, 0.124)
          b.lathe(
            x,
            0,
            z,
            [
              [-0.007, w, d],
              [h, 0.441 * w, 0.489 * d, 0.051 * w, -0.19 * d],
            ],
            pick([0x927453, 0xc89462, 0xbaa582]),
            0,
            5,
          )
        }
      }
      add(b, 52)
    }
  dojo(world, mat, collide, solids, mobile)
  for (let row = 0; row < 8; row++) {
    const block = views.section('forest/' + Math.floor(row / 2))
    b.skyline = block.batch
    for (let i = -9; i <= 9; i++) {
      let x = i * 7.5 + rand(-3.48, 3.48),
        z = 152 + row * 8 + rand(-3.5, 3.5)
      if (row < 5 && abs(x) < 9) continue
      // The western line is set farther back so the midday sun can reach
      // the approach to the village through the canopy.
      const verge = row < 5 ? (x < 0 ? -19 : 8.9) : 0
      const scale = x < 0 && x > -62 ? (row < 5 ? 0.43 : 0.33) : 1
      grove(b, x + verge, 0, z, rand(6, 14) * scale, false, row === 0 && !mobile)
    }
    block.streets.push(add(b))
  }
  b.skyline = null
  views.finish()
  forest(b, add, collide, solids)
  doorway(solids, 0, 185, PI, 3.3, 'garden', 'Sanctuaire du sentier')
  return { solids, houses, detail, stacks, views }
}
export function dojo(scene, mat, collide, solids, mobile = false) {
  const b = new Batch(mobile)
  for (let s of [-1, 1]) {
    const x = -56 + 5 * s
    cylinder(b, x, 0, -38, 0.47, 8.52, red, 0, 24)
    for (let y of [0, 0.62, 5.6, 7.36]) pipe(b, x, y, -38, 0.53, 0.27)
    collide(x, -38, 0.48, 0.48, 8.6, true)
    grove(b, x + 6 * s, 0, -39, 6.45, true)
  }
  const archStart = b.idx.length
  box(b, -56, 6.5, -38, 14.18, 0.52, 0.65, red)
  box(b, -56, 8.13, -38, 16.3, 0.57, 1.14, red)
  box(b, -56, 7.18, -37.83, 0.81, 2.1, 0.94, red)
  b.pipe(
    array(25, (i) => V(-56 + (i - 12) * 0.699, 8.51 + 0.91 * ((i - 12) / 12) ** 4, -38)),
    0.43,
    iron,
    0,
    8,
  )
  box(b, -56, 7.17, -37.33, 1.01, 1.95, 0.161, iron)
  sign(b, -56, 7.17, -37.239, 0.88, 1.88, 15)
  solids?.push(roofContact(b, archStart))
  for (let i = 0; i < 5; i++) {
    const x = -56 + (i - 2) * 3.76,
      z = -30 - 2.27 * sin(i * 1.21)
    cylinder(b, x, 0, z, 0.173, 2.57, beam, WOOD)
    cylinder(b, x, 0, z, 0.44, 0.47, 0x766457)
  }
  b.mesh(scene, mat)
}
export function targets(parent, mat) {
  const b = new Batch()
  return array(5, (i) => {
    let x = -56 + (i - 2) * 3.76,
      z = -30 - 2.27 * sin(i * 1.21)
    b.place(0, 0, 0, [PI * 0.5, 0, 0], () => {
      for (let j = 0; j < 5; j++)
        cylinder(b, 0, j * 0.029, 0, 0.977 - 0.186 * j, 0.038, j === 0 ? beam : j % 2 ? cream : red, 0, 32)
    })
    let mesh = b.mesh(parent, mat)
    mesh.position.set(x, 1.78, z + 0.17)
    return mesh
  })
}

// A small wayside shrine on the trail outside the southern gate.
function forest(b, add, collide, solids) {
  for (let side of [-1, 1]) {
    for (let i = 0; i < 11; i++) {
      let x = side * rand(5.3, 9.21),
        z = 147 + 4.41 * i
      b.ball(
        x,
        0.08,
        z,
        rand(0.73, 1.92),
        rand(0.43, 1.43),
        rand(0.56, 1.63),
        pick([0x576545, 0x646357, 0x85905c]),
        0,
        10,
        (p, a) => (p.y += 0.087 * sin(a * 4.6)),
      )
      if (i % 2 === 0) {
        let X = side * 4.2
        b.lathe(
          X,
          0,
          z,
          [
            [0, 0.44],
            [0.21, 0.42],
            [0.4, 0.221],
            [0.94, 0.163],
            [1.07, 0.42],
            [1.21, 0.43],
          ],
          0x787263,
          0,
          8,
        )
        cylinder(b, X, 1.22, z, 0.273, 0.4, 0xff9831, LIGHT, 8)
        for (let k = 0; k < 4; k++)
          box(
            b,
            X + 0.248 * cos((k * PI) / 2),
            1.416,
            z + 0.248 * sin((k * PI) / 2),
            0.083,
            0.45,
            0.083,
            0x464338,
          )
        b.lathe(
          X,
          1.62,
          z,
          [
            [0, 0.63],
            [0.075, 0.59],
            [0.28, 0.29],
            [0.32, 0.19],
            [0.48, 0.08],
          ],
          0x4f5650,
          0,
          8,
        )
      }
    }
    for (let i = 0; i < 32; i++) {
      let x = side * rand(9.7, 18.9) - (side < 0 ? 5.2 : 0),
        z = rand(145, 188),
        h = rand(4, 11)
      cylinder(b, x, 0, z, 0.092, h, 0x74843a, 6, 8)
      for (let j = 0; j < h; j += 0.91) cylinder(b, x, j, z, 0.105, 0.067, 0x474e2e, 0, 8)
      for (let j = 0; j < 20; j++)
        spray(
          b,
          V(x + rand(-0.64, 0.64), h + rand(-0.69, 0.55), z + rand(-0.83, 0.83)),
          V(rand(-1, 1), rand(-0.3, 1), rand(-1, 1)).normalize(),
          rand(0.72, 1.23),
          pick([0x578432, 0x406436, 0x697f32]),
        )
    }
    grove(b, side * 6.8, 0, 182, side < 0 ? 3.68 : 5.69, true)
    add(b)
  }
  for (let i = 0; i < 72; i++) {
    let z = 144 + i * 0.63
    for (let k = -2; k <= 2; k++) {
      const u = rand(),
        v = rand()
      const worn = min(1, i / 9, (71 - i) / 10)
      const radius = mix(0.97, (0.18 + 0.68 * u) * (k ? 1 : 0.64), worn)
      const x = k * (0.967 + worn * 0.29) + (v - 0.5) * (0.08 + 0.59 * worn)
      const y = 0.024 + 0.022 * u
      if (v > worn * (k ? 0.63 : 0.78)) {
        b.place(x, y, z, worn * (u - 0.5) * 0.91, () => {
          b.box(
            0,
            -0.05,
            0,
            radius,
            0.108,
            mix(0.613, 0.42 * radius, worn),
            tint(0xa58c69, 0.88 + v * 0.21),
            0.032,
          )
        })
      } else {
        b.lathe(
          x,
          0,
          z,
          [
            [-0.019, 0.049 + u * 0.092, 0.106],
            [y, 0.045 + u * 0.045, 0.043],
          ],
          tint(0xb59c70, 0.86 + u * 0.29),
          0,
          6,
        )
      }
    }
  }
  b.place(0, 0, 185, PI, () => {
    box(b, 0, 0.33, 0, 6.45, 0.66, 4.7, 0x837765, 0)
    box(b, 0, 2.1, 0, 5.16, 3.04, 3.87, red)
    for (let s of [-1, 1]) {
      cylinder(b, s * 2.7, 0.45, 2.07, 0.212, 3.43, red, 0, 12)
      cylinder(b, s * 2.7, 0.52, 2.07, 0.26, 0.3, iron)
      lantern(b, s * 1.94, 2.76, 2.31, 0.31)
      box(b, s * 0.67, 1.963, 2, 1.3, 2.63, 0.19, beam)
      for (let k = 0; k < 6; k++) box(b, s * (0.092 + 0.22 * k), 2.07, 2.12, 0.096, 2.43, 0.108, 0x412921)
    }
    for (let j = 0; j < 4; j++) box(b, 0, 0.09 + j * 0.154, 3.24 - j * 0.39, 4.41, 0.2, 0.52, 0x998474, 0)
    const roofStart = b.idx.length
    hip(b, 6.26, 5.24, 3.72, 2.2, 0x34565c, true)
    solids.push(roofContact(b, roofStart))
    for (let i = -5; i <= 5; i++) cylinder(b, i * 0.577, 3.41, 2.43, 0.068, 0.29, 0xb0884a)
    b.pipe(
      array(19, (i) => V((i - 9) * 0.3, 3.52 - 0.38 * sin((i * PI) / 18), 2.48)),
      0.067,
      0xbc914e,
      WOOD,
      8,
    )
    for (let i = -2; i <= 2; i++) {
      let x = i * 0.71,
        y = 3.12 + 0.043 * i * i
      for (let k = 0; k < 4; k++)
        box(b, x - 0.092 * (k % 2), y - k * 0.13, 2.49, 0.136, 0.185, 0.022, 0xf7eed4, CLOTH)
    }
    box(b, 0, 0.893, 2.67, 1.69, 0.51, 0.73, beam)
    for (let k = -4; k <= 4; k++) box(b, k * 0.18, 1.18, 2.67, 0.119, 0.08, 0.723, 0x925c40)
    cylinder(b, 0, 1.28, 2.69, 0.034, 1.84, 0xcb9443)
  })
  Object.assign(collide(0, 185, 2.7, 2.24, 3.62), { cover: 6.48, pad: 1.26 })
  add(b)
}
