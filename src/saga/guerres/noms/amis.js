import { double, DEBOUT, LIBRE } from '../double.js'
import { nous, soignante } from './encre.js'
import { foulards } from './objets.js'
import { terne } from './terne.js'
import { NORD, R, ici, libre, local, oeil } from './lieu.js'

// The four of us, from the third moment on: the hero who is where the game says,
// except while a film holds them, and three friends who follow. Plus what every
// film needs: over a shoulder, from the side, and nobody in front of the lens.
const { hypot, sin, cos, min, max, abs, exp, atan2 } = Math
export const clamp = (v, a = 0, b = 1) => min(b, max(a, v)), lisse = (k) => { const x = clamp(k); return x * x * (3 - 2 * x) }, mix = (a, b, k) => a + (b - a) * k
export const loin = (a, b) => hypot(a.x - b.x, a.z - b.z)
export const xy = (x, z) => { const p = ici(x, z); return [p.x, p.z] }
// A place beside somebody, or the nearest one around them that is not up a stone, and
// that no friend has taken.
export function autour(H, x, z, pris = []) {
  for (const a of [0, 0.7, -0.7, 1.4, -1.4, 2.1, -2.1, 3.1]) {
    const p = { x: H.x + x * cos(a) - z * sin(a), z: H.z + x * sin(a) + z * cos(a) }
    if (libre(p.x, p.z) && !pris.some((o) => o.vise && loin(o.vise, p) < 0.7)) return p
  }
  return { x: H.x + x, z: H.z + z }
}
export const NOM = { kaede: 'Kaede', rino: 'Rinô', takeru: 'Takeru' }
const UNITES = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf'], DIZAINES = ['', '', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante']
export const nombre = (n) => (n < 20 ? UNITES[n] : n < 70 ? DIZAINES[Math.floor(n / 10)] + (n % 10 === 1 ? ' et un' : n % 10 ? '-' + UNITES[n % 10] : '') : 'trop')
export const Nombre = (n) => nombre(n).replace(/^./, (l) => l.toUpperCase())

// A camera that would be inside a rock comes back towards what it is looking at.
export function hors(de, vers) {
  const en = (u) => vers.map((v, i) => mix(v, de[i], u)), bon = (u) => { const p = en(u); return libre(p[0], p[2]) }
  if (!bon(0.2)) return de
  let u = 0.2
  while (u < 1 && bon(min(1, u + 0.04))) u += 0.04
  if (u >= 1) return de
  let a = u, c = u + 0.04
  for (let i = 0; i < 5; i++) { const m = (a + c) / 2; bon(m) ? (a = m) : (c = m) }
  const p = en(max(0.2, a - 0.05))
  return [p[0], mix(p[1], de[1], 0.7), p[2]]
}
// `ou`: where a friend starts, when it is not behind us. `tous`: who has to make room.
export function amis(t, ctx, tous, { depart, ou = {}, absents = [] }) {
  const { run } = t, flags = ctx.save?.flags ?? {}
  t.pose(R.x + depart.x, R.z + depart.z, depart.yaw)
  let F = { ...depart }, tourne = null
  const H = { ...depart, v: 0 }, moi = nous(t, R.x + H.x, R.z + H.z, depart.yaw)
  moi.marche = true
  moi.porte = () => ({ ...ici(H.x, H.z), y: H.y ?? 0, yaw: H.yaw, v: H.v })
  moi.tient(LIBRE, { vite: 12, sec: true })

  // Behind us, each in their own place. Takeru has asked which side.
  const g = run.takeru === 'cote', RANG = { kaede: [g ? 1.25 : -1.25, 0.5], rino: g ? [2.05, 1.15] : [1.2, 0.6], takeru: g ? [-1.1, 0] : [2.05, 1.1] }
  const rang = (id) => { const [r, a] = RANG[id]; return { x: H.x + r * cos(H.yaw) + a * sin(H.yaw), z: H.z - r * sin(H.yaw) + a * cos(H.yaw) } }
  const C = {}
  for (const id of ['kaede', 'rino', 'takeru']) {
    const p = ou[id] ?? rang(id), d = id === 'rino' ? soignante(t, ...xy(p.x, p.z), p.yaw ?? NORD, { ecrite: flags['noms.veille'] === 'ecrire' }) : double(t, id, ...xy(p.x, p.z), p.yaw ?? NORD)
    C[id] = { id, d, etat: absents.includes(id) ? 'perdu' : 'la', couleur: terne(t, d), get x() { return d.x - R.x }, get z() { return d.z - R.z } }
    if (C[id].etat === 'la') C[id].couleur.met(true, true)
    d.tient(DEBOUT, { sec: true })
  }
  // He was given two scarves, and nobody could tell him which one to take off.
  let deux = null
  if (t.vu && C.takeru.d.rig) (deux = foulards(ctx.game?.celMat)).position.set(0, C.takeru.d.rig.skull.position.y - 0.045, 0), C.takeru.d.rig.chest.add(deux)

  const place = (c) => { const q = rang(c.id); return (c.vise = autour(H, q.x - H.x, q.z - H.z, me.eux.filter((o) => o !== c && o.etat === 'la' && !o.occupe))) }
  let cote = 1, caches = []
  const me = {
    H, moi, C, eux: Object.values(C),
    la: (...ids) => ids.every((id) => C[id].etat === 'la'),
    get F() { return F },
    // Held somewhere by a film, or by what they are looking at.
    fixe(q) { F = { ...q }; Object.assign(H, q); t.pose(R.x + q.x, R.z + q.z, q.yaw); return me },
    lache() { if (F) t.pose(R.x + F.x, R.z + F.z, F.yaw), (H.yaw = F.yaw), (F = null) },
    regarde(yaw) { tourne = yaw },
    suis(dt) {
      const p = t.hero(), q = local(p)
      if (F) return Object.assign(H, { x: F.x, z: F.z, y: 0, v: 0 }), (H.yaw += atan2(sin(F.yaw - H.yaw), cos(F.yaw - H.yaw)) * (1 - exp(-dt * 12)))
      Object.assign(H, { x: q.x, z: q.z, y: p.y, v: p.speed ?? 0 })
      if (tourne !== null) H.yaw += atan2(sin(tourne - H.yaw), cos(tourne - H.yaw)) * (1 - exp(-dt * 10))
      else H.yaw = p.yaw
    },
    suit(dt) {
      for (const c of me.eux) {
        if (c.etat !== 'la' || c.occupe) continue
        c.pas = (c.pas ?? 0) - dt
        if (c.pas > 0) continue
        c.pas = 0.22
        const q = place(c), d = loin(q, c)
        if (d > 26) c.d.place(...xy(q.x, q.z), H.yaw)
        else if (d > (H.v > 0.5 ? 0.3 : 0.9) && libre(q.x, q.z)) c.d.va(...xy(q.x, q.z), clamp(max(H.v * 1.04, 1.5) + (d - 1) * 0.9, 1.3, 9), H.yaw)
      }
    },
    // People step aside from these points: [x, z, radius, force].
    ecarte(points, dt) {
      const k = dt * t.b.tempo * 4
      for (const f of tous) {
        if (f.assise || f.etat === 'scene' || f.fixe) continue
        const px = f.p.x - R.x, pz = f.p.z - R.z
        for (const [x0, z0, r, force = 7] of points) {
          const x = px - x0, z = pz - z0
          if (abs(x) > r || abs(z) > r) continue
          const l = hypot(x, z)
          if (l < r && l > 0.01) f.vx += (x / l) * (r - l) * force * k, f.vz += (z / l) * (r - l) * force * k
        }
      }
    },

    // ---- Pictures
    get cote() { return cote }, set cote(s) { cote = s },
    degage: (a, c, r = 0.62, garde = false) => () => {
      if (!garde) me.rends()
      const dx = c[0] - a[0], dz = c[2] - a[2], l2 = dx * dx + dz * dz || 1
      for (const f of tous) {
        if (f.vedette || f.membre?.la) continue // nobody pulls on a cloth from nowhere
        const p = local(f.p), u = clamp(((p.x - a[0]) * dx + (p.z - a[2]) * dz) / l2), d = hypot(p.x - a[0] - dx * u, p.z - a[2] - dz * u)
        if (d < r && f.shown !== false) f.shown = false, caches.push(f)
      }
    },
    rends() { for (const f of caches) f.shown = true; caches = [] },
    // From behind the shoulder of `a`, at the face of `c`.
    sur(a, c, { recul = 0.85, large = 0.62, ht = 1.58, vise = c.id === 'kaede' ? 1.5 : 1.42, fov = 33, avance = 0.12, sens = cote, ...reste } = {}) {
      const l = loin(a, c) || 1, u = { x: (c.x - a.x) / l, z: (c.z - a.z) / l }, n = { x: -u.z * sens, z: u.x * sens }
      const de = [a.x - u.x * recul + n.x * large, ht, a.z - u.z * recul + n.z * large], vers = [c.x, vise, c.z]
      return { de, vers, de2: [de[0] + u.x * avance, ht, de[2] + u.z * avance], fov, vide: 0.6, ...reste, quand: [[0, me.degage(de, vers)], ...(reste.quand ?? [])] }
    },
    // Where the game is looking from, to leave it and come back without a jump.
    objectif() {
      const { game, root } = ctx, p = game?.camera?.position, o = root?.position
      if (t.vu && p && o && typeof document !== 'undefined') {
        const a = game.camera.matrixWorld.elements, x = p.x - o.x - R.x, z = p.z - o.z - R.z
        return { de: [x, p.y, z], vers: [x - a[8] * 4, p.y - a[9] * 4, z - a[10] * 4], fov: game.camera.fov }
      }
      const vers = [H.x - sin(H.yaw), 1.3, H.z - cos(H.yaw)]
      return { de: hors([H.x + 3.4 * sin(H.yaw), 2.2, H.z + 3.4 * cos(H.yaw)], vers), vers, fov: 50 }
    },
    vue(a, b, k) { const e = lisse(k), m = (p, q) => p.map((v, i) => mix(v, q[i], e)), vers = m(a.vers, b.vers); return oeil(hors(m(a.de, b.de), vers), vers, mix(a.fov, b.fov, e)) },
    // From which side a noise comes, for whoever listens where we stand.
    pan: (x, z) => clamp(((x - H.x) * cos(H.yaw) - (z - H.z) * sin(H.yaw)) / max(5, hypot(x - H.x, z - H.z)), -1, 1) * 0.85,
    clear() {
      me.rends()
      deux?.removeFromParent()
      deux?.traverse((o) => o.geometry?.dispose())
    },
  }
  return me
}
