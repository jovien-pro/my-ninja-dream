import { CatmullRomCurve3, Group } from 'three'
import { Batch, CLOTH, TAU, V, WOOD, array, cos, sin, tint } from '../../../geo.js'
import { ecrit, pinceau } from '../armee/ecrit.js'

const maille = (b, celMat, parent) => { const g = new Group(); b.mesh(g, celMat); parent.add(g); return g }
// A hoop lying flat: `ring` of the workshop stands upright.
const cercle = (b, x, y, z, rx, rz, ...more) => b.place(x, y, z, [Math.PI / 2, 0, 0], () => b.ring(0, 0, 0, rx, rz, ...more))
const curve = (pts, n) => new CatmullRomCurve3(pts).getPoints(n)

// The bench of Genjirô, and the one who sits on it: straw in a canvas skin, a
// head on a spring, and a smile that somebody painted in a good mood.
const PAILLE_ = 0xc9a65c, TOILE = 0xd8c8a2, CORDE = 0x8a6a3c, BOIS_ = 0x7a5532
export function banc(t, x, z, yaw = 0) {
  const { ctx } = t, vu = !!(ctx.game?.celMat && ctx.root), g = new Group(), tete = new Group()
  g.position.set(x, t.sol(x, z), z)
  g.rotation.y = yaw
  if (vu) {
    const b = new Batch()
    // Three planks worn in the middle, two trestles, one stone under a short leg.
    for (let k = 0; k < 3; k++) b.box(0, 0.43 - 0.004 * (k === 1), -0.15 + 0.15 * k, 1.72 - 0.05 * (k % 2), 0.045, 0.14, tint(BOIS_, 1 + 0.06 * (k - 1)), 0.012, WOOD)
    for (const s of [-1, 1]) {
      b.box(s * 0.64, 0.385, 0, 0.09, 0.05, 0.44, tint(BOIS_, 0.82), 0.01, WOOD)
      for (const v of [-1, 1]) b.pipe([V(s * 0.64, 0.38, v * 0.15), V(s * 0.68, 0.012, v * 0.21)], [0.036, 0.03], tint(BOIS_, 0.78), WOOD, 8)
      b.pipe([V(s * 0.655, 0.18, -0.18), V(s * 0.655, 0.18, 0.18)], 0.018, tint(BOIS_, 0.7), WOOD, 7)
    }
    // Sitting, hands on the knees, very straight.
    const corps = array(13, (j) => { const y = j / 12, r = 0.165 + 0.035 * sin(Math.PI * y) - 0.07 * y ** 4; return array(21, (i) => V((r * 1.12 + 0.006 * sin(i * 5)) * sin((i * TAU) / 20), 0.46 + 0.6 * y, r * 0.86 * cos((i * TAU) / 20) + 0.02)) })
    b.skin(corps, (i, j) => tint(TOILE, 0.92 + 0.05 * sin(i * 3.1 + j)), CLOTH)
    for (const y of [0.5, 0.74, 0.98]) cercle(b, 0, y, 0.02, 0.19 - 0.05 * (y > 0.9), 0.16 - 0.04 * (y > 0.9), 0.011, CORDE, CLOTH, 22, 6)
    for (const s of [-1, 1]) {
      b.pipe(curve([V(s * 0.09, 0.5, -0.05), V(s * 0.12, 0.53, -0.3), V(s * 0.125, 0.49, -0.42), V(s * 0.12, 0.24, -0.44), V(s * 0.12, 0.05, -0.43)], 14), array(15, (i) => 0.078 - 0.022 * (i / 14)), TOILE, CLOTH, 12)
      b.pipe(curve([V(s * 0.17, 0.97, 0.02), V(s * 0.27, 0.8, -0.05), V(s * 0.24, 0.63, -0.2), V(s * 0.14, 0.59, -0.34)], 14), array(15, (i) => 0.058 - 0.016 * (i / 14)), TOILE, CLOTH, 11)
      for (let k = 0; k < 7; k++) {
        const a = (k - 3) * 0.3
        b.pipe([V(s * 0.14, 0.59, -0.34), V(s * 0.14 + 0.03 * sin(a), 0.565 - 0.01 * (k % 2), -0.42 - 0.02 * cos(a))], [0.007, 0.002], tint(PAILLE_, 0.9 + 0.04 * k), CLOTH, 4)
        b.pipe([V(s * 0.12, 0.07, -0.43), V(s * 0.12 + 0.06 * sin(a), 0.012, -0.46 - 0.07 * cos(a))], [0.01, 0.003], tint(PAILLE_, 0.9 + 0.04 * k), CLOTH, 4)
      }
      b.ball(s * 0.17, 0.975, 0.02, 0.06, 0.055, 0.06, TOILE, CLOTH, 12)
      cercle(b, s * 0.14, 0.592, -0.335, 0.045, 0.045, 0.007, CORDE, CLOTH, 14, 5)
    }
    // The spring of the neck, six turns of good iron.
    b.pipe(array(73, (i) => V(0.045 * cos((i / 72) * 6 * TAU), 1.05 + (0.1 * i) / 72, 0.02 + 0.045 * sin((i / 72) * 6 * TAU))), 0.006, 0x55524e, WOOD, 6)
    maille(b, ctx.game.celMat, g)
    const h = new Batch()
    h.ball(0, 0.15, 0, 0.13, 0.155, 0.135, TOILE, CLOTH, 20)
    cercle(h, 0, 0.03, 0, 0.075, 0.075, 0.011, CORDE, CLOTH, 18, 6)
    // The hat keeps the rain off the smile.
    h.lathe(0, 0.24, 0, [[0, 0.24], [0.012, 0.245], [0.05, 0.15], [0.1, 0.05], [0.115, 0.001]], (i, j) => tint(PAILLE_, 0.86 + 0.09 * (i % 2)), CLOTH, 30)
    // On the canvas: two eyes that do not agree, and a mouth from ear to ear.
    const face = (a, y) => { const r = Math.sqrt(Math.max(0, 1 - ((y - 0.15) / 0.155) ** 2)); return V(0.133 * r * sin(a), y, -0.138 * r * cos(a)) }
    h.pipe(array(17, (i) => face(-0.62 + (1.24 * i) / 16, 0.098 + 0.034 * ((i - 8) / 8) ** 2)), array(17, (i) => 0.0035 + 0.0035 * sin((Math.PI * i) / 16)), 0x9c2f26, CLOTH, 6)
    for (const s of [-1, 1]) h.ball(...face(0.33 * s, 0.172 + 0.006 * s).toArray(), 0.013, 0.017 + 0.003 * s, 0.006, 0x2b2522, CLOTH, 10)
    for (const s of [-1, 1]) h.pipe(array(6, (i) => face(s * (0.2 + 0.05 * i), 0.205 + 0.009 * sin((Math.PI * i) / 5) + 0.004 * s)), 0.003, 0x2b2522, CLOTH, 5)
    maille(h, ctx.game.celMat, tete)
    tete.position.set(0, 1.13, 0.02)
    g.add(tete)
    ctx.root.add(g)
  }
  const me = {
    g, tete, amplitude: 1, x, z,
    // Every 2.4 s, seven degrees, and it takes its time to agree.
    update(dt, time) {
      const u = (time % 2.4) / 2.4, k = me.amplitude * Math.exp(-3.2 * u) * sin(u * TAU * 2.5)
      tete.rotation.x = -0.12 * k
      tete.position.z = 0.02 - 0.014 * k
    },
    clear() { g.removeFromParent(), g.traverse((o) => o.geometry?.dispose()) },
  }
  t.props.add(me)
  return me
}

// Twelve mats lent by the stadium: eight side by side, four rolled up behind,
// for whoever comes in too fast. `pousse(k)` is a landing, and they remember it.
const JONC = 0xb7b071, GALON = 0x3f5a6b
export function tapis(t, x, z) {
  const { ctx } = t, vu = !!(ctx.game?.celMat && ctx.root), g = new Group(), roules = []
  g.position.set(x, t.sol(x, z), z)
  if (vu) {
    const b = new Batch(), W = 0.94, D = 0.53, E = 0.085
    for (let i = 0; i < 8; i++) {
      const cx = (i % 2 ? 1 : -1) * 0.97 + 0.03 * sin(i * 5.1), cz = -1.66 + 1.1 * (i >> 1), yaw = 0.045 * sin(i * 3.7)
      b.place(cx, 0, cz, yaw, () => {
        // A cushion of rushes: the top swells between its rows of stitches.
        const nx = 18, nz = 12, h = (u, v) => E * (0.78 + 0.3 * Math.abs(sin(u * Math.PI * 4)) ** 0.5 * Math.abs(sin(v * Math.PI * 2)) ** 0.5) + 0.004 * sin(u * 41 + i) * (u > 0.02 && u < 0.98 ? 1 : 0)
        b.skin(array(nz + 1, (j) => array(nx + 1, (k) => { const u = k / nx, v = j / nz, r = Math.min(1, 14 * Math.min(u, 1 - u, v, 1 - v) + 0.2); return V(-W + 2 * W * u, h(u, v) * r, D - 2 * D * v) })), (k, j) => tint(JONC, 0.9 + 0.07 * sin(k * 2.3 + i * 3) + 0.05 * (j % 2)), CLOTH, false, false)
        for (const s of [-1, 1]) b.box(s * (W - 0.035), E * 0.5, 0, 0.09, E * 0.86, 2 * D + 0.012, tint(GALON, 1 + 0.04 * s), 0.02, CLOTH)
        for (const s of [-1, 1]) b.box(0, E * 0.32, s * D, 2 * W - 0.1, E * 0.6, 0.02, tint(JONC, 0.7), 0.008, CLOTH)
      })
    }
    maille(b, ctx.game.celMat, g)
    for (let i = 0; i < 4; i++) {
      const c = new Batch(), R = 0.27, L = 0.92
      c.place(0, 0, 0, [0, 0, Math.PI / 2], () => {
        c.lathe(0, 0, 0, [[-L, R * 0.97], [-L + 0.05, R], ...array(9, (j) => [-L + 0.1 + ((2 * L - 0.2) * j) / 8, R * (1 + 0.012 * sin(j * 2.1 + i))]), [L - 0.05, R], [L, R * 0.97]], (k, j) => tint(JONC, 0.84 + 0.12 * (k % 2) * 0.6 + 0.04 * sin(j + i)), CLOTH, 30)
        // The spiral at both ends, and two cords with a knot.
        for (const s of [-1, 1]) {
          c.lathe(0, s * (L - 0.012), 0, s > 0 ? [[0, R * 0.97], [0.004, 0.001]] : [[0.004, 0.001], [0, R * 0.97]].reverse().map(([y, r]) => [-y, r]), tint(JONC, 0.6), CLOTH, 24)
          c.pipe(array(64, (k) => { const a = (k / 63) * TAU * 3.6, r = 0.03 + (R - 0.05) * (k / 63); return V(r * cos(a), s * (L + 0.002), r * sin(a)) }), 0.011, tint(JONC, 1.02), CLOTH, 5)
          cercle(c, 0, s * 0.5, 0, R + 0.008, R + 0.008, 0.013, CORDE, CLOTH, 26, 6)
          c.ball(0.02, s * 0.5, -(R + 0.02), 0.03, 0.02, 0.024, CORDE, CLOTH, 8)
        }
      })
      const m = maille(c, ctx.game.celMat, g)
      const [px, py, pz] = [[-0.02, 0.27, -2.42], [0.03, 0.27, -2.96], [0, 0.735, -2.69], [0.05, 0.27, -3.5]][i]
      m.position.set(px, py, pz)
      roules.push({ m, px, py, pz, i })
    }
    ctx.root.add(g)
  }
  let age = 9, force = 0
  const me = {
    g, x, z, dur: 0.085,
    pousse(k = 1) { age = 0, (force = k) },
    update(dt) {
      age += dt
      const s = force * Math.exp(-2.6 * age)
      for (const r of roules) {
        r.m.position.set(r.px, r.py + 0.32 * s * Math.abs(sin(age * 9 - r.i * 0.7)) * (r.i === 2 ? 1.7 : 1), r.pz - 0.34 * force * (1 - Math.exp(-5 * age)) * Math.exp(-0.5 * age))
        r.m.rotation.x = 0.9 * s * sin(age * 7 + r.i)
      }
    },
    clear() { g.removeFromParent(), g.traverse((o) => o.geometry?.dispose()) },
  }
  t.props.add(me)
  return me
}
// A bell ringer's glove, two sizes too big for the hand that is inside. In the
// space of a wrist: fingers down, the back of the hand outside. `s` -1 left, 1 right.
export function gant(celMat, s) {
  const b = new Batch(), CUIR = 0x8a4a30, COUTURE = 0xe6cf9a
  // The cuff is a funnel: his forearm rattles in it.
  b.lathe(0, 0.012, 0, [[-0.04, 0.04], [-0.03, 0.05], [0.0, 0.052], [0.06, 0.07], [0.11, 0.084], [0.115, 0.079], [0.105, 0.075], [0.03, 0.05]], (i, j) => tint(CUIR, j > 5 ? 0.42 : 0.88 + 0.05 * sin(i * 1.7) + 0.02 * j), CLOTH, 22)
  cercle(b, 0, 0.112, 0, 0.0805, 0.0805, 0.0055, COUTURE, CLOTH, 26, 5)
  b.ball(0, -0.065, -0.002, 0.036, 0.058, 0.052, CUIR, CLOTH, 16)
  for (let k = 0; k < 4; k++) {
    const z = 0.034 - 0.023 * k, l = [0.074, 0.088, 0.092, 0.076][k]
    b.pipe(curve([V(0, -0.095, z), V(-s * 0.004, -0.125, z * 1.1), V(-s * 0.02, -0.105 - l * 0.72, z * 1.12), V(-s * 0.036, -0.1 - l * 0.8, z * 1.1)], 8), [0.0165, 0.017, 0.0165, 0.016, 0.016, 0.015, 0.014, 0.013, 0.0085], tint(CUIR, 0.95 + 0.04 * (k % 2)), CLOTH, 9)
    b.ball(-s * 0.036, -0.1 - l * 0.8, z * 1.1, 0.012, 0.0105, 0.012, tint(CUIR, 0.95), CLOTH, 8)
    b.pipe(curve([V(s * 0.0325, -0.035, z * 0.8), V(s * 0.0345, -0.065, z * 0.85), V(s * 0.0245, -0.103, z)], 6), 0.0022, COUTURE, CLOTH, 4)
  }
  b.pipe(curve([V(-s * 0.008, -0.045, -0.04), V(-s * 0.018, -0.075, -0.072), V(-s * 0.028, -0.108, -0.082)], 7), [0.019, 0.019, 0.0185, 0.018, 0.0175, 0.017, 0.0155, 0.012], tint(CUIR, 0.9), CLOTH, 9)
  b.ball(-s * 0.028, -0.108, -0.082, 0.013, 0.012, 0.013, tint(CUIR, 0.9), CLOTH, 8)
  const g = new Group()
  b.mesh(g, celMat)
  return g
}

// Four strokes of chalk on the paving, drawn walking backwards by one old man:
// they skip on the joints and the last corner never quite closes.
export function craie(t, x, z, w, d, teinte) {
  const { ctx } = t, g = new Group()
  if (!t.vu) return { g, trace() {}, clear() {} }
  const b = new Batch(), coins = [[-w, -d], [w, -d], [w, d], [-w, d]]
  for (let k = 0; k < 4; k++) {
    const [ax, az] = coins[k], [cx, cz] = coins[(k + 1) % 4], long = Math.hypot(cx - ax, cz - az), n = Math.round(long / 0.27), a = Math.atan2(cx - ax, cz - az)
    for (let i = 0; i < n - (k === 3); i++) {
      const h = Math.abs(sin(i * 12.99 + k * 7.1 + x)), u = (i + 0.5) / n
      if (h < 0.07) continue
      const px = x + ax + (cx - ax) * u + 0.05 * sin(i * 0.31 + k), pz = z + az + (cz - az) * u + 0.05 * cos(i * 0.27 + k)
      b.place(px, t.sol(px, pz) + 0.012, pz, a + 0.05 * (h - 0.5), () => b.box(0, 0, 0, 0.1 + 0.06 * h, 0.006, 0.25 * (0.72 + 0.4 * h), tint(teinte, 1.35 + 0.35 * h), 0, CLOTH))
    }
  }
  b.mesh(g, ctx.game.celMat)
  ctx.root.add(g)
  // `trace` draws it from the first corner to a share of the four sides.
  const m = g.children[0].geometry, tout = m.index.count
  const me = { g, trace(k) { m.setDrawRange(0, 36 * Math.floor((tout / 36) * k)) }, clear() { g.removeFromParent(), g.traverse((o) => o.geometry?.dispose()) } }
  t.props.add(me)
  return me
}

// The scaffold of Yorie against the western pillar: five floors of bamboo, tied
// by somebody who had read how, and one ladder too short that is pulled up behind.
export const ETAGE = 2.15, PERCHOIR = { x: -14.3, z: 139.4 }
export function echafaudage(t) {
  const { ctx } = t, g = new Group(), echelle = new Group(), vu = t.vu, bambou = 0xb39a55, corde = 0xd2bd8c
  if (vu) {
    const b = new Batch(), X = [-17, -14.3, -11.6], Z = [138.5, 140.3]
    const perche = (a, c, r, k) => { const n = 7; b.pipe(array(n, (i) => { const u = i / (n - 1); return V(a[0] + (c[0] - a[0]) * u + 0.02 * sin(k + i), a[1] + (c[1] - a[1]) * u, a[2] + (c[2] - a[2]) * u + 0.02 * cos(k * 3 + i)) }), r, tint(bambou, 0.8 + 0.3 * Math.abs(sin(k * 5.3))), WOOD, 8) }
    const noeud = (x, y, z) => { for (let q = 0; q < 3; q++) b.place(x, y - 0.035 + 0.035 * q, z, [Math.PI / 2 + 0.25 * (q - 1), 0, 0], () => b.ring(0, 0, 0, 0.068, 0.068, 0.013, tint(corde, 0.82 + 0.1 * q), CLOTH, 10, 5)) }
    X.forEach((x, i) => Z.forEach((z, j) => {
      perche([x, 0, z], [x + 0.05 * sin(i * 3 + j), 5 * ETAGE + 0.9, z], 0.055, i * 2 + j)
      for (let y = 0.45; y < 11.4; y += 0.52) b.lathe(x, y, z, [[-0.012, 0.055], [0, 0.063], [0.012, 0.055]], tint(bambou, 0.62), WOOD, 8)
      for (let k = 1; k <= 5; k++) noeud(x, k * ETAGE - 0.09, z)
    }))
    for (let k = 1; k <= 5; k++) {
      const y = k * ETAGE - 0.09
      for (const z of Z) perche([-17.35, y, z], [-11.25, y + 0.03 * sin(k), z], 0.048, k * 7 + z)
      X.forEach((x, i) => perche([x, y + 0.05, 138.15], [x, y + 0.05, 140.65], 0.042, k * 3 + i))
      // Four boards, one of them a shop sign put face down.
      for (let q = 0; q < 4; q++) {
        const z = 138.72 + 0.45 * q, trou = q > 0 && q < 3
        for (const [a, c] of trou && k < 5 ? [[-17.2, k % 2 ? -14.9 : -13.2], [k % 2 ? -13.9 : -12.2, -11.4]] : [[-17.2, -11.4]]) b.box((a + c) / 2, y + 0.115, z, c - a, 0.038, 0.4, tint(k === 3 && q === 0 ? 0x7a3b2c : 0xa87c4c, 0.82 + 0.26 * Math.abs(sin(k * 3 + q * 7))), 0.008, WOOD)
      }
      // A rope for a handrail, and what one hangs from it on a working night.
      for (const z of [140.3]) b.pipe(array(17, (i) => V(-17 + 5.4 * (i / 16), y + 0.98 - 0.1 * Math.abs(sin((i / 8) * Math.PI)), z)), 0.014, corde, CLOTH, 6)
    }
    for (const [k, s] of [[0, 1], [1, -1], [2, 1], [3, -1], [4, 1]]) perche([s > 0 ? -17 : -11.6, k * ETAGE + 0.1, 140.36], [s > 0 ? -11.6 : -17, (k + 1) * ETAGE, 140.36], 0.04, k * 11)
    b.mesh(g, ctx.game.celMat)
    // The short ladder: two poles, nine rungs, three metres.
    const e = new Batch()
    for (const s of [-1, 1]) e.pipe([V(s * 0.24, 0, 0), V(s * 0.21, 1.5, 0.01), V(s * 0.2, 3, 0)], 0.033, tint(bambou, 0.95), WOOD, 8)
    for (let i = 0; i < 9; i++) e.pipe([V(-0.27, 0.3 + 0.31 * i, 0), V(0.27, 0.3 + 0.31 * i, 0)], 0.02, tint(bambou, 0.78), WOOD, 7), [-1, 1].forEach((s) => e.box(s * 0.225, 0.3 + 0.31 * i, 0, 0.085, 0.045, 0.085, tint(corde, 0.9), 0.012, CLOTH))
    e.mesh(echelle, ctx.game.celMat)
    g.add(echelle)
    ctx.root.add(g)
  }
  const me = {
    g, echelle,
    // The ladder against floor k, or lying on it when nobody wants to be followed.
    monte(k, tiree = 0) {
      const x = k % 2 ? -14.4 : -12.7
      echelle.position.set(x, (k - 1) * ETAGE + 0.16 + tiree * ETAGE, 139.95 - 0.3 * tiree)
      echelle.rotation.set(-0.34 * (1 - tiree) - (Math.PI / 2) * tiree, 0, 0)
    },
    clear() { g.removeFromParent(), g.traverse((o) => o.geometry?.dispose()) },
  }
  me.monte(1)
  t.props.add(me)
  return me
}

// The cabbage of Mamezo, bought at closing time, a little open on one side.
export function chou(celMat) {
  const b = new Batch(), g = new Group()
  b.ball(0, 0, 0, 0.115, 0.108, 0.115, 0xb9cf8a, CLOTH, 16)
  // Round leaves laid on the heart one after the other, the first five letting go.
  for (let k = 0; k < 14; k++) {
    const dehors = k >= 9, a = k * 2.39996, lat = dehors ? -0.12 : 0.62 - 0.09 * k, R = 0.112 + 0.0022 * k, F = dehors ? 1.12 : 0.98
    const cx = cos(lat) * sin(a), cy = sin(lat), cz = cos(lat) * cos(a), tx = cos(a), tz = -sin(a), ux = -sin(lat) * sin(a), uy = cos(lat), uz = -sin(lat) * cos(a)
    const rows = array(8, (j) => array(22, (i) => {
      const f = (F * (j + 0.02)) / 7, q = (-i * TAU) / 22, c = cos(q) * sin(f), d = sin(q) * sin(f) * 1.12, e = cos(f), v = j / 7
      const r = R + (dehors ? 0.052 : 0.006) * v ** 2.6 * (0.35 + 0.65 * Math.max(0, sin(q))) + (dehors ? 0.009 : 0.003) * v ** 3 * sin(q * 6 + k)
      return V(r * (cx * e + tx * c + ux * d), r * (cy * e + uy * d), r * (cz * e + tz * c + uz * d))
    }))
    b.skin(rows, (i, j) => { const cote = i === 5 || i === 16; return tint(j < 7 && cote ? 0xd9e4b4 : dehors ? 0x6c9848 : 0x9cbc68, 0.8 + 0.3 * (j / 7) + 0.04 * sin(i * 1.7 + k)) }, CLOTH)
  }
  b.lathe(0, -0.13, 0, [[-0.03, 0.022], [-0.025, 0.03], [0.02, 0.036]], 0xe4e6c4, CLOTH, 10)
  b.mesh(g, celMat)
  return g
}

// A road sign for one night: a green bamboo planted in the gravel, a bent twig at
// the top, a strip of white paper so that nobody walks into it, and a lantern.
export function jalon(t, x, z, yaw = 0) {
  const { ctx } = t, y = t.sol(x, z), g = new Group(), bras = 0.42, bout = { x: x - bras * sin(yaw), y: y + 2.02, z: z - bras * cos(yaw) }
  if (ctx.game?.celMat && ctx.root) {
    const b = new Batch(), vert = 0x7f8f4e
    for (let k = 0; k < 7; k++) {
      const a = 0.36 * k, lean = (h) => V(0.012 * h * sin(h * 1.7), h, 0.02 * h)
      b.pipe([lean(a - (k ? 0 : 0.12)), lean(a + 0.35)], [0.026 - 0.0016 * k, 0.025 - 0.0016 * k], tint(vert, 0.94 + 0.05 * (k % 3)), WOOD, 10)
      cercle(b, ...lean(a + 0.355).toArray(), 0.0265 - 0.0016 * k, 0.0265 - 0.0016 * k, 0.005, tint(vert, 0.74), WOOD, 12, 5)
    }
    b.pipe(curve([V(0, 2.42, 0.05), V(0, 2.52, -0.1), V(0, 2.5, -0.28), V(0, 2.4, -bras)], 12), array(13, (i) => 0.013 - 0.0005 * i), tint(vert, 0.88), WOOD, 7)
    b.pipe([V(0, 2.4, -bras), V(0, 2.28, -bras)], 0.004, CORDE, CLOTH, 5)
    // Paper, folded three times, and stones around the foot.
    b.skin(array(2, (j) => array(9, (i) => V(0.03 + 0.02 * (i % 2) + 0.006 * i, 1.5 - 0.055 * i, -0.02 + 0.05 * j))), 0xf3ecdc, CLOTH)
    for (let k = 0; k < 6; k++) { const a = (k * TAU) / 6 + 0.4 * sin(k * 5), r = 0.1 + 0.02 * sin(k * 3); b.ball(r * cos(a), 0.03, r * sin(a), 0.06 + 0.014 * sin(k * 7), 0.045, 0.055, tint(0x8b857a, 0.9 + 0.05 * (k % 3)), WOOD, 9) }
    g.position.set(x, y, z)
    g.rotation.y = yaw
    maille(b, ctx.game.celMat, g)
    ctx.root.add(g)
  }
  const l = t.lampes.pose({ sorte: 1, x: bout.x, y: bout.y, z: bout.z, yaw, taille: 1, feu: 1, force: 1 })
  return { g, lampe: l, clear() { l.clear(), g.removeFromParent(), g.traverse((m) => m.geometry?.dispose()) } }
}

// Rinô's case, set down open: twelve planks, two rope handles, and rows of
// bandages rolled so tight that they stand up. The label is hers.
export function moitie(t, x, z, yaw = 0) {
  const { ctx } = t, g = new Group(), LIN = 0xf0e8d6, PIN = 0xb98a54
  g.position.set(x, t.sol(x, z), z)
  g.rotation.y = yaw
  if (ctx.game?.celMat && ctx.root) {
    const b = new Batch()
    for (const s of [-1, 1]) {
      for (let k = 0; k < 3; k++) {
        b.box(0, 0.075 + 0.125 * k, s * 0.205, 0.72, 0.118, 0.022, tint(PIN, 0.94 + 0.05 * ((k + (s > 0)) % 3)), 0.006, WOOD)
        b.box(s * 0.352, 0.075 + 0.125 * k, 0, 0.022, 0.118, 0.39, tint(PIN, 0.9 + 0.05 * ((k * 2 + (s > 0)) % 3)), 0.006, WOOD)
      }
      // Battens, their nails, and a handle that has carried more than bandages.
      for (const v of [-1, 1]) { b.box(v * 0.3, 0.2, s * 0.222, 0.055, 0.36, 0.016, tint(PIN, 0.74), 0.005, WOOD); for (let k = 0; k < 3; k++) b.ball(v * 0.3, 0.08 + 0.12 * k, s * 0.231, 0.006, 0.006, 0.004, 0x4d4a46, WOOD, 6) }
      b.pipe(curve([V(s * 0.365, 0.29, -0.1), V(s * 0.415, 0.25, -0.07), V(s * 0.43, 0.215, 0), V(s * 0.415, 0.25, 0.07), V(s * 0.365, 0.29, 0.1)], 12), 0.0115, CORDE, CLOTH, 7)
    }
    b.box(0, 0.03, 0, 0.68, 0.02, 0.38, tint(PIN, 0.6), 0.004, WOOD)
    // Five by three, minus the ones already on somebody.
    for (let i = 0; i < 6; i++) for (let j = 0; j < 3; j++) {
      if ((i === 5 && j) || (i === 4 && j === 2)) continue
      const u = -0.27 + 0.108 * i, w = -0.12 + 0.12 * j, y = 0.3 + 0.012 * sin(i * 3 + j * 5)
      b.lathe(u, y, w, [[-0.12, 0.046], [0.0, 0.048], [0.006, 0.044], [0.004, 0.03], [0.008, 0.026], [0.005, 0.012], [0.002, 0.001]], (a, k) => tint(LIN, k === 2 || k === 4 ? 0.8 : 0.96 + 0.03 * sin(a)), CLOTH, 16)
    }
    // The lid leans on the back: it is the side that speaks.
    b.place(0, 0.02, 0.3, [0.3, 0, 0], () => { for (let k = 0; k < 3; k++) b.box(0, 0.08 + 0.135 * k, 0, 0.72, 0.128, 0.02, tint(PIN, 0.97 + 0.04 * (k % 2)), 0.006, WOOD) })
    maille(b, ctx.game.celMat, g)
    const mot = ecrit(g, ctx.game.celMat, [[V(0.3, 0.325, -0.2175), V(-0.3, 0.325, -0.2175)], [V(0.3, 0.135, -0.2175), V(-0.3, 0.135, -0.2175)]], { w: 480, h: 152, kind: CLOTH, colour: 0xf4ecd8, draw(c, w, h) {
      c.fillStyle = '#f4ecd8'
      c.fillRect(6, 8, w - 12, h - 16)
      pinceau(c, 'Moitié', w / 2, 66, 58, '#3a2d28', 3, 'center')
      pinceau(c, 'pour eux', w / 2, 124, 50, '#9c3a2c', 5, 'center')
    } })
    ctx.root.add(g)
    t.props.add({ update() {}, clear() { mot?.userData.jette(), g.removeFromParent(), g.traverse((o) => o.geometry?.dispose()) } })
  }
  return g
}
// Linen round a palm, five turns that cross, in the space of a wrist.
export function pansement(celMat) {
  const b = new Batch(), g = new Group()
  for (let k = 0; k < 5; k++) b.place(0, -0.035 - 0.0165 * k, -0.002, [Math.PI / 2 + 0.16 * (k % 2 ? 1 : -1), 0, 0], () => b.ring(0, 0, 0, 0.0265 + 0.001 * k, 0.046, 0.0095, tint(0xf3ecdc, 0.93 + 0.035 * (k % 3)), CLOTH, 20, 6))
  b.mesh(g, celMat)
  return g
}
// The roll it comes from, and the strip that goes from one hand to the other.
export function rouleau(celMat) {
  const b = new Batch(), g = new Group()
  b.place(0, -0.075, -0.012, [0, 0, Math.PI / 2], () => b.lathe(0, 0, 0, [[-0.036, 0.001], [-0.036, 0.03], [-0.032, 0.033], [0.032, 0.033], [0.036, 0.03], [0.036, 0.001]], 0xf3ecdc, CLOTH, 18))
  b.mesh(g, celMat)
  return g
}
export function bandelette(celMat) {
  const b = new Batch(), g = new Group()
  b.box(0, 0, -0.5, 0.05, 0.0035, 1, 0xf3ecdc, 0, CLOTH)
  b.mesh(g, celMat)
  // From `a` to `c`, in metres of whatever it is hung on.
  g.userData.entre = (a, c) => { g.position.copy(a), g.lookAt(2 * a.x - c.x, 2 * a.y - c.y, 2 * a.z - c.z), (g.scale.z = Math.max(0.01, a.distanceTo(c))) }
  return g
}
