import './ici.js'
import { PI, V, clamp, mix, group } from '../../../geo.js'
import { Group } from 'three'
import { monte, P, Y, C, de, vers, T, I } from './lieu.js'
import { bande } from './bande.js'
import { main } from '../modeles/main.js'
import { morceau, sac } from '../modeles/sucre.js'
import { souliers, couverture, etale, pliee } from '../modeles/coucher.js'
import { duree } from '../chunin/salle.js'
import { cris } from '../textes/jonin.js'

// « Huit sont partis. » The barrier, the lamp, the list. One hand on each head,
// one number each, and the count stops at seven. Everybody sees why, except you:
// she has been asleep on your back since the river, and her two small sleeves
// have been at the bottom of the picture all along.
const c = cris.huit, { sin, cos, min, max, exp, abs, hypot, atan2 } = Math
const NOTES = [392, 440, 494, 587, 494, 440, 523, 370]
const MOI = { x: 0, z: 45.1 }, OEIL = 1.5, DEVANT = 44.24
const VOIE = [-0.42, 0, 0.42]
// Where they wait in the street, where they stand once they are in.
const RUE = [[-0.7, 42.7, 'hanches'], [-1.5, 42.2, 'parterre'], [0.55, 42.3, null], [1.25, 42.6, 'accroupi'], [1.9, 41.6, null], [-0.35, 41.5, null], [0.95, 41.2, 'parterre']]
const DEDANS = [[-0.55, 46.95], [-1.3, 47.1], [0.15, 47.1], [0.85, 46.9], [1.5, 47.2], [-0.2, 46.75], [0.5, 47.45]]
// Against the bench, one next to the other, and which way the head falls.
const ASSIS = { 6: [-2.92, 1], 5: [-3.27, 0.8], 3: [-3.63, 1], 2: [-3.99, -0.6], 1: [-4.36, 1], 7: [-4.68, 1], 0: [-5.0, -1], 4: [-5.44, 1] }
const SEUIL = 45.72, TAK = { x: -5.86, z: 45.7 }
// Where I walk from, behind seven backs, and where the shoes will dry.
const DEPART = 30.2, PLACES = Array.from({ length: 8 }, (_, n) => -3.24 - n * 0.345)

export default {
  id: 'huit',
  name: 'Huit sont partis',
  goal: c.but,
  start(ctx) {
    const st = monte(ctx, 'huit', { heure: 2, depart: { x: MOI.x, z: MOI.z, yaw: 0 } }), { run, gens, mets, marche, tourne, face, plan, recit, voile, game } = st
    run.parle = 1
    const troupe = bande(st, { ou: Array.from({ length: 8 }, (_, i) => ({ x: 0.1 * sin(i * 2), z: 33 - i * 0.85, yaw: PI })) }), { tous, cpt } = troupe, koma = tous[7]
    const retour = !!st.fait('liens.takeru.retour'), cote = retour ? 'retour' : 'oubli'
    let etape = 'noir', u = 0, t = 0, but = c.but, vue = null, fini = false, rang = 0, scene = 0, cap = 0, tang = -0.58, mx = 0, geste = null, portee = true, neuf = false, choix = 0, donne = null, barre = 0, barreBut = 0, suit = null
    let moi = DEPART, allure = 0, foule = 0, lasse = 0, pret = false, lache = false, leveK = 0, poseK = 0, front = 0, mains_ = 0, oeil = null
    troupe.sans(true)
    const paume = main(st.vue, st.mat, { bras: 1.35, ample: 0.62 }), S = V()
    paume.root.visible = false
    // Hers, joined under my chin. One has to look down to know.
    const cou = group(st.root), menottes = [0, 1].map((k) => { const m = main(cou, st.mat, { gauche: !k, peau: 0xe9b48e, manche: 0xe58aa0, bord: 0x7a3048, bande: null, taille: 0.6, bras: 0.42, ample: 0.92 }), s = k ? 1 : -1; m.s = s; m.bas = -0.442 - 0.016 * k; m.loin = -0.25 - 0.012 * k; m.pose('prise'); m.root.position.set(0.035 * s, -0.442 - 0.016 * k, -0.25 - 0.012 * k); m.root.rotation.set(-0.75, 0.62 * s, 0.5 * s, 'YXZ'); return m })
    cou.visible = false
    const nappe = couverture(st.lieu, st.mat, { corps: Object.values(ASSIS).map(([x]) => x) }), drap = etale(nappe)
    // One group for each pair, so that a hand can carry it; its own x is in the shoes.
    const paires = PLACES.map((x, i) => { const [g, eau] = ['cuir', 'eau'].map((quoi) => { const o = souliers(st.lieu, st.mat, PLACES.map(() => 0), { seule: i, quoi }); o.visible = false; o.position.set(x, 0, SEUIL - 1.36); return o }); return { g, eau, x, t: -1 } })
    nappe.position.set(0, 0, SEUIL - 0.1)
    const paquet = pliee(st.root, st.mat)
    nappe.visible = paquet.visible = false
    const dernier = morceau(group(st.root), st.mat), poche = group(st.root)
    dernier.parent.visible = false
    const besace = sac(poche, st.mat)
    besace.scale.set(0.8, 0.42, 0.8)
    poche.visible = false
    koma.a.show?.(false)
    mets(I, P(2.9, 47.3), PI / 2 - 0.4, null).mood('calme')
    mets(T, P(0.2, 25.6), PI, null).mood('calme')
    st.eclaire(T, 7)

    // One voice after the other, and a line that comes too late is not said.
    const attente = []
    let occupe = 0
    const dit = new Set()
    const dis = (cle, l, tard = 5) => { if (!l || dit.has(cle)) return; dit.add(cle); attente.push({ l: Array.isArray(l[0]) ? l : [l], fin: t + tard }) }
    const taire = () => { recit.tais(); attente.length = 0; occupe = 0 }
    function parle() {
      if (recit.parle) { occupe = max(occupe, t + 0.3); return }
      if (t < occupe) return
      while (attente.length) {
        const { l: [l, ...reste], fin } = attente.shift()
        if (fin < t) continue
        if (reste.length) attente.unshift({ l: reste, fin: t + 20 })
        st.say(l[0], st.dire(l[1]), { urgent: true })
        if (l[2]) gens[l[0]]?.mood(l[2])
        occupe = t + 0.25 + duree(l[1])
        return
      }
    }
    const calme = () => !recit.parle && !attente.length && t >= occupe
    const joue = (plans, fin) => { etape = 'film'; u = 0; paume.root.visible = false; return st.film(plans, fin) }
    const loc = (i) => tous[i].a.p

    // ---------------------------------------------------------------- They come home
    function ouverture() {
      voile.vers(0, 1.4)
      const is = { ...P(3.0, 47.1), yaw: 0.35 }
      for (let i = 0; i < 7; i++) troupe.mets(i, P(0.24 * sin(i * 2.1), 33.4 - i * 0.84), PI)
      joue([
        // He is not waiting for anybody. He is checking the lamp.
        plan(null, { from: P(1.5, 45.2, 1.3), from2: P(1.7, 45.35, 1.3), to: { x: is.x, y: is.y + 1.25, z: is.z }, fov: 40, seconds: 3, start: () => { mets(I, is, is.yaw, 'scrute').mood('peur') } }),
        plan(null, { from: P(1.7, 41.4, 0.3), from2: P(1.7, 41.8, 0.3), to: P(-0.1, 34.4, 0.5), to2: P(0, 36.4, 0.5), fov: 38, seconds: 2.4, start: () => {
          for (let i = 0; i < 7; i++) marche(tous[i].id, [P(RUE[i][0] * 0.4, 40.2 - i * 0.1), P(RUE[i][0], RUE[i][1])], 1.5 - 0.02 * i, () => pose1(i))
          mets(T, P(0.7, 26.6), PI, null)
          marche(T, P(0.7, 36.6), 0.95)
        } }),
      ], rentre)
    }
    // The last metres, behind seven backs. Nobody has told me why my legs are so heavy.
    function rentre() {
      etape = 'rentre'
      u = 0
      but = c.but0
      cap = PI
      tang = -0.2
      cpt.montre()
      cpt.tous('loin')
      for (let n = 0; n < 7; n++) st.after(0.15 + 0.4 * n, () => { cpt.crie(n); cpt.etat(n, 'loin') })
      mets(I, P(-3.3, 45.15), vers(P(-3.3, 45.15), P(0, 36)), 'hanches').mood('calme')
      st.after(2.6, () => recit.dis(c.ouvre, null, {
        4: () => gens[I].pose_('bras'),
        5: () => { pret = true; mets(I, P(-3.55, 45.4), -PI / 2, 'retient').mood('calme'); barreBut = 0.2; st.bell(147) },
      }))
    }
    // Each of them where fatigue put them down.
    const las = new Set()
    function pose1(i) {
      if (las.has(i)) return
      las.add(i)
      const [x, z, a] = RUE[i], p = P(x, z)
      troupe.mets(i, p, vers(p, P(MOI.x, MOI.z)), a).mood(i === 4 ? 'joie' : 'épuisé')
    }
    function compte_() {
      for (let i = 0; i < 7; i++) pose1(i)
      etape = 'compte'
      u = 0
      but = c.but
      paume.root.visible = true
      koma.a.show?.(true)
      // Azu does not wait for the end of the speech: somebody has to be first.
      vient(0, 1, 1.2)
    }

    // ----------------------------------------------------------------- One hand, one head
    // On its way to you, under your hand, or on its way in.
    const etat = tous.map(() => null)
    function vient(i, voie, vite = 1.7) {
      etat[i] = { voie, e: 'vient', t: 0 }
      const x = MOI.x + VOIE[voie]
      marche(tous[i].id, [P(mix(loc(i).x - C.x, x, 0.5), 43.4), P(x, DEVANT + (i === 0 ? -0.05 : 0))], vite, () => { etat[i].e = 'la'; etat[i].t = 0; tourne(tous[i].id, PI); tous[i].a.pose_('offre', { k: 0.12 }) })
    }
    function entre(i) {
      const s = etat[i].voie === 0 || (etat[i].voie === 1 && i % 2) ? -1 : 1, [x, z] = DEDANS[i]
      etat[i].e = 'entre'
      cpt.etat(i, 'la')
      st.after(0.75, () => marche(tous[i].id, [P(s * 0.82, 44.75), P(s * 0.86, 45.9), P(x, z)], 1.9, () => { etat[i].e = 'dedans'; tourne(tous[i].id, 0); tous[i].a.pose_(null) }))
    }
    // The hand goes down on whoever is under it.
    function pose_() {
      if (geste) return
      const qui = etat.findIndex((e, i) => e && ['la', 'danse'].includes(e.e) && abs(loc(i).x - C.x - MOI.x - mx) < 0.27 && abs(loc(i).z - C.z - DEVANT) < 0.5)
      geste = { t: 0, qui, fait: false }
      if (qui < 0) { st.bell(196); const p = etat[4]; if (p && p.e === 'danse') dis('rate', c.rate, 1.5) }
    }
    function touche(i) {
      const b = tous[i]
      b.creux = 1
      if (i === 1) { st.bell(1318); st.after(0.03, () => st.bell(1760)); st.after(0.09, () => st.bell(1318)) }
      if (i === rang && !(i === 4 && etat[4].double)) {
        cpt.crie(i)
        b.a.mood(i === 4 ? 'ruse' : 'calme')
        entre(i)
        rang++
        suite(i)
      } else if (i === 4) {
        // Already counted, and delighted.
        cpt.crie(4)
        run.doubles = (run.doubles || 0) + 1
        b.a.mood('joie')
        dis('encore', c.encore)
        entre(4)
      } else {
        // Three before four: she holds on to it.
        st.bell(175)
        dis('ordre', c.ordre, 3)
      }
    }
    function suite(i) {
      const l = { 0: c.un, 1: c.deux, 2: c.trois, 3: c.quatre, 4: c.cinq, 6: c.sept }[i]
      if (l) dis('n' + i, l, i ? 5 : 14)
      if (i === 1) st.after(1.3, () => { vient(3, 0); vient(2, 2) })
      if (i === 2) st.after(2.2, () => dis('lourd', c.lourd))
      if (i === 3) st.after(1.5, () => { etat[4] = { voie: 1, e: 'danse', t: 0 }; scene = 0; tous[4].a.pose_(null) })
      if (i === 4) st.after(1.2, six)
      // Five comes back for more: nobody ever told him that it was over.
      if (i === 5) st.after(0.4, () => { vient(6, 0); marche(tous[4].id, [P(0.9, 45.9), P(0.9, 44.7), P(0.9, 43.8), P(VOIE[2], DEVANT)], 3, () => { etat[4] = { voie: 2, e: 'la', t: 0, double: true }; tourne(tous[4].id, PI); tous[4].a.pose_('offre', { k: 0.12 }) }) })
      if (i === 6) st.after(1.7, manque)
    }
    // She does not wait for the hand: she comes, takes it, and puts it where it goes.
    function six() {
      etat[5] = { voie: 1, e: 'seule', t: 0 }
      marche(tous[5].id, [P(0, 43.4), P(MOI.x, DEVANT + 0.05)], 1.1, () => { etat[5].e = 'prend'; etat[5].t = 0; tourne(tous[5].id, PI); tous[5].a.pose_('offre', { k: 0 }) })
    }
    // Five has never stood still in his life. He crosses, hops, and laughs.
    function danse(dt) {
      const e = etat[4]
      if (e?.e !== 'danse') return
      e.t += dt
      const w = max(0.75, 1.9 - 0.16 * e.t), x = MOI.x + 0.42 * sin(e.t * w), z = DEVANT - 0.9 * exp(-e.t * 1.6), v = 0.42 * w * cos(e.t * w), saut = 0.12 * abs(sin(e.t * w * 2.5))
      st.marches.delete(tous[4].id)
      tous[4].a.tenu = { ...P(x, z, saut), yaw: PI + 0.5 * clamp(-v * 2, -1, 1), speed: abs(v) * 2.2 }
    }

    // --------------------------------------------------------------------- Seven
    function manque() {
      if (etat[4]?.double && etat[4].e === 'la') { entre(4) }
      etape = 'manque'
      u = 0
      but = c.but1
      scene = 0
      cap = 0
      cpt.etat(7, 'trou')
      marche(T, P(0.55, 42.2), 1.5, () => tourne(T, PI))
      dis('manque', c.manque, 9)
      st.after(2.6, () => { for (let i = 0; i < 7; i++) { st.marches.delete(tous[i].id); const [x, z] = DEDANS[i], p = P(x, z); troupe.mets(i, p, vers(p, P(MOI.x, MOI.z)), i === 3 ? 'chut' : 'offre', { k: 0 }).mood('joie'); tous[i].a.pose.reach = null } })
      st.after(1.2, () => gens[I].mood('peur'))
    }
    function trouve() {
      taire()
      st.place(P(0, 0).x, P(0, 44.35).z, PI, Y)
      cpt.crie(7)
      cpt.etat(7, 'la')
      etape = 'film'
      st.masque(false)
      // A step back, on the street side of the bar: nothing crosses that shot.
      const h = P(0, 44.35), tete = { x: h.x, y: h.y + 1.36, z: h.z }
      joue([
        plan(c.huit, { from: P(0.62, 45.6, 1.56), from2: P(1.2, 45.05, 1.54), to: { ...tete, x: h.x + 0.08, y: h.y + 1.47 }, to2: { ...tete, x: h.x + 0.14, y: h.y + 1.42, z: h.z - 0.12 }, fov: 34, seconds: 3.4 }),
        plan(c.trouve[0], { from: P(0.55, 45.2, 1.3), from2: P(0.45, 45.3, 1.28), to: P(-0.5, 46.95, 1.0), fov: 40, start: () => { tous[0].a.pose_('hanches'); tous[4].a.pose_(null) } }),
        plan(c.trouve[1], { from: P(0.78, 45.5, 1.52), from2: P(0.84, 45.42, 1.52), to: { ...tete, x: h.x + 0.08, y: h.y + 1.47 }, fov: 31, plus: 0.6 }),
      ], () => ferme())
    }

    // ---------------------------------------------------------------------- And nine
    function ferme() {
      st.masque(true)
      etape = 'leve'
      u = 0
      but = c.but2
      cap = 0.9
      tang = -0.1
      barre = barreBut = 0.2
      lache = false
      leveK = 0
      oeil = null
      paume.root.visible = false
      for (let i = 0; i < 7; i++) face(tous[i].id, P(-0.2, 44))
      mets(T, P(0.45, 41.6), PI, null).mood('calme')
      st.eclaire(T, 7)
      marche(T, P(0.3, 44.7), 1.25)
      mets(I, P(-3.55, 45.4), -PI / 2 + 0.6, 'retient').mood('calme')
      for (const [n, f] of [392, 494, 587, 784].entries()) st.after(0.3 + n * 0.12, () => st.bell(f))
      // He looks for his lead with both hands, and forgets what they were holding.
      recit.dis(c.trouve.slice(2), null, { 1: () => {
        lache = true
        barreBut = 0
        mets(I, P(-3.7, 45.0), PI / 2 + 1.2, 'scrute').mood('peine')
        st.after(0.55, () => { st.bell(110); gens[T].mood('doute'); st.poussiere.spray(P(0.4, 45.8, 1.06), { count: 10, color: 0xe9dcc0, speed: 1.2, up: 0.5, size: 0.03, life: 0.5, fall: 3 }) })
      } })
    }
    function ouverte() {
      etape = 'ferme'
      u = 0
      barreBut = 1.2
      st.bell(587)
      st.after(0.12, () => st.bell(880))
      gens[T].mood('joie')
      st.after(0.9, () => { if (etape === 'ferme' && !neuf) marche(T, [P(0.2, 45.4), P(-0.35, 45.9), P(-0.75, 47.3)], 0.78) })
    }
    function neuvieme(a) {
      if (neuf) return
      neuf = true
      const p = gens[T].p
      cpt.neuf({ x: p.x, y: p.y + 1.7, z: p.z })
      st.after(0.05, () => st.bell(196))
      run.neuf = a ? 1 : 0
      st.after(1.1, () => {
        st.marches.delete(T)
        face(T, P(0.95, 46.7), 6)
        dis('entendu', c.entendu, 9)
      })
      u = 0
    }

    // ------------------------------------------------------------------------ The bench
    // She goes down first, and does not want to let go.
    function couche() {
      taire()
      etape = 'fondu'
      voile.vers(1, 0.3)
      st.after(0.4, () => {
        paume.root.visible = false
        cpt.montre(false)
        for (const [i, [x, k]] of Object.entries(ASSIS)) if (+i < 7) troupe.mets(+i, P(x, SEUIL), 0, +i === 4 ? 'adosse' : 'endormi', { k }).mood(+i === 4 ? 'doute' : 'calme')
        mets(T, P(TAK.x, TAK.z), 0, 'adosse').mood('épuisé')
        st.eclaire(null)
        // He comes with something folded over both hands, and does not look at it.
        mets(I, P(-4.15, 39.6), PI, null).mood('calme')
        paquet.visible = true
        marche(I, P(-4.5, 42.95), 1.15)
        st.after(0.9, () => recit.dis([c.couche[0]]))
        etape = 'pose'
        u = 0
        poseK = 0
        but = c.butPose
        cap = 0
        tang = -0.45
        oeil = null
        voile.vers(0, 0.5)
      })
    }
    function posee() {
      portee = cou.visible = false
      koma.a.pose.reach = null
      troupe.mets(7, P(ASSIS[7][0], SEUIL), 0, 'endormi', { k: ASSIS[7][1] }).mood('calme')
      st.bell(NOTES[7])
      etape = 'volte'
      u = 0
    }
    function nappe_() {
      etape = 'nappe'
      u = 0
      but = c.butNappe
      front = drap.x1 - 0.25
      nappe.visible = true
      paume.root.visible = true
      paquet.visible = false
      gens[I].pose.reach = null
      mets(I, P(-2.0, 44.6), vers(P(-2.0, 44.6), P(-4.05, 43.55)), 'bras').mood('calme')
    }
    const couverts = new Set()
    function couvre() {
      for (const [i, [x]] of Object.entries(ASSIS)) if (!couverts.has(i) && front < x - 0.12) {
        couverts.add(i)
        st.bell(NOTES[+i] / 2)
        tous[+i].a.mood(+i === 4 ? 'doute' : 'calme')
      }
      if (front < -4.45 && !dit.has('eau')) { dit.add('eau'); recit.dis(c.couche.slice(1, 3)) }
    }
    function peur() {
      const tk = P(TAK.x, TAK.z)
      drap.tire(drap.x0 - 1)
      tous[4].a.pose_('endormi', { k: 1 })
      joue([plan(c.couche[3], { from: P(-5.5, 44.3, 0.8), from2: P(-5.55, 44.45, 0.8), to: { ...tk, y: Y + 0.8 }, fov: 32, plus: 0.9 })], () => {
        etape = 'paires'
        u = 0
        mains_ = 0
        but = c.butPaires
        cap = PI
        tang = -0.6
        oeil = null
        paume.root.visible = true
      })
    }
    // Two by two. The last one is alone, and there is no note for that.
    function range() {
      const p = paires[mains_]
      if (!p || (mains_ && paires[mains_ - 1].t < 0.42)) return
      mains_++
      p.t = 0
      p.g.visible = true
      st.after(0.3, () => {
        const i = mains_ - 1
        if (i < 7) { st.bell(NOTES[i]); st.after(0.09, () => st.bell(NOTES[i] * 1.5)) } else { st.bell(147); gens[I].pose_('scrute').mood('peine'); gens[T].mood('peine') }
        st.poussiere.spray({ ...P(p.x, SEUIL - 1.36, 0.03) }, { count: 5, color: 0x9fb4c8, speed: 0.7, up: 0.7, size: 0.02, life: 0.35, fall: 5 })
      })
    }
    function reste() { etape = 'sucre'; u = scene = 0; cap = PI; tang = -0.4; but = c.but3; choix = 0; oeil = null; gens[I].pose_('bras'); face(I, P(-4.05, 43.55)); dernier.parent.visible = true }
    const CIBLES = [['isao', -2.2, 44.7, 1.35], ['koma', ASSIS[7][0], SEUIL, 0.5], ['takeru', TAK.x, TAK.z, 0.85]]
    function offre(qui) {
      if (donne) return
      donne = qui
      dernier.parent.visible = false
      run.faits = { ...run.faits, 'jonin.sucre': qui }
      st.bell(784)
      st.after(0.12, () => st.bell(1047))
      dernier.parent.visible = false
      const l = c.sucre[qui], tk = P(TAK.x, TAK.z), ko = P(ASSIS[7][0], SEUIL), is = P(-2.2, 44.7)
      const a = {
        isao: [{ from: P(-3.4, 43.4, 1.4), from2: P(-3.3, 43.5, 1.4), to: { ...is, y: Y + 1.36 }, fov: 32, start: () => { gens[I].pose_('tient'); const g = dernier.parent, w = gens[I].yaw; g.visible = true; g.position.set(is.x - 0.25 * sin(w), Y + 1.2, is.z - 0.25 * cos(w)); g.rotation.set(0, w + 0.4, 0) } }, { from: P(-3.0, 43.3, 1.42), to: { ...is, y: Y + 1.4 }, fov: 27, plus: 0.6 }],
        koma: [{ from: { x: ko.x + 0.2, y: Y + 0.75, z: ko.z - 1.25 }, from2: { x: ko.x + 0.15, y: Y + 0.7, z: ko.z - 1.1 }, to: { ...ko, y: Y + 0.46 }, fov: 32, plus: 1.0 }, { from: { x: ko.x - 0.1, y: Y + 0.8, z: ko.z - 1.3 }, to: { x: ko.x - 0.26, y: Y + 0.6, z: ko.z }, fov: 34, plus: 0.5 }],
        takeru: [{ from: P(-5.0, 44.1, 0.86), from2: P(-5.1, 44.2, 0.86), to: { ...tk, y: Y + 0.7 }, fov: 32 }, { from: P(-6.5, 44.35, 0.92), from2: P(-6.45, 44.5, 0.9), to: { ...tk, x: tk.x + 0.1, y: Y + 0.74 }, fov: 32, plus: 0.6 }],
      }[qui]
      joue([
        plan(l[0], a[0]),
        plan(l[1], a[1]),
        plan(null, { from: P(-4.4, 42.2, 0.7), from2: P(-4.4, 40.4, 1.5), to: P(-4.35, 45.6, 0.55), to2: P(-4.2, 45.6, 0.9), fov: 44, seconds: 5, start: () => { dernier.parent.visible = false; st.marches.delete(I); mets(I, P(-1.7, 46.7), PI / 2, 'bras'); st.after(3.4, () => voile.vers(1, 1.5)) } }),
      ], () => { fini = true; u = 0 })
    }

    // ------------------------------------------------------------------------ The aide
    st.aide = () => {
      if (etape === 'compte') {
        const i = etat.findIndex((e, n) => e && n === rang && ['la', 'danse'].includes(e.e) && !(n === 4 && e.double))
        if (i < 0) return {}
        const x = (loc(i).x - C.x - MOI.x) / 0.42
        return { x: clamp(x, -1, 1), act: abs(loc(i).x - C.x - MOI.x - mx) < 0.16 && !geste }
      }
      if (etape === 'manque') return { x: u > 2 && cap > -2.4 ? 1 : 0, act: cap < -2 && u > 5 }
      if (etape === 'rentre') return { y: 1 }
      if (etape === 'leve') return lache ? { hold: true, act: true } : {}
      if (etape === 'pose') return { hold: true, act: u > 0.5 }
      if (etape === 'nappe') return { x: 1 }
      if (etape === 'paires') return { act: mains_ < 8 && (!mains_ || paires[mains_ - 1].t > 0.5) && Math.random() < 0.3 }
      if (etape === 'ferme') return { act: !neuf && u > 1.4 }
      if (etape === 'sucre') { const w = retour ? 1 : run.doubles ? 0 : -1; return { x: u < 1.4 ? w : 0, act: u > 1.8 } }
      return {}
    }

    st.etat = () => ({ etape, u: +u.toFixed(1), rang, moi: +moi.toFixed(1), barre: +barre.toFixed(2), leve: +leveK.toFixed(2), pose: +poseK.toFixed(2), front: +front.toFixed(2), paires: mains_ })

    // ------------------------------------------------------------------ What the eyes see
    // Chin on my shoulder, two sleeves around my neck.
    function dos(from, yaw) {
      if (!portee) return
      const vu = etape === 'film'
      const f = { x: -sin(yaw), z: -cos(yaw) }, r = { x: cos(yaw), z: -sin(yaw) }
      koma.a.libre = false
      koma.a.pose_('portee')
      koma.a.tenu = { x: from.x - 0.24 * f.x - 0.15 * r.x, y: vu ? from.y - 0.74 : Y - 3, z: from.z - 0.24 * f.z - 0.15 * r.z, yaw, speed: 0 }
      cou.position.set(from.x, from.y, from.z)
      cou.rotation.y = yaw
      cou.visible = ['rentre', 'volte0', 'compte', 'manque', 'pose'].includes(etape)
      const w = (a, s, b) => st.root.localToWorld(S.set(from.x + a * f.x + s * r.x, from.y - b, from.z + a * f.z + s * r.z)).clone()
      koma.a.pose.reach = !vu ? null : [{ hand: 0, point: w(0.24, -0.1, 0.2), w: 1, pole: [-0.6, 0.6, 0] }, { hand: 1, point: w(0.24, 0.02, 0.22), w: 1, pole: [0.6, 0.6, 0] }]
    }
    function regarde(dt, time, input) {
      const x = clamp(input.x || 0, -1, 1), y = clamp(input.y || 0, -1, 1), souffle = st.calme ? 0 : 0.008 * sin(time * 1.7)
      let from = P(MOI.x, MOI.z, OEIL + souffle), fov = 58, veut = -0.58
      if (etape === 'rentre') {
        // One foot, then the other. The head falls, and comes up again.
        const devant = tous.some((b) => b.i < 7 && !las.has(b.i) && abs(b.a.p.x - C.x) < 0.5 && b.a.p.z - C.z > moi && b.a.p.z - C.z - moi < 0.95)
        lasse = y > 0.2 ? 0 : lasse + dt
        const v = devant ? 0 : y > 0.2 ? 1.06 : lasse > 9 ? 0.7 : 0
        allure += (v - allure) * (1 - exp(-dt * 5))
        moi = min(MOI.z, moi + allure * dt)
        foule += allure * dt
        const pas = st.calme ? 0 : allure / 1.06, tombe = max(0, sin(0.72 * u - 0.6)) ** 4
        from = P(0.12 + 0.02 * pas * sin(foule * 4.2), moi, OEIL + souffle + 0.026 * pas * abs(sin(foule * 4.2)) - 0.05 * tombe)
        const q = gens[I].p, w = atan2(from.x - q.x, from.z - q.z), sens = PI + 0.42 * atan2(sin(w - PI), cos(w - PI)) - 0.55 * x
        cap += (sens - cap) * (1 - exp(-dt * 3.2))
        veut = -0.16 - (st.calme ? 0.24 : 0.5) * tombe
      } else if (etape === 'volte0') {
        // Round by the side where he stands, to face them.
        cap = mix(cap, 0, 1 - exp(-dt * 4.2))
        from = P(mix(0.12, MOI.x, min(1, u)), MOI.z, OEIL + souffle)
        veut = -0.3
      } else if (etape === 'compte') {
        // Nobody comes? The hand goes by itself: they have walked enough tonight.
        const lent = etat[rang]?.e === 'la' && etat[rang].t > 15 || etat[rang]?.e === 'danse' && etat[rang].t > 20, o = lent ? loc(rang).x - C.x - MOI.x : 0.42 * x
        mx += (o - mx) * (1 - exp(-dt * (lent ? 6 : 9)))
        if (lent && !geste && abs(o - mx) < 0.12) pose_()
        cap += (-0.2 * mx - cap) * (1 - exp(-dt * 6))
      } else if (etape === 'manque') {
        // To the right as well as to the left, one always ends up facing them.
        mx *= exp(-dt * 6)
        const seul = u > 4.5 && abs(x) < 0.2 && abs(cap) < PI - 0.05 ? (cap > 0.3 ? -1 : 1) : 0
        cap = clamp(cap - (x || seul * 0.9) * 1.7 * dt, -PI, PI)
        // And whoever looks down has the answer under their chin.
        veut = mix(-0.3, -0.2, abs(cap) / PI) + (y < 0 ? 0.62 : 0.3) * y
      } else if (etape === 'leve') {
        // First the one who speaks, then what he has just let go of.
        from = P(0.78, 46.62, 1.46 + souffle)
        const q = lache ? P(0.4, 45.0) : gens[I].p, w = atan2(from.x - q.x, from.z - q.z)
        cap += atan2(sin(w - cap), cos(w - cap)) * (1 - exp(-dt * 4.5))
        veut = lache ? -0.32 + 0.34 * leveK : -0.06
        fov = lache ? 56 : 46
      } else if (etape === 'pose') {
        // Down on one knee, back to the bench.
        const k = poseK * poseK * (3 - 2 * poseK)
        from = P(ASSIS[7][0], 44.92 + 0.1 * k, mix(1.46, 0.74, k) + souffle)
        cap = 0.04 * sin(time * 0.5)
        veut = mix(-0.5, 0.1, clamp((k - 0.25) / 0.6))
        fov = 54
      } else if (etape === 'volte') {
        const k = clamp((u - 0.25) / 1.3), m = k * k * (3 - 2 * k)
        from = P(mix(ASSIS[7][0], -3.2, m), mix(45.02, 43.9, m), mix(0.74, 1.2, m) + souffle)
        cap = PI * m
        veut = -0.42
        fov = mix(54, 50, m)
      } else if (etape === 'nappe') {
        from = P(front - 0.12, 43.9, 1.2 + souffle)
        const p = P(front - 0.3, 45.4, 0.3), w = atan2(from.x - p.x, from.z - p.z)
        cap += atan2(sin(w - cap), cos(w - cap)) * (1 - exp(-dt * 4))
        veut = atan2(p.y - from.y, hypot(p.x - from.x, p.z - from.z)) + 0.03
        fov = 50
      } else if (etape === 'paires') {
        from = P(-4.42, 42.98, 0.92 + souffle)
        cap = PI - 0.02 * (mains_ - 4)
        veut = -0.5
        fov = 57
      } else if (etape === 'ferme') {
        from = P(0.95, 46.7, OEIL + souffle)
        const q = gens[T].p, w = atan2(from.x - q.x, from.z - q.z)
        cap += atan2(sin(w - cap), cos(w - cap)) * (1 - exp(-dt * 5))
        veut = -0.02
        fov = 46
      } else if (etape === 'sucre') {
        from = P(-4.05, 43.55, 1.32 + souffle)
        const q = CIBLES[choix + 1], p = P(q[1], q[2], q[3]), w = atan2(from.x - p.x, from.z - p.z)
        cap += atan2(sin(w - cap), cos(w - cap)) * (1 - exp(-dt * 4.5))
        veut = atan2(p.y - from.y, hypot(p.x - from.x, p.z - from.z)) - 0.1
        fov = 48
      }
      // From one place to the next, the head goes; it does not jump.
      if (oeil && ['ferme', 'nappe'].includes(etape)) { const e = 1 - exp(-dt * 5); from = { x: mix(oeil.x, from.x, e), y: mix(oeil.y, from.y, e), z: mix(oeil.z, from.z, e) }; fov = mix(oeil.fov, fov, e) }
      oeil = { ...from, fov }
      tang += (veut - tang) * (1 - exp(-dt * 5))
      const f = { x: -sin(cap) * cos(tang), y: sin(tang), z: -cos(cap) * cos(tang) }
      vue = { from, to: { x: from.x + f.x * 3, y: from.y + f.y * 3, z: from.z + f.z * 3 }, fov }
      dos(from, cap)
      // My hand: open above them, then down on the hair, and up again.
      st.tiens(vue, 58)
      const h = paume.root
      for (const m of menottes) { const o = etape === 'pose' ? clamp((poseK - 0.45) / 0.5) : 0; m.root.position.set((0.035 + 0.34 * o) * m.s, m.bas - 0.32 * o, m.loin + 0.12 * o); m.pose(o > 0.15 ? 'tate' : 'prise') }
      if (etape === 'leve') {
        // Under the bar, palm up, for as long as it is heavy.
        h.visible = lache && u > 0.4
        const a = st.vue.worldToLocal(st.root.localToWorld(S.set(...Object.values(P(0.62, 45.86, 1.06 + 3.32 * Math.tan(barre) - 0.035))))).clone(), prend = clamp(leveK * 6)
        h.position.set(a.x, a.y - 0.16 * (1 - prend), a.z + 0.04)
        const ax = h.position.x - 0.16, ay = h.position.y + 0.5, az = h.position.z - 0.06
        h.rotation.set(atan2(ay, hypot(ax, az)) * 0.7, atan2(-ax, -az), PI - 0.12, 'YXZ')
        paume.pose(prend > 0.5 ? 'griffe' : 'paume')
      } else if (etape === 'nappe') {
        const a = st.vue.worldToLocal(st.root.localToWorld(S.set(...Object.values(P(front - 0.2, 45.0, 0.5 * clamp((front - drap.x0) / 0.3) + 0.03))))).clone()
        h.position.copy(a)
        const ax = h.position.x - 0.3, ay = h.position.y + 0.5, az = h.position.z - 0.04
        h.rotation.set(atan2(ay, hypot(ax, az)) * 0.75, atan2(-ax, -az), -0.3, 'YXZ')
        paume.pose('prise')
      } else if (etape === 'paires') {
        const p = paires[max(0, mains_ - 1)], k = p.t < 0 ? 0 : p.t < 0.3 ? p.t / 0.3 : max(0, 1 - (p.t - 0.3) / 0.28), m = k * k * (3 - 2 * k)
        const a = st.vue.worldToLocal(st.root.localToWorld(S.set(...Object.values(P(p.x, SEUIL - 1.3, 0.13))))).clone(), r = S.set(0.34, -0.3 + 0.005 * sin(time * 1.7), -0.62).clone()
        h.position.copy(r).lerp(a, m)
        const ax = h.position.x - 0.34, ay = h.position.y + 0.55, az = h.position.z + 0.02
        h.rotation.set(atan2(ay, hypot(ax, az)) * 0.8, atan2(-ax, -az), -0.1, 'YXZ')
        paume.pose(p.t >= 0 && p.t < 0.32 ? 'prise' : 'tate')
        for (const q of paires) if (q.t >= 0 && q.t < 5) {
          q.t += dt
          const w = clamp(q.t / 0.3), e = 1 - (1 - w) ** 2, d = st.lieu.worldToLocal(st.vue.localToWorld(S.set(0.34, -0.42, -0.62))).clone()
          q.g.position.set(mix(d.x, q.x, e), mix(d.y, 0, w * w), mix(d.z, SEUIL - 1.36, e))
          q.g.rotation.set(-0.35 * (1 - w), 0.25 * (1 - w), 0)
          // The water they brought back: it takes a moment to leave the leather.
          q.eau.visible = q.t > 0.3
          q.eau.scale.set(...((k) => [k, 1, k])(clamp((q.t - 0.3) / 1.2) ** 0.5 || 0.01))
        }
      } else if (etape === 'sucre') {
        h.position.set(0.05, -0.2 + 0.006 * sin(time * 1.5), -0.5)
        h.rotation.set(0.35, 0.12, PI, 'YXZ')
        paume.pose('paume')
        const g = dernier.parent, q = st.root.worldToLocal(h.localToWorld(S.set(0.004, -0.038, -0.07)))
        g.position.copy(q)
        g.rotation.set(0.1, cap + 0.5, 0.05)
      } else {
        const libre = S.set(0.13 + 0.7 * mx, -0.2 + 0.006 * sin(time * 1.9), -0.6).clone()
        let k = 0
        if (geste) {
          geste.t += dt
          k = geste.t < 0.16 ? geste.t / 0.16 : geste.t < 0.55 ? 1 : max(0, 1 - (geste.t - 0.55) / 0.22)
          k = k * k * (3 - 2 * k)
          if (!geste.fait && geste.t > 0.15) { geste.fait = true; if (geste.qui >= 0) touche(geste.qui) }
        }
        const moi5 = etat[5]?.e === 'prend' ? clamp(etat[5].t / 0.7) * clamp((3.0 - etat[5].t) / 0.5) : 0
        const cible = geste && geste.qui >= 0 ? tous[geste.qui] : moi5 > 0 ? tous[5] : null
        if (cible) {
          const p = st.root.localToWorld(S.set(cible.a.p.x, troupe.tete(cible.i).y + (cible.i === 1 ? 0.13 : 0.035), cible.a.p.z + 0.09)), q = st.vue.worldToLocal(p).clone()
          libre.lerp(q, max(k, moi5))
        } else if (k) libre.y -= 0.12 * k
        h.position.copy(libre)
        // An arm comes from a shoulder, wherever the hand goes.
        const ax = h.position.x - 0.2, ay = h.position.y + 0.42, az = h.position.z - 0.04
        h.rotation.set(atan2(ay, hypot(ax, az)) * mix(0.55, 0.8, max(k, moi5)), atan2(-ax, -az), -0.08, 'YXZ')
        paume.pose(k > 0.5 || moi5 > 0.5 ? 'tate' : 'paume')
        if (geste && geste.t > 0.8) geste = null
        h.visible = etape === 'compte'
      }
      paume.update(dt, time)
      for (const m of menottes) m.update(dt, time)
      return vue
    }
    function chefs(dt, time) {
      if (paquet.visible) {
        const { p, yaw } = gens[I], f = { x: -sin(yaw), z: -cos(yaw) }, y = p.y + 0.99 + 0.006 * sin(time * 1.7)
        paquet.position.set(p.x + 0.36 * f.x, y, p.z + 0.36 * f.z)
        paquet.rotation.y = yaw
        gens[I].pose.reach = [-1, 1].map((s, hand) => ({ hand, point: st.root.localToWorld(S.set(p.x + 0.33 * f.x + 0.13 * s * cos(yaw), y - 0.02, p.z + 0.33 * f.z - 0.13 * s * sin(yaw))).clone(), w: 1, pole: [0.5 * s, -1, 0.1] }))
      }
      for (const b of tous) {
        b.creux = max(0, (b.creux ?? 0) - dt * 2.4)
        if (b.creux && etat[b.i]?.e !== 'danse' && b.a.tenu) b.a.tenu.y = Y - 0.05 * sin(PI * b.creux)
      }
      const e = etat[5]
      if (e?.e === 'prend') {
        e.t += dt
        // Her two hands bring mine down.
        const w = clamp(e.t / 0.5) * clamp((3.0 - e.t) / 0.4), p = st.vue.localToWorld(S.copy(paume.root.position)).clone()
        tous[5].a.pose.reach = w > 0 ? [{ hand: 0, point: p.clone().add(V(0.03, -0.01, 0.03)), w, pole: [0.8, -0.5, 0] }, { hand: 1, point: p.clone().add(V(-0.03, -0.01, 0.03)), w, pole: [-0.8, -0.5, 0] }] : null
        if (!e.dit && e.t > 0.9) { e.dit = true; tous[5].creux = 1; cpt.crie(5); dis('six', c.six, 9); tous[5].a.mood('calme') }
        if (e.t > 3.4) { tous[5].a.pose.reach = null; rang = 6; entre(5); suite(5) }
      }
    }

    // -------------------------------------------------------------------- Every picture
    st.masque(true)
    cpt.montre(false)
    return {
      update(dt, time, input = {}) {
        t += dt
        u += dt
        barre += (barreBut - barre) * (1 - exp(-dt * (etape === 'leve' ? 8 : 3.4)))
        st.barre.rotation.z = barre
        danse(dt)
        // The hero is visible in one shot only: she is on that back too.
        if (portee && etape === 'film' && game.posture?.visible !== false) { const h = st.hero(); dos({ x: h.x, y: h.y + 1.5, z: h.z }, h.yaw) } else if (etape === 'film') cou.visible = false
        const film = st.update(dt, time, input)
        voile.suit(film?.view?.from ?? game.camera?.position ?? st.hero())
        recit.update(dt)
        parle()
        if (etape === 'noir') { ouverture(); return st.cine({ view: { from: P(1.5, 45.2, 1.3), to: P(3, 47.1, 1.25), fov: 40 } }) }
        if (film) return st.cine(film)
        if (fini) return u > 0.5 ? { done: true } : st.cine({ view: vue })
        chefs(dt, time)
        regarde(dt, time, input)
        if (etape === 'fondu') return { hold: true, goal: '', text: '', view: vue }
        if (etape === 'rentre') {
          if (moi >= MOI.z - 0.02 && !tous.some((b) => b.i < 7 && !las.has(b.i))) { etape = 'volte0'; u = 0 }
          return { hold: true, goal: but, text: c.avance, view: vue }
        }
        if (etape === 'volte0') {
          if (u > 1.15) compte_()
          return { hold: true, goal: c.but, text: '', view: vue }
        }
        if (etape === 'compte') {
          // He says how it is done; then the others come.
          if (rang === 1 && !etat[1] && (pret || !recit.parle)) vient(1, 0)
          const e = etat[rang]
          if (suit !== rang) { suit = rang; if (rang < 7) cpt.etat(rang, 'suit') }
          for (const q of etat) if (q?.e === 'la') q.t += dt
          if (e && ['la', 'danse'].includes(e.e) && !(rang === 4 && e.double)) {
            const dx = loc(rang).x - C.x - MOI.x - mx
            if (abs(dx) > 0.25 && e.e === 'la') st.invite(dx > 0 ? '▶' : '◀', c.touche)
            else st.invite(st.touche(), c.touche)
          }
          if (input.pressed) pose_()
          return { hold: true, goal: but, text: '', view: vue }
        }
        if (etape === 'manque') {
          const vu = abs(cap) > 1.9
          if (vu) { scene += dt; if (scene > 1.2) dis('rient', c.rient) }
          if (u > 11) dis('souffle', c.souffle[cote])
          if (u > 2.5 && input.pressed && (scene > 0.4 || u > 7)) { trouve(); return st.cine({ view: vue }) }
          if (scene > 1.6 || u > 9) st.invite(st.touche(), c.dos)
          if (u > 24) { trouve(); return st.cine({ view: vue }) }
          return { hold: true, goal: but, text: '', view: vue }
        }
        if (etape === 'leve') {
          if (!lache || barre > 0.05 && !leveK) return { hold: true, goal: but, text: '', view: vue }
          leveK = clamp(leveK + (input.held || u > 24 ? dt / 2.1 : -dt * 0.45))
          barreBut = barre = 0.3 * leveK * leveK * (3 - 2 * leveK)
          st.invite(st.touche(), c.leve)
          if (leveK >= 1) ouverte()
          return { hold: true, goal: but, text: '', meter: leveK, view: vue }
        }
        if (etape === 'pose') {
          // Let go too early, and two small hands take hold again.
          poseK = clamp(poseK + (input.held || u > 20 ? dt / 3 : -dt * 0.55))
          st.invite(st.touche(), c.pose)
          if (poseK >= 1) posee()
          return { hold: true, goal: but, text: '', meter: poseK, view: vue }
        }
        if (etape === 'volte') {
          if (u > 1.8) nappe_()
          return { hold: true, goal: '', text: '', view: vue }
        }
        if (etape === 'nappe') {
          const x = u > 22 ? 0.6 : clamp(input.x || 0, 0, 1)
          front -= dt * 0.42 * x
          drap.tire(front)
          couvre()
          if (front <= drap.x0 && !recit.parle) peur()
          front = max(front, drap.x0)
          return { hold: true, goal: but, text: c.tire, view: vue }
        }
        if (etape === 'paires') {
          if (mains_ < 8) {
            st.invite(st.touche(), c.paire)
            if (input.pressed && u > 0.4 || u > 14 + mains_ * 1.2) range()
          } else if (paires[7].t > 2.6) reste()
          return { hold: true, goal: but, text: '', view: vue }
        }
        if (etape === 'ferme') {
          const z = gens[T].p.z - C.z
          if (!neuf) { st.invite(st.touche(), c.neuf); if (input.pressed) neuvieme(true); else if (z > 46.6) neuvieme(false) }
          if (neuf && u > 2 && calme()) couche()
          return neuf && etape === 'film' ? st.cine({ view: vue }) : { hold: true, goal: but, text: '', view: vue }
        }
        if (etape === 'sucre') {
          // Left or right goes from one to the next; nothing is given by accident.
          const x = input.x || 0, d = abs(x) > 0.5 ? (x > 0 ? 1 : -1) : 0
          if (d && !scene) choix = clamp(choix + d, -1, 1)
          scene = d
          const qui = CIBLES[choix + 1][0]
          st.invite(st.touche(), c.donne[qui])
          if ((input.pressed && u > 0.6) || u > 40) { offre(qui); return st.cine({ view: vue }) }
          return { hold: true, goal: but, text: '◀ ▶', view: vue }
        }
        return { hold: true, goal: but, text: '', view: vue }
      },
      clear() { for (const b of tous) b.a.pose.reach = null; if (gens[I]) gens[I].pose.reach = null; st.barre.rotation.z = 0; paume.dispose(); for (const m of menottes) m.dispose(); st.clear() },
    }
  },
}
