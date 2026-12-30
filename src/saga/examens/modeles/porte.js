import { Batch, V, CLOTH, GOLD, LEAF, LIGHT, METAL, SOIL, STONE, WOOD, PI, TAU, sin, cos, array, tint, clamp, group, mix } from '../../../geo.js'
import { cord } from '../../epreuves/action/shapes.js'
import { lampion } from './quartier.js'

// What stands at the great gate on the last evening: a pole that goes up and comes
// down, the bench of the man who keeps it, a cart that sneezes, a suitcase, eight
// lanterns on a stick, and three thousand people under canvas on the other side.
const bois = 0x8a6040, vieux = 0x6b4a33, rouge = 0xb8472f, creme = 0xe9ddc6, fer = 0x3d3a40, laiton = 0xc79a4e, paille = 0xd9b45c, lin = 0xcdbb98
export const wild = (i) => { const v = Math.sin(i * 91.17 + 2.3) * 43758.5453; return v - Math.floor(v) }
const { hypot, abs, max, min, exp, floor } = Math

// ------------------------------------------------------------------ The barrier
// Across x. The post at -2.4 turns, the fork at +2.4 receives. leve(0 to 1).
export const LIGNE = { z: 131, pivot: -2.4, fourche: 2.4, haut: 1.02 }
export function barriere(parent, mat) {
  const root = group(parent, 0, 0, LIGNE.z), fixe = new Batch(), h = LIGNE.haut
  for (const [x, s] of [[LIGNE.pivot, 1], [LIGNE.fourche, 0]]) {
    fixe.pipe([V(x, -0.1, 0), V(x + 0.01, 0.5, 0.008), V(x, h + (s ? 0.26 : -0.02), 0)], [0.1, 0.088, 0.08], (i, j) => tint(vieux, 0.85 + 0.25 * wild(i * 3)), WOOD, 12)
    for (let k = 0; k < 7; k++) { const a = (k / 7) * TAU + x; fixe.ball(x + 0.19 * sin(a), 0.03, 0.19 * cos(a), 0.1 + 0.03 * wild(k), 0.075, 0.09, tint(0x7d7a74, 0.8 + 0.35 * wild(k + x)), STONE, 7) }
    for (const y of [0.3, 0.75]) for (let k = 0; k < 4; k++) fixe.ring(0, 0, 0, 0.001, 0.001, 0.001, fer, METAL, 3, 3), fixe.lathe(x, y + k * 0.021, 0, [[-0.011, 0.088], [0, 0.099], [0.011, 0.088]], tint(0xb99a63, 0.85 + 0.2 * wild(k)), CLOTH, 14)
  }
  // The fork: two iron horns.
  for (const s of [-1, 1]) fixe.pipe([V(LIGNE.fourche, h - 0.04, 0), V(LIGNE.fourche, h - 0.01, s * 0.075), V(LIGNE.fourche, h + 0.07, s * 0.1), V(LIGNE.fourche, h + 0.2, s * 0.085)], [0.022, 0.021, 0.018, 0.011], fer, METAL, 8)
  // The sides are closed by two hurdles, each with a rag so that one sees them.
  for (const [a, b, g] of [[-5.8, -4.15, 1], [2.95, 5.7, 2]]) {
    for (const x of [a, (a + b) / 2, b]) fixe.pipe([V(x, -0.05, 0.03), V(x + 0.02, 0.6, 0), V(x, 1.12, 0.02)], [0.05, 0.045, 0.034], tint(vieux, 0.8 + 0.3 * wild(x * 7)), WOOD, 8)
    for (const y of [0.38, 0.86]) fixe.pipe(array(9, (i) => V(mix(a - 0.12, b + 0.12, i / 8), y + 0.02 * wild(i + g * 9), 0.045)), 0.028, tint(bois, 0.95), WOOD, 8)
    for (let i = 0; i < 4; i++) { const x = mix(a, b, (i + 0.6) / 4.2); fixe.skin(array(5, (j) => array(4, (k) => V(x + (k - 1.5) * 0.045 * (1 - 0.1 * j), 0.88 - j * 0.075, 0.075 + 0.018 * sin(j * 1.4 + k + i)))), tint(i % 2 ? rouge : creme, 0.92), CLOTH, true, false) }
  }
  fixe.mesh(root, mat)
  // The pole, its counterweight, and the slate: written by a man who hates writing.
  const bras = group(root, LIGNE.pivot, h + 0.12, 0), pieces = []
  const troncon = (x0, x1, i) => {
    const b = new Batch(), n = 7, y = (x) => 0.006 * sin(x * 2.1), r = (x) => mix(0.062, 0.041, clamp((x + 1.4) / 6.4)), bande = floor((x0 + 1.4) / 0.62)
    b.pipe(array(n, (k) => { const x = mix(x0, x1, k / (n - 1)); return V(x, y(x), 0) }), array(n, (k) => r(mix(x0, x1, k / (n - 1)))), (k, j) => tint((bande + (i % 2)) % 2 ? rouge : creme, 0.86 + 0.18 * wild(k + i * 5)), WOOD, 12)
    // Where it will break: long splinters, already there, inside.
    for (const [x, s] of [[x0, -1], [x1, 1]]) for (let k = 0; k < 5; k++) { const a = (k / 5) * TAU, q = 0.55 * r(x); b.pipe([V(x - s * 0.05, y(x) + q * sin(a), q * cos(a)), V(x + s * (0.05 + 0.1 * wild(k + i * 7)), y(x) + q * 0.8 * sin(a), q * 0.8 * cos(a))], [0.016, 0.003], 0xe8cf9f, WOOD, 5) }
    return b
  }
  const coupes = [-1.4, -0.45, 0.62, 1.55, 2.36, 3.3, 4.12, 4.95]
  for (let i = 0; i < coupes.length - 1; i++) {
    const c = (coupes[i] + coupes[i + 1]) / 2, g = group(bras, c), b = troncon(coupes[i] - c, coupes[i + 1] - c, i)
    b.mesh(g, mat)
    pieces.push({ g, c, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, wx: 0, wy: 0, wz: 0 })
  }
  {
    const b = new Batch(), panier = group(bras, -1.25, -0.02), tresse = (i, j) => tint(0xa98452, 0.72 + 0.32 * ((i + j) % 2) + 0.1 * wild(i * 7 + j))
    b.lathe(0, -0.62, 0, [[0, 0.13], [0.05, 0.17], [0.12, 0.195], [0.19, 0.208], [0.26, 0.214], [0.33, 0.214]], tresse, CLOTH, 26)
    b.lathe(0, -0.295, 0, [[-0.02, 0.2], [0, 0.225], [0.02, 0.2]], 0x8a6a40, CLOTH, 26)
    for (let k = 0; k < 11; k++) { const a = k * 2.4, r = 0.05 + 0.1 * wild(k); b.ball(r * sin(a), -0.32 + 0.05 * wild(k + 3), r * cos(a), 0.075, 0.06, 0.07, tint(0x8b8983, 0.75 + 0.4 * wild(k * 3)), STONE, 8) }
    for (const s of [-1, 1]) cord(b, [V(s * 0.21, -0.3, 0), V(s * 0.12, -0.12, 0), V(0, 0.02, 0.02 * s), V(-s * 0.02, 0.07, 0)], 0.012, 0xb99a63)
    b.mesh(panier, mat)
    pieces[0].panier = panier
  }
  const pale = group(bras, 2.36, -0.05), a = new Batch()
  for (const x of [-0.2, 0.2]) cord(a, [V(x, 0.06, 0.02), V(x * 0.98, -0.06, 0.03), V(x * 0.95, -0.14, 0.02)], 0.006, 0xb99a63)
  a.box(0, -0.31, 0.02, 0.5, 0.31, 0.02, 0x2f3438, 0.004, STONE)
  for (const [x, y, w, k] of [[0, -0.145, 0.54, 0.03], [0, -0.475, 0.54, 0.03], [-0.26, -0.31, 0.03, 0.34], [0.26, -0.31, 0.03, 0.34]]) a.box(x, y, 0.02, w, k, 0.034, bois, 0.005, WOOD)
  a.mesh(pale, mat)
  let k = 0, vole = null
  return {
    root, bras, ardoise: pale, get k() { return k }, get cassee() { return !!vole },
    leve(n) { k = n },
    // s: 1 when it is hit from the village, -1 from the road.
    // lent: the first instant lasts, for whoever films it.
    casse(s = 1, x = 0, lent = 1) {
      if (vole) return
      vole = { t: 0, lent }
      for (const [i, p] of pieces.entries()) {
        const d = p.c + LIGNE.pivot - x, f = exp(-d * d * 0.16)
        Object.assign(p, { vx: d * 1.7 + wild(i) - 0.5, vy: 1.7 + 2.7 * f * (0.7 + 0.5 * wild(i + 4)), vz: s * (2 + 5 * f), wx: 9 * (wild(i + 8) - 0.5), wy: 14 * (wild(i + 2) - 0.5), wz: 9 * (wild(i + 5) - 0.5) })
      }
      pale.visible = false
    },
    // Four pieces of a size one can carry; whoever asks takes them away.
    morceau(i) { const p = pieces[[2, 4, 5, 3][i]]; p.fini = true; p.g.removeFromParent(); return p.g },
    // Loading a round after that: it already lies on the ground.
    debris() { this.casse(1); for (let i = 0; i < 90; i++) this.update(1 / 30, i / 30) },
    update(dt, time) {
      if (!vole) { bras.rotation.z = 1.24 * k * k * (3 - 2 * k) + 0.004 * sin(time * 1.3); pale.rotation.z = -bras.rotation.z * 0.9 + 0.02 * sin(time * 1.9); return }
      dt *= mix(vole.lent, 1, clamp((vole.t - 0.35) / 0.35))
      vole.t += dt
      const base = -(LIGNE.haut + 0.12) + 0.05
      bras.rotation.z *= exp(-dt * 8)
      for (const p of pieces) {
        if (p.fini) continue
        p.vy -= 13 * dt
        p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt
        if (p.y < base) { p.y = base; if (abs(p.vy) < 1.1) { p.fini = true; p.rx = 0 } p.vy *= -0.32; p.vx *= 0.55; p.vz *= 0.5; p.wx *= 0.4; p.wy *= 0.5; p.wz *= 0.2 }
        p.g.position.set(p.c + p.x, p.y, p.z)
        p.g.rotation.x += p.wx * dt
        p.g.rotation.y += p.wy * dt
        p.g.rotation.z = p.fini ? 0 : p.g.rotation.z * exp(-dt * 1.5) + p.wz * dt
        if (p.panier) { p.panier.position.set(-1.25 + p.x * 0.8, max(p.y - 0.02, base + 0.57), p.z * 0.7); p.panier.rotation.z = min(1.35, vole.t * 3) }
      }
    },
  }
}

// Two lamps on bent poles, one on each side: who comes to a gate wants to see it.
export const FALOTS = [{ x: -5.1, z: 129.9, s: 1 }, { x: 5.35, z: 129.7, s: -1 }].map((q) => ({ ...q, lampe: { x: q.x + q.s * 0.42, y: 2.28, z: q.z } }))
export function falots(parent, mat) {
  const root = group(parent), b = new Batch(), pend = []
  for (const [i, q] of FALOTS.entries()) {
    b.pipe([V(q.x, -0.1, q.z), V(q.x + 0.02 * q.s, 1.4, q.z), V(q.x + 0.05 * q.s, 2.5, q.z), V(q.x + 0.2 * q.s, 2.78, q.z), V(q.x + 0.42 * q.s, 2.74, q.z)], [0.05, 0.044, 0.036, 0.028, 0.02], tint(vieux, 0.9 + 0.1 * i), WOOD, 9)
    for (let k = 0; k < 6; k++) { const a = (k / 6) * TAU; b.ball(q.x + 0.12 * sin(a), 0.03, q.z + 0.12 * cos(a), 0.08, 0.06, 0.07, tint(0x7d7a74, 0.8 + 0.4 * wild(k + i * 7)), STONE, 7) }
    const g = group(root, q.lampe.x, 2.74, q.z), l = new Batch()
    l.pipe([V(0, 0, 0), V(0, -0.24, 0)], 0.006, 0xb99a63, CLOTH, 5)
    lampion(l, 0, -0.46, 0, 0.19, 0xffcf7e)
    l.mesh(g, mat)
    pend.push(g)
  }
  b.mesh(root, mat)
  return { root, update(dt, time) { pend.forEach((g, i) => { g.rotation.z = 0.05 * sin(time * 1.3 + i * 2); g.rotation.x = 0.035 * sin(time * 1.7 + i) }) } }
}
// Shoes in a row, heels to the tent: whoever sleeps there means to get up tomorrow.
export function souliers(parent, mat, { x, z, yaw = 0, n = 5 }) {
  const root = group(parent, x, 0, z), b = new Batch()
  root.rotation.y = yaw
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) {
    const k = [1, 0.94, 0.66, 0.6, 0.86, 0.7][i % 6], c = [0x8a5a3a, 0x6b4a33, 0xb8472f, 0x4a5f86, 0x57503f, 0xc79a4e][i % 6]
    b.place((i - (n - 1) / 2) * 0.34 + s * 0.055, 0, 0.03 * wild(i), [0, 0.06 * s + 0.1 * (wild(i + 4) - 0.5), 0], () => {
      b.skin(array(9, (j) => { const v = j / 8, zz = mix(0.13, -0.13, v) * k, w = (0.036 + 0.014 * sin(PI * (0.15 + v * 0.8))) * k; return [V(-w, 0.004, zz), V(-w, 0.022, zz), V(w, 0.022, zz), V(w, 0.004, zz)] }), tint(c, 0.7), CLOTH, true)
      b.pipe([V(-0.045 * k, 0.02, 0.01 * k), V(-0.02 * k, 0.06 * k, -0.035 * k), V(0, 0.026, -0.085 * k)], 0.009 * k, tint(c, 1.15), CLOTH, 6)
      b.pipe([V(0.045 * k, 0.02, 0.01 * k), V(0.02 * k, 0.06 * k, -0.035 * k), V(0, 0.026, -0.085 * k)], 0.009 * k, tint(c, 1.15), CLOTH, 6)
    })
  }
  b.mesh(root, mat)
  return root
}

// ----------------------------------------------------------- The corner of the man
export function guerite(parent, mat, { x = 3.9, z = 128.6, yaw = 0.62 } = {}) {
  const root = group(parent, x, 0, z), b = new Batch()
  root.rotation.y = yaw
  // The bench: two planks, worn where he sits.
  for (const [k, d] of [[0, -0.115], [1, 0.115]]) b.box(0, 0.455, d, 1.9, 0.05, 0.215, tint(bois, 0.9 + 0.2 * k), 0.012, WOOD)
  for (const s of [-1, 1]) { b.box(s * 0.74, 0.22, 0, 0.075, 0.44, 0.36, tint(vieux, 1), 0.012, WOOD); b.box(s * 0.74, 0.05, 0, 0.12, 0.07, 0.46, tint(vieux, 0.85), 0.015, WOOD) }
  b.box(0, 0.24, 0, 1.44, 0.07, 0.045, tint(vieux, 0.9), 0.01, WOOD)
  // A blanket folded in four, a pot of grease, a teapot nobody is afraid to break.
  for (let k = 0; k < 4; k++) b.box(0.66, 0.5 + k * 0.032, 0.005 * k, 0.42 - 0.01 * k, 0.03, 0.34, tint(k % 2 ? 0x4a5f86 : 0x56709c, 0.95), 0.012, CLOTH)
  b.lathe(-0.72, 0.48, 0.04, [[0, 0.05], [0.02, 0.085], [0.07, 0.1], [0.12, 0.085], [0.145, 0.05], [0.15, 0.052], [0.165, 0.03], [0.19, 0.014], [0.2, 0.001]], (i, j) => tint(0x5d6b52, 0.85 + 0.1 * (j % 2)), STONE, 20)
  b.pipe([V(-0.81, 0.53, 0.04), V(-0.87, 0.56, 0.04), V(-0.9, 0.62, 0.04)], [0.02, 0.014, 0.01], 0x5d6b52, STONE, 8)
  b.pipe(array(9, (i) => { const a = -0.3 + (i / 8) * 3.7; return V(-0.72 + 0.085 * cos(a), 0.62 + 0.09 * sin(a), 0.04) }), 0.007, laiton, METAL, 7)
  b.lathe(-0.5, 0.48, -0.06, [[0, 0.028], [0.03, 0.036], [0.05, 0.037], [0.052, 0.03], [0.02, 0.001]], 0xb9ad94, STONE, 14)
  // Shavings: he has been cutting wood all evening.
  for (let i = 0; i < 46; i++) { const a = i * 2.39, r = 0.12 + 0.55 * wild(i) ** 0.7, q = 0.02 + 0.02 * wild(i + 9); b.place(-0.05 + r * sin(a), 0.012, -0.42 + 0.6 * r * cos(a), [0, i * 1.3, 0], () => b.pipe(array(6, (k) => { const u = (k / 5) * 4.4; return V(q * cos(u) * (1 - 0.1 * k), q * 0.9 + q * sin(u) * 0.9, 0.006 * k) }), 0.0032, tint(0xe8cf9f, 0.8 + 0.3 * wild(i * 3)), WOOD, 4)) }
  b.mesh(root, mat)
  // The brazier, and the lamp on its hook.
  const f = new Batch(), feu = group(root, -1.75, 0, -0.5)
  for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU; f.pipe([V(0.27 * sin(a), 0, 0.27 * cos(a)), V(0.16 * sin(a), 0.32, 0.16 * cos(a)), V(0.25 * sin(a), 0.62, 0.25 * cos(a))], 0.016, fer, METAL, 7) }
  f.lathe(0, 0.42, 0, [[0, 0.06], [0.04, 0.18], [0.12, 0.25], [0.2, 0.275], [0.21, 0.255], [0.13, 0.22], [0.08, 0.05]], fer, METAL, 22)
  for (let k = 0; k < 15; k++) { const a = k * 2.4, r = 0.2 * wild(k) ** 0.6; f.ball(r * sin(a), 0.56 + 0.04 * wild(k + 1), r * cos(a), 0.05, 0.04, 0.045, k % 3 ? tint(0xff8a3c, 0.8 + 0.3 * wild(k)) : 0x3a2a26, k % 3 ? LIGHT : STONE, 7) }
  f.mesh(feu, mat)
  const flammes = array(5, (i) => { const g = group(feu, 0.09 * sin(i * 2.4), 0.58, 0.09 * cos(i * 2.4)), q = new Batch(); q.lathe(0, 0, 0, [[0, 0.03], [0.05, 0.06], [0.13, 0.05], [0.22, 0.025], [0.32, 0.002]], (u, j) => [0xffe9a0, 0xffd06a, 0xffa848, 0xff7a34, 0xf0562a][j], LIGHT, 9); q.mesh(g, mat); return g })
  const sol = (px, pz) => ({ x: x + px * cos(yaw) + pz * sin(yaw), y: 0, z: z - px * sin(yaw) + pz * cos(yaw) })
  let vif = 0, veut = 0
  return { root, attise(k) { veut = k }, place: { ...sol(0.16, -0.02), yaw }, pousse: { ...sol(-0.42, -0.02), yaw }, pile: { ...sol(0.66, 0), y: 0.63, yaw }, siege: { ...sol(-0.02, -0.02), yaw }, feu: { ...sol(-1.75, -0.5), y: 0.95 }, a_cote: { ...sol(0.6, -0.9), yaw: yaw + 0.2 }, update(dt, time) { vif += (veut - vif) * Math.min(1, dt * 1.6); flammes.forEach((g, i) => { g.scale.set((1 + 0.16 * sin(time * 9 + i * 2)) * (1 + 0.5 * vif), (0.75 + 0.35 * sin(time * 7.3 + i * 1.7) ** 2) * (1 + 1.3 * vif), 1 + 0.5 * vif); g.rotation.z = 0.16 * sin(time * 5 + i) }) } }
}

// ------------------------------------------------------------------ The straw cart
// Pushed towards -z of its own; the straw is one warm mound with five holes in it.
export const CACHES = [[-0.62, 1.32, -0.55, -PI / 2], [0.62, 1.3, -0.5, PI / 2], [-0.6, 1.36, 0.62, -PI / 2], [0.6, 1.38, 0.66, PI / 2], [0, 1.4, 1.22, PI]].map(([x, y, z, a]) => ({ x, y, z, a }))
export function charrette(parent, mat) {
  const root = group(parent), b = new Batch(), roues = []
  for (let i = 0; i < 7; i++) b.box(-0.6 + i * 0.2, 0.74, 0, 0.19, 0.045, 2.5, tint(bois, 0.78 + 0.35 * wild(i)), 0.008, WOOD)
  for (const s of [-1, 1]) {
    b.pipe([V(s * 0.72, 0.7, 1.35), V(s * 0.72, 0.7, 0), V(s * 0.7, 0.74, -1.3), V(s * 0.55, 0.92, -2.05), V(s * 0.42, 0.98, -2.45)], [0.045, 0.045, 0.042, 0.034, 0.03], vieux, WOOD, 9)
    for (let i = 0; i < 6; i++) { const z = -1.1 + i * 0.45; b.pipe([V(s * 0.72, 0.7, z), V(s * 0.8, 1.02, z + 0.02), V(s * 0.86, 1.3, z)], [0.025, 0.022, 0.018], tint(bois, 0.8 + 0.3 * wild(i + s)), WOOD, 7) }
    for (const [y, x] of [[0.98, 0.8], [1.24, 0.855]]) b.pipe(array(7, (i) => V(s * x, y + 0.012 * wild(i * 3), -1.22 + i * 0.41)), 0.019, tint(bois, 0.95), WOOD, 7)
    b.pipe([V(s * 0.3, 0.7, 1.32), V(s * 0.3, 0.02, 1.36)], [0.035, 0.028], vieux, WOOD, 7)
  }
  b.pipe([V(-0.42, 0.985, -2.42), V(0.42, 0.985, -2.42)], 0.024, tint(bois, 1.1), WOOD, 9)
  b.pipe([V(-0.95, 0.56, 0), V(0.95, 0.56, 0)], 0.04, fer, METAL, 9)
  b.mesh(root, mat)
  for (const s of [-1, 1]) {
    const g = group(root, s * 0.9, 0.56, 0), r = new Batch(), R = 0.555
    r.skin(array(41, (i) => { const a = (i / 40) * TAU; return [[-0.035, R], [0.035, R], [0.032, R - 0.075], [-0.032, R - 0.075]].map(([x, q]) => V(x, q * sin(a), q * cos(a))) }), (i, j) => (i === 0 ? tint(fer, 0.9) : tint(vieux, 0.9 + 0.2 * wild(j))), WOOD, false)
    r.place(0, 0, 0, [0, 0, PI / 2], () => r.lathe(0, 0, 0, [[-0.09, 0.05], [-0.06, 0.085], [0.06, 0.085], [0.09, 0.05]], vieux, WOOD, 14))
    for (let k = 0; k < 10; k++) { const a = (k / 10) * TAU; r.pipe([V(0, 0.07 * sin(a), 0.07 * cos(a)), V(0, (R - 0.05) * sin(a), (R - 0.05) * cos(a))], [0.026, 0.02], tint(bois, 0.8 + 0.3 * wild(k)), WOOD, 7) }
    r.mesh(g, mat)
    roues.push(g)
  }
  // The heap: one skin for the body, then stalks everywhere so that it reads as straw.
  const tas = new Batch(), pointe = (a, v) => { const c = cos(v * PI / 2), e = 1 + 0.07 * sin(a * 5 + v * 9) + 0.05 * sin(a * 9 - v * 7); return V(0.8 * sin(a) * c ** 0.62 * e, 0.78 + 1.0 * sin(v * PI / 2) * (1 + 0.05 * sin(a * 4)), 1.24 * cos(a) * c ** 0.62 * e) }
  tas.skin(array(13, (j) => array(40, (i) => pointe((i / 40) * TAU, j / 12))), (i, j) => tint(paille, 0.66 + 0.26 * wild(i * 13 + j * 7) + 0.012 * j), CLOTH)
  const brin = (p, n, i, l = 0.2) => { const u = V(wild(i) - 0.5, wild(i + 7) - 0.62, wild(i + 3) - 0.5).normalize(), q = p.clone().addScaledVector(n, 0.012), e = q.clone().addScaledVector(u, l * (0.6 + 0.8 * wild(i + 5))).addScaledVector(n, 0.05); tas.pipe([q, q.clone().lerp(e, 0.5).addScaledVector(n, 0.02), e], [0.0075, 0.006, 0.003], tint(i % 5 ? paille : 0xf0d88e, 0.76 + 0.42 * wild(i * 5)), CLOTH, 4) }
  for (let i = 0; i < 620; i++) { const a = wild(i * 1.7) * TAU, v = wild(i * 2.9) ** 0.8, p = pointe(a, v), n = p.clone().sub(V(0, 0.9, 0)).normalize(); brin(p, n, i) }
  tas.mesh(root, mat)
  // The five places that move when somebody breathes under them.
  const bosses = CACHES.map((c, k) => {
    const g = group(root, c.x, c.y, c.z), q = new Batch()
    q.ball(0, 0, 0, 0.25, 0.2, 0.25, tint(paille, 0.92), CLOTH, 14, (p, a, j) => p.multiplyScalar(1 + 0.12 * wild(j * 7 + floor(a * 3))))
    for (let i = 0; i < 70; i++) { const n = V(wild(i + k) - 0.5, wild(i + 31) - 0.2, wild(i + 53) - 0.5).normalize(), p = n.clone().multiply(V(0.25, 0.2, 0.25)), e = p.clone().addScaledVector(n, 0.05).add(V(0.16 * (wild(i + 2) - 0.5), 0.1 * (wild(i + 4) - 0.6), 0.16 * (wild(i + 6) - 0.5))); q.pipe([p, e], [0.007, 0.003], tint(i % 4 ? paille : 0xf0d88e, 0.8 + 0.4 * wild(i * 3 + k)), CLOTH, 4) }
    q.mesh(g, mat)
    return { ...c, g, k: 0, but: 0 }
  })
  return {
    root, bosses,
    // Which one breathes: an index, or -1.
    respire(i) { bosses.forEach((q, j) => (q.but = i === j ? 1 : 0)) },
    ou(i) { const c = bosses[i], a = root.rotation.y, p = root.position, w = (x, z) => ({ x: p.x + x * cos(a) + z * sin(a), z: p.z - x * sin(a) + z * cos(a) }); return { ...w(c.x, c.z), y: c.y, devant: w(c.x + (i === 4 ? 0 : c.x > 0 ? 1.0 : -1.0), c.z + (i === 4 ? 0.95 : 0)) } },
    roule(d) { for (const r of roues) r.rotation.x -= d / 0.555 },
    update(dt, time) { for (const [i, q] of bosses.entries()) { q.k += (q.but - q.k) * (1 - exp(-dt * 9)); const s = 0.62 + 0.42 * q.k + 0.1 * q.k * sin(time * 13 + i); q.g.scale.setScalar(s); q.g.position.y = q.y - 0.12 + 0.13 * q.k + 0.03 * q.k * sin(time * 17); q.g.rotation.z = 0.14 * q.k * sin(time * 11 + i) } },
  }
}

// ------------------------------------------------------------------- The suitcase
// Closed with a piece of string, because the lock went with the last journey.
export function valise(parent, mat) {
  const root = group(parent), b = new Batch(), cuir = 0x7a4b30, W = 0.56, H = 0.36, D = 0.17
  const coque = (q, z, e, lin_) => {
    q.box(0, 0, z, W, H, 0.012, tint(cuir, 0.95), 0.004, CLOTH)
    for (const [x, y, w, h] of [[0, H / 2 - 0.006, W, 0.012], [0, -H / 2 + 0.006, W, 0.012], [W / 2 - 0.006, 0, 0.012, H], [-W / 2 + 0.006, 0, 0.012, H]]) q.box(x, y, z + e / 2, w, h, abs(e), tint(cuir, 0.84), 0.003, CLOTH)
    q.box(0, 0, z + Math.sign(e) * 0.009, W - 0.03, H - 0.03, 0.004, lin_, 0, CLOTH)
    for (const x of [-1, 1]) for (const y of [-1, 1]) q.ball(x * (W / 2 - 0.02), y * (H / 2 - 0.02), z, 0.024, 0.024, 0.012, laiton, GOLD, 10)
  }
  coque(b, -D / 2, 0.09, 0xb9a27c)
  b.pipe(array(9, (i) => { const a = (i / 8) * PI; return V(0.075 * cos(a), H / 2 + 0.045 * sin(a) + 0.004, -0.03) }), 0.011, tint(cuir, 0.7), CLOTH, 8)
  b.mesh(root, mat)
  const couvercle = group(root, 0, -H / 2, 0.004), q = new Batch()
  q.place(0, H / 2, 0, 0, () => coque(q, D / 2, -0.075, 0xa8916c))
  q.mesh(couvercle, mat)
  const ficelle = group(root), f = new Batch()
  for (const x of [-0.14, 0.14]) f.pipe([V(x, H / 2 + 0.012, -D / 2 - 0.014), V(x, H / 2 + 0.014, D / 2 + 0.012), V(x, 0, D / 2 + 0.02), V(x, -H / 2 - 0.012, D / 2 + 0.012), V(x, -H / 2 - 0.012, -D / 2 - 0.014), V(x, 0, -D / 2 - 0.02), V(x, H / 2 + 0.012, -D / 2 - 0.014)], 0.0065, 0xd8c08a, CLOTH, 6)
  for (const s of [-1, 1]) f.pipe(array(9, (i) => { const a = (i / 8) * TAU; return V(-0.14 + s * (0.032 - 0.032 * cos(a)), H / 2 + 0.03 + 0.014 * sin(a), 0.02) }), 0.005, 0xd8c08a, CLOTH, 6)
  f.mesh(ficelle, mat)
  // The only thing he took.
  const lampe = group(root, 0, -0.02, -0.02), l = new Batch()
  l.lathe(0, 0, 0, [[-0.125, 0.05], [-0.1, 0.075], [0, 0.09], [0.1, 0.075], [0.125, 0.05]], (i, j) => tint(0xc9b48c, j % 2 ? 0.92 : 1), CLOTH, 16)
  for (const y of [-0.135, 0.128]) l.lathe(0, y - 0.01, 0, [[0, 0.054], [0.024, 0.054]], 0x4a3326, WOOD, 14)
  l.mesh(lampe, mat)
  lampe.visible = false
  return { root, vide(on) { lampe.scale.setScalar(on ? 0.001 : 1) }, ouvre(k) { couvercle.rotation.x = 1.95 * k; ficelle.visible = k < 0.02; lampe.visible = k > 0.02 } }
}

// --------------------------------------------------------- Eight lanterns, one stick
// Laid across the shoulders. feux(n): how many burn.
export function palanche(parent, mat, { n = 8, r = 0.105 } = {}) {
  const root = group(parent), b = new Batch(), L = 1.0
  b.pipe(array(13, (i) => { const x = mix(-L, L, i / 12); return V(x, -0.09 * x * x, 0) }), array(13, (i) => 0.02 - 0.007 * abs(i - 6) / 6), tint(0xa8824e, 1), WOOD, 9)
  b.mesh(root, mat)
  const lampes = array(n, (i) => {
    const s = i < n / 2 ? -1 : 1, k = i < n / 2 ? i : n - 1 - i, x = s * (0.96 - k * 0.2), long = k % 2 ? 0.14 : 0.27, g = group(root, x, -0.09 * x * x - 0.01, 0), vive = group(g), morte = group(g), f = new Batch(), q = new Batch(), m = new Batch(), y = -long - r * 1.2
    f.pipe([V(0, 0, 0), V(0, y + r * 1.2, 0)], 0.004, 0xb99a63, CLOTH, 5)
    f.mesh(g, mat)
    lampion(q, 0, y, 0, r, 0xffcf7e)
    q.mesh(vive, mat)
    m.lathe(0, y, 0, [[-r * 1.15, r * 0.5], [-r * 0.8, r * 0.86], [0, r], [r * 0.8, r * 0.86], [r * 1.15, r * 0.5]], (u, j) => tint(0xb9a27c, j === 2 ? 1 : 0.86), CLOTH, 14)
    for (const v of [-1, 1]) m.lathe(0, y + v * r * 1.18, 0, [[-0.02, r * 0.52], [0.02, r * 0.52]], 0x4a3326, WOOD, 12)
    m.mesh(morte, mat)
    return { g, vive, morte, x, y }
  })
  let allumes = 0
  const self = { root, lampes, get n() { return allumes }, feux(k) { allumes = k; lampes.forEach((l, i) => { l.vive.visible = i < k; l.morte.visible = i >= k }) }, prend(k) { if (lampes[k]) lampes[k].g.visible = false }, remet() { for (const l of lampes) l.g.visible = true }, update(dt, time, elan = 0) { lampes.forEach((l, i) => { l.g.rotation.x = (0.05 + 0.22 * elan) * sin(time * 2.6 + i * 0.7); l.g.rotation.z = (0.04 + 0.12 * elan) * sin(time * 2.1 + i * 1.3) }) } }
  self.feux(0)
  return self
}

// ------------------------------------------------------- What is left of the lance
// Lies along x: broken at one end, one single notch near the other.
export function baton(parent, mat) {
  const root = group(parent), b = new Batch(), L = 0.62
  b.pipe(array(11, (i) => V(mix(-L, L, i / 10), 0.004 * sin(i * 0.9), 0)), array(11, (i) => 0.0195 - 0.001 * (i / 10)), (i, j) => tint(0x8c6239, 0.86 + 0.22 * wild(i * 3 + j)), WOOD, 14)
  for (let k = 0; k < 9; k++) { const a = (k / 9) * TAU, q = 0.012; b.pipe([V(L - 0.02, q * sin(a), q * cos(a)), V(L + 0.03 + 0.09 * wild(k), q * 0.8 * sin(a), q * 0.8 * cos(a))], [0.0065, 0.0012], 0xdcbb84, WOOD, 5) }
  b.lathe(0, 0, 0, [[0, 0.001], [0, 0.001]], fer, METAL, 3)
  b.place(-L, 0, 0, [0, 0, -PI / 2], () => b.lathe(0, 0, 0, [[-0.02, 0.012], [-0.012, 0.022], [0.07, 0.022], [0.075, 0.0195]], fer, METAL, 14))
  // The notch: a pale mouth in dark wood, polished by one thumb.
  b.box(-0.44, 0.0165, 0, 0.011, 0.01, 0.03, 0xe8cf9f, 0.002, WOOD)
  for (let k = 0; k < 9; k++) b.place(0.12 + k * 0.0125, 0, 0, [0, 0, PI / 2], () => b.lathe(0, 0, 0, [[-0.006, 0.0205], [0, 0.0235], [0.006, 0.0205]], tint(0x9c2f24, 0.86 + 0.2 * wild(k)), CLOTH, 14))
  b.mesh(root, mat)
  return root
}

// ------------------------------------------------------------- Three thousand people
// Near the road, tents one could enter. Behind the trees, a whole hillside of them.
// allume(k), 0 to 1: the light goes from one to the next, from the road to the top.
function tente(b, s, c, i, feu) {
  const w = 1.25 * s, h = 1.72 * s, l = 1.7 * s, toile = tint(c, 0.84 + 0.2 * wild(i))
  for (const k of [-1, 1]) {
    b.skin(array(7, (j) => array(6, (u) => { const v = j / 6, z = mix(-l, l, u / 5), creux = 0.1 * s * sin(PI * v) * (0.6 + 0.4 * cos((u / 5) * TAU)); return V(k * (w * (1 - v) - creux * 0.6), h * v - creux * 0.4, z * (1 - 0.05 * v)) })), (u, j) => tint(toile, 0.8 + 0.05 * j), feu ? LIGHT : CLOTH, true, false)
    b.skin(array(7, (j) => array(6, (u) => { const v = j / 6, z = mix(l, -l, u / 5), creux = 0.1 * s * sin(PI * v) * (0.6 + 0.4 * cos((u / 5) * TAU)); return V(k * (w * (1 - v) - creux * 0.6 - 0.01), h * v - creux * 0.4 - 0.01, z * (1 - 0.05 * v)) })), tint(toile, 0.6), CLOTH, true, false)
  }
  // The back is sewn, the front is two flaps with a gap between them.
  b.tri(V(-w, 0, l), V(w, 0, l), V(0, h, l * 0.95), tint(toile, 0.74), feu ? LIGHT : CLOTH)
  b.tri(V(w, 0, l - 0.01), V(-w, 0, l - 0.01), V(0, h, l * 0.95 - 0.01), tint(toile, 0.6), CLOTH)
  for (const k of [-1, 1]) for (const f of [0, 0.012]) { const p = [V(k * w, 0, -l + f), V(k * w * 0.2, 0, -l - 0.12 * s + f), V(0, h, -l * 0.95 + f)]; if ((k > 0) === (f === 0)) p.reverse(); b.tri(...p, tint(toile, f ? 0.62 : 0.88), feu && !f ? LIGHT : CLOTH) }
  if (!feu) {
    b.pipe([V(0, 0, -l * 1.02), V(0, h + 0.14 * s, -l * 0.97)], 0.03 * s, vieux, WOOD, 6)
    b.pipe([V(0, 0, l * 1.02), V(0, h + 0.14 * s, l * 0.97)], 0.03 * s, vieux, WOOD, 6)
    for (const k of [-1, 1]) for (const z of [-1, 1]) b.pipe([V(k * w * 0.5, h * 0.5, z * l), V(k * w * 1.5, 0.02, z * l * 1.15)], 0.009 * s, 0xb99a63, CLOTH, 4)
  }
}
const VILLES = [0xcfa877, 0x9c9384, 0xb9b3cf, 0x9fbdb6, 0x7f93a8]
// Free sand on both sides of the road, inside the ring of trees. They look at the gate.
export const TENTES = [[-9, 143.4, -0.62], [9.3, 143.8, 0.58], [-12.9, 147, -0.8], [12.8, 147.4, 0.75], [-7.6, 150, -0.5], [7.9, 149, 0.5], [-11, 154.2, -0.7], [11.4, 153.6, 0.7], [-7.9, 157.4, -0.5], [8.4, 158.2, 0.5], [-11.6, 160.6, -0.7], [12, 162, 0.7], [-8, 165.4, -0.5], [8.1, 167.2, 0.5], [-7.6, 173.4, -0.4], [7.8, 176, 0.4]].map(([x, z, yaw], i) => ({ x, z, yaw, c: VILLES[i % 5] }))
// The hill: height at a point, zero where the forest begins.
const CRETE = 96
const colline = (x, z) => { const u = clamp((z - 236) / 150), e = u * u * (3 - 2 * u); return e * (CRETE * (0.8 + 0.2 * cos(x * 0.011 + 0.5)) + 7 * sin(x * 0.03) + 4 * sin(x * 0.071 + z * 0.03)) - 6 }
export function camp(parent, mat, { vagues = 18, parVague = 30 } = {}) {
  const root = group(parent), b = new Batch(), feux = []
  for (const [i, t] of TENTES.entries()) {
    b.place(t.x, 0, t.z, t.yaw, () => tente(b, 1, t.c, i, false))
    // A pot on three sticks, a bundle, shoes: somebody lives there.
    const f = { x: t.x - sin(t.yaw) * 2.7, z: t.z - cos(t.yaw) * 2.7 }
    if (i % 2 === 0) { for (let k = 0; k < 3; k++) { const a = (k / 3) * TAU + i; b.pipe([V(f.x + 0.4 * sin(a), 0, f.z + 0.4 * cos(a)), V(f.x, 0.92, f.z)], 0.018, vieux, WOOD, 6) } b.lathe(f.x, 0.3, f.z, [[0, 0.05], [0.03, 0.13], [0.12, 0.165], [0.2, 0.14], [0.21, 0.15], [0.19, 0.12]], fer, METAL, 14); b.pipe([V(f.x, 0.5, f.z), V(f.x, 0.9, f.z)], 0.006, fer, METAL, 5); for (let k = 0; k < 8; k++) { const a = k * 0.785; b.ball(f.x + 0.3 * sin(a), 0.04, f.z + 0.3 * cos(a), 0.09, 0.07, 0.08, tint(0x77736d, 0.8 + 0.4 * wild(k + i)), STONE, 7) } }
    else { f.x = t.x - sin(t.yaw) * 1.1 - cos(t.yaw) * 1.85; f.z = t.z - cos(t.yaw) * 1.1 + sin(t.yaw) * 1.85; b.ball(f.x, 0.2, f.z, 0.3, 0.22, 0.26, tint(VILLES[(i + 2) % 5], 0.8), CLOTH, 12); cord(b, [V(f.x, 0.42, f.z - 0.1), V(f.x + 0.02, 0.44, f.z + 0.06), V(f.x, 0.36, f.z + 0.2)], 0.012, 0xb99a63) }
  }
  // The hill itself, darker than the night, with paths between the rows.
  const X = 46, Z = 16
  b.skin(array(Z + 1, (j) => array(X + 1, (i) => { const x = -330 + (660 * i) / X, z = 232 + (186 * j) / Z; return V(x, colline(x, z), z) })).reverse(), (i, j) => tint(0x34473f, 0.8 + 0.3 * wild(i * 5 + j * 3)), LEAF, true, false)
  const lits = array(vagues, () => new Batch())
  let k = 0
  for (let r = 0; r < 15; r++) for (let i = 0; i < 36; i++) {
    const z = 268 + r * 8.6, x = -222 + i * 12.7 + 6 * wild(i * 7 + r * 13) + (r % 2) * 6, y = colline(x, z), s = 1.75 + 0.5 * wild(i + r * 5)
    if (wild(i * 3 + r * 17) < 0.09) continue
    const c = VILLES[floor(clamp((x + 222) / 450, 0, 0.999) * 5)], w = 1.3 * s, h = 1.75 * s, l = 1.6 * s
    const pose = (q, m, eclat) => q.place(x, y - 0.15, z, 0.5 * (wild(i + r) - 0.5), () => { q.face(V(w, 0, -l), V(-w, 0, -l), V(-w * 0.02, h, -l), V(w * 0.02, h, -l), tint(c, eclat), m); for (const d of [-1, 1]) q.face(...(d > 0 ? [V(w, 0, l), V(w, 0, -l), V(0, h, -l), V(0, h, l)] : [V(-w, 0, -l), V(-w, 0, l), V(0, h, l), V(0, h, -l)]), tint(c, eclat * 0.8), m) })
    pose(b, CLOTH, 0.62)
    // Its light: a warm triangle laid over the front, a little larger.
    const v = min(vagues - 1, floor(vagues * clamp((hypot(x * 0.55, z - 262) + 26 * wild(k * 3)) / 190))), q = lits[v]
    q.place(x, y - 0.1, z - 0.12, 0.5 * (wild(i + r) - 0.5), () => { q.face(V(w * 1.04, 0, -l * 1.03), V(-w * 1.04, 0, -l * 1.03), V(-w * 0.03, h * 1.05, -l * 1.03), V(w * 0.03, h * 1.05, -l * 1.03), tint([0xffc874, 0xffb75c, 0xffd792][k % 3], 0.92 + 0.16 * wild(k)), LIGHT) })
    k++
  }
  b.mesh(root, mat)
  // The near ones take their light one at a time.
  const pres = TENTES.map((t, i) => { const g = group(root, t.x, 0, t.z), q = new Batch(); g.rotation.y = t.yaw; tente(q, 1.012, mix_(t.c, 0xffc06a, 0.72), i, true); q.mesh(g, mat); g.visible = false; return g })
  const loin = lits.map((q) => { const g = group(root); q.mesh(g, mat); g.visible = false; return g })
  return {
    root, tentes: TENTES, get n() { return k },
    une(i, on = true) { if (pres[i]) pres[i].visible = on },
    allume(n) { loin.forEach((g, i) => (g.visible = n * vagues > i)) },
  }
}
const mix_ = (a, b, t) => [16, 8, 0].reduce((o, d) => { const x = (a >> d) & 255; return o | (Math.round(x + (((b >> d) & 255) - x) * t) << d) }, 0)

// One lamp somebody has put down: on the ground, on a sill, at the foot of a post.
export function posee(parent, mat, { r = 0.13 } = {}) {
  const g = group(parent), b = new Batch()
  lampion(b, 0, r * 1.4, 0, r, 0xffcf7e)
  b.mesh(g, mat)
  return g
}
export { SOIL }
