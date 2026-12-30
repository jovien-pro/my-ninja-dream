import { V, PI, TAU, sin, cos, array, tint, rand, pick, cylinder, WOOD, CLOTH, GOLD, GLASS } from './geo.js'
import { craft, curve } from './roomCraft.js'
import { partitions } from './roomPlan.js'
import { furnishStairs } from './roomStairs.js'
import { furnishSuite } from './roomSuites.js'
import { furnishStudy } from './roomStudies.js'

const brass = 0xe6b566,
  ink = 0x34202a,
  paper = 0xffedc4,
  red = 0x9b2e20

// Rooms meet at the edges of their floorboards. All screens are built
// from the interior face so adjoining rooms can have different finishes.
export function hallShell(room, tall, b, accent) {
  const { w, d, style, id } = room
  const stairs = style === 'steps',
    full = id === 'main' || id === 'loft'
  const suite = w === 3
  const high = stairs ? 9.65 : 4.65
  const timber = pick([0x673b2a, 0x552c24, 0x703529, 0x49232a])
  const plaster = pick([0xe5ccaa, 0xf1d1a2, 0xe7bd90])
  const wood = (x, y, z, W, H, D, c = timber) => b.box(x, y, z, W, H, D, c, 0, WOOD)
  if (!full) {
    if (!stairs) {
      const tatami = ['bedroom', 'music', 'parlour', 'study'].includes(style)
      const floor = style === 'bath' ? 0x92857a : tatami ? 0xbfb074 : pick([0xaa6435, 0xa65d39, 0x95462d])
      const tile = style === 'bath' || tatami
      const sw = tile ? (tatami ? 2 : 1) : 4,
        sd = tile ? 1 : 0.25
      wood(0, -0.116, 0, w * 2, 0.17, d * 2, ink)
      for (let j = 0; j < (2 * d) / sd; j++) {
        const z = sd * (j + 0.5) - d
        for (let l = -w - (tile ? 0 : (j % 3) * 1.25); l < w - 0.02; l += sw) {
          const left = Math.max(l, -w),
            right = Math.min(l + sw, w)
          b.box(
            (left + right) / 2,
            -0.019,
            z,
            right - left - 0.013,
            0.038,
            sd - 0.008,
            tint(floor, rand(0.87, 1.08)),
            0.002,
            tile ? (tatami ? CLOTH : 0) : WOOD,
          )
        }
        if (tatami) wood(0, 0.002, z + 0.49, 2 * w, 0.004, 0.046, 0x384335)
      }
    }
    wood(0, high + 0.075, 0, w * 2, 0.15, d * 2, tint(timber, 1.32))
    for (let i = 1 - w; i < w; i++) wood(i, high - 0.03, 0, 0.068, 0.07, d * 2, timber)
    for (let i = 1 - d; i < d; i++) wood(0, high - 0.03, i, w * 2, 0.066, 0.062, timber)
    const span = stairs || suite ? 2 : 4
    for (let i = 0; i < 2 * w; i += span) {
      const x = -w + i + span / 2
      wood(x, high - 0.31, 0, 0.198, 0.54, 2 * d)
      wood(x, high - 0.59, 0, 0.205, 0.048, 2 * d, tint(timber, 1.61))
      for (const s of [-1, 1]) {
        wood(x, high - 0.64, s * (d - 0.49), 0.244, 0.143, 1)
        b.box(x, high - 0.64, s * (d - 0.74), 0.251, 0.158, 0.09, brass, 0.009, GOLD)
      }
    }
  }
  // Five notched petals and a gilt heart, brushed flat on the paper.
  function blossom(x, y, z, r, turn, c) {
    for (let k = 0; k < 5; k++) {
      const a = turn + (k * TAU) / 5,
        at = (t, e) => V(x + e * r * sin(a + t), y + e * r * cos(a + t), z)
      b.tri(at(0, 0.1), at(0.6, 0.72), at(0.24, 1), c, CLOTH)
      b.tri(at(0, 0.1), at(0.24, 1), at(0, 0.88), c, CLOTH)
      b.tri(at(0, 0.1), at(0, 0.88), at(-0.24, 1), c, CLOTH)
      b.tri(at(0, 0.1), at(-0.24, 1), at(-0.6, 0.72), c, CLOTH)
    }
    b.box(x, y, z + 0.002, r * 0.3, r * 0.3, 0.003, brass, 0, CLOTH)
  }
  function windowPanel(x, y, width, height, indoor = false) {
    b.box(x, y, 0.111, width, height, 0.037, indoor ? 0xffdea1 : paper, 0, indoor ? CLOTH : GLASS)
    if (indoor) {
      // Warm paper between the two adjoining rooms, with a branch of plum blossoms.
      const point = (i) =>
        V(x + width * (i / 12 - 0.5), y + height * ((i * 0.69) / 12 - 0.33) + 0.11 * sin(i * 2.7), 0.137)
      b.pipe(
        Array.from({ length: 13 }, (_, i) => point(i)),
        0.027,
        ink,
        WOOD,
        5,
      )
      for (let j = 0; j < 12; j++) {
        const { x: px, y: py } = point(j)
        for (let k = 0; k < 4; k++) {
          const tx = px + rand(-0.16, 0.16),
            ty = py + rand(-0.21, 0.17)
          if (Math.abs(tx - x) < width * 0.47)
            blossom(tx, ty, 0.142, 0.062, j + k * 2.3, pick([0xc74737, 0xf09079, 0xffeee0]))
        }
      }
    }
    const count = Math.ceil(width / 0.33)
    for (let j = 0; j <= count; j++)
      wood(x + width * (j / count - 0.5), y, 0.151, j % 4 ? 0.028 : 0.073, height, 0.066)
    for (let j = 0; j <= 6; j++)
      wood(x, y + height * (j / 6 - 0.5), 0.179, width + 0.08, j % 3 ? 0.031 : 0.09, 0.075)
    wood(x, y - height / 2 - 0.046, 0.194, width + 0.16, 0.118, 0.24)
    for (const s of [-1, 1]) wood(x + (s * width) / 2, y, 0.17, 0.108, height + 0.19, 0.138)
  }
  function panel(side, length) {
    b.box(0, high / 2, 0.045, length, high, 0.09, plaster)
    for (const y of [0.12, 0.78, high - 1.11, high - 0.32]) wood(0, y, 0.126, length, 0.155, 0.106)
    const n = Math.ceil(length / 0.25)
    for (let i = 0; i < n; i++)
      wood(
        length * ((i + 0.5) / n - 0.5),
        0.44,
        0.114,
        length / n - 0.009,
        0.61,
        0.077,
        tint(timber, rand(0.96, 1.56)),
      )
    const count = Math.ceil(length / 4)
    for (let i = 0; i < count; i++) {
      const span = length / count,
        x = span * (i + 0.5) - length / 2
      wood(x - span / 2 + 0.058, high / 2, 0.145, 0.116, high, 0.12)
      const windows =
        (suite && (side === 'w' || side === 'e')) ||
        (style === 'landing' && side === 'n') ||
        (style === 'gallery' && side === 's') ||
        (!suite && (side === 'e' || side === 'w')) ||
        (style === 'attic' && side === 's')
      if (stairs) {
        const y = 5 - x * (side === 'w' ? -1 : 1) * 0.625
        windowPanel(x, y, span - 0.59, 2.77)
        wood(x, y - 1.62, 0.178, span - 0.48, 0.16, 0.193)
        continue
      }
      if (windows && span > 2.25)
        windowPanel(
          x,
          2.19,
          span - 0.52,
          2.42,
          (id === 'westRoom' && side === 'e') || (id === 'eastRoom' && side === 'w'),
        )
      if (span > 1.3) {
        b.box(x, 3.933, 0.116, span - 0.18, 0.58, 0.046, tint(accent, 0.68), 0, CLOTH)
        const n = Math.floor(span / 0.45)
        for (let k = 0; k < n; k++)
          for (const s of [-1, 1])
            b.place(x + span * ((k + 0.5) / n - 0.5), 3.93, 0.16, [0, 0, s * 0.55], () =>
              wood(0, 0, 0, 0.036, 0.688, 0.046, tint(timber, 1.85)),
            )
        wood(x, 3.93, 0.17, span, 0.044, 0.055, brass)
      }
    }
    wood(length / 2 - 0.054, high / 2, 0.145, 0.11, high, 0.12)
  }
  function gate(width) {
    const lintel = width > 3.1 ? 3.72 : 3.37
    b.box(0, (4.65 + lintel) / 2, 0.05, width, 4.65 - lintel, 0.1, plaster)
    for (const s of [-1, 1]) {
      const x = s * (width / 2 + 0.025)
      wood(x, 1.99, 0.093, 0.216, 3.98, 0.166)
      for (const y of [0.21, 3.13]) b.box(x, y, 0.102, 0.232, 0.199, 0.185, ink, 0.006, WOOD)
      for (const y of [0.32, 3.25]) b.box(x, y, 0.102, 0.242, 0.043, 0.19, brass, 0.004, GOLD)
    }
    wood(0, lintel, 0.096, width + 0.26, 0.216, 0.19)
    wood(0, lintel - 0.138, 0.115, width + 0.24, 0.048, 0.161, tint(timber, 1.62))
    wood(0, 4.29, 0.109, width, 0.16, 0.115)
    wood(0, 0.008, 0.075, width, 0.016, 0.147, tint(timber, 1.57))
    const count = Math.round(width / 0.58)
    for (let j = 0; j < count; j++) {
      const x = width * ((j + 0.5) / count - 0.5),
        y = lintel - 0.455
      b.box(x, y, 0.108, width / count - 0.025, 0.612, 0.027, accent, 0, CLOTH)
      b.box(x, y - 0.236, 0.127, width / count - 0.025, 0.026, 0.014, brass, 0, CLOTH)
      if (j === 0 || j === count - 1 || (count % 2 && j === (count - 1) / 2)) {
        b.ring(x, y + 0.015, 0.131, 0.142, 0.142, 0.014, brass, GOLD, 16)
        for (let s = 0; s < 5; s++) {
          const a = (s * 2 * PI) / 5
          b.ball(x + 0.065 * sin(a), y + 0.015 + 0.065 * cos(a), 0.143, 0.041, 0.045, 0.009, brass, 0, 5)
        }
      }
    }
  }
  partitions(room, tall, (side, a, c, open) => {
    if (full && side !== 's') return
    const vertical = side === 'n' || side === 's'
    const mid = (a + c) * 0.5
    b.place(
      vertical ? mid : side === 'e' ? w : -w,
      0,
      vertical ? (side === 's' ? d : -d) : mid,
      { n: 0, s: PI, e: -PI / 2, w: PI / 2 }[side],
      () => {
        if (stairs && open) {
          if (side === 's') {
            b.box(0, 7.15, 0.048, 4, 5, 0.096, plaster)
            // Framed ink wash, visible on the way down.
            for (const y of [4.78, 8.65, 9.21]) wood(0, y, 0.153, 4, 0.169, 0.137)
            for (const s of [-1, 1]) wood(s * 1.89, 7.19, 0.152, 0.151, 4.9, 0.129)
            b.box(0, 6.52, 0.146, 3.21, 2.38, 0.086, ink)
            b.box(0, 6.52, 0.198, 3.11, 2.28, 0.032, brass, 0, GOLD)
            b.box(0, 6.52, 0.224, 3.04, 2.21, 0.04, 0xffdb94, 0, CLOTH)
            b.ball(0.56, 6.95, 0.255, 0.432, 0.432, 0.013, red, 0, 20)
            for (let j = 0; j < 3; j++) {
              const rows = [[], []]
              for (let k = 0; k <= 40; k++) {
                const x = (k / 20 - 1) * 1.507,
                  h = 6.9 - 0.423 * j + 0.23 * sin(x * 3.4 + j * 5) + 0.058 * sin(x * 11)
                rows[0].push(V(x, 5.437, 0.274 + j * 0.012))
                rows[1].push(V(x, h, 0.274 + j * 0.012))
              }
              b.skin(rows, [0xba864c, 0x59716a, 0x233d47][j], CLOTH, false, false)
            }
            for (let k = -1; k <= 1; k++) wood(k * 0.753, 6.52, 0.329, 0.021, 2.19, 0.013, tint(timber, 1.4))
          } else b.box(0, 2.48, 0.055, 4, 5, 0.11, timber, 0, WOOD)
        } else if (open) gate(c - a)
        else panel(side, c - a)
      },
    )
  })
  if (style === 'vestibule') {
    const { panels, boss } = craft(b)
    // The street door and a pair of flanking lattice screens.
    b.place(-2, 0, d - 0.2, PI, () => {
      for (let s of [-1, 1]) {
        const x = s * 0.86
        wood(x, 1.65, 0, 1.7, 3.3, 0.104, tint(timber, 1.66))
        // Lattice above, raised panels below, and a recessed brass pull.
        for (let i = -4; i <= 4; i++) wood(x + 0.174 * i, 2.03, 0.073, 0.039, 1.7, 0.052)
        for (const y of [1.55, 2.4]) wood(x, y, 0.078, 1.6, 0.036, 0.05)
        for (const e of [-1, 1]) wood(x + e * 0.8, 1.7, 0.08, 0.1, 3.2, 0.085, tint(timber, 1.35))
        panels(x, 0.64, 0.085, 1.52, 0.86, 2, tint(timber, 1.75))
        for (const y of [0.15, 1.14, 2.84, 3.23]) wood(x, y, 0.096, 1.71, 0.133, 0.079)
        boss(s * 0.15, 1.49, 0.12, [[0.1, 0], [0.1, 0.02], [0.082, 0.03], [0.07, 0.008]], (_, j) => (j === 3 ? 0x5c3a22 : brass), GOLD, 22)
        windowPanel(s * 3.47, 2.16, 2.72, 2.36)
      }
      wood(0, 3.36, 0.1, 3.8, 0.22, 0.141)
    })
  }
}

export function furnishHall(room, tools) {
  const { b, seed, accent, plant, block, lamp, rug, use = () => {} } = tools
  const { w, d, style, x: cx } = room
  if (style === 'steps') {
    furnishStairs(b, accent, seed)
    for (const s of [-1, 1]) {
      lamp(s * 1.52, 5.04, -0.32, 0.259, 0xffbb56)
      cylinder(b, s * 1.52, 5.3, -0.32, 0.023, 4.03, ink, WOOD)
    }
    return
  }
  if (w === 3) {
    for (const s of [-1, 1]) {
      cylinder(b, 0, 3.76, s * 1.82, 0.023, 0.82, ink, WOOD)
      lamp(0, 3.37, s * 1.82, 0.275, 0xffcb76)
    }
    const decorate = ['bedroom', 'bath', 'kitchen', 'parlour', 'weaving'].includes(style)
      ? furnishSuite
      : furnishStudy
    decorate(tools)
    return
  }
  const shade = pick([0xffae51, 0xffcd6c, 0xffe5a1])
  for (let i = -w + 2; i < w; i += 4) {
    cylinder(b, i, 3.51, 0, 0.023, 0.54, ink, WOOD)
    lamp(i, 3.33, 0, 0.317, shade)
  }
  const { table, slab, cushion } = craft(b)
  // Long seat on a joined frame, three pads tied to it.
  const bench = (x, z) => {
    table(x, z, 2.81, 0.87, 0.52, 0x814128, ink)
    for (const offset of [-0.9, 0, 0.9])
      cushion(x + offset, 0.572, z, 0.9, 0.15, 0.82, tint(accent, 1.15), { ears: false, trim: brass })
    block(x, z, 2.8, 0.87, 0.63)
    for (const offset of [-0.866, 0, 0.866])
      use('sit', x + offset, 0.635, z, z < 0 ? PI : 0, { name: 'Banc' })
  }
  if (style === 'gallery') {
    rug(0, 0, 8.4, 2.45, accent)
    for (const s of [-1, 1]) {
      bench(s * 3.05, 1.99)
      plant(s * 5.22, 1.94, 1.74)
      plant(s * 4.94, -1.7, 1.49)
    }
    // A bronze incense burner on a low stand.
    table(0, 1.96, 1.51, 0.97, 0.79, 0xaa6234, 0x5c2e1d)
    slab(0, 0.36, 1.96, 1.2, 0.04, 0.66, 0x5c2e1d, { r: 0.02, lip: 0.012 })
    for (let k = 0; k < 3; k++) {
      const a = (k * TAU) / 3 + PI / 3,
        at = (r, y) => V(r * sin(a), y, 1.96 + r * cos(a))
      b.pipe([at(0.18, 0.95), at(0.25, 0.9), at(0.22, 0.83), at(0.25, 0.795)], [0.05, 0.05, 0.033, 0.036], 0x9a6a32, GOLD, 10)
    }
    b.lathe(
      0,
      0.86,
      1.96,
      [
        ...curve(
          [
            [0, 0.08],
            [0.03, 0.22],
            [0.12, 0.33],
            [0.2, 0.32],
            [0.25, 0.25],
            [0.29, 0.29],
          ],
          3,
        ),
        [0.305, 0.3],
        [0.315, 0.275],
        [0.28, 0.24],
      ],
      (i, j) => tint(0xb88240, j > 16 ? 0.7 : j === 8 || j === 9 ? 1.2 : 0.94 + 0.05 * sin(i * 2)),
      GOLD,
      32,
    )
    cylinder(b, 0, 1.13, 1.96, 0.245, 0.012, 0xcfc4b2, 0, 24)
    // Upright ears on the rim.
    for (const s of [-1, 1])
      b.pipe(
        array(10, (i) => V(s * (0.285 + 0.035 * sin((i * PI) / 9)), 1.15 + 0.14 * sin((i * PI) / 9), 1.96 - 0.085 * cos((i * PI) / 9))),
        0.021,
        0xb88240,
        GOLD,
        8,
      )
    for (const s of [-1, 0, 1]) {
      const tip = V(0.16 * s, 1.68 + 0.03 * s, 1.96 + 0.05 * s)
      b.pipe([V(0.06 * s, 1.13, 1.96), tip], [0.011, 0.009], red, WOOD, 6)
      b.ball(tip.x, tip.y, tip.z, 0.013, 0.02, 0.013, 0xff9a4a, GOLD, 7)
    }
    block(0, 1.96, 1.51, 0.97, 1.42)
    tools.vapour.push(V(0, 1.73, 1.96))
  } else if (style === 'landing') {
    rug(0, 0, 2 * w - 1.34, 1.73, accent)
    for (let i = -w + 2; i < w; i += 4) if (Math.abs(i + cx) < 5) bench(i, -1.28)
    for (const s of [-1, 1]) plant(s * (w - 0.61), -1.34, 1.62)
  } else {
    rug(-cx, 0, 4.26, 5.8, accent)
    const hand = style === 'vestibule' ? 1 : -1
    bench(hand * 4.22, 1.92)
    plant(hand * 7.42, 2.26, 1.14)
    plant(-hand * 7.19, 2.15, 1.7)
    for (const s of [-1, 1]) {
      const x = -cx + s * 4.53,
        z = -2.31
      plant(x, z, 1.612)
      lamp(x, 2.58, z, 0.313, 0xff8243)
      cylinder(b, x, 2.95, z, 0.022, 1.386, ink, WOOD)
    }
  }
}
