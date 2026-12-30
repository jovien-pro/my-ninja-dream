import { MeshBasicMaterial, Mesh, SphereGeometry, BackSide } from 'three'
import { Matrix4 } from 'three'
import { V, PI, clamp, group, mix } from '../../../geo.js'
import { plateau, ecart, nomDe } from '../outils/plateau.js'
import { lumieres } from '../outils/lumieres.js'
import { corde } from '../modeles/decor.js'
import { conseil, polaire, places, FOND, VIDE, YORIE, PERCHOIR } from '../modeles/conseil.js'
import { nuit } from '../modeles/nuit.js'
import { treuil, perche, lampes, H } from '../modeles/treuil.js'
import * as larcins from '../modeles/larcins.js'
import { poule } from '../modeles/poule.js'
import { E, depart } from '../genin/troupe.js'
import { cris } from '../textes/chunin.js'
import { potence } from './potence.js'
import { duree, rond, objectif } from './salle.js'
import { main as mainNue } from '../modeles/main.js'
import { cordee, FACE } from './cordee.js'

// Round one. Two in the morning, under the roof of the tower. A crank, a rope,
// and at the end of the rope a friend who is offended. Hold: he goes down. Let
// go: he closes his arms on whatever is there. Three other teams are fishing in
// the same room, and somebody climbs the stairs, blowing her nose.
const c = cris.pince
const C = { x: 0, z: -55 }
const monde = (p, y) => ({ x: C.x + p.x, y: FOND + y, z: C.z + p.z })
const pol = (phi, r, y) => monde(polaire(phi, r), y)
const deg = PI / 180, bras = 0.6, mains = [0.2, 1.05]
const angle = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b))
const Q = 'rino', TANE = 'coeur.tane'

// The three other ropes. phi: where the cane is tied; siege: how far along the beam
// its keeper sits, clear of the rafters (one every thirty degrees, from fifteen). Each has somebody on the hook.
const equipes = [
  { phi: -78, siege: -0.035, tient: 'gonta', assis: ['setsu'], pend: [{ n: 'yuzu', pose: 'appat' }], prise: 'sablier', en: { phi: -78, r: 5.1, y: 0.76 }, debut: 9 },
  { phi: 14, siege: 0.1, tient: 'jubei', assis: [], pend: [{ n: 'nene', pose: 'appat' }, { n: 'nono', pose: 'envers', cote: 0.95 }], prise: 'marteau', en: { phi: 14, r: 5.15, y: 0.76 }, debut: 4 },
  { phi: 84, siege: 0.05, tient: 'ritsu', assis: [], pend: [{ n: 'poule', pose: null }], prise: 'coussin', en: { phi: 87.5, r: 6.05, y: 0.5 }, debut: 15 },
]
// A veil right in front of the lens: the light goes, nothing is loaded.
export function noir(st) {
  const m = new MeshBasicMaterial({ color: 0x020205, transparent: true, opacity: 0, side: BackSide, depthTest: false, depthWrite: false, fog: false }), g = new SphereGeometry(0.4, 12, 8), mesh = new Mesh(g, m)
  mesh.renderOrder = 50
  // Wherever the lens has jumped to since the last step, it is inside: seen from
  // outside, this is a black ball in the sky.
  mesh.onBeforeRender = (_, __, camera) => { mesh.matrixWorld.setPosition(camera.matrixWorld.elements[12], camera.matrixWorld.elements[13], camera.matrixWorld.elements[14]) }
  mesh.frustumCulled = false
  mesh.visible = false
  st.root.add(mesh)
  let k = 0, but = 0, vite = 2
  return st.add({
    get k() { return k },
    vers(q, v = 2) { but = q; vite = v },
    a(q) { k = but = q },
    suit(p) { mesh.position.set(p.x, p.y, p.z) },
    update(dt) {
      k += clamp(but - k, -vite * dt, vite * dt)
      m.opacity = k
      mesh.visible = k > 0.004
    },
    clear() { mesh.removeFromParent(); g.dispose(); m.dispose() },
  })
}

export default {
  id: 'pince',
  name: 'La pince',
  goal: 'Descends Takeru au bout de la corde et remonte ce qui manque.',
  start(ctx) {
    const st = plateau(ctx, 'pince', { rayon: 40, passants: false }), { run } = st, h0 = st.hero()
    const doux = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    let etape = 'accueil', t = 0, essais = 0, bruit = 0, vue = null, texte = '', noeud = null, ronde = null, prochaine = 1e9, rondes = 0, lache = null, silence = 0, guide = 3, attente = 0, sur = null
    const pris = new Set(run.pince || [])

    // ------------------------------------------------------------ The room
    const salle = conseil(st.root, st.mat, { clair: { x: 0.62, y: -0.52, z: 0.3, baies: [8, 9, 10] } })
    salle.root.position.set(C.x, FOND, C.z)
    const ciel = nuit(salle.root, { r: 64, lune: [-0.32, 0.3] })
    salle.root.visible = !!run.pied
    const engin = treuil(salle.root, st.mat), fils = []
    const feux = lampes(salle.root, st.mat, places.map((p) => { const q = polaire(p.phi + 5.2 * deg, 5.25); return { x: q.x, y: 0.762, z: q.z } }))
    const allumees = () => feux.feux.filter((f) => f.visible).length
    const lum = lumieres(st.game.light, st.root), tiers = [[0, 3], [4, 7], [8, 11]]
    const voile = noir(st)
    const lueur = rond(st)
    const s = potence({ phi: 40 * deg, r: 4.6 })
    const lanternes = [lum.ajoute(() => pol(s.phi, s.r, H - 0.6), { power: 7, soft: 1.3 })]
    for (const [a, b] of tiers) {
      const p = pol(((places[a].phi + places[b].phi) / 2), 4.4, 1.5), l = lum.ajoute(p, { power: 8, soft: 2.2, souffle: 0.05 })
      l.lit = [a, b]
      lanternes.push(l)
    }
    const fil = (n, options) => { const q = { f: corde(st.root, st.mat, { n: 14, ...options }), pts: Array.from({ length: n }, () => V()) }; fils.push(q); return q }
    const tend = (q, a, b, mou = 0) => {
      q.pts.forEach((w, i) => { const k = i / (q.pts.length - 1); w.set(mix(a.x, b.x, k), mix(a.y, b.y, k) - 4 * mou * k * (1 - k), mix(a.z, b.z, k)) })
      q.f.set(q.pts)
    }
    const principale = fil(4, { r: 0.022, turns: 26 })

    // ----------------------------------------------------------- The people
    const sept = ['takeru', 'setsu', 'yuzu', 'gonta', 'jubei', 'nene', 'nono', 'ritsu'], gens = {}
    sept.forEach((n, i) => {
      const p = depart[i] ?? { x: -0.6, z: -23.2 }
      gens[n] = st.acteur(E(n), { ...p, yaw: 0 })
      gens[n].libre = false
      gens[n].face({ x: 0, z: -29 })
    })
    const isao = st.acteur(E('isao'), { x: 1.6, y: 0, z: -30.4, yaw: PI, attitude: 'bras' })
    const rino = st.acteur(Q, { x: 2.4, z: -25.4, yaw: 0.4 })
    isao.libre = rino.libre = false
    const tane = st.acteur(TANE, { ...pol(PI, 13.2, 0), yaw: 0 })
    tane.libre = false
    tane.show(false)
    const lampeTane = lum.ajoute(() => ({ x: tane.p.x - 0.3 * Math.cos(tane.yaw), y: tane.p.y + 1.25, z: tane.p.z }), { power: 0, soft: 1.6, color: [1, 0.74, 0.42] })
    const hen = poule(st.root, st.mat)
    const takeru = gens.takeru, objet = {}
    const place8 = places[8], place11 = places[YORIE], place10 = places[VIDE]

    // -------------------------------------------------------- One's own hands, seen
    const vue_ = group(st.root), regardM = new Matrix4(), nue = { peau: 0xe0ac86, ample: 0.86, bras: 0.6, bande: 0 }, gauche = mainNue(vue_, st.mat, { ...nue, gauche: true }), droite = mainNue(vue_, st.mat, nue)
    vue_.visible = false
    const tiens = (view, base) => {
      vue_.position.set(view.from.x, view.from.y, view.from.z)
      vue_.quaternion.setFromRotationMatrix(regardM.lookAt(vue_.position, V(view.to.x, view.to.y, view.to.z), V(0, 1, 0)))
      const k = Math.tan((view.fov * PI) / 360) / Math.tan((base * PI) / 360)
      vue_.scale.set(k, k, 1)
      vue_.updateMatrixWorld(true)
    }

    // What can be caught. p in the room, y where the arms must close.
    const pose = (nom, make, p, y, yaw, options) => {
      const m = make(st.root, st.mat, options), w = monde(p, y)
      m.position.set(w.x, w.y, w.z)
      m.rotation.y = yaw
      return (objet[nom] = m)
    }
    pose('coussin', larcins.coussin, polaire(place8.phi, 6.05), 0.5, place8.yaw, { couleur: 0x8a4a3a })
    const pa = polaire(place10.phi - 4 * deg, 4.98)
    pose('assiette', larcins.assiette, pa, 0.762, place10.yaw)
    const chaise = salle.chaises[YORIE]
    const cibles = {
      coussin: { ...polaire(place8.phi, 6.05), y: 0.56, tol: 0.9, nom: 'Le coussin' },
      chaise: { ...polaire(place11.phi, 6.12), y: 1.08, tol: 0.52, nom: 'La chaise de la doyenne' },
      assiette: { ...pa, y: 0.8, tol: 0.42, nom: 'L’assiette' },
    }
    for (const q of equipes) {
      const m = larcins[q.prise](st.root, st.mat, q.prise === 'coussin' ? { couleur: 0x3f6a80 } : undefined), w = monde(polaire(q.en.phi * deg, q.en.r), q.en.y)
      m.position.set(w.x, w.y, w.z)
      q.objet = m
    }
    // The wool of the old lady, still tied to her chair.
    const laine = fil(8, { r: 0.006, color: 0xc25a4a, turns: 10 }), pelote = { x: 0, z: 0, v: 0, n: 0, en: false }
    laine.f.root.visible = false

    // ------------------------------------------------------ Under the roof
    const lignes = equipes.map((q) => {
      const a = q.phi * deg, siege = polaire(a, PERCHOIR.r - 0.06), cane = perche(salle.root, st.mat, { x: siege.x, y: PERCHOIR.y + 0.42, z: siege.z, vers: PI - a, long: 2.7 })
      return {
        ...q, a, cane, corde: 1.1, vc: 0, etat: 'attend', reste: q.debut, a1: 0, tour: 0, a_: false, gele: false,
        fils: q.pend.map(() => fil(4, { r: 0.015, turns: 22 })),
      }
    })
    const auPlafond = () => {
      for (const q of lignes) {
        ;[q.tient, ...q.assis].forEach((n, i) => {
          const p = pol(q.a + q.siege - 0.13 * i, PERCHOIR.r, PERCHOIR.y - 0.47)
          gens[n].tenu = { ...p, yaw: PI - q.a, speed: 0 }
          gens[n].pose_('siege').mood(n === 'gonta' ? 'peur' : 'calme')
        })
        for (const w of q.pend) if (w.n !== 'poule') gens[w.n].pose_(w.pose, { k: 0 })
      }
      takeru.pose_('appat', { k: 0 }).mood('ruse')
      rino.tenu = { ...pol(s.phi + 0.16, 2.2, H - 0.12), yaw: -s.phi, speed: 0 }
      isao.show(false)
    }

    // A coat rack stands on something: the seat of a chair, the table, the floor.
    let debout = 0
    const socle = (w) => { const r = Math.hypot(w.x, w.z); return places.some((q) => Math.hypot(q.x - w.x, q.z - w.z) < 0.42) ? 0.47 : r > 4.46 && r < 5.6 && Math.abs(Math.atan2(w.x, -w.z)) < 2.62 ? 0.765 : 0 }
    // Everything that hangs is put where its rope says.
    function accroche(dt, time) {
      const w = s.corps
      debout += ((ronde?.meuble ? 1 : 0) - debout) * (1 - Math.exp(-dt * 6))
      const p = monde(w, mix(w.y, socle(w) + 0.95, debout))
      engin.set(s.phi, s.r, s.corde)
      // Standing, the knot is in the small of the back: no rope through a head.
      const dos = 0.17 * debout
      tend(principale, pol(s.phi, s.r, H - 0.07), { x: p.x - dos * Math.sin(s.phi), y: p.y + 0.14 - 0.1 * debout, z: p.z + dos * Math.cos(s.phi) })
      if (qui === takeru) {
        takeru.tenu = { x: p.x, y: p.y - 0.9 - 0.05 * debout, z: p.z, yaw: -s.phi + 0.5 * s.b + (noeud ? noeud.t * 5 : 0), air: !ronde?.meuble, speed: 0 }
        takeru.pose.k += ((ferme ? 1 : 0) - takeru.pose.k) * (1 - Math.exp(-dt * 14))
      }
      rino.tenu = { ...pol(s.phi + 0.16, 2.2, H - 0.12), yaw: -s.phi, speed: 0 }
      if (ctx.place && etape !== 'accueil' && etape !== 'parole') { const o = pol(s.phi - 0.16, 2.2, H - 0.12); st.place(o.x, o.z, -s.phi, o.y) }
      for (const q of lignes) q.pend.forEach((u, i) => {
        const b = q.cane.bout, k = i ? u.cote : 0, sw = 0.1 * Math.sin(time * 1.3 + q.a * 3 + i) + q.a1 * Math.sin(time * 2.1), L = q.corde - (i ? 0.5 * Math.min(1, q.corde - 0.9) : 0)
        const x = b.x + Math.cos(q.a) * (sw + k), z = b.z + Math.sin(q.a) * (sw + k), y = b.y - L
        const o = { x: C.x + x, y: FOND + y, z: C.z + z }
        u.p = o
        tend(q.fils[i], { x: C.x + b.x, y: FOND + b.y, z: C.z + b.z }, { x: o.x, y: o.y + (u.pose === 'envers' ? 0.75 : u.n === 'poule' ? 0.42 : 0.14), z: o.z })
        if (u.n === 'poule') {
          hen.root.position.set(o.x, o.y, o.z)
          hen.root.rotation.y = q.tour + Math.sin(time * 0.7) * 0.6
          hen.pose(time, dt, 0, q.etat === 'descend' || q.etat === 'monte' ? 'vole' : null)
        } else {
          gens[u.n].tenu = { x: o.x, y: o.y - 0.9, z: o.z, yaw: -q.a + q.tour + (i ? 0.8 : 0), air: true, speed: 0 }
          gens[u.n].pose.k = q.tient_ ? 1 : 0
        }
      })
    }
    let qui = takeru, ferme = false, porte = null

    // ----------------------------------------------- The others, fishing too
    function peche(dt) {
      for (const q of lignes) {
        q.a1 = Math.max(0, q.a1 - dt * 0.2)
        const bas = q.cane.bout.y - (q.en.y + (q.prise === 'coussin' ? 0.12 : bras)), but = ronde || q.gele ? 0 : { descend: 1.1, monte: -1.25 }[q.etat] || 0
        q.vc += clamp((ronde ? -2.6 : but) - q.vc, -8 * dt, 8 * dt)
        q.corde = clamp(q.corde + q.vc * dt, 1.05, bas)
        if (ronde) { if (q.etat === 'descend') { q.etat = 'attend'; q.reste = 3 } continue }
        if (noeud?.q === q) continue
        q.tour *= Math.exp(-dt * 1.5)
        if (q.etat === 'attend' && !q.tient_ && (q.reste -= dt) < 0) {
          q.etat = 'descend'
          q.rate = Math.random() < 0.45 && !q.deja
          const l = c.rivaux[E(q.pend[0].n === 'poule' ? 'ritsu' : q.pend[0].n)]
          st.say(E(q.pend[0].n === 'poule' ? 'ritsu' : q.pend[0].n), l[0])
          if (q.pend.length > 1 && !q.deja && !st.fait('genin.sosie')) st.after(2.4, () => st.say(...c.sosie))
        } else if (q.etat === 'descend' && q.corde >= bas - 0.02) {
          q.etat = 'prend'
          q.reste = 1.4
        } else if (q.etat === 'prend' && (q.reste -= dt) < 0) {
          q.etat = 'monte'
          q.deja = true
          if (!q.rate) {
            q.tient_ = true
            const nom = q.pend[0].n
            if (nom === 'poule') { hen.root.add(q.objet); q.objet.position.set(0, -0.1, 0); q.objet.rotation.set(0, 0, 0) } else gens[nom].pose.carry = { object: q.objet, where: 'chest', at: [0, 0.12, -0.52], turn: [PI / 2, 0, 0] }
            st.bell(620)
            st.say(E(nom === 'poule' ? 'ritsu' : nom), c.rivaux[E(nom === 'poule' ? 'ritsu' : nom)][1])
          }
        } else if (q.etat === 'monte' && q.corde <= 1.08) {
          q.etat = 'attend'
          q.reste = 5 + Math.random() * 6
        }
      }
    }

    // ----------------------------------------------------------- The watch
    function appelle() {
      if (ronde || etape === 'noir') return
      rondes++
      const long = ctx.save?.flags?.['tane.nuit'] === 'mouchoir'
      ronde = { t: 0, pas: 'nez', avant: long ? 7.5 : 5, long, un: rondes === 1 && qui === takeru }
      prochaine = 1e9
      bruit = 0
      st.dire(TANE, long ? c.tane.nez2 : c.tane.nez, { every: 0, urgent: true })
      st.bell(138)
      if (ronde.un) {
        st.after(1.7, () => st.say(...c.meuble[0], { urgent: true }))
        st.after(4.2, () => { st.say(...c.meuble[1].slice(0, 2), { urgent: true }); takeru.mood('peur') })
      } else st.after(1.7, () => st.dire(Q, c.prevenus, { every: 0, urgent: true }))
      if (long) st.after(3.6, () => st.bell(150))
    }
    // Which way the door is, seen from whoever hangs.
    const sens = () => Math.sign(angle(PI, s.phi)) || 1
    const chemin = [[PI, 13.2], [PI, 10.2], [PI * 0.985, 7.4], [PI * 1.02, 3.6]]
    function passe(dt, input) {
      const r = ronde
      r.t += dt
      const w = s.corps
      if (r.pas === 'nez') {
        if (r.t < r.avant) return
        r.pas = 'entre'
        r.t = 0
        tane.show(true).put({ ...pol(...chemin[0], 0), yaw: 0 })
        r.i = 1
        // The first time, the rope is stuck and he stays where he is: furniture. She
        // sees a coat rack, so nobody was seen. After that, it is up to the player.
        r.meuble = qui === takeru && (r.un || w.y < 2.75)
        if (r.un) {
          // Straight to the new coat rack, along the back of the chairs.
          const but = s.phi + 0.2 * sens(), arc = Math.max(1, Math.ceil(Math.abs(angle(PI, but)) / 0.3))
          r.route = [chemin[0], chemin[1], ...Array.from({ length: arc + 1 }, (_, i) => [PI - (angle(PI, but) * i) / arc, i === arc ? 7.2 : 7.7])]
        }
        if (r.meuble) {
          if (!r.un) run.vus = (run.vus || 0) + 1
          ferme = false
          s.va = s.vb = s.vt = s.vr = 0
          takeru.pose_('statue3').mood('peur')
        }
        return
      }
      salle.porte(clamp(r.pas === 'sort' ? 1.4 - r.t * 0.6 : r.t * 1.6))
      lampeTane.power = mix(lampeTane.power, r.pas === 'fini' ? 0 : 9, 1 - Math.exp(-dt * 3))
      const va = (i, v) => {
        const q = pol(...(r.route || chemin)[i], 0), p = tane.tenu ?? { ...tane.p }, d = ecart(p, q)
        if (d < 0.05) return true
        const k = Math.min(1, (v * dt) / d)
        tane.tenu = { x: p.x + (q.x - p.x) * k, y: FOND, z: p.z + (q.z - p.z) * k, yaw: Math.atan2(p.x - q.x, p.z - q.z), speed: v }
        return d < v * dt + 0.05
      }
      if (r.pas === 'entre') {
        if (r.un && r.route.length - r.i < 3 && ecart(tane.p, takeru.p) < 3.4) r.pres = 1
        if (va(r.i, r.un ? 2.7 : 2.1) && ++r.i >= (r.route ? r.route.length : r.meuble ? 3 : 4)) {
          r.pas = 'regarde'
          r.t = 0
          tane.tenu.speed = 0
          const bouge = s.elan > 0.45 && !r.meuble
          if (r.un) st.say(TANE, c.tane.patere[0], { urgent: true })
          else st.dire(TANE, r.meuble ? c.tane.manteau : bouge ? c.tane.haut : c.tane.vide, { every: 0, urgent: true })
          r.duree = r.un ? 7.4 : 4.2
        }
      } else if (r.pas === 'regarde') {
        const p = r.meuble ? takeru.p : r.t > 2 && s.elan > 0.45 ? monde(w, w.y) : pol(0.4 * Math.sin(r.t * 1.3), 6, 0)
        tane.tenu.yaw += clamp(angle(Math.atan2(tane.p.x - p.x, tane.p.z - p.z), tane.tenu.yaw), -2 * dt, 2 * dt)
        if (r.meuble && r.t > (r.un ? 2.9 : 0.8) && !r.geste) { r.geste = true; tane.gesture('donne'); if (r.un) st.say(TANE, c.tane.patere[1], { urgent: true }) }
        // The shawl goes on between two pictures.
        if (r.un && r.t > 3.7 && r.pres < 2) { r.pres = 2; takeru.pose.dos = larcins.chale(st.root, st.mat); st.bell(392) }
        if (r.t > r.duree) { r.pas = 'sort'; r.t = 0; r.i = r.route ? r.route.length - 2 : 2 }
      } else if (r.pas === 'sort') {
        if (r.un && r.t > 2.2) r.pres = 0
        if (va(r.i, r.un ? 3.1 : 2.3) && --r.i < 0) {
          salle.porte(0)
          tane.show(false)
          tane.tenu = null
          lampeTane.power = 0
          st.bell(120)
          if (r.meuble) { takeru.pose_('appat', { k: 0 }).mood('ruse'); if (r.un) st.after(1.2, () => st.say(...c.repart, { urgent: true })) }
          ronde = null
          prochaine = rondes < 3 ? t + 46 : 1e9
        }
      }
    }

    // ------------------------------------------------------------ The rope
    const cible = () => cibles[etape]
    const aide = () => (essais > 5 ? 1.6 : essais > 2 ? 1.35 : 1)
    const fondIci = () => {
      const k = cible()
      if (k && Math.hypot(s.x - k.x, s.z - k.z) < 0.95) return k.y + bras - 0.1
      const table = s.r > 4.2 && s.r < 5.8 && Math.abs(angle(s.phi, 0)) < 2.66
      return table ? 1.42 : s.r > 5.7 && s.r < 6.6 ? 1.72 : 0.95
    }
    function attrape() {
      const k = cible(), w = s.corps, d = k ? Math.hypot(w.x - k.x, w.z - k.z) : 9
      ferme = true
      run.essais = (run.essais || 0) + 1
      if (k && d < k.tol * aide() && Math.abs(w.y - bras - k.y) < 0.42) {
        essais = 0
        st.bell(660)
        st.after(0.12, () => st.bell(880))
        porte = etape
        prend(etape)
        return
      }
      essais++
      st.after(0.7, () => { if (!porte) ferme = false })
      if (!k || d > 2.4) return
      if (qui === takeru) st.dire(E('takeru'), c.rien, { every: 0, urgent: true })
    }
    function prend(nom) {
      pris.add(nom)
      run.pince = [...pris]
      run.prises = pris.size
      if (nom === 'coussin') {
        takeru.pose.carry = { object: objet.coussin, where: 'chest', at: [0, 0.12, -0.56], turn: [PI / 2, 0, 0] }
        s.charge = 0.1
        st.say(E('takeru'), c.coussin[0], { urgent: true })
      } else if (nom === 'chaise') {
        takeru.pose.carry = { object: chaise, where: 'chest', at: [0, 0.16, -1.52], turn: [PI / 2, 0, 0] }
        s.charge = 1
        bruit += 0.2
        st.dire(E('takeru'), c.chaise, { every: 0, urgent: true })
        laine.f.root.visible = true
        Object.assign(pelote, { en: true, ...polaire(place11.phi, 5.9), v: 2.6, n: 0 })
        st.after(3.2, () => st.say(...c.laine, { urgent: true }))
      } else {
        assiette = { t: 0, pris: false }
        st.say(...c.citron[0], { urgent: true })
        st.after(3.2, () => st.say(...c.citron[1], { urgent: true }))
      }
    }
    // Nobody stays under this roof for ever. After six misses or seventy seconds, the
    // one who hangs brings the thing closer with a foot; later still, Rinô takes
    // the crank and does it herself.
    const secours = { etape: null, t: 0, pied: false, donne: false }
    const bouge = { coussin: () => objet.coussin, chaise: () => chaise, assiette: () => objet.assiette }
    function aider(dt) {
      if (secours.etape !== etape) Object.assign(secours, { etape, t: 0, pied: false, donne: false })
      const k = cible()
      if (!k || porte || ronde || noeud) return
      secours.t += dt
      const w = s.corps, d = Math.hypot(w.x - k.x, w.z - k.z)
      if ((essais > 5 || secours.t > 70) && d < 1.9 && d > 0.1 && s.corde > 2.4) {
        if (!secours.pied) { secours.pied = true; st.dire(qui === takeru ? E('takeru') : 'hero', qui === takeru ? c.pied : c.pied2, { every: 0, urgent: true }) }
        const v = Math.min(1, (0.7 * dt) / d), m = bouge[etape](), dx = (w.x - k.x) * v, dz = (w.z - k.z) * v
        // The plate stays on the table: it slides along it, never over the edge.
        const r = Math.hypot(k.x + dx, k.z + dz)
        if (etape === 'assiette' && (r < 4.75 || r > 5.35)) return
        k.x += dx
        k.z += dz
        m.position.x += dx
        m.position.z += dz
      }
      if (secours.t > 105 && !secours.donne) { secours.donne = true; st.say(...(qui === takeru ? c.donne : c.donne2), { urgent: true }) }
    }

    // Two ropes that meet do two turns together.
    function croise(dt) {
      if (noeud) {
        noeud.t += dt
        noeud.q.tour = -noeud.t * 5
        if (noeud.t > 0.9 && !noeud.dit) { noeud.dit = true; st.say(noeud.b, noeud.mots[1], { urgent: true }) }
        if (noeud.t > 2.5) {
          const u = noeud.q.pend[0].p, w = monde(s.corps, 0), d = ecart(u, w) || 1
          s.pousse((w.x - u.x) / d, (w.z - u.z) / d, 1.5)
          noeud.q.a1 = 0.3
          noeud.q.libre = t + 5
          noeud = null
        }
        return
      }
      if (s.corde < 1.7 || ronde) return
      const w = monde(s.corps, s.corps.y)
      for (const q of lignes) for (const u of q.pend) {
        if (!u.p || (q.libre || 0) > t || q.corde < 1.7 || ecart(u.p, w) > 0.62 || (u.p.y > w.y + 1.2 && q.corde < 2.4)) continue
        const mots = c.noeud[(run.noeuds = (run.noeuds || 0) + 1) % c.noeud.length]
        noeud = { t: 0, q, mots, b: E(u.n === 'poule' ? 'ritsu' : u.n) }
        bruit += 0.2
        st.bell(233)
        st.say(qui === takeru ? E('takeru') : 'hero', mots[0], { urgent: true })
        return
      }
    }

    let tenait = false, retard = []
    function manie(dt, input) {
      let { x = 0, y = 0, held = false } = input
      // Hanging yourself, you give orders, and orders take a moment to climb.
      if (qui !== takeru) {
        retard.push({ x, y, held, t })
        while (retard.length > 1 && retard[0].t < t - 0.24) retard.shift()
        ;({ x, y, held } = retard[0])
        x *= 0.6
        y *= 0.6
      }
      const k0 = cible()
      if (k0 && !x && !y && !porte && s.corde < 2) {
        // After two misses, the beam leans by itself towards what is wanted.
        const da = angle(Math.atan2(k0.x, -k0.z), s.phi) * s.r, dr = Math.hypot(k0.x, k0.z) - s.r
        if (Math.hypot(da, dr) < (qui === takeru ? 0.35 * aide() : 0.75) && (essais > 1 || qui !== takeru)) { x = clamp(da * 1.1 - s.vt * 0.3, -0.3, 0.3); y = clamp(dr * 1.1 - s.vr * 0.3, -0.3, 0.3) }
      }
      if (noeud) x = y = 0, held = false
      const libre = !porte && !ronde?.meuble, descend = held && libre && !lache && !(ronde && ronde.pas !== 'nez')
      const avant = s.corde, fond = fondIci()
      if (descend) tenait = true
      else if (tenait) {
        tenait = false
        if (s.corde > 2.1 && !ronde) { lache = { t: 0 }; attrape() }
      }
      if (lache && (lache.t += dt) > 0.45 && s.corde <= s.court + 0.02) lache = null
      s.update(dt, { x: ronde && ronde.pas !== 'nez' ? x * 0.3 : x, y: ronde && ronde.pas !== 'nez' ? y * 0.3 : y, file: descend || coince() === 1, monte: !descend && !coince() && !ronde?.meuble && (!lache || lache.t > 0.4), fond, frein: aide() })
      if (s.clic) st.bell(descend ? 1244 : 988)
      // The table, met too fast.
      if (descend && pivotBas(fond) && !sur) {
        sur = true
        const k = cible()
        if (!(k && Math.hypot(s.x - k.x, s.z - k.z) < 0.95)) {
          bruit += 0.22
          st.bell(156)
          if (qui === takeru) st.dire(E('takeru'), c.table, { every: 6, urgent: true })
        }
      } else if (!pivotBas(fond)) sur = null
      if (s.corps.y < 1.7 && s.vite > 1.1) bruit += dt * 0.12
      bruit = Math.max(0, bruit - dt * 0.05)
      if (descend && avant < 1.6 && s.corde >= 1.6 && qui === takeru) st.dire(E('takeru'), s.elan > 0.45 ? c.balance : c.descend, { every: 7 })
      // The lamps tremble before she comes.
      feux.feux.forEach((f, i) => f.scale.set(1, 1 + Math.min(1, bruit) * 0.35 * Math.sin(t * 31 + i * 2), 1))
      if (bruit > 0.62 && silence <= 0) { silence = 9; st.dire(E('takeru'), c.chut, { every: 5, urgent: true }) }
      silence -= dt
      if (rondes < 3 && (bruit >= 1 || t > prochaine || (etape === 'chaise' && !rondes && s.corde > 2.5))) appelle()
      else if (bruit >= 1) {
        // Three times up the stairs is enough for one night.
        bruit = 0.25
        st.dire(TANE, c.tane.vent, { every: 0, urgent: true })
        st.bell(138)
      }
    }
    const pivotBas = (fond) => s.corps.y <= fond + 0.08
    // Stuck: 1, the rope still slips a little; 2, it does not move at all.
    const coince = () => (ronde?.un && ronde.pas === 'nez' ? (s.corps.y > 1.95 ? 1 : 2) : 0)

    // -------------------------------------------------------------- Cameras
    const oeil = { from: null, to: null }
    function cadre(dt, from, to, fov, vif = 5) {
      const k = 1 - Math.exp(-dt * vif)
      if (!oeil.from) { oeil.from = { ...from }; oeil.to = { ...to }; oeil.fov = fov }
      for (const n of ['x', 'y', 'z']) { oeil.from[n] += (from[n] - oeil.from[n]) * k; oeil.to[n] += (to[n] - oeil.to[n]) * k }
      oeil.fov += (fov - oeil.fov) * k
      return { from: { ...oeil.from }, to: { ...oeil.to }, fov: oeil.fov }
    }
    const coupe = () => (oeil.from = null)
    let planRonde = 0
    function regarde(dt) {
      const large = ronde && ronde.pas !== 'nez'
      const plan = large ? 1 + (ronde.un ? ronde.pres || 0 : 0) : 0
      if (plan !== planRonde) { planRonde = plan; coupe() }
      if (plan > 1) {
        // The two of them, then him alone with his present.
        const q = takeru.p, m = tane.p, y = q.y - FOND, k = sens()
        if (plan === 2) return cadre(dt, pol(s.phi - 0.3 * k, 8.9, 1.5 + 0.3 * y), { x: mix(q.x, m.x, 0.46), y: FOND + 1.15 + 0.5 * y, z: mix(q.z, m.z, 0.46) }, 40, 3)
        return cadre(dt, pol(s.phi - 0.07 * k, Math.hypot(s.corps.x, s.corps.z) + 1.75, y + 1.42), { x: q.x, y: q.y + 1.28, z: q.z }, 38, 3)
      }
      if (large && qui === takeru) return cadre(dt, pol(0.12, 6.2, 5.3), pol(PI, 4.4, 2), 60)
      const w = s.corps
      if (qui !== takeru) {
        // From the end of the rope: the table comes up.
        const e = monde(w, w.y + 0.05), v = large ? tane.p : pol(s.phi, s.r + 1.15, 0)
        return cadre(dt, e, large ? { x: v.x, y: v.y + 1.2, z: v.z } : { x: v.x + s.b * 0.4, y: FOND + Math.max(-1.2, w.y - 3), z: v.z }, 62, large ? 3 : 9)
      }
      // Across the table: whoever hangs, the thing below, and the fire between them.
      const bas = clamp((s.corde - 1.25) / 3.6), e = polaire(s.phi - s.vt * 0.02, s.r - mix(6.3, 4.9, bas))
      return cadre(dt, monde(e, mix(3.7, 2.9, bas)), pol(s.phi, s.r + 0.25, mix(3.1, 1.75, bas)), mix(60, 52, bas), 5)
    }

    // ---------------------------------------------------------- The scenes
    // The last storey of the real tower, seen from the air: three ropes under the
    // eaves, nine thieves, and the hen who came along in somebody's collar.
    function monteAuToit() {
      etape = 'film'
      // On the side of the tower: in front hangs the great round sign of the village.
      const grimpe = [rino, gens.takeru, ...sept.slice(1).map((n) => gens[n])], brins = [FACE - 0.105, FACE - 0.235, FACE - 0.36, FACE + 0.16, FACE + 0.3]
      const long = brins.map((a) => { const p = polaire(a, 13), q = fil(8, { r: 0.028, turns: 30 }); tend(q, { x: C.x + p.x, y: 28.8, z: C.z + p.z }, { x: C.x + p.x, y: 20.9, z: C.z + p.z }); return q })
      grimpe.forEach((a, i) => {
        const p = polaire(brins[i % 5], 13.24)
        a.y0 = i < 2 ? 20.95 + 0.75 * i : 21.5 + (i > 4 ? 2.7 : 0) + 0.35 * (i % 3)
        a.pas0 = i < 2 ? 1 : 0.42
        a.tenu = { x: C.x + p.x, y: a.y0, z: C.z + p.z, yaw: -brins[i % 5] + PI, speed: 0 }
        a.pose_('grimpe')
        a.pose.t = i * 0.55
      })
      montee = { t: 0, h: 0, gens: grimpe }
      const vu = (phi, r, y) => { const p = polaire(phi, r); return { x: C.x + p.x, y, z: C.z + p.z } }
      st.film([
        { from: vu(FACE + 0.62, 25, 20.4), from2: vu(FACE + 0.44, 22, 24.2), to: vu(FACE - 0.03, 12.6, 25.2), to2: vu(FACE - 0.03, 12.6, 25), fov: 46, seconds: 3, exact: true },
      ], () => mains_.monte(() => {
        montee = null
        for (const q of long) q.f.show(false)
        for (const a of grimpe) { a.pose_(null); delete a.pose.t }
        salle.root.visible = true
        auPlafond()
        arrive()
      }))
    }
    let montee = null
    const mains_ = cordee({ st, monde, pol, vue: vue_, tiens, gauche, droite, oeil: objectif(), gens, rino, takeru, chaise, s, montee: () => montee ?? {}, principale, tend, c })
    function arrive() {
      etape = 'film'
      const debute = () => {
        coupe()
        auPlafond()
        etape = pris.has('chaise') ? 'echange' : pris.has('coussin') ? 'chaise' : 'coussin'
        if (etape === 'chaise') prochaine = t + 14
        if (etape === 'echange') parle()
        else st.dire(E('takeru'), c.apprend, { every: 0, urgent: true })
      }
      // Whoever comes back to this round knows the beam already.
      if (pris.size) return debute()
      st.film([
        { from: pol(PI, 9.4, 2.1), from2: pol(PI, 8, 3.4), to: pol(0, 3, 4.6), to2: pol(0, 5, 5.2), fov: 62, seconds: 3, exact: true },
      ], () => mains_.poutre(debute))
    }
    function parle() {
      etape = 'dialogue'
      delete takeru.pose.carry
      st.root.add(chaise)
      s.charge = 0
      s.corde = s.court
      suspendu()
    }
    // A talk held on a beam, over a rope that changes hands.
    function suspendu() {
      const talk = ctx.book?.talks?.['examens.chunin.atoi']
      if (!talk) return descends('rino')
      qui = null
      mains_.noeud(talk, (o) => {
        for (const [k, v] of [o.do?.set || []].filter((x) => x.length)) { run.corde2 = v; run.faits = { ...run.faits, [k]: v } }
        descends(run.corde2)
        // They answer while the rope already runs.
        let quand = 0.5
        for (const [who, texte] of talk.nodes[o.to]?.say || []) { st.after(quand, () => st.say(who, texte, { urgent: true })); quand += duree(texte) }
        guide = quand + 2
      })
    }
    function descends(mainQui) {
      run.corde2 = mainQui || 'rino'
      qui = 'hero'
      etape = 'assiette'
      essais = 0
      porte = null
      ferme = false
      retard = []
      s.court = 1.25
      coupe()
      prochaine = 1e9
      voile.a(1)
      voile.vers(0, 1.6)
    }
    // The last look: twelve lamps, one breath each.
    function souffle() {
      etape = 'noir'
      ronde = null
      attente = 0
      prochaine = 1e9
      st.say(...c.coince, { urgent: true })
      tane.show(true).put({ ...pol(PI, 12, 0), yaw: 0 })
      fin = { t: -3.4, i: 0, pas: 0, reste: 0, suite: [...places.keys()].reverse().filter((i) => i !== VIDE).concat(VIDE) }
    }
    // Held out in front of the lens on the way up, then taken from above.
    let assiette = null
    function tenue(dt) {
      if (!assiette) return
      assiette.t += dt
      const haut = clamp((attente - 1.9) / 0.7), w = s.corps, q = pol(s.phi, s.r + 0.62, w.y - 0.36 + 0.02 * Math.sin(t * 2.2)), m = objet.assiette, k = 1 - Math.exp(-dt * 9)
      if (haut >= 1) return (m.visible = false)
      m.position.x += (q.x + s.b * 0.3 - m.position.x) * k
      m.position.z += (q.z - m.position.z) * k
      m.position.y += (q.y + 1.5 * haut * haut - m.position.y) * k
      m.rotation.set(0.2 * Math.sin(t * 1.7) * (1 - haut), -s.phi, 0)
    }
    let fin = null
    function eteint(dt) {
      fin.t += dt
      salle.porte(clamp((fin.t + 3.4) * 1.4))
      const n = fin.suite.length, der = fin.i === n - 1, fini = fin.i >= n
      lampeTane.power = mix(lampeTane.power, fini ? 3 : 8, 1 - Math.exp(-dt * 3))
      const q = places[fin.suite[Math.min(fin.i, n - 1)]], but = pol(q.phi, 3.95, 0), p = tane.tenu ?? { ...tane.p }, d = ecart(p, but), v = der ? 2.3 : fin.t < 0 ? 3.2 : 3.7
      if (d > 0.08) {
        const k = Math.min(1, (v * dt) / d)
        tane.tenu = { x: p.x + (but.x - p.x) * k, y: FOND, z: p.z + (but.z - p.z) * k, yaw: Math.atan2(p.x - but.x, p.z - but.z), speed: v }
      } else {
        const o = pol(q.phi, 6, 0)
        tane.tenu = { ...p, yaw: Math.atan2(p.x - o.x, p.z - o.z), speed: 0 }
        // Before the last one, she stays a moment with the light in her hand.
        if (der && !fin.dit) { fin.dit = true; fin.reste = 2.1; st.say(TANE, c.tane.lampes[3], { urgent: true }) }
        if (!fini && (fin.reste -= dt) <= 0) {
          const lampe = feux.feux[fin.suite[fin.i]], f = lampe.position
          lampe.visible = false
          st.poussiere.spray({ x: C.x + f.x, y: FOND + f.y + 0.05, z: C.z + f.z }, { count: 9, color: 0x8b8690, speed: 0.3, up: 0.9, size: 0.05, life: 1.2, fall: -0.4 })
          st.bell(520 - fin.i * 22)
          if (fin.i === 0) st.say(TANE, c.tane.lampes[0], { urgent: true })
          if (fin.i === 5) st.say(TANE, c.tane.lampes[1], { urgent: true })
          if (fin.i === n - 2) st.say(TANE, c.tane.lampes[2], { urgent: true })
          if (++fin.i >= n) fin.pas = fin.t
        }
      }
      if (fin.i >= fin.suite.length) {
        const u = fin.t - fin.pas
        if (u > 1.7 && !fin.atch) { fin.atch = true; st.say(...c.eternue, { urgent: true }); st.bell(180); s.vc = 2 }
        // The rope begins to give, he says so, and only then does everything go.
        if (u > 2.6 && !fin.cede) { fin.cede = true; st.say(...c.glisse, { urgent: true }) }
        if (fin.cede && !fin.glisse) s.corde = Math.min(s.long, s.corde + 0.45 * dt)
        if (u > 3.8 && !fin.glisse) { fin.glisse = true; voile.vers(1, 3.4); lampeTane.power = 0; tane.show(false) }
        if (fin.glisse) { s.corde = Math.min(s.long, s.corde + 7 * dt); s.va += dt * 2 }
        if (u > 4.8) return true
      }
      return false
    }

    // ------------------------------------------------------- The automatic player
    st.etat = () => ({ etape, phi: +(s.phi / deg).toFixed(0), r: +s.r.toFixed(1), corde: +s.corde.toFixed(1), elan: +s.elan.toFixed(2), bruit: +bruit.toFixed(2), ronde: ronde?.pas, vus: run.vus || 0, noeuds: run.noeuds || 0, ...(mains_.etape && mains_.etat()) })
    // Rinô's own hands on the crank.
    let relache = false
    const pilote = () => {
      const q = st.aide(), held = !!q.act && !relache
      relache = !q.act && s.corde > 1.9
      return { x: q.x || 0, y: q.y || 0, held }
    }
    st.aide = () => {
      if (st.enScene || st.filming) return {}
      if (mains_.etape) return mains_.aide()
      const k = cible()
      if (!k || porte) return { hold: true }
      if (ronde) return { hold: true, act: false }
      const phi = Math.atan2(k.x, -k.z), da = angle(phi, s.phi), dr = Math.hypot(k.x, k.z) - s.r, x = clamp((da * s.r - s.vt * 0.28) * 1.6, -1, 1), y = clamp((dr - s.vr * 0.28) * 1.8, -1, 1)
      const la = Math.abs(da * s.r) < 0.12 && Math.abs(dr) < 0.12, w = s.corps, d = Math.hypot(w.x - k.x, w.z - k.z), pretDeProfondeur = Math.abs(w.y - bras - k.y) < 0.22
      return { hold: true, x: Math.abs(x) < 0.12 ? 0 : x, y: Math.abs(y) < 0.12 ? 0 : y, act: (la && s.elan < 0.5 && !lache && !(pretDeProfondeur && d < k.tol * 0.7)) || (s.corde > 1.9 && !lache && !(pretDeProfondeur && d < k.tol * 0.7)) }
    }

    return {
      update(dt, time, input) {
        const film = st.update(dt, time, input)
        t += dt
        lum.update(dt, time)
        for (const l of lanternes) if (l.lit) { const n = feux.feux.slice(l.lit[0], l.lit[1] + 1).filter((f) => f.visible).length; l.power = 8.5 * (n / 4) }
        if (etape === 'accueil') {
          if (run.pied) { auPlafond(); arrive() } else {
            etape = 'parole'
            st.parler('examens.chunin.pied', () => { run.pied = true; monteAuToit() })
          }
        }
        if (etape === 'parole') return { hold: true }
        if (montee) {
          montee.t += dt
          if (!mains_.etape) montee.h += dt * 0.3
          montee.gens.forEach((a, i) => { a.pose.t = montee.t + i * 0.55; a.tenu = { ...a.tenu, y: a.y0 + montee.h * a.pas0 + 0.06 * Math.abs(Math.sin(a.pose.t * 4.4)) } })
        } else accroche(dt, time)
        if (pelote.en) {
          // It runs under the table, and does not come back.
          pelote.v = Math.max(0, pelote.v - dt * 0.5)
          pelote.x += -0.62 * pelote.v * dt
          pelote.z += (-0.3 - 0.4 * Math.sin(t * 0.9)) * pelote.v * dt
          const n = Math.hypot(pelote.x, pelote.z)
          if (n > 4.1 && n < 4.6) pelote.v *= Math.exp(-dt * 3)
          const w = monde(s.corps, Math.max(0.03, s.corps.y - 0.9))
          tend(laine, porte === 'chaise' || etape === 'chaise' ? w : pol(s.phi, 3.1, H), monde(pelote, 0.02), 0.25)
        }
        if (film) { voile.suit(film.view.from); if (!montee && etape !== 'dialogue') peche(dt * 0.4); return st.cine(film) }
        if (mains_.etape) {
          mains_.pas(dt, input)
          const view = mains_.cadre(dt)
          if (view) {
            // The hidden one stands where the eyes are, so that nothing far goes soft.
            st.place(view.from.x, view.from.z, Math.atan2(view.from.x - view.to.x, view.from.z - view.to.z), view.from.y - 1.45)
            voile.suit(view.from)
            if (etape === 'film' && !montee) peche(0)
            return { hold: true, view, goal: mains_.but, text: '' }
          }
          return { hold: true, view: regarde(dt), text: '' }
        }
        if (etape === 'noir') {
          const over = eteint(dt)
          if (!fin.glisse) s.update(dt, { monte: s.corde > 2.6 })
          const e = monde(s.corps, s.corps.y), v = cadre(dt, e, fin.glisse ? pol(s.phi, s.r + 0.2, -2) : { x: tane.p.x, y: FOND + 0.9, z: tane.p.z }, 64, fin.glisse ? 7 : 2.6)
          voile.suit(v.from)
          if (over) { run.butin = ['chaise', 'assiette']; return { done: true } }
          return { hold: true, view: v, text: '' }
        }
        peche(dt)
        croise(dt)
        aider(dt)
        manie(dt, secours.donne ? pilote() : input)
        if (ronde) passe(dt, input)
        tenue(dt)

        // Once up, what was caught has a story of its own.
        if (porte && s.corde <= s.court + 0.03 && !ronde) {
          attente += dt
          if (porte === 'coussin' && attente > 1.5) {
            const w = monde(s.corps, s.corps.y - 0.5), m = objet.coussin
            delete takeru.pose.carry
            const chute = { v: 0 }
            st.after(0.02, () => { st.root.add(m); m.position.set(w.x, w.y, w.z); m.rotation.set(0.3, 1, 0.2); m.visible = true })
            st.add({ update(d) { if (chute.fini || !m.parent) return; chute.v += 9 * d; m.position.y = Math.max(FOND + 0.02, m.position.y - chute.v * d); if (m.position.y <= FOND + 0.03) { chute.fini = true; m.rotation.set(0, 1, 0); st.poussiere.spray(m.position, { count: 8, color: 0xc9b78f, speed: 1, up: 0.5, size: 0.05, life: 0.5 }) } } })
            st.say(E('takeru'), c.coussin[1], { urgent: true })
            porte = null
            ferme = false
            attente = 0
            s.charge = 0
            etape = 'chaise'
            prochaine = t + 13
          } else if (porte === 'chaise' && attente > 1.6) {
            porte = null
            attente = 0
            parle()
            return { hold: true, view: regarde(dt) }
          } else if (porte === 'assiette' && attente > 4.6) souffle()
        } else if (!porte) attente = 0

        if (qui === 'hero' && (guide -= dt) < 0) { guide = 7; st.dire(run.corde2 === 'takeru' ? E('takeru') : Q, c.rino, { every: 5 }) }
        const k = cible(), view = regarde(dt), dehors = ronde && ronde.pas !== 'nez'
        {
          const w = s.corps, d = k ? Math.hypot(w.x - k.x, w.z - k.z) : 9, r = Math.hypot(w.x, w.z), table = r > 4.46 && r < 5.6 && Math.abs(Math.atan2(w.x, -w.z)) < 2.62
          lueur.a(dt, monde(w, d < 0.4 ? k.y : table ? 0.765 : 0.005), 0.42, !!k && d < k.tol * aide() * 0.9, !porte && !dehors && !!k)
        }
        voile.suit(view.from)
        texte = dehors ? 'Plus un geste.' : ronde?.un ? 'La corde est coincée.' : ronde ? 'Remonte. Elle arrive.' : porte ? '' : s.corde > 1.7 ? 'Relâche ' + st.touche() + ' : attraper' : 'Place la corde, puis maintiens ' + st.touche() + ' : descendre'
        return { hold: true, view, text: texte, ...(bruit > 0.05 && { meter: Math.min(1, bruit) }), ...(k && !dehors && { target: { name: k.nom, x: C.x + k.x, z: C.z + k.z } }) }
      },
      clear() {
        for (const a of Object.values(gens)) delete a.pose.carry
        for (const q of fils) q.f.clear?.() ?? q.f.root.removeFromParent()
        gauche.dispose()
        droite.dispose()
        vue_.traverse((o) => o.isMesh && o.geometry.dispose())
        lum.clear()
        lueur.clear()
        engin.dispose()
        feux.dispose()
        for (const q of lignes) q.cane.dispose()
        hen.dispose()
        ciel.dispose()
        salle.dispose()
        void h0
        st.clear()
      },
    }
  },
}
