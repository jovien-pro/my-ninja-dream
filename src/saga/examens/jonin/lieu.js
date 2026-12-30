import { Group, Matrix4, Mesh } from 'three'
import { V, PI, clamp, group, mix } from '../../../geo.js'
import { plateau } from '../outils/plateau.js'
import { lumieres } from '../outils/lumieres.js'
import { desert } from '../outils/desert.js'
import { E } from '../genin/troupe.js'
import { duree } from '../chunin/salle.js'
import { noir } from '../chunin/pince.js'
import { C, Y, P, vers, de, doux } from '../chunin/arene.js'
import { ecume } from '../modeles/ecume.js'
import { vallon, sol, flaque, contour, PIERRES, BAS, RIVE, LARGEUR } from '../modeles/vallon.js'
import { quartier, emprise, epave, MAISONS, PUITS, CACHES, TABLE, BANC, BARRIERE, LAMPE, TRONC, ROUE, DRAPS, RANGS, PORTILLON } from '../modeles/quartier.js'
import { lampe } from '../modeles/lampe.js'
import { brume } from '../../guerres/rives/brume.js'

// The last evening, mounted: one single place for the seven rounds, from the gate
// of the stadium to the mill, built above the clouds where nothing else stands.
// p(x, z, y) is a point of it, y above the street; `terre` is on its real ground.
export { C, Y, P, vers, de, doux, sol, BAS, RIVE }
export const deg = PI / 180
export const terre = (x, z, plus = 0) => P(x, z, sol(x, z) + plus)
export const ici = (q) => ({ x: q.x - C.x, y: q.y - Y, z: q.z - C.z })
export const T = E('takeru'), I = E('isao')

const { sin, cos, max, min, abs, hypot, exp } = Math
const mur = (x, z, w, d, h, a = 0) => ({ x: C.x + x, z: C.z + z, w, d, h: Y + h, a })
// No roof here is a floor: a wall goes up further than anybody climbs.
const HAUT = 40
export function murs() {
  const l = [
    // The street and the gardens; the other bank; the bed, where one stands to the thighs.
    mur(0, 17.6, 46, 49.4, 0), mur(0, -70, 46, 11.4, RIVE), mur(0, -45, 46, 14.4, -1.24),
  ]
  // The two banks go down by steps, each one low enough to walk.
  for (let k = 0; k < 6; k++) { const s = -32.05 - 0.36 * k, n = -58.35 + 0.36 * k; l.push(mur(0, s, 46, 0.2, min(-0.02, sol(0, s - 0.1))), mur(0, n, 46, 0.2, min(RIVE - 0.02, sol(0, n + 0.1)))) }
  for (const { x, z, r, haut } of PIERRES) l.push(mur(x, z, r * 0.8, r * 0.8, haut))
  for (const m of MAISONS) { const e = emprise(m); l.push(mur(e.x, e.z, e.w, e.d, HAUT)) }
  // What nobody crosses: the sides, the wall of the stadium, the fences.
  for (const s of [-1, 1]) {
    l.push(mur(s * 22.6, 27, 0.4, 24, HAUT), mur(s * 12.8, 49.6, 9.6, 0.5, HAUT), mur(s * 2.5, -4, 0.12, 7.6, 1.5), mur(s * 2.5, -19.7, 0.12, 5.7, 1.5), mur(s * 19.6, 5.2, 3.2, 0.3, HAUT), mur(s * 23, -40, 0.4, 36, HAUT))
    l.push(mur(s * 1.15 + 13.9, 17.6, 0.12, 0.12, 2.3))
  }
  // The front of the gardens, with the gap of the small gate; every bed of vegetables.
  const g = PORTILLON.x - 0.95, d = PORTILLON.x + 0.95
  l.push(mur(-9.4, 3.6, 6.9, 0.12, 1.5), mur((2.5 + g) / 2, 3.6, (g - 2.5) / 2, 0.12, 1.5), mur((d + 16.4) / 2, 3.6, (16.4 - d) / 2, 0.12, 1.5), mur(g, 3.6, 0.1, 0.1, 2.2), mur(d, 3.6, 0.1, 0.1, 2.2))
  for (const { s, z, haut } of RANGS) l.push(mur(s * 9.5, z, 5.2, haut > 1 ? 0.16 : 0.24, haut))
  l.push(mur(16.4, -11, 0.12, 14.6, 1.5), mur(-16.4, -11, 0.12, 14.6, 1.5))
  l.push(mur(0, 50.4, 3.4, 0.4, HAUT), mur(0, -76.4, 24, 0.4, HAUT))
  l.push(mur(PUITS.x, PUITS.z, PUITS.r + 0.12, PUITS.r + 0.12, 0.95), mur(13.9, 17.6, 0.6, 1.35, 0.9), mur(TABLE.x, TABLE.z, 0.68, 0.36, 0.76), mur(BANC.x, BANC.z, BANC.long / 2, 0.24, 0.43), mur(BARRIERE.x - 2.7, BARRIERE.z, 0.18, 0.18, 1.2), mur(2.62, BARRIERE.z, 0.1, 0.1, 1))
  for (const [x, z] of CACHES) l.push(mur(x + 0.3, z, 0.72, 0.36, 0.66), mur(x + 0.2, z, 0.24, 0.24, 1.1), mur(x - 0.62, z, 0.3, 0.3, 0.88))
  l.push(mur(TRONC.x, TRONC.z, TRONC.long / 2, 0.3, RIVE + 0.5), mur(15.6, -62.6, 5.6, 4.4, 6), mur(ROUE.x, ROUE.z, 2.4, 1.1, 3))
  return l
}

// heure: 1 the sun goes down, 2 it is night, anything between while it falls.
// eau: the level of the river. brume: 0 to 1. flaques: [[x, z, r], …].
export function monte(ctx, nom, { heure = 1, eau = BAS, brume: voile_ = 0, flaques = [], depart = null } = {}) {
  const st = plateau(ctx, nom, { rayon: 45, passants: false }), { run } = st, lieu = group(st.root, C.x, Y, C.z)
  desert(st)
  // Where the player really stands, down in the village, for when all this goes.
  const vrai = st.hero()
  if (vrai.y < Y - 40) run.sol = { x: vrai.x, z: vrai.z, yaw: vrai.yaw, y: vrai.y }
  st.add({ clear() {
    const s = run.sol
    if (s && (ctx.hero?.().y ?? 0) > Y - 40) ctx.place?.(s.x, s.z, s.yaw, s.y)
  } })
  const v = vallon(lieu, st.mat), q = quartier(lieu, st.mat), mares = group(lieu)
  // Every puddle knows its own edge: { x, z, r, k } with k its size of the moment.
  const eaux = flaques.map(([x, z, r, k = 1], i) => {
    const graine = i * 1.7 + 1, m = flaque(mares, st.mat, { r, graine }), a = i * 2.4, f = contour(graine)
    m.position.set(x, max(0, sol(x, z)), z)
    m.rotation.y = a
    const me = { x, z, r, m, k: 0, taille(n) { me.k = n; m.visible = n > 0.03; m.scale.set(max(0.01, n), 1, max(0.01, n)) },
      // How far p (metres of the set) is from the water; negative inside.
      bord(p) { const dx = p.x - x, dz = p.z - z; return hypot(dx, dz) - r * me.k * f(Math.atan2(dx, dz) - a) } }
    me.taille(k)
    return me
  })
  ctx.solids?.(murs())
  const voile = noir(st), lum = lumieres(st.game.light, st.root)
  st.add(lum)
  voile.a(1)
  for (const [x, y, z, k] of [[LAMPE.x, LAMPE.y, LAMPE.z - 0.35, 5], [-2.55, 2.4, 44.4, 5], [2.55, 2.4, 44.4, 5], [0, 3.6, 31, 6], [0, 3.6, 23.6, 6], [0, 3.6, 38.6, 6], [11.2, 2.1, -57.1, 6]]) lum.ajoute(P(x, z, y), { color: [1, 0.68, 0.34], power: k, soft: 2, souffle: 0.05 })

  // ------------------------------------------------------------------ The hour
  // The game knows three hours. Between two of them the light really goes down.
  const u = st.game.light?.u, astre = u?.sun?.value ?? u?.sun, soleil = astre?.copy ? astre : null, garde = u?.night && { night: u.night.value, dusk: u.dusk.value, sun: soleil?.clone?.() }
  const caps = [V(-0.91, 0.37, 0.45).normalize(), V(-0.432, 0.338, -1).normalize()]
  // The hour of the game comes back whatever happens to the round.
  if (garde) st.add({ clear() { u.night.value = garde.night; u.dusk.value = garde.dusk; if (garde.sun) soleil.copy(garde.sun); st.game.light.invalidate?.() } })
  let h = null
  function heures(k) {
    if (!garde || (h !== null && abs(k - h) < 0.004)) return
    const n = doux(k - 1)
    // Shadows are drawn again only when the sun has really moved.
    const redessine = h === null || Math.floor(k * 24) !== Math.floor(h * 24)
    h = k
    u.night.value = n
    u.dusk.value = 1 - n
    soleil?.copy(caps[0]).lerp(caps[1], n).normalize()
    if (redessine) st.game.light.invalidate?.()
  }
  heures(heure)

  // ----------------------------------------------------------------- The river
  // It has a level, a mood, and things to carry. `flot` is what one sees of it.
  const flot = { but: eau, vite: 0.05, force: 0.35, y: eau }
  v.eau.niveau(eau)
  const mousse = ecume(lieu, st.mat, PIERRES)
  const epaves = Array.from({ length: 9 }, (_, i) => { const g = epave(lieu, st.mat, { genre: i % 3 }); return { g, x: -26 + i * 6.1, z: -45 + 8.4 * sin(i * 2.7), a: i, v: 0.8 + 0.3 * sin(i * 5) } })
  const onde = (x, z, t) => 0.045 * sin(0.61 * (C.x + x) + 0.957 * (C.z + z) + t * 1.51)
  st.add({ update(dt, time) {
    flot.y += clamp(flot.but - flot.y, -flot.vite * dt, flot.vite * dt)
    v.eau.niveau(flot.y)
    mousse.update(flot.y, time, flot.force)
    q.roue.rotation.z -= dt * (0.35 + 1.1 * flot.force)
    for (const e of epaves) {
      e.x += dt * e.v * (0.7 + 3.4 * flot.force)
      if (e.x > 34) e.x = -34, (e.z = -45 + 9 * sin(time * 3 + e.a))
      // Nothing floats through a stone, nor where the river is only a puddle.
      for (const r of PIERRES) { const dx = e.x - r.x, dz = e.z - r.z, d = hypot(dx, dz); if (d < r.r + 0.6 && flot.y < r.haut + 0.2) e.z += (dz >= 0 ? 1 : -1) * dt * 2.2 * (r.r + 0.9 - d) }
      e.g.visible = flot.force > 0.5 || e.a % 4 === 0
      e.g.position.set(e.x, flot.y + onde(e.x, e.z, time) - 0.02, e.z)
      e.g.rotation.set(0.07 * sin(time * 1.3 + e.a), e.a * 1.3 + 0.12 * time * (e.a % 2 ? 1 : -1), 0.09 * sin(time * 1.7 + e.a * 2))
    }
  } })

  // ------------------------------------------------------------------ The linen
  // It moves with the evening, and it lifts when it hangs between the lens and
  // the one who plays: nothing is ever played behind a sheet.
  const linges = q.draps.map((g, i) => ({ g, d: DRAPS[i], k: 0, t: i * 2 }))
  st.add({ update(dt, time) {
    const o = st.game.camera?.position, h = st.hero()
    for (const l of linges) {
      const [x0, z0, x1, z1] = l.d, f = (x, z) => z - z0 - ((z1 - z0) * (x - x0)) / (x1 - x0)
      let but = 0
      if (o) {
        const a = [o.x - C.x, o.y - Y, o.z - C.z], b = [h.x - C.x, 0.9, h.z - C.z], fa = f(a[0], a[2]), fb = f(b[0], b[2]), u = fa / (fa - fb), x = a[0] + u * (b[0] - a[0]), y = a[1] + u * (b[1] - a[1])
        if (fa * fb < 0 && x > x0 - 0.8 && x < x1 + 0.8 && y < 2.5 && Math.abs(fa) < 9) but = fa > 0 ? 1 : -1
      }
      l.k += (but - l.k) * (1 - Math.exp(-dt * (but ? 9 : 3)))
      l.g.rotation.x = 1.42 * l.k + (0.05 * sin(time * 1.1 + l.t) + 0.03 * sin(time * 2.7 + l.t * 3)) * (1 - Math.abs(l.k))
    }
  } })

  // ----------------------------------------------------------------- The mist
  // Borrowed from the battle of the two banks: it reads a stage, here is one.
  let nuee = null
  function brouille(k) {
    if (!nuee) {
      if (!k) return null
      nuee = brume({ ctx: { root: st.root, game: st.game }, b: { tous: [] }, lampes: { all: [] }, props: st, vu: true, hero: st.hero, get film() { return st.filming } }, { force: 0, surface: Y + BAS, z0: C.z - 56, z1: C.z - 34, portee: 24, film: 3 })
      nuee.halo({ ...P(11.2, -57, 2.12), force: 0.9, taille: 0.8 })
    }
    nuee.but = k
    return nuee
  }
  if (voile_) brouille(voile_).force = voile_

  // ------------------------------------------------------------------ People
  const gens = {}, marches = new Map()
  const mets = (id, p, yaw = p.yaw ?? 0, pose = null, extra) => {
    marches.delete(id)
    const y = p.y ?? Y, a = (gens[id] ??= st.acteur(id, { x: p.x, y, z: p.z, yaw }))
    a.libre = false
    a.tenu = { x: p.x, y, z: p.z, yaw, speed: 0 }
    a.yaw = yaw
    a.pose.snap = true
    return a.pose_(pose, extra)
  }
  // A walk along the points given, on the ground there is under them.
  const marche = (id, trajet, vitesse = 1.9, fin = null) => { gens[id].pose_(null); marches.set(id, { trajet: [].concat(trajet), vitesse, fin }) }
  const tourne = (id, yaw, vif = 5) => marches.set(id, { tour: yaw, vif })
  const face = (id, q, vif) => tourne(id, vers(gens[id].p, q), vif)
  st.add({ update(dt) {
    for (const [id, m] of [...marches]) {
      const a = gens[id], p = a.tenu
      if (m.trajet) {
        const [q] = m.trajet, d = hypot(q.x - p.x, q.z - p.z), pas = m.vitesse * dt
        const pose = (x, z) => ({ x, z, y: q.y ?? Y + sol(x - C.x, z - C.z) })
        if (d <= pas) {
          m.trajet.shift()
          a.tenu = { ...p, ...pose(q.x, q.z), speed: m.trajet.length ? m.vitesse : 0 }
          if (!m.trajet.length) { marches.delete(id); if (q.yaw !== undefined) tourne(id, q.yaw); m.fin?.() }
          continue
        }
        a.tenu = { ...p, ...pose(p.x + ((q.x - p.x) / d) * pas, p.z + ((q.z - p.z) / d) * pas), yaw: vers(p, q), speed: m.vitesse }
      } else {
        const d = Math.atan2(sin(m.tour - p.yaw), cos(m.tour - p.yaw))
        a.tenu = { ...p, yaw: p.yaw + d * (1 - exp(-dt * m.vif)), speed: 0 }
        if (abs(d) < 0.01) marches.delete(id)
      }
    }
  } })

  // ------------------------------------------------------------------ Voices
  const prenom = ctx.save?.name || 'toi', dire = (text) => text.replaceAll('{nom}', prenom)
  let fil = null
  function ligne() {
    const { liste, crochets } = fil, [who, text, humeur] = liste[fil.i]
    if (humeur) gens[who]?.mood(humeur)
    fil.reste = duree(text) + 0.25
    st.say(who, dire(text), { urgent: true })
    crochets[fil.i++]?.()
  }
  const recit = {
    get parle() { return !!fil },
    dis(liste, fin = null, crochets = {}) { if (!liste?.length) return fin?.(); fil = { liste, fin, crochets, i: 0, reste: 0 }; ligne() },
    tais() { fil = null },
    update(dt) {
      if (!fil || (fil.reste -= dt) > 0) return
      if (fil.i < fil.liste.length) return ligne()
      const { fin } = fil
      fil = null
      fin?.()
    },
  }
  // A shot that lasts as long as its line.
  // At night a face that is filmed has a flame somewhere near it, out of the picture:
  // the moon alone makes every child look ill. Off as soon as the scene is over.
  const cle = { p: V(), but: 0 }, flamme = lum.ajoute(cle.p, { color: [1, 0.76, 0.5], power: 0, soft: 1.8, souffle: 0.04 })
  st.add({ update(dt) { const b = st.filming ? cle.but * clamp((h ?? 1) - 1) : 0; flamme.power += (b - flamme.power) * (1 - exp(-dt * 9)) } })
  const visage = ({ from, to }) => {
    const x = from.x - to.x, z = from.z - to.z, d = hypot(x, z) || 1
    if ((cle.but = d < 3.4 ? 1.5 : 0)) cle.p.set(to.x + (x * 0.95 - z * 0.75) / d, to.y + 0.4, to.z + (z * 0.95 + x * 0.75) / d)
  }
  const plan = (l, cadre) => {
    const [who, text, humeur] = l ?? []
    return { libre: true, exact: true, fov: 38, ...cadre, seconds: cadre.seconds ?? duree(text) + (cadre.plus ?? 0.35), who: l && who, text: l && dire(text), start: () => { visage(cadre); if (humeur) gens[who]?.mood(humeur); cadre.start?.() } }
  }
  // The first image of a round: out of the black, on the place where it happens.
  if (depart) st.place(P(depart.x, 0).x, P(0, depart.z).z, depart.yaw ?? 0, Y + (depart.y ?? sol(depart.x, depart.z)))
  const vue = group(st.root), regard = new Matrix4(), haut = V(0, 1, 0)
  function tiens(view, base = 44) {
    vue.position.set(view.from.x, view.from.y, view.from.z)
    vue.quaternion.setFromRotationMatrix(regard.lookAt(V(view.from.x, view.from.y, view.from.z), V(view.to.x, view.to.y, view.to.z), haut))
    const k = Math.tan(((view.fov ?? base) * deg) / 2) / Math.tan((base / 2) * deg)
    vue.scale.set(k, k, 1)
  }
  // The lamp of the last in line: in that hand, with its light where the paper is.
  let lampion_ = null
  function eclaire(id, puissance = 7) {
    if (!lampion_) { lampion_ = { g: lampe(new Group(), st.mat), id: null }; lampion_.l = lum.ajoute(() => { const a = gens[lampion_.id], y = a?.yaw ?? 0; return a && lampion_.id ? { x: a.p.x - 0.42 * sin(y) + 0.25 * cos(y), y: a.p.y + 0.62, z: a.p.z - 0.42 * cos(y) - 0.25 * sin(y) } : { x: C.x, y: -900, z: C.z } }, { color: [1, 0.7, 0.36], power: puissance, soft: 1.9 }) }
    if (lampion_.id && gens[lampion_.id]) gens[lampion_.id].pose.carry = null
    lampion_.id = id
    lampion_.l.power = id ? puissance : 0
    lampion_.g.userData.brule(puissance > 0.1)
    if (id) gens[id].pose.carry = { object: lampion_.g, where: 'hand', at: [0, -0.08, -0.02] }
  }
  const calme = !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  Object.defineProperty(st, 'heure', { get: () => h, configurable: true })
  return Object.assign(st, { lieu, eau: v.eau, flot, epaves, barre: q.barre, roue: q.roue, voile, lum, heures, brouille, gens, mets, marche, tourne, face, marches, recit, plan, vue, tiens, dire, onde, calme, eaux, eclaire })
}
export { mix, group, Group, Mesh, LARGEUR }
