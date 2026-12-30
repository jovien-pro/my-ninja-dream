import './ici.js'
import { PI, V, Batch, CLOTH, clamp, mix, group, array, tint } from '../../../geo.js'
import { monte, P, Y, C, de, vers, sol, T, RIVE } from './lieu.js'
import { bande } from './bande.js'
import { couleurs } from '../modeles/enfants.js'
import { main } from '../modeles/main.js'
import { vague } from '../modeles/vague.js'
import { arbre, porte, tonneau, pieu } from '../modeles/charrie.js'
import { cris } from '../textes/jonin.js'

// « La chaîne. » The river has taken you, with the smallest one at the end of your
// arm, and an old mooring rope in the other hand. All of it is played: you swing
// at the end of the rope to let the trees go by, you make the tortoise when it
// growls, and with the same hands you give the beat to seven children who are
// afraid of water and who come in, one number, one step. The sixth has no voice.
const c = cris.crue, { sin, cos, min, max, exp, abs, hypot, atan2 } = Math
const mots = ['Un !', 'Deux !', 'Trois !', 'Quatre !', 'Cinq !', 'Six !', 'Sept !']
const NOTES = [392, 440, 494, 587, 494, 440, 523, 370]
const MOI = { x: 5.8, z: -51.7 }, PIEU = { x: 1.1, z: -51.62 }
// From the bank to Koma: that is how long a chain has to be.
const ANCRE = { x: 0.75, z: -57.25 }, BOUT = { x: 4.85, z: -52.6 }
const LONG = hypot(BOUT.x - ANCRE.x, BOUT.z - ANCRE.z), PAS = 0.89, CAP = { x: (BOUT.x - ANCRE.x) / LONG, z: (BOUT.z - ANCRE.z) / LONG }
const TAILLE = [1.3, 1.22, 1.13, 1.08, 1.12, 1.1, 1.14, 0.86]
const EAU = -0.22
// What comes down, second after second. cote: -1 on your left, 1 on your right.
const D1 = [[1.2, 'tonneau', -1], [4.6, 'porte', 1], [9.4, 'arbre', -1]]
const D3 = [[0.5, 'tonneau', 1], [3.4, 'vague'], [7, 'porte', 1], [9, 'tonneau', -1]]
const D2 = [[0.3, 'porte', 1], [3.4, 'tonneau', 1], [6.6, 'vague'], [11.2, 'arbre', -1], [14.2, 'tonneau', 1], [17.4, 'vague'], [22, 'porte', -1], [25, 'arbre', 1], [28.6, 'vague'], [33.2, 'tonneau', -1], [36, 'arbre', 1], [39.6, 'vague']]
const VITE = 7.4, LOIN = 24

// One metre of twisted rope along z, that one stretches between two points.
function corde(parent, mat) {
  const g = group(parent), b = new Batch()
  for (let k = 0; k < 3; k++) b.pipe(array(61, (i) => { const a = i * 0.9 + (k * PI * 2) / 3; return V(0.011 * cos(a), 0.011 * sin(a), i / 60) }), 0.0125, tint(0xb99a68, 0.86 + 0.12 * k), CLOTH, 6)
  const m = b.mesh(g, mat)
  m.frustumCulled = false
  return g
}

export default {
  id: 'crue',
  name: 'La chaîne',
  goal: c.but,
  start(ctx) {
    const suite = !!ctx.run?.chaine
    const st = monte(ctx, 'crue', { heure: 2, eau: EAU, brume: 0.3, depart: { x: MOI.x, z: MOI.z, yaw: PI / 2, y: -0.4 } }), { run, gens, mets, plan, recit, voile, game } = st
    const troupe = bande(st, { ou: Array.from({ length: 8 }, (_, i) => ({ x: 0 - i * 0.8, z: -58.4, yaw: PI })) }), { tous, cpt } = troupe, koma = tous[7], sept = tous.slice(0, 7)
    const retour = !!st.fait('liens.takeru.retour'), cote = retour ? 'retour' : 'oubli'
    let etape = 'noir', u = 0, t = 0, vue = null, but = c.but, fini = false, lui = run.lui ?? null
    let pen = 0, pv = 0, bas = 0, tangue = 0, prise = 6, evites = 0, flotte = [], file = [], onde = null, regard = 0.1, tang = -0.13, hors = 0
    let L = -0.4, Lvu = -0.4, rang = 0, souffle = 9, tours = 0, appels = 0, butte = 0, arc = 0, casse = 0, tout = 0, droite = 0, sorti = 0, attrape = 0
    const dit = new Set(), S = V()
    st.flot.but = EAU
    st.flot.force = 1
    troupe.sans(true)
    const moi = [0, 1].map((k) => { const m = main(st.vue, st.mat, { gauche: !k, bras: 0.52, ample: 0.78 }); m.pose('prise'); m.root.visible = false; return m })
    const houle = vague(st.lieu, st.mat, { haut: 1.15 })
    const poteau = pieu(st.lieu, st.mat), borne = pieu(st.lieu, st.mat), amarre = corde(st.root, st.mat)
    poteau.root.position.set(PIEU.x, EAU - 0.1, PIEU.z)
    borne.root.position.set(ANCRE.x - 0.62, sol(ANCRE.x, ANCRE.z) - 0.42, ANCRE.z - 0.62)
    const faire = { arbre, porte, tonneau }, objets = {}
    for (const n of ['arbre', 'porte', 'tonneau']) objets[n] = [0, 1].map(() => { const g = faire[n](st.lieu, st.mat); g.visible = false; return g })
    const nuee = st.brouille(0.3)
    mets(T, P(2, -58.6, sol(2, -58.6)), PI - 0.6, null).mood('peur')
    st.eclaire(T, 8)

    // Everybody speaks at once in a flood; here, one after the other. A line waits its
    // turn, and if the turn comes too late nobody says it.
    const attente = []
    let occupe = 0
    const dis = (cle, l, tard = 4.5) => { if (!l || dit.has(cle)) return; dit.add(cle); attente.push({ l: Array.isArray(l[0]) ? l : [l], fin: t + tard }) }
    const taire = () => { recit.tais(); attente.length = 0; occupe = 0 }
    function parle() {
      if (recit.parle) { occupe = max(occupe, t + 0.3); return }
      if (t < occupe) return
      while (attente.length) {
        const { l: [l, ...reste], fin } = attente.shift()
        if (fin < t) continue
        if (reste.length) attente.unshift({ l: reste, fin: t + 20 })
        st.say(l[0], st.dire(l[1]), { urgent: true })
        gens[l[0]]?.mood(l[2])
        occupe = t + 0.9 + 0.052 * l[1].length
        return
      }
    }
    const joue = (plans, fin) => { etape = 'film'; u = 0; return st.film(plans, fin) }
    const crie = (i) => { cpt.crie(i); tous[i].leve = 0 }
    const eau = () => st.flot.y

    // -------------------------------------------------------------- What comes down
    function lance(genre, cote_) {
      if (genre === 'vague') { onde = { t: 0, T: 2.9, fait: false }; st.bell(73); st.after(0.35, () => st.bell(65)); st.after(0.8, () => st.bell(58)); if (!recit.parle) dis('gronde', c.gronde); return }
      const g = objets[genre].find((o) => !o.visible)
      if (!g) return
      g.visible = true
      flotte.push({ g, genre, cote: cote_, x: MOI.x - LOIN, fait: false, a: 0.5 - ((flotte.length * 0.37) % 1), r: genre === 'arbre' ? 0.36 : 0.3 })
    }
    function choc(fort) {
      prise--
      run.chocs = (run.chocs || 0) + 1
      tangue = fort ? 2 : 1.5
      st.bell(82); st.after(0.08, () => st.bell(110))
      const p = P(MOI.x - 0.7, MOI.z - 0.6 * pen, eau() + 0.2)
      for (let k = 0; k < 3; k++) st.poussiere.spray(p, { count: fort ? 26 : 16, color: 0xe3efec, speed: 3.6, up: 3, size: 0.1, life: 0.8 })
      if (etape === 'chaine') recule(fort ? 0.95 : 0.55)
      koma.a.mood('peur')
      const n = run.chocs
      st.after(0.7, () => dis('touche' + n, c.touche[min(2, n - 1)]))
    }
    // The river gets kinder with whoever has been in it for long, or comes back.
    const recule = (k) => { L = max(-0.2, L - (k * (1 - clamp((u - 45) / 60))) / (run.chaine || 1)); souffle = -0.25; st.after(0.1, () => { for (const b of sept) if (b.d > 0) st.anneaux.ring({ ...b.a.p, y: Y + eau() + 0.06 }, 0.5, 0xe6f2f0, 0.7) }) }
    function charrie(dt, time) {
      tout += dt
      while (file.length && tout >= file[0][0]) { const [, genre, cote_] = file.shift(); lance(genre, cote_) }
      for (const o of [...flotte]) {
        // While one little girl looks for her voice, the river can wait.
        o.x += dt * VITE * (o.pieu && etape !== 'casse' && etape !== 'tire' ? 0.3 : 1)
        const pres = o.x - (MOI.x - 0.75), garde = lui === 'couvrir' && o.cote < 0 && o.x > PIEU.x - 1.2 && o.x < MOI.x + 5
        // He is at the post, and what comes on the left is for him.
        if (garde && !o.pousse) { o.pousse = 1; gens[T].pose_('cogne', { k: 1 }); st.after(0.45, () => gens[T].pose_('retient')); st.bell(98); st.poussiere.spray(P(PIEU.x - 0.6, PIEU.z + 0.7, eau() + 0.2), { count: 22, color: 0xe3efec, speed: 3.4, up: 2.6, size: 0.1, life: 0.7 }) }
        o.z = (o.z ?? 0) + (o.pousse ? dt * 2.4 : 0)
        o.g.position.set(o.x, eau() + 0.05 * sin(time * 2.6 + o.a * 9) - (o.genre === 'arbre' ? 0.05 : 0), MOI.z - 0.62 * o.cote + o.z)
        o.g.rotation.set(o.genre === 'porte' ? 0.05 * sin(time * 2.1) : o.genre === 'tonneau' ? time * 1.7 + o.a : 0.25 * sin(time * 0.9 + o.a), 0.1 * o.a + 0.05 * sin(time * 1.3), 0.05 * sin(time * 1.9 + o.a))
        if (!o.fait && pres > -(o.genre === 'arbre' ? 2.5 : 0.4)) {
          o.fait = true
          if (abs(-0.62 * pen + 0.62 * o.cote) < 0.6 && !o.pousse) { choc(o.genre === 'arbre'); if (o.genre !== 'arbre') o.z += 0.7 * -o.cote }
          else { evites++; tangue = max(tangue, 0.5); st.bell(294); if (o.genre === 'porte') st.after(0.8, () => { dis('porte', c.passe) }) }
        }
        if (o.x > MOI.x + 7) { o.g.visible = false; flotte.splice(flotte.indexOf(o), 1) }
      }
      if (onde) {
        onde.t += dt
        const k = onde.t - onde.T
        houle.pose(MOI.x - 0.8 + k * 7.2, clamp(onde.t / 0.5) * clamp(2 - k), eau(), time)
        if (k >= -0.04 && !onde.fait) {
          onde.fait = true
          for (let n = 0; n < 5; n++) st.poussiere.spray(P(MOI.x - 0.9, MOI.z - 1 + 0.5 * n, eau() + 0.4), { count: 18, color: 0xe9f3f1, speed: 4.4, up: 2.6, size: 0.12, life: 0.9 })
          if (bas > 0.45) { tangue = 0.9; prise = min(6, prise + 1); st.bell(523); st.after(0.5, () => st.bell(659)); run.tortues = (run.tortues || 0) + 1 }
          else choc(true)
        }
        if (k > 2) { onde = null; houle.pose(0, 0, 0) }
      }
    }

    // ---------------------------------------------------------------------- The chain
    // d: metres from the post on the bank; before it, they wait along the river.
    function sur(d, time = t) {
      if (d < 0) { const x = ANCRE.x - 0.1 + d; return { x, z: ANCRE.z - 0.55 - 0.05 * sin(d * 3), y: sol(x, ANCRE.z - 0.55), arc: 0 } }
      const b = arc * sin(PI * clamp(d / LONG)) + 0.05 * sin(time * 2.2 + d * 1.7) * clamp(d)
      return { x: ANCRE.x + CAP.x * d + b * 0.78, z: ANCRE.z + CAP.z * d - b * 0.6, arc: b }
    }
    function chaine(dt, time) {
      Lvu += (L - Lvu) * (1 - exp(-dt * 7))
      arc += ((0.42 + 0.25 * (onde ? 1 : 0) + 0.3 * clamp(tangue)) * clamp(Lvu / 3) - arc) * (1 - exp(-dt * 2.4))
      const plie = bas > 0.45
      for (const b of sept) {
        const d = (b.d = Lvu - b.i * PAS), q = sur(d, time), fond = q.y ?? sol(q.x, q.z)
        b.pas = max(0, (b.pas ?? 0) - dt * 2.6)
        // Whoever is too small walks on tiptoe, then is carried by the two others.
        const y = max(fond, eau() - TAILLE[b.i] * (plie ? 0.5 : 0.57) + 0.03 * sin(time * 2.6 + b.i)) + 0.09 * sin(PI * b.pas)
        b.a.pose_(plie && d > -0.5 ? 'accroupi' : b.trouble > 0 ? 'equilibre' : null)
        b.trouble = max(0, (b.trouble ?? 0) - dt)
        b.a.tenu = { ...P(q.x, q.z, y), yaw: d < -0.3 ? PI + 0.3 : PI + 0.12 - 0.5 * clamp(d), speed: d > -0.3 && L > Lvu + 0.03 ? 0.9 : 0 }
      }
      // Hand in hand: the left one towards you, the right one towards the bank.
      const main_ = (a, b) => { const p = a.a.p, q = b.a.p; return st.root.localToWorld(S.set((p.x + q.x) / 2, min(p.y + 0.52 * TAILLE[a.i], q.y + 0.52 * TAILLE[b.i]) + 0.05, (p.z + q.z) / 2)).clone() }
      for (const b of sept) {
        const r = [], a = tous[b.i - 1], z = b.i < 6 ? tous[b.i + 1] : null
        if (a) r.push({ hand: 0, point: main_(a, b), w: 1, pole: [0.5, -0.6, 0.2] })
        else if (Lvu > 0.6) { const k = koma.a.p, p = b.a.p, w = attrape || clamp((Lvu - LONG + 1.9) / 1.2); if (w > 0) r.push({ hand: 0, point: st.root.localToWorld(S.set(mix(p.x + 0.4, k.x - 0.02, 0.35 + 0.65 * attrape), mix(p.y + 0.9, k.y + 0.62, attrape), mix(p.z + 0.4, k.z - 0.12, 0.35 + 0.65 * attrape))).clone(), w: max(w, 0.2), pole: [0.4, -0.6, 0.1] }) }
        if (z) r.push({ hand: 1, point: main_(b, z), w: 1, pole: [-0.5, -0.6, 0.2] })
        else { const tk = lui === 'rappeler' && gens[T].p, q = tk && hypot(tk.x - b.a.p.x, tk.z - b.a.p.z) < 1.7 ? { x: (tk.x + b.a.p.x) / 2, y: b.a.p.y + 0.72, z: (tk.z + b.a.p.z) / 2 } : b.d > 0 && b.d < 1.1 ? P(ANCRE.x - 0.5, ANCRE.z - 0.5, sol(ANCRE.x, ANCRE.z) + 0.55) : null; if (q) r.push({ hand: 1, point: st.root.localToWorld(S.set(q.x, q.y, q.z)).clone(), w: 1, pole: [-0.5, -0.6, 0.2] }) }
        b.a.pose.reach = r.length ? r : null
      }
    }
    // One number, one step. Too soon, somebody has only one foot down.
    function appelle() {
      const i = rang, b = tous[i]
      if (onde && onde.T - onde.t < 0.9 && !onde.fait) return void (b.trouble = 0.5)
      // They are still finding their feet: nothing to call, nothing to pay.
      if (souffle < 0) return
      if (souffle < 0.27) { b.trouble = 0.6; L = max(-0.2, L - 0.07); st.bell(175); st.poussiere.spray(P(b.a.p.x - C.x, b.a.p.z - C.z, eau() + 0.1), { count: 10, color: 0xe3efec, speed: 2, up: 2, size: 0.07, life: 0.5 }); dis('vite', c.vite); return }
      souffle = 0
      appels++
      if (i === 5 && !run.parle) return muette()
      crie(i)
      b.pas = 1
      L = min(LONG - (tours < 3 ? 0.55 : 0.42), L + 0.175 + 0.0035 * clamp(u - 50, 0, 40))
      st.anneaux.ring({ ...b.a.p, y: Y + max(eau(), b.a.p.y - Y) + 0.06 }, 0.55, couleurs[i], 0.6)
      suivant()
    }
    function suivant() {
      cpt.etat(rang, 'la')
      rang = (rang + 1) % 7
      if (!rang) { tours++; const l = c.eau[tours - 1]; if (l) st.after(0.35, () => dis('eau' + tours, l)) }
    }
    // The beat has a hole, and the whole chain feels it.
    function muette() {
      cpt.etat(5, 'trou')
      tous[5].trouble = 0.5
      tous[5].a.mood('peine')
      souffle = -0.35
      st.bell(98)
      L = max(-0.2, L - 0.05)
      const n = butte++
      if (n === 0) st.after(0.25, () => dis('six0', c.six[0]))
      else if (n === 1) dis('six1', c.six.slice(1), 9)
      suivant()
    }

    // ----------------------------------------------------------------- He disobeys
    function venir() {
      etape = 'choix'
      u = 0
      but = c.but1
      droite = 0
      st.say(T, c.arrive[cote][1], { urgent: true })
      gens[T].mood('peur')
      st.eclaire(null)
      st.marche(T, [P(2.3, -57.3, sol(2.3, -57.3)), P(3.1, -55.3, -0.86), P(3.4, -54.5, -0.9)], 1.5)
    }
    function decide(quoi) {
      lui = run.lui = quoi
      run.faits = { ...run.faits, 'jonin.lui': quoi }
      st.marches.delete(T)
      recit.dis(quoi === 'rappeler' ? c.rappel[cote] : c.couvre[cote])
      st.bell(quoi === 'rappeler' ? 262 : 392)
      const p = gens[T].tenu, ici = P(p.x - C.x, p.z - C.z, p.y - Y)
      if (quoi === 'rappeler') st.after(2.4, () => st.marche(T, [ici, P(2.3, -57.2, sol(2.3, -57.2)), poste()], 2.4, () => { gens[T].pose_('retient') }))
      else st.after(0.5, () => st.marche(T, [ici, P(3.0, -52.7, -0.88), poste()], 2.6, () => { gens[T].pose_('retient') }))
      etape = 'suite'
      u = 0
      but = c.but
      tout = 0
      file = D3.map((e) => [...e])
    }
    const poste = () => (lui === 'rappeler' ? { ...P(ANCRE.x - 0.75, ANCRE.z - 0.3, sol(ANCRE.x - 0.75, ANCRE.z - 0.3)), yaw: PI - 0.7 } : { ...P(PIEU.x + 0.42, PIEU.z + 0.42, -0.84), yaw: PI / 2 })
    function entrent() {
      etape = 'chaine'
      run.chaine = (run.chaine || 0) + 1
      u = tout = 0
      file = D2.map((e) => [...e])
      but = c.but2
      L = -0.3
      souffle = 0.3
      if (suite) mets(T, poste(), poste().yaw, 'retient')
      cpt.montre()
      for (const b of sept) cpt.etat(b.i, 'la')
      cpt.etat(7, 'pris')
      recit.dis(c.entrent)
    }

    // --------------------------------------------------------------------------- Six
    function bout() {
      etape = 'bout'
      u = 0
      file = []
      rang = 0
      tours = 9
      taire()
      dis('presque', c.presque)
    }
    // A silence as long as she needs. Your part of it is not to let go.
    let ose = 0, tendu = 0
    function six() {
      etape = 'six'
      u = 0
      but = c.butSix
      taire()
      recit.dis([c.trou, c.casse])
      tous[0].a.mood('peur')
      tous[5].a.mood('peur')
      lance('arbre', 0)
      const o = flotte.at(-1)
      if (o) { o.fait = true; o.pieu = true; o.x = PIEU.x - 21 }
    }
    function voix() {
      const q = { ...tous[5].a.p, yaw: tous[5].a.tenu.yaw }, s = { ...tous[6].a.p, yaw: tous[6].a.tenu.yaw }
      const h = (p, dy) => ({ x: p.x, y: p.y + dy, z: p.z })
      for (const m of moi) m.root.visible = false
      amarre.visible = false
      joue([
        plan(c.moko, { from: de(q, 1.0, -0.12, 0.86), from2: de(q, 0.9, -0.1, 0.88), to: h(q, 0.92), fov: 36, plus: 0.7, start: () => { run.parle = 1; crie(5); cpt.etat(5, 'la'); st.bell(440); st.after(0.12, () => st.bell(880)); for (let n = 0; n < 4; n++) st.after(0.08 * n, () => st.anneaux.ring({ ...q, y: Y + eau() + 0.06 }, 0.8 + 0.9 * n, couleurs[5], 1.1)) } }),
        plan(c.sept, { from: de(s, 1.5, 0.42, 0.9), to: h(s, 0.9), fov: 38, plus: -0.3, start: () => crie(6) }),
      ], () => { etape = 'tend'; u = 0; ose = 0; but = c.butTends; tous[0].a.mood('peur') })
    }
    // The last step of the chain is not made by a child: it is your own arm.
    function tends() {
      tendu = 0.001
      L = LONG
      crie(7)
      cpt.etat(7, 'la')
      st.say(c.huit[0], c.huit[1], { urgent: true })
      koma.a.mood('joie')
      attrape = 0.02
      st.bell(587); st.after(0.12, () => st.bell(784))
      st.anneaux.ring({ ...koma.a.p, y: Y + eau() + 0.06 }, 1.2, couleurs[7], 1)
      // The tree is there. The post goes, the rope with it, and nothing happens: they hold.
      st.after(1.1, () => { etape = 'casse'; u = 0; attrape = 1; rang = 6; but = c.but3 })
    }
    function rompt() {
      casse = 0.001
      tangue = 2.2
      st.bell(65); st.after(0.07, () => st.bell(110)); st.after(0.15, () => st.bell(55))
      for (let n = 0; n < 4; n++) st.poussiere.spray(P(PIEU.x, PIEU.z, 0.1 + 0.2 * n), { count: 16, color: n % 2 ? 0xe3efec : 0x7a5c44, speed: 4, up: 3, size: 0.1, life: 0.9 })
    }
    // Back, the last number first: each of them comes out of the water on its own.
    function tire() {
      if (souffle < 0.3) { tous[rang].trouble = 0.4; st.bell(175); return }
      souffle = 0
      crie(rang)
      st.bell(NOTES[rang])
      tous[rang].pas = 1
      L -= (LONG + 0.35) / 7
      sorti++
      if (rang === 5) tous[5].a.mood('colère')
      if (rang) rang--
      else { etape = 'berge'; u = 0; crie(7) }
    }

    // --------------------------------------------------------------------- On the bank
    function berge() {
      taire()
      cpt.montre(false)
      for (const m of moi) m.root.visible = false
      amarre.visible = false
      st.flot.but = -0.4
      st.flot.vite = 0.05
      st.flot.force = 0.5
      etape = 'film'
      flotte.forEach((o) => { o.g.visible = false })
      flotte = []
      const ou = [[2.2, -59.3, PI - 0.5, 'accroupi'], [0.9, -59.4, PI - 0.1, 'parterre'], [-0.3, -59.4, PI + 0.2, 'genou'], [4.6, -59.9, -PI / 2 - 0.4, 'genou'], [0.1, -60.0, PI, 'recroqueville'], [3.3, -59.9, PI + 0.1, null], [5.3, -58.9, PI / 2 + 0.6, 'parterre'], [2.8, -59.45, PI + 0.4, 'recroqueville']]
      ou.forEach(([x, z, yaw, pose_], i) => { troupe.mets(i, P(x, z, sol(x, z)), yaw, pose_).mood(i === 5 ? 'calme' : 'épuisé'); tous[i].a.pose.reach = null })
      mets(T, P(6.6, -59.6, sol(6.6, -59.6)), PI / 2 + 0.5, 'essouffle').mood('épuisé')
      st.eclaire(T, 7)
      const q = (i, yaw = ou[i][2]) => ({ ...P(ou[i][0], ou[i][1], sol(ou[i][0], ou[i][1])), yaw })
      joue([
        plan(null, { from: P(2.4, -55.6, 1.5), from2: P(2.4, -56.0, 1.6), to: P(2.6, -59.4, 0.5), fov: 52, seconds: 3 }),
        plan(c.froid, { from: de(q(5), 1.7, 0.3, 0.98), from2: de(q(5), 1.45, 0.26, 0.96), to: de(q(5), 0, 0, 0.76), fov: 34, plus: 0.6 }),
      ], () => {
        // Nobody moves. They all look at the one who has just spoken.
        for (const i of [0, 1, 2, 3, 4, 6, 7]) { tous[i].a.tenu = { ...tous[i].a.tenu, yaw: vers(q(i), q(5)) }; tous[i].a.mood('doute') }
        tous[3].a.gesture('donne')
        st.masque(false)
        st.place(P(-2.1, 0).x, P(0, -59.7).z, -PI / 2, Y + sol(-2.1, -59.7))
        cpt.montre()
        for (const b of tous) cpt.etat(b.i, 'trou')
        etape = 'leve'
        u = 0
        but = c.butLeve
        apres.push(c.apres[0], c.rentre)
      })
    }
    // Nine people sitting in the wet grass. One hand each, and they are a line again.
    const RANG = (i) => ({ x: 0.4 + i * 0.74, z: -58.72 }), debout = new Set(), apres = []
    let proche = null, seul = 0, tirage = 0
    const plat = (a, b) => hypot(a.x - b.x, a.z - b.z)
    function releve(b) {
      const i = b ? b.i : 8, a = b ? b.a : gens[T], id = b ? b.id : T, q = RANG(i)
      debout.add(i)
      st.anneaux.ring({ ...a.p, y: a.p.y + 0.05 }, 0.6, b ? couleurs[i] : 0xf4e6c0, 0.7)
      a.pose_(null)
      if (b) {
        cpt.etat(i, 'la')
        crie(i)
        a.mood(i === 5 ? 'joie' : 'calme')
        b.main = 0.55
        if (i === 2) apres.push(c.apres[1])
      } else { st.bell(262); a.mood(lui === 'rappeler' ? 'peine' : 'ruse'); apres.push(c.lui[lui ?? 'couvrir']) }
      st.after(0.6, () => st.marche(id, [P(q.x, q.z, sol(q.x, q.z))], 1.5, () => st.tourne(id, PI / 2)))
    }
    function leve(dt, input) {
      const h = st.hero(), reste = [...tous.filter((b) => !debout.has(b.i)), ...(debout.has(8) ? [] : [null])], ou = (b) => (b ? b.a : gens[T]).p
      proche = null
      let d = 1.25, k = false
      tirage -= dt
      for (const b of reste) { const e = plat(ou(b), h); if (e < d) { d = e; proche = b; k = true } }
      if (k) { if (tirage <= 0) { st.invite(st.touche(), c.leve); if (input.pressed) { tirage = 0.95; releve(proche) } } }
      // They end up helping each other, if nobody comes.
      else if (u > 32 && reste.length && (seul -= dt) <= 0) { seul = 1.3; releve(reste[0]) }
      for (const b of tous) if (b.main > 0) {
        b.main -= dt
        const p = b.a.p, n = plat(p, h) || 1
        b.a.pose.reach = b.main > 0 && n < 2 ? [{ hand: 1, point: st.root.localToWorld(S.set(mix(p.x, h.x, min(0.5, 0.42 / n)), p.y + 0.78, mix(p.z, h.z, min(0.5, 0.42 / n)))).clone(), w: 1, pole: [-0.4, -0.7, 0.2] }] : null
      }
      if (!recit.parle && apres.length) recit.dis([apres.shift()])
      if (!reste.length && !recit.parle && apres.length < 2 && ![...tous.map((b) => b.id), T].some((id) => st.marches.has(id)) && !tous.some((b) => b.main > 0)) {
        cpt.montre(false)
        joue([plan(apres.pop() ?? null, { from: P(7.9, -60.5, 1.55), from2: P(8.1, -60.9, 1.7), to: P(3.1, -58.6, 0.85), fov: 46, seconds: 2.6, plus: 0.8, start: () => { st.masque(true); for (const n of NOTES) st.after(0.1 + NOTES.indexOf(n) * 0.12, () => st.bell(n)) } })], () => { voile.vers(1, 0.8); delete run.chaine; delete run.lui; fini = true; u = 0 })
        return st.cine({ view: { from: P(7.9, -60.5, 1.55), to: P(3.1, -58.6, 0.85), fov: 46 } })
      }
      const cible = reste[0] === undefined ? null : ou(reste.reduce((a, b) => (plat(ou(b), h) < plat(ou(a), h) ? b : a)))
      return { goal: but, text: '', target: cible ? { name: '', x: cible.x, z: cible.z } : undefined }
    }

    // ------------------------------------------------------------------------ The aide
    st.etat = () => ({ etape, u: +u.toFixed(1), L: +L.toFixed(2), rang, prise, ose: +ose.toFixed(2), debout: debout.size })
    st.aide = () => {
      const o = flotte.filter((e) => !e.fait && !e.pousse && e.x > MOI.x - 15 && !(lui === 'couvrir' && e.cote < 0)).sort((a, b) => b.x - a.x)[0], x = o ? -o.cote : 0
      const y = onde && !onde.fait && onde.T - onde.t < 1.1 ? -1 : 0
      if (etape === 'choix') return { act: graine() ? u > 2.6 : false, x: graine() ? 0 : u > 2.2 ? 1 : 0 }
      if (etape === 'chaine' || etape === 'bout') return { x, y, act: !y && souffle > 0.4 && !(onde && !onde.fait && onde.T - onde.t < 1.2) }
      if (etape === 'tire') return { act: souffle > 0.45 }
      if (etape === 'six') return { hold: true, act: true }
      if (etape === 'tend') return { act: u > 0.7 }
      if (etape === 'leve') {
        const h = st.hero(), l = [...tous.filter((b) => !debout.has(b.i)).map((b) => b.a.p), ...(debout.has(8) ? [] : [gens[T].p])].sort((a, b) => plat(a, h) - plat(b, h))[0]
        return l ? { go: { x: l.x, z: l.z }, stop: 0.95, sprint: false, act: plat(l, h) < 1.2 && u % 1 > 0.5 } : {}
      }
      return { x, y }
    }
    const graine = () => !retour

    // --------------------------------------------------------------- What the eyes see
    function regarde(dt, time, input) {
      const x = clamp(input.x || 0, -1, 1), y = input.y || 0, calme = st.calme ? 0.25 : 1
      // The end of a rope: it swings, it comes back, it goes a little too far.
      const f = (x - pen) * 46 - pv * 9.5
      pv += f * dt
      pen = clamp(pen + pv * dt, -1.25, 1.25)
      bas += ((y < -0.4 ? 1 : 0) - bas) * (1 - exp(-dt * 10))
      tangue *= exp(-dt * 1.7)
      const tr = calme * tangue, roulis = 0.03 * sin(time * 1.9) + 0.05 * tr * sin(time * 11)
      const tirant = etape === 'casse' || etape === 'tire' || etape === 'berge'
      hors += ((tirant ? 1 : 0) - hors) * (1 - exp(-dt * (casse ? 3.4 : 0.01)))
      const a = sur(max(-0.8, Lvu + 1.25), time), q = { x: mix(MOI.x, a.x, casse ? hors : 0), z: mix(MOI.z, a.z, casse ? hors : 0) }
      const fond = sol(q.x, q.z), dehors = clamp((fond + 0.95) / 0.5)
      const oeil = mix(eau() + 0.92, fond + 1.5, casse ? dehors : 0) - 0.42 * bas + 0.05 * sin(time * 2.1) + 0.06 * tr * sin(time * 13)
      const veut = etape === 'choix' ? 0.62 : etape === 'suite' ? 0.5 : etape === 'chaine' || etape === 'bout' || etape === 'six' ? 0.42 : etape === 'tend' ? 0.74 : 0.1, cap = atan2(CAP.z, CAP.x)
      regard += (veut + (onde && !onde.fait ? -0.2 : 0) - regard) * (1 - exp(-dt * 2.6))
      const from = P(q.x, q.z - (casse ? 0 : 0.6 * pen), oeil)
      // Upstream, a little to the bank; then only the bank.
      const f0 = { x: -cos(regard), z: -sin(regard) }, f1 = { x: -cos(cap), z: -sin(cap) }, k = casse ? hors : 0, fx = mix(f0.x, f1.x, k), fz = mix(f0.z, f1.z, k), n = hypot(fx, fz)
      tang += ((onde && !onde.fait ? -0.07 : -0.2) - tang) * (1 - exp(-dt * 3))
      const vise = (g, h) => ({ x: from.x + (g.x / hypot(g.x, g.z)) * 4, y: from.y + h * 4, z: from.z + (g.z / hypot(g.x, g.z)) * 4 })
      vue = { from, to: vise({ x: fx / n, z: fz / n - 0.05 * pen }, tang + roulis), fov: 60 + 3 * tr }
      if (ose > 0) {
        const k = ose * ose * (3 - 2 * ose), m = tous[5].a.p
        vue = { from, to: { x: mix(vue.to.x, m.x, k), y: mix(vue.to.y, m.y + 0.9, k), z: mix(vue.to.z, m.z, k) }, fov: mix(60, 30, k) }
      }
      // My two arms: one goes to the rope, the other one to her.
      const bras = casse ? { x: fx / n, z: fz / n } : { x: -cos(0.2), z: -sin(0.2) }
      st.tiens({ from, to: vise(bras, -0.1), fov: 60 }, 60)
      const [g, d] = moi
      g.root.visible = d.root.visible = true
      g.root.position.set(-0.24 - 0.05 * pen, -0.23 + 0.012 * tr * sin(time * 29) - 0.5 * k, -0.62)
      g.root.rotation.set(0.12, 0.1, 0.9, 'YXZ')
      g.pose('poing')
      d.root.position.set(0.17, -0.31 + 0.02 * sin(time * 2.4) + 0.01 * tr * sin(time * 31), -0.6)
      d.root.rotation.set(0.02, -0.34, -0.75, 'YXZ')
      d.pose('prise')
      for (const m of moi) m.update(dt, time)
      // Koma, at the end of the right one.
      const w = st.root.worldToLocal(d.root.getWorldPosition(S)).clone(), kd = hypot(w.x - from.x, w.z - from.z), ux = (w.x - from.x) / kd, uz = (w.z - from.z) / kd, kx = w.x + 0.27 * ux - 0.2 * uz, kz = w.z + 0.27 * uz + 0.2 * ux, ky = max(sol(kx - C.x, kz - C.z), eau() - 0.36 + 0.04 * sin(time * 2.2 + 1) - 0.1 * bas)
      const tourne_ = etape === 'chaine' || etape === 'bout' || etape === 'six' || etape === 'tend' || etape === 'casse' || casse > 0, versMoi = atan2(kx - from.x, kz - from.z)
      koma.a.libre = false
      koma.a.pose_(bas > 0.45 ? 'accroupi' : 'accroche', { k: tourne_ ? 0.25 : 1 })
      koma.a.tenu = { x: kx, y: Y + ky, z: kz, yaw: tourne_ ? versMoi + 2.2 : versMoi, speed: 0 }
      const paume = d.root.localToWorld(S.set(0, -0.02, -0.07)).clone(), r = [{ hand: tourne_ ? 0 : 1, point: paume, w: 1, pole: [0.4, -0.7, 0.2] }]
      if (attrape) { const p = tous[0].a.p; r.push({ hand: 1, point: st.root.localToWorld(S.set((p.x + kx) / 2, Y + ky + 0.55, (p.z + kz) / 2)).clone(), w: 1, pole: [-0.4, -0.7, 0.2] }) }
      koma.a.pose.reach = r
      // The rope, from the post to my fist; and past it, the end that floats.
      const h = st.root.worldToLocal(g.root.localToWorld(S.set(0.006, -0.014, -0.075))).clone(), b = P(PIEU.x + 0.1, PIEU.z, EAU - 0.1 + poteau.main)
      amarre.visible = casse < 0.4
      amarre.position.set(b.x, b.y - 1.2 * casse, b.z)
      amarre.scale.set(1, 1, hypot(h.x - b.x, h.y - b.y, h.z - b.z))
      amarre.lookAt(st.root.localToWorld(S.copy(h)))
      return vue
    }

    // -------------------------------------------------------------------- Every picture
    if (suite) entrent()
    else { etape = 'tient'; file = D1.map((e) => [...e]) }
    voile.vers(0, 1.3)
    st.masque(true)
    cpt.montre(suite)
    for (const m of moi) m.root.visible = true
    return {
      update(dt, time, input = {}) {
        t += dt
        u += dt
        const film = st.update(dt, time, input)
        voile.suit(film?.view?.from ?? game.camera?.position ?? st.hero())
        recit.update(dt)
        parle()
        if (attrape && attrape < 1) attrape = min(1, attrape + dt * 2.6)
        if (film) { if (tous[0].a.pose.reach) chaine(dt, time); return st.cine(film) }
        if (fini) return u > 1 ? { done: true } : st.cine({ view: vue })
        if (etape === 'leve') return leve(dt, input)
        souffle += dt
        charrie(dt, time)
        chaine(dt, time)
        regarde(dt, time, input)
        if (prise <= 0) return { failed: c.lache }
        // What the next second wants from you, one word at a time.
        const o = flotte.filter((e) => !e.fait && !e.pousse && e.x > MOI.x - 15 && e.cote && !(lui === 'couvrir' && e.cote < 0)).sort((a, b) => b.x - a.x)[0]
        const danger = onde && !onde.fait && onde.T - onde.t < 1.9 ? (st.invite('▼', c.tortue, bas > 0.45), true) : o && abs(pen + o.cote) > 0.5 ? (st.invite(o.cote > 0 ? '◀' : '▶', c.esquive), true) : false
        if (etape === 'tient') {
          if (u > 1.2) dis('ouvre', c.ouvre)
          if (u > 15.5 && !flotte.length && !recit.parle && t > occupe) venir()
          return { hold: true, goal: but, text: '', view: vue }
        }
        if (etape === 'choix') {
          droite = (input.x || 0) > 0.5 ? droite + dt : 0
          if (u > 1.1) {
            st.invite(st.touche(), c.rappeler)
            if (input.pressed) decide('rappeler')
            else if (droite > 0.45 || u > 9) decide('couvrir')
          }
          return { hold: true, goal: but, text: c.couvrir, view: vue }
        }
        if (etape === 'suite') {
          if (u > 5 && !recit.parle && !st.marches.has(T)) { file = []; if (!flotte.length && !onde) entrent() }
          return { hold: true, goal: but, text: '', view: vue }
        }
        if (etape === 'chaine') {
          if (recit.parle && !appels && u < 8) return { hold: true, goal: but, text: '', view: vue }
          if (!danger && souffle > 0.3) { cpt.etat(rang, 'suit'); st.invite(st.touche(), mots[rang]) }
          if (input.pressed) appelle()
          // After a good minute they come by themselves, whatever the voice does.
          if (u > 70 && L > -0.3) L = min(LONG - 0.7, L + (dt * LONG) / 55)
          else if (souffle > 1.6) { L = max(-0.2, L - 0.12 * dt); if (souffle > 4) dis('lent' + tours, c.lent) }
          // Close enough: the river has nothing more to throw, and Azu stretches her arm.
          const presque = L >= LONG - 0.75 && tours >= 3
          if (presque) { file = []; if (!onde && !flotte.length) bout() }
          else if (!file.length && !flotte.length && !onde) { tout = 0; file = D2.map((e) => [...e]) }
          return { hold: true, goal: but, text: '', view: vue }
        }
        if (etape === 'bout') {
          if (rang < 5) { if (souffle > 0.3) { cpt.etat(rang, 'suit'); st.invite(st.touche(), mots[rang]) } if (input.pressed && souffle >= 0.27) { souffle = 0; crie(rang); cpt.etat(rang, 'la'); tous[rang].pas = 1; L = min(LONG - 0.3, L + 0.03); rang++ } }
          else {
            if (souffle > 0.3) { cpt.etat(5, 'suit'); st.invite(st.touche(), mots[5]) }
            if (input.pressed && souffle >= 0.27) { souffle = 0; cpt.etat(5, 'trou'); tous[5].trouble = 0.5; st.bell(98); appels = -1 }
            if (appels === -1 && u > 2.4) { appels = 0; six() }
          }
          return { hold: true, goal: but, text: '', view: vue }
        }
        if (etape === 'six') {
          ose = clamp(ose + (input.held || u > 13 ? dt / 4.8 : -dt / 1.4))
          tangue = max(tangue, 0.35 + 0.5 * ose)
          tous[5].trouble = 0.3
          if (u > 0.5) st.invite(st.touche(), c.tiens)
          if (ose >= 1 && !recit.parle) { voix(); return st.cine({ view: vue }) }
          return { hold: true, goal: but, text: '', view: vue }
        }
        if (etape === 'tend') {
          if (!tendu) { if (u > 0.3) st.invite(st.touche(), c.tends); if ((input.pressed && u > 0.3) || u > 4) tends() }
          return { hold: true, goal: but, text: '', view: vue }
        }
        if (etape === 'casse') {
          const e = flotte.find((x) => x.pieu)
          if (!casse && (!e || e.x > PIEU.x - 2.6)) rompt()
          if (casse) { casse = min(1, casse + dt * 1.5); poteau.penche(casse, time, 1) }
          if (casse >= 1 && u > 1.2) { etape = 'tire'; u = 0; souffle = 0 }
          return { hold: true, goal: but, text: '', view: vue }
        }
        if (etape === 'tire') {
          if (souffle > 0.3) { cpt.etat(rang, 'suit'); st.invite(st.touche(), mots[rang]) }
          if (input.pressed) { const r = rang; tire(); cpt.etat(r, 'la') }
          return { hold: true, goal: but, text: '', view: vue }
        }
        if (etape === 'berge') { if (u > 0.22) berge(); return etape === 'film' ? st.cine({ view: vue }) : { hold: true, goal: but, text: '', view: vue } }
        return { hold: true, goal: but, text: '', view: vue }
      },
      clear() { for (const b of tous) b.a.pose.reach = null; gens[T].pose.carry = null; for (const m of moi) m.dispose(); st.clear() },
    }
  },
}
