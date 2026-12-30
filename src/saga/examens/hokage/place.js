import { PI, clamp, group, mix } from '../../../geo.js'
import { cris } from '../textes/hokage.js'
import { de, vers, duree, doux } from '../outils/scene.js'
import { cri } from '../modeles/decor.js'
import { charrette, palanche, valise } from '../modeles/porte.js'
import { permis, languette } from '../modeles/permis.js'
import { monte, devant, G, LEVIER } from './porte.js'
import { linges, lances, lunette, buches, lampeTenue } from './gestes.js'

// « La place de Genjirô. » One pole, one order: nobody leaves before answering. Five
// come, and each has a reason that weighs more than the pole. One runs, one sneezes,
// one eats the order, one has no more pole to stop him, and the last one is nine.
const c = cris.place, { hypot, min, max, exp, abs, sin, floor } = Math
const K = 'examens.sawako', Z = 'zenroku', BETE = 'examens.caporal', M = 'examens.hisao', A = 'examen.azu', KO = 'kiyose'
const B = 'examen.kobo', P = 'examen.piro', S = 'examen.yatsu', TROIS = [B, P, S]
const ETAPES = ['sage', 'paille', 'caporal', 'valise', 'azu'], HEURES = [1, 1.16, 1.36, 1.6, 1.86]
const plat = (a, b) => hypot(a.x - b.x, a.z - b.z)
// Where the straw moves, one after the other: never twice the same hole.
const TOUR = [1, 3, 0, 4, 2, 0, 3, 1, 4, 2]
// Each of the three has an idea of how one leaves a village.
const RUSES = {
  [B]: { retard: 0, vite: 3.1, par: [{ x: -2.6, z: 122.6 }, { x: -1.5, z: 126.2, pause: 1.1 }, { x: -0.7, z: 130.35 }] },
  [P]: { retard: 0.9, vite: 3.9, par: [{ x: 5.2, z: 120.5 }, { x: 4.4, z: 125 }, { x: 1.7, z: 127.6 }, { x: 1.4, z: 130.35 }] },
  [S]: { retard: 0.3, vite: 4.7, par: [{ x: -1.6, z: 111.5 }, { x: -5.6, z: 114.5 }, { x: -5.4, z: 124.5 }, { x: -2, z: 127.9 }, { x: 0.4, z: 130.35 }] },
}
const ATTENTE = { [B]: { x: -3.1, z: 118.7 }, [P]: { x: 3.3, z: 118.3 }, [S]: { x: -1.9, z: 117.9 } }
const REGARD = { [B]: { x: 1.5, z: 130.12 }, [P]: { x: -1, z: 130.1 }, [S]: { x: 0.74, z: 130.16 } }

export default {
  id: 'place',
  name: 'La place de Genjirô',
  goal: c.but,
  start(ctx) {
    const premier = min(4, ctx.run?.place || 0), st = monte(ctx, 'place', { h: HEURES[premier], cassee: premier > 2 }), { run, gens, mets, marche, tourne, plan, recit, voile, barre, ciel } = st
    let n = premier, etape = 'noir', u = 0, der = null, but = '', fini = false, secousse = 0, sec = 0, silence = 0, ferme = false
    const mot = st.add(cri(st.root, { y: 2.6, h: 0.72 })), papier = st.add(permis(st.vue, st.mat)), bande = languette(st.root, st.mat)
    const va = (e) => { etape = e; u = 0 }
    const joue = (plans, fin) => { va('film'); recit.tais(); return st.film(plans, fin) }

    // ------------------------------------------------------------------ The lenses
    // They are aimed when they begin: by then everybody has moved.
    const vif = (l, f, plus = {}) => { const p = plan(l, { ...plus, from: LEVIER, to: LEVIER, start() { plus.start?.(); Object.assign(p, f()) } }); return p }
    const yeux = { [G]: 1.55, [K]: 1.42 }, tete = (id, bas = 0) => { const a = gens[id]; return { x: a.p.x, y: a.p.y + (yeux[id] ??= a.body?.eye ?? 1.5) - bas, z: a.p.z, yaw: a.tenu?.yaw ?? a.yaw } }
    const portrait = (id, s = 1, { d = 1.7, bas = 0, haut = 0.02, cote = 0.42 } = {}) => () => { const q = tete(id, bas); return { from: de(q, d, cote * s, haut), from2: de(q, d * 0.9, cote * 0.85 * s, haut), to: de(q, 0, 0, -0.04) } }
    const moi = (s = 1, d = 1.9) => () => { const h = st.hero(), q = { ...h, y: h.y + 1.42 }; return { from: de(q, d, 0.55 * s), from2: de(q, d * 0.9, 0.46 * s), to: de(q, 0, 0, -0.05) } }
    const lui = (s = 1) => portrait(G, s, { d: 1.8, bas: 0.32 })
    const cadre = (l, k, plus) => vif(l, l[0] === 'hero' ? moi(k % 2 ? 1 : -1) : l[0] === G ? lui(k % 2 ? -1 : 1) : portrait(l[0], k % 2 ? 1 : -1), { fov: 35, ...plus })
    const fixe = (from, to, plus) => () => ({ from, to, ...plus })
    const pt = (x, y, z) => ({ x, y, z })

    // ------------------------------------------------------------------ The visitors
    const chars = charrette(st.root, st.mat), malle = valise(st.root, st.mat), fardeau = palanche(st.root, st.mat)
    st.add(chars)
    chars.root.rotation.y = PI
    chars.root.visible = malle.root.visible = fardeau.root.visible = false
    const perche = st.add(lances(st.root, st.mat, { x: 3.1, z: 146.2, yaw: 0.24 })), enMain = st.add(lampeTenue(st.vue, st.mat))
    const attelage = { z: 105, v: 0, x: 0.3, but: 105 }
    function tracte(dt) {
      if (!chars.root.visible) return
      const q = attelage, d = max(0, min(q.but - q.z, q.v * dt))
      q.z += d
      chars.roule(-d)
      chars.root.position.set(q.x, 0, q.z)
      const a = gens[Z]
      if (!a || q.libre) return
      a.tenu = { x: q.x, y: 0, z: q.z + 2.12, yaw: PI, speed: d / max(dt, 1e-3) }
      a.pose.reach = [0, 1].map((i) => ({ hand: i, point: st.root.localToWorld(st.vue.position.clone().set(q.x + (i ? -0.27 : 0.27), 0.985, q.z + 2.4)), w: 1, pole: [i ? 0.5 : -0.5, -0.7, 0.2] }))
    }

    // ------------------------------------------------------------------- The opening
    function ouverture() {
      st.place(0.9, 126.7, vers({ x: 0.9, z: 126.7 }, st.coin.siege), 0)
      voile.vers(0, 1)
      joue([
        vif(null, fixe(pt(-3.2, 5.2, 119), pt(0.6, 1.2, 134), { from2: pt(-1.4, 2.6, 121.5), to2: pt(1.2, 1.4, 134) }), { fov: 50, seconds: 4.4, start: () => st.bell(98) }),
        cadre(c.ouvre[0], 0),
      ], () => {
        // The rest is said to a back: whoever plays is already trying the pole.
        va('essaie')
        but = c.essaie
        leves = 0
        recit.dis(c.ouvre.slice(1), () => { dit0 = true })
      })
    }
    let leves = 0, dit0 = false, linge = null, vue = null, feu = null, aller = false, assis = 0
    const suivant = (i) => {
      n = i
      run.place = i
      if (i > premier) ciel.vers(HEURES[i], 7)
      visites[ETAPES[i]]()
    }

    // ----------------------------------------------------------------- 1. She runs
    const visites = {
      sage() {
        va('sage')
        but = c.sage.but
        const h = st.hero()
        st.place(h.x, h.z, PI, 0)
        mets(K, { x: 0.7, z: 96, y: 0 }, PI)
        marche(K, { x: 0.35, y: 0, z: 129.5 }, 4.9, () => { if (etape !== 'sage') return; va('attend'); gens[K].pose_('essouffle'); face(K, st.hero()); recit.dis([c.sage.attend[0]]) })
        st.after(1.5, () => st.say(K, c.sage.crie[1], { urgent: true }))
        gens[K].mood('colère')
        linge = linges(st, [[1.1, 113], [-0.9, 116.5], [1.7, 119.5], [-1.4, 122.5]], { pose: st.coin.pile })
        st.add({ clear: linge.clear })
        for (const l of linge.tous) l.g.visible = false
      },
      // ------------------------------------------------------------ 2. It sneezes
      paille() {
        va('arrive')
        but = ''
        for (const i of TROIS) { mets(i, { x: 0, y: 0, z: 108 }, PI); gens[i].show(false) }
        mets(Z, { x: 0.3, y: 0, z: 107 }, PI)
        chars.root.visible = true
        Object.assign(attelage, { z: 111.5, but: 122.4, v: 2.3, libre: false })
        recit.dis([c.paille.arrive[0]])
        regarde()
      },
      // ---------------------------------------------------------- 3. It eats the order
      caporal() {
        va('trotte')
        but = ''
        mets(BETE, { x: 1.4, y: 0, z: 108 }, PI)
        marche(BETE, { x: 0.4, y: 0, z: 125.9, yaw: PI }, 3.1, () => { va('tire'); prise = mord = 0; but = c.caporal.but })
        recit.dis(c.caporal.arrive)
        regarde()
      },
      // ------------------------------------------------------- 4. Nothing holds him back
      valise() {
        va('feu')
        but = c.buche
        aller = false
        feu = buches(st, { feu: st.coin.feu, pieces: [[-1.5, 128.9, 0.5], [0.9, 132.1, -0.3], [1.5, 127.1, 1.2], [-3.1, 131.9, 0.2]].map(([x, z, yaw], i) => ({ g: st.barre.morceau(i), x, z, yaw })) })
        st.add({ clear: feu.clear })
        if (reste_) recit.dis([reste_])
        reste_ = null
        mets(M, { x: 0.2, y: 0, z: 101 }, PI)
        malle.root.visible = true
        gens[M].pose.carry = { object: malle.root, where: 'left', at: [0, -0.31, 0], turn: [0, PI / 2, 0] }
        // He has all the time he needs to change his mind, and so has the fire.
        marche(M, { x: 0.2, y: 0, z: 125.4 }, 1.55, () => { face(M, st.hero()); la = true })
        la = parti = false
      },
      // -------------------------------------------------------------------- 5. She asks
      azu() {
        va('banc')
        but = c.banc
        assis = 0
        ciel.vers(2, 9)
        st.marche(G, { ...st.coin.pousse, y: 0 }, 0.5, () => mets(G, st.coin.pousse, st.coin.pousse.yaw, 'siege'))
        mets(G, st.coin.pousse, st.coin.pousse.yaw, 'siege')
        mets(A, { x: 0.1, y: 0, z: 109 }, PI).show(true)
        fardeau.root.visible = true
        gens[A].pose.carry = { object: fardeau.root, where: 'chest', at: [0, 0.36, 0.055] }
        gens[A].pose.reach = [0, 1].map((i) => ({ hand: i, local: [i ? 0.3 : -0.3, 0.37, 0.03], w: 1, pole: [i ? 0.5 : -0.5, -0.8, 0.3] }))
        gens[A].show(false)
        fardeau.root.visible = false
        recit.dis(run.valise ? c.valise.apres : [])
      },
    }
    // Whoever comes, comes from behind: the player is turned to them.
    const regarde = (x = 0.3, z = 110) => { const h = st.hero(); st.place(h.x, h.z, vers(h, { x, z }), h.y) }
    const face = (id, q) => tourne(id, vers(gens[id].p, q), 5)

    function sagePasse() {
      va('passeK')
      run.sage = 1
      st.say(K, c.sage.passe[1], { urgent: true })
      gens[K].mood('joie')
      marche(K, [{ x: 0.2, y: 0, z: 134.5 }, { x: -5.4, y: 0, z: 147.6 }], 4.9, () => gens[K].show(false))
      st.after(1.6, () => ramasse(c.sage.apres))
    }
    function sageDessous() {
      run.sage = 0
      const a = gens[K]
      a.pose_(null)
      joue([
        cadre(c.sage.attend[1], 1, { fov: 33 }),
        vif(null, fixe(pt(-3.4, 0.9, 133.6), pt(0.3, 0.75, 130.9), { from2: pt(-3.1, 0.85, 133.4), to2: pt(0.3, 0.8, 131.6) }), { fov: 40, seconds: 2.5, start: () => { a.pose_('accroupi'); glisse = { a, de: 129.5, a_: 132.4, t: 0, s: 2.1 } } }),
      ], () => { a.pose_(null); marche(K, { x: -5.4, y: 0, z: 147.6 }, 4.9, () => a.show(false)); va('passeK'); st.after(0.4, () => ramasse(c.sage.dessous)) })
    }
    // She has lost half of her bundle, and there is wind.
    function ramasse(l) { va('linges'); but = c.linge; recit.dis(l) }
    let glisse = null

    // The straw. One hole breathes; each child found, the next one is quicker to move.
    let trou = 0, reste = 0, trouves = 0, ratees = 0, courses = null, pris = 0
    const atchi = (i) => {
      const q = chars.ou(i), h = st.hero()
      st.bell(620 + 90 * trouves)
      mot.root.position.set(q.x, 2.55, q.z)
      mot.root.rotation.y = Math.atan2(h.x - q.x, h.z - q.z)
      mot.dit(['Atchi !', 'Tchi !', 'Pfff… hi hi !'][trouves] ?? 'Tchi !', { color: '#ffe2a0', life: 0.9 })
      st.poussiere.spray({ x: q.x, y: q.y + 0.15, z: q.z }, { count: 12, color: 0xe3c36c, speed: 1.8, up: 1.7, size: 0.05, life: 0.8, fall: 4 })
    }
    function bouge() { trou = (trou + 1) % TOUR.length; reste = [3.8, 3.2, 2.7][trouves] ?? 3; chars.respire(TOUR[trou]); atchi(TOUR[trou]) }
    function cherche() { va('fouille'); but = c.paille.but; trou = -1; bouge() }
    function plonge(j) {
      const q = chars.ou(j), bon = j === TOUR[trou]
      sec = 0.55
      st.bell(bon ? 392 : 165)
      st.poussiere.spray({ x: q.x, y: q.y, z: q.z }, { count: 34, color: 0xe3c36c, speed: 3, up: 2.6, size: 0.06, life: 0.9, fall: 5 })
      if (!bon) { const l = c.paille.rate[ratees++ % 3]; st.say(l[0], l[1], { urgent: true }); reste = min(reste, 0.7); return }
      const id = TROIS[trouves++], a = gens[id], o = q.devant, d = plat(o, q) || 1, pose = { x: o.x + ((o.x - q.x) / d) * 0.5, y: 0, z: o.z + ((o.z - q.z) / d) * 0.5 }
      st.marches.delete(id)
      a.tenu = null
      a.libre = false
      a.show(true).put({ x: q.x, y: 1.35, z: q.z })
      a.saute(pose, { haut: 0.75, secondes: 0.62, done: () => { a.tenu = { ...pose, yaw: vers(pose, st.hero()), speed: 0 }; a.pose_(id === B ? 'mouche' : 'bras') } })
      const l = c.paille.sort[id]
      a.mood(l[2])
      st.say(id, l[1], { urgent: true })
      chars.respire(-1)
      reste = duree(l[1]) + 0.4
      st.after(1.9, () => marche(id, { ...ATTENTE[id], y: 0, yaw: PI }, 2.6))
      if (trouves === 3) { va('trois'); but = '' }
    }
    function fuite() {
      va('fuite')
      but = c.paille.but2
      pris = 0
      st.say(S, c.paille.fuite[1], { urgent: true })
      gens[S].mood('ruse')
      st.bell(523)
      courses = TROIS.map((id) => ({ id, i: 0, attend: RUSES[id].retard, fini: false }))
    }
    function court(dt, h) {
      for (const k of courses) {
        if (k.fini) continue
        const a = gens[k.id], r = RUSES[k.id], q = r.par[k.i], p = a.tenu
        if (plat(p, h) < 1.25 && u > 0.7) {
          k.fini = true
          pris++
          a.tenu = { ...p, yaw: vers(p, h), speed: 0 }
          a.pose_('bras')
          const l = c.paille.pris[k.id]
          a.mood(l[2])
          dits.push(l)
          st.bell(440 + 110 * pris)
          st.anneaux.ring({ x: p.x, y: 0.05, z: p.z }, 1.5, 0xffd58c, 0.45)
          st.poussiere.spray({ x: p.x, y: 0.1, z: p.z }, { count: 14, color: 0xe3c36c, speed: 2.2, up: 1.4, size: 0.06, life: 0.6, fall: 4 })
          continue
        }
        if ((k.attend -= dt) > 0) { a.tenu = { ...p, speed: 0 }; continue }
        const d = plat(p, q), s = r.vite * dt
        a.pose_(null)
        if (d <= s) {
          a.tenu = { ...p, x: q.x, z: q.z, speed: q.pause ? 0 : r.vite }
          if (q.pause) { k.attend = q.pause; a.pose_('accroupi') }
          if (++k.i < r.par.length) continue
          // At the line there is a foot. It belongs to somebody who sees nothing.
          k.fini = true
          run.pieds = (run.pieds || 0) + 1
          a.tenu = { ...a.tenu, speed: 0, yaw: vers(p, gens[G].p) }
          a.pose_('assis')
          a.mood('peine')
          st.bell(131)
          st.poussiere.spray({ x: q.x, y: 0.1, z: q.z }, { count: 16, color: 0xc9b78f, speed: 2, up: 1, size: 0.09, life: 0.7, fall: 4 })
          if (run.pieds === 1) dits.push(c.paille.pied)
          continue
        }
        a.tenu = { x: p.x + ((q.x - p.x) / d) * s, y: 0, z: p.z + ((q.z - p.z) / d) * s, yaw: vers(p, q), speed: r.vite }
      }
      // Each of them has something to say about it, one after the other.
      if (!recit.parle && dits.length) recit.dis([dits.shift()])
      if (courses.every((k) => k.fini) && !dits.length && !recit.parle && !fuitefin) { fuitefin = true; st.after(0.4, regardent) }
    }
    let fuitefin = false
    // Three noses under a pole, and what is on the other side.
    function regardent() {
      courses = null
      but = ''
      for (const id of TROIS) mets(id, { ...REGARD[id], y: 0 }, PI).mood('doute')
      st.place(-1.9, 129.3, PI, 0)
      mets(A, { x: -3.9, y: 0, z: 121.8 }, PI).mood('calme')
      { const p = devant(0, 2.75, 0), q = devant(0, 2.5, 0.85); mets(KO, { x: q.x, y: 0, z: q.z }, vers(q, p), 'accroupi') }
      const l = c.paille.pourquoi, nez = (id, s) => portrait(id, s, { d: 1.75, haut: -0.1, cote: 0.3 })
      joue([
        vif(l[0], nez(S, -1), { fov: 36 }),
      ], () => {
        // The glass of the gate goes from hand to hand; whoever plays aims it.
        st.masque(true)
        va('lunette')
        but = c.lunette
        const marmite = devant(0, 2.7, 0, 0.45), chaussures = devant(1, 1.98, 0.62, 0.1)
        vue = lunette(st, { oeil: pt(-0.15, 1.6, 129.9), cap: PI, cibles: [{ p: marmite, dit: [l[4]] }, { p: perche.p, dit: [c.paille.lances] }, { p: chaussures, dit: [l[5]] }] })
        st.add({ clear: vue.clear })
        dits = []
        recit.dis(l.slice(1, 3))
      })
    }
    let dits = []
    function entendu() {
      const l = c.paille.pourquoi
      vue.root.visible = false
      st.masque(false)
      joue([
        vif(l[6], portrait(B, 1, { d: 1.75, haut: -0.1, cote: 0.3 }), { fov: 34, plus: 0.5 }),
        // Somebody else has heard that.
        vif(null, portrait(A, 1, { d: 2.1, haut: 0.04 }), { fov: 32, seconds: 2.6, start: () => st.bell(196) }),
      ], () => {
        recit.dis(c.paille.rentrez)
        linge?.range(chars.root, 0, 1.42, 1.02)
        st.place(-1.9, 128.6, PI, 0)
        gens[A].show(false)
        for (const [i, id] of TROIS.entries()) marche(id, [{ x: -3 + i, y: 0, z: 123 }, { x: -1.6 + i * 1.2, y: 0, z: 96 }], 3.2 + 0.3 * i, () => gens[id].show(false))
        va('ouvrir')
        but = c.paille.leve
        Object.assign(attelage, { but: 122.4, v: 2 })
        merci = false
      })
    }
    let merci = false

    // The corporal. She chews, one pulls; she pulls, one lets go.
    let prise = 0, mord = 0, cede = 0
    const gueule = () => { const p = gens[BETE].p; return de({ x: p.x, z: p.z, yaw: gens[BETE].yaw }, 0.86, 0, 0.86) }
    function tire(dt, input, h) {
      const g = gueule(), pres = plat(h, g) < 1.75, tour = (u % 2.1), tend = tour > 1.25
      bande.root.visible = true
      const main = de({ x: h.x, z: h.z, yaw: vers(h, g) }, 0.42, 0.12, 1.02), loin = pres && input.held
      bande.tend(g, loin ? main : de(g, 0.34, 0, -0.16), loin && tend ? u : 0)
      const a = gens[BETE]
      a.tenu = { x: 0.4, y: 0, z: 125.9 - 0.34 * cede, yaw: PI, speed: 0 }
      cede += ((loin && tend ? 1 : 0) - cede) * (1 - exp(-dt * 9))
      if (pres) st.invite(st.touche(), c.caporal.tire, true)
      if (loin && !tend) { prise = min(1, prise + dt / 2.5); if (floor(prise * 8) !== floor((prise - dt / 2.5) * 8)) st.bell(262 + 180 * prise) }
      if (loin && tend) {
        mord += dt
        if (mord > 0.42) { mord = 0; prise = max(0, prise - 0.16); run.bouchees = (run.bouchees || 0) + 1; st.bell(98); st.poussiere.spray(g, { count: 14, color: 0xf0e4c6, speed: 2, up: 1.4, size: 0.05, life: 0.8, fall: 3 }) }
      } else mord = max(0, mord - dt)
      if (prise >= 1) lit()
      return { target: { ...g, y: 1.1 }, meter: prise, text: pres ? (tend ? c.caporal.lache : c.caporal.mache) : '', goal: but, hold: false }
    }
    function lit() {
      bande.root.visible = false
      const l = c.caporal.lit
      but = ''
      joue([
        vif(l[0], lui(1), { fov: 36 }),
        vif(l[1], moi(1, 1.7), { fov: 40, seconds: 5.2, start: () => { papier.montre(); st.masque(true) } }),
        vif(l[2], lui(-1), { fov: 36, start: () => { papier.cache(); papier.root.visible = false; st.masque(false) } }),
        vif(l[3], moi(-1, 1.8), { fov: 36 }),
        vif(c.caporal.elan, fixe(pt(1.8, 0.7, 119.4), pt(0, 0.85, 113.6), { from2: pt(1.3, 0.55, 117.7) }), { fov: 38, plus: 0.9, start: () => marche(BETE, { x: 0, y: 0, z: 113.4 }, 5, () => tourne(BETE, PI, 9)) }),
      ], () => {
        const h = st.hero()
        st.place(h.x, h.z, PI, 0)
        va('elan')
        but = c.caporal.but2
        for (const s of [0.2, 0.75, 1.3]) st.after(s, () => { st.bell(123); const p = gens[BETE].p; st.poussiere.spray({ x: p.x, y: 0.05, z: p.z - 0.5 }, { count: 12, color: 0xc9b78f, speed: 2.4, up: 1.4, size: 0.1, life: 0.7, fall: 4 }) })
        st.after(1.9, () => { va('charge'); marche(BETE, { x: 0, y: 0, z: 127.6 }, 8.4, contre) })
      })
    }
    // Lifted or not, that pole ends the same way.
    function contre() {
      but = ''
      const levee = st.leve_() > 0.72
      run.chevre = levee ? 1 : 0
      if (!levee) return joue([
        vif(null, fixe(pt(2.9, 0.45, 135.4), pt(-0.2, 0.95, 130.4), { from2: pt(3.1, 0.6, 136.2), to2: pt(-0.2, 1.3, 131) }), { fov: 52, seconds: 2.3, start: () => marche(BETE, { x: 0, y: 0, z: 130.5 }, 8.4, () => { st.casse(1, 0); secousse = 1; marche(BETE, { x: 0.6, y: 0, z: 136 }, 5, () => marche(BETE, { x: -1.6, y: 0, z: 127.4, yaw: 0.4 }, 2.2)) }) }),
      ], () => ruines(c.caporal.net))
      const l = c.caporal.sort, ici = st.hero()
      st.place(ici.x, ici.z, vers(ici, gens[G].p), 0)
      joue([
        vif(null, fixe(pt(3.2, 0.7, 134.6), pt(0, 0.8, 130.4), { to2: pt(0, 0.8, 137) }), { fov: 50, seconds: 1.5, start: () => marche(BETE, { x: 0, y: 0, z: 143 }, 8.4, () => tourne(BETE, 0, 8)) }),
        vif(l[0], moi(1), { fov: 36 }), vif(l[1], lui(1), { fov: 36, plus: 0.1 }),
        vif(null, fixe(pt(-1.7, 0.5, 126.9), pt(0.3, 1.05, 131.4), { from2: pt(-2, 0.6, 126.3) }), { fov: 58, seconds: 2.9, start: () => { barre.leve(0); marche(BETE, { x: 0, y: 0, z: 131.7 }, 9.4, () => { st.casse(-1, 0); secousse = 1; marche(BETE, { x: 0.9, y: 0, z: 125.6, yaw: PI + 0.5 }, st.calme ? 5 : 3.4) }) } }),
      ], () => ruines(c.caporal.apres))
    }
    function ruines(l) {
      va('ruines')
      reste_ = l[1]
      st.after(0.7, () => joue([vif(l[0], lui(1), { fov: 35 }), vif(null, fixe(pt(-4.2, 1.9, 121.6), pt(0.5, 0.7, 130), { from2: pt(-3.6, 1.7, 122.4) }), { fov: 46, seconds: 2.2 })], () => {
        const h = st.hero()
        st.place(h.x, min(h.z, 129.2), PI, 0)
        marche(BETE, [{ x: -4.6, y: 0, z: 125.6 }, { x: -6.6, y: 0, z: 112 }], 1.5, () => gens[BETE].show(false))
        suivant(3)
      }))
    }

    let reste_ = null, la = false, parti = false
    // The man with the suitcase. Nobody stops him: he would like somebody to.
    let pas = 0, bloc = 0, ouvreK = 0, ouvreBut = 0
    function passe(dt, h) {
      const a = gens[M], p = a.tenu, devant = h.z > p.z - 0.3 && h.z - p.z < 1.75 && abs(h.x - p.x) < 1.15
      if (devant) { bloc += dt; a.tenu = { ...p, speed: 0, yaw: p.yaw + clamp(Math.atan2(sin(vers(p, h) - p.yaw), Math.cos(vers(p, h) - p.yaw)), -2.5 * dt, 2.5 * dt) } }
      else if (p.z < 131.3) a.tenu = { ...p, z: p.z + 0.85 * dt, yaw: p.yaw + (PI - p.yaw) * min(1, 4 * dt), speed: 0.85 }
      else { pas += dt; a.tenu = { ...p, speed: 0 } }
      if (bloc > 2.4) return montre('reste')
      if (pas > 1.7) return montre('large')
      return { target: { x: p.x, y: 1.7, z: p.z }, text: '', goal: but, hold: false }
    }
    function montre(cas) {
      run.valise = cas === 'reste' ? 2 : 1
      but = ''
      const a = gens[M], h = st.hero(), sens = cas === 'reste' ? vers(a.tenu, h) : 0
      a.tenu = { ...a.tenu, speed: 0, yaw: sens }
      const q = { ...a.tenu, yaw: sens }, sol = de(q, 0.62)
      if (cas === 'large') { const s = de(q, 2.4, 0.5); st.place(s.x, s.z, vers(s, q), 0) }
      const l = c.valise.ouvre, dedans = () => ({ from: de(q, 2.35, 0.5, 1.12), from2: de(q, 2.05, 0.36, 1.04), to: de(q, 0.45, 0, 0.56) })
      joue([
        cadre(c.valise[cas], 1),
        vif(null, dedans, { fov: 42, seconds: 3, start: () => { a.pose.carry = null; a.pose_('genou'); st.after(0.07, () => { st.root.add(malle.root); malle.root.position.set(sol.x, 0.19, sol.z); malle.root.rotation.set(0, sens + PI, 0); ouvreBut = 1; st.bell(220) }) } }),
      ], () => {
        va('lampe')
        lampeVue = { from: de(q, 1.85, 0.2, 1.24), to: de(q, 0.42, 0.06, 0.74), fov: 56 }
        main_ = 0
        st.masque(true)
        recit.dis([l[0]])
      })
      suite_ = () => joue([
        vif(l[3], portrait(M, 1, { bas: 0.5 }), { fov: 33, plus: 0.6 }),
      ], () => {
        ouvreBut = ouvreK = 0
        malle.ouvre(0)
        a.pose_(null)
        a.pose.carry = { object: malle.root, where: 'left', at: [0, -0.31, 0], turn: [0, PI / 2, 0] }
        marche(M, [{ x: 0.9, y: 0, z: 124 }, { x: 0.2, y: 0, z: 66 }], 1.9, () => a.show(false))
        malle.vide(false)
        suivant(4)
      })
      return { hold: true, view: der ?? undefined, text: '', goal: '' }
    }

    let lampeVue = null, main_ = 0, suite_ = null, ditL = false
    // Nine years old, eight lanterns, and a question nobody has answered all evening.
    // He hears her first. She is seen from the bench, by whoever turns their head.
    function venirA() {
      gens[A].show(true)
      fardeau.root.visible = true
      mets(A, { x: 0.1, y: 0, z: 106 }, PI)
      marche(A, { x: 0.1, y: 0, z: 125.4 }, 1.9)
      st.bell(147)
      recit.dis([c.azu.vient])
    }
    function arriveA() {
      st.place(0.5, 127.6, 0, 0)
      const p = gens[A].tenu
      if (p.z < 121.5) { mets(A, { x: 0.1, y: 0, z: 121.5 }, PI); marche(A, { x: 0.1, y: 0, z: 125.4 }, 1.9) }
      joue([
        vif(null, () => { const p = gens[A].p; return { from: pt(p.x - 2.1, 0.55, p.z + 1.9), from2: pt(p.x - 1.9, 0.6, p.z + 3.6), to: pt(p.x, 0.95, p.z + 0.6), to2: pt(p.x, 1, p.z + 2.6) } }, { fov: 44, seconds: 2.4, start: () => st.masque(true) }),
        vif(c.azu.dit, () => { mets(A, { x: 0.1, y: 0, z: 125.4 }, PI); return portrait(A, 1, { d: 2.5, haut: -0.12, cote: 0.35 })() }, { fov: 34, plus: 1.9, start: () => { silence = 0 } }),
      ], () => va('sort'))
    }

    let oeilB = 0, attenteB = false, attrape = false, vueA = -1, rue = 0, suitA = 0
    // ------------------------------------------------------------- What a player would do
    st.etat = () => ({ etape, n: n + 1, u: +u.toFixed(1), x: +st.hero().x.toFixed(1), z: +st.hero().z.toFixed(1), ...(etape === 'feu' && { feu: feu.n, tient: !!feu.tient, but: Object.values(feu.but(st.hero())).map((v) => +v.toFixed(1)).join() }) })
    st.aide = () => {
      const h = st.hero(), aLever = { go: { x: LEVIER.x, z: LEVIER.z }, stop: 0.5, act: st.pres(h), hold: true }
      if (etape === 'sage' || etape === 'attend' || etape === 'ouvrir' || etape === 'elan' || etape === 'charge') return aLever
      if (etape === 'essaie') return leves >= 7 ? {} : aLever
      if (etape === 'linges') { const q = linge.but(h); return linge.fini ? {} : { go: q, stop: 0.5, sprint: true } }
      if (etape === 'lunette') return vue.aide()
      if (etape === 'feu') return feu.fini ? {} : { go: feu.but(h), stop: feu.tient ? 1.4 : 0.8, act: !!feu.pres(h) && Math.random() < 0.3 }
      if (etape === 'lampe') return { act: u > 1.2 && Math.random() < 0.2, x: main_ === 1 ? 0.6 : 0 }
      if (etape === 'banc') return assis ? { x: oeilB > -0.3 ? 1 : 0, act: vueA > 6 && Math.random() < 0.1 } : { go: st.coin.place, stop: 1, act: plat(h, st.coin.place) < 1.6 && Math.random() < 0.3 }
      if (etape === 'fouille') { const q = chars.ou(TOUR[trou]), d = plat(h, q.devant), cote = q.devant.x > attelage.x ? 1 : -1, contourne = (h.x - attelage.x) * cote < 0.6 && abs(q.devant.x - attelage.x) > 0.5; return { go: contourne ? { x: attelage.x + 1.9 * cote, z: attelage.z - 2.5 } : q.devant, stop: 0.45, act: d < 0.9 && sec <= 0 } }
      if (etape === 'fuite') { const k = courses?.filter((q) => !q.fini).map((q) => gens[q.id].tenu).sort((a, b) => b.z - a.z)[0]; return k ? { go: { x: k.x, z: k.z + 0.5 }, stop: 0.2, sprint: true } : {} }
      if (etape === 'tire') { const g = gueule(); return { go: { x: g.x, z: g.z + 0.85 }, stop: 0.35, act: plat(h, g) < 1.6 && u % 2.1 < 1.2, hold: true } }
      if (etape === 'passe') return { go: { x: 4.2, z: 127 }, stop: 0.6 }
      return {}
    }
    if (premier) { voile.vers(0, 1); st.place(0.9, 126.7, PI, 0); suivant(premier) } else ouverture()

    return {
      update(dt, time, input = {}) {
        u += dt
        silence += dt
        sec -= dt
        const film = st.update(dt, time, input), h = st.hero()
        recit.update(dt)
        tracte(dt)
        fardeau.update(dt, time, gens[A] && etape !== 'sort' ? 0.5 : 0)
        if (glisse) { const g = glisse; g.t += dt; const k = doux(g.t / g.s); g.a.tenu = { x: 0.35, y: 0, z: mix(g.de, g.a_, k), yaw: PI, speed: 0 }; if (k >= 1) glisse = null }
        if (ouvreK !== ouvreBut) { ouvreK = clamp(ouvreK + dt / 0.9, 0, ouvreBut); malle.ouvre(doux(ouvreK)) }
        secousse *= exp(-dt * 5)
        const tient = !film && input.held && st.pres(h)
        const k = st.levier(dt, tient, [gens[K]?.tenu, gens[Z] && !attelage.libre ? { x: attelage.x, z: attelage.z } : null, gens[Z]?.tenu, gens[BETE]?.tenu])
        if (film) {
          der = film.view
          if (secousse > 0.02 && der && !st.calme) { const s = 0.09 * secousse; der = { ...der, from: { x: der.from.x + s * sin(time * 71), y: der.from.y + s * sin(time * 83), z: der.from.z } } }
          if (papier.root.visible && der) st.tiens(der)
          voile.suit(der?.from ?? h)
          return st.cine({ ...film, view: der })
        }
        voile.suit(st.game.camera?.position ?? h)
        if (papier.root.visible) { papier.cache(); papier.root.visible = false }
        if (fini) return { done: true }
        const vueLevier = { target: { ...LEVIER, y: 1.3 }, goal: but, text: '', hold: false }
        if (st.pres(h) && !barre.cassee && ['essaie', 'sage', 'attend', 'ouvrir', 'elan', 'charge'].includes(etape)) st.invite(st.touche(), c.leve, true)
        if (etape === 'essaie') {
          // He talks about it, and meanwhile one learns what it weighs.
          if (k > 0.94) { const avant = leves; leves = min(7, leves + dt); if (avant < 7 && leves >= 7) { st.bell(523); gens[G].gesture('oui') } }
          if (dit0 && (leves >= 7 || u > 40)) suivant(0)
          return leves >= 7 ? { goal: '', text: '', hold: false } : { ...vueLevier, goal: leves > 0.3 ? c.tiens : c.essaie, meter: leves > 0 ? leves / 7 : undefined }
        }
        if (linge && !vue) { for (const l of linge.tous) if (!l.g.visible && !l.pris && gens[K]?.tenu?.z > l.z + 0.4) { l.g.visible = true; l.y = 1.1 } linge.update(dt, time, h) }
        if (etape === 'linges') {
          if (linge.fini && !recit.parle) { suivant(1); return { goal: '', text: '', hold: false } }
          const porte = linge.n === linge.tous.length
          return { goal: linge.fini ? '' : porte ? c.pile : c.linge, text: linge.fini ? '' : linge.n + ' / ' + linge.tous.length, target: linge.fini ? undefined : linge.but(h), hold: false }
        }
        if (etape === 'lunette') {
          const r = vue.update(dt, time, input)
          der = r.view
          st.tiens(der)
          if (r.vu) dits.push(...r.vu.dit)
          if (!recit.parle && dits.length) recit.dis([dits.shift()])
          else if (!recit.parle && !vue.reste) { entendu(); return { hold: true, view: der, text: '', goal: '' } }
          return { hold: true, view: der, goal: but, text: 3 - vue.reste + ' / 3', meter: r.k || undefined }
        }
        if (etape === 'feu') {
          feu.update(dt, time, h)
          st.coin.attise(feu.n / 4)
          st.foyer.k = 1 + 0.9 * (feu.n / 4)
          // One hears him before one sees him.
          if (!parti && !recit.parle && gens[M].tenu.z > 109) { parti = true; recit.dis(c.valise.arrive, () => { aller = true }) }
          const p = feu.pres(h)
          if (p) { st.invite(st.touche(), p === 'feu' ? c.jette : c.ramasse); if (input.pressed) feu.agit(h) }
          if (aller && la && (feu.fini || (u > 60 && !feu.tient))) { va('passe'); but = c.valise.but; pas = bloc = 0; return { goal: but, text: '', hold: false } }
          return { goal: feu.fini ? '' : c.buche, text: feu.fini ? '' : feu.n + ' / 4', target: feu.fini ? undefined : feu.but(h), hold: false }
        }
        if (feu) feu.update(dt, time, h)
        if (etape === 'lampe') {
          der = lampeVue
          st.tiens(der)
          enMain.update(dt, time, main_ === 1 ? input.x || 0 : 0)
          const l = c.valise.ouvre
          if (main_ === 0) { st.invite(st.touche(), c.souleve); if ((input.pressed && u > 0.6) || u > 9) { main_ = 1; u = 0; malle.vide(true); enMain.montre(); st.bell(330); ditL = false } }
          else if (main_ === 1) { if (!ditL) { u = 0; if (!recit.parle) { ditL = true; recit.dis([l[1], l[2]]) } } if (u > 2.4) st.invite(st.touche(), c.rends); if ((u > 2.4 && input.pressed) || (u > 12 && !recit.parle)) { main_ = 2; u = 0; enMain.rend(); st.bell(247) } }
          else if (u > 0.9 && !recit.parle) { malle.vide(false); st.masque(false); suite_() }
          return { hold: true, view: der, goal: '', text: '' }
        }
        if (etape === 'banc') {
          const q = st.coin.place
          // The lens blurs what lies beyond a hero who stands within three metres: once
          // seated, the hidden body waits farther off, where it will get up.
          if (!assis) {
            const pres = plat(h, q) < 1.7
            if (pres) st.invite(st.touche(), c.assieds)
            if (pres && input.pressed) { assis = 1; u = 0; oeilB = 0; st.place(0.5, 127.6, 0, 0); st.masque(true); st.bell(196); if (!recit.parle) recit.dis([c.azu.nuit]); else attenteB = true }
            return { goal: c.banc, text: '', target: { x: q.x, y: 1.1, z: q.z }, hold: false }
          }
          if (attenteB && !recit.parle) { attenteB = false; recit.dis([c.azu.nuit]) }
          // One sees the street, and him, if one turns one's head.
          oeilB += ((clamp(input.x || 0, -1, 1) > 0 ? -0.45 : clamp(input.x || 0, -1, 1) < 0 ? 1.05 : oeilB) - oeilB) * (1 - exp(-dt * 1.9))
          // Once she is there, the eyes keep her: she grows with every step.
          suitA += ((vueA > 0.8 && oeilB < -0.3 ? 1 : 0) - suitA) * (1 - exp(-dt * 1.8))
          const o = { x: q.x, y: 1.16, z: q.z }, pa = gens[A].tenu ?? gens[A].p, a = mix(q.yaw + 0.12 + oeilB, Math.atan2(o.x - pa.x, o.z - pa.z) + 0.03, suitA), loin = mix(16, max(3, plat(o, pa)), suitA)
          der = { from: o, to: { x: o.x - loin * sin(a), y: 1.16 + mix(0.93 * (1 - clamp(oeilB)), 0.05, suitA), z: o.z - loin * Math.cos(a) }, fov: mix(56, 21, suitA) }
          if (oeilB > 0.7 && !attrape && !recit.parle) { attrape = true; u = min(u, 5); recit.dis([c.azu.banc]) }
          const face = oeilB < -0.3
          rue += face ? dt : 0
          if (vueA < 0) {
            if (u > 1.4 && !face) st.invite('▶', c.rue)
            if (!attenteB && !recit.parle && u > 4 && (rue > 1.6 || u > 11)) { vueA = 0; venirA() }
          } else {
            vueA += dt
            const la = gens[A].tenu.z > 117.5
            if (la) st.invite(st.touche(), c.debout)
            else if (!face) st.invite('▶', c.rue)
            if ((la && input.pressed && !recit.parle) || vueA > 15) { arriveA(); return { hold: true, view: der, text: '', goal: '' } }
          }
          return { hold: true, view: der, goal: '', text: '' }
        }
        if (etape === 'sage') { if (gens[K].tenu.z > 126.6 && k > 0.72) sagePasse(); return vueLevier }
        if (etape === 'attend') { if (k > 0.72) { gens[K].pose_(null); sagePasse() } else if (u > 6.5) { sageDessous(); return { hold: true, view: der ?? undefined, text: '', goal: '' } } return vueLevier }
        if (etape === 'arrive') { if (attelage.z >= attelage.but - 0.01) { va('eternue'); chars.respire(2); atchi(2); cherche(); recit.dis([c.paille.arrive[1]]) } }
        if (etape === 'fouille' || etape === 'trois') {
          reste -= dt
          if (etape === 'trois') { if (reste < -1.2) fuite(); return { goal: '', text: '', hold: false } }
          if (reste <= 0) bouge()
          const q = [0, 1, 2, 3, 4].map((i) => [plat(h, chars.ou(i).devant), i]).sort((a, b) => a[0] - b[0])[0]
          if (q[0] < 1.15) { st.invite(st.touche(), c.paille.fouille); if (input.pressed && sec <= 0) plonge(q[1]) }
          return { goal: but, text: trouves + ' / 3', hold: false }
        }
        if (etape === 'fuite') { if (courses) court(dt, h); return { goal: but, text: pris + ' / 3', hold: false } }
        if (etape === 'ouvrir') {
          // He only pulls when the way is open; once under it, he goes through.
          const engage = attelage.z > 127.4
          attelage.but = k > 0.72 || engage ? 146 : min(attelage.z, 122.4)
          if (attelage.z > 124.5 && !merci && !recit.parle) { merci = true; st.say(Z, c.paille.merci[1], { urgent: true }) }
          if (attelage.z > 135.5 && merci) { but = ''; va('repos'); st.after(2.4, () => suivant(2)) }
          return vueLevier
        }
        if (etape === 'tire') return tire(dt, input, h)
        if (etape === 'elan' || etape === 'charge') return vueLevier
        if (etape === 'passe') return passe(dt, h)
        if (etape === 'sort') { if (!ferme && silence > 3.6) { ferme = true; u = 0; voile.vers(1, 1.5) } if (ferme && u > 1.6) fini = true; return { hold: true, view: der ?? undefined, text: '', goal: '' } }
        // Out there is not for whoever keeps the gate.
        if (barre.cassee && h.z > 134) st.place(h.x, 133, 0, 0)
        return { goal: but, text: '', hold: false }
      },
      clear() { for (const a of Object.values(gens)) { a.pose.carry = null; a.pose.reach = null } st.clear() },
    }
  },
}
