import './ici.js'
import { PI, clamp, group } from '../../../geo.js'
import { monte, P, Y, C, de, vers, sol, T, I } from './lieu.js'
import { bande, plat } from './bande.js'
import { sente } from './rues.js'
import { murs } from './lieu.js'
import { chat, miaule } from '../modeles/chat.js'
import { RANGS, EPOUVANTAIL, PORTILLON } from '../modeles/quartier.js'
import { ordre, couleurs } from '../modeles/enfants.js'
import { GUE } from '../modeles/vallon.js'
import { Batch, CLOTH, WOOD, tint } from '../../../geo.js'
import { cris } from '../textes/jonin.js'

// « À la queue leu leu. » Eight children hold on to a coat and walk exactly where
// it has walked. So the feet that matter are never the ones you look at: a puddle
// you have crossed without thinking is a wall for the fifth of them.
const c = cris.file, { hypot, max, min, exp, sin, cos, abs } = Math
const loc = (p) => ({ x: p.x - C.x, z: p.z - C.z })
// x, z, radius. The pool in the gate, the street, the beds, the boards.
export const FLAQUES = [
  [0, 6, 2.75], [3.7, 10.7, 1.25], [5.4, 6.9, 1.45], [8, 10.3, 1.35], [9.3, 6.3, 1.35], [11.6, 9.7, 1.2], [12.2, 5.6, 0.85],
  [10.6, 0, 0.95], [13.6, -3.3, 0.95], [7.6, -3.3, 0.95], [11.2, -6.6, 1], [4.9, -6.6, 0.95], [10.4, -9.9, 0.95],
  [-1.5, -17, 1], [1.6, -19.4, 1.05], [-1.4, -21.9, 1],
]
const NID = { x: 13.7, z: -13.4 }, SORTIE = { x: 2.7, z: -12.8 }, RIVAGE = { x: 0, z: -29.6 }
// The last dry places, and where the line comes from when it starts again there.
const HALTES = [
  { x: -1.1, z: 11.5, yaw: 0, queue: [0, 1] }, { x: PORTILLON.x - 0.2, z: 5.2, yaw: 0, queue: [-0.25, 1] },
  { x: 3.6, z: -10.1, yaw: PI / 2, queue: [1, 0] }, { x: 0.4, z: -13, yaw: 0, queue: [0.05, 1] },
]
const bas = (m) => m.h < Y + 0.6 && m.w > 3 && m.d < 0.4
let haies = null
const rang = (p) => RANGS.some((r) => r.haut < 1 && r.s > 0 && p.x > 4.2 && p.x < 14.8 && Math.abs(p.z - r.z) < 0.26)

export default {
  id: 'file',
  name: 'À la queue leu leu',
  goal: c.but,
  start(ctx) {
    const reprise = clamp(run_(ctx).halte || 0, 0, 3), H = HALTES[reprise], cote = (i) => ({ x: H.x + H.queue[0] * (1 + 0.86 * i), z: H.z + H.queue[1] * (1 + 0.86 * i), yaw: H.yaw })
    const RANG = ordre.map((_, i) => (reprise ? cote(i) : { x: -2.45 + i * 0.7 + 0.08 * sin(i * 3), z: 9.75 + 0.1 * cos(i * 2.3), yaw: 0 }))
    const st = monte(ctx, 'file', { heure: 1.24 + 0.2 * reprise, flaques: FLAQUES, depart: H }), { run, gens, mets, face, plan, recit, voile, game, eaux } = st
    const cadence = []
    const troupe = bande(st, { ou: RANG, obstacle: (q) => rang(loc(q)), saut: (b) => { st.bell([392, 440, 494, 523, 587, 659, 698, 784][b.i]); cadence.push(b.i); if (cadence.length === 5) dis('saut') } }), { tous, cpt, fil } = troupe
    const retour = !!st.fait('liens.takeru.retour')
    haies ??= murs().filter((m) => m.h > Y + 0.9 && m.w < 40 && m.z - C.z < 14)
    let etape = 'noir', u = 0, t = 0, but = c.but, halte = reprise, coupures = 0, grace = 0, perdus = [], noeud = 0, dit = {}, piro = reprise > 2 ? 'rentre' : 'la', manque = 0, compte = 0, act = false, vite = 0, avance = 0, enjambe = 0, fige = 0, trace = 0
    mets(T, P(H.x + H.queue[0] * 9 + (reprise ? 0 : 2.7), H.z + H.queue[1] * (reprise ? 9 : 1.9)), H.yaw, null).mood('calme')
    mets(I, P(4.2, 25), vers(P(4.2, 25), P(0, 10)), 'essouffle').mood('épuisé')
    st.eclaire(T, 7.5)
    const sec = (p) => { let m = 9; for (const e of eaux) m = min(m, e.bord(p)); return m }
    const dis = (cle) => { if (dit[cle] || recit.parle) return false; dit[cle] = true; const l = c.route[cle], q = l.oubli ? l[retour ? 'retour' : 'oubli'] : l; st.say(q[0], q[1]); gens[q[0]]?.mood(q[2]); return true }

    // -------------------------------------------------------------- A cat and her four
    const mimi = chat(st.lieu, st.mat), petits = [0, 1, 2, 3].map((i) => { const p = chat(st.lieu, st.mat); p.root.scale.setScalar(0.42); p.root.position.set(NID.x - 0.17 + 0.115 * i, 0.12 + 0.02 * (i % 2), NID.z + 0.05 * (i % 2 ? 1 : -1)); p.root.rotation.y = 0.9 + i * 1.3; return p })
    { const b = new Batch(), g = group(st.lieu, NID.x, 0, NID.z); for (const [x, z, w, d] of [[0, -0.22, 0.72, 0.03], [0, 0.22, 0.72, 0.03], [-0.36, 0, 0.03, 0.46], [0.36, 0, 0.03, 0.46]]) for (let k = 0; k < 2; k++) b.box(x, 0.075 + k * 0.125, z, w, 0.11, d, tint(0xa9764a, 0.8 + 0.12 * k + 0.1 * abs(x)), 0.008, WOOD); b.ball(0, 0.07, 0, 0.34, 0.05, 0.2, 0x6f8fae, CLOTH, 12); b.mesh(g, st.mat) }
    const course = [[12.6, -10.3], [9.1, -9.3], [5.8, -10.2], [4.6, -10.9], [5.2, -12.6], [9, -13.4], [12.9, -13.1]]
    const felin = { k: piro === 'la' ? 0 : 6, x: course[0][0], z: course[0][1], yaw: PI / 2, on: false }
    if (felin.k === 6) [felin.x, felin.z] = course[6]
    function promene(dt, time) {
      let v = 0
      if (felin.on && felin.k < 6) {
        const [x, z] = course[felin.k + 1], dx = x - felin.x, dz = z - felin.z, d = hypot(dx, dz)
        v = 2.7
        if (d < 0.1) felin.k++
        else { felin.x += (dx / d) * min(d, v * dt); felin.z += (dz / d) * min(d, v * dt); const a = Math.atan2(-dx, -dz) - felin.yaw; felin.yaw += Math.atan2(sin(a), cos(a)) * (1 - exp(-dt * 9)) }
      }
      const chez = felin.k === 6
      if (chez) felin.yaw += (vers({ x: felin.x, z: felin.z }, NID) - felin.yaw) * (1 - exp(-dt * 5))
      mimi.root.position.set(felin.x, max(0, sol(felin.x, felin.z)), felin.z)
      mimi.root.rotation.y = felin.yaw
      mimi.root.visible = felin.on || chez
      // She looks at each of the four, in order, and begins again.
      mimi.pose(dt, time, { vite: v, assise: chez, vers: chez ? 0.5 - 0.33 * (Math.floor(time * 1.4) % 4) : 0 })
      petits.forEach((p, i) => p.pose(dt, time + i * 3.7, { assise: true, vers: 0.6 * sin(time * 0.8 + i * 2) }))
    }

    // --------------------------------------------------------------------- Broken lines
    function casse(k, qui, phrase) {
      const l = troupe.coupe(k)
      if (!l.length) return
      if (accueil) { accueil = false; recit.tais() }
      perdus = [...l, ...perdus]
      coupures++
      run.coupures = (run.coupures || 0) + 1
      for (const b of l) b.a.mood('peur').pose_(b.i % 2 ? 'accroupi' : 'recroqueville')
      const [who, text, mood] = phrase
      st.say(who, text, { urgent: true })
      gens[who]?.mood(mood)
      st.bell(165)
    }
    function reprends() {
      const l = [...fil.liste, ...perdus]
      perdus = []
      grace = 3.4
      for (const b of l) b.a.mood('calme')
      troupe.file(l)
      st.bell(587), st.after(0.1, () => st.bell(784))
    }
    // The hero in the middle of their own line: everybody sits down on everybody.
    function emmele() {
      noeud = 2.6
      coupures++
      run.noeuds = (run.noeuds || 0) + 1
      const l = [...fil.liste]
      if (accueil) { accueil = false; recit.tais() }
      troupe.coupe(0, null)
      for (const b of l) { b.a.pose_('parterre').mood('joie') }
      const [x, y] = c.noeud
      st.say(x[0], x[1], { urgent: true })
      st.after(1.9, () => { if (etape === 'jeu') st.say(y[0], y[1]) })
      st.bell(220), st.after(0.08, () => st.bell(262)), st.after(0.16, () => st.bell(208))
      perdus = l
    }
    function comptez() {
      if (compte > 0 || cpt.compte) return
      compte = 4.4
      const sauf = perdus.length ? [] : piro === 'parti' || piro === 'su' ? [4] : []
      cpt.appelle({ sauf, fin: () => { if (sauf.length && piro === 'parti') decouvre() } })
    }
    function decouvre() {
      piro = 'su'
      but = c.but2
      cpt.etat(4, 'loin')
      tous[5].a.pose.carry = { object: ceinture, where: 'hand', at: [0, -0.1, -0.02] }
      recit.dis(c.trou)
    }
    const ceinture = (() => { const b = new Batch(); for (let k = 0; k < 9; k++) b.box(0.012 * sin(k * 1.3), -0.045 * k, 0, 0.034, 0.05, 0.008, tint(0xd8402c, 0.86 + 0.14 * (k % 2)), 0.003, CLOTH); const g = group(st.root); b.mesh(g, st.mat); g.removeFromParent(); return g })()

    // ---------------------------------------------------------------------- The shots
    const joue = (plans, fin) => { etape = 'film'; u = 0; return st.film(plans, fin) }
    function ouverture() {
      voile.vers(0, 1)
      cpt.montre(false)
      st.masque(true)
      const l = c.ouvre, a = { ...P(RANG[0].x, RANG[0].z), yaw: 0 }
      joue([
        plan(l[0], { from: P(-4.6, 6.7, 0.6), from2: de(a, 1.9, 0.5, 1.15), to: de(a, 0, 0, 1.0), fov: 40, plus: 0.2, start: () => { tous[0].a.gesture('montre'); tous[0].a.mood('calme') } }),
      ], () => {
        // The line is made by walking it: whoever you pass takes hold of the one before.
        etape = 'forme'
        u = 0
        but = c.but0
        accueil = true
        st.masque(false)
        st.place(P(-3.7, 0).x, P(0, 10.95).z, -PI / 2, Y + sol(-3.7, 10.95))
        cpt.montre()
        cpt.tous('loin')
        troupe.file([])
        recit.dis([l[1], l[2], l[3], c.ferme[retour ? 'retour' : 'oubli']], () => { accueil = false }, { 3: () => { gens[T].mood('ruse') } })
      })
    }
    let accueil = false, note = 0
    function forme(h) {
      const l = tous.filter((b) => !fil.liste.includes(b))
      for (const b of l) if (plat(b.a.p, h) < 1.3 || (u > 16 && u - note > 0.9 && b === l[0])) {
        note = u
        troupe.entre(b)
        st.bell([392, 440, 494, 523, 587, 659, 698, 784][b.i])
        st.anneaux.ring({ ...b.a.p, y: b.a.p.y + 0.04 }, 0.5, couleurs[b.i], 0.6)
        b.a.mood(b.i === 7 ? 'doute' : 'calme')
        break
      }
      if (fil.liste.length > 7) { etape = 'jeu'; u = 0; but = c.but; grace = 3.4 }
      return { goal: but, text: '', target: l[0] ? { name: '', x: l[0].a.p.x, z: l[0].a.p.z } : undefined }
    }
    function jeu() {
      etape = 'jeu'
      u = 0
      voile.vers(0, 1)
      cpt.montre()
      cpt.tous('la')
      for (const b of tous) b.a.mood('calme')
      gens[T].tenu = { ...gens[T].tenu }
      if (reprise > 1) { felin.on = piro === 'la'; but = piro === 'la' ? c.but : c.but4 }
      troupe.file(piro === 'parti' ? tous.filter((b) => b.i !== 4) : tous)
    }
    // Where Piro was, there is an empty hand.
    function sauve() {
      piro = 'parti'
      const b = tous[4]
      troupe.sort(b, null)
      b.a.mood('joie')
      st.marche(b.id, [P(7, -10.2), P(15.9, -10.1), P(15.9, -13), P(12.75, -12.9)].map((q) => ({ ...q })), 4.2, () => { b.a.pose_('accroupi'); face(b.id, P(NID.x, NID.z)) })
    }
    function trouve() {
      piro = 'rentre'
      const [l] = c.piro, b = tous[4], h = st.hero()
      but = c.but3
      b.a.tenu = { ...b.a.p, yaw: vers(b.a.p, P(NID.x, NID.z)), speed: 0 }
      st.marches.delete(b.id)
      st.masque(true)
      b.a.pose_('accroupi')
      joue([
        plan(l, { from: P(NID.x + 0.2, NID.z - 1.5, 0.95), from2: P(NID.x + 0.1, NID.z - 1.3, 0.8), to: P(NID.x - 0.5, NID.z + 0.15, 0.36), fov: 42, plus: 0.5 }),
        plan(null, { from: P(NID.x + 0.55, NID.z - 0.75, 0.62), from2: P(NID.x + 0.5, NID.z - 0.68, 0.58), to: P(NID.x - 0.12, NID.z + 0.04, 0.2), fov: 34, seconds: 3.4, start: () => miaule(st, P(NID.x, NID.z)) }),
      ], () => {
        st.masque(false)
        etape = 'jeu'
        u = 0
        tous[5].a.pose.carry = null
        b.a.pose_(null)
        troupe.entre(b)
        grace = 2
        st.place(h.x, h.z, h.yaw, h.y)
        cpt.crie(4)
      })
    }
    function fin() {
      const l = c.fin
      troupe.libere()
      cpt.montre(false)
      st.masque(true)
      // They stop where the grass stops, one beside the other, with nobody told.
      tous.forEach((b, i) => { const x = -3.05 + i * 0.74 + (i > 3 ? 0.9 : 0), z = -30.6 + 0.16 * sin(i * 2.2); troupe.mets(i, P(x, z, sol(x, z)), 0, null).mood('peur') })
      mets(T, P(4.4, -30.2, sol(4.4, -30.2)), 0.2, null).mood('calme')
      st.eclaire(T, 7.5)
      joue([
        plan(l[0], { from: P(0.6, -26.4, 2.7), from2: P(0.1, -28.6, 2.0), to: P(0, -44, -0.6), fov: 52, plus: 2.2, start: () => { st.bell(98); st.after(1.4, () => st.bell(110)) } }),
      ], () => { etape = 'pierres'; u = 0; but = c.butFin; recit.dis([l[1], l[2], l[3]], null, { 1: () => tous[7].a.tenu && (tous[7].a.tenu = { ...tous[7].a.tenu, yaw: PI / 2 }), 2: () => tous[0].a.mood('calme') }) })
    }
    // Between their heads, one stone after another: the way back is as long as that.
    let loin = 0, vues = 0
    function pierres(dt, time, input) {
      const y = input.y || 0
      loin = clamp(loin + dt * (y > 0.4 ? 1.35 : y < -0.4 ? -1.35 : u > 12 ? 0.9 : 0), 0, 12.6)
      while (vues < 13 && loin + 0.45 >= vues) {
        const g = GUE[vues]
        st.anneaux.ring({ ...P(g.x, g.z, (g.haut ?? 0) + 0.06) }, 0.95 + 0.05 * vues, 0xf4e6c0, 1.7)
        st.bell([294, 330, 370, 392, 440, 494, 554, 587, 659, 740, 784, 880, 988][vues++])
      }
      const k = min(11.999, loin), a = GUE[Math.floor(k)], b = GUE[Math.floor(k) + 1], f = k % 1, z = a.z + (b.z - a.z) * f, x = a.x + (b.x - a.x) * f, e = doux_ = doux_ + (loin / 12 - doux_) * (1 - exp(-dt * 4))
      oeil.x += (x - oeil.x) * (1 - exp(-dt * 5))
      oeil.z += (z - oeil.z) * (1 - exp(-dt * 5))
      if (vues < 13) st.invite(st.tactile?.() ? 'Haut' : '↑', c.pierre, y > 0.4)
      else if (!recit.parle && (fini_ += dt) > 0.9) { st.masque(false); etape = 'fin' }
      return { hold: true, goal: but, text: '', view: { from: P(0.1, -29.2 - 0.5 * e, sol(0, -29.2) + 1.62 + (st.calme ? 0 : 0.008 * sin(time * 1.6))), to: P(oeil.x * 0.7, oeil.z, 0.1), fov: 58 - 24 * e } }
    }
    let doux_ = 0, fini_ = 0
    const oeil = { x: 0, z: GUE[0].z }

    // -------------------------------------------------------------------- Every picture
    let chemin = null, frais = 0
    st.etat = () => ({ etape, u: +u.toFixed(1), halte, piro, file: fil.liste.length, coupures, vues })
    st.aide = () => {
      if (etape === 'pierres') return { y: u > 0.8 ? 1 : 0 }
      if (etape === 'forme') { const b = tous.find((o) => !fil.liste.includes(o)); return b ? { go: P(loc(b.a.p).x + 0.3, 10.8), stop: 0.1, sprint: false } : {} }
      if (etape !== 'jeu' || noeud > 0) return {}
      const h = st.hero(), p = loc(h)
      if (perdus.length) { const q = perdus[0].a.p, d = plat(q, h); return { go: { ...q }, sprint: false, stop: 1.3, act: d < 1.7 } }
      const cible = halte < 1 ? { x: PORTILLON.x, z: 3 } : piro === 'su' ? { x: 11.9, z: -13.2 } : halte < 2 ? { x: 3.2, z: -10.2 } : halte < 3 ? { x: 0.3, z: -13 } : { ...RIVAGE }
      if (piro === 'parti' && halte > 1 && !cpt.compte) return { go: { ...h }, stop: 1, act: true }
      if (frais <= 0 || !chemin) { frais = 0.5; const corps = fil.liste.slice(2).map((b) => loc(b.a.p)); chemin = sente(p, cible, (q) => { let m = sec(q); for (const o of corps) if (hypot(o.x - p.x, o.z - p.z) > 0.9) m = min(m, hypot(o.x - q.x, o.z - q.z) - 0.2); return m }, { marge: 0.42, saute: bas }) ?? sente(p, cible, sec, { marge: 0.25, saute: bas }) }
      if (!chemin) return { go: P(cible.x, cible.z), sprint: false, stop: 0.2 }
      let k = 0, m = 9
      chemin.forEach((q, i) => { const d = hypot(q.x - p.x, q.z - p.z); if (d < m) { m = d; k = i } })
      const q = chemin[min(chemin.length - 1, k + 3)], saute = RANGS.some((r) => r.haut < 1 && r.s > 0 && p.x > 3.3 && p.x < 15.7 && abs(p.z - r.z) < 1.05 && (p.z - r.z) * (q.z - r.z) < 0.35 && abs(q.z - p.z) > 0.3)
      return { go: P(q.x, q.z), sprint: false, stop: 0.05, jump: saute }
    }
    if (reprise) jeu()
    else ouverture()
    return {
      update(dt, time, input = {}) {
        t += dt
        u += dt
        frais -= dt
        const film = st.update(dt, time, input), h = st.hero(), p = loc(h)
        voile.suit(game.camera?.position ?? h)
        recit.update(dt)
        promene(dt, time)
        // The evening falls as fast as one walks, and the water comes up through the grass.
        avance = max(avance, halte < 1 ? 0.22 * clamp((p.x + 1) / 15) : halte < 2 ? 0.25 + 0.4 * clamp((5 - p.z) / 15) : halte < 3 ? 0.68 : 0.72 + 0.28 * clamp((-13 - p.z) / 15))
        st.heures(st.heure + clamp(1.24 + 0.72 * avance - st.heure, 0, dt * 0.05))
        for (const [i, e] of eaux.entries()) if (i) e.taille(e.k0 = min(1, (e.k0 ?? 0.7 + 0.3 * avance) + clamp(0.72 + 0.34 * avance - (e.k0 ?? 0), 0, dt * 0.05)))
        if (film) return st.cine(film)
        if (etape === 'fin') return { done: true }
        if (etape === 'pierres') return pierres(dt, time, input)
        if (etape === 'forme') return forme(h)
        act = !!input.pressed
        compte -= dt
        grace -= dt
        vite += ((h.speed ?? 0) - vite) * (1 - exp(-dt * 6))
        // Takeru, one step behind the last of them.
        const q = troupe.queue(1.25), k = gens[T].tenu
        if (q && k && !perdus.length) { const v0 = hypot(q.x - k.x, q.z - k.z), e = min(1, (dt * max(4.5, 1.6 * v0)) / (v0 || 1)); q.x = k.x + (q.x - k.x) * e; q.z = k.z + (q.z - k.z) * e; if (v0 > 0.6) q.yaw = vers(k, { x: q.x, z: q.z }); const v = hypot(q.x - k.x, q.z - k.z) / max(dt, 1e-3); gens[T].tenu = { ...k, x: q.x, z: q.z, y: (enjambe += ((rang(loc(q)) || rang({ x: q.x - C.x - 0.3 * sin(q.yaw), z: q.z - C.z - 0.3 * cos(q.yaw) }) ? 0.52 : 0) - enjambe) * (1 - exp(-dt * 14))) + Y + sol(q.x - C.x, q.z - C.z), yaw: v > 0.2 ? q.yaw : k.yaw, speed: v < 0.15 ? 0 : min(5, v) } }
        else if (k) gens[T].tenu = { ...k, speed: 0 }
        if (noeud > 0) {
          if ((noeud -= dt) <= 0) { for (const b of perdus) b.a.pose_(null); reprends() }
          return { goal: but, text: '', view: undefined }
        }
        // What stops a child: water under its feet, a hedge, a coat that leaves.
        if (grace <= 0) for (const [i, b] of fil.liste.entries()) {
          const o = b.a.p, s = loc(o)
          if (sec(s) < -0.03) { casse(i, b, c.stop[b.i]); break }
          if (haies.some((m) => { const f = cos(m.a), g = sin(m.a), x = o.x - m.x, z = o.z - m.z; return abs(x * f - z * g) < m.w && abs(x * g + z * f) < m.d })) { casse(i, b, c.haut); break }
        } else for (const b of fil.liste) if (!b.saut && b.v > 0.5 && sec(loc(b.a.p)) < 0.05) b.saut = 0.01
        const premier = fil.liste[0]
        if (premier && plat(premier.a.p, h) > 2.5 && grace <= 0) casse(0, premier, c.vite)
        if (fil.liste.length > 3 && vite > 0.6 && grace <= 0 && h.y < Y + 0.9) for (const b of fil.liste.slice(2)) if (plat(b.a.p, h) < 0.44) { emmele(); break }
        if (coupures > 4) return { failed: c.assis }
        // Those who wait.
        let texte = st.touche() + ' : ' + c.compte, cible = null
        if (perdus.length && noeud <= 0) {
          const pres = perdus.map((b) => [plat(b.a.p, h), b]).sort((x, y) => x[0] - y[0])[0]
          cible = pres[1].a.p
          texte = ''
          if (pres[0] < 1.9) { st.invite(st.touche(), c.main); if (act) reprends() }
        } else if (piro === 'su' && plat(tous[4].a.p, h) < 2.1 && !recit.parle) trouve()
        else if (act) comptez()
        if (piro === 'su') { cible ??= tous[4].a.p; texte = '' }
        // Somebody who does not know where to go is told, by the one who closes.
        if (avance > trace + 0.02) { trace = avance; fige = 0 } else if ((fige += dt) > 22 && !recit.parle) { fige = 0; st.say(T, c.perdu[halte]) }
        // What is met on the way.
        if (etape === 'jeu') {
          const x = p.x, z = p.z
          if (halte < 1) {
            if (x > 1.6) dis('depart')
            if (x > 6.4) dis('flaque')
            if (z < 3.3 && x > 12) { halte = run.halte = 1; coupures = 0; dis('porte') }
          } else if (halte < 2) {
            if (z < -8.7 && !felin.on) { felin.on = true; miaule(st, h); }
            if (z < -8.7 && plat(p, EPOUVANTAIL) < 4.4) dis('bonsoir')
            for (const b of fil.liste) if (!b.salue && plat(loc(b.a.p), EPOUVANTAIL) < 2.7) { b.salue = true; b.a.gesture('salut'); st.bell(330 + 40 * b.i) }
            if (dit.bonsoir && tous[7].salue && dis('bonsoir2')) st.after(2.2, () => dis('bonsoir3'))
            if (piro === 'la' && z < -8.7 && x < 5.2 && fil.liste.includes(tous[4]) && felin.k > 2) sauve()
            if (piro === 'parti' && x < 4.2) manque += dt
            if (z < -11.7 || (x < 2.6 && z < -9)) { halte = 2; coupures = 0 }
          } else if (halte < 3) {
            manque += dt
            if (piro === 'la') { felin.on = true; if (felin.k > 2) sauve() }
            if (piro === 'rentre' && x < 1.6) { halte = run.halte = 3; coupures = 0; but = c.but4 }
          } else {
            if (z < -15.5) dis('pont')
            if (z < -28.4) fin()
          }
          if (piro === 'parti') { if (manque > 2.4) dis('leger'); if (manque > 9 && dis('force')) st.after(1.6, () => { compte = 0; comptez() }) }
        }
        return { goal: but, text: texte, target: cible ? { name: '', x: cible.x, z: cible.z } : undefined }
      },
      clear() { tous[5].a.pose.carry = null; gens[T].pose.carry = null; for (const b of tous) b.a.pose.reach = null; st.clear() },
    }
  },
}
const run_ = (ctx) => ctx.run ?? {}
