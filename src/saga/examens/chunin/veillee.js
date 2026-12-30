import { Matrix4 } from 'three'
import { Batch, V, PI, CLOTH, array, clamp, group, mix } from '../../../geo.js'
import { plateau, nomDe } from '../outils/plateau.js'
import { lumieres } from '../outils/lumieres.js'
import { ombres, paupieres } from '../outils/ombres.js'
import { corde } from '../modeles/decor.js'
import { refuge, nattes, pieges as modeles, billot, bolRenverse, couverture, coquille, poussin, FEU, POUTRE, LX } from '../modeles/refuge.js'
import * as larcins from '../modeles/larcins.js'
import { poule } from '../modeles/poule.js'
import { main as mainNue } from '../modeles/main.js'
import { moufle } from '../modeles/col.js'
import { vivants } from '../modeles/tenue.js'
import { E } from '../genin/troupe.js'
import { cris } from '../textes/chunin.js'
import { FOND } from '../modeles/conseil.js'
import { C, monde, duree, objectif } from './salle.js'
import { noir } from './pince.js'

// Round four. A hut under the pass, one fire, nine thieves who sleep together.
// The rule says: keep everything until the morning. So one lies down with three
// strings around the wrist, closes the eyes, not quite, and watches the white
// wall: the fire paints on it whoever comes to steal. A trap makes them speak;
// the string catches them. Then everybody sleeps for good, and nobody guards
// anything any more. What the hand does then is nobody's business but its own.
const c = cris.veillee, Q = 'rino', T = E('takeru'), S = E('setsu'), Y = E('yuzu'), B = E('gonta'), J = E('jubei'), N = E('nene'), O = E('nono'), R = E('ritsu'), I = E('isao')
const m = (x, y, z) => monde({ x, z }, y), doux = (k) => k * k * (3 - 2 * k)
const vers = (a, b) => Math.atan2(a.x - b.x, a.z - b.z)
const LIT = { x: -2.25, y: 0.62, z: 0 }, MURX = -LX

// The three ways to the bed, and what is at the end of each. Seen from the bed,
// the painted wall in front: the bundles on the right, the coats on the left.
const chemins = {
  gonta: { qui: [B], larcin: 'chaise', bute: 1.02, pas: [[1.05, -2.15], [-0.35, -1.5], [-1.25, -0.72], [-2.34, -0.86]], fin: [-3.72, -1.3], piege: { x: -2.3, y: 0, z: -0.95 }, vise: { x: 0.1, y: 0.75, z: -2.05 }, meilleur: 'cuillers' },
  jumelles: { qui: [N, O], larcin: 'encrier', bute: 1.02, pas: [[1.5, 0], [0.2, 0], [-1.0, 0], [-1.9, 0]], fin: [-3.7, 0], piege: { x: -1.9, y: POUTRE + 0.09, z: 0 }, vise: { x: 0.2, y: 1.75, z: 0 }, meilleur: 'farine' },
  yuzu: { qui: [Y], larcin: 'assiette', bute: 1.02, pas: [[0.72, 1.62], [-0.3, 1.45], [-1.25, 0.74], [-2.34, 0.88]], fin: [-3.72, 1.12], piege: { x: -2.3, y: 0, z: 0.98 }, vise: { x: 0.1, y: 0.8, z: 1.95 }, meilleur: 'pois' },
}
const cotes = ['gonta', 'jumelles', 'yuzu'], outils = ['cuillers', 'farine', 'pois']
const place = { chaise: { x: -4.12, y: 0, z: -1.32, yaw: 1.9 }, encrier: { x: -4.2, y: 0, z: 0.02, yaw: 0 }, assiette: { x: -4.36, y: 0.02, z: 1.12, yaw: 0 } }
// How long the thief is busy with the trap. The right trap leaves time to breathe.
const patience = (cote, outil) => (chemins[cote].meilleur === outil ? 2.4 : { gonta: { pois: 1.7, farine: 1.5 }, jumelles: { cuillers: 1.7, pois: 1.5 }, yuzu: { cuillers: 1.7, farine: 1.2 } }[cote][outil])

export default {
  id: 'veillee',
  name: 'La veillée',
  goal: 'Garde les trois larcins jusqu’au matin.',
  start(ctx) {
    const st = plateau(ctx, 'veillee', { rayon: 30, passants: false }), { run } = st, oeil = objectif(), voile = noir(st), lids = paupieres(st)
    const calme = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const r = refuge(st.root, st.mat), lum = lumieres(st.game.light, st.root)
    r.root.position.set(C.x, FOND, C.z)
    const theatre = ombres(r.root, { feu: { x: FEU.x, y: 0.42, z: FEU.z }, mur: { p: { x: MURX + 0.03, y: 1, z: 0 }, n: { x: 1, y: 0, z: 0 } } })
    let etape = 'arrivee', t = 0, u = 0, texte = '', fini = false, touche = {}

    // ------------------------------------------------------------------ The light
    const feu = lum.ajoute(m(FEU.x, 0.95, FEU.z), { color: [1, 0.58, 0.26], power: 16, soft: 2.6, souffle: 0.13 })
    lum.ajoute(m(3.4, 1.72, 1.38), { color: [1, 0.72, 0.4], power: 3.6, soft: 1.5 })
    const lune = lum.ajoute(m(3.7, 1.7, -1.4), { color: [0.42, 0.56, 1], power: 1.6, soft: 2.2, souffle: 0 })
    // The painted wall gives back a little of the fire: faces turned to it are seen.
    const mur = lum.ajoute(m(-4.1, 1.5, 0), { color: [1, 0.7, 0.42], power: 4.2, soft: 3, souffle: 0.1 })
    let braise = 1, vise = 1, renvoi = 0
    st.lampes = () => [{ ...m(FEU.x, 0.95, FEU.z), power: 9 * braise, color: [1, 0.6, 0.3] }, { ...m(-4.1, 1.5, 0), power: 3.4 * braise * renvoi, color: [1, 0.7, 0.42] }, { ...m(3.7, 1.7, -1.4), power: 4 * lune.power / 3, color: [0.42, 0.56, 1] }]

    // ----------------------------------------------------------------- The people
    const gens = {}
    const venir = (id, x, z, yaw, pose, y = 0) => {
      const a = (gens[id] = st.acteur(id, { ...m(x, y, z), yaw }))
      a.libre = false
      a.tenu = { ...m(x, y, z), yaw, speed: 0 }
      a.ombre = false
      return a.pose_(pose)
    }
    const pose = (id, x, z, yaw, nom, y = 0, plus) => { const a = gens[id]; a.route = null; a.tenu = { ...m(x, y, z), yaw, speed: 0, air: ['envers', 'chauve'].includes(nom) }; a.yaw = yaw; a.pose.snap = true; st.after(0.12, () => (a.pose.snap = false)); return a.pose_(nom, plus) }
    venir(J, -3.98, -2.42, PI / 2, null)
    venir(Y, 1.95, 1.12, 0.75, 'accroupi').mood('doute')
    venir(S, 0.1, 1.62, vers({ x: 0.1, z: 1.62 }, { x: -2.2, z: 0 }), 'assis')
    venir(Q, -3.3, 1.35, vers({ x: -3.3, z: 1.35 }, LIT), 'genou')
    venir(T, -0.9, -1.5, vers({ x: -0.9, z: -1.5 }, { x: -2.2, z: 0 }), null).mood('joie')
    venir(B, 1.05, -1.75, vers({ x: 1.05, z: -1.75 }, FEU), 'assis')
    venir(R, 2.2, -1.5, vers({ x: 2.2, z: -1.5 }, FEU), 'assis')
    venir(N, 2.0, 0.28, vers({ x: 2.0, z: 0.28 }, FEU), 'assis')
    venir(O, 2.05, -0.5, vers({ x: 2.05, z: -0.5 }, FEU), 'assis')
    const isao = venir(I, LX + 0.9, 1.4, PI / 2, null).show(false), hen = poule(st.root, st.mat)
    const poser = (q, y = 0) => { hen.root.position.copy(V(C.x + q.x, FOND + y, C.z + q.z)); hen.root.rotation.y = q.yaw ?? 0 }
    let hene = 'assise'
    poser({ x: 2.62, z: -1.9, yaw: 1.1 })
    const ombre = Object.fromEntries([B, Y, N, O].map((id) => { const e = theatre.quelquun(() => gens[id].body?.root ?? null); e.montre = false; return [id, e] }))

    // Walks along points, at a pace, then does something.
    function marche(id, points, vitesse, fini_ = null, y = 0) {
      const a = gens[id]
      a.route = { points: points.map(([x, z]) => ({ x, z })), i: 0, vitesse, fini: fini_, y }
      return a
    }
    function avance(dt) {
      for (const a of Object.values(gens)) {
        const w = a.route
        if (!w) continue
        const q = w.points[w.i], x = a.tenu.x - C.x, z = a.tenu.z - C.z, d = Math.hypot(q.x - x, q.z - z), pas = w.vitesse * dt
        if (d <= pas) {
          a.tenu = { ...a.tenu, ...m(q.x, w.y, q.z), speed: w.vitesse }
          if (++w.i >= w.points.length) { a.route = null; a.tenu.speed = 0; w.fini?.() }
        } else a.tenu = { ...m(x + ((q.x - x) / d) * pas, w.y, z + ((q.z - z) / d) * pas), yaw: Math.atan2(x - q.x, z - q.z), speed: w.vitesse, air: w.y > 0.5 }
      }
    }

    // ---------------------------------------------------------------- The larcins
    const objets = {}, fils = {}, vole = { ...(run.voles || {}) }
    for (const [k, p] of Object.entries(place)) {
      const o = (objets[k] = larcins[k](r.root, st.mat))
      o.position.set(p.x, p.y, p.z)
      o.rotation.y = p.yaw
      if (k === 'encrier') o.scale.setScalar(1.7)
      // One string each, to the wrist, which lies just under the lens.
      const f = (fils[k] = { corde: corde(st.root, st.mat, { n: 10, color: 0xc25a4a, r: 0.0055 }), pts: Array.from({ length: 8 }, () => V()), tire: 0, coupe: false })
      f.corde.show?.(false)
    }
    const noeud = { chaise: { x: 0.05, y: 0.52, z: 0.05 }, encrier: { x: 0, y: 0.14, z: 0 }, assiette: { x: 0.1, y: 0.3, z: 0 } }
    function tresse(time) {
      for (const [k, f] of Object.entries(fils)) {
        const montre = f.en && !f.coupe
        f.corde.show?.(!!montre)
        if (!montre) continue
        const o = objets[k].position, n = noeud[k], a = m(o.x + n.x, o.y + n.y, o.z + n.z), b = m(LIT.x - 0.2, 0.2, LIT.z + { chaise: -0.06, encrier: 0, assiette: 0.06 }[k])
        f.pts.forEach((p, i) => {
          const s = i / 7
          p.set(mix(a.x, b.x, s), mix(a.y, b.y, s) - (0.5 - 0.42 * f.tire) * s * (1 - s) * (a.y - FOND), mix(a.z, b.z, s))
          p.y += f.tire * 0.02 * Math.sin(time * 60 + i * 2) * Math.sin(s * PI)
        })
        // What hangs at the other end feels it too.
        objets[k].rotation.z = 0.05 * f.tire * Math.sin(time * 38)
        f.corde.set(f.pts)
      }
    }

    // ------------------------------------------------------------------ The voices
    let fil = null
    function dis(liste, fin, crochets = {}) {
      const avant = fil?.fin
      fil = null
      avant?.()
      fil = { liste, fin, crochets, i: 0, reste: 0, dure: 0 }
      ligne()
    }
    function ligne() {
      const f = fil
      if (f.i >= f.liste.length) { fil = null; return f.fin?.() }
      const [who, texte_, humeur] = f.liste[f.i++]
      st.say(who, texte_, { urgent: true })
      if (humeur) gens[who]?.mood(humeur)
      f.crochets[f.i - 1]?.()
      f.reste = f.dure = duree(texte_) + 0.25
    }
    const parler = (dt, presse) => { if (fil && ((fil.reste -= dt) <= 0 || (presse && fil.dure - fil.reste > 0.35))) ligne() }

    // ================================================================= Arrival
    // Everything is seen from the bed: it is the only place left.
    const de = (l, plan) => ({ who: l[0], text: l[1], seconds: duree(l[1]) + 0.5, exact: true, libre: true, ...plan, start: () => { l[2] && gens[l[0]]?.mood(l[2]); plan.start?.() } })
    function arrivee() {
      const [j] = c.arrive, dure = duree(j[1]) + 0.5
      st.film([
        { from: m(4.15, 2.3, -2.7), from2: m(3.7, 1.75, -2.35), to: m(-0.6, 0.9, 0.1), to2: m(-1.6, 0.95, 0.1), fov: 56, seconds: 2.7, exact: true, libre: true, start: () => st.after(0.5, () => { gens[J].mood(j[2]); st.say(J, j[1], { urgent: true }) }) },
        { exact: true, libre: true, seconds: Math.max(3, dure - 2.2), from: m(-2.35, 1.42, -0.95), from2: m(-2.7, 1.4, -1.25), to: m(-4.15, 1.2, -2.42), fov: 38, start: () => { gens[J].pose_('compte'); st.after(2.4, () => { gens[J].pose_(null); gens[J].tenu.yaw = vers({ x: -3.98, z: -2.42 }, LIT) }) } },
      ], nouer)
    }

    // ------------------------------------------------------------- What the hands hold
    const vue = group(st.root), regard = new Matrix4(), hautV = V(0, 1, 0), nue = { peau: 0xe0ac86, ample: 0.8 }, gauche = mainNue(vue, st.mat, { ...nue, gauche: true, bras: 0.6, bande: 0 }), droite = mainNue(vue, st.mat, { ...nue, bras: 0.6, bande: 0 })
    vue.visible = false
    function tiens(view, base) {
      vue.position.set(view.from.x, view.from.y, view.from.z)
      vue.quaternion.setFromRotationMatrix(regard.lookAt(vue.position, V(view.to.x, view.to.y, view.to.z), hautV))
      const k = Math.tan((view.fov * PI) / 360) / Math.tan((base * PI) / 360)
      vue.scale.set(k, k, 1)
      vue.updateMatrixWorld(true)
    }
    const dehors = (x, y, z) => { const p = vue.localToWorld(V(x, y, z)); return st.root.worldToLocal(p) }

    // =========================================================== Three strings, a wrist
    // Each of them goes around it four times, and is pulled tight: at the other
    // end, the chair, the plate or the inkwell answers.
    const TOURS = 4, ORDRE = ['assiette', 'encrier', 'chaise'], pres_ = {}, boucles = []
    let brin = 0, tour = 0, phi = 0, nt = 0, nou = '', secousse = 0, paresse = 0
    function nouer() {
      if (Object.keys(run.pieges || {}).length) return pieger()
      etape = 'noue'
      u = brin = tour = phi = nt = paresse = 0
      nou = 'va'
      pose(Q, -3.62, 0.62, vers({ x: -3.62, z: 0.62 }, { x: -2.2, z: 0.1 }), 'genou')
      pose(Y, -3.86, -0.64, vers({ x: -3.86, z: -0.64 }, { x: -2.2, z: 0 }), null).mood('doute')
      pose(S, -3.95, 1.78, vers({ x: -3.95, z: 1.78 }, { x: -2.2, z: 0.1 }), 'bras').mood('ruse')
      pose(T, -2.15, -1.8, vers({ x: -2.15, z: -1.8 }, { x: -2.2, z: 0 }), 'hanches').mood('joie')
      marche(J, [[-2.6, -1.2], [0.2, -1.2], [2.6, 1.05]], 1.7, () => pose(J, 2.6, 1.05, vers({ x: 2.6, z: 1.05 }, FEU), 'assis'))
      for (const k of ORDRE) pres_[k] ??= { corde: corde(st.root, st.mat, { n: 12, color: 0xc25a4a, r: 0.0028 }), pts: array(8, () => V()) }
      for (let i = 0; i < 3 * TOURS; i++) {
        const b = new Batch(), g = group(gauche.root), x = Math.floor(i / TOURS)
        b.ring(0, 0, 0.008 + 0.0052 * i + 0.003 * x, 0.0275, 0.0255, 0.0026, 0xc25a4a, CLOTH, 26, 6)
        b.mesh(g, st.mat)
        g.rotation.set(0.05 * Math.sin(i * 2.1), 0.05 * Math.cos(i * 3.3), 0)
        g.visible = false
        boucles.push(g)
      }
      oeil.coupe()
      const [, y, s, q, k] = c.arrive
      dis([q, y, s, k])
    }
    function noue(dt, input) {
      nt += dt
      paresse = input.pressed ? 0 : paresse + dt
      secousse = Math.max(0, secousse - dt * 2.2)
      const k = ORDRE[brin]
      if (nou === 'va' && nt > 0.55) { nou = 'tourne'; nt = 0 }
      else if (nou === 'tourne') {
        const but = tour * 2 * PI
        phi = Math.min(but, phi + dt * 2 * PI / 0.42)
        boucles.forEach((g, i) => { if (i < brin * TOURS + phi / (2 * PI) - 0.45) g.visible = true })
        if (phi >= but) {
          if (tour >= TOURS) { nou = 'serre'; nt = 0; fils[k].tire = 1; secousse = 1; st.bell(392 + 52 * brin); st.after(0.12, () => st.bell({ assiette: 1318, encrier: 988, chaise: 196 }[k])) }
          else {
            st.invite(st.touche(), c.gestes.noue)
            if (input.pressed || paresse > 4) { tour++; paresse = Math.min(paresse, 2.6); st.bell(262 + 22 * tour) }
          }
        } else if (phi > but - 2.2 && tour < TOURS && input.pressed) { tour++; st.bell(262 + 22 * tour) }
      } else if (nou === 'serre' && nt > 0.7) { brin++; tour = phi = nt = 0; nou = brin < 3 ? 'va' : 'fait' }
      else if (nou === 'fait') {
        st.invite(st.touche(), c.gestes.tire)
        if (input.pressed && secousse < 0.5) { secousse = 1; for (const [i, q] of ORDRE.entries()) { fils[q].tire = 1; st.after(i * 0.07, () => st.bell([1318, 988, 196][i])) } }
        if (!fil && nt > 0.8) { for (const q of ORDRE) { fils[q].en = true; pres_[q].corde.show?.(false) } vue.visible = false; pieger() }
      }
    }
    function voitNoue(dt) {
      const qui = fil?.liste[fil.i - 1]?.[0], pan = { [Q]: 0.32, [Y]: -0.42, [S]: 0.75 }[qui] ?? 0
      const view = oeil.vers(dt, m(-1.98, 1.16, 0.08), m(-3.95, 0.66, 0.08 + pan), 52, 2.5)
      tiens(view, 52)
      const r = 0.5 * secousse * Math.sin(t * 30) * 0.012
      gauche.pose('prise')
      gauche.root.rotation.order = 'YXZ'
      gauche.root.rotation.set(0.12, -PI / 2 + 0.22, 0.15)
      gauche.root.position.set(-0.05 + r, -0.012 + 0.02 * secousse + (calme ? 0 : 0.003 * Math.sin(t * 1.5)), -0.42 + 0.03 * secousse)
      gauche.update(dt, t)
      const w = V(0, 0.026, 0.02 + 0.021 * Math.min(2, brin)).applyQuaternion(gauche.root.quaternion).add(gauche.root.position)
      // The hand that goes around: over, behind, under, and back.
      const a = phi + 0.6, rond = nou === 'tourne' ? 1 : 0, va = nou === 'va' ? doux(clamp(nt / 0.5)) : 1, serre = nou === 'serre' ? doux(clamp(nt / 0.25)) : 0, loin = nou === 'fait' ? 1 : 0
      const main_ = V(0.03, 0.055 + 0.055 * Math.cos(a) * rond, 0.045 * Math.sin(a) * rond - 0.02).lerp(V(0.13, 0.05, 0.02), serre).add(w)
      main_.lerp(V(0.34, -0.1, -0.7), 1 - va).lerp(V(0.36, -0.42, -0.3), loin)
      droite.pose('tient')
      droite.root.quaternion.setFromRotationMatrix(regard.lookAt(V(0.42, -0.4, -0.12), main_, hautV))
      droite.root.position.copy(main_).sub(V(-0.02, -0.036, -0.137).applyQuaternion(droite.root.quaternion))
      droite.update(dt, t)
      for (const [i, k] of ORDRE.entries()) {
        const p = pres_[k], o = objets[k].position, n = noeud[k], la = i < brin || (i === brin && brin < 3)
        p.corde.show?.(la)
        if (!la) continue
        const s0 = m(o.x + n.x, o.y + n.y, o.z + n.z), fin_ = i < brin ? V(0, 0.027, 0.012 + 0.0238 * i).applyQuaternion(gauche.root.quaternion).add(gauche.root.position) : main_, e = dehors(fin_.x, fin_.y, fin_.z), mou = (i < brin ? 0.1 : 0.16) * (1 - 0.8 * fils[k].tire)
        p.pts.forEach((v, j) => { const s = j / 7; v.set(mix(s0.x, e.x, s), mix(s0.y, e.y, s) - mou * 4 * s * (1 - s) + 0.012 * fils[k].tire * Math.sin(t * 60 + j * 2) * Math.sin(s * PI), mix(s0.z, e.z, s)) })
        p.corde.set(p.pts)
      }
      return view
    }

    // ================================================================= Two gloves
    const gants = [moufle(vue, st.mat, { gauche: true, manche: null }), moufle(vue, st.mat, { manche: null })]
    for (const g of gants) { g.root.visible = false; g.os.scale.setScalar(1.08) }
    let gant = 0, tirees = 0, mis = 0, mt = 0
    function enfile() {
      etape = 'moufles'
      u = gant = tirees = mis = mt = paresse = 0
      oeil.coupe()
      boucles.forEach((g) => (g.visible = false))
      gauche.pose('paume')
      droite.pose('paume')
      const [, i1] = c.isao, b = c.bilan[run.veillee]
      dis([i1, b])
    }
    function enfileMain(dt, input) {
      mt += dt
      paresse = input.pressed ? 0 : paresse + dt
      if (gant < 2) {
        mis += (tirees / 3 - mis) * (1 - Math.exp(-dt * 11))
        if (tirees < 3) {
          st.invite(st.touche(), c.gestes.moufle)
          if (mt > 0.4 && (input.pressed || paresse > 3)) { tirees++; mt = 0.12; paresse = 1.4; st.bell(196 + 33 * tirees); if (tirees === 3) st.after(0.2, () => st.bell(523)) }
        } else if (mis > 0.985) { gant++; tirees = mis = mt = 0 }
      } else if (!fil && mt > 0.5 && !sorti) { sorti = true; voile.vers(1, 1.4); st.after(0.9, () => (fini = true)) }
    }
    let sorti = false
    function voitMoufles(dt) {
      const qui = fil?.liste[fil.i - 1]?.[0], view = oeil.vers(dt, m(2.95, 1.46, 0.85), qui && qui !== I ? m(3.95, 1.42, qui === Q ? 0.12 : 0.72) : m(4.2, 1.36, 1.25), 46, 3)
      tiens(view, 46)
      const mains = [gauche, droite], w = doux(clamp(mt / 0.4))
      mains.forEach((h, i) => {
        const s = i ? 1 : -1, porte_ = gant === i, tire_ = gant < 2 && !porte_
        // The one that is being dressed lies across; the other pulls on the cuff.
        const k = porte_ ? (tirees || mis > 0.01 ? 1 : w) : 0
        h.root.rotation.order = 'YXZ'
        h.root.rotation.set(mix(0.5, 0.22, k), s * mix(0.25, 1.05, k), s * mix(-0.2, 0.1, k))
        h.root.position.set(s * mix(0.2, 0.17, k), mix(-0.23, -0.078, k), mix(-0.4, -0.36, k))
        const d = V(0, 0, -1).applyQuaternion(h.root.quaternion), g = gants[i], mise = gant > i ? 1 : porte_ ? mis : 0
        g.root.visible = gant >= i || gant === 2
        g.root.rotation.copy(h.root.rotation)
        g.root.position.copy(h.root.position).addScaledVector(d, 0.2 * (1 - mise)).add(V(0, porte_ ? 0.004 : 0, 0))
        g.serre(mise > 0.9 && tire_ ? 0.7 : 0.05)
        g.update(dt, t)
        if (tire_) {
          // The pulling hand rides on the cuff of the other one.
          const o = mains[1 - i], n = V(0, 0, -1).applyQuaternion(o.root.quaternion), q = V().copy(o.root.position).addScaledVector(n, 0.2 * (1 - mis) - 0.06).add(V(0, 0.045, 0))
          h.root.quaternion.setFromRotationMatrix(regard.lookAt(V(s * 0.42, -0.22, -0.1), q, hautV))
          h.root.position.copy(q).sub(V(0, -0.03, -0.12).applyQuaternion(h.root.quaternion))
          g.root.quaternion.copy(h.root.quaternion)
          g.root.position.copy(h.root.position)
          g.root.visible = gant > i
          h.pose('prise')
        } else h.pose('paume')
        h.update(dt, t)
      })
      return view
    }

    // ============================================================= Three traps
    const pose_ = { ...(run.pieges || {}) }, tenus = {}, ordre = [...outils]
    let main = 0, sur = 0, choisi = false
    const dit = new Set()
    const libres = () => cotes.filter((k) => !pose_[k])
    function socle(outil, cote) {
      const g = modeles[outil](r.root, st.mat), p = chemins[cote].piege
      g.position.set(p.x, p.y, p.z)
      if (cote === 'jumelles') { g.rotation.y = outil === 'cuillers' ? 0 : PI / 2; if (outil === 'cuillers') g.position.y = POUTRE - 0.44; if (outil === 'pois') g.scale.set(0.5, 1, 0.24) } else g.rotation.y = outil === 'cuillers' ? PI / 2 : outil === 'farine' ? 0.4 : 0
      if (cote !== 'jumelles' && outil === 'farine') { g.position.y = 0.62; g.position.x += 0.1; billot(g, st.mat).position.y = -0.61 }
      return g
    }
    function pieger() {
      etape = 'pieges'
      u = 0
      main = 0
      oeil.coupe()
      pose(Q, -2.95, 0.98, vers({ x: -2.95, z: 0.98 }, { x: -1, z: 0 }), 'genou')
      pose(B, chemins.gonta.pas[0][0], -2.0, vers({ x: 1.05, z: -2.0 }, LIT), 'assis')
      pose(Y, 0.95, 1.5, vers({ x: 0.95, z: 1.5 }, LIT), 'accroupi')
      pose(N, -0.55, 0, PI / 2 + 0.25, 'chauve', 1.05)
      pose(O, 1.2, 0, PI / 2 - 0.2, 'chauve', 1.05)
      for (const id of [N, O]) gens[id].tenu.yaw += PI
      pose(T, -1.75, -1.75, vers({ x: -1.75, z: -1.75 }, LIT), 'accroupi')
      pose(S, 1.62, 1.95, vers({ x: 1.62, z: 1.95 }, FEU), 'assis')
      for (const [k, outil] of Object.entries(pose_)) { tenus[k] ??= socle(outil, k); ordre.splice(ordre.indexOf(outil), 1) }
      suivant()
    }
    function suivant() {
      const reste = libres()
      if (!reste.length) { st.after(0.5, eteindre); etape = 'attente'; return }
      choisi = false
      u = 0
      sur = cotes.indexOf(reste.includes('jumelles') ? 'jumelles' : reste[0])
      // The last one has only one place left: it goes there by itself.
      if (reste.length === 1) st.after(1.6, () => etape === 'pieges' && installe())
    }
    function regarde(cote) {
      sur = cotes.indexOf(cote)
      st.bell({ gonta: 294, jumelles: 392, yuzu: 330 }[cote])
      if (!dit.has(cote)) { dit.add(cote); dis(c.chemins[cote]) }
    }
    function installe() {
      const cote = cotes[sur], outil = ordre[main]
      if (pose_[cote] || !outil) return
      pose_[cote] = outil
      run.pieges = { ...pose_ }
      tenus[cote] = socle(outil, cote)
      const p = chemins[cote].piege
      st.poussiere.spray(m(p.x, p.y + 0.1, p.z), { count: 14, color: outil === 'farine' ? 0xf6efdf : 0xc9b78f, speed: 1, up: 0.7, size: 0.035, life: 0.6 })
      st.bell(523)
      st.after(0.12, () => st.bell(outil === 'cuillers' ? 1568 : 659))
      main++
      dis([c.pose[outil]], () => suivant())
      choisi = true
    }

    // ============================================================= The watch
    let voleur = null, attendus = null, pris = run.pris || 0
    function eteindre() {
      etape = 'attente'
      dis([c.extinction, c.mur], null, { 1: () => {
        etape = 'ferme'
        u = clos = 0
        oeil.coupe()
      } })
    }
    // The eyes are closed by hand: everybody goes to bed behind them.
    let clos = 0, dodo = false
    function ferme(dt, input) {
      const tient = input.held || u > 12
      if (!dodo) {
        st.invite(st.touche(), c.gestes.ferme, !!input.held)
        clos = clamp(clos + (tient ? dt / 1.5 : -dt / 0.8))
        lids.vers(0.62 * clos, 2.4)
        if (clos < 1 || (fil && u < 12)) return
        dodo = true
        lids.vers(0.9, 1.6)
        lids.sombre(1)
        st.after(0.85, () => {
        // Everybody goes to bed. The lens turns to the wall, and stays there.
        coucher()
        oeil.coupe()
        etape = 'guet'
        u = 0
        lids.sombre(0)
        lids.vers(0.55, 0.5)
        const premier = Math.random() < 0.5 ? ['yuzu', 'gonta'] : ['gonta', 'yuzu']
        attendus = [...premier, 'jumelles'].filter((k) => !(run.vus4 || []).includes(k))
        st.after(2.2, prochain)
        })
      }
    }
    function coucher() {
      const lit = (id, nom, k, pose_n = 'dort') => { const n = nattes[nom]; return pose(id, n.x, n.z, n.yaw, pose_n, 0, { k }) }
      lit(J, 'jubei', 1, 'ronfle')
      lit(S, 'setsu', 1)
      lit(R, 'ritsu', -1)
      lit(T, 'takeru', 1)
      lit(Q, 'rino', -1)
      pose(B, ...chemins.gonta.pas[0], 0, null)
      pose(Y, ...chemins.yuzu.pas[0], 0, null)
      pose(N, 1.5, 0, PI / 2, 'envers', 1.05)
      pose(O, 2.3, 0, PI / 2, 'envers', 1.05)
      gens[Y].show(false)
      poser({ x: 2.0, z: -2.75, yaw: 1.1 })
    }
    function prochain() {
      const cote = attendus.shift()
      if (!cote) { etape = 'attente'; st.after(0.8, epaule); return }
      const k = chemins[cote], outil = pose_[cote] || k.meilleur
      voleur = { cote, k, outil, t: 0, etat: 'vient', duree: patience(cote, outil) * (calme ? 1.3 : 1), fautes: 0, gel: 0 }
      for (const id of k.qui) gens[id].show(true)
      const pas = cote === 'jumelles' ? 0.62 : cote === 'gonta' ? 0.72 : 0.8, y = cote === 'jumelles' ? 1.05 : 0
      k.qui.forEach((id, i) => {
        gens[id].ombre = true
        const pts = k.pas.slice(1).map(([x, z]) => [x + i * 0.8, z])
        marche(id, pts, pas, i ? null : () => bute(), y).pose_(cote === 'jumelles' ? 'envers' : null)
        if (cote !== 'jumelles') gens[id].allure = 'guette'
      })
      // The house speaks before they do.
      st.after(0.4, () => st.bell(98))
      st.after(1.5, () => st.bell(92))
    }
    // The trap speaks.
    function bute() {
      const v = voleur
      if (!v || v.etat !== 'vient') return
      v.etat = 'pris'
      v.t = 0
      const p = v.k.piege, [ombreDit] = c.nuit[v.cote][v.outil]
      if (v.outil === 'cuillers') for (const [i, f] of [1568, 1760, 1397, 1865, 1661].entries()) st.after(i * 0.11, () => st.bell(f))
      if (v.outil === 'farine') { st.bell(147); st.poussiere.spray(m(p.x, v.cote === 'jumelles' ? 1.9 : 1.2, p.z), { count: 60, color: 0xfaf4e6, speed: 1.3, up: 0.5, size: 0.06, life: 1.6, fall: 1.6 }) }
      if (v.outil === 'pois') { for (let i = 0; i < 9; i++) st.after(i * 0.07 + 0.02 * (i % 3), () => st.bell(880 + 70 * ((i * 5) % 7))); st.poussiere.spray(m(p.x, v.cote === 'jumelles' ? 2 : 0.15, p.z), { count: 34, color: 0x9fae5a, speed: 2.4, up: 1.6, size: 0.032, life: 1.1, fall: 9 }) }
      const g = gens[v.k.qui[0]]
      g.pose_(v.cote === 'jumelles' ? 'envers' : v.outil === 'pois' ? (v.cote === 'yuzu' ? 'accroupi' : 'equilibre') : v.outil === 'farine' ? (v.cote === 'gonta' ? 'accroupi' : 'statue3') : v.cote === 'gonta' ? 'statue0' : 'accroupi')
      st.say(ombreDit[0], ombreDit[1], { urgent: true })
      fils[v.k.larcin].tire = 0.5
    }
    // Pulled too early: whoever is there becomes something else.
    function fige() {
      const v = voleur
      v.fautes++
      v.duree *= 0.8
      v.gel = 1.7
      for (const id of v.k.qui) { const a = gens[id]; if (a.route) a.route.pause = a.route.vitesse, (a.route.vitesse = 0); a.tenu.speed = 0; if (v.cote !== 'jumelles') a.pose_('statue3') }
      const l = c.fige[v.cote]
      st.say(l[0], l[1], { urgent: true })
      if (v.cote === 'jumelles') st.after(1.1, () => voleur === v && st.say(O, 'La poutre.', { urgent: true }))
      st.bell(175)
    }
    function attrape() {
      const v = voleur, [, dits] = c.nuit[v.cote][v.outil]
      v.etat = 'attrape'
      pris++
      run.pris = pris
      run.vus4 = [...(run.vus4 || []), v.cote]
      fils[v.k.larcin].tire = 1
      for (const f of [392, 523, 659]) st.bell(f)
      lids.vers(0, 5)
      scene(v)
      // The fire is stirred up: here is who it was.
      const p = v.k.piege, h = v.cote === 'jumelles' ? 1.35 : v.cote === 'gonta' ? 1.2 : 0.85, cote = Math.sign(p.z) || 1
      const total = dits.reduce((s, l) => s + duree(l[1]) + 0.35, 0.9)
      const dedans = v.cote === 'jumelles' ? { from: m(-3.55, 1.05, 1.75), from2: m(-3.3, 1.1, 1.6), to: m(-1.45, 1.4, 0), fov: 50 } : { from: m(-4.3, 1.1, 0.35 * cote), from2: m(-4.1, 1.08, 0.45 * cote), to: m(p.x, h * 0.95, p.z), fov: v.cote === 'gonta' ? 50 : 40 }
      st.film([{ ...dedans, seconds: total, exact: true, libre: true, start: () => dis(dits) }], () => {
        renvoie(v)
        etape = 'guet'
        lids.vers(0.55, 0.9)
        oeil.coupe()
        voleur = null
        st.after(1.6, prochain)
      })
    }
    let bol = null
    function scene(v) {
      for (const id of v.k.qui) gens[id].route = null
      const p = v.k.piege, a = gens[v.k.qui[0]], face = { x: -4, z: p.z * 0.3 }
      if (v.cote === 'jumelles') {
        pose(N, -1.75, 0, PI / 2 + 0.6, 'chauve', 1.05)
        pose(O, -1.05, 0, PI / 2 + 0.5, 'chauve', 1.05)
        // Upside down, a face looks the other way.
        for (const id of [N, O]) gens[id].tenu.yaw += PI
        if (v.outil === 'farine') { bol = bolRenverse(r.root, st.mat); bol.position.set(-2.35, 0.02, 0.25); poudre(N) }
      } else {
        pose(v.k.qui[0], p.x, p.z, vers(p, face), v.cote === 'gonta' ? { cuillers: 'statue0', pois: 'assis', farine: 'genou' }[v.outil] : { pois: 'accroupi', cuillers: 'genou', farine: null }[v.outil])
        if (v.cote === 'yuzu' && v.outil === 'farine') { a.pose.carry = { object: (bol = bolRenverse(st.root, st.mat)), where: 'head', at: [0, 0.2, 0.01], turn: [0, 0, 0] }; poudre(Y) }
        if (v.cote === 'gonta' && v.outil === 'farine') { const pain = larcins.pain(st.root, st.mat); a.pose.carry = { object: pain, where: 'chest', at: [0, 0.16, -0.32] } ; v.pain = pain }
      }
    }
    const poudre = (id) => { const p = gens[id].tenu; for (let i = 0; i < 4; i++) st.after(0.3 + i * 0.6, () => st.poussiere.spray({ x: p.x, y: p.y + 0.5, z: p.z }, { count: 12, color: 0xfaf4e6, speed: 0.5, up: 0.3, size: 0.05, life: 1.3, fall: 0.8 })) }
    function renvoie(v) {
      const a = gens[v.k.qui[0]]
      a.pose.carry = null
      if (v.pain) v.pain.visible = false
      if (bol) bol.visible = false
      bol = null
      for (const id of v.k.qui) { gens[id].ombre = false; gens[id].show(false) }
      if (tenus[v.cote]) tenus[v.cote].visible = v.outil === 'pois'
    }
    // Nobody pulled: a real hand comes into the picture, and the string goes slack.
    function emporte() {
      const v = voleur
      v.etat = 'emporte'
      v.t = 0
      const [fx, fz] = v.k.fin
      v.k.qui.forEach((id, i) => {
        gens[id].pose_(v.cote === 'jumelles' ? 'envers' : null)
        marche(id, [[fx + i * 0.75, fz]], v.cote === 'jumelles' ? 1.3 : 1.5, i ? null : () => {
          v.etat = 'main'
          v.t = 0
          if (v.cote !== 'jumelles') gens[id].pose_('accroupi')
          const l = c.vole[v.cote]
          st.after(0.35, () => {
            st.say(l[0], l[1], { urgent: true })
            objets[v.k.larcin].visible = false
            fils[v.k.larcin].coupe = true
            st.bell(220)
          })
        }, v.cote === 'jumelles' ? 1.05 : 0)
      })
      vole[v.k.larcin] = v.cote
      run.perdus = (run.perdus || 0) + 1
      run.voles = { ...vole }
      run.vus4 = [...(run.vus4 || []), v.cote]
    }
    function guet(dt, input) {
      const v = voleur
      if (!v) return
      v.t += dt
      const presse = input.pressed || input.strike
      if (v.gel > 0) {
        v.gel -= dt
        if (v.gel <= 0) for (const id of v.k.qui) { const a = gens[id]; if (a.route?.pause) a.route.vitesse = a.route.pause; if (v.cote !== 'jumelles') a.pose_(null) }
        return
      }
      if (v.etat === 'vient') {
        texte = 'Attends qu’un bruit te dise où il est.'
        if (presse && v.t > 0.6 && v.fautes < 2) fige()
      } else if (v.etat === 'pris') {
        st.invite(st.touche(), c.gestes.ficelle)
        if (presse) attrape()
        else if (v.t > v.duree) emporte()
      } else if (v.etat === 'main') {
        if (v.t > 0.5 && v.t < 2.6) texte = c.sec[v.k.larcin]
        if (v.t > 2.6) { renvoie(v); voleur = null; st.after(1.2, prochain) }
      }
    }

    // ============================================================== A shoulder
    const amis = ['takeru', 'rino', 'setsu'], corps = { takeru: T, rino: Q, setsu: S }
    const connus = new Set()
    let ami = 1, penche = null
    function epaule() {
      etape = 'attente'
      lids.vers(0, 1.6)
      pose(T, -0.95, -1.05, vers({ x: -0.95, z: -1.05 }, LIT), 'assis').mood('calme')
      pose(Q, -0.55, 0.02, vers({ x: -0.55, z: 0.02 }, LIT), 'assis').mood('calme')
      pose(S, -0.95, 1.08, vers({ x: -0.95, z: 1.08 }, LIT), 'assis').mood('calme')
      for (const id of [B, Y, N, O]) gens[id].show(false)
      oeil.coupe()
      etape = 'epaule'
      u = 0
      dis([c.tombe])
    }
    function choisitEpaule(dt, input) {
      if (penche) return
      const x = input.x || 0
      if (Math.abs(x) > 0.4 && !touche.x) {
        ami = clamp(ami + Math.sign(x), 0, 2)
        st.bell([294, 330, 392][ami])
        u = Math.min(u, 9)
      }
      touche.x = Math.abs(x) > 0.4
      const qui = amis[ami]
      if (u > 3 && !fil && !connus.has(qui)) { connus.add(qui); dis([c.epaules[qui]]) }
      texte = '‹  ' + nomDe(corps[qui]) + '  ›'
      st.invite(st.touche(), c.gestes.epaule, false, true)
      if (((input.pressed || input.strike) && u > 0.8) || u > 16) {
        penche = qui
        run.quart = qui
        run.faits = { ...run.faits, 'chunin.quart': qui }
        etape = 'dors'
        u = 0
        dis([c.dors[qui]])
        lids.vers(0.62, 0.5)
        st.after(3.4, () => lids.sombre(1))
        st.after(5.4, pain)
      }
    }
    // Later in the night, the last thief of all brings something.
    let miche = null, drap = null, monte = 0, drapK = 0
    function pain() {
      oeil.coupe()
      etape = 'pain'
      u = 0
      lids.a(1)
      lids.sombre(0.6)
      ouvert = las = 0
      braise = 0.75
      for (const g of Object.values(tenus)) g.visible = false
      gens[B].show(true)
      gens[B].ombre = true
      pose(B, -0.75, -0.42, PI / 2, null)
      const bras_ = larcins.pain(st.root, st.mat)
      gens[B].pose.carry = { object: bras_, where: 'chest', at: [0, 0.18, -0.34] }
      marche(B, [[-1.5, -0.7], [-2.45, -0.98], [-3.45, -0.85]], 0.75, () => {
        gens[B].pose_('genou')
        gens[B].tenu.yaw = vers({ x: -3.45, z: -0.85 }, { x: -3.75, z: 0.1 })
        st.after(0.9, () => {
          gens[B].pose.carry = null
          bras_.visible = false
          miche = larcins.pain(r.root, st.mat)
          miche.position.set(-3.75, 0.165, 0.06)
          st.bell(262)
          st.after(1.1, () => (gens[B].tenu.yaw = vers({ x: -3.45, z: -0.85 }, LIT)))
        })
      })
      drap = couverture(r.root, st.mat, { couleur: 0x7d8a5a, bosse: 0.2 })
      drap.scale.set(1.2, 1, 2.6)
      drap.position.set(-3.9, -0.5, 0)
      st.after(5.2, () => (monte = 1))
      st.after(2.6, () => dis(c.pain, () => { dort_ = true; lids.sombre(1); st.after(1.7, aube) }))
    }
    // Sleep pulls on the eyelid. It can be held up, less and less.
    let ouvert = 0, las = 0, dort_ = false
    function resiste(dt, input) {
      if (dort_) return
      st.invite(st.touche(), c.gestes.ouvre, !!input.held)
      las = clamp(las + (input.held ? dt / 16 : -dt / 9), 0, 0.5)
      ouvert = clamp(ouvert + (input.held ? dt / 0.7 : -dt / 1.1))
      const k = doux(ouvert) * (1 - las)
      lids.vers(mix(1, 0.36, k), 3)
      lids.sombre(mix(0.6, 0, clamp(k * 2)))
    }

    // ================================================================ The dawn
    const arrets = [], faitA = {}
    const tisse = []
    let ou = 0, couverts = 0, prises = 0, sortie = false
    function aube() {
      etape = 'aube'
      u = 0
      braise = 0.16
      lune.power = 5.5
      gens[B].ombre = false
      gens[B].pose.carry = null
      for (const id of [B, Y, N, O]) gens[id].show(true)
      const n = nattes
      pose(B, n.gonta.x, n.gonta.z, n.gonta.yaw, 'ronfle')
      pose(Y, 0.52, -2.55, -2.214, 'dort', 0, { k: 1 })
      pose(N, n.nene.x, n.nene.z, n.nene.yaw, 'dort', 0, { k: 1 })
      pose(O, n.nono.x, n.nono.z, n.nono.yaw, 'dort', 0, { k: -1 })
      pose(R, n.ritsu.x + 0.1, n.ritsu.z - 0.25, n.ritsu.yaw, 'dort', 0, { k: -1 })
      pose(J, n.jubei.x, n.jubei.z, n.jubei.yaw, 'ronfle')
      pose(T, -1.6, -1.5, vers({ x: -1.6, z: -1.5 }, { x: 0.4, z: 0 }), 'assis')
      pose(Q, -1.35, 0.9, vers({ x: -1.35, z: 0.9 }, { x: 0.4, z: 0 }), 'assis')
      pose(S, 0.25, 1.75, vers({ x: 0.25, z: 1.75 }, FEU), 'assis')
      // What each of them kept against their heart.
      const mien = { gonta: 'sablier', jumelles: 'marteau', ritsu: 'coussin' }
      const ici = { gonta: { x: 0.05, z: -1.62 }, jumelles: { x: 2.2, z: 0.05 }, ritsu: { x: 1.8, z: -1.22 } }
      for (const [k, p] of Object.entries(ici)) {
        const o = larcins[mien[k]](r.root, st.mat)
        o.position.set(p.x, 0.02, p.z)
        o.rotation.y = 0.7
        const perdu = Object.entries(vole).filter(([, q]) => q === k || (k === 'gonta' && q === 'yuzu')).map(([l]) => l)
        perdu.forEach((l, i) => { const g = objets[l]; g.visible = true; g.position.set(p.x - 0.5 - 0.4 * i, 0, p.z + 0.32); fils[l].coupe = true })
        arrets.push({ id: k, o, perdu, p })
      }
      arrets.push({ id: 'porte', p: { x: 4.3, z: 1.35 } })
      poser({ x: 1.8, z: -1.22, yaw: 0.75 }, 0.07)
      if (miche) miche.visible = true
      for (const f of Object.values(fils)) f.tire = 0
      ou = 0
      oeil.coupe()
      lids.a(1)
      lids.sombre(0)
      lids.vers(0, 0.45)
      dis([c.reveil])
    }
    // Where somebody really lies: a blanket goes from the feet to the chin.
    const couches = { gonta: [[B], [Y]], jumelles: [[N, O]], ritsu: [[R]] }, bases = { gonta: [{ x: 1.0, z: -2.05, yaw: 0.93 }, { x: 0.4, z: -2.3, yaw: 0.93 }], jumelles: [{ x: 3.0, z: -0.55, yaw: -PI / 2 }], ritsu: [{ x: 2.6, z: -2.35, yaw: -2.75 }] }
    function dessous(ids, base) {
      const pts = ids.map((id) => {
        const v = vivants.get(id)
        if (!v) return null
        v.root.updateMatrixWorld(true)
        const { skull, chest, limbs } = v.rig, q = (o) => { const p = o.getWorldPosition(V()); return { x: p.x - C.x, z: p.z - C.z, y: p.y - FOND } }
        const pieds = limbs.filter((l) => l.foot).map((l) => q(l.foot)), pied = { x: pieds.reduce((s_, p) => s_ + p.x, 0) / pieds.length, z: pieds.reduce((s_, p) => s_ + p.z, 0) / pieds.length }
        return { tete: q(skull), pied, haut: q(chest).y }
      })
      if (pts.includes(null)) return { ...base, l: 1.3, w: ids.length > 1 ? 1.5 : 1 }
      const moy = (k) => ({ x: pts.reduce((s_, p) => s_ + p[k].x, 0) / pts.length, z: pts.reduce((s_, p) => s_ + p[k].z, 0) / pts.length })
      const h = moy('tete'), p = moy('pied'), d = Math.hypot(h.x - p.x, h.z - p.z) || 1, ux = (h.x - p.x) / d, uz = (h.z - p.z) / d, a = ids[0] === B ? 0.1 : -0.2, b = d - 0.1
      return { x: p.x + (ux * (a + b)) / 2, z: p.z + (uz * (a + b)) / 2, yaw: Math.atan2(-uz, ux), l: b - a, w: ids.length > 1 ? 1.6 : 1.05 }
    }
    function borde(a) {
      faitA[a.id] = 'couvert'
      couverts++
      for (const [i, ids] of couches[a.id].entries()) {
        const q = dessous(ids, bases[a.id][i]), g = couverture(r.root, st.mat, { couleur: [0x4a5f86, 0xa5482c, 0x7d8a5a, 0xc29a4c][(couverts * 2 + i) % 4], bosse: ids[0] === B ? 0.36 : 0.5 })
        g.position.set(q.x, 0.02, q.z)
        g.rotation.y = q.yaw
        g.scale.set(0.02, 1, q.w / 1.05)
        tisse.push({ g, ids, k: 0, x: q.l / 1.35, u: { x: q.x, z: q.z, c: Math.cos(q.yaw), s: -Math.sin(q.yaw), l: q.l } })
      }
      for (const [i, f] of [330, 392, 494].entries()) st.after(i * 0.16, () => st.bell(f))
      dis([c.couvre[a.id]])
      u = Math.min(u, 20)
    }
    function prend(a) {
      faitA[a.id] = 'pris'
      prises++
      a.o.visible = false
      if (a.id === 'ritsu') poser({ x: 1.8, z: -1.22, yaw: 0.75 })
      st.bell(196)
      dis([c.prend[a.id]])
      u = Math.min(u, 20)
    }
    function rends(a) {
      for (const l of a.perdu) { objets[l].visible = false; delete vole[l] }
      run.voles = { ...vole }
      a.perdu = []
      st.bell(440)
      st.after(0.15, () => st.bell(554))
    }
    const majuscule = (s) => s[0].toUpperCase() + s.slice(1)
    function matin(dt, input) {
      // It is drawn up from the feet.
      for (const q of tisse) { q.k = Math.min(1, q.k + dt / 0.9); const e = Math.max(0.02, doux(q.k)), w = q.u; q.g.scale.x = q.x * e; q.g.position.x = w.x - (w.c * w.l * (1 - e)) / 2; q.g.position.z = w.z - (w.s * w.l * (1 - e)) / 2 }
      if (sortie || u < 2.2) return
      const x = input.x || 0
      if (Math.abs(x) > 0.4 && !touche.x) { ou = clamp(ou + Math.sign(x), 0, arrets.length - 1); st.bell([262, 294, 330, 392][ou]); u = Math.max(2.3, Math.min(u, 24)) }
      touche.x = Math.abs(x) > 0.4
      const a = arrets[ou], act = input.pressed || input.strike
      if (a.id === 'porte') {
        texte = c.dormeurs.porte
        st.invite(st.touche(), c.gestes.sortir)
        if (act) return partir()
      } else if (a.perdu.length) {
        st.invite(st.touche(), majuscule(c.rends[a.perdu[0]]))
        if (act) rends(a)
      } else if (faitA[a.id]) texte = ou < arrets.length - 1 ? 'Continue vers la porte  ›' : ''
      else {
        texte = c.dormeurs[a.id]
        st.invite(st.touche(), c.gestes.borde + '      ' + st.autre() + ' : ' + c.objets[a.id])
        if (act) borde(a)
        else if (input.cancel) prend(a)
      }
      if (u > 38) partir()
    }
    function partir() {
      if (sortie) return
      sortie = true
      const bilan = prises ? 'pris' : couverts ? 'couvert' : 'rien', plans = []
      run.veillee = bilan
      run.faits = { ...run.faits, 'chunin.veillee': bilan }
      const reste = Object.keys(vole)
      if (reste.length) {
        plans.push(de(c.rapporte, { from: m(1.6, 1.4, 0.3), to: m(3.2, 1.25, 1.5), fov: 38, start: () => {
          for (const l of reste) { objets[l].visible = true; objets[l].position.set(3.0, 0, 0.75) }
          run.voles = {}
          pose(S, 3.3, 1.45, vers({ x: 3.3, z: 1.45 }, { x: 1.6, z: 0.3 }), null)
        } }))
      }
      // Meanwhile, on a stolen cushion.
      const oeuf = { x: 1.52, z: -1.02 }
      const bas = coquille(r.root, st.mat), haut = coquille(r.root, st.mat, { haut: true }), petit = poussin(r.root, st.mat)
      for (const g of [bas, haut, petit]) { g.position.set(oeuf.x, 0.02, oeuf.z); g.scale.setScalar(1.3) }
      petit.visible = false
      petit.rotation.y = vers(oeuf, { x: 1.3, z: -0.4 })
      const [re, do_] = c.regarde, [i0] = c.isao
      plans.push(
        de(re, { from: m(1.32, 0.42, 0.12), from2: m(1.38, 0.3, -0.1), to: m(1.6, 0.13, -1.08), fov: 34, start: () => {
          hene = 'picore'
          st.after(0.5, () => st.bell(1318))
          st.after(1.1, () => { st.bell(1568); haut.position.set(oeuf.x + 0.1, 0.02, oeuf.z + 0.07); haut.rotation.set(1.9, 0.4, 0.3); petit.visible = true })
        }, seconds: 3.4 }),
        de(do_, { from: m(1.3, 0.92, -1.3), to: m(0.55, 0.6, -2.45), fov: 36, start: () => { for (const q of tisse) if (q.ids[0] === Y) q.g.scale.y = 0.34; pose(Y, 0.55, -2.45, vers({ x: 0.55, z: -2.45 }, { x: 1.5, z: -1.0 }), 'assis'); st.after(0.2, () => st.bell(784)) } }),
        de(i0, { from: m(1.9, 1.25, 0.3), from2: m(2.1, 1.3, 0.45), to: m(4.3, 1.4, 1.35), fov: 38, start: () => {
          isao.show(true)
          pose(I, LX - 0.35, 1.38, vers({ x: LX - 0.35, z: 1.38 }, { x: 1.9, z: 0.3 }), null)
          porte = 1
          st.bell(131)
        } }),
      )
      st.film(plans, () => {
        pose(T, 4.05, 0.42, vers({ x: 4.05, z: 0.42 }, { x: 2.95, z: 0.85 }), null)
        pose(Q, 3.85, -0.35, vers({ x: 3.85, z: -0.35 }, { x: 2.95, z: 0.85 }), null)
        enfile()
      })
    }
    let porte = 0, ouverte = 0

    // ================================================================= The lens
    function cadre(dt) {
      if (etape === 'pieges' || (etape === 'attente' && !attendus)) {
        const k = chemins[cotes[sur]], p = k.piege
        return oeil.vers(dt, m(-3.35, 1.28, -p.z * 0.35), m(mix(p.x, k.vise.x, 0.55), mix(p.y, k.vise.y, 0.62), mix(p.z, k.vise.z, 0.55)), 54, 4.5)
      }
      if (etape === 'epaule' || etape === 'dors') {
        const p = gens[corps[amis[ami]]].p
        const b = penche ? Math.min(1, u / 2.4) : 0
        return oeil.vers(dt, m(LIT.x - 0.75, mix(0.98, 0.62, doux(b)), p.z - C.z > 0.5 ? -0.12 : p.z - C.z < -0.5 ? 0.12 : 0), { x: p.x, y: FOND + mix(0.74, 0.62, b), z: p.z + 0.2 * b }, 42, 4)
      }
      if (etape === 'aube') {
        const a = arrets[ou], q = { gonta: [m(-0.55, 1.28, -0.75), m(0.85, 0.12, -1.9)], jumelles: [m(1.7, 1.45, 0.75), m(2.95, 0.12, -0.4)], ritsu: [m(1.15, 1.45, 0.05), m(2.1, 0.12, -1.85)], porte: [m(2.0, 1.45, 0.5), m(4.6, 1.15, 1.35)] }[a.id]
        const leve = u < 2.2 && ou === 0
        return leve ? oeil.vers(dt, m(LIT.x, 0.6, 0.1), m(1.2, 0.6, -0.6), 50, 2) : oeil.vers(dt, q[0], q[1], 46, 1.9)
      }
      if (etape === 'noue') return voitNoue(dt)
      if (etape === 'moufles') return voitMoufles(dt)
      if (etape === 'pain') return oeil.vers(dt, m(LIT.x + 0.1, LIT.y + 0.1, 0.05), m(MURX, 0.86, -0.1), 66, 5)
      // The watch: flat on the bed, the white wall and nothing else.
      const b = calme ? 0 : 0.008 * Math.sin(t * 1.3)
      return oeil.vers(dt, m(LIT.x, LIT.y + b, LIT.z), m(MURX, 1.34 + b, 0), 70, 5)
    }

    st.masque(true)
    st.place(C.x - 3.2, C.z, -PI / 2, FOND + 0.02)
    st.etat = () => ({ etape, u: +u.toFixed(1), voleur: voleur ? voleur.cote + ' ' + voleur.outil + ' ' + voleur.etat : null, pieges: Object.entries(pose_).map((q) => q.join('/')).join(' '), pris, voles: Object.keys(vole).join(' '), ou: arrets[ou]?.id })
    st.aide = () => {
      if (st.filming) return {}
      const pique = (st.clock ?? t) % 0.9 < 0.1
      if (etape === 'pieges') {
        if (fil && u < 2) return {}
        const outil = ordre[main], cible = cotes.find((k) => chemins[k].meilleur === outil && !pose_[k]) ?? libres()[0], d = cotes.indexOf(cible) - sur
        return d ? { x: touche.x ? 0 : Math.sign(d) } : { act: pique }
      }
      if (etape === 'guet') return { act: voleur?.etat === 'pris' && voleur.t > 0.35 && pique }
      if (etape === 'noue') return { act: pique && (nou === 'tourne' || nou === 'fait') }
      if (etape === 'ferme' || etape === 'pain') return { act: true, hold: true }
      if (etape === 'moufles') return { act: pique && tirees < 3 && gant < 2 }
      if (etape === 'epaule') return u > 5 ? { act: pique } : { x: touche.x ? 0 : u > 1 && u < 1.6 ? 1 : 0 }
      if (etape === 'aube') {
        const a = arrets[ou]
        if (u < 2.4 || fil) return {}
        return a.id !== 'porte' && faitA[a.id] && !a.perdu.length ? { x: touche.x ? 0 : 1 } : { act: pique }
      }
      return {}
    }

    let retenue = 2
    return {
      update(dt, time, input) {
        const film = st.update(dt, time, input)
        t += dt
        u += dt
        texte = ''
        if (retenue-- > 0) { if (!retenue) arrivee(); st.place(C.x - 3.2, C.z, -PI / 2, FOND + 0.02) }
        parler(dt, input.pressed && !film && etape === 'attente')
        avance(dt)
        if (!film) {
          if (etape === 'pieges') {
            const reste = libres()
            const x = input.x || 0
            if (reste.length > 1 && !choisi) {
              if (Math.abs(x) > 0.4 && !touche.x) {
                let i = sur
                do i += Math.sign(x); while (cotes[i] && pose_[cotes[i]])
                if (cotes[i]) regarde(cotes[i])
              }
              touche.x = Math.abs(x) > 0.4
              if (u > 1.1 && !dit.has(cotes[sur]) && !fil) regarde(cotes[sur])
              const outil = ordre[main]
              if (outil) { texte = '‹  ' + c.noms[cotes[sur]] + '  ›'; st.invite(st.touche(), c.gestes.pose + c.pieges[outil]) }
              if (((input.pressed || input.strike) && u > 0.7) || u > 18) installe()
            }
          } else if (etape === 'guet') guet(dt, input)
          else if (etape === 'epaule') choisitEpaule(dt, input)
          else if (etape === 'noue') noue(dt, input)
          else if (etape === 'ferme') ferme(dt, input)
          else if (etape === 'pain') resiste(dt, input)
          else if (etape === 'moufles') enfileMain(dt, input)
          else if (etape === 'aube') matin(dt, input)
        }
        // The fire: high to paint the wall, asleep at dawn.
        vise += (braise - vise) * (1 - Math.exp(-dt * 1.4))
        r.feu(vise)
        r.update(dt, time)
        feu.power = 16 * vise
        // Seen for itself, the wall shows no lamp of its own.
        renvoi = film ? 1 : renvoi + ((etape === 'epaule' || etape === 'dors' || etape === 'pieges' ? 1 : 0) - renvoi) * (1 - Math.exp(-dt * 6))
        mur.power = 4.2 * vise * renvoi
        // Nobody throws a shadow on this wall before passing the flame.
        for (const [id, e] of Object.entries(ombre)) e.montre = !!gens[id].ombre && gens[id].p.x - C.x < -0.3
        lum.update(dt, time)
        if (drap) { drapK += (monte - drapK) * (1 - Math.exp(-dt * 2.2)); drap.visible = etape === 'pain'; drap.position.set(-3.95 + 0.85 * drapK, -0.5 + 0.56 * drapK, 0) }
        ouverte += (porte - ouverte) * (1 - Math.exp(-dt * 4))
        r.ouvre(ouverte)
        for (const f of Object.values(fils)) f.tire = Math.max(0, f.tire - dt * 0.9)
        tresse(time)
        theatre.update(dt, time, calme ? 0.012 : 0.035)
        hen.pose(time, dt, 0, hene)
        if (fini) { run.butin = ['chaise', 'assiette', 'encrier']; return { done: true } }
        if (film) { vue.visible = false; voile.suit(film.view.from); return st.cine(film) }
        vue.visible = etape === 'noue' || etape === 'moufles'
        const view = cadre(dt), but = c.buts[etape === 'moufles' ? 'moufle' : etape]
        voile.suit(view.from)
        return { hold: true, view, text: texte, ...(but && { goal: but }) }
      },
      clear() {
        for (const a of Object.values(gens)) a.pose.carry = null
        theatre.clear()
        gauche.dispose()
        droite.dispose()
        vue.traverse((o) => o.isMesh && o.geometry.dispose())
        lum.clear()
        hen.dispose()
        r.root.traverse((o) => o.isMesh && o.geometry.dispose())
        st.clear()
      },
    }
  },
}
