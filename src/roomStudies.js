import { V, PI, TAU, sin, cos, abs, clamp, array, pick, tint, rand, cylinder, WOOD, CLOTH, METAL } from './geo.js'
import { sign } from './ink.js'
import { craft, curve, dice } from './roomCraft.js'

// Display pieces are modelled facing +Z. Turning them towards the corridor
// also turns their footprints, leaving a continuous passage between doors.
export function furnishStudy({ b, kind, seed, accent, block, rug, plant, lamp, scroll, vapour = [], use = () => {} }) {
  const signs = [-1, 1],
    side = seed & 1 ? 1 : -1,
    order = seed & 4 ? -1 : 1
  const dark = 0x43222a,
    red = 0xa53520,
    oak = pick([0xa96a3d, 0x8c4533, 0xb27342])
  const silk = 0xffe6b3,
    gilt = 0xebb859,
    ink = 0x242331,
    jade = 0x307969
  const dyes = [accent, 0x334972, red, jade, 0x6e3650]
  const { table, brushPot, slab, limb, boss, sheet, cushion, pull, strap, blade, volume, roll, script } = craft(b)
  const wood = (x, y, z, w, h, d, c = oak, k = 0) => b.box(x, y, z, w, h, d, c, k, WOOD)
  const metal = (x, y, z, w, h, d, c = gilt) => b.box(x, y, z, w, h, d, c, 0, METAL)
  const bar = (a, m, r, c = dark, t = WOOD) => b.pipe([V(...a), V(...m)], r, c, t, 7)
  const disc = (x, y, z, r, d, c, t = METAL) =>
    b.place(x, y, z, [PI / 2, 0, 0], () => cylinder(b, 0, 0, 0, r, d, c, t, 20))
  function display(s, z, w, d, h, fn) {
    const x = s * (2.79 - d / 2)
    block(x, z, d, w, h)
    b.place(x, 0, z, (-s * PI) / 2, fn)
  }
  const bench = (w, d, h, c = oak) => table(0, 0, w, d, h, c, dark)
  function chest(w) {
    wood(0, 0.47, 0, w - 0.08, 0.76, 0.712, dark, 0.019)
    wood(0, 0.045, 0, w - 0.14, 0.09, 0.66, ink)
    slab(0, 0.897, 0, w, 0.068, 0.806, oak, { r: 0.03, lip: 0.02, k: 2 })
    for (const s of signs) for (const t of signs) strap(s * (w / 2 - 0.045), t > 0 ? 0.82 : 0.12, 0.362, s, t, 0.13)
    const n = Math.floor(w / 0.53),
      step = (w - 0.171) / n
    for (let i = 0; i < n; i++)
      for (let j = 0; j < 3; j++) {
        const x = step * (i - (n - 1) * 0.5),
          y = 0.222 + j * 0.241
        wood(x, y, 0.369, step - 0.022, 0.216, 0.061, tint(oak, rand(0.74, 1.12)), 0.012)
        pull(x, y + 0.018, 0.4)
      }
  }
  // Rods with turned ends, for hangings and long scrolls. Length along X.
  function dowel(x, y, z, length, r, c = dark) {
    const e = length / 2
    b.place(x, y, z, [0, 0, PI / 2], () =>
      b.lathe(
        0,
        0,
        0,
        [
          [-e - 0.05, r * 0.7],
          [-e - 0.04, r * 1.4],
          [-e, r * 1.4],
          [-e + 0.012, r],
          [e - 0.012, r],
          [e, r * 1.4],
          [e + 0.04, r * 1.4],
          [e + 0.05, r * 0.7],
        ],
        (_, j) => (j < 3 || j > 4 ? gilt : c),
        WOOD,
        12,
      ),
    )
  }
  // Lettered silk hangings alternate with narrow ink paintings.
  function landscape(x) {
    b.place(x, 2.185, 0, 0, () => {
      b.box(0, 0, 0, 0.889, 1.925, 0.04, accent, 0, CLOTH)
      b.box(0, 0, 0.023, 0.774, 1.632, 0.021, silk)
      for (const s of signs) {
        b.box(0, s * 0.835, 0.024, 0.889, 0.03, 0.012, gilt, 0, CLOTH)
        b.box(s * 0.2, 0.9, 0.026, 0.045, 0.12, 0.01, silk, 0, CLOTH)
      }
      disc(0.12 * side, 0.436, 0.034, 0.151, 0.006, red, CLOTH)
      for (let i = 0; i < 3; i++) {
        const z = 0.043 + i * 0.005,
          c = [0xad947d, 0x617376, ink][i]
        let last = -0.108 - i * 0.205
        for (let j = 0; j < 16; j++) {
          const a = -0.386 + 0.0482 * j
          const y = 0.026 - i * 0.239 + sin(j * 0.474 + i * 2) * 0.151 + rand(-0.06, 0.06)
          b.face(V(a, -0.815, z), V(a + 0.0482, -0.815, z), V(a + 0.0482, y, z), V(a, last, z), c)
          // Pines on the nearest ridge.
          if (i === 2 && j % 3 === 1)
            for (let k = 0; k < 3; k++) b.tri(V(a - 0.05 + 0.012 * k, last + 0.05 * k - 0.03, z), V(a + 0.05 - 0.012 * k, last + 0.05 * k - 0.03, z), V(a + 0.004, last + 0.05 * k + 0.07, z), c)
          last = y
        }
      }
      dowel(0, 0.966, 0, 0.93, 0.026)
      dowel(0, -0.966, 0, 0.98, 0.036)
      b.pipe([V(-0.28, 0.98, 0), V(0, 1.12, 0), V(0.28, 0.98, 0)], 0.007, gilt, CLOTH, 4)
      b.box(-0.276, -0.682, 0.06, 0.066, 0.093, 0.012, red)
    })
  }
  for (const s of signs) {
    b.place(0, 0, s * 3.746, s === 1 ? PI : 0, () => {
      landscape(side * 2.125)
      scroll(-side * 2.125, 2.112, 0, 0.802, 1.954)
    })
    if (kind === 'armory') {
      use('read', s * side * 2.125, 2.112, s * 3.746, s === 1 ? PI : 0, {
        name: 'Parchemin',
        title: s === 1 ? 'À la relève' : 'Devise de la garde',
        text: s === 1
          ? 'À son retour, chaque sentinelle accroche son casque au mur. Le dernier casque en place donne le signal du repas.'
          : 'L’armure la plus légère est celle qu’un ami t’aide à porter.',
      })
    }
    plant(s * 2.099, -order * 3.112, rand(1.05, 1.426))
    const x = s * 2.11,
      z = order * 3.095
    block(x, z, 0.516, 0.516, 1.236)
    // Turned lamp stand on four scrolled feet.
    b.lathe(
      x,
      0,
      z,
      curve(
        [
          [0.05, 0.05],
          [0.09, 0.075],
          [0.16, 0.05],
          [0.24, 0.036],
          [0.36, 0.06],
          [0.44, 0.036],
          [0.56, 0.04],
          [0.6, 0.09],
        ],
        2,
      ),
      (_, j) => (j === 8 ? gilt : oak),
      WOOD,
      14,
    )
    b.lathe(x, 0.6, z, [[0, 0.16], [0.012, 0.21], [0.03, 0.225], [0.055, 0.225], [0.055, 0.205], [0.043, 0.2]], (_, j) => (j === 3 ? gilt : dark), WOOD, 24)
    for (let k = 0; k < 4; k++) {
      const a = (k * PI) / 2 + PI / 4,
        at = (r, y) => V(x + r * sin(a), y, z + r * cos(a))
      b.pipe([at(0.02, 0.1), at(0.1, 0.12), at(0.18, 0.06), at(0.235, 0.022), at(0.255, 0.035)], [0.04, 0.036, 0.028, 0.022, 0.018], dark, WOOD, 8)
    }
    lamp(x, 0.948, z, 0.212, kind === 'armory' ? 0xff6026 : 0xffbd6a)
    rug(1.936 * s, 0, 1.751, 5.273, accent)
  }

  function scrollRack(s, z) {
    const [title, text] = s !== side
      ? ['Registre de la porte', 'À la tombée du jour, trois messagers sont sortis du village. Quatre sont revenus au matin. Le dernier portait encore son uniforme d’école.']
      : z < 0
        ? ['Inventaire des objets trouvés', 'Un gant gauche, six sandales droites et un bandeau sans insigne. Le propriétaire du chat roux est prié de venir le chercher.']
        : ['Calendrier des fêtes', 'Au premier soir du printemps, chaque famille écrit un vœu sur une bande de papier et la suspend aux branches du plus vieux pin.']
    use('read', 2.013 * s, 1.287, z, -s * PI / 2, { name: 'Rouleau', title, text })
    display(s, z, 2.351, 0.831, 2.659, () => {
      const sort = dice(s * 3 + z * 7)
      wood(0, 1.326, -0.322, 2.237, 2.61, 0.078, dark)
      wood(0, 0.06, 0.02, 2.2, 0.12, 0.66, ink)
      for (const t of signs) {
        wood(t * 1.078, 1.318, 0, 0.094, 2.6, 0.69, oak, 0.014)
        for (const y of [0.3, 2.35]) {
          metal(t * 1.078, y, 0.346, 0.1, 0.15, 0.014, ink)
          boss(t * 1.078, y, 0.353, [[0.024, 0], [0.014, 0.014]], gilt, METAL, 8)
        }
      }
      slab(0, 2.625, 0, 2.351, 0.068, 0.831, dark, { r: 0.02, lip: 0.022, k: 2 })
      wood(0, 2.565, 0, 2.27, 0.055, 0.76, tint(dark, 1.4))
      for (let j = 0; j < 5; j++) {
        const y = 0.155 + j * 0.478
        wood(0, y - 0.036, 0, 2.08, 0.072, 0.704, oak, 0.012)
        const dye = pick(dyes)
        for (let i = -3; i <= 3; i++) {
          if (rand() < 0.127) continue
          const x = i * 0.284,
            front = rand(0.248, 0.336),
            c = rand() < 0.652 ? dye : pick(dyes)
          // Mostly single large rolls, with a small pyramid here and there.
          if (sort() < 0.24)
            for (let k = 0; k < 3; k++) roll(x + [-0.068, 0.068, 0][k], y + [0.066, 0.066, 0.184][k], front - 0.03 * k, 0.45, 0.065, k ? tint(c, 0.8 + 0.3 * k) : c)
          else {
            const r = sort(0.108, 0.132)
            roll(x + sort(-0.01, 0.01), y + r, front, 0.5, r, c)
          }
          if (i % 2 === 0) {
            b.box(x, y - 0.035, 0.354, 0.125, 0.045, 0.011, silk)
            b.box(x, y - 0.035, 0.361, 0.07, 0.008, 0.002, ink)
          }
        }
      }
    })
  }
  function calligraphy() {
    // The sheet lifts towards both rolls; the text runs from right to left.
    const lift = (x) => 0.012 + 0.05 * clamp((abs(x) - 0.45) / 0.25) ** 2
    sheet(14, 1, (u, v) => V((u - 0.5) * 1.392, lift((u - 0.5) * 1.392), (v - 0.5) * 0.713), silk, 0)
    for (const s of signs)
      b.place(s * 0.697, 0.073, 0, PI / 2, () => {
        dowel(0, 0, 0, 0.9, 0.028)
        b.place(0, 0, 0, [0, 0, PI / 2], () => b.lathe(0, 0, 0, [[-0.4, 0.045], [-0.4, 0.07], [0.4, 0.07], [0.4, 0.045]], (_, j) => (j % 3 ? accent : silk), CLOTH, 16))
      })
    for (let i = -7; i <= 7; i++) {
      script(i * 0.073, lift(i * 0.073) + 0.003, -0.3, Math.round(rand(0.248, 0.57) / 0.06), 0.06, (i + 7) * 5)
    }
    b.box(-0.562, 0.029, 0.256, 0.082, 0.005, 0.082, red)
    brushPot(0.986, 0, 0, array(5, () => rand(0.466, 0.61) / 1.4), 0.058, 1.4)
    // Ink stone: sloping bed, dark well and the stick resting on its edge.
    slab(-0.97, 0.034, 0.014, 0.246, 0.068, 0.344, ink, { r: 0.05, lip: 0.016, k: 2, mat: 0 })
    b.face(V(-1.06, 0.07, -0.11), V(-0.88, 0.07, -0.11), V(-0.88, 0.07, 0.02), V(-1.06, 0.07, 0.02), 0x0d0c14, METAL)
    b.face(V(-1.06, 0.07, 0.02), V(-0.88, 0.07, 0.02), V(-0.88, 0.0705, 0.15), V(-1.06, 0.0705, 0.15), 0x3a3946)
    b.place(-0.93, 0.082, 0.06, 0.5, () => {
      slab(0, 0, 0, 0.036, 0.026, 0.17, 0x17151d, { r: 0.008, lip: 0.005 })
      b.box(0, 0.0135, -0.03, 0.02, 0.002, 0.07, gilt)
    })
  }
  if (kind === 'archive') {
    for (const t of signs) scrollRack(side, t * 1.277)
    scrollRack(-side, -order * 1.277)
    use('read', -2.146 * side, 0.794, order * 1.277, side * PI / 2, {
      name: 'Manuscrit', title: 'Consigne de l’archiviste',
      text: 'Les rubans rouges indiquent les récits de voyage. Rangez-les dans l’ordre des départs, même quand les voyageurs sont revenus ensemble.',
    })
    display(-side, order * 1.277, 2.361, 1.031, 1.448, () => {
      bench(2.361, 1.031, 0.768)
      b.place(0, 0.768, 0, 0, calligraphy)
    })
    return
  }
  if (kind === 'study') {
    use('read', 2.171 * side, 0.866, -0.981 * side, -side * PI / 2, {
      name: 'Carnet', title: 'Leçon de calligraphie',
      text: 'Mon maître a tracé un seul trait sur une feuille. Il m’a fallu tout un hiver pour y voir le dos d’une montagne.',
    })
    display(side, 0, 3.019, 1.126, 1.597, () => {
      bench(3.019, 1.126, 0.833)
      b.place(0, 0.833, 0, 0, calligraphy)
      for (let j = 0; j < 5; j++)
        b.place(-1.298, 0.866 + j * 0.061, -0.125, rand(-0.16, 0.16), () => {
          volume(0, -0.031, 0, 0.297, 0.06, 0.431, pick(dyes), { sewn: j === 4 })
        })
    })
    block(1.324 * side, 0, 0.59, 0.741, 0.449)
    use('sit', 1.324 * side, 0.444, 0, -side * PI / 2, { name: 'Tabouret' })
    b.place(1.324 * side, 0, 0, 0, () => {
      bench(0.59, 0.741, 0.37)
      cushion(0, 0.41, 0, 0.56, 0.11, 0.7, accent, { ears: false, n: 6 })
    })
    for (const s of signs) plant(side * 2.113, s * 2.017, 1.067)
    display(-side, 0, 4.413, 0.896, 2.643, () => {
      chest(4.413)
      for (let i = -1; i <= 1; i++)
        b.place(i * 1.406, 0.944, 0, i * -0.273, () => {
          // Lacquered frame with brass corners around a gilt ground.
          b.box(0, 0.823, 0, 1.2, 1.6, 0.05, 0xf1cf86, 0, CLOTH)
          for (const s of signs) {
            wood(s * 0.612, 0.823, 0, 0.05, 1.69, 0.085, dark, 0.012)
            wood(0, 0.823 + s * 0.822, 0, 1.266, 0.05, 0.085, dark, 0.012)
            for (const t of signs) strap(s * 0.612, 0.823 + t * 0.822, 0.046, s, t, 0.11)
          }
          const leaf = dice(i + 4),
            z = 0.029
          for (let u = 0; u < 4; u++)
            for (let v = 0; v < 5; v++)
              b.face(V(-0.585 + u * 0.2925, 0.025 + v * 0.319, z), V(-0.2925 + u * 0.2925, 0.025 + v * 0.319, z), V(-0.2925 + u * 0.2925, 0.344 + v * 0.319, z), V(-0.585 + u * 0.2925, 0.344 + v * 0.319, z), tint(silk, leaf(0.9, 1.03)), CLOTH)
          boss(0.245, 1.188, z, [[0.225, 0], [0.225, 0.004]], 0xd04127, CLOTH, 36)
          b.pipe(
            [V(-0.564, 0.078, 0.04), V(-0.18, 0.489, 0.045), V(-0.241, 0.86, 0.045), V(0.239, 1.417, 0.04)],
            [0.088, 0.056, 0.044, 0.009],
            ink,
          )
          for (let j = 0; j < 12; j++) {
            const x = rand(-0.503, 0.483),
              y = rand(0.561, 1.37),
              c = pick([0xc13434, 0xed806d, 0xffbc8e])
            b.pipe([V(-0.215, 0.734, 0.045), V(x * 0.5 - 0.1, 0.4 * 0.734 + 0.6 * y, 0.05), V(x, y, 0.05)], [0.014, 0.01, 0.005], ink, WOOD, 4)
            for (let k = 0; k < 5; k++) {
              const a = (k * TAU) / 5 + j,
                q = (t, e) => V(x + e * sin(t), y + e * cos(t), 0.062)
              b.face(q(a, 0.008), q(a + 0.52, 0.054), q(a, 0.07), q(a - 0.52, 0.054), tint(c, k % 2 ? 1 : 0.9), CLOTH)
            }
            b.box(x, y, 0.064, 0.02, 0.02, 0.004, gilt)
          }
        })
    })
    return
  }

  if (kind === 'armory') {
    // A laced cuirass and crested kabuto on a cedar display stand.
    for (const t of signs)
      display(side, t * 1.241, 1.98, 1.323, 2.597, () => {
        const dye = t === 1 ? red : accent
        slab(0, 0.13, 0, 1.941, 0.26, 1.272, dark, { r: 0.06, lip: 0.035, k: 2 })
        slab(0, 0.295, 0, 1.76, 0.07, 1.12, oak, { r: 0.04, lip: 0.02, k: 2 })
        armour(dye)
      })
    display(-side, 0, 4.611, 0.993, 2.914, () => {
      slab(0, 0.112, 0, 4.606, 0.224, 0.91, dark, { r: 0.05, lip: 0.035, k: 2 })
      for (const t of signs) {
        limb([[t * 1.952, 0.2, -0.23, 0.15], [t * 1.952, 2.06, -0.23, 0.12]], oak)
        b.lathe(t * 1.952, 2.05, -0.23, [[0, 0.075], [0.02, 0.085], [0.05, 0.07], [0.09, 0.02]], gilt, METAL, 12)
      }
      for (const y of [0.479, 1.717]) wood(0, y, -0.15, 4.32, 0.111, 0.09, oak, 0.014)
      for (let i = -5; i <= 5; i++) {
        const x = i * 0.366,
          h = rand(1.896, 2.244),
          form = (i + 6) % 3
        // Padded notches keep each shaft off the rail.
        for (const y of [0.479, 1.717]) {
          for (const t of signs) wood(x + t * 0.075, y, -0.06, 0.034, 0.1, 0.14, dark)
          b.box(x, y, -0.09, 0.12, 0.07, 0.04, 0x7c2e27, 0, CLOTH)
        }
        b.lathe(x, 0.213, 0, [[0, 0.034], [0.05, 0.046], [0.1, 0.044], [0.105, 0.037], [h - 0.02, 0.032]], (_, j) => (j < 3 ? gilt : form === 1 ? 0x7a2a20 : oak), WOOD, 10)
        // Cord grip wound halfway up the shaft.
        const grip = array(9, (k) => [h * (0.42 + 0.0125 * k), k % 2 ? 0.043 : 0.036])
        b.skin(grip.map(([v, r]) => array(9, (k) => V(x + r * sin((k * TAU) / 9), 0.213 + v, r * cos((k * TAU) / 9)))), ink, CLOTH)
        spearhead(x, h + 0.17, form)
        b.lathe(x, h - 0.02, 0, [[-0.14, 0.03], [-0.12, 0.072], [-0.02, 0.06], [0.1, 0.045], [0.13, 0.034]], (k, j) => tint(i % 2 ? red : accent, k % 2 ? 1.15 : 0.75 + 0.06 * j), CLOTH, 16, (p, t, j) => (p.y += j ? 0 : 0.018 * sin(t * 4 + i)))
      }
    })
    return
  }
  // Leaf blade, winged blade or long curved blade, each on a gilt socket.
  function spearhead(x, y, form) {
    const steel = 0xd1d7dc
    b.lathe(x, y - 0.03, 0, [[0, 0.034], [0.02, 0.048], [0.09, 0.044], [0.12, 0.028]], gilt, METAL, 12)
    const flat = (rows) =>
      b.skin(
        rows.map(([dy, w, dx = 0]) => [[-w, 0], [0, 0.016], [w, 0], [0, -0.016]].map(([u, v]) => V(x + dx + u, y + dy, w < 0.004 ? 0 : v))),
        (k) => tint(steel, k === 0 ? 1.12 : k === 2 ? 1 : 0.72),
        METAL,
        false,
      )
    if (form === 2) flat([[0.06, 0.03], [0.14, 0.036], [0.3, 0.044, 0.012], [0.42, 0.04, 0.045], [0.5, 0.022, 0.085], [0.54, 0.002, 0.115]])
    else flat([[0.06, 0.022], [0.12, 0.024], [0.2, 0.068], [0.27, 0.06], [0.4, 0.034], [0.5, 0.002]])
    if (form === 1)
      for (const t of signs)
        b.skin(
          [[0.02, 0.026], [0.09, 0.03], [0.16, 0.02], [0.2, 0.002]].map(([u, w], j) => [[-w, 0], [0, 0.013], [w, 0], [0, -0.013]].map(([v, d]) => V(x + t * u, y + 0.12 + 0.06 * (j / 3) ** 2 + v, d))),
          (k) => tint(steel, k === 2 ? 1.1 : 0.85),
          METAL,
          false,
        )
  }
  // Laced armour on its stand: skirt panels, cuirass, shoulder guards, a face
  // guard and a ribbed helmet with a sweeping crest.
  function armour(dye) {
    cylinder(b, 0, 0.32, 0, 0.06, 1.5, dark, WOOD, 12)
    b.lathe(0, 0.32, 0, [[0, 0.2], [0.03, 0.2], [0.06, 0.1], [0.12, 0.065]], dark, WOOD, 18)
    // A lame is one row of lacquered scales, its lower lip standing proud.
    const lace = (at, n, h, c) => {
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5) / n
        b.face(at(u - 0.24 / n, -h * 0.34), at(u + 0.24 / n, -h * 0.34), at(u + 0.24 / n, h * 0.34), at(u - 0.24 / n, h * 0.34), tint(c, i % 2 ? 1.1 : 0.88), CLOTH)
      }
    }
    for (let k = 0; k < 6; k++) {
      const a0 = (k * TAU) / 6 + 0.06,
        span = TAU / 6 - 0.12
      for (let j = 0; j < 4; j++) {
        const y = 0.86 - j * 0.115,
          r = 0.36 + 0.05 * j
        const at = (out, h) => (u, dy = 0) => {
          const a = a0 + span * u
          return V((r + out) * sin(a), y + h + dy, (r + out) * 0.72 * cos(a))
        }
        b.skin([[0.014, -0.066], [0.02, -0.05], [0, 0.05], [-0.02, 0.06]].map(([o, h]) => array(6, (i) => at(o, h)(i / 5))), (i, q) => (j === 3 && q < 2 ? gilt : tint(ink, q === 1 ? 1.7 : 1.1)), METAL, true, false)
        lace(at(0.018, 0), 5, 0.1, dye)
      }
    }
    for (let j = 0; j < 6; j++) {
      const y = 0.965 + j * 0.115,
        w = 0.36 + 0.022 * j - 0.018 * Math.max(0, j - 3) ** 2
      b.lathe(0, y, 0, [[-0.066, w + 0.016, w * 0.69 + 0.016], [-0.05, w + 0.022, w * 0.69 + 0.022], [0.05, w, w * 0.69], [0.062, w - 0.02, w * 0.69 - 0.02]], (_, q) => (j === 0 ? gilt : tint(ink, q === 1 ? 1.7 : 1.1)), METAL, 22)
      if (j)
        for (const front of [0, PI])
          lace((u, dy) => {
            const a = front + (u - 0.5) * 2.1
            return V((w + 0.02) * sin(a), y + dy, (w * 0.69 + 0.02) * cos(a))
          }, 9, 0.1, dye)
    }
    // Rope sash and the chest plate's emblem, a plain gilt roundel.
    b.lathe(0, 0.915, 0, [[-0.03, 0.37, 0.26], [0, 0.4, 0.29], [0.03, 0.37, 0.26]], (i) => tint(silk, i % 2 ? 1 : 0.8), CLOTH, 28)
    for (const t of signs) b.pipe([V(0, 0.915, 0.29), V(t * 0.09, 0.9, 0.33), V(t * 0.1, 0.78, 0.34), V(t * 0.07, 0.66, 0.35)], [0.026, 0.026, 0.02, 0.028], silk, CLOTH, 7)
    boss(0, 1.36, 0.29, [[0.15, 0], [0.15, 0.03], [0.12, 0.05], [0.1, 0.035], [0.05, 0.05]], (_, j) => (j === 3 ? dye : gilt), METAL, 22)
    // Shoulder bar, straps and six-plate guards following the arm.
    wood(0, 1.6, 0, 1.16, 0.07, 0.09, dark, 0.014)
    for (const s of signs) {
      b.pipe([V(s * 0.2, 1.5, 0.22), V(s * 0.21, 1.66, 0.1), V(s * 0.21, 1.66, -0.1), V(s * 0.2, 1.5, -0.22)], [0.045, 0.05, 0.05, 0.045], ink, METAL, 8)
      b.pipe([V(s * 0.24, 1.52, 0), V(s * 0.42, 1.5, 0), V(s * 0.5, 1.36, 0), V(s * 0.52, 1.16, 0)], [0.12, 0.12, 0.1, 0.075], 0x2c2a3c, CLOTH, 10)
      b.place(s * 0.47, 1.7, 0, [0, (s * PI) / 2, 0], () => {
        for (let j = 0; j < 6; j++) {
          const y = -0.02 - j * 0.098,
            out = 0.03 + 0.03 * j,
            half = 0.25 + 0.008 * j
          const at = (u, dy, e) => V((u - 0.5) * 2 * half, y + dy, out + e + 0.07 * (1 - (2 * u - 1) ** 2))
          b.skin([[-0.055, 0.016], [-0.04, 0.02], [0.045, 0], [0.055, -0.02]].map(([h, e]) => array(9, (i) => at(i / 8, h, e))), (i, q) => (!j || (j === 5 && q < 2) ? gilt : tint(ink, q === 1 ? 1.7 : 1.1)), METAL, true, false)
          if (j) lace((u, dy) => at(u, dy, 0.02), 7, 0.09, dye)
        }
      })
    }
    // Face guard: cheeks, nose and a bared mouth over the padded head.
    b.lathe(0, 1.62, 0, curve([[0, 0.09], [0.1, 0.12], [0.24, 0.165], [0.36, 0.17]], 2), 0x221b22, CLOTH, 18)
    const mask = tint(red, 0.72)
    b.skin([[1.66, 0.09, 0.15], [1.69, 0.12, 0.18], [1.75, 0.15, 0.185], [1.8, 0.168, 0.18], [1.84, 0.172, 0.176]].map(([y, w, d]) => array(13, (i) => {
      const a = (i / 12 - 0.5) * 2.6
      return V(w * sin(a), y + 0.012 * cos(a * 2), 0.012 + d * cos(a))
    })), mask, METAL, true, false)
    b.lathe(0, 1.75, 0.185, [[0, 0.034, 0.026], [0.03, 0.03, 0.03], [0.09, 0.014, 0.012]], tint(mask, 1.15), METAL, 9)
    b.box(0, 1.715, 0.196, 0.1, 0.022, 0.012, 0x140d10)
    for (const s of signs) {
      b.pipe([V(s * 0.015, 1.745, 0.212), V(s * 0.07, 1.735, 0.2), V(s * 0.115, 1.7, 0.165)], [0.014, 0.011, 0.002], silk, CLOTH, 6)
      b.box(s * 0.063, 1.875, 0.168, 0.075, 0.024, 0.02, 0x140d10)
      b.pipe([V(s * 0.16, 1.88, 0.06), V(s * 0.12, 1.68, 0.13), V(s * 0.03, 1.61, 0.17)], 0.009, dye, CLOTH, 5)
    }
    // Neck guard in four flaring rows, open at the face, turned back in front.
    for (let j = 0; j < 4; j++) {
      const y = 1.9 - j * 0.062,
        r = 0.25 + 0.048 * j
      const at = (i, o, h) => {
        const a = PI + (i / 16 - 0.5) * 4.1
        return V((r + o) * sin(a), y + h, (r + o) * cos(a))
      }
      b.skin([[0.016, -0.042], [0.02, -0.03], [-0.03, 0.03]].map(([o, h]) => array(17, (i) => at(i, o, h))), (_, q) => (j === 3 && q < 2 ? gilt : q === 2 ? dye : tint(ink, 1.5)), METAL, true, false)
    }
    // Ribbed bowl, peak and crown fitting.
    const bowl = curve([[1.9, 0.262], [1.96, 0.265], [2.05, 0.24], [2.13, 0.17], [2.18, 0.03]], 2)
    b.lathe(0, 0, 0, bowl, (i, j) => (j ? tint(ink, i % 2 ? 1.9 : 1.05) : gilt), METAL, 28, (p, a, j, i) => {
      const m = i % 2 ? 1.025 : 1
      p.set(p.x * m, p.y, p.z * m * 1.06)
    })
    b.lathe(0, 2.165, 0, [[0, 0.055], [0.015, 0.06], [0.03, 0.035], [0.05, 0.03], [0.055, 0.01]], gilt, METAL, 14)
    b.skin([[0.262, 1.925, 0], [0.36, 1.9, 0.02], [0.375, 1.893, 0.02]].map(([d, y]) => array(11, (i) => {
      const a = (i / 10 - 0.5) * 1.9
      return V(d * 0.98 * sin(a), y - 0.02 * abs(sin(a)), d * 1.06 * cos(a))
    })), (_, j) => (j === 2 ? gilt : tint(ink, 1.4)), METAL, true, false)
    for (const s of signs) {
      const horn = [[0.03, 1.96, 0.05], [0.13, 1.99, 0.062], [0.24, 2.08, 0.054], [0.31, 2.22, 0.044], [0.335, 2.38, 0.028], [0.32, 2.52, 0.002]]
      b.skin(
        horn.map(([x, y, w], j) => {
          const next = horn[Math.min(j + 1, 5)],
            last = horn[Math.max(j - 1, 0)]
          const dx = next[0] - last[0],
            dy = next[1] - last[1],
            l = Math.hypot(dx, dy)
          return [[-w, 0], [0, 0.012], [w, 0], [0, -0.012]].map(([e, f]) => V(s * (x + (e * dy) / l), y - (e * dx) / l, 0.315 + f))
        }),
        (k) => tint(gilt, k === 1 ? 1.12 : 0.9),
        METAL,
      )
    }
    boss(0, 1.975, 0.29, [[0.062, 0], [0.062, 0.028], [0.04, 0.045]], gilt, METAL, 18)
  }

  if (kind === 'herbs') {
    for (const s of signs)
      use('herbs', -side * 1.939, 1.257, s * 1.162, side * PI / 2, { name: 'Plantes médicinales' })
    display(side, 0, 4.647, 0.986, 2.276, () => {
      chest(4.647)
      for (const s of signs) wood(2.224 * s, 1.586, 0, 0.097, 1.384, 0.735, dark, 0.014)
      wood(0, 1.586, -0.35, 4.4, 1.34, 0.03, tint(dark, 0.75))
      slab(0, 2.252, 0, 4.64, 0.048, 0.82, oak, { r: 0.02, lip: 0.015 })
      for (let j = 0; j < 3; j++) {
        const y = 0.931 + 0.448 * j
        if (j) wood(0, y - 0.034, 0, 4.4, 0.068, 0.7, oak, 0.012)
        for (let i = -6; i <= 6; i++) {
          const x = i * 0.321,
            h = rand(0.201, 0.31),
            r = rand(0.101, 0.134),
            c = pick([jade, 0x56352a, 0x31609a])
          // Straight, shouldered or round-bellied jars, tied or lidded.
          const form = (i * 5 + j * 3 + 40) % 3
          const wall = [
            [[0, 0.8], [0.03, 0.95], [0.1, 1], [0.8, 0.98], [0.94, 0.72], [1, 0.7]],
            [[0, 0.62], [0.04, 0.7], [0.45, 0.95], [0.72, 1], [0.9, 0.72], [1, 0.66]],
            [[0, 0.66], [0.05, 0.78], [0.3, 1], [0.55, 0.98], [0.86, 0.66], [1, 0.62]],
          ][form]
          b.lathe(x, y, 0, wall.map(([v, e]) => [v * h, e * r]), (k, q) => tint(c, q ? 0.86 + 0.06 * q + 0.04 * sin(k * 1.9) : 0.6), 0, 12)
          if (form === 1) b.lathe(x, y + h, 0, [[-0.035, r * 0.92], [-0.015, r * 0.72], [0.02, r * 0.7], [0.036, r * 0.35]], (_, q) => (q === 1 ? red : silk), CLOTH, 10, (p, t, q) => (p.y += q ? 0 : 0.008 * sin(t * 3)))
          else b.lathe(x, y + h, 0, [[-0.01, r * 0.78], [0.02, r * 0.8], [0.034, r * 0.2], [0.06, r * 0.18]], form ? c : oak, form ? 0 : WOOD, 10)
          b.box(x, y + h * 0.488, r - 0.004, 0.104, 0.105, 0.018, silk)
          sign(b, x, y + h * 0.488, r + 0.008, 0.081, 0.092, pick([5, 16, 31, 34]))
        }
      }
    })
    display(-side, 0, 4.488, 1.308, 2.641, () => {
      bench(4.488, 1.293, 0.769)
      for (const t of signs) {
        limb([[t * 2.114, 0.74, -0.466, 0.11, 0.13], [t * 2.114, 0.9, -0.466, 0.09], [t * 2.114, 2.69, -0.466, 0.075]], dark)
        b.pipe([V(t * 2.08, 2.38, -0.466), V(t * 1.84, 2.62, -0.466)], 0.026, dark, WOOD, 7)
      }
      b.pipe([V(-2.21, 2.642, -0.466), V(2.21, 2.642, -0.466)], 0.045, tint(oak, 0.8), WOOD, 10)
      // Bunches hang upside down to dry, stems tied, leaves and heads below.
      for (let i = -4; i <= 4; i++) {
        const x = i * 0.441,
          y = rand(2.092, 2.444)
        bar([x, 2.629, -0.466], [x, y, -0.466], 0.009, silk, CLOTH)
        for (let j = 0; j < 9; j++) {
          const dx = rand(-0.177, 0.177),
            dz = rand(-0.13, 0.13),
            h = rand(0.291, 0.551),
            c = pick([0x779443, 0x9ca43f, 0x456938, 0xc69035])
          const at = (t) => V(x + dx * t ** 1.3, y + 0.05 - (h + 0.05) * t, -0.466 + dz * t ** 1.3)
          b.pipe([at(0), at(0.45), at(1)], [0.01, 0.008, 0.005], tint(c, 0.75), CLOTH, 3)
          for (let k = 0; k < 3; k++) blade(at(0.42 + 0.24 * k), j * 2.4 + k * 2.2, 0.17, 0.07, -0.7, 0.75, tint(c, 0.9 + 0.1 * k), 2)
          if (c === 0xc69035) b.ball(at(1).x, at(1).y, at(1).z, 0.034, 0.045, 0.034, 0xe0a53c, CLOTH, 8)
        }
        for (const e of [0.02, -0.005]) b.lathe(x, y - 0.03 + e, -0.466, [[-0.013, 0.03], [0, 0.044], [0.013, 0.03]], red, CLOTH, 10)
      }
      for (let i = -3; i <= 3; i++) {
        if (!i) continue
        const x = i * 0.581,
          c = pick([jade, accent, 0xb45838])
        b.lathe(x, 0.769, 0.124, [[0, 0.21], [0.012, 0.235], [0.024, 0.235], [0.018, 0.19]], tint(c, 0.7), 0, 16)
        b.lathe(
          x,
          0.787,
          0.124,
          [
            [0, 0.15],
            [0.03, 0.168],
            [0.16, 0.212],
            [0.262, 0.234],
            [0.27, 0.25],
            [0.318, 0.254],
            [0.319, 0.226],
            [0.296, 0.22],
          ],
          (k, j) => (j > 6 ? 0x33231d : j > 3 ? tint(c, 1.2) : tint(c, 0.86 + 0.05 * j)),
          0,
          18,
        )
        for (let j = 0; j < 13; j++) {
          const a = j * 2.401,
            h = rand(0.119, 0.451),
            d = rand(0.131, 0.268),
            tones = [pick([0x598d3a, 0x8db452, 0x36662c]), pick([0x598d3a, 0x8db452, 0x36662c])]
          // Alternate pots grow broad leaves, fine sprigs or flower heads.
          const l = Math.hypot(h, d),
            rise = clamp(Math.atan2(h, d) + 0.45, 0.4, 1.5)
          blade(V(x + 0.05 * sin(a), 1.085, 0.124 + 0.05 * cos(a)), a, l * 1.12, i % 3 ? 0.085 : 0.14, rise, 0.9, tones[0], 3)
          if (i % 2) blade(V(x + 0.09 * sin(a + 1), 1.085, 0.124 + 0.09 * cos(a + 1)), a + 1, l * 0.7, 0.06, rise + 0.15, 0.7, tones[1], 2)
          else if (j % 3 === 0) {
            const tip = V(x + d * 0.6 * sin(a), 1.09 + h, 0.124 + d * 0.6 * cos(a))
            b.pipe([V(x, 1.08, 0.124), tip], [0.009, 0.006], tones[1], 0, 4)
            b.ball(tip.x, tip.y, tip.z, 0.036, 0.028, 0.036, [0xf3e7d0, 0xc97fb5, 0xf0b545][j % 9 / 3], CLOTH, 8)
          }
        }
      }
      // Simmering pot on an iron ring, a ladle left in the brew.
      for (let k = 0; k < 3; k++) {
        const a = k * 2.094 + 0.4
        b.pipe([V(0.1 * sin(a), 0.86, 0.142 + 0.1 * cos(a)), V(0.21 * sin(a), 0.84, 0.142 + 0.21 * cos(a)), V(0.225 * sin(a), 0.775, 0.142 + 0.225 * cos(a))], [0.03, 0.026, 0.03], ink, METAL, 7)
      }
      b.lathe(0, 0.8, 0.142, curve([[0, 0.05], [0.03, 0.15], [0.12, 0.225], [0.22, 0.212], [0.27, 0.165], [0.3, 0.19], [0.312, 0.186], [0.29, 0.155]], 2), (_, j) => tint(ink, j > 9 ? 1.6 : 1.15), METAL, 26)
      cylinder(b, 0, 1.075, 0.142, 0.16, 0.012, 0x718033, 0, 22)
      for (const t of signs) b.pipe(array(8, (i) => V(t * (0.2 + 0.075 * sin((i * PI) / 7)), 1.045 - 0.045 * cos((i * PI) / 7), 0.142)), 0.014, gilt, METAL, 6)
      b.pipe([V(0.05, 1.08, 0.18), V(0.15, 1.24, 0.26), V(0.22, 1.36, 0.31)], [0.013, 0.013, 0.018], oak, WOOD, 7)
      vapour.push(V(0, 1.147, 0.142).applyMatrix4(b.matrix))
    })
    return
  }

  if (kind === 'music') {
    use('music', side * 2.136, 0.788, -order * 0.892, -side * PI / 2, { name: 'Koto' })
    use('music', side * 2.136, 0.937, order * 1.496, -side * PI / 2, { name: 'Shamisen' })
    for (let i = -1; i <= 1; i++)
      use('music', -side * 1.701, 1.227, i * 1.663, side * PI / 2, { name: 'Taiko' })
    // A thirteen-string koto with individual movable bridges.
    display(side, -order * 0.892, 3.019, 1.069, 0.796, () => {
      bench(2.694, 0.741, 0.446, dark)
      // Long paulownia body, arched across and slightly along its length.
      const top = (x, u) => 0.612 + 0.054 * (1 - u * u) + 0.012 * (1 - (x / 1.47) ** 2)
      const section = (x, w, drop = 0) => [...array(11, (i) => V(x, top(x, i / 5 - 1) - drop, (i / 5 - 1) * w)), V(x, 0.44, w * 0.97), V(x, 0.44, -w * 0.97)]
      b.skin([section(-1.47, 0.41, 0.03), section(-1.44, 0.435), section(-0.6, 0.45), section(0.6, 0.45), section(1.44, 0.435), section(1.47, 0.41, 0.03)], (i, j) => (i > 10 ? dark : tint(oak, 0.96 + 0.07 * sin(i * 1.3 + j))), WOOD)
      for (const t of signs) {
        const cap = section(1.47 * t, 0.41, 0.03),
          mid = V(1.47 * t, 0.53, 0)
        for (let i = 0; i < 13; i++) b.tri(mid, cap[i], cap[(i + 1) % 13], dark, WOOD)
        // Fixed bridge, inlaid band and the coiled ends of the strings.
        b.skin([0, 1].map((e) => array(11, (i) => V((1.283 + 0.03 * e) * t, top(1.3, i / 5 - 1) + 0.055, (i / 5 - 1) * 0.42))), dark, WOOD, true, false)
        for (const e of [0, 1]) b.skin([0, 1].map((f) => array(11, (i) => V((1.283 + 0.03 * e) * t, top(1.3, i / 5 - 1) + 0.055 * f - 0.002, (i / 5 - 1) * 0.42))), dark, WOOD, true, false)
        b.skin([0, 1].map((e) => array(11, (i) => V((1.36 + 0.035 * e) * t, top(1.38, i / 5 - 1) + 0.004, (i / 5 - 1) * 0.43))), gilt, METAL, true, false)
        for (const s of signs) b.lathe(1.473 * t, 0.36, s * 0.34, [[0, 0.03], [0.06, 0.022], [0.09, 0.026], [0.13, 0.008]], (_, j) => (j === 2 ? gilt : accent), CLOTH, 9)
      }
      for (let i = -6; i <= 6; i++) {
        const z = 0.058 * i,
          x = 0.141 * i + rand(-0.058, 0.058),
          y = top(x, z / 0.45)
        for (const t of signs) b.pipe([V(x + 0.01 * t, 0.782, z), V(x + t * 0.03, 0.73, z), V(x + t * 0.05, y, z + 0.008 * t)], [0.009, 0.013, 0.015], silk, 0, 5)
        b.pipe([V(-1.44, top(1.44, z / 0.45), z), V(-1.29, 0.735, z), V(x, 0.788, z), V(1.29, 0.735, z), V(1.44, top(1.44, z / 0.45), z)], 0.0055, silk, CLOTH, 4)
      }
    })
    display(side, order * 1.496, 1.473, 0.948, 2.119, () => {
      bench(1.436, 0.916, 0.416)
      for (const t of signs)
        b.place(0.339 * t, 0.711, 0, [0, 0, -0.086 * t], () => {
          // Rounded-square drum body with skin on its face, slender neck,
          // curled head and three ivory-tipped pegs.
          const round = (e, z) => array(28, (k) => {
            const a = (k * TAU) / 28,
              p = (v) => Math.sign(v) * abs(v) ** 0.42
            return V(0.27 * e * p(sin(a)), 0.285 * e * p(cos(a)), z)
          })
          b.skin([round(0.9, -0.133), round(0.98, -0.115), round(1, 0), round(0.98, 0.115), round(0.93, 0.132)], (_, j) => tint(dark, j === 2 ? 1.5 : 1.15), WOOD)
          b.skin([round(0.955, 0.13), round(0.955, 0.146), round(0.93, 0.152)], silk, CLOTH)
          const hub = V(0, 0, 0.152),
            rim = round(0.93, 0.152)
          for (let k = 0; k < 28; k++) b.tri(hub, rim[k], rim[(k + 1) % 28], silk, CLOTH)
          b.face(V(-0.1, 0.09, 0.154), V(0.1, 0.09, 0.154), V(0.13, 0.25, 0.154), V(-0.13, 0.25, 0.154), tint(silk, 0.8), CLOTH)
          limb([[0, 0.24, 0.07, 0.078, 0.09], [0, 0.6, 0.066, 0.06, 0.06], [0, 1.18, 0.055, 0.056, 0.056], [0, 1.24, 0.05, 0.075, 0.075]], dark)
          limb([[0, 1.23, 0.045, 0.075, 0.085], [0, 1.42, 0.03, 0.09, 0.07], [0, 1.52, 0.0, 0.1, 0.06], [0, 1.57, -0.045, 0.085, 0.04]], dark)
          wood(0, 1.245, 0.085, 0.072, 0.018, 0.018, silk)
          wood(0, -0.15, 0.168, 0.1, 0.022, 0.03, oak)
          for (let i = -1; i <= 1; i++) {
            const h = 1.386 + i * 0.066,
              s = i ? 1 : -1
            b.pipe([V(-s * 0.05, h, 0.035), V(s * 0.09, h, 0.035), V(s * 0.12, h, 0.035), V(s * 0.19, h, 0.035)], [0.009, 0.012, 0.022, 0.016], oak, WOOD, 7)
            b.ball(s * 0.195, h, 0.035, 0.014, 0.018, 0.018, silk, 0, 7)
            b.pipe([V(i * 0.022, -0.24, 0.156), V(i * 0.022, -0.15, 0.186), V(i * 0.016, 1.245, 0.098), V(i * 0.01, h, 0.05)], 0.0055, silk, CLOTH, 3)
          }
        })
      // Plectrum on a folded cloth, wide edge towards the player.
      b.place(0, 0.424, 0.27, 0.4, () => {
        b.box(0, 0, 0, 0.34, 0.012, 0.22, accent, 0, CLOTH)
        b.skin([[-0.13, 0.016, 0.014], [0.0, 0.018, 0.012], [0.05, 0.03, 0.01], [0.13, 0.085, 0.004]].map(([x, w, h]) => [[-w, 0], [0, h], [w, 0], [0, -h]].map(([z, y]) => V(x, 0.02 + y, z))), silk, 0, false)
      })
    })
    for (let i = -1; i <= 1; i++)
      display(-side, i * 1.663, 1.521, 1.22, 2.011, () => {
        const r = i === 0 ? 0.661 : 0.539
        for (const t of signs) {
          limb([[t * 0.47, 0, 0, 0.17, 1.1], [t * 0.47, 0.08, 0, 0.16, 1.06], [t * 0.47, 0.15, 0, 0.14, 0.6], [t * 0.47, 0.22, 0, 0.12, 0.3]], dark)
          limb([[t * 0.47, 0.16, 0, 0.12, 0.13], [t * 0.44, 0.5, 0, 0.1, 0.12], [t * r * 0.62, 1.227 - r * 0.86, 0, 0.12, 0.16]], oak)
          b.pipe([V(t * 0.47, 0.3, 0), V(-t * 0.02, 0.36, 0)], 0.038, oak, WOOD, 8)
        }
        b.place(0, 1.227, 0, [PI / 2 - 0.148, 0, 0], () => {
          // Barrel of fitted staves, hide pulled over both ends.
          b.lathe(0, 0, 0, array(9, (j) => [(j / 4 - 1) * 0.44, r * (1 - 0.11 * (j / 4 - 1) ** 2)]), (k) => tint(i === 0 ? red : accent, k % 4 ? 1.05 : 0.72), WOOD, 40)
          for (const t of signs) {
            const rows = [[0.4, r * 0.915], [0.402, r * 0.945], [0.47, r * 0.93], [0.492, r * 0.9], [0.5, r * 0.84], [0.498, r * 0.5], [0.496, r * 0.05]].map(([h, e]) => [h * t, e])
            b.lathe(0, 0, 0, t > 0 ? rows : rows.reverse(), (k, j) => tint(silk, (t > 0 ? j < 2 : j > 4) ? 0.72 : 1), CLOTH, 36)
          }
          for (const t of signs) {
            b.ball(t * r * 0.99, 0, 0, 0.04, 0.05, 0.05, gilt, METAL, 9)
            b.place(t * (r + 0.02), 0, 0.075, [PI / 2, 0, 0], () => b.place(0, 0, 0, PI / 2, () => b.ring(0, 0, 0, 0.075, 0.075, 0.012, ink, METAL, 18, 5)))
          }
        })
        b.place(0, 1.227, 0, [-0.148, 0, 0], () => {
          for (let j = 0; j < 26; j++) {
            const a = (j * TAU) / 26
            b.ball(r * 0.95 * sin(a), r * 0.95 * cos(a), 0.43, 0.026, 0.026, 0.02, j % 2 ? gilt : ink, METAL, 8)
          }
          b.ring(0, 0, 0.503, r * 0.4, r * 0.4, 0.013, red, CLOTH, 40)
          sign(b, 0, 0, 0.507, r * 0.531, r * 0.553, 35)
        })
        // Beaters laid on the mat in front of the stand.
        for (const t of signs) b.pipe([V(-0.27, 0.045, 0.4 + 0.045 * t), V(0.21, 0.045, 0.4 + 0.075 * t), V(0.26, 0.045, 0.4 + 0.078 * t)], [0.019, 0.023, 0.012], tint(oak, 1.3), WOOD, 8)
      })
  }
}
