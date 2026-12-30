import { Group } from 'three'
import './ici.js'
import { PI, V, clamp, mix } from '../../../geo.js'
import { monte, P, Y, C, de, vers, sol, T, RIVE } from './lieu.js'
import { bande, plat } from './bande.js'
import { GUE, ECART } from '../modeles/vallon.js'
import { ROUE } from '../modeles/quartier.js'
import { godasse } from '../modeles/enfants.js'
import { vague } from '../modeles/vague.js'
import { main } from '../modeles/main.js'
import { cris } from '../textes/jonin.js'

// « Le compte est bon. » Eight voices, and seven children: the eighth number came
// from the head of the line. One hears it, or one sees over whom it lights. Then
// the one who is missing has to be found with a call and an answer, on stones that
// the river takes one by one, and brought back towards seven voices that count.
const c = cris.compte, { sin, cos, min, max, exp, abs, hypot, atan2 } = Math
const loc = (p) => ({ x: p.x - C.x, z: p.z - C.z })
const FILE = [2.4, 1.74, 1.08, 0.42, -0.24, -0.9, -1.56].map((x, i) => ({ x, z: -61.9 - 0.14 * sin(i * 2.1), yaw: -PI / 2 }))
const GARDE = { x: -2.9, z: -61.7 }
// The stones, by name. She is first heard on the left; when somebody comes she runs
// after her shoe, across the ford, then to the right, and down to the wheel. The way
// back is another one: straight towards the voices.
const g_ = (...n) => n.map((i) => GUE[i]), e_ = (...n) => n.map((i) => ECART[i])
const FUITE = [...e_(12, 11, 10, 18), ...g_(8), ...e_(19, 6, 7, 8, 9, 20, 21, 4, 5)]
const CHASSE = [...g_(12, 11, 10, 9), ...e_(19, 6, 7, 8, 9, 20, 21, 4, 5)]
const RETOUR = [...e_(5, 4, 3, 2, 1, 0), ...g_(11, 12)]
const COUP = 4, ATTENTE = 8 // where she waits: before the ford is crossed, then at the far bend
const EAU = [-0.4, -0.31]

export default {
  id: 'compte',
  name: 'Le compte est bon',
  goal: c.but,
  start(ctx) {
    const sait = !!ctx.run?.aveu
    const st = monte(ctx, 'compte', { heure: 2, eau: EAU[0], brume: 0.62, depart: sait ? { x: 0.4, z: -60, yaw: PI } : { x: 0.6, z: -64.6, yaw: PI } }), { run, gens, mets, plan, recit, voile, game } = st
    const troupe = bande(st, { ou: [...FILE, { x: 7, z: -60 }] }), { tous, cpt } = troupe, koma = tous[7]
    const cote = st.fait('liens.takeru.retour') ? 'retour' : 'oubli'
    const nuee = st.brouille(sait ? 0.86 : 0.62), houle = vague(st.lieu, st.mat, { haut: 1.5 })
    let etape = 'noir', u = 0, t = 0, film = null, der = null, but = c.but, fini = false, comptes = 0, demandes = 0, rang = 1, appels = 0, trempe = 0, bains = 0, tour = 0, sur_ = null, dit = new Set(), chaine = 0, grondeur = 0, souffle = 0, elan = 0
    st.flot.but = EAU[0]
    st.flot.force = 0.7
    troupe.sans(true)
    koma.a.show(false)
    mets(T, P(GARDE.x, GARDE.z, sol(GARDE.x, GARDE.z)), -PI / 2, null).mood('calme')
    st.eclaire(T, 8)
    const lueur = nuee?.halo({ ...P(GARDE.x, GARDE.z, 1.2), force: 0.9, taille: 0.7 })
    // The shoe goes before her: it turns, it waits, it goes on.
    const soulier = godasse(new Group(), st.mat)
    st.lieu.add(soulier)
    soulier.visible = false
    const flotte = { x: 0, z: 0 }

    const dis = (cle, l, plus) => { if (!l || dit.has(cle) || recit.parle) return false; dit.add(cle); st.say(l[0], st.dire(l[1]), plus); gens[l[0]]?.mood(l[2]); return true }
    const joue = (plans, fin) => { etape = 'film'; u = 0; return st.film(plans, fin) }
    const q = (i, yaw = PI) => ({ ...tous[i].a.p, yaw })
    const tourne = (yaw, sauf = -1) => { for (const b of tous) if (b.i !== 7 && b.i !== sauf) b.a.tenu = { ...b.a.tenu, yaw } }

    // ------------------------------------------------------------------- Eight voices
    function appelle(fin) {
      comptes++
      // The last number is said by the first of the line, with somebody else's voice.
      cpt.appelle({ pas: 0.42, faux: { 7: 0 }, fin })
    }
    function ouverture() {
      voile.vers(0, 1.2)
      st.masque(true)
      cpt.montre(false)
      joue([plan(c.ouvre[2], { from: P(0.6, -67.4, 2.0), from2: P(0.4, -66.2, 1.7), to: P(0.2, -61.6, 0.8), fov: 46, plus: 0.1 })], () => {
        st.masque(false)
        etape = 'file'
        u = 0
        but = c.but0
        mets(T, P(GARDE.x, GARDE.z, sol(GARDE.x, GARDE.z)), -PI / 2 - 0.5, null).mood('calme')
      })
    }
    // Every one a fist in the coat of whoever is in front. Three of them wait for
    // somebody to put it there. One counts without meaning to; and behind the last
    // one there is only milk.
    const lies = new Set(), NOTES = [392, 440, 494, 587, 494, 440, 523], MOT = { 4: 0, 2: 1, 6: 3 }, prise = Array(8).fill(0), apres = []
    let pres = null
    function lie(b) {
      lies.add(b.i)
      st.bell(NOTES[b.i])
      st.anneaux.ring({ ...b.a.p, y: b.a.p.y + 0.04 }, 0.55, 0xf4e6c0, 0.6)
      if (b.i in MOT) { b.a.mood(c.ouvre[MOT[b.i]][2]); apres.push(c.ouvre[MOT[b.i]]) }
    }
    function longe(h, input) {
      pres = null
      for (const b of tous.slice(0, 7)) {
        if (lies.has(b.i)) continue
        const d = plat(b.a.p, h)
        if (!(b.i in MOT)) { if (d < 1.5) lie(b) } else if (d < 1.55 && (!pres || d < plat(pres.a.p, h))) pres = b
      }
      if (pres) { st.invite(st.touche(), c.donne); if (input.pressed) lie(pres) }
      // Whoever does nothing is helped by the children themselves.
      if (u > 22 && u % 1.5 < 0.02) { const b = tous.slice(0, 7).find((o) => !lies.has(o.i)); if (b) lie(b) }
      if (!recit.parle && apres.length) recit.dis([apres.shift()])
      if (lies.size > 6 && !recit.parle && !apres.length) {
        etape = 'premier'
        u = 0
        but = c.but
        cpt.montre()
        cpt.tous('la')
      }
    }
    function poings(dt) {
      for (const b of tous.slice(1, 7)) {
        const q = tous[b.i - 1].a.p, p = b.a.p, d = plat(q, p) || 1, k = prise[b.i] = clamp(prise[b.i] + (lies.has(b.i) && abs((b.a.tenu?.yaw ?? 0) + PI / 2) < 0.7 ? dt / 0.45 : -dt / 0.3))
        b.a.pose.reach = k && b.a.tenu ? [{ hand: 0, point: st.root.localToWorld(V(q.x - 0.16 * (q.x - p.x) / d, q.y + 0.62 + 0.01 * sin(t * 2 + b.i), q.z - 0.16 * (q.z - p.z) / d)), w: k * k * (3 - 2 * k), pole: [0.5, -0.8, 0.2] }] : null
      }
    }
    // The one you look at, among those within reach: they turn to you before you ask.
    let vise = null, silence = 0
    function regarde(h) {
      const w = h.yaw ?? 0, note = (b) => { const d = plat(b.a.p, h), x = b.a.p.x - h.x, z = b.a.p.z - h.z; return d > 1.9 ? 99 : d + 1.1 * (1 + (sin(w) * x + cos(w) * z) / max(0.01, d)) }
      const b = tous.slice(0, 7).reduce((a, o) => (note(o) < note(a) ? o : a)), v = note(b) < 90 ? b : null
      if (v !== vise) {
        if (vise) vise.a.tenu = { ...vise.a.tenu, yaw: PI }
        vise = v
        if (v) st.anneaux.ring({ ...v.a.p, y: v.a.p.y + 0.04 }, 0.5, 0xf4e6c0, 0.5)
      }
      if (vise) vise.a.tenu = { ...vise.a.tenu, yaw: vers(vise.a.p, h) }
    }
    function reponds(b) {
      demandes++
      silence = 2.4
      b.a.tenu = { ...b.a.tenu, yaw: vers(b.a.p, st.hero()) }
      if (b.i === 0) return avoue()
      if (b.i === 5) {
        // She does not say it. She claps for herself, then shows the head of the line.
        cpt.crie(5)
        b.a.tenu = { ...b.a.tenu, yaw: vers(b.a.p, tous[0].a.p) }
        st.after(0.5, () => { b.a.gesture('montre'); st.anneaux.ring({ ...tous[0].a.p, y: tous[0].a.p.y + 0.05 }, 1.1, 0xb8433f, 1.2) })
        return
      }
      const l = c.dit[b.i]
      st.say(l[0], l[1], { urgent: true })
      b.a.mood(l[2])
    }
    function avoue() {
      run.aveu = 1
      recit.tais()
      cpt.montre(false)
      st.masque(true)
      const a = q(0)
      tourne(PI)
      tous[1].a.pose.reach = null
      joue([
        plan(c.aveu, { from: de(a, 1.75, -0.62, 1.12), from2: de(a, 1.55, -0.56, 1.12), to: de(a, 0, 0, 1.1), fov: 33, plus: 0.2, start: () => { tous[0].a.tenu = { ...tous[0].a.tenu, yaw: PI } } }),
      ], () => { etape = 'tete'; u = 0; but = c.butAzu; st.masque(true); recit.dis([c.pied[(run.faits?.['jonin.pied'] ?? st.fait('jonin.pied')) || (run.faits?.['jonin.gue'] ?? st.fait('jonin.gue'))] ?? c.pied.takeru]) })
    }
    // She has done something very serious, in order to help. A hand is enough.
    const paume = main(st.vue, st.mat, { bras: 1.2, ample: 0.62 }), S = V()
    paume.root.visible = false
    let doux_ = 0, tenue_ = 0
    function rassure(dt, time, input) {
      const a = tous[0].a, e = troupe.tete(0).y - a.p.y, w = PI
      doux_ = clamp(doux_ + (input.held || u > 9 ? dt / 0.5 : -dt / 0.4))
      tenue_ += dt * doux_
      // The head goes down by itself; under the hand, it comes up again.
      const leve = clamp(tenue_ / 3.2)
      a.pose_('tete', { k: 1 - leve })
      a.mood(leve > 0.7 ? 'calme' : 'peine')
      const from = P(loc(a.p).x + 0.12, loc(a.p).z + 1.12, RIVE + e * 0.92 + (st.calme ? 0 : 0.006 * sin(time * 1.6))), view = { from: { ...from, y: a.p.y + e * 0.98 }, to: { x: a.p.x + 0.04, y: a.p.y + e * 0.8, z: a.p.z }, fov: 48 }
      st.tiens(view, 48)
      const h = paume.root, k = doux_ * doux_ * (3 - 2 * doux_), q = st.vue.worldToLocal(st.root.localToWorld(S.set(a.p.x + 0.135, a.p.y + e * 0.775 + 0.004 * sin(time * 2.1), a.p.z + 0.1))).clone()
      h.visible = true
      h.position.set(0.3, -0.42, -0.62).lerp(q, k)
      const ax = h.position.x - 0.26, ay = h.position.y + 0.42, az = h.position.z - 0.02
      h.rotation.set(atan2(ay, hypot(ax, az)) * mix(0.6, 0.85, k), atan2(-ax, -az), -0.1, 'YXZ')
      paume.pose(k > 0.5 ? 'tate' : 'paume')
      paume.update(dt, time)
      if (u > 0.4) st.invite(st.touche(), c.tete)
      if (!recit.parle && (leve >= 1 || u > 16)) {
        h.visible = false
        joue([plan(null, { from: P(-0.6, -61.0, 1.6), from2: P(-0.4, -60.2, 1.4), to: P(0.4, -50, -0.2), fov: 48, seconds: 2.4, start: () => { cpt.etat(7, 'trou'); st.bell(98); nuee.but = 0.86 } })], () => { cherche(); recit.dis(c.garde[cote]) })
        return st.cine({ view })
      }
      return { hold: true, goal: but, text: '', view }
    }

    // --------------------------------------------------------------- A call, an answer
    function cherche() {
      etape = 'cherche'
      u = 0
      voile.vers(0, 1)
      st.masque(false)
      st.place(P(0.4, 0).x, P(0, -59.6).z, PI, Y + sol(0.4, -59.6))
      cpt.montre()
      for (let i = 0; i < 7; i++) cpt.etat(i, 'la')
      cpt.etat(7, 'trou')
      but = c.but2
      rang = 1
      appels = tour = souffle = elan = 0
      attente = 0.6
      sur_ = { x: 0.4, z: -59.6, y: sol(0.4, -59.6) }
      st.flot.but = EAU[1]
      st.flot.vite = 0.0016
      koma.a.show(true)
      soulier.visible = true
      tourne(PI)
      mets(T, P(-0.9, -59.7, sol(-0.9, -59.7)), PI, null).mood('peur')
      st.eclaire(T, 8)
      Object.assign(lueur ?? {}, P(-0.9, -59.7, 1.3))
      pose(FUITE[rang], -PI / 2)
      flotte.x = FUITE[2].x
      flotte.z = FUITE[2].z - 0.5
    }
    function pose(p, yaw, attitude = null) {
      koma.etat = 'pose'
      koma.a.libre = false
      koma.a.pose_(attitude)
      koma.a.tenu = { ...P(p.x, p.z, p.haut), yaw, speed: 0 }
    }
    let saut = null
    // She never waits for you, and she is quick: one leap, a breath, one leap. What
    // makes her go: somebody who comes near, or her shoe that leaves.
    function avanceK(dt) {
      const p = FUITE[rang], n = FUITE[rang + 1], h = loc(st.hero()), fin = !n
      souffle -= dt
      if (saut) {
        saut.k = min(1, saut.k + dt / 0.4)
        const { a, b, k } = saut
        koma.a.tenu = { ...P(mix(a.x, b.x, k), mix(a.z, b.z, k), mix(a.haut, b.haut, k) + 1.9 * k * (1 - k)), yaw: vers(P(a.x, a.z), P(b.x, b.z)), speed: 0, air: k < 1 }
        if (k >= 1) {
          saut = null
          souffle = 0.1
          st.bell(330 + 24 * (rang % 4))
          for (let r = 0; r < 2; r++) st.anneaux.ring(P(b.x, b.z, st.flot.y + 0.06), 0.9 + 0.7 * r, 0xe8f3f0, 1.1)
          st.poussiere.spray(P(b.x, b.z, st.flot.y + 0.05), { count: 9, color: 0xdcebe8, speed: 1.9, up: 2.1, size: 0.06, life: 0.5 })
        }
      } else if (!fin) {
        // The first time she crosses the whole ford before you; then a bend at a time.
        const d = hypot(h.x - p.x, h.z - p.z)
        if (!elan && (rang < COUP ? h.z > -55.2 : d < (rang === ATTENTE ? 3.6 : 4.6))) elan = rang < COUP ? 5 : 1
        if (elan && souffle <= 0) { elan--; saut = { a: p, b: n, k: 0 }; rang++ }
        else koma.a.tenu = { ...koma.a.tenu, yaw: vers(P(p.x, p.z), P(n.x, n.z)) }
      } else koma.a.tenu = { ...koma.a.tenu, yaw: vers(P(p.x, p.z), P(p.x + 1.2, p.z - 0.4)) }
      const s = n ?? { x: p.x + 0.95, z: p.z + 0.08 }
      flotte.x += (s.x + 0.25 * sin(t * 0.7) - flotte.x) * (1 - exp(-dt * 1.6))
      flotte.z += (s.z - 0.5 + 0.2 * cos(t * 0.9) - flotte.z) * (1 - exp(-dt * 1.6))
      flotteur()
    }
    const flotteur = () => { soulier.position.set(flotte.x, st.flot.y + 0.02 + 0.03 * sin(t * 2.2), flotte.z); soulier.rotation.set(0.12 * sin(t * 1.9), t * 0.5, 0.16 * sin(t * 1.4)) }
    function crieKoma() {
      const n = appels++
      attente = 1.5
      st.say('hero', c.appels[n % 3], { urgent: true })
      // The third time, somebody on the bank wants to help.
      if (n === 2) { st.after(0.5, () => cpt.crie(7, { qui: 0 })); st.after(1.1, () => recit.dis(c.azu)) }
      st.after(n === 2 ? 1.2 : 0.75, () => {
        if (etape !== 'cherche') return
        cpt.crie(7)
        const p = koma.a.p
        for (let k = 0; k < 3; k++) st.after(0.12 * k, () => st.anneaux.ring({ x: p.x, y: Y + st.flot.y + 0.05, z: p.z }, 1 + k, 0xe58aa0, 1.1))
        const l = c.loin[rang < COUP ? 0 : rang < 9 ? 1 : 2]
        if (n !== 2) st.after(0.8, () => dis('loin' + l[1].length, l))
      })
    }
    let attente = 0
    // The hero in the river: it carries, it never drowns. It gives back what it takes.
    function bain(dt) {
      const h = st.hero(), p = loc(h), dans = p.z < -34.2 && p.z > -57.6 && h.y < Y - 0.85
      if (!dans) { trempe = 0; const y = h.y - Y; if (h.grounded !== false && (p.z < -57.6 || y > -0.75)) sur_ = { x: p.x, z: p.z, y }; return false }
      if (trempe === 0) { st.bell(147); st.poussiere.spray({ x: h.x, y: Y + st.flot.y, z: h.z }, { count: 26, color: 0xdcebe8, speed: 3, up: 3, size: 0.09, life: 0.7 }) }
      trempe += dt
      if (trempe > 1.1) {
        bains++
        run.bains = (run.bains || 0) + 1
        trempe = 0
        st.flot.y += 0.012
        // Back on the last stone one stood on, at its middle.
        const o = [...GUE, ...ECART].filter((g) => hypot(g.x - sur_.x, g.z - sur_.z) < 1)[0]
        st.place(P(o?.x ?? sur_.x, 0).x, P(0, o?.z ?? sur_.z).z, h.yaw, Y + (o?.haut ?? sur_.y) + 0.05)
      }
      return true
    }

    // ------------------------------------------------------------------- Her hand
    const der_ = FUITE[FUITE.length - 1], elle = { ...P(der_.x, der_.z, der_.haut), yaw: -PI / 2 + 0.42 }
    const profil = { from: P(der_.x + 0.1, der_.z + 2.15, 0.55), to: P(der_.x + 0.4, der_.z - 0.2, 0.2), fov: 44 }
    function penche() {
      run.presque = 1
      recit.tais()
      cpt.montre(false)
      st.masque(true)
      pose(der_, elle.yaw, 'offre')
      flotte.x = der_.x + 0.95
      flotte.z = der_.z - 0.42
      joue([plan(c.presque, { ...profil, from2: P(der_.x + 0.15, der_.z + 1.95, 0.5), plus: 0.5, start: () => { koma.a.pose_('bascule', { k: -0.16 }); tend(0.9) } })], () => { etape = 'main'; u = 0; st.bell(220) })
    }
    function attrape() {
      tend(0)
      const b = koma.a
      st.bell(587)
      b.pose_('accroupi').mood('peine')
      const l = c.gauche, p = { ...P(der_.x, der_.z, der_.haut), yaw: vers(P(der_.x, der_.z), P(der_.x - 1.4, der_.z + 0.6)) }
      const roue = { from: P(der_.x + 0.4, der_.z + 1.2, 0.8), from2: P(der_.x + 0.8, der_.z + 1.0, 0.75), to: P(ROUE.x - 0.6, ROUE.z, 0.1), fov: 40 }
      const part = () => { flot2 = { t: 0, x: flotte.x, z: flotte.z } }
      joue([
        plan(null, { ...roue, seconds: 2.7, start: part }),
        plan(l[0], { from: de(p, 1.3, 0.35, 0.62), from2: de(p, 1.15, 0.3, 0.6), to: de(p, 0, 0, 0.5), fov: 36, plus: 1, start: () => { soulier.visible = false; b.tenu = { ...b.tenu, yaw: p.yaw } } }),
      ], () => { etape = 'parle'; u = 0; but = c.but4; lui = { p, n: 0, t: 0, vue: { from: de(p, 1.15, 0.3, 0.6), to: de(p, 0, 0, 0.5), fov: 36 } } })
    }
    // Two sentences. They are yours; she answers the first with her number.
    let lui = null
    function parle(dt, input) {
      const { p } = lui, l = c.gauche, der = lui.vue, e = 1 - exp(-dt * 2.6), v = lui.n < 2 ? { from: de(p, 1.4, 0.5, 0.96), to: de(p, 0, 0, 0.52), fov: 36 } : { from: de(p, 1.25, 0.15, 0.92), to: de(p, 0, 0, 0.88), fov: 34 }
      lui.t += dt
      for (const k of ['x', 'y', 'z']) { der.from[k] += (v.from[k] - der.from[k]) * e; der.to[k] += (v.to[k] - der.to[k]) * e }
      der.fov += (v.fov - der.fov) * e
      if (!recit.parle) {
        if (lui.n === 0) { st.invite(st.touche(), l[1][1]); if (input.pressed && lui.t > 0.3 || lui.t > 9) { lui.n = 1; recit.dis([l[1]], () => { lui.n = 2; koma.a.pose_(null); koma.a.mood('peur'); recit.dis([l[2]], () => { lui.n = 3; lui.t = 0; koma.a.mood('calme'); st.bell(523) }) }) } }
        else if (lui.n === 3) { st.invite(st.touche(), l[3][1]); if (input.pressed && lui.t > 0.3 || lui.t > 9) { lui.n = 4; recit.dis([l[3]], monte_) } }
      }
      return { hold: true, goal: but, text: '', view: der }
    }
    function monte_() {
        recit.tais()
        flot2 = null
        portee = true
        porte()
        etape = 'dos'
        u = 0
        st.masque(false)
        but = c.but3
        cpt.montre()
        cpt.etat(7, 'pris')
        st.place(P(der_.x, 0).x, P(0, der_.z).z, PI / 2, Y + der_.haut + 0.04)
        sur_ = { x: der_.x, z: der_.z, y: der_.haut }
        nuee.but = 0.95
        chaine = 0.4
    }
    let flot2 = null, portee = false
    // Her hand goes to the shoe, all the way, then a little further.
    const tend = (w) => { koma.a.pose.reach = w ? [{ hand: 1, point: st.root.localToWorld(V(P(flotte.x, 0).x - 0.1, Y + st.flot.y + 0.12, P(0, flotte.z).z)), w, pole: [-0.4, -0.7, 0.2] }] : null }
    // Eight kilos of wet coat, chin on your shoulder.
    function porte() {
      const h = st.hero()
      koma.a.libre = false
      koma.a.pose_('grimpe')
      koma.a.tenu = { x: h.x + 0.27 * sin(h.yaw), z: h.z + 0.27 * cos(h.yaw), y: h.y + 0.66, yaw: h.yaw, speed: 0 }
    }
    function gronde() {
      etape = 'gronde'
      u = 0
      recit.tais()
      cpt.montre(false)
      grondeur = 1
      const p = { x: GUE[11].x, z: GUE[11].z }, h = { ...P(p.x, p.z, GUE[11].haut) }
      st.place(h.x, h.z, 0, h.y + 0.04)
      st.bell(65); st.after(0.4, () => st.bell(58)); st.after(0.8, () => st.bell(52))
      joue([
        plan(c.huit, { from: { x: h.x - 1.3, y: h.y + 1.5, z: h.z - 2.2 }, from2: { x: h.x - 1.1, y: h.y + 1.45, z: h.z - 2.0 }, to: { x: h.x, y: h.y + 1.15, z: h.z }, fov: 40, start: () => { cpt.crie(7) } }),
      ], () => {
        // Something as wide as the river comes down it, and the bank is two leaps away.
        etape = 'fuis'
        u = 0
        but = c.but5
        st.masque(false)
        st.place(h.x, h.z, 0, h.y + 0.04)
        onde = { t: 0, x: p.x, v: 3.4 }
        nuee.but = 0.5
        gens[T].mood('peur')
        gens[T].gesture('appelle')
        st.flot.but = -0.2
        st.flot.vite = 0.03
        recit.dis([c.cours])
      })
    }
    function fuis(h) {
      const q = loc(h), sauf = q.z < -57.7, prise = onde.x - 21 + onde.v * onde.t > q.x - 0.6
      if (u % 0.5 < 0.017) st.bell(50 + 10 * sin(u * 3))
      if (!sauf && !prise && u < 9) return null
      if (!sauf) { run.bains = (run.bains || 0) + 1; st.place(P(0.2, 0).x, P(0, -58.5).z, 0, Y + sol(0.2, -58.5)) }
      recit.tais()
      const p = { x: GUE[11].x, z: GUE[11].z }
      etape = 'fin'
      joue([plan(null, { from: P(p.x + 3.4, p.z - 1.6, 1.3), from2: P(p.x + 3.1, p.z - 1.5, 1.1), to: P(p.x - 6, p.z + 1.5, 0.5), fov: 58, seconds: 2.8, start: () => { onde.x += onde.v * onde.t - 7.2 * onde.t; onde.v = 7.2; st.flot.but = 0; st.flot.vite = 0.1 } })], () => { fini = true; delete run.aveu; delete run.presque })
      return st.cine({ view: { from: P(p.x + 3.4, p.z - 1.6, 1.3), to: P(p.x - 6, p.z + 1.5, 0.5), fov: 58 } })
    }
    let onde = null

    // ------------------------------------------------------------------ Every picture
    const suis = (liste) => {
      // The next stone of a path, and the leap to it when one stands at the edge.
      const h = st.hero(), p = loc(h)
      let k = 0, m = 99
      liste.forEach((s, i) => { const d = hypot(s.x - p.x, s.z - p.z); if (d < m) { m = d; k = i } })
      const s = liste[min(liste.length - 1, m < 0.42 ? k + 1 : m > 1.5 ? k : k + (st.aide.k === k ? 1 : 0))], d = hypot(s.x - p.x, s.z - p.z)
      if (m < 0.42) st.aide.k = k
      return { go: P(s.x, s.z, s.haut), stop: 0.12, sprint: false, jump: d > 0.95 && d < 1.75 }
    }
    st.etat = () => ({ etape, u: +u.toFixed(1), lies: lies.size, tete: +tenue_.toFixed(1), rang, onde: onde && +(onde.x - 21 + onde.v * onde.t).toFixed(1), x: +loc(st.hero()).x.toFixed(1), z: +loc(st.hero()).z.toFixed(1) })
    st.aide = () => {
      if (etape === 'file') { const b = tous.slice(0, 7).find((o) => !lies.has(o.i)); return b ? { go: P(loc(b.a.p).x, -63.0), stop: 0.25, sprint: false, act: pres === b && u % 1 > 0.5 } : {} }
      if (etape === 'tete') return { hold: true, act: u > 0.5 }
      if (etape === 'parle') return { act: !recit.parle && lui.t > 0.5 }
      if (etape === 'fuis') return suis([...g_(11, 12), { x: 0, z: -58.6, haut: RIVE }])
      if (etape === 'premier' || etape === 'interroge') {
        if (cpt.compte) return {}
        if (etape === 'premier') return { act: u > 0.6 }
        const p = tous[0].a.p
        return { go: P(p.x - C.x + 0.1, p.z - C.z - 1.0), stop: 0.3, sprint: false, act: vise === tous[0] || (!!vise && !demandes) }
      }
      if (etape === 'cherche') return { ...suis([{ x: 0.4, z: -58.9, haut: RIVE }, ...CHASSE]), act: attente <= -1.5 }
      if (etape === 'main') return { act: u > 0.5 }
      if (etape === 'dos') return { ...suis([...RETOUR, { x: 0, z: -58.4, haut: RIVE }]), act: attente <= -2 }
      return {}
    }
    if (sait) { cherche(); if (run.presque) { rang = FUITE.length - 1; pose(der_, elle.yaw); st.place(P(CHASSE.at(-2).x, 0).x, P(0, CHASSE.at(-2).z).z, -PI / 2, Y + CHASSE.at(-2).haut + 0.05); penche() } }
    else ouverture()
    return {
      update(dt, time, input = {}) {
        if (portee) porte()
        film = st.update(dt, time, input)
        t += dt
        u += dt
        recit.update(dt)
        voile.suit(der?.from ?? game.camera?.position ?? st.hero())
        if (flot2) { flot2.t += dt; const k = clamp(flot2.t / 1.9); flotte.x = mix(flot2.x, ROUE.x - 0.9, k * k); flotte.z = mix(flot2.z, ROUE.z, k); flotteur(); if (k >= 1 && soulier.visible) { soulier.visible = false; st.bell(82); st.poussiere.spray(P(ROUE.x - 0.9, ROUE.z, 0.2), { count: 22, color: 0xdcebe8, speed: 3, up: 3, size: 0.09, life: 0.7 }) } }
        else if (etape === 'film' && soulier.visible) flotteur()
        if (onde) { onde.t += dt; houle.pose(onde.x - 21 + onde.v * onde.t, clamp(onde.t / 0.6), st.flot.y, time); }
        if (film) { der = film.view; return st.cine(film) }
        der = null
        if (fini) return { done: true }
        attente -= dt
        const h = st.hero()
        if (['file', 'premier', 'interroge'].includes(etape)) poings(dt)
        if (etape === 'file') { longe(h, input); return { goal: but, text: '' } }
        if (etape === 'tete') return rassure(dt, time, input)
        if (etape === 'parle') return parle(dt, input)
        if (etape === 'fuis') return fuis(h) ?? { goal: but, text: '', target: { name: '', x: P(0.1, 0).x, z: P(0, -58.6).z } }
        if (etape === 'premier') {
          if (!comptes) { st.invite(st.touche(), c.compter); if (input.pressed || u > 9) appelle(() => { dis('bon', c.bon); etape = 'interroge'; u = 0; but = c.but1 }) }
          return { goal: but, text: '' }
        }
        if (etape === 'interroge') {
          silence -= dt
          if (u > 1.2) regarde(h)
          if (u > 3.2 && !cpt.compte && silence <= 0) {
            if (vise) { if (!recit.parle) { st.invite(st.touche(), c.demander); if (input.pressed) reponds(vise) } }
            else if (input.pressed) { silence = 1; appelle(() => dis('encore', c.encore)) }
            if (u > 26 && !dit.has('moko')) { dit.add('moko'); reponds(tous[5]) }
            if (u > 60) avoue()
          }
          if (etape !== 'interroge') return st.cine({ view: { from: { ...h, y: h.y + 1.6 }, to: tous[0].a.p, fov: 40 } })
          return { goal: but, text: vise ? '' : st.touche() + ' : ' + c.compter }
        }
        if (etape === 'cherche') {
          bain(dt)
          avanceK(dt)
          if (attente <= 0 && (u > 12 || !recit.parle)) { st.invite(st.touche(), c.appeler); if (input.pressed) crieKoma() }
          if ((tour -= dt) <= 0) { tour = 6.5; if (!recit.parle && !cpt.compte && attente <= 0) cpt.appelle({ a: 6, pas: 0.32 }) }
          if (rang === FUITE.length - 1 && !saut && plat(koma.a.p, h) < 2.3) { penche(); return st.cine({ view: profil }) }
          if (u > 110 || bains > 7) return { failed: c.perdue }
          return { goal: but, text: '' }
        }
        if (etape === 'main') {
          // She leans until there is nothing under her any more.
          const k = clamp(u / 2.6)
          koma.a.pose_('bascule', { k: -0.62 * k * k })
          tend(1)
          koma.a.tenu = { ...koma.a.tenu, x: P(der_.x + 0.18 * k, 0).x }
          flotteur()
          der = { from: P(der_.x + 0.15 + 0.1 * k, der_.z + 1.95 - 0.35 * k, 0.5 - 0.1 * k), to: P(der_.x + 0.4 + 0.15 * k, der_.z - 0.2, 0.2 - 0.08 * k), fov: 44 - 5 * k }
          if (u > 0.25) st.invite(st.touche(), c.attraper)
          if (input.pressed && u > 0.25) { attrape(); return st.cine({ view: der }) }
          if (k >= 1) return { failed: c.perdue }
          return { hold: true, view: der, goal: '', text: '' }
        }
        if (etape === 'dos') {
          bain(dt)
          // Their voices are the only bank there is. One can ask for them.
          if (attente <= 0 && !cpt.compte) { st.invite(st.touche(), c.compter); if (input.pressed) { attente = 1.2; chaine = 9; st.say('hero', c.compter, { urgent: true }); st.after(0.5, () => cpt.appelle({ a: 6, pas: 0.34 })) } }
          if ((chaine -= dt) <= 0 && !cpt.compte) { chaine = 9; cpt.appelle({ a: 6, pas: 0.4 }) }
          if (u > 4) dis('dos0', c.dos[0])
          if (u > 10) dis('dos1', c.dos[1])
          const p = loc(h), au_bord = hypot(p.x - GUE[11].x, p.z - GUE[11].z) < 0.9 || (p.x < 1.4 && p.z < -50) || p.z < -57
          if (au_bord && u > 2) { gronde(); return st.cine({ view: { from: { x: h.x - 1.3, y: h.y + 1.5, z: h.z - 2.2 }, to: { x: h.x, y: h.y + 1.15, z: h.z }, fov: 40 } }) }
          if (u > 90) return { failed: c.perdue }
          return { goal: but, text: '' }
        }
        return { goal: but, text: '' }
      },
      clear() { paume.dispose(); gens[T].pose.carry = null; for (const b of tous) b.a.pose.reach = null; st.clear() },
    }
  },
}
