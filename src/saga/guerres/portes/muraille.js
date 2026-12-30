import { Group } from 'three'
import { Batch, CLOTH, METAL, TAU, V, WOOD, array, cos, sin, tint } from '../../../geo.js'
import { curve } from '../../../loft.js'
import { PETALE } from '../armee/nuee.js'
import { echelle } from '../armee/siege.js'

// The south edge of the west wall, and what it takes to move an army along it:
// a roofer's plank, a gutter full of grease, ladders on sledges, and at the end
// the nets of the florist with everything she had not sold.
// Heights are read on the real roof: the eave is at z 147.9, 12.45 m up.
export const PAN = { x0: -54.2, x1: -24.7, z: 147.42, y: 12.82, faite: 145.05, tuile: (z) => 13.62 - 0.44 * (z - 145.22) }
export const PIED = 151.35, LONG = 14.6, LEAN = 0.256, BOUT = -26.5
export const COUCHE = 1.187 // 68 degrees: how far a ladder leans before it rests on the trestle
const SL = sin(LEAN), CL = cos(LEAN), bambou = 0xb79a55, corde = 0xd2bd8c, sapin = 0x9c7446, fer = 0x4b5159, rouge = 0x9c3a30
const wave = (i) => 0.5 + 0.5 * sin(i * 78.233 + 1.7), sort = (i) => { const a = sin(i * 127.1 + 11.7) * 43758.5453; return a - Math.floor(a) }, mix = (a, b, k) => a + (b - a) * k, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x))
const maille = (b, celMat, parent) => { const g = new Group(); b.mesh(g, celMat); parent?.add(g); return g }
// A rung is where a foot goes: metres along the ladder, from its foot.
const RANGS = Math.round(LONG / 0.34)
export const barreau = (i) => 0.3 + ((LONG - 0.5) * i) / (RANGS - 1)
export const BARREAUX = RANGS

// ---- the plank, the gutter --------------------------------------------------
export function planche(t) {
  const { ctx } = t
  if (!t.vu) return null
  const b = new Batch(), { x0, x1, z, y } = PAN, n = 10, L = (x1 - x0) / n
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) {
    // Two boards side by side, never cut at the same place, worn by one roofer.
    const cx = x0 + L * (i + 0.5) + (s > 0 ? L * 0.42 : 0) * (i < n - 1 ? 1 : 0), l = i === n - 1 && s > 0 ? L * 0.58 : L
    b.box(cx, y - 0.024 - 0.004 * wave(i * 3 + s), z + s * 0.205 + 0.006 * sin(i * 5 + s), l - 0.018, 0.046, 0.385, tint(sapin, 0.8 + 0.26 * wave(i * 7 + s * 2)), 0.009, WOOD)
    for (const e of [-1, 1]) for (const d of [-0.1, 0.1]) b.ball(cx + e * (l / 2 - 0.07), y + 0.001, z + s * 0.205 + d, 0.013, 0.005, 0.013, fer, METAL, 7)
  }
  // A bracket under each metre and a half: it sits on the tiles and holds the rest.
  for (let x = x0 + 0.5; x < x1; x += 1.48) {
    b.box(x, y - 0.075, z, 0.075, 0.055, 0.86, tint(sapin, 0.62), 0.008, WOOD)
    b.pipe([V(x, y - 0.1, z + 0.36), V(x, y - 0.36, z + 0.16)], [0.03, 0.026], tint(sapin, 0.58), WOOD, 7)
    b.pipe(array(17, (k) => V(x + 0.048 * sin(k * 1.9), y - 0.075 + 0.05 * cos(k * 1.9), z - 0.3 + 0.004 * k)), 0.009, corde, CLOTH, 5)
  }
  // Half a bamboo after half a bamboo, and inside, Genjirô's lunch.
  for (let i = 0; i < 7; i++) {
    const l = (x1 - x0 + 0.9) / 7, a = x0 - 0.3 + l * i, r = 0.082
    b.skin(array(9, (j) => array(15, (k) => { const u = k / 14, e = u < 0.5 ? u * 2 : 2 - u * 2, q = u < 0.5 ? r : r - 0.013, w = Math.PI * (u < 0.5 ? e : e); return V(a + (l + 0.05) * (j / 8), 12.43 - q * sin(w), 148.02 - q * cos(w)) })), (k, j) => tint(k > 7 ? 0xd9c27a : bambou, (j % 4 === 0 ? 0.76 : 0.95) + 0.06 * wave(i * 5 + k)), WOOD)
    b.skin(array(25, (j) => array(6, (k) => { const v = (k / 5 - 0.5) * 1.5, w = 0.042 + 0.01 * sin(j * 2.3 + i); return V(a + (l * j) / 24, 12.386 + 0.012 * sin(j * 1.7 + k + i) + 0.02 * v * v, 148.02 + v * w) })), (k, j) => tint(0xf2e2a4, 0.92 + 0.12 * wave(j * 3 + k)), METAL, true, false)
    for (const x of [a + 0.35, a + l - 0.45]) b.pipe(curve([V(x, 12.6, 147.72), V(x, 12.52, 147.92), V(x, 12.36, 147.925), V(x, 12.33, 148.02), V(x, 12.38, 148.115)], 12), 0.009, fer, METAL, 5)
  }
  const g = maille(b, ctx.game.celMat, ctx.root), me = { g, clear() { g.removeFromParent(), g.traverse((o) => o.geometry?.dispose()) } }
  t.props.add(me)
  return me
}

// ---- ladders on sledges -----------------------------------------------------
// The sledge goes forward along -Z, like a person. Four people carry it by its
// two bars, 0.89 m high; the foot of the ladder turns on the block.
export const PORTEURS = [[-0.66, -0.37], [-0.66, 0.37], [0.66, -0.37], [0.66, 0.37]]
function luge(b) {
  for (const s of [-1, 1]) {
    const patin = curve([V(s * 0.37, 0.02, 0.98), V(s * 0.37, 0.02, 0), V(s * 0.37, 0.02, -0.72), V(s * 0.37, 0.09, -1.02), V(s * 0.37, 0.26, -1.16), V(s * 0.37, 0.36, -1.08)], 26)
    b.skin(patin.map((p, j) => { const q = patin[Math.min(25, j + 1)] ?? p, o = patin[Math.max(0, j - 1)], n = V(0, -(q.z - o.z), q.y - o.y).normalize().multiplyScalar(0.019), w = 0.058 - 0.014 * clamp((j - 18) / 8); return [[-w, 1], [w, 1], [w, -1], [-w, -1]].map(([x, k]) => V(p.x + x, p.y + n.y * k, p.z + n.z * k)) }), (i, j) => (i > 1 ? 0x8d949a : tint(sapin, 0.72 + 0.1 * wave(j + s))), WOOD, false)
    b.box(s * 0.37, 0.02, 0.972, 0.114, 0.037, 0.02, tint(sapin, 0.6), 0.002, WOOD)
    b.box(s * 0.37, 0.365, -1.077, 0.09, 0.03, 0.03, tint(sapin, 0.8), 0.006, WOOD)
    for (const z of [-0.62, 0.62]) {
      b.pipe([V(s * 0.37, 0.03, z), V(s * 0.46, 0.5, z * 1.02), V(s * 0.5, 0.875, z * 1.04)], [0.03, 0.026, 0.024], tint(sapin, 0.84), WOOD, 8)
      for (const y of [0.13, 0.87]) b.pipe(array(26, (k) => V(s * (0.37 + 0.145 * clamp((y - 0.03) / 0.85)) + 0.036 * cos(k * 1.5), y - 0.03 + 0.0025 * k, z * 1.03 + 0.036 * sin(k * 1.5))), 0.0085, rouge, CLOTH, 5)
    }
    b.place(s * 0.5, 0.891, 0, [Math.PI / 2, 0, 0], () => b.lathe(0, 0, 0, [[-0.93, 0.002], [-0.925, 0.017], [-0.91, 0.022], [0, 0.027], [0.91, 0.022], [0.925, 0.017], [0.93, 0.002]], (i, j) => tint(sapin, 0.96 + 0.1 * wave(i)), WOOD, 12))
    for (const [, z] of PORTEURS.slice(0, 2)) b.place(s * 0.5, 0.891, z, [Math.PI / 2, 0, 0], () => b.lathe(0, 0, 0, [[-0.085, 0.027], [-0.08, 0.033], ...array(9, (j) => [-0.07 + 0.0175 * j, 0.031 + 0.003 * (j % 2)]), [0.08, 0.033], [0.085, 0.027]], 0xe9e3d2, CLOTH, 10))
    // A sledge that is not heard is a sledge that hits somebody.
    b.ball(s * 0.37, 0.3, -1.12, 0.034, 0.034, 0.034, 0xc79a3c, METAL, 12)
  }
  for (let i = 0; i < 5; i++) b.box(0, 0.063 + 0.003 * wave(i), -0.62 + 0.31 * i, 0.86, 0.034, 0.17, tint(sapin, 0.78 + 0.22 * wave(i * 5)), 0.008, WOOD)
  b.lathe(0, 0.08, 0, [[0, 0.24], [0.045, 0.24], [0.05, 0.2], [0.06, 0.19]], tint(sapin, 0.66), WOOD, 24)
  for (const s of [-1, 1]) b.box(s * 0.305, 0.19, 0, 0.055, 0.2, 0.2, tint(sapin, 0.9), 0.012, WOOD)
  b.pipe([V(-0.35, 0.2, 0), V(0.35, 0.2, 0)], 0.017, fer, METAL, 8)
}
// `n` ladders in one go: they share the same wood.
export function echelles(t, n) {
  const { ctx } = t, out = []
  let modele = null, traineau = null
  if (t.vu) {
    modele = echelle(null, ctx.game.celMat, { long: LONG })
    const b = new Batch(), s = (12.42 - 0.12) / CL
    // Two iron hooks, forged for this gutter: they knew its size.
    for (const e of [-1, 1]) {
      b.pipe(curve([V(e * 0.24, s - 0.1, 0.01), V(e * 0.24, s + 0.13, 0), V(e * 0.24, s + 0.17, -0.11), V(e * 0.24, s + 0.08, -0.22), V(e * 0.24, s - 0.05, -0.235)], 16), array(17, (i) => 0.015 - 0.0005 * i), fer, METAL, 8)
      b.pipe(array(20, (k) => V(e * 0.24 + 0.045 * cos(k * 1.6), s - 0.09 + 0.006 * k, 0.045 * sin(k * 1.6))), 0.009, rouge, CLOTH, 5)
    }
    // A band of their colour at the top, so that friends are not pushed by mistake.
    for (const e of [-1, 1]) for (const y of [LONG - 0.75, LONG - 0.62]) b.lathe(e * 0.24, y, 0, [[0, 0.03], [0.005, 0.034], [0.085, 0.034], [0.09, 0.03]], e * (y - LONG + 0.7) > 0 ? 0xe9e3d2 : 0x26365e, CLOTH, 10)
    b.mesh(modele, ctx.game.celMat)
    const l = new Batch()
    luge(l)
    traineau = maille(l, ctx.game.celMat)
  }
  for (let i = 0; i < n; i++) {
    const g = new Group(), s = new Group()
    g.rotation.order = 'ZXY'
    if (modele) g.add(...modele.clone().children), s.add(...traineau.clone().children), ctx.root.add(g, s)
    const E = {
      i, g, s, x: 0, z: 0, yaw: 0, lean: 0, phi: 0, v: 0, montre: false, haut: 0.12,
      // A point of the ladder: `l` metres up, `d` metres out from its face, `w` to the side.
      point(l, d = 0, w = 0, out = {}) {
        const sa = sin(E.lean), ca = cos(E.lean), sp = sin(E.phi), cp = cos(E.phi), y = l * ca + d * sa
        out.x = E.x + w * cp + y * sp, out.y = E.haut + y * cp - w * sp, out.z = E.z - l * sa + d * ca
        return out
      },
      // Where its top points: what a body standing on it calls up.
      axe: () => ({ x: sin(E.phi) * cos(E.lean), z: -sin(E.lean) }),
      pose() {
        g.visible = s.visible = E.montre
        g.position.set(E.x, E.haut, E.z)
        g.rotation.set(-E.lean, 0, -E.phi)
        s.position.set(E.x, 0, E.z)
        s.rotation.y = E.yaw
      },
    }
    E.pose()
    out.push(E)
  }
  t.props.add({ clear() { for (const E of out) E.g.removeFromParent(), E.s.removeFromParent(); for (const o of [modele, traineau]) o?.traverse((m) => m.geometry?.dispose()) } })
  return out
}
// Between two ladders of the last one: three ropes, and the knots of a city that knows knots.
export function amarres(t, E, ecart) {
  if (!t.vu) return null
  const b = new Batch()
  for (const [k, l] of [3.1, 7.6, 12.1].entries()) {
    const n = 18, creux = 0.1 + 0.05 * k
    b.pipe(array(n + 1, (i) => { const u = i / n; return V(-0.24 - (ecart - 0.48) * (1 - u), l - creux * 4 * u * (1 - u), 0.03 + 0.01 * sin(i)) }), 0.014, tint(corde, 0.95), CLOTH, 6)
    for (const x of [-0.24, -ecart + 0.24]) for (let q = 0; q < 3; q++) b.pipe(array(15, (i) => { const a = (i / 14) * TAU; return V(x + 0.05 * cos(a), l - 0.035 + 0.032 * q + 0.008 * sin(a), 0.05 * sin(a)) }), 0.0125, tint(corde, 0.88 + 0.05 * q), CLOTH, 5)
    b.pipe(curve([V(-0.29, l, 0.05), V(-0.33, l - 0.1, 0.08), V(-0.31, l - 0.26, 0.05)], 8), array(9, (i) => 0.013 - 0.001 * i), corde, CLOTH, 5)
  }
  const g = maille(b, t.ctx.game.celMat, E.g)
  g.visible = false
  return g
}

// ---- the stop, and the trestle a ladder comes to rest on ----------------------
export function butee(t) {
  if (!t.vu) return null
  const b = new Batch(), x = BOUT + 1.32
  b.place(x, 0.15, PIED, [Math.PI / 2, 0, 0.03], () => b.lathe(0, 0, 0, [[-0.92, 0.12], [-0.9, 0.155], ...array(7, (j) => [-0.8 + (1.6 * j) / 6, 0.158 + 0.006 * wave(j)]), [0.9, 0.155], [0.92, 0.12]], (i, j) => tint(0x6b4a30, 0.8 + 0.25 * wave(i * 3 + j)), WOOD, 18))
  for (const s of [-1, 1]) for (const e of [0.2, -0.19]) b.pipe([V(x + e, -0.2, PIED + s * 0.72), V(x + e * 0.92, 0.46, PIED + s * 0.72)], [0.03, 0.035], tint(sapin, 0.7), WOOD, 8)
  // Straw in front of it, for the shins.
  for (let i = 0; i < 26; i++) { const z = PIED - 0.75 + 1.5 * wave(i * 3.1), y = 0.07 + 0.24 * wave(i * 1.7); b.pipe([V(x - 0.2 - 0.06 * wave(i), y, z - 0.16), V(x - 0.21 - 0.05 * wave(i + 5), y + 0.05 * sin(i), z + 0.17)], [0.028, 0.02], tint(0xc9a75c, 0.8 + 0.3 * wave(i * 2)), CLOTH, 6) }
  // The trestle.
  const E = { x: BOUT + 6.5 * sin(COUCHE) * CL, y: 0.12 + 6.5 * cos(COUCHE) * CL - 0.17, z: PIED - 6.5 * SL }
  for (const s of [-1, 1]) for (const e of [-1, 1]) b.pipe([V(E.x + e * 0.52, 0, E.z + s * 0.62), V(E.x - e * 0.06, E.y + 0.03, E.z + s * 0.5)], [0.046, 0.04], tint(sapin, 0.74 + 0.1 * e), WOOD, 9)
  b.pipe([V(E.x, E.y - 0.02, E.z - 0.7), V(E.x, E.y - 0.02, E.z + 0.7)], 0.05, tint(sapin, 0.9), WOOD, 10)
  b.place(E.x, E.y + 0.01, E.z, [Math.PI / 2, 0, 0], () => b.lathe(0, 0, 0, [[-0.55, 0.07], [-0.5, 0.115], ...array(9, (j) => [-0.42 + 0.105 * j, 0.12 + 0.014 * (j % 2)]), [0.5, 0.115], [0.55, 0.07]], (i, j) => tint(0xc9a75c, 0.82 + 0.2 * wave(i * 5 + j)), CLOTH, 16))
  for (const z of [-0.36, 0, 0.36]) b.pipe(array(17, (i) => V(E.x + 0.138 * cos((i * TAU) / 16), E.y + 0.01 + 0.138 * sin((i * TAU) / 16), E.z + z)), 0.011, rouge, CLOTH, 5)
  const g = maille(b, t.ctx.game.celMat, t.ctx.root), me = { g, clear() { g.removeFromParent(), g.traverse((o) => o.geometry?.dispose()) } }
  t.props.add(me)
  return me
}

// ---- the nets of the florist --------------------------------------------------
// Two fishing nets sewn together, full to the brim. Low on the side people come
// from, high at the other end. `tombe(x, z, k)` is somebody landing.
export const FILET = { x0: -25.3, x1: -14.7, z0: 151.75, z1: 157.05 }
const F_ = FILET, ROSES = [0xf2b6c4, 0xe99bb0, 0xf7d3da, 0xd97f9a, 0xfbe8ea, 0xefadb0]
export function filet(t) {
  const { ctx, dust } = t, chocs = [], poids = []
  const bord = (u, v) => 1.02 + 2.05 * u + 0.14 * sin(u * Math.PI * 5) ** 2 * (4 * v * (1 - v) < 0.2 ? 1 : 0)
  const creux = (u, v) => 0.62 * (4 * u * (1 - u)) ** 0.6 * (4 * v * (1 - v)) ** 0.7
  // The bare net, then what lies on it.
  function maillon(x, z) {
    const u = clamp((x - F_.x0) / (F_.x1 - F_.x0)), v = clamp((z - F_.z0) / (F_.z1 - F_.z0)), k = Math.min(1, 9 * Math.min(u, 1 - u, v * 0.5, (1 - v) * 0.5) + 0.02)
    let y = bord(u, v) - creux(u, v)
    for (const p of poids) { const d = ((p.x - x) ** 2 + (p.z - z) ** 2) / 0.62; if (d < 7) y -= 0.15 * k * Math.exp(-d) }
    for (const c of chocs) { const d = Math.hypot(c.x - x, c.z - z), q = c.t * 7.4 - d * 1.5; if (q > 0) y -= k * c.k * Math.exp(-c.t * 1.9) * Math.exp(-d * d * 0.16) * sin(q) }
    return y
  }
  const tas = (u, v) => 0.34 * (4 * u * (1 - u)) ** 0.4 * (4 * v * (1 - v)) ** 0.5
  const me = {
    chocs, poids,
    // Where somebody sits: a little inside the petals.
    y(x, z) { const u = clamp((x - F_.x0) / (F_.x1 - F_.x0)), v = clamp((z - F_.z0) / (F_.z1 - F_.z0)); return maillon(x, z) + 0.45 * tas(u, v) },
    dedans: (x, z, m = 0.4) => ({ x: clamp(x, F_.x0 + m, F_.x1 - m), z: clamp(z, F_.z0 + m, F_.z1 - m) }),
    tombe(x, z, k = 0.5) {
      if (chocs.length > 9) chocs.shift()
      chocs.push({ x, z, k, t: 0 })
      const y = me.y(x, z)
      for (let i = 0; i < 26; i++) { const a = Math.random() * TAU, r = Math.random(); dust?.add(PETALE, x + 0.5 * r * cos(a), y + 0.15, z + 0.5 * r * sin(a), 1.7 * r * cos(a), 1.6 + 3.4 * Math.random() * (0.6 + k), 1.7 * r * sin(a), 2.2 + 2.6 * Math.random(), 0.075 + 0.05 * Math.random(), ROSES[(Math.random() * 6) | 0], { drag: 1.5, fall: 1.5 }) }
      sale = 3.2
    },
    pese(p) { poids.push(p), (sale = Math.max(sale, 0.1)) },
    leve(p) { const i = poids.indexOf(p); if (i >= 0) poids.splice(i, 1), (sale = Math.max(sale, 0.1)) },
    montre(on) { for (const m of [fixe, mou]) m && (m.visible = on) },
    clear() { for (const m of [fixe, mou]) m && (m.removeFromParent(), m.traverse((o) => o.geometry?.dispose())) },
  }
  let sale = 0.1, fixe = null, mou = null, P = null, base = null
  if (t.vu) {
    const b = new Batch(), W = F_.x1 - F_.x0, D = F_.z1 - F_.z0
    // Eight poles, guyed like the mast of a small boat.
    for (const s of [0, 1]) for (let i = 0; i < 4; i++) {
      const u = i / 3, x = F_.x0 + W * u, z = F_.z0 + D * s, h = bord(u, 0), q = s ? 1 : -1
      b.lathe(x, 0, z + 0.05 * q, [[-0.1, 0.05], ...array(Math.ceil(h / 0.36) * 2 + 1, (j) => [j * 0.18, 0.047 - 0.0022 * j + (j % 2 ? 0.006 : 0)]), [Math.ceil(h / 0.36) * 0.36 + 0.12, 0.03]], (a, j) => tint(bambou, (j % 2 ? 0.78 : 0.96) + 0.05 * wave(a + i * 3 + s)), WOOD, 11)
      b.pipe(array(22, (k) => V(x + 0.06 * cos(k * 1.5), h - 0.05 + 0.005 * k, z + 0.05 * q + 0.06 * sin(k * 1.5))), 0.012, corde, CLOTH, 5)
      if (s || i === 3) { b.pipe([V(x, h - 0.05, z + 0.05 * q), V(x + (i === 3 ? 0.9 : 0), 0.02, z + q * 1.15)], 0.011, corde, CLOTH, 5); b.pipe([V(x + (i === 3 ? 0.9 : 0), -0.1, z + q * 1.15), V(x + (i === 3 ? 0.94 : 0.02), 0.2, z + q * 1.2)], [0.02, 0.03], tint(sapin, 0.7), WOOD, 7) }
      b.pipe([V(x, h - 0.02, z + 0.05 * q), V(x, h - 0.05, z - 0.02 * q)], 0.012, corde, CLOTH, 5)
    }
    // The empty baskets that came with them.
    for (const [x, z, r, a] of [[-26.0, 158.0, 0.3, 0.1], [-25.3, 158.4, 0.27, 1.2], [-13.8, 156.2, 0.31, 0.5]]) b.place(x, 0, z, [a > 1 ? 1.35 : 0.04, a, 0], () => { b.lathe(0, a > 1 ? 0 : 0, 0, [[0.004, 0.02], [0.01, r * 0.8], [0.05, r * 0.84], [0.17, r * 0.95], [0.3, r], [0.33, r * 1.05], [0.35, r * 1.02], [0.33, r * 0.94], [0.17, r * 0.88], [0.06, r * 0.77], [0.05, 0.02]], (i, j) => tint(0xb98f52, (i + j) % 2 ? 0.76 : 1.02), CLOTH, 28) })
    fixe = maille(b, ctx.game.celMat, ctx.root)
    // Everything that gives way: built flat, then put at the height of the net.
    const m = new Batch(), NX = 27, NZ = 14
    const fil = (list, r, c) => m.pipe(list, r, c, CLOTH, 4)
    for (let i = 0; i <= NX; i++) fil(array(NZ * 2 + 1, (j) => V(F_.x0 + (W * i) / NX, 0, F_.z0 + (D * j) / (NZ * 2))), i % NX ? 0.0075 : 0.016, tint(0xcbb98d, 0.84 + 0.2 * wave(i)))
    for (let j = 0; j <= NZ; j++) fil(array(NX * 2 + 1, (i) => V(F_.x0 + (W * i) / (NX * 2), 0.004, F_.z0 + (D * j) / NZ)), j % NZ ? 0.0075 : 0.016, tint(0xcbb98d, 0.84 + 0.2 * wave(j + 40)))
    // The heap: one soft surface for its mass, and a thousand petals one by one.
    const nx = 60, nz = 30, h = (i, j) => { const u = i / nx, v = j / nz; return u * v * (1 - u) * (1 - v) === 0 ? 0.012 : tas(u, v) * (0.84 + 0.22 * sort(i * 3.7 + j * 91.1)) }
    m.skin(array(nz + 1, (j) => array(nx + 1, (i) => V(F_.x0 + 0.1 + ((W - 0.2) * i) / nx, h(i, j), F_.z1 - 0.1 - ((D - 0.2) * j) / nz))), (i, j) => { const c = ROSES[Math.floor(6 * sort(i * 1.3 + j * 77.7)) % 6]; return tint(c, 0.74 + 0.2 * sort(i * 5 + j * 31)) }, CLOTH, true, false)
    for (let i = 0; i < 2600; i++) {
      const u = 0.012 + 0.976 * sort(i), v = 0.02 + 0.96 * sort(i + 7001), a = i * 2.4, w = 0.036 + 0.03 * sort(i + 13), l = w * 1.45, y = tas(u, v) * 1.02 + 0.018, x = F_.x0 + 0.1 + (W - 0.2) * u, z = F_.z0 + 0.1 + (D - 0.2) * v, p = 0.03 * sin(i * 1.9), c = cos(a), s = sin(a)
      m.face(V(x - w * c, y - p, z + w * s), V(x + l * s, y + 0.03 * wave(i), z + l * c), V(x + w * c, y + p, z - w * s), V(x - l * s, y + 0.02, z - l * c), tint(ROSES[i % 6], 0.88 + 0.2 * wave(i * 7)), CLOTH)
    }
    mou = maille(m, ctx.game.celMat, ctx.root)
    const mesh = mou.children[0]
    mesh.frustumCulled = false
    P = mesh.geometry.attributes.position
    base = Float32Array.from(P.array)
  }
  // A coarse grid is enough for the eye, and costs nothing: 43 by 23 points.
  const GX = 42, GZ = 22, H = new Float32Array((GX + 1) * (GZ + 1))
  me.update = (dt) => {
    for (const c of chocs) c.t += dt
    while (chocs[0]?.t > 3) chocs.shift()
    if (!(sale > 0) || !P) return void (sale -= dt)
    sale -= dt
    const W = F_.x1 - F_.x0, D = F_.z1 - F_.z0
    for (let j = 0; j <= GZ; j++) for (let i = 0; i <= GX; i++) H[j * (GX + 1) + i] = maillon(F_.x0 + (W * i) / GX, F_.z0 + (D * j) / GZ)
    const Q = P.array
    for (let i = 0; i < Q.length; i += 3) {
      const u = clamp((base[i] - F_.x0) / W, 0, 0.99999) * GX, v = clamp((base[i + 2] - F_.z0) / D, 0, 0.99999) * GZ, a = u | 0, c = v | 0, p = u - a, q = v - c, o = c * (GX + 1) + a
      Q[i + 1] = base[i + 1] + (H[o] * (1 - p) + H[o + 1] * p) * (1 - q) + (H[o + GX + 1] * (1 - p) + H[o + GX + 2] * p) * q
    }
    P.needsUpdate = true
  }
  me.update(0)
  t.props.add(me)
  return me
}
