import './ici.js'
import { PI, V, clamp, mix } from '../../../geo.js'
import { monte, P, Y, C, de, vers, sol, T, BAS } from './lieu.js'
import { bande } from './bande.js'
import { GUE } from '../modeles/vallon.js'
import { couleurs } from '../modeles/enfants.js'
import { main } from '../modeles/main.js'
import { vague } from '../modeles/vague.js'
import { cris } from '../textes/jonin.js'

// « Les tortues. » Thirteen stones, seen from your own eyes, with a child at the
// end of each arm. The river is not the danger: a hand that shakes is. You press
// it, not too hard, while the other one begins to shake; you jump when both are
// quiet; and when it growls upstream you make yourself as small as they are.
const c = cris.gue, { sin, cos, min, max, exp, abs } = Math
const N = GUE.length
// Where one stands: -1 the near bank, 0 to 12 the stones, 13 the far one.
const pied = (i) => (i < 0 ? { x: -0.3, z: -32.75, y: sol(-0.3, -32.75) } : i > N ? { x: 2.1, z: -58.9, y: sol(2.1, -58.9) } : i >= N ? { x: 0.1, z: -57.75, y: sol(0.1, -57.75) } : { x: GUE[i].x, z: GUE[i].z, y: GUE[i].haut })
const BOUGENT = [2, 6, 10], HOULES = [[4, 9], [2, 6, 10]]
const RANG = Array.from({ length: 8 }, (_, i) => ({ x: -2.8 + i * 0.78, z: -30.6 + 0.16 * sin(i * 2.2), yaw: 0 }))
const TRONC_ = Array.from({ length: 8 }, (_, i) => ({ x: -2.6 + i * 0.74, z: -60.1, yaw: PI }))
const EAU = [BAS, -0.45]
const hasard = (n) => { const s = Math.sin(n * 91.7) * 9631.3; return s - Math.floor(s) }

export default {
  id: 'gue',
  name: 'Les tortues',
  goal: c.but,
  start(ctx) {
    const depart = ctx.run ?? {}, tour0 = depart.passes?.length ? 1 : 0
    const st = monte(ctx, 'gue', { heure: tour0 ? 2 : 1.93, eau: EAU[tour0], depart: { x: -0.3, z: -32.2, yaw: 0 } }), { run, gens, mets, plan, recit, voile, game, lum } = st
    const troupe = bande(st, { ou: RANG }), { tous, cpt } = troupe
    const retour = !!st.fait('liens.takeru.retour')
    let etape = 'noir', u = 0, t = 0, tour = tour0, passes = [...(run.passes || [])], but = c.but, mains = [], siens = [], vue = null
    let choix = 0, regard = 0, lampe = true, fini = false
    const dit = new Set()
    // My two hands, and what they feel.
    const moi = [0, 1].map((k) => { const m = main(st.vue, st.mat, { gauche: !k, bras: 0.5, ample: 0.78 }); m.pose('prise'); m.root.visible = false; return m })
    const houle = vague(st.lieu, st.mat)
    mets(T, P(3.6, -29.6, sol(3.6, -29.6)), 0.2, null).mood('calme')
    st.eclaire(T, 7.5)
    for (const i of passes) assis(i)

    function assis(i) { const q = TRONC_[i]; troupe.mets(i, P(q.x, q.z, sol(q.x, q.z)), q.yaw, null).mood('calme') }
    const dis = (cle, l) => { if (!l || dit.has(cle) || recit.parle) return false; dit.add(cle); st.say(l[0], l[1]); gens[l[0]]?.mood(l[2]); return true }
    const joue = (plans, fin) => { etape = 'film'; u = 0; return st.film(plans, fin) }
    const libres = () => tous.filter((b) => !passes.includes(b.i) && !mains.includes(b))

    // --------------------------------------------------------------------- The shots
    function ouverture() {
      voile.vers(0, 1)
      st.masque(true)
      cpt.montre(false)
      joue([plan(c.ouvre[0], { from: P(1.2, -33.6, 0.95), from2: P(0.5, -33.4, 1.0), to: P(1.6, -30, 0.95), fov: 48, plus: 0.2 })], tortue)
    }
    // A lesson for eight people, and for the one who gives it: whatever you do,
    // they do. That is what it is to lead a line.
    let dos = 0, garde = 0, appris = 0, montree = 0
    function tortue() {
      etape = 'tortue'
      u = 0
      dos = garde = appris = 0
      st.masque(true)
      cpt.montre(false)
      but = c.butTortue
      const l = c.ouvre
      recit.dis([l[2], l[3]], null, { 1: () => { montree = 1; gens[T].pose_('accroupi').mood('ruse') } })
    }
    function lecon(dt, input) {
      const veut = !appris && ((input.y || 0) < -0.4 || (u > 14 && u < 17)) ? 1 : 0
      dos += (veut - dos) * (1 - exp(-dt * 7))
      let n = 0
      for (const b of tous) {
        const x = b.a.p.x - C.x, e = abs(x + 0.1) * 0.13
        b.bas = clamp((b.bas ?? 0) + (dos > 0.5 ? dt : -dt * 1.4) / 0.5, 0, 1 + e)
        const oui = b.bas > 0.3 + e
        if (oui !== !!b.tortue) { b.tortue = oui; b.a.pose_(oui ? 'accroupi' : null); if (oui) { st.bell([392, 440, 494, 587, 494, 440, 523, 370][b.i] / 2); st.anneaux.ring({ ...b.a.p, y: b.a.p.y + 0.04 }, 0.5, couleurs[b.i], 0.5) } }
        n += oui
      }
      if (n > 7) garde += dt
      if (!appris && garde > 0.7 && montree && !recit.parle) { appris = 1; st.bell(659); for (const b of tous) b.a.mood('joie'); st.after(0.2, () => { gens[T].pose_(null); recit.dis([c.ouvre[4], c.ouvre[5]], () => { appris = 2 }) }) }
      if (!appris && montree) st.invite(st.tactile?.() ? 'Bas' : '↓', c.tortue, dos > 0.4)
      vue = { from: P(-0.1, -33.7, 1.42 - 0.66 * dos + sol(0, -33.2)), to: P(-0.1, -30.6, 0.82 - 0.2 * dos), fov: 52 }
      if (appris > 1 && dos < 0.1) choisis()
      return { hold: true, goal: but, text: '', view: vue }
    }
    // In front of those who are left: which of them has your hand?
    function choisis() {
      etape = 'choix'
      u = 0
      voile.vers(0, 0.8)
      st.masque(true)
      cpt.montre()
      cpt.tous('la')
      but = tour ? c.but3 : c.but
      const l = libres()
      choix = l[l.length >> 1].i
      regard = tous[choix].a.p.x - C.x
    }
    function prends() {
      const b = tous[choix], k = mains.length
      mains.push(b)
      cpt.etat(b.i, 'pris')
      const q = P(k ? 0.35 : -0.85, -32.75), l = c.prend[b.i]
      st.marche(b.id, [{ ...q, yaw: 0 }], 1.7)
      b.a.mood(l[2])
      st.say(l[0], l[1], { urgent: true })
      st.bell(cpt.voix ? [392, 440, 494, 587, 494, 440, 523, 370][b.i] : 440)
      if (b.i === 5) { st.after(0.2, () => st.bell(440)); st.after(0.45, () => st.bell(440)) }
      but = c.but1
      if (mains.length < 2) { choix = libres().sort((x, y) => abs(x.i - b.i) - abs(y.i - b.i))[0].i; u = 0; return }
      etape = 'attend'
      u = 0
    }
    // Takeru takes his two: the smallest ones first, and Koma as late as he can.
    function lance() {
      const l = libres().sort((x, y) => (x.i === 7) - (y.i === 7) || y.i - x.i)
      siens = l.slice(0, 2)
      if (mains.some((b) => b.i === 7)) run.faits = { ...run.faits, 'jonin.gue': 'koma' }
      else if (siens.some((b) => b.i === 7)) run.faits = { ...run.faits, 'jonin.gue': 'takeru' }
      for (const b of tous) st.marches.delete(b.id)
      pose(-1, 0)
      tk.i = tk.de = 1
      tk.t = 1
      suis(0, 0)
      const tq = P(pied(1).x, pied(1).z + 0.2, pied(1).y)
      aDire = tour ? [c.encore[0]] : [c.regle, c.ouvre[1]]
      joue([plan(null, { from: P(-0.3, -32.1, 1.35), from2: P(-0.3, -32.5, 1.3), to: { x: tq.x, y: tq.y + 1.0, z: tq.z }, fov: 42, seconds: 1.7, start: () => { gens[T].gesture('montre'); st.masque(true) } })], passe)
    }

    // ----------------------------------------------------------------- The crossing
    let i = -1, de_ = -1, saut = 1, f = [0.3, 0.3], tient = [0, 0], bat = [0, 0.5], g = 0, bas = 0, sur = 0, mouille = 0, onde = null, aigu = 0, tangue = 0, hv = 0, faites = 0, serre = -1
    const tk = { i: 1, de: 1, t: 1, cote: 0 }
    let aDire = []
    const S = V()
    function passe() {
      etape = 'passe'
      u = 0
      i = de_ = -1
      saut = 1
      f = [0.34, 0.5]
      mouille = 0
      onde = null
      but = c.but2
      st.masque(true)
      for (const m of moi) m.root.visible = true
      cpt.montre()
    }
    // Somebody on the way from one stone to the next, k from 0 to 1.
    function entre(a, b, k, plus = 0) {
      const p = pied(a), q = pied(b), s = k * k * (3 - 2 * k), x = mix(p.x, q.x, s), z = mix(p.z, q.z, s), haut = b >= N || a < 0 ? 0.36 : 0.46
      return { x, z, y: mix(p.y, q.y, s) + haut * 4 * k * (1 - k) + plus }
    }
    // A child beside a big one, on the front of the stone, turned to who holds it.
    function cale(b, cote, a, but_, k, { yaw = 0, pose: attitude = null } = {}) {
      const q = entre(a, but_, clamp(k)), air = k > 0.02 && k < 0.98
      b.a.libre = false
      b.a.pose_(air ? null : attitude)
      b.a.tenu = { ...P(q.x + 0.4 * cote, q.z - 0.4, q.y), yaw, speed: 0, air }
    }
    function pose(n, k) { mains.forEach((b, j) => cale(b, j ? 1 : -1, n, n, k)) }
    // Takeru goes ahead: his lamp is what one follows.
    function suis(dt, time) {
      const veut = min(N + 1, i + 3)
      if (tk.t >= 1 && tk.i < veut && (tk.attend = (tk.attend || 0) + dt) > 0.4) { tk.de = tk.i; tk.i++; tk.t = 0; tk.attend = 0 }
      tk.t = min(1, tk.t + dt / 0.56)
      const q = entre(tk.de, tk.i, tk.t), plie = bas_ > 0.4
      gens[T].libre = false
      gens[T].pose_(plie ? 'accroupi' : null)
      gens[T].tenu = { ...P(q.x, q.z + 0.2, q.y), yaw: tk.t < 1 || i + 1 >= tk.i ? 0 : 0.5 * sin(time * 0.4), speed: 0, air: tk.t < 1 && tk.t > 0 }
      siens.forEach((b, j) => cale(b, j ? 1 : -1, tk.de, tk.i, clamp(tk.t * 1.1 - 0.05 * j), { pose: plie ? 'accroupi' : null }))
    }
    let bas_ = 0
    const main_ = (j) => st.root.worldToLocal(moi[j].root.getWorldPosition(S)).clone()
    function saute() {
      de_ = i
      i++
      saut = 0
      sur = 0
      const n = tour * 20 + i, [a, b] = mains
      st.bell([392, 440, 494, 587, 494, 440, 523, 370][a.i]); st.after(0.09, () => st.bell([392, 440, 494, 587, 494, 440, 523, 370][b.i]))
      st.after(0.52, () => {
        const q = pied(i)
        tangue = BOUGENT.includes(i) ? 1 : 0.25
        if (i < N) for (let k = 0; k < 2; k++) st.anneaux.ring(P(q.x + 0.2 * k, q.z, st.flot.y + 0.03), 0.9 + 0.5 * k, 0xdcebea, 0.8)
        const s = hasard(n) > 0.5 ? 1 : 0
        f[s] = clamp(f[s] + 0.34 + 0.12 * tour)
        f[1 - s] = clamp(f[1 - s] + 0.12)
        if (i >= N) return arrive()
        if (HOULES[tour].includes(i) && !onde) { onde = { t: 0, T: tour ? 2.9 : 3.5, i }; st.bell(82); st.after(0.35, () => st.bell(73)); recit.tais(); aDire = []; st.say(T, c.gronde[1], { urgent: true }) }
        else if (BOUGENT.includes(i + 1)) dis('bouge' + tour, c.bouge)
        else if (i === 1) dis('m' + mains[0].i, c.route[mains[0].i])
        else if (i === 7) dis('m' + mains[1].i, c.route[mains[1].i])
        else if (i === 5 && !tour) dis('seul', c.seul[retour ? 'retour' : 'oubli'])
      })
    }
    // A leg in the water, and a child who will not come: nobody falls, everybody sees.
    function glisse(j, fort) {
      mouille++
      run.mouille = (run.mouille || 0) + 1
      f[j] = clamp(f[j] + 0.3)
      if (fort) f[1 - j] = clamp(f[1 - j] + 0.4)
      tangue = 1.6
      const q = pied(i), w = P(q.x + (j ? 0.5 : -0.5), q.z - 0.6, st.flot.y + 0.05)
      for (let k = 0; k < 3; k++) st.anneaux.ring(w, 0.5 + 0.45 * k, 0xe6f2f0, 0.7 + 0.2 * k)
      st.poussiere?.spray?.(w, { color: 0xdcebe8, count: fort ? 26 : 14, speed: fort ? 3.4 : 2.2, up: 2.6, size: 0.09, life: 0.7 })
      st.bell(147)
    }
    function eclate() {
      const ok = bas_ > 0.5 && saut >= 1, q = pied(i)
      onde.fait = true
      for (let k = 0; k < 4; k++) st.poussiere?.spray?.(P(q.x - 0.7, q.z - 0.9 + 0.6 * k, q.y + 0.2), { color: 0xe3efec, count: 16, speed: 4, up: 2.4, size: 0.11, life: 0.8 })
      st.bell(98)
      if (ok) { f = f.map((v) => v * 0.35); tangue = 0.7; run.tortues = (run.tortues || 0) + 1; st.after(0.9, () => { mains.forEach((b) => b.a.mood('joie')); st.bell(659); dis('p' + faites++, c.passee[faites - 1]) }) }
      else { glisse(f[0] > f[1] ? 0 : 1, true); f = [0.95, 0.9] }
      // The second evening, the light goes with the first big one.
      if (tour && lampe && onde.i >= 6) { lampe = false; st.eclaire(T, 0); st.bell(196); st.after(1.2, () => recit.dis(c.lampe)) }
    }
    function arrive() {
      const deux = [...mains, ...siens]
      etape = 'arrivee'
      u = 0
      onde = null
      houle.pose(0, 0, 0)
      recit.tais()
      aDire = []
      for (const b of siens) b.a.pose.reach = null
      passes = run.passes = [...passes, ...deux.map((b) => b.i)]
      siens.forEach((x) => { x.a.pose_(null); st.marche(x.id, [chez(x.i)], 1.6, () => assis(x.i)) })
      gens[T].pose_(null)
      st.marche(T, [P(2.3, -58.7)], 1.5, () => st.tourne(T, 0.3))
      but = c.butLache
      rendus = 0
      lien = 0
    }
    const chez = (n) => P(TRONC_[n].x, TRONC_[n].z)
    let rendus = 0, lien = 0
    // On the grass, two hands still hold yours. They let go when you do.
    function lache(dt, time, input) {
      const q = pied(N), b = mains[rendus], x = input.x || 0
      lien += dt
      if (b && lien > 0.6) {
        const cote = rendus ? 1 : -1
        st.invite(st.touche(), c.lacher)
        if (input.pressed || x * cote > 0.5 || lien > 6) {
          const k = rendus++
          lien = -0.9
          st.bell([392, 440, 494, 587, 494, 440, 523, 370][b.i])
          b.a.pose.reach = null
          const l = c.arrive[b.i]
          b.a.mood(l[2])
          aDire.push(l)
          st.after(0.9, () => { st.marche(b.id, [chez(b.i)], 1.5, () => assis(b.i)); moi[k].root.visible = false })
        }
      }
      if (aDire.length && !recit.parle) recit.dis([aDire.shift()])
      mains.forEach((o, j) => {
        if (j < rendus) return
        const s = j ? 1 : -1
        o.a.libre = false
        o.a.pose_(null)
        o.a.tenu = { ...P(q.x + 0.42 * s, q.z - 0.62, sol(q.x + 0.42 * s, q.z - 0.62)), yaw: PI - 0.3 * s, speed: 0 }
      })
      const vise = rendus > 1 ? 0 : (rendus ? 1 : -1) * 0.16
      g += (vise - g) * (1 - exp(-dt * 3))
      const from = P(q.x, q.z + 0.55, q.y + 1.42 + 0.01 * sin(time * 1.7)), tang = -0.4 + (rendus > 1 ? 0.22 : 0) * clamp(lien + 0.9), to = { x: from.x + sin(g) * 4 * cos(tang), y: from.y + 4 * sin(tang), z: from.z - cos(g) * 4 * cos(tang) }
      vue = { from, to, fov: 60 }
      st.tiens(vue, 60)
      moi.forEach((m, j) => {
        const s = j ? 1 : -1, part = j < rendus ? 1 : 0
        m.k = (m.k ?? 0) + (part - (m.k ?? 0)) * (1 - exp(-dt * 7))
        m.root.position.set(s * (0.27 + 0.1 * m.k), -0.36 - 0.34 * m.k, -0.62 + 0.1 * m.k)
        m.root.rotation.set(-0.18 - 0.3 * m.k, s * -0.24, s * 0.55, 'YXZ')
        m.pose(part ? 'paume' : 'prise')
        m.update(dt, time)
      })
      mains.forEach((o, j) => { if (j >= rendus) o.a.pose.reach = [{ hand: j ? 1 : 0, point: moi[j].root.localToWorld(S.set(0, -0.02, -0.07)).clone(), w: 1, pole: [j ? -0.4 : 0.4, -0.7, 0.2] }] })
      if (rendus > 1 && lien > 1.2 && !recit.parle && !aDire.length) {
        for (const m of moi) m.root.visible = false
        if (tour) return fin()
        voile.vers(1, 0.6)
        etape = 'noir2'
        u = 0
      }
      return { hold: true, goal: but, text: '', view: vue }
    }
    function encore() {
      tour = 1
      for (const b of tous) if (passes.includes(b.i)) assis(b.i)
      mains = []
      siens = []
      st.flot.y = EAU[0] + 0.1
      st.flot.but = EAU[1]
      st.flot.vite = 0.09
      st.flot.force = 0.5
      mets(T, P(3.6, -29.6, sol(3.6, -29.6)), 0.2, null).mood('calme')
      st.eclaire(T, 7.5)
      choisis()
    }
    // The other bank. One counts them, one looks at one pair of feet, and says
    // nothing; then they sit down, one by one, with their backs to the river.
    const BORD_ = (n) => ({ x: -2.6 + n * 0.74, z: -61.9 }), SIEGE = (n) => ({ x: -2.6 + n * 0.74, z: -60.76 })
    let compte = 0, sage = 0, baisse = 0, vus = 0, cadence = 0, remue = 0.6, leves = 0, assis_ = new Set()
    const oeil = { x: 0, y: 1.5, z: -66.4, tx: 0, ty: 0.85, fov: 50 }
    function fin() {
      etape = 'nombre'
      u = 0
      cpt.montre()
      cpt.tous('la')
      st.masque(true)
      troupe.sans(true)
      but = c.butNombre
      tous.forEach((b, k) => { const p = BORD_(k); st.marches.delete(b.id); troupe.mets(k, P(p.x, p.z, sol(p.x, p.z)), 0, null).mood('calme') })
      mets(T, P(3.7, -62.3, sol(3.7, -62.3)), 0.5, null).mood('calme')
      st.eclaire(T, 7.5)
      return { hold: true, goal: but, text: '', view: cadre_(0) }
    }
    function cadre_(dt, { x = 0, y = 1.5, z = -66.4, tx = 0, ty = 0.85, fov = 50 } = {}) {
      const e = dt ? 1 - exp(-dt * 3.4) : 1, v = { x, y, z, tx, ty, fov }
      for (const k in v) oeil[k] += (v[k] - oeil[k]) * e
      return (vue = { from: P(oeil.x, oeil.z, oeil.y + sol(0, -62)), to: P(oeil.tx, -61.7, oeil.ty + sol(0, -62)), fov: oeil.fov })
    }
    function rive(dt, input) {
      const y = input.y || 0
      if (etape === 'nombre') {
        if (!compte && u > 0.5) { st.invite(st.touche(), c.compter); if (input.pressed || u > 8) { compte = 1; st.say('hero', c.compter, { urgent: true }); st.after(0.5, () => cpt.appelle({ pas: 0.34, fin: () => { compte = 2 } })) } }
        if (compte > 1) { etape = 'pieds'; u = 0; cpt.montre(false); tous[0].a.tenu = { ...tous[0].a.tenu, yaw: -0.9 }; recit.dis([c.fin[0], c.fin[1]], () => { sage = 1 }, { 1: () => tous[7].a.mood('doute') }) }
        return { hold: true, goal: but, text: '', view: cadre_(dt) }
      }
      if (etape === 'pieds') {
        const x = BORD_(7).x
        baisse = y < -0.4 ? baisse + dt : max(0, baisse - dt * 2)
        if (u > 2) st.invite(st.tactile?.() ? 'Bas' : '↓', c.pieds, y < -0.4)
        if (baisse > 0.7 && !vus) { vus = 1; st.bell(147); run.faits = { ...run.faits, 'jonin.pied': 'vu' }; tous[7].a.mood('peur') }
        const k = clamp(baisse / 0.6), v = cadre_(dt, { x: x - 0.1, y: mix(0.95, 0.5, k), z: -64.1 + 1.15 * k, tx: x, ty: mix(0.7, -0.1, k), fov: mix(38, 32, k) })
        if (sage && (vus ? baisse <= 0 || baisse > 2.4 : u > 8.5)) {
          etape = 'asseoir'
          u = 0
          but = c.butAssis
          choix = 7
          recit.dis(c.fin.slice(2), () => { sage = 2 }, { 1: () => tous[6].a.gesture('appelle'), 2: () => gens[T].mood('ruse') })
        }
        return { hold: true, goal: but, text: '', view: v }
      }
      // Whoever is in front of you sits when you say so.
      const l = tous.filter((b) => !assis_.has(b.i)), n = abs(input.x || 0) > 0.5 ? -Math.sign(input.x) : 0
      if (n && n !== aigu && l.length) { const o = l.filter((b) => (b.i - choix) * n > 0).sort((a, b) => abs(a.i - choix) - abs(b.i - choix))[0]; if (o) { choix = o.i; st.bell(330) } }
      aigu = n
      if (l.length) {
        st.invite(st.touche(), c.asseoir)
        if ((input.pressed && cadence <= 0) || (u > 16 && u % 0.8 < 0.02)) {
          const b = tous[choix], q = SIEGE(choix)
          assis_.add(choix)
          cadence = 0.22
          b.sens = 1
          b.recul = max(0.001, b.recul || 0)
          b.a.mood('calme')
          st.bell([392, 440, 494, 587, 494, 440, 523, 370][choix])
          st.anneaux.ring({ ...P(q.x, q.z), y: b.a.p.y + 0.04 }, 0.5, couleurs[choix], 0.6)
          const o = l.filter((k) => k !== b).sort((a, k) => abs(a.i - choix) - abs(k.i - choix))[0]
          if (o) choix = o.i
        }
      }
      // Sitting is the hardest thing one can ask of them: some get up again.
      cadence -= dt
      if (sage < 2 && assis_.size > 4 && (remue -= dt) <= 0) {
        remue = 1.15
        const o = [4, 1, 7, 3, 4, 6][leves++ % 6]
        if (assis_.has(o) && tous[o].recul >= 1) { assis_.delete(o); tous[o].sens = -1; tous[o].recul = 0.999; tous[o].a.pose_(null).mood('joie'); if (l.length === 0) choix = o }
      }
      for (const b of tous) if (b.recul > 0 && (b.sens < 0 || b.recul < 1)) {
        b.recul = clamp(b.recul + b.sens * dt / 0.5)
        if (b.recul <= 0) b.sens = 0
        const k = b.recul, a = BORD_(b.i), q = SIEGE(b.i), s = k * k * (3 - 2 * k)
        b.a.tenu = { ...P(q.x, mix(a.z, q.z, s), mix(sol(a.x, a.z), sol(q.x, q.z) + 0.27, s) + 0.9 * k * (1 - k)), yaw: 0, speed: 0, air: k < 1 && k > 0 }
        if (k >= 1) b.a.pose_('siege')
      }
      const x = l.length ? BORD_(choix).x : 0
      if (!l.length && sage > 1) { joue([plan(null, { from: vue.from, from2: P(-1.2, -66.4, 1.9), to: P(0, -60.9, 0.9), fov: 50, seconds: 2.4 })], () => { delete run.passes; st.masque(false); fini = true }) }
      return { hold: true, goal: but, text: '', view: l.length ? cadre_(dt, { x: 0.6 * x, y: 1.25, z: -65.2, tx: x * 0.9, ty: 0.7, fov: 42 }) : cadre_(dt) }
    }

    // -------------------------------------------------------------------- Every picture
    st.etat = () => ({ etape, u: +u.toFixed(1), tour, i, f0: +f[0].toFixed(1), f1: +f[1].toFixed(1), mouille, rendus, vus, assis: assis_.size })
    st.aide = () => {
      if (etape === 'choix') return { act: u > 0.9, x: 0 }
      if (etape === 'tortue') return { y: u > 2 && !appris ? -1 : 0 }
      if (etape === 'arrivee') return { act: lien > 0.9 }
      if (etape === 'nombre') return { act: u > 0.9 }
      if (etape === 'pieds') return { y: u > 2.4 ? -1 : 0 }
      if (etape === 'asseoir') return { act: u % 0.8 > 0.6 }
      if (etape !== 'passe') return {}
      const j = f[0] > f[1] ? 0 : 1, vient = onde && !onde.fait && onde.T - onde.t < 1.3
      if (vient) return { y: -1, x: f[j] > 0.5 ? (j ? 1 : -1) : 0 }
      return { x: f[j] > 0.3 ? (j ? 1 : -1) : 0, act: saut >= 1 && !onde && max(f[0], f[1]) < 0.44 }
    }
    if (tour0) { voile.vers(0, 1); choisis() }
    else ouverture()

    function traverse(dt, time, input) {
      const x = input.x || 0, y = input.y || 0
      sur += dt
      if (aDire.length && !recit.parle) recit.dis([aDire.shift()])
      tangue *= exp(-dt * 1.6)
      const etait = saut
      saut = min(1, saut + dt / 0.52)
      bas_ += ((y < -0.4 ? 1 : 0) - bas_) * (1 - exp(-dt * 9))
      serre = x < -0.35 ? 0 : x > 0.35 ? 1 : -1
      // Fear: it grows by itself, faster on a stone that moves; a hand quiets it, until it hurts.
      const rate = (0.045 + 0.02 * tour + (lampe ? 0 : 0.03)) * (BOUGENT.includes(i) && saut >= 1 ? 3.2 : 1) * (onde && !onde.fait ? 2 : 1)
      for (let j = 0; j < 2; j++) {
        const b = mains[j]
        if (serre === j) {
          f[j] = clamp(f[j] - dt * 0.72)
          tient[j] = f[j] < 0.1 ? tient[j] + dt : 0
          if (tient[j] > 1.5) { tient[j] = -1; f[j] = 0.55; st.bell(233); dis('s' + b.i, c.serre[b.i]) }
        } else { tient[j] = 0; f[j] = clamp(f[j] + dt * rate) }
        if (f[j] > 0.8) dis('f' + b.i, c.peur[b.i])
        b.a.mood(f[j] > 0.62 ? 'peur' : f[j] > 0.38 ? 'doute' : 'calme')
        // What the palm feels.
        bat[j] += dt * (0.9 + 2.4 * f[j])
        if (bat[j] >= 1) { bat[j] -= 1; if (f[j] > 0.42) { const p = main_(j); st.anneaux.ring({ x: p.x, y: p.y, z: p.z }, 0.1 + 0.14 * f[j], couleurs[b.i], 0.45); st.bell(j ? 131 : 110) } }
      }
      if (onde) {
        onde.t += dt
        const k = onde.t - onde.T, q = pied(i)
        houle.pose(q.x + k * 7.2, clamp(onde.t / 0.5) * clamp(2.4 - k), st.flot.y, time)
        if (k >= -0.05 && !onde.fait) eclate()
        if (k > 2.4) { onde = null; houle.pose(0, 0, 0) }
      }
      // Somebody who lets the evening go by is led across all the same.
      if (sur > 15 && !onde && saut >= 1) { f = f.map((v) => min(v, 0.4)); saute() }
      else if (saut >= 1 && etait >= 1 && input.pressed && bas_ < 0.45) {
        const j = f[0] > f[1] ? 0 : 1
        if (f[j] < 0.5) saute()
        else { glisse(j); dis('refus', c.refus) }
      }
      const q = entre(de_, i, saut), vient = onde ? clamp(onde.t / 0.8) * clamp(1.4 - (onde.t - onde.T)) : 0
      mains.forEach((b, j) => {
        const cible = 0.9 * (j ? 1 : -1) * clamp((f[j] - 0.25) * 2 + (serre === j ? 1 : 0)), yaw = (b.yaw = (b.yaw ?? 0) + (-cible * 2.1 - (b.yaw ?? 0)) * (1 - exp(-dt * 5)))
        cale(b, j ? 1 : -1, de_, i, clamp(saut * 1.12 - 0.08 * j), { yaw, pose: bas_ > 0.4 ? 'accroupi' : f[j] > 0.72 ? 'equilibre' : null })
      })
      suis(dt, time)
      g += (clamp(x, -1, 1) - g) * (1 - exp(-dt * 6))
      hv += (vient - hv) * (1 - exp(-dt * 4))
      const calme = st.calme ? 0.25 : 1, lacet = -0.5 * g + 0.5 * hv * (1 - 0.7 * abs(g)), tang = -0.3 - 0.2 * abs(g) + 0.14 * hv - 0.05 * bas_, tr = calme * tangue
      const from = P(q.x + 0.03 * tr * sin(time * 9), q.z + 0.64, q.y + 1.5 - 0.62 * bas_ + 0.05 * tr * sin(time * 13) + 0.012 * sin(time * 1.7))
      const to = { x: from.x - sin(lacet) * cos(tang) * 4, y: from.y + sin(tang) * 4, z: from.z - cos(lacet) * cos(tang) * 4 }
      vue = { from, to, fov: 60 }
      // The arms stay with the children when the eyes go upstream.
      const l2 = -0.32 * g
      st.tiens({ from, to: { x: from.x - sin(l2) * cos(-0.3) * 4, y: from.y + sin(-0.3 - 0.12 * abs(g)) * 4, z: from.z - cos(l2) * cos(-0.3) * 4 }, fov: 60 }, 60)
      moi.forEach((m, j) => {
        const s = j ? 1 : -1, tremble = f[j] ** 2 * 0.012, k = serre === j ? 1 : 0
        m.k = (m.k ?? 0) + (k - (m.k ?? 0)) * (1 - exp(-dt * 10))
        m.root.position.set(s * (0.3 - 0.04 * m.k) + tremble * sin(time * 31 + j), -0.36 + 0.03 * m.k + tremble * cos(time * 27) + 0.1 * sin(PI * saut) * (saut < 1 ? 1 : 0), -0.62)
        m.root.rotation.set(-0.18, s * -0.24, s * 0.55, 'YXZ')
        m.pose(m.k > 0.5 ? 'poing' : 'prise')
        m.update(dt, time)
      })
      mains.forEach((b, j) => { b.a.pose.reach = [{ hand: j ? 0 : 1, point: moi[j].root.localToWorld(S.set(0, -0.02, -0.07)).clone(), w: 1, pole: [j ? 0.4 : -0.4, -0.7, 0.2] }] })
      return vue
    }
    return {
      update(dt, time, input = {}) {
        t += dt
        u += dt
        const film = st.update(dt, time, input)
        voile.suit(game.camera?.position ?? st.hero())
        recit.update(dt)
        if (film) return st.cine(film)
        if (fini) return { done: true }
        if (mouille > 4) return { failed: c.mouille }
        if (etape === 'tortue') return lecon(dt, input)
        if (etape === 'arrivee') return lache(dt, time, input)
        if (['nombre', 'pieds', 'asseoir'].includes(etape)) return rive(dt, input)
        if (etape === 'noir2') { if (u > 0.9) encore(); return { hold: true, goal: '', text: '', view: vue ?? undefined } }
        if (etape === 'choix' || etape === 'attend') {
          const l = libres().sort((a, b) => a.a.p.x - b.a.p.x)
          if (etape === 'choix') {
            // Facing them, the right of the picture is where x goes down.
            const n = abs(input.x || 0) > 0.5 ? -Math.sign(input.x) : 0
            if (n && n !== aigu) { const k = clamp(l.findIndex((b) => b.i === choix) + n, 0, l.length - 1); if (l[k].i !== choix) { choix = l[k].i; st.bell(330) } }
            aigu = n
          } else if (u > 2.6) { lance(); return st.cine({ view: vue }) }
          const b = etape === 'choix' ? tous[choix] : mains[1], p = b.a.p
          regard += (p.x - C.x - regard) * (1 - exp(-dt * 6))
          vue = { from: P(0.55 * regard - 0.1, -32.7, 1.28 + sol(0, -32.7)), to: P(regard, -30.6, 0.88), fov: 46 }
          if (etape === 'choix') {
            for (const o of l) { const e = o.a.tenu; if (e) o.a.tenu = { ...e, yaw: e.yaw * 0.9, y: Y + sol(e.x - C.x, e.z - C.z) } }
            if (u > 0.45) { st.invite(st.touche(), c.prendre); if (b.leve <= 0.02 && t - (b.vu || 0) > 1.4) { b.vu = t; b.a.gesture('salut'); st.anneaux.ring({ ...p, y: p.y + 0.05 }, 0.5, couleurs[b.i], 0.7) } }
            if ((input.pressed && u > 0.45) || u > 16) prends()
          }
          return { hold: true, goal: but, text: 'Gauche ou droite : choisir', view: vue }
        }
        if (etape === 'passe') {
          const view = traverse(dt, time, input)
          if (etape !== 'passe') return { hold: true, goal: '', text: '', view }
          const vient = onde && !onde.fait
          if (vient) st.invite(st.tactile?.() ? 'Bas' : '↓', c.tortue, bas_ > 0.4)
          else if (max(f[0], f[1]) < 0.5 && saut >= 1) st.invite(st.touche(), c.sauter)
          else if (saut >= 1) st.invite(st.tactile?.() ? (f[0] > f[1] ? 'Gauche' : 'Droite') : f[0] > f[1] ? '←' : '→', 'Serrer', serre === (f[0] > f[1] ? 0 : 1))
          return { hold: true, goal: but, text: '', view, meter: undefined }
        }
        return { hold: true, goal: '', text: '', view: vue ?? undefined }
      },
      clear() { gens[T].pose.carry = null; for (const b of tous) b.a.pose.reach = null; for (const m of moi) m.dispose(); st.clear() },
    }
  },
}
