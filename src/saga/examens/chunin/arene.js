import { Matrix4 } from 'three'
import { V, PI, clamp, group } from '../../../geo.js'
import { plateau } from '../outils/plateau.js'
import { gradins } from '../outils/gradins.js'
import { lumieres } from '../outils/lumieres.js'
import { desert } from '../outils/desert.js'
import { stade, poteau, sieges, surEstrade, surBanc, versCentre, polaire, LAMPIONS, HAUT, SABLE, deg } from '../modeles/stade.js'
import { tricot } from '../modeles/tricot.js'
import { E } from '../genin/troupe.js'
import { duree } from './salle.js'
import { noir } from './pince.js'

// The stadium as the three rounds of the second part find it: built high above
// the village's own, whose roof is closed. P(x, z, y): metres from the middle of
// the sand, north towards -z.
export const C = { x: -1430, z: -41.9 }, Y = HAUT
export const P = (x, z, y = 0) => ({ x: C.x + x, y: Y + y, z: C.z + z })
export const pol = (phi, r, y = 0) => { const p = polaire(phi, r, y); return P(p.x, p.z, p.y) }
export const vers = (a, b) => Math.atan2(a.x - b.x, a.z - b.z)
// A point seen from somebody: so far in front, so far to the right, that high
// above the feet. p has a yaw.
export const de = (p, avant, droite = 0, haut = 0) => ({ x: p.x - Math.sin(p.yaw) * avant + Math.cos(p.yaw) * droite, y: (p.y ?? Y) + haut, z: p.z - Math.cos(p.yaw) * avant - Math.sin(p.yaw) * droite })
export const doux = (k) => { const x = clamp(k); return x * x * (3 - 2 * x) }
const monde = (q) => ({ ...P(q.x, q.z, q.y), yaw: q.yaw })

// The seat with the scarf, and the two friends beside it. The other kept seats
// are spread over the whole stand; nobody ever comes to them.
const premier = sieges.filter((s) => s.rang === 0), pres = (phi) => premier.reduce((a, s) => (Math.abs(s.phi - phi) < Math.abs(a.phi - phi) ? s : a)).n
export const ECHARPE = pres(118 * deg)
const GARDES = [ECHARPE, pres(74 * deg), ...[0.17, 0.29, 0.38, 0.47, 0.6, 0.66, 0.74, 0.83, 0.93].map((k, i) => sieges.filter((s) => s.rang === 1 + (i % 2))[Math.floor(k * sieges.filter((s) => s.rang === 1 + (i % 2)).length)].n), pres(222 * deg), pres(318 * deg)]
export const T = E('takeru'), Q = 'rino', W = 'yorie', YZ = E('yuzu'), I = E('isao'), M = 'coeur.tomoe', R = 'coeur.ryota', H = E('shinta'), G = E('ginji'), K = E('kenta'), L = E('kenta2')
export const GENS = [T, Q, W, YZ, I, M, R, H, G, K, L]
export const siege = (n) => { const s = sieges[n]; return { ...P(s.x, s.z, s.y), yaw: s.yaw } }
// Where everybody is when nothing calls them.
export const PLACES = {
  [T]: [siege(ECHARPE + 1), 'siege', 'joie'], [Q]: [siege(ECHARPE + 2), 'siege', 'calme'],
  [W]: [{ ...monde(surEstrade(0, 13.8)), y: Y + 1.12 + 0.17 }, 'tricote', 'calme'], [YZ]: [monde(surEstrade(-1.45, 13.75)), 'tient', 'calme'],
  [I]: [monde(surBanc('nous', -0.9)), 'siege', 'calme'],
  [M]: [monde(surBanc('eux', -1.5)), 'siege', 'calme'], [H]: [monde(surBanc('eux', -0.75)), 'siege', 'joie'], [R]: [monde(surBanc('eux', 0.05)), 'siege', 'calme'], [G]: [monde(surBanc('eux', 0.8)), 'siege', 'calme'], [L]: [monde(surBanc('eux', 1.5)), 'siege', 'joie'], [K]: [monde(surBanc('eux', 1.5)), 'siege', 'doute'],
}

// noms: the three names above the jury. mat: the post in the middle, or a bare ring.
// libres: seats of the stands where a round will put somebody of its own.
export function monte(ctx, nom, { lampions = 0, au_centre = null, noms, mat = true, libres = [] } = {}) {
  const st = plateau(ctx, nom, { rayon: 45, passants: false }), { run } = st, lieu = group(st.root, C.x, Y, C.z)
  desert(st)
  // Back down to the real sand of the village before anything else happens: this
  // floor is a hundred and fifty metres up, and it goes away with the rest.
  st.add({ clear() { if ((ctx.hero?.().y ?? 0) > Y - 20) ctx.place?.(SOL.x, SOL.z, SOL.yaw, SOL.y) } })
  const vides = [...GARDES, ECHARPE + 1, ECHARPE + 2, ...libres]
  const s = stade(lieu, st.mat, { gardes: GARDES, noms }), post = poteau(lieu, st.mat), foule = gradins({ parent: st.root, game: st.game, sieges, centre: { x: C.x, y: Y, z: C.z }, vides })
  st.add(foule)
  // One floor to stand on, a round of low wall, the post in the middle.
  const murs = [{ x: C.x, z: C.z, w: 22, d: 22, h: Y, a: 0 }]
  if (mat) murs.push({ x: C.x, z: C.z, w: 0.2, d: 0.2, h: Y + 2.1, a: 0 })
  else post.visible = false
  if (au_centre) murs.push({ ...au_centre, h: Y + 2.1, a: 0 })
  for (let i = 0; i < 96; i++) { const p = polaire((i / 96) * 2 * PI, SABLE + 0.42); murs.push({ x: C.x + p.x, z: C.z + p.z, w: 0.44, d: 0.44, h: Y + 1.2, a: 0 }) }
  const rends = ctx.solids?.(murs)
  const voile = noir(st), lum = lumieres(st.game.light, st.root)
  st.add(lum)
  voile.a(1)
  if (lampions) {
    s.lampions(true)
    for (const k of [2, 6, 9, 14, 17, 21]) lum.ajoute(P(LAMPIONS[k].x * 0.94, LAMPIONS[k].z * 0.94, LAMPIONS[k].y - 0.3), { color: [1, 0.7, 0.36], power: 7 * lampions, soft: 2.4, souffle: 0.05 })
  }
  // The two drums answer each other from the gates.
  const coups = []
  const frappe = (k, force = 1) => { coups.push({ t: s.tambours[k], v: force }); st.bell(k ? 73 : 82); st.bell(k ? 110 : 123) }
  st.add({ update(dt, time) { s.vit(time); for (const c of [...coups]) { c.v -= dt * 5; c.t.scale.setScalar(1 + 0.03 * Math.max(0, c.v) * Math.abs(Math.sin(c.v * 14))); if (c.v <= 0) coups.splice(coups.indexOf(c), 1) } }, clear() { rends?.() } })

  const gens = {}
  // What the judge has on her needles, and what stops when she looks up.
  const ouvrage = tricot(lieu, st.mat)
  lieu.remove(ouvrage.root)
  let mailles = 1, veutMailles = 1
  st.tricote = (on) => (veutMailles = on ? 1 : 0)
  st.add({ update(dt, time) { mailles += (veutMailles - mailles) * (1 - Math.exp(-dt * 6)); ouvrage.update(time, mailles); if (gens[W]?.attitude === 'tricote') gens[W].pose.k = mailles }, clear: ouvrage.clear })
  // Whoever sits on a bench of the sand or of the stands: feet in front of it.
  const marches = new Map()
  const mets = (id, p, yaw = p.yaw, pose = null, extra) => {
    // Put somewhere: whatever walk was under way is over, a skipped scene too.
    marches.delete(id)
    const y = p.y ?? Y, a = (gens[id] ??= st.acteur(id, { x: p.x, y, z: p.z, yaw }))
    a.libre = false
    a.tenu = { x: p.x, y, z: p.z, yaw, speed: 0 }
    a.yaw = yaw
    a.pose.snap = true
    return a.pose_(pose, extra)
  }
  const range = (...ids) => ids.forEach((id) => { const [p, pose, humeur] = PLACES[id]; mets(id, p, p.yaw, pose).mood(humeur); if (id === W) gens[W].pose.carry ??= { object: ouvrage.root, where: 'chest', at: [0, 0.19, -0.285] } })
  // A walk along a straight line, on this height.
  const marche = (id, q, vitesse = 1.9, fin = null) => { gens[id].pose_(null); marches.set(id, { q, vitesse, fin }) }
  const tourne = (id, yaw, vif = 5) => marches.set(id, { tour: yaw, vif })
  st.add({ update(dt) {
    for (const [id, m] of [...marches]) {
      const a = gens[id], p = a.tenu
      if (m.q) {
        const d = Math.hypot(m.q.x - p.x, m.q.z - p.z), pas = m.vitesse * dt
        if (d <= pas) { a.tenu = { ...p, x: m.q.x, z: m.q.z, y: m.q.y ?? p.y, speed: 0 }; marches.delete(id); m.fin?.(); continue }
        a.tenu = { ...p, x: p.x + ((m.q.x - p.x) / d) * pas, z: p.z + ((m.q.z - p.z) / d) * pas, yaw: vers(p, m.q), speed: m.vitesse }
      } else {
        const d = Math.atan2(Math.sin(m.tour - p.yaw), Math.cos(m.tour - p.yaw))
        a.tenu = { ...p, yaw: p.yaw + d * (1 - Math.exp(-dt * m.vif)), speed: 0 }
        if (Math.abs(d) < 0.01) marches.delete(id)
      }
    }
  } })

  // ------------------------------------------------------------------- Voices
  // Lines one after the other. `roles` turns K and A into whoever plays them.
  const prenom = ctx.save?.name || 'toi', roles = {}, dire = (text) => text.replaceAll('{nom}', prenom), qui = (id) => roles[id] ?? id
  let fil = null
  function ligne() {
    const { liste, crochets } = fil, [who, text, humeur] = liste[fil.i], id = qui(who)
    if (humeur) gens[id]?.mood(humeur)
    fil.reste = duree(text) + 0.25
    st.say(id, dire(text), { urgent: true })
    crochets[fil.i++]?.()
  }
  const recit = {
    get parle() { return !!fil },
    // What has not been heard to the end yet, for whoever cuts in.
    reste: () => (fil ? fil.liste.slice(Math.max(0, fil.i - 1)) : []),
    dis(liste, fin = null, crochets = {}) { fil = { liste, fin, crochets, i: 0, reste: 0 }; ligne() },
    passe() { if (fil) fil.reste = 0 },
    tais() { fil = null },
    update(dt) {
      if (!fil || (fil.reste -= dt) > 0) return
      if (fil.i < fil.liste.length) return ligne()
      const { fin } = fil
      fil = null
      fin?.()
    },
  }
  // A shot that lasts as long as its line. Checked by hand: nothing moves it.
  const plan = (l, cadre) => {
    const [who, text, humeur] = l ?? [], id = qui(who)
    return { libre: true, exact: true, fov: 38, ...cadre, seconds: cadre.seconds ?? duree(text) + (cadre.plus ?? 0.35), who: l && id, text: l && dire(text), start: () => { if (humeur) gens[id]?.mood(humeur); cadre.start?.() } }
  }
  // Everything held in front of the lens hangs there.
  const vue = group(st.root), regard = new Matrix4(), haut = V(0, 1, 0)
  function tiens(view, base = 44) {
    vue.position.set(view.from.x, view.from.y, view.from.z)
    vue.quaternion.setFromRotationMatrix(regard.lookAt(V(view.from.x, view.from.y, view.from.z), V(view.to.x, view.to.y, view.to.z), haut))
    const k = Math.tan(((view.fov ?? base) * deg) / 2) / Math.tan((base / 2) * deg)
    vue.scale.set(k, k, 1)
  }
  return Object.assign(st, { ouvrage, lieu, stade: s, post, foule, voile, lum, frappe, gens, mets, range, marche, tourne, roles, recit, plan, vue, tiens, dire, qui, calme: !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches })
}
// The real sand, down in the village, for whatever the story tells next.
export const SOL = { x: -1428.1, z: -41.2, yaw: 4.357, y: 0 }
