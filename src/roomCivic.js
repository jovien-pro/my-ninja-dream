import { V, rand, pick, tint, array, PI, TAU, sin, cos, abs, mix, cylinder, WOOD, CLOTH, WATER, LIGHT, METAL } from './geo.js'
import { sign } from './ink.js'
import { craft, curve, dice } from './roomCraft.js'

// Dimensions in metres, with +Z towards the entrance. Only the furniture
// registers a footprint. The objects on its surface move with it.
export function furnishCivic({ b, kind, seed, accent, block, rug, plant, lamp, scroll, use = () => {} }) {
  const dark = 0x442329, timber = pick([0x854633, 0x975734, 0x713b2b]), oak = 0xb57846
  const gilt = 0xedb860, paper = 0xffe6b5, ink = 0x232531, iron = 0x48515b
  const sides = [-1, 1], hand = seed & 1 ? 1 : -1
  const covers = [0x843d34, 0xbc7838, 0x39536c, 0x427262, 0x582e38, 0x484063, accent]
  const { table: joined, panels, brushPot, slab, limb, boss, apron, sheet, cushion, quilt, turndown, pull, book, volume, roll, letter } = craft(b)
  const wood = (x, y, z, w, h, d, c = timber, bevel = 0) => b.box(x, y, z, w, h, d, c, bevel, WOOD)
  const rod = (from, to, r, c, mat = METAL) => b.pipe([V(...from), V(...to)], r, c, mat, 8)
  const disc = (x, y, z, r, d, c, mat = METAL) =>
    b.place(x, y, z, [PI / 2, 0, 0], () => cylinder(b, 0, 0, 0, r, d, c, mat, 36))
  function tableLamp(x, y, z, r, color) {
    block(x, z, r * 2, r * 2, y + 0.075 + r * 2.68)
    b.lathe(x, y, z, [[0, r * 0.82], [0.012, r * 0.95], [0.03, r * 0.95], [0.044, r * 0.72], [0.052, r * 0.5], [0.075, r * 0.55]], (_, j) => (j > 3 ? gilt : dark), WOOD, 20)
    lamp(x, y + 0.075 + r * 1.34, z, r, color)
  }
  function table(x, z, w, d, h = 0.85, top = oak) {
    block(x, z, w, d, h)
    joined(x, z, w, d, h, top, dark)
  }
  // Four splayed legs, a dished seat and a tied cushion.
  function stool(x, z, w = 0.56, yaw = 0) {
    block(x, z, w, 0.48, 0.44)
    const lx = w / 2 - 0.1, lz = 0.145
    slab(x, 0.4, z, w, 0.07, 0.48, timber, { r: 0.09, lip: 0.025, k: 3 })
    for (const i of sides) {
      for (const j of sides) limb([[x + i * lx, 0.38, z + j * lz, 0.085], [x + i * (lx + 0.025), 0.03, z + j * (lz + 0.035), 0.062], [x + i * (lx + 0.026), 0, z + j * (lz + 0.036), 0.068]], dark)
      wood(x + i * (lx + 0.013), 0.17, z, 0.036, 0.05, 2 * lz, dark)
    }
    wood(x, 0.17, z, 2 * lx, 0.04, 0.036, dark)
    apron(x, 0.37, z + lz + 0.03, 2 * lx - 0.07, 0.085, 0.045, dark, 0.04)
    cushion(x, 0.478, z, w - 0.05, 0.115, 0.43, accent, { ears: false, tuft: gilt, n: 6 })
    use('sit', x, 0.517, z, yaw, { name: w > 0.9 ? 'Fauteuil' : 'Tabouret' })
  }
  function document(x, y, z, angle = 0) {
    letter(x, y, z, angle, array(7, () => rand(0.12, 0.31)))
  }
  const brushes = (x, y, z) => brushPot(x, y, z, array(3, () => rand(0.32, 0.45)), 0.093)
  function pile(x, y, z, n) {
    for (let i = 0; i < n; i++) {
      b.place(x, y + i * 0.078, z, rand(-0.17, 0.17), () => volume(0, 0, 0, 0.46, 0.076, 0.33, pick(covers), { sewn: i === n - 1 }))
    }
  }
  // Apothecary jars: glazed body, tied label and a cloth cap or a cork.
  function flask(x, y, z, h) {
    const c = pick([0x356365, 0x354269, 0x7d4236, 0x477f64]), form = Math.round(x * 13 + y * 7 + 90) % 3
    b.place(x, y, z, rand(-0.18, 0.18), () => {
      const body = [
        [[0, 0.23], [0.04, 0.27], [0.3, 0.31], [0.55, 0.305], [0.7, 0.22], [0.76, 0.17], [0.84, 0.18]],
        [[0, 0.25], [0.03, 0.285], [0.35, 0.29], [0.68, 0.285], [0.76, 0.2], [0.8, 0.19], [0.86, 0.2]],
        [[0, 0.2], [0.05, 0.24], [0.28, 0.315], [0.46, 0.3], [0.66, 0.17], [0.76, 0.13], [0.84, 0.15]],
      ][form]
      b.lathe(0, 0, 0, body, (i, j) => tint(c, j ? 0.9 + 0.05 * j : 0.65), 0, 12)
      const neck = body.at(-1)[1]
      if (form === 1)
        b.lathe(0, 0.85, 0, [[-0.09, neck * 1.42], [-0.04, neck * 1.14], [0.07, neck * 1.08], [0.12, neck * 0.5]],
          (_, j) => (j === 1 ? 0xb5402c : paper), CLOTH, 10, (p, a, j) => (p.y += j ? 0 : 0.018 * sin(a * 3)))
      else b.lathe(0, 0.82, 0, [[0, neck * 0.8], [0.13, neck * 0.84]], 0xb98a55, WOOD, 9)
      // The label shares the body's own rows, so it hugs the belly.
      const belly = body.filter(([v]) => v > 0.15 && v < 0.6), front = Math.max(...belly.map(([, r]) => r)) + 0.012
      const rows = [[0.2, mix(body[1][1], belly[0][1], (0.2 - body[1][0]) / (belly[0][0] - body[1][0]))], belly[0], belly[1] ?? [0.47, belly[0][1]]]
      b.skin(rows.map(([v, r]) => [-0.72, -0.5236, 0, 0.5236, 0.72].map((t) => V((r + 0.007) * sin(t), v, (r + 0.007) * cos(t)))), paper, 0, true, false)
      for (const [u, v, w, e] of [[0, 0.41, 0.14, 0.022], [0, 0.34, 0.1, 0.022], [0.045, 0.27, 0.06, 0.022], [0, 0.34, 0.022, 0.19]])
        b.face(V(u - w / 2, v - e / 2, front), V(u + w / 2, v - e / 2, front), V(u + w / 2, v + e / 2, front), V(u - w / 2, v + e / 2, front), ink)
    }, h)
  }
  function drawers(x, y, z, width, cols, rows) {
    const w = width / cols
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
      const u = x + w * (i + 0.5) - width / 2, v = y + (j + 0.5) * 0.275
      wood(u, v, z, w - 0.022, 0.25, 0.097, tint(timber, rand(1.02, 1.26)), 0.016)
      pull(u, v + 0.022, z + 0.048, w > 0.6 ? 1.25 : 0.95)
    }
  }
  // Tall case on a plinth: carved cornice, shelves on brackets, drawers below.
  function cabinet(x, z, w, rows, turn = 0, medicine = false) {
    const h = 0.78 + rows * 0.48
    block(x, z, turn ? 0.69 : w, turn ? w : 0.69, h)
    if (!medicine) {
      const [title, text] = turn
        ? x < 0
          ? ['Les toits de la ville', 'Les couvreurs signent toujours la dernière tuile. En levant les yeux, on retrouve parfois les initiales de trois générations.']
          : ['Le pont des lucioles', 'Le soir de la première pluie, les enfants éteignent les lanternes du pont. Mille autres lumières prennent la relève.']
        : x < 0
          ? ['Atlas des nuages', 'Sur cette carte, de petits poissons indiquent le vent. Leurs queues pointent toutes vers la mer, sauf une, dessinée au crayon.']
          : x > 0
            ? ['Le courrier des cimes', 'Le premier facteur franchissait la montagne à pied. Au retour, il gardait toujours une place dans son sac pour la neige.']
            : ['Le livre des retours', 'Une fleur séchée marque la page où le voyageur, enfin rentré chez lui, reconnaît le grincement du portail.']
      use('read', x + sin(turn) * 0.32, 1.36, z + cos(turn) * 0.32, turn, {
        name: 'Étagère', title, text, radius: 2,
      })
    }
    b.place(x, 0, z, turn, () => {
      const odd = dice(x * 5 + z * 3 + turn)
      wood(0, h / 2, -0.284, w - 0.15, h, 0.062, 0x301f25)
      wood(0, 0.344, 0, w - 0.093, 0.68, 0.46, dark)
      drawers(0, 0.1, 0.246, w - 0.221, Math.round(w / (medicine ? 0.4 : 0.72)), 2)
      wood(0, 0.045, 0.3, w - 0.16, 0.09, 0.05, 0x301f25)
      for (const s of sides) {
        const X = s * (w / 2 - 0.065)
        wood(X, h / 2, 0, 0.118, h - 0.02, 0.63, timber)
        wood(X, h / 2 + 0.02, 0.318, 0.13, h - 0.18, 0.03, tint(timber, 1.18), 0.01)
        wood(X, 0.07, 0.01, 0.15, 0.14, 0.67, dark, 0.014)
        for (const y of [0.24, h - 0.24]) {
          b.box(X, y, 0.336, 0.136, 0.13, 0.014, ink, 0, METAL)
          boss(X, y, 0.343, [[0.026, 0], [0.018, 0.013]], gilt, METAL, 8)
        }
      }
      // Stepped cornice, with a shallow arch under it.
      slab(0, h - 0.025, 0, w + 0.12, 0.05, 0.73, dark, { r: 0.02, lip: 0.018, k: 2 })
      wood(0, h - 0.078, 0, w + 0.04, 0.056, 0.68, tint(dark, 1.4))
      apron(0, h - 0.1, 0.315, w - 0.26, 0.1, 0.065, timber)
      for (let row = 0; row < rows; row++) {
        const y = 0.705 + row * 0.48
        wood(0, y - 0.035, 0, w - 0.23, 0.07, 0.6, timber, 0.012)
        for (const s of sides) limb([[s * (w / 2 - 0.15), y - 0.07, 0.2, 0.05, 0.13], [s * (w / 2 - 0.128), y - 0.16, 0.2, 0.012, 0.03]], dark)
        let u = 0.15 - w / 2, lean = 0
        while (u < w / 2 - 0.4) {
          if (medicine) {
            flask(u + 0.124, y, rand(-0.059, 0.123), rand(0.27, 0.39))
            u += rand(0.275, 0.355)
          } else if (rand() < 0.13 && w / 2 - u > 0.72) {
            const stack = odd() < 0.5 ? pile : scrolls
            stack(u + 0.27, y, 0.043, Math.floor(rand(2, 5)))
            u += 0.54
            lean = 0
          } else {
            const width = rand(0.076, 0.161), height = rand(0.256, 0.389)
            const a = u + width / 2, front = rand(0.151, 0.243)
            const c = pick(covers), tag = pick([gilt, paper])
            // Now and then a book rests against its neighbour.
            lean = !lean && width > 0.09 && odd() < 0.12 ? 0.12 : 0
            book(a + (lean ? 0.02 : 0), y, front, lean ? width - 0.045 : width - 0.004, lean ? height * 0.96 : height, 0.27, c,
              { label: tag, band: odd() < 0.6 ? gilt : tint(c, 0.6), tilt: lean })
            u += width
          }
        }
      }
    })
  }
  // A pyramid of rolled manuscripts, drawn from the same sequence as a pile.
  function scrolls(x, y, z, n) {
    const r = 0.066
    for (let i = 0; i < n; i++) {
      const slide = rand(-0.17, 0.17), c = pick(covers), top = i === 3 || (n === 2 && i === 2)
      roll(x + (top ? 0.5 : i - Math.min(n - 1, 2) / 2) * r * 2.04, y + r + (top ? r * 1.74 : 0), z + 0.17 + slide * 0.35, 0.4, r, c)
    }
  }

  // Runs a limb along X instead of Y: rows become [height, -x, z, h, d].
  const along = (x, y, z, rows, c) => b.place(x, y, z, [0, 0, PI / 2], () => limb(rows, c))

  if (kind === 'library') {
    for (let i = -1; i <= 1; i++) cabinet(i * 3.41, -5.42, 3.33, 6)
    for (const s of sides) {
      cabinet(s * 5.37, -1.32, 3.45, 4, -s * PI / 2)
      plant(s * 4.77, 3.56, rand(1.35, 2.05))
    }
    // Rolling ladder leaning against the upper bookcases.
    const ladder = hand * rand(2.4, 3.85)
    block(ladder, -4.55, 0.83, 1.02, 2.96)
    b.place(ladder, 0, -4.06, [-0.307, 0, 0], () => {
      for (const s of sides) {
        limb([[s * 0.4, 0.03, 0, 0.075, 0.12], [s * 0.376, 0.3, 0, 0.07, 0.105], [s * 0.345, 2.96, 0, 0.066, 0.09], [s * 0.345, 3.07, 0, 0.05, 0.06]], oak)
        b.ball(s * 0.4, 0.045, 0.012, 0.05, 0.05, 0.05, iron, METAL, 10)
        b.pipe([V(s * 0.345, 2.93, 0.02), V(s * 0.345, 3.1, 0.01), V(s * 0.345, 3.15, -0.07), V(s * 0.345, 3.08, -0.11)], [0.018, 0.02, 0.02, 0.016], gilt, METAL, 7)
      }
      for (let i = 1; i <= 9; i++) {
        const y = i * 0.303, w = 0.4 - 0.018 * i * 0.303
        b.pipe([V(-w, y, 0), V(-w * 0.5, y, 0), V(w * 0.5, y, 0), V(w, y, 0)], [0.022, 0.031, 0.031, 0.022], tint(oak, i % 3 ? 1.1 : 0.94), WOOD, 9)
      }
    })
    // The brass rail that carries the ladder along all three cases.
    rod([-5.1, 3.022, -5.04], [5.1, 3.022, -5.04], 0.019, gilt)
    for (const x of [-5.07, -1.74, 1.74, 5.07]) {
      rod([x, 3.022, -5.09], [x, 3.022, -5.02], 0.028, iron)
      b.ball(x, 3.022, -5.015, 0.033, 0.033, 0.033, gilt, METAL, 10)
    }
    rug(0, -0.64, 5.95, 4.14, accent)
    const readingBooths = seed & 16
    if (!readingBooths) {
      table(0, -0.64, 4.12, 1.44)
      tableLamp(0, 0.85, -0.64, 0.21, 0xffc962)
    }
    for (const s of sides) {
      const x = s * (readingBooths ? 2 : 0.92)
      if (readingBooths) {
        table(x, -0.64, 2.163, 1.44)
        tableLamp(x - s * 0.622, 0.85, -0.64, 0.182, 0xffc962)
      }
      stool(x, 0.39)
      stool(x, -1.67, 0.56, PI)
      document(x, 0.85, -0.25, 0.13 * s)
      document(x, 0.85, -1.02, 3 + 0.19 * s)
      use('read', x + 0.707 * s, 1.07, -0.64, 0, {
        name: 'Livres',
        title: s < 0 ? 'Carnet de voyage' : 'Une lettre oubliée',
        text: s < 0
          ? 'Je suis parti avant l’aube. Ma sœur avait noué un grelot à mon sac. À chaque pas, je l’entendais rire.'
          : 'Si tu retrouves ce livre, écris-moi. J’ai enfin compris pourquoi la dernière page est blanche.',
      })
      pile(x + 0.707 * s, 0.85, -0.64, Math.floor(rand(3, 7)))
      brushes(x + 0.27 * s, 0.85, -0.65)
    }
    return
  }

  if (kind === 'office') {
    // Layered lacquer landscape on six gold-leaf panels behind the desk.
    b.place(0, 0, -5.709, 0, () => {
      wood(0, 1.959, -0.07, 6.44, 3.19, 0.111, dark)
      b.box(0, 1.96, 0, 6.22, 2.98, 0.041, 0xf6d188, 0, CLOTH)
      disc(1.13 * hand, 2.56, 0.023, 0.622, 0.016, 0xc84429, CLOTH)
      const fx = (i) => -3.1 + (6.2 * i) / 42
      for (let j = 0; j < 3; j++) {
        const height = (i) => 2.14 - j * 0.58 + 0.32 * sin((i + j * 6) * 0.26) + rand(-0.141, 0.107)
        const z = 0.046 + 0.011 * j, col = [0xba875c, 0x527474, 0x2a4551][j]
        let prev = height(0)
        for (let i = 1; i <= 42; i++) {
          const y = height(i)
          b.face(V(fx(i - 1), 0.48, z), V(fx(i), 0.48, z), V(fx(i), y, z), V(fx(i - 1), prev, z), col)
          if (j === 2 && i < 41 && i > 1) {
            const h = rand(0.132, 0.574)
            // Pines in three tiers, each a little off the trunk.
            for (let k = 0; k < 3; k++) {
              const foot = y - 0.12 + h * 0.31 * k, half = h * (0.34 - 0.08 * k), sway = 0.02 * sin(i * 2 + k * 3)
              b.tri(V(fx(i) - half, foot, z), V(fx(i) + half, foot + sway, z), V(fx(i) + sway, foot + h * 0.52, z), col)
            }
          }
          prev = y
        }
      }
      for (let i = 1; i < 6; i++) wood(fx(i * 7), 1.96, 0.072, 0.022, 3, 0.021, 0x96653d)
      for (let i = 0; i < 8; i++) {
        const x = rand(-2.39, -0.38) * hand, y = rand(2.61, 3.148)
        b.pipe([V(x - 0.126, y + 0.06, 0.091), V(x, y, 0.091), V(x + 0.103, y + 0.068, 0.091)],
          [0.002, 0.021, 0.002], ink)
      }
    })
    for (const s of sides) {
      cabinet(s * 4.494, -5.36, 2.26, 3)
      tableLamp(s * 4.494, 2.22, -5.36, 0.229, 0xffc760)
      plant(s * 5, -2.488, rand(1.76, 2.34))
      stool(s * 1.356, -0.603, 0.834)
    }
    rug(0, -1.738, 6.46, 5.29, accent)
    stool(0, -3.467, 0.946, PI)
    block(0, -3.701, 1.028, 0.21, 1.996)
    // High back between two raked posts, yoke-shaped crest and bowed arms.
    for (const s of sides) {
      limb([[s * 0.465, 0, -3.735, 0.075], [s * 0.465, 0.5, -3.75, 0.07], [s * 0.472, 1.3, -3.765, 0.064], [s * 0.468, 1.9, -3.8, 0.056]], dark)
      b.pipe([V(s * 0.468, 0.9, -3.75), V(s * 0.52, 0.89, -3.6), V(s * 0.515, 0.86, -3.4), V(s * 0.48, 0.82, -3.25)], [0.03, 0.032, 0.036, 0.042], dark, WOOD, 9)
      b.pipe([V(s * 0.488, 0.83, -3.3), V(s * 0.45, 0.62, -3.28), V(s * 0.43, 0.4, -3.32)], [0.026, 0.021, 0.027], dark, WOOD, 8)
      boss(s * 0.468, 1.93, -3.77, [[0.05, 0], [0.05, 0.02], [0.03, 0.034]], gilt, METAL, 12)
    }
    along(0, 1.9, -3.8, [-1, -0.8, -0.4, 0, 0.4, 0.8, 1].map((u) => [0.08 * (1 - u * u) + 0.03 * abs(u) ** 6, u * 0.53, -0.045 * (1 - u * u), 0.13 - 0.05 * abs(u), 0.07]), dark)
    along(0, 0.6, -3.75, [[0, -0.47, 0, 0.09, 0.05], [0, 0.47, 0, 0.09, 0.05]], dark)
    for (let i = -2; i <= 2; i++) limb([[i * 0.17, 0.6, -3.76, 0.07, 0.03], [i * 0.175, 1.3, -3.785, 0.075, 0.03], [i * 0.17, 1.93, -3.835, 0.07, 0.03]], tint(dark, 1.35))
    b.place(0, 1.23, -3.69, [PI / 2 - 0.03, 0, 0], () => cushion(0, 0, 0, 0.84, 0.17, 1.2, accent, { ears: false, tuft: gilt }))
    table(0, -2.356, 4.78, 1.263, 0.99, dark)
    use('read', 0, 1.002, -2.41, 0, {
      name: 'Rapport', title: 'Conseil du village',
      text: 'Les marchands ont voté à l’unanimité. Les étals resteront ouverts après le coucher du soleil pour le retour des équipes de nuit.',
      radius: 1.85,
    })
    panels(0, 0.52, -1.93, 2.08, 0.78, 3, timber)
    for (const s of sides) {
      wood(1.577 * s, 0.459, -2.33, 1.075, 0.861, 1.12, dark)
      slab(1.577 * s, 0.035, -2.32, 1.12, 0.07, 1.16, ink, { r: 0.02, lip: 0.02 })
      for (const t of sides) limb([[1.577 * s + t * 0.52, 0.07, -1.765, 0.055, 0.06], [1.577 * s + t * 0.52, 0.88, -1.765, 0.055, 0.06]], timber)
      drawers(1.577 * s, 0.062, -1.779, 1.002, 1, 3)
      pile(1.837 * s, 0.99, -2.236, Math.floor(rand(4, 9)))
      pile(1.276 * s, 0.99, -2.599, Math.floor(rand(1, 4)))
      document(0.272 * s, 0.99, -2.553, PI + 0.211 * s)
    }
    disc(0, 0.522, -1.891, 0.354, 0.053, gilt)
    disc(0, 0.522, -1.842, 0.321, 0.024, 0xffdd94)
    sign(b, 0, 0.523, -1.813, 0.49, 0.47, 4)
    brushes(hand * 0.686, 0.99, -2.372)
    tableLamp(-hand * 0.913, 0.99, -2.084, 0.195, 0xffc468)
    return
  }

  if (kind === 'academy') {
    const chalk = 0xf7ecc9
    wood(0, 2.025, -5.73, 6.484, 2.738, 0.166, dark)
    b.box(0, 2.025, -5.643, 6.284, 2.537, 0.026, 0x245150)
    for (const s of sides) {
      b.place(0, 2.025 + s * 1.318, -5.625, [PI / 2, 0, 0], () => slab(0, 0, 0, 6.52, 0.1, 0.13, timber, { r: 0.01, lip: 0.03, k: 2 }))
      b.place(s * 3.195, 2.025, -5.625, [PI / 2, 0, 0], () => slab(0, 0, 0, 0.13, 0.1, 2.72, timber, { r: 0.01, lip: 0.03, k: 2 }))
      for (const t of sides) boss(s * 3.195, 2.025 + t * 1.318, -5.576, [[0.045, 0], [0.045, 0.01], [0.02, 0.022]], gilt, METAL, 12)
    }
    // Ledge with a raised lip. Wiped chalk leaves pale arcs on the slate.
    slab(0, 0.774, -5.54, 6.3, 0.05, 0.26, oak, { r: 0.02, lip: 0.012 })
    wood(0, 0.81, -5.422, 6.28, 0.035, 0.022, oak)
    for (let k = -2; k <= 2; k++) limb([[k * 1.45, 0.75, -5.55, 0.06, 0.2], [k * 1.45, 0.58, -5.63, 0.05, 0.03]], dark)
    const wipe = dice(seed)
    for (let k = 0; k < 9; k++) {
      const X = wipe(-2.6, 2.6), Y = wipe(1.1, 2.9), l = wipe(0.3, 0.7), t = wipe(-0.5, 0.5)
      sheet(6, 1, (u, v) => V(X + (u - 0.5) * l, Y + t * (u - 0.5) + 0.12 * sin(u * PI) + (v - 0.5) * 0.15 * sin(PI * (0.1 + 0.8 * u)), -5.629), k % 2 ? 0x2c5a58 : 0x2f605c, 0)
    }
    for (let i = 0; i < 6; i++) {
      const x = rand(-2.9, 2.9), c = i % 2 ? chalk : gilt
      b.pipe([V(x, 0.817, -5.5), V(x + 0.05, 0.817, -5.52), V(x + 0.11, 0.817, -5.515)], [0.017, 0.018, 0.014], c, 0, 8)
    }
    wood(-hand * 2.35, 0.83, -5.52, 0.25, 0.06, 0.11, oak, 0.012)
    b.box(-hand * 2.35, 0.806, -5.52, 0.24, 0.03, 0.1, 0x8d918c, 0, CLOTH)
    // Draw the lesson in chalk. Stars mark the vertices of a pentagon.
    const cx = hand * 1.363, cy = 2.036
    const point = (i) => V(cx + 0.87 * sin((i * TAU) / 5), cy + 0.87 * cos((i * TAU) / 5), -5.61)
    b.ring(cx, cy, -5.608, 0.87, 0.87, 0.019, chalk, 0, 40)
    b.pipe([0, 2, 4, 1, 3, 0].map(point), 0.014, chalk)
    for (let i = 0; i < 5; i++) {
      const p = point(i)
      disc(p.x, p.y, -5.603, 0.088, 0.022, [0xf08a70, 0x9edbc8, 0x99bdf6, 0xffda73, chalk][i], 0)
    }
    sign(b, cx, cy, -5.572, 0.422, 0.481, 33)
    for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++) {
      const x = -cx + i * 0.296 - 1.033, y = 2.951 - 0.338 * j
      if (j > 2 && rand() < 0.18) break
      b.pipe([V(x - 0.078, y + 0.04, -5.603), V(x + 0.073, y + 0.068, -5.603),
        V(x, y - 0.039, -5.603), V(x + rand(-0.091, 0.086), y - 0.09, -5.603)], 0.015, chalk)
      rod([x - 0.084, y - 0.033, -5.603], [x + 0.068, y + rand(-0.055, 0), -5.603], 0.014, chalk)
    }
    for (const s of sides) {
      cabinet(s * 4.419, -5.314, 2.116, 3)
      scroll(4.419 * s, 2.95, -5.665, 0.728, 1.191)
      for (let i = 0; i < 3; i++) {
        const x = s * 2.981, z = -0.83 + i * 1.96
        table(x, z, 2.721, 0.806, 0.79)
        panels(x, 0.52, z - 0.31, 2.36, 0.38, 4, timber)
        // Book shelf under the top, well clear of the knees.
        slab(x, 0.42, z - 0.13, 2.36, 0.035, 0.3, timber, { r: 0.01, lip: 0.008 })
        const bag = dice(x * 3 + z * 7)
        for (const side of sides) for (let k = 0; k < 2; k++)
          b.place(x + side * (0.55 + 0.42 * k) + bag(-0.05, 0.05), 0.438, z - 0.12, bag(-0.2, 0.2), () =>
            k && bag() < 0.6 ? roll(0, 0.04, 0.13, 0.26, 0.04, covers[Math.floor(bag(0, 6))]) : volume(0, 0, 0, 0.26, 0.06, 0.2, covers[Math.floor(bag(0, 6))]))
        for (const side of sides) {
          const u = x + side * 0.665
          stool(u, z + 0.639)
          // Ink stone with its well, on the writing hand's side.
          slab(u + 0.27, 0.804, z - 0.13, 0.12, 0.028, 0.18, ink, { r: 0.02, lip: 0.008, mat: 0 })
          b.box(u + 0.27, 0.819, z - 0.165, 0.08, 0.003, 0.05, 0x0f1016, 0, METAL)
          if (rand() > 0.21) {
            document(u, 0.79, z, rand(-0.21, 0.21))
            const notes = [
              'Exercice du matin. Traverser la cour sans réveiller le chat qui dort sur les marches. Le chat a gagné.',
              'Pendant la course, regarde les épaules de ton équipier. Quand il ralentit, ralentis aussi. La classe arrive ensemble.',
              'Dessine de mémoire le chemin de l’école. Maintenant, échange ta feuille avec ton voisin et suis son chemin demain.',
            ]
            use('read', u, 0.802, z, 0, {
              name: 'Cahier', title: 'Cahier d’élève', text: notes[(i + Number(s > 0) + Number(side < 0)) % 3],
            })
          }
        }
        if (rand() < 0.51) brushes(x, 0.79, z - 0.161)
        else pile(x, 0.79, z - 0.037, Math.floor(rand(1, 4)))
      }
    }
    table(0, -3.375, 2.874, 1.011, 1.02)
    panels(0, 0.6, -2.985, 2.52, 0.66, 3, timber)
    pile(0.883 * hand, 1.02, -3.401, 5)
    document(0, 1.02, -3.443, 3)
    use('read', 0, 1.032, -3.443, 0, {
      name: 'Leçon', title: 'Les cinq affinités',
      text: 'Le feu, le vent, la foudre, la terre et l’eau forment un cercle. Reliez chaque élément au suivant, puis cherchez un exemple dans le village.',
    })
    brushes(-0.873 * hand, 1.02, -3.23)
    return
  }

  if (kind === 'clinic') {
    const linen = 0xfff4da, teal = pick([0x428688, 0x4c9589, 0x487289])
    rug(0, -0.75, 2.71, 7.481, teal)
    for (const s of sides) {
      cabinet(s * 2.37, -5.384, 2.924, 4, 0, true)
      plant(4.913 * s, -5.041, 1.91)
      // Two beds on each side, feet towards the central aisle.
      for (const t of sides) {
        const x = 4.177 * s, z = t * 2.306
        block(x, z, 2.866, 1.654, 0.462)
        use('sleep', x, 0.855, z, -s * PI / 2, { name: 'Lit', radius: 2.27 })
        b.place(x, 0, z, -s * PI / 2, () => bed(linen, teal))
        const pole = x - 0.057 * s, stand = z - 1.067 * t
        block(pole, stand, 0.379, 0.38, 2.022)
        drip(pole, stand, s, t, linen)
      }
      // Half-drawn curtain: one length of cloth pleated under its rings.
      const rail = 3.914 * s
      block(4.502 * s, 0, 2.228, 0.248, 2.52)
      rod([rail - 1.641, 2.584, 0], [rail + 1.641, 2.584, 0], 0.026, iron)
      for (const t of sides) {
        rod([rail + 1.58 * t, 2.58, 0], [rail + 1.58 * t, 4.63, 0], 0.014, iron)
        b.ball(rail + 1.66 * t, 2.584, 0, 0.045, 0.045, 0.045, gilt, METAL, 10)
      }
      const pleat = (u, v) => {
        const a = u * TAU * 11, w = 0.052 + 0.03 * v
        return V((5.5 - 2.02 * u + 0.018 * sin(a * 2)) * s, 2.53 - 2.02 * v - 0.02 * v * sin(u * 9), w * sin(a + 0.5 * v * sin(u * 23)) + 0.012 * v * sin(u * 31))
      }
      const levels = [0, 0.03, 0.035, 0.3, 0.62, 0.945, 0.95, 1]
      b.skin(levels.map((v) => array(67, (i) => pleat(i / 66, v))),
        (i, j) => (j < 2 || j > 5 ? teal : tint(0xd8efd9, 0.86 + 0.16 * cos((i * TAU) / 6))), CLOTH, true, false)
      for (let i = 0; i <= 11; i++) {
        const p = pleat((i + 0.25) / 11.3, 0)
        b.place(p.x, 2.572, 0, PI / 2, () => b.ring(0, 0, 0, 0.042, 0.05, 0.007, gilt, METAL, 14))
      }
    }
    wood(0, 2.247, -5.665, 1.2, 1.53, 0.055, dark)
    for (const s of sides) {
      b.place(0, 2.247 + s * 0.765, -5.63, [PI / 2, 0, 0], () => slab(0, 0, 0, 1.4, 0.09, 0.1, timber, { r: 0.012, lip: 0.025, k: 2 }))
      b.place(s * 0.6, 2.247, -5.63, [PI / 2, 0, 0], () => slab(0, 0, 0, 0.1, 0.09, 1.53, timber, { r: 0.012, lip: 0.025, k: 2 }))
    }
    b.box(0, 2.247, -5.609, 1.11, 1.44, 0.038, linen, 0, CLOTH)
    sign(b, 0, 2.247, -5.576, 0.889, 0.972, 5)
    table(0, -3.968, 3.027, 0.98, 0.946)
    // Rolled bandages and a mortar with its pestle.
    for (const [u, v, r] of [[-0.62, -3.7, 0.062], [-0.75, -3.76, 0.055], [-0.66, -3.83, 0.05]]) {
      b.lathe(hand * u, 0.946, v, [[0, r * 0.95], [0.01, r], [0.1, r], [0.108, r * 0.94], [0.103, r * 0.6], [0.108, r * 0.55], [0.1, r * 0.2]], (_, j) => (j > 3 && j < 6 ? 0xd9c8a6 : linen), CLOTH, 16)
    }
    b.lathe(hand * 0.36, 0.946, -4.2, [[0, 0.075], [0.02, 0.085], [0.035, 0.06], [0.09, 0.105], [0.15, 0.125], [0.158, 0.115], [0.08, 0.07]], (_, j) => (j > 5 ? 0x6b7a4c : 0x9aa39c), 0, 18)
    b.pipe([V(hand * 0.35, 1.02, -4.2), V(hand * 0.39, 1.16, -4.16), V(hand * 0.41, 1.22, -4.14)], [0.03, 0.017, 0.024], 0xb9bfb6, 0, 9)
    for (let i = 0; i < 4; i++) flask(hand * (0.494 + i * 0.243), 0.946, -3.992, rand(0.237, 0.357))
    document(0, 0.946, -3.831, -0.2)
    use('read', 0, 0.958, -3.831, 0, {
      name: 'Registre', title: 'Cahier de garde',
      text: 'Les enfants du quartier ont apporté des fleurs pour les malades. Il nous manque trois vases. Emprunter ceux du salon de thé.',
    })
    brushes(-0.41 * hand, 0.946, -4.121)
    tableLamp(-hand * 1.087, 0.946, -3.965, 0.195, 0xffc864)
    return
  }

  // Sick-bed, head towards -Z: slatted frame, bowed headboard, deep mattress,
  // tucked quilt with the sheet turned back, and the chart at the foot.
  function bed(linen, teal) {
    for (const s of sides) {
      wood(s * 0.77, 0.35, 0, 0.07, 0.17, 2.72, timber, 0.012)
      limb([[s * 0.75, 0, -1.37, 0.09], [s * 0.76, 0.5, -1.38, 0.085], [s * 0.765, 1.02, -1.4, 0.07]], timber)
      limb([[s * 0.75, 0, 1.36, 0.09], [s * 0.76, 0.4, 1.36, 0.085], [s * 0.765, 0.72, 1.37, 0.07]], timber)
      for (const [y, z] of [[1.04, -1.4], [0.74, 1.37]]) b.lathe(s * 0.765, y, z, [[-0.02, 0.03], [0, 0.045], [0.03, 0.05], [0.06, 0.035], [0.075, 0.012]], gilt, METAL, 10)
    }
    for (let i = 0; i < 7; i++) limb([[(i - 3) * 0.19, 0.42, -1.385, 0.055, 0.03], [(i - 3) * 0.19, 1 + 0.12 * cos((i - 3) * 0.45), -1.4, 0.055, 0.03]], tint(timber, 1.2))
    for (const [y, rise, h, z] of [[1.0, 0.13, 0.1, -1.4], [0.44, 0, 0.09, -1.385], [0.62, 0.05, 0.1, 1.37], [0.36, 0, 0.12, 1.36]])
      along(0, y, z, [-1, -0.6, -0.2, 0.2, 0.6, 1].map((u) => [rise * (1 - u * u), u * 0.75, 0, h, 0.06]), timber)
    slab(0, 0.59, -0.01, 1.52, 0.28, 2.66, linen, { r: 0.16, lip: 0.07, k: 3, mat: CLOTH })
    for (const s of sides) for (const y of [0.5, 0.67]) b.pipe([-1.2, 0, 1.2].map((v) => V(s * 0.765, y, v)), 0.008, tint(teal, 1.2), CLOTH, 4)
    quilt(0, 0.86, 0.36, 1.6, 1.94, 0.2, teal, { trim: 0xb7e5cd, seed: 3 })
    turndown(0, 0.872, -0.53, 1.6, 0.34, 0.17, linen)
    cushion(0, 0.86, -0.98, 1.12, 0.26, 0.54, 0xfffcf4, { tuft: null, ears: false, trim: 0xd9e6dc })
    wood(0.3, 0.55, 1.415, 0.27, 0.34, 0.018, oak, 0.006)
    b.box(0.3, 0.54, 1.427, 0.22, 0.27, 0.006, paper)
    b.box(0.3, 0.7, 1.432, 0.1, 0.035, 0.02, gilt, 0, METAL)
    for (let i = 0; i < 4; i++) b.box(0.3 - 0.015 * (i % 2), 0.63 - i * 0.05, 1.431, 0.16 - 0.03 * (i % 2), 0.01, 0.003, ink)
  }
  // Drip stand: weighted star foot, hooked arms, glass bottle in its net.
  function drip(x, z, s, t, linen) {
    b.lathe(x, 0, z, [[0.045, 0.05], [0.07, 0.06], [0.1, 0.05], [0.13, 0.026], [0.2, 0.022], [1.2, 0.018], [1.21, 0.028], [1.27, 0.028], [1.28, 0.016], [1.97, 0.016], [2, 0.03], [2.02, 0.012]], (_, j) => (j > 5 && j < 9 ? gilt : iron), METAL, 12)
    for (let i = 0; i < 5; i++) {
      const a = (i * TAU) / 5, at = (r, y) => V(x + r * sin(a), y, z + r * cos(a))
      b.pipe([at(0.02, 0.08), at(0.1, 0.075), at(0.185, 0.04)], [0.024, 0.02, 0.014], iron, METAL, 6)
      b.ball(x + 0.19 * sin(a), 0.022, z + 0.19 * cos(a), 0.022, 0.022, 0.022, ink, 0, 6)
    }
    for (const e of sides) b.pipe([V(x, 1.97, z), V(x + e * 0.12, 2, z), V(x + e * 0.2, 1.97, z), V(x + e * 0.21, 1.93, z), V(x + e * 0.18, 1.91, z)], 0.011, iron, METAL, 6)
    const X = x - s * 0.183
    b.lathe(X, 1.492, z, curve([[0, 0.03], [0.05, 0.034], [0.085, 0.085], [0.12, 0.094], [0.35, 0.094], [0.385, 0.06], [0.4, 0.03]], 2), (_, j) => (j < 9 ? 0x9adfcf : 0xd5f3ea), METAL, 14)
    b.pipe([V(X - 0.05, 1.86, z), V(X, 1.93, z), V(X + 0.05, 1.86, z)], 0.007, gilt, CLOTH, 4)
    b.skin([1.62, 1.75].map((y) => array(7, (i) => V(X + 0.0965 * sin(i * 0.36 - 1.08), y, z + 0.0965 * cos(i * 0.36 - 1.08)))), linen, 0, true, false)
    b.box(X, 1.69, z + 0.098, 0.055, 0.016, 0.004, 0xc7503d)
    b.box(X, 1.69, z + 0.099, 0.016, 0.055, 0.004, 0xc7503d)
    b.lathe(X, 1.34, z, [[0, 0.01], [0.02, 0.022], [0.1, 0.022], [0.12, 0.012], [0.155, 0.02]], 0xd5f3ea, METAL, 10)
    b.pipe([V(X, 1.36, z), V(X, 1.15, z), V(X + s * 0.02, 0.96, z + 0.12 * t), V(X + s * 0.14, 0.89, z + 0.25 * t), V(X + s * 0.27, 0.885, z + 0.36 * t)], 0.009, linen, 0, 6)
  }
  // The smith displays bare steel while the dojo keeps lacquered scabbards.
  function swordRack(x, z, forged = false) {
    block(x, z, 2.587, 0.77, 1.94)
    b.place(x, 0, z, 0, () => {
      for (const s of sides) {
        // Sledge foot, scrolled at both ends, with the post tenoned in it.
        limb([[s * 0.596, 0, 0, 0.17, 0.76], [s * 0.596, 0.09, 0, 0.16, 0.74], [s * 0.596, 0.15, -0.02, 0.15, 0.5], [s * 0.596, 0.24, -0.07, 0.14, 0.27]], dark)
        limb([[s * 0.596, 0.2, -0.111, 0.125, 0.16], [s * 0.596, 1.72, -0.111, 0.105, 0.14], [s * 0.596, 1.86, -0.111, 0.13, 0.165], [s * 0.596, 1.9, -0.111, 0.13, 0.165]], dark)
        b.lathe(s * 0.596, 1.9, -0.111, [[0, 0.07], [0.015, 0.08], [0.04, 0.07], [0.07, 0.03], [0.08, 0.01]], gilt, METAL, 14)
      }
      slab(0, 0.17, -0.1, 1.9, 0.07, 0.16, dark, { r: 0.015, lip: 0.012 })
      apron(0, 1.78, -0.05, 1.08, 0.15, 0.09, timber)
      slab(0, 1.79, -0.11, 1.12, 0.06, 0.1, timber, { r: 0.012, lip: 0.012 })
      for (let i = 0; i < 4; i++) {
        const y = 0.523 + 0.413 * i
        // Cradles turn up in front of the sword, with a felt pad in the hollow.
        for (const s of sides) {
          limb([[s * 0.596, y - 0.18, -0.05, 0.09, 0.05], [s * 0.596, y - 0.11, 0.03, 0.085, 0.2], [s * 0.596, y - 0.075, 0.06, 0.08, 0.29]], oak)
          limb([[s * 0.596, y - 0.1, 0.212, 0.075, 0.05], [s * 0.596, y - 0.03, 0.222, 0.06, 0.035], [s * 0.596, y + 0.01, 0.228, 0.05, 0.03]], oak)
          b.box(s * 0.596, y - 0.064, 0.14, 0.078, 0.02, 0.1, 0x8b2f2a, 0, CLOTH)
        }
        const scabbard = forged ? 0xb9cbd6 : pick([0x962712, ink, 0x3c475d, accent])
        const at = (t) => V(-0.744 + 1.938 * t, y + 0.112 * t ** 2.1, 0.147)
        const steps = array(forged ? 11 : 9, (k) => k / (forged ? 10 : 8))
        if (forged) {
          // Edge upwards. The temper line runs just under it.
          b.skin(steps.map((t) => {
            const p = at(t), h = t > 0.93 ? 0.004 : 0.05 - 0.012 * t, u = t > 0.93 ? 0.002 : 0.015
            return [[h, 0], [h * 0.35, u * 0.6], [-h * 0.35, u], [-h, u * 0.6], [-h, -u * 0.6], [-h * 0.35, -u], [h * 0.35, -u * 0.6]].map(([dy, dz]) => V(p.x, p.y + dy, p.z + dz))
          }), (k) => (k ? tint(scabbard, [0, 1.12, 0.82, 0.66, 0.66, 0.82, 1.12][k]) : 0xf1f7fa), METAL)
        } else {
          const oval = (t, e) => array(12, (k) => at(t).add(V(0, 0.053 * e * cos((k * TAU) / 12), 0.036 * e * sin((k * TAU) / 12))))
          b.skin([...steps.map((t) => oval(t, 1 - 0.12 * t)), oval(1.012, 0.5)], (k, j) => tint(scabbard, k < 3 || k > 9 ? 1.25 : 0.9), METAL)
          for (const [t, l] of [[0.004, 0.016], [0.15, 0.012], [0.97, 0.025]]) b.skin([oval(t, 1.09), oval(t + l, 1.09)], gilt, METAL)
          // Silk cord knotted round the scabbard.
          const k = at(0.17)
          for (const e of [-0.014, 0.014]) b.pipe([V(k.x + e, k.y + 0.03, k.z + 0.036), V(k.x + e * 2.4, k.y - 0.05, k.z + 0.05), V(k.x + e * 4.4, k.y - 0.13 - abs(e), k.z + 0.043)], [0.008, 0.01, 0.013], i % 2 ? gilt : 0xc8b48c, CLOTH, 5)
        }
        b.place(-0.744, y, 0.147, [0, 0, PI / 2], () => {
          b.lathe(0, 0, 0, [[-0.004, 0.05, 0.04], [0, 0.098, 0.088], [0.014, 0.104, 0.093], [0.028, 0.098, 0.088], [0.032, 0.05, 0.04]], (_, j) => (j === 2 ? gilt : 0x3a3a40), METAL, 20, (p, a) => p.multiplyScalar(1 - 0.05 * cos(a * 4)))
          b.lathe(0, 0.03, 0, [[0, 0.046, 0.034], [0.22, 0.041, 0.03], [0.46, 0.046, 0.034]], paper, CLOTH, 12)
          for (const turn of [0, PI]) b.pipe(array(15, (k) => V(0.047 * cos((k * PI) / 2 + turn + 0.4), 0.045 + 0.031 * k, 0.036 * sin((k * PI) / 2 + turn + 0.4))), 0.012, forged ? 0x5b2f27 : ink, CLOTH, 4)
          b.lathe(0, 0.485, 0, [[0, 0.049, 0.038], [0.035, 0.051, 0.04], [0.05, 0.03, 0.022]], gilt, METAL, 12)
        })
      }
    })
  }

  // Straw practice figure: rope wound round a post, three sparring arms, a
  // padded head with a knotted band.
  function dummy(red) {
    b.lathe(0, 0, 0, [[0, 0.5], [0.03, 0.52], [0.045, 0.51], [0.05, 0.525], [0.1, 0.525], [0.105, 0.51], [0.15, 0.49], [0.17, 0.43]], (_, j) => (j > 2 && j < 5 ? iron : dark), WOOD, 28)
    for (let i = 0; i < 4; i++) b.place(0, 0, 0, (i * PI) / 2 + 0.4, () => limb([[0, 0.15, 0.32, 0.07, 0.16], [0, 0.36, 0.2, 0.06, 0.07], [0, 0.46, 0.165, 0.05, 0.03]], timber))
    cylinder(b, 0, 0.15, 0, 0.165, 0.64, oak, WOOD, 18)
    const rows = [[0.745, 0.17]], colors = [0x9a6a35]
    for (let i = 0; i < 28; i++) {
      const y = 0.758 + 0.039 * i
      const r = rand(0.251, 0.27) - 0.034 * cos((i / 27) * TAU * 0.95 + 0.4), c = i % 8 < 2 ? red : tint(0xd2984c, rand(0.84, 1.14))
      rows.push([y, r - 0.022], [y + 0.02, r + 0.006])
      colors.push(tint(c, 0.52), c)
    }
    rows.push([1.852, 0.18])
    colors.push(0x9a6a35)
    b.lathe(0, 0, 0, rows, (i, j) => tint(colors[j], (i + j) % 3 ? 1 : 0.86), CLOTH, 18)
    for (const t of sides) {
      b.pipe([V(t * 0.12, 1.33, 0.06), V(t * 0.4, 1.43, 0.18), V(t * 0.627, 1.516, 0.271)], [0.066, 0.056, 0.042], oak, WOOD, 10)
      b.pipe([V(t * 0.43, 1.441, 0.19), V(t * 0.55, 1.487, 0.24)], [0.066, 0.06], 0xcfae74, CLOTH, 10)
    }
    b.pipe([V(0, 1.02, 0.15), V(0.02, 0.98, 0.36), V(0.02, 0.96, 0.47)], [0.06, 0.052, 0.04], oak, WOOD, 10)
    b.lathe(0, 1.84, 0, curve([[0, 0.12], [0.03, 0.17], [0.13, 0.2], [0.24, 0.19], [0.31, 0.12], [0.335, 0.03]], 2), (i, j) => tint(0xd9b076, i % 3 ? 1 : 0.88), CLOTH, 20)
    b.lathe(0, 1.985, 0, [[-0.035, 0.203], [0, 0.212], [0.035, 0.205]], accent, CLOTH, 20)
    for (const t of sides) b.skin([[0, 0.03], [0.5, 0.04], [1, 0.05]].map(([k, w]) => [-1, 1].map((e) => V(t * (0.02 + 0.09 * k) + e * w * 0.6, 1.985 - 0.26 * k, -0.21 - 0.05 * sin(k * 3)))), tint(accent, t > 0 ? 1.1 : 0.85), CLOTH, true, false)
    b.ball(0, 1.985, -0.215, 0.036, 0.03, 0.026, accent, CLOTH, 8)
  }
  // Straw archery boss on a tripod, with three arrows left in it.
  function target(red) {
    for (const t of sides) limb([[t * 0.469, 0, 0.29, 0.1], [t * 0.33, 0.9, 0.07, 0.085], [t * 0.2, 1.725, -0.16, 0.07]], timber)
    limb([[0, 0, -0.529, 0.1], [0, 1.725, -0.2, 0.07]], timber)
    along(0, 0.5, 0.14, [[0, -0.42, 0, 0.09, 0.055], [0, 0.42, 0, 0.09, 0.055]], dark)
    along(0, 0.79, 0.12, [[0, -0.4, 0, 0.07, 0.16], [0, 0.4, 0, 0.07, 0.16]], timber)
    b.place(0, 1.483, 0, [PI / 2, 0, 0], () => {
      const straw = []
      for (let k = 0; k < 4; k++) straw.push([-0.16 + k * 0.065, 0.63], [-0.128 + k * 0.065, 0.672])
      b.lathe(0, 0, 0, [[-0.17, 0.3], ...straw, [0.1, 0.63]], (i, j) => tint(0xd0a052, (i + (j >> 1)) % 4 ? (j % 2 ? 0.8 : 1.05) : 0.7), CLOTH, 40)
      const bands = [[0.62, paper], [0.5, ink], [0.385, paper], [0.265, ink], [0.145, red]]
      b.lathe(0, 0.1, 0, [[0, 0.62], ...bands.flatMap(([r], k) => [[0.012, r], [0.012, bands[k + 1]?.[0] ?? 0.01]])], (_, j) => (j ? bands[(j - 1) >> 1][1] : 0xb98a45), CLOTH, 40)
    })
    for (const [x, y, u, v] of [[0.05, 1.53, 0.05, 0.06], [-0.18, 1.36, -0.08, 0.05], [0.27, 1.6, 0.09, 0.02]]) {
      const from = V(x, y, 0.1), to = V(x + u, y + v, 0.62), d = to.clone().sub(from)
      b.pipe([from, to], 0.0095, oak, WOOD, 6)
      for (let k = 0; k < 3; k++) {
        const a = k * 2.094 + 0.5, n = V(cos(a), sin(a), 0).multiplyScalar(0.042), p = (e) => from.clone().addScaledVector(d, e)
        b.face(p(0.76), p(0.8).add(n), p(0.96).add(n), p(0.99), k ? paper : red, CLOTH)
      }
    }
  }
  if (kind === 'dojo') {
    rug(0, -0.283, 6.72, 7.227, accent, true)
    // Seams between the mats, the sparring circle and its two opening marks.
    for (const u of [-1.6, 0, 1.6]) b.box(u * 1.35, 0.0222, -0.283, 0.018, 0.004, 6.6, tint(accent, 0.6), 0, CLOTH)
    for (const v of [-2.36, 0, 2.36]) b.box(0, 0.0222, -0.283 + v, 6.2, 0.004, 0.018, tint(accent, 0.6), 0, CLOTH)
    b.place(0, 0.024, -0.283, [-PI / 2, 0, 0], () => {
      for (const r of [2.623, 2.716]) b.ring(0, 0, 0, r, r, 0.015, 0xf4ca89, CLOTH, 80)
      for (const s of sides) b.box(0, 0.75 * s, 0, 0.944, 0.053, 0.007, 0xf4ca89, 0, CLOTH)
    })
    const red = 0xa23022
    block(0, -5.184, 3.72, 1.098, 3.176)
    for (const s of sides) {
      // Gong frame: sledge feet with side braces, lacquered posts in iron shoes.
      const X = s * 1.496
      limb([[X, 0, -5.191, 0.4, 1.08], [X, 0.1, -5.191, 0.38, 1.05], [X, 0.17, -5.191, 0.34, 0.74], [X, 0.29, -5.191, 0.3, 0.42]], dark)
      limb([[X, 0.24, -5.191, 0.2], [X, 2.95, -5.191, 0.165]], red)
      limb([[X, 0.26, -5.191, 0.235], [X, 0.72, -5.191, 0.225], [X, 0.75, -5.191, 0.2]], ink)
      for (const t of sides) limb([[X, 0.15, -5.191 + t * 0.43, 0.1, 0.08], [X, 0.62, -5.191 + t * 0.15, 0.09, 0.09], [X, 0.78, -5.191 + t * 0.09, 0.08, 0.05]], dark)
      along(s * 1.18, 2.72, -5.191, [[0.06, -0.24, 0, 0.12, 0.09], [0.075, 0, 0, 0.09, 0.09], [0.1, 0.22, 0, 0.03, 0.08]].map(([h, e, ...r]) => [h, e * s, ...r]).sort((p, q) => p[1] - q[1]), dark)
      // Braided cords hold the gong by two holes in its rim.
      const cord = (k) => V(s * mix(0.6, 0.42, k), mix(2.85, 2.32, k), -5.191)
      b.pipe([cord(0), cord(1)], 0.024, 0xd8b06a, CLOTH, 7)
      b.pipe(array(17, (k) => cord(k / 16).add(V(0.022 * cos(k * 1.9), 0, 0.022 * sin(k * 1.9)))), 0.014, 0xb98b45, CLOTH, 5)
      b.ball(s * 0.42, 2.31, -5.17, 0.045, 0.045, 0.06, 0xd8b06a, CLOTH, 10)
      swordRack(s * 3.893, -5.115)
      scroll(s * 3.906, 2.844, -5.694, 0.872, 1.381)
      b.pipe([V(s * 1.502, 2.75, -5.1), V(s * 1.502, 2.86, -4.98), V(s * 1.502, 2.87, -4.864), V(s * 1.502, 2.8, -4.83)], [0.034, 0.03, 0.024, 0.014], dark, WOOD, 8)
      rod([s * 1.502, 2.86, -4.864], [s * 1.502, 2.58, -4.864], 0.011, dark)
      lamp(s * 1.502, 2.295, -4.864, 0.222, 0xff7c39)
      const x = s * 4.214, z = rand(-2.154, -1.14)
      block(x, z, 1.226, 1.038, 2.147)
      use('train', x, 1.293, z, -s * 0.644, { name: 'Mannequin' })
      b.place(x, 0, z, -s * 0.644, () => dummy(red))
      const px = s * 4.703
      block(px, 2.403, 1.369, 1.295, 2.161)
      b.place(px, 0, 2.403, -s * PI / 2, () => target(red))
    }
    // The beam sweeps up at both ends under a dark cap.
    along(0, 2.93, -5.191, [-1, -0.75, -0.4, 0, 0.4, 0.75, 1].map((u) => [0.1 * abs(u) ** 3, u * 1.93, 0, 0.2, 0.22]), red)
    along(0, 3.06, -5.191, [-1, -0.75, -0.4, 0, 0.4, 0.75, 1].map((u) => [0.115 * abs(u) ** 3, u * 2.04, 0, 0.075, 0.36]), dark)
    // Hammered bronze, turned back at the rim, with a lacquered heart.
    b.place(0, 1.539, -5.16, [PI / 2, 0, 0], () => {
      const bronze = [[-0.12, 0.86], [-0.115, 0.93], [-0.02, 0.965], [0.05, 0.94], [0.075, 0.88], [0.06, 0.83], [0.068, 0.79], [0.1, 0.6], [0.105, 0.56], [0.095, 0.53], [0.115, 0.5], [0.125, 0.47], [0.135, 0.28], [0.14, 0.04]]
      b.lathe(0, 0, 0, bronze, (i, j) => (j > 10 ? (j === 11 ? gilt : 0x7c2a1d) : tint(j === 5 || j === 9 ? 0x7d4d22 : 0xc98a3c, 0.9 + 0.1 * sin(i * 2.4 + j * 1.7))), METAL, 48,
        (p, a, j) => (p.y += j > 5 && j < 10 ? 0.006 * sin(a * 24 + j * 2.6) : 0))
    })
    sign(b, 0, 1.539, -5.012, 0.4, 0.78, 15)
    // Padded beater resting on two pegs of the right-hand post.
    for (const y of [1.18, 1.62]) rod([1.496, y, -5.1], [1.496, y + 0.02, -5.0], 0.018, gilt)
    b.pipe([V(1.5, 0.86, -5.03), V(1.5, 1.4, -5.045), V(1.5, 1.74, -5.05)], [0.022, 0.017, 0.02], oak, WOOD, 8)
    b.lathe(1.5, 1.7, -5.05, [[0, 0.03], [0.02, 0.085], [0.09, 0.105], [0.17, 0.085], [0.2, 0.03]], (_, j) => (j === 2 ? 0xe7cf9e : 0xc9a56d), CLOTH, 16)
    return
  }

  // Leather bellows slung from the ceiling beside the hood, out of reach of
  // the walkway. A pipe carries the blast down to the hearth.
  function bellows(s) {
    const X = s * 2.52, hide = 0x8a4a2b
    const pear = (e, y, tip) => array(28, (i) => {
      const a = (i * TAU) / 28, back = cos(a)
      const w = back > -0.2 ? sin(a) * 0.37 : Math.sign(sin(a)) * (0.05 + 0.315 * abs(sin(a)) ** 1.7)
      return V(X + w * e, y + tip * (0.5 + back * 0.5), -4.86 + back * 0.62 * e)
    })
    const folds = []
    for (let k = 0; k <= 8; k++) folds.push(pear(k % 2 ? 1.02 : 0.88, 2.66 + 0.012 * k, 0.047 * k))
    b.skin(folds, (_, k) => tint(hide, k % 2 ? 1.15 : 0.6), CLOTH)
    for (const [y, tip, up] of [[2.6, 0, -1], [2.755, 0.376, 1]]) {
      const rows = [pear(1, y, tip), pear(1.03, y + 0.02, tip), pear(1.03, y + 0.035, tip), pear(1, y + 0.05, tip)]
      b.skin(rows, timber, WOOD)
      const face = rows[up > 0 ? 3 : 0], at = b.p.length / 3
      for (const p of face) b.add(p, V(0, up, 0), timber, WOOD)
      for (let i = 2; i < 28; i++) b.idx.push(at, at + i - 1, at + i)
    }
    for (const z of [-5.15, -4.45]) for (const t of sides) rod([X + t * 0.3, 2.61, z], [X + t * 0.3, 4.6, z], 0.012, iron)
    for (const z of [-5.15, -4.45]) rod([X - 0.38, 2.585, z], [X + 0.38, 2.585, z], 0.022, iron)
    b.lathe(X, 2.8 + 0.32, -4.5, [[-0.02, 0.09], [0.0, 0.095], [0.02, 0.07]], gilt, METAL, 14)
    b.pipe([V(X, 2.66, -5.42), V(X, 2.63, -5.56), V(X - s * 0.06, 2.4, -5.62), V(X - s * 0.2, 1.7, -5.62), V(X - s * 0.38, 1.05, -5.55), V(s * 1.78, 0.86, -5.3)], [0.075, 0.055, 0.05, 0.05, 0.055, 0.07], tint(iron, 1.15), METAL, 12)
    rod([s * 1.79, 0.86, -5.3], [s * 1.83, 0.86, -5.3], 0.11, iron)
    // Rocker and pull rope above the smith's head.
    b.pipe([V(X, 3.2, -4.3), V(X, 3.32, -4.12), V(X, 3.3, -3.86)], [0.035, 0.04, 0.03], oak, WOOD, 8)
    rod([X, 3.29, -3.88], [X, 2.42, -3.86], 0.012, 0xcaa66a, CLOTH)
    b.pipe([V(X - 0.11, 2.4, -3.86), V(X, 2.41, -3.86), V(X + 0.11, 2.4, -3.86)], [0.018, 0.026, 0.018], oak, WOOD, 8)
  }
  // Plank trough bound with iron, water inside, tongs left across the rim.
  function trough(x, z) {
    for (const s of sides) {
      for (let k = 0; k < 3; k++) {
        const y = 0.17 + 0.17 * k, out = 0.6 + 0.018 * k
        wood(x + s * out, y, z, 0.075, 0.164, 2.76, tint(timber, [0.8, 1, 0.9][k] + 0.05 * s), 0.014)
        wood(x, y, z + s * (1.335 + 0.018 * k), 1.14, 0.164, 0.075, tint(timber, [0.95, 0.82, 1][k]), 0.014)
      }
      slab(x + s * 0.63, 0.61, z, 0.15, 0.08, 2.92, dark, { r: 0.03, lip: 0.025, k: 2 })
      slab(x, 0.608, z + s * 1.385, 1.14, 0.076, 0.15, dark, { r: 0.03, lip: 0.025, k: 2 })
      for (const v of [-0.95, 0, 0.95]) {
        b.box(x + s * 0.665, 0.33, z + v, 0.014, 0.5, 0.09, iron, 0, METAL)
        for (const y of [0.17, 0.34, 0.51]) b.place(x + s * 0.672, y, z + v, s * PI / 2, () => boss(0, 0, 0, [[0.02, 0], [0.012, 0.012]], tint(iron, 1.5), METAL, 7))
      }
      for (const v of [-1, 1]) limb([[x + s * 0.5, 0, z + v, 0.18, 0.22], [x + s * 0.5, 0.1, z + v, 0.15, 0.18]], dark)
    }
    wood(x, 0.12, z, 1.15, 0.06, 2.66, tint(timber, 0.6))
    sheet(10, 20, (u, v) => V(x + (u - 0.5) * 1.12, 0.52 + 0.008 * sin(u * 9 + v * 21) * sin(v * 13), z + (v - 0.5) * 2.62), (i, j) => tint(0x316479, 0.85 + 0.2 * sin(i * 0.7 + j * 0.5) ** 2), WATER)
    tongs(x, 0.662, z + 0.5, PI / 2 - 0.12, 1.45)
    // A blade cools at the far end, hilt tang resting on the rim.
    b.skin([[-0.72, 0.68, 0.016], [-0.5, 0.66, 0.03], [-0.1, 0.55, 0.034], [0.25, 0.46, 0.03]].map(([u, y, h]) => [[h, 0], [0, 0.008], [-h, 0], [0, -0.008]].map(([e, d]) => V(x + u, y + d, z - 0.7 + e))), (i, j) => (j ? tint(0xb9cbd6, i ? 0.8 : 1.1) : iron), METAL)
  }
  // Two crossed reins, a rivet and flat jaws. Length along local X.
  function tongs(x, y, z, turn, size) {
    b.place(x, y, z, turn + PI / 2, () => {
      for (const s of sides) b.pipe([V(-0.52, 0.02, s * 0.07), V(-0.2, 0.02, s * 0.035), V(0.02, 0.02 + s * 0.006, 0), V(0.12, 0.02, -s * 0.045), V(0.2, 0.02, -s * 0.03), V(0.3, 0.02, -s * 0.012)], [0.013, 0.014, 0.022, 0.018, 0.018, 0.013], tint(iron, 0.95), METAL, 7)
      cylinder(b, 0.02, 0.015, 0, 0.02, 0.04, gilt, METAL, 10)
    }, size)
  }
  function anvil() {
    // Elm stump: bark, sawn rings and two shrunk hoops.
    b.lathe(0, 0, 0, [[0, 0.545], [0.05, 0.525], [0.3, 0.505], [0.57, 0.5], [0.6, 0.49], [0.616, 0.47], [0.617, 0.4], [0.617, 0.39], [0.617, 0.27], [0.617, 0.26], [0.617, 0.1]],
      (i, j) => (j < 5 ? tint(0x6d4329, i % 3 ? 0.95 : 0.66) : j % 2 ? 0xc08a53 : 0x9c6a3c), WOOD, 36, (p, a, j) => (j < 5 ? p.multiply(V(1 + 0.02 * sin(a * 5) + 0.014 * sin(a * 3 + 1), 1, 1 + 0.02 * sin(a * 5) + 0.014 * sin(a * 3 + 1))) : 0))
    for (const y of [0.08, 0.43]) b.lathe(0, y, 0, [[0, 0.52], [0.01, 0.54], [0.08, 0.535], [0.09, 0.515]], iron, METAL, 32)
    // Spread feet, narrow waist, body flaring under the face.
    const steel = 0x5b626e, bright = 0xa9b0bb
    limb([[0, 0.615, 0, 0.84, 0.54], [0, 0.665, 0, 0.84, 0.54], [0, 0.705, 0, 0.66, 0.42], [0, 0.76, 0, 0.5, 0.31], [0, 0.83, 0, 0.45, 0.28], [0, 0.89, 0, 0.51, 0.31], [0.04, 0.95, 0, 0.72, 0.36], [0.07, 0.99, 0, 0.88, 0.4]], steel, METAL)
    for (const s of sides) for (const t of sides) b.ball(s * 0.33, 0.675, t * 0.2, 0.035, 0.025, 0.035, 0x8b909a, METAL, 8)
    limb([[0.1, 0.98, 0, 0.86, 0.4], [0.1, 1.085, 0, 0.86, 0.4]], steel, METAL)
    limb([[0.1, 1.083, 0, 0.87, 0.41], [0.1, 1.112, 0, 0.87, 0.41], [0.1, 1.1245, 0, 0.85, 0.39]], bright, METAL)
    b.box(0.44, 1.125, 0.05, 0.065, 0.004, 0.065, 0x1d1f26)
    cylinder(b, 0.44, 1.123, -0.09, 0.022, 0.004, 0x1d1f26, 0, 10)
    // Heel tapering away under the hardy hole, then the step and the horn.
    b.skin([[0.5, 0.99, 0.2], [0.58, 1.03, 0.17], [0.65, 1.07, 0.13]].map(([x, y, d]) => [[1.12, -d], [1.12, d], [y, d], [y, -d]].map(([h, z]) => V(x, h, z))), steel, METAL, false)
    b.face(V(0.65, 1.12, -0.13), V(0.65, 1.12, 0.13), V(0.65, 1.07, 0.13), V(0.65, 1.07, -0.13), bright, METAL)
    limb([[-0.38, 0.95, 0, 0.16, 0.3], [-0.39, 1.08, 0, 0.16, 0.36]], steel, METAL)
    b.skin([[-0.4, 0.155, 0.17], [-0.5, 0.13, 0.155], [-0.62, 0.1, 0.125], [-0.74, 0.066, 0.085], [-0.84, 0.035, 0.045], [-0.89, 0.006, 0.008]].map(([x, h, d], j) =>
      array(16, (i) => V(x, 1.085 + 0.004 * j - h + h * cos((i * TAU) / 16), d * sin((i * TAU) / 16)))), (i, j) => (i < 3 || i > 13 ? bright : tint(steel, 1.05)), METAL)
    // A glowing blank and the hammer that was shaping it.
    b.skin([[-0.2, 0.012], [-0.19, 0.03], [0.35, 0.034], [0.62, 0.03], [0.63, 0.014]].map(([x, d]) => [[0.03, -d], [0.03, d], [0.002, d], [0.002, -d]].map(([h, z]) => V(x, 1.124 + h, -0.09 + z))), (_, j) => [0xffb13b, 0xff9a26, 0xff5a17, 0x7a3524, 0x4a3430][j], LIGHT, false)
    b.place(-0.03, 1.19, 0.09, 0.35, () => {
      along(0, 0, 0, [[0, -0.16, 0, 0.1, 0.1], [0, -0.13, 0, 0.125, 0.125], [0, -0.05, 0, 0.12, 0.12], [0, -0.03, 0, 0.1, 0.1], [0, 0.03, 0, 0.1, 0.1], [0, 0.12, 0, 0.035, 0.115]], tint(iron, 1.1))
      b.pipe([V(0, 0, -0.08), V(0, 0, 0.1), V(0, -0.012, 0.36), V(0, -0.02, 0.5)], [0.026, 0.022, 0.027, 0.03], oak, WOOD, 9)
      cylinder(b, 0, -0.07, 0, 0.03, 0.01, gilt, METAL, 8)
    })
  }
  // Bench tools laid side by side, each with its own outline.
  function tool(x, y, z, i) {
    const steel = tint(iron, 1.25)
    if (i === 0 || i === 3) tongs(x - 0.02, y, z, PI / 2 + (i ? 0.05 : -0.04), 1.15)
    else if (i === 1 || i === 4) {
      b.pipe([V(x + 0.5, y + 0.03, z), V(x + 0.32, y + 0.032, z), V(x + 0.22, y + 0.03, z)], [0.032, 0.03, 0.022], oak, WOOD, 9)
      b.pipe([V(x + 0.24, y + 0.03, z), V(x + 0.19, y + 0.03, z)], 0.026, gilt, METAL, 9)
      along(x, y + 0.03, z, i === 1 ? [[0, -0.2, 0, 0.03, 0.05], [0, 0.4, 0, 0.026, 0.055], [0, 0.5, 0, 0.012, 0.03]] : [[0, -0.2, 0, 0.026, 0.026], [0, 0.22, 0, 0.026, 0.026], [0, 0.34, 0, 0.012, 0.075]], steel)
    } else if (i === 2) {
      b.pipe([V(x + 0.5, y + 0.05, z + 0.02), V(x + 0.1, y + 0.055, z), V(x - 0.36, y + 0.062, z - 0.01)], [0.026, 0.02, 0.02], 0x8b5a33, WOOD, 9)
      limb([[x - 0.32, y, z - 0.11, 0.09, 0.03], [x - 0.32, y + 0.01, z - 0.01, 0.1, 0.22], [x - 0.32, y + 0.11, z - 0.01, 0.1, 0.22], [x - 0.32, y + 0.12, z - 0.01, 0.08, 0.2]], steel, METAL)
    } else for (const k of [-1, 0, 1]) b.pipe([V(x - 0.5 + 0.03 * k, y + 0.02, z + k * 0.045), V(x + 0.48 - 0.05 * k, y + 0.02, z + k * 0.045)], 0.017, tint(iron, 1.05 + 0.14 * k), METAL, 8)
  }

  if (kind === 'forge') {
    // Brick hearth under an arch, iron hood and a hot bed of charcoal.
    block(0, -4.901, 3.692, 1.599, 3.45)
    use('forge', 0, 0.963, -4.368, 0, { name: 'Foyer' })
    const brick = () => pick([0x6a483d, 0x865343, 0x5d4344, 0x7d5140])
    const bond = dice(seed + 5)
    b.box(0, 0.321, -4.95, 3.55, 0.642, 1.5, 0x3e3131)
    b.box(0, 1.413, -5.51, 3.594, 1.595, 0.331, 0x391e1b)
    for (let i = 0; i < 10; i++) {
      const y = 0.11 + 0.217 * i
      for (const s of sides) {
        // Two bricks to a course, the joint shifting from row to row.
        const c = brick(), cut = i % 2 ? 0.34 : 0.2
        for (const [u, w] of [[0.265 - cut / 2, cut], [-0.004 - cut / 2, 0.538 - cut]])
          b.box(s * (1.534 + u), y, -4.91 + bond(-0.008, 0.008), w - 0.012, 0.204, 1.575, tint(c, bond(0.86, 1.14)), 0.018)
      }
      if (i < 3) for (let j = -2; j < 3; j++) {
        // Half a brick closes one end of every course.
        const end = i % 2 ? 1 : -1, short = j === end * 2
        b.box(j * 0.562 + end * (short ? 0 : 0.14), y, -4.902 + bond(-0.01, 0.01), short ? 0.268 : 0.548, 0.204, 1.576, brick(), 0.017)
      }
    }
    // Segmental arch, thirteen voussoirs and a keystone, filled in above.
    const R = 2.46, spring = 1.62 - Math.sqrt(R * R - 1.265 * 1.265)
    b.box(0, 2.08, -4.3, 2.54, 0.16, 0.24, 0x4a3733)
    for (let i = -6; i <= 6; i++) {
      const a = i * 0.0835
      b.place(sin(a) * (R + 0.11), spring + cos(a) * (R + 0.11), -4.25, [0, 0, -a], () =>
        b.box(0, i ? 0 : 0.012, 0, 0.2, i ? 0.215 : 0.25, i ? 0.32 : 0.37, i ? tint(0x865343, bond(0.75, 1.2)) : 0x8f8a80, 0.018))
    }
    slab(0, 0.67, -4.18, 2.5, 0.06, 0.2, iron, { r: 0.02, lip: 0.015, mat: METAL })
    b.box(0, 0.652, -4.835, 2.519, 0.028, 1.091, 0xff4c13, 0, LIGHT)
    for (let i = 0; i < 140; i++) {
      const x = rand(-1.178, 1.178), z = rand(-5.177, -4.309)
      const hot = rand() < 0.61, h = rand(0.06, 0.172)
      const heap = 0.13 * Math.exp(-(x * x * 1.4 + (z + 4.8) ** 2 * 5))
      b.ball(x, 0.668 + heap, z, 0.15, h, 0.108, hot ? pick([0xff5210, 0xff971c, 0xda310c]) : ink, hot ? LIGHT : 0, 7, (p, a) => p.multiplyScalar(1 + 0.12 * sin(a * 3 + i)))
      if (i % 6 === 0) {
        const height = rand(0.266, 0.571), dx = rand(-0.174, 0.174)
        const c = pick([0xffad29, 0xff6321])
        // A tongue swells, leans, then curls back to its tip.
        b.lathe(x, 0.72 + heap, z, [[0, 0.06], [height * 0.16, 0.112], [height * 0.36, 0.1, 0.09, dx * 0.3], [height * 0.6, 0.06, 0.055, dx * 0.8], [height * 0.82, 0.026, 0.026, dx * 0.95], [height, 0.003, 0.003, dx * 0.6]],
          (_, j) => (j < 2 ? 0xffd45c : tint(c, 1.1 - 0.07 * j)), LIGHT, 9)
      }
    }
    // Flared hood: rolled lip, riveted skirt, straps down the four corners.
    const loop = (w, d, y) => [[-w, d], [w, d], [w, -d], [-w, -d], [-w, d]].map(([x, z]) => V(x, y, z))
    slab(0, 2.248, -4.851, 3.982, 0.2, 1.906, iron, { r: 0.06, lip: 0.03, k: 2, mat: METAL })
    b.pipe([V(-1.97, 2.15, -3.905), V(1.97, 2.15, -3.905)], 0.03, tint(iron, 1.3), METAL, 8)
    for (let j = -7; j <= 7; j++) boss(j * 0.251, 2.262, -3.9, [[0.034, 0], [0.028, 0.016], [0.012, 0.024]], tint(iron, 1.5), METAL, 9)
    b.place(0, 2.345, -4.861, 0, () => {
      const flare = array(8, (i) => {
        const t = i / 7, e = (1 - t) ** 1.9
        return [0.79 + 1.12 * e, 0.48 + 0.4 * e, 0.93 * t]
      })
      b.skin([...flare, [0.79, 0.48, 2.3]].map(([w, d, y]) => loop(w, d, y)), (_, j) => tint(0x303443, 1.16 - 0.03 * j), METAL, false, false)
      for (const s of sides) b.pipe(flare.map(([w, d, y]) => V(s * w, y, d)), 0.026, tint(iron, 1.15), METAL, 6)
      for (const y of [0.97, 1.62]) b.skin([loop(0.815, 0.505, y), loop(0.815, 0.505, y + 0.08)], tint(iron, 1.15), METAL, false, false)
    })
    bellows(hand)
    for (const s of sides) {
      swordRack(s * 3.964, -5.181, true)
      wood(3.964 * s, 2.891, -5.756, 1.031, 1.213, 0.065, dark)
      for (const t of sides) b.place(3.964 * s, 2.891 + t * 0.58, -5.72, [PI / 2, 0, 0], () => slab(0, 0, 0, 1.12, 0.07, 0.09, timber, { r: 0.012, lip: 0.02 }))
      b.box(3.964 * s, 2.891, -5.713, 0.89, 1.05, 0.03, paper, 0, CLOTH)
      sign(b, 3.964 * s, 2.891, -5.681, 0.543, 0.934, 19)
    }
    const tub = -hand * 3.568
    block(tub, -0.37, 1.39, 2.919, 0.654)
    trough(tub, -0.37)
    const a = 0.423 * hand
    block(a, -1.133, 1.661, 1.037, 1.115)
    use('forge', a, 1.124, -1.133, 0, { name: 'Enclume' })
    b.place(a, 0, -1.133, hand * 0.22, anvil)
    const side = hand * 4.397
    table(side, -0.898, 1.691, 3.773)
    for (let i = 0; i < 4; i++) {
      // Cast bars, wider at the foot, laid crosswise like bricks.
      const u = side + (i % 2 - 0.5) * 0.62, z = -0.852 - Math.floor(i / 2) * 0.681, c = i === 1 ? 0xb3764e : i === 2 ? 0x8c929c : iron
      for (let j = 0; j < 3; j++) for (const s of sides) b.place(u, 0.85 + j * 0.092, z, j % 2 ? PI / 2 : 0, () =>
        limb([[s * 0.13, 0, 0, 0.23, 0.5], [s * 0.13, 0.09, 0, 0.17, 0.43]], tint(c, 1 + 0.09 * ((i + j) % 3)), METAL))
    }
    tableLamp(side, 0.85, -2.251, 0.25, 0xffbd68)
    for (let j = 0; j < 6; j++) tool(side, 0.85, 0.62 - j * 0.15, j)
  }
}
