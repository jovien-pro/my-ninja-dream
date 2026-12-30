import { Matrix4 } from 'three'
import { V, PI, clamp, mix } from '../../../geo.js'
import { plateau } from '../outils/plateau.js'
import { lumieres } from '../outils/lumieres.js'
import { toucher } from '../outils/toucher.js'
import { conseil, places, encriers, plaques, polaire, VIDE, YORIE, FOND } from '../modeles/conseil.js'
import { nuit } from '../modeles/nuit.js'
import * as larcins from '../modeles/larcins.js'
import { poule } from '../modeles/poule.js'
import { main } from '../modeles/main.js'
import { E } from '../genin/troupe.js'
import { cris } from '../textes/chunin.js'
import { C, TANE, monde, pol, deg, angle, suite, duree, objectif } from './salle.js'

// Round two. The lamps are out. The hand sees: what the fingers brush is
// engraved for a moment, then forgotten. Twelve people feel their way around
// one table, looking for the place that belongs to nobody. There, one inkwell
// is full, and it shines as long as it is tilted. Everybody would like it.
const c = cris.tatons, Q = 'rino'
const debut = -20 * deg, bord = 4.6, haut = 0.762

// Who has sat down where, in the dark, without knowing it.
const assis = [
  { i: 5, n: 'gonta', touche: { r: 5.22, y: 0.85, a: 0 } },
  { i: 6, n: 'jubei', touche: { r: 5.52, y: 1.1, a: 0 } },
  { i: 7, n: 'poule', touche: { r: 5.32, y: 0.98, a: 0 } },
  { i: 8, n: 'nene', touche: { r: 5.2, y: 0.8, a: -2.4 } },
  { i: 9, n: 'nono', touche: { r: 5.2, y: 0.8, a: 2.4 } },
  { i: 11, n: 'takeru', touche: { r: 5.5, y: 1.3, a: 0 } },
  { i: 4, n: 'setsu' }, { i: 3, n: 'ritsu' }, { i: 2, n: Q }, { i: 1, n: 'yuzu' },
]
const noeud = (couleur) => (b, k) => {
  // A ribbon around the wrist, tied on the same side for both. That is the trouble.
  b.ring(0, 0, 0.03, 0.029, 0.027, 0.0045, couleur, 2, 18, 6)
  for (const s of [-1, 1]) b.ball(k * 0.012 + s * 0.013, 0.031, 0.03, 0.012, 0.005, 0.0085, couleur, 2, 8)
  b.ball(k * 0.012, 0.032, 0.03, 0.005, 0.005, 0.005, couleur, 2, 8)
}
// The hands that come for the light. dir: where from, in turns around the pot.
const voleurs = [
  { qui: 'takeru', dir: 0.15, o: { peau: 0xd9a07a, manche: 0xd99a34, bande: 0xd8c8a4, bord: 0x2c3f8f } },
  { qui: 'yuzu', dir: 0.62, o: { taille: 0.78, peau: 0xf4c49a, manche: 0xf3b83a, bande: 0, bord: 0x3d7d57 } },
  { qui: 'setsu', dir: -0.42, o: { peau: 0xf6d3b2, manche: 0xe9e2f3, bande: 0, bord: 0x5b4a92, gauche: true } },
  { qui: 'gonta', dir: 0.9, o: { taille: 1.32, peau: 0xdfa57c, manche: 0xdd7f3e, bande: 0, bord: 0x7a3f22, gauche: true } },
  { qui: 'ritsu', dir: -0.7, o: { peau: 0xecbf96, manche: 0x3f978f, bande: 0, bord: 0x6d5a34 } },
  { qui: 'nene', dir: 0.38, o: { taille: 0.94, peau: 0xf4c4a0, manche: 0xd96a92, bande: 0, bord: 0x7f3f66, gauche: true, signe: noeud(0xf6e7b0) } },
]

export default {
  id: 'tatons',
  name: 'Avec les mains',
  goal: 'Trouve la place qui n’est à personne. Avec les mains.',
  start(ctx) {
    const st = plateau(ctx, 'tatons', { rayon: 40, passants: false }), { run } = st, oeil = objectif()
    const salle = conseil(st.root, st.mat, { clair: { x: 0.62, y: -0.52, z: 0.3, baies: [8, 9, 10] } })
    salle.root.position.set(C.x, FOND, C.z)
    const ciel = nuit(salle.root, { r: 64, lune: [-0.32, 0.3] })
    const noms = plaques(salle.root, st.mat), lum = lumieres(st.game.light, st.root), tact = toucher(st, monde({ x: 0, z: 0 }, 0))
    let etape = 'chute', t = 0, parle = false, texte = ''

    // ------------------------------------------------------- What is on the table
    const pose = (make, phi, r, y = haut, options) => {
      const m = make(st.root, st.mat, options), w = pol(phi, r, y)
      m.position.set(w.x, w.y, w.z)
      m.rotation.y = PI - phi
      return m
    }
    const tasses = places.filter((p) => p.i >= 5).map(({ i, phi }) => { const a = phi - 0.2 / 4.92; return { i, phi: a, r: 4.92, m: pose(larcins.tasse, a, 4.92, haut, { teinte: [0x7f9a86, 0x8a7f9a, 0xa8835e, 0x6f8fa3][i % 4] }), k: 0, tombe: false } })
    const pain = pose(larcins.pain, places[5].phi, 5.24), oeuf = pose(larcins.oeuf, places[VIDE].phi, 5.24)
    oeuf.visible = false
    const encrier = salle.encrier, pot = { phi: encriers[VIDE].phi, r: 5.0, y: haut, a: 0, connu: false }
    st.root.add(encrier)
    const chaiseT = salle.chaises[YORIE]

    // ----------------------------------------------------------------- The people
    const gens = {}, hen = poule(st.root, st.mat)
    for (const q of assis) {
      const p = places[q.i]
      if (q.n === 'poule') {
        const w = pol(p.phi, 5.34, haut)
        hen.root.position.set(w.x, w.y, w.z)
        hen.root.rotation.y = PI - p.phi
        continue
      }
      const a = (gens[q.n] = st.acteur(q.n === Q ? Q : E(q.n), { ...pol(p.phi, 6.02, 0), yaw: PI - p.phi, attitude: 'tatonne' }))
      a.libre = false
      a.tenu = { ...pol(p.phi, 6.02, 0), yaw: PI - p.phi, speed: 0 }
      a.pose.k = q.n === 'jubei' ? 1.12 : 0.85
    }
    const tane = st.acteur(TANE, { ...pol(PI, 13.2, 0), yaw: 0 }).show(false)
    tane.libre = false
    const lampeTane = lum.ajoute(() => ({ x: tane.p.x, y: tane.p.y + 1.1, z: tane.p.z }), { power: 0, soft: 1.6, color: [1, 0.74, 0.42] })
    const bleu = lum.ajoute(() => { const w = pol(pot.phi, pot.r - 0.05, pot.y + 0.16); return w }, { power: 0, soft: 1.5, color: [0.3, 0.56, 1], souffle: 0.03 })

    // Once the ink burns, the faces across the table are worth seeing: two soft
    // reflections of it, in front of whoever the lens is on.
    const reflets = [0, 1].map(() => ({ x: 0, y: 0, z: 0 })), visages = reflets.map((q) => lum.ajoute(() => q, { power: 0, soft: 1.5, color: [0.62, 0.78, 1], souffle: 0.03 }))
    const eclaire = (...liste) => visages.forEach((l, i) => { const q = liste[i]; l.power = q ? q[1] : 0; if (q) Object.assign(reflets[i], q[0]) })

    // --------------------------------------------------------------------- A hand
    const moi = main(st.root, st.mat, { bras: 1.5 }), h = { phi: debut, r: bord, y: haut }, corps = { phi: debut }, tip = V(), avant = V(0, -99, 0)
    const bosses = [
      ...tasses.map((q) => ({ ref: q, rayon: 0.07, h: 0.06 })),
      ...encriers.filter((q) => q.i >= 4 && q.i !== VIDE).map((q) => ({ ref: q, rayon: 0.085, h: 0.085 })),
      { ref: { phi: places[5].phi, r: 5.24 }, rayon: 0.14, h: 0.08 },
    ]
    const loin = (p, q) => Math.hypot(angle(p.phi, q.phi) * (p.r + q.r) * 0.5, p.r - q.r)
    const surface = () => {
      let y = haut
      for (const b of bosses) if (!b.ref.tombe) { const d = loin(h, b.ref); if (d < b.rayon) y = Math.max(y, haut + b.h * Math.min(1, (1 - d / b.rayon) * 2.4)) }
      return y
    }
    for (const o of [salle.meuble, ...salle.chaises, encrier, noms, pain, hen.root, moi.root, ...tasses.map((q) => q.m)]) tact.montre(o)
    for (const a of Object.values(gens)) if (a.body?.root) tact.montre(a.body.root)
    let trace = 0, visite = null
    const vus = new Set(run.tatons || []), lues = { n: 0, i: -1 }
    function place(dt, time) {
      // The shoulder stays with the body; the hand leads.
      const e = pol(corps.phi + 0.085, 3.98, 1.12), w = pol(h.phi, h.r, h.y), dx = w.x - e.x, dy = w.y - e.y, dz = w.z - e.z, d = Math.hypot(dx, dz)
      const yaw = Math.atan2(-dx, -dz), pente = clamp(Math.atan2(dy, d) * 0.55, -0.42, 0.3), q = 0.165
      moi.root.rotation.set(pente, yaw, etape === 'verse' ? -pot.a * 0.8 : 0, 'YXZ')
      moi.root.position.set(w.x - (dx / d) * q * Math.cos(pente), w.y - Math.sin(pente) * q + 0.021, w.z - (dz / d) * q * Math.cos(pente))
      moi.update(dt, time)
      moi.bout(tip)
      if ((trace -= dt) <= 0) {
        const pas = tip.distanceTo(avant)
        if (pas > 0.035 || trace < -0.34) {
          tact.doigt(tip, pas > 0.035 ? 0.31 : 0.24, pas > 0.035 ? 1 : 0.75)
          avant.copy(tip)
          trace = 0.105
        } else trace = 0
      }
    }

    // ------------------------------------------------------------- Meeting people
    function rencontre(q) {
      vus.add(q.n)
      run.tatons = [...vus]
      run.touches = (run.touches || 0) + 1
      const p = places[q.i], lignes = c[q.n]
      visite = { t: 0, q, phi: p.phi + q.touche.a * deg, libre: duree(lignes[0][1]) + 0.5, retour: { phi: h.phi, r: h.r } }
      moi.pose(q.n === 'jubei' ? 'pointe' : 'tate')
      parle = true
      st.after(0.55, () => suite(st, lignes, () => (parle = false)))
      const a = gens[q.n]
      st.after(0.6, () => { a?.mood(q.n === 'jubei' ? 'calme' : 'doute'); if (a) a.pose.k = 0.7; st.bell(q.n === 'poule' ? 880 : 247) })
    }
    function visiter(dt) {
      visite.t += dt
      const { q } = visite, k = clamp(visite.t / 0.5), s = k * k * (3 - 2 * k), out = clamp((visite.t - visite.libre) / 0.45)
      const r = q.touche.r + 0.035 * Math.sin(visite.t * 4.1), phi = visite.phi + (0.05 * Math.sin(visite.t * 2.6)) / 5, y = q.touche.y + 0.045 * Math.cos(visite.t * 3.3)
      h.phi = mix(mix(visite.retour.phi, phi, s), visite.phi, out)
      h.r = mix(mix(visite.retour.r, r, s), 4.78, out)
      h.y = mix(mix(surface(), y, s), surface(), out)
      if (out >= 1) { visite = null; moi.pose('tate') }
    }

    // --------------------------------------------------------------- Looking for it
    let pres = 0, cherche = 0, onde = 9, cloc = null, casse = 0, glisse = 0
    const proche = () => {
      let best = null, d0 = 0.13
      if (pot.connu) { const d = loin(h, pot); if (d < 0.17) return { vrai: true, ...pot } }
      for (const q of encriers) if (q.i >= 4 && q.i !== VIDE) { const d = loin(h, q); if (d < d0) { d0 = d; best = q } }
      return best
    }
    function tatonner(dt, input) {
      const { x = 0, y = 0 } = input
      cherche += dt
      onde += dt
      if (visite) return visiter(dt)
      if (cloc) {
        // Tilted by the ear: nothing in it.
        cloc.t += dt
        h.y = haut + 0.085 + 0.05 * Math.sin(clamp(cloc.t / 0.8) * PI)
        if (cloc.t > 0.35 && !cloc.dit) { cloc.dit = true; st.bell(196); st.after(0.1, () => st.bell(165)); st.dire('hero', c.sec, { every: 0, urgent: true }) }
        if (cloc.t > 0.8) { cloc = null; moi.pose('tate') }
        return
      }
      // While somebody whispers the hand goes slower, and never passes the next one.
      const v = 0.8 * (onde < 0.5 ? 0.25 : parle ? 0.55 : 1)
      const mur = Math.min(...assis.filter((q) => q.touche && !vus.has(q.n) && q.i < VIDE).map((q) => places[q.i].phi), pot.connu && !parle ? 9 : places[VIDE].phi + 0.03, places[YORIE].phi + 0.1)
      h.phi = clamp(h.phi + (x * v * dt) / Math.max(h.r, 4), debut - 0.16, Math.max(h.phi - 1e-4, mur))
      // The edge of the table leads the hand: any push ends up following it.
      h.r = clamp(h.r + (y || (Math.abs(x) > 0.3 ? (4.66 - h.r) * 0.35 : 0)) * v * dt, 4.52, 5.42)
      h.y += (surface() - h.y) * (1 - Math.exp(-dt * 16))
      const vite = Math.hypot(x, y)
      for (const q of tasses) if (!q.tombe && vite > 0.85 && loin(h, q) < 0.058) {
        q.tombe = true
        q.dphi = ((x || 0.4) * 0.16) / 4.9
        q.dr = (y || 0.1) * 0.1
        casse++
        run.tasses = (run.tasses || 0) + 1
        st.bell(1480)
        st.after(0.16, () => st.bell(1318))
        st.after(0.3, () => st.bell(1568))
        if (casse % 3 === 0) return cacher()
        st.dire(casse % 3 === 1 ? 'examen.voix' : Q, c.tasse, { every: 0, urgent: true })
      }
      // Names, in brass. One place has none.
      for (const p of places) if (p.i >= 5 && p.i !== VIDE && lues.i !== p.i && Math.abs(angle(h.phi, p.phi)) * 4.6 < 0.09 && h.r < 4.76) {
        lues.i = p.i
        st.bell(988)
        if (!parle && lues.n < 3) st.say('hero', c.plaque[lues.n++], {})
      }
      for (const q of assis) if (q.touche && !vus.has(q.n) && !parle && Math.abs(angle(h.phi, places[q.i].phi)) * 4.8 < 0.12) return rencontre(q)
      if (!pot.connu && Math.abs(angle(h.phi, places[VIDE].phi)) * 4.8 < 0.3 && !parle && (pres += dt) > 0.35) {
        pot.connu = parle = true
        tact.paume(tip, 0.8)
        suite(st, c.vide, () => (parle = false))
      }
      if (input.pressed) {
        const q = proche()
        if (q?.vrai) return prend()
        if (q) { cloc = { t: 0 }; moi.pose('prise'); run.secs = (run.secs || 0) + 1; return }
        if (onde > 0.6) {
          onde = 0
          moi.pose('paume')
          tact.paume(tip)
          st.bell(131)
          st.after(0.55, () => moi.pose('tate'))
        }
      }
      // Lost: somebody takes the hand and puts it down a little further.
      if (cherche > 26 && !pot.connu) { cherche = 12; h.phi += 0.1; st.dire(Q, [c.apprend[1], c.paume[1]], { every: 0 }) }
    }

    // ------------------------------------------------------------------- The light
    let lu = 0, mains = [], reste = 0.9, tour = 0, plein = 0, premiere = true, g = 0, perdu = 0
    function prend() {
      etape = 'verse'
      moi.pose('prise')
      st.bell(294)
      oeil.coupe()
      reste = 0.9
      if (premiere) { premiere = false; parle = true; suite(st, c.lourd, () => (parle = false)) }
    }
    function verse(dt, input) {
      const force = clamp(Math.hypot(input.x || 0, input.y || 0)), but = force * 1.02
      pot.a += clamp(but - pot.a, -4.2 * dt, 1.5 * dt)
      pot.y += (haut + 0.3 - pot.y) * (1 - Math.exp(-dt * 6))
      pot.r += (4.72 - pot.r) * (1 - Math.exp(-dt * 6))
      const etait = g
      g = clamp((pot.a - 0.12) / 0.8)
      if (g > 0.15 && etait <= 0.15) { st.bell(523); st.after(0.12, () => st.bell(784)) }
      const plus = lu >= 1
      if (!plus) lu = Math.min(1, lu + (dt * g) / 5.6)
      if (lu > 0.1 && !run.papier) { run.papier = true; st.say(...c.dessous, { urgent: true }) }
      if (plus) {
        if (!run.fini) { run.fini = true; for (const q of mains) q.part = true; st.say(...c.encore, { urgent: true }) }
        plein = g > 0.9 ? plein + dt : Math.max(0, plein - dt)
        if (plein > 1.5 && !mains.length) return revele()
      } else if ((reste -= dt * (0.25 + g)) < 0 && mains.length < (lu > 0.45 ? 2 : 1)) {
        const w = voleurs[tour++ % voleurs.length], m = main(st.root, st.mat, { bras: 1.7, ...w.o })
        m.pose('griffe')
        mains.push({ ...w, m, d: 1, t: 0 })
        reste = 0.8
        if (tour === 1 || tour === 3) st.say(...c.lueur[(tour - 1) % c.lueur.length], {})
      }
      const w = pol(pot.phi, pot.r, pot.y + 0.05), facile = perdu > 1 ? 0.6 : 1
      for (const q of [...mains]) {
        q.t += dt
        if (q.part) q.d += dt * 1.5
        else if (g > 0.3) q.d -= (dt * (0.35 + 0.65 * g) * facile) / 1.55
        else if (q.d < 0.5) {
          // The light has gone: the hand closes, on something else.
          q.part = true
          q.m.pose('prise')
          st.bell(175)
          run.rates = (run.rates || 0) + 1
          const l = c.rate.find(([who]) => who === E(q.qui))
          st.after(0.25, () => st.say(...l, { urgent: true }))
        } else q.d = Math.min(1, q.d + dt * 0.5)
        const a = -pot.phi + q.dir * PI, far = 0.2 + 0.85 * q.d, sw = 0.05 * Math.sin(q.t * 2.2 + q.dir * 9) * q.d, dx = Math.sin(a + sw), dz = -Math.cos(a + sw)
        // dir 0 comes from across the table, 1 from behind the player's arm.
        const px = Math.sin(pot.phi + q.dir * PI * 0.62 + sw), pz = -Math.cos(pot.phi + q.dir * PI * 0.62 + sw)
        void dx; void dz
        q.m.root.position.set(w.x + px * far, w.y - 0.02 + 0.09 * q.d + 0.012 * Math.sin(q.t * 3.1), w.z + pz * far)
        q.m.root.rotation.set(-0.12, Math.atan2(px, pz), 0.25 * Math.sin(q.t * 1.3), 'YXZ')
        q.m.update(dt, t + q.dir * 5)
        if (q.d > 1.25) { q.m.dispose(); mains.splice(mains.indexOf(q), 1) } else if (q.d <= 0.02) return vole(q)
      }
    }
    function vole() {
      perdu++
      run.voles = (run.voles || 0) + 1
      for (const q of mains) { q.part = true; q.m.dispose() }
      mains = []
      g = 0
      pot.a = 0
      st.bell(147)
      const cote = pot.phi > places[VIDE].phi ? -1 : 1
      glisse = 1
      pot.de = { phi: pot.phi, r: pot.r }
      pot.vers = { phi: pot.phi + cote * 0.105, r: 4.86 }
      etape = 'cherche'
      moi.pose('tate')
      oeil.coupe()
      parle = true
      suite(st, c.glisse, () => (parle = false))
    }
    const encrierVu = (dt) => {
      if (glisse > 0) {
        glisse = Math.max(0, glisse - dt * 1.7)
        const k = 1 - glisse
        pot.phi = mix(pot.de.phi, pot.vers.phi, k)
        pot.r = mix(pot.de.r, pot.vers.r, k)
        pot.y = haut + 0.3 * glisse * glisse
      } else if (etape === 'cherche') pot.y += (haut - pot.y) * (1 - Math.exp(-dt * 9))
      const w = pol(pot.phi, pot.r, pot.y)
      encrier.position.set(w.x, w.y, w.z)
      encrier.rotation.set(0, PI - pot.phi, pot.a, 'YXZ')
      bleu.power = 11 * g
      tact.lueur({ x: w.x, y: w.y + 0.04, z: w.z }, 0.96 * Math.min(1, g * 1.6), 0.1 + 0.3 * g + 0.22 * lu * g)
    }

    // ----------------------------------------------------------------- Under it all
    let cache = null
    function cacher() {
      etape = 'cache'
      cache = { t: 0 }
      run.cache = (run.cache || 0) + 1
      visite = null
      moi.root.visible = false
      st.say(...c.chut, { urgent: true })
      st.bell(110)
      tact.noirci(1)
      const p = [['takeru', 0.2, 4.62, 'recroqueville'], ['jubei', -0.24, 4.9, 'recroqueville']]
      for (const [n, a, r, pose_] of p) { gens[n].tenu = { ...pol(places[9].phi + a, r + 0.3, 0), yaw: -places[9].phi, speed: 0 }; gens[n].pose_(pose_).mood('peur') }
      const w = pol(places[9].phi + 0.02, 4.72, 0)
      hen.root.position.set(w.x, w.y, w.z)
      hen.root.rotation.y = -places[9].phi
      tane.show(true).put({ ...pol(PI, 12.6, 0), yaw: 0 })
      oeil.coupe()
    }
    function dessous(dt) {
      cache.t += dt
      const u = cache.t
      if (u > 1.5 && !cache.a) { cache.a = true; st.say(...c.tane[0], { urgent: true }); st.bell(138); tact.noir(0.1, 1.4) }
      if (u > 3.4 && !cache.b) { cache.b = true; st.say(...c.dessousTable[casse % 2], { urgent: true }) }
      if (u > 6.2 && !cache.d) { cache.d = true; st.say(...c.tane[1], { urgent: true }) }
      salle.porte(clamp((u - 0.9) * 1.4) * clamp((9.4 - u) * 1.4))
      lampeTane.power = 9 * clamp((u - 1.2) * 1.2) * clamp((9 - u) * 1.1)
      // Her slippers cross the picture, stop, and go away.
      const k = u < 4.6 ? clamp((u - 1.4) / 3.2) : 1 - clamp((u - 6.8) / 2.2), a = pol(PI, 12.6, 0), b = pol(PI * 0.93, 6.4, 0), va = u < 4.6 && k > 0 && k < 1 ? 2 : u > 6.8 && k > 0 ? 2.4 : 0
      tane.tenu = { x: mix(a.x, b.x, k), y: FOND, z: mix(a.z, b.z, k), yaw: u < 6.6 ? 0.4 : PI, speed: va }
      if (u > 8.6) tact.noir(1, 2)
      if (u < 9.7) return
      cache = null
      tane.show(false).tenu = null
      lampeTane.power = 0
      for (const n of ['takeru', 'jubei']) { const p = places[assis.find((q) => q.n === n).i]; gens[n].tenu = { ...pol(p.phi, 6.02, 0), yaw: PI - p.phi, speed: 0 }; gens[n].pose_('tatonne', { k: 0.9 }).mood('calme') }
      const p7 = pol(places[7].phi, 5.34, haut)
      hen.root.position.set(p7.x, p7.y, p7.z)
      hen.root.rotation.y = PI - places[7].phi
      moi.root.visible = true
      etape = 'cherche'
      oeil.coupe()
    }

    // ---------------------------------------------------------------- Twelve of them
    let grand = 0, large = 0, eteint = 0, entendu = 0
    function revele() {
      etape = 'douze'
      for (const q of mains) q.m.dispose()
      mains = []
      moi.root.visible = false
      oeuf.visible = true
      for (const q of assis) if (gens[q.n]) gens[q.n].pose_('siege').mood({ gonta: 'peur', setsu: 'doute', takeru: 'joie', yuzu: 'calme', [Q]: 'doute' }[q.n] || 'calme')
      st.bell(392)
      st.after(0.3, () => st.bell(523))
      st.after(0.6, () => st.bell(784))
      Object.assign(ronde, { phi: places[YORIE].phi + 0.06, vu: places[YORIE].phi + 0.06, v: 0, seul: 0, n: 0, fin: false, qui: null, u: 0 })
      comptes.clear()
      moi.root.visible = true
      moi.pose('prise')
      oeil.coupe()
    }
    // The light goes around: whoever it touches is one more. One note each, always
    // higher, up to eleven. The twelfth is the one who counts.
    const ronde = {}, comptes = new Set(), table = [...assis.map((q) => q.i), VIDE]
    const parI = Object.fromEntries(assis.map((q) => [q.i, q.n])), gamme = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24]
    const vise = () => (ronde.qui !== null ? ronde.qui : table.filter((i) => !comptes.has(i)).sort((x, y) => Math.abs(angle(places[x].phi, ronde.phi)) - Math.abs(angle(places[y].phi, ronde.phi)))[0])
    function compter(dt, input) {
      const r = ronde, but = vise()
      let x = input.x || 0
      r.u += dt
      r.seul = Math.abs(x) > 0.2 ? 0 : r.seul + dt
      const da = but === undefined ? 0 : places[but].phi - r.phi, loin = Math.abs(da) > 0.16
      if (r.seul > (r.fin ? 1.6 : 4) && loin) x = 0.4 * Math.sign(da)
      r.v += (x * 1.1 - r.v) * (1 - Math.exp(-dt * 7))
      r.phi = clamp(r.phi + r.v * dt, places[1].phi - 0.1, places[YORIE].phi + 0.1)
      r.vu += (r.phi - r.vu) * (1 - Math.exp(-dt * 11))
      if (loin) st.invite(da > 0 ? '▶' : '◀', c.gestes[r.fin ? 'tourne' : 'compte'], Math.sign(input.x || 0) === Math.sign(da))
      if (r.u > 0.5) for (const i of table) if (!comptes.has(i) && Math.abs(places[i].phi - r.phi) < 0.15) {
        comptes.add(i)
        st.bell(262 * 2 ** (gamme[r.n++] / 12))
        const g_ = gens[parI[i]]
        g_?.mood({ gonta: 'joie', setsu: 'calme', takeru: 'ruse', yuzu: 'joie', [Q]: 'ruse' }[parI[i]] || 'joie')
        g_?.gesture('salue')
        if (i === VIDE) st.say(...c.douze[2], { urgent: true })
      }
      if (!r.fin && r.n >= table.length) {
        r.fin = true
        const [a, b, , d] = c.douze, dire = (l, i) => { r.qui = i; r.seul = 0; st.say(...l, { urgent: true }) }
        st.after(0.5, () => dire(a, 1))
        st.after(0.9 + duree(a[1]), () => { dire(b, 6); st.bell(262 * 2 ** (26 / 12)) })
        st.after(1.6 + duree(a[1]) + duree(b[1]), () => dire(d, 4))
        st.after(2.1 + duree(a[1]) + duree(b[1]) + duree(d[1]), () => { etape = 'souffle'; grand = 0; moi.root.visible = false; oeil.coupe() })
      }
    }
    const regardM = new Matrix4()
    function porte(dt, time) {
      // The pot in front of one, in the right hand, at arm's length.
      const r = ronde, o = pol(r.vu + 0.088 + 0.012 * r.v, 3.42, 1.29 + 0.008 * Math.sin(time * 1.7)), e = pol(r.vu + 0.2, 3.02, 0.98), q = V(o.x, o.y + 0.035, o.z)
      encrier.position.set(o.x, o.y, o.z)
      encrier.rotation.set(0.12, -r.vu, 0.1 * r.v, 'YXZ')
      Object.assign(pot, { phi: r.vu + 0.05, r: 4.7, y: 1.2 })
      moi.root.quaternion.setFromRotationMatrix(regardM.lookAt(V(e.x, e.y, e.z), q, V(Math.cos(r.vu), 0.5, Math.sin(r.vu))))
      moi.root.position.copy(q).sub(V(0, -0.03, -0.11).applyQuaternion(moi.root.quaternion))
      moi.update(dt, time)
      const k = 0.2, f = grand * 5
      eclaire([pol(r.phi - k, 4.55, 1.75), f], [pol(r.phi + k, 4.55, 1.75), f])
      return o
    }

    if (run.pot) { h.phi = corps.phi = places[9].phi; pot.connu = true; for (const q of assis) vus.add(q.n) }
    st.after(1.3, () => suite(st, c.chute, () => { etape = 'cherche'; suite(st, [c.apprend], () => st.after(4, () => !vus.size && st.say(...c.paume, {}))) }))
    st.etat = () => ({ etape, phi: +(h.phi / deg).toFixed(0), r: +h.r.toFixed(2), vus: vus.size, connu: pot.connu, lu: +lu.toFixed(2), g: +g.toFixed(2), mains: mains.map((q) => +q.d.toFixed(2)), casse, voles: run.voles || 0, ...(etape === 'douze' && { compte: ronde.n, vers: Math.round(ronde.phi / deg) }) })
    st.aide = () => {
      if (st.filming) return {}
      if (etape === 'verse') {
        const danger = mains.some((q) => !q.part && q.d < 0.34)
        return { hold: true, x: danger ? 0 : 1, y: 0 }
      }
      if (etape === 'douze') { const i = vise(), d = i === undefined ? 0 : places[i].phi - ronde.phi; return { hold: true, x: Math.abs(d) > 0.08 ? Math.sign(d) : 0 } }
      if (etape === 'souffle') return { hold: true, act: grand > 3.4 }
      if (etape !== 'cherche' || visite) return { hold: true }
      if (pot.connu && !glisse) {
        const dx = angle(pot.phi, h.phi) * h.r, dy = pot.r - h.r
        if (Math.hypot(dx, dy) < 0.12) return { act: true }
        return { x: clamp(dx * 5, -1, 1), y: clamp(dy * 5, -0.8, 0.8) }
      }
      return { x: 1, y: clamp((4.6 - h.r) * 6, -1, 1) }
    }

    // Hands off for a while: somebody's sleeve pulls the player along, gently.
    let inerte = 0, debout = false
    const sol = ctx.solids?.([{ x: C.x, z: C.z, w: 12, d: 12, h: FOND, a: 0 }])
    const mene = (dt, input) => {
      if (input.pressed || input.held || Math.hypot(input.x || 0, input.y || 0) > 0.2) inerte = 0
      else if (!parle && !visite && !cloc) inerte += dt
      if (inerte < 10 || (etape !== 'cherche' && etape !== 'verse')) return input
      const a = st.aide(), k = etape === 'verse' ? 1 : 0.55
      return { ...input, x: (a.x || 0) * k, y: (a.y || 0) * k, pressed: !!a.act }
    }

    return {
      update(dt, time, brut) {
        const film = st.update(dt, time, brut), input = mene(dt, brut)
        t += dt
        lum.update(dt, time)
        hen.pose(time, dt, 0, etape === 'souffle' ? 'vole' : 'assise')
        for (const q of tasses) if (q.tombe && q.k < 1) {
          q.k = Math.min(1, q.k + dt * 2.6)
          const w = pol(q.phi + q.dphi * q.k, q.r + q.dr * q.k, haut + 0.034 * q.k)
          q.m.position.set(w.x, w.y, w.z)
          q.m.rotation.set(0, PI - q.phi + 2 * q.k, 1.52 * q.k, 'YXZ')
        }
        // The player's own body stands behind the lens; once there is light, it is
        // hidden exactly where the lens is, so that the faces stay sharp.
        st.masque(etape === 'verse' || etape === 'douze')
        const o = etape === 'douze' ? pol(ronde.vu, 2.8, 0) : pol(corps.phi, etape === 'verse' ? 3.86 : 3.1, 0)
        // In the wide view at the end they stand on their own feet, on a real floor.
        if (etape !== 'chute' && !debout) st.place(o.x, o.z, etape === 'douze' ? -ronde.phi : -corps.phi, o.y)
        debout = etape === 'souffle'
        if (etape === 'cherche') tatonner(dt, input)
        else if (etape === 'verse') { verse(dt, input); h.phi = pot.phi - 0.004; h.r = pot.r + 0.03; h.y = pot.y + 0.075 } else if (etape === 'cache') dessous(dt)
        corps.phi += clamp(angle(h.phi, corps.phi), -9, 9) * (1 - Math.exp(-dt * 3.2))
        if (etape === 'douze') {
          grand = Math.min(1, grand + dt / 1.6)
          compter(dt, input)
          const w = porte(dt, time)
          bleu.power = 6 + 4 * grand
          bleu.soft = 1.5
          // A ray at first; every face it has met leaves it a little wider.
          tact.lueur(pol(ronde.vu + 0.036, 4.2, 1.2), 0.97, 0.36 + 0.1 * grand + 0.02 * ronde.n + (large += ((ronde.fin ? 0.35 : 0) - large) * (1 - Math.exp(-dt * 1.4))))
        } else encrierVu(dt)
        if (etape !== 'douze') place(dt, time)
        if (film) { tact.suit(film.view.from); return st.cine(film) }
        if (etape === 'douze') {
          const view = oeil.vers(dt, pol(ronde.vu, 2.8, 1.5), pol(ronde.vu, 5.9, 0.88), 44, 40)
          tact.suit(view.from)
          return { hold: true, view, text: '', goal: c.buts[ronde.fin ? 'douze' : 'compte'], ...(!ronde.fin && { meter: ronde.n / table.length }) }
        }
        if (etape === 'souffle') {
          // The whole table, blue, once. Then somebody blows her nose downstairs.
          grand += dt
          if (!eteint) {
            const w = pol(places[VIDE].phi, 4.75, haut)
            encrier.position.set(w.x, w.y, w.z)
            encrier.rotation.set(0, PI - places[VIDE].phi, 0, 'YXZ')
            Object.assign(pot, { phi: places[VIDE].phi, r: 4.6, y: 1.12 })
            bleu.power = 26
            bleu.soft = 4
            tact.lueur(w, 0.97, 3.8)
            eclaire([pol(places[9].phi, 4.7, 1.9), 13], [pol(places[3].phi, 4.7, 1.9), 13])
            if (grand > 2.2 && !entendu) { entendu = 1; st.say(...c.souffle, { urgent: true }); st.bell(138) }
            if (grand > 3 && entendu === 1) { entendu = 2; st.say(...c.cours, { urgent: true }) }
            if (entendu === 2) {
              st.invite(st.touche(), c.gestes.souffle)
              if (input.pressed || grand > 6.5) { eteint = grand; run.souffle = true; eclaire(); tact.noirci(0); tact.lueur({ x: 0, y: 0, z: 0 }, 0, 0.1); tact.noir(1, 5); bleu.power = 0; g = 0; for (let i = 0; i < 9; i++) st.after(0.4 + i * 0.13, () => st.bell(i % 2 ? 98 : 87)) }
            }
          }
          const view = oeil.vers(dt, pol(places[YORIE].phi + 0.62, 8.4 - 0.12 * Math.min(4, grand), 4.1 + 0.14 * Math.min(4, grand)), pol(-40 * deg, 1.4, 0.5), 60)
          tact.suit(view.from)
          if (eteint && grand > eteint + 1.9) { run.butin = ['chaise', 'assiette', 'encrier']; return { done: true } }
          return { hold: true, view, text: '', goal: c.buts.douze }
        }
        let view
        if (etape === 'cache') view = oeil.vers(dt, pol(places[9].phi + 0.03, 3.62, 0.42), pol(places[9].phi + 0.2, 6.4, 0.5), 58)
        else if (etape === 'verse') view = oeil.vers(dt, pol(corps.phi - 0.02, 3.86, 1.44), pol(pot.phi, pot.r + 0.25, 1.0), 46)
        else { const m = corps.phi + angle(h.phi, corps.phi) * 0.7; view = oeil.vers(dt, pol(corps.phi - 0.015, 4.0, 1.36), pol(m, clamp(h.r + 0.1, 4.75, 5.3), 0.84 + (h.y - haut) * 0.6), 50, 6) }
        tact.suit(view.from)
        const q = etape === 'cherche' && !visite && !cloc && proche()
        texte = etape === 'verse' ? (lu >= 1 ? 'Penche-le jusqu’au bout.' : mains.some((k) => !k.part && k.d < 0.6) ? 'Une main. Redresse-le.' : 'Pousse : pencher l’encrier. Relâche : le noir.') : etape === 'cherche' && !visite && !cloc ? (q ? st.touche() + ' : pencher l’encrier' : st.touche() + ' : poser la paume') : ''
        return { hold: true, view, text: texte, ...(etape === 'verse' && lu < 1 && { meter: lu }) }
      },
      clear() {
        sol?.()
        for (const q of mains) q.m.dispose()
        moi.dispose()
        hen.dispose()
        lum.clear()
        encrier.traverse((o) => o.geometry?.dispose())
        ciel.dispose()
        salle.dispose()
        void chaiseT
        st.clear()
      },
    }
  },
}
