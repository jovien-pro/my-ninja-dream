import { Matrix4, Quaternion } from 'three'
import { V, PI, array, clamp, group, mix, sin } from '../../../geo.js'
import { monte, P, Y, C, de, vers, doux, PLACES, T, Q, W, YZ, I, M, R, H, G, K, L } from './arene.js'
import { surBanc } from '../modeles/stade.js'
import { main } from '../modeles/main.js'
import { bulle } from '../modeles/bulle.js'
import { carre, coquilles, monceaux } from '../modeles/coquilles.js'
import { mouchoir } from '../modeles/tricot.js'
import { chale } from '../modeles/larcins.js'
import { prets } from '../outils/gradins.js'
import { duelEnVue } from '../outils/ecran.js'
import { bulleVue } from '../outils/signes.js'
import { vivants } from '../modeles/tenue.js'
import { cris } from '../textes/chunin.js'
import { duree, objectif } from './salle.js'

// « Shinta dort ». He kneels by the post to tie his sandal, and sleeps: the first
// time in days. The rules do not let anybody move him, so Tomoe takes his turn,
// around him, and two hundred and sixty people hold their breath. The bubble at
// his nose is the gauge. Whoever wakes him sweeps the stands.
const c = cris.dort
const mots_ = c.gestes, BUTS = c.buts
const sur = (nom, x) => { const q = surBanc(nom, x); return { ...P(q.x, q.z, q.y), yaw: q.yaw } }
export const DORT = P(0.44, 0.05), CERCLE = 8.5
export const cercle = { x: C.x, z: C.z, radius: CERCLE, out: 'wall' }

// The noise of a duel, read from its tally at every picture. n goes from 0 to 1;
// at 1 he opens an eye. After three times he does not even bother.
//   loin()   metres between the hero and him
export const FIN = { lui: 0.34, moi: 0.2 }
// From how much health taken a blow is heard, and what breaking a guard costs.
export const BRUIT = { lourd: 7, franc: 2.2, rupture: 0.06 }
export function ecoute({ loin = () => 4, bruit, chut, eveil, pres } = {}) {
  let av = null, dit = 0, repit = 0
  const etat = { n: 0, reveils: 0, fort: 0, lui: 100 }
  const regle = (r) => {
    if (!r?.foes?.length) return undefined
    const lui = r.foes[0].hp ?? 100, moi = r.hp ?? 100, dt = av ? clamp(r.time - av.time, 0, 0.25) : 0
    repit = Math.max(0, repit - dt)
    dit = Math.max(0, dit - dt)
    etat.n = Math.max(0, etat.n - dt * (etat.n > 0.6 ? 0.07 : 0.06))
    if (av) {
      let v = 0
      const d = (k) => Math.max(0, (r[k] ?? 0) - (av[k] ?? 0)), donne = Math.max(0, av.lui - lui), recu = Math.max(0, av.moi - moi)
      // A light blow is cloth against cloth. A heavy one, a guard that breaks, a
      // body on the sand: that is noise. A parry is two hands that meet, softly.
      if (donne > 0.2) v += donne > BRUIT.lourd ? 0.36 : donne > BRUIT.franc ? 0.24 : 0.04
      if (recu > 0.2) v += recu > 7 ? 0.12 : 0.05
      v += BRUIT.rupture * d('breaks') + 0.2 * d('launched') + 0.32 * d('fallen')
      if (v > 0) {
        const p = loin(), k = p < 2.6 ? 1.5 : p > 5 ? 0.5 : 1
        v *= k
        if (k > 1 && v > 0.12) pres?.()
        etat.fort = v
        if (!repit) etat.n = Math.min(etat.reveils > 2 ? 0.92 : 1, etat.n + v)
        bruit?.(v)
      }
      if (etat.n > 0.42 && !dit) { dit = 5.5; chut?.(etat.n) }
      if (etat.n >= 1) {
        etat.reveils++
        etat.n = 0.32
        repit = 5
        dit = 6
        eveil?.(etat.reveils)
      }
    }
    etat.lui = lui
    av = { time: r.time, lui, moi, breaks: r.breaks ?? 0, launched: r.launched ?? 0, fallen: r.fallen ?? 0 }
    // Neither of them goes down for good: that would be the loudest of all.
    if (lui <= 100 * FIN.lui) return 'win'
    if (moi <= 100 * FIN.moi) return 'loss'
    return undefined
  }
  return Object.assign(etat, { regle })
}

export default {
  id: 'dort',
  name: 'Shinta dort',
  goal: 'Bats Tomoe sans réveiller Shinta.',
  start(ctx) {
    const st = monte(ctx, 'dort', { noms: ['Shinta', 'Ryôta', 'Sadao'], lampions: 0.45, au_centre: { x: DORT.x, z: DORT.z, w: 0.52, d: 0.46 } }), { run, foule, voile, gens, mets, range, marche, tourne, recit, plan, vue, tiens, roles } = st, oeil = objectif()
    const camp = st.fait('chunin.camp') ?? run.camp ?? 'brique', moi = camp === 'indigo' ? L : K, autre = moi === K ? L : K
    Object.assign(roles, { K: moi, A: autre })
    let etape = 'noir', u = 0, t = 0, film = null, texte = '', fini = false, resultat = null, refus = 0
    range(T, Q, W, YZ, I, M, R, H, G, autre)
    { const q = surBanc('nous', 0.15), p = P(q.x, q.z, q.y); mets(moi, { ...p, yaw: q.yaw }, q.yaw, 'siege').mood('joie') }
    st.place(P(-1.9, 1.7).x, P(-1.9, 1.7).z, 0, Y)
    foule.murmure(0.5)

    // -------------------------------------------------------------- He who sleeps
    const nez = bulle(st.root), signe = bulleVue(st.game.camera), ou = V()
    let eveille = 1, veutEveil = 1, pose_ = false
    const dormeur = (k) => (veutEveil = k)
    function sommeil(dt, n = 0) {
      eveille += (veutEveil - eveille) * (1 - Math.exp(-dt * (veutEveil > eveille ? 9 : 2.2)))
      const a = gens[H]
      if (a.attitude !== 'noeud') { nez.root.visible = false; return }
      // A frown first, then the head that rises by itself.
      a.pose.k = clamp(eveille + (n > 0.45 ? 0.16 * (n - 0.45) + 0.03 * sin(t * 17) * (n - 0.45) : 0))
      const rig = vivants.get(H)?.rig
      if (rig && nez.root.parent !== rig.skull) { rig.skull.add(nez.root); nez.root.position.set(0.012, 0.022, -0.124) }
      // He dreams: long breaths, then short ones. Nobody can count on him.
      const allure = etape !== 'ramasse' ? 1 : part < 3 ? 1 : part < 6 ? 0.72 : part < 9 ? 1.3 : 0.85
      if (nez.update(dt * allure, t, n, eveille < 0.25) && eveille < 0.25) foule.bruit.ronfle?.(0.5 - 0.35 * n)
    }
    const plop = () => { nez.eclate(); signe.eclate(t); st.bell(1180); st.after(0.05, () => st.bell(1570)) }

    // ------------------------------------------------------------------ The shots
    const MOI = P(-1.9, 1.7), ELLE = P(1.95, 1.35), juge = PLACES[W][0], yu = PLACES[YZ][0], tk = PLACES[T][0], ri = PLACES[Q][0], gi = PLACES[G][0], banc = PLACES[M][0], hi = PLACES[H][0], isa = PLACES[I][0]
    const B = {
      yorie: { from: de(juge, 2.7, 0.75, 1.5), from2: de(juge, 2.5, 0.7, 1.46), to: de(juge, 0, 0.05, 0.9), fov: 28 },
      pres: { from: de(juge, 1.6, -0.5, 1.32), to: de(juge, 0, 0, 0.98), fov: 29 },
      yuzu: { from: de(yu, 1.9, -0.5, 1.45), to: de(yu, 0, 0, 1.28), fov: 30 },
      deux: { from: P(0.5, 5.6, 1.5), from2: P(0.35, 5.3, 1.45), to: P(0.05, 0, 0.92), fov: 42 },
      tete: { from: P(1.05, 2.35, 1.12), from2: P(0.98, 2.05, 1.05), to: P(0.36, 0, 0.94), fov: 34 },
      elle: { from: P(0.55, 2.75, 1.45), from2: P(0.65, 2.65, 1.44), to: P(ELLE.x - C.x, ELLE.z - C.z, 1.34), fov: 30 },
      dela: { from: P(-3.1, 3.0, 1.62), from2: P(-2.95, 2.9, 1.6), to: P(1.4, 0.9, 1.05), fov: 36 },
      banc: { from: de(banc, 2.4, 0.5, 1.2), from2: de(banc, 2.2, 0.45, 1.2), to: de(banc, 0, 0, 1.0), fov: 32 },
      ginji: { from: de(gi, 2.1, -0.35, 1.15), to: de(gi, 0, 0, 1.02), fov: 30 },
      takeru: { from: de(tk, 2.0, 0.15, 1.3), from2: de(tk, 1.9, 0.1, 1.28), to: de(tk, 0, -0.12, 1.1), fov: 32 },
      rino: { from: de(ri, 1.9, -0.1, 1.28), to: de(ri, 0, 0.18, 1.1), fov: 34 },
      isao: { from: de(isa, 2.1, -0.4, 1.25), to: de(isa, 0, 0, 1.12), fov: 30 },
      gradins: { from: P(5.6, 6.6, 2.0), from2: P(4.6, 7.4, 1.8), to: P(-5, -6.5, 2.5), to2: P(-6, -5, 2.6), fov: 56 },
    }
    const joue = (plans, fin) => { etape = 'film'; texte = ''; return st.film(plans, fin) }
    const hero = (p, yaw) => { st.place(p.x, p.z, yaw, Y); st.after(0.01, () => st.masque(false)) }
    const couche = (k = 0) => { mets(H, DORT, PI, 'noeud', { k }); eveille = veutEveil = k }
    const dodo = () => { couche(0); mets(M, ELLE, vers(ELLE, MOI), null).mood('calme'); hero(MOI, vers(MOI, ELLE)) }

    function ouverture() {
      voile.vers(0, 1.3)
      sol = monceaux(st.root, st.mat, TAS, { y: Y })
      joue([
        plan(c.appel[0], { ...B.yorie, plus: 0.4, start: () => foule.murmure(0.22) }),
      ], bravo)
    }

    // ------------------------------------------------ Applause, and then not a sound
    // On the bench, between friends, clapping for somebody who runs in late. He
    // kneels to tie his sandal; the tying slows down; it stops. And the neighbour,
    // who has not seen it, already has his two hands wide apart.
    const AISE = sur('nous', 1.0), VOISIN = sur('nous', 0.15), OEIL_B = de(AISE, 0.1, 0, 1.2)
    // bat: our own two hands, 1 when they meet. ecart: his. coude_: our hand on his arm.
    let bat = 0, elan_ = 0, zoom = 0, cote = 0, ecart = 0, coude_ = 0, garde = 0, phase = '', somme = 0, rythme = 0
    const versP = (o, p, l = 1) => { const x = p.x - o.x, y = p.y - o.y, z = p.z - o.z, d = l / Math.hypot(x, y, z); return { x: o.x + x * d, y: o.y + y * d, z: o.z + z * d } }
    const entre = (a, b, k) => ({ x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), z: mix(a.z, b.z, k) })
    const monte_ = (v, veut, vif, dt) => v + (veut - v) * (1 - Math.exp(-dt * vif))
    function bravo() {
      etape = 'bravo'
      phase = 'joie'
      u = bat = elan_ = zoom = cote = ecart = coude_ = garde = somme = 0
      rythme = 0.3
      mets(moi, VOISIN, VOISIN.yaw, 'siege').mood('joie')
      // Hidden, and far enough from the lens not to blur what it looks at.
      st.place(P(-3, 1).x, P(-3, 1).z, AISE.yaw, Y)
      st.masque(true)
      oeil.coupe()
      droite.pose('tate')
      gauche.pose('tate')
      foule.regarde(DORT)
      foule.murmure(0.5)
      gens[H].mood('joie')
      recit.dis([c.appel[1]])
      const noue = () => {
        if (etape !== 'bravo' || somme) return
        somme = t
        mets(H, DORT, PI, 'noeud', { k: 1 })
        gens[H].pose.snap = false
        eveille = veutEveil = 1
        st.after(1.0, () => dormeur(0.45))
        st.after(1.9, () => dormeur(0.85))
        st.after(2.5, () => { dormeur(0); foule.murmure(0) })
      }
      marche(H, DORT, 3.1, () => { tourne(H, PI, 9); st.after(0.35, noue) })
      st.after(7, noue)
    }
    function applaudit(dt, input) {
      const s = somme ? t - somme : 0
      if (phase === 'joie') {
        // One's own hands, as fast as one likes.
        if (input.pressed && s < 3.1) { elan_ = 1; foule.bruit.claque?.(0.7) }
        rythme -= dt
        if (rythme <= 0 && s < 1.6) { rythme = 0.85; foule.bruit.bravos?.(0.55 - 0.2 * s) }
        if (s < 2.4 && u > 0.5) st.invite(st.touche(), mots_.bravo, elan_ > 0.3)
        texte = ''
        // He sleeps. Everybody has seen it, but one.
        if (s > 4.1) { phase = 'gare'; u = 0; st.bell(196) }
      } else if (phase === 'gare') {
        const tient = !!input.held && u > 0.35
        coude_ = clamp(coude_ + (tient ? dt * 5 : -dt * 4))
        if (coude_ < 0.9) ecart = clamp(ecart + (u < 0.55 ? dt * 2.4 : -dt * 0.62))
        else garde += dt
        if (u > 0.2) st.invite(st.touche(), mots_.retient, tient)
        if (garde > 0.25 && gens[moi].humeur_ !== 1) { gens[moi].humeur_ = 1; gens[moi].mood('doute'); tourne(moi, VOISIN.yaw + 0.8, 7); st.bell(330) }
        if (garde > 1.5) lache()
        else if (u > 0.8 && ecart <= 0.02) {
          foule.bruit.claque?.(1)
          foule.bruit.retient?.()
          foule.tous_vers(0.3, 3)
          dormeur(0.3)
          st.after(0.9, () => dormeur(0))
          phase = 'rate'
          u = 0
          gens[moi].mood('peur')
          recit.dis(c.bravo)
        }
      } else if (phase === 'rate') { if (u > 0.4 && !recit.parle) lache() } else if (phase === 'lache') ecart = clamp(ecart - dt * 2)
    }
    function lache() {
      phase = 'lache'
      foule.tous_vers(null)
      joue([
        plan(c.appel[2], { ...B.banc, plus: 0.7, start: () => { couche(0); foule.murmure(0); gens[moi].pose.reach = null; mets(moi, VOISIN, VOISIN.yaw, 'siege'); gens[moi].humeur_ = 0; st.masque(false) } }),
        plan(c.appel[3], { ...B.ginji, plus: 0.9, start: () => { gens[G].pose_('siege'); foule.chut({ ...gi, y: Y }, 0.5) } }),
      ], traverse)
    }
    const G_ = V(), D_ = V()
    function voitBravo(dt) {
      const s = somme ? t - somme : 0, h = gens[H].tenu ?? DORT
      zoom = monte_(zoom, s > 0.3 && phase === 'joie' ? 1 : 0, 2.2, dt)
      cote = monte_(cote, phase === 'joie' ? 0 : 1, 9, dt)
      const lui = de(VOISIN, 0.22, -0.02, 1.13), a = versP(OEIL_B, { x: h.x, y: Y + mix(0.62, 0.8, zoom), z: h.z }), b = versP(OEIL_B, lui), view = oeil.vers(dt, OEIL_B, versP(OEIL_B, entre(a, b, cote)), mix(mix(42, 13, doux(zoom)), 62, cote), 14)
      tiens(view, 46)
      // His hands: apart, then towards each other. The one we hold stays where it is.
      const p = gens[moi].pose, k = phase === 'joie' ? 0.35 + 0.35 * sin(t * 13) * clamp(1.4 - s) : ecart
      if (phase === 'joie' && s > 1.6) p.reach = null
      else {
        const g = de(VOISIN, 0.36, -0.045 - 0.3 * k, 1.06 + 0.1 * k), d = de(VOISIN, 0.36, 0.045 + 0.3 * k, 1.06 + 0.1 * k)
        p.reach = [{ hand: 0, point: st.root.localToWorld(G_.set(g.x, g.y, g.z)), w: 1, pole: [-0.6, -0.8, 0.2] }, { hand: 1, point: st.root.localToWorld(D_.set(d.x, d.y, d.z)), w: 1, pole: [0.6, -0.8, 0.2] }]
      }
      elan_ = Math.max(0, elan_ - dt * 5.2)
      bat = monte_(bat, elan_ > 0.35 ? 1 : 0, 26, dt)
      const bas = Math.max(cote, doux((s - 2.4) / 0.6))
      droite.root.visible = gauche.root.visible = bas < 0.98 || coude_ > 0
      vue.updateWorldMatrix(true, false)
      for (const [m, c_] of [[droite, 1], [gauche, -1]]) {
        m.root.position.set(c_ * mix(0.13, 0.024, bat), mix(-0.12, -0.34, bas) + 0.004 * sin(t * 1.8), -0.4)
        m.root.rotation.set(0.75, c_ * mix(0.42, 0.12, bat), -c_ * 1.42)
      }
      // One hand across, on the arm nearest to us.
      if (coude_ > 0) {
        const w = vivants.get(moi)?.rig?.limbs?.[0]?.wrist, e = doux(coude_)
        if (w) { vue.worldToLocal(w.getWorldPosition(q)); droite.root.position.set(mix(0.3, q.x - 0.02, e), mix(-0.42, q.y - 0.02, e), mix(-0.25, q.z + 0.085, e)); droite.root.rotation.set(0.35, -0.2, -0.5) }
      }
      droite.pose(coude_ > 0.8 ? 'prise' : 'tate')
      droite.update(dt, t)
      gauche.update(dt, t)
      vue.visible = true
      return view
    }

    // ------------------------------------------- To one's place, across the shells
    // The first time, noise is learnt with the feet: from the bench to the other
    // side of him, between the heaps of what two hundred people have eaten.
    const DEPART = P(5.3, 8.2), rang = (s, v) => ({ x: DEPART.x - 0.742 * s + 0.671 * v, z: DEPART.z - 0.671 * s - 0.742 * v })
    const TAS = [[2.1, 0], [2.0, 2.0], [2.2, -2.0], [2.3, -4.0], [4.0, 1.0], [4.1, -1.0], [3.9, -3.0], [4.0, 3.0], [5.9, 0.1], [5.8, 2.1], [6.0, -1.9], [5.9, -3.9], [7.8, 1.1], [7.9, -0.9], [2.0, 4.0], [4.1, -4.9], [5.9, 3.9], [7.9, 2.9]].map(([s, v], i) => ({ ...rang(s, v), r: 0.52 + 0.06 * (i % 3) }))
    // The way between them, for whoever plays by itself.
    const GUE = [rang(2.1, 1.0), rang(4.0, 0), rang(5.9, 1.1), rang(7.8, 0.1), MOI]
    const pas_ = { n: 0, repit: 0, crac: 0, chut: 0, dit: 0, gue: 0, avoue: false, air: 0, reveils: 0 }
    let sol = null
    function traverse() {
      etape = 'traverse'
      u = 0
      couche(0)
      mets(M, P(5.0, -8.6), vers(P(5.0, -8.6), ELLE), null).mood('calme')
      marche(M, ELLE, 1.35, () => tourne(M, vers(ELLE, MOI), 6))
      hero(DEPART, vers(DEPART, DORT))
      foule.penche(0.5)
      st.after(0.9, () => etape === 'traverse' && raconte(0))
    }
    // What is said on the way. Somebody who cuts in only delays it.
    let restes = c.dort
    function raconte(k) {
      restes = c.dort.slice(k)
      if (restes.length) recit.dis(restes, null, Object.fromEntries(restes.map((_, i) => [i, () => { restes = c.dort.slice(k + i + 1) }])))
    }
    const parle_ = (liste, fin) => recit.dis(liste, () => { fin?.(); if (etape === 'traverse') raconte(c.dort.length - restes.length) })
    function pas(dt) {
      const h = st.hero(), v = h.grounded === false ? 0 : h.speed ?? 0, d = loin(), pres = d < 3.2 ? 1.3 : d > 6.5 ? 0.75 : 1, dessous = sol.sous(h)
      const o = pas_
      o.n = Math.max(0, o.n - dt * 0.13)
      o.repit = Math.max(0, o.repit - dt)
      o.crac -= dt
      o.chut -= dt
      let bruit = v > 7 ? 0.42 * pres * dt : v > 3.4 && d < 4.2 ? 0.2 * dt : 0
      // A leap goes over the shells. It also comes down.
      if (h.grounded === false) o.air += dt
      else { if (o.air > 0.18) { bruit += (dessous ? 0.55 : 0.2) * pres; foule.bruit.sable?.(0.5); if (dessous) { o.crac = 0.25; foule.bruit.craque(0.9) } } o.air = 0 }
      if (dessous && v > 0.6 && o.crac <= 0) {
        o.crac = v > 7 ? 0.13 : 0.2
        bruit += (v > 7 ? 0.42 : 0.26) * pres
        foule.bruit.craque(clamp(0.35 + 0.05 * v))
        st.anneaux.ring({ x: h.x, y: h.y, z: h.z }, v > 7 ? 3.4 : 2.2, 0xffd9a0, 0.5)
        st.poussiere.spray({ x: h.x, y: h.y + 0.05, z: h.z }, { count: 5, color: 0x7a4526, speed: 1.3, up: 1.1, size: 0.035, life: 0.4, fall: 6 })
        if (!o.avoue) { o.avoue = true; st.after(0.7, () => etape === 'traverse' && parle_(c.coquilles)) }
      }
      if (!o.repit) o.n = Math.min(1, o.n + bruit)
      foule.regarde(h)
      foule.penche(clamp(0.35 + o.n * 0.6))
      if (o.n > 0.6 && o.chut <= 0) { o.chut = 3; foule.chut(DORT, 0.5 + 0.5 * o.n) }
      if (o.n >= 1) {
        o.n = 0.25
        o.reveils++
        o.repit = 3.2
        plop()
        dormeur(1)
        foule.bruit.retient?.()
        foule.tous_vers(0.4, 2.6)
        parle_(c.debout, () => { dormeur(0); foule.tous_vers(null) })
      }
      return o.n
    }
    function enPlace() {
      const dits = restes
      recit.tais()
      dormeur(0)
      foule.tous_vers(null)
      foule.penche(0.4)
      ramasse(dits)
    }

    // --------------------------------------------------------- On all fours, the four of us
    // Nobody can fight on that. The big heap is between the two of them; Takeru, who
    // ate them, and Rinô take the others. A handful at a time, under his snores.
    const LEUR = 12, tasM = { x: TAS[LEUR].x, z: TAS[LEUR].z }, OEIL_R = { x: tasM.x - 0.1, y: Y + 0.7, z: tasM.z + 1.7 }, LINGE = { x: tasM.x - 0.52, z: tasM.z + 0.1 }, GENOU = { x: tasM.x - 1.08, y: Y, z: tasM.z - 0.62 }
    const POIGNEES = 12
    let part = 0, prend = 0, prete = 0, bruitR = 0, dites = false, secours = 0, chutR = 0
    const champ = group(st.root), nappe = carre(champ, st.mat), dessus = array(POIGNEES, (i) => coquilles(champ, st.mat, [{ x: tasM.x, z: tasM.z, r: 0.34 }], { y: Y, n: 12, graine: 40 + i, haut: 0.12 })), dedans = array(POIGNEES, (i) => coquilles(champ, st.mat, [{ x: LINGE.x, z: LINGE.z, r: 0.15 }], { y: Y + 0.012, n: 7, graine: 60 + i, haut: 0.08 }))
    nappe.position.set(LINGE.x, Y, LINGE.z)
    nappe.rotation.y = 0.3
    champ.visible = false
    const cueille = main(vue, st.mat, { manche: 0x3b4f78, bord: 0xd9a441, bras: 1.15 }), pincee = coquilles(cueille.root, st.mat, [{ x: 0, z: -0.075, r: 0.045 }], { y: -0.05, n: 7, graine: 80, haut: 0.02 })
    // Who gathers what: the two who sit in the stands share the rest of the sand.
    const equipe = [[T, [16, 9, 14, 7, 4, 1, 0, 8]], [Q, [13, 10, 11, 6, 5, 2, 3, 15, 17]]]
    const encours = new Map()
    function aide_(id, liste, i = 0) {
      if (etape !== 'ramasse' || i >= liste.length) return
      const tas = TAS[liste[i]], loin_ = Math.hypot(tas.x - OEIL_R.x, tas.z - OEIL_R.z), ou_ = { x: tas.x + (0.64 * (tas.x - OEIL_R.x)) / loin_, y: Y, z: tas.z + (0.64 * (tas.z - OEIL_R.z)) / loin_ }
      marche(id, ou_, 2.5, () => {
        if (etape !== 'ramasse') return
        mets(id, ou_, vers(ou_, tas), 'accroupi').pose.snap = false
        encours.set(liste[i], 1)
        st.after(1.5, () => { if (etape === 'ramasse') gens[id].pose_(null); aide_(id, liste, i + 1) })
      })
    }
    function ramasse(dits) {
      etape = 'ramasse'
      u = part = prend = prete = bruitR = secours = chutR = 0
      dites = false
      couche(0)
      st.tricote(true)
      sol.met(LEUR, 0)
      champ.visible = true
      dessus.forEach((d) => (d.root.visible = true))
      dedans.forEach((d) => (d.root.visible = false))
      mets(M, GENOU, vers(GENOU, LINGE), 'accroupi').mood('ruse')
      mets(T, P(4.6, 0.2), 1, null).mood('peine')
      mets(Q, P(-2.9, 2.6), -1, null).mood('calme')
      equipe.forEach(([id, l]) => aide_(id, l))
      // Out of the way of the lens.
      st.place(P(0.2, 9.4).x, P(0.2, 9.4).z, 0, Y)
      st.masque(true)
      oeil.coupe()
      foule.regarde(DORT)
      foule.murmure(0)
      const suite = [c.ramasse, ...(pas_.avoue || dits.length ? [] : c.coquilles), ...dits, ...c.place]
      recit.dis(suite, () => { dites = true })
    }
    function gratte(dt, input) {
      prete = Math.max(0, prete - dt)
      chutR -= dt
      bruitR = Math.max(0, bruitR - dt * 0.09)
      for (const [i, k] of [...encours]) { const r = k - dt / 1.3; sol.met(i, r); r <= 0 ? encours.delete(i) : encours.set(i, r) }
      if (recit.parle && eveille < 0.4 && part >= POIGNEES) texte = ''
      // Nobody is stuck here: the others would finish it.
      secours = u > 9 && !part ? 1 : secours
      const ronfle = nez.gonfle > 0, demande = !!input.pressed || (secours && ronfle && !prete)
      if (part < POIGNEES && eveille < 0.35 && u > 1.2 && !prend) {
        if (ronfle || part > 3) st.invite(st.touche(), mots_.ramasse, !ronfle, true)
        if (demande && !prete) {
          prend = 0.001
          if (nez.gonfle > -0.3) foule.bruit.sable?.(0.12)
          else {
            foule.bruit.craque(1)
            bruitR += 0.4
            st.anneaux.ring({ x: tasM.x, y: Y, z: tasM.z }, 2.2, 0xffd9a0, 0.5)
            if (chutR <= 0) { chutR = 2.5; foule.chut(DORT, 0.6) }
          }
        }
      }
      if (prend) {
        const avant_ = prend
        prend += dt / 0.95
        if (avant_ < 0.42 && prend >= 0.42) dessus[part].root.visible = false
        if (avant_ < 0.82 && prend >= 0.82) { dedans[part].root.visible = true; part++; st.bell(392 + 16 * part) }
        if (prend >= 1) { prend = 0; prete = 0.12 }
      }
      if (bruitR >= 1) {
        bruitR = 0.3
        pas_.reveils++
        plop()
        dormeur(1)
        foule.bruit.retient?.()
        foule.tous_vers(0.4, 2.6)
        // The two who speak are the two who were speaking: what was left waits.
        const reste = recit.reste?.() ?? []
        recit.dis([...c.debout], () => { dormeur(0); foule.tous_vers(null); if (reste.length) recit.dis(reste, () => { dites = true }); else dites = true })
      }
      if (part >= POIGNEES && dites && eveille < 0.3) leve_()
      else if (u > 55) leve_()
    }
    function leve_() {
      recit.tais()
      dormeur(0)
      foule.tous_vers(null)
      joue([plan(null, { ...B.deux, seconds: 2.4, start: () => {
        range(T, Q)
        gens[M].pose.reach = null
        dodo()
        champ.visible = false
        sol.root.visible = false
        foule.murmure(0)
        foule.bruit.retient?.()
      } })], combat)
    }
    const m4 = new Matrix4(), quat = new Quaternion(), S_ = V(), E_ = V(), haut_ = V(0, 1, 0), RM = V()
    function voitRamasse(dt) {
      const k = prend, va = doux(k / 0.36), porte_ = doux((k - 0.46) / 0.32), rend = doux((k - 0.84) / 0.16)
      const view = oeil.vers(dt, { x: OEIL_R.x, y: OEIL_R.y - 0.03 * va * (1 - rend) + (st.calme ? 0 : 0.005 * sin(t * 1.6)), z: OEIL_R.z - 0.3 * va * (1 - rend) }, { x: tasM.x - 0.06, y: Y + 0.19, z: tasM.z - 0.3 }, 60, 8)
      tiens(view, 60)
      vue.visible = true
      cueille.root.visible = true
      // Rest, heap, linen, rest: in the space of the lens.
      vue.updateWorldMatrix(true, false)
      const la_ = (x, y, z) => vue.worldToLocal(st.root.localToWorld(S_.set(x, y, z))).clone(), repos = V(0.34, -0.3, -0.62), tas_ = la_(tasM.x + 0.03 * ((part % 3) - 1), Y + 0.1, tasM.z + 0.1), lin = la_(LINGE.x + 0.05, Y + 0.17, LINGE.z + 0.12)
      const p = repos.lerp(tas_, va).lerp(lin, porte_).lerp(V(0.34, -0.3, -0.62), rend)
      p.y += 0.07 * sin(PI * porte_) * (1 - rend)
      E_.set(0.3, -0.42, 0.25)
      cueille.root.quaternion.setFromRotationMatrix(m4.lookAt(E_, p, haut_))
      cueille.root.position.copy(p).add(q.copy(E_).sub(p).normalize().multiplyScalar(0.09))
      cueille.pose(k > 0.3 && k < 0.8 ? 'prise' : 'griffe')
      pincee.root.visible = k > 0.42 && k < 0.82
      cueille.update(dt, t)
      // She does the same, on the other side, at her own pace.
      const f = (t * 0.42) % 1, a = doux(f / 0.35) * (1 - doux((f - 0.5) / 0.35)), fini_ = part >= POIGNEES ? 0 : 1
      gens[M].pose.reach = [{ hand: 1, point: st.root.localToWorld(RM.set(mix(LINGE.x - 0.1, tasM.x - 0.12, a * fini_), Y + 0.14 + 0.08 * sin(PI * a), mix(LINGE.z - 0.08, tasM.z - 0.08, a * fini_))), w: 1, pole: [0.6, 0.2, 0.6] }]
      return view
    }

    // ------------------------------------------------------------------ The duel
    let oreille = null, silence = 0, suivant = 0, trop = 0, cri = false
    const tours = new Map(), libre = () => globalThis.document?.getElementById?.('fightLesson')?.hidden !== false
    const tour = (liste) => { const i = tours.get(liste) ?? Math.floor(Math.random() * liste.length); tours.set(liste, (i + 1) % liste.length); return liste[i] }
    // Whispers: one at a time, and only when the advice of the fight is gone.
    function souffle(lignes, force = false) {
      if (recit.parle || (!force && (silence > 0 || !libre()))) return false
      recit.dis(lignes)
      silence = 3.4
      return true
    }
    const loin = () => { const h = st.hero(); return Math.hypot(h.x - DORT.x, h.z - DORT.z) }
    function combat() {
      etape = 'duel'
      resultat = null
      u = 0
      suivant = 9
      dodo()
      // They stop when she puts her knitting down: she said so.
      st.tricote(true)
      if (sol) sol.root.visible = false
      st.after(1.1, () => etape === 'duel' && !resultat && !recit.parle && recit.dis([pas_.reveils ? c.deja : c.regle]))
      silence = 6
      mets(M, P(1.9, 3.4), vers(P(1.9, 3.4), P(-2.1, 3.4)), null)
      hero(P(-2.1, 3.4), vers(P(-2.1, 3.4), P(1.9, 3.4)))
      foule.penche(0)
      foule.murmure(0)
      oreille = ecoute({
        loin,
        bruit(v) {
          foule.bruit.sable?.(clamp(v * 3))
          if (v > 0.16) { trop = 1; foule.penche(0.8) }
        },
        chut(n) { foule.chut(DORT, n); souffle([tour(c.bruit)]) },
        pres() { souffle([tour(c.pres)]) },
        eveil(k) {
          plop()
          dormeur(1)
          foule.bruit.retient?.()
          // Two hundred people who have never made a noise in their lives.
          foule.tous_vers(0.4 * (k % 2 ? 1 : -1), 3)
          for (const id of [G, R, autre, I, moi, T, Q]) st.after(0.25 + 0.3 * Math.random(), () => gens[id].gesture('oui'))
          recit.tais()
          st.after(0.45, () => recit.dis(c.reveil[Math.min(2, k - 1)], () => { dormeur(0); foule.tous_vers(null) }))
          silence = 7
        },
      })
      if (!ctx.fight) { resultat = { won: true }; return }
      duelEnVue(true)
      ctx.fight('examens.tomoe', (won, d = {}) => { duelEnVue(false); st.tricote(false); resultat = { won, d } }, {
        hp: 100, terms: { ring: { ...cercle }, limit: 110, late: 'points', title: c.titre, verdict: oreille.regle },
      })
    }
    function regarde(dt) {
      silence -= dt
      suivant -= dt
      trop = Math.max(0, trop - dt * 1.5)
      foule.regarde(st.hero())
      foule.penche(Math.max(trop * 0.8, clamp((oreille?.n ?? 0) * 1.1 - 0.35)))
      // One friend is loud, once.
      if (!cri && u > 2.6 && !recit.parle && libre()) {
        cri = true
        gens[T].gesture('salut')
        st.after(1.0, () => foule.chut(tk, 0.9))
        recit.dis(c.takeru)
        silence = 4
      }
      if (cri && suivant <= 0 && souffle([tour(c.calme)])) suivant = 8.5
    }

    // ----------------------------------------------- After it: somebody must fall
    const HG = P(-2.6, 2.5, 1.56), TG = P(-2.6, 1.32)
    const droite = main(vue, st.mat, { manche: 0x3b4f78, bord: 0xd9a441, bras: 0.8 }), gauche = main(vue, st.mat, { gauche: true, manche: 0x3b4f78, bord: 0xd9a441, bras: 0.8 })
    let chute = 0, prise = 0, vChute = 0, avance = 0, attrape = null
    const q = V()
    function mains(dt, view) {
      tiens(view, 52)
      avance += ((prise ? 1 : 0) - avance) * (1 - Math.exp(-dt * 15))
      vue.updateWorldMatrix(true, false)
      for (const [m, s] of [[droite, 1], [gauche, -1]]) {
        const w = vivants.get(M)?.rig?.limbs?.[s > 0 ? 0 : 1]?.wrist
        // Hers come to ours: her left one to the right hand, and the other way round.
        if (w) vue.worldToLocal(w.getWorldPosition(q)); else q.set(0.15 * s, -0.16, -0.72)
        const x = mix(0.24 * s, q.x + 0.012 * s, avance), y = mix(-0.34, q.y + 0.035, avance), z = mix(-0.42, q.z + 0.125, avance)
        m.root.position.set(x, y, z)
        m.root.rotation.set(mix(0.5, 0.42, avance), s * mix(0.18, 0.36, avance), -s * mix(0.5, 0.7, avance))
        m.pose(attrape === 'tenue' ? 'prise' : 'tate')
        m.update(dt, t)
      }
    }
    function glisse() {
      etape = 'glisse'
      u = 0
      chute = vChute = prise = avance = 0
      attrape = null
      mets(M, TG, PI, 'bascule', { k: 0 }).mood('épuisé')
      st.place(HG.x, HG.z, 0, Y)
      st.masque(true)
      oeil.coupe()
      foule.regarde(TG)
      foule.murmure(0)
      st.after(0.5, () => { recit.dis([c.glisse]); foule.bruit.retient?.(); foule.bruit.sable?.(0.25) })
    }
    function rattrape(dt, input) {
      const a = gens[M], tient = !!input.held
      if (!attrape) {
        // She goes slowly at first. A whole second and a half is a long time.
        const k = clamp((u - 0.7) / 2.7)
        chute = k * k * (1.15 - 0.15 * k)
        prise = tient && u > 0.6 ? 1 : 0
        texte = 'Tends les mains avant qu’elle touche le sable.'
        if (u > 0.35) st.invite(st.touche(), 'maintenu : la rattraper', tient)
        if (prise && avance > 0.86) { attrape = 'tenue'; vChute = -0.4; st.bell(330); foule.penche(0.3); foule.bruit.soupir?.(); u = 0; texte = ''; recit.dis(c.tenue, () => { u = 0; etape = 'redresse' }) } else if (k >= 1) tombe()
      } else {
        // Held: she hangs there for a line or two, and weighs what she weighs.
        prise = 1
        const vise = etape === 'redresse' ? 0 : 0.6
        vChute += ((vise - chute) * 26 - vChute * 7.5) * dt
        chute = clamp(chute + vChute * dt)
      }
      a.pose.k = chute
    }
    function tombe() {
      attrape = 'tombee'
      recit.tais()
      mets(M, P(-2.6, 0.95), PI, 'parterre').mood('peine')
      st.poussiere.spray(P(-2.6, 1.0, 0.1), { count: 26, color: 0xd8c8a0, speed: 1.6, up: 0.9, size: 0.06, life: 0.7, fall: 4 })
      foule.bruit.sable?.(1)
      st.bell(82)
      foule.penche(1)
      hero(HG, 0)
      joue([
        plan(null, { from: P(-0.4, 3.6, 1.1), from2: P(-0.5, 3.5, 1.05), to: P(-2.3, 1.2, 0.7), fov: 40, seconds: 1.5 }),
        plan(c.tombee[0], { from: P(-1.5, 2.6, 0.85), from2: P(-1.6, 2.5, 0.84), to: P(-2.6, 0.95, 0.72), fov: 32, plus: 0.4 }),
        plan(c.tombee[1], { ...B.tete, plus: 0.5, start: () => { plop(); dormeur(1) } }),
        plan(c.tombee[2], { from: P(-1.5, 2.5, 0.84), to: P(-2.6, 0.95, 0.74), fov: 30, plus: 0.6, start: () => st.after(0.8, () => dormeur(0)) }),
      ], ovation)
    }
    // Beaten: it is the player who goes over, and she who does not let it make noise.
    function porte() {
      etape = 'porte'
      u = 0
      mets(M, P(-2.6, 1.62), PI, 'retient').mood('ruse')
      st.place(HG.x, HG.z, 0, Y)
      st.masque(true)
      oeil.coupe()
      foule.regarde(TG)
      foule.bruit.retient?.()
      st.after(0.9, () => recit.dis(c.portee, () => { etape = 'leve'; u = 0; gens[M].pose_(null).mood('joie') }, { 2: () => gens[M].pose_('chut') }))
    }

    // ---------------------------------------------------------------- Handkerchiefs
    const linge = [mouchoir(st.root, st.mat), mouchoir(st.root, st.mat, 0xf6d9c8), mouchoir(st.root, st.mat, 0xfff1c9)]
    linge.forEach((m) => st.root.remove(m))
    function ovation() {
      const won = !!resultat.won, reveil = oreille?.reveils > 0, battu = won || (oreille?.lui ?? 0) < 74, sage = !reveil && battu && !resultat.d?.left, muet = !reveil && !battu && !resultat.d?.left, n1 = (won ? c.note.gagne : c.note.perdu)[1], bal = c.balai, sil = c.silence, mu = c.muet
      run.faits = { ...run.faits, 'chunin.dort': won ? 'gagne' : 'perdu', 'chunin.silence': sage ? 'oui' : muet ? 'rien' : 'non' }
      dormeur(0)
      run.dort = won
      run.silence = sage
      suite_ = () => joue([
        plan(n1, { ...B.yorie, plus: 0.7, start: () => { hero(MOI, vers(MOI, ELLE)); gens[YZ].face?.(null); st.tricote(true); tourne(YZ, vers(PY, juge), 6) } }),
        // Whoever left the fight woke nobody up, and earned nothing either.
        ...(sage
          ? [plan(sil[0], { ...B.pres, plus: 0.4 }), plan(sil[1], { ...B.isao, plus: 0.7 })]
          : muet ? [plan(mu[0], { ...B.elle, from: P(0.62, 2.7, 1.45), plus: 0.4 }), plan(mu[1], { ...B.pres, plus: 0.6 })]
          : !reveil ? [] : [plan(bal[0], { ...B.pres, plus: 0.4 }), plan(bal[1], { ...B.deux, from: P(-0.2, 4.9, 1.4), from2: P(-0.1, 4.7, 1.38), plus: 0.4 }), plan(bal[2], { ...B.pres, plus: 0.8 })]),
        plan(null, { from: P(-0.2, 2.5, 0.92), from2: P(-0.08, 2.05, 0.9), to: P(0.46, 0, 0.92), fov: 32, seconds: 2.6, start: () => st.after(1.3, () => voile.vers(1, 0.8)) }),
      ], () => { etape = 'sort'; u = 0; voile.vers(1, 2) })
      salue(won)
    }
    // Nobody may clap. Rinô throws two handkerchiefs: one to Takeru, one to us. And
    // a stand that has not made a sound for two minutes answers, row after row.
    const PY = P(1.2, 0.52), OEIL_A = { x: MOI.x, y: Y + 1.5, z: MOI.z }, AMIS = { x: (tk.x + ri.x) / 2, y: tk.y + 0.62, z: (tk.z + ri.z) / 2 }
    let suite_ = null, salut = 0, sens = 1, vaT = 0, va_ = 0, vVa = 0, flotte = 0, vole = 0, montre_ = 0, tourneA = 0, nomme = false, coup_ = 0
    const tissu = group(vue), paquet = V()
    function salue(won) {
      etape = 'agite'
      phase = 'demande'
      tissu.visible = true
      u = salut = vaT = va_ = vVa = flotte = vole = montre_ = tourneA = 0
      sens = 1
      nomme = false
      mets(M, ELLE, vers(ELLE, MOI), null).mood('joie')
      st.place(MOI.x, MOI.z, vers(MOI, AMIS), Y)
      st.masque(true)
      oeil.coupe()
      foule.penche(0)
      foule.regarde(DORT)
      gens[T].mood('peine')
      droite.pose('tient')
      const [n0] = won ? c.note.gagne : c.note.perdu
      note_ = n0
      recit.dis(c.mouchoirs, () => { if (phase === 'demande') { phase = 'agite'; u = 0 } }, { 1: () => {
        gens[Q].gesture('donne')
        st.after(0.55, () => { vole = 0.001; linge[2].visible = true; st.root.add(linge[2]) })
        st.after(0.9, () => { gens[T].pose.carry = { object: linge[0], where: 'hand', at: [0, -0.09, -0.02] }; gens[T].mood('joie'); gens[T].gesture('salut') })
      } })
    }
    let note_ = null
    function agite(dt, input) {
      if (vole && vole < 1) {
        vole = Math.min(1, vole + dt / 0.85)
        if (vole >= 1) { foule.bruit.toile?.(0.3); st.bell(523); tissu.add(linge[2]); linge[2].position.set(0, 0, 0); linge[2].rotation.set(0, 0, 0); linge[2].scale.setScalar(0.72) }
      }
      if (vole >= 1) montre_ = Math.min(1, montre_ + dt * 3)
      const x = clamp(input.x || 0, -1, 1)
      coup_ -= dt
      if (phase === 'agite') {
        if (u > 0.25) st.invite(sens > 0 ? '▶' : '◀', mots_.agite, Math.sign(x) === sens && Math.abs(x) > 0.4)
        // One way, then the other. A button does as well.
        const seul = u > 7 && coup_ < -0.6
        if (((Math.abs(x) > 0.4 && Math.sign(x) === sens) || input.pressed || seul) && coup_ <= 0) {
          coup_ = 0.2
          vaT = sens
          sens = -sens
          salut = Math.min(1, salut + 1 / 11)
          foule.mouchoirs(2.6, clamp(0.12 + salut * 0.95))
          st.bell(330 + 30 * Math.round(salut * 11))
          const tous_ = [T, Q, M, R, G, autre, moi, I]
          for (let i = 0; i < 2; i++) { const id = tous_[Math.floor(Math.random() * Math.min(tous_.length, 2 + salut * 7))]; gens[id].gesture('salut') }
          if (salut > 0.2 && !gens[Q].pose.carry) gens[Q].pose.carry = { object: linge[1], where: 'hand', at: [0, -0.09, -0.02] }
        }
        if (salut >= 1) { phase = 'nom'; u = 0; foule.mouchoirs(9, 1); vient() }
      } else if (phase === 'nom') {
        // It goes on by itself, and the hand may go on with it.
        vaT = Math.abs(x) > 0.3 ? Math.sign(x) : Math.sin(t * 5) > 0 ? 0.6 : -0.6
        if (nomme && !recit.parle && u > 3.6) { phase = ''; recit.tais(); for (const l of [linge[2]]) l.visible = false; suite_() }
      }
      vVa += ((vaT - va_) * 190 - vVa * 17) * dt
      va_ += vVa * dt
      flotte = monte_(flotte, clamp(-vVa * 0.13, -1.25, 1.25), 11, dt)
    }
    // Yuzu brings what one brings to somebody who sleeps, and has a question.
    function vient() {
      mets(YZ, P(2.3, -1.6), PI, null).mood('calme')
      marche(YZ, PY, 1.5, () => tourne(YZ, vers(PY, DORT), 7))
      st.after(1.5, () => gens[YZ].gesture('donne'))
      st.after(2.0, () => { gens[H].pose.dos ??= chale(st.root, st.mat); st.bell(392); st.after(0.2, () => st.bell(523)); nomme = true; recit.dis([note_]) })
    }
    function voitAgite(dt) {
      tourneA = monte_(tourneA, phase === 'nom' || phase === '' ? 1 : 0, 2.6, dt)
      const large_ = doux(salut * 1.25), a = versP(OEIL_A, { x: mix(AMIS.x, AMIS.x - 3.4, large_), y: AMIS.y + 0.5 * large_, z: mix(AMIS.z, AMIS.z - 2.4, large_) }), b = versP(OEIL_A, { x: DORT.x + 0.2, y: Y + 0.86, z: DORT.z - 0.1 }), fov = mix(mix(15, 50, large_), 38, tourneA)
      const view = oeil.vers(dt, OEIL_A, versP(OEIL_A, entre(a, b, tourneA)), fov, 7)
      tiens(view, 50)
      vue.visible = montre_ > 0.01
      gauche.root.visible = cueille.root.visible = false
      droite.root.visible = true
      const k = doux(montre_), r = 0.36 * va_
      droite.root.position.set(mix(0.2, 0.27, tourneA) + mix(0.13, 0.05, tourneA) * va_, mix(-0.55, mix(-0.115, -0.17, tourneA), k) - 0.03 * va_ * va_, -0.52)
      droite.root.rotation.set(1.18, 0.25, -r - 0.12)
      droite.pose('tient')
      droite.update(dt, t)
      // The corner is between the thumb and two fingers; the rest follows late.
      droite.root.updateMatrix()
      tissu.position.set(-0.016, -0.03, -0.112).applyMatrix4(droite.root.matrix)
      tissu.rotation.set(-0.25 + 0.12 * sin(t * 6), 0.5 * sin(t * 3.1), flotte + 0.1 * sin(t * 9) * (1 - Math.min(1, Math.abs(flotte))))
      if (vole && vole < 1) {
        const m = { x: ri.x - 0.4, y: ri.y + 1.0, z: ri.z - 0.3 }, f = vue.localToWorld(paquet.set(0.2, -0.12, -0.52)), e = st.root.worldToLocal(f)
        linge[2].position.set(mix(m.x, e.x, vole), mix(m.y, e.y, vole) + 0.8 * sin(PI * vole) * (1 - 0.95 * vole), mix(m.z, e.z, vole))
        linge[2].rotation.set(vole * 9, vole * 5, 1.2)
        linge[2].scale.setScalar(mix(1, 0.72 * vue.scale.x, doux(vole)))
      }
      return view
    }

    st.etat = () => ({ etape, phase, part, r: +bruitR.toFixed(2), salut: +salut.toFixed(2), garde: +garde.toFixed(1), pas: +pas_.n.toFixed(2), n: oreille && +oreille.n.toFixed(2), reveils: oreille?.reveils, resultat, chute })
    st.aide = () => {
      if (film) return {}
      if (etape === 'glisse') return { act: u > 1.1, hold: true }
      if (etape === 'bravo') return phase === 'gare' ? { act: u > 0.6, hold: true } : { act: u % 0.5 > 0.3 }
      if (etape === 'ramasse') return { act: nez.gonfle > 0.2 && !prend && u % 0.4 > 0.2 }
      if (etape === 'agite') return { x: phase === 'agite' && coup_ < -0.05 ? sens : 0 }
      if (etape === 'traverse' && u > 0.6) {
        const h = st.hero(), but = GUE[pas_.gue]
        if (pas_.gue < GUE.length - 1 && Math.hypot(h.x - but.x, h.z - but.z) < 0.55) pas_.gue++
        return { go: GUE[pas_.gue], stop: 0.35, sprint: false }
      }
      return {}
    }
    let der = null, la = false
    return {
      update(dt, time, input) {
        film = st.update(dt, time, input)
        t += dt
        u += dt
        recit.update(dt)
        sommeil(dt, etape === 'film' ? 0 : etape === 'traverse' ? pas_.n : etape === 'ramasse' ? bruitR : etape === 'duel' ? oreille?.n ?? 0 : 0)
        vue.visible = false
        if (etape === 'noir') {
          // Closed once the duel is over: it is not fought twice.
          if ((prets() && u > 0.2) || u > 8) { if (run.tomoe) { voile.vers(0, 1.3); etape = 'duel'; resultat = { won: run.tomoe.won, d: { left: run.tomoe.left } }; oreille = { n: 0, ...run.tomoe }; dodo() } else ouverture() }
          voile.suit(B.yorie.from)
          return { hold: true, view: { from: B.yorie.from, to: B.yorie.to, fov: 28 }, text: '' }
        }
        if (fini) return { done: true }
        if (film) { voile.suit(film.view.from); return st.cine(film) }
        if (etape === 'traverse') {
          const n = pas(dt), h = st.hero()
          // There, and she has finished her sentence. Or the player has heard enough.
          la = Math.hypot(h.x - MOI.x, h.z - MOI.z) < 0.8 && u > 1 && eveille < 0.6
          if (la || u > 60) enPlace()
          else return { hold: false, target: { name: 'Ta place', x: MOI.x, z: MOI.z }, goal: 'Rejoins ta place sans réveiller Shinta.', meter: n, text: n > 0.6 ? 'Il va se réveiller.' : 'Les coquilles craquent. Courir fait du bruit.' }
          return { hold: true, view: { from: B.deux.from, to: B.deux.to, fov: B.deux.fov }, text: '' }
        }
        signe.cache()
        // It swells, one may; it shrinks, one waits. It has to be seen from here.
        nez.root.scale.setScalar(etape === 'ramasse' ? 1.7 : 1)
        if (etape === 'bravo' || etape === 'ramasse' || etape === 'agite') {
          if (etape === 'bravo') applaudit(dt, input); else if (etape === 'ramasse') gratte(dt, input); else agite(dt, input)
          // The last picture stays under the first shot that follows.
          if (etape === 'film') return { hold: true, view: der, text: '', goal: '' }
          cueille.root.visible = etape === 'ramasse'
          droite.root.visible = gauche.root.visible = etape !== 'ramasse'
          der = etape === 'bravo' ? voitBravo(dt) : etape === 'ramasse' ? voitRamasse(dt) : voitAgite(dt)
          voile.suit(der.from)
          return { hold: true, view: der, text: '', goal: etape === 'bravo' ? (phase === 'joie' ? BUTS.bravo : phase === 'gare' ? BUTS.retient : '') : etape === 'ramasse' ? BUTS.ramasse : phase === 'agite' ? BUTS.agite : '' }
        }
        cueille.root.visible = tissu.visible = false
        if (etape === 'duel') {
          if (!resultat) return { hold: true, text: '' }
          recit.tais()
          dormeur(0)
          foule.tous_vers(null)
          if (resultat.d?.refused) {
            // No room was found: ask once more, then let the story go on.
            if (++refus < 2) { combat(); return { hold: true, view: { from: B.deux.from, to: B.deux.to, fov: B.deux.fov }, text: '' } }
            resultat = { won: true }
          }
          run.tomoe = { won: !!resultat.won, left: !!resultat.d?.left, reveils: oreille?.reveils || 0, lui: oreille?.lui ?? 0 }
          resultat.won ? glisse() : porte()
        }
        let view = null
        if (etape === 'glisse' || etape === 'redresse') {
          rattrape(dt, input)
          if (etape === 'film') return { hold: true, view: der, text: '' }
          view = der = oeil.vers(dt, { x: HG.x + 0.1 * chute, y: HG.y - 0.12 * chute, z: HG.z - 0.34 * chute * avance }, { x: TG.x, y: Y + 1.3 - 0.86 * chute, z: TG.z - 0.3 * chute }, mix(52, 46, chute), 7)
          vue.visible = droite.root.visible = gauche.root.visible = true
          mains(dt, view)
          if (etape === 'redresse' && u > 1.1) { gens[M].pose_(null); ovation() }
        } else if (etape === 'porte' || etape === 'leve') {
          // Over backwards, and stopped half a metre above the sand.
          const bas = etape === 'porte' ? doux(u / 0.75) : 1 - doux(u / 1.1), b = bas * (1 + (st.calme ? 0 : 0.012 * sin(t * 2.1)))
          view = { from: P(-2.6, mix(2.5, 2.78, b), mix(1.56, 0.86, b)), to: P(-2.6, 1.62, mix(1.32, 1.5, b)), fov: 50 }
          texte = ''
          if (etape === 'leve' && u > 1.2) ovation()
        }
        if (etape === 'sort' && u > 0.6) fini = true
        view ??= { from: P(-0.08, 2.05, 0.9), to: P(0.46, 0, 0.92), fov: 32 }
        voile.suit(view.from)
        return { hold: true, view, text: etape === 'glisse' ? texte : '', goal: etape === 'glisse' ? 'Elle tombe.' : '' }
      },
      // The world waits during a duel. Those who hold their breath do not.
      watch(dt, time) {
        st.update(dt, time, {})
        t += dt
        u += dt
        recit.update(dt)
        sommeil(dt, oreille?.n ?? 0)
        const tete = vivants.get(H)?.rig?.skull
        if (etape === 'duel' && !resultat && tete) signe.montre(tete.getWorldPosition(ou), oreille.n, nez.souffle, t); else signe.cache()
        regarde(dt)
      },
      clear() {
        duelEnVue(false)
        for (const a of Object.values(gens)) { a.pose.carry = a.pose.dos = a.pose.reach = null }
        for (const m of linge) { m.removeFromParent(); m.traverse((o) => o.geometry?.dispose()) }
        nez.clear()
        signe.clear()
        sol?.dispose()
        for (const d of [...dessus, ...dedans, pincee]) d.dispose()
        nappe.traverse((o) => o.geometry?.dispose())
        champ.removeFromParent()
        cueille.dispose?.()
        droite.dispose?.()
        gauche.dispose?.()
        st.clear()
      },
    }
  },
}
