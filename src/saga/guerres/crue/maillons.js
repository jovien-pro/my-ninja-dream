import { clamp, mix } from '../../../geo.js'
import { CAP_NORD, deArete, surArete } from './terre.js'

// Fifteen people who hold hands on a ridge nobody sees. Each link is a hand's
// width of a spring: it wants an angle, gets there late, and never turns more
// than its neighbour allows, so the hands always meet. The hero is the end.
const { min, max, sin, cos, exp, hypot, sqrt, PI, atan2 } = Math
export const PAS = 1.24, SERRE = 1.03, DEPART = 0.4
const PLIS = 6, COUDE = 0.36 // how many links follow the hero, and how far one turns from the next
const doux = (k) => { const x = clamp(k); return x * x * (3 - 2 * x) }
const O = surArete(0, 0), E = surArete(1, 0), U = { x: E.x - O.x, z: E.z - O.z }, V = { x: -U.z, z: U.x }
// From the ridge to the map, and back.
export const monde = (s, e) => ({ x: O.x + U.x * s + V.x * e, z: O.z + U.z * s + V.z * e })
export const local = (p) => { const { s, ecart } = deArete(p.x, p.z); return { s, e: ecart } }

export function maillons(t, L, gens) {
  const { b } = t
  const me = {
    gens: [], a: [0], v: [0], l: [DEPART], pts: [], penche: 0, flot: 0, fin: { x: 0, z: 0, yaw: CAP_NORD },
    // What was said, and when: the word runs from the end to the bank.
    ordre: null, avant: null, tient: 3, memoire: false, trou: null, casse: null, houle: 0, temps: 0,
    get n() { return me.gens.length },
    get longueur() { return DEPART + PAS * me.gens.length },
  }
  const eau = (p) => b.eau.surface(p.x, p.z)
  // Feet on the ridge as long as the chin is dry; after that the water carries.
  const pied = (f, p) => max(t.sol(p.x, p.z), eau(p) - 1.24 * f.scale)
  function geste(f, nom, fade = 0.3) {
    if (f.main_ === nom) return
    f.main_ = nom
    b.joue(f, nom, { fade, tenir: true, vite: 0.86 + 0.28 * f.grain })
  }
  function prepare(f) {
    Object.assign(f, { shown: true, etat: 'scene', nage: false, sec: true, tient: true, solide: false, but: null, regard: null, glisse: null, vx: 0, vz: 0, main_: null, serre: 0 })
    return f
  }
  // Somebody becomes the last link. `de`: where he comes from; the chain gives
  // way, and the hero goes one step further out.
  me.ajoute = (f, { sec = false } = {}) => {
    prepare(f)
    f.vient = sec ? null : { x: f.p.x, y: f.p.y, z: f.p.z, k: 0 }
    me.gens.push(f)
    const k = me.gens.length
    me.a[k] = me.a[k - 1] ?? 0, (me.v[k] = 0), (me.l[k] = sec ? PAS : 0.05)
    return f
  }
  // One of them lets go, and the next in line is somebody else.
  me.remplace = (f, g) => {
    const i = me.gens.indexOf(f)
    if (i < 0) return
    prepare(g), (g.vient = { x: g.p.x, y: g.p.y, z: g.p.z, k: 0 }), (me.gens[i] = g)
  }
  // The word leaves the mouth of the hero.
  // `memoire`: whoever has not heard the new one yet still holds for the old one.
  me.crie = () => { me.avant = me.memoire ? me.ordre : null, (me.ordre = { t: me.temps, au: -1 }) }
  // 0…1: is this one holding on, now or in `dans` seconds?
  me.serre = (i, dans = 0) => {
    return [me.ordre, me.avant].some((o) => { const a = o ? me.temps + dans - o.t - 0.1 * (me.gens.length - 1 - i) : -1; return a >= 0 && a <= me.tient })
  }
  // The first link, from the hero, that nobody warned in time; −1: all hold.
  // Nobody at all: it is the middle that opens, where the most of it pulls.
  me.faible = () => {
    const n = me.gens.length, non = me.gens.map((_, i) => !me.serre(i))
    if (!non.includes(true)) return -1
    if (!non.includes(false)) return max(1, Math.round(n * 0.5))
    let i = n - 1
    while (i >= 0 && !non[i]) i--
    return clamp(i + 1, 1, n - 1)
  }
  // From link `k` on, they are a raft of arms, and the hero is its oar.
  me.ouvre = (k, elan = 2.6) => { me.casse = { k, dx: 0, dz: 0, vx: V.x * elan + U.x * 0.4, vz: V.z * elan + U.z * 0.4, age: 0, reprise: 0 } }
  // The boat: two doors hung on the bank and on the tree. `g`: metres between
  // the last of the one and the first of the other.
  me.bat = (k, g = PAS) => { me.trou = { k, g, but: g, vite: 2 } }
  me.referme = () => (me.trou = null)

  // How far each one hangs down the current, for a gap of `g` metres.
  const forme = (i) => doux((i + 1) / 3.4)
  const battant = (L1, n, a) => { let s = 0, e = 0; for (let i = 0; i < n; i++) { const q = a * forme(i), l = i ? PAS : L1; s += l * cos(q), (e += l * sin(q)) } return { s, e } }
  const angle = (L1, n, e) => { let lo = 0, hi = 1.25; for (let i = 0; i < 16; i++) { const m = (lo + hi) / 2; battant(L1, n, m).e < e ? (lo = m) : (hi = m) } return (lo + hi) / 2 }
  function portes_(o) {
    const n = me.gens.length, g1 = o.k, g2 = n - o.k, S = DEPART + PAS * n // where the right half is hooked: a hand on the trunk
    let lo = 0, hi = 6.4, A = 0, B = 0
    for (let i = 0; i < 14; i++) {
      const e = (lo + hi) / 2
      A = angle(DEPART + 0.01, g1, e), (B = angle(PAS, g2, e))
      S - battant(DEPART + 0.01, g1, A).s - battant(PAS, g2, B).s < o.g ? (lo = e) : (hi = e)
    }
    const P = []
    let s = 0, e = 0
    for (let i = 0; i < g1; i++) { const q = A * forme(i), l = i ? PAS : DEPART; s += l * cos(q), (e += l * sin(q)), (P[i] = { s, e, a: q }) }
    s = S, e = 0
    for (let i = 0; i < g2; i++) { const q = B * forme(i); s -= PAS * cos(q), (e += PAS * sin(q)), (P[n - 1 - i] = { s, e, a: -q }) }
    return P
  }

  me.update = (dt) => {
    me.temps += dt
    const n = me.gens.length, o = me.trou
    if (o) o.g += (o.but - o.g) * (1 - exp(-dt * o.vite))
    // ---- the angles: a branch, thick at one end
    const plis = min(PLIS, n + 1), pousse = me.flot, P = []
    for (let k = 0; k <= n; k++) {
      const u = clamp((k - (n - plis)) / plis), bout = u ** 1.25
      // It hangs a little, and more when the river leans on it.
      const ventre = (0.1 + 0.34 * pousse) * cos((PI * (k + 0.5)) / (n + 1)) * (1 - 0.6 * bout) + 0.02 * sin(me.temps * 1.1 + k * 0.7)
      const but = ventre + bout * (1.06 * me.penche + 0.12 + 0.3 * pousse), K = mix(30, 9, u), D = 1.25 * sqrt(K)
      me.v[k] += (K * (but - me.a[k]) - D * me.v[k]) * dt
      me.a[k] += me.v[k] * dt
      if (k) { const d = me.a[k] - me.a[k - 1], q = clamp(d, -COUDE, COUDE); if (q !== d) me.a[k] = me.a[k - 1] + q, (me.v[k] *= 0.6) }
      const serre = k && k < n ? min(me.gens[k - 1].serre, me.gens[k].serre) : k ? me.gens[n - 1].serre * 0.5 : 0, l = k ? mix(PAS, SERRE, serre) : DEPART
      me.l[k] += (l - me.l[k]) * (1 - exp(-dt * (me.l[k] < 0.9 * l ? 4.5 : 12)))
    }
    if (o) portes_(o).forEach((p) => P.push({ ...monde(p.s, p.e), a: p.a }))
    else {
      let s = 0, e = 0
      for (let k = 0; k <= n; k++) { s += me.l[k] * cos(me.a[k]), (e += me.l[k] * sin(me.a[k])), P.push({ ...monde(s, e), a: me.a[k] }) }
    }
    // ---- a piece that has come off
    const c = me.casse
    if (c) {
      c.age += dt
      const j = P[c.k - 1], cx = b.eau.courant(j.x, j.z), rame = 3.1 * me.penche, frein = exp(-dt * 1.5)
      if (c.reprise) { const k = 1 - exp(-dt * 7); c.dx -= c.dx * k, (c.dz -= c.dz * k); if ((c.reprise += dt) > 0.6) me.casse = null }
      else {
        // The current takes them, their feet slow them down, the hero rows.
        const aide = doux((c.age - 5) / 3)
        c.vx = c.vx * frein + (cx.x * 0.55 * (1 - aide) + V.x * rame - c.dx * 0.9 * aide) * (1 - frein), (c.vz = c.vz * frein + (cx.z * 0.55 * (1 - aide) + V.z * rame - c.dz * 0.9 * aide) * (1 - frein))
        const e0 = c.dx * V.x + c.dz * V.z
        c.dx += c.vx * dt, (c.dz += c.vz * dt)
        const e1 = c.dx * V.x + c.dz * V.z, loin = hypot(c.dx, c.dz)
        if (loin > 6.5) c.dx *= 6.5 / loin, (c.dz *= 6.5 / loin)
        if (c.age > 0.7 && (loin < 1.15 || e0 * e1 < 0)) c.reprise = 0.001, me.recolle?.(c)
      }
      for (let k = c.k; k < P.length; k++) P[k].x += c.dx, (P[k].z += c.dz)
    }
    // ---- everybody at his place
    for (let i = 0; i < n; i++) {
      const f = me.gens[i], p = P[i], q = P[i + 1] ?? p, a = o ? p.a : (p.a + (q.a ?? p.a)) / 2, on = me.serre(i)
      f.serre += ((on ? 1 : 0) - f.serre) * (1 - exp(-dt * (on ? 16 : 5)))
      let y = pied(f, p), x = p.x, z = p.z
      if (f.vient) {
        const w = f.vient, k = doux((w.k += dt / 0.75))
        x = mix(w.x, x, k), (z = mix(w.z, z, k)), (y = mix(w.y, y, k))
        if (w.k >= 1) f.vient = null
      }
      f.p.set(x, y, z), Object.assign(f, { gy: y, saut: 0, hx: x, hz: z, vx: 0, vz: 0 })
      if (!f.libre_) f.yaw = CAP_NORD - a
      if (f.muet_) continue
      const profond = eau(p) - t.sol(p.x, p.z) > 0.55
      geste(f, on ? 'serree' : i === n - 1 && !o && profond ? 'dernier' : 'farandole', on ? 0.16 : 0.45)
    }
    const h = o ? { ...monde(DEPART + PAS * n, 0), a: 0 } : P[n]
    Object.assign(me.fin, { x: h.x, z: h.z, yaw: CAP_NORD - h.a * 0.7, a: h.a })
    me.pts = P
    // Mouth to mouth: the voice goes along with it.
    if (me.ordre) {
      const au = min(n - 1, Math.floor((me.temps - me.ordre.t) / 0.1))
      while (me.ordre.au < au) { me.ordre.au++; me.passe?.(n - 1 - me.ordre.au, me.ordre.au) }
      if (me.temps - me.ordre.t > me.tient + 0.1 * n + 0.4) me.ordre = me.avant = null
    }
  }
  // Where a hand is, for a double, a rope or a lamp. `cote` −1 left, 1 right.
  // The same places as in the three gestures: a raised fist is nearer the head.
  me.main = (i, cote, h = null) => { const f = me.gens[i], g = f.main_, c = cos(f.yaw), s = sin(f.yaw), d = (g === 'serree' ? 0.5 : g === 'dernier' && cote > 0 ? 0.5 : 0.62) * cote * f.scale; h ??= g === 'serree' ? 1.12 : g === 'dernier' && cote > 0 ? 1.5 : 1.2; return { x: f.p.x + c * d - s * 0.08, y: f.p.y + h * f.scale, z: f.p.z - s * d - c * 0.08 } }
  // Along the bodies, on the side that is not the river: 0 the bank, 1 the end.
  me.long = (k, e = 0.72) => {
    const P = me.pts, q = clamp(k) * (P.length - 1), i = min(P.length - 2, Math.floor(q)), u = q - i, a = P[max(0, i)], c = P[i + 1] ?? a, an = mix(a.a, c.a, u)
    return { x: mix(a.x, c.x, u) + (V.x * cos(an) - U.x * sin(an)) * e, z: mix(a.z, c.z, u) + (V.z * cos(an) - U.z * sin(an)) * e, yaw: CAP_NORD - an + PI / 2 }
  }
  for (const f of gens) me.ajoute(f, { sec: true })
  me.update(1e-4)
  return me
}
export { U, V }
