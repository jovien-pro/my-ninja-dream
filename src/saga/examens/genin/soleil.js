import { clamp } from '../../../geo.js'
import { plateau, ecart, nomDe } from '../outils/plateau.js'
import { craie } from '../modeles/route.js'
import { poule } from '../modeles/poule.js'
import { miche, cri } from '../modeles/decor.js'
import { tenue } from '../modeles/tenue.js'
import { E, noms, allure } from './troupe.js'
import { cris } from '../textes/genin.js'

// Round three. A children's game, played by a man who once let somebody through.
// He sees slowly and hears well: walking is slow, running is loud. Whoever stands
// behind something wide is not seen. Then he comes and walks among the statues.
const c = cris.soleil
const lignes = [84, 95, 106, 115.5], garde = { x: 0, z: 124.4 }
const portee = 1.7
// How he counts, turn after turn: seconds per word, words, and what he admits after.
const comptes = [
  { mots: ['Un', 'deux', 'trois', 'Genjirô.'], b: 0.72 },
  { mots: ['Un', 'deux', 'trois', 'Genjirô.'], b: 0.52 },
  { mots: ['Un, deux', 'trois-Genjirô.'], b: 0.62, aveu: c.triche[0].split('. ').slice(1).join('. ') },
  { mots: ['Un', 'deux', 'deux et demi', 'deux trois quarts', 'trois', 'Genjirô.'], b: 0.56 },
  { mots: ['Un', 'Trois.'], b: 0.66, aveu: 'Je me suis trompé. Pas toi ?' },
]
const voies = { takeru: -1.4, setsu: 2.8, yuzu: -3, gonta: 1, jubei: -2.2, nene: -3.7, ritsu: 3.5 }
const poses = { takeru: ['statue0', 'statue1', 'statue4'], setsu: ['statue3'], yuzu: ['compte', 'statue2'], gonta: ['tient', 'statue3'], jubei: ['equilibre', 'statue4'], nene: ['statue1', 'statue2'], ritsu: ['statue3', 'statue1'] }

export default {
  id: 'soleil',
  name: 'Un, deux, trois, Genjirô',
  goal: 'Touche l’épaule de Genjirô sans qu’il te voie bouger.',
  start(ctx) {
    const st = plateau(ctx, 'soleil', { rayon: 60, passants: false, vide: { x: [-12, 12], z: [78, 136] }, garde: ['kaede', 'rino'] }), { run } = st
    let etape = run.jeu ? 'attente' : 'accueil', t = 0, tour = +run.tour || 0, mot = -1, soupcon = 0, bruit = 0, pris = null, retenue = 4, duree = 2, alerte = false, souffle = 1, chemin = null, ronde = !!run.ronde, essais = 0, fini = false, fautes = 0, rondes = 0, surpris = false, assez = false
    let repere = run.repere || 0
    const sol = (x, z) => st.floor(x, z, 0.6)
    for (const z of lignes) craie(st.root, st.mat, { z, x0: z > 95.5 ? -5.4 : -4, x1: 4, y: sol })
    const place = () => ({ x: 0.2, z: lignes[repere] - 1.2 })
    // In the middle of the road, with the man in sight at the end of it.
    const devant = () => { const h = st.hero(); st.place(Math.abs(h.x) > 2 ? 0.2 : h.x, h.z, Math.PI, h.y) }
    const g = st.acteur(E('genjiro'), { ...garde, yaw: Math.PI })
    g.libre = false
    const isao = st.acteur(E('isao'), { x: 5.4, z: 111.6, yaw: Math.PI / 2, attitude: 'bras' })
    const hen = poule(st.root, st.mat), h2 = { x: 3, z: 83, yaw: Math.PI, vite: 0 }
    const gens = noms.map((n, i) => {
      const z = Math.min(lignes[repere] - 1.1 - (i % 2) * 0.7, 105)
      const a = st.acteur(E(n), { x: voies[n], z, yaw: Math.PI })
      a.mood(allure[n].humeur)
      a.libre = false
      return { n, a, z, but: z, craie: z, delai: 0, vu: false, pas: { takeru: 6.4, setsu: 2.6, yuzu: 4, gonta: 3, jubei: 3.2, nene: 4.4, ritsu: 3 }[n], pose: null }
    })
    const de = (n) => gens.find((q) => q.n === n)
    // The other half of Nene waits behind the last house.
    const nono = st.acteur(E('nono'), { x: 6, z: 95.6, yaw: Math.PI / 2 })
    nono.libre = false
    nono.show(false)
    const ordre = ['takeru', 'gonta', 'ritsu', 'nene', 'yuzu', 'jubei', 'setsu'].slice(run.vusAutres || 0)
    const cible = () => (etape === 'finale' ? 0 : 7)
    const cercle = st.cercle({ ...garde, y: sol(garde.x, garde.z) + 0.04 }, portee, 0xffd27a)
    cercle.root.visible = false
    // The count stands above the gate, so that it is read from the first line.
    const mots = st.add(cri(st.root, { x: 0, y: 4.5, z: garde.z - 0.6, h: 2.1 }))

    // ------------------------------------------------------------- His eyes
    function couvert(p, h) {
      const dx = h.x - p.x, dz = h.z - p.z, d = Math.hypot(dx, dz)
      if (d < 2) return null
      for (const q of gens) {
        const w = { gonta: 0.86, nene: 0.5 }[q.n] ?? 0.42, k = ((q.a.p.x - p.x) * dx + (q.a.p.z - p.z) * dz) / (d * d)
        if (k > 0.05 && k < 1 - 0.5 / d && Math.abs((q.a.p.x - p.x) * dz - (q.a.p.z - p.z) * dx) / d < w) return q.n
      }
      for (let i = 1; i < 10; i++) if (st.floor(p.x + (dx * i) / 10, p.z + (dz * i) / 10, 1.5) > 1.4) return 'mur'
      return null
    }
    function vu(phrases) {
      if (pris) return
      run.vus = (run.vus || 0) + 1
      fautes++
      pris = { t: 0 }
      surpris = true
      if (fautes >= 8) assez = true
      soupcon = 0
      bruit = 0
      const h = st.hero()
      g.face(h)
      g.gesture('montre')
      st.dire(E('genjiro'), phrases, { every: 0.5, urgent: true })
      st.burst({ x: h.x, y: h.y + 1.3, z: h.z })
      for (const f of [233, 175]) st.bell(f)
    }
    function retour() {
      const p = place()
      pris = null
      st.place(p.x, p.z, Math.PI)
      st.poussiere.spray({ ...p, y: 0.1 }, { count: 20, color: 0xf4f0e2, power: 1.2, speed: 2, up: 1.4, size: 0.07, life: 0.7 })
      if (etape === 'ronde') finRonde()
      else if (etape !== 'finale') compte()
      else { alerte = false; t = 0; g.face({ x: 0, z: 140 }) }
    }
    // ------------------------------------------------------------ His voice
    let partition = null
    function compte() {
      etape = 'compte'
      t = 0
      mot = -1
      alerte = false
      soupcon = 0
      const s = tour < comptes.length ? comptes[tour] : { ...comptes[st.luck.int?.(0, 1) ?? Math.floor(Math.random() * 2)], b: 0.48 + 0.3 * Math.random() }
      // After many faults, he counts for the smallest.
      partition = { ...s, b: s.b + Math.min(0.5, fautes * 0.07) }
      tour++
      run.tour = tour
      g.face({ x: 0, z: 140 })
      g.pose_(null)
      gens.forEach((q) => {
        const libre = q.n === 'takeru' ? 9 : 7
        q.delai = 0.12 + 0.5 * Math.random()
        q.but = Math.min(118.4 - (Math.abs(voies[q.n]) % 1.7), q.z + q.pas * partition.b * partition.mots.length * (0.62 + 0.3 * Math.random()), Math.max(q.z, st.hero().z + libre))
        q.arret = partition.b * partition.mots.length - 0.15 - 0.5 * Math.random()
        q.pose = poses[q.n][Math.floor(Math.random() * poses[q.n].length)]
      })
    }
    const longueur = () => partition.b * partition.mots.length
    function regarde(bruyant) {
      etape = 'regarde'
      t = 0
      alerte = !!bruyant
      soupcon = 0
      duree = 1.5 + Math.random() * 1.1 + (ordre.length ? 0.9 : 0)
      g.face({ x: 0, z: 80 })
      st.bell(bruyant ? 415 : 466)
      mots.tait()
      st.anneaux.ring({ ...garde, y: 0.1 }, 5, 0xffffff, 0.35)
      if (bruyant) st.dire(E('genjiro'), c.bruit, { every: 0.5, urgent: true })
      else if (partition?.aveu) {
        duree = Math.max(duree, 1.7 + partition.aveu.length / 22)
        st.after(0.9, () => !pris && st.say(E('genjiro'), partition.aveu, { urgent: true }))
      }
      autre = null
    }
    // Every time, somebody else is caught, with two sentences for it.
    let autre = null
    function attrape(dt) {
      if (!ordre.length || pris || alerte || partition?.aveu) return
      if (!autre && t > 0.55) {
        const q = de(ordre[0])
        autre = { q, t: 0 }
        ordre.shift()
        run.vusAutres = (run.vusAutres || 0) + 1
        q.a.pose_('equilibre')
        const [dit, reponse] = c.vu[E(q.n)]
        g.gesture('montre')
        st.say(E('genjiro'), dit, { urgent: true })
        const lit = (q) => 0.8 + q.length / 22
        duree = Math.max(duree, t + lit(dit) + lit(reponse))
        st.after(lit(dit), () => {
          if (!pris) st.say(E(q.n), reponse, { urgent: true })
          const dos = Math.max(82.8, [...lignes].reverse().find((z) => z < q.a.p.z - 0.5) - 1 || 82.8)
          q.z = dos
          q.retour = true
          if (q.n === 'nene') {
            // She walks back, behind the house. The other one is already further.
            q.a.vers({ x: 6.2, z: 95.8 }, 4.4, { done: () => { q.a.show(false); q.cache = true } })
            st.after(2.6, () => { nono.show(true); nono.put({ x: 5.6, z: 97.2 }); nono.vers({ x: 3.8, z: Math.min(116, q.a.p.z + 6) }, 5, { done: () => nono.pose_('statue2').face(g.p) }) })
          } else q.a.vers({ x: voies[q.n], z: dos }, 3.4)
        })
      }
    }

    // ------------------------------------------------- Among the statues
    // Where everybody froze, around the hero: to the side, towards the gate.
    const socles = {
      gonta: [2.5, -1.9, 'tient'], takeru: [-2.4, -1.8, 'statue0'], setsu: [3.7, -3.9, 'statue3'], yuzu: [-3.6, -3.7, 'statue1'],
      jubei: [0.5, -4.4, 'equilibre'], ritsu: [-1.7, -5.8, 'statue4'], nene: [2.2, -6, 'statue2'],
    }
    const pain = miche(null, st.mat)
    let attente = 0
    function debutRonde() {
      etape = 'descend'
      t = 0
      rondes++
      surpris = false
      souffle = 1
      // Whoever had strayed into a side street comes back to the road, under the cut.
      {
        const h = st.hero(), x = clamp(h.x, -1.2, 0.8), z = clamp(h.z, 86, 113)
        if (Math.hypot(h.x - x, h.z - z) > 0.6) st.place(x, z, Math.PI)
      }
      const h = st.hero(), s = h.x > 0 ? -1 : 1, cx = clamp(h.x, -1.2, 0.8), au = ([x, z], dx = 0, dz = 0) => ({ x: cx + x + dx, z: h.z + z + dz })
      chemin = [
        { ...au(socles.gonta, -0.95, 0.55), vers: socles.gonta, dit: c.marche[2], pause: 2.3 },
        { ...au(socles.takeru, 0.95, -0.35), vers: socles.takeru, dit: c.marche[1], pause: 2.1 },
        { x: h.x + s * 1.15, z: h.z + 0.5, hero: true }, { x: h.x + s * 0.5, z: h.z - 1.3, hero: true }, { x: h.x - s * 1.15, z: h.z + 0.2, hero: true, dit: c.marche[3] }, { x: h.x - s * 1.5, z: h.z + 3.4 },
      ].map((v) => (v.vers ? { ...v, vers: au(v.vers) } : v))
      // Seen from in front while the others, behind the player, take their pose.
      st.film([{
        from: { x: 1.5, y: 1.72, z: 121.7 }, from2: { x: 1.1, y: 1.68, z: 122.1 }, to: { x: 0, y: 1.5, z: 124.4 }, fov: 36, seconds: 2.9, exact: true, who: E('genjiro'), text: c.marche[0],
        start() {
          for (const q of gens) {
            const [x, z, pose] = socles[q.n], a = q.cache ? nono : q.a, p = au([x, z])
            q.retour = false
            if (q.cache) a.show(true)
            else q.z = p.z
            q.pose = pose
            a.halte()
            a.put({ ...p, yaw: Math.PI + 0.25 * Math.sin(x * 3) }).pose_(pose)
          }
          tenue(E('gonta')).carry = { object: pain, where: 'chest', at: [0, 0.22, -0.34] }
        },
      }], () => {
        etape = 'ronde'
        t = 0
        g.put({ ...au([-1.9, 4.6]), yaw: 0 })
      })
    }
    function finRonde() {
      // Caught while he walks: he will come back once more, not twice.
      ronde = run.ronde = rondes > 1 || !surpris
      etape = 'retour'
      chemin = null
      g.vers(garde, 4.2, { stop: 0.2, done: () => (ronde ? finale() : compte()) })
    }
    function finale() {
      devant()
      etape = 'finale'
      t = 0
      mot = -1
      alerte = false
      soupcon = bruit = 0
      g.put({ ...garde, yaw: g.yaw })
      g.face({ x: 0, z: 140 })
      cercle.root.visible = true
      st.dire(E('genjiro'), c.pres, { every: 1, urgent: true })
      gens.forEach((q) => { q.but = q.z; q.pose = poses[q.n][0] })
      delete tenue(E('gonta')).carry
    }
    // Four notes, no words: two slow, two quick. Then he turns.
    const notes = [0.9, 1.8, 2.4, 2.9]

    st.etat = () => ({ etape, tour, repere, soupcon: +soupcon.toFixed(2), bruit: +bruit.toFixed(2), souffle: +souffle.toFixed(2), g: [g.p.x, g.p.z].map((n) => +n.toFixed(1)), vus: run.vus || 0 })
    st.aide = () => {
      const h = st.hero()
      if (st.enScene || st.filming || pris) return {}
      const but = { x: h.z > 118 ? garde.x : clamp(h.x, -1, 1), y: 0, z: garde.z - 1.2 }
      if (etape === 'compte') return longueur() - t > 0.4 && t > 0.1 ? { go: but, sprint: false } : {}
      if (etape === 'ronde') return ecart(g.p, h) < 2.9 && souffle > 0.04 ? { act: true, hold: true } : {}
      if (etape === 'finale') return alerte ? {} : ecart(h, g.p) < 1.6 ? { act: true } : notes[3] - t > 0.35 ? { go: but, sprint: false } : {}
      return {}
    }

    return {
      update(dt, time, input) {
        const film = st.update(dt, time, input), h = st.hero()
        if (retenue-- > 0) { const p = place(); st.place(p.x, p.z, Math.PI) }
        // Capitaine follows her person, and does not care about rules.
        const r = de('ritsu').a, ronger = etape === 'ronde' && ecart(g.p, h) < 9
        const but = ronger ? { x: h.x + 0.5, z: h.z + 0.42 } : { x: r.p.x + 0.7, z: r.p.z - 0.5 + 0.8 * Math.sin(time * 0.4) }
        const dx = but.x - h2.x, dz = but.z - h2.z, d = Math.hypot(dx, dz)
        h2.vite = d > 0.15 ? Math.min(4.6, d * 1.6) : 0
        if (h2.vite) { h2.x += (dx / d) * h2.vite * dt; h2.z += (dz / d) * h2.vite * dt; h2.yaw = Math.atan2(-dx, -dz) }
        else if (ronger) h2.yaw = Math.atan2(h2.x - h.x, h2.z - h.z)
        hen.root.position.set(h2.x, sol(h2.x, h2.z), h2.z)
        hen.root.rotation.y = h2.yaw
        const amie = st.fait('genin.poule'), auPied = ronger && !h2.vite
        hen.pose(time, dt, h2.vite, h2.vite ? 'marche' : auPied && amie ? 'assise' : 'picore')

        if (etape === 'attente') {
          if (retenue > 0) return { hold: true }
          // He has already come among the statues once: only the silent count is left.
          ronde ? finale() : compte()
        }
        if (etape === 'accueil') {
          if (retenue > 0) return { hold: true }
          etape = 'parole'
          g.face({ x: 0, z: 80 })
          g.put({ x: 0.4, z: 88.6, yaw: 0 })
          st.parler('examens.genin.jeu', () => {
            run.jeu = true
            g.vers(garde, 9, { stop: 0.3, done: () => g.put({ ...garde, yaw: Math.PI }) })
            st.film([
              { from: { x: 2.6, y: 1.5, z: 80.6 }, from2: { x: 2.2, y: 2.4, z: 80.2 }, to: { x: 0, y: 1.2, z: 90 }, to2: { x: 0, y: 1.2, z: 106 }, fov: 50, seconds: 2.4, exact: true },
              { from: { x: -1.6, y: 1.9, z: 126.6 }, from2: { x: -1.2, y: 1.7, z: 126.2 }, to: { x: 0.2, y: 1.4, z: 112 }, fov: 44, seconds: 2.2, exact: true, start: () => g.put({ ...garde, yaw: Math.PI }) },
            ], () => { devant(); compte() })
          })
        }
        if (st.enScene || etape === 'parole') return film ?? { hold: true }
        if (film) return film
        if (fini) return fini === 2 ? { done: true } : { hold: true, view: { from: { x: 2.6, y: 1.8, z: 121.4 }, to: { x: 0, y: 1.3, z: 124 }, fov: 44 } }

        t += dt
        // --------------------------------------------- What the others do
        for (const q of gens) {
          if (q.cache) continue
          if (etape === 'compte') {
            if (q.retour && !q.a.occupe) q.retour = false
            if (q.retour) continue
            if (t > q.delai && t < q.arret && q.z < q.but - 0.05) {
              q.a.pose_(null)
              q.a.vers({ x: voies[q.n], z: q.but }, q.pas, { stop: 0.1 })
              q.z = q.a.p.z
            } else { q.a.halte(); q.a.pose_(q.pose); q.z = q.a.p.z }
          } else if (!q.retour && q.a.attitude !== 'equilibre') { q.a.halte(); q.a.pose_(q.pose || 'statue3') }
          if (!q.retour) q.a.face({ x: q.a.p.x * 0.4, z: 130 })
        }
        // ------------------------------------------------- Noise, movement
        const vite = h.speed || 0, court = vite > 6.6, enAir = h.grounded === false
        bruit = clamp(bruit + dt * (court ? 0.62 : enAir ? 0.5 : -0.4))
        while (repere < lignes.length - 1 && h.z > lignes[repere + 1] + 0.3 && !pris) {
          repere++
          run.repere = repere
          st.anneaux.ring({ x: h.x, y: h.y + 0.05, z: lignes[repere] }, 3, 0xf4f0e2, 0.7)
          st.bell(587)
        }
        if (pris) {
          pris.t += dt
          if (pris.t > 1.7 && assez) return { failed: 'Genjirô s’assied sur la borne. « Huit fois. Bois un peu d’eau, et reviens à ta craie. »' }
          if (pris.t > 1.7) retour()
          else return { hold: true, text: 'Retour à la craie.', view: { from: { x: g.p.x + 0.9, y: 2, z: g.p.z + (g.p.z > h.z ? 1.6 : -1.6) }, to: { x: h.x, y: h.y + 1, z: h.z }, fov: Math.max(20, 46 - ecart(g.p, h) * 0.7) } }
        }
        const oeil = (k = 1) => {
          const cache = couvert(g.p, h)
          if (cache) { soupcon = Math.max(0, soupcon - dt); return cache }
          const bouge = enAir ? 1.4 : vite > 0.5 ? 0.5 + vite * 0.35 : 0
          soupcon = clamp(soupcon + dt * (bouge ? bouge * 1.9 * k : -0.5))
          if (soupcon >= 1) vu(c.vu.hero)
          return null
        }

        if (etape === 'compte') {
          const i = Math.floor(t / partition.b)
          if (i !== mot && i < partition.mots.length) {
            mot = i
            st.say(E('genjiro'), partition.mots.slice(0, i + 1).join(', ').replace(', Genjirô', '… Genjirô'), { urgent: true })
            st.bell([262, 294, 330, 349, 392, 440][Math.min(5, i)])
            mots.dit(partition.mots[i].replace('.', ''), { size: 0.86 + 0.1 * i, life: partition.b * 0.86, color: i === partition.mots.length - 1 ? '#ffb347' : '#fff3d2' })
          }
          if (bruit >= 1) regarde(true)
          else if (t >= longueur()) regarde(false)
          const cache = couvert({ ...garde }, h)
          return {
            meter: bruit, text: bruit > 0.45 ? 'Il t’entend. Marche.' : cache === 'gonta' ? 'Derrière Gonta, il ne te voit pas.' : 'Avance pendant qu’il compte. Courir fait du bruit.',
            target: { name: 'Genjirô', ...garde },
          }
        }
        if (etape === 'regarde') {
          const cache = t > 0.3 ? oeil() : null
          attrape(dt)
          if (!pris && t > duree) (!ronde && h.z > 106.4) || (!ronde && tour > 8) ? debutRonde() : ronde ? finale() : compte()
          return { meter: soupcon, text: cache ? (cache === 'mur' ? 'Le mur te cache.' : nomDe(E(cache)) + ' te cache.') : 'Ne bouge plus.', target: { name: 'Genjirô', ...garde } }
        }
        if (etape === 'ronde') {
          const v = chemin[0], loin = ecart(g.p, h), pres = loin < 2.7
          // A barrel in his way, a wall: nobody waits forever for an old man.
          if (v && (g.bloque > 1.1 || t > 45)) { g.put({ x: v.x, z: v.z, yaw: g.yaw }); t = Math.min(t, 40) }
          attente = Math.max(0, attente - dt)
          if (v && !g.occupe && !attente) g.vers(v, v.hero ? 1.25 : chemin.length === 1 ? 2.6 : 2.3, { stop: 0.25, freine: false, done: () => {
            chemin?.shift()
            if (v.vers) g.face(v.vers)
            if (v.dit) st.say(E('genjiro'), v.dit, { urgent: true })
            attente = v.pause || 0
            if (chemin && !chemin.length) finRonde()
          } })
          if (pres && !essais) { essais = 1; if (auPied && v?.hero) st.after(0.8, () => st.dire(E('genjiro'), c.poule, { every: 20, urgent: true })) }
          const tient = input.held || input.pressed
          if (tient && souffle > 0) souffle = Math.max(0, souffle - dt / (amie ? 8.5 : 7))
          else souffle = Math.min(1, souffle + dt / 2.4)
          // What he notices: a chest that rises, close by.
          if (pres && t > 0.6) {
            soupcon = clamp(soupcon + (tient && souffle > 0 ? -0.6 : loin < 2.2 ? 1.15 : 0.5) * dt)
            if (soupcon >= 1) vu(c.souffle)
          } else soupcon = Math.max(0, soupcon - dt)
          const k = h.x > 0.2 ? -1 : 1
          return {
            hold: true, meter: souffle, text: pres ? (souffle > 0.02 ? st.touche() + ' maintenu : retiens ton souffle' : 'Plus d’air.') : 'Respire. Il arrive.',
            // The player's face, and everybody behind who tries not to laugh.
            view: { from: { x: h.x + k * 1.35, y: h.y + 1.5, z: h.z + 3.5 }, to: { x: h.x - k * 0.15, y: h.y + 1.1, z: h.z - 1.6 }, fov: 54 },
          }
        }
        if (etape === 'retour' && g.bloque > 1.1) g.put({ ...garde, yaw: Math.PI }), ronde ? finale() : compte()
        if (etape === 'retour') return { hold: true, text: 'Il retourne à la porte.', view: { from: { x: h.x + 1.5, y: h.y + 1.9, z: h.z - 3.4 }, to: { x: g.p.x, y: 1.3, z: g.p.z }, fov: 50 } }
        if (etape === 'finale') {
          cercle.tint?.(alerte ? 0xff6a4a : 0xffd27a)
          if (!alerte) {
            const i = notes.filter((n) => t >= n).length - 1
            if (i !== mot && i >= 0) {
              mot = i
              if (i < 3) { st.bell([262, 294, 330][i]); st.anneaux.ring({ ...garde, y: 0.1 }, 2.4 + i, 0xffd27a, 0.5) }
              else { alerte = true; t = 0; g.face({ x: 0, z: 80 }); st.bell(466) }
            }
            if (bruit > 0.8) { alerte = true; t = 0; mot = -1; g.face({ x: 0, z: 80 }); st.dire(E('genjiro'), c.bruit, { every: 0.5, urgent: true }) }
            const la = ecart(h, g.p) < portee && h.z < g.p.z + 1
            if (la && (input.pressed || input.strike)) {
              fini = 1
              cercle.root.visible = false
              st.bell(523)
              st.after(0.1, () => st.bell(659))
              st.place(g.p.x + 0.45, g.p.z - 0.95, Math.PI)
              st.after(1.2, () => st.parler('examens.genin.epaule', () => {
                for (const q of gens) if (!q.cache) { q.a.halte(); q.a.pose_('leve') }
                st.say(E('takeru'), c.fin, { urgent: true })
                st.after(1.8, () => (fini = 2))
              }))
              return { hold: true }
            }
            return { meter: bruit, text: la ? st.touche() + ' : lui toucher l’épaule, doucement' : 'Il ne dit plus rien. Écoute les notes : à la quatrième, il se retourne.', target: { name: 'Genjirô', ...garde } }
          }
          if (t > 0.3) oeil(0.9)
          if (!pris && t > 1.7) { alerte = false; t = 0; mot = -1; g.face({ x: 0, z: 140 }) }
          return { meter: soupcon, text: 'Ne bouge plus.', target: { name: 'Genjirô', ...garde } }
        }
        return {}
      },
      clear() {
        hen.dispose()
        delete tenue(E('gonta')).carry
        pain.geometry.dispose()
        st.clear()
      },
    }
  },
}
