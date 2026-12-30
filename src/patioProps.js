import { V, rand, tint, cos, sin, array, PI, TAU, WOOD, METAL, CLOTH, LEAF } from './geo.js'
import { quad, sign } from './ink.js'
import { GLAZE, SKIN, bolt, dried, paperLamp, teapot, tub, vary, vessel } from './stallWares.js'
import { basket, firewood, flower, kitchenGarden, teaBench, timber, turned, wellhead } from './yardScenes.js'

const sides = [-1, 1],
  flax = 0xffe6b6,
  brass = 0xe1a24a,
  steel = 0x32353a,
  straw = 0xcf9f52,
  wind = 25,
  thatch = 27
// The gardens and lamps of a town are drawn from one stream after these
// lots, so each scene spends a fixed number of draws whatever it contains.
const draws = [7, 0, 40, 0]

// Front is local +Z. Even loose clothes, sprigs and the handles of the cart
// fit inside the footprint of a narrow, 4.7 by 2.45 metre merchant's lot.
export function props(b, site, dye, index) {
  const { accent, trim, tile, trade } = dye
  const share = array(draws[index] || 0, () => rand())
  const frost = site.style === 'iron' || site.style === 'snow'
  const dry = ['desert', 'ruins', 'stone'].includes(site.style)
  const port = site.style === 'port'
  const cedar = frost ? 0xa67449 : tint(trim, 1.71),
    cane = dry ? 0xcf9552 : frost ? 0x996340 : 0xbd8349
  const ink = tint(trim, 0.72),
    clay = dry ? 0xd0794c : port ? 0x648995 : 0xa64e31,
    green = dry ? 0x93a356 : frost ? 0x478270 : 0x739c49,
    rock = dry ? 0xb98a5e : frost ? 0x8d949a : 0x958b7c
  const box = (x, y, z, w, h, d, c = trim, m = WOOD, bevel = 0) => b.box(x, y, z, w, h, d, c, bevel, m)
  const bar = (p, q, r, c = trim, m = WOOD, n = 6) => b.pipe([p, q], r, c, m, n)
  const scene = [laundry, handcart, florist, workshop, firewood, wellhead, kitchenGarden, teaBench][index]
  scene(b, { box, cedar, trim, accent, tile, green, rock, steel })

  function laundry() {
    for (const s of sides) {
      const x = 2.14 * s
      b.lathe(
        x,
        0,
        -0.17,
        [
          [0, 0.2],
          [0.13, 0.19],
          [0.22, 0.12],
        ],
        0x79736a,
        0,
        10,
      )
      b.lathe(
        x,
        0.18,
        -0.17,
        [
          [0, 0.08],
          [2.38, 0.06],
          [2.4, 0.078],
          [2.47, 0.078],
          [2.58, 0.02],
        ],
        (_, j) => (j > 1 ? ink : cedar),
        WOOD,
        9,
      )
      bar(V(x, 1.02, -0.17), V(x, 0.02, 0.5), 0.042, trim)
      b.lathe(
        x,
        0.9,
        -0.165,
        [
          [0, 0.088],
          [0.1, 0.088],
        ],
        straw,
        CLOTH,
        8,
      )
    }
    const cord = (x) => V(x, 2.351 + 0.047 * x * x, -0.17 + 0.115 * cos(x * 0.735))
    b.pipe(
      array(13, (i) => cord((i - 6) * 0.357)),
      0.018,
      ink,
      wind,
      4,
    )
    // One deformation carries the fabric, its hems, facings and pegs, so a
    // gust never separates them.
    const hung =
      (x, w, h, phase) =>
      (u, v, lift = 0) => {
        const p = cord(x + u * w)
        p.y -= h * v + 0.03 * v * sin(9 * u + phase)
        p.x += 0.05 * v * v
        p.z += 0.18 * v * v + (0.03 + 0.065 * v) * sin(11 * u + 1.4 * v + phase) + lift
        return p
      }
    const sheet = (pt, us, vs, c) =>
      b.skin(
        vs.map((v) => us.map((u) => pt(u, v))),
        c,
        wind,
        true,
        false,
      )
    const span = (a, z, n) => array(n, (i) => a + ((z - a) * i) / (n - 1))
    const peg = (pt, u) => {
      const p = pt(u, 0)
      bar(V(p.x, p.y - 0.075, p.z), V(p.x, p.y + 0.06, p.z), 0.027, cane, WOOD, 4)
    }
    function jacket(x, w, h, c, lining, phase) {
      const pt = hung(x, w, h, phase)
      sheet(pt, span(-0.26, 0.26, 7), [0, 0.3, 0.6, 0.86], c)
      sheet(pt, span(-0.26, 0.26, 7), [0.86, 0.95], lining)
      sheet(pt, span(-0.26, 0.26, 7), [0.95, 1], tint(c, 0.8))
      for (const s of sides) {
        // Square sleeves droop from the shoulder and show their lining.
        const arm = (u, v) => {
          const p = pt(s * u, v)
          p.y -= 0.35 * (u - 0.26) ** 2 * w
          return p
        }
        sheet(arm, [0.26, 0.36, 0.46], [0, 0.18, 0.4], tint(c, 0.94))
        sheet(arm, [0.46, 0.5], [0, 0.18, 0.4], lining)
        b.face(
          pt(s * 0.05, -0.01, 0.018),
          pt(s * 0.12, -0.01, 0.018),
          pt(s * 0.01, 0.46, 0.03),
          pt(-s * 0.05, 0.46, 0.03),
          lining,
          wind,
        )
        peg(pt, s * 0.4)
      }
      b.tri(pt(-0.07, 0, 0.012), pt(0.07, 0, 0.012), pt(0, 0.2, 0.016), tint(c, 0.45), wind)
    }
    jacket(-1.49, 1.05, 1.16, accent, flax, share[0] * 5)
    jacket(0.12, 1.04, 1.3, port ? 0x3e798f : 0x344659, flax, share[3] * 5)
    // Working trousers: a waistband and two legs swinging apart.
    const legs = hung(-0.68, 0.62, 0.98 + 0.16 * share[1], share[2] * 5)
    sheet(legs, span(-0.36, 0.36, 5), [0, 0.09], 0x5f6e7d)
    for (const s of sides) {
      const leg = (u, v) => legs(s * (0.012 + u * (0.4 - 0.08 * v) + 0.07 * v), v)
      sheet(leg, [0, 0.34, 0.68, 1], [0.09, 0.4, 0.74, 0.92], tint(0x8796a0, s > 0 ? 1 : 0.92))
      sheet(leg, [0, 0.34, 0.68, 1], [0.92, 1], 0x5f6e7d)
    }
    peg(legs, -0.3)
    peg(legs, 0.3)
    const towel = hung(0.94, 0.36, 0.8, share[4] * 5)
    for (const [a, z, c] of [
      [0, 0.62, 0xe9ad72],
      [0.62, 0.7, flax],
      [0.7, 0.76, 0xb0562f],
      [0.76, 0.84, flax],
      [0.84, 1, 0xe9ad72],
    ])
      sheet(towel, span(-0.5, 0.5, 5), [a, z], c)
    const linen = hung(1.62, 0.72, 1.02 + 0.22 * share[5], share[6] * 5)
    sheet(linen, span(-0.5, 0.5, 9), [0, 0.45, 0.85], 0xf6ecd6)
    sheet(linen, span(-0.5, 0.5, 9), [0.85, 0.91], tile)
    sheet(linen, span(-0.5, 0.5, 9), [0.91, 1], 0xf6ecd6)
    for (const pt of [towel, linen]) for (const s of sides) peg(pt, s * 0.42)
    // Suds, a ribbed washboard and one garment still soaking in the tub.
    tub(b, -1.5, 0, 0.42, 0.5, 0.44, cane, 0xcfe3e6, 13)
    for (let i = 0; i < 4; i++)
      b.ball(
        -1.5 + 0.27 * sin(i * 2.4),
        0.4,
        0.42 + 0.26 * cos(i * 2.4),
        0.13 + 0.03 * vary(i),
        0.075,
        0.12,
        0xf4fbfd,
        SKIN,
        6,
      )
    b.place(-1.34, 0.56, 0.4, [-0.42, 0.5, 0], () => {
      box(0, 0, 0, 0.32, 0.6, 0.035, cedar)
      for (let i = 0; i < 4; i++) box(0, -0.18 + i * 0.105, 0.022, 0.25, 0.04, 0.02, tint(cedar, 1.35))
    })
    const rag = [
      [-0.12, 0.4],
      [0.2, 0.52],
      [0.47, 0.49],
      [0.53, 0.36],
      [0.54, 0.16],
    ]
    b.skin(
      rag.map(([d, y]) =>
        array(5, (i) => V(-1.72 + 0.08 * (i - 2), y + 0.02 * sin(i * 2.7), 0.42 + d + 0.018 * sin(i * 2.3))),
      ),
      0x588098,
      CLOTH,
      true,
      false,
    )
    tub(b, -0.56, 0, 0.6, 0.26, 0.34, cedar, 0x4b8291, 10)
    b.pipe(
      array(7, (i) => V(-0.56 - 0.25 * cos((i * PI) / 6), 0.32 + 0.24 * sin((i * PI) / 6), 0.6)),
      0.018,
      cane,
      WOOD,
      4,
    )
    basket(b, 1.42, 0, 0.42, 0.42, 0.42, 0xb98645, 12)
    for (let i = 0; i < 3; i++)
      b.place(1.42, 0.38 + 0.085 * i, 0.42, 0.12 * sin(i * 4), () =>
        box(0, 0, 0, 0.52, 0.085, 0.4, [tile, flax, accent, 0xf6ecd6][i], CLOTH, 0.03),
      )
  }

  function handcart() {
    const axle = -0.621,
      R = 0.659
    b.pipe([V(axle, R, -1.08), V(axle, R, 1.08)], 0.05, steel, METAL, 8)
    for (const s of sides)
      b.place(axle, R, s * 0.95, [(s * PI) / 2, 0, 0], () => {
        // Felloes, an iron tyre and tapered spokes let into a turned hub.
        const felloe = [
          [-0.05, R - 0.12],
          [-0.065, R - 0.02],
          [0.065, R - 0.02],
          [0.05, R - 0.12],
          [-0.05, R - 0.12],
        ]
        turned(b, 0, 0, 0, felloe, (i) => (i % 4 ? cane : tint(cane, 0.7)), WOOD, 18)
        turned(
          b,
          0,
          0,
          0,
          [
            [-0.055, R - 0.012],
            [0.055, R - 0.012],
          ],
          steel,
          METAL,
          18,
        )
        for (let i = 0; i < 10; i++) {
          const a = (i * TAU) / 10
          b.pipe(
            [V(0.1 * sin(a), 0, 0.1 * cos(a)), V((R - 0.1) * sin(a), 0, (R - 0.1) * cos(a))],
            [0.048, 0.032],
            cedar,
            WOOD,
            4,
          )
        }
        b.lathe(
          0,
          0,
          0,
          [
            [-0.12, 0.1],
            [0, 0.14],
            [0.09, 0.115],
            [0.1, 0.125],
            [0.15, 0.09],
          ],
          (_, j) => (j > 2 ? steel : trim),
          WOOD,
          9,
        )
      })
    for (const s of sides) {
      b.pipe(
        [V(-2.1, 0.72, s * 0.56), V(0.8, 0.79, s * 0.54), V(1.75, 0.86, s * 0.52), V(2.27, 0.92, s * 0.5)],
        [0.065, 0.065, 0.05, 0.043],
        cedar,
        WOOD,
        7,
      )
      box(0.72, 0.38, s * 0.55, 0.085, 0.8, 0.1, trim)
      for (let j = 0; j < 2; j++)
        box(-0.675, 0.985 + j * 0.2, s * 0.76, 2.8, 0.15, 0.05, tint(j ? cedar : cane, 0.94 + 0.1 * j))
      for (const x of [-1.92, -0.68, 0.58]) box(x, 1.04, s * 0.81, 0.09, 0.62, 0.07, trim)
    }
    b.pipe([V(2.12, 0.905, -0.6), V(2.12, 0.905, 0.6)], 0.036, trim, WOOD, 8)
    for (let i = 0; i < 4; i++)
      box(-0.673, 0.86, -0.57 + i * 0.38, 2.83, 0.06, 0.36, tint(trim, 1.1 + 0.3 * vary(i)))
    for (const s of sides) box(-0.673 + s * 1.37, 1.04, 0, 0.06, 0.32, 1.46, cedar)
    // Rice bales: plaited ends, two ropes and a wrap of loose straw.
    const bale = (x, y, z, l, r) =>
      b.place(x, y, z, [PI / 2, 0, 0], () =>
        b.lathe(
          0,
          0,
          0,
          [
            [-0.5, 0.24],
            [-0.47, 0.78],
            [-0.38, 1],
            [-0.27, 0.99],
            [-0.25, 0.9],
            [-0.23, 0.99],
            [0.23, 0.99],
            [0.25, 0.9],
            [0.27, 0.99],
            [0.38, 1],
            [0.47, 0.78],
            [0.5, 0.24],
          ].map(([h, k]) => [h * l, k * r]),
          (i, j) => (j === 4 || j === 7 ? 0x5f4022 : tint(0xd6ae62, j % 11 ? 0.8 + 0.4 * vary(i, 3) : 0.5)),
          thatch,
          9,
        ),
      )
    bale(-1.62, 1.2, 0, 1.36, 0.31)
    bale(-0.99, 1.2, 0.01, 1.36, 0.31)
    bale(-1.3, 1.6, 0, 1.3, 0.3)
    // A cooper's cask rides in front, lidded and tied down.
    tub(b, -0.02, 0.89, -0.26, 0.38, 0.74, port ? tile : cane, 0xc99a5c, 12)
    b.lathe(
      -0.02,
      1.56,
      -0.26,
      [
        [0, 0.33],
        [0.05, 0.33],
      ],
      tint(cane, 1.2),
      WOOD,
      12,
    )
    box(-0.02, 1.63, -0.26, 0.6, 0.05, 0.09, trim)
    for (let i = 0; i < 2; i++)
      box(0.12, 1.0 + i * 0.2, 0.44, 0.62 - 0.1 * i, 0.19, 0.46 - 0.05 * i, i ? flax : accent, CLOTH, 0.07)
    for (const s of sides)
      b.pipe(
        [V(-1.9, 1.34, s * 0.79), V(-1.31, 1.9, s * 0.36), V(-0.7, 1.34, s * 0.79)],
        0.02,
        flax,
        CLOTH,
        4,
      )
  }

  // A pair of braces and a deep timber sill, open to the rear.
  function bay(high, tilt) {
    for (const s of sides) {
      box(s * 1.942, 1.356, -0.684, 0.145, 2.712, 0.145, trim, WOOD, 0.02)
      box(s * 1.942, 0.06, -0.684, 0.24, 0.16, 0.24, 0x79736a, 0)
      timber(b, V(s * 1.942, high + tilt, -1.0), V(s * 1.942, high - tilt, 0.84), 0.1, 0.12, cedar)
      timber(b, V(s * 1.942, 1.74, -0.64), V(s * 1.942, high - 0.08, 0.56), 0.075, 0.075, cedar)
    }
  }

  function florist() {
    bay(2.4, 0.16)
    box(0, 2.24, 0.78, 4.46, 0.09, 0.09, trim)
    box(0, 2.57, -0.9, 4.48, 0.11, 0.12, trim)
    for (let j = 0; j < 9; j++) {
      const c = j % 2 ? flax : accent
      const roof = (u, t) =>
        V(
          (j + u - 4.5) * 0.493,
          2.831 - 0.42 * t - 0.12 * sin(t * PI) - 0.05 * sin(u * PI) - 0.05 * cos(((j + u) / 9 - 0.5) * PI),
          -1.11 + t * 2.0,
        )
      b.skin(
        array(4, (i) => array(3, (k) => roof(k / 2, i / 3))),
        c,
        CLOTH,
        true,
        false,
      )
      const hem = (d) =>
        array(5, (k) =>
          roof(k / 4, 1).add(
            V(0, -d * (0.13 + 0.15 * sin((k * PI) / 4) ** 0.6), d * 0.05 * sin((k * PI) / 4)),
          ),
        )
      b.skin([hem(0), hem(0.85)], c, CLOTH, true, false)
      b.skin([hem(0.85), hem(1)], c === flax ? accent : flax, CLOTH, true, false)
    }
    // Three deep steps bring every pot into the light.
    for (let i = 0; i < 3; i++) {
      box(0, 0.98 - i * 0.3, -0.36 + i * 0.4, 3.62 - 0.14 * i, 0.07, 0.36, tint(cedar, 0.94 + 0.08 * i))
      for (const s of sides)
        box(s * (1.72 - 0.07 * i), 0.47 - i * 0.15, -0.36 + i * 0.4, 0.09, 0.95 - i * 0.3, 0.3, trim)
    }
    let used = 0
    const next = (a, z) => a + (z - a) * share[used++ % share.length]
    const leaf = (x, y, z, w, h, a, c, petals) => {
      const u = V(w * cos(a), 0, -w * sin(a)),
        up = V(0.24 * h * sin(a), h, 0.24 * h * cos(a)),
        p = V(x, y, z)
      const corners = [p.clone().sub(u), p.clone().add(u), p.clone().add(u).add(up), p.clone().sub(u).add(up)]
      quad(b, corners, V(0.3 * sin(a), 0.8, 0.4), c, LEAF, 0.002, petals ? 0.502 : 0.002, 0.491)
    }
    // [petals, heart, heads, petals per head, head size, height over the pot]
    const species = [
      [0xffb91c, 0x5f3418, 3, 10, 0.72, 2.1],
      [0x7a86f2, 0xb98bea],
      [0xfbf6ea, 0xf2b42c, 7, 8, 0.44, 1.5],
      [0xe9392c, 0xffd25a, 6, 6, 0.46, 1.42],
      [0xf47fae, 0xffe39a, 6, 6, 0.46, 1.46],
    ]
    function pot(x, y, z, r, kind, glaze) {
      const h = r * 0.98
      b.lathe(
        x,
        y,
        z,
        [
          [0, r * 0.54],
          [h * 0.76, r * 0.74],
          [h * 0.77, r * 0.84],
          [h, r * 0.86],
          [h * 0.9, r * 0.66],
        ],
        (_, j) => (j > 3 ? 0x3d2a1e : j > 1 ? tint(glaze, 1.16) : glaze),
        GLAZE,
        9,
      )
      const top = y + h * 0.9
      for (let i = 0; i < 4; i++)
        leaf(x, top - 0.05, z, r, r * next(1.15, 1.5), i * 1.57, tint(green, next(0.8, 1.2)), false)
      const [petal, core, heads, n, size, high] = species[kind]
      if (kind === 1) {
        // Hydrangeas are round heads of small florets.
        for (let i = 0; i < 6; i++)
          for (let j = 0; j < 2; j++)
            leaf(
              x + r * 0.7 * sin(i * 1.26) * (i ? 1 : 0),
              top + r * (i ? 0.5 : 0.95),
              z + (i ? r * 0.6 * cos(i * 1.26) : 0) + 0.04,
              r * 0.56,
              r * 0.95,
              j * 1.57 + i,
              tint(i % 2 ? petal : core, next(1.05, 1.35)),
              true,
            )
        return
      }
      for (let i = 0; i < heads; i++) {
        const a = i * 2.4 + x * 3,
          q = heads > 3 ? (i ? 0.78 : 0.1) : 0.56
        const p = V(x + r * q * sin(a), top + r * (high - (i % 3) * 0.24), z + r * 0.72 * q * cos(a) + 0.08)
        if (kind === 0) b.pipe([V(x, top, z), p], 0.014, tint(green, 0.8), SKIN, 3)
        flower(b, p, r * size, 0.85 + 0.3 * cos(a), -0.5 * q * sin(a), petal, core, n)
      }
    }
    for (const [x, kind, glaze] of [
      [-1.3, 0, clay],
      [-0.44, 2, tile],
      [0.44, 0, tint(clay, 0.8)],
      [1.3, 4, tile],
    ])
      pot(x, 1.015, -0.36, 0.3, kind, glaze)
    for (const [x, kind, glaze] of [
      [-0.9, 3, tile],
      [0.02, 1, clay],
      [0.92, 3, flax],
    ])
      pot(x, 0.715, 0.04, 0.3, kind, glaze)
    pot(-1.88, 0, 0.5, 0.35, 4, tile)
    pot(1.84, 0, 0.5, 0.36, 1, clay)
    box(0, 0.24, 0.62, 1.0, 0.44, 0.05, trim)
    box(0, 0.24, 0.65, 0.9, 0.36, 0.02, flax)
    sign(b, 0, 0.24, 0.665, 0.34, 0.33, 16)
  }

  // Lamps flanking a boarded shop front with a workbench and an open shelf.
  // The goods follow the trade of the town.
  function workshop() {
    bay(2.56, 0)
    for (const s of sides) for (const z of [-0.26, 0.42]) box(s * 1.42, 0.4, z, 0.11, 0.8, 0.11, trim)
    for (let i = 0; i < 3; i++)
      box(0, 0.845, -0.27 + i * 0.35, 3.6, 0.1, 0.34, tint(cedar, 0.94 + 0.1 * (i % 2)))
    box(0, 0.7, 0.49, 3.1, 0.17, 0.06, trim)
    for (const s of sides) {
      box(s * 0.76, 0.7, 0.53, 1.3, 0.13, 0.03, cedar)
      box(s * 0.76, 0.7, 0.556, 0.26, 0.035, 0.03, brass, METAL)
    }
    // Shingled roof in overlapping courses, held under ridge and battens.
    for (const s of sides) {
      for (let i = 0; i < 3; i++)
        b.place(0, 2.86 - i * 0.092, -0.313 + s * (0.14 + i * 0.28), [s * 0.3, 0, 0], () => {
          for (let k = 0; k < 3; k++) {
            const w = 4.6 / 3
            box(
              (k - 1) * w,
              0.012 * (k % 2),
              0,
              w - 0.012,
              0.045,
              0.34,
              tint(tile, 0.8 + 0.34 * vary(k, i + s * 3)),
            )
          }
        })
      for (const x of [-1.95, 1.95])
        timber(b, V(x, 2.93, -0.313), V(x, 2.66, -0.313 + s * 0.88), 0.07, 0.05, trim)
    }
    box(0, 2.925, -0.313, 4.6, 0.11, 0.17)
    box(0, 2.45, 0.49, 4.53, 0.12, 0.12, trim)
    for (const s of sides) {
      const x = s * 1.829
      bar(V(x, 2.3, 0.484), V(x, 2.42, 0.484), 0.016, ink, METAL, 4)
      b.place(x, 1.96, 0.484, 0, () => paperLamp(b, 0xff8a2c, ink, accent, 9), 0.86)
    }
    for (let i = 0; i < 6; i++)
      box((i - 2.5) * 0.622, 1.6, -0.66, 0.608, 1.9, 0.04, tint(cedar, 0.72 + 0.26 * vary(i, 2)))
    box(0, 1.5, -0.47, 3.72, 0.06, 0.34, cedar)
    // A split door curtain either side of the painted board.
    for (const s of sides)
      for (let k = 0; k < 2; k++) {
        const x = s * (0.75 + k * 0.58)
        const fold = (y, w) => array(4, (i) => V(x + (i / 3 - 0.5) * 0.55, y, -0.5 + w * sin(i * 1.7 + k)))
        b.skin([fold(2.42, 0.01), fold(2.02, 0.03)], accent, wind, true, false)
        b.skin([fold(2.02, 0.03), fold(1.96, 0.034)], flax, wind, true, false)
        b.skin([fold(1.96, 0.034), fold(1.88, 0.04)], accent, wind, true, false)
      }
    box(0.012, 2.06, -0.52, 0.76, 0.86, 0.1)
    box(0.012, 2.06, -0.465, 0.62, 0.72, 0.02, flax)
    sign(b, 0.012, 2.06, -0.45, 0.5, 0.56, { tea: 7, loom: 26, paper: 26, fish: 27 }[trade] ?? 22)
    const bench = 0.895,
      shelf = 1.53
    const wares = {
      loom() {
        for (let i = 0; i < 2; i++)
          bolt(b, -1.22 + i * 0.54, bench + 0.26, 0.1, 0.26, 0.8, [tile, accent][i], flax)
        for (let i = 0; i < 4; i++)
          box(
            0.46,
            bench + 0.05 + i * 0.1,
            0.1,
            0.62 - 0.03 * (i % 2),
            0.095,
            0.56,
            [flax, accent, tile, 0xd2922f][i],
            CLOTH,
            i > 2 ? 0.034 : 0,
          )
        for (let i = 0; i < 3; i++)
          b.lathe(
            1.18 + i * 0.19,
            bench,
            0.24 - 0.16 * (i % 2),
            [
              [0, 0.06],
              [0.04, 0.1],
              [0.19, 0.075],
              [0.25, 0.03],
            ],
            (_, j) => (j > 0 && j < 3 ? [accent, tile, 0xd2922f][i] : cane),
            CLOTH,
            7,
          )
      },
      fish() {
        b.pipe([V(-1.5, 2.3, 0.3), V(1.5, 2.3, 0.3)], 0.018, cane, WOOD, 5)
        for (let i = 0; i < 5; i++)
          dried(b, -1.12 + i * 0.56, 2.26, 0.3, 0.92, tint(0xd08f4a, 0.9 + 0.2 * vary(i)))
        for (const s of sides) basket(b, s * 0.94, bench, 0.08, 0.34, 0.24, cane, 11)
        for (let i = 0; i < 6; i++)
          b.ball(
            (i % 2 ? 0.94 : -0.94) + 0.18 * sin(i * 2.4),
            bench + 0.21,
            0.08 + 0.18 * cos(i * 2.4),
            0.12,
            0.06,
            0.1,
            i % 2 ? 0x4b5668 : 0xd9c3a2,
            SKIN,
            6,
          )
        vessel(b, 0, bench, 0.08, 0.26, 0.5, 'storage', tile, clay, 10)
      },
      tools() {
        // Anvil on its stump, hammer and tongs, blades ground for the shelf.
        b.lathe(
          -0.72,
          bench,
          0.08,
          [
            [0, 0.24],
            [0.16, 0.23],
          ],
          tint(cedar, 0.8),
          WOOD,
          12,
        )
        b.lathe(
          -0.72,
          bench + 0.16,
          0.08,
          [
            [0, 0.2, 0.15],
            [0.05, 0.19, 0.14],
            [0.12, 0.1, 0.08],
            [0.2, 0.17, 0.11],
            [0.3, 0.2, 0.12],
          ],
          steel,
          METAL,
          10,
        )
        b.pipe(
          [V(-0.86, bench + 0.4, 0.08), V(-1.06, bench + 0.42, 0.08), V(-1.24, bench + 0.45, 0.08)],
          [0.085, 0.06, 0.006],
          steel,
          METAL,
          8,
        )
        for (let i = 0; i < 3; i++) {
          const x = 0.1 + i * 0.36
          bar(V(x, bench + 0.03, 0.42), V(x + 0.06, bench + 0.05, -0.12), 0.026, cane, WOOD, 7)
          box(
            x + 0.055,
            bench + 0.06,
            -0.1,
            [0.24, 0.17, 0.3][i],
            0.11,
            [0.1, 0.13, 0.07][i],
            tint(steel, 1.3),
            METAL,
            0.02,
          )
        }
        for (const s of sides)
          b.pipe(
            [
              V(1.2 + s * 0.07, bench + 0.03, 0.4),
              V(1.2 + s * 0.015, bench + 0.04, 0.02),
              V(1.2 - s * 0.05, bench + 0.04, -0.14),
            ],
            0.018,
            steel,
            METAL,
            5,
          )
        b.lathe(
          1.5,
          bench,
          0.1,
          [
            [0, 0.15],
            [0.26, 0.15],
            [0.26, 0.12],
            [0.1, 0.11],
          ],
          tile,
          GLAZE,
          11,
        )
        for (let i = 0; i < 4; i++)
          bar(
            V(1.5 + 0.03 * (i - 1.5), bench + 0.1, 0.1),
            V(1.5 + 0.07 * (i - 1.5), bench + 0.5, 0.06),
            0.016,
            [cane, steel][i % 2],
            WOOD,
            5,
          )
      },
      paper() {
        for (let i = 0; i < 2; i++)
          b.place(
            -1.1 + i * 0.62,
            bench + 0.35,
            0.1,
            0,
            () => paperLamp(b, [0xffb04a, 0xf4663a][i], ink, flax, 9),
            0.8,
          )
        // Open fans on their stands and a jar of brushes.
        for (let i = 0; i < 2; i++) {
          const x = 0.46 + i * 0.6,
            at = (a, r) => V(x + r * sin(a), bench + 0.03 + r * cos(a), 0.14 - 0.05 * r)
          for (let k = 0; k < 12; k++) {
            const a = (k / 6 - 1) * 1.15,
              n = ((k + 1) / 6 - 1) * 1.15
            b.face(
              at(a, 0.15),
              at(n, 0.15),
              at(n, 0.42),
              at(a, 0.42),
              [k % 2 ? flax : 0xf2d49a, k % 2 ? accent : tint(accent, 1.25)][i],
              CLOTH,
            )
            if (!(k % 2)) bar(at(a, 0), at(a, 0.16), 0.008, cane, WOOD, 3)
          }
        }
        vessel(b, 1.5, bench, 0.1, 0.12, 0.22, 'cup', tile, clay, 10)
        for (let i = 0; i < 4; i++)
          bar(
            V(1.5, bench + 0.1, 0.1),
            V(1.5 + 0.09 * (i - 1.5), bench + 0.46, 0.1 - 0.04 * i),
            [0.012, 0.016],
            cane,
            WOOD,
            5,
          )
      },
      tea() {
        teapot(b, -0.44, bench, 0.1, 0.23, accent, -0.3)
        for (let i = 0; i < 2; i++)
          vessel(b, 0.16 + 0.26 * i, bench, 0.3 - 0.1 * (i % 2), 0.085, 0.15, 'cup', flax, clay, 8, 0x7f9140)
        for (const s of sides)
          for (let i = 0; i < 2; i++)
            b.lathe(
              s * 1.3 - 0.16 + i * 0.32,
              bench,
              0.06,
              [
                [0, 0.14],
                [0.3, 0.14],
                [0.38, 0.15],
              ],
              (_, j) => (j > 1 ? brass : [ink, accent][i]),
              GLAZE,
              9,
            )
      },
      pots() {
        vessel(b, 0, bench, 0.06, 0.34, 0.66, 'storage', accent, clay, 12)
        vessel(b, -0.92, bench, 0.08, 0.24, 0.42, 'moon', tile, clay, 10)
        vessel(b, 0.88, bench, 0.08, 0.2, 0.62, 'vase', 0xe8dcc2, clay, 10)
        vessel(b, 1.42, bench, 0.1, 0.19, 0.16, 'bowl', tile, clay, 10, flax)
      },
    }
    ;(
      ({
        forge: wares.tools,
        study: wares.tools,
        loom: wares.loom,
        fish: wares.fish,
        tea: wares.tea,
        herb: wares.tea,
        paper: wares.paper,
      })[site.id === 'jomae' ? 'forge' : trade] || wares.pots
    )()
    for (let i = 0; i < 2; i++)
      b.lathe(
        0.8 + i * 0.4,
        shelf,
        -0.47,
        [
          [0, 0.08],
          [0.15, 0.12],
          [0.24, 0.08],
        ],
        [tile, flax][i],
        GLAZE,
        8,
      )
    for (let i = 0; i < 4; i++)
      box(
        -0.8 - i * 0.2,
        shelf + 0.14 + 0.02 * (i % 2),
        -0.47,
        0.13,
        0.28 + 0.04 * (i % 2),
        0.2,
        [accent, flax, tile, brass][i],
        CLOTH,
      )
  }
}
