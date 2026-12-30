import { Batch, V, PI, TAU, sin, cos, abs, clamp, array, tint, pick, rand, WOOD, CLOTH, METAL, LIGHT, WATER, cylinder } from './geo.js'
import { sign } from './ink.js'
import { against, craft, curve, dice } from './roomCraft.js'

const sides = [-1, 1], ink = 0x29242a, ivory = 0xffedcd, brass = 0xe7ae52, red = 0xac3622
const dyes = [0x376773, 0x293d62, 0xb34733, 0xe9aa56, 0x638060, 0xb56876]
const china = [0xdce9d8, 0x639f9a, 0x2d4556, 0xb3523e, 0xf3dbbc]

// The tables, bedding and storage have a footprint in the same frame as the room.
// Smaller objects are modelled in the local frame of the piece supporting them.
export function furnishLiving({ b, kind, seed, accent, block, rug, plant, lamp, scroll, vapour = [], use = () => {} }) {
  const side = seed & 1 ? 1 : -1
  const cedar = pick([0xa35731, 0x995031, 0xb87846, 0x914336])
  const walnut = tint(cedar, 0.53)
  const { table, kettle: iron, cup, slab, limb, boss, apron, sheet, cushion: pad, quilt, turndown, folded, pull, strap, jar, blade, bloom, posy } = craft(b)
  const box = (x, y, z, w, h, d, color = cedar, bevel = 0, m = WOOD) =>
    b.box(x, y, z, w, h, d, color, bevel, m)
  const cloth = (x, y, z, w, h, d, color, bevel = 0) => box(x, y, z, w, h, d, color, bevel, CLOTH)
  const post = (x, y, z, r, h, color, m = 0, n = 12) => cylinder(b, x, y, z, r, h, color, m, n)
  const bar = (a, c, r, color = walnut, m = WOOD) => b.pipe([a, c], r, color, m)
  const drop = (x, y, z, r, color, m = 0) => b.ball(x, y, z, r, r, r, color, m, 10)

  function bench(x, z, w, d, h) {
    block(x, z, w, d, h)
    table(x, z, w, d, h, cedar, walnut)
  }

  // Paulownia chests on a plinth: recessed drawers, iron corner straps and
  // drop handles on round plates.
  function chest(x, z, columns, rows, angle = 0) {
    const w = 1.04 * columns + 0.12, h = rows * 0.34 + 0.24
    block(x, z, angle ? 0.88 : w, angle ? w : 0.88, h)
    b.place(x, 0, z, angle, () => {
      box(0, 0.05, 0, w - 0.08, 0.1, 0.72, ink)
      box(0, h / 2 + 0.03, 0, w - 0.02, h - 0.1, 0.8, walnut, 0.02)
      slab(0, h - 0.04, 0, w + 0.06, 0.08, 0.9, cedar, { r: 0.03, lip: 0.02, k: 2 })
      apron(0, 0.12, 0.39, w - 0.1, 0.12, 0.075, walnut)
      for (const s of sides) {
        box(s * (w / 2 - 0.035), h / 2 + 0.03, 0.405, 0.07, h - 0.14, 0.05, cedar)
        for (const t of sides) strap(s * (w / 2 - 0.004), t > 0 ? h - 0.095 : 0.12, 0.436, s, t, 0.17)
      }
      for (let j = 0; j < rows; j++) for (let i = 0; i < columns; i++) {
        const X = 1.04 * (i - (columns - 1) / 2), y = j * 0.34 + 0.285
        box(X, y, 0.412, 0.955, 0.3, 0.06, tint(cedar, rand(0.82, 1.04)), 0.016)
        for (const s of columns > 4 ? [0] : sides) pull(X + s * 0.25, y + 0.025, 0.441, columns > 4 ? 1.35 : 1.2)
        boss(X, y + 0.04, 0.441, [[0.028, 0], [0.026, 0.01]], brass, METAL, 8)
      }
    })
    return h
  }

  function vase(x, y, z, size, flowers = false) {
    const glaze = pick(china), look = dice(x * 3 + z * 5 + y)
    jar(x, y, z, size, glaze, { shape: flowers ? [0, 1, 4][Math.floor(look(0, 3))] : Math.floor(look(0, 5)), n: size > 0.6 || flowers ? 24 : 16 })
    if (!flowers) return
    const ends = [], colors = []
    for (let i = -3; i <= 3; i++) {
      ends.push(V(i * 0.26, rand(1.38, 2.45), rand(-0.25, 0.25)))
      colors.push(pick([ivory, 0xffbbaf, 0xf97f7a]))
    }
    b.place(x, y, z, 0, () => posy(ends, V(0, 0.95, 0), x + z, colors), size)
  }

  function kettle(x, y, z, scale) {
    vapour.push(V(x + 0.32 * scale, y + 0.25 * scale, z).applyMatrix4(b.matrix))
    iron(x, y, z, scale)
  }
  function teaSet(x, y, z) {
    b.place(x, y, z, rand(-0.25, 0.25), () => {
      slab(0, 0.022, 0, 1.08, 0.036, 0.66, ink, { r: 0.09, lip: 0.012, k: 3 })
      slab(0, 0.042, 0, 1.02, 0.01, 0.6, red, { r: 0.07, lip: 0.003, k: 3 })
      const rim = array(20, i => {
        const a = (i * TAU) / 20, u = cos(a), v = sin(a)
        return V(0.535 * Math.sign(u) * abs(u) ** 0.24, 0.056, 0.325 * Math.sign(v) * abs(v) ** 0.24)
      })
      b.pipe([...rim, rim[0]], 0.017, ink, WOOD, 5)
      b.lathe(-0.23, 0.047, -0.06, [[0, 0.14], [0.012, 0.15]], brass, WOOD, 16)
      kettle(-0.23, 0.059, -0.06, 1)
      for (const s of sides) cup(0.25, 0.047, 0.16 * s)
      // A caddy with its scoop laid across the lid.
      b.lathe(0.02, 0.047, 0.2, [[0, 0.07], [0.012, 0.079], [0.1, 0.079], [0.105, 0.074], [0.11, 0.08], [0.15, 0.076], [0.158, 0.05]], (_, j) => (j < 3 ? 0x7d2a20 : j === 3 ? brass : 0x952f22), WOOD, 16)
      b.pipe([V(-0.06, 0.208, 0.24), V(0.05, 0.21, 0.18), V(0.1, 0.222, 0.155)], [0.006, 0.006, 0.014], 0xd9b16c, WOOD, 5)
    })
  }
  function cushion(x, z, c, yaw, dish) {
    use('kneel', x, 0.215, z, yaw, { meal: kind === 'ramen' ? 'ramen' : 'tea', dish })
    b.place(x, 0, z, rand(-0.08, 0.08), () => pad(0, 0.105, 0, 0.84, 0.22, 0.82, c))
  }

  // Folding screen in gold leaf. The plum branch, the mist and the hills run
  // from one hinged panel to the next.
  function screen(x, z) {
    block(x, z, 3.04, 0.44, 1.83)
    const W = 0.75, face = 0.036
    for (let i = 0; i < 4; i++) {
      b.place(x + (i - 1.5) * W, 0, z, i % 2 ? 0.41 : -0.41, () => {
        const leaf = dice(i * 3 + x)
        for (const s of sides) {
          box(s * 0.39, 0.925, 0, 0.038, 1.81, 0.064, ink)
          box(0, s > 0 ? 1.81 : 0.09, 0, 0.8, 0.045, 0.064, ink)
          for (const t of sides) {
            box(s * 0.383, 0.925 + t * 0.868, 0.03, 0.055, 0.075, 0.012, brass, 0, METAL)
            box(s * 0.345, 0.925 + t * 0.887, 0.03, 0.06, 0.038, 0.012, brass, 0, METAL)
          }
        }
        cloth(0, 0.95, 0, 0.752, 1.7, 0.056, 0xd9a854)
        cloth(0, 0.95, 0, 0.7, 1.64, 0.062, 0xb98f4d)
        const quad = (u0, v0, u1, v1, c, lift = 0) => b.face(V((u0 - 0.5) * W, v0, face + lift), V((u1 - 0.5) * W, v0, face + lift),
          V((u1 - 0.5) * W, v1, face + lift), V((u0 - 0.5) * W, v1, face + lift), c, CLOTH)
        for (let j = 0; j < 7; j++) for (let k = 0; k < 3; k++)
          quad(k / 3, 0.115 + j * 0.2387, (k + 1) / 3, 0.3537 + j * 0.2387, tint(i % 2 ? 0xeab857 : 0xf6cd74, leaf(0.93, 1.06)))
        // Banks of mist and a far ridge, drawn as strips with soft tops.
        const strip = (low, high, c, lift) => b.skin([low, high].map(f => array(9, k => V((k / 8 - 0.5) * 0.745, f(i + k / 8), face + lift))), c, CLOTH, false, false)
        strip(() => 0.115, u => 0.34 + 0.09 * sin(u * 2.3 + 1) + 0.05 * sin(u * 5.1), 0x71958a, 0.002)
        strip(() => 0.115, u => 0.2 + 0.07 * sin(u * 3.1 + 4), 0x355a63, 0.004)
        strip(u => 1.4 + 0.05 * sin(u * 2.9), u => 1.45 + 0.05 * sin(u * 2.9) + 0.07 * abs(sin(u * 3.9)), 0xffe9b4, 0.002)
        const line = u => 0.55 + (u + i) * 0.22 + 0.19 * sin(2 * (u + i))
        const thick = u => 0.062 - (i + u) * 0.012
        strip(u => line(u - i) - thick(u - i), u => line(u - i) + thick(u - i) * (0.8 + 0.3 * sin(u * 9)), 0x49302a, 0.007)
        for (let k = 0; k < 3; k++) {
          const u = 0.16 + 0.3 * k, y = line(u), s = k % 2 ? -0.6 : 1, tip = V((u - 0.5) * W + 0.1, y + s * leaf(0.17, 0.34), face + 0.007)
          b.tri(V((u - 0.5) * W - 0.016, y, face + 0.007), V((u - 0.5) * W + 0.02, y, face + 0.007), tip, 0x49302a, CLOTH)
        }
        for (let j = 0; j < 9; j++) {
          const u = rand(0.08, 0.92), h = line(u) + rand(-0.07, 0.12), c = pick([red, ivory]), r = leaf(0.036, 0.054)
          for (let k = 0; k < 5; k++) {
            const a = k * TAU / 5 + j, q = (t, e) => V((u - 0.5) * W + e * sin(t), h + e * cos(t), face + 0.01 + 0.0006 * j)
            b.face(q(a, 0.004), q(a + 0.52, r * 0.8), q(a, r), q(a - 0.52, r * 0.8), tint(c, k % 2 ? 1 : 0.92), CLOTH)
          }
          quad(0.5 + (u - 0.5) - 0.012, h - 0.009, 0.5 + (u - 0.5) + 0.012, h + 0.009, brass, 0.018)
        }
      })
    }
  }
  // Quilted bedding on a low slatted frame, the sheet folded back at the head.
  function futon(x, z, color) {
    block(x, z, 1.68, 2.74, 0.35)
    use('sleep', x, 0.379, z, 0, { name: 'Futon', radius: 2 })
    slab(x, 0.105, z, 1.76, 0.07, 2.8, walnut, { r: 0.05, lip: 0.02, k: 2 })
    for (const i of sides) for (const j of [-1, 0, 1]) box(x + i * 0.72, 0.035, z + j * 1.2, 0.13, 0.07, 0.24, ink)
    slab(x, 0.225, z, 1.62, 0.18, 2.68, ivory, { r: 0.14, lip: 0.06, k: 3, mat: CLOTH })
    for (const s of sides) b.pipe([-1.2, 0, 1.2].map(v => V(x + s * 0.812, 0.226, z + v)), 0.007, tint(ivory, 0.72), CLOTH, 4)
    quilt(x, 0.384, z + 0.31, 1.7, 2.1, 0.15, color, { motif: tint(color, 1.75), seed: x + z })
    turndown(x, 0.402, z - 0.66, 1.7, 0.34, 0.13, 0xfff3dc)
    pad(x, 0.395, z - 1.045, 1.02, 0.2, 0.47, 0xffe6c6, { tuft: null, ears: false, trim: tint(color, 1.2) })
  }

  // A pleated paper parasol hung up to dry, showing its bamboo ribs.
  function parasol(x, y, z, color) {
    b.place(x, y, z, 0, () => {
      const tip = (i, r) => V(sin(i * TAU / 32) * r, cos(i * TAU / 32) * r, 0.176 - 0.211 * r)
      b.skin([0.03, 0.13, 0.52, 0.547, 0.628, 0.66, 0.78].map(r =>
        array(32, i => tip(i, r))), (i, j) => {
        if (j === 2 || j === 4) return ivory
        if (j === 3 || !j) return brass
        return tint(color, i % 2 ? 1 : 0.86)
      }, CLOTH, false)
      for (let i = 0; i < 32; i++) bar(tip(i, 0.09), tip(i, 0.793), 0.007, walnut)
      drop(0, 0, 0.184, 0.067, ink)
    })
  }

  function home() {
    const x = -side * rand(0.48, 1.67), z = rand(-1.32, -0.3)
    const wide = (seed & 2) === 0
    rug(x, z, wide ? 4.65 : 3.83, 4.1, tint(accent, 0.82))
    bench(x, z, wide ? 2.98 : 2.17, 1.43, 0.55)
    teaSet(x, 0.55, z)
    for (const s of sides) {
      for (const u of wide ? [-0.73, 0.73] : [0]) cushion(x + u, z + s * 1.28, against(accent), s > 0 ? 0 : PI)
      if (wide) vase(x + s * 1.13, 0.55, z - s * 0.16, 0.33, s === 1)
    }
    const bed = side * 4.07
    futon(bed, -3.4, pick(dyes))
    screen(bed, -1.32)
    plant(2.84 * side, -4.97, 1.54)
    bench(0, -5.14, 4.28, 1.04, 0.39)
    use('sit', 0, 0.39, -4.92, PI, { name: 'Banc' })
    scroll(0, 2.12, -5.73, 1.49, 2.49)
    vase(1.32, 0.39, -5.12, 0.83, true)
    lamp(-1.43, 0.785, -5.13, 0.27, ivory)
    const h = chest(-side * 4, -5.15, 2, 4)
    parasol(-side * 4, 2.59, -5.649, pick([red, accent, 0x356b78]))
    vase(-side * 4.75, h, -5.11, 0.521)
    vase(-side * 4.41, h, -5.11, 0.364)
    const low = chest(5.2 * side, 2.98, 3, 2, -side * PI / 2)
    vase(5.16 * side, low, 3.95, 0.58, true)
    plant(-4.84 * side, 4.76, 2.14)
  }

  // A moon window painted in three layers on washi, with a circular cedar frame.
  function moon() {
    const r = 1.54
    b.place(0, 2.03, -5.715, 0, () => {
      b.ring(0, 0, 0, r, r, 0.092, walnut, WOOD, 64, 8)
      b.ring(0, 0, 0.042, r - 0.094, r - 0.094, 0.022, brass, METAL, 64)
      const point = i => V(r * cos(i * TAU / 64), r * sin(i * TAU / 64), -0.054)
      for (let i = 0; i < 64; i++) b.tri(V(0, 0, -0.054), point(i), point(i + 1), 0xffd996, LIGHT)
      b.ball(0.59 * side, 0.56, -0.035, 0.38, 0.38, 0.01, 0xf36432, LIGHT, 36)
      for (let j = 0; j < 3; j++) {
        const z = -0.019 + 0.015 * j
        const rows = [[], []]
        for (let i = 0; i <= 40; i++) {
          const a = i * PI / 40, x = -r * cos(a), y = r * sin(a)
          rows[0].push(V(x, -y, z))
          rows[1].push(V(x, y * (0.18 * cos(6 * a + j) + rand(-0.06, 0.06) - j * 0.29), z))
        }
        b.skin(rows, [0xb69b77, 0x61847c, 0x284959][j], CLOTH, false, false)
      }
    })
  }
  function tea() {
    moon()
    bench(0, -5.03, 4.35, 0.94, 0.39)
    for (const s of sides) {
      use('sit', 0.89 * s, 0.39, -4.86, PI, { name: 'Banc' })
      const h = chest(3.88 * s, -5.12, 2, 2)
      vase(4.29 * s, h, -5.06, 0.65, true)
      vase(3.66 * s, h, -5.04, 0.51)
      lamp(1.77 * s, 0.72, -4.9, 0.235, ivory)
      scroll(3.83 * s, 2.28, -5.73, 1.08, 1.97)
      plant(5.06 * s, 4.99, 2.14)
      for (const row of sides) {
        const x = s * 3.25 + 0.24 * row * side, z = 0.48 + row * 2.41
        rug(x, z, 3.87, 2.94, row === side ? accent : 0x516f5e)
        block(x, z, 1.55, 1.55, 0.51)
        roundTable(x, z)
        teaSet(x, 0.51, z)
        for (const u of sides) cushion(x + u * 1.35, z, pick(dyes), u * PI / 2)
      }
    }
    // The tetsubin hangs from a ceiling hook or rests on an iron trivet.
    const z = -2.94
    const hung = seed & 2
    block(0, z, 1.76, 1.45, hung ? 3.8 : 1.31)
    hearth(z)
    kettle(0, 0.59, z, 1.72)
    if (hung) {
      // Pot hook in a bamboo sleeve, with a carved fish as its counterweight.
      bar(V(0, 1.34, z), V(0, 4.63, z), 0.022, ink, METAL)
      b.pipe([V(0, 1.42, z), V(0.05, 1.36, z), V(0.045, 1.31, z), V(-0.01, 1.3, z)], 0.02, ink, METAL)
      post(0, 2.3, z, 0.062, 2.33, 0xb08a4a, WOOD, 16)
      for (const y of [2.32, 2.9, 3.5, 4.1]) post(0, y, z, 0.071, 0.035, 0x8b6a36, WOOD, 16)
      fish(0, 2.12, z)
    } else {
      b.place(0, 0.564, z, [PI / 2, 0, 0], () => b.ring(0, 0, 0, 0.231, 0.231, 0.026, ink, METAL, 24, 6))
      for (let i = 0; i < 3; i++) {
        const a = i * TAU / 3 + 0.5, at = (r, y) => V(r * sin(a), y, z + r * cos(a))
        b.pipe([at(0.22, 0.56), at(0.25, 0.46), at(0.3, 0.4)], [0.022, 0.018, 0.026], ink, METAL)
      }
    }
  }
  // A thick round top on a turned pedestal with four carved feet.
  function roundTable(x, z) {
    b.lathe(x, 0, z, curve([[0.09, 0.2], [0.14, 0.24], [0.22, 0.17], [0.32, 0.14], [0.4, 0.23], [0.43, 0.5]], 2), walnut, WOOD, 24)
    b.lathe(x, 0, z, [[0.43, 0.8], [0.445, 0.85], [0.475, 0.876], [0.495, 0.872], [0.51, 0.85]], (_, j) => (j === 1 ? walnut : cedar), WOOD, 44)
    b.place(x, 0.5105, z, [-PI / 2, 0, 0], () => b.ring(0, 0, 0, 0.79, 0.79, 0.004, walnut, WOOD, 44, 3))
    for (let i = 0; i < 4; i++) b.place(x, 0, z, (i + 0.5) * PI / 2, () =>
      b.pipe([V(0, 0.16, 0.12), V(0, 0.17, 0.27), V(0, 0.09, 0.41), V(0, 0.035, 0.52), V(0, 0.03, 0.58)], [0.07, 0.066, 0.05, 0.038, 0.045], walnut, WOOD, 8))
  }
  // Sunken charcoal hearth: mitred kerb, raked ash and a glowing heap.
  function hearth(z) {
    for (const s of sides) {
      slab(s * 0.8, 0.17, z, 0.16, 0.34, 1.45, walnut, { r: 0.025, lip: 0.02 })
      slab(0, 0.17, z + s * 0.645, 1.44, 0.34, 0.16, walnut, { r: 0.02, lip: 0.02 })
      for (const t of sides) box(s * 0.8, 0.342, z + t * 0.645, 0.11, 0.006, 0.11, brass, 0, METAL)
    }
    const ash = (u, v) => V((u - 0.5) * 1.44, 0.27 + 0.055 * Math.exp(-((u - 0.5) ** 2 + (v - 0.5) ** 2) * 16) + 0.007 * sin(v * 60) * (u < 0.2 || u > 0.8), z + (v - 0.5) * 1.13)
    sheet(10, 22, ash, 0xb3aa9b, 0)
    b.lathe(0, 0.3, z, [[0, 0.4], [0.03, 0.47], [0.09, 0.5], [0.1, 0.48], [0.05, 0.42]], ink, METAL, 28)
    b.lathe(0, 0.33, z, [[0, 0.42], [0.03, 0.4], [0.055, 0.2]], 0x6e4a3f, 0, 16)
    for (let i = 0; i < 34; i++) {
      const x = rand(-0.31, 0.31), d = rand(-0.27, 0.27), hot = !(i % 3)
      b.place(x, 0.41, z + d, [i * 1.7, i * 2.3, 0.4 * sin(i)], () => {
        if (hot) b.ball(0, 0, 0, 0.076, 0.05, 0.056, i % 2 ? 0xff5d1e : 0xff8a2c, LIGHT, 8)
        else b.lathe(0, -0.055, 0, [[0, 0.03], [0.015, 0.042], [0.095, 0.042], [0.11, 0.03]], i % 2 ? ink : 0x47414a, 0, 8)
      })
    }
    // Iron chopsticks for the embers, stuck upright in the ash.
    for (const s of sides) b.pipe([V(0.56 + s * 0.03, 0.27, z + 0.3), V(0.6 + s * 0.012, 0.72, z + 0.36)], [0.006, 0.01], ink, METAL)
  }
  function fish(x, y, z) {
    b.place(x, y, z, [0, 0, 0.06], () => {
      const loft = [[-0.36, 0.09, 0.012], [-0.27, 0.03, 0.018], [-0.1, 0.075, 0.04], [0.08, 0.095, 0.05], [0.24, 0.06, 0.042], [0.33, 0.012, 0.012]]
      b.skin(loft.map(([X, h, d]) => array(10, i => V(X, h * cos(i * TAU / 10), d * sin(i * TAU / 10)))), i => tint(walnut, i % 5 ? 1.15 : 0.9), WOOD)
      for (const s of sides) drop(0.24, 0.02, s * 0.038, 0.012, brass, METAL)
    })
  }

  // Service counter: thick front edge, half-round battens between a plinth and
  // a moulded rail, and carved corbels carrying the overhang.
  function counter(x, z, w) {
    block(x, z, w, 1.16, kind === 'ramen' ? 1.07 : 1.37)
    if (kind === 'ramen') {
      // A seated camera can look back through the gap under the curtain.
      block(x, z - 0.28, 8.29, 0.14, 3.35, 2.19)
      for (const s of sides) block(s * 3.84, z - 0.28, 0.19, 0.19, 3.32)
    }
    box(x, 0.49, z, w - 0.32, 0.98, 0.86, walnut)
    slab(x, 1.005, z, w, 0.11, 1.16, tint(cedar, 1.33), { r: 0.07, lip: 0.035, k: 3 })
    let n = 0
    for (let u = -w / 2 + 0.23; u < w / 2 - 0.21; u += 0.13) {
      const c = tint(cedar, rand(0.7, 0.99)), X = x + u
      b.skin([0.16, 0.84].map(y => array(5, i => V(X - 0.062 * cos(i * PI / 4), y, z + 0.425 + 0.04 * sin(i * PI / 4)))), i => tint(c, [0.55, 0.9, 1.1, 1, 0.6][i]), WOOD, true, false)
      if (n++ % 11 === 5) limb([[X, 0.955, z + 0.5, 0.075, 0.1], [X, 0.86, z + 0.495, 0.07, 0.085], [X, 0.77, z + 0.468, 0.055, 0.03]], walnut)
    }
    slab(x, 0.08, z + 0.03, w - 0.2, 0.16, 0.9, ink, { r: 0.03, lip: 0.025 })
    slab(x, 0.885, z + 0.02, w - 0.24, 0.075, 0.93, walnut, { r: 0.03, lip: 0.02 })
    box(x, 0.846, z + 0.482, w - 0.31, 0.013, 0.013, brass, 0, METAL)
  }

  const bowlShape = [[0, 0.1], [0.026, 0.096], [0.034, 0.11], [0.08, 0.178], [0.15, 0.226], [0.206, 0.246], [0.244, 0.258], [0.248, 0.252], [0.225, 0.236]]
  function bowl(x, y, z) {
    const b = new Batch()
    const plume = vapour.push(V(x, y + 0.186, z)) - 1
    b.lathe(x, y, z, [[0, 0.2], [0.006, 0.25], [0.017, 0.256], [0.012, 0.236]], (_, j) => (j > 2 ? red : ink), WOOD, 24)
    b.place(x, y + 0.012, z, rand(-0.49, 0.49), () => {
      b.lathe(0, 0, 0, bowlShape, (i, j) => (j === 5 || j === 0 ? red : j === 4 && i % 4 < 2 ? tint(ivory, 0.86) : ivory), 0, 28)
      cylinder(b, 0, 0.208, 0, 0.235, 0.006, 0xb26a2f, 0, 22)
      // Noodles coil round the bowl, some of them breaking the surface.
      for (let i = 0; i < 7; i++) {
        const r = 0.045 + i * 0.025
        b.pipe(array(9, j => V(r * cos(j * 0.72 + i * 1.3) - 0.015, 0.217 + 0.011 * sin(j * 1.9 + i), r * sin(j * 0.72 + i * 1.3))), 0.0105, i % 2 ? 0xf6c868 : 0xffdb8b, 0, 5)
      }
      // Two slices of pork, half an egg, a sheet of nori and chopped onions.
      for (const s of sides) b.place(-0.09 + 0.02 * s, 0.232 + 0.008 * s, 0.075 + 0.05 * s, [0.22, 0.5 * s, 0.1], () => {
        b.lathe(0, 0, 0, [[0, 0.076], [0.012, 0.08], [0.018, 0.074]], (_, j) => (j === 1 ? 0x8d4a2c : 0xd99a78), 0, 14)
        b.lathe(0, 0.0185, 0, [[0, 0.04, 0.026], [0.002, 0.036, 0.022]], 0xf0cdb0, 0, 10)
      })
      b.ball(0.089, 0.23, 0.077, 0.055, 0.031, 0.072, ivory, 0, 14)
      b.ball(0.089, 0.244, 0.077, 0.031, 0.021, 0.035, 0xff9321, 0, 10)
      b.place(0.02, 0.262, -0.175, [-0.32, 0.1, 0.06], () => b.box(0, 0, 0, 0.15, 0.12, 0.005, 0x26382f))
      for (let i = 0; i < 12; i++) {
        const X = rand(-0.151, 0) + 0.075, Z = rand(-0.092, 0.095) * 0.7 - 0.045
        b.lathe(X, 0.227, Z, [[0, 0.013], [0.009, 0.014], [0.009, 0.007]], i % 2 ? 0x5c8539 : 0x9bbf5a, 0, 7)
      }
      for (const s of sides)
        b.pipe([V(-0.02, 0.219, -0.06), V(0.286 + s * 0.047, 0.564, -0.224)], [0.006, 0.011], walnut, WOOD)
    }, 0.68)
    return { batch: b, plume }
  }
  // Round seat on four splayed legs, joined by a brass foot ring.
  function barStool(x, z, hue) {
    for (let i = 0; i < 4; i++) {
      const a = (i + 0.5) * PI / 2, at = (r, y) => [x + r * sin(a), y, z + r * cos(a)]
      limb([[...at(0.16, 0.6), 0.075], [...at(0.205, 0.3), 0.06], [...at(0.252, 0.02), 0.047], [...at(0.254, 0), 0.054]], walnut)
      drop(x + 0.236 * sin(a), 0.24, z + 0.236 * cos(a), 0.022, brass, METAL)
    }
    b.place(x, 0.24, z, [PI / 2, 0, 0], () => b.ring(0, 0, 0, 0.228, 0.228, 0.015, brass, METAL, 24, 6))
    b.lathe(x, 0.545, z, [[0, 0.2], [0.03, 0.262], [0.058, 0.274], [0.066, 0.26]], cedar, WOOD, 26)
    b.lathe(x, 0.605, z, [[0, 0.262], [0.018, 0.288], [0.032, 0.283], [0.06, 0.29], [0.09, 0.262], [0.107, 0.19], [0.108, 0.09], [0.094, 0.03]],
      (i, j) => (j === 1 ? brass : tint(hue, j < 3 ? 0.75 : j > 5 ? 0.92 : i % 4 ? 1.06 : 0.96)), CLOTH, 28)
    drop(x, 0.7, z, 0.021, brass, METAL)
  }
  function ramen() {
    const z = -1.71, seat = z + 1.07, hue = pick([red, red, 0x253750])
    counter(0, z, 7.72)
    rug(0, seat, 7.62, 1.39, hue)
    for (let i = 0; i < 6; i++) {
      const x = (i - 2.5) * 1.18
      block(x, seat, 0.62, 0.62, 0.69)
      barStool(x, seat, hue)
      use('sit', x, 0.713, seat, 0, { meal: 'ramen', dish: bowl(x, 1.06, z + 0.205) })
      if (i % 2) vase(x - 0.54, 1.06, z - 0.17, 0.313)
      else condiments(x + 0.36, 1.06, z - 0.1)
    }
    // Split noren hanging by loops from a bamboo pole, hems stitched in white.
    b.place(0, 3.27, z - 0.28, [0, 0, PI / 2], () => {
      b.lathe(0, 0, 0, [[-4.14, 0.05], [-4.12, 0.062], [4.12, 0.062], [4.14, 0.05]], 0xa9823f, WOOD, 12)
      for (let i = -5; i <= 5; i++) post(0, i * 0.8 - 0.02, 0, 0.069, 0.04, 0x80602f, WOOD, 12)
    })
    for (let i = 0; i < 8; i++) {
      const x = (i - 3.5) * 0.91, y = 2.747 + rand(-0.023, 0.023), c = tint(hue, rand(0.87, 1.09))
      const rows = [0, 0.045, 0.05, 0.3, 0.55, 0.8, 0.935, 0.94, 1]
      b.skin(rows.map((v, j) => array(8, k => {
        const u = k / 7 - 0.5
        return V(x + u * (0.872 - 0.03 * v), y + 0.5 - v * 1.02 - 0.02 * v * sin(u * 5 + i), z - 0.28 + 0.02 * v * sin(u * 9 + i * 2.1) - 0.012 * v)
      })), (k, j) => (j === 1 || j === 7 ? ivory : tint(c, 0.9 + 0.14 * sin(k * 1.35 + i) ** 2)), CLOTH, true, false)
      for (const u of [-0.32, 0, 0.32]) b.pipe([V(x + u, 3.235, z - 0.355), V(x + u, 3.345, z - 0.28), V(x + u, 3.235, z - 0.205)], [0.03, 0.03, 0.03], c, CLOTH, 4)
      if (i > 1 && i < 6) sign(b, x, y, z - 0.238, 0.67, 0.62, 36 + i)
      else b.ring(x, y, z - 0.242, 0.235, 0.235, 0.022, brass, CLOTH, 32, 4)
    }
    for (const s of sides) {
      box(s * 3.84, 1.66, z - 0.28, 0.19, 3.32, 0.19, walnut, 0.02)
      slab(s * 3.84, 0.09, z - 0.28, 0.25, 0.18, 0.25, ink, { r: 0.03, lip: 0.025 })
      b.pipe([V(s * 3.72, 3.2, z - 0.24), V(s * 3.72, 3.27, z), V(s * 3.72, 3.25, z + 0.3), V(s * 3.72, 3.18, z + 0.41)], [0.044, 0.04, 0.032, 0.026], walnut, WOOD, 8)
      bar(V(s * 3.72, 3.2, z + 0.41), V(s * 3.72, 2.86, z + 0.41), 0.012, ink)
      lamp(s * 3.72, 2.39, z + 0.41, 0.35, 0xff5124)
      // A low dining booth at each window.
      const x = s * 4.12
      rug(x, 2.79, 2.87, 3.53, accent)
      bench(x, 2.79, 2.16, 1.25, 0.52)
      condiments(x, 0.52, 2.79)
      for (const t of sides) {
        const dish = bowl(x + t * 0.47, 0.52, 2.79 + t * 0.21)
        cushion(x, 2.79 + t * 1.119, hue, t > 0 ? 0 : PI, dish)
      }
      plant(5.04 * s, -4.58, 1.66)
    }
    const h = chest(0, -5.15, 8, 2)
    for (let i = -4; i <= 4; i++) {
      const x = i * 0.9
      if (i % 2) kettle(x, h, -5.12, 1.37)
      else b.lathe(x, h, -5.12, array(5, j => [[0.05 * j, 0.1], [0.05 * j + 0.014, 0.13], [0.05 * j + 0.043, 0.23], [0.05 * j + 0.043, 0.233], [0.05 * j + 0.052, 0.242]]).flat().concat([[0.248, 0.22], [0.215, 0.12]]),
        (_, j) => (j % 5 > 2 && j < 25 ? (i % 4 ? 0x3c6d86 : red) : j % 5 === 0 ? tint(ivory, 0.62) : ivory), 0, 20)
      const id = [25, 24, 11, 28, 3, 9, 6, 14, 17][i + 4], c = id % 3 ? ivory : hue
      // Menu boards hang from two cords, a wooden slat at each end.
      for (const s of sides) {
        box(x, 2.02 + s * 0.53, -5.655, 0.64, 0.055, 0.075, walnut, 0.012)
        bar(V(x + s * 0.2, 2.54, -5.65), V(x + s * 0.03, 2.74, -5.7), 0.007, brass, CLOTH)
      }
      sheet(4, 6, (u, v) => V(x + (u - 0.5) * 0.584, 1.5 + v * 1.04, -5.655 + 0.012 * sin(v * 5 + i)), c)
      sign(b, x, 2.02, -5.628, 0.425, 0.843, id)
      drop(x, 2.745, -5.7, 0.026, ink, METAL)
    }
  }
  // Soy bottle, chilli pot and a jar of chopsticks.
  function condiments(x, y, z) {
    b.lathe(x - 0.1, y, z, [[0, 0.036], [0.01, 0.042], [0.09, 0.043], [0.125, 0.022], [0.14, 0.019], [0.143, 0.027], [0.16, 0.024]], (_, j) => (j > 4 ? red : 0x32201d), 0, 14)
    b.lathe(x, y, z + 0.05, [[0, 0.032], [0.05, 0.043], [0.066, 0.038], [0.074, 0.043], [0.09, 0.02], [0.1, 0.01]], (_, j) => (j > 2 ? walnut : 0xb3452c), 0, 14)
    b.lathe(x + 0.1, y, z - 0.02, [[0, 0.043], [0.11, 0.047], [0.11, 0.038], [0.03, 0.035]], (_, j) => (j ? 0x4f7f7c : ivory), 0, 14)
    for (let i = 0; i < 7; i++) {
      const a = i * 2.4
      b.pipe([V(x + 0.1 + 0.012 * sin(a), y + 0.03, z - 0.02 + 0.012 * cos(a)), V(x + 0.1 + 0.05 * sin(a), y + 0.2 + 0.012 * (i % 3), z - 0.02 + 0.05 * cos(a))], [0.004, 0.0065], i % 2 ? 0xd9a566 : red, WOOD, 4)
    }
  }

  function inn() {
    const desk = -2.91 * side
    counter(desk, -2.93, 4.14)
    // Pigeonholes with a hook, a key and its wooden tag. A few rooms are taken.
    box(desk, 2.13, -5.75, 3.3, 1.95, 0.05, tint(walnut, 0.7))
    for (let i = -3; i <= 4; i++) box(desk + (i - 0.5) * 0.451, 2.13, -5.65, 0.034, 1.9, 0.17, cedar)
    for (let j = 0; j < 4; j++) box(desk, 1.222 + j * 0.604, -5.65, 3.2, 0.034, 0.17, cedar)
    for (const s of sides) {
      box(desk + s * 1.62, 2.13, -5.66, 0.09, 2.02, 0.22, walnut, 0.012)
      slab(desk, 2.13 + s * 0.985, -5.65, 3.5, 0.09, 0.27, walnut, { r: 0.03, lip: 0.02 })
    }
    for (let i = -3; i <= 3; i++) for (let j = 0; j < 3; j++) {
      const x = desk + i * 0.451, y = 1.59 + j * 0.604
      b.pipe([V(x, y + 0.075, -5.73), V(x, y + 0.08, -5.63), V(x, y + 0.115, -5.6)], 0.013, brass, METAL)
      if (rand() < 0.27) continue
      b.ring(x, y + 0.018, -5.625, 0.044, 0.05, 0.008, brass, METAL, 14)
      box(x + 0.062, y - 0.1, -5.63, 0.018, 0.17, 0.014, 0xb8b3a6, 0, METAL)
      for (const v of [-0.15, -0.178]) box(x + 0.085, y + v, -5.63, 0.04, 0.016, 0.014, 0xb8b3a6, 0, METAL)
      slab(x - 0.035, y - 0.15, -5.612, 0.13, 0.22, 0.024, ivory, { r: 0.012, lip: 0.02 })
      sign(b, x - 0.035, y - 0.16, -5.597, 0.105, 0.13, 10)
    }
    lamp(desk - 1.52, 1.38, -2.98, 0.22, 0xffc672)
    vase(desk + 1.48, 1.06, -2.96, 0.507, true)
    // The guest book lies open, pages curling up from the spine.
    slab(desk - 0.51, 1.072, -2.9, 0.78, 0.024, 0.5, 0x7c2d26, { r: 0.02, lip: 0.008, mat: CLOTH })
    for (const s of sides) {
      const X = u => desk - 0.51 + s * u * 0.365, page = u => 1.086 + 0.052 * sin(PI * Math.min(1, u * 1.1 + 0.08)) ** 0.7
      sheet(6, 1, (u, v) => V(X(u), page(u), -2.9 + (v - 0.5) * 0.46), ivory, 0)
      b.skin([0, 1].map(v => array(7, i => V(X(i / 6), v ? page(i / 6) : 1.084, -2.67))), tint(ivory, 0.8), 0, false, false)
      for (let j = 0; j < 5; j++) {
        const u = 0.22 + 0.15 * j, l = rand(0.18, 0.33)
        b.face(V(X(u) - 0.007, page(u) + 0.004, -3.09), V(X(u) + 0.007, page(u) + 0.004, -3.09), V(X(u) + 0.006, page(u) + 0.004, -3.09 + l), V(X(u) - 0.006, page(u) + 0.004, -3.09 + l), ink)
      }
      futon(3.13 * side + 1.09 * s, -3.49, accent)
    }
    b.pipe([V(desk - 0.51, 1.12, -3.1), V(desk - 0.49, 1.13, -2.9), V(desk - 0.5, 1.1, -2.6)], 0.006, red, CLOTH, 4)
    // Brass bell with a turned handle on its cushion.
    b.lathe(desk + 0.3, 1.06, -2.69, [[0, 0.15], [0.02, 0.17], [0.05, 0.155], [0.06, 0.11]], 0x8c2d27, CLOTH, 20)
    b.lathe(desk + 0.3, 1.11, -2.69, [[0, 0.115], [0.012, 0.118], [0.03, 0.1], [0.075, 0.086], [0.115, 0.055], [0.13, 0.018], [0.165, 0.015], [0.18, 0.03], [0.215, 0.024], [0.225, 0.008]], (_, j) => (j > 6 ? walnut : brass), METAL, 22)
    screen(3.65 * side, -1.28)
    scroll(3.13 * side, 2.07, -5.73, 1.373, 2.345)
    for (const s of sides) {
      box(s * 0.49, 2.53, -5.67, 0.085, 1.36, 0.1, walnut, 0.012)
      box(0, 2.53 + s * 0.635, -5.67, 1.16, 0.085, 0.11, walnut, 0.012)
    }
    box(0, 2.53, -5.7, 0.93, 1.22, 0.05, ivory)
    sign(b, 0, 2.53, -5.668, 0.789, 0.819, 10)
    rug(0, 1.48, 2.89, 6.46, accent)
    bench(3.74 * side, 2.91, 2.52, 1.19, 0.49)
    teaSet(3.74 * side, 0.49, 2.91)
    for (const s of sides) cushion(3.74 * side, 2.91 + 1.136 * s, pick(dyes), s > 0 ? 0 : PI)
    plant(-4.84 * side, 4.97, 2.28)
    const h = chest(-5.09 * side, 1.91, 3, 2, side * PI / 2)
    for (let i = -1; i <= 1; i++) vase(-5.16 * side, h, 1.91 + i, rand(0.47, 0.74), i === 1)
  }

  // Persimmons, apples, mandarins and yuzu, told apart by their shape.
  function fruit(x, y, z, r, c, sort) {
    const squash = [0.8, 0.96, 0.86, 0.9, 0.84][sort], lobes = [4, 5, 0, 0, 0][sort], dent = [0.1, 0.24, 0.12, 0.08, 0.1][sort]
    const rows = array(7, j => {
      const a = (j / 6 - 0.5) * PI
      return [r * squash * (sin(a) - (j > 4 ? dent * (j - 4) / 2 : 0)), r * Math.max(0.06, cos(a)) * (j === 5 ? 1.1 : 1)]
    })
    b.lathe(x, y, z, rows, (i, j) => tint(c, 0.72 + 0.07 * j + 0.06 * sin(i * 0.9 + x * 40)), 0, 12, lobes ? (p, a) => p.multiplyScalar(1 + 0.05 * cos(a * lobes)).setY(p.y / (1 + 0.05 * cos(a * lobes))) : null)
    const top = y + r * squash * (1 - dent)
    if (sort === 1) b.pipe([V(x, top - 0.01, z), V(x + 0.012, top + 0.045, z + 0.006)], 0.006, 0x5a3b26, WOOD, 4)
    if (sort) blade(V(x, top, z), x * 31 + z * 17, 0.085, 0.045, 0.5, 0.9, 0x4f7a37, 2)
    else for (let k = 0; k < 4; k++) blade(V(x, top - 0.002, z), k * PI / 2 + x * 9, 0.062, 0.05, 0.12, 0.5, 0x5e7a3b, 1)
  }
  function shop() {
    counter(0, -2.68, 5.79)
    for (const s of sides) {
      const h = chest(s * 4.18, -5.06, 2, 3)
      vase(s * 4.58, h, -5, 0.632, true)
      vase(s * 3.89, h, -5, 0.735)
      lamp(s * 2.31, 1.425, -2.67, 0.25, 0xffb86c)
      const x = s * 3.25, z = 1.12 + s * side * 0.57
      bench(x, z, 2.13, 2.75, 0.81)
      for (let i = -1; i <= 1; i++) for (const u of sides) {
        const X = x + 0.495 * u, Z = z + 0.865 * i
        crate(X, 0.81, Z)
        if (s === side) {
          const c = pick([0xe95132, 0xfeaf33, 0xbbd764, 0x749d44, 0xe7be55]), sort = { 0xe95132: i ? 0 : 1, 0xfeaf33: 2, 0xbbd764: 3, 0x749d44: 1, 0xe7be55: 4 }[c]
          for (let j = 0; j < 12; j++) {
            const a = X + (j % 4 - 1.5) * 0.194, d = Z + (Math.floor(j / 4) - 1) * 0.217
            const r = rand(0.087, 0.111), shade = tint(c, rand(0.85, 1.13))
            fruit(a, 0.858 + r * 0.9, d + 0.02 * (j % 2), r * 1.02, shade, sort)
          }
        } else {
          for (let j = 0; j < 4; j++) folded(X + 0.008 * sin(j * 5 + i), 0.866 + 0.108 * j, Z, 0.69 - 0.012 * j, 0.106, 0.51, pick(dyes))
          // Paper band and a price label tied over the pile.
          for (const t of sides) sheet(1, 6, (a, v) => V(X + 0.164 + (a - 0.5) * 0.08, 0.87 + v * 0.43, Z + t * 0.26), ivory)
          cloth(X + 0.164, 1.303, Z, 0.08, 0.006, 0.52, ivory)
          b.pipe([V(X - 0.15, 1.304, Z - 0.26), V(X - 0.15, 1.31, Z), V(X - 0.15, 1.304, Z + 0.26)], 0.009, brass, CLOTH, 4)
        }
      }
      plant(4.76 * s, 4.84, 1.93)
    }
    box(0, 1.51, -5.6, 5.48, 3.02, 0.1, walnut)
    block(0, -5.25, 5.63, 0.92, 3.04)
    for (const x of [-2.76, -1.17, 1.17, 2.76]) {
      box(x, 1.5, -5.25, 0.085, 3, 0.84, cedar, 0.012)
      box(x, 0.06, -4.83, 0.11, 0.12, 0.06, ink)
    }
    for (let j = 0; j < 4; j++) {
      const y = 0.27 + j * 0.69
      slab(0, y - 0.045, -5.25, 5.63, 0.09, 0.92, cedar, { r: 0.025, lip: 0.02 })
      for (const k of [-1, 0, 1]) apron(k * 1.965, y - 0.088, -4.82, k ? 1.5 : 2.25, 0.09, 0.075, walnut)
      for (let i = -5; i <= 5; i++) vase(i * 0.467, y, -5.17, rand(0.35, 0.565))
    }
    slab(0, 2.985, -5.25, 5.76, 0.11, 0.98, cedar, { r: 0.03, lip: 0.03 })
    for (const k of [-1, 0, 1]) apron(k * 1.965, 2.93, -4.82, k ? 1.5 : 2.25, 0.1, 0.085, walnut)
    for (let i = -2; i <= 2; i++) vase(i * 0.716, 1.06, -2.72, rand(0.36, 0.621), !i)
    rug(0, -1.39, 5.75, 1.28, accent)
  }
  // Open crate of thin boards on a bed of straw, with rope handles.
  function crate(x, y, z) {
    const c = tint(cedar, 1.33)
    box(x, y + 0.012, z, 0.9, 0.024, 0.76, walnut)
    box(x, y + 0.034, z, 0.84, 0.02, 0.7, 0xc79d55, 0, CLOTH)
    for (const s of sides) {
      for (const h of [0.045, 0.12]) box(x, y + h, z + s * 0.385, 0.934, 0.062, 0.024, tint(c, h > 0.1 ? 1 : 0.88), 0.006)
      for (const h of [0.045, 0.12]) box(x + s * 0.455, y + h, z, 0.024, 0.062, 0.75, tint(c, h > 0.1 ? 0.96 : 0.86), 0.006)
      for (const t of sides) box(x + s * 0.435, y + 0.08, z + t * 0.36, 0.045, 0.15, 0.045, walnut)
      b.pipe([V(x + s * 0.468, y + 0.13, z - 0.11), V(x + s * 0.5, y + 0.08, z - 0.06), V(x + s * 0.5, y + 0.08, z + 0.06), V(x + s * 0.468, y + 0.13, z + 0.11)], 0.013, 0xc79d55, CLOTH, 5)
    }
  }

  // Sloping branches and tiers of spring blossom or autumn foliage above a koi pool.
  function garden() {
    const blossom = seed & 2 ? [0xd36046, 0xee733a, 0xffae42, 0xffda73] : [0xda788e, 0xf6a3b3, 0xffb5c3, 0xffd9d4]
    const z = -3.2
    block(0, z, 8.86, 3.62, 3.44)
    box(0, 0.215, z, 8.86, 0.43, 3.62, walnut, 0.055)
    box(0, 0.431, z, 8.5, 0.029, 3.29, 0x28797a, 0, WATER)
    for (let i = -10; i <= 10; i++) {
      const x = i * 0.402
      for (const s of sides) {
        const w = rand(0.23, 0.32), h = rand(0.103, 0.213), c = pick([0x455b52, 0x707971, 0x615853, 0x928572])
        boulder(x, 0.46, z + s * 1.662, w, h, 0.221, c, i * 2 + s)
      }
    }
    for (let i = 0; i < 13; i++) {
      const x = rand(-3.64, 3.64), u = z + rand(-1.11, 1.11)
      b.place(x, 0.45, u, rand(0, TAU), () => {
        if (i % 3) lily(pick([0x739c54, 0x89b448, 0x669058]), i)
        else koi(i)
      })
    }
    const root = V(1.69 * side, 0.62, z), fork = V(1.98 * side, 1.91, z - 0.11)
    b.ball(root.x, 0.46, z, 1.13, 0.391, 0.96, 0x466438, 0, 18, (p, a, j) => p.multiplyScalar(1 + 0.05 * sin(a * 3 + j) + 0.03 * sin(a * 7)))
    for (let i = 0; i < 46; i++) {
      // Tufts of moss break the outline of the mound.
      const a = i * 2.399, r = 0.25 + 0.68 * ((i * 7) % 11) / 11
      blade(V(root.x + r * sin(a) * 1.08, 0.44 + 0.39 * Math.sqrt(1 - r * r), z + r * cos(a) * 0.9), a, 0.15, 0.04, 1.1, 1.2, i % 3 ? 0x5d7f3c : 0x7f9b49, 2)
    }
    // Twisted trunk, flaring into roots that grip the mound.
    b.pipe([V(root.x, 0.6, z), V(root.x - side * 0.03, 0.84, z + 0.03), V(side * 1.53, 1.12, z + 0.05), V(side * 1.56, 1.42, z - 0.02), V(side * 1.76, 1.7, z - 0.1), fork],
      [0.36, 0.25, 0.215, 0.19, 0.17, 0.15], walnut, WOOD, 14)
    for (let i = 0; i < 6; i++) {
      const a = i * 1.05 + 0.3, at = (r, y) => V(root.x + r * sin(a), y, z + r * cos(a) * 0.9)
      b.pipe([at(0.1, 0.98), at(0.27, 0.84), at(0.46, 0.8), at(0.66, 0.71)], [0.1, 0.09, 0.058, 0.02], walnut, WOOD, 7)
    }
    for (let i = 0; i < 9; i++) {
      const a = i * TAU / 9
      const x = root.x + (cos(a) * 2.19 - 0.45) * side, v = z + 1.25 * sin(a)
      const byLamp = Math.hypot(x - 2.65 * side, v + 2.45) < 1.24
      const y = byLamp ? 2.34 : rand(2.46, 3.31)
      const joint = fork.clone().lerp(V(x, y, v), 0.57)
      joint.y -= rand(0, 0.49)
      b.pipe([fork, fork.clone().lerp(joint, 0.5).add(V(0, -0.05, 0)), joint, V(x, y, v)], [0.115, 0.094, 0.07, 0.024], walnut, WOOD, 7)
      for (let j = 0; j < 37; j++) {
        const t = rand(0, TAU), radius = rand(0, 0.89)
        const h = rand(-0.204, 0.382) - radius * 0.261
        const w = rand(0.18, 0.346), k = rand(0.096, 0.211), d = rand(0.224, 0.361)
        // The heart of each spray is a shaded cushion. Open flowers cover it.
        const c = blossom[Math.floor((h + 0.47) * 4.65)]
        if (j % 2) spray(x + cos(t) * radius, y + h, v + sin(t) * radius, w * 0.76, k * 0.8, d * 0.76, tint(c, 0.86), j)
        for (let n = 0; n < 7; n++) {
          const e = n * 1.31 + j, at = V(x + cos(t) * radius + w * sin(e), y + h + k * (0.75 - 0.3 * (n % 4)), v + sin(t) * radius + d * cos(e))
          blossoms(at, V(cos(t) * radius + 0.7 * sin(e), 0.45, sin(t) * radius + 0.7 * cos(e)), 0.105 + 0.02 * (n % 3), tint(c, 1.06))
        }
      }
      // Smaller flowers open along the twigs, beyond the dense crown.
      for (let j = 0; j < 217; j++) {
        const a = rand(0, TAU), r = rand(0.32, 1.208), h = rand(-0.385, 0.542) - 0.214 * r
        const size = rand(0.055, 0.092), tilt = rand(-0.2, 0.9)
        blossoms(V(x + r * cos(a), y + h, v + r * sin(a)), V(cos(a + 2 * tilt), 0.3 + tilt, sin(a + 2 * tilt)), size, pick(blossom))
      }
    }
    toro(-side * 2.91, z)
    // Split bamboo behind the pool, lashed to two rails.
    for (let i = -21; i <= 21; i++) {
      const h = rand(2.81, 3.63)
      const c = tint(0x92975c, rand(0.67, 1.11)), first = rand(0.15, 0.55), rows = [[0, 0.084]]
      for (let y = first; y < h; y += 0.61) rows.push([y - 0.02, 0.083], [y, 0.094], [y + 0.02, 0.083])
      rows.push([h, 0.084], [h + 0.05, 0.07])
      b.lathe(i * 0.22, 0, -5.59, rows, (_, j) => (j && j % 3 === 2 && j < rows.length - 2 ? tint(c, 0.62) : c), WOOD, 10)
    }
    for (const y of [0.95, 2.2]) {
      b.place(0, y, -5.475, [0, 0, PI / 2], () => b.lathe(0, 0, 0, [[-4.7, 0.045], [4.7, 0.045]], 0x7f7a45, WOOD, 8))
      for (let i = -10; i <= 10; i++) for (const s of sides) b.pipe([V(i * 0.44 - 0.05, y - s * 0.07, -5.44), V(i * 0.44, y, -5.42), V(i * 0.44 + 0.05, y + s * 0.07, -5.44)], 0.011, ink, CLOTH, 4)
    }
    for (const s of sides) {
      plant(s * 4.97, -4.66, 2.19)
      plant(s * 5.04, 4.95, 1.97)
      bench(s * 3.81, 2.79, 2.94, 1.13, 0.72)
      for (let i = -1; i <= 1; i++) vase(s * 3.81 + i * 0.97, 0.72, 2.79, rand(0.397, 0.719), true)
      bench(s * 2.78, 0.49, 2.22, 0.727, 0.441)
      pad(s * 2.78, 0.482, 0.49, 2.1, 0.1, 0.66, accent, { tuft: null, trim: brass })
      for (const t of sides) use('sit', s * 2.78 + t * 0.533, 0.527, 0.42, 0, { name: 'Banc' })
    }
  }
  // Billowing cushion of blossom, lobed like a cloud.
  function spray(x, y, z, w, h, d, c, i) {
    b.ball(x, y, z, w, h, d, (_, j) => tint(c, 0.84 + 0.07 * j), CLOTH, 10, (p, a, j) =>
      p.multiplyScalar(1 + sin((PI * j) / 5) * (0.12 * sin(a * 3 + i) + 0.07 * sin(a * 4 + j * 2 + i))))
  }
  // Five flat petals and a heart, for flowers seen by the hundred.
  function blossoms(at, axis, r, c) {
    const up = axis.normalize(), u = V(0.31, 0.2, 0.93).cross(up).normalize(), v = up.clone().cross(u)
    const out = (a, e, h) => at.clone().addScaledVector(u, sin(a) * e).addScaledVector(v, cos(a) * e).addScaledVector(up, h)
    for (let i = 0; i < 5; i++) {
      const a = i * TAU / 5
      b.face(out(a, r * 0.1, 0), out(a + 0.6, r * 0.72, r * 0.2), out(a, r, r * 0.26), out(a - 0.6, r * 0.72, r * 0.2), tint(c, i % 2 ? 1.05 : 0.95), CLOTH)
    }
    b.tri(out(0, r * 0.2, r * 0.1), out(TAU / 3, r * 0.2, r * 0.1), out(2 * TAU / 3, r * 0.2, r * 0.1), brass, CLOTH)
  }
  // Weathered stones. Lumps fade out at the crown, where the rows close up.
  function boulder(x, y, z, w, h, d, c, i) {
    const waist = j => Math.sin(PI * j / 6)
    b.ball(x, y, z, w, h, d, (k, j) => tint(c, 0.66 + 0.06 * j + 0.08 * waist(j) * sin(k * 1.05 + i)), 0, 12, (p, a, j) => {
      const m = 1 + waist(j) * (0.1 * sin(a * 2 + i * 1.7) + 0.05 * sin(a * 3 + j + i))
      p.set(p.x * m, p.y * (1 + 0.12 * sin(i * 2.3)) + 0.16 * h * p.x / w * sin(i * 3.1), p.z * m)
    })
  }
  function lily(c, i) {
    // A notched pad with a raised rim, and a flower on every other one.
    const n = 18, open = 0.22
    const at = (k, r) => {
      const a = open + (k * (TAU - 2 * open)) / n
      return V(r * sin(a), 0.012 + 0.012 * (r > 0.19) + 0.003 * sin(a * 6), r * cos(a))
    }
    b.skin([0.004, 0.1, 0.18, 0.212].map(r => array(n + 1, k => at(k, r))), (k, j) => tint(c, j === 3 ? 0.75 : k % 3 ? 1 : 1.16), 0, true, false)
    if (i % 2) return
    bloom(V(0, 0.03, 0), V(0, 1, 0), 0.135, ivory, { petals: 8, cup: 0.3 })
    bloom(V(0, 0.05, 0), V(0.05, 1, 0.1), 0.095, 0xffc4c4, { petals: 6, cup: 0.85 })
  }
  // Koi seen from above: a curved back, fanned fins and red patches.
  function koi(i) {
    const n = 9, bend = i % 2 ? 0.07 : -0.07
    const spine = t => V(0.21 - 0.46 * t, 0, bend * sin(t * 4.4)), wide = t => 0.074 * sin(PI * clamp(t * 0.86 + 0.1)) ** 0.8
    b.skin(array(n, j => {
      const t = j / (n - 1), p = spine(t), r = Math.max(0.006, wide(t))
      return array(9, k => V(p.x, p.y + r * 0.62 * sin(k * TAU / 9), p.z + r * cos(k * TAU / 9)))
    }), (k, j) => (sin(j * 1.4 + i + (k % 9) * 0.2) > 0.25 ? 0xe8521f : ivory), 0)
    const tail = spine(1)
    for (const s of sides) {
      b.tri(tail, V(tail.x - 0.13, 0.012, tail.z + s * 0.085), V(tail.x - 0.06, 0.008, tail.z + s * 0.012), 0xf3a478)
      const fin = spine(0.3)
      b.face(V(fin.x + 0.03, 0, fin.z + s * 0.055), V(fin.x - 0.01, 0.005, fin.z + s * 0.14), V(fin.x - 0.07, 0.005, fin.z + s * 0.12), V(fin.x - 0.03, 0, fin.z + s * 0.055), 0xf6c6a4)
      drop(0.165, 0.028, s * 0.036, 0.009, ink)
    }
    b.place(0, 0.01, 0, [PI / 2, 0, 0], () => b.ring(0, 0, 0, 0.38, 0.32, 0.005, 0x8dbdb2, WATER, 28, 3))
  }
  // Stone lantern: lotus base, slender shaft, fire box with a barred window
  // and a hexagonal roof lifting at its corners.
  function toro(x, z) {
    const stone = 0x7d7f79
    const six = (y, r, lift = 0) => array(24, k => {
      const a = (k * TAU) / 24, u = ((k % 4) - 2) / 2, edge = Math.cos(PI / 6) / Math.cos(((k % 4) / 4 - 0.5) * PI / 3)
      return V(x + r * edge * sin(a), y + lift * abs(u) ** 3, z + r * edge * cos(a))
    })
    const mossy = (i, j) => tint(sin(i * 2.1 + j * 3) > 0.8 ? 0x7b836c : stone, 0.84 + 0.09 * j)
    b.skin([six(0.42, 0.56), six(0.56, 0.56), six(0.58, 0.5), six(0.66, 0.5)], mossy, 0)
    b.lathe(x, 0.66, z, curve([[0, 0.46], [0.06, 0.4], [0.13, 0.2], [0.18, 0.165], [0.4, 0.15], [0.44, 0.19], [0.48, 0.19], [0.52, 0.15], [0.76, 0.17], [0.84, 0.34], [0.95, 0.5]], 2),
      (i, j) => tint(stone, j < 5 || j > 17 ? (i % 4 < 2 ? 1.04 : 0.82) : 0.96), 0, 24)
    b.skin([six(1.6, 0.5), six(1.68, 0.54), six(1.71, 0.45)], mossy, 0)
    b.lathe(x, 1.69, z, [[0, 0.3], [0.56, 0.3]], 0xffc874, LIGHT, 6)
    for (let k = 0; k < 6; k++) b.place(x, 0, z, k * PI / 3 + PI / 6, () => {
      box(0, 1.97, 0.385, 0.42, 0.075, 0.08, stone, 0.012, 0)
      for (const y of [1.735, 2.215]) box(0, y, 0.36, 0.44, 0.09, 0.09, stone, 0.012, 0)
      for (const s of [-1, 0, 1]) box(s * 0.105, 1.97, 0.33, 0.026, 0.44, 0.03, tint(stone, 0.8), 0, 0)
      b.place(0, 0, 0, PI / 6, () => box(0, 1.97, 0.425, 0.115, 0.56, 0.1, stone, 0.02, 0))
    })
    b.skin([six(2.24, 0.42), six(2.24, 0.82, 0.13), six(2.31, 0.86, 0.15), six(2.4, 0.62, 0.05), six(2.5, 0.36), six(2.58, 0.17), six(2.6, 0.1)], mossy, 0)
    b.lathe(x, 2.59, z, curve([[0, 0.12], [0.04, 0.17], [0.07, 0.1], [0.12, 0.13], [0.2, 0.135], [0.28, 0.06], [0.33, 0.01]], 2), stone, 0, 16)
  }

  switch (kind) {
    case 'home': return home()
    case 'tea': return tea()
    case 'ramen': return ramen()
    case 'inn': return inn()
    case 'shop': return shop()
    case 'garden': return garden()
  }
}
