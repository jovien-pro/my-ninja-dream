import { V, array, tint, mix, sin, cos, PI, TAU, WOOD, METAL, CLOTH, GOLD } from '../../../geo.js'
import { turned, basket } from '../../../yardScenes.js'
import { vessel } from '../../../stallWares.js'

// The merry-go-round of stands. Five sides, one stand on each: it turns to bring
// the next one in front of the players, who never leave their place. Drawn around
// the axle, first side towards +Z. A side is 4.8 m wide.
const apothem = 3.3
export const turn = TAU / 5
const wide = apothem * Math.tan(PI / 5), corner = apothem / cos(PI / 5)
export const red = 0xb93125, cream = 0xf7e3bb, gold = 0xe7a33d, ink = 0x2a2238, wood = 0x875130, dark = 0x512d23
export const BULB = 26, FLAT = 30
const dye = { kunai: 0x2c5a86, anneaux: 0x2f7d74, tambour: 0xb9402c, lanternes: 0x754267, bras: 0x7b7f34, ferme: 0x5b5a66 }

// A flat shape cut out of a board: outline in x, y, given anticlockwise.
export function cut(b, outline, z, depth, c, side = tint(c, 0.62), m = WOOD) {
  const front = outline.map(([x, y]) => V(x, y, z + depth)), back = outline.map(([x, y]) => V(x, y, z))
  b.skin([back, front], side, m, false)
  const first = b.p.length / 3, middle = front.reduce((s, p) => s.add(p), V()).divideScalar(front.length)
  b.add(middle, V(0, 0, 1), c, m)
  front.forEach((p) => b.add(p, V(0, 0, 1), c, m))
  front.forEach((_, i) => b.idx.push(first, first + 1 + i, first + 1 + ((i + 1) % front.length)))
}
// A turned piece whose colours stop dead at each groove: [height, radius, colour].
export function layered(b, x, y, z, rows, m = WOOD, steps = 16) {
  for (let i = 0; i < rows.length - 1;) {
    let j = i + 1
    while (j < rows.length - 1 && rows[j][2] === rows[i][2]) j++
    turned(b, x, y, z, rows.slice(i, j + 1), rows[i][2], m, steps)
    i = j
  }
  const [h, r, c] = rows.at(-1), first = b.p.length / 3
  for (let i = 0; i < steps; i++) b.add(V(x + r * sin((i * TAU) / steps), y + h, z + r * cos((i * TAU) / steps)), V(0, 1, 0), c, m)
  for (let i = 2; i < steps; i++) b.idx.push(first, first + i - 1, first + i)
}
// A painted canvas behind the goods: boards of sky, a sun, two rows of hills.
export function scenery(b, { sky, sun, far, near, seed = 0 }) {
  for (let i = 0; i < 12; i++) b.box((i - 5.5) * 0.375, 1.68, 0.24, 0.372, 2.66, 0.05, tint(sky, 0.95 + 0.07 * sin(i * 2.3 + seed)), 0.008, WOOD)
  cut(b, disc(0.52, 32, 1, 1, 1.05 * sin(seed * 2.1), 2.32), 0.27, 0.02, sun, tint(sun, 0.7))
  const hills = (y, h, k, z, c) => {
    const top = array(19, (i) => [2.24 - i * 0.249, y + h * Math.abs(sin(i * k + seed)) ** 0.7])
    cut(b, [[-2.24, 0.5], [2.24, 0.5], ...top], z, 0.03, c)
  }
  hills(1.5, 0.52, 0.42, 0.3, far)
  hills(1.22, 0.42, 0.61, 0.36, near)
  // Side curtains, tied back, hide what comes and goes.
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
    const at = (y, w) => array(5, (k) => V(s * (2.32 - ((i + k / 4) / 4) * w), y, 1.62 + 0.05 * sin((i + k / 4) * 6.3)))
    b.skin([at(3.02, 0.34), at(2.3, 0.3), at(1.72, 0.15), at(1.6, 0.13), at(1.5, 0.16), at(0.4, 0.3)], i % 2 ? cream : red, CLOTH, true, false)
  }
  for (const s of [-1, 1]) b.box(s * 2.25, 1.6, 1.64, 0.2, 0.09, 0.16, gold, 0.02, GOLD)
  b.box(0, 0.34, 1.7, 4.6, 0.06, 2.9, tint(wood, 0.8), 0, WOOD)
}
export const disc = (r, n = 24, sx = 1, sy = 1, x = 0, y = 0) => array(n, (i) => [x + r * sx * cos((i * TAU) / n), y + r * sy * sin((i * TAU) / n)])

// The trade of each stand, painted on its curtain and on its board.
const emblems = {
  kunai(b, c, d) {
    cut(b, [[0, -0.5], [0.17, 0.02], [0.05, 0.14], [-0.05, 0.14], [-0.17, 0.02]], 0, 0.03, c)
    cut(b, [[-0.04, 0.14], [0.04, 0.14], [0.04, 0.36], [-0.04, 0.36]], 0, 0.03, d)
    b.ring(0, 0.45, 0.015, 0.09, 0.09, 0.026, c, WOOD, 20, 6)
  },
  anneaux(b, c, d) {
    b.ring(-0.16, 0.06, 0.02, 0.27, 0.27, 0.045, c, WOOD, 28, 6)
    b.ring(0.18, -0.1, 0.05, 0.27, 0.27, 0.045, d, WOOD, 28, 6)
  },
  tambour(b, c, d) {
    cut(b, disc(0.36), 0, 0.03, d)
    cut(b, disc(0.28), 0.03, 0.012, c)
    for (const s of [-1, 1]) {
      b.pipe([V(s * 0.5, -0.42, 0.06), V(-s * 0.12, 0.2, 0.06)], 0.026, d, WOOD, 6)
      b.ball(-s * 0.14, 0.23, 0.07, 0.07, 0.07, 0.05, d, WOOD, 8)
    }
  },
  lanternes(b, c, d) {
    cut(b, disc(0.34, 24, 0.86, 1), 0, 0.03, c)
    for (const y of [-0.18, 0, 0.18]) b.box(0, y, 0.035, 0.56 - Math.abs(y), 0.018, 0.012, d, 0, WOOD)
    for (const s of [-1, 1]) b.box(0, s * 0.35, 0.02, 0.3, 0.08, 0.05, d, 0.01, WOOD)
    b.box(0, -0.46, 0.02, 0.05, 0.16, 0.03, d, 0, WOOD)
  },
  bras(b, c, d) {
    cut(b, [[-0.42, -0.36], [0.24, -0.4], [0.38, -0.2], [0.34, 0.06], [0.22, 0.3], [0.04, 0.28], [0.08, -0.02], [-0.02, -0.08], [-0.42, -0.06]], 0, 0.03, c)
    cut(b, disc(0.17, 14, 1, 0.92, 0.13, 0.36), 0.01, 0.035, d)
    b.box(0.13, 0.34, 0.05, 0.03, 0.16, 0.014, c, 0, WOOD)
  },
  ferme(b, c) {
    b.place(0, 0, 0, [0, 0, 0.5], () => b.box(0, 0, 0.02, 0.9, 0.09, 0.03, c, 0, WOOD))
    b.place(0, 0, 0, [0, 0, -0.5], () => b.box(0, 0, 0.035, 0.9, 0.09, 0.03, c, 0, WOOD))
  },
}
const emblem = (b, id, x, y, z, k, c = cream, d = gold) => b.place(x, y, z, 0, () => emblems[id](b, c, d), k)

const roofAt = (t) => [mix(4.62, 0.12, t), 3.56 + 1.9 * t ** 1.32 - 0.16 * sin(t * PI)]
function canopy(b) {
  const gores = 20
  for (let i = 0; i < gores; i++) {
    const c = i % 2 ? cream : red
    const at = (k, r, y) => V(r * sin(((i + k) * TAU) / gores), y + 0.05 * sin(k * PI), r * cos(((i + k) * TAU) / gores))
    const rows = [0, 0.1, 0.3, 0.55, 0.8, 1].map((t) => array(4, (k) => at(k / 3, ...roofAt(t))))
    b.skin(rows, c, CLOTH, true, false)
    // Rounded tongues hang all around, each one edged with the other colour.
    const drop = (k, d) => at(k, 4.63, 3.56 - d * (0.1 + 0.3 * sin(k * PI) ** 0.55))
    const lip = array(7, (k) => k / 6)
    b.skin([lip.map((k) => drop(k, 0)), lip.map((k) => drop(k, 0.84))], c, CLOTH, true, false)
    b.skin([lip.map((k) => drop(k, 0.84)), lip.map((k) => drop(k, 1))], i % 2 ? red : gold, CLOTH, true, false)
  }
  b.lathe(0, 5.4, 0, [[0, 0.2], [0.05, 0.24], [0.1, 0.1], [0.16, 0.09], [0.24, 0.17], [0.34, 0.19], [0.44, 0.13], [0.5, 0.04], [0.98, 0.025], [1.02, 0.045], [1.06, 0.01]], gold, GOLD, 16)
}
function frame(b, sides) {
  b.lathe(0, 0.12, 0, [[0, corner - 0.14], [0.04, corner - 0.04], [0.17, corner - 0.04], [0.18, corner + 0.05], [0.24, corner + 0.05]], (_, j) => [ink, red, red, gold, wood][j], WOOD, 5, null, false, PI / 5)
  for (let i = 0; i < 15; i++) {
    const a = (i * TAU) / 15
    b.place(3.35 * sin(a), 0.09, 3.35 * cos(a), [0, a + PI / 2, 0], () => b.place(0, 0, 0, [PI / 2, 0, 0], () => b.lathe(0, -0.05, 0, [[0, 0.07], [0.015, 0.09], [0.085, 0.09], [0.1, 0.07]], ink, METAL, 10)))
  }
  // Axle with its barber stripe.
  b.lathe(0, 0.3, 0, array(26, (j) => [j * 0.2, 0.15]), (i, j) => ((i + j) % 6 < 3 ? red : cream), WOOD, 12, null, false)
  for (let k = 0; k < 5; k++) {
    const c = dye[sides[k]]
    b.place(0, 0, 0, k * turn, () => {
      // Turned posts, one per corner, with a bracket on each side.
      b.place(0, 0, 0, PI / 5, () => {
        layered(b, 0, 0.36, corner - 0.14, [[0, 0.13, gold], [0.12, 0.13, gold], [0.15, 0.09, red], [0.3, 0.075, red], [0.7, 0.1, gold], [0.76, 0.13, gold], [0.82, 0.1, red], [1.4, 0.07, red], [2.3, 0.075, gold], [2.36, 0.12, gold], [2.44, 0.12, gold], [2.5, 0.09, red], [3.2, 0.09, red]], WOOD, 12)
      })
      for (const s of [-1, 1]) b.pipe([V(s * (wide - 0.16), 2.55, apothem - 0.06), V(s * (wide - 0.3), 2.86, apothem), V(s * (wide - 0.66), 3.02, apothem)], [0.05, 0.045, 0.03], gold, WOOD, 6)
      // Counter: painted panels between stiles, a thick worn top.
      b.box(0, 0.7, apothem - 0.24, 4.32, 0.66, 0.5, tint(wood, 0.62), 0, WOOD)
      for (let i = 0; i < 4; i++) {
        const x = (i - 1.5) * 1.06
        b.box(x, 0.69, apothem + 0.02, 0.96, 0.56, 0.05, i % 2 ? cream : c, 0.012, WOOD)
        b.place(x, 0.69, apothem + 0.05, [0, 0, PI / 4], () => b.box(0, 0, 0, 0.24, 0.24, 0.03, i % 2 ? c : gold, 0.006, WOOD))
      }
      for (let i = 0; i < 5; i++) b.box((i - 2) * 1.06, 0.69, apothem + 0.03, 0.09, 0.68, 0.09, dark, 0.012, WOOD)
      for (let i = 0; i < 2; i++) b.box(0, 1.055, apothem - 0.36 + i * 0.29, 4.5, 0.075, 0.28, tint(wood, 1.24 + 0.16 * i), 0.016, WOOD)
      // Rounding board under the canopy, framed in gold.
      b.box(0, 3.27, apothem - 0.02, 2 * wide - 0.1, 0.46, 0.08, c, 0.012, WOOD)
      for (const y of [3.05, 3.49]) b.box(0, y, apothem + 0.02, 2 * wide - 0.06, 0.06, 0.1, gold, 0.012, GOLD)
      cut(b, disc(0.31, 24, 1.25, 0.94, 0, 3.27), apothem + 0.02, 0.05, cream, gold)
      emblem(b, sides[k], 0, 3.27, apothem + 0.075, 0.5, c, dark)
      for (const s of [-1, 1]) for (const x of [0.8, 1.35, 1.9])
        b.place(s * x, 3.27, apothem + 0.03, [0, 0, PI / 4], () => b.box(0, 0, 0, 0.17, 0.17, 0.03, x === 1.35 ? gold : cream, 0.006, WOOD))
    })
  }
}
const bulbs = (b, odd) => {
  for (let k = 0; k < 5; k++) b.place(0, 0, 0, k * turn, () => {
    for (let i = 0; i < 15; i++) if (i % 2 === odd) b.ball((i - 7) * 0.31, 2.98, apothem + 0.05, 0.043, 0.05, 0.043, 0xffc46a, BULB, 6)
  })
}
// Hangs from y = 0. Squeezed upwards when the stand opens.
function curtain(b, id) {
  const c = dye[id], w = wide - 0.14, drop = 1.96
  const row = (y, k = 1) => array(41, (i) => V((i / 20 - 1) * w, y, 0.055 * k * sin(i * 1.26) + 0.02 * sin(i * 0.7)))
  const rows = [row(0, 0.6), row(-0.7), row(-1.5, 1.1), row(-drop + 0.14, 1.2)]
  for (let i = 0; i < 8; i++) b.skin(rows.map((r) => r.slice(i * 5, i * 5 + 6)), (k) => tint(i % 2 ? cream : c, 0.94 + 0.1 * sin((i * 5 + k) * 1.26)), CLOTH, true, false)
  b.skin([row(-drop + 0.14, 1.2), row(-drop, 1.25)], gold, CLOTH, true, false)
}
function medallion(b, id) {
  cut(b, disc(0.7, 32), 0.09, 0.02, cream, gold, CLOTH)
  b.ring(0, 0, 0.11, 0.7, 0.7, 0.026, gold, GOLD, 36, 6)
  emblem(b, id, 0, 0, 0.115, 1.05, dye[id], dark)
}

// Everything that turns, plus what stands around it in the clearing.
export function carousel(s, sides, parent) {
  const wheel = s.prop((b) => { frame(b, sides); canopy(b) }, V(), 0, parent)
  const lamps = [0, 1].map((odd) => s.prop((b) => bulbs(b, odd), V(), 0, wheel))
  const curtains = sides.map((id, k) => s.prop((b) => curtain(b, id), V(0, 3.04, apothem - 0.5), 0, s.prop(() => {}, V(), k * turn, wheel)))
  const medals = sides.map((id, k) => s.prop((b) => medallion(b, id), V(0, 2.09, apothem - 0.5), 0, curtains[k].parent))
  // The insides are deeper than a slice of the wheel: only an open stand shows its own.
  const insides = sides.map((_, k) => s.prop(() => {}, V(), k * turn, wheel))
  for (const g of insides) g.visible = false
  const flag = s.prop((b) => {
    const row = (y0, y1) => array(9, (i) => V(0.03 + i * 0.13, mix(y0, y1, i / 8), 0.045 * sin(i * 1.3)))
    b.skin([row(-0.17, -0.02), row(0.17, 0.02)], red, CLOTH, true, false)
  }, V(0, 6.25, 0), 0, wheel)
  return {
    wheel,
    side: (k) => insides[k],
    // The curtain folds up under the board; its medallion shrinks out of the way.
    lift(k, v) {
      insides[k].visible = v > 0
      curtains[k].scale.y = mix(1, 0.1, v)
      curtains[k].scale.z = mix(1, 1.5, v)
      medals[k].position.y = mix(2.09, 2.95, v)
      medals[k].scale.setScalar(Math.max(0.001, 1 - v))
      medals[k].visible = v < 0.98
    },
    // The lamps chase each other, or follow the drum when there is one.
    update(t, wind = 0, drum) {
      const beat = drum === undefined ? Math.floor(t * 2.4) % 2 : drum < 0.25
      lamps[0].visible = !beat
      lamps[1].visible = !!beat
      flag.rotation.y = (wind < 0 ? PI : 0) - wheel.rotation.y + 0.24 * sin(t * 1.9)
      flag.scale.set(0.8 + 0.3 * Math.abs(wind), 1, 1 + 0.7 * sin(t * (4 + 5 * Math.abs(wind))))
    },
  }
}

// Podium of the referee, with the gong that settles every quarrel.
export function podium(b) {
  b.lathe(0, 0, 0, [[0, 0.62], [0.06, 0.62], [0.08, 0.56], [0.3, 0.55], [0.32, 0.6], [0.38, 0.6], [0.39, 0.5], [0.66, 0.48], [0.68, 0.53], [0.74, 0.53]], (i, j) => (j < 2 || j === 5 || j === 4 || j > 6 ? gold : (i >> 1) % 2 ? cream : red), WOOD, 24, null, false)
}
export function gongFrame(b) {
  for (const s of [-1, 1]) {
    b.box(s * 0.52, 0.9, 0, 0.09, 1.8, 0.09, red, 0.015, WOOD)
    b.box(s * 0.52, 0.04, 0, 0.16, 0.09, 0.6, ink, 0.015, WOOD)
  }
  b.pipe(array(9, (i) => V((i / 4 - 1) * 0.72, 1.8 + 0.05 * (i / 4 - 1) ** 2, 0)), 0.055, red, WOOD, 6)
  for (const s of [-1, 1]) b.pipe([V(s * 0.22, 1.78, 0), V(s * 0.22, 1.42, 0)], 0.012, gold, CLOTH, 4)
}
export const gong = (b) => b.place(0, 0, 0, [PI / 2, 0, 0], () => b.lathe(0, -0.03, 0, [[0, 0.4], [0.02, 0.42], [0.06, 0.42], [0.07, 0.37], [0.045, 0.34], [0.05, 0.15], [0.09, 0.12], [0.1, 0.02]], (_, j) => tint(gold, j < 4 ? 0.8 : 1.05), GOLD, 28))

// Poles, bunting and lamps: from the canopy out to whatever ground is level.
export function garland(b, feet) {
  const colors = [red, cream, 0x2f7d74, gold, 0x2c5a86]
  feet.forEach(({ x, y, z, from }, f) => {
    const top = V(x, y + 3.7, z)
    layered(b, x, y - 0.4, z, array(9, (j) => [j * 0.51, 0.07 - 0.002 * j, j % 2 ? cream : red]), WOOD, 8)
    b.ball(x, y + 3.78, z, 0.1, 0.1, 0.1, gold, GOLD, 8)
    b.lathe(x, y, z, [[0, 0.22], [0.12, 0.2], [0.16, 0.09]], dark, WOOD, 10)
    const at = (t) => V().lerpVectors(from, top, t).add(V(0, -0.62 * sin(t * PI), 0))
    const n = 14
    b.pipe(array(n + 1, (i) => at(i / n)), 0.012, dark, CLOTH, 4)
    const side = V().subVectors(top, from).setY(0).normalize()
    for (let i = 0; i < n; i++) {
      const p = at((i + 0.5) / n)
      if (i % 4 === 3) {
        b.ball(p.x, p.y - 0.15, p.z, 0.095, 0.12, 0.095, 0xffb45c, BULB, 8)
        for (const d of [-0.05, -0.26]) b.lathe(p.x, p.y + d, p.z, [[0, 0.055], [0.03, 0.055]], ink, WOOD, 8)
      } else {
        const w = side.clone().multiplyScalar(0.13)
        b.tri(p.clone().sub(w), p.clone().add(w), p.clone().add(V(0.03 * sin(i * 2 + f), -0.32, 0.03)), colors[(i + f) % colors.length], CLOTH)
      }
    }
  })
}
export function clutter(b) {
  // What a fair leaves lying about: jars of syrup, a basket of prizes, crates.
  vessel(b, 0, 0, 0, 0.3, 0.72, 'storage', 0x2c5a86, 0x9a6a49, 14)
  vessel(b, 0.5, 0, 0.22, 0.22, 0.5, 'moon', cream, 0x9a6a49, 12)
  basket(b, -0.5, 0, 0.26, 0.3, 0.34)
  for (let i = 0; i < 7; i++) b.ball(-0.5 + 0.15 * sin(i * 2.4), 0.34 + 0.05 * (i % 2), 0.26 + 0.15 * cos(i * 2.4), 0.08, 0.08, 0.08, [red, gold, 0x2f7d74, cream][i % 4], WOOD, 8)
}
