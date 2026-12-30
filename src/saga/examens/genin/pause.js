import { plateau, ecart, assise } from '../outils/plateau.js'
import { rencontres, voisins } from '../outils/rencontres.js'
import { coureur } from '../outils/foule.js'
import { plaque } from '../modeles/decor.js'
import { poule } from '../modeles/poule.js'
import { E, noms, allure } from './troupe.js'
import { caniveau } from './envol.js'
import { cris } from '../textes/genin.js'

// « Rien. Rien du tout. » Isao says that nothing happens between the rounds, and
// the game says it too: no marker, no counter. It is the only part he marks.
const c = cris.pause
const eau = { x: 6.2, z: 16.4 }, toit = { x: -10.1, z: 8.1 }, pied = { x: -1, y: 0, z: 9.6 }
const rangs = { takeru: [1.6, 17.2], setsu: [-3.4, 16.2], yuzu: [-0.6, 16.4], nene: [-2, 17.4], ritsu: [8, 16.3], gonta: [0.6, 15], jubei: [-1.6, 14.6] }

export default {
  id: 'pause',
  name: 'Rien du tout',
  goal: 'Rejoins la rivière. Rien ne presse.',
  start(ctx) {
    const st = plateau(ctx, 'pause'), { run } = st
    const arret = () => st.fait('genin.arret'), aide = (n) => [n, 'les-deux'].includes(arret())
    let ouvert = !!run.pause, retenue = 4, t = 0, descente = null, regard = 0
    const place = { x: 0.8, z: 11.4 }
    const spots = {
      takeru: { x: 1.4, z: 13 }, setsu: { x: 3.2, z: 9 }, yuzu: { x: -1.2, z: 6.4 }, nene: { x: -3.6, z: -5.4 }, ritsu: { x: 2.4, z: 1.6 },
      gonta: assise(st, toit, 4) ?? { ...toit, y: st.floor(toit.x, toit.z, 60) }, jubei: { x: -3, z: -2 },
    }
    if (aide('gonta')) spots.gonta = { x: rangs.gonta[0], z: rangs.gonta[1] }
    const gens = Object.fromEntries(noms.map((n) => {
      const a = st.acteur(E(n), { ...spots[n], yaw: Math.PI, attitude: allure[n].repos })
      a.mood(allure[n].humeur)
      return [n, { n, a, va: coureur(st, a, { bond: allure[n].bond }), part: { takeru: 1.5, setsu: 16, yuzu: 12, nene: 22, ritsu: 26, gonta: 1e9, jubei: 1e9 }[n] }]
    }))
    const { gonta, jubei, setsu } = gens
    if (!aide('gonta')) gonta.a.pose_('recroqueville').mood('peur')
    else gonta.part = 0
    if (!aide('jubei')) jubei.a.pose_('assis')
    else jubei.part = 0
    const isao = st.acteur(E('isao'), { ...eau, yaw: Math.PI / 2, attitude: 'bras' })
    const nono = st.acteur(E('nono'), { x: -17.2, z: -3.2, yaw: -1.2, attitude: 'accroupi' })
    nono.mood('peur')
    const hen = poule(st.root, st.mat), h2 = { x: 1.9, z: 0.8, yaw: 2, s: 'picore', t: 0, but: null }
    let nao = null
    if (!st.fait('genin.neuvieme')) {
      nao = plaque(st.root, st.mat, { name: 'nao', color: 0x8a9bb0 })
      nao.root.scale.setScalar(1.45)
      nao.root.position.set(caniveau.x, 0.12, caniveau.z)
      nao.root.rotation.set(Math.PI / 2 - 0.2, 0, 0.7)
    }

    const liste = rencontres(st, [
      { acteur: gonta.a, si: () => !aide('gonta') && !descente && gonta.a.p.y > 4, rayon: 2.8, talk: 'examens.genin.toit', apres: () => { descente = { t: 0 }; gonta.a.pose_('equilibre') } },
      { acteur: jubei.a, si: () => !aide('jubei') && !['laniere', 'passe'].includes(st.fait('genin.sangle')), talk: 'examens.genin.sangle', apres: () => aide('jubei') && (jubei.a.pose_(null).mood('joie'), jubei.part = t + 0.6) },
      { acteur: nono, si: () => !st.fait('genin.sosie'), talk: 'examens.genin.buisson', apres: () => nono.pose_('recroqueville') },
      { acteur: gens.ritsu.a, si: () => !st.fait('genin.poule'), talk: 'examens.genin.poule' },
      { lieu: { ...caniveau, y: 0 }, si: () => !!nao, rayon: 1.7, texte: 'ramasser ce qui brille dans la gouttière', talk: 'examens.genin.neuvieme', apres: () => { nao.dispose(); nao = null } },
    ])
    const voix = voisins(st, [
      { acteur: gonta.a, cris: c.gonta, rayon: 17, tous: 13, si: () => gonta.a.p.y > 4 && !descente },
      { acteur: jubei.a, cris: c.jubei, rayon: 5, si: () => !aide('jubei') },
      ...['takeru', 'setsu', 'yuzu', 'nene', 'ritsu'].map((n) => ({ acteur: gens[n].a, cris: c[n], rayon: 4.2, tous: n === 'yuzu' ? 7 : 16 })),
      { acteur: isao, cris: c.isao, rayon: 5, tous: 20 },
    ])

    const visites = run.presse ? [] : [
      { p: () => ({ ...spots.gonta }), ok: () => aide('gonta') }, { p: () => ({ ...caniveau, y: 0 }), ok: () => !nao },
      { p: () => ({ ...jubei.a.p }), ok: () => !!st.fait('genin.sangle') }, { p: () => ({ ...gens.ritsu.a.p }), ok: () => !!st.fait('genin.poule') },
    ]
    st.etat = () => ({ arret: arret(), sangle: st.fait('genin.sangle'), gonta: [gonta.a.p.x, gonta.a.p.y, gonta.a.p.z].map((n) => +n.toFixed(1)) })
    st.aide = () => {
      if (st.enScene) return {}
      const h = st.hero(), v = visites.find((q) => !q.ok() && !(q.las > 30))
      if (!v) return ecart(h, isao.p) < 2.9 ? { act: true } : { go: { ...isao.p } }
      v.las = (v.las || 0) + 1 / 30
      if (descente) return { go: { ...pied, x: 0.6 } }
      const p = v.p()
      return ecart(h, p) < 1.5 && Math.abs(h.y - p.y) < 1.5 ? { act: true } : { go: p }
    }

    return {
      update(dt, time, input) {
        st.update(dt, time, input)
        const h = st.hero()
        if (!run.pause && retenue-- > 0) st.place(place.x, place.z, Math.PI)
        if (!ouvert && retenue < 1) {
          ouvert = run.pause = true
          st.parler('examens.genin.pause')
        }
        if (st.enScene || !ouvert) return { hold: true }
        t += dt

        // Everybody goes to the river, at their own time.
        for (const q of Object.values(gens)) {
          if (t < q.part || q.la) continue
          const r = { x: rangs[q.n][0], z: rangs[q.n][1] }
          if (q.va.vers(r, q.n === 'jubei' ? 2.6 : q.n === 'ritsu' ? 1.9 : 3.2, dt, 0.6) < 0.7) {
            q.la = true
            q.a.halte()
            q.a.pose_(allure[q.n].repos).face({ x: 6, z: 26 })
          }
        }
        // Setsu looks at the hero, except when the hero looks back.
        regard -= dt
        if (regard < 0 && !setsu.a.occupe) {
          regard = 0.25
          const face = Math.cos(h.yaw) * (h.z - setsu.a.p.z) + Math.sin(h.yaw) * (h.x - setsu.a.p.x) > 0.6 * ecart(h, setsu.a.p)
          setsu.a.face(face ? { x: setsu.a.p.x + 3, z: setsu.a.p.z + 5 } : h)
        }
        // Going down together: he leaves when the hero leaves.
        if (descente) {
          descente.t += dt
          gonta.a.face(h)
          if (!descente.saut && (h.y < toitY() - 1.2 || descente.t > 14)) {
            descente.saut = true
            gonta.a.saute(pied, { haut: 1.6, secondes: 1.15, done() {
              gonta.a.pose_('equilibre')
              st.anneaux.ring(gonta.a.p, 4, 0xd9b867, 0.6)
              for (const f of [65, 82]) st.bell(f)
              st.after(0.5, () => { gonta.a.face(st.hero()); descente.pose = true })
            } })
          }
          if (descente.pose && h.y < 1.6 && ecart(h, gonta.a.p) < 7) {
            descente = null
            st.parler('examens.genin.toit.bas', () => { gonta.a.pose_('tient').mood('joie'); gonta.part = t + 0.8 })
            return { hold: true }
          }
        }
        // Capitaine has her own round.
        if ((h2.t -= dt) < 0) {
          const r = gens.ritsu.a.p, a = Math.random() * 6.3
          Object.assign(h2, { t: 1.6 + Math.random() * 2.2, but: Math.random() < 0.5 || Math.hypot(r.x - h2.x, r.z - h2.z) > 2.4 ? { x: r.x + 1.1 * Math.sin(a), z: r.z + 1.1 * Math.cos(a) } : null })
        }
        let vite = 0
        if (h2.but) {
          const dx = h2.but.x - h2.x, dz = h2.but.z - h2.z, d = Math.hypot(dx, dz)
          if (d < 0.12) h2.but = null
          else {
            vite = Math.min(2.4, 0.8 + d)
            h2.x += (dx / d) * vite * dt
            h2.z += (dz / d) * vite * dt
            h2.yaw += Math.atan2(Math.sin(Math.atan2(-dx, -dz) - h2.yaw), Math.cos(Math.atan2(-dx, -dz) - h2.yaw)) * Math.min(1, dt * 9)
          }
        }
        hen.root.position.set(h2.x, st.floor(h2.x, h2.z, 0.4), h2.z)
        hen.root.rotation.y = h2.yaw
        hen.pose(time, dt, vite, vite ? 'marche' : 'picore')
        // What gleams in the gutter gleams a little.
        if (nao && Math.floor(time / 2.6) !== Math.floor((time - dt) / 2.6)) st.poussiere.spray({ ...caniveau, y: 0.2 }, { count: 5, color: 0xdfeaf5, power: 1.6, speed: 0.6, up: 1, size: 0.05, life: 0.9, fall: 0 })
        nono.face(h)

        let texte = liste.update(dt, input)
        voix.update()
        if (st.enScene) return { hold: true }
        // Nothing starts by accident: one says that one is ready.
        const la = !texte && ecart(h, isao.p) < 3 && Math.abs(h.y - isao.p.y) < 1.6
        if (la) texte = st.touche() + ' : dire à Isao que je suis là'
        if (la && (input.pressed || input.strike)) {
          run.arrivee = Math.round(t)
          run.arret = arret()
          run.neuvieme = !!st.fait('genin.neuvieme')
          return { done: true }
        }
        return { target: { name: 'La rivière', ...eau }, text: texte }
      },
      clear() {
        nao?.dispose()
        hen.dispose()
        st.clear()
      },
    }
    function toitY() { return spots.gonta.y ?? 9 }
  },
}
