import { plateau, ecart, nomDe } from '../outils/plateau.js'
import { rencontres } from '../outils/rencontres.js'
import { clous } from '../modeles/route.js'
import { plaque } from '../modeles/decor.js'
import { poule } from '../modeles/poule.js'
import { E, noms, allure } from './troupe.js'
import { teintes } from '../modeles/candidats.js'
import { cris } from '../textes/genin.js'
import { place } from './place.js'

// Last round: the names given back, one nail each, and a drawing where nobody
// says their own.
const c = cris.nom
const B = { x: -2.9, y: 1.62, z: 128.7 } // the board, facing the village
const rang = ['takeru', 'setsu', 'yuzu', 'gonta', 'jubei', 'nene', 'ritsu', 'hero']
const demi = { takeru: [1.6, 124], setsu: [-6, 125.2], yuzu: [-4.9, 124], gonta: [3.4, 125.2], jubei: [2.8, 123.2], nene: [-0.4, 122.9], ritsu: [4.8, 124] }
// Tight, all in the frame: the small ones in front.
const groupe = { takeru: [0.55, 126.6], setsu: [-1.35, 126.9], yuzu: [-0.75, 125.7], gonta: [1.5, 127.2], jubei: [-2.15, 126.6], nene: [1.25, 125.6], ritsu: [2.45, 126.3], hero: [-0.35, 126.7] }
const poses = { takeru: 'hanches', setsu: 'bras', yuzu: 'victoire', gonta: 'leve', jubei: 'equilibre', nene: 'accroupi', ritsu: 'salue' }

export default {
  id: 'nom',
  name: 'Le nom rendu',
  goal: 'Accroche à la porte le nom que tu portes.',
  start(ctx) {
    const st = plateau(ctx, 'nom', { rayon: 60, passants: false, vide: { x: [-13, 13], z: [108, 142] }, garde: ['kaede', 'mio', 'rino'] }), { run } = st, mien = run.nom || st.fait('genin.nom') || 'takeru'
    let etape = run.rendu ? 'groupe' : 'planche', retenue = 4, t = 0, suivant = 0, cadre = 0
    const sol = (x, z) => st.floor(x, z, 0.6)
    const planche = clous(st.root, st.mat, { ...B, y: B.y + sol(B.x, B.z) })
    ctx.solids?.([{ x: B.x, z: B.z + 0.06, w: 1.62, d: 0.16, h: 2.1, a: 0 }])
    const gens = Object.fromEntries(noms.map((n) => [n, st.acteur(E(n), { x: demi[n][0], z: demi[n][1], yaw: Math.PI, attitude: allure[n].repos }).face(B)]))
    const isao = st.acteur(E('isao'), { x: -5.3, z: 127.7, yaw: -0.5, attitude: 'scrute' }).face({ x: -2, z: 124 })
    const g = st.acteur(E('genjiro'), { x: -0.5, z: 127.9, yaw: 0, attitude: 'bras' })
    const nono = st.acteur(E('nono'), { x: 5.6, z: 122.4, yaw: 0.9, attitude: 'accroupi' })
    const hen = poule(st.root, st.mat), h2 = { x: 5.3, y: 0, z: 124.6, yaw: 0.4, s: 'picore' }
    const tribune = place(st, { x: 0, z: 124 }), plaques = {}
    // On its nail: the ribbon hides the head of it, and it swings a little.
    function accroche(n, sonne = true) {
      if (plaques[n]) return
      const q = plaque(planche.root, st.mat, { name: n === 'hero' ? ctx.save?.name || 'moi' : n, color: teintes[E(n)] ?? teintes[n] ?? 0xf5efe0 })
      const at = planche.at(n === 'nao' ? 8 : rang.indexOf(n))
      q.root.scale.setScalar(0.62)
      q.root.position.set(at.x, at.y - 0.21, -0.075)
      q.root.rotation.y = Math.PI
      plaques[n] = { q, a: 0.5, v: 0 }
      if (!sonne) { plaques[n].a = 0; return }
      const p = { x: B.x + at.x, y: B.y + at.y, z: B.z - 0.15 }
      st.anneaux.ring({ ...p, y: 0.08, z: B.z - 0.9 }, 1.6, teintes[E(n)] ?? 0xffd27a, 0.5)
      st.poussiere.spray(p, { count: 8, color: teintes[E(n)] ?? 0xffd27a, power: 1.3, speed: 1, up: 0.8, size: 0.05, life: 0.7, fall: 1 })
      st.bell([392, 440, 494, 523, 587, 659, 698, 784, 880][rang.indexOf(n) < 0 ? 8 : rang.indexOf(n)])
    }
    // Everyone else hangs theirs meanwhile. Setsu keeps one back, and says so.
    const file = noms.filter((n) => n !== 'setsu').map((n) => ({ n, porte: run.porte?.[n] ?? null })).filter((q) => q.porte && q.porte !== 'hero' && q.porte !== mien)
    if (run.rendu) for (const n of rang) accroche(n, false)
    if (run.rendu && st.fait('genin.nao') === 'porte') { planche.neuf.visible = true; accroche('nao', false) }

    const approche = { x: B.x, z: B.z - 1.35 }
    const objets = rencontres(st, [
      { lieu: { ...approche, y: 0 }, rayon: 1.7, si: () => etape === 'planche' && !plaques[mien], texte: 'accrocher le nom de ' + nomDe(E(mien)), talk: 'examens.genin.noms.pose', apres: () => accroche(mien) },
    ])
    function parole() {
      etape = 'parole'
      // Isao, his back to the board, and the hero before him: whichever side the
      // lens takes, the board is behind a face and never in front of it.
      st.place(B.x, 124.7, Math.PI)
      const h = st.hero()
      for (const a of Object.values(gens)) a.face(h)
      isao.pose_(null).put({ x: B.x, z: 126.85, yaw: 0 }).face(h)
      // Nine voices, eight places around the hero: the twin already has hers.
      if (nono.visible) nono.pose_(null).put({ x: -0.35, z: 123.75, yaw: Math.PI / 2 }).face(h)
      st.parler('examens.genin.noms', () => {
        for (const n of rang) if (n !== 'hero') accroche(n, false)
        if (st.fait('genin.nao') === 'porte') planche.neuf.visible = true
        etape = 'film'
        st.film([
          { from: { x: -0.7, y: 1.75, z: 126.5 }, from2: { x: -1.2, y: 1.72, z: 127 }, to: { x: B.x + planche.at(7).x, y: 1.66, z: B.z }, fov: 34, seconds: 6, start: () => {
            st.after(0.7, () => accroche('hero'))
            if (st.fait('genin.nao') === 'porte') st.after(1.7, () => accroche('nao'))
            c.sien.forEach(([w, q], i) => st.after(1.6 + 2 * i, () => st.say(w, q, { urgent: true })))
          } },
        ], () => { run.rendu = true; assemble() })
      })
    }
    function assemble() {
      etape = 'groupe'
      t = 0
      // Shoulder to shoulder: nobody steps aside for a picture.
      for (const [n, a] of Object.entries(gens)) a.libre = false, a.pose_(null).vers({ x: groupe[n][0], z: groupe[n][1] }, 3, { stop: 0.12, done: () => a.face({ x: 0, z: 118 }) })
      g.pose_(null).vers({ x: 3.4, z: 127.6 }, 2.4, { done: () => g.face({ x: 0, z: 118 }).pose_('bras') })
      if (st.fait('genin.sosie')) nono.pose_(null).vers({ x: 1.95, z: 125.7 }, 3, { done: () => nono.face({ x: 0, z: 118 }).pose_('accroupi') })
      else nono.show(false)
      isao.pose_(null).vers({ x: 0.4, z: 120.4 }, 3.6, { done: () => isao.face({ x: 0, z: 127 }).pose_('scrute') })
    }
    if (run.rendu) assemble()
    // The drawing. Each one shouts the name they carried. Then the hen.
    function dessin() {
      etape = 'film'
      st.place(groupe.hero[0], groupe.hero[1], 0)
      for (const [n, a] of Object.entries(gens)) { a.put({ x: groupe[n][0], z: groupe[n][1], yaw: 0 }); a.face({ x: 0, z: 118 }) }
      const face = { from: { x: 0.2, y: 1.5, z: 120.9 }, to: { x: 0.1, y: 1.35, z: 126.6 }, fov: 48 }
      st.film([
        { from: { x: 2.6, y: 1.7, z: 118.4 }, from2: { x: 1.8, y: 1.65, z: 119 }, to: { x: 0, y: 1.2, z: 126 }, fov: 44, seconds: 3.6, start: () => st.say(E('isao'), c.dessin[0], { urgent: true }) },
        { ...face, seconds: 8.6, start: () => {
          st.say(E('isao'), c.dessin[1], { urgent: true })
          for (const [n, a] of Object.entries(gens)) st.after(2.6 + 0.08 * noms.indexOf(n), () => a.pose_(poses[n]).mood('joie'))
          const voix = noms.filter((n) => run.porte?.[n]).slice(0, 6)
          voix.forEach((n, i) => st.after(3.5 + 0.62 * i, () => {
            const q = run.porte[n]
            st.say(E(n), q === 'hero' ? '{nom} !' : nomDe(E(q)) + ' !', { urgent: true })
            st.bell(392 + 49 * i)
          }))
          st.after(6.4, () => { h2.s = 'vole'; h2.saut = { t: 0, x: h2.x, z: h2.z } })
        } },
        // The picture as it will hang in the tower.
        { ...face, from: { x: 0.2, y: 1.5, z: 121.3 }, from2: { x: 0.2, y: 1.52, z: 121.1 }, seconds: 5.2, start: () => {
          cadre = 1
          st.burst({ x: 0, y: 2.6, z: 126.6 })
          for (const [i, f] of [523, 659, 784, 1047].entries()) st.after(0.14 * i, () => st.bell(f))
          for (const n of rang) st.poussiere.spray({ x: groupe[n][0], y: 2.4, z: groupe[n][1] }, { count: 9, color: teintes[E(n)] ?? teintes[n], power: 1.4, speed: 1.6, up: 2.2, size: 0.09, life: 3.4, fall: 0.7 })
          st.after(1.9, () => st.say(E('isao'), c.rate, { urgent: true }))
        } },
      ], () => (etape = 'fin'))
    }

    st.etat = () => ({ etape, plaques: Object.keys(plaques) })
    st.aide = () => {
      if (st.enScene || st.filming) return {}
      const h = st.hero(), but = etape === 'planche' ? { ...approche, y: 0 } : { x: groupe.hero[0], y: 0, z: groupe.hero[1] }
      return ecart(h, but) < 0.9 ? { act: true } : { go: but, sprint: false }
    }
    return {
      update(dt, time, input) {
        const film = st.update(dt, time, input), h = st.hero()
        t += dt
        for (const o of Object.values(plaques)) {
          o.v += (-46 * o.a - 2.6 * o.v) * dt
          o.a += o.v * dt
          o.q.root.rotation.z = o.a * 0.5
        }
        // The hen finds the highest place.
        const tete = { x: gens.gonta.p.x, y: gens.gonta.p.y + 1.92, z: gens.gonta.p.z }
        if (h2.saut) {
          const k = (h2.saut.t = Math.min(1, h2.saut.t + dt / 1.1))
          h2.x = h2.saut.x + (tete.x - h2.saut.x) * k
          h2.z = h2.saut.z + (tete.z - h2.saut.z) * k
          h2.y = tete.y * k + 2 * k * (1 - k)
          if (k >= 1) { h2.saut = null; h2.s = 'assise'; h2.perche = true; h2.yaw = 0; gens.gonta.mood('peur') }
        } else if (h2.perche) Object.assign(h2, tete)
        else h2.y = sol(h2.x, h2.z)
        hen.root.position.set(h2.x, h2.y, h2.z)
        hen.root.rotation.y = h2.yaw
        hen.pose(time, dt, 0, h2.s)

        if (retenue-- > 0) { st.place(-1.4, 121.6, Math.PI); return { hold: true } }
        if (film) return film
        if (st.enScene || etape === 'parole') return { hold: true }
        if (etape === 'fin') return { done: true }
        if (etape === 'planche') {
          const q = file[suivant]
          if (q && !q.va && t > 0.8) {
            q.va = true
            const a = gens[q.n], de = demi[q.n], at = planche.at(rang.indexOf(q.porte))
            a.pose_(null).vers({ x: B.x + at.x, z: B.z - 1 }, 3.4, { stop: 0.25, done: () => {
              a.face(B)
              a.gesture('donne')
              st.after(0.35, () => accroche(q.porte))
              const mot = c.pose.find(([w]) => w === E(q.n))
              if (mot) st.after(0.6, () => st.say(...mot))
              st.after(0.9, () => { a.vers({ x: de[0], z: de[1] }, 3, { done: () => a.face(B).pose_(allure[q.n].repos) }); suivant++ })
            } })
          }
          const texte = objets.update(dt, input)
          if (st.enScene) return { hold: true }
          if (plaques[mien] && (suivant >= file.length || t > 26)) parole()
          return { text: texte || (plaques[mien] ? 'Regarde les autres rendre le leur.' : ''), target: plaques[mien] ? null : { name: 'La planche aux noms', ...approche } }
        }
        if (etape === 'groupe') {
          const la = ecart(h, { x: groupe.hero[0], z: groupe.hero[1] }) < 1.3
          if (la && (input.pressed || input.strike)) { dessin(); return { hold: true } }
          return { text: la ? st.touche() + ' : ne plus bouger' : 'Il reste une place, entre Setsu et Takeru.', target: la ? null : { name: 'Ta place', x: groupe.hero[0], z: groupe.hero[1] } }
        }
        return { hold: true }
      },
      clear() {
        tribune.clear()
        for (const o of Object.values(plaques)) o.q.dispose()
        hen.dispose()
        st.clear()
      },
    }
  },
}
