import './ici.js'
import { PI, V, clamp, mix } from '../../../geo.js'
import { monte, P, Y, C, de, vers, sol, T, RIVE } from './lieu.js'
import { bande } from './bande.js'
import { fete } from '../modeles/fete.js'
import { TRONC, SCENE, PLACES } from '../modeles/quartier.js'
import { main } from '../modeles/main.js'
import { control } from '../../melee/keys.js'
import { duelEnVue } from '../outils/ecran.js'
import { cris } from '../textes/jonin.js'

// « Le héron et la grenouille. » A fight for eight people who sit on a log. Each
// blow lands on a lantern: they count aloud, and the ring lights up round you.
// Behind the public, whom it is meant for, the river comes up. Then the heron
// flies, the lanterns go out, and the one who comes down is not playing any more.
const c = cris.heron, { sin, cos, min, max, exp, abs, hypot, atan2 } = Math
const O = { x: SCENE.x, z: SCENE.z }, cercle = { x: C.x + O.x, z: C.z + O.z, radius: SCENE.r, out: 'wall' }
const EAU = [-0.45, -0.38]
const NOTES = [392, 440, 494, 587, 494, 440, 523, 370]
// Where the children sit: on the log, their backs to the water.
const BANC = PLACES.map((q, i) => ({ x: q.x, z: TRONC.z - 0.06, y: RIVE + 0.27, yaw: 0.12 * sin(i * 2) + 0.05 * (i - 3.5) }))
const TK = { x: 0.9, z: -68.6 }, MOI = { x: -0.9, z: -65.4 }

export default {
  id: 'heron',
  name: 'Le héron et la grenouille',
  goal: c.but,
  start(ctx) {
    const suite = ctx.run?.heron === 'joue'
    const st = monte(ctx, 'heron', { heure: 2, eau: suite ? -0.4 : EAU[0], depart: { ...MOI, yaw: PI } }), { run, gens, mets, plan, recit, voile, game, lum } = st
    const troupe = bande(st, { ou: BANC }), { tous, cpt } = troupe
    const cote = st.fait('liens.takeru.retour') ? 'retour' : 'oubli'
    const guirlande = fete(st.lieu, st.mat, { x: O.x, z: O.z, r: SCENE.r + 0.9, sol })
    const foyer = lum.ajoute(P(O.x, O.z - 2, 3.4), { color: [1, 0.72, 0.42], power: 2.4, soft: 4, souffle: 0.04 }), rampe = lum.ajoute(P(O.x, O.z + 4.6, 2.6), { color: [1, 0.8, 0.55], power: 2.2, soft: 3, souffle: 0.03 })
    let etape = 'noir', u = 0, t = 0, film = null, der = null, resultat = null, fini = false, but = c.but, refus = 0, vent = 0, n = 0, pleins = 0, base = 0, pris = 0, coup = 0, ligne = 0, silence = 4, lucioles = 0, fuite = 0
    let appels = 0, tourne = 0, tete = 0, presse = 0
    st.flot.but = -0.4
    st.flot.vite = 0.002
    st.flot.force = 0.5
    const assieds = (humeur = 'joie') => { for (const b of tous) { const q = BANC[b.i]; troupe.mets(b.i, P(q.x, q.z, q.y), q.yaw, 'siege').mood(humeur) } }
    assieds()
    mets(T, P(TK.x, TK.z, RIVE), vers(P(TK.x, TK.z), P(MOI.x, MOI.z)), null).mood('ruse')

    const dis = (l) => { if (!l || recit.parle) return false; st.say(l[0], l[1]); gens[l[0]]?.mood(l[2]); silence = 5.5; return true }
    const joue = (plans, fin) => { etape = 'film'; u = 0; return st.film(plans, fin) }
    const enfant = (i, plus) => { const q = BANC[i], p = { ...P(q.x, q.z, q.y), yaw: 0 }, s = i === 6 ? -2.5 : 1; return { from: de(p, 1.7, 0.42 * s, 0.82), from2: de(p, 1.55, 0.36 * s, 0.8), to: de(p, 0, 0, 0.74), fov: 34, ...plus } }

    // Up on the log, arms in the air; and down again.
    const leve = (b) => { b.a.tenu = { ...b.a.tenu, y: Y + RIVE + 0.56 }; b.a.pose_('victoire').mood('joie') }
    const rassis = (b) => { b.a.tenu = { ...b.a.tenu, y: Y + BANC[b.i].y }; b.a.pose_('siege') }

    // ------------------------------------------------------------- What the blows light
    function allume(k) {
      n = k
      guirlande.feux(k)
      foyer.power = 2.4 + 0.75 * k
    }
    function tape(i) {
      allume(i + 1)
      cpt.crie(i)
      tous[i].a.mood('joie')
      const q = guirlande.ou(i)
      st.poussiere.spray(P(q.x, q.z, q.y), { count: 12, color: 0xffd58c, speed: 1.8, up: 1.2, size: 0.05, life: 0.7, fall: 2 })
      if (i === 7) plein()
    }
    // All eight: the whole bench jumps up, and for a second it is day.
    function plein() {
      pleins++
      run.lampions = pleins
      st.after(0.1, () => {
        for (let k = 0; k < 8; k++) { const q = guirlande.ou(k); st.poussiere.spray(P(q.x, q.z, q.y), { count: 26, color: k % 2 ? 0xffe9b0 : 0xffb45e, speed: 4.5, up: 4.5, size: 0.075, life: 1.3, fall: 4 }) }
        for (const b of tous) st.after(0.05 * b.i, () => leve(b))
        ;[523, 659, 784, 1046].forEach((hz, k) => st.after(0.09 * k, () => st.bell(hz)))
      })
      st.after(2.2, () => { if (etape === 'duel') for (const b of tous) rassis(b) })
      if (pleins < 2) st.after(0.9, () => { if (etape === 'duel') recit.dis(c.un) })
      silence = 6
    }
    const regle = (r) => {
      const hits = r.hits ?? Math.floor(r.time * 1.4), taken = r.taken ?? Math.floor(r.time / 9)
      if (taken > pris) {
        pris = taken
        base = hits
        if (n && n < 8) { allume(0); if (silence < 3 && dis(c.pris[pris % c.pris.length])) silence = 6 }
      }
      const k = min(8, hits - base)
      if (k > n && n < 8) coup = k
      if (n >= 8 && r.time > fuite) { base = hits; allume(0); coup = 0 }
      if (pleins >= 2) return r.time > fuite - 0.4 ? 'win' : undefined
      // Nobody is put out in front of children.
      if (r.hp < 22 || (r.foes?.[0]?.hp ?? 100) < 12) return 'win'
      return undefined
    }
    function duel(id, terms, hp = 100) {
      resultat = null
      u = 0
      silence = 4
      ligne = 0
      st.masque(false)
      st.place(P(MOI.x, MOI.z).x, P(MOI.x, MOI.z).z, vers(P(MOI.x, MOI.z), P(TK.x, TK.z)), Y + RIVE)
      mets(T, P(TK.x, TK.z, RIVE), vers(P(TK.x, TK.z), P(MOI.x, MOI.z)), null)
      if (!ctx.fight) { resultat = { won: true, d: {} }; return }
      duelEnVue(true)
      ctx.fight(id, (won, d = {}) => { duelEnVue(false); resultat = { won, d } }, { hp, terms: { ring: { ...cercle }, ...terms } })
    }
    function premier() {
      etape = 'duel'
      cpt.montre()
      allume(0)
      base = pris = coup = pleins = 0
      duel('examens.heron', { limit: 100, late: 'win', title: c.titre, verdict: regle })
    }
    // The first game has cost some breath already, and he does not hold back.
    function second() {
      etape = 'vrai'
      cpt.montre(false)
      but = c.but2[cote]
      st.flot.but = EAU[1]
      st.flot.vite = 0.014
      foyer.power = 1.7
      duel('examens.passeur', { limit: 48, late: 'win', title: c.titre2[cote], verdict: (r) => (r.hp < 36 || (r.time > 16 && (r.foes?.[0]?.hp ?? 100) < 60) ? 'win' : undefined) }, 80)
    }
    // While they fight: the public, the lanterns, the water.
    function public_(dt) {
      silence -= dt
      if (coup > n && n < 8) { tape(n); if (n >= 8) fuite = (ctx.game?.duel?.tally?.time ?? u) + 2 }
      if ((lucioles -= dt) <= 0) { lucioles = 0.35; const a = t * 2.4, r = 3 + 6 * abs(sin(t * 0.7)); st.poussiere.spray(P(O.x + r * sin(a), O.z + r * cos(a), RIVE + 0.4), { count: 1, color: 0xf6ff9e, speed: 0.4, up: 0.9, size: 0.045, life: 2.6, fall: -0.1 }) }
      const l = etape === 'duel' ? c.public : c.vrai[cote]
      if (silence <= 0 && u > 3 && ligne < l.length && dis(l[ligne])) {
        const k = ligne++
        if (etape === 'vrai') {
          silence = 5
          if (cote === 'oubli' && k === 4) st.after(1.4, () => cpt.appelle({ pas: 0.3 }))
          // The smallest voice is a pair of hands: she claps, twice, and nobody turns.
          if (k === 3) { tous[5].a.mood('peur'); tous[5].a.tenu = { ...tous[5].a.tenu, yaw: 2.4 }; st.after(0.6, () => cpt.crie(5)); st.after(1.2, () => cpt.crie(5)) }
        }
      }
    }

    // --------------------------------------------------------------------- The shots
    const tq = { ...P(TK.x, TK.z, RIVE), yaw: PI }, face = (plus) => ({ from: de(tq, 1.8, -0.4, 1.45), from2: de(tq, 1.6, -0.34, 1.45), to: de(tq, 0, 0, 1.42), fov: 33, ...plus })
    function ouverture() {
      voile.vers(0, 1)
      st.masque(true)
      cpt.montre(false)
      joue([plan(c.ouvre[0], { from: P(-4.6, -73.4, 3.6), from2: P(-3.0, -72.8, 2.9), to: P(0.2, -61, 0.9), fov: 50, plus: 0.2, start: () => tous[6].a.gesture('montre') })], () => {
        st.masque(false)
        st.place(P(0, -63.6).x, P(0, -63.6).z, 0, Y + RIVE)
        mets(T, P(0.9, -69, RIVE), PI + 0.1, 'equilibre').mood('ruse')
        etape = 'sauts'
        u = 0
        but = c.but0
      })
    }
    // Somebody has to be the frog. It takes eight leaps to light eight lanterns,
    // and it takes one to make eight people laugh.
    let sauts = 0, enAir = 0, dernier = 0
    const suite_ = [[1, c.ouvre[1]], [3, c.ouvre[2]]]
    function bondit() {
      const h = st.hero(), i = sauts++
      dernier = u
      guirlande.feux(sauts)
      st.bell(NOTES[i])
      const q = guirlande.ou(i)
      st.poussiere.spray(P(q.x, q.z, q.y), { count: 14, color: 0xffd58c, speed: 1.8, up: 1.2, size: 0.05, life: 0.7, fall: 2 })
      st.anneaux.ring({ x: h.x, y: h.y + 0.05, z: h.z }, 0.9, 0xf2e6cf, 0.45)
      const b = tous[[4, 7, 6, 1, 3, 2, 0, 5][i]]
      leve(b)
      st.after(1.1, () => { if (etape === 'sauts') rassis(b) })
      if (sauts === 8) { [523, 659, 784].forEach((hz, k) => st.after(0.25 + 0.09 * k, () => st.bell(hz))); for (const o of tous) st.after(0.1 + 0.05 * o.i, () => leve(o)) }
    }
    function grenouille(dt) {
      const h = st.hero()
      if (sauts < 8) {
        if (h.grounded === false) enAir += dt
        else { if (enAir > 0.12) bondit(); enAir = 0 }
        // A frog that does not leap: the lanterns get bored, and light up alone.
        if (u > 11 && u - dernier > 1.1) bondit()
        st.invite(globalThis.document ? control('Espace') : 'Espace', c.saute)
      }
      if (!recit.parle && suite_.length && sauts >= suite_[0][0]) recit.dis([suite_.shift()[1]])
      if (sauts > 7 && u - dernier > 1.5 && !recit.parle && !suite_.length) {
        st.masque(true)
        mets(T, P(TK.x, TK.z, RIVE), PI, null).mood('ruse')
        joue([plan(null, { from: P(-0.4, -65.6, 0.95), from2: P(-0.2, -65.3, 1.02), to: P(1.0, -60.8, 1.4), fov: 46, seconds: 1.5, start: () => { for (const o of tous) leve(o) } }), plan(c.ouvre[3], face({ plus: 0.3, start: () => { assieds(); gens[T].gesture('salut'); for (let k = 0; k < 8; k++) st.after(0.4 + 0.12 * k, () => guirlande.feux(7 - k)) } }))], premier)
      }
    }
    // The heron flies. Where he comes down there is no show.
    function envol() {
      run.heron = 'joue'
      const a = gens[T], haut = P(0, -70.4, RIVE), bas = P(0.2, -66.6, RIVE)
      cpt.montre(false)
      recit.tais()
      allume(8)
      assieds()
      mets(T, haut, PI, 'appat').mood('joie')
      const saut = { t: -99 }
      let eteint = -1
      vol = (dt) => {
        saut.t += dt
        const k = clamp((saut.t - 0.7) / 1.9), s = k * k * (3 - 2 * k)
        if (k > 0 && k < 1) { a.pose_(k < 0.86 ? 'equilibre' : 'accroupi'); a.tenu = { ...P(mix(0, 0.2, s), mix(-70.4, -66.6, s), RIVE + 5.4 * 4 * k * (1 - k)), yaw: PI, speed: 0, air: true } }
        if (k >= 1 && eteint < 0) {
          eteint = 0
          a.pose_('accroupi')
          a.tenu = { ...bas, yaw: PI, speed: 0 }
          vent = 1
          for (let r = 1; r < 4; r++) st.anneaux.ring({ ...bas, y: bas.y + 0.06 }, 2.2 * r, 0xf2e6cf, 0.5 + 0.2 * r)
          st.poussiere.spray({ ...bas, y: bas.y + 0.1 }, { count: 60, color: 0xb9a883, speed: 7, up: 2.2, size: 0.1, life: 0.9, fall: 4 })
          st.bell(73)
          // One after the other, from eight to one.
          for (let i = 0; i < 8; i++) st.after(0.45 + 0.17 * i, () => { guirlande.feux(7 - i); st.bell(NOTES[7 - i] / 2); foyer.power = 7 - 0.7 * i })
          st.after(1.9, () => { for (const b of tous) rassis(b) })
        }
      }
      joue([
        plan(c.deux, { from: P(-0.4, -65.6, 0.95), from2: P(-0.1, -65.2, 1.05), to: P(1.1, -60.8, 1.5), fov: 46, start: () => { for (const b of tous) leve(b) } }),
        plan(null, { from: P(-2.2, -61.6, 1.15), from2: P(-1.8, -61.9, 1.2), to: P(0, -70, 2.4), to2: P(0.1, -67.2, 3.2), fov: 54, seconds: 2.3, start: () => { st.masque(true); saut.t = 0.2; st.bell(659); st.after(0.2, () => st.bell(880)) } }),
        plan(null, { from: P(4.6, -63.4, 1.0), from2: P(4.2, -63.7, 0.9), to: P(-0.4, -67.6, 1.4), fov: 52, seconds: 3.6, start: () => st.masque(false) }),
      ], () => { vol = null; recule() })
    }
    let vol = null, pousse = null
    // He comes on, one step after the other, and says it very quietly. Nobody told
    // the children that this was not in the story. One can only give ground.
    function recule() {
      etape = 'recule'
      u = 0
      but = cote === 'oubli' ? c.butRecule : c.butTourne
      st.masque(false)
      st.place(P(MOI.x, MOI.z + 0.4).x, P(MOI.x, MOI.z + 0.4).z, vers(P(MOI.x, MOI.z + 0.4), P(0.2, -66.9)), Y + RIVE)
      mets(T, P(0.2, -67.4, RIVE), vers(P(0.2, -67.4), P(MOI.x, MOI.z)), null).mood(cote === 'oubli' ? 'calme' : 'peur')
      st.flot.but = -0.39
      const l = c.noir[cote]
      st.after(0.4, () => recit.dis(l, () => { colere = 0.001 }, { 1: () => tous[6].a.mood('doute'), 3: () => { gens[T].mood('colère') } }))
    }
    let colere = 0, cadence = 0
    function menace(dt) {
      const h = st.hero(), a = gens[T], p = a.p, d = hypot(h.x - p.x, h.z - p.z) || 1, dx = (h.x - p.x) / d, dz = (h.z - p.z) / d
      if (pousse) {
        pousse.t += dt
        const k = clamp(pousse.t / 0.24)
        st.place(pousse.x + pousse.dx * k * 1.5, pousse.z + pousse.dz * k * 1.5, undefined, h.y)
        if (k >= 1) pousse = null
      } else if (d < 1.15 && u > 1.5) {
        pousse = { t: 0, x: h.x, z: h.z, dx, dz }
        a.pose_('cogne', { k: 1 })
        st.after(0.4, () => { if (etape === 'recule') a.pose_(null) })
        st.bell(110)
        st.anneaux.ring({ x: h.x, y: h.y + 0.05, z: h.z }, 1.2, 0xd8c8a4, 0.4)
      }
      const v = u < 2.4 || pousse ? 0 : d > 1.7 ? (colere ? 3.4 : 1.05 + 1.3 * clamp(d - 2.6, 0, 3)) : 0.5, x = p.x + dx * v * dt, z = p.z + dz * v * dt
      a.tenu = { x, y: Y + sol(x - C.x, z - C.z), z, yaw: vers(p, h), speed: v }
      // The lanterns are the edge of the world: nobody walks out of the story.
      const rx = h.x - C.x - O.x, rz = h.z - C.z - O.z, r = hypot(rx, rz)
      if (r > 7) st.place(C.x + O.x + rx * 7 / r, C.z + O.z + rz * 7 / r, undefined, h.y)
      if ((cadence -= dt * v) <= 0) { cadence = 0.8; if (v) st.bell(65) }
      if (colere) { colere += dt; if (colere > 1.1) { colere = 0; second() } }
    }
    // On one's back, his fist above. One key, and a name.
    const SOL = P(-0.3, -65.9, RIVE), LUI = { ...P(-0.1, -66.75, RIVE), yaw: PI }
    function dessous() {
      etape = 'sol'
      u = 0
      appels = 0
      tourne = tete = 0
      st.masque(true)
      st.place(SOL.x, SOL.z, 0, SOL.y)
      recit.tais()
      mets(T, LUI, PI + 0.12, 'cogne', { k: -1 }).mood('colère')
      st.bell(98)
      st.anneaux.ring({ ...SOL, y: SOL.y + 0.05 }, 2, 0xd8c8a4, 0.5)
      but = ''
    }
    function appelle() {
      if (cote === 'retour') { st.say('hero', c.vu); tourne = 0.001; etape = 'tourne'; u = 0; gens[T].pose_(null).mood('peur'); return }
      st.say('hero', st.dire(c.noms[appels]), { urgent: true })
      appels++
      presse = u
      st.bell([294, 349, 392][appels - 1])
      if (appels === 2) gens[T].mood('doute')
      if (appels === 3) { gens[T].mood('peur'); st.after(1.1, () => { gens[T].pose_(null); tete = 0.001; etape = 'tourne'; u = 0 }) }
    }
    // His hand comes down, and it is open. Then two people bow, side by side, to
    // eight others who have their backs to the river.
    const paume = main(st.vue, st.mat, { bras: 1.1, ample: 0.62 })
    paume.root.visible = false
    let leve_ = 0, prend = 0, plie = 0, saluts = 0, fait = 0
    function rend() {
      etape = 'rend'
      u = 0
      leve_ = prend = 0
      st.flot.vite = 0.02
      assieds()
      mets(T, LUI, PI, null).mood('doute')
      if (cote === 'oubli') recit.dis(c.rend.oubli.slice(0, 2))
    }
    const main_ = P(-0.17, -66.32, RIVE + 0.9)
    function tend(w) { gens[T].pose.reach = w > 0 ? [{ hand: 1, point: st.root.localToWorld(V(mix(main_.x, main_.x, leve_), main_.y + 0.2 * leve_, main_.z)), w, pole: [-0.5, -0.8, 0.1] }] : null }
    function bras(dt, time) {
      const h = paume.root, k = clamp(prend) * (1 - clamp(leve_ * 3 - 2)), q = st.vue.worldToLocal(st.root.localToWorld(V(main_.x - 0.02, main_.y + 0.2 * leve_ - 0.03, main_.z + 0.06)))
      h.visible = k > 0
      if (!h.visible) return
      h.position.set(0.24, -0.5, -0.4).lerp(q, k * k * (3 - 2 * k))
      const ax = h.position.x - 0.24, ay = h.position.y + 0.46, az = h.position.z - 0.05
      h.rotation.set(atan2(ay, hypot(ax, az)) * 0.8, atan2(-ax, -az), 0.5, 'YXZ')
      paume.pose(prend >= 1 ? 'tient' : 'paume')
      paume.update(dt, time)
    }
    function debout() {
      etape = 'salut'
      u = 0
      fait = saluts = plie = 0
      but = c.butSalue
      tend(0)
      st.marche(T, [P(0.7, -65.6), P(1.15, -63.5)], 1.5, () => { gens[T].tenu = { ...gens[T].tenu, yaw: PI, speed: 0 } })
      const l = cote === 'oubli' ? c.rend.oubli[2] : c.rend.retour[0]
      st.after(0.7, () => recit.dis([l], () => { fait = 1; for (const b of tous) if (b.i !== 5) leve(b); tous[5].a.tenu = { ...tous[5].a.tenu, yaw: PI }; tous[5].a.mood('peur'); recit.dis([c.bravo], () => { fait = 2; u = 0 }) }))
    }
    function salue() {
      saluts++
      plie = 0.001
      gens[T].pose_('salue').mood('ruse')
      st.after(1.15, () => gens[T].pose_(null))
      ;[392, 494].forEach((hz, k) => st.after(0.1 * k, () => st.bell(hz)))
      for (const b of tous) if (b.i !== 5) st.after(0.3 + 0.06 * b.i, () => leve(b))
      if (saluts === 1) { st.brouille(0.5); recit.dis([c.salue], () => { fait = 3 }) }
    }
    function fin() {
      st.masque(true)
      paume.root.visible = false
      const m = { ...P(BANC[5].x, BANC[5].z, BANC[5].y), yaw: PI }
      joue([
        plan(c.moko, { from: de(m, 1.5, 0.5, 0.72), from2: de(m, 1.3, 0.42, 0.74), to: de(m, 0, 0, 0.72), fov: 36, plus: 1.4, start: () => { assieds('joie'); troupe.mets(5, P(BANC[5].x, BANC[5].z + 0.12, RIVE + 0.27), PI, 'siege').mood('peur'); tous[0].a.mood('peur'); st.after(1.2, () => cpt.crie(5)) } }),
      ], () => { delete run.heron; st.masque(false); fini = true })
    }

    st.etat = () => ({ etape, u: +u.toFixed(1), sauts, appels, leve: +leve_.toFixed(1), saluts, fait, x: +(st.hero().x - C.x).toFixed(1), z: +(st.hero().z - C.z).toFixed(1), eau: +st.flot.y.toFixed(2) })
    st.aide = () => {
      if (etape === 'sol') return { act: u > 1.2 && u - presse > 1.4 }
      if (etape === 'sauts') return { jump: u > 0.8 && u % 0.9 < 0.1 }
      if (etape === 'recule') { const h = st.hero(), p = gens[T].p, d = hypot(h.x - p.x, h.z - p.z) || 1; return { go: { x: h.x + 3 * (h.x - p.x) / d - 1.4 * (h.z - p.z) / d, y: h.y, z: h.z + 3 * (h.z - p.z) / d + 1.4 * (h.x - p.x) / d }, stop: 0.2, sprint: false } }
      if (etape === 'rend') return { act: u > 1.4 }
      if (etape === 'salut') return { act: fait > 1 && u > 0.6 && !plie }
      return {}
    }
    if (suite) { voile.vers(0, 1); envol() } else ouverture()
    const commun = (dt, time) => { t += dt; u += dt; recit.update(dt); vent *= exp(-dt * 0.8); guirlande.update(dt, time, st.calme ? 0 : vent); vol?.(dt); voile.suit(der?.from ?? game.camera?.position ?? st.hero()) }
    return {
      update(dt, time, input = {}) {
        film = st.update(dt, time, input)
        commun(dt, time)
        if (film) { der = film.view; return st.cine(film) }
        if (fini) return { done: true }
        if (etape === 'duel' || etape === 'vrai') {
          if (!resultat) return { hold: true, text: '' }
          if (resultat.d?.refused && ++refus < 2) { etape === 'duel' ? premier() : second(); return { hold: true, view: der ?? undefined, text: '' } }
          if (etape === 'duel') { run.lampions = pleins; if (pleins < 2) dis(c.pouce); envol() } else dessous()
          return { hold: true, view: der ?? undefined, text: '', goal: '' }
        }
        if (etape === 'sauts') { grenouille(dt); if (etape === 'sauts') return { goal: but, text: '', score: sauts, target: undefined }; return { hold: true, view: der ?? undefined, text: '', goal: '' } }
        if (etape === 'recule') { menace(dt); return etape === 'recule' ? { goal: but, text: '' } : { hold: true, view: der ?? undefined, text: '', goal: '' } }
        if (['sol', 'tourne', 'rend', 'salut'].includes(etape)) {
          // Seen from the ground, then from wherever he looks.
          if (etape === 'sol') {
            if (u > 0.9 && u - presse > 1.2 && appels < 3) { st.invite(st.touche(), cote === 'oubli' ? c.nom : c.voir); if (input.pressed || u - presse > 9) appelle() }
          } else if (etape === 'tourne') { tourne = min(1, tourne + dt / 1.5); if (tete) gens[T].tenu = { ...gens[T].tenu, yaw: PI + 0.12 + 0.4 * tourne }; if (u > 2.5) rend() }
          else if (etape === 'rend') {
            tourne = max(0, tourne - dt / 1.1)
            tend(clamp((u - 0.7) / 0.6))
            if (!prend && u > 1) { st.invite(st.touche(), c.main); if (input.pressed || u > 9) { prend = 0.001; st.bell(294) } }
            else if (prend) { if (prend < 1) { prend = min(1, prend + dt / 0.35); if (prend >= 1) st.bell(440) } else leve_ = min(1, leve_ + dt / 1.2) }
            if (leve_ >= 1 && !recit.parle) debout()
          } else {
            tourne = min(1, tourne + dt / 1.6)
            if (plie) { plie += dt / 1.3; if (plie >= 1) plie = 0 }
            if (fait > 1 && !plie) { st.invite(st.touche(), c.saluer); if (input.pressed || (!saluts && u > 7)) salue() }
            if (fait > 2 && !plie) { fin(); return { hold: true, view: der ?? undefined, text: '', goal: '' } }
          }
          const k = tourne * tourne * (3 - 2 * tourne), e = leve_ * leve_ * (3 - 2 * leve_), w = plie ? sin(PI * plie) ** 0.7 : 0, g = etape === 'rend' ? clamp(u / 0.8) * (1 - 0.7 * e) : 0, assis = etape === 'rend' || etape === 'salut' ? 1 : k
          const oeil = { x: SOL.x, y: SOL.y + mix(mix(0.38, 0.95, assis), 1.5, e) - 0.3 * w + (st.calme ? 0 : 0.012 * sin(t * (e ? 1.7 : 5))), z: SOL.z + 0.25 * w }, v0 = { x: LUI.x, y: LUI.y + 1.4, z: LUI.z }, a0 = Math.atan2(v0.x - oeil.x, v0.z - oeil.z), a = a0 + k * (etape === 'salut' ? 2 * PI - 0.03 - a0 : PI * 0.96), h = mix(v0.y - oeil.y - 0.22 * g, -0.12 - 0.08 * e, k) - 0.46 * w
          der = { from: oeil, to: { x: oeil.x + 1.2 * sin(a), y: oeil.y + h, z: oeil.z + 1.2 * cos(a) }, fov: 56 + 5 * g }
          st.tiens(der, 56 + 5 * g)
          bras(dt, time)
          return { hold: true, view: der, goal: but, text: '' }
        }
        return { hold: true, view: der ?? undefined, text: '', goal: '' }
      },
      watch(dt, time) { st.update(dt, time, {}); commun(dt, time); public_(dt) },
      clear() { duelEnVue(false); paume.dispose(); gens[T].pose.reach = null; gens[T].pose.carry = null; for (const b of tous) b.a.pose.reach = null; st.clear() },
    }
  },
}
