import { Group } from 'three'
import { Batch, CLOTH, V, array, tint } from '../../../geo.js'
import { compagnon as suivre } from '../compagnon.js'
import { visages } from '../visages.js'
import { marmite } from '../armee/cuisine.js'
import { perce } from '../armee/nuancier.js'
import { bloc, chaise, eboulis, roche, tambour, tente, tronc } from '../armee/decor.js'
import { CAMPS } from '../bataille.js'

// The meadow at the foot of the pass, and who stands on it. Indigo is the
// camp of Kiyose, from the village; brick came down from the pass with Oren.
export const C = { x: -1275, z: -1105 } // nothing grows within twenty metres
export const OUEST = Math.PI / 2, EST = -Math.PI / 2, NORD = 0, SUD = Math.PI
export const DEPART = { x: -1211, z: -1090.5, yaw: 1.35 }
export const TAMBOUR = { x: -1307, z: -1112, yaw: OUEST }
export const TENTE = { x: -1288, z: -1078, yaw: 0 }
// The road of the indigo column, from the camp to the meadow.
export const ROUTE = [[-1196, -1087], [-1211, -1091], [-1226, -1096.5], [-1243, -1098.5], [-1259, -1103.5]]
const cum = ROUTE.reduce((a, [x, z], i) => [...a, i ? a[i - 1] + Math.hypot(x - ROUTE[i - 1][0], z - ROUTE[i - 1][1]) : 0], [])
export const LONG = cum.at(-1)
export function route(s, side = 0) {
  let i = 1
  while (i < ROUTE.length - 1 && s > cum[i]) i++
  const [a, b] = [ROUTE[i - 1], ROUTE[i]], k = (s - cum[i - 1]) / (cum[i] - cum[i - 1]), l = cum[i] - cum[i - 1], dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l
  return { x: a[0] + (b[0] - a[0]) * k - dz * side, z: a[1] + (b[1] - a[1]) * k + dx * side, yaw: Math.atan2(-dx, -dz) }
}
export const NOMS = {
  indigo: ['Kenta', 'Sen', 'Mutsu', 'Aoi', 'Tokuro', 'Rei', 'Nami'],
  indigo2: ['Uta', 'Hideo', 'Koto', 'Benzo', 'Shiho', 'Yori'],
  brique: ['Isuka', 'Tama', 'Kenta', 'Tomeo', 'Miho', 'Tazu'],
  brique2: ['Kikuno', 'Roku', 'Azami', 'Jin', 'Hisae', 'Wakaba', 'Ume'],
  brique3: ['Tatsuo', 'Tokie', 'Haruo', 'Mitsue', 'Toma'],
}
// First names learnt on the ridge during the Chûnin exam (`chunin.col`), if it
// was played. The two Kentas are left out: that name belongs to the last phase.
const CRETE = { tomoe: 'Tomoe', shinta: 'Shinta', ryota: 'Ryôta', ginji: 'Ginji' }
export function connus(ctx) {
  const v = ctx?.save?.flags?.['chunin.col'], list = typeof v === 'string' ? v.split(/[\s,]+/) : Array.isArray(v) ? v : []
  return list.map((k) => CRETE[k]).filter(Boolean)
}
export const EN_FACE = 34 // people in the first ranks of each camp

// The line of a camp across the meadow, facing the other one.
export function ligne(t, camp, { n = EN_FACE, recul = 17, cols = 17, portes = 0, x = C.x, z = C.z } = {}) {
  const side = camp ? -1 : 1, e = t.b.escouade({ x: x + side * recul, z, yaw: camp ? EST : OUEST, cols, ecart: 1.75, rang: 1.6 })
  for (let i = 0; i < n; i++) {
    const q = e.spot(i, n), h = t.hasard
    e.ajoute(t.b.recrute({ camp, x: q.x + 0.7 * (h() - 0.5), z: q.z + 0.7 * (h() - 0.5), yaw: q.yaw + 0.3 * (h() - 0.5), kit: i < portes ? 'porte' : undefined }))
  }
  return e
}
export function bannieres(t, camp, open = 1, x = C.x + (camp ? -21 : 20)) {
  const list = camp ? ['brique', 'brique2', 'brique3'] : ['indigo', 'indigo2']
  return list.map((k, i) => {
    const z = C.z + (i - (list.length - 1) / 2) * 7.5, p = t.b.recrute({ camp, x, z, yaw: camp ? EST : OUEST, kit: 'etendard', extra: ['foulard'] })
    p.etat = 'garde'
    return Object.assign(t.etendard({ names: [...NOMS[k]], camp: CAMPS[camp], x, z, yaw: camp ? EST : OUEST, open, porteur: p }), { porteur: p })
  })
}
// Gombei took his own front door off its hinges. The key is still in the lock.
export function gombei(t, x, z, yaw = OUEST) {
  return t.b.recrute({ camp: 0, x, z, yaw, kit: 'porte', body: 1, nom: 'Gombei', extra: ['foulard'], size: 1.07, habits: { haut: 0x8d6a3e, bas: 0x3f4650, cheveux: 0x2b201b, peau: 0xe0ac84 } })
}
export function lesTambours(t, { indigo = false } = {}) {
  if (!t.vu) return { oren: { frappe() {}, battre() {}, position: TAMBOUR }, clear() {} }
  const oren = tambour(t.ctx.root, t.ctx.game.celMat)
  oren.position.set(TAMBOUR.x, t.sol(TAMBOUR.x, TAMBOUR.z), TAMBOUR.z)
  oren.rotation.y = TAMBOUR.yaw
  const p = { oren, update: (dt) => oren.battre(dt * t.b.tempo), clear() { oren.removeFromParent(), oren.traverse((o) => o.geometry?.dispose()) } }
  t.props.add(p)
  void indigo
  return p
}
const pose = (t, make, at) => {
  if (!t.vu) return { position: { ...at, y: 0 }, visible: true }
  const g = make(t.ctx.root, t.ctx.game.celMat)
  if (!at.fixe) g.position.set(at.x, t.sol(at.x, at.z), at.z)
  g.rotation.y = at.yaw ?? 0
  t.props.add({ clear() { g.removeFromParent(), g.traverse((o) => o.geometry?.dispose()) } })
  return g
}
// The two generals. One sold fish until last week, the other taught reading.
export const CHEFS = {
  dojima: { ...visages.dojima, role: 'Général, ancien poissonnier', body: { look: visages.dojima.look, kind: 3, seed: 41 }, color: 0x3a4a78 },
  sadae: { ...visages.sadae, role: 'Générale, ancienne institutrice', body: { look: visages.sadae.look, kind: 8, seed: 19 }, color: 0xa5482c },
}
// Taller than a person: the camera looks through them, see `perce`. A stone twice the
// size of somebody still filled half the picture around the hole: the hole is wider here,
// and what is almost against the lens is not drawn at all.
const large = (m) => {
  const de = ['near<.34+.5*hash(gl_FragCoord.xy)', 'distance(p,eye)<1.2+.9*hash(gl_FragCoord.yx)'], a = ['near<.7+1.1*t*hash(gl_FragCoord.xy)+.5*t', 'distance(p,eye)<2.6+1.5*hash(gl_FragCoord.yx)']
  if (de.every((s) => m.fragmentShader.includes(s))) de.forEach((s, i) => (m.fragmentShader = m.fragmentShader.replace(s, a[i])))
  else console.warn('lieu: le voile des rochers a changé de forme')
  return m
}
export const laRoche = (t, at, size, seed) => pose(t, (r, m) => roche(r, (t.perce ??= large(perce(m))), size, seed), at)
// What stops the hero in a stone, and lets the camera and the ground be.
export const pleine = (o, h) => ({ ...o, h, a: 0, surface: (x, z, feet, point) => (point ? -1e4 : h) })
export const leBloc = bloc
export const lesPierres = (t, list) => pose(t, (r, m) => eboulis(r, m, list), { x: 0, z: 0, fixe: true })
export const leTronc = (t, at, long, r, seed) => pose(t, (root, m) => tronc(root, m, long, r, seed), at)
export const laTente = (t) => pose(t, tente, TENTE)
export const laMarmite = (t, at) => pose(t, marmite, at)
// One straw sandal, plaited, its red strap still tied. It has already flown today.
export const laSandale = (t, at) => pose(t, (parent, m) => {
  const b = new Batch(), g = new Group(), paille = 0xcaa662, large = (u) => 0.052 * Math.sqrt(Math.max(0.02, 1 - (2 * u - 1) ** 4)) * (1 - 0.16 * Math.cos(Math.PI * u))
  b.skin(array(15, (j) => {
    const u = j / 14, z = 0.29 * (u - 0.5), w = large(u), y = 0.012 * (2 * u - 1) ** 2
    return [V(w, y, z), V(w * 0.94, y + 0.024, z), V(-w * 0.94, y + 0.024, z), V(-w, y, z)]
  }), (i, j) => tint(paille, 0.78 + 0.3 * ((i + j) % 2)), CLOTH, false)
  b.pipe(array(28, (i) => { const a = (i * 2 * Math.PI) / 26, u = 0.5 + 0.5 * Math.cos(a); return V(Math.sign(Math.sin(a)) * large(u) * (Math.abs(Math.sin(a)) > 1e-3 ? 1 : 0), 0.015 + 0.012 * (2 * u - 1) ** 2, 0.29 * (u - 0.5)) }), 0.011, tint(paille, 0.7), CLOTH, 6)
  for (const s of [-1, 1]) b.pipe([V(0, 0.026, -0.085), V(s * 0.022, 0.062, -0.045), V(s * 0.043, 0.056, 0.012), V(s * 0.05, 0.022, 0.05)], 0.0075, 0xa8412f, CLOTH, 6)
  b.pipe([V(-0.05, 0.022, 0.05), V(-0.045, 0.06, 0.1), V(0, 0.085, 0.13), V(0.045, 0.06, 0.1), V(0.05, 0.022, 0.05)], 0.006, 0xa8412f, CLOTH, 6)
  b.mesh(g, m)
  parent?.add(g)
  return g
}, at)
export const laChaise = (t, at) => pose(t, chaise, at)

// Takeru carries a chair on his back for a whole war.
export function compagnon(t, who, x, z, yaw = OUEST) {
  const me = suivre(t, who, x, z, yaw)
  if (who === 'takeru' && t.vu && !t.run.chaise) me.sac = laChaise(t, { x, z, yaw })
  return me
}
