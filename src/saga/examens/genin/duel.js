import { Batch, WOOD, CLOTH } from '../../../geo.js'
import { duelEnVue } from '../outils/ecran.js'
import { plateau, ecart, V } from '../outils/plateau.js'
import { corde } from '../modeles/decor.js'
import { poule } from '../modeles/poule.js'
import { E, noms, allure } from './troupe.js'
import { cris } from '../textes/genin.js'
import { place, siege } from './place.js'

// Round four. A rope on the ground, a man on his gate, and Takeru who has already
// lost here twice. Who goes first is the question; the fight is only the answer.
const c = cris.duel, duree = (text) => 0.9 + text.split(/\s+/).length / 3
const C = { x: 0, z: 120.6 }, R = 5.4
const sud = { x: 0.3, z: 127.4 } // on the other side
// Those who are through already watch from beyond the rope.
const public_ = { setsu: [-3.6, 127.2], yuzu: [-2.3, 127.8], gonta: [3.9, 127.4], jubei: [2.7, 128.2], nene: [-5.4, 125.8], ritsu: [5.6, 125.7] }

// The rules of the gate, asked at every frame of the duel. The engine counts health
// from 0 to 100, for him and for the hero. He has already carried somebody when
// Takeru went first: less is asked. Two in the gate: half each.
export const reste = (premier) => (premier === 'takeru' ? 0.38 : premier === 'ensemble' ? 0.5 : 0.22)
export function arbitre(premier, { touche, recu, palier } = {}) {
  const assez = reste(premier)
  let pv = 1, moi = 1, dits = 0
  return (r) => {
    if (!r?.foes?.length) return undefined
    const lui = r.foes[0].hp / 100, h = (r.hp ?? 100) / 100
    if (lui <= assez) return 'win'
    // Two moments on the way, when he has something to say himself.
    const fait = (1 - lui) / (1 - assez)
    if (dits < 2 && fait > [0.34, 0.68][dits]) palier?.(dits++)
    else if (lui < pv - 0.012) touche?.()
    else if (h < moi - 0.012) recu?.()
    pv = Math.min(pv, lui)
    moi = h
    return undefined
  }
}
// Nobody wins this by a step too many: the rope is up, and it holds them both.
export const cercle = { x: C.x, z: C.z, radius: R, out: 'wall' }

export default {
  id: 'duel',
  name: 'Le prix de la porte',
  goal: 'Passe la porte que garde Genjirô.',
  start(ctx) {
    const st = plateau(ctx, 'duel', { rayon: 60, passants: false, vide: { x: [-13, 13], z: [108, 136] }, garde: ['kaede', 'mio'] }), { run } = st
    const premier = () => st.fait('genin.premier') || 'hero'
    let etape = 'accueil', retenue = 4, refus = 0, resultat = null, t = 0, silence = 2.5, calme = 0, vague = 0
    const sol = (x, z) => st.floor(x, z, 0.6)
    const g = st.acteur(E('genjiro'), { ...C, yaw: 0 }), takeru = st.acteur(E('takeru'), { x: -1.5, z: 113.4, yaw: Math.PI })
    takeru.mood('doute').pose_('hanches')
    const isao = st.acteur(E('isao'), { x: 6.7, z: 119.4, yaw: Math.PI / 2, attitude: 'bras' })
    const gens = Object.entries(public_).map(([n, [x, z]]) => {
      const a = st.acteur(E(n), { x, z, yaw: 0, attitude: allure[n].repos })
      return a.mood(allure[n].humeur).face(C)
    })
    const rang = place(st, C), { kaede, petite } = rang
    const tous = [...gens, isao]
    const hen = poule(st.root, st.mat), nid = { x: 5.1, z: 125.3 }
    hen.root.position.set(nid.x, sol(nid.x, nid.z), nid.z)
    hen.root.rotation.y = 0.8
    // The line of the ring: the rope of round two, threaded through eight stakes. It
    // lies on the ground until Gonta pulls the loose end, then it is a fence.
    const ligne = corde(st.root, st.mat, { n: 240, r: 0.045, turns: 300 }), brin = corde(st.root, st.mat, { n: 40, r: 0.045, turns: 40 })
    const pieux = Array.from({ length: 8 }, (_, i) => ((i + 0.5) / 8) * Math.PI * 2), tireur = gens[Object.keys(public_).indexOf('gonta')], noue = pieux.reduce((a, q) => (Math.hypot(C.x + R * Math.sin(q) - 3.9, C.z + R * Math.cos(q) - 127.4) < Math.hypot(C.x + R * Math.sin(a) - 3.9, C.z + R * Math.cos(a) - 127.4) ? q : a))
    const bois = new Batch()
    for (const a of pieux) {
      const x = C.x + R * Math.sin(a), z = C.z + R * Math.cos(a), y = sol(x, z)
      bois.pipe([V(x, y - 0.1, z), V(x + 0.01, y + 0.4, z), V(x, y + 0.86, z)], [0.055, 0.05, 0.046], 0x7a5638, WOOD, 9)
      bois.lathe(x, y + 0.85, z, [[0, 0.05], [0.02, 0.054], [0.045, 0.03], [0.05, 0.001]], 0xa87c50, WOOD, 9)
      bois.lathe(x, y + 0.58, z, [[0, 0.056], [0.02, 0.06], [0.04, 0.056]], 0xb5402e, CLOTH, 10)
    }
    bois.mesh(st.root, st.mat)
    let tendue = 0, tend = 0, posee = -1
    function tresse() {
      if (Math.abs(posee - tendue) < 0.002) return
      posee = tendue
      const k = tendue * tendue * (3 - 2 * tendue)
      ligne.set(Array.from({ length: 145 }, (_, i) => {
        // Slack between two stakes, less and less.
        const a = (i / 144) * Math.PI * 2, u = ((a / (Math.PI * 2)) * 8 + 0.5) % 1, creux = Math.sin(Math.PI * u) ** 2
        const droit = Math.cos(Math.PI / 8) / Math.cos((u - 0.5) * (Math.PI / 4)), r = R * (1 + (droit - 1) * k * 0.8) + 0.05 * (1 - k) * Math.sin(i * 2.3), x = C.x + r * Math.sin(a), z = C.z + r * Math.cos(a)
        return V(x, sol(x, z) + 0.045 + 0.6 * Math.max(0, k - creux * k * (1 - k) * 1.6), z)
      }))
      const x = C.x + R * Math.sin(noue), z = C.z + R * Math.cos(noue), main = { x: 3.9 - 0.25 * Math.sin(noue), z: 127.4 - 0.25 * Math.cos(noue) }
      brin.set(Array.from({ length: 13 }, (_, i) => { const q = i / 12, px = x + (main.x - x) * q, pz = z + (main.z - z) * q; return V(px, sol(px, pz) + 0.045 + k * (0.6 + 0.3 * q - 0.14 * Math.sin(Math.PI * q)), pz) }))
    }
    tresse()
    const corder = (dt) => { if (tendue !== tend) { tendue += Math.max(-dt / 0.7, Math.min(dt / 0.7, tend - tendue)); tresse() } }
    const leve = (on) => { tend = on ? 1 : 0; tireur?.pose_(on ? 'tire' : allure.gonta.repos); if (on) for (const [i, f] of [131, 165, 196].entries()) st.after(0.16 * i, () => st.bell(f)) }
    const parle = (liste) => { const [who, text, plus] = liste; return st.say(who, text, { urgent: true, ...plus }) }
    const saute = (force = 1) => { vague = force; tous.forEach((a, i) => st.after(0.08 * i, () => a.gesture(i % 3 ? 'oui' : 'salut'))) }

    // On the way in: the seat that was asked for, and whoever is not on it.
    function accueil(fin) {
      if (!rang.textes) return fin()
      const lignes = rang.textes.avant, u = lignes.map(([, q]) => duree(q)), ici = { x: 4.9, z: 116.5 }
      // The last line belongs to the seat, to the one beside it, or to the one at the back.
      const dernier = {
        nao: { from: { x: 5.15, y: 1.02, z: 119.05 }, from2: { x: 5.45, y: 0.86, z: 118.8 }, to: { x: 6.5, y: 0.42, z: 118 }, fov: 34 },
        kaede: { from: { x: 5.15, y: 1.58, z: 117.75 }, from2: { x: 5.25, y: 1.56, z: 117.6 }, to: { x: 6.75, y: 1.46, z: 116.75 }, fov: 32 },
        personne: { from: { x: 6.7, y: 1.2, z: 117.3 }, from2: { x: 6.9, y: 1.16, z: 117.1 }, to: { x: 8.55, y: 0.92, z: 115.6 }, fov: 38 },
      }[rang.qui]
      isao.put({ x: 7.45, z: 117.95, yaw: Math.PI / 2 }).face(siege)
      st.film([
        { from: { x: 4.1, y: 1.3, z: 119.6 }, from2: { x: 4.35, y: 1.25, z: 119.3 }, to: { x: 6.85, y: 0.92, z: 118 }, fov: 40, seconds: u[0] + 0.7, start: () => {
          st.place(ici.x, ici.z, Math.atan2(ici.x - isao.p.x, ici.z - isao.p.z))
          st.after(0.5, () => { isao.gesture('non'); parle(lignes[0]) })
        } },
        { from: { x: 3.75, y: 1.62, z: 114.75 }, from2: { x: 3.9, y: 1.6, z: 114.7 }, to: { x: 6.6, y: 1.02, z: 117.6 }, fov: 42, seconds: u[1] + 0.2, start: () => {
          isao.face(ici)
          parle(lignes[1])
        } },
        { ...dernier, seconds: u[2] + 0.5, start: () => {
          petite?.mood('joie')
          parle(lignes[2])
        } },
      ], () => {
        isao.put({ x: 6.7, z: 119.4, yaw: Math.PI / 2 }).face(C)
        st.place(0.4, 113.2, Math.PI)
        fin()
      })
    }

    // Two runs, two falls, and the third time he walks.
    function echange(fin) {
      etape = 'film'
      g.put({ ...C, yaw: 0 })
      takeru.put({ x: 0.5, z: 113, yaw: Math.PI }).pose_(null)
      // The hero leaves him the whole ring: already through, or still waiting.
      run.duel ? st.place(-1.7, 126.6, 0) : st.place(-2.4, 113.5, Math.PI)
      const heurte = (n) => {
        g.gesture('non')
        takeru.choc(0.12, -1, 7.5, 1)
        takeru.pose_('equilibre')
        st.anneaux.ring({ x: takeru.p.x, y: 0.1, z: takeru.p.z }, 3.2, 0xffd27a, 0.45)
        st.poussiere.spray({ ...takeru.p, y: 0.2 }, { count: 16, color: 0xc9b78f, speed: 3, up: 1.4, size: 0.08, life: 0.6 })
        for (const f of [98, 73]) st.bell(f)
        st.after(0.35, () => parle(c.passe[n][0]))
        st.after(1.9, () => parle(c.passe[n][1]))
      }
      const charge = (n) => () => takeru.pose_(null).vers({ x: 0.15, z: C.z - 1.1 }, 9.5, { stop: 0.25, freine: false, done: () => heurte(n) })
      st.film([
        { from: { x: -5.6, y: 1.5, z: 116.2 }, from2: { x: -5, y: 1.4, z: 117.2 }, to: { x: 0.2, y: 1.1, z: 118.4 }, fov: 46, seconds: 4.4, start: charge('un') },
        { from: { x: 1.5, y: 1.9, z: 123.4 }, from2: { x: 1.2, y: 1.7, z: 122.6 }, to: { x: 0.1, y: 0.9, z: 116 }, fov: 42, seconds: 4.4, start: charge('deux') },
        // Nobody says anything. He gets up, and he walks.
        { from: { x: 3.6, y: 1.35, z: 115.4 }, from2: { x: 4.2, y: 1.4, z: 119.6 }, to: { x: 0.6, y: 1.15, z: 116.6 }, to2: { x: 1, y: 1.2, z: 121.6 }, fov: 40, seconds: 4.6, start: () => {
          takeru.halte().pose_(null).mood('calme').vers({ x: 1.35, z: C.z }, 1.9, { stop: 0.2, freine: false, done: () => takeru.vers({ x: 0.8, z: 126.2 }, 1.9, { stop: 0.3, done: () => takeru.face(g.p) }) })
          st.after(2.1, () => { g.pose_('leve'); g.face({ x: 4, z: C.z + 1 }) })
        } },
        { from: { x: -1.7, y: 1.6, z: 122.8 }, from2: { x: -1.3, y: 1.55, z: 123.4 }, to: { x: 0.9, y: 1.35, z: 126 }, fov: 38, seconds: 5.4, start: () => {
          g.pose_(null).face(takeru.p)
          st.after(0.5, () => parle(c.passe.trois[0]))
          st.after(2.4, () => { parle(c.passe.trois[1]); saute() })
        } },
      ], () => {
        takeru.put({ x: 1, z: 126.4, yaw: 0 }).pose_('bras').mood('joie').face(C)
        g.pose_(null).put({ ...C, yaw: 0 })
        run.passe = true
        fin()
      })
    }
    function defi() {
      etape = 'duel'
      t = 0
      calme = 0
      resultat = null
      g.put({ ...C, z: C.z + 1.2, yaw: 0 })
      st.place(C.x, C.z - 2.8, Math.PI)
      leve(true)
      const p = premier()
      if (p === 'ensemble') takeru.put({ x: -4.6, z: 115.2, yaw: Math.PI }).pose_('accroupi').face(C)
      else if (!run.passe) takeru.put({ x: -5.2, z: 115.4, yaw: Math.PI }).pose_('hanches').face(C)
      if (!ctx.fight) { resultat = { won: true }; return }
      duelEnVue(true)
      ctx.fight('examens.genjiro', (won, d = {}) => { duelEnVue(false); resultat = { won, d } }, {
        hp: 100,
        terms: {
          ring: { ...cercle }, limit: 140, late: 'points',
          title: p === 'ensemble' ? 'Un par un. De profil, ça compte pour un.' : 'Les autres tiennent la corde. Toi, tiens bon.',
          verdict: arbitre(p, {
            touche: () => crie(c.touche, 0.6),
            recu: () => crie(c.recu, 0.4),
            palier(i) {
              vague = 1
              attend = { ligne: c.palier[p][i], t: 0 }
              st.bell(i ? 294 : 247)
            },
          }),
        },
      })
    }
    // The advice of the fight and the voices share the bottom of the screen: a
    // voice waits until the advice has been read.
    let attend = null
    const libre = () => globalThis.document?.getElementById?.('fightLesson')?.hidden !== false
    function guette(dt) {
      if (!attend || ((attend.t += dt) < 6 && !libre())) return
      silence = parle(attend.ligne) !== false ? 5 : 0
      calme = 0
      attend = null
    }
    // Somebody shouts from the front row, on behalf of whoever was named there.
    let suite = rang.textes ? [...rang.textes.crie] : [], reprise = 8
    function ameute(dt) {
      if (!suite.length || attend || (reprise -= dt) > 0) return
      const ligne = suite.shift(), a = [...tous, kaede, petite].find((x) => x?.id === ligne[0])
      vague = Math.max(vague, 0.5)
      a?.gesture(ligne[0] === 'kaede' ? 'non' : 'salut')
      attend = { ligne, t: suite.length === rang.textes.crie.length - 1 ? 0 : 6 }
      reprise = duree(ligne[1])
    }
    const calmes = rang.textes ? [...rang.textes.calme, ...c.calme] : c.calme
    // One voice at a time, and never the same twice in a row.
    const dites = new Map()
    function crie(liste, force = 0.3) {
      vague = Math.max(vague, force)
      if (silence > 0 || attend || !libre()) return
      const i = dites.get(liste) ?? Math.floor(Math.random() * liste.length)
      dites.set(liste, (i + 1) % liste.length)
      const [who, text, plus] = liste[i]
      const a = st.acteurs.find?.((x) => x.id === who) ?? tous.find((x) => x.id === who)
      a?.gesture?.('salut')
      if (st.say(who, text, plus) !== false) silence = 4.6
      calme = 0
    }
    function gagne() {
      etape = 'film'
      leve(false)
      run.duel = premier()
      const ensemble = premier() === 'ensemble', suite = () => (premier() === 'hero' && !run.passe ? echange(sortie) : sortie())
      g.put({ ...C, yaw: 0 }).pose_('essouffle').mood('joie')
      st.place(C.x + (ensemble ? 0.5 : 0.2), C.z - 1.7, Math.PI)
      if (ensemble) takeru.put({ x: -0.55, z: C.z - 1.9, yaw: Math.PI }).pose_(null).mood('joie')
      saute()
      for (const [i, f] of [262, 330, 392, 523].entries()) st.after(0.12 * i, () => st.bell(f))
      st.film([
        { from: { x: -2.4, y: 1.5, z: 117.4 }, from2: { x: -1.9, y: 1.45, z: 117.9 }, to: { x: 0.1, y: 1.25, z: C.z }, fov: 38, seconds: 6.8, start: () => {
          st.say(E('genjiro'), c.gagne[0], { urgent: true })
          st.after(3.8, () => { g.pose_(null); g.gesture('salut'); st.say(E('genjiro'), c.gagne[1], { urgent: true }) })
        } },
        ...(ensemble ? [{ from: { x: 3.9, y: 1.4, z: 122.4 }, from2: { x: 3.4, y: 1.4, z: 124.6 }, to: { x: 0, y: 1.1, z: 121.6 }, to2: { x: 0, y: 1.2, z: 126 }, fov: 42, seconds: 6.6, start: () => {
          g.vers({ x: -2.2, z: C.z }, 2, { done: () => g.face({ x: 0, z: 124 }) })
          st.place(0.35, 122.6, Math.PI)
          takeru.put({ x: -0.5, z: 122.4, yaw: Math.PI / 2 }).vers({ x: -0.55, z: 126.4 }, 1.3)
          c.passe.profil.forEach((q, i) => st.after(0.3 + 2.1 * i, () => parle(q)))
        } }] : []),
      ], () => { if (ensemble) run.passe = true; suite() })
    }
    function sortie() {
      etape = 'fin'
      st.place(sud.x, sud.z - 1.4, 0)
    }

    st.etat = () => ({ etape, premier: st.fait('genin.premier'), resultat, takeru: [takeru.p.x, takeru.p.z].map((n) => +n.toFixed(1)) })
    st.aide = () => ({})
    return {
      update(dt, time, input) {
        const film = st.update(dt, time, input), h = st.hero()
        corder(dt)
        hen.pose(time, dt, 0, 'assise')
        if (retenue-- > 0) { st.place(0.4, 113.2, Math.PI); return { hold: true } }
        if (etape === 'accueil') {
          etape = 'parole'
          // Closed after the duel was won: it is not fought twice.
          if (run.duel) { gagne(); return { hold: true } }
          if (run.prix) { run.passe || premier() !== 'takeru' ? defi() : echange(defi); return { hold: true } }
          takeru.face(h)
          accueil(() => st.parler('examens.genin.prix', () => {
            run.prix = true
            premier() === 'takeru' ? echange(defi) : defi()
          }))
        }
        if (st.enScene || etape === 'parole') return film ?? { hold: true }
        if (film) return film
        if (etape === 'duel') {
          if (!resultat) return { hold: true }
          const { won, d } = resultat
          resultat = null
          if (won) { gagne(); return { hold: true } }
          if (d?.refused) {
            // No room was found: clear the middle and ask once more, then move on.
            if (++refus > 1) { run.refuse = true; gagne() } else defi()
            return { hold: true }
          }
          run.tombes = (run.tombes || 0) + 1
          return { failed: c.perdu }
        }
        if (etape === 'fin') return { done: true }
        return { hold: true }
      },
      // The world waits during a duel. These do not.
      watch(dt, time) {
        st.update(dt, time, {})
        guette(dt)
        ameute(dt)
        corder(dt)
        const h = st.hero()
        t += dt
        silence -= dt
        calme += dt
        vague = Math.max(0, vague - dt * 0.7)
        for (const a of [...tous, takeru]) if (a !== takeru || premier() !== 'ensemble') a.face(h)
        if (premier() === 'ensemble') takeru.face(C)
        hen.pose(time, dt, vague > 0.5 ? 1 : 0, vague > 0.5 ? 'vole' : 'assise')
        if (t > 1.5 && ecart(h, C) > R - 1.3) crie(c.bord, 0.5)
        else if (calme > 9) crie(calmes)
      },
      clear() {
        duelEnVue(false)
        rang.clear()
        hen.dispose()
        st.clear()
      },
    }
  },
}
