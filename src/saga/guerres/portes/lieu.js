import { BufferAttribute } from 'three'
import { HAUT, GOND, porte } from '../armee/porte.js'
import { parapluie } from '../armee/toile.js'
import { double, pose, DEBOUT } from '../double.js'

// The great gate, and the five cities that came on the same evening. North is
// the village, south the plain. Heights are read under the roof of the gate.
export const NORD = 0, SUD = Math.PI, EST = -Math.PI / 2, OUEST = Math.PI / 2
// What a body can lean on, from outside: the two leaves and the pillars.
export const BOIS = 138.72
export const abri = (x, z) => (Math.abs(x) < 9.7 && z > 128.5 && z < 142.5 ? 3 : null)

// Each city has a name that Heita gave to its banner, a colour, and a way to be
// seen at thirty metres. `part` is what one person in so many carries.
export const VILLES = [
  { id: 'suna', nom: 'Tanpopo', teinte: 0xc98a3a, extra: ['chapeau', 'foulard'], kits: ['libre', 'libre', 'verre', 'libre'], habits: { haut: 0xb9925c, bas: 0x6d5138 } },
  { id: 'iwa', nom: 'Gorota', teinte: 0x8d8a84, extra: ['brassard', 'foulard'], kits: ['libre', 'libre', 'libre', 'maillet'], habits: { haut: 0x85827c, bas: 0x4d4b49 } },
  { id: 'kumo', nom: 'Tsuruji', teinte: 0x26365e, extra: ['cape', 'foulard'], kits: ['libre'], habits: { haut: 0xd6d8dc, bas: 0x26365e } },
  { id: 'kiri', nom: 'Onami', teinte: 0x2f7f86, extra: ['foulard', 'ceinture'], kits: ['libre', 'libre', 'lanterne', 'libre'], habits: { haut: 0x3c8187, bas: 0x25454c } },
  { id: 'ame', nom: 'Kikue', teinte: 0x5a4a78, extra: ['clochette', 'foulard'], kits: ['libre', 'parapluie', 'libre'], habits: { haut: 0x64548a, bas: 0x332b47 } },
]
// Somebody of a city. `presse`: tools stay down in a crowd, only lights and umbrellas go up.
export function habitant(t, k, x, z, yaw = NORD, { presse = false, ...o } = {}) {
  const v = VILLES[k], h = t.hasard, kit = v.kits[(h() * v.kits.length) | 0]
  const f = t.b.recrute({ camp: k, x, z, yaw, couleur: v.teinte, kit: presse && !['parapluie', 'lanterne'].includes(kit) ? 'libre' : kit, extra: v.extra.filter((e) => e === 'foulard' || h() < (e === 'chapeau' ? 0.6 : 0.45)), ...o })
  f.ville = k
  return f
}
// Which choice was made in a city; nothing when nobody knows who sent help.
export const choix = (ctx, ville) => ctx.save?.flags?.[ville + '.choix'] ?? null
export const fait = (ctx, nom) => ctx.save?.flags?.[nom]
export const ami = (ctx) => fait(ctx, 'liens.takeru.retour') !== undefined
export const armure = (ctx) => !!(ctx.save?.flags?.['chapitre.13.armor'] ?? ctx.save?.done?.['chapitre.13.armor'])

// Along the road stand eleven boulders, stone lamps and sixty-four bamboos, in two
// meshes of their own. An army cannot walk there: they step aside for the night.
//
// Five armies also need firewood: whatever hung over the plain was cut on the first
// evening. A crown is made of sprays, each a surface of its own, so a mesh gives up
// whole sprays and never half of one. The index comes back when the night is over.
const ciel = (x, z, y) => {
  const a = (x + 5) / 24.5, b = (z - 166.5) / 21, bord = 0.05 * Math.sin(x * 1.7 + z) + 0.05 * Math.sin(z * 2.3 - y)
  return y > 2.6 && z > 148 && a ** 4 + b ** 4 < 1 + 2 * bord && !(Math.abs(x) < 5.5 && z > 180 && y < 8)
}
// Some sprays are thirteen metres wide: no corner of theirs may reach the middle.
const coeur = (x, z, y) => y > 2.6 && z > 149 && ((x + 5) / 24.5) ** 4 + ((z - 166.5) / 21) ** 4 < 0.8 && !(Math.abs(x) < 5.5 && z > 180 && y < 8)
// Under the west wall, where ladders glide: everything that grew there went too,
// roots included (`h` is the top of a piece).
const pied = (x, z, y, h = 0) => (y > 0.35 || h > 0.45) && z > 148.3 && z < 180 + 3 * Math.sin(x * 0.9) && x > -60 + 2 * Math.sin(z * 0.7) && x < -11
const tailles = [new WeakMap(), new WeakMap()]
function taille(g, mur) {
  let me = tailles[+mur].get(g)
  if (me !== undefined) return me
  const I = g.index.array, P = g.attributes.position.array, n = P.length / 3, pere = new Int32Array(n)
  for (let i = 0; i < n; i++) pere[i] = i
  const f = (i) => { while (pere[i] !== i) i = pere[i] = pere[pere[i]]; return i }
  for (let i = 0; i < I.length; i += 3) { const a = f(I[i]); pere[f(I[i + 1])] = a; pere[f(I[i + 2])] = f(a) }
  const S = new Float32Array(n * 3), N = new Uint32Array(n), bas = new Float32Array(n).fill(99), haut = new Float32Array(n), dans = new Uint8Array(n)
  for (const q of I) { const r = f(q); N[r]++, S[r * 3] += P[q * 3], S[r * 3 + 1] += P[q * 3 + 1], S[r * 3 + 2] += P[q * 3 + 2]; if (P[q * 3 + 1] < bas[r]) bas[r] = P[q * 3 + 1]; if (P[q * 3 + 1] > haut[r]) haut[r] = P[q * 3 + 1]; if (!dans[r] && (coeur(P[q * 3], P[q * 3 + 2], P[q * 3 + 1]) || mur && P[q * 3 + 1] > 2 && pied(P[q * 3], P[q * 3 + 2], 9))) dans[r] = 1 }
  const garde = []
  for (let i = 0; i < I.length; i += 3) { const r = f(I[i]), k = N[r], x = S[r * 3] / k, y = S[r * 3 + 1] / k, z = S[r * 3 + 2] / k; if (!(bas[r] > 1.2 && (dans[r] || ciel(x, z, y)) || mur && pied(x, z, y, haut[r]))) garde.push(I[i], I[i + 1], I[i + 2]) }
  me = garde.length === I.length ? null : { plein: g.index, court: new BufferAttribute(new I.constructor(garde), 1) }
  tailles[+mur].set(g, me)
  return me
}
export function degagee(t, mur = false) {
  const { ctx } = t, monde = t.vu ? ctx.croquis?.monde ?? ctx.game?.scene : null, pris = [], coupes = []
  monde?.traverse((o) => {
    if (!o.isMesh || !o.visible || o.isInstancedMesh || !o.geometry?.index) return
    o.geometry.boundingBox ?? o.geometry.computeBoundingBox()
    const { min: a, max: c } = o.geometry.boundingBox
    // Read in the metres of the map: the town is never moved inside its own group.
    if (a.z > 142 && c.z < 193 && c.z - a.z > 38 && c.y < 16 && (a.x > -5 && a.x < 3 && c.x > 14 && c.x < 24 || c.x < 1 && a.x > -30 && a.x < -18)) return void pris.push(o)
    // Big woods only: neither the wall, nor the gate, nor the small shrine.
    if (a.x > 15 || c.x < -25 || a.z > (mur ? 180 : 187) || c.z < (mur ? 149 : 160) || c.y < (mur ? 11 : 20) || a.y > 0 || c.y > 60 || o.geometry.groups.length) return
    const k = taille(o.geometry, mur)
    if (k) o.geometry.setIndex(k.court), coupes.push([o.geometry, k])
  })
  for (const o of pris) o.visible = false
  if (pris.length) ctx.croquis?.refais?.()
  const me = { nombre: pris.length, coupes: coupes.length, clear() { for (const o of pris) o.visible = true; for (const [g, k] of coupes) g.setIndex(k.plein); if (pris.length) ctx.croquis?.refais?.() } }
  t.props.add(me)
  return me
}

// The short names used in the lines of this war, and who that is in the book.
const NOMS = { kokichi: 'Kokichi', oshima: 'kiri.oshima', osen: 'kiri.osen', gennai: 'kiri.gennai', compas: 'kiri.compas', daigen: 'ame.daigen', densuke: 'kumo.densuke', tokuji: 'kumo.tokuji', yasuke: 'kumo.yasuke', kinji: 'kumo.kinji', kosei: 'ame.kosei', sanae: 'ame.sanae', shizu: 'ame.shizu', isokichi: 'Isokichi', mamezo: 'Mamezo', asae: 'Asae', rihachi: 'Rihachi', osei: 'Osei' }
// Every phase begins the same way: no walkers, heights under the roof, a gate.
export function monte(t, { ouverte = false, lance = true, entailles = 24, planches = 0, droites = 5, mur = false } = {}) {
  t.noms = NOMS
  t.ctx.passers?.(false)
  t.abrite(abri)
  degagee(t, mur)
  const P = porte(t, { ouverte, lance })
  if (lance) P.entailles(entailles)
  for (let i = 0; i < planches; i++) P.cloue(i, i < droites, true)
  return P
}
// The wall of the gate for a tight crowd. `jour` metres are free in the middle.
export const devant = (P) => (x, z, r) => {
  if (z > BOIS + r) return null
  const jour = P.jour / 2
  if (Math.abs(x) < jour) return z < GOND.z + 0.4 && Math.abs(x) > jour - r ? { x: Math.sign(x) * Math.max(0, jour - r), z } : null
  // Whoever is already through stays through.
  return z < GOND.z - 0.6 ? null : { x, z: BOIS + r }
}
export { HAUT, GOND }

// ---- the hero and the tenth umbrella ---------------------------------------
// Poses seen from above and behind: shoulders first, then the raised arm.
export const FEND = pose(DEBOUT, {
  hanches: [0, 0.05, -0.02, -0.08, 0.3, 0], torse: [-0.2, 0.22, 0], tete: [0.1, -0.42, 0],
  g: [-0.16, 0.24, -0.36, -0.9, -0.5, 0.3, -0.5, 0.2, 0.3], d: [0.2, 0.06, -0.24, 0.7, -0.7, 0.5, 0.2, 0.1, 1], jambes: 0,
})
export const LEVE = pose(DEBOUT, {
  hanches: [0, 0.03, 0, 0, 0, 0], torse: [0.02, -0.08, 0], tete: [0.16, 0, 0],
  g: [-0.34, 0.3, -0.3, -1, -0.5, 0.2, -0.4, 0.9, 0], d: [0.13, 0.66, -0.2, 1, -0.4, 0.2, 0, 0, 1], jambes: 0,
})
export const TIENT = pose(DEBOUT, {
  hanches: [0, 0.13, 0.02, -0.02, 0, 0], torse: [-0.06, 0, 0], tete: [0.2, 0, 0],
  g: [-0.02, 0.5, -0.24, -1, -0.4, 0.2, 0.3, 0, 1], d: [0.08, 0.7, -0.22, 1, -0.4, 0.2, 0, 0, 1],
  pg: [-0.24, 0, -0.16, 0.3, 0], pd: [0.24, 0, 0.18, -0.4, 0],
})
// A person who walks where the phase says, with the umbrella in the right hand.
export function porteur(t, x, z, yaw = NORD) {
  const me = double(t, 'hero', x, z, yaw), { ctx } = t
  const p = t.vu ? parapluie(ctx.root, ctx.game.celMat) : null, lampe = t.lampes.pose({ x, y: 1.9, z, taille: 0.001, feu: 0, force: 1.1 })
  const H = { x, z, yaw, v: 0, u: 0, tremble: 0, penche: { x: 0, z: 0 }, me, toile: p, lampe, montre: true }
  let main = { x, y: 1, z }
  me.prend('d', () => main)
  me.porte = () => ({ x: H.x, y: t.sol(H.x, H.z), z: H.z, yaw: H.yaw, v: H.v })
  let vu = 0
  t.props.add({
    update(dt, time) {
      const y = t.sol(H.x, H.z), s = Math.sin(H.yaw), c = Math.cos(H.yaw), k = H.u, j = 0.012 * H.tremble
      // Shut, it is carried upright against the shoulder; open, at arm's length.
      const a = 0.24 - 0.16 * k, b = -0.24 + 0.02 * k, h = 1.02 + 0.55 * k
      main = { x: H.x + a * c + b * s + j * Math.sin(time * 41), y: y + h + j * Math.sin(time * 33), z: H.z - a * s + b * c }
      me.tient(k < 0.12 ? FEND : H.v > 0.35 ? LEVE : TIENT, { vite: 13 })
      if (p) {
        p.ouvert = k
        p.g.visible = H.montre
        p.g.position.set(main.x, main.y, main.z)
        p.g.rotation.set(H.penche.z + 0.1 * (1 - k) * c, H.yaw, -H.penche.x + 0.1 * (1 - k) * s, 'YXZ')
      }
      Object.assign(lampe, { x: main.x, y: main.y + 0.32, z: main.z, but: H.montre ? k : 0 })
      // The hero of the game follows, unseen: sounds and lamps are counted from there.
      if ((vu -= dt) < 0 && Math.hypot(t.hero().x - H.x, t.hero().z - H.z) > 0.3) vu = 0.2, t.pose(H.x, H.z, H.yaw)
    },
    clear() { p?.clear(), lampe.clear() },
  })
  return H
}
// Somebody else's umbrella, lit from inside, over the hand that lifts it.
export function toile(t, f, { teinte = 0xa98ce0, bande = 0x5a4a78, ourlet = 0x3a2c55 } = {}) {
  const { ctx } = t, p = t.vu ? parapluie(ctx.root, ctx.game.celMat, { teinte, bande, ourlet, clair: true }) : null, l = t.lampes.pose({ x: f.p.x, y: 2.2, z: f.p.z, taille: 0.001, feu: 0, force: 1 })
  const me = { f, k: 0, but: 1, clear() { p?.clear(), l.clear() }, update(dt, time) {
    me.k += (me.but - me.k) * (1 - Math.exp(-dt * 5))
    const s = Math.sin(f.yaw), c = Math.cos(f.yaw), a = 0.12, b = -0.16, q = f.scale ?? 1
    const x = f.p.x + a * c + b * s + (f.px ?? 0) * 1.6, z = f.p.z - a * s + b * c + (f.pz ?? 0) * 1.6, y = f.p.y + 1.62 * q
    if (p) p.ouvert = me.k, p.g.position.set(x, y, z), p.g.rotation.set(0.05 * Math.sin(time * 0.9 + f.grain * 9), f.yaw, 0.05 * Math.sin(time * 0.7 + f.grain * 5), 'YXZ')
    Object.assign(l, { x, y: y + 0.3, z, but: me.k })
  } }
  t.props.add(me)
  return me
}
