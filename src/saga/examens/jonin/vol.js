import './ici.js'
import { V, PI, clamp, sin, cos } from '../../../geo.js'
import { Group } from 'three'
import { monte, P, Y, C, de, vers, terre, T, I, group } from './lieu.js'
import { bande, plat } from './bande.js'
import { route, voit } from './rues.js'
import { sac, morceau, biscuit } from '../modeles/sucre.js'
import { ordre, air, numeros } from '../modeles/enfants.js'
import { DRAPS } from '../modeles/quartier.js'
import { vivants } from '../modeles/tenue.js'
import { duree } from '../chunin/salle.js'
import { cris } from '../textes/jonin.js'
import { lacets } from './lacets.js'

// « Au voleur ! » Eight children who will not leave a bench, a bag of sugar, and
// legs. Each of them catches people in a way of their own, and the only thing to
// do well tonight is to be caught. They must never see it is on purpose.
const c = cris.vol, { hypot, atan2, max, min, exp, abs } = Math
const [A, D, K, B, PI_, M, S, O] = ordre
const loc = (p) => ({ x: p.x - C.x, z: p.z - C.z })
// Where one meets them, in metres of the set.
const POSTE = { 1: { x: -9.4, z: 26.5 }, 2: { x: 0.4, z: 32.4 }, 3: { x: 15.6, z: 28.0 }, 5: { x: 9.4, z: 13.15 }, 6: { x: 5.7, z: 24.35, y: 0.98 } }
const COINS = [[-3.5, 27.4], [-4.1, 22.6], [3.3, 27.2], [14.6, 26.6], [-4.0, 12.4], [15.4, 12.6], [-15.4, 27.6], [3.4, 40.4], [-3.6, 40.9], [16.2, 19.2]]
const PUITS = { x: 9, z: 17.6 }
// Around the well, a lump of sugar each.
const SIEGES = [0.2, 1.0, 1.75, 2.5, -0.55, -1.3, -2.1, -2.85].map((a) => ({ x: PUITS.x + 1.26 * sin(a), z: PUITS.z + 1.26 * cos(a), yaw: a + PI }))
export const MARE = { x: 0, z: 6, r: 2.75 }

export default {
  id: 'vol',
  name: 'Au voleur !',
  goal: c.but,
  start(ctx) {
    const RANG = ordre.map((_, i) => ({ x: -3.6 + i * 0.68, z: 43.5 - 0.12 * sin(i * 2.2), yaw: PI }))
    const st = monte(ctx, 'vol', { heure: 1, flaques: [[MARE.x, MARE.z, MARE.r], [-6, 10.6, 0.7], [16.9, 23, 0.8]], depart: { x: 2.4, z: 44.7, yaw: 0 } }), { run, gens, mets, marche, face, plan, recit, voile, game } = st
    const troupe = bande(st, { ou: RANG }), { tous, cpt } = troupe
    let etape = 'noir', u = 0, t = 0, texte = '', but = c.but, lent = 0, vus = run.vus ? Math.min(2, run.vus) : 0, dernier = 0, pris = 0, prise = null, aide = 0, soir = 1, haut = 0
    const etat = tous.map(() => ({ e: 'attend', t: 0, pas: null, v: null }))
    mets(T, P(-4.7, 44.4), vers(P(-4.7, 44.4), P(0, 43.6)), 'bras').mood('ruse')
    mets(I, P(3.45, 47.2), 0, null).mood('calme')
    for (const [i, q] of RANG.entries()) troupe.mets(i, P(q.x, q.z), q.yaw, [null, 'bras', null, 'tient', null, null, 'hanches', null][i])

    // ------------------------------------------------------------------- The sugar
    const butin = group(st.root), poche = sac(butin, st.mat), lumps = tous.map(() => morceau(new Group(), st.mat)), gateau = biscuit(new Group(), st.mat)
    const SUR = P(3.0, 46.32, 0.765)
    butin.position.set(SUR.x, SUR.y, SUR.z)
    butin.rotation.y = PI + 0.3
    let vole = false
    function porte(time) {
      if (!vole) return
      const h = st.hero(), v = min(1, h.speed / 6)
      butin.visible = !(etape === 'film' || etape === 'seuil') && game.posture?.visible !== false
      butin.position.set(h.x + 0.24 * cos(h.yaw) + 0.05 * sin(h.yaw), h.y + 0.62 + (st.calme ? 0 : 0.05 * v * abs(sin(time * 11))), h.z - 0.24 * sin(h.yaw) + 0.05 * cos(h.yaw))
      butin.rotation.set(0.25 * v * sin(time * 11), h.yaw - PI / 2, 0.2)
      poche.scale.setScalar(1 - 0.045 * pris)
    }

    // ------------------------------------------------------------------- The shots
    const HE = P(2.4, 44.7), is = { ...P(3.45, 47.2), yaw: 0 }, tk = { ...P(-4.7, 44.4), yaw: vers(P(-4.7, 44.4), P(0, 43.6)) }
    const enf = (i, d, cote, h, extra = {}) => { const q = { ...P(RANG[i].x, RANG[i].z), yaw: PI }; return { from: de(q, d, cote, h), from2: de(q, d - 0.12, cote * 0.92, h - 0.02), to: de(q, 0, 0.02, extra.y ?? 0.98), fov: 31, ...extra } }
    const joue = (plans, fin) => { etape = 'film'; u = 0; texte = ''; return st.film(plans, fin) }
    function ouverture() {
      voile.vers(0, 1)
      cpt.montre(false)
      joue([
        plan(null, { from: P(-9.6, 48.4, 5.6), from2: P(-7.4, 48.0, 3.4), to: P(2, 34, 1.4), to2: P(0.6, 42, 1.0), fov: 46, seconds: 3.4, start: () => gens[I].gesture('montre') }),
        plan(c.ouvre[0], { start: () => st.masque(true), from: de(is, 2.5, -0.95, 1.5), from2: de(is, 2.2, -0.8, 1.46), to: de(is, 0, -0.08, 1.36), fov: 34, plus: 0.1 }),
      ], () => { etape = 'lacets'; u = 0; st.masque(true); lace.taille = (b) => troupe.tete(b.i).y - b.a.p.y; suivant() })
    }

    // ------------------------------------------------------------------- The laces
    // Everything they are afraid of is said at the height of their knees.
    const lace = lacets(st), suite = []
    const NOEUDS = [
      { i: 2, dit: [1, 2] },
      { i: 1, dit: [3] }, { i: 1, pied: 0 },
      { i: 6, dit: [4] }, { i: 6, pied: 0 },
      { i: 7, dit: [5, 6] }, { i: 7, double: true },
    ]
    let noeud = -1, attend = 0
    const pose0 = (i) => ({ ...P(RANG[i].x, RANG[i].z), yaw: PI })
    // A foot that goes away: a small step back, on the heels.
    const fuit = new Map()
    function recule(i, de = 0.13) { if (tous[i].a.tenu && ['lacets', 'film'].includes(etape)) fuit.set(i, { t: 0, de, z: tous[i].a.tenu.z }) }
    const EFFET = {
      2: () => { for (const i of [2, 1, 3]) st.after(0.12 * (3 - i), () => recule(i, 0.1)); st.bell(147) },
      3: () => st.after(1.5, () => { recule(1, 0.16); if (tous[1] === lace.b && lace.defait()) st.bell(196) }),
      5: () => { tous[7].a.gesture('leve'); st.bell(1047) },
      6: () => { for (const i of [0, 1, 2, 3, 4, 5]) st.after(5.0 + 0.07 * i, () => recule(i, 0.12)) },
    }
    function suivant() {
      const n = NOEUDS[++noeud]
      attend = 0
      if (!n) return void lace.range()
      lace.vise(tous[n.i], { pied: n.pied ?? 1, chausse: n.i === 7, double: n.double })
      for (const k of n.dit ?? []) suite.push(k)
    }
    function nouer(dt, time, input) {
      for (const [i, f] of fuit) {
        f.t += dt
        const k = clamp(f.t / 0.28), a = tous[i].a
        a.tenu = { ...a.tenu, z: f.z - f.de * k * (2 - k), y: Y + 0.05 * sin(PI * k) }
        if (k >= 1) fuit.delete(i)
      }
      if (!recit.parle && suite.length) { const k = suite.shift(); recit.dis([c.ouvre[k]], null, { 0: EFFET[k] }) }
      if (noeud < NOEUDS.length) {
        lace.noue(input, dt)
        lace.invite(c.noue)
        if (lace.fini && (attend += dt) > 0.35) suivant()
      } else if (!recit.parle && !suite.length) return defi()
      // The last one tied, one stands up, and listens to the end.
      const debout = noeud >= NOEUDS.length
      if (debout) leve = clamp(leve + dt / 1.1)
      const v = lace.b ? lace.vue(dt, time) : dernierVue
      dernierVue = v
      const m = leve * leve * (3 - 2 * leve), r = { from: { x: v.from.x, y: v.from.y + 0.62 * m, z: v.from.z + 0.5 * m }, to: { x: v.to.x + (P(-0.6, 0).x - v.to.x) * m, y: v.to.y + 0.5 * m, z: v.to.z }, fov: 56 + 2 * m }
      st.tiens(r, 56)
      lace.mains(dt, time)
      return { hold: true, goal: c.butLacets, text: '', view: r }
    }
    let leve = 0, dernierVue = null
    function defi() {
      lace.oublie()
      for (const [i, q] of RANG.entries()) if (!tous[i].a.tenu) troupe.mets(i, P(q.x, q.z), q.yaw)
      joue([plan(c.ouvre[7], { from: P(-3.0, 45.9, 1.55), from2: P(-3.2, 45.7, 1.52), to: de(tk, 0, 0, 1.36), fov: 31, plus: 0.3, start: () => gens[T].gesture('montre') })], () => { etape = 'prends'; u = 0; st.masque(true) })
      return null
    }
    // The bag, the hand of the man who writes, and nobody who looks.
    function tente(input) {
      const k = clamp(u / 1.2)
      st.invite(st.touche(), c.prends)
      if ((input.pressed && u > 0.25) || u > 16) return prends()
      return st.cine({ view: { from: P(2.5 + 0.05 * k, 44.9, 1.42 - 0.1 * k), to: P(3.05, 46.4, 0.88), fov: 40 - 6 * k } }, { goal: c.but })
    }
    const PLACES = { 0: COINS[2], 1: POSTE[1], 2: POSTE[2], 3: POSTE[3], 5: POSTE[5], 6: POSTE[6] }
    function eparpille() {
      for (const b of tous) {
        const q = PLACES[b.i], z = etat[b.i]
        z.e = 'attend'
        b.a.pose_(null).mood('joie')
        if (!q) continue
        const p = Array.isArray(q) ? P(q[0], q[1]) : P(q.x, q.z)
        b.a.tenu = null
        b.a.put({ ...p, y: Y + (q.y ?? 0), yaw: 0 })
        if (q.y) b.a.tenu = { ...p, y: Y + q.y, yaw: vers(p, P(0, 34)), speed: 0 }
      }
    }
    function prends() {
      vole = true
      st.bell(784)
      gens[I].mood('peur')
      const [c0, c1, ...apres] = c.cri, devant = P(1.2, 41.2)
      joue([
        plan(c0, { from: P(4.3, 43.3, 1.5), from2: P(4.2, 43.7, 1.5), to: de(is, 0, 0, 1.42), fov: 36, plus: 0.1, start: () => { gens[I].gesture('appelle'); mets(I, P(3.45, 47.2), 0, 'leve').mood('colère') } }),
        // He is not angry at all. He only has to say so to somebody.
        plan(c1, { from: de(is, 1.6, -0.75, 1.5), from2: de(is, 1.5, -0.7, 1.5), to: de(is, 0, 0, 1.44), fov: 28, start: () => mets(I, P(3.45, 47.2), 0, 'bras').mood('ruse') }),
        // Nobody has told them anything, and they are all standing on their toes.
        plan(null, { from: P(-2.2, 44.5, 1.0), from2: P(-1.7, 44.8, 1.04), to: P(-3.2, 43.4, 0.98), to2: P(-1.6, 43.4, 0.98), fov: 46, seconds: 1.5, start: () => { for (const b of tous) st.after(0.09 * b.i, () => { b.a.mood(b.i === 5 ? 'calme' : 'joie').pose_(b.i ? null : 'arme'); recule(b.i, -0.12); st.bell(392 + 40 * b.i) }); tous[0].a.gesture('appelle') } }),
      ], () => {
        st.masque(false)
        fuit.clear()
        eparpille()
        tous[4].a.tenu = null
        tous[4].a.put({ ...P(-2.6, 45.6), yaw: 0 })
        etat[4].t = 7
        st.place(devant.x, devant.z, 0, Y)
        mets(T, P(12.6, 20.4), vers(P(12.6, 20.4), P(0, 30)), 'hanches').mood('joie')
        jeu()
        // They say who does what behind your back, while you run.
        recit.dis(apres, null, { 1: () => { etat[4].t = 0 } })
      })
    }
    function jeu() {
      etape = 'jeu'
      u = 0
      but = c.regle
      aide = 14
      vole = true
      cpt.montre()
      cpt.tous('la')
      tous[4].a.tenu = null
      etat[4].e = etat[7].e = 'court'
      const q = P(-1.6, 45)
      tous[7].a.tenu = null
      tous[7].a.put({ ...q, yaw: 0 })
      etat[0].e = 'guette'
    }

    // ------------------------------------------------------------------ Being caught
    const main = V(), quand = {}
    function attrape(i) {
      const b = tous[i], z = etat[i], h = st.hero()
      if (z.e === 'pris' || prise) return
      if (lent > 0.45 && i !== 7 && i !== 6) return expres(b)
      recit.tais()
      z.e = 'pris'
      pris++
      run.pris = pris
      lent = 0
      dernier = 0
      aide = max(aide, 7)
      cpt.etat(i, 'pris')
      cpt.crie(i)
      const a = b.a, d = atan2(a.p.x - h.x, a.p.z - h.z), p = { x: h.x + 0.62 * sin(d), z: h.z + 0.62 * cos(d) }
      a.tenu = { x: p.x, y: h.y, z: p.z, yaw: vers(p, h), speed: 0 }
      const pose = ['hanches', 'parterre', 'leve', 'tient', 'victoire', null][i]
      a.pose_(pose)
      a.mood('joie')
      a.pose.carry = { object: i === 3 ? gateau : lumps[i], where: 'hand', at: [0, -0.085, -0.03] }
      st.poussiere.spray({ x: p.x, y: h.y + 0.8, z: p.z }, { count: 14, color: 0xfff6df, speed: 2, up: 2, size: 0.045, life: 0.7, fall: 7 })
      prise = { b, i, u: 0, dur: max(1.5, 0.4 + 0.72 * duree(c.pris[i][0][1])), vue: angle(h, p, d), h, p }
      st.dire(c.pris[i][0][0], [c.pris[i][0][1]], { every: 0, urgent: true })
      gens[c.pris[i][0][0]]?.mood(c.pris[i][0][2])
    }
    // Two faces in one frame, and no wall in the lens.
    function angle(h, p, d, loin = 2.7, tour = [1.5, -1.5, 1.75, -1.75, 1.2, -1.2, 0.8, -0.8, 2.4, -2.4, 3.1]) {
      const m = { x: h.x + 0.6 * (p.x - h.x), z: h.z + 0.6 * (p.z - h.z) }
      for (const o of tour) for (const r of [loin, loin * 0.75]) {
        const q = { x: m.x + r * sin(d + o), z: m.z + r * cos(d + o) }
        if (voit(loc(m), loc(q), 0.2) && !drap(loc(m), loc(q)) && !tous.some((b) => plat(b.a.p, q) < 0.8)) return { from: { ...q, y: h.y + 1.25 }, from2: { x: q.x + 0.25 * cos(d + o), y: h.y + 1.15, z: q.z - 0.25 * sin(d + o) }, to: { ...m, y: h.y + 0.98 } }
      }
      return { from: { x: m.x, y: h.y + 3.4, z: m.z + 1.6 }, from2: { x: m.x, y: h.y + 3.2, z: m.z + 1.5 }, to: { ...m, y: h.y + 0.8 } }
    }
    // Linen is no wall, but nothing is seen through it.
    function drap(a, b) {
      return DRAPS.some(([x0, z0, x1, z1]) => { const k = (a.x + b.x) / 2 - x0, z = z0 + ((z1 - z0) * k) / (x1 - x0), f = (q) => q.z - z; if (f(a) * f(b) > 0) return false; const u = f(a) / (f(a) - f(b)), x = a.x + u * (b.x - a.x); return x > x0 - 0.3 && x < x1 + 0.3 })
    }
    function assied(b) {
      const q = SIEGES[b.i], p = P(q.x, q.z)
      b.a.tenu = null
      b.a.pose_(null)
      etat[b.i].e = 'rentre'
      etat[b.i].but = { ...p, yaw: q.yaw }
    }
    function expres(b) {
      if ((quand[b.i] ?? -9) > t - 4) return
      quand[b.i] = t
      vus++
      run.vus = (run.vus || 0) + 1
      const [who, text, mood] = c.expres[(vus - 1) % c.expres.length]
      st.say(who, text, { urgent: true })
      gens[who]?.mood(mood)
      b.a.halte()
      b.a.pose_('hanches').mood('colère')
      etat[b.i].e = 'vexe'
      etat[b.i].t = 2.6
      cpt.etat(b.i, 'boude')
      st.bell(196)
      lent = 0
    }

    // -------------------------------------------------------------- How each one runs
    const vite = { 0: 6.4, 2: 3.7, 3: 5.1, 4: 7.6, 6: 4.7, 7: 3.35 }
    // Goes to q by the streets. The corner it aims at is kept for a while: whoever
    // changes their mind at every step stays where they are.
    function par(b, q, v, dt) {
      const z = etat[b.i]
      z.cap = (z.cap ?? 0) - dt
      if (!z.pas || z.cap <= 0 || plat(b.a.p, z.pas) < 0.5) { const r = route(loc(b.a.p), loc(q)); z.pas = P(r.x, r.z); z.cap = r.direct ? 0.12 : 0.6; z.long = r.long }
      b.a.vers(z.pas, v, { stop: 0.12, freine: false })
      return z.long ?? 0
    }
    const guet = { coin: null, vu: 0 }
    const conduite = {
      // One: never behind you, always at the corner you are about to take.
      0(b, h, d, dt) {
        const z = etat[0], p = b.a.p
        if (z.e === 'bond') { b.a.vers(h, 8.2, { stop: 0.1, freine: false }); if ((z.t -= dt) <= 0) { z.e = 'guette'; guet.coin = null } return }
        if (!guet.coin || (plat(guet.coin, h) > 15 && plat(p, h) > 9)) {
          const dx = -sin(h.yaw), dz = -cos(h.yaw)
          guet.coin = COINS.map(([x, q]) => P(x, q)).map((q) => { const l = plat(q, h), a = ((q.x - h.x) * dx + (q.z - h.z) * dz) / (l || 1); return [abs(l - 9) - 3 * a + (l < 5 ? 9 : 0), q] }).sort((x, y) => x[0] - y[0])[0][1]
        }
        if (plat(p, guet.coin) > 0.4) par(b, guet.coin, vite[0], dt)
        else { b.a.halte(); b.a.face(h); b.a.pose_('guette', { k: 0.7 }) }
        if (d < 3 && voit(loc(p), loc(h), 0.1)) { z.e = 'bond'; z.t = 1.1; b.a.pose_(null); st.bell(660) }
      },
      // Two: a wall with a saucepan on it.
      1(b, h, d, dt) {
        const z = etat[1], q = P(POSTE[1].x, POSTE[1].z)
        if (z.e === 'recule' && (z.t -= dt) > 0) return
        z.e = 'attend'
        // He keeps to the line you are coming along.
        const but = { x: q.x, z: clamp(h.z, q.z - 1.9, q.z + 1.9) }
        if (plat(b.a.p, but) > 0.25) b.a.vers(but, 3.4, { stop: 0.2 })
        else { b.a.halte(); b.a.pose_('guette', { k: 0.55 }) }
        b.a.face(h)
        if (d < 1.1) {
          if (elan > 5) { st.bell(1318); st.after(0.04, () => st.bell(987)); st.poussiere.spray({ ...b.a.p, y: Y + 1.1 }, { count: 16, color: 0xffe9a8, speed: 4, up: 2, size: 0.06, life: 0.4 }); lent = 0; return attrape(1) }
          if ((quand.d ?? -9) < t - 3) { quand.d = t; const l = c.daigo[(run.freins = (run.freins || 0) + 1) % 2]; st.say(l[0], l[1], { urgent: true }) }
        }
      },
      // Three: ten steps, then she writes them down.
      2(b, h, d, dt) {
        const z = etat[2]
        z.t -= dt
        if (z.e === 'note') { if (z.t <= 0) z.e = 'attend'; return }
        if (z.e === 'marche') {
          z.n = (z.n || 0) + dt
          if (z.n > 0.27) { z.n = 0; st.bell(494 + 26 * (z.p = (z.p || 0) + 1)) }
          b.a.vers(z.q, vite[2], { stop: 0.1, freine: false })
          // Her line is drawn: she only bends it a little.
          const l = plat(b.a.p, h)
          if (l > 0.2) { const a = 1 - exp(-dt * 1.6); z.q.x += (h.x + (h.x - b.a.p.x) - z.q.x) * a; z.q.z += (h.z + (h.z - b.a.p.z) - z.q.z) * a }
          if (z.t <= 0) { z.e = 'note'; z.t = 1.5; z.p = 0; b.a.halte(); b.a.pose_('mesure', { k: 0.8 }) }
          return
        }
        b.a.pose_('compte')
        b.a.face(h)
        const q = P(POSTE[2].x, POSTE[2].z)
        if (d < 7.5 && (u > 8.5 || !recit.parle || pris) && voit(loc(b.a.p), loc(h), 0.1)) { z.e = 'marche'; z.t = 2.7; z.q = { x: h.x, z: h.z }; b.a.pose_(null) }
        else if (d > 13 && plat(b.a.p, q) > 1) par(b, q, 2.6, dt)
        else b.a.halte()
      },
      // Four: seated, with his mouth full. One has to take what he eats.
      3(b, h, d, dt) {
        const z = etat[3]
        if (z.e === 'court') {
          par(b, h, vite[3], dt)
          if (d > 13) { z.e = 'attend'; st.say(...c.kobo.las); b.a.halte(); b.a.pose_('assis'); b.a.pose.carry = { object: gateau, where: 'hand', at: [0, -0.085, -0.03] } }
          return
        }
        b.a.pose_('assis')
        b.a.face(h)
        if (!b.a.pose.carry) b.a.pose.carry = { object: gateau, where: 'hand', at: [0, -0.085, -0.03] }
        if (d < 2.2) { st.invite(st.touche(), c.kobo.prends); if (act) { z.e = 'court'; z.pas = null; b.a.pose_(null).mood('colère'); b.a.pose.carry = null; st.say(c.kobo.cri[0], c.kobo.cri[1], { urgent: true }); st.bell(880); z.t = 0.7 } }
      },
      // Five: straight on. Always straight on.
      4(b, h, d, dt) {
        const z = etat[4], p = b.a.p
        if ((z.t -= dt) > 0) return
        const l = loc(p)
        if (!voit(l, loc(h), 0.3)) { z.v = null; par(b, h, vite[4], dt); return }
        // A course is chosen from afar, and kept until well after you.
        if (!z.v || (z.v.d < plat(p, z.v.o))) {
          if (z.v) { b.a.halte(); b.a.pose_('essouffle'); z.t = 0.8; z.v = null; if (d < 6) st.dire(c.piro[0][0], c.piro.map((q) => q[1]), { every: 11 }); return }
          const a = atan2(h.x - p.x, h.z - p.z) + 0.16 * sin(t * 3)
          let long = d + 4.5
          while (long > 2 && !voit(l, { x: l.x + long * sin(a), z: l.z + long * cos(a) }, 0.3)) long -= 1
          z.v = { a, o: { ...p }, d: long }
          b.a.pose_(null)
        }
        // He bends a little, like somebody who runs with their whole heart.
        const veut = atan2(h.x - p.x, h.z - p.z), e = atan2(sin(veut - z.v.a), cos(veut - z.v.a))
        if (abs(e) < 1) z.v.a += clamp(e, -0.5 * dt, 0.5 * dt)
        b.a.vers({ x: p.x + 3 * sin(z.v.a), z: p.z + 3 * cos(z.v.a) }, vite[4], { stop: 0.1, freine: false })
        if (b.a.bloque > 0.25) z.v.d = 0
      },
      // Six: two hands, behind a sheet.
      5(b, h, d, dt) {
        const z = etat[5]
        z.t -= dt
        b.a.halte()
        b.a.face(h)
        tape(b, z.t)
        if (z.t <= 0) { z.t = 3.4; if (d < 34) { cpt.crie(5, { force: 1 }); st.anneaux.ring(b.a.p, 2.6, 0xd9d2c4, 0.8) } }
        if (d < 1.75 && lent < 0.2) attrape(5)
      },
      // Seven: up there, he counts the others, and waits for his turn.
      6(b, h) { if (b.a.tenu) b.a.tenu.yaw = vers(b.a.p, h); b.a.pose_(pris > 4 ? 'leve' : 'hanches') },
      // Eight: small, slow, and behind you whatever you do.
      7(b, h, d, dt) {
        const z = etat[7]
        if (z.e === 'pieds') return
        if (z.e === 'boude') { b.a.halte(); b.a.pose_('recroqueville'); if (d < 3) { z.e = 'court'; b.a.pose_(null).mood('joie'); cpt.etat(7, 'la'); st.bell(740) } return }
        const l = d > (etape === 'duo' ? (u < 8.4 ? 2.4 : 0.85) : 1.5) ? par(b, h, d > 9 ? 4.1 : vite[7], dt) : (b.a.halte(), b.a.face(h), 0)
        z.loin = l > 24 ? (z.loin || 0) + dt : 0
        if (z.loin > 4) { z.loin = 0; z.e = 'boude'; cpt.etat(7, 'boude'); b.a.mood('peine'); st.say(...c.chausse.loin); gens[O].pose.reach = null }
        if (!run.chaussee && pris >= 2 && d > 4 && d < 16) perdue(b)
      },
    }
    // Two palms that meet, whatever the arms do.
    function tape(b, r) {
      const k = r > 3.1 ? abs(sin((3.4 - r) * PI / 0.15)) : r < 0.3 ? 1 : 0.25
      b.a.pose.reach = [-1, 1].map((s, i) => ({ hand: i, local: [s * (0.012 + 0.13 * k), 0.16, -0.27], w: 1, pole: [0.8, -0.6, 0.1] }))
    }

    // ---------------------------------------------------------------- One small shoe
    let soulier = null
    function perdue(b) {
      const p = { ...b.a.p }
      etat[7].e = 'pieds'
      run.chaussee = 1
      b.a.halte()
      troupe.sans(true)
      const dir = b.a.yaw, r = { x: p.x + 1.7 * sin(dir), z: p.z + 1.7 * cos(dir) }
      if (!voit(loc(p), loc(r), 0.2)) Object.assign(r, { x: p.x + 0.6, z: p.z + 0.2 })
      troupe.botte.removeFromParent()
      st.root.add(troupe.botte)
      troupe.botte.position.set(r.x, Y + 0.05, r.z)
      troupe.botte.rotation.set(0, 1.2, 1.35)
      soulier = { p: { ...r, y: Y }, main: false }
      b.a.pose_('assis').mood('peine')
      st.say(...c.chausse.perdue, { urgent: true })
      but = c.chausse.but
      st.bell(330)
    }
    function chausse(h, d7) {
      if (!soulier) return null
      if (!soulier.main) {
        if (plat(h, soulier.p) < 1.5) { st.invite(st.touche(), c.chausse.ramasse); if (act) { soulier.main = true; st.bell(587) } }
        return soulier.p
      }
      troupe.botte.position.set(h.x - 0.3 * cos(h.yaw), h.y + 0.72, h.z + 0.3 * sin(h.yaw))
      troupe.botte.rotation.set(0.3, h.yaw, 0)
      if (d7 < 1.7) { st.invite(st.touche(), c.chausse.rends); if (act) rechausse(h) }
      return tous[7].a.p
    }
    function rechausse(h) {
      const b = tous[7], p = b.a.p
      soulier = null
      but = c.regle
      st.bell(740)
      const d = atan2(h.x - p.x, h.z - p.z), q = { x: p.x + 0.72 * sin(d), z: p.z + 0.72 * cos(d) }
      st.place(q.x, q.z, vers(q, p), Y)
      b.a.tenu = { ...p, yaw: d + PI, speed: 0 }
      // Down on one knee in front of her: the leg first, then the lace.
      b.a.pose_('jambes').mood('calme')
      st.masque(true)
      etape = 'chausse'
      but = c.chausse.but2
      u = enfile = attend = 0
      lace.oublie()
      lace.base = { d: 1.28, y: 0.66, a: 0.3, cote: 0.16 }
      lace.vise(b, { pied: 1, chausse: true })
      suite.length = 0
      recit.tais()
    }
    let enfile = 0
    function rechausser(dt, time, input) {
      const b = tous[7], [l0, l1] = c.chausse.scene
      if (u > 0.5 && !b.dit) { b.dit = 1; recit.dis([l0]) }
      const v = lace.vue(dt, time)
      st.tiens(v, 56)
      if (enfile < 1) {
        enfile = clamp(enfile + (input.held || u > 12 ? dt / 1.5 : -dt * 0.4))
        if (u > 0.35) st.invite(st.touche(), c.chausse.enfile)
        // From my hand to her foot, the straw first.
        const f = vivants.get(b.id)?.rig?.limbs[1]?.foot, w = b.a.yaw, p = f ? st.root.worldToLocal(f.getWorldPosition(V())) : V(b.a.p.x, Y + 0.12, b.a.p.z), k = enfile * enfile * (3 - 2 * enfile), l = 0.3 * (1 - k)
        troupe.botte.position.set(p.x - l * sin(w), p.y - 0.1 + 0.05 * (1 - k), p.z - l * cos(w))
        troupe.botte.rotation.set(-0.5 * (1 - k), w, 0)
        lace.mains(dt, time)
        lace.cache(true)
        if (enfile >= 1) { troupe.botte.rotation.set(0, 0, 0); troupe.sans(false); lace.cache(false); b.creux = 1; b.a.mood('joie'); st.bell(330); st.after(0.08, () => st.bell(494)) }
        return { hold: true, goal: but, text: '', meter: enfile, view: v }
      }
      if (b.dit === 1 && !recit.parle) { b.dit = 2; recit.dis([l1]) }
      lace.noue(input, dt)
      lace.invite(c.noue)
      lace.mains(dt, time)
      if (lace.fini && b.dit === 2 && !recit.parle && (attend += dt) > 0.3) {
        lace.range()
        st.masque(false)
        etape = 'jeu'
        u = 0
        but = c.regle
        b.a.tenu = null
        b.a.pose_(null)
        etat[7].e = 'court'
        run.chaussee = 2
      }
      return { hold: true, goal: but, text: '', view: v }
    }

    // ----------------------------------------------------------- Two of them are eight
    function deux() {
      etape = 'duo'
      u = 0
      but = c.but2
      const b = tous[6], h = st.hero()
      b.a.tenu = null
      b.a.saute({ ...P(4.3, 25.6), y: Y }, { haut: 0.7, done: () => (etat[6].e = 'court') })
      if (etat[7].e !== 'pieds') { etat[7].e = 'court'; tous[7].a.pose_(null); cpt.etat(7, 'la') }
      recit.dis(c.deux)
      st.after(0.1, () => tous[6].a.mood('ruse'))
      return h
    }
    let elan = 0, act = false
    function tousDeux(h, dt) {
      const y = tous[6], k = tous[7], dy = plat(y.a.p, h), dk = plat(k.a.p, h)
      if (etat[6].e === 'court') {
        // He lets her come first; she waits for him. Neither wants to be seventh.
        // Until they have both said « you first », nobody comes within reach.
        const attend = dy < 1.9 && (dk > 2.2 || u < 8.4) || u < 8.4 && dy < 2.6
        if (attend) { y.a.halte(); y.a.face(h) } else par(y, h, dk > 5 ? 3.9 : vite[6], dt)
      }
      conduite[7](k, h, dk, dt)
      if (dy < 1.5 && dk < 1.45 && etat[7].e === 'court' && u > 8.4) {
        if (lent > 0.7) return expres(k)
        ensemble(h)
      }
    }
    function ensemble(h) {
      pris = run.pris = 8
      recit.tais()
      const d = h.yaw, a = tous[6].a, b = tous[7].a, l = c.ensemble
      for (const [o, s] of [[a, 1], [b, -1]]) { const p = { x: h.x + s * 0.5 * cos(d) - 0.22 * sin(d), z: h.z - s * 0.5 * sin(d) - 0.22 * cos(d) }; o.tenu = { ...p, y: Y, yaw: d + s * 0.4, speed: 0 }; Object.assign(o.p, p); o.yaw = o.tenu.yaw; o.pose_(null).mood('joie') }
      a.pose.carry = { object: lumps[6], where: 'hand', at: [0, -0.085, -0.03] }
      b.pose.carry = { object: lumps[7], where: 'hand', at: [0, -0.085, -0.03] }
      for (const i of [6, 7]) cpt.etat(i, 'pris')
      const devant = { x: h.x - 0.4 * sin(d), z: h.z - 0.4 * cos(d) }, v = angle(h, devant, d + PI, 2.7, [0.15, -0.15, 0.45, -0.45, 0.8, -0.8, 1.2, -1.2, 1.6, -1.6])
      st.poussiere.spray({ x: h.x, y: Y + 0.9, z: h.z }, { count: 26, color: 0xfff6df, speed: 3, up: 3, size: 0.05, life: 0.8, fall: 7 })
      joue([
        plan(l[0], { ...v, fov: 44, plus: -0.45, start: () => { cpt.crie(6); a.pose_('leve') } }),
        plan(l[1], { ...v, from: v.from2, fov: 44, plus: -0.3, start: () => { cpt.crie(7); b.pose_('leve') } }),
        plan(l[2], { ...v, from: v.from2, from2: v.from2, fov: 38, plus: 0.3, start: () => { a.pose_('bras') } }),
      ], puits)
    }

    // --------------------------------------------------- Sugar on the edge of the well
    function puits() {
      for (const b of tous) { const q = SIEGES[b.i]; troupe.mets(b.i, P(q.x, q.z), q.yaw, 'assis').mood('joie'); b.a.pose.carry = { object: b.i === 3 ? gateau : lumps[b.i], where: 'hand', at: [0, -0.085, -0.03] } }
      soir = 1.16
      mets(T, P(11.6, 15.7), vers(P(11.6, 15.7), P(9, 17.6)), 'assis').mood('joie')
      mets(I, P(4.2, 28.6), vers(P(4.2, 28.6), P(9, 17.6)), null).mood('colère')
      const hh = P(6.7, 15.9)
      st.place(hh.x, hh.z, vers(hh, P(9, 17.6)), Y)
      const l = c.puits, kb = { ...P(SIEGES[3].x, SIEGES[3].z), yaw: SIEGES[3].yaw }, az = { ...P(SIEGES[0].x, SIEGES[0].z), yaw: SIEGES[0].yaw }
      joue([
        plan(null, { from: P(5.4, 19.6, 2.1), from2: P(5.9, 19.1, 1.6), to: P(9, 17.5, 0.62), fov: 46, seconds: 1.8, start: () => st.masque(true) }),
        plan(l[0], { from: de(kb, 1.7, 0.45, 0.9), from2: de(kb, 1.5, 0.4, 0.84), to: de(kb, 0, 0, 0.45), fov: 32, plus: 0 }),
        plan(l[1], { from: P(6.6, 22.2, 1.3), from2: P(6.4, 22.4, 1.3), to: P(4.2, 28.6, 1.3), fov: 34, start: () => { st.masque(false); gens[I].gesture('appelle') } }),
      ], fuite)
    }

    // ---------------------------------------------------------------------- The puddle
    // Four on each side of the place where you went through.
    const BORD = tous.map((_, i) => P((i < 4 ? -1 : 1) * (0.62 + 0.62 * (i < 4 ? 3 - i : i - 4)), 9.35 + 0.1 * cos(i * 2.3) + 0.07 * abs(i - 3.5)))
    const chemin = (a, b) => { const l = []; let p = loc(a); for (let n = 0; n < 6; n++) { const r = route(p, loc(b)); l.push(P(r.x, r.z)); if (r.direct) break; p = r } return l }
    let arrives = 0, mouille = 0, silence = 0, gouttes = 0
    // You run in front, with the bag. They are right behind, they laugh, and then
    // they are not behind any more.
    function fuite() {
      soir = 1.24
      etape = 'course'
      u = arrives = mouille = silence = 0
      but = c.but3
      const hp = P(5.4, 16.2)
      st.place(hp.x, hp.z, vers(hp, P(0, 6)), Y)
      st.masque(false)
      for (const b of tous) {
        b.a.pose.carry = null
        b.a.mood('joie')
        st.after(0.35 + 0.13 * b.i, () => {
          const l = chemin(b.a.p, BORD[b.i])
          l[l.length - 1].yaw = 0
          marche(b.id, l, (b.i === 4 ? 6.2 : 5.3) - 0.05 * b.i, () => {
            arrives++
            b.a.mood('peur')
            b.a.pose_(null)
            if (b.i === 4) st.bell(98)
          })
        })
      }
      tous[0].a.pose_('leve')
      marche(I, [P(4.3, 22), P(4.6, 18)], 2.6, () => gens[I].pose_('essouffle'))
      mets(T, P(8.0, 15.6), 0.9, null).mood('joie')
      st.after(0.5, () => { const l = chemin(gens[T].p, P(3.4, 10.4)); l[l.length - 1].yaw = 0.35; marche(T, l, 4) })
      recit.dis([c.puits[2]])
    }
    function courir(dt, h) {
      // The water does not hurt anybody. It goes up, and it falls back.
      const bord = st.eaux[0].bord(loc(h)), v = h.speed ?? 0
      if (bord < -0.12 && h.y < Y + 0.4) {
        if (!mouille) { st.bell(247); st.after(0.06, () => st.bell(185)) }
        mouille += dt
        gouttes -= dt * (0.4 + v)
        if (gouttes < 0 && v > 0.6) {
          gouttes = 1.35
          st.anneaux.ring({ x: h.x, y: Y + 0.03, z: h.z }, 1.1, 0xbfd9e6, 0.7)
          st.poussiere.spray({ x: h.x, y: Y + 0.08, z: h.z }, { count: 16, color: 0xb9d6e4, speed: 1.6 + 0.25 * v, up: 2.6, size: 0.035, life: 0.6, fall: 9 })
          st.bell(150 + 40 * Math.random())
        }
      }
      if (arrives > 7) silence += dt
      if ((arrives > 7 && !recit.parle || u > 14) && (mouille > 0.5 || loc(h).z < 5 || silence > 6)) return seuil()
      return null
    }
    function seuil() {
      const l = c.flaque, dg = { ...BORD[1], yaw: 0 }, kk = { ...BORD[7], yaw: 0 }, moi = P(-1.15, 5.0)
      recit.tais()
      // Behind you, nobody laughs any more. One turns round to see why.
      st.place(moi.x, moi.z, PI, Y)
      mets(T, P(3.1, 10.3), vers(P(3.1, 10.3), moi)).mood('joie')
      for (const b of tous) if (!b.a.tenu || plat(b.a.p, BORD[b.i]) > 0.1) troupe.mets(b.i, BORD[b.i], 0)
      st.bell(110)
      joue([
        plan(l[0], { from: P(-0.3, 1.6, 1.75), from2: P(-0.15, 2.0, 1.62), to: P(0.75, 9.3, 0.75), fov: 40, plus: 0.9, start: () => { gens[T].mood('joie'); st.after(2.0, () => gens[T].mood('doute')) } }),
        // Eight pairs of shoes in a row, and not one that sticks out.
        plan(null, { from: P(-3.1, 7.7, 0.32), from2: P(2.5, 7.7, 0.32), to: P(-2.3, 9.4, 0.16), to2: P(2.4, 9.4, 0.16), fov: 32, seconds: 4, start: () => { st.masque(true); for (const b of tous) b.a.mood('peur') } }),
        plan(l[1], { from: de(dg, 1.55, 0.22, 0.96), from2: de(dg, 1.4, 0.2, 0.95), to: de(dg, 0, 0, 0.98), fov: 30, plus: 0.8 }),
        plan(l[2], { from: de(kk, 1.5, -0.35, 0.78), from2: de(kk, 1.35, -0.32, 0.78), to: de(kk, 0, 0, 0.74), fov: 30, plus: 0.9, start: () => { gens[T].mood('peine') } }),
      ], () => { st.masque(false); etape = 'fin'; u = 0 })
      return null
    }

    // ---------------------------------------------------------------- Every picture
    st.aide = () => {
      if (etape === 'prends') return { act: u > 0.5 }
      if (etape === 'lacets') return lace.aide()
      if (etape === 'chausse') return enfile < 1 ? { hold: true, act: u > 0.4 } : lace.aide()
      if (etape === 'course') return { go: P(0, 4.9), sprint: false, stop: 0.3 }
      if (etape !== 'jeu' && etape !== 'duo') return {}
      const h = st.hero(), va = (q, stop = 0, plus) => { const r = route(loc(h), loc(q)); return { go: P(r.x, r.z), sprint: false, stop: r.direct ? stop : 0, ...plus } }
      if (soulier) return va(soulier.main ? tous[7].a.p : soulier.p, 0.9, { act: true })
      if (etat[7].e === 'boude') return va(tous[7].a.p, 1)
      if (etape === 'duo') { const k = tous[7].a.p; return { go: { x: k.x + 0.9 * sin(t * 1.7), y: Y, z: k.z + 0.9 * cos(t * 1.7) }, sprint: false, stop: 0 } }
      const i = [2, 0, 1, 3, 4, 5].find((n) => !['pris', 'rentre', 'assis'].includes(etat[n].e))
      if (i === undefined) return {}
      const p = tous[i].a.p, d = plat(p, h)
      if (i === 1) return d < 12 && voit(loc(h), loc(p), 0.1) ? va(p, 0, { sprint: true }) : va(P(0, 26.5))
      if (i === 3) return etat[3].e === 'court' ? { go: P(h.x - C.x + 4 * sin(t * 0.7), h.z - C.z + 4 * cos(t * 0.7)), sprint: false } : va(p, 1.4, { act: d < 2.1 })
      if (i === 4) return { go: P(8 + 5 * sin(t * 0.6), 18 + 6 * cos(t * 0.6)), sprint: false }
      return va(p)
    }
    st.etat = () => ({ etape, u: +u.toFixed(1), noeud, tours: lace.tous, enfile: +enfile.toFixed(2), pris, arrives, mouille: +mouille.toFixed(1), silence: +silence.toFixed(1), x: +loc(st.hero()).x.toFixed(1), z: +loc(st.hero()).z.toFixed(1) })
    ouverture()
    return {
      update(dt, time, input = {}) {
        t += dt
        u += dt
        const film = st.update(dt, time, input), h = st.hero()
        voile.suit(game.camera?.position ?? h)
        recit.update(dt)
        st.heures(st.heure + clamp(soir - st.heure, -dt * 0.03, dt * 0.03))
        porte(time)
        act = !!input.pressed
        if (film) return st.cine(film)
        if (etape === 'lacets') return nouer(dt, time, input) ?? { hold: true, view: dernierVue }
        if (etape === 'chausse') return rechausser(dt, time, input)
        if (etape === 'prends') return { hold: true, ...tente(input) }
        if (etape === 'course') return courir(dt, h) ?? { goal: but, text: '', score: 8, target: { name: 'Portail', ...(({ x, z }) => ({ x, z }))(P(0, 3.4)) } }
        if (etape === 'fin') return { done: true }
        elan += ((h.speed ?? 0) - elan) * (1 - exp(-dt * 7))
        lent = (h.speed ?? 0) < 1.1 ? lent + dt : 0
        for (const b of tous) if (etape !== 'course' && etat[b.i].e === 'rentre') { const z = etat[b.i]; if (plat(b.a.p, z.but) < 0.5) { z.e = 'assis'; b.a.halte(); b.a.libre = false; b.a.tenu = { ...z.but, y: Y, yaw: z.but.yaw, speed: 0 }; b.a.pose_('assis') } else { b.a.libre = plat(b.a.p, z.but) > 4; par(b, z.but, 4.6, dt) } }
        if (prise) {
          prise.u += dt
          const { i, vue } = prise, k = clamp(prise.u / prise.dur)
          if (i === 5) tape(prise.b, 3.4 - prise.u)
          if (prise.u >= prise.dur || (input.pressed && prise.u > 0.5)) {
            prise.b.a.pose.reach = null
            assied(prise.b)
            prise = null
            const l = c.haut[pris]
            if (l) st.after(0.5, () => st.say(...l))
            if (pris === 6) deux()
          }
          return { hold: true, view: { from: { x: vue.from.x + (vue.from2.x - vue.from.x) * k, y: vue.from.y + (vue.from2.y - vue.from.y) * k, z: vue.from.z + (vue.from2.z - vue.from.z) * k }, to: vue.to, fov: 42 }, goal: but, text: '', score: pris }
        }
        if (vus >= 4) return { failed: c.compris }
        // Up a wall, nobody under a metre ten can do anything about it.
        haut = h.y > Y + 3.2 ? haut + dt : 0
        if (haut > 1.6 && !recit.parle) st.dire(S, [c.toits[1]], { every: 9 })
        if (h.y > Y + 16) st.place(h.x, h.z, h.yaw, Y)
        dernier += dt
        let cible = null
        for (const b of tous) {
          const z = etat[b.i], d = plat(b.a.p, h)
          if (z.e === 'pris' || z.e === 'rentre' || z.e === 'assis') continue
          if (z.e === 'vexe') { if ((z.t -= dt) <= 0) { z.e = b.i === 0 ? 'guette' : b.i === 1 || b.i === 2 ? 'attend' : 'court'; guet.coin = null; z.v = null; b.a.pose_(null).mood('joie'); cpt.etat(b.i, 'la') } continue }
          if (etape === 'duo' && b.i > 5) continue
          conduite[b.i](b, h, d, dt)
          if (prise) break
          // A hand on your coat.
          const court = { 0: z.e === 'bond', 2: z.e === 'marche', 3: z.e === 'court' && (z.t = (z.t || 0) - dt) < 0, 4: !!z.v }[b.i]
          if (court && d < 0.98) attrape(b.i)
        }
        if (etape === 'duo') tousDeux(h, dt)
        const la = chausse(h, plat(tous[7].a.p, h))
        if (la) cible = { name: 'Koma', ...la }
        else if (etat[7].e === 'boude') cible = { name: 'Koma', ...tous[7].a.p }
        else if (etape === 'jeu') {
          // The one that is left, once one has looked for a while.
          const reste = [0, 1, 2, 3, 4, 5].filter((i) => !['pris', 'rentre', 'assis'].includes(etat[i].e)), i = reste.map((n) => [plat(tous[n].a.p, h), n]).sort((x, y) => x[0] - y[0])[0]?.[1]
          if (i !== undefined && dernier > 9) cible = { name: numeros[i], ...tous[i].a.p }
          if ((aide -= dt) <= 0 && i !== undefined && !recit.parle) { aide = 15; st.say(T, c.aide[i]) }
        }
        return { goal: but, text: texte, score: pris, target: cible ? { name: cible.name, x: cible.x, z: cible.z } : undefined }
      },
      clear() { troupe.botte.removeFromParent(); for (const b of tous) { b.a.pose.carry = null; b.a.pose.reach = null } st.clear() },
    }
  },
}
export { air, terre, PI_, A, D, K, B, M, S }
