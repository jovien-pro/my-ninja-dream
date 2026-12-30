import { TAU, clamp, cos, mix, sin } from '../../../geo.js'
import { porte } from '../armee/flotte.js'
import { toit, tonneau } from './epaves.js'
import { pose } from './objets.js'
import { flotte } from './onde.js'
import { BOIS, POIRIER } from './terre.js'

// Whatever floats and carries people: the doors of a hamlet, a barrel, half a
// roof. The water takes them where it wants. A jump sends them the other way.
const { min, max, hypot, exp, atan2 } = Math
const wave = (i) => 0.5 + 0.5 * sin(i * 78.233 + 1.7)
const doux = (k) => { const x = clamp(k); return x * x * (3 - 2 * x) }
const d = (a, b) => hypot(a.x - b.x, a.z - b.z)
export const PRISE = 1.8, PLEINE = 4, POUSSEE = 6, SEC = 1, NOIR = 562
// `haut`: where the feet are, above the water. `places`: to the right, forwards.
const SORTES = {
  porte: { make: porte, poids: 0.75, haut: 0.1, r: 1.25, places: [[-0.23, 0.76], [0.23, -0.76], [0.24, 0.72], [-0.24, -0.72]] },
  tonneau: { make: tonneau, poids: 0.5, haut: 0.33, r: 1, places: [] },
  toit: { make: toit, poids: 0.88, haut: 0.42, r: 1.55, places: [] },
}
const TEINTES = [0x9c6a3e, 0x7f5a3c, 0x8a4f34, 0x5c6a58, 0x6e5a72, 0xa9824e]

//   monte(o, f)      somebody has just got on       touche(o)   the bottom is under it
//   debarque(f, o)   feet on the ground again       perd(f, o)  too far, in the dark
export function radeaux(t, { monte = () => {}, touche = () => {}, debarque = () => {}, perd = () => {} } = {}) {
  const { b } = t, tous = []
  let rang = 0
  const fond = (p) => (b.eau ? b.eau.surface(p.x, p.z) - t.sol(p.x, p.z) : 0)
  const local = (o, [a, c]) => { const k = cos(o.yaw), s = sin(o.yaw); return { x: o.x + k * a - s * c, z: o.z - s * a - k * c } }
  // Down at one end, up at the other: `a` to the right, `c` forwards.
  const tape = (o, a, c, k = 1) => { o.vr -= a * 1.5 * k, (o.vt -= c * 0.9 * k) }
  const me = {
    tous, fond, local, tape,
    ajoute(sorte, { x, z, yaw = TAU * t.hasard(), gens = 0, guide = null, libre = 1, lourde = 0, ...plus }) {
      const S = SORTES[sorte], n = rang++, o = { sorte, S, x, z, yaw, gens: [], r: S.r, haut: S.haut, guide, libre, lourde, phase: n * 1.7, rx: 0, rz: 0, vr: 0, vt: 0, hisse: 0.4, sort: 0, age: 0, hero: false, ...plus }
      flotte(t, o, { poids: S.poids, tour: (n % 2 ? 1 : -1) * (0.13 + 0.12 * wave(n)) })
      o.y = (b.eau?.surface(x, z) ?? 0) - 0.02
      o.g = pose(t, S.make, { x, y: o.y, z, yaw }, { seed: n + 2, teinte: TEINTES[n % 6] })
      tous.push(o)
      return o
    },
    // Whoever is still on it goes with it.
    retire(o) {
      const i = tous.indexOf(o)
      if (i < 0) return
      tous.splice(i, 1), o.g.retire?.()
      for (const f of o.gens.splice(0)) f.shown = false, (f.monte = null)
    },
    // Somebody already on it, or who gets on now (`k` 0).
    pose(o, f, k = 1) {
      f.monte = { o, i: o.S.places.findIndex((_, i) => !o.gens.some((g) => g.monte.i === i)), k, x: f.p.x, y: f.p.y, z: f.p.z }
      o.gens.push(f)
      Object.assign(f, { etat: 'scene', nage: false, sec: true, tient: true, solide: false, but: null, regard: null, vx: 0, vz: 0 })
      b.joue(f, 'rendu', { fade: k ? 0 : 0.35, tenir: true })
    },
    // Six metres, and slower and slower: water never stops anything at once.
    pousse(o, x, z, k = 1) {
      const l = hypot(x, z) || 1, v = POUSSEE * mix(1.6, 0.5, o.S.poids) * k * (o.lourde ? 0.5 : 1)
      o.vx += (x / l) * v, (o.vz += (z / l) * v)
      tape(o, 0, (0.6 * (sin(o.yaw) * x + cos(o.yaw) * z)) / l, 1.4)
    },
    lache(o) { o.guide = o.suite = null, (o.libre = 1), delete o.rame },
    // Where it would go, if one jumped towards (x, z) now.
    ira(o, x, z) { const l = hypot(x, z) || 1, k = POUSSEE * (o.lourde ? 0.5 : 1); return { x: o.x - (x / l) * k, z: o.z - (z / l) * k } },
    // The nearest place where people find their feet, all around or that way only.
    rive(o, vers = null, far = 34) {
      let best = null
      for (let r = 0; r <= far && !best; r += 2) for (let i = 0; i < 20; i++) {
        const a = (i * TAU) / 20, p = { x: o.x + r * cos(a), z: o.z + r * sin(a) }
        if (vers && r && cos(a) * vers.x + sin(a) * vers.z < 0.6) continue
        if (fond(p) < SEC - 0.06 && (!best || p.x < best.x)) best = { ...p, d: r }
      }
      return best
    },
    // Pushed the right way, they see the bank and put their hands in the water.
    rame(o, x = 0, z = 0) {
      const l = hypot(x, z), p = o.gens.length ? me.rive(o, l ? { x: -x / l, z: -z / l } : null) : null
      if (!p) return me.lache(o), false
      const k = 4 / max(1, p.d)
      o.guide = { x: p.x + k * (p.x - o.x), z: p.z + k * (p.z - o.z), v: o.lourde ? 1.15 : 1.75 }, (o.rame ??= 0), (o.libre = 0.12)
      return true
    },
    proche(p, far = 9, bon = () => true) { let best = null; for (const o of tous) { const l = d(o, p); if (l < far && bon(o)) far = l, (best = o) } return best },
    update(dt, nageurs = []) {
      for (const o of [...tous]) {
        o.age += dt
        o.va(dt)
        if (o.guide) {
          const l = d(o.guide, o) || 1, k = 1 - exp(-dt * 1.4), v = o.guide.v ?? 2.6
          o.vx += ((v * (o.guide.x - o.x)) / l - o.vx) * k, (o.vz += ((v * (o.guide.z - o.z)) / l - o.vz) * k)
          // Every stroke is a small one: eight hands, and nobody counts.
          if (o.rame !== undefined && (o.rame -= dt) < 0) o.rame = 0.9, tape(o, 0.12 * (wave(o.age * 9) - 0.5), 0.12, 1), t.son.ploc?.(d(o, t.hero()) + 3)
          if (l < 2) { if (o.rame !== undefined) me.rame(o); else if (!(o.guide = o.suite?.shift() ?? null)) me.lache(o) }
        }
        // Trunks stand in the lake, and other doors.
        for (const a of [...BOIS, { ...POIRIER, r: 0.4 }]) { const l = d(a, o), g = a.r + 0.95; if (l < g && l > 0.01) o.x = a.x + ((o.x - a.x) * g) / l, (o.z = a.z + ((o.z - a.z) * g) / l), choc(o, (o.x - a.x) / l, (o.z - a.z) / l) }
        for (const q of tous) if (q !== o) { const l = d(q, o), g = 0.8 * (q.r + o.r); if (l < g && l > 0.01) { const k = (g - l) * 0.5; o.x += ((o.x - q.x) / l) * k, (o.z += ((o.z - q.z) / l) * k); choc(o, (o.x - q.x) / l, (o.z - q.z) / l) } }
        // Springs: whoever gets on makes it dip.
        o.vr += (-o.rz * 34 - o.vr * 3.2) * dt, (o.rz += o.vr * dt)
        o.vt += (-o.rx * 40 - o.vt * 3.2) * dt, (o.rx += o.vt * dt)
        o.y += (o.lourde && o.gens.length ? -0.06 : 0) - 0.012 * o.gens.length * (o.lourde ? 0 : 1)
        o.g.position.set(o.x, o.y + 0.055, o.z)
        o.g.rotation.set(clamp(o.tangage + o.rx, -0.35, 0.35), o.yaw, clamp(o.roulis + o.rz, -0.35, 0.35), 'YXZ')
        sur(o, dt)
        o.hisse -= dt
        const h = fond(o)
        if (o.gens.length && h < SEC && !o.garde) {
          if (!o.sort) touche(o), t.son.bois(o.gens.length ? 6 : 12, 0.5)
          o.sort += dt
          o.vx *= exp(-dt * 2.6), (o.vz *= exp(-dt * 2.6))
          if (o.sort > 0.35 && o.gens.every((f) => f.monte.k >= 1)) o.sort = 0.02, descend(o), !o.gens.length && me.lache(o)
        } else if (h >= SEC) o.sort = 0
        if (o.gens.length && o.z > NOIR && !o.hero) for (const f of o.gens) if (!f.perdu) f.perdu = true, perd(f, o)
        if (o.z > NOIR + 26 && !o.hero) me.retire(o)
        // Four at most, one at a time, and nobody has to be asked.
        if (o.S.places.length && o.gens.length < (o.places ?? PLEINE) && o.hisse <= 0 && h > SEC + 0.1) {
          let best = null, far = PRISE
          for (const f of nageurs) if (f.nage && !f.monte && !f.sauve && !f.perdu) { const l = d(f.p, o); if (l < far) far = l, (best = f) }
          if (best) {
            me.pose(o, best, 0), (o.hisse = 0.55)
            const [a, c] = o.S.places[best.monte.i]
            tape(o, a * 2, c * 1.2, 1.1), t.son.plouf(d(best.p, t.hero()), 0.35), monte(o, best)
          }
        }
      }
    },
    clear() { for (const o of [...tous]) me.retire(o) },
  }
  function choc(o, x, z) {
    const v = o.vx * x + o.vz * z
    if (v < 0) o.vx -= 1.3 * v * x, (o.vz -= 1.3 * v * z)
    if (v < -0.9 && o.age - (o.toque ?? -9) > 1) o.toque = o.age, t.son.bois(d(o, t.hero()), min(1, -v * 0.4)), tape(o, 0.3, 0.3)
  }
  // The passengers go where the wood goes, kneeling, and look at whoever pushed them.
  function sur(o, dt) {
    const h = t.hero()
    for (const f of o.gens) {
      const m = f.monte, p = local(o, o.S.places[m.i]), q = doux(m.k), [a, c] = o.S.places[m.i]
      const y = o.y + o.haut + (o.rz + o.roulis) * a + (o.rx + o.tangage) * c
      if (m.k < 1) m.k = min(1, m.k + dt / 0.8), (f.p.x = mix(m.x, p.x, q)), (f.p.z = mix(m.z, p.z, q)), (f.p.y = mix(m.y, y, doux(m.k * 1.5)))
      else f.p.set(p.x, y, p.z)
      Object.assign(f, { gy: f.p.y, saut: 0, hx: f.p.x, hz: f.p.z, vx: 0, vz: 0, pas: 0 })
      const l = d(f.p, h)
      f.regard = l < 26 && l > 0.3 ? { x: h.x, z: h.z } : { x: 2 * f.p.x - o.x, z: 2 * f.p.z - o.z }
    }
  }
  function descend(o) {
    const f = o.gens.shift()
    if (!f) return
    f.monte = null
    Object.assign(f, { etat: 'libre', sec: false, tient: false, solide: true, pas: undefined, regard: null })
    b.libre(f), b.pose(f)
    tape(o, 0.3, 0.3, 0.8), t.son.ploc?.(d(f.p, t.hero()))
    debarque(f, o)
  }
  t.props.add({ update() {}, clear: () => me.clear() })
  return me
}
export const cap = (de, vers) => atan2(de.x - vers.x, de.z - vers.z)
export const tour = (a) => atan2(sin(a), cos(a))
