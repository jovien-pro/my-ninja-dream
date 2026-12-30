import { Batch, CLOTH, METAL, WOOD, PI, clamp, group, mix, array, tint, V } from '../../../geo.js'
import { cris } from '../textes/hokage.js'
import { de, vers, doux } from '../outils/scene.js'
import { main } from '../modeles/main.js'
import { baton, palanche, wild, LIGNE } from '../modeles/porte.js'
import { poule } from '../modeles/poule.js'
import { air as AIR } from '../modeles/enfants.js'
import { monte, devant, G } from './porte.js'

// « Elle a raison. » Through the eyes of whoever holds the stick. A child of eleven
// tries everything one tries at an exam: left, right, over, under, a lie, a feint,
// straw, a hen, the door itself. One can stop her every time. That is not the exam.
const c = cris.raison, { sin, cos, min, max, exp, abs, hypot, floor } = Math
const A = 'examen.azu', KO = 'kiyose', BETE = 'examens.caporal'
const OEIL = { x: 0, y: 1.5, z: 130.75 }, D = { x: 0, z: 127.3 }, TOUCHE = 129.72
const COTE = { g: -0.82, d: 0.82, h: 0, b: 0 }, POSE = { g: 'elanD', d: 'elanG', h: 'elanH', b: 'elanB' }
// Each act: what she tries, one line for one run. A list runs without a rest.
const ACTES = [
  [{ m: ['g'], lent: 1.7 }, { m: ['d'], lent: 1.4 }, { m: ['b'], lent: 1.3 }, { m: ['h'], lent: 1.3 }, { m: ['d'] }],
  [{ m: ['h'], ruse: 'derriere' }, { m: ['d'], feinte: 'g' }, { m: ['b'], ruse: 'paille' }, { m: ['d'], ruse: 'poule' }, { m: ['h'], ruse: 'porte' }],
  [{ m: ['g', 'd'] }, { m: ['h', 'b'] }, { m: ['g', 'h'], feinte: 'd' }, { m: ['b', 'd', 'g'] }],
]

export default {
  id: 'raison',
  name: 'Elle a raison',
  goal: c.but,
  start(ctx) {
    const acte0 = min(3, ctx.run?.raison || 0), st = monte(ctx, 'raison', { h: 2, cassee: true }), { run, gens, mets, marche, tourne, plan, recit, voile, tentes } = st
    let acte = acte0, rang = 0, etape = 'noir', u = 0, der = null, but = '', fini = false, garde = 'm', depuis = 9, coup = 0, secousse = 0, rate = 0, pares = 0, passes = 0, k3 = 0, neutre = false, demande = 0, montre = false, silence = 0, ferme = false, pres = 0
    const va = (e) => { etape = e; u = 0 }
    const joue = (plans, fin) => { va('film'); recit.tais(); poing.visible = montre = false; st.masque(false); return st.film(plans, fin) }

    // ------------------------------------------------------- What the player holds
    const poing = group(st.vue), lance = baton(poing, st.mat), mains = [0, 1].map((k) => { const m = main(poing, st.mat, { gauche: !k, bras: 0.95, manche: 0x3b4f78, bord: 0xd9a441 }); m.pose('prise'); m.root.position.set(k ? 0.25 : -0.25, 0.034, 0.072); m.root.rotation.set(0.42, k ? 0.12 : -0.12, 0, 'YXZ'); return m })
    poing.visible = false
    lance.rotation.x = 0.2
    const TENUES = { m: [0, -0.27, -0.66, 0], h: [0, 0.2, -0.64, 0.02], b: [0, -0.4, -0.7, -0.03], g: [-0.33, -0.16, -0.68, 1.3], d: [0.33, -0.16, -0.68, -1.3], l: [0.02, 0.43, -0.64, 0.05], v: [0.37, -0.15, -0.4, -0.33] }, ici = [...TENUES.m]
    // The forearms always come from below, wherever the stick is.
    function tenir(T, dt, time, vite = 17) {
      const q = 1 - exp(-dt * vite)
      for (let i = 0; i < 4; i++) ici[i] += (T[i] - ici[i]) * q
      const r = clamp(ici[3] / 1.3, -1, 1), lever = clamp((ici[1] + 0.27) / 0.7)
      poing.position.set(ici[0] + 0.012 * coup * sin(time * 90), ici[1] + 0.004 * sin(time * 1.6) + 0.03 * coup, ici[2] + 0.13 * coup)
      poing.rotation.set(0.12 * coup, 0, ici[3] + 0.05 * coup * sin(time * 70))
      lance.rotation.x += ((montre ? 1.15 : 0.2) - lance.rotation.x) * q
      mains.forEach((m, k) => { m.root.rotation.set(mix(0.42, 1.2, lever * (1 - abs(r))) + 0.35 * abs(r), (k ? 0.12 : -0.12) * (1 - abs(r)) - r * ((r > 0) === (k === 1) ? 0.95 : 0.35), 0, 'YXZ'); m.update?.(dt, time) })
    }
    // What is left of a spear, across his knees. One thumb has its habits there.
    const reste = baton(st.root, st.mat)
    let frotte = -1
    reste.visible = false
    const marque = () => { const g = gens[G].p, a = gens[G].tenu?.yaw ?? gens[G].yaw; return { ...de({ x: g.x, z: g.z, yaw: a }, 0.4, -0.44), y: 0.73 } }
    function garder(dt, time) {
      const g = gens[G].p, a = gens[G].tenu?.yaw ?? gens[G].yaw, sur = (x, h) => { const q = de({ x: g.x, z: g.z, yaw: a }, 0.4, x); return V(q.x, h, q.z) }, m = sur(0, 0.715)
      reste.position.copy(m)
      reste.rotation.set(0.12, a, 0)
      if (frotte >= 0) frotte += dt
      // Twice along the notch, a rest, and the hand goes away.
      const s = frotte < 0 ? 0 : 0.045 * sin(min(frotte, 2.1) * 4.5), part = doux((frotte - 2.3) / 0.8)
      gens[G].pose.reach = [{ hand: 0, point: sur(-0.44 + s + 0.2 * part, 0.75 + 0.05 * sin(PI * part)), w: 1, pole: [-0.6, -0.5, 0.2] }, { hand: 1, point: sur(0.26, 0.74), w: 1, pole: [0.6, -0.5, 0.2] }]
    }
    // Straw in the eyes: it sticks for a moment, then it slides.
    const yeux = group(st.vue), brins = new Batch()
    for (let i = 0; i < 150; i++) { const x = (wild(i) - 0.5) * 1.15, y = -0.02 + 0.36 * wild(i + 50) ** 0.8, a = wild(i + 9) * PI, l = 0.05 + 0.07 * wild(i + 3), z = -0.52 - 0.05 * wild(i + 7); brins.pipe([V(x, y, z), V(x + l * cos(a), y + l * sin(a), z - 0.02)], [0.0042, 0.002], tint(i % 4 ? 0xd9b45c : 0xf0d88e, 0.75 + 0.4 * wild(i + 21)), CLOTH, 4) }
    brins.mesh(yeux, st.mat)
    yeux.visible = false
    let paille = 9
    const bec = poule(st.root, st.mat), vol = { t: 9 }
    bec.root.visible = false
    st.add({ clear() { bec.root.removeFromParent() } })

    // --------------------------------------------------------------------- The stage
    const fardeau = palanche(st.root, st.mat)
    const surG = () => { gens[G].pose.carry = { object: fardeau.root, where: 'chest', at: [0, 0.4, 0.06] } }
    const surA = () => { gens[A].pose.carry = { object: fardeau.root, where: 'chest', at: [0, 0.36, 0.055] }; gens[A].pose.reach = [0, 1].map((i) => ({ hand: i, local: [i ? 0.3 : -0.3, 0.37, 0.03], w: 1, pole: [i ? 0.5 : -0.5, -0.8, 0.3] })) }
    // A thing changes hands: the first lets go, the other takes it a moment later.
    const donne = (de_, a) => { gens[de_].pose.carry = null; gens[de_].pose.reach = null; st.after(0.08, a) }
    mets(A, { ...D, y: 0, z: 125.4 }, PI)
    st.place(OEIL.x, OEIL.z - 0.1, 0, 0)
    const pt = (x, y, z) => ({ x, y, z })
    const vif = (l, f, plus = {}) => { const p = plan(l, { ...plus, from: OEIL, to: OEIL, start() { plus.start?.(); Object.assign(p, f()) } }); return p }
    const fixe = (from, to, plus) => () => ({ from, to, ...plus })
    const taille = { [G]: 1.55 }, tete = (id, bas = 0) => { const a = gens[id]; return { x: a.p.x, y: a.p.y + (taille[id] ??= a.body?.eye ?? 1.2) - bas, z: a.p.z, yaw: a.tenu?.yaw ?? a.yaw } }
    const portrait = (id, s = 1, { d = 1.7, bas = 0, haut = 0.02, cote = 0.42 } = {}) => () => { const q = tete(id, bas); return { from: de(q, d, cote * s, haut), from2: de(q, d * 0.9, cote * 0.85 * s, haut), to: de(q, 0, 0, -0.04) } }
    const moi = (s = 1, d = 1.9) => () => { const h = st.hero(), q = { ...h, y: h.y + 1.42 }; return { from: de(q, d, 0.55 * s), from2: de(q, d * 0.9, 0.46 * s), to: de(q, 0, 0, -0.05) } }
    const lui = (s = 1) => portrait(G, s, { d: 1.8, bas: 0.32 })
    const cadre = (l, k = 0, plus) => vif(l, l[0] === 'hero' ? moi(k % 2 ? 1 : -1) : l[0] === G ? lui(k % 2 ? -1 : 1) : portrait(l[0], k % 2 ? 1 : -1), { fov: 35, ...plus })
    const dit = (l) => { if (!l) return; gens[l[0]]?.mood(l[2] ?? 'calme'); st.say(l[0], st.dire(l[1]), { urgent: true }) }

    function ouverture() {
      const o = c.ouvre
      surA()
      reste.visible = true
      voile.vers(0, 1.1)
      joue([
        // The picture first, then the words.
        vif(null, moi(1), { fov: 35, seconds: 1.1 }), cadre(o[0], 0, { seconds: 2.9 }), vif(o[1], portrait(A, 1, { d: 2.3, haut: 0, cote: 0.35 }), { fov: 34 }), cadre(o[2], 1),
        // He says nothing about it, and nobody asks.
        vif(null, () => { const m = marque(), q = { ...m, yaw: gens[G].tenu?.yaw ?? gens[G].yaw }; return { from: de(q, 0.62, -0.2, 0.5), from2: de(q, 0.5, -0.14, 0.42), to: de(q, 0, 0.05, 0), to2: de(q, 0, 0.01, 0) } }, { fov: 34, seconds: 3.4, start: () => { frotte = 0; st.after(3.2, () => st.bell(131)) } }),
      ], () => {
        // The thing itself, what is cut in it, and what it weighs: learned while they talk.
        reste.visible = false
        frotte = -1
        gens[G].pose.reach = null
        ici.splice(0, 4, 0.1, -0.7, -0.6, -0.1)
        va('essai')
        but = c.essai
        montre = true
        essais = new Set()
        voile.vers(0, 0.3)
        st.after(1.7, () => { montre = false })
        st.after(1.9, () => recit.dis(o.slice(3), () => { pret = true }, [null, null, () => marche(A, { x: 2.55, y: 0, z: 127.6 }, 2.2, () => { tourne(A, vers(gens[A].p, gens[G].p)); donne(A, surG); st.after(0.9, () => marche(A, { ...D, y: 0, yaw: PI }, 2.6)) })]))
      })
    }
    let essais = new Set(), pret = false, sonde = null
    // She talks, and while she talks a foot leaves on its own.
    const tate = (m) => { sonde = { m, t: 0 }; pars(m) }
    function sonder(dt) {
      if (!sonde) return
      const a = gens[A], s = sonde, k = s.fini ? 1 - clamp((s.t - s.fini) / 0.35) : doux(s.t / 1.5)
      s.t += dt
      a.pose_(k > 0.05 ? POSE[s.m] : acte === 1 ? 'accroupi' : null, { k: 0.75 * k })
      if (!s.fini && s.t > 0.2 && garde === s.m) { s.fini = s.t; coup = 0.35; st.bell(330); st.bell(494) }
      // Nobody stopped her. She did not go either: she only wanted to know.
      else if (!s.fini && s.t > 1.9) { s.fini = s.t; st.bell(131); a.gesture('non') }
      if (s.fini && s.t > s.fini + 0.4) { sonde = null; a.pose_(acte === 1 ? 'accroupi' : null) }
    }

    // -------------------------------------------------------------------- The assaults
    function suite(n) {
      acte = n
      run.raison = n
      rang = 0
      but = n < 3 ? c.but : ''
      if (n === 3) return epuisee()
      va('pose')
      const avant = [null, c.entre1, c.entre2][n]
      if (n === 0) return dit(c.leçon)
      // Out of breath, she comes and says it from close by.
      const a = gens[A]
      va('cause')
      marche(A, { x: n === 1 ? 0.2 : -0.12, y: 0, z: n === 1 ? 128.7 : 129.1, yaw: PI }, 1.9, () => {
        if (n === 1) a.pose_('accroupi')
        a.mood(n === 1 ? 'peine' : 'colère')
        const [m1, m2] = n === 1 ? ['d', 'g'] : ['g', 'h']
        recit.dis(avant, () => { sonde = null; a.pose_(null); marche(A, { ...D, y: 0, yaw: PI }, 3.6, () => va('pose')) }, [() => st.after(2, () => tate(m1)), null, () => st.after(0.5, () => tate(m2))])
      })
    }
    let e = null, demi = 0
    function lance_() {
      const q = ACTES[acte][rang]
      e = { ...q, i: 0, t: 0, phase: 'ruse', T: [1.05, 0.74, 0.6][acte] * (q.lent || 1) * (st.calme ? 1.2 : 1), de: { ...D }, sale: false }
      va('assaut')
      if (e.ruse === 'derriere') { recit.dis(c.ruses.derriere); gens[A].gesture('montre'); mets(BETE, { x: 3.4, y: 0, z: 132.6 }, PI / 2 + 0.5); marche(BETE, { x: 1.05, y: 0, z: 131.1 }, 1.3); e.attend = 4.4 }
      else if (e.ruse === 'paille') { dit(c.ruses.paille); e.attend = 0.9; gens[A].pose_('elanB', { k: 0.8 }) }
      else if (e.ruse === 'poule') { dit(c.ruses.poule); e.attend = 0.5; vol.t = 0; bec.root.visible = true }
      else if (e.ruse === 'porte') { dit(c.ruses.porte); e.attend = 1.5 }
      else e.attend = 0
    }
    const pied = (m) => ({ x: gens[A].p.x + (m === 'g' ? 0.22 : m === 'd' ? -0.22 : 0), y: 0.05, z: gens[A].p.z + 0.1 })
    const pars = (m) => { const q = pied(m); st.poussiere.spray(q, { count: 12, color: 0xe2cfa4, speed: 1.6, up: 1, size: 0.09, life: 0.55, fall: 3 }); st.anneaux.ring(q, m === 'h' ? 0.75 : 0.5, 0xffe2a8, 0.4); st.bell({ g: 262, d: 330, h: 440, b: 196 }[m]) }
    function assaut(dt, time) {
      const a = gens[A], m = e.m[e.i]
      e.t += dt
      if (e.phase === 'ruse') {
        if (e.t < e.attend) return
        if (e.ruse === 'derriere') { secousse = 1; coup = 1; st.bell(147); dit(c.ruses.vrai) }
        if (e.ruse === 'paille') { paille = 0; yeux.visible = true; st.bell(523); st.poussiere.spray({ x: 0, y: 1.4, z: 129.6 }, { count: 60, color: 0xe3c36c, speed: 3, up: 1.4, size: 0.05, life: 0.9, fall: 4 }) }
        e.phase = e.ruse === 'porte' ? 'mur' : 'tel'
        e.t = 0
        if (e.phase === 'tel' && !(e.feinte && !e.i)) pars(m)
        if (e.feinte && !e.i) pars(e.feinte)
      }
      if (e.phase === 'tel') {
        const T = e.i ? 0.46 : e.T, ment = e.feinte && !e.i && e.t < T * 0.62
        if (e.feinte && !e.i && !ment && !e.devoile) { e.devoile = true; pars(m) }
        a.tenu = { ...a.tenu, x: e.de.x, z: e.de.z, y: 0, yaw: PI, speed: 0, air: false }
        a.pose_(POSE[ment ? e.feinte : m], { k: doux(e.t / (T * 0.4)) })
        if (e.t >= T) { e.phase = 'fonce'; e.t = 0 }
      } else if (e.phase === 'mur') {
        // Along the leaf of the gate, then from above.
        const k = e.t / 1.15, p = k < 0.55 ? { x: mix(0, -5.5, k / 0.55), y: 0, z: mix(D.z, 128.4, k / 0.55) } : { x: mix(-5.5, -6.15, (k - 0.55) / 0.45), y: 2.3 * doux((k - 0.55) / 0.45), z: mix(128.4, 130.2, (k - 0.55) / 0.45) }
        a.pose_(null)
        a.tenu = { ...p, yaw: k < 0.55 ? vers({ x: 0, z: D.z }, { x: -5.5, z: 128.4 }) : PI + 0.2, speed: 6.5, air: false }
        if (floor(e.t * 9) !== floor((e.t - dt) * 9)) st.poussiere.spray(p, { count: 4, color: 0xc9b78f, speed: 1.4, up: 0.8, size: 0.07, life: 0.4, fall: 5 })
        if (k >= 1) { pars('h'); e.phase = 'fonce'; e.t = 0; e.de = { x: -6.15, y: 2.3, z: 130.2 }; e.long = 0.62 }
      } else if (e.phase === 'fonce') {
        const T = e.long ?? (st.calme ? 0.46 : 0.38), k = e.t / T, q = min(1, k), y0 = e.de.y || 0
        const x = mix(e.de.x, COTE[m], q), z = mix(e.de.z, TOUCHE, q)
        a.pose_(m === 'b' && k > 0.35 ? 'glisse' : null)
        a.tenu = { x, z, y: m === 'h' ? (y0 ? mix(y0, 1.15, q) + 0.5 * sin(PI * q) : 1.15 * sin(q * PI * 0.56)) : 0, yaw: PI, speed: m === 'b' && k > 0.35 ? 0 : 9, air: m === 'h' }
        // A hand that arrives a little late still counts.
        if (k >= 1 && garde === m) pare(m)
        else if (e.t > T + 0.11) laisse(m)
      } else if (e.phase === 'rebond') {
        const loin = e.i < e.m.length, T = loin ? 0.34 : 0.55, k = min(1, e.t / T), vise_ = loin ? { x: 0, z: 127.6 } : D
        a.pose_(null)
        a.tenu = { x: mix(e.de.x, vise_.x, k), z: mix(e.de.z, vise_.z, k), y: max(0, mix(e.de.y, 0, k) + 0.55 * sin(PI * k)), yaw: PI, speed: 0, air: k < 1 }
        if (k >= 1) {
          st.poussiere.spray({ x: vise_.x, y: 0.05, z: vise_.z }, { count: 8, color: 0xc9b78f, speed: 1.6, up: 0.6, size: 0.08, life: 0.5, fall: 4 })
          if (loin) { e.phase = 'tel'; e.t = 0; e.de = { ...vise_ }; e.long = undefined; pars(e.m[e.i]) } else suivante()
        }
      } else if (e.phase === 'passe') {
        const k = e.t / 0.3
        if (k < 1) a.tenu = { ...a.tenu, x: mix(COTE[m], COTE[m] * 1.5, k), z: mix(TOUCHE, 132.6, k) }
        else if (e.t < 1.5) a.show(false)
        else {
          // She comes back by the side, the way one comes back to finish something.
          a.show(true)
          const q = min(1, (e.t - 1.5) / 1.7), x0 = m === 'g' ? -1.75 : 1.75
          a.pose_(null)
          a.tenu = { x: mix(x0, 0, doux(q)), y: 0, z: mix(131.4, D.z, q), yaw: vers({ x: x0, z: 131.4 }, D), speed: 3.2, air: false }
          if (q >= 1) { a.tenu = { ...D, y: 0, yaw: PI, speed: 0 }; if (rate >= 2) suivante(); else { const q2 = ACTES[acte][rang]; e = { ...q2, ruse: null, i: 0, t: 0, phase: 'ruse', attend: 0.5, T: max(0.85, e.T * 1.25), de: { ...D } } } }
        }
      }
    }
    function pare(m) {
      const a = gens[A], q = a.tenu
      coup = 1
      secousse = 0.5
      pares++
      rate = 0
      st.bell(165)
      st.bell(392 + 40 * (pares % 5))
      st.poussiere.spray({ x: q.x * 0.8, y: { g: 1.35, d: 1.35, h: 1.75, b: 0.85 }[m], z: 130 }, { count: 16, color: 0xffe2a8, speed: 3, up: 1.4, size: 0.035, life: 0.35, fall: 6 })
      e.de = { x: q.x, y: q.y, z: q.z }
      e.i++
      e.phase = 'rebond'
      e.t = 0
      if (vol.t < 3 && e.ruse === 'poule') st.after(0.5, () => dit(c.ruses.pouleApres))
      else if (acte === 0 && rang > 0) dit(c.pare[(rang - 1) % 4])
      if (e.ruse === 'derriere') marche(BETE, { x: 6, y: 0, z: 134 }, 2, () => gens[BETE].show(false))
    }
    function laisse() {
      rate++
      passes++
      run.laisse = (run.laisse || 0) + 1
      st.bell(98)
      e.phase = 'passe'
      e.t = 0
      st.after(0.35, () => dit(c.passe[(passes - 1) % 3]))
      if (e.ruse === 'derriere') marche(BETE, { x: 6, y: 0, z: 134 }, 2, () => gens[BETE].show(false))
    }
    function suivante() {
      rate = 0
      e = null
      if (++rang >= ACTES[acte].length) return suite(acte + 1)
      va('pose')
    }

    // ------------------------------------------------------------ Nothing more to try
    function epuisee() {
      va('lente')
      const a = gens[A]
      if (!gens[G].pose.carry) surG()
      a.pose_(null)
      marche(A, { x: 0, y: 0, z: 129.35 }, 1.4, () => {
        a.pose_('pousse')
        for (const s of [0.3, 1.1, 2]) st.after(s, () => { coup = 0.35; st.bell(131) })
        st.after(2.6, () => {
          a.pose_(null)
          recit.dis(c.fin.slice(0, 2), () => marche(A, { x: 2.5, y: 0, z: 127.7 }, 2.2, () => {
            tourne(A, vers(a.p, gens[G].p))
            st.after(0.5, () => donne(G, () => { surA(); st.after(0.4, () => marche(A, { x: 0, y: 0, z: 128.15, yaw: PI }, 1.8, () => { recit.dis([c.fin[2]], () => { va('attend'); run.raison = 3; k3 = 0; neutre = false; demande = 0; but = '' }) })) }))
          }))
        })
      })
    }
    function passe() {
      const seul = demande < 3
      run.porte = seul ? 1 : 0
      run.faits = { ...run.faits, 'passation.porte': seul ? 'lever' : 'demander' }
      va('dessous')
      st.bell(392)
      st.after(0.25, () => st.bell(494))
      st.after(0.5, () => st.bell(587))
      gens[A].mood('joie')
      marche(A, { x: 0.1, y: 0, z: 133.4 }, 1.25)
    }
    const entaille = group(st.root, LIGNE.pivot, 1.2, LIGNE.z), trait = new Batch()
    trait.box(0, 0, -0.083, 0.085, 0.017, 0.022, 0xf0d8a8, 0.003, WOOD)
    trait.box(0, 0.011, -0.08, 0.07, 0.006, 0.016, 0xb98d55, 0.002, WOOD)
    trait.mesh(entaille, st.mat)
    entaille.visible = false
    // His knife: short, sharpened so often that half of it is gone.
    const couteau = group(st.root), lame = new Batch()
    lame.pipe([V(0.012, 0, -0.02), V(0.02, 0.002, -0.07), V(0.018, 0, -0.125)], [0.0125, 0.0145, 0.0125], 0x5b3b24, WOOD, 10)
    lame.skin([[0, 0.012], [0.4, 0.0125], [0.8, 0.009], [1, 0.001]].map(([t, w]) => [V(-0.085 * t, w, -0.02), V(-0.085 * t, 0, -0.0165), V(-0.085 * t, -w * (1 - t * 0.6), -0.02), V(-0.085 * t, 0, -0.0235), V(-0.085 * t, w, -0.02)]), 0xd5dbe0, METAL, false)
    lame.mesh(couteau, st.mat)
    couteau.visible = false
    let grave = false
    function dehors() {
      const l = c.dehors, q = c.marque, P = { x: LIGNE.pivot, z: LIGNE.z - 0.31 }
      st.place(0.35, 130.3, PI, 0)
      joue([
        vif(l[0], () => ({ from: pt(1.02, 1.5, 129.15), from2: pt(0.98, 1.46, 129.4), to: pt(0.12, 1.12, 133.1) }), { fov: 36, plus: 0.6, start: () => { mets(A, { x: 0.1, y: 0, z: 133.1 }, PI); tourne(A, 0.25, 4) } }),
        cadre(l[1], 1, { plus: 0.3 }), cadre(l[2], 1, { fov: 30, plus: 1 }),
      ], () => {
          gens[A].pose.carry = gens[A].pose.reach = null
          st.after(0.08, () => { st.root.add(fardeau.root); fardeau.root.position.set(-0.4, 0.62, 132.6); fardeau.root.rotation.set(0, 0, 0) })
          mets(A, { ...P, y: 0 }, 0)
          mets(G, { x: P.x + 0.62, y: 0, z: P.z - 0.42 }, vers({ x: P.x + 0.62, z: P.z - 0.42 }, P), 'genou')
          st.place(1.1, 129.4, vers({ x: 1.1, z: 129.4 }, P), 0)
          va('mesure')
          but = c.mesure
          barre_ = 1.52
          pointe = tient = 0
          hampe = { from: pt(P.x + 0.04, 1.2, P.z - 1.22), to: pt(P.x, 1.2, P.z), fov: 50 }
          ici.splice(0, 4, 0.1, 0.5, -0.78, 0.1)
          recit.dis(q.slice(0, 2))
      })
      gravure = () => joue([
        vif(q[2], () => ({ from: pt(P.x - 0.95, 1.25, P.z - 0.95), from2: pt(P.x - 0.85, 1.22, P.z - 0.9), to: pt(P.x + 0.5, 1.02, P.z - 0.35) }), { fov: 38, plus: 0.8, start: () => { grave = true; couteau.visible = true; for (const s of [0.7, 1.3, 1.9]) st.after(s, () => { st.bell(220 + 40 * s); st.poussiere.spray({ x: P.x, y: 1.2, z: LIGNE.z - 0.12 }, { count: 7, color: 0xf0d8a8, speed: 0.9, up: 0.5, size: 0.03, life: 0.7, fall: 5 }) }) } }),
        vif(q[3], portrait(A, 1, { d: 1.5, cote: 0.3 }), { fov: 34 }),
        vif(q[4], fixe(pt(P.x + 0.12, 1.27, P.z - 0.78), pt(P.x, 1.17, LIGNE.z), { from2: pt(P.x + 0.05, 1.24, P.z - 0.5) }), { fov: 32, plus: 1.3, start: () => { grave = couteau.visible = false; entaille.visible = true; gens[G].pose.reach = null; mets(A, { x: 0.1, y: 0, z: 133.6 }, PI); mets(G, st.coin.siege, st.coin.siege.yaw, 'siege'); st.masque(true) } }),
      ], lumiere)
    }
    // Eight lanterns, eight notes. Then the others, who have understood.
    const lueurs = [0, 1, 4].map((i) => st.lum.ajoute({ ...devant(i, 1.2, 0, 1.2) }, { power: 0, soft: 2.4, souffle: 0.05 }))
    let colline = -1
    const allume = (i) => { tentes.une(i); fardeau.prend(i); st.bell(AIR[i % 8]); const q = devant(i, 1.6, 0, 1); st.poussiere.spray(q, { count: 14, color: 0xffd58c, speed: 1, up: 1.2, size: 0.05, life: 1, fall: 0.6 }); const l = lueurs[[0, 1, 4].indexOf(i)]; if (l) l.power = 6 }
    function lumiere() {
      const p = devant(0, 2.6, 0.9), q = devant(0, 2.75, -0.3), l = c.lumiere, l_ = [c.quatre]
      surA()
      mets(A, { x: q.x, y: 0, z: q.z }, vers(q, p))
      mets(KO, { x: p.x, y: 0, z: p.z }, vers(p, q)).mood('doute')
      st.place(0.2, 131.9, PI, 0)
      joue([
        vif(null, () => { const m = { x: (p.x + q.x) / 2, z: (p.z + q.z) / 2 }; return { from: pt(m.x + 1.9, 1.25, m.z - 2.7), from2: pt(m.x + 1.6, 1.25, m.z - 2.3), to: pt(m.x - 0.1, 0.95, m.z) } }, { fov: 40, seconds: 4.2, start: () => { fardeau.feux(8); st.masque(false); st.after(1.7, () => { gens[KO].gesture('donne'); gens[KO].mood('joie'); allume(0) }) } }),
        vif(l_[0], () => { const m = tete(A); return { from: pt(m.x + 1.35, m.y + 0.1, m.z - 1.5), from2: pt(m.x + 1.25, m.y + 0.1, m.z - 1.4), to: pt(m.x, m.y - 0.08, m.z) } }, { fov: 38, start: () => { tourne(A, vers(q, { x: q.x + 1.35, z: q.z - 1.5 }), 6); gens[A].mood('joie') } }),
      ], partage)
      fete = () => { st.place(0.2, 131.9, PI, 0); miennes.root.visible = false; joue([
        vif(l[0], lui(1), { fov: 34, plus: 0.3 }),
        vif(null, fixe(pt(0.6, 1.9, 129.6), pt(0, 2.2, 146), { from2: pt(0.3, 9.6, 147.5), to2: pt(8, 20, 250) }), { fov: 56, seconds: 10.5, start: () => { gens[A].show(false); gens[KO].show(false); miennes.root.visible = false; colline = 0; silence = -2.6; st.after(2.6, () => dit(l[1])) } }),
      ], () => va('sort')) }
    }

    // Both of them run from door to door, each with half of the stick.
    const miennes = palanche(st.root, st.mat, { n: 4 }), AUTRES = [1, 3, 7, 9], SIENNES = [2, 4, 6]
    miennes.root.visible = false
    let hampe = null, barre_ = 1.52, pointe = 0, tient = 0, gravure = null, fete = null, rendues = 0, elleFinit = false
    function partage() {
      va('partage')
      but = c.partage
      rendues = 0
      elleFinit = false
      miennes.feux(4)
      for (const k of [1, 3, 5, 7]) fardeau.prend(k)
      miennes.root.visible = true
      st.place(3.4, 138.6, vers({ x: 3.4, z: 138.6 }, devant(1, 1.6)), 0)
      gens[KO].show(false)
      let i = 0
      const file = () => { if (i >= SIENNES.length) { elleFinit = true; tourne(A, vers(gens[A].p, st.hero())); return } const t = SIENNES[i++], p = devant(t, 2.3); marche(A, { x: p.x, y: 0, z: p.z }, 3.3, () => { gens[A].gesture('donne'); allume(t); st.after(0.5, file) }) }
      file()
    }
    const aDonner = (h) => AUTRES.filter((i) => !donnees.has(i)).map((i) => ({ i, ...devant(i, 2.35) })).sort((a, b) => hypot(a.x - h.x, a.z - h.z) - hypot(b.x - h.x, b.z - h.z))[0], donnees = new Set()
    const MESURE = 1.2, tete_ = () => MESURE + 0.065 * pointe

    // -------------------------------------------------------------- What a player would do
    st.aide = () => {
      if (etape === 'attend') return neutre ? { y: 1 } : {}
      if (etape === 'essai') { const m = ['g', 'd', 'h', 'b'].find((q) => !essais.has(q)); return u < 3 || !m ? {} : { x: m === 'g' ? -1 : m === 'd' ? 1 : 0, y: m === 'h' ? 1 : m === 'b' ? -1 : 0 } }
      if (etape === 'cause') return sonde && !sonde.fini && sonde.t > 0.35 ? { x: sonde.m === 'g' ? -1 : sonde.m === 'd' ? 1 : 0, y: sonde.m === 'h' ? 1 : 0 } : {}
      if (etape === 'mesure') return { y: -1 }
      if (etape === 'partage') { const h = st.hero(), q = aDonner(h); return q ? { go: q, stop: 0.6, sprint: true, act: hypot(q.x - h.x, q.z - h.z) < 1.4 && Math.random() < 0.3 } : {} }
      const m = etape === 'assaut' && e && (e.phase === 'fonce' || (e.phase === 'tel' && e.t > 0.25 && (!e.feinte || e.i || e.devoile)) || e.phase === 'mur') ? e.m[e.i] : null
      return m === 'g' ? { x: -1 } : m === 'd' ? { x: 1 } : m === 'h' ? { y: 1 } : m === 'b' ? { y: -1 } : {}
    }
    st.etat = () => ({ etape, acte, rang, u: +u.toFixed(1), garde, ph: e?.phase, k3: +k3.toFixed(1), barre: +barre_.toFixed(2), don: rendues, x: +st.hero().x.toFixed(1), z: +st.hero().z.toFixed(1) })
    if (acte0) { voile.vers(0, 1); mets(A, { ...D, y: 0 }, PI); surG(); suite(acte0) } else ouverture()

    return {
      update(dt, time, input = {}) {
        u += dt
        silence += dt
        const film = st.update(dt, time, input), h = st.hero()
        recit.update(dt)
        fardeau.update(dt, time, 0.3)
        if (colline >= 0 && colline < 1) { const avant = colline; colline = min(1, colline + dt / 7.5); tentes.allume(colline); if (floor(colline * 24) !== floor(avant * 24)) st.bell(AIR[floor(colline * 24) % 8] * (colline > 0.5 ? 2 : 1)); if (colline > 0.12) for (let i = 8; i < 16; i++) if (colline > 0.12 + (i - 8) * 0.05) tentes.une(i) }
        if (reste.visible) garder(dt, time)
        if (grave) { const s = sin(time * 5.2) * 0.03, q = V(LIGNE.pivot + 0.11 + s, 1.2, LIGNE.z - 0.16); couteau.position.set(q.x - 0.02, 1.2, LIGNE.z - 0.075); gens[G].pose.reach = [{ hand: 1, point: q, w: 1, pole: [0.5, -0.6, 0.2] }] }
        // The hen goes where she is told, which is not where she was asked.
        if (vol.t < 3) {
          vol.t += dt
          const k = clamp((vol.t - 0.35) / 1.15)
          bec.root.position.set(mix(0.1, -1.2, k) + 0.1 * sin(vol.t * 9), 0.7 + 0.7 * sin(PI * min(1, k * 0.8)) - 0.6 * k, mix(D.z, 131.8, k))
          bec.root.rotation.y = PI + 0.3
          bec.pose(time, dt, 3, 'vole')
          if (vol.t >= 3) bec.root.visible = false
        }
        if (paille < 2.2) { paille += dt; const k = clamp((paille - 0.75) / 1.2); yeux.position.y = mix(0, -0.75, k * k); yeux.visible = paille < 2.1 } else yeux.visible = false
        coup *= exp(-dt * 9)
        secousse *= exp(-dt * 5)
        if (film) { der = film.view; voile.suit(der?.from ?? h); yeux.visible = false; if (montre) { st.tiens(der, 50); tenir(TENUES.v, dt, time, 5) } return st.cine(film) }
        if (fini) return { done: true }

        // -------------------------------------------- How tall she is, tonight
        if (etape === 'mesure') {
          const y = clamp(input.y || 0, -1, 1), P = { x: LIGNE.pivot, z: LIGNE.z - 0.31 }
          // Up on her toes, then her heels get tired; the closer the stick, the taller she wants to be.
          const veut = (u % 3.1) < 1.65 && barre_ < 1.42 ? 1 : 0
          pointe += (veut - pointe) * (1 - exp(-dt * 9))
          const t_ = tete_(), avant = barre_
          barre_ = clamp(barre_ + y * dt * 0.3, t_, 1.56)
          const touche = barre_ < t_ + 0.012
          if (touche && avant >= t_ + 0.02) st.bell(196)
          tient = touche && pointe < 0.12 ? tient + dt : 0
          gens[A].tenu = { x: P.x, y: 0.065 * pointe, z: P.z, yaw: 0, speed: 0 }
          der = hampe
          st.masque(true)
          st.tiens(der, 50)
          poing.visible = true
          tenir([0, barre_ - hampe.from.y + 0.02, -0.74, 0], dt, time, 14)
          if (tient > 0.6 && !recit.parle) { st.bell(523); poing.visible = false; st.masque(false); gens[A].tenu = { x: P.x, y: 0, z: P.z, yaw: 0, speed: 0 }; gravure(); return { hold: true, view: der, text: '', goal: '' } }
          return { hold: true, view: der, goal: but, text: c.baisse, meter: tient ? min(1, tient / 0.6) : undefined }
        }
        // ------------------------------------------------------ Four lamps, four doors
        if (etape === 'partage') {
          poing.visible = false
          st.masque(false)
          const a = h.yaw ?? 0, q = aDonner(h)
          miennes.root.position.set(h.x + 0.03 * sin(a), h.y + 1.47 + 0.012 * sin(time * 9) * min(1, (h.speed || 0) / 3), h.z + 0.03 * cos(a))
          miennes.root.rotation.set(0, a, 0.02 * sin(time * 4.5))
          miennes.update(dt, time, min(1, (h.speed || 0) / 5))
          voile.suit(st.game.camera?.position ?? h)
          if (q && hypot(q.x - h.x, q.z - h.z) < 1.9) {
            st.invite(st.touche(), c.offre)
            if (input.pressed) { donnees.add(q.i); miennes.prend(rendues++); allume(q.i) }
          }
          if (!q && (elleFinit || u > 40)) { if ((demi += dt) > 0.7) { fete(); return { hold: true, view: der ?? undefined, text: '', goal: '' } } } else demi = 0
          // The road goes on without them.
          if (h.z > 164 || abs(h.x) > 15 || h.z < 131.4) st.place(clamp(h.x, -14.5, 14.5), clamp(h.z, 131.8, 163.5), h.yaw, 0)
          return { goal: q ? but : '', text: q ? rendues + ' / 4' : '', target: q ? { x: q.x, y: 1.4, z: q.z } : undefined, hold: false }
        }

        // ------------------------------------------------ The stick follows the hands
        const x = input.x || 0, y = input.y || 0, jeu = ['pose', 'essai', 'cause', 'assaut', 'lente', 'attend', 'dessous'].includes(etape)
        const veut = etape === 'lente' ? 'm' : abs(y) > 0.4 && abs(y) >= abs(x) ? (y > 0 ? 'h' : 'b') : abs(x) > 0.4 ? (x < 0 ? 'g' : 'd') : 'm'
        depuis += dt
        if (veut !== garde && etape !== 'dessous') { garde = veut; depuis = 0; if (veut !== 'm') st.bell(110) }
        poing.visible = jeu
        st.masque(jeu)
        const leve = etape === 'dessous' ? 1 : etape === 'attend' ? doux(k3) : 0, but_ = TENUES[etape === 'dessous' ? 'h' : garde]
        tenir(but_.map((v, i) => mix(v, TENUES.l[i], leve)), dt, time)

        const p = gens[A].tenu, suit = e?.phase === 'passe' || !p ? 0 : clamp(p.x * 0.5, -2.6, 2.6), b = st.calme ? 0 : secousse
        pres += ((etape === 'cause' && p?.z > 128 ? 1 : 0) - pres) * (1 - exp(-dt * 3.2))
        // On the wall she is followed with the eyes, and so is her jump.
        const mur = e?.phase === 'mur' || (e?.phase === 'fonce' && e.long && p.x < -1.6), vu = { x: mur ? p.x : suit, y: mur ? p.y + 0.55 : mix(1.12 + 0.3 * (p?.y > 0.4 ? clamp(p.y / 2) : 0) + (etape === 'dessous' ? -0.25 : 0), acte === 1 ? -0.55 : 0.2, pres), z: mur ? p.z : 126 }, garde_ = der?.moi ? der.to : vu, lent = 1 - exp(-dt * (mur ? 9 : 7))
        der = { from: { x: OEIL.x + 0.05 * b * sin(time * 60), y: OEIL.y + 0.05 * b * sin(time * 47) + 0.006 * sin(time * 1.6), z: OEIL.z + 0.06 * coup }, to: { x: mix(garde_.x, vu.x, lent), y: mix(garde_.y, vu.y, lent), z: mix(garde_.z, vu.z, lent) }, fov: mix(55, 42, pres), moi: true }
        st.tiens(der, der.fov)
        voile.suit(der.from)
        const rend = (plus) => ({ hold: true, view: der, goal: but, text: '', ...plus })

        if (etape === 'essai') {
          if (garde !== 'm' && depuis > 0.12 && !montre && !essais.has(garde)) { essais.add(garde); coup = 0.4; st.bell({ g: 262, d: 330, h: 440, b: 196 }[garde]); if (essais.size === 4) gens[G].gesture('oui') }
          if (pret && (essais.size === 4 || u > 40)) { pret = false; mets(A, { ...D, y: 0 }, PI); suite(0) }
          return rend({ text: essais.size + ' / 4' })
        }
        if (etape === 'cause') { sonder(dt); return rend({ text: sonde && !sonde.fini ? c.aide : '' }) }
        if (etape === 'pose') { if (!recit.parle && u > (rang ? 0.85 : 2.4)) lance_(); return rend({ text: acte === 0 ? c.aide : '' }) }
        if (etape === 'assaut') { assaut(dt, time); return rend({ text: acte === 0 ? c.aide : '' }) }
        if (etape === 'attend') {
          // Nobody says it. Up is already in the hands, it only has to be meant.
          if (garde !== 'h') neutre = true
          const avant = k3
          k3 = clamp(k3 + (neutre && garde === 'h' ? dt / 1.15 : -dt * 1.6))
          if (floor(k3 * 4) > floor(avant * 4)) st.bell(262 + 90 * k3)
          if (u > [9, 21, 37][demande]) { dit(c.attend[demande]); demande++ }
          if (k3 >= 1) { passe(); return rend() }
          return rend({ text: demande > 2 ? c.leve : '' })
        }
        if (etape === 'dessous') { if (u > 3.1) { dehors(); return { hold: true, view: der, text: '', goal: '' } } return rend() }
        if (etape === 'sort') { if (silence > 3 && !ferme) { ferme = true; u = 0; voile.vers(1, 1.2) } if (ferme && u > 1.4) fini = true; return { hold: true, view: der, text: '', goal: '' } }
        return rend()
      },
      clear() { for (const a of Object.values(gens)) { a.pose.carry = null; a.pose.reach = null } st.clear() },
    }
  },
}
