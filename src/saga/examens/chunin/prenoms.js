import { Matrix4, Object3D } from 'three'
import { Batch, V, PI, WOOD, array, clamp, mix, group } from '../../../geo.js'
import { plateau } from '../outils/plateau.js'
import { lumieres } from '../outils/lumieres.js'
import { trompe } from '../outils/cor.js'
import { rumeur } from '../outils/rumeur.js'
import { cri, mot } from '../modeles/decor.js'
import { chaise } from '../modeles/larcins.js'
import { vivants } from '../modeles/tenue.js'
import { muret, lanterne, LAMPE, abri, falaise, vieilleNeige, placeVide, bardane, bardanes, nuee, moufle, ardoise, poireMordue, bonhomme, BOULES } from '../modeles/col.js'
import { E } from '../genin/troupe.js'
import { cris } from '../textes/chunin.js'
import { duree, objectif, deg } from './salle.js'
import { noir } from './pince.js'

// Round five. The pass, before dawn. Six strangers behind six low walls, a
// pocketful of burrs, and one rule: nobody throws without calling. Whoever is
// called has to stand up. So one needs their names, and to know behind which
// wall each of them has just run. It is a game, the only one of the night, and
// everybody laughs. Then the horn sounds, twice it means begin, and this time
// it does not stop.
const c = cris.prenoms, Q = 'rino', T = E('takeru'), I = E('isao'), M = 'coeur.tomoe', R = 'coeur.ryota', SH = E('shinta'), G = E('ginji'), K = E('kenta'), L = E('kenta2')
const H = { x: -1190, z: -1087.5 }, doux = (k) => k * k * (3 - 2 * k)
// Around the player: a in radians, 0 to the north, positive to the right.
const at = (a, r, y = 0) => ({ x: H.x + r * Math.sin(a), y, z: H.z - r * Math.cos(a) })
const pres = (x, y, z) => ({ x: H.x + x, y, z: H.z + z })
const vers = (a, b) => Math.atan2(a.x - b.x, a.z - b.z)
const MURS = [[-44, 5.7], [-26.5, 6.4], [-9, 5.5], [9.5, 6.3], [27, 5.6], [44.5, 6.4]].map(([a, r]) => ({ a: a * deg, r }))
const derriere = (i) => at(MURS[i].a, MURS[i].r + 0.62)
// The shelter of the judges, on the left, open to the field.
const A = at(-79 * deg, 7.3), AY = Math.atan2(at(0, 4.6).x - A.x, at(0, 4.6).z - A.z)
const S = (x, y, z) => ({ x: A.x + x * Math.cos(AY) + z * Math.sin(AY), y, z: A.z - x * Math.sin(AY) + z * Math.cos(AY) })
const versChamp = AY + PI
const PRENOM = { [M]: 'Tomoe', [R]: 'Ryôta', [SH]: 'Shinta', [G]: 'Ginji', [K]: 'Kenta', [L]: 'Kenta' }
const COL = { [M]: 'tomoe', [R]: 'ryota', [SH]: 'shinta', [G]: 'ginji' }
// How far each of them has to sink behind the stones: some are tall.
const TASSE = { [M]: 0.2, [R]: 0.3, [SH]: 0.2, [G]: 0.24, [K]: 0.2, [L]: 0.1 }
const FACES = { [M]: 'joie', [R]: 'calme', [SH]: 'joie', [G]: 'calme', [K]: 'doute', [L]: 'joie' }
// On the bench, in the order they were cast for it. The Kentas share a chair.
const SIEGES = { [M]: [-1.05, -0.45, 'siege', 0], [R]: [-0.32, -0.45, 'siege', 0], [SH]: [0.34, -0.45, 'siege', 0], [G]: [-1.55, 0.95, 'assis', 0.35], [K]: [1.5, 1.05, 'siege', 0.9], [L]: [1.76, 1.29, 'siege', 0.9 + PI] }

export default {
  id: 'prenoms',
  name: 'On ne lance pas sans appeler',
  goal: 'Demande leurs prénoms, appelle, et lance.',
  start(ctx) {
    const st = plateau(ctx, 'prenoms', { rayon: 40, passants: false }), { run } = st, oeil = objectif(), voile = noir(st), cor = trompe(), lum = lumieres(st.game.light, st.root), moi = ctx.save?.name || 'toi'
    const calme = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const dire = (texte) => texte.replaceAll('{nom}', moi)
    let etape = 'arrivee', t = 0, u = 0, texte = '', fini = false, touche = {}

    // ----------------------------------------------------------------- The place
    const sol = (p) => st.floor(p.x, p.z, 0.5), pose3 = (g, p, yaw = 0, y = null) => { g.position.set(p.x, y ?? sol(p), p.z); g.rotation.y = yaw; return g }
    MURS.forEach((w, i) => pose3(muret(st.root, st.mat, { graine: i + 1, l: [1.45, 1.4, 1.5, 1.4, 1.45, 1.4][i], h: 0.86 }), at(w.a, w.r), -w.a))
    pose3(muret(st.root, st.mat, { graine: 8, l: 3.1, h: 0.94 }), pres(-0.3, 0, -1.02))
    pose3(muret(st.root, st.mat, { graine: 9, l: 1.6, h: 0.9 }), pres(2.75, 0, -1.7), -0.2)
    const lampes = [[at(-35 * deg, 7.9), 1, [1, 0.72, 0.42], 7], [at(18 * deg, 7.9), -1, [1, 0.7, 0.4], 7], [S(2.55, 0, 1.7), -1, [1, 0.72, 0.42], 5.5], [pres(-2.7, 0, -1.35), 1, [1, 0.74, 0.46], 4]].map(([p, cote, color, power], i) => {
      pose3(lanterne(st.root, st.mat, { graine: i + 3, cote }), p)
      const q = { x: p.x + 0.3 * cote, y: sol(p) + LAMPE, z: p.z + 0.25 }
      lum.ajoute(q, { color, power, soft: 1.8, souffle: 0.07 })
      return { ...q, power, color }
    })
    st.lampes = () => lampes
    pose3(abri(st.root, st.mat), A, AY)
    // Behind us, the mountain. The village and its lights stay on the other side.
    pose3(falaise(st.root, st.mat), H)
    pose3(vieilleNeige(st.root, st.mat, { l: 3.6, p: 1.15, h: 0.4 }), S(-0.3, 0, -1.85), AY)
    pose3(vieilleNeige(st.root, st.mat, { l: 1.5, p: 0.7, h: 0.2, graine: 7 }), S(2.2, 0, -1.6), AY + 0.5)
    pose3(placeVide(st.root, st.mat), S(1.12, 0, -0.42), AY)
    pose3(chaise(st.root, st.mat), S(1.63, 0, 1.17), AY + 0.9 + PI)
    for (const [i, [a, r, n, h]] of [[-54, 8.4, 6, 1.5], [-13, 9.6, 5, 1.35], [1, 8.8, 7, 1.6], [36, 8.3, 6, 1.45], [56, 7.2, 5, 1.3], [17.5, 5.0, 2, 0.8], [36, 5.0, 2, 0.75]].entries()) pose3(bardanes(st.root, st.mat, { graine: i + 1, n, h, pres: r < 7.5 }), at(a * deg, r), i)
    // Somebody of snow, between two walls, who has no face yet.
    const NEIGE = at(-18.5 * deg, 4.9), lui = pose3(bonhomme(st.root, st.mat), NEIGE, 18.5 * deg)
    // The burdock at one's elbow: its burrs come off one by one.
    const PLANT = pres(0.98, 0, -0.16)
    pose3(bardanes(st.root, st.mat, { graine: 12, n: 3, h: 0.95, pres: true }), pres(1.12, 0, -0.14), 1)
    const tiges = [[73, 0.95, 1.28], [67, 0.86, 1.18], [80, 0.9, 1.23], [70, 0.8, 1.05], [84, 0.97, 1.1], [77, 0.88, 1.12], [64, 0.93, 1.3], [87, 0.86, 1.2], [74, 0.84, 0.99], [81, 0.8, 1.03], [68, 0.98, 1.1], [77, 0.99, 1.31]].map(([a, r, y], i) => {
      const p = at(a * deg, r), g = pose3(group(st.root), PLANT), b = new Batch(), q = V(p.x - PLANT.x, y - sol(PLANT), p.z - PLANT.z)
      b.pipe([V(0.02 * Math.sin(i), 0, 0.02 * Math.cos(i)), V(q.x * 0.25, q.y * 0.55, q.z * 0.25), V(q.x * 0.8, q.y * 0.9, q.z * 0.8), V(q.x, q.y - 0.03, q.z)], [0.0065, 0.005, 0.0036, 0.0026], 0x6d5236, WOOD, 6)
      b.mesh(g, st.mat)
      const m = bardane(g, st.mat)
      m.position.copy(q)
      m.rotation.set(i, i * 2, 0)
      return { g, m, q, pris: false, t: 9, tire: 0 }
    })

    // ---------------------------------------------------------------- In the hands
    // Everything the player holds follows the lens, to the millimetre.
    const vue = group(st.root), regard = new Matrix4(), haut = V(0, 1, 0), droite = moufle(vue, st.mat), gauche = moufle(vue, st.mat, { gauche: true }), pierre = ardoise(vue, st.mat), tenue_ = bardane(droite.os, st.mat)
    tenue_.position.set(droite.creux.x, droite.creux.y, droite.creux.z)
    pierre.root.scale.setScalar(0.68)
    gauche.a(0.85)
    droite.a(0.55)
    const essaim = nuee(st.mat), vols = [], collees = []
    let geste = 0, lance = -1, garnie = true, cueille = -1, bas = 0, baisse = 0, leveMoi = 0, montre = 0, main = 1
    function tiens(dt, view) {
      const ratio = st.game.camera?.aspect || 1.78, demi = Math.atan(Math.tan(22 * deg) * Math.min(ratio, 1.95)), bord = Math.tan(demi) * 0.75
      vue.position.set(view.from.x, view.from.y, view.from.z)
      vue.quaternion.setFromRotationMatrix(regard.lookAt(V(view.from.x, view.from.y, view.from.z), V(view.to.x, view.to.y, view.to.z), haut))
      // A closer lens must not swell what is held under it.
      const k = Math.tan(((view.fov ?? 44) * deg) / 2) / Math.tan(22 * deg), respire = calme ? 0 : 0.004 * Math.sin(t * 1.7)
      vue.scale.set(k, k, 1)
      montre += ((pierreEnMain() ? 1 : 0) - montre) * (1 - Math.exp(-dt * 7))
      const x = -Math.max(0.2, bord - 0.125), y = -0.175 - 0.55 * (1 - montre) + respire
      pierre.root.position.set(x, y, -0.75)
      pierre.root.rotation.set(-0.12, 0.2, 0.05)
      gauche.root.position.set(x - 0.03, y - 0.21, -0.67)
      gauche.root.rotation.set(1.05, 0.12, 0.22)
      // The other hand rests, rises when somebody stands up, and throws.
      main += ((etape === 'cor' && u > 1.7) || etape === 'reste' || etape === 'nuit' ? -main : 1 - main) * (1 - Math.exp(-dt * 2.2))
      geste += ((lance >= 0 ? 1 : arme() ? 1 : 0) - geste) * (1 - Math.exp(-dt * 12))
      if (lance >= 0 && (lance += dt / 0.2) >= 1) lance = -1
      const j = lance >= 0 ? doux(Math.min(1, lance)) : 0, g = doux(geste), monte = main - 1
      droite.root.position.set(mix(0.3, 0.335, g) - 0.14 * j, mix(-0.24, -0.17, g) + 0.03 * j + respire * 1.4 + 0.6 * monte, mix(-0.5, -0.45, g) - 0.26 * j)
      droite.root.rotation.set(mix(0.6, 1.1, g) - 0.95 * j, mix(0.25, 0.2, g), mix(-2.6, -2.4, g) + 1.1 * j)
      // Two fingers forward, in somebody's hair, and back with a burr.
      if (cueille >= 0) {
        const s_ = Math.sin(PI * Math.min(1, cueille))
        droite.root.position.x -= 0.2 * s_
        droite.root.position.y += 0.15 * s_
        droite.root.position.z -= 0.34 * s_
        droite.root.rotation.x -= 0.5 * s_
        if ((cueille += dt / 0.75) >= 1) cueille = -1
      }
      droite.serre(lance >= 0 ? 0 : cueille >= 0 && cueille < 0.45 ? 0.1 : 0.55)
      tenue_.visible = garnie && lance < 0
      droite.update(dt, t)
      gauche.update(dt, t)
      mainCueille(dt)
      mainPoire()
    }
    // ----------------------------------------------------- Picking, before anything else
    // The hand goes to a burr, pulls, the stalk bends and lets go of it all at once.
    const cible = V(), offre = V(), dans = V()
    let brin = -1, bt = 0, cueillies = 0, oisive = 0
    function cueillette(dt, input) {
      const reste_ = tiges.findIndex((q) => !q.pris)
      oisive = input.pressed ? 0 : oisive + dt
      if (brin >= 0) {
        bt += dt
        const q = tiges[brin]
        q.tire = bt < 0.34 ? 0 : doux(clamp((bt - 0.34) / 0.3))
        if (bt >= 0.64 && !q.pris) {
          q.pris = garnie = true
          q.m.visible = false
          q.t = 0
          cueillies++
          st.bell(620 + 40 * (cueillies % 5))
          bruit.craque(0.22)
          st.poussiere.spray(q.g.localToWorld(dans.copy(q.q)), { count: 6, color: 0xc4a765, speed: 0.5, up: 0.3, size: 0.007, life: 0.5, fall: 2 })
        }
        if (bt >= 1.02) { brin = -1; garnie = false }
      } else if (reste_ >= 0 && u > 0.5) {
        st.invite(st.touche(), c.gestes.cueille)
        if (input.pressed) { brin = reste_; bt = 0 }
      }
      if (!fil && brin < 0 && u > 2 && (cueillies >= 4 || oisive > 3.5)) leveTomoe()
    }
    function mainCueille(dt) {
      for (const q of tiges) { q.t += dt; const a = q.pris ? 0.11 * Math.exp(-3.4 * q.t) * Math.cos(15 * q.t) : 0.11 * q.tire; q.g.rotation.set(a * 0.35, 0, a) }
      if (etape !== 'cueillette') return
      droite.root.rotation.set(0.3, 0.3, -0.55)
      offre.copy(droite.creux).applyQuaternion(droite.root.quaternion)
      const repos = V(0.3, -0.3, -0.46), poche = V(0.22, -0.52, -0.3)
      if (brin < 0) cible.copy(repos)
      else {
        const q = tiges[brin]
        vue.updateWorldMatrix(true, false)
        q.g.updateWorldMatrix(true, false)
        vue.worldToLocal(q.g.localToWorld(dans.copy(q.q)))
        if (bt < 0.64) cible.lerpVectors(repos, dans, doux(clamp(bt / 0.32))); else cible.lerp(poche, 1 - Math.exp(-dt * 11))
      }
      droite.root.position.copy(cible).sub(offre)
      droite.serre(brin >= 0 && bt > 0.26 ? 0.55 : 0.12)
    }

    // ------------------------------------------------------------- A face for the snow
    // It is thrown exactly where one aims, and stays there for the whole night.
    const mire = { x: 0, y: 0 }, bosse = group(st.root), pose4 = new Batch()
    pose4.ball(0, 0, 0, 0.017, 0.017, 0.017, 0x6b7d92, WOOD, 10)
    pose4.mesh(bosse, st.mat)
    bosse.visible = false
    let poses = 0, dernierOeil = pres(0, 1.42, 0.05)
    function surLui() {
      const E_ = V(dernierOeil.x, dernierOeil.y, dernierOeil.z), y0 = sol(NEIGE), a = -18.5 * deg, P_ = V(NEIGE.x + mire.x * Math.cos(a), y0 + 0.905 + mire.y, NEIGE.z + mire.x * Math.sin(a)), d = P_.clone().sub(E_).normalize()
      let mieux = null
      for (const [x, y, z, r] of BOULES) {
        const o = lui.localToWorld(V(x, y, z)), oc = E_.clone().sub(o), b_ = oc.dot(d), q = b_ * b_ - (oc.lengthSq() - r * r)
        if (q > 0) { const s = -b_ - Math.sqrt(q); if (!mieux || s < mieux.s) mieux = { s, p: E_.clone().addScaledVector(d, s), n: E_.clone().addScaledVector(d, s).sub(o).normalize() } }
      }
      return mieux ?? { p: E_.clone().addScaledVector(d, 7.2), n: null }
    }
    function visage(dt, input) {
      mire.x = clamp(mire.x + (input.x || 0) * dt * 0.42, -0.32, 0.32)
      mire.y = clamp(mire.y + (input.y || 0) * dt * 0.42, -0.5, 0.2)
      if (u < 0.8) return
      const h = surLui()
      bosse.visible = !!h.n && lance < 0
      bosse.position.copy(h.p)
      if (poses >= 12) return
      st.invite(st.touche(), c.gestes.visage)
      if (!(input.pressed || input.strike) || frais > 0) return
      frais = 0.6
      lance = 0
      poses++
      st.bell(330)
      vole(at(-0.27, 0.6, 1.2), { x: h.p.x, y: h.p.y, z: h.p.z }, { T: 0.3, arc: 0.1, fin: (m) => {
        if (!h.n) { st.bell(147); return m.removeFromParent() }
        m.position.copy(h.p).addScaledVector(h.n, 0.012)
        m.scale.setScalar(0.8)
        collees.push(m)
        surLuiN++
        st.bell(494 + 60 * surLuiN)
        st.poussiere.spray(h.p, { count: 9, color: 0xe8eff3, speed: 0.9, up: 0.4, size: 0.016, life: 0.5, fall: 4 })
      } })
    }
    let surLuiN = 0

    const arme = () => etape === 'regle' || (etape === 'essai' && !essaye) || etape === 'trois' || etape === 'cor' || leves().length > 0
    const pierreEnMain = () => ['tomoe', 'jeu'].includes(etape) && !film_

    // ----------------------------------------------------------------- The people
    const gens = {}, eux = {}
    const venir = (id, p, yaw, pose, y = 0) => {
      const a = (gens[id] = st.acteur(id, { x: p.x, y: sol(p) + y, z: p.z, yaw }))
      a.libre = false
      a.tenu = { x: p.x, y: sol(p) + y, z: p.z, yaw, speed: 0 }
      return a.pose_(pose)
    }
    const mets = (id, p, yaw, pose, extra) => { const a = gens[id]; a.tenu = { x: p.x, y: sol(p), z: p.z, yaw, speed: 0 }; a.yaw = yaw; a.pose.snap = true; return a.pose_(pose, extra) }
    ;[M, R, SH, G, K, L].forEach((id, k) => {
      const i = [2, 3, 4, 0, 5, 1][k], p = derriere(i)
      venir(id, p, vers(p, H), 'accroupi').mood(FACES[id])
      eux[id] = { id, i, etat: 'cache', t: 0, y: 0, dure: 1, appele: false, touche: 0, dit: 0, k: 0 }
    })
    venir(Q, pres(-1.18, 0, -0.32), 0.25, 'genou')
    venir(T, pres(2.55, 0, -0.95), 0.1, 'accroupi').mood('joie')
    venir(I, pres(2.75, 0, -2.7), vers(pres(2.75, 0, -2.7), H), null).mood('joie')
    const croque = poireMordue(new Object3D(), st.mat), fruit = croque.root, bruit = rumeur()
    croque.mords(1)
    gens[I].pose.carry = { object: fruit, where: 'hand', at: [0, -0.07, -0.045] }
    const tous = Object.values(eux), libre = (p) => p.etat !== 'part' && p.etat !== 'assis', leves = () => tous.filter((p) => p.appele && ['leve', 'attaque', 'parle'].includes(p.etat)), auMur = (i) => tous.find((p) => libre(p) && p.etat !== 'court' && p.i === i)
    let enfonce = 0
    // Who is turning to the north, and how far.
    const nord = new Map()
    const change = (p, etat, plus) => { Object.assign(p, { etat, t: 0, ...plus }); return p }
    function cache(p) { change(p, 'cache', { appele: false }); gens[p.id].pose_('accroupi') }
    function leve(p, dure, appele = true) {
      if (!libre(p) || p.etat === 'attaque') { p.appele ||= appele && p.etat === 'attaque'; return }
      const a = gens[p.id]
      if (p.etat === 'court') {
        p.i = proche(p)
        const q = derriere(p.i)
        p.dx = a.tenu.x - q.x
        p.dz = a.tenu.z - q.z
      }
      change(p, 'leve', { dure, appele })
      a.pose_(p.id === M ? 'hanches' : null).mood(FACES[p.id])
    }
    // A runner who hears his name stops at the nearest free wall.
    function proche(p) {
      const q = gens[p.id].p, ici = MURS.map((w, i) => [Math.hypot(at(w.a, w.r).x - q.x, at(w.a, w.r).z - q.z), i]).filter(([, i]) => !tous.some((o) => o !== p && libre(o) && (o.etat === 'court' ? o.j : o.i) === i)).sort((a, b) => a[0] - b[0])
      return ici[0]?.[1] ?? p.j
    }
    function court(p, j) {
      if (p.etat !== 'cache' || p.i === j) return
      change(p, 'court', { j, s: 0 })
      gens[p.id].pose_(null)
    }
    function assieds(p) {
      const q = SIEGES[p.id], a = MURS[p.i].a, pts = []
      for (let k = 0; k <= 8; k++) pts.push(at(mix(a, -57 * deg, k / 8), mix(MURS[p.i].r + 0.9, 7.6, Math.min(1, k / 2)) - 2.4 * Math.max(0, k / 8 - 0.7)))
      pts.push(S(q[0], 0, 1.9), S(q[0], 0, q[1] + 0.45))
      change(p, 'part', { pts, n: 0, appele: false })
      gens[p.id].pose_(null)
    }
    function installe(p) {
      const [x, z, pose, tour] = SIEGES[p.id]
      change(p, 'assis', { appele: false })
      p.y = 0
      mets(p.id, S(x, 0, z), versChamp + tour, pose).mood(FACES[p.id])
    }
    function bouge(dt) {
      for (const [id, yaw] of nord) { const a = gens[id], d = Math.atan2(Math.sin(yaw - a.tenu.yaw), Math.cos(yaw - a.tenu.yaw)); a.tenu = { ...a.tenu, yaw: a.tenu.yaw + d * (1 - Math.exp(-dt * 4.5)) } }
      for (const p of tous) {
        const a = gens[p.id], w = MURS[p.i]
        p.t += dt
        let q = derriere(p.i), but = 0, yaw = vers(q, H), speed = 0
        if (p.etat === 'cache') but = -TASSE[p.id] * enfonce
        else if (p.etat === 'leve') { if (p.t > p.dure) { const lui = p.appele; cache(p); if (lui && p.dure < 9) tard(p) } }
        else if (p.etat === 'attaque') a.pose_('lance', { k: p.k })
        else if (p.etat === 'court') {
          const v = MURS[p.j], long = Math.abs(v.a - w.a) * 7.2 + 1.2
          p.s = Math.min(1, p.s + (dt * 3.4) / long)
          const ici = (s) => at(mix(w.a, v.a, s), mix(w.r, v.r, s) + 0.62 + 1.1 * Math.sin(PI * s)), n = ici(Math.min(1, p.s + 0.03)), o = ici(p.s - 0.02)
          q = ici(p.s)
          yaw = vers(o, n)
          speed = 3.4
          if (p.s >= 1) { p.i = p.j; cache(p); st.poussiere.spray({ ...derriere(p.i), y: 0.1 }, { count: 6, color: 0x9a8a6a, speed: 1, up: 0.6, size: 0.05, life: 0.4 }) }
        } else if (p.etat === 'part') {
          const n = p.pts[p.n], d = Math.hypot(n.x - a.tenu.x, n.z - a.tenu.z), pas = 2.5 * dt
          q = d <= pas ? n : { x: a.tenu.x + ((n.x - a.tenu.x) / d) * pas, z: a.tenu.z + ((n.z - a.tenu.z) / d) * pas }
          yaw = d > 0.05 ? vers(a.tenu, n) : a.yaw
          speed = 2.5
          if (d <= pas && ++p.n >= p.pts.length) { installe(p); continue }
        } else if (p.etat === 'assis') continue
        const loin = p.etat === 'court' || p.etat === 'part' ? 0 : Math.hypot(p.dx || 0, p.dz || 0)
        if (loin) {
          const k = Math.max(0, 1 - (5.5 * dt) / loin)
          p.dx *= k
          p.dz *= k
          q = { x: q.x + p.dx, z: q.z + p.dz }
          if (loin * k > 0.3) { yaw = vers(a.tenu, q); speed = 4 }
        }
        p.y += (but - p.y) * (1 - Math.exp(-dt * 15))
        a.tenu = { x: q.x, y: sol(q) + p.y, z: q.z, yaw, speed }
      }
    }

    // ------------------------------------------------------------------ The voices
    let fil = null, question = 0, attente = false
    // What an answer waits for, unless something happens in the meantime.
    const plusTard = (s, f) => { const q = question; st.after(s, () => q === question && f()) }
    // What is said next to what is already being said: nobody is cut short.
    function ajoute(liste, crochets = {}) {
      if (!fil) return dis(liste, null, crochets)
      const n = fil.liste.length
      fil.liste = [...fil.liste, ...liste]
      fil.crochets = { ...fil.crochets, ...Object.fromEntries(Object.entries(crochets).map(([i, f]) => [+i + n, f])) }
    }
    const annule = () => { question++; attente = false }
    function dis(liste, fin, crochets = {}) {
      attente = false
      while (fil) {
        const avant = fil
        fil = null
        for (; avant.i < avant.liste.length; avant.i++) avant.crochets[avant.i]?.()
        avant.fin?.()
      }
      fil = { liste, fin, crochets, i: 0, reste: 0 }
      ligne()
    }
    function ligne() {
      const f = fil
      if (f.i >= f.liste.length) { fil = null; return f.fin?.() }
      const [who, brut, humeur] = f.liste[f.i], text = dire(brut)
      voix(who, text)
      if (humeur) gens[who]?.mood(humeur)
      f.crochets[f.i]?.()
      f.i++
      f.reste = duree(text) + 0.2
    }
    // Until a name has been heard, the caption only says what one sees.
    const VU = { [M]: 'Quelqu’un, écharpe brique', [R]: 'Le grand', [SH]: 'Celui qui rit', [G]: 'Le silencieux', [K]: 'Le bonnet', [L]: 'L’écharpe indigo' }
    const voix = (who, text) => st.say(who, text, { urgent: true, ...(VU[who] && !sait(who) && { name: faux && who === SH ? 'Kenta' : VU[who] }) })
    const seul = (who, liste, k) => { const l = liste[k % liste.length]; if (l) voix(who, dire(l)) }

    // ------------------------------------------------------------------- The names
    const noms = [], connus = new Set(), col = (run.col ||= [])
    let faux = false, mur = 2, choix = 'Tomoe', dernier = 0, chrono = 0, questions = 0
    const sait = (id) => connus.has(id === L ? K : id), reste = () => [SH, R, G, K].filter((id) => !connus.has(id))
    function inscris(id, t_ = PRENOM[id]) {
      if (!noms.some((n) => n.t === t_)) noms.push({ t: t_, ids: t_ === 'Kenta' ? [K, L] : [id] })
      dernier = chrono
      st.bell(784)
      st.after(0.1, () => st.bell(1047))
      ecris()
    }
    function apprend(id) {
      if (id === L) id = K
      if (connus.has(id)) return
      connus.add(id)
      if (COL[id] && !col.includes(COL[id])) col.push(COL[id])
      inscris(id)
      if (etape === 'jeu' && choix === '?' && !raye(noms.at(-1))) choix = noms.at(-1).t
      ecris()
    }
    const raye = (n) => n.ids.every((id) => eux[id].touche || !libre(eux[id]))
    const liste = () => [...noms.filter((n) => !raye(n)).map((n) => n.t), ...(etape === 'jeu' && reste().length ? ['?'] : [])]
    let paires = false
    function ecris() {
      const l = noms.map((n) => ({ t: n.t + (n.t === 'Kenta' && paires ? ' × 2' : ''), raye: raye(n), choisi: n.t === choix }))
      if (etape === 'jeu' && reste().length) l.push({ t: '?', choisi: choix === '?', gris: true })
      while (l.length < 6) l.push({ t: '' })
      pierre.ecrit(l)
    }

    // ------------------------------------------------------------- Calling, throwing
    const moiCrie = st.add(cri(st.root, { h: 0.5 })), eux2 = st.add(cri(st.root, { h: 0.62 }))
    const crie = (qui, text, a, r, y, plus) => { const p = at(a, r, y); qui.root.position.set(p.x, p.y, p.z); qui.root.rotation.y = -a; qui.dit(text, plus) }
    let frais = 0, rates = 0, trahi = false
    function appelle() {
      if (choix === '?') return demande()
      const n = noms.find((q) => q.t === choix)
      if (!n || raye(n)) return
      crie(moiCrie, n.t + ' !', MURS[mur].a * 0.9, 3.1, 1.72, { color: '#fff3d2', life: 0.8 })
      st.bell(523)
      const ids = n.ids.filter((id) => libre(eux[id]) && !eux[id].touche), tutoriel = etape === 'tomoe', deux = ids.length > 1
      if (deux && !paires) { paires = true; ecris() }
      const dure = tutoriel ? 4 : (deux ? 2.1 : 1.45) + Math.min(0.9, rates * 0.15)
      for (const id of ids) leve(eux[id], dure)
      if (deux && faux && !connus.has(SH) && !trahi) {
        for (const id of ids) eux[id].dure = 6
        annule()
        attente = true
        plusTard(0.5, () => { trahi = true; dis(c.trahi, null, { 0: () => { apprend(K); apprend(SH) } }) })
        return
      }
      const [id] = ids
      if (n.t === 'Kenta') { connus.has(K) || apprend(K) }
      if (id && c.leve[id] && !tutoriel) st.after(0.28, () => eux[id].etat === 'leve' && !fil && !film_ && seul(id, c.leve[id], eux[id].dit++))
      if (id === G) st.after(0.2, () => st.bell(196))
    }
    function demande() {
      const p = auMur(mur)
      if (!p) return dis([c.personne])
      seul('hero', c.demande, questions++)
      annule()
      attente = true
      if (sait(p.id) || (p.id === SH && faux && !connus.has(K))) return plusTard(0.7, () => {
        const t_ = sait(p.id) ? PRENOM[p.id] : 'Kenta'
        if (liste().includes(t_)) { choix = t_; ecris() }
        dis([p.id === M ? c.dejaElle : c.deja])
      })
      leve(p, 14, false)
      const fin = () => p.etat === 'leve' && cache(p)
      plusTard(0.75, () => {
        if (p.id === R) return dis(c.ryota, fin, { 2: () => apprend(R) })
        if (p.id === SH) return connus.has(K) ? dis(c.trahi2, fin, { 1: () => apprend(SH) }) : dis(c.shinta, fin, { 0: () => { faux = true; inscris(SH, 'Kenta') } })
        if (p.id === G) {
          // He leans over the stones and writes, from his side.
          const w = MURS[p.i], q = at(w.a, w.r - 0.232, 0.5)
          gens[G].pose_('essouffle')
          const dessin = mot(st.root, 'Ginji', { ...q, w: 0.78, h: 0.3, yaw: -w.a, size: 230, color: '#f4f1e6', craie: true })
          // Chalk has no thickness: without this the board it is drawn on gets an outline.
          dessin.material.depthWrite = false
          dessin.rotation.z = PI
          for (let i = 0; i < 6; i++) st.after(0.2 + i * 0.16, () => { st.bell(1400 + 90 * (i % 3)); st.poussiere.spray({ ...q }, { count: 3, color: 0xf4f1e6, speed: 0.4, up: 0.1, size: 0.02, life: 0.6 }) })
          return plusTard(1.1, () => dis(c.ginji, fin, { 1: () => apprend(G) }))
        }
        const autre = eux[p.id === K ? L : K]
        paires = true
        plusTard(1.0, () => libre(autre) && !autre.touche && leve(autre, 9, false))
        dis(p.id === K ? c.kenta : [[L, c.kenta[0][1], 'joie'], [K, c.kenta[1][1], 'doute'], ...c.kenta.slice(2)], () => { fin(); autre.etat === 'leve' && cache(autre) }, { 0: () => apprend(K) })
      })
    }
    // Which of them the hand would reach now, if any of them can be reached.
    function vise() {
      const a = MURS[mur].a
      return tous.filter((p) => libre(p) && !p.touche && p.etat !== 'cache').map((p) => { const q = gens[p.id].p; return [Math.abs(Math.atan2(q.x - H.x, H.z - q.z) - a), p] }).filter(([d]) => d < 0.13).sort((x, y) => (y[1].appele ? 1 : 0) - (x[1].appele ? 1 : 0) || x[0] - y[0])[0]?.[1] ?? null
    }
    function vole(from, to, { T: T_ = 0.32, arc = 0.35, fin }) { const mesh = essaim.une(st.root); mesh.position.set(from.x, from.y, from.z); vols.push({ mesh, from, to, t: 0, T: T_, arc, fin }) }
    function lanceMoi() {
      if (frais > 0) return
      frais = 0.42
      lance = 0
      const p = vise(), w = MURS[mur], q = p ? gens[p.id].p : null, y = p ? q.y + 1.16 + (p.id === L ? -0.1 : p.id === R ? 0.1 : 0) : 0.62, dest = p ? { x: q.x, y, z: q.z } : at(w.a + (Math.random() - 0.5) * 0.1, w.r - 0.2, y), oeil_ = at(MURS[mur].a + 0.05, 0.6, 1.2 - 0.5 * bas)
      st.bell(330)
      vole(oeil_, dest, { fin: (m) => {
        if (film_ || p?.touche) return m.removeFromParent()
        if (p && ['leve', 'attaque', 'court'].includes(p.etat) && p.y > -0.12 && Math.hypot(gens[p.id].p.x - dest.x, gens[p.id].p.z - dest.z) < 0.9) {
          if (p.appele) return touchee(p, m)
          m.removeFromParent()
          const l = p.id === SH && connus.has(SH) ? c.compte.connu : c.compte[p.id]
          if (etape === 'essai') dis([[p.id, l, 'joie']], regle); else if (l) dis([[p.id, l, 'colère']]); else dis([[M, c.compte[M], 'joie']])
          st.bell(165)
          return
        }
        m.removeFromParent()
        if (etape === 'essai') return dis([c.pourTous], regle)
        rates++
        st.bell(147)
        st.poussiere.spray(dest, { count: 10, color: 0xb9ad98, speed: 1.6, up: 0.8, size: 0.035, life: 0.5, fall: 4 })
        const qui = p && c.rate[p.id] ? p : tous.find((o) => libre(o) && c.rate[o.id] && o.t < 1.5 && o.etat === 'cache')
        if (qui && !fil) seul(qui.id, c.rate[qui.id], qui.dit++)
      } })
    }
    const tard = (p) => { if (!fil && etape === 'jeu' && Math.random() < 0.4 && p.id !== G) voix(Q, c.tard[p.dit++ % 2]) }
    // It stays where it stuck, until the end of the exam and a little after.
    const OU = { [SH]: ['skull', [0.05, 0.27, 0.02]], [M]: ['chest', [0.07, 0.24, -0.17]], [R]: ['chest', [-0.1, 0.27, -0.22]], [G]: ['chest', [-0.08, 0.2, -0.19]], [K]: ['skull', [0.02, 0.3, -0.04]], [L]: ['chest', [0.03, 0.16, -0.21]], [T]: ['skull', [0, 0.2, -0.15]] }
    const surEux = new Map()
    function colle(id, m) {
      const rig = vivants.get(id)?.rig, [os, q] = OU[id]
      collees.push(m)
      surEux.set(id, m)
      if (!rig) return m.removeFromParent()
      rig[os].add(m)
      m.position.set(...q)
      m.rotation.set(0.4, 0.7, 0)
    }
    function touchee(p, m) {
      p.touche++
      colle(p.id, m)
      const g = gens[p.id].p
      st.poussiere.spray({ x: g.x, y: g.y + 1.2, z: g.z }, { count: 14, color: 0xe9d9a8, speed: 1.7, up: 0.9, size: 0.03, life: 0.5, fall: 3 })
      for (const [i, f] of [523, 659, 880].entries()) st.after(i * 0.07, () => st.bell(f))
      p.appele = false
      p.dure = 20
      const autre = p.id === K ? eux[L] : p.id === L ? eux[K] : null, lignes = etape === 'tomoe' || p.id !== M ? c.touche[p.id] : [c.touche[M][2]]
      if (!noms.some((n) => n.t === choix && !raye(n))) choix = liste()[0] ?? '?'
      ecris()
      // She answers while walking away: the game has already begun again.
      if (etape === 'tomoe') { dis(lignes); st.after(1.1, () => assieds(p)); return commence() }
      dis(autre?.touche ? c.touche.deux : lignes, () => assieds(p))
    }

    // ---------------------------------------------------------- What they throw back
    let attaque = null, prochaine = 9, recus = run.bardanes || 0, attaques = 0
    function assaut(p) {
      if (p.etat === 'court') return
      const bis = gens[p.id]
      change(p, 'attaque', { k: 0, appele: false })
      bis.mood('ruse')
      attaque = { p, t: 0, dure: attaques ? 1.0 : 1.8, vol: [1.05, 0.88, 0.76][attaques] ?? 0.68, parti: false }
      attaques++
      mur = p.i
      const w = MURS[p.i]
      crie(eux2, moi + ' !', w.a, w.r - 0.4, 2.16, { color: '#ffd7a0', life: 1 })
      st.bell(392)
      if (!fil) voix(p.id === G ? SH : p.id, dire(p.id === G ? c.appelG : c.appel[p.dit++ % 3]))
    }
    function riposte(dt) {
      const a = attaque
      if (!a) return
      a.t += dt
      if (!a.parti) {
        a.p.k = 0.5 * clamp(a.t / 0.3)
        if (a.p.touche) { attaque = null; prochaine = 7.5; return }
        if (a.t > a.dure) {
          a.parti = true
          const q = gens[a.p.id].p
          st.bell(294)
          vole({ x: q.x, y: 1.62, z: q.z }, at(MURS[a.p.i].a * 0.2, 0.15, 1.3), { T: a.vol, arc: 0.5, fin: (m) => {
            attaque = null
            if (a.p.etat === 'attaque') { change(a.p, 'leve', { dure: 0.9 }); gens[a.p.id].pose_(null) }
            if (bas > 0.45) {
              m.removeFromParent()
              st.bell(660)
              const l = c.esquive[a.p.id]
              if (l && !fil) voix(a.p.id, dire(l))
              run.esquives = (run.esquives || 0) + 1
              prochaine = 7.5
            } else recois(a.p, m)
          } })
        }
      } else a.p.k = Math.min(1, a.p.k + dt / 0.18)
    }
    // Stuck on the sleeve, for good. The first times, one goes and sits for a while.
    function recois(p, m) {
      recus++
      run.bardanes = recus
      collees.push(m)
      droite.os.add(m)
      m.position.set([0.03, -0.045, 0.02][recus % 3], 0.052 - 0.012 * (recus % 2), 0.13 + 0.055 * (recus % 4))
      m.scale.setScalar(0.8)
      st.bell(175)
      st.after(0.12, () => st.bell(139))
      prochaine = 8.5
      if (recus <= 4) banc(p)
    }
    let film_ = false
    const banals = new Set()
    // The first time it is Isao who explains. Then whoever sits there has a name to
    // give, or something new to say; otherwise one stays standing.
    function banc(lanceur) {
      let l = recus === 1 ? c.banc.premier[0] : null
      if (!l) for (const v of [M, R, SH, G].filter((id) => eux[id].etat === 'assis').reverse()) {
        const t_ = c.banc[v] ?? c.banc.autre, id = reste().find((q) => q !== v && t_[q]), qui = v === G ? I : v
        if (id) { l = [qui, t_[id], 'joie', id]; break }
        if (!l && !banals.has(t_.rien) && (v !== R || lanceur.id === R)) l = [qui, t_.rien, 'joie']
      }
      if (!l) return
      banals.add(l[1])
      annule()
      for (const p of tous) if (p.etat === 'leve') cache(p)
      const q = l[0] === I ? S(2.3, 1.42, 0.35) : S(SIEGES[l[0]][0], 1.08, SIEGES[l[0]][1])
      film_ = true
      st.film([{ from: l[0] === I ? S(0.75, 1.2, 1.7) : S(SIEGES[l[0]][0] + 0.45, 1.15, 1.35), from2: l[0] === I ? S(0.85, 1.22, 1.6) : S(SIEGES[l[0]][0] + 0.38, 1.14, 1.22), to: q, fov: 36, seconds: duree(l[1]) + 0.7, exact: true, libre: true, start: () => { gens[l[0]].mood('joie'); voix(l[0], dire(l[1])); if (l[3]) st.after(1.2, () => apprend(l[3])) } }], () => { film_ = false; if (l[3]) apprend(l[3]); oeil.coupe() })
    }

    // =================================================================== Arrival
    const de = (l, plan) => ({ who: l[0], text: dire(l[1]), seconds: duree(l[1]) + 0.35, exact: true, libre: true, ...plan, start: () => { l[2] && gens[l[0]]?.mood(l[2]); plan.start?.() } })
    // Three shots, then a burr in the hand. The rule is learnt by breaking it.
    function arrivee() {
      film_ = true
      st.after(0.35, () => cor.deux())
      st.film([
        { from: at(-30 * deg, 9.6, 1.0), from2: at(-4 * deg, 9.2, 1.25), to: pres(0.8, 0.75, -2.6), to2: pres(0, 0.85, -1.6), fov: 46, seconds: 4.2, exact: true, libre: true },
      ], () => {
        film_ = false
        etape = 'cueillette'
        u = 0
        garnie = false
        oeil.coupe()
        dis(c.arrive.slice(0, 3))
      })
    }
    function leveTomoe() {
      etape = 'essai'
      u = 0
      garnie = true
      mur = eux[M].i
      // He goes closer to the walls: it is his rule, he likes to tell it.
      st.after(1.1, () => mets(I, PRES_I, vers(PRES_I, H), null).mood('ruse'))
      leve(eux[M], 900, false)
      gens[M].gesture('appelle')
      voix(M, c.essai[1])
    }
    const PRES_I = at(-30.5 * deg, 4.5)
    let essaye = false
    function essaie(input) {
      if (essaye) return
      if (u > 0.8) st.invite(st.touche(), c.gestes.essai)
      if ((input.pressed || input.strike) && u > 0.5) { essaye = true; lanceMoi() } else if (u > 7) {
        // Somebody else cannot wait any longer.
        essaye = true
        gens[T].pose_(null)
        dis([c.montre], null)
        st.after(1.7, () => {
          const a = gens[T].p, b = gens[M].p
          gens[T].gesture('montre')
          vole({ x: a.x - 0.2, y: a.y + 1.35, z: a.z - 0.2 }, { x: b.x, y: b.y + 1.16, z: b.z }, { T: 0.5, arc: 0.5, fin: (m) => { m.removeFromParent(); st.bell(165); gens[T].pose_('accroupi'); dis([c.pourTous], regle) } })
        })
      }
    }
    function regle() {
      etape = 'regle'
      u = 0
      enfonce = 1
      cache(eux[M])
      const suite = () => {
        etape = 'tomoe'
        u = 0
        enfonce = 1
        connus.clear()
        bosse.visible = false
        marche(I, [at(-52 * deg, 4.9), S(2.3, 0, 0.35)], () => mets(I, S(2.3, 0, 0.35), versChamp, null).mood('joie'))
        const p = eux[M]
        mur = p.i
        leve(p, 60, false)
        gens[M].gesture('salut')
        dis(TOMOE.slice(0, 1), () => { donne = u }, { 0: () => { apprend(M); choix = 'Tomoe'; ecris() } })
      }
      dis(c.arrive.slice(3), () => (surLuiN > 1 ? dis(c.louche, suite) : suite()))
    }
    // Somebody who only has to walk from here to there.
    const chemins = new Map()
    function marche(id, pts, fin) { chemins.set(id, { pts, fin }); gens[id].pose_(null) }
    function chemine(dt) {
      for (const [id, q] of chemins) {
        const a = gens[id], [n] = q.pts, d = Math.hypot(n.x - a.tenu.x, n.z - a.tenu.z), pas = 1.7 * dt
        if (d <= pas) { q.pts.shift(); if (!q.pts.length) { chemins.delete(id); q.fin?.() } continue }
        const p = { x: a.tenu.x + ((n.x - a.tenu.x) / d) * pas, z: a.tenu.z + ((n.z - a.tenu.z) / d) * pas }
        a.tenu = { x: p.x, y: sol(p), z: p.z, yaw: vers(a.tenu, n), speed: 1.7 }
      }
    }
    // One's own name, shouted across a field: nobody can do that for the player.
    const TOMOE = c.tomoe, suiteTomoe = TOMOE.slice(1)
    let donne = null
    function crieMonNom(input) {
      st.invite(st.touche(), c.gestes.nom)
      if (!input.pressed && u - donne < 7) return
      donne = null
      crie(moiCrie, moi + ' !', MURS[mur].a * 0.9, 3.1, 1.72, { color: '#fff3d2', life: 1.1 })
      st.bell(523)
      dis(suiteTomoe, () => { cache(eux[M]); dis([c.ecrit]) })
    }
    function commence() {
      etape = 'jeu'
      u = 0
      dernier = 0
      choix = '?'
      ecris()
    }

    // ================================================================== The game
    let course = 4, fait = { indigo: false, takeru: false, pris: false, vide: false, lent: false, presse: false }, sansProgres = 0
    function vit(dt) {
      const tranquille = !fil && !attente && !attaque && !leves().length && !vols.length
      if ((course -= dt) <= 0) {
        const libres = tous.filter((p) => p.etat === 'cache' && !p.touche), p = libres[Math.floor(Math.random() * libres.length)], pris_ = new Set(tous.filter(libre).map((o) => (o.etat === 'court' ? o.j : o.i))), vides = MURS.map((_, i) => i).filter((i) => !pris_.has(i))
        course = 3.6 + 2.6 * Math.random()
        if (p && vides.length) court(p, vides[Math.floor(Math.random() * vides.length)])
        else if (libres.length > 1) { const q = libres.find((o) => o !== p), j = q.i, i = p.i; court(p, j); court(q, i) }
      }
      if (!tranquille) return
      const n = tous.filter((p) => p.touche).length
      if (!fait.indigo && chrono > 3) { fait.indigo = true; return dis(c.indigo) }
      if (!fait.takeru && (connus.size >= 3 || chrono > 34)) {
        fait.takeru = true
        prochaine = 2
        gens[T].pose_('leve')
        return dis(c.takeru, () => gens[T].pose_('accroupi'), { 1: () => gens[T].pose_(null) })
      }
      const tireur = tous.filter((p) => p.etat === 'cache' && !p.touche && (p.id !== G || (libre(eux[SH]) && !eux[SH].touche)))
      const malin = tireur.find((o) => o.id === R) ?? tireur.find((o) => o.id !== G)
      if (fait.takeru && !fait.pris && (n >= 3 || chrono > 70) && malin) {
        fait.pris = true
        const p = malin, l = c.pris.map((q) => [...q])
        l[0][0] = p.id
        leve(p, 6, false)
        return dis(l, () => { p.etat === 'leve' && cache(p) }, {
          1: () => {
            gens[T].pose_(null)
            const a = gens[T].p, b = gens[p.id].p
            st.after(0.55, () => vole({ x: b.x, y: 1.5, z: b.z }, { x: a.x, y: a.y + 1.5, z: a.z }, { T: 0.5, arc: 0.5, fin: (m) => { colle(T, m); st.bell(175); gens[T].mood('peur') } }))
          },
          3: () => gens[T].pose_('hanches'),
        })
      }
      if (reste().length && chrono - dernier > 15) {
        const id = reste()[0], l = id === G && !libre(eux[SH]) ? c.echappeG : c.echappe[id]
        return dis([l], null, { 0: () => apprend(id) })
      }
      if (!fait.vide && chrono > 20) { fait.vide = true; return dis([c.vide]) }
      if (!fait.lent && chrono > 48 && n < 2) { fait.lent = true; return dis([c.lent]) }
      if (!fait.presse && chrono > 92) { fait.presse = true; return dis([c.presse]) }
      if (fait.takeru && (prochaine -= dt) <= 0 && tireur.length) assaut(tireur[Math.floor(Math.random() * tireur.length)])
    }
    function joue(dt, input) {
      if (etape === 'tomoe' && donne !== null) return crieMonNom(input)
      if (etape === 'tomoe' && (!connus.has(M) || fil?.liste.length === 1 && fil.liste[0] === TOMOE[0])) return
      const x = input.x || 0, y = input.y || 0
      if (Math.abs(x) > 0.4 && !touche.x) { const j = clamp(mur + Math.sign(x), 0, MURS.length - 1); if (j !== mur) { mur = j; st.bell(220 + 14 * j) } }
      if (Math.abs(y) > 0.5 && !touche.y) { const l = liste(), i = l.indexOf(choix); if (l.length > 1) { choix = l[(i - Math.sign(y) + l.length) % l.length]; st.bell(440); ecris() } }
      touche.x = Math.abs(x) > 0.4
      touche.y = Math.abs(y) > 0.5
      if (input.cancel && baisse <= 0) {
        baisse = 0.85
        // Whoever has been called shows up: the thrower waits for it.
        if (attaque && !attaque.parti) { attaque.dure = attaque.t + 1.25; if (!fil && attaque.p.id !== G && !attaque.dit) { attaque.dit = true; voix(attaque.p.id, c.attends) } }
      }
      if (attaque?.parti && baisse > 0) baisse = Math.max(baisse, 0.3)
      const l = leves()
      if (!liste().includes(choix)) { const n = liste()[0] ?? '?'; if (n !== choix) { choix = n; ecris() } }
      // Somebody is answering: nobody else is called before the end of it.
      const occupe = fil?.liste === suiteTomoe || tous.some((p) => p.etat === 'leve' && p.dure > 9) || (choix === '?' && !!attaque)
      if (input.strike && fil?.liste !== suiteTomoe) lanceMoi()
      else if (input.pressed && baisse <= 0) { if (l.length) lanceMoi(); else if (!occupe) appelle(); else if (fil) fil.reste = 0 }
      const v = vise()
      if (attaque?.parti) st.invite(st.autre(), c.gestes.baisse, baisse > 0)
      else if (attaque) texte = (attaque.p.i < mur ? '‹  ' : '') + 'Attends que ça parte…' + (attaque.p.i > mur ? '  ›' : '')
      else if (l.length && v?.appele) st.invite(st.touche(), c.gestes.essai)
      else if (l.length) texte = l[0].i < mur ? '‹  ' + PRENOM[l[0].id] + ' est par là' : PRENOM[l[0].id] + ' est par là  ›'
      else if (occupe) texte = fil ? st.touche() + ' : suite' : ''
      else { texte = (etape === 'jeu' ? '‹ ›  muret     ' : '') + (liste().length > 1 ? '↑ ↓  prénom' : ''); st.invite(st.touche(), choix === '?' ? c.gestes.demande : c.gestes.appelle + choix) }
    }

    // ================================================================= The bench
    function rassemble() {
      etape = 'fin'
      attaque = null
      annule()
      const seuls = tous.some((p) => !p.touche)
      for (const p of tous) if (libre(p)) { cache(p); assieds(p) }
      dis([seuls ? c.fin : c.finTous], () => { voile.vers(1, 2.2); st.after(0.55, banquet) })
    }
    function banquet() {
      annule()
      fil = null
      for (const p of tous) { if (!p.touche) { p.touche = 1; colle(p.id, essaim.une(st.root)) } installe(p) }
      for (const id of [SH, R, G, K, L]) connus.add(id === L ? K : id)
      mets(T, S(0.15, 0, 1.5), versChamp + PI + 0.35, 'assis').mood('joie')
      mets(Q, S(-2.25, 0, 1.35), vers(S(-2.25, 0, 1.35), S(0, 0, 0)), null).mood('calme')
      mets(I, S(2.55, 0, 0.1), vers(S(2.55, 0, 0.1), S(0, 0, 0.6)), null).mood('joie')
      voile.vers(0, 1.8)
      etape = 'banc'
      film_ = true
      st.film([{ from: S(-0.75, 1.35, 3.7), from2: S(-0.35, 1.3, 3.35), to: S(0.1, 0.9, 0), fov: 50, seconds: 3.2, exact: true, libre: true }], () => {
        film_ = false
        etape = 'reprend'
        u = 0
        garnie = false
        vu_ = 1
        oeil.coupe()
      })
    }
    // Everybody takes back their own, from sleeves and from hair, one after the
    // other. It is the hand that makes them speak.
    const RANGEE = [[G], [M], [R], [SH], [K, L]], repris = new Set(), RY = (id) => versChamp + (SIEGES[id][3] || 0)
    let vu_ = 1, oisif = 0, repond = 0
    const banquetA = c.banquet, dits = { [M]: banquetA.slice(0, 2), [K]: banquetA.slice(2, 5) }
    // Where the lens is, in front of somebody seated.
    function devant(id) {
      if (id === I) return { from: S(1.3, 1.44, 0.0), to: S(2.55, 1.4, 0.1), fov: 40 }
      if (id === K) return { from: S(1.12, 1.2, 2.2), to: S(1.63, 1.04, 1.17), fov: 46 }
      if (id === G) return { from: S(-0.7, 1.08, 1.66), to: S(-1.5, 0.83, 0.93), fov: 44 }
      const [x, z] = SIEGES[id], a = RY(id), p = S(x, 0, z), d = 0.98, w = id === R ? 1.12 : 1.04
      return { from: { x: p.x - d * Math.sin(a) - 0.12 * Math.cos(a), y: w + 0.12, z: p.z - d * Math.cos(a) + 0.12 * Math.sin(a) }, to: { x: p.x, y: w, z: p.z }, fov: 46 }
    }
    function reprends(dt, input) {
      const x = input.x || 0, manque = RANGEE.map((_, i) => i).filter((i) => !repris.has(i))
      if (Math.abs(x) > 0.4 && !touche.x) { const s = Math.sign(x), suite = manque.filter((i) => (i - vu_) * s > 0).sort((p, q) => Math.abs(p - vu_) - Math.abs(q - vu_))[0]; if (suite !== undefined) { vu_ = suite; oisif = 0; st.bell(262 + 22 * vu_) } }
      touche.x = Math.abs(x) > 0.4
      if (cueille >= 0) return
      oisif += dt
      if (repris.has(vu_)) {
        // The next one, by itself, once this one has answered. They go on talking.
        if (fil && fil.i <= repond) return
        if (!manque.length) return faucilles()
        vu_ = manque.sort((p, q) => Math.abs(p - vu_) - Math.abs(q - vu_))[0]
        return
      }
      texte = manque.length > 1 ? '‹ ›  quelqu’un d’autre' : ''
      st.invite(st.touche(), c.gestes.reprends)
      if (!input.pressed && oisif < 8) return
      const i = vu_, ids = RANGEE[i]
      cueille = 0
      oisif = 0
      garnie = false
      st.after(0.36, () => {
        for (const id of ids) surEux.get(id)?.removeFromParent()
        garnie = true
        st.bell(1320)
        st.after(0.05, () => st.bell(880))
        repris.add(i)
        if (ids[0] === SH) gens[SH].gesture('rire')
        if (ids[0] === M) gens[M].gesture('montre')
        repond = fil ? fil.liste.length + 1 : 1
        ajoute(dits[ids[0]] ?? c.reprise[ids[0]], ids[0] === K ? { 2: () => gens[SH].gesture('rire') } : {})
      })
    }
    // The last thing said on that bench which is not a joke, and the joke after it.
    function faucilles() {
      etape = 'faucilles'
      garnie = false
      poireOu('tend')
      ajoute([c.poire, ...banquetA.slice(5)], { 4: () => gens[SH].gesture('appelle') })
      fil.fin = choisir
    }
    // One pear for nine, with everybody's teeth in it. It is the one he lets fall.
    let ou = '', pt = 0, mordu = false, bouchees = 1, porteur = R
    const porte = { object: fruit, where: 'hand', at: [0, -0.07, -0.045] }, ici = V(), PRISE = V(-0.004, -0.07, -0.055)
    function poireOu(n) { ou = n; pt = 0 }
    // From a hand to another, the first one has to let go before.
    function donne_(de_, a) {
      if (de_) gens[de_].pose.carry = null
      st.after(0.04, () => { if (a) gens[a].pose.carry = porte; else { vue.add(fruit); fruit.rotation.set(0, 0, 0) } })
    }
    function mange(dt, input) {
      pt += dt
      const fini_ = !fil || fil.i >= fil.liste.length
      if (ou === 'tend' && pt > 0.7) { donne_(I, null); poireOu('vient'); mordu = false }
      else if (ou === 'vient' && pt > 0.55) poireOu('main')
      else if (ou === 'main') {
        if (!mordu) st.invite(st.touche(), c.gestes.croque); else st.invite('▶', c.gestes.passe)
        if (!mordu && (input.pressed || pt > 5)) poireOu('bouche')
        else if (mordu && ((input.x || 0) > 0.4 || (input.pressed && pt > 0.3) || pt > 5)) { poireOu('passe'); st.bell(330) }
      } else if (ou === 'bouche') {
        if (pt > 0.42 && !mordu) { mordu = true; croque.mords(++bouchees); bruit.craque(0.6) }
        if (pt > 0.95) poireOu('main')
      } else if (ou === 'passe' && pt > 0.5) { fruit.removeFromParent(); const q = fil?.liste[fil.i - 1]?.[0]; porteur = q === L ? K : q !== I && SIEGES[q] ? q : R; donne_(null, porteur); poireOu('loin') }
      else if (ou === 'loin') {
        if (pt > 1.3 && mordu) { mordu = false; croque.mords(++bouchees); bruit.craque(0.3) }
        if (pt > 5.5 && !fini_ && bouchees < 8) { donne_(porteur, null); poireOu('vient') }
      }
    }
    function mainPoire() {
      if (etape !== 'faucilles') return
      const la = ['vient', 'main', 'bouche', 'passe'].includes(ou), k = ou === 'vient' ? doux(clamp(pt / 0.5)) : 1, b_ = ou === 'bouche' ? Math.sin(PI * clamp(pt / 0.9)) ** 0.7 : 0, p_ = ou === 'passe' ? doux(clamp(pt / 0.45)) : 0
      droite.root.rotation.set(0.5, 0.42, -1.3)
      ici.set(0.13, -0.065, -0.43).lerp(V(0.1, -0.5, -0.4), la ? 1 - k : 1).lerp(V(0.02, -0.17, -0.2), b_).lerp(V(0.75, -0.2, -0.5), p_)
      if (fruit.parent === vue) { fruit.position.copy(ici); fruit.rotation.set(0.12, -croque.face(bouchees) + (mordu ? -0.5 : 1.4), -0.1) }
      droite.root.position.copy(ici).sub(V().copy(PRISE).applyQuaternion(droite.root.quaternion))
      droite.serre(0.62)
    }

    // ==================================================================== One more
    let camp = 0, conf = 0
    const face = [at(-9.5 * deg, 4.4), at(9.5 * deg, 4.4)]
    function choisir() {
      film_ = false
      fruit.removeFromParent()
      if (gens[porteur].pose.carry === porte) gens[porteur].pose.carry = null
      donne_(null, I)
      garnie = true
      etape = 'choix'
      u = 0
      oeil.coupe()
      mets(K, face[0], vers(face[0], H), 'hanches').mood('joie')
      mets(L, face[1], vers(face[1], H), null).mood('joie')
      for (const id of [K, L]) eux[id].etat = 'assis'
      debout()
    }
    // The others go back behind the walls to watch, standing: nobody hides any more.
    const PUBLIC = { [M]: [-20, 6.9], [R]: [-29.5, 6.95], [SH]: [22.5, 6.35], [G]: [30, 6.6], [T]: [43, 5.3] }
    function debout() {
      for (const [id, [a, r]] of Object.entries(PUBLIC)) { const p = at(a * deg, r); mets(id, p, vers(p, H), id === M ? 'hanches' : id === G ? 'bras' : null).mood(FACES[id] ?? 'joie') }
      mets(Q, pres(-1.5, 0, -2.1), vers(pres(-1.5, 0, -2.1), at(0, 4.4)), null).mood('calme')
      mets(I, S(1.9, 0, 2.1), vers(S(1.9, 0, 2.1), at(0, 3)), null).mood('joie')
    }
    function choisit(dt, input) {
      const x = input.x || 0
      if (Math.abs(x) > 0.4 && !touche.x) { camp = x > 0 ? 1 : 0; st.bell(camp ? 392 : 330) }
      touche.x = Math.abs(x) > 0.4
      texte = '‹  Kenta, écharpe ' + (camp ? 'indigo' : 'brique') + '  ›'
      st.invite(st.touche(), c.gestes.choix)
      if ((input.pressed && u > 0.6) || u > 9) {
        run.camp = camp ? 'indigo' : 'brique'
        etape = 'pret'
        u = 0
        const moi_ = camp ? L : K, autre = camp ? K : L, q = at(-8 * deg, 6.5)
        mets(autre, q, vers(q, H), null)
        const p = at(0, 4.7)
        mets(moi_, p, vers(p, H), null).mood('joie')
        adversaire = moi_
        oeil.coupe()
        dis([c.choix[run.camp], [moi_, c.trois.regle, 'joie']], () => { etape = 'trois'; u = 0; conf = 0 })
      }
    }
    let adversaire = K
    function troisTemps(dt, input) {
      gens[adversaire].pose_('lance', { k: 0.5 * clamp((u + 0.2) / 0.5) })
      if (conf === 0) {
        st.invite(st.touche(), c.gestes.un)
        if ((input.pressed && u > 0.35) || u > 5) { conf = 1; u = 0; st.say('hero', c.trois.un[1], { urgent: true }); st.bell(262) }
      } else if (conf === 1 && u > 0.95) { conf = 2; u = 0; st.say(adversaire, c.trois.deux, { urgent: true }); st.bell(294) } else if (conf === 2 && u > 0.7) {
        st.invite(st.touche(), c.gestes.trois)
        if (input.pressed || u > 4) sonne()
      }
    }
    // Twice is for beginning. This one does not end.
    let chute = null
    function sonne() {
      etape = 'cor'
      u = 0
      texte = ''
      cor.sansFin(17)
      st.bell(98)
      const a = gens[adversaire]
      st.after(0.9, () => { a.pose_('lance', { k: 0.22 }).mood('doute') })
      st.after(1.6, () => { a.pose_(null); nord.set(adversaire, 0.06) })
      // One after the other, all of them show us their backs.
      ;[[G, 0.7, 'peine'], [R, 1.2, 'peine'], [M, 1.5, 'peur'], [adversaire === K ? L : K, 1.9, 'peur'], [SH, 2.2, 'peur'], [T, 2.4, 'doute'], [Q, 1.8, 'doute'], [I, 1.0, 'doute']].forEach(([id, dans, humeur], i) => st.after(dans, () => { if (!['hanches', 'bras'].includes(gens[id].pose.name)) gens[id].pose_(null); gens[id].mood(humeur); nord.set(id, 0.09 * ((i % 3) - 1)) }))
      st.after(3.7, () => {
        for (const id of [M, G]) gens[id].pose_(null)
        for (const id of Object.keys(gens)) gens[id].tenu = { ...gens[id].tenu, yaw: nord.get(id) ?? gens[id].tenu.yaw }
        const isao = S(1.9, 0, 2.1)
        film_ = true
        // From the north: the same faces that were laughing.
        st.film([
          { from: pres(-2.75, 1.34, -8.7), from2: pres(1.25, 1.34, -8.3), to: pres(-2.95, 1.3, -6.2), to2: pres(2.6, 1.3, -5.9), fov: 40, seconds: 5.4, exact: true, libre: true },
          { from: { x: isao.x + 0.55, y: 1.36, z: isao.z - 1.95 }, from2: { x: isao.x + 0.46, y: 1.34, z: isao.z - 1.75 }, to: { x: isao.x, y: 1.3, z: isao.z }, fov: 38, seconds: 2.8, exact: true, libre: true, start: () => st.after(0.8, lache) },
        ], () => { film_ = false; etape = 'reste'; u = 0; oeil.coupe() })
      })
    }
    function lache() {
      const main_ = vivants.get(I)?.rig?.limbs?.[1]?.wrist
      gens[I].pose.carry = null
      const p = gens[I].p, q = { x: p.x + 0.24, y: 0.82, z: p.z - 0.1 }
      if (main_) { const w = main_.getWorldPosition(V()); st.root.worldToLocal(w); Object.assign(q, { x: w.x, y: w.y - 0.07, z: w.z }) }
      // The hand lets go of it on the next image: only then is it ours.
      st.after(0.03, () => {
        st.root.add(fruit)
        fruit.position.set(q.x, q.y, q.z)
        chute = { v: 0, sol: sol(p) + 0.045, bonds: 0 }
      })
    }
    function tombe(dt) {
      if (!chute || chute.bonds > 3) return
      chute.v -= 9.8 * dt
      fruit.position.y += chute.v * dt
      fruit.position.z -= 0.25 * dt
      fruit.rotation.x -= 5 * dt
      if (fruit.position.y < chute.sol) { fruit.position.y = chute.sol; chute.v = -chute.v * 0.28; chute.bonds++; st.bell([110, 92, 82, 73][chute.bonds - 1] ?? 73) }
    }

    // ================================================================== The lens
    function cadre(dt) {
      const y = 1.27 - 0.6 * bas + 0.12 * leveMoi
      if (etape === 'reprend' || etape === 'faucilles') {
        const qui = etape === 'faucilles' ? fil?.liste[fil.i - 1]?.[0] : RANGEE[vu_][0], v = devant(qui === I || SIEGES[qui] ? (qui === L ? K : qui) : R)
        return oeil.vers(dt, v.from, v.to, v.fov, 6)
      }
      if (etape === 'regle') {
        return oeil.vers(dt, pres(0, 1.42, 0.05), at(-21.5 * deg, 4.8, sol(NEIGE) + 0.86), 28, 4)
      }
      if (etape === 'cueillette') return oeil.vers(dt, pres(0, 1.42, 0.05), at(63 * deg, 1.0, 1.29), 44, 5)
      if (etape === 'choix') return oeil.vers(dt, pres(0, 1.5, 0.2), at((camp ? 4.5 : -4.5) * deg, 4.4, 1.12), 40, 5)
      if (etape === 'pret' || etape === 'trois') return oeil.vers(dt, pres(0, 1.5, 0.2), at(0, 4.7, 1.22), etape === 'trois' ? mix(36, 29, clamp(conf / 2)) : 38, 4)
      if (etape === 'cor') return oeil.vers(dt, pres(0, 1.5, 0.2), at(0, 4.7, 1.26), 31, 3)
      if (etape === 'reste' || etape === 'nuit') return oeil.vers(dt, pres(0, 1.5, 0.2), at(-0.02, 9, 1.9 + 0.06 * u), 40, 2)
      const w = MURS[mur], v = vise(), serre = v && (v.appele || (v.etat === 'leve' && v.dure > 9)) && v.etat !== 'court'
      return oeil.vers(dt, pres(0, y, 0.05), at(w.a * 0.985, w.r, serre ? 1.12 : 0.98), serre ? 27 : 42, bas > 0.1 || baisse > 0 ? 16 : 10)
    }

    st.masque(true)
    st.place(H.x, H.z + 0.4, 0)
    pierre.ecrit([])
    st.etat = () => ({ etape, u: +u.toFixed(1), mur, choix, connus: [...connus].map((id) => PRENOM[id]).join(' '), touches: tous.filter((p) => p.touche).length, recus, debout: leves().map((p) => PRENOM[p.id] + p.i).join(' '), attaque: !!attaque, ou, pt: +pt.toFixed(2) })
    let pouce = 0
    st.aide = () => {
      if (st.filming) return {}
      const pique = (pouce = (pouce + 1) % 12) < 2
      if (etape === 'choix' || etape === 'trois' || etape === 'essai') return { act: pique && u > 0.8, x: 0 }
      if (etape === 'reprend') return { act: pique && u > 0.8 && cueille < 0 && !repris.has(vu_) }
      if (etape === 'cueillette') return { act: pique && brin < 0 }
      if (etape === 'regle') { const q = [[-0.06, 0.03], [0.06, 0.03], [0.0, -0.04], [0.0, -0.3], [0.0, -0.4]][surLuiN]; if (!q) return {}; const dx = q[0] - mire.x, dy = q[1] - mire.y; return { x: Math.abs(dx) > 0.012 ? Math.sign(dx) : 0, y: Math.abs(dy) > 0.012 ? Math.sign(dy) : 0, act: pique && Math.abs(dx) + Math.abs(dy) < 0.03 } }
      if (etape === 'faucilles') return { act: pique && ou === 'main' && !mordu, x: ou === 'main' && mordu && pt > 0.5 ? 1 : 0 }
      if (!['tomoe', 'jeu'].includes(etape)) return {}
      if (donne !== null) return { act: pique && u - donne > 0.6 }
      if (attaque?.parti && bas < 0.1) return { cancel: true }
      const l = leves(), va = (i) => ({ x: touche.x ? 0 : Math.sign(i - mur) })
      if (l.length) return l[0].i !== mur ? va(l[0].i) : { act: pique && l[0].t > 0.3 }
      if (fil || attaque) return {}
      const inconnu = tous.find((p) => p.etat === 'cache' && !sait(p.id) && !(faux && p.id === SH)), cible = inconnu && etape === 'jeu' ? '?' : liste().find((n) => n !== '?')
      if (!cible) return {}
      if (choix !== cible) return { y: touche.y ? 0 : 1 }
      const p = cible === '?' ? inconnu : tous.find((o) => PRENOM[o.id] === cible && !o.touche && o.etat === 'cache')
      return !p ? {} : p.i !== mur ? va(p.i) : { act: pique }
    }

    const BUTS = { cueillette: 'cueille', regle: 'visage', faucilles: 'croque' }
    let retenue = 2
    return {
      update(dt, time, input) {
        const film = st.update(dt, time, input)
        t += dt
        u += dt
        texte = ''
        if (retenue-- > 0) { st.place(H.x, H.z + 0.4, 0); if (!retenue) arrivee() }
        if (fil && !film && (fil.reste -= dt) <= 0) ligne()
        frais = Math.max(0, frais - dt)
        baisse = Math.max(0, baisse - dt)
        bas += ((baisse > 0.12 ? 1 : 0) - bas) * (1 - Math.exp(-dt * 17))
        leveMoi += ((attaque && bas < 0.2 ? 1 : 0) - leveMoi) * (1 - Math.exp(-dt * 6))
        for (const v of [...vols]) {
          v.t = Math.min(1, v.t + dt / v.T)
          v.mesh.position.set(mix(v.from.x, v.to.x, v.t), mix(v.from.y, v.to.y, v.t) + v.arc * 4 * v.t * (1 - v.t), mix(v.from.z, v.to.z, v.t))
          v.mesh.rotation.x -= dt * 14
          v.mesh.rotation.y += dt * 9
          if (!calme) st.poussiere.spray(v.mesh.position, { count: 1, color: 0xf2e2b4, speed: 0.1, up: 0, size: 0.022, life: 0.32 })
          if (v.t >= 1) { vols.splice(vols.indexOf(v), 1); v.fin?.(v.mesh) }
        }
        if (!film) {
          if (etape === 'essai') essaie(input)
          else if (etape === 'reprend') reprends(dt, input)
          else if (etape === 'cueillette') cueillette(dt, input)
          else if (etape === 'regle') visage(dt, input)
          else if (etape === 'faucilles') mange(dt, input)
          if (etape === 'tomoe' || etape === 'jeu') { joue(dt, input); riposte(dt) }
          if (etape === 'jeu') {
            if (!fil && !attente) chrono += dt
            vit(dt)
            if ((tous.every((p) => p.touche) && !fil && !vols.length) || (chrono > 118 && !fil && !attente && !attaque && !vols.length)) rassemble()
          } else if (etape === 'tomoe' && u > 30 && !fil && !vols.length && !eux[M].touche) {
            const p = eux[M]
            // She stands up by herself and waits. Much later, the hand goes alone.
            if (p.etat === 'cache') { mur = p.i; leve(p, 900); dis([c.encore]) } else if (u > 58 && p.appele) { mur = p.i; lanceMoi() }
          }
          else if (etape === 'choix') choisit(dt, input)
          else if (etape === 'trois') troisTemps(dt, input)
          else if (etape === 'reste' && u > 2.4) {
            etape = 'nuit'
            voile.vers(1, 1.2)
            st.after(1.0, () => { st.place(-1210.3, -1085.2, vers({ x: -1210.3, z: -1085.2 }, { x: -1212, z: -1086 })); fini = true })
          }
        }
        bouge(dt)
        chemine(dt)
        tombe(dt)
        lum.update(dt, time)
        if (fini) {
          run.faits = { ...run.faits, 'chunin.col': (col.length ? col : ['tomoe']).join(' '), 'chunin.camp': run.camp || 'brique' }
          return { done: true }
        }
        const view = film ? film.view : cadre(dt)
        vue.visible = !film
        if (!film) { dernierOeil = view.from; tiens(dt, view) }
        voile.suit(view.from)
        return film ? st.cine(film) : { hold: true, view, text: texte, ...(c.buts[BUTS[etape]] && { goal: c.buts[BUTS[etape]] }) }
      },
      clear() {
        for (const a of Object.values(gens)) a.pose.carry = null
        for (const m of [...collees, ...vols.map((v) => v.mesh)]) m.removeFromParent()
        fruit.removeFromParent()
        fruit.traverse((o) => o.geometry?.dispose())
        essaim.clear()
        pierre.clear()
        lum.clear()
        cor.clear()
        bruit.clear?.()
        st.clear()
      },
    }
  },
}
