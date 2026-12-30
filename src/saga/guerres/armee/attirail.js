import { CLOTH, GOLD, METAL, TAU, V, WOOD, array, clamp, cos, mix, sin, tint } from '../../../geo.js'

// What people carry to this war. Nobody had an army three days ago: they took
// the doors off their houses, the lids off their pots and the blades off
// their tools. A soldier shows the pieces whose bit is set in `equip`.
export const PARURES = {
  corps: 0, lance: 1, faux: 2, maillet: 3, sabre: 4, hachoir: 5, baton: 6, couvercle: 7, porte: 8,
  chapeau: 9, cape: 10, foulard: 11, brassard: 12, fanion: 13, baguettes: 14, ceinture: 15, seau: 16, clochette: 17,
  // For the river, the flood and the gate. No bit above 24: the card reads them in a float.
  lampe: 18, parapluie: 19, rame: 20, lanterne: 21, verre: 22, arc: 23, fleche: 24,
}
export const equip = (...names) => names.reduce((m, n) => m | (1 << PARURES[n]), 1)
const TETE = 2, BUSTE = 1, BRASD = 9, OUTIL = 15, BOUCLIER = 16
const bamboo = 0xb79a55, oak = 0x7b5030, cedar = 0x9c6a3e, ash = 0xa98455, iron = 0x4b5159, steel = 0xa9b4bd, straw = 0xc9a75c, cord = 0xd8c396, paper = 0xf1e4c4
const vary = (i) => 0.5 + 0.5 * sin(i * 78.233 + 1.7)

// A flat piece with a real thickness, from a convex outline in the XY plane.
function board(b, outline, z0, z1, c, m = WOOD) {
  const near = outline.map(([x, y]) => V(x, y, z0)), far = outline.map(([x, y]) => V(x, y, z1))
  for (let i = 1; i < outline.length - 1; i++) {
    b.tri(near[0], near[i + 1], near[i], c, m)
    b.tri(far[0], far[i], far[i + 1], tint(c, 0.86), m)
  }
  for (let i = 0; i < outline.length; i++) {
    const k = (i + 1) % outline.length
    b.face(near[i], near[k], far[k], far[i], tint(c, 0.74), m)
  }
}
// A forged blade: thick at the back, thin at the edge, with a visible bevel.
function blade(b, path, width, thick, c, n) {
  const rows = array(n + 1, (j) => {
    const t = j / n, p = path(t), a = path(Math.min(1, t + 0.02)).sub(path(Math.max(0, t - 0.02))).normalize()
    const side = V(0, -a.z, a.y), w = width(t), k = thick * (0.35 + 0.65 * (1 - t) ** 0.6)
    const at = (u, x) => p.clone().addScaledVector(side, u * w).add(V(x, 0, 0))
    return [at(-0.5, 0), at(-0.46, k), at(0.12, k * 0.92), at(0.5, 0), at(0.12, -k * 0.92), at(-0.46, -k)]
  })
  b.skin(rows, (i) => tint(c, i === 2 || i === 3 ? 1.22 : 0.88), METAL, false)
}
const ring = (b, y, r, h, c, m, n, x = 0, z = 0) =>
  b.lathe(x, y, z, [[-h / 2, r * 0.94], [-h * 0.3, r], [h * 0.3, r], [h / 2, r * 0.94]], c, m, n)
function binding(b, from, to, r, c, q) {
  if (q > 1) return
  const turns = Math.round((to - from) / 0.011), n = q ? 5 : 9
  if (q) return ring(b, (from + to) / 2, r + 0.004, to - from, c, CLOTH, 7)
  b.pipe(array(turns * n + 1, (i) => {
    const a = (i * TAU) / n, t = i / (turns * n)
    return V((r + 0.003) * sin(a), mix(from, to, t), (r + 0.003) * cos(a))
  }), 0.0052, c, CLOTH, 5)
}
function pole(b, from, to, r, c, q, nodes = 0) {
  const n = [10, 7, 5, 3][q]
  if (!nodes || q > 1) return b.lathe(0, 0, 0, [[from, r * 0.94], [mix(from, to, 0.5), r], [to, r * 0.92]], c, WOOD, n)
  const rows = [[from, r * 0.8], [from + 0.006, r]]
  for (let y = from + nodes * 0.6; y < to - 0.05; y += nodes) rows.push([y - 0.012, r * 0.97], [y - 0.004, r * 1.16], [y + 0.004, r * 1.16], [y + 0.012, r * 0.95])
  rows.push([to - 0.006, r * 0.92], [to, r * 0.76])
  b.lathe(0, 0, 0, rows, (i, j) => tint(c, (j - 1) % 4 === 1 || (j - 1) % 4 === 2 ? 0.74 : 0.93 + 0.14 * vary(Math.floor(j / 4) * 3 + 0.2 * i)), WOOD, n)
}

const pieces = {
  // A bamboo pole and a kitchen knife that will not cook tonight.
  lance: [OUTIL, (b, q) => {
    pole(b, -0.92, 1.12, 0.0145, bamboo, q, 0.27)
    binding(b, 0.98, 1.12, 0.0145, 0x8a3b2c, q)
    if (q < 2) ring(b, 1.13, 0.019, 0.03, iron, METAL, q ? 7 : 12)
    blade(b, (t) => V(0, 1.12 + 0.3 * t, 0.002 - 0.02 * t * t), (t) => 0.05 * (1 - t ** 3) ** 0.7 + 0.002, 0.0055, steel, [9, 5, 2, 1][q])
    if (q < 2) for (let k = 0; k < (q ? 3 : 7); k++) {
      const a = k * 2.4
      b.pipe([V(0.016 * sin(a), 1.0, 0.016 * cos(a)), V(0.03 * sin(a), 0.93, 0.03 * cos(a)), V(0.022 * sin(a + 0.3), 0.84 - 0.03 * vary(k), 0.03 * cos(a + 0.3))], [0.005, 0.006, 0.002], 0xa8322a, CLOTH, 4)
    }
  }],
  faux: [OUTIL, (b, q) => {
    pole(b, -0.62, 0.92, 0.016, ash, q)
    binding(b, 0.78, 0.9, 0.0165, cord, q)
    if (q < 2) b.box(0, 0.86, -0.012, 0.03, 0.09, 0.05, iron, 0.004, METAL)
    blade(b, (t) => V(0, 0.86 + 0.13 * sin(t * 2.5), -0.02 - 0.5 * t + 0.03 * t * t), (t) => 0.062 * (1 - t) ** 0.55 + 0.003, 0.004, steel, [14, 7, 3, 2][q])
  }],
  maillet: [OUTIL, (b, q) => {
    pole(b, -0.22, 0.66, 0.0165, oak, q)
    b.place(0, 0.66, 0, [Math.PI / 2, 0, 0], () => {
      const n = [16, 10, 6, 4][q]
      b.lathe(0, 0, 0, [[-0.15, 0.058], [-0.142, 0.07], [-0.1, 0.075], [0.1, 0.075], [0.142, 0.07], [0.15, 0.058]], (i, j) => tint(cedar, j < 1 || j > 4 ? 1.24 : 0.9 + 0.16 * vary(i)), WOOD, n)
      if (q < 2) for (const y of [-0.108, 0.108]) ring(b, y, 0.079, 0.026, iron, METAL, n)
    })
    if (q < 2) b.box(0, 0.745, 0, 0.022, 0.024, 0.05, tint(oak, 1.3), 0.004, WOOD)
  }],
  sabre: [OUTIL, (b, q) => {
    b.lathe(0, 0, 0, [[-0.13, 0.014, 0.018], [-0.12, 0.0165, 0.021], [0.09, 0.0145, 0.019], [0.1, 0.013, 0.017]], 0x2b2730, 23, [12, 8, 5, 3][q])
    if (!q) for (let y = -0.1, k = 0; y < 0.085; y += 0.024, k++)
      for (const s of [-1, 1]) b.pipe(array(7, (i) => { const a = ((i / 6) * 2 - 1) * 1.35 + (s > 0 ? 0 : Math.PI); return V(0.0165 * sin(a), y + (k % 2 ? 1 : -1) * 0.010 * (i / 3 - 1), 0.0215 * cos(a)) }), 0.0031, 0xd9cba4, CLOTH, 4)
    if (q < 3) b.lathe(0, 0.105, 0, [[-0.006, 0.03, 0.034], [-0.003, 0.036, 0.041], [0.003, 0.036, 0.041], [0.006, 0.03, 0.034]], 0x6e5330, GOLD, [18, 10, 6][q])
    blade(b, (t) => V(0, 0.11 + 0.66 * t, 0.004 + 0.05 * t * t), (t) => 0.031 * (t > 0.93 ? 1 - ((t - 0.93) / 0.07) ** 1.6 * 0.9 : 1 - 0.18 * t), 0.0042, 0xbcc6cf, [16, 7, 2, 1][q])
  }],
  hachoir: [OUTIL, (b, q) => {
    b.lathe(0, 0, 0, [[-0.09, 0.012, 0.016], [-0.075, 0.017, 0.021], [0.05, 0.0145, 0.019], [0.075, 0.012, 0.016]], oak, WOOD, [12, 8, 5, 3][q])
    const c = tint(steel, 0.92)
    board(b, [[0.0, 0.06], [0.0, 0.3], [-0.1, 0.31], [-0.118, 0.29], [-0.118, 0.1], [-0.1, 0.085]].map(([x, y]) => [x + 0.02, y]), -0.0035, 0.0035, c, METAL)
    if (q < 2) for (const y of [-0.04, 0.03]) b.ball(0, y, 0, 0.0185, 0.005, 0.005, 0xb58b45, GOLD, 6)
  }],
  baton: [OUTIL, (b, q) => {
    pole(b, -0.86, 0.86, 0.0175, ash, q)
    if (q < 2) for (const y of [-0.8, 0.8]) ring(b, y, 0.0205, 0.05, iron, METAL, q ? 7 : 12)
    binding(b, -0.12, 0.12, 0.0178, 0x5c4635, q)
  }],
  // The lid of a pot for two hundred. The bars that used to lift it stop blades.
  couvercle: [BOUCLIER, (b, q) => {
    const R = 0.345
    if (q > 1) {
      board(b, array(q > 2 ? 6 : 9, (i) => { const a = (i * TAU) / (q > 2 ? 6 : 9); return [R * sin(a), R * cos(a)] }), -0.012, 0.012, cedar)
      return
    }
    const cuts = 6
    for (let i = 0; i < cuts; i++) {
      const x0 = -R + (2 * R * i) / cuts + 0.002, x1 = -R + (2 * R * (i + 1)) / cuts - 0.002, k = q ? 2 : 5
      const edge = (x) => Math.sqrt(Math.max(0.0004, R * R - x * x))
      const top = array(k + 1, (j) => mix(x0, x1, j / k))
      board(b, [...top.map((x) => [x, edge(x)]), ...top.reverse().map((x) => [x, -edge(x)])], -0.011, 0.011, tint(cedar, 0.84 + 0.3 * vary(i * 5.1)))
    }
    for (const y of [-0.11, 0.11]) {
      b.box(0, y, -0.026, 0.52, 0.045, 0.034, tint(oak, 1.1), 0.008, WOOD)
      if (!q) for (const x of [-0.2, 0, 0.2]) b.ball(x, y, -0.044, 0.009, 0.009, 0.005, iron, METAL, 8)
    }
    const n = q ? 22 : 40
    b.pipe(array(n + 1, (i) => V((R + 0.004) * sin((i * TAU) / n), (R + 0.004) * cos((i * TAU) / n), 0)), 0.0115, iron, METAL, q ? 5 : 8)
    b.pipe(array(9, (i) => V(0.012, mix(-0.09, 0.09, i / 8), 0.018 + 0.042 * sin((i / 8) * Math.PI))), 0.011, cord, CLOTH, 6)
  }],
  // A front door, taken off its hinges at dawn. The key is still in the lock.
  porte: [BOUCLIER, (b, q) => {
    const W = 0.76, H = 1.36, c = tint(cedar, 0.9)
    if (q > 1) {
      b.box(0, 0, 0, W, H, 0.036, c, 0, WOOD)
      if (q === 2) b.face(V(-0.28, 0.02, -0.0195), V(0.28, 0.02, -0.0195), V(0.28, 0.58, -0.0195), V(-0.28, 0.58, -0.0195), paper, CLOTH)
      return
    }
    for (const s of [-1, 1]) b.box(s * (W / 2 - 0.036), 0, 0, 0.072, H, 0.042, tint(c, 0.94 + 0.06 * s), 0.006, WOOD)
    for (const [y, h] of [[H / 2 - 0.04, 0.08], [-0.03, 0.07], [-H / 2 + 0.05, 0.1]]) b.box(0, y, 0, W - 0.14, h, 0.04, tint(c, 1.05), 0.005, WOOD)
    for (let i = 0; i < 5; i++) b.box(-0.248 + 0.124 * i, -0.33, 0.002, 0.119, 0.52, 0.02, tint(c, 0.78 + 0.26 * vary(i * 3.3)), 0.003, WOOD)
    b.box(0, 0.3, 0.006, W - 0.15, 0.6, 0.004, paper, 0, CLOTH)
    for (let i = 1; i < 4; i++) b.box(-0.305 + 0.1525 * i, 0.3, -0.004, 0.014, 0.6, 0.018, tint(c, 0.82), 0.002, WOOD)
    for (let i = 1; i < 5; i++) b.box(0, 0.6 * (i / 5), -0.002, W - 0.15, 0.013, 0.016, tint(c, 0.86), 0.002, WOOD)
    // Lock, key and its label, ring, hinges, and the plate with the family name.
    b.box(0.3, -0.03, -0.026, 0.07, 0.1, 0.012, iron, 0.004, METAL)
    b.pipe([V(0.3, -0.045, -0.03), V(0.3, -0.045, -0.062)], 0.0045, 0xc09a4e, GOLD, 6)
    b.pipe(array(11, (i) => V(0.3 + 0.014 * sin((i * TAU) / 10), -0.045 + 0.014 * cos((i * TAU) / 10), -0.07)), 0.0034, 0xc09a4e, GOLD, 5)
    b.box(0.3, -0.1, -0.066, 0.024, 0.04, 0.004, 0xe9d3a0, 0.001, WOOD)
    b.pipe([V(0.3, -0.058, -0.068), V(0.3, -0.083, -0.066)], 0.0015, 0x9c2c22, CLOTH, 4)
    b.pipe(array(13, (i) => V(0.302 + 0.03 * sin((i * TAU) / 12), 0.03 + 0.03 * cos((i * TAU) / 12), -0.034)), 0.005, iron, METAL, 6)
    for (const y of [-0.48, 0.48]) {
      b.box(-W / 2 + 0.05, y, -0.024, 0.13, 0.05, 0.008, iron, 0.003, METAL)
      b.lathe(-W / 2 - 0.006, y, -0.01, [[-0.035, 0.011], [0.035, 0.011]], iron, METAL, 8)
    }
    b.box(-0.2, -0.02, -0.025, 0.2, 0.06, 0.01, 0xe2cf9f, 0.003, WOOD)
    if (!q) for (let i = 0; i < 3; i++) b.box(-0.25 + 0.05 * i, -0.02, -0.0308, 0.026, 0.006 + 0.026 * vary(i), 0.001, 0x2a2430, 0, CLOTH)
    // Two rope handles knotted through the frame.
    for (const s of [-1, 1]) b.pipe(array(9, (i) => V(s * 0.27, 0.1 + mix(-0.1, 0.1, i / 8), 0.022 + 0.045 * sin((i / 8) * Math.PI))), 0.0115, cord, CLOTH, 6)
  }],
  chapeau: [TETE, (b, q) => {
    const n = [36, 18, 9, 6][q], R = 0.262
    const rows = [[0.052, 1], [0.062, 0.985], [0.098, 0.72], [0.142, 0.44], [0.178, 0.2], [0.202, 0.05], [0.208, 0.008]]
    const kept = q > 1 ? [rows[0], rows[3], rows[6]] : rows
    const paint = (i, j) => tint(straw, (i % 3 === 0 ? 0.78 : 0.95 + 0.12 * vary(i)) * (j % 2 ? 0.93 : 1.05))
    b.lathe(0, 0, -0.004, kept.map(([y, r]) => [y, r * R]), paint, CLOTH, n)
    if (q > 1) return
    b.pipe(array(n + 1, (i) => V(R * sin((i * TAU) / n), 0.054, R * cos((i * TAU) / n) - 0.004)), 0.0062, tint(straw, 0.72), CLOTH, 5)
    if (!q) for (let k = 0; k < 18; k++) {
      const a = (k * TAU) / 18
      b.pipe(rows.slice(1).map(([y, r]) => V(r * R * sin(a), y + 0.003, r * R * cos(a) - 0.004)), 0.0022, tint(straw, 0.66), CLOTH, 4)
    }
    for (const s of [-1, 1]) b.pipe([V(s * 0.115, 0.088, -0.01), V(s * 0.099, 0.0, -0.022), V(s * 0.07, -0.085, -0.05), V(0, -0.122, -0.07)], 0.0042, 0xffffff, CLOTH, 5)
  }, 5, (i) => i],
  // A straw raincoat in two layers, open at the front.
  cape: [BUSTE, (b, q) => {
    const n = [54, 26, 9, 6][q]
    for (const [top, low, r0, r1, layer] of [[0.5, 0.2, 0.09, 0.235, 0], [0.33, -0.06, 0.16, 0.26, 1]]) {
      const steps = q > 1 ? 1 : 3
      b.skin(array(steps + 1, (j) => array(n + 1, (i) => {
        const a = mix(1.12, TAU - 1.12, i / n), t = j / steps, r = mix(r0, r1, t ** 0.72)
        const ragged = j === steps ? (0.028 + 0.05 * vary(i * 1.9 + layer)) * (i % 2 ? 1 : -0.4) : 0
        const y = mix(top, low, t) - ragged
        return V((r + 0.028) * sin(a) * 1.02, y, 0.022 - r * cos(a) * 0.82)
      })), (i, j) => tint(straw, (i % 2 ? 0.82 : 1.06) * (0.74 + 0.3 * vary(i * 3.1 + j)) * (layer ? 0.9 : 1)), CLOTH, true, false)
    }
    if (q > 1) return
    b.pipe(array(17, (i) => { const a = mix(1.0, TAU - 1.0, i / 16); return V(0.112 * sin(a), 0.508, 0.018 - 0.09 * cos(a)) }), 0.013, tint(straw, 0.7), CLOTH, 6)
    if (!q) for (let k = 0; k < 46; k++) {
      const a = mix(1.2, TAU - 1.2, vary(k * 1.3)), r = mix(0.2, 0.262, vary(k)), y = mix(0.24, -0.02, vary(k * 2.7))
      b.pipe([V(r * sin(a), y + 0.08, 0.02 - r * 0.8 * cos(a)), V((r + 0.022) * sin(a), y, 0.022 - (r + 0.03) * 0.82 * cos(a)), V((r + 0.03) * sin(a + 0.05), y - 0.07, 0.022 - (r + 0.04) * 0.82 * cos(a + 0.05))], [0.003, 0.0034, 0.001], tint(straw, 0.8 + 0.4 * vary(k * 5)), CLOTH, 3)
    }
  }],
  // The mark of a camp: a strip torn from a sheet, dyed in a hurry.
  foulard: [BUSTE, (b, q) => {
    const n = [26, 14, 7, 5][q]
    for (let k = 0; k < (q > 1 ? 1 : 2); k++)
      b.pipe(array(n + 1, (i) => { const a = (i * TAU) / n; return V((0.083 + 0.007 * k) * sin(a), 0.522 + 0.028 * k + 0.012 * cos(a + k), (0.087 + 0.004 * k) * cos(a) + 0.004) }),
        array(n + 1, (i) => 0.025 + 0.006 * sin(i * 2.1 + k * 2)), (i, j) => tint(0xf2f2f2, 0.82 + 0.18 * vary(i + j * 0.6)), CLOTH, [9, 6, 4, 3][q])
  }, 5],
  pans: [BUSTE, (b, q) => {
    for (const [x, long, k] of q > 2 ? [[0, 0.4, 0]] : [[-0.035, 0.44, 0], [0.04, 0.34, 1]]) {
      const m = [9, 5, 3, 2][q], w = 0.052 + 0.012 * k
      for (const d of q ? [0] : [-0.003, 0.003])
        b.skin(array(m + 1, (j) => { const t = j / m; return [-1, -0.35, 0.35, 1].map((u) => V(x + u * w * (0.55 + 0.5 * t) + 0.03 * t * (k ? 1 : -1), 0.52 - long * t - (j === m && (u === -0.35) ? 0.03 : 0), 0.103 + d + 0.055 * t + 0.008 * (Math.abs(u) > 0.5 ? 1 : -1))) }), (i, j) => tint(0xf0f0f0, 0.9 + 0.1 * vary(i + j)), CLOTH, true, false)
    }
  }, 5, (x, y) => clamp((0.52 - y) / 0.42)],
  brassard: [BRASD, (b, q) => {
    const n = [16, 10, 6, 4][q]
    b.lathe(0, -0.13, 0, [[-0.03, 0.058, 0.06], [-0.022, 0.064, 0.066], [0.02, 0.064, 0.066], [0.028, 0.059, 0.061]], (i) => tint(0xf0f0f0, 0.86 + 0.14 * vary(i)), CLOTH, n)
    if (q < 2) b.box(0.063, -0.13, 0, 0.02, 0.03, 0.03, 0xd8d8d8, 0.006, CLOTH)
  }, 5],
  hampe: [BUSTE, (b, q) => {
    b.place(0.03, 0.05, 0.155, [-0.07, 0, 0.03], () => {
      pole(b, -0.12, 1.42, 0.0085, bamboo, q, 0.24)
      if (q < 2) b.place(0.14, 1.4, 0, [0, 0, Math.PI / 2], () => b.lathe(0, 0, 0, [[-0.18, 0.006], [0.18, 0.006]], bamboo, WOOD, 5))
      if (q < 2) b.box(0, 0.12, -0.02, 0.05, 0.26, 0.03, 0x54402f, 0.008, 23)
    })
  }],
  drapeau: [BUSTE, (b, q) => {
    b.place(0.03, 0.05, 0.155, [-0.07, 0, 0.03], () => {
      const nu = [8, 5, 2, 1][q], nv = [14, 8, 3, 2][q]
      // The crest was unpicked stitch by stitch. The cloth under it never faded.
      const worn = (u, v) => Math.hypot((u - 0.5) * 0.32, (v - 0.36) * 0.8) < 0.105
      b.skin(array(nv + 1, (j) => array(nu + 1, (i) => V(0.004 + 0.32 * (i / nu), 1.39 - 0.8 * (j / nv) - (j === nv && i % 2 ? 0.03 : 0), 0.004 * sin(i * 2 + j)))),
        (i, j) => tint(0xf4f4f4, worn(i / nu, j / nv) ? 0.87 : i === 0 || i === nu || j === nv ? 0.88 : 1), CLOTH, true, false)
    })
  }, 5, (x, y) => clamp((x - 0.03) / 0.32) * 0.7 + 0.3 * clamp((1.44 - y) / 0.8)],
  baguettes: [OUTIL, (b, q) => {
    b.lathe(0, 0, 0, [[-0.1, 0.012], [-0.09, 0.0145], [0.3, 0.0125], [0.33, 0.017], [0.355, 0.0165], [0.365, 0.008]], tint(ash, 1.1), WOOD, [12, 7, 5, 3][q])
  }],
  seau: [OUTIL, (b, q) => {
    const n = [18, 12, 7, 5][q]
    b.lathe(0, -0.42, 0, [[0, 0.115], [0.02, 0.122], [0.24, 0.148], [0.25, 0.14], [0.24, 0.132], [0.05, 0.11]], (i) => tint(cedar, 0.82 + 0.3 * vary(i * 2.2)), WOOD, n)
    if (q < 2) for (const [y, r] of [[-0.38, 0.13], [-0.22, 0.149]]) ring(b, y, r, 0.018, iron, METAL, n)
    b.pipe(array(9, (i) => V(0.14 * cos((i / 8) * Math.PI), -0.18 + 0.18 * sin((i / 8) * Math.PI), 0)), 0.008, cord, CLOTH, 5)
  }],
  // A miner's lamp, held high by its ring. 26 is the colour of a flame.
  lampe: [OUTIL, (b, q) => {
    const n = [14, 9, 6, 4][q]
    b.lathe(0, -0.27, 0, q > 1 ? [[0, 0.07], [0.2, 0.04]] : [[0, 0.06], [0.012, 0.07], [0.05, 0.066], [0.056, 0.05]], 0xb98a3c, METAL, n)
    b.lathe(0, -0.215, 0, q > 1 ? [[0.02, 0.05], [0.1, 0.05]] : [[0, 0.03], [0.02, 0.046], [0.07, 0.046], [0.095, 0.034]], 0xffc873, 26, n)
    if (q > 1) return
    for (let i = 0; i < 4; i++) b.pipe([V(0.057 * sin((i * TAU) / 4), -0.22, 0.057 * cos((i * TAU) / 4)), V(0.053 * sin((i * TAU) / 4), -0.115, 0.053 * cos((i * TAU) / 4))], 0.0052, 0x8d6a30, METAL, 5)
    b.lathe(0, -0.12, 0, [[0, 0.058], [0.012, 0.062], [0.045, 0.034], [0.066, 0.028], [0.07, 0.004]], 0xb98a3c, METAL, n)
    b.pipe(array(9, (i) => V(0.045 * cos((i / 8) * Math.PI), -0.06 + 0.062 * sin((i / 8) * Math.PI), 0)), 0.005, 0x6d5226, METAL, 5)
  }],
  // A paper lantern at the end of a long bent bamboo: a moon above the heads.
  lanterne: [OUTIL, (b, q) => {
    const n = [16, 10, 6, 4][q], top = [0.38, 1.74]
    if (q < 3) b.pipe(array([10, 6, 3, 2][q], (i, _, m = [9, 5, 2, 1][q]) => { const t = i / m; return V(0, mix(-0.62, top[1], t) - 0.12 * t ** 6, -top[0] * t ** 3) }), 0.0125, bamboo, WOOD, [7, 5, 3, 3][q])
    const y = top[1] - 0.46, z = -top[0]
    b.lathe(0, y, z, q > 1 ? [[-0.2, 0.08], [0, 0.18], [0.2, 0.08]] : array(q ? 7 : 13, (j, _, m = q ? 6 : 12) => { const t = j / m; return [0.41 * (t - 0.5), 0.17 * (0.5 + 0.55 * sin(Math.PI * (0.08 + 0.84 * t))) - (j % 2 ? 0.004 : 0)] }), 0xffb060, 26, n)
    if (q > 1) return
    for (const s of [-1, 1]) b.lathe(0, y + s * 0.208, z, [[-0.014, 0.096], [-0.012, 0.106], [0.012, 0.106], [0.014, 0.096]], 0x2a2220, WOOD, n)
    b.pipe([V(0, y + 0.22, z), V(0, top[1] - 0.12, z)], 0.0032, 0x3a3230, CLOTH, 4)
  }],
  // The oar of the river boats: blade up when it is carried.
  rame: [OUTIL, (b, q) => {
    const n = [9, 6, 4, 3][q]
    b.lathe(0, 0, 0, q > 1 ? [[-0.6, 0.022], [1.45, 0.022]] : [[-0.66, 0.012], [-0.64, 0.02], [-0.5, 0.018], [-0.48, 0.025], [0.3, 0.026], [1.48, 0.021]], tint(ash, 1.02), WOOD, n)
    const w = [[1.4, 0.024], [1.55, 0.062], [1.78, 0.086], [2.02, 0.088], [2.14, 0.066]]
    for (const s of [-1, 1]) b.skin((q > 1 ? [w[0], w[2], w[4]] : w).map(([y, k]) => [V(-s * k, y, 0), V(0, y, s * 0.015), V(s * k, y, 0)]), (i, j) => tint(j > 2 ? 0x9c3a2a : ash, 0.94 + 0.1 * vary(j)), WOOD, true, false)
  }],
  // An open paper umbrella, held out in front like a shield. Ten make a wall.
  parapluie: [BOUCLIER, (b, q) => {
    const n = [24, 12, 8, 6][q], R = 0.6, rows = q > 1 ? [[0.0, R], [-0.2, 0.03]] : [[0.03, R], [-0.03, R * 0.74], [-0.095, R * 0.46], [-0.155, R * 0.2], [-0.19, 0.02]]
    const at = (i, [z, r]) => { const a = (i * TAU) / n, k = r * (i % 2 && q < 2 ? 0.972 : 1); return V(k * sin(a), k * cos(a), z) }
    const dye = (i, j) => (j === 1 && q < 2 ? tint(0xffffff, 0.98) : tint(0xffffff, i % 2 ? 0.74 : 0.84))
    b.skin(rows.map((r) => array(n, (i) => at(i, r))), dye, CLOTH)
    b.pipe([V(0, 0, -0.2), V(0, 0, 0.42)], 0.011, bamboo, WOOD, [7, 5, 3, 3][q])
    if (q > 1) return
    b.place(0, 0, -0.2, [-Math.PI / 2, 0, 0], () => b.lathe(0, 0, 0, [[-0.02, 0.034], [0.012, 0.03], [0.03, 0.016], [0.05, 0.012], [0.056, 0.003]], 0x2a2220, WOOD, 10))
    for (let i = 0; i < n; i += q ? 2 : 1) { b.pipe([rows[4], rows[2], rows[0]].map((r) => at(i, r).add(V(0, 0, 0.008))), 0.0036, tint(bamboo, 0.9), WOOD, 4); if (!q) b.pipe([V(0, 0, 0.1), at(i, rows[2]).add(V(0, 0, 0.012))], 0.0028, bamboo, WOOD, 4) }
  }, 5],
  // A disc of blown glass from the street of the Blowers, still a little green.
  verre: [BOUCLIER, (b, q) => {
    const n = [28, 14, 9, 6][q], R = 0.42, rows = q > 1 ? [[0.02, R], [-0.05, 0.02]] : [[0.026, R], [0.01, R * 1.02], [-0.004, R * 0.94], [-0.012, R * 0.7], [-0.02, R * 0.42], [-0.036, R * 0.16], [-0.062, R * 0.09], [-0.07, 0.006]]
    b.skin(rows.map(([z, r]) => array(n, (i) => V(r * sin((i * TAU) / n), r * cos((i * TAU) / n), z))), (i, j) => tint(j < 2 ? 0x2f7f8c : 0x6fc3c9, 0.86 + 0.24 * vary(j * 2.3) + 0.05 * sin(i * 1.7 + j)), METAL)
    b.skin([[R, 0.026], [R * 0.6, 0.012], [0.01, 0.004]].map(([r, z]) => array(n, (i) => V(-r * sin((i * TAU) / n), r * cos((i * TAU) / n), z))), 0x3f949c, METAL)
    if (q < 2) for (const y of [-0.1, 0.1]) b.box(0, y, 0.035, 0.34, 0.035, 0.02, oak, 0.006, WOOD)
  }],
  // A tall bow, held under its middle. In the frame of the left hand: -Z is where
  // the arrow goes. The string has two halves that meet in the fingers.
  arc: [BOUCLIER, (b, q) => {
    const n = [22, 14, 8, 5][q], bas = -0.62, haut = 0.93
    const at = (t) => { const y = mix(bas, haut, t), u = y < 0 ? y / bas : y / haut; return V(0, y, 0.055 + 0.15 * u ** 2.2 - 0.05 * Math.max(0, u - 0.82) / 0.18 * u) }
    b.pipe(array(n + 1, (i) => at(i / n)), array(n + 1, (i) => { const t = i / n, y = mix(bas, haut, t), u = Math.abs(y < 0 ? y / bas : y / haut); return 0.0155 - 0.0085 * u ** 1.5 }), 0x5a2f1f, WOOD, [9, 6, 4, 3][q])
    if (q < 2) {
      b.pipe(array(7, (i) => V(0, -0.075 + 0.025 * i, 0.055 + 0.15 * (Math.abs(-0.075 + 0.025 * i) / haut) ** 2.2)), 0.0195, 0xb08a5a, CLOTH, 8)
      for (const t of [0.12, 0.24, 0.62, 0.74, 0.86]) { const p = at(t), d = at(t + 0.012); b.pipe([p, d], 0.0165, 0xd8c396, CLOTH, 7) }
    }
    const first = b.p.length
    for (const t of [0, 1]) b.pipe([at(t), V(0, 0, 0)], [0.0026, 0.0026], 0xf0e6cc, CLOTH, q ? 3 : 5)
    ;(b.greffes ??= []).push({ first, end: b.p.length, os: OUTIL })
  }],
  // The quiver of the same people, on the back: a length of bamboo.
  carquois: [BUSTE, (b, q) => {
    b.place(0.06, 0.02, 0.17, [-0.1, 0, -0.42], () => {
      const m = [14, 9, 6, 4][q]
      b.lathe(0, 0, 0, q > 1 ? [[-0.24, 0.05], [0.24, 0.056]] : [[-0.27, 0.03], [-0.26, 0.05], [-0.1, 0.052], [-0.09, 0.056], [-0.075, 0.056], [-0.065, 0.052], [0.22, 0.055], [0.23, 0.06], [0.25, 0.06], [0.252, 0.046], [0.1, 0.044]], (i, j) => tint(0x6e4a2c, 0.86 + 0.16 * vary(i + j)), WOOD, m)
      for (let i = 0; i < [9, 6, 3, 1][q]; i++) {
        const x = 0.032 * sin(i * 2.4) * Math.sqrt(vary(i)), z = 0.032 * cos(i * 2.4) * Math.sqrt(vary(i)), h = 0.36 + 0.05 * vary(i * 3)
        b.pipe([V(x, 0.1, z), V(x * 1.6, h, z * 1.6)], 0.004, bamboo, WOOD, q ? 3 : 5)
        for (let k = 0; k < (q > 1 ? 1 : 3); k++) { const a = (k * TAU) / 3 + i, d = V(0.017 * sin(a), 0, 0.017 * cos(a)); for (const s of [-1, 1]) b.skin([[h - 0.09, 0.4], [h - 0.02, 1], [h, 0.8]].map(([y, w]) => { const c = V(x * 1.55, y, z * 1.55); return s > 0 ? [c, c.clone().addScaledVector(d, w)] : [c.clone().addScaledVector(d, w), c] }), i % 3 ? 0xf1e8d6 : 0xb5452f, CLOTH, true, false) }
      }
    })
    if (q < 2) b.pipe([V(-0.13, 0.17, -0.1), V(-0.02, 0.06, -0.155), V(0.12, -0.12, -0.13), V(0.17, -0.18, 0.02), V(0.1, -0.1, 0.15)], 0.011, 0x4b3524, CLOTH, 6)
  }],
  // Nocked: the tail is in the fingers, the point runs along +Y of the tool.
  fleche: [OUTIL, (b, q) => {
    b.pipe([V(0, -0.012, 0), V(0, 0.8, 0)], 0.0042, bamboo, WOOD, [6, 5, 3, 3][q])
    b.lathe(0, 0.79, 0, [[0, 0.006], [0.02, 0.009], [0.075, 0.001]], steel, METAL, q ? 4 : 6)
    if (q > 2) return
    for (let k = 0; k < 3; k++) { const a = (k * TAU) / 3, d = V(0.018 * sin(a), 0, 0.018 * cos(a)); for (const s of [-1, 1]) b.skin([[0.03, 0.7], [0.05, 1], [0.14, 0.3]].map(([y, w]) => { const c = V(0, y, 0); return s > 0 ? [c, c.clone().addScaledVector(d, w)] : [c.clone().addScaledVector(d, w), c] }), k ? 0xf1e8d6 : 0xb5452f, CLOTH, true, false) }
  }],
  // A miner's lamp hooked to the belt: it lights the knees and leaves the face dark.
  ceinture: [0, (b, q) => {
    b.place(-0.185, 0.17, -0.06, [0, 0, 0.06], () => pieces.lampe[1](b, q))
  }],
  clochette: [BUSTE, (b, q) => {
    if (q > 1) return
    b.lathe(-0.13, 0.0, -0.13, [[-0.042, 0.021], [-0.038, 0.023], [-0.012, 0.017], [0, 0.011], [0.005, 0.004]], 0xc79a45, GOLD, q ? 8 : 14)
    b.pipe([V(-0.13, 0.004, -0.13), V(-0.128, 0.04, -0.12)], 0.0022, 0xb03a2c, CLOTH, 4)
  }],
}
// Several pieces share the bit of the object they belong to.
const family = { pans: 'foulard', hampe: 'fanion', drapeau: 'fanion', carquois: 'arc' }
export function attirail(part, v, q) {
  for (const [name, [bone, draw, slot = null, flutter = null]] of Object.entries(pieces)) {
    if (q > 2 && name === 'brassard') continue
    part(bone, (b) => {
      draw(b, q)
      b.flutter = flutter && name !== 'chapeau' ? flutter : null
    }, PARURES[family[name] ?? name], name === 'chapeau' ? null : slot)
  }
}
export { pieces as modeles }
