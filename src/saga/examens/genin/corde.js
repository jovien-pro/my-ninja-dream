import { V, clamp } from '../../../geo.js'
import { plateau, ecart, nomDe } from '../outils/plateau.js'
import { lien, traction } from '../outils/lien.js'
import { plateforme, traversin, bascule, palissade, potence, levis } from '../modeles/parcours.js'
import { poule } from '../modeles/poule.js'
import { E, noms, allure, paires } from './troupe.js'
import { cris } from '../textes/genin.js'

// Round two. Seven metres of rope between you and the person whose name you
// carry, and a river. Nobody crosses alone, except those who untie.
const c = cris.corde
const bas = 2.4, haut = 9.2, loin = 8.6, eau = -0.62
export const rive = { x: 41, z: 15.4 }
const etapes = ['traversins', 'bascule', 'balancier', 'passerelle']
// What tying yourself to each of them changes.
const nature = {
  takeru: { v: 7.6, avance: 5.4, poids: 1, force: 1.1, seuil: 9, jamais: false },
  setsu: { v: 7, avance: 5.6, poids: 0.9, force: 0.95, seuil: 9, jamais: true },
  yuzu: { v: 6.6, avance: 4, poids: 0.45, force: 0.6, seuil: 7, jamais: false },
  gonta: { v: 4.6, avance: 2.6, poids: 2, force: 1.6, seuil: 16, jamais: false },
  jubei: { v: 4.8, avance: 3.6, poids: 1.1, force: 0.8, seuil: 9, jamais: false },
  nene: { v: 6.8, avance: 4.4, poids: 1.7, force: 1.5, seuil: 13, jamais: false },
  ritsu: { v: 6, avance: 4, poids: 1.1, force: 0.9, seuil: 9, jamais: false },
}
const D = [
  { x: 8.5, z: 24, w: 2.1, d: 2.6, y: bas }, { x: 15.9, z: 24, w: 5.4, d: 1.45, y: bas }, { x: 24.2, z: 24.2, w: 3.1, d: 3.6, y: bas },
  { x: 22.6, z: 28.3, w: 1, d: 0.95, y: 5 }, { x: 27.7, z: 24, w: 2.5, d: 2.7, y: haut }, { x: 40.7, z: 25.6, w: 1.9, d: 2.7, y: loin },
]
const marches = [
  { x: 43.7, z: 27, y: 7.9 }, { x: 45.7, z: 27, y: 7.2 }, { x: 47.6, z: 27, y: 6.5 }, { x: 49.4, z: 24.3, y: 5.8, w: 1.05, d: 3.8 },
  { x: 47.4, z: 21.4, y: 5.1 }, { x: 45.4, z: 21.4, y: 4.4 }, { x: 43.4, z: 21.4, y: 3.7 },
].map((m) => ({ w: 0.98, d: 1.05, ...m }))
const fin = { x: 41, z: 21, w: 1.4, d: 1.65, y: 3 }
const ancre = { x: 34.6, y: 16.2, z: 24 }
const bout = { bas: { x: 22.6, z: 21.8 }, haut: { x: 22.6, z: 26.4 } }

export default {
  id: 'corde',
  name: 'La corde',
  goal: 'Traverse la rivière avec la personne dont tu portes le nom.',
  start(ctx) {
    const st = plateau(ctx, 'corde'), { run } = st, nom = run.nom || (run.nom = 'takeru'), moi = nature[nom], autres = run.paires || (run.paires = paires(nom))
    let ou = Math.min(3, run.corde || 0), mode = 'libre', t = 0, pend = null, tire = null, vol = null, pendule = null, defait = 0, texte = '', noue = !run.denouee, cale = 0, essais = 0, chute = 0, clos = false, sacs = [], attente = 0

    // ------------------------------------------------------------ The course
    const planche = (q, i) => ({ x: q.x, z: q.z, w: q.w, d: q.d, h: q.y, a: 0, deck: true })
    for (const [i, q] of D.entries()) plateforme(st.root, st.mat, { ...q, i, along: q.w > q.d ? 'x' : 'z' })
    plateforme(st.root, st.mat, { x: 5.7, z: 24, w: 0.95, d: 1.1, y: 1.8, pieds: false, i: 31 })
    palissade(st.root, st.mat, { x: 25.34, z: 24, y0: bas, y1: haut, d: 2.6 })
    ctx.solids?.([...D.map(planche), { x: 5.7, z: 24, w: 0.95, d: 1.1, h: 1.8, a: 0, deck: true }, { x: 25.44, z: 24, w: 0.24, d: 2.7, h: haut - 0.6, a: 0 }])
    sacs = [12.9, 16, 19.1].map((x, i) => ({ x, ...traversin(st.root, st.mat, { x, y: bas, z: 24, i }), f: [1.62, 1.9, 2.2][i], o: i * 1.9, a: 0 }))
    const levier = bascule(st.root, st.mat, { x: 22.6, z: 24.1, y: bas })
    levier.set(-1)
    potence(st.root, st.mat, { x: ancre.x, z: ancre.z, y: ancre.y })
    const pieces = marches.map((q, i) => ({ ...q, g: plateforme(st.root, st.mat, { ...q, i: i + 40, along: 'z', pieds: true }), retire: ctx.solids?.([planche(q)]), t: -1, v: 0 }))
    plateforme(st.root, st.mat, { ...fin, i: 60, along: 'z' })
    ctx.solids?.([planche(fin)])
    const pont = levis(st.root, st.mat, { x: fin.x, y: fin.y - 0.02, z: fin.z - fin.d })
    let bascule_ = 0, tombe = false
    pont.rotation.x = 1.32

    // ------------------------------------------------------------ The people
    const depart = [{ x: 7.4, z: 24.6, y: bas }, { x: 23.4, z: 23.4, y: bas }, { x: 27.2, z: 24.8, y: haut }, { x: 40.2, z: 25.4, y: loin }]
    const lieu = depart[ou], ami = st.acteur(E(nom), { x: lieu.x + 1.1, y: lieu.y, z: lieu.z - 1.3, yaw: -Math.PI / 2 })
    ami.libre = false
    ami.mood(allure[nom].humeur)
    let retenue = 4
    const pose = (q, yaw = -Math.PI / 2) => st.place(q.x, q.z, yaw, q.y)
    pose(lieu)
    const isao = st.acteur(E('isao'), ou ? { x: 39, z: 15.8, yaw: Math.PI } : { x: 9.9, y: bas, z: 25.6, yaw: Math.PI / 2 })
    isao.libre = false
    const taille = (a) => ({ x: a.p.x, y: a.p.y + 0.98, z: a.p.z })
    const ceinture = () => { const h = st.hero(); return { x: h.x, y: h.y + 1, z: h.z } }
    const fil = lien(st, ceinture, () => taille(ami), { longueur: 7 })
    if (!noue) { fil.denoue(); fil.show(false) }
    let hen = null
    const avecPoule = [nom, ...autres.flat()].includes('ritsu')
    // The three other ropes. The first one gets into trouble, at the corner.
    const cordees = autres.map((duo, i) => {
      const base = [{ x: 9.8, z: 22.4 }, { x: 6.9, z: 22.3 }, { x: 8.4, z: 26 }][i]
      const gens = duo.map((n, k) => { const a = st.acteur(E(n), { x: base.x + k * 0.9, y: bas, z: base.z, yaw: -Math.PI / 2 }); a.libre = false; a.mood(allure[n].humeur); return a })
      const f = lien(st, () => taille(gens[0]), () => taille(gens[1]), { longueur: 6, n: 18, color: 0xc9a25a })
      return { i, duo, gens, f, k: -1, attend: [3.5, 0.4, 9][i], etat: 'route' }
    })
    const perdus = cordees[0]
    const chemin = [
      { x: 11.4, y: bas }, { x: 14.4, y: bas }, { x: 17.5, y: bas }, { x: 21.4, y: bas }, { x: 26.4, y: haut, saut: 5.4 }, { x: 29.2, y: haut },
      { x: 39.8, y: loin, z: 25.4, saut: 4 }, { x: 43.7, z: 27, y: 7.9 }, { x: 47.6, z: 27, y: 6.5 }, { x: 49.4, z: 24.6, y: 5.8 },
      { x: 47.4, z: 21.4, y: 5.1 }, { x: 43.4, z: 21.4, y: 3.7 }, { x: 41, z: 20.6, y: 3 }, { x: 38 , z: 15, y: 0, saut: 2 },
    ].map((q) => ({ z: 24, ...q }))
    function avance(q, dt) {
      if (q.etat !== 'route') return
      if ((q.attend -= dt) > 0 || q.gens.some((a) => a.enAir)) return
      const vise = chemin[q.k + 1]
      if (!vise) { q.etat = 'arrive'; q.gens.forEach((a, i) => a.pose_(['essouffle', 'assis'][i])); return }
      // The planks may be gone, and pair one stops where it falls.
      if (q.k === 5 && q.i === 2 && ou < 2) return
      if (q.k >= 6 && q.i === 2) { q.etat = 'arrive'; return }
      if (q.i === 0 && q.k === 9) return accroche()
      q.k++
      q.gens.forEach((a, i) => {
        const but = { x: vise.x - (i ? 0.9 : 0), y: vise.y, z: vise.z + (i ? 0.7 : -0.3) }
        const loin_ = ecart(a.p, but) > 5 || Math.abs(but.y - a.p.y) > 1 || vise.saut
        st.after(i * 0.45, () => (loin_ ? a.saute(but, { haut: vise.saut || 1.3 }) : a.vers(but, 5.4)))
      })
      q.attend = vise.saut ? 2.7 : 1.35 + 0.3 * q.i
    }
    const crochet = { x: 50.75, z: 24.8, y: 5.8 }
    function accroche() {
      perdus.etat = 'pendus'
      perdus.f.passe = V(crochet.x, crochet.y + 0.1, crochet.z)
      for (const a of perdus.gens) a.mood('peur')
      st.poussiere.spray(crochet, { count: 24, color: 0xc9b35e, speed: 3, up: 2, size: 0.08 })
    }
    function balance(time) {
      if (perdus.etat !== 'pendus' && perdus.etat !== 'monte') return
      const k = perdus.monte || 0
      perdus.gens.forEach((a, i) => {
        a.attitude = i ? 'ballotte' : 'pendu'
        const s = Math.sin(time * 1.4 + i * 2)
        a.tenu = { x: crochet.x + 0.25 * s, z: crochet.z + (i ? 0.95 : -0.75) + 0.2 * s, y: crochet.y - (i ? 3.5 : 2.6) + k * 2.7, yaw: Math.PI / 2 + 0.5 * s, air: true, speed: 0 }
      })
    }

    // ----------------------------------------------------- Falling, hauling
    const place2 = () => [{ x: 10.6, z: 24, y: bas }, { x: 23.6, z: 24, y: bas }, { x: 27, z: 24, y: haut }, { x: 40.4, z: 25.4, y: loin }][ou]
    function heroTombe() {
      const h = st.hero()
      run.chutes = (run.chutes || 0) + 1
      st.poussiere.spray({ x: h.x, y: eau, z: h.z }, { count: 60, color: 0xdff4fb, power: 1.3, speed: 4, up: 7, size: 0.1, life: 0.9 })
      st.bell(196)
      if (!noue || pend || ami.tenu?.air) return (chute = 1)
      // Hands get tired. Five times in the same place is one too many.
      if (++prises > 5) return (chute = 2)
      // The other one holds. That is what the rope is for.
      const d = Math.max(0.5, ecart(h, ami.p)), k = Math.min(1, 2.7 / d)
      const cote = Math.abs(ami.p.z - 24) < 3 ? (h.z >= ami.p.z ? 1 : -1) : 1
      const flanc = bord(ami.p, cote)
      mode = 'pend'
      pend = { k: 0, t: 0, x: ami.p.x + (h.x - ami.p.x) * k * 0.4, z: flanc, y: ami.p.y }
      ami.halte()
      ami.pose_('tire')
      ami.face({ x: pend.x, z: pend.z })
      fil.secoue()
      st.dire(E(nom), c.toi[nom], { every: 1, urgent: true })
    }
    // Where the deck stops, on one side.
    function bord(p, cote) {
      let z = p.z
      for (let i = 0; i < 40 && st.floor(p.x, z, p.y + 0.3) > p.y - 1; i++) z += 0.15 * cote
      return z + 0.35 * cote
    }
    let faible = null, prises = 0
    function amiTombe(pourquoi) {
      if (faible || !noue || mode !== 'libre') return
      run.sauves = (run.sauves || 0) + 1
      const h = st.hero(), cote = ami.p.z >= 24 ? 1 : -1
      faible = { x: ami.p.x, z: bord(ami.p, cote), y: ami.p.y, retour: { x: ami.p.x, y: ami.p.y, z: ami.p.z }, t: 0 }
      ami.mood('peur')
      ami.pose_('pendu')
      fil.secoue()
      st.burst(ami.p)
      st.bell(174)
      st.dire(E(nom), c.tombe[nom], { every: 1, urgent: true })
      st.game.sim?.recoil?.(V(faible.x - h.x, 0, faible.z - h.z).normalize(), 5)
      mode = 'hisse'
      tire = traction(st, {
        force: moi.poids > 1.5 ? 0.76 : moi.poids < 0.6 ? 1.6 : 1,
        fini() {
          mode = 'libre'
          const f = faible
          faible = null
          ami.tenu = null
          ami.pose_(null)
          ami.put(f.retour)
          ami.mood('joie')
          st.anneaux.ring(ami.p, 3, 0xffd27a, 0.6)
          st.dire(E(nom), c.hisse[nom], { every: 1, urgent: true })
        },
      })
    }

    // ------------------------------------------------------------ The four places
    const scenes = {
      traversins: {
        but: () => 'Traverse entre deux balancements. La corde fait sept mètres.',
        update(dt, time, input) {
          const h = st.hero()
          for (const [i, s] of sacs.entries()) {
            if (s.frappe > 0) s.frappe -= dt
            const zone = Math.abs(h.x - s.x) < 0.95 && h.y < bas + 3 && h.y > bas - 0.5, z = 24 + 6 * Math.sin(s.a)
            if (zone && Math.abs(h.z - z) < 0.98 && !(s.frappe > 0) && mode === 'libre') {
              s.frappe = 1.2
              const sens = Math.sign(s.va) || 1
              st.burst({ x: h.x, y: h.y + 1.2, z: h.z })
              st.bell(147)
              run.coups = (run.coups || 0) + 1
              vol = { a: { ...h }, b: { x: h.x, y: eau, z: 24 + sens * 4.6 }, t: 0, T: 0.75, h: 1.6, fini: heroTombe, yaw: h.yaw }
              mode = 'vol'
            }
            // The first time the straw finds the other one, whoever it is, except her.
            if (!run.premiere && i === 1 && !moi.jamais && ami.p.x > s.x - 1.2 && Math.abs(z - ami.p.z) < 1 && mode === 'libre' && ecart(h, ami.p) < 6.6 && h.y < bas + 0.4 && h.grounded) {
              run.premiere = true
              amiTombe()
            }
          }
          if (h.x > 21.6 && (!noue || ami.p.x > 21) && mode === 'libre') passe(1)
        },
        ami(dt) {
          const h = st.hero(), tete = run.tete === 'autre' ? moi.avance : 1.2
          // Waits before each sack, goes when it has just left.
          let but = Math.min(22, h.x + (noue ? tete : -4))
          for (const s of sacs) {
            const dedans = Math.abs(ami.p.x - s.x) < 1.3, libre = Math.abs(s.a) > 0.36 && s.a * s.va > 0
            if (!dedans && ami.p.x < s.x && but > s.x - 1.5 && !(libre || (!run.premiere && s === sacs[1] && !moi.jamais))) but = Math.min(but, s.x - 1.5)
            else if (dedans) but = Math.max(but, s.x + 1.5)
          }
          suit({ x: but, y: bas, z: 24 + (h.z > 24 ? -0.55 : 0.55) }, dt)
        },
        aide() {
          const h = st.hero()
          for (const s of sacs) if (h.x < s.x + 1.05 && h.x > s.x - 2.2) {
            const libre = Math.abs(s.a) > 0.3 && s.a * s.va > 0, dedans = h.x > s.x - 1.05
            return dedans || libre ? { go: { x: s.x + 1.6, y: bas, z: 24 }, sprint: true } : { go: { x: s.x - 1.5, y: bas, z: 24 }, stop: 0.3 }
          }
          return ami.p.x < h.x - 5 ? {} : { go: { x: 23, y: bas, z: 24 }, sprint: false }
        },
      },
      bascule: {
        but: () => (cale === 2 ? '' : 'Un sur la planche, l’autre saute du perchoir. Le mur se passe par les airs.'),
        update(dt, time) {
          const h = st.hero()
          // Legs alone can do it too. Then the other one is still below.
          if (!this.haut && mode === 'libre' && h.y > haut - 0.4 && h.x > 25.4 && h.grounded) { this.haut = 'hero'; run.lance = 'escalade' }
          if (this.haut) {
            // One is up. The other one hangs on the rope.
            if (this.haut === 'hero' && mode === 'libre' && h.y > haut - 0.4) {
              if (!noue) return this.seul(dt)
              const pres = h.x < 26.9
              texte = pres ? '' : 'Reviens au bord : quelqu’un attend en bas.'
              if (pres && h.grounded) {
                faible = { x: 24.9, z: 24, y: haut, bas, retour: { x: 26.2, y: haut, z: 25 }, t: 0, mur: true }
                ami.pose_('pendu')
                mode = 'hisse'
                tire = traction(st, { force: moi.poids > 1.5 ? 0.76 : moi.poids < 0.6 ? 1.6 : 1, fini: () => { faible = null; mode = 'libre'; ami.tenu = null; ami.pose_(null); ami.put({ x: 26.2, y: haut, z: 25 }); st.dire(E(nom), c.hisse[nom], { every: 1, urgent: true }); passe(2) } })
                st.dire(E(nom), c.tombe[nom], { every: 1, urgent: true })
              }
            }
            if (this.haut === 'ami' && mode === 'libre' && h.y < haut - 1) {
              texte = 'La corde pend le long du mur. Va dessous.'
              if (h.x > 24.2 && Math.abs(h.z - 24) < 1.2) {
                mode = 'pend'
                pend = { k: 0, t: 0, x: 24.9, z: 24, y: haut, bas, mur: true }
                ami.pose_('tire')
                ami.face({ x: 24, z: 24 })
                st.dire(E(nom), c.toi[nom], { every: 1, urgent: true })
              }
            } else if (this.haut === 'ami' && mode === 'libre' && h.grounded) passe(2)
            return
          }
          const surBas = ecart(h, bout.bas) < 0.9 && h.y < bas + 0.6
          // The hero comes down on the high end.
          this.vy = (h.y - (this.y ?? h.y)) / dt
          this.y = h.y
          if (mode === 'libre' && ecart(h, bout.haut) < 1.05 && h.y < bas + 2.5 && h.y > bas - 0.1 && this.vy < -4 && !(this.repos > 0)) {
            this.repos = 1
            const force = Math.sqrt(this.vy ** 2 + 52 * Math.max(0, h.y - bas - 0.9))
            levier.set(1)
            st.after(0.5, () => levier.set(-1))
            st.burst({ x: bout.haut.x, y: bas + 0.5, z: bout.haut.z })
            st.bell(131)
            if (ecart(ami.p, bout.bas) < 1) {
              if (force >= moi.seuil) this.lanceAmi()
              else {
                ami.saute({ x: bout.bas.x, y: bas, z: bout.bas.z }, { haut: 1.3, secondes: 0.7 })
                st.say(E(nom), nom === 'gonta' ? 'Pardon. Je suis lourd. Saute de plus haut.' : 'Plus haut. Saute vraiment, avec les genoux.', { urgent: true })
              }
            }
          }
          this.repos = Math.max(0, (this.repos || 0) - dt)
          texte = !noue ? 'Personne pour faire contrepoids. Il reste les mains : grimpe.' : surBas ? 'Ne bouge plus. ' + nomDe(E(nom)) + ' monte au perchoir.' : ecart(h, D[3]) < 1.4 && h.y > 4.6 ? 'Saute sur le bout levé de la planche.' : 'Choisis : la cible du bas pour t’envoler, ou le perchoir pour lancer.'
          if (surBas) this.pret = (this.pret || 0) + dt
          else this.pret = 0
        },
        lanceAmi() {
          this.haut = 'ami'
          run.lance = 'ami'
          ami.saute({ x: 26.3, y: haut, z: 23.4 }, { haut: 3.4, secondes: 1.45, done: () => { ami.gesture('appelle'); ami.face(st.hero()) } })
          st.anneaux.ring({ ...bout.bas, y: bas }, 4, 0xffe2b0, 0.6)
        },
        lanceHero() {
          this.haut = 'hero'
          run.lance = 'hero'
          const h = st.hero()
          levier.set(1)
          st.after(0.6, () => levier.set(-1))
          st.bell(131)
          st.burst({ ...bout.bas, y: bas + 0.4 })
          mode = 'vol'
          vol = { a: { ...h }, b: { x: 26.6, y: haut, z: 23.6 }, t: 0, T: nom === 'gonta' ? 2.1 : 1.4, h: nom === 'gonta' ? 12 : 4.2, yaw: -Math.PI / 2, fini() { mode = 'libre' } }
        },
        ami(dt) {
          const h = st.hero()
          if (this.haut || ami.enAir) return
          const surHaut = ecart(h, D[3]) < 1.6 && h.y > 4.2
          if (this.pret > 0.5 || this.monte) {
            // Climbs, breathes, jumps.
            if (!this.monte) { this.monte = 1; ami.vers({ x: 22.6, z: 27.2 }, moi.v, { done: () => ami.saute({ x: D[3].x, y: D[3].y, z: D[3].z }, { haut: 1.4, done: () => { this.monte = 2; this.t = 0; ami.face(bout.haut) } }) }) }
            if (this.monte === 2 && (this.t += dt) > 0.75) {
              this.monte = 3
              ami.saute({ x: bout.haut.x, y: bas + 0.35, z: bout.haut.z }, {
                haut: 2.4, secondes: 1.05, done: () => {
                  this.monte = 0
                  if (this.pret > 0) this.lanceHero()
                  else { levier.set(1); st.after(0.6, () => levier.set(-1)); st.say(E(nom), 'Il fallait rester sur la cible. J’ai sauté pour rien. J’ai très bien sauté.', { urgent: true }) }
                  ami.saute({ x: 23.8, y: bas, z: 24.6 }, { haut: 0.9 })
                },
              })
            }
            return
          }
          suit(surHaut || (run.tete === 'autre' && !(ecart(h, bout.bas) < 2)) ? { ...bout.bas, y: bas } : { x: 24.2, y: bas, z: 24.4 }, dt, 0.25)
        },
        // Without a rope, the other one takes the long way, and says nothing.
        seul() { ami.put({ x: 26.2, y: haut, z: 25 }); passe(2) },
        aide() {
          const h = st.hero()
          if (this.haut === 'hero') return h.y > haut - 0.4 ? { go: { x: 26.2, y: haut, z: 23.6 } } : {}
          if (this.haut === 'ami') return { go: { x: 25, y: bas, z: 24 } }
          if (!noue) return { go: { x: 27.6, y: haut, z: 24 }, sprint: true }
          if (run.tete !== 'autre') return ecart(h, bout.bas) > 0.5 ? { go: { ...bout.bas, y: bas }, sprint: false } : {}
          if (h.y > 4.7 && ecart(h, D[3]) < 1.5) return ecart(ami.p, bout.bas) < 0.9 ? { go: { ...bout.haut, y: bas }, jump: h.grounded, sprint: false } : {}
          return h.y > 5.2 && h.z > 25 ? { go: { ...bout.haut, y: bas }, sprint: false } : { go: { x: D[3].x, y: D[3].y, z: D[3].z }, sprint: false }
        },
      },
      balancier: {
        but: () => 'La corde passe dans l’anneau. Élance-toi, puis tiens bon pour l’autre.',
        update(dt, time, input) {
          const h = st.hero()
          if (this.traverse) {
            // The other one swings. Hold while the rope is tight.
            const q = this.traverse
            q.t += dt
            const k = q.t / 2.6, a = -0.74 * Math.cos(Math.min(1, k) * Math.PI)
            q.tendu = clamp(1 - Math.abs(k - 0.5) * 2.4)
            const tient = input.held || input.pressed
            if (tient) q.tenu = (q.tenu || 0) + dt
            else if (q.t > 0.5 && q.t < 2.2) q.lache = (q.lache || 0) + dt
            const mou = Math.min(2.4, (q.lache || 0) * 3.2)
            ami.pose_('pendu')
            ami.tenu = { x: ancre.x + 6.9 * Math.sin(a), y: ancre.y - 6.9 * Math.cos(a) - 1 - mou, z: 24.4, yaw: -Math.PI / 2, air: true, speed: 0 }
            fil.passe = V(ancre.x, ancre.y, ancre.z)
            fil.longueur = 13
            texte = st.touche() + ' maintenu : tiens la corde'
            if (q.t > 2.6) {
              this.traverse = null
              fil.passe = null
              fil.longueur = 7
              ami.tenu = null
              if (mou > 1.3) {
                ami.put({ x: 39.6, y: loin, z: 24.6 })
                ou === 2 && amiTombe()
                this.apres = true
              } else {
                ami.put({ x: 39.8, y: loin, z: 24.4 })
                ami.pose_(null)
                st.anneaux.ring(ami.p, 3, 0xffd27a)
                this.fini = true
              }
            }
            return { hold: true, meter: q.tendu, view: { from: { x: h.x + 4.6, y: h.y + 3.2, z: 20.4 }, to: { x: 35.5, y: 9.6, z: 24.2 }, fov: 58 } }
          }
          if (pendule) return swing(dt, input)
          if ((this.fini || (this.apres && !faible)) && mode === 'libre') return passe(3)
          if (mode !== 'libre') return
          if (h.x > 38.6 && h.y > loin - 0.5) {
            if (!noue) { if ((this.seul = (this.seul || 0) + dt) > 0.6) { passe(3) } return }
            if ((this.pause = (this.pause || 0) + dt) < 0.9) { texte = nomDe(E(nom)) + ' s’élance. Prépare tes mains.'; return }
            this.traverse = { t: 0 }
            st.dire(E(nom), c.tendu[nom], { every: 1 })
            return
          }
          const pret = h.x > 28.6 && h.y > haut - 0.5
          texte = pret ? st.touche() + ' : s’élancer' : 'Avance jusqu’au bord.'
          if (pret && input.pressed) {
            pendule = { a: -0.72, v: 0, L: 7.6, t: 0 }
            essais++
            mode = 'pendule'
            st.bell(392)
          }
        },
        ami(dt) {
          if (this.traverse || st.hero().x > 32) return
          suit({ x: Math.min(29, st.hero().x + 0.4), y: haut, z: 25.3 }, dt, 0.4)
        },
        aide() {
          if (this.traverse) return { act: true, hold: true }
          if (pendule) {
            const b = envol()
            return { y: Math.sign(pendule.v) || 1, act: b.x > 39.6 }
          }
          const h = st.hero()
          return h.x > 38.6 ? {} : h.x > 28.7 ? { act: true } : { go: { x: 29.6, y: haut, z: 24 }, sprint: false, stop: 0.3 }
        },
      },
      passerelle: {
        but: () => (perdus.etat === 'pendus' && !run.deux ? 'Tout se décroche. Quelqu’un appelle, au coin.' : 'Descends avant que les planches ne tombent.'),
        update(dt, time, input) {
          const h = st.hero()
          if (!this.parti && marches.some((m) => Math.abs(h.x - m.x) < 1.1 && Math.abs(h.z - m.z) < 1.2 && h.y > 3)) {
            this.parti = true
            this.t = 0
            st.dire(E(perdus.duo[0]), c.deux.appel, { every: 1, urgent: true })
          }
          if (perdus.etat !== 'pendus' && perdus.etat !== 'monte' && !run.deux && !perdus.fait) { perdus.fait = true; perdus.gens.forEach((a) => a.halte()); accroche() }
          if (this.parti) {
            this.t += dt
            pieces.forEach((q, i) => {
              if (q.t < 0 && this.t > (i < 3 ? 1.9 + i * 1.3 : i === 3 ? 13.5 : 15.2 + (i - 4) * 1.3)) { q.t = 0; st.bell(110) }
              if (q.t < 0) return
              q.t += dt
              if (q.t < 0.8) q.g.position.set(q.x + 0.05 * Math.sin(time * 60 + i), q.y - 0.05 * Math.abs(Math.sin(time * 31)), q.z)
              else {
                if (q.retire) { q.retire(); q.retire = null; st.poussiere.spray(q, { count: 26, color: 0xc9b35e, speed: 3, up: 2, size: 0.09 }) }
                q.v += 20 * dt
                q.g.position.y -= q.v * dt
                q.g.rotation.x += dt * (0.7 + (i % 3) * 0.3)
                if (q.g.position.y < eau - 8) q.g.visible = false
                else if (!q.plouf && q.g.position.y < eau) { q.plouf = true; st.poussiere.spray({ x: q.x, y: eau, z: q.z }, { count: 50, color: 0xdff4fb, power: 1.3, speed: 4, up: 8, size: 0.11, life: 1 }); st.bell(98) }
              }
            })
            if (perdus.etat === 'pendus' && pieces[3].t > 0.8) {
              // Too late for them. The river is not deep, the shame is.
              perdus.etat = 'eau'
              perdus.f.passe = null
              run.deux = this.vu ? 'laisses' : 'tombes'
              perdus.gens.forEach((a, i) => { a.tenu = null; a.pose_(null); a.saute({ x: 47 - i, y: eau - 0.5, z: 24 + i }, { haut: 0.4, secondes: 0.7, done: () => a.saute({ x: 44 - i * 1.4, y: 0, z: 15.6 }, { haut: 2.4, secondes: 1.7, done: () => a.pose_('essouffle') }) }) })
              st.dire(E(perdus.duo[1]), c.deux.passe, { every: 1, urgent: true })
            }
          }
          const coin = h.x > 48.1 && h.z > 22 && h.z < 27.6
          if (coin) this.vu = true
          if (perdus.etat === 'pendus' && coin && mode === 'libre') {
            texte = st.touche() + ' : les remonter'
            if (input.pressed) {
              perdus.etat = 'monte'
              mode = 'hisse'
              ami.vers({ x: 49.6, z: 25.4 }, moi.v, { done: () => ami.pose_('tire').face(crochet) })
              tire = traction(st, {
                force: 0.8, fini() {
                  mode = 'libre'
                  ami.pose_(null)
                  perdus.etat = 'sauves'
                  perdus.f.passe = null
                  run.deux = 'sauves'
                  perdus.gens.forEach((a, i) => { a.tenu = null; a.pose_(null); a.mood('joie'); a.put({ x: 49.3, y: 5.8, z: 23.6 + i * 1.1 }) })
                  st.dire(E(perdus.duo[0]), c.deux.merci, { every: 1, urgent: true })
                  // The planks wait for nobody, but they are polite with four.
                  pieces.forEach((q, i) => i > 2 && q.t < 0 && (q.t = -1))
                  st.passerelle.t = Math.min(st.passerelle.t, 11.6)
                },
              })
            }
          } else texte = ''
          if (perdus.etat === 'monte') perdus.monte = tire?.k ?? 1
          // The last board wants two people.
          const sur = (q) => Math.abs(q.x - fin.x) < 1.6 && q.z < fin.z - 0.1 && q.z > fin.z - fin.d - 0.5 && Math.abs(q.y - fin.y) < 0.9
          const poids = +sur(h) + +sur(ami.p) + perdus.gens.filter((a) => sur(a.p)).length
          if (sur(h)) {
            texte = poids > 1 ? 'Poussez ensemble !' : noue ? 'Il faut être deux. ' + nomDe(E(nom)) + ' arrive.' : 'Trop lourde pour une seule personne.'
            if (poids < 2 && !noue) st.dire(E('isao'), c.denoue.slice(1), { every: 30 })
          }
          if (poids > 1 && !tombe) bascule_ += dt * 0.55 * poids
          if (bascule_ > 1 && !tombe) {
            tombe = true
            this.chutePont = 0
            st.bell(82)
          }
          if (tombe) {
            this.chutePont = Math.min(1, this.chutePont + dt * (0.6 + this.chutePont * 3.4))
            pont.rotation.x = 1.32 - (1.32 + 0.55) * this.chutePont ** 2
            if (this.chutePont >= 1 && !this.pose_) {
              this.pose_ = true
              ctx.solids?.(Array.from({ length: 7 }, (_, i) => ({ x: fin.x, z: fin.z - fin.d - 0.36 - i * 0.74, w: 1.1, d: 0.4, h: fin.y - 0.2 - i * 0.44, a: 0, deck: true })))
              st.poussiere.spray({ x: fin.x, y: 0.1, z: 15 }, { count: 60, color: 0xc9b78f, speed: 6, up: 3, size: 0.12, life: 1 })
              for (const f of [65, 98]) st.bell(f)
            }
          } else pont.rotation.x = 1.32 - bascule_ * 0.16 + (poids ? 0.012 * Math.sin(time * 30) : 0)
          if (this.pose_ && h.z < 17.3 && h.y < 0.8 && mode === 'libre') termine()
        },
        ami(dt) {
          const h = st.hero()
          if (perdus.etat === 'monte' || ami.enAir) return
          if (!noue) {
            // Alone, cautious, wet to the knees. Nine long seconds.
            if (Math.abs(h.x - fin.x) < 1.6 && h.y < 3.6) this.solitude = (this.solitude || 0) + dt
            if (this.solitude > 9 && !this.revient) { this.revient = true; ami.put({ x: 36.4, y: eau, z: 19 }); ami.saute({ x: 41.6, y: fin.y, z: 20.2 }, { haut: 2.2, done: () => ami.pose_('essouffle') }) }
            return
          }
          if (this.pose_ && h.z < 19) { ami.vers({ x: 42.2, z: 15.4 }, 5); return }
          const route = [{ x: 41.4, z: 26, y: loin }, ...marches, { x: fin.x + 0.6, z: 20, y: fin.y }]
          // Always the next board, never the one that shakes.
          this.i ??= 0
          const ici = route.reduce((b, q, i) => (Math.hypot(h.x - q.x, h.z - q.z, h.y - q.y) < Math.hypot(h.x - route[b].x, h.z - route[b].z, h.y - route[b].y) ? i : b), 0)
          const secoue = this.i > 0 && pieces[this.i - 1]?.t >= 0
          const vise = Math.min(route.length - 1, Math.max(ici + (run.tete === 'autre' ? 1 : 0), secoue ? this.i + 1 : 0))
          if (this.i < vise && !ami.enAir && (this.souffle = (this.souffle || 0) - dt) <= 0) {
            this.i++
            this.souffle = nom === 'gonta' ? 0.5 : 0.24
            const q = route[this.i]
            ami.saute({ x: q.x + 0.35, y: q.y, z: q.z + (this.i > 3 ? 0.4 : -0.4) }, { haut: 1, secondes: moi.v > 6 ? 0.42 : 0.6 })
          }
        },
        aide() {
          const h = st.hero()
          if (this.pose_) return { go: { x: 41, y: 0, z: 14.6 }, sprint: false }
          if (perdus.etat === 'pendus' && h.x > 48.3 && h.z > 23 && h.z < 27) return { act: true }
          const route = [...marches.slice(0, 4), { ...marches[3], z: 21.6 }, ...marches.slice(4), { x: fin.x, z: 20, y: fin.y }]
          this.r ??= 0
          while (this.r < route.length - 1 && Math.hypot(h.x - route[this.r].x, h.z - route[this.r].z) < 0.9) this.r++
          return { go: { ...route[this.r], y: Math.min(h.y, route[this.r].y) }, sprint: false, stop: 0.3 }
        },
      },
    }
    st.passerelle = scenes.passerelle

    function suit(q, dt, stop = 0.35) {
      if (ami.enAir) return
      const d = ecart(ami.p, q)
      if (d > stop) ami.vers(q, d > 3 ? moi.v : Math.min(moi.v, 2 + d * 2), { stop: stop * 0.7 })
      else { ami.halte(); ami.face(st.hero()) }
    }
    function passe(n) {
      if (ou >= n) return
      ou = n
      prises = 0
      run.corde = n
      texte = ''
      st.bell(659)
      st.after(0.12, () => st.bell(880))
      silence = Math.max(silence, 1.2)
    }
    // Two confidences, in order. What a fall interrupts is said again later.
    let aveu = null, silence = 0
    function confie(dt) {
      const dits = run.dits || 0
      silence -= dt
      if (aveu) {
        if (mode !== 'libre' && aveu.t > 0.6) { aveu = null; silence = 1.5 } else if ((aveu.t -= dt) <= 0) { aveu = null; run.dits = dits + 1; silence = 2 }
      } else if (noue && silence <= 0 && dits < Math.min(2, ou) && mode === 'libre' && ecart(ami.p, st.hero()) < 9) {
        const q = c.confidence[nom][dits]
        if (st.say(E(nom), q)) aveu = { t: 0.9 + q.length / 22 }
      }
    }
    function termine() {
      if (clos) return
      clos = true
      mode = 'fin'
      // Under the cherry tree of the quay: against the round house nobody has room.
      // The nearest one leads the talk: him, with the bank behind and not the water.
      isao.put({ x: 35, y: 0, z: 13.9, yaw: Math.atan2(35 - 36.3, 13.9 - 15.2) })
      st.place(36.3, 15.2, Math.atan2(36.3 - 35, 15.2 - 13.9), 0)
      ami.halte()
      ami.tenu = null
      ami.put({ x: 38.4, y: 0, z: 15.8 })
      ami.face(isao.p)
      ami.pose_('essouffle')
      const rang = [[32.9, 12.4], [34.1, 11.6], [35.2, 11.9], [31.7, 13.4], [36.2, 12.6], [31.5, 16.2]]
      cordees.flatMap((q) => q.gens).forEach((a, i) => { a.tenu = null; a.pose_(['essouffle', 'assis', 'hanches', 'essouffle', null, 'assis'][i]); a.put({ x: rang[i][0], z: rang[i][1], y: 0 }); a.face(isao.p) })
      st.after(1.1, () => st.parler(noue ? 'examens.genin.rive' : 'examens.genin.rive.denouee', () => (mode = 'passe')))
    }
    const G = 26
    const envol = () => {
      // Where letting go now would land.
      const { a, v, L } = pendule, x = ancre.x + L * Math.sin(a), y = ancre.y - L * Math.cos(a) - 1, vx = v * L * Math.cos(a), vy = v * L * Math.sin(a) + 4.5
      const T = (vy + Math.sqrt(Math.max(0, vy * vy + 2 * G * (y - loin)))) / G
      return { x: x + vx * T, T, y, vx, vy, x0: x }
    }
    function swing(dt, input) {
      const p = pendule
      p.t += dt
      const pousse = clamp(input.y || 0, -1, 1) * (Math.sign(p.v) === Math.sign(input.y || 0) || Math.abs(p.v) < 0.2 ? 1 : 0.3)
      p.v += (-(G / p.L) * Math.sin(p.a) * 0.62 + pousse * (0.85 + essais * 0.18) - p.v * 0.05) * dt
      p.a += p.v * dt
      if (Math.abs(p.a) > 1.12) { p.a = Math.sign(p.a) * 1.12; if (p.v * p.a > 0) p.v = 0 }
      const x = ancre.x + p.L * Math.sin(p.a), y = ancre.y - p.L * Math.cos(p.a) - 1
      st.place(x, 24, p.v >= 0 ? -Math.PI / 2 : Math.PI / 2, y)
      fil.passe = V(ancre.x, ancre.y, ancre.z)
      fil.longueur = 14
      const b = envol(), bon = b.x > 39.2
      texte = bon ? st.touche() + ' : lâche !' : 'Pousse en avant quand tu avances, en arrière quand tu recules.'
      if ((p.non = (p.non || 0) - dt) > 0) texte = 'Trop tôt. Tu finirais dans l’eau.'
      if (Math.abs(p.v) < 0.12 && p.t % 1 < dt) st.bell(294)
      // Fingers that open by mistake close again.
      if (input.pressed && (p.t < 0.8 || b.x < 36)) { st.bell(175); p.non = 0.9 }
      else if (input.pressed) {
        const bon_ = b.x > 38.9
        pendule = null
        // The rope stays in the ring until both are over.
        if (!bon_) { fil.passe = null; fil.longueur = 7 }
        mode = 'vol'
        st.bell(523)
        vol = {
          a: { x: b.x0, y: b.y, z: 24 }, b: { x: bon_ ? clamp(b.x, 39.4, 42.2) : clamp(b.x, 31, 38), y: bon_ ? loin : eau, z: 24.2 }, t: 0, T: bon_ ? b.T : b.T + 0.3, vy: b.vy, yaw: -Math.PI / 2, libre: true,
          fini() { bon_ ? (mode = 'libre') : (ami.halte(), heroTombe()) },
        }
      }
      return { hold: true, view: { from: { x: x - 8.5, y: y + 4.6, z: 20.6 }, to: { x: x + 3.4, y: y + 1.2, z: 24.2 }, fov: 60 } }
    }

    st.etat = () => ({ ou, mode, ami: [ami.p.x, ami.p.y, ami.p.z].map((n) => +n.toFixed(1)), pendus: perdus.etat })
    st.aide = () => {
      if (st.enScene || st.filming || mode === 'vol' || mode === 'fin') return {}
      if (mode === 'hisse') return { act: tire.appel, hold: true }
      if (mode === 'pend') return { y: 1 }
      return scenes[etapes[ou]].aide?.() || {}
    }

    let ouvert = !!run.noue
    return {
      update(dt, time, input) {
        const film = st.update(dt, time, input), h = st.hero()
        if (retenue > 0) { retenue--; pose(lieu) }
        t += dt
        for (const s of sacs) {
          const a = 0.62 * Math.sin(t * s.f + s.o)
          s.va = (a - s.a) / Math.max(dt, 1e-4)
          s.a = a
          s.swing.rotation.x = -a
        }
        balance(time)
        if (retenue <= 0 && !film && !st.enScene) confie(dt)
        if (avecPoule) {
          hen ??= poule(st.root, st.mat)
          const r = st.acteurs.find((a) => a.id === E('ritsu'))
          hen.root.position.set(r.p.x - 0.55, r.enAir || r.tenu ? r.p.y + 1.1 : r.p.y, r.p.z + 0.35)
          hen.root.rotation.y = r.yaw
          hen.pose(time, dt, r.speed, r.enAir || r.tenu ? 'vole' : r.speed > 0.4 ? 'marche' : 'picore')
        }
        if (!ouvert) {
          ouvert = true
          st.parler('examens.genin.noeud.' + nom, () => {
            run.noue = true
            run.tete = st.fait('genin.tete') || 'hero'
            isao.saute({ x: 9.4, y: 0, z: 16 }, { haut: 2.6 })
            st.film([
              // Between the two rows of trees: over the heads, then over the wall.
              { from: { x: 3.4, y: 5.2, z: 24 }, from2: { x: 8.6, y: 7.3, z: 24 }, to: { x: 20, y: 3, z: 24 }, to2: { x: 30, y: 3.4, z: 24 }, fov: 56, seconds: 3, libre: true, exact: true, who: E('isao'), text: c.depart },
              { from: { x: 30.4, y: 8, z: 23.6 }, from2: { x: 34.4, y: 9, z: 23 }, to: { x: 45, y: 4.4, z: 24 }, to2: { x: 48, y: 3, z: 24 }, fov: 58, seconds: 2.4, libre: true, exact: true },
            ])
          })
        }
        if (st.enScene) return { hold: true }
        if (film) return film
        if (mode === 'passe') return { done: true }
        if (mode === 'fin') return { hold: true, view: { from: { x: 39.6, y: 1.75, z: 17.3 }, to: { x: 34.6, y: 1.25, z: 13.7 }, fov: 46 } }
        for (const q of cordees) avance(q, dt)

        // -------------------------------------------------- States of the hero
        const scene = scenes[etapes[ou]]
        let sortie = null
        texte = ''
        const r = scene.update.call(scene, dt, time, input)
        if (mode === 'vol') {
          vol.t = Math.min(1, vol.t + dt / vol.T)
          const { a, b } = vol, k = vol.t, y = vol.libre ? a.y + vol.vy * k * vol.T - 13 * (k * vol.T) ** 2 : a.y + (b.y - a.y) * k + 4 * vol.h * k * (1 - k)
          const at = { x: a.x + (b.x - a.x) * k, y: Math.max(y, Math.min(a.y, b.y) - 0.1), z: a.z + (b.z - a.z) * k }
          st.place(at.x, at.z, vol.yaw, at.y)
          sortie = { hold: true, view: { from: { x: at.x - 6.4, y: at.y + 3.4, z: at.z - 5.4 }, to: { x: at.x + 1, y: at.y + 0.8, z: at.z }, fov: 60 } }
          if (vol.t >= 1) { const { fini } = vol; vol = null; st.place(b.x, b.z, a.yaw ?? -Math.PI / 2, b.y); mode = 'libre'; fini() }
        } else if (mode === 'pend') {
          pend.t += dt
          const monte = Math.max(0, input.y || 0) + (input.pressed ? 2.2 : 0)
          pend.k = Math.min(1, pend.k + dt * (monte * 0.36 + 0.05) * (pend.mur ? 0.8 : 1) * (0.8 + moi.force * 0.25))
          const y0 = pend.mur ? pend.bas : pend.y - 3.1, y = y0 + (pend.y - 0.2 - y0) * pend.k, s = Math.sin(time * 1.7) * (1 - pend.k)
          st.place(pend.x + 0.35 * s, pend.z, pend.mur ? -Math.PI / 2 : pend.z > ami.p.z ? 0 : Math.PI, y)
          texte = 'En avant pour grimper. ' + nomDe(E(nom)) + ' te tient.'
          sortie = { hold: true, meter: pend.k, view: { from: { x: pend.x - 5.2, y: y + 2.4, z: pend.z + (pend.z > ami.p.z ? 5 : -5) }, to: { x: pend.x + 0.4, y: y + 1.5, z: pend.z }, fov: 56 } }
          if (pend.k >= 1) {
            const mur = pend.mur
            pend = null
            mode = 'libre'
            ami.pose_(null)
            if (mur) { st.place(26.3, 24, -Math.PI / 2, haut); passe(2) }
            else st.place(ami.p.x + 0.5, ami.p.z, -Math.PI / 2, ami.p.y)
            if (ou === 2 && !mur) st.place(27.4, 24, -Math.PI / 2, haut)
          }
        } else if (mode === 'hisse') {
          if (faible) {
            const f = faible, y0 = f.mur ? f.bas : f.y - 2.8
            ami.tenu = { x: f.x + 0.2 * Math.sin(time * 1.6), z: f.z, y: y0 + (f.y - 0.5 - y0) * tire.k, yaw: f.mur ? -Math.PI / 2 : f.z > 24 ? 0 : Math.PI, air: true, speed: 0 }
          }
          const vu = faible || crochet
          texte = st.touche() + ' : tire, au rythme du cercle'
          sortie = { hold: true, meter: tire.k, view: { from: { x: h.x - 3.8, y: h.y + 3, z: h.z + (vu.z > h.z ? -3.6 : 3.6) }, to: { x: (h.x + vu.x) / 2, y: h.y + 0.2, z: (h.z + vu.z) / 2 }, fov: 58 } }
          tire.update(dt, input.pressed || input.strike, perdus.etat === 'monte' && noue ? 1 + moi.force * 0.5 : 1)
          if (mode !== 'hisse') tire = null
        }
        if (mode === 'libre' && !scene.traverse) scene.ami?.(dt)
        sortie ??= r

        // ------------------------------------------------------- The rope pulls
        if (noue && mode === 'libre' && !scene.traverse && !fil.passe && !scene.haut) {
          const p = taille(ami), q = ceinture(), dx = p.x - q.x, dy = p.y - q.y, dz = p.z - q.z, d = Math.hypot(dx, dy, dz)
          if (d > 6.2) st.dire(E(nom), c.tendu[nom], { every: 11 })
          // On the perch the other one pays out a little.
          const max = ou === 1 ? 8.6 : 7
          if (d > max) {
            const e = Math.min(0.5, d - max), part = moi.poids / (moi.poids + 1), sp = st.game.sim?.p
            if (sp) { sp.x += (dx / d) * e * part; sp.z += (dz / d) * e * part; if (dy < 0) sp.y += (dy / d) * e }
            if (!ami.enAir) { ami.p.x -= (dx / d) * e * (1 - part); ami.p.z -= (dz / d) * e * (1 - part) }
          }
        }
        // -------------------------------------------------------- Into the water
        const sol = [bas, bas, haut, 3][ou]
        if (mode === 'libre' && h.y < Math.min(sol, 2.4) - 1.6 && h.z > 17.6 && h.z < 30.5 && h.x < 50.8 && !(ou === 3 && scenes.passerelle.pose_)) heroTombe()
        if (mode === 'libre' && ou >= 2 && !pendule && h.y < 1 && h.z > 17.6 && !scenes.passerelle.pose_) chute = Math.max(chute, 1)
        if (chute === 2) return { failed: 'Cinq fois au bout de la corde. À la sixième, ' + nomDe(E(nom)) + ' n’a plus de mains.' }
        if (chute) return { failed: noue ? 'À l’eau, tous les deux. L’eau est froide. Isao dit qu’elle est bonne.' : 'Personne au bout de la corde. L’eau est très froide.' }
        // ------------------------------------------------- The standing temptation
        defait = Math.max(0, defait - dt)
        if (noue && mode === 'libre' && input.cancel && ou < 3) {
          if (defait > 0) {
            noue = false
            run.denouee = true
            fil.denoue()
            fil.show(false)
            st.bell(233)
            ami.halte()
            ami.mood('peine')
            ami.face(h)
            st.say(E('isao'), c.denoue[0], { urgent: true })
          } else { defait = 3.5; st.bell(262) }
        }
        const note = defait > 0 && noue ? st.autre() + ' encore une fois : le nœud s’ouvre, et tu continues sans ' + nomDe(E(nom)) + '.' : texte || scene.but()
        const but = ou === 3 ? { x: rive.x, z: rive.z } : [{ x: 22.5, z: 24 }, { x: 24, z: 24 }, { x: 40, z: 24.6 }][ou]
        return { target: { name: ou === 3 ? 'La rive' : 'La suite', ...but }, ...sortie, text: note }
      },
      clear() {
        tire?.clear()
        hen?.dispose()
        st.clear()
      },
    }
  },
}
