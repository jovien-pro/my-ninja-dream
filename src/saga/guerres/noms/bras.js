import { acte } from '../theatre.js'
import { double, pose, DEBOUT, LIBRE } from '../double.js'
import { CORPS, SIX, quelqu_un } from './gens.js'
import { NOMS, nous, soignante } from './encre.js'
import { foulards, rouleau } from './objets.js'
import { autour } from './amis.js'
import { terne } from './terne.js'
import { EST, NORD, OUEST, R, SUD, W, armees, cap, coupe, ici, libre, local, monte, oeil, plans } from './lieu.js'

// Second moment. Four hundred people who do not know who they are, standing in the
// sun, and three friends among them. What they are called is written on our arms:
// lift them, turn the wrist, read, and shout it. Low, nobody turns round.
// One name was never written. It has to be said.
// Meanwhile the others look at each other's scarves, and stand in line.
const { hypot, sin, cos, min, max, abs, exp, floor, PI, atan2 } = Math
const clamp = (v, a = 0, b = 1) => min(b, max(a, v)), lisse = (k) => { const x = clamp(k); return x * x * (3 - 2 * x) }, mix = (a, b, k) => a + (b - a) * k
const loin = (a, b) => hypot(a.x - b.x, a.z - b.z)
const DEPART = { x: 0, z: 55 }, CENTRE = { x: 0, z: 64 }
const FORT = 0.9 // held for less than this, it is only a murmur
const RANGS = 55, DERNIER = 110

// ---- Bodies
// Both forearms across, at the height of the chin, the one being read in front.
const AVANT = [0.02, 0.45, -0.45], ARRIERE = [0.13, 0.33, -0.37]
const lire = (s) => pose(DEBOUT, {
  hanches: [0, 0.03, 0, 0, 0, 0], torse: [-0.06, 0, 0], tete: [-0.24, 0, 0],
  g: [...(s < 0 ? AVANT : [-ARRIERE[0], ARRIERE[1], ARRIERE[2]]), -1, -0.42, 0.06, 0.1, 0.06, 0.25],
  d: [...(s > 0 ? [-AVANT[0], AVANT[1], AVANT[2]] : ARRIERE), 1, -0.42, 0.06, -0.1, 0.06, 0.25],
})
export const LIRE = { '-1': lire(-1), 1: lire(1) }
// Two hands round the mouth, and the whole chest behind them.
export const CRI = pose(DEBOUT, {
  hanches: [0, 0.05, -0.02, -0.12, 0, 0], torse: [-0.1, 0, 0], tete: [0.14, 0, 0],
  g: [-0.085, 0.63, -0.2, -0.9, -0.45, -0.1, 0.4, 0, 0.05], d: [0.085, 0.63, -0.2, 0.9, -0.45, -0.1, -0.4, 0, 0.05], pg: [-0.14, 0, -0.16, 0.12, 0], pd: [0.14, 0, 0.14, -0.2, 0],
})
export const EPAULE = pose(DEBOUT, { hanches: [0, 0.03, -0.03, -0.05, 0.12, 0], torse: [-0.05, 0.14, 0], tete: [-0.02, -0.1, 0], d: [0.16, 0.47, -0.47, 0.8, -0.6, 0.1, 0, -0.35, 0] })
export const COUCOU = pose(DEBOUT, { hanches: [0, 0.05, 0.05, -0.2, 0, 0], torse: [-0.1, 0, 0], tete: [0.1, 0, 0], d: [0.35, 0.66, -0.14, 0.7, -0.8, 0.2, 0.2, -0.2, 0], g: [-0.24, 0.05, -0.16, -0.8, -0.2, 0.5, 0, 0.1, 0.1] })
const ACCROUPIE = pose(DEBOUT, {
  hanches: [0, 0.5, 0.07, -0.16, 0, 0], torse: [-0.36, 0, 0], tete: [0.08, 0, 0],
  g: [-0.1, 0.06, -0.41, -0.9, -0.3, 0.2, 0.1, 0.2, 0.6], d: [0.12, 0.13, -0.42, 0.9, -0.3, 0.2, -0.1, 0.2, 0.6], pg: [-0.15, 0, -0.2, 0.3, 0], pd: [0.13, 0.03, 0.12, -0.25, -0.5],
})
const TEND = pose(ACCROUPIE, { torse: [-0.12, 0.1, 0], tete: [0.22, 0, 0], g: [0.05, 0.42, -0.42, -1, -0.35, 0.05, 0, 0.05, 0.1] })
// Back to back. Nobody has asked for it.
export const DOS = pose(DEBOUT, { hanches: [0, 0.07, 0.03, -0.06, 0, 0], torse: [-0.05, 0, 0], g: [-0.27, 0.12, -0.24, -0.8, -0.3, 0.3, 0, 0.1, 0.5], d: [0.27, 0.12, -0.24, 0.8, -0.3, 0.3, 0, 0.1, 0.5], pg: [-0.18, 0, -0.1, 0.25, 0], pd: [0.18, 0, 0.1, -0.3, 0] })

// ---- Lines
const UNITES = ['', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf']
const DIZAINES = ['', '', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante']
export const lettres = (n) => {
  const c = floor(n / 100), r = n % 100, d = floor(r / 10), u = r % 10
  const reste = r < 20 ? UNITES[r] : u === 1 ? DIZAINES[d] + ' et un' : DIZAINES[d] + (u ? '-' + UNITES[u] : '')
  return ((c > 1 ? UNITES[c] + ' cent' + (r ? '' : 's') : 'cent') + ' ' + reste).trim().replace(/^./, (l) => l.toUpperCase())
}
const BAS = {
  kaede: ['Chut. Je compte.', 'Vous parlez à vos bras. Je n’ai pas la place de vous compter deux fois.'],
  rino: ['Pardon ?', 'Pas gentiment. Fort. Je ne sais pas pourquoi je dis ça.'],
  takeru: ['Vous avez dit quelque chose ? Vous avez l’air gentil.', 'Je n’ai pas entendu, mais je suis d’accord.'],
}
const FAUX = {
  kaede: { takeru: 'Non. Ça ne tombe pas juste.', moi: 'Celui-là, c’est le vôtre. Ça s’entend.', mio: 'Plus petit. Celui-là va à quelqu’un de plus petit. Je ne sais pas qui.', '': 'Non. Recommencez.' },
  rino: {
    kaede: 'Non. Celui-là, vous l’avez lu. Je l’ai vu.', takeru: 'J’ai une tête à m’appeler Takeru ?', moi: 'Ça, c’est vous. Il est plus noir que les autres.',
    mio: 'C’est joli. Ce n’est pas moi, mais c’est joli.', genjiro: 'Il est tout tassé, celui-là. On manquait déjà de place.', isa: 'Isa. Il manque une lettre, non ?',
  },
}
const FOULE = ['C’est à moi que vous parlez ?', 'Connais pas. Mais je ne connais personne.', 'Il est pris, celui-là ?', 'Moi, on ne m’a rien écrit.', 'Vous pourriez me le prêter ? Juste pour voir.']
const BRUITS = ['Vous attendez quoi, vous ? Moi aussi.', 'J’ai une clé dans la poche. Elle ouvre quoi, une clé ?', 'Ne bougez pas. Si personne ne bouge, ça va peut-être revenir.', 'Quelqu’un a vu mon visage ? Il est comment ?']
const JOUR = ['Bonjour.', 'Bonjour. Bonjour, vous.', 'Bonjour. On m’en a donné deux, des foulards. Je dois être important.', 'Vous, on s’est déjà vus ? Non ? Bonjour quand même.']
const VU = { kaede: 'Quelqu’un compte', rino: 'Des bandes plein les bras', takeru: 'Deux foulards au cou' }
const NOM = { kaede: 'Kaede', rino: 'Rinô', takeru: 'Takeru' }

export default acte({ sur: 'La bataille des noms', nom: 'Fort', heure: 0, gens: Object.values(CORPS) }, (t, ctx) => {
  const { b, run, son, ui } = t, S = monte(t), h = t.hasard, mat = ctx.game?.celMat, flags = ctx.save?.flags ?? {}
  const moiNom = ctx.save?.name || 'Toi', veille = flags['noms.veille']
  S.loi.coups = 1
  // ---- The crowd: standing, open-mouthed, the colour of ash.
  const camps = armees(t, S, { lutte: 80, vide: 4.5, centre: DEPART, reste: 120 })
  const tous = [...camps.melee, ...camps.nef, ...camps.file]
  Object.entries({ tetsuzo: [2.2, 3.4], ranko: [-13, 57.5], kumeji: [12, 58.6], wahei: [-15.5, 67], suekichi: [17.5, 76], tokue: [5.4, 60.4] }).forEach(([id, [x, z]]) => {
    const f = quelqu_un(t, id, x, z, h() * 6)
    Object.assign(f.p, ici(x, z)), b.pose(f), (f.p.y = f.gy)
    S.loi.inscrit(f, SIX[id].nom)
    tous.push(f)
  })
  for (const f of tous) {
    f.porte = f.rival = f.but = f.regard = null
    f.gris = f.cendre = 1
    f.etat = 'libre'
    if (!f.assise) b.libre(f), (f.tenue = f.grain < 0.3 ? 'oublie' : null)
  }

  // ---- The hero is where the game says, except while a film holds them.
  t.pose(R.x + DEPART.x, R.z + DEPART.z, NORD)
  let F = { ...DEPART, yaw: NORD } // held: { x, z, yaw }
  const H = { ...DEPART, yaw: NORD, v: 0 }, moi = nous(t, R.x + H.x, R.z + H.z, NORD)
  moi.marche = true
  moi.porte = () => ({ ...ici(H.x, H.z), y: H.y ?? 0, yaw: H.yaw, v: H.v })
  moi.tient(LIBRE, { vite: 12, sec: true })
  const suisLeJeu = (dt) => {
    const p = t.hero(), q = local(p)
    if (F) return Object.assign(H, { x: F.x, z: F.z, y: 0, v: 0 }), (H.yaw += atan2(sin(F.yaw - H.yaw), cos(F.yaw - H.yaw)) * (1 - exp(-dt * 12)))
    Object.assign(H, { x: q.x, z: q.z, y: p.y, v: p.speed ?? 0 })
    if (L) H.yaw += atan2(sin(L.yaw - H.yaw), cos(L.yaw - H.yaw)) * (1 - exp(-dt * 10))
    else H.yaw = p.yaw
  }
  const lache = () => { if (F) t.pose(R.x + F.x, R.z + F.z, F.yaw), (H.yaw = F.yaw), (F = null) }

  // ---- The three of them. None knows what they have lost; all of them have kept the habit.
  const xy = (x, z) => { const p = ici(x, z); return [p.x, p.z] }
  const fait = (id, d, more) => { const c = { id, d, etat: 'perdu', bas: 0, faux: 0, loin: false, dit: 0, couleur: terne(t, d), get x() { return d.x - R.x }, get z() { return d.z - R.z }, ...more }; return c }
  const C = {
    kaede: fait('kaede', double(t, 'kaede', ...xy(3, 40), SUD), { n: 204, vus: new Set(), arret: 0.4 }),
    rino: fait('rino', soignante(t, ...xy(-5, 48), SUD + 0.5, { ecrite: veille === 'ecrire' })),
    takeru: fait('takeru', double(t, 'takeru', ...xy(8, 62), OUEST), { arret: 1 }),
  }
  const eux = Object.values(C), revenus = () => eux.filter((c) => c.etat === 'la'), perdus = () => eux.filter((c) => c.etat !== 'la')
  C.rino.d.tient(ACCROUPIE, { sec: true })
  let deux = null
  if (t.vu) {
    if (C.takeru.d.rig) (deux = foulards(mat)).position.set(0, C.takeru.d.rig.skull.position.y - 0.045, 0), C.takeru.d.rig.chest.add(deux)
    C.rino.mains = [rouleau(mat), rouleau(mat, { pend: 0.52 })]
    C.rino.d.objet('d', C.rino.mains[0], { p: [0, -0.09, -0.02], tour: [0.2, 0, 1.3] })
    if (veille !== 'ecrire') C.rino.d.objet('g', C.rino.mains[1], { p: [0, -0.09, -0.02], tour: [-0.2, 0, -1.4] })
  }
  // Two people she has bandaged, very well, for no reason either could give.
  ;[[-5.9, 49.35, EST - 0.7], [-4.2, 49.7, OUEST + 0.5]].forEach(([x, z, yaw]) => {
    const f = camps.nef.filter((o) => !o.assise && !o.pris).sort((p, q) => loin(local(p.p), { x, z }) - loin(local(q.p), { x, z }))[0]
    if (!f) return
    Object.assign(f.p, ici(x, z)), b.pose(f), (f.p.y = f.gy), (f.yaw = yaw), (f.pris = f.assise = true), b.depose(f), b.joue(f, 'assis', { fade: 0, tenir: true })
  })

  let attendus = true, etape = 'jeu', temps = 0, L = null, sortie = null, ici_ = 0, attend = false, recherche = 0, bruit = 5, cri = 0, k = 0, tri = false, propos = 0, plan2 = null, caches = []
  const dits = new Set(), dune = (c, fn) => { if (!dits.has(c)) dits.add(c), fn() }

  // ---- Making room ----------------------------------------------------------------------
  const ecarte = (p, r, dt, force = 7) => {
    for (const f of tous) {
      const x = f.p.x - R.x - p.x, z = f.p.z - R.z - p.z
      if (abs(x) > r || abs(z) > r || f.assise) continue
      const l = hypot(x, z)
      if (l < r && l > 0.01) f.vx += (x / l) * (r - l) * force * dt * 4, f.vz += (z / l) * (r - l) * force * dt * 4
    }
  }
  const qui = (f) => ([3, 4, 5].includes(f.body) ? 'Une femme' : 'Un homme')
  const voisin = (p, r, test = () => true) => tous.reduce((m, f) => { const d = loin(local(f.p), p); return f.etat !== 'terre' && d < (m?.d ?? r) && test(f) ? { f, d } : m }, null)?.f

  // ---- What they do while they are lost ----------------------------------------------------
  function compte(c, dt) {
    const { d } = c
    if (c.arret > 0) return void (c.arret -= dt)
    if (!c.vise) {
      let best = null, prix = 1e9
      for (const f of tous) {
        if (c.vus.has(f) || f.assise || f.but || f.etat === 'terre') continue
        const p = local(f.p), l = loin(p, c)
        if (l > 9 || p.z > 76 || abs(p.x) > (p.z < 52 ? 7 : 15)) continue
        // She goes towards the light, one row after the other.
        const cout = l + max(0, c.z - p.z) * 1.5
        if (cout < prix) (prix = cout), (best = f)
      }
      if (!best) return void (c.vus.clear(), (c.arret = 1))
      const p = local(best.p), l = loin(p, c) || 1, q = { x: p.x + ((c.x - p.x) / l) * 0.72, z: p.z + ((c.z - p.z) / l) * 0.72 }
      c.vise = { f: best, reste: 7 }
      d.va(...xy(q.x, q.z), 1.45, cap(q, p))
      return
    }
    c.vise.reste -= dt
    if (d.but && c.vise.reste > 0) return
    const p = local(c.vise.f.p)
    c.vus.add(c.vise.f)
    c.vise = null
    c.n++
    c.arret = 1.15
    d.tourne(cap(c, p)).joue([[0, EPAULE, 13], [0.7, DEBOUT, 9]], { fin: 1 })
    if ((c.voix ?? 0) <= temps && !t.parle && loin(c, H) < 17) t.dis([['kaede', lettres(c.n) + '.']]), (c.voix = temps + 4.2)
  }
  function salue(c, dt) {
    if ((c.arret -= dt) > 0) return
    c.arret = 2.5 + 1.8 * h()
    const f = voisin(c, 5, (o) => o !== c.dernier && !o.assise)
    if (!f) return
    c.dernier = f
    c.d.tourne(cap(c, local(f.p))).joue([[0.25, COUCOU, 12], [1.25, DEBOUT, 8]], { fin: 1.7 })
    f.regard = c.d
    t.apres(2, () => (f.regard = null))
    if ((c.voix ?? 0) <= temps && !t.parle && loin(c, H) < 12) { const s = t.pioche('jour', JOUR); if (s) t.dis([['takeru', s]]), (c.voix = temps + 6) }
  }
  const VIE = {
    kaede: compte, takeru: salue,
    rino(c, dt) {
      c.t = (c.t ?? 0) + dt
      if (loin(c, H) < 4.6) dune('rino', () => t.dis(veille === 'ecrire'
        ? [['rino', 'Approchez. Quelqu’un m’a écrit dessus. À l’envers, et avec des lettres affreuses.'], ['hero', 'Elles se lisent de loin.']]
        : [['rino', 'Approchez. J’ai des bandes plein les mains. Soit je soigne, soit je suis très blessée. Qui je suis ?']]))
    },
  }
  // What a pair of hands does with a bandage when nobody is looking after them.
  C.rino.d.vie = (o, time) => {
    if (C.rino.etat !== 'perdu' || o[1] < 0.3) return
    const w = time * 5.2, m = L?.elle ? 0 : 1
    o[12] += 0.035 * m * sin(w), o[13] += 0.03 * m * cos(w), o[21] -= 0.035 * m * sin(w), o[22] -= 0.03 * m * cos(w)
  }

  // ---- What two hundred people do who have found out that they are blue ------------------
  function range() {
    tri = true
    for (const side of [0, 1]) {
      const l = tous.filter((f) => f.camp === side && f.etat !== 'terre'), s = side ? 1 : -1
      // Those who are far up the nave stand at the back, and to the north.
      l.sort((p, q) => p.p.z - q.p.z)
      // Ten in a row at most, and fewer where a cliff comes near: the rows follow the stone.
      const cases = []
      for (let r = 0; cases.length < l.length; r++) for (let c = 0; c < 10; c++) { const x = s * (13 + 1.32 * c), z = 53.4 + 1.27 * r; if (r > 60 || libre(x, z)) cases.push([x, z]) }
      l.forEach((f, i) => {
        const [x, z] = cases[i]
        f.place = { x: x + 0.3 * (h() - 0.5), z: z + 0.3 * (h() - 0.5), yaw: s > 0 ? OUEST : EST, dans: 9 * h() + 0.12 * loin(local(f.p), { x: s * 16, z: 60 }) * h() }
      })
    }
  }
  function rejoint(f) {
    const q = local(f.p), pose_ = f.place, pace = 1.55 + 0.7 * h()
    b.libre(f)
    f.tenue = f.regard = null
    f.assise = false
    const va = () => { f.but = { ...ici(pose_.x, pose_.z), yaw: pose_.yaw, pace, stop: 0.12, arrive: () => {
      f.but = null
      f.yaw = pose_.yaw
      f.range = true
      // A side is not a name. Half of the colour comes back with it.
      f.porte = true
      f.gris = 0.45
    } } }
    // Not over the cliff: down the middle first, then across.
    const contourne = () => { const p = local(f.p); if (coupe(p, pose_)) f.but = { ...ici(9 * Math.sign(pose_.x), pose_.z), pace, stop: 0.6, arrive: va }; else va() }
    // Out of the nave first: there are stones on both sides of it.
    if (q.z < 50.5) f.but = { ...ici(clamp(q.x, -6.6, 6.6), 51.6 + 1.5 * h()), pace, stop: 0.5, arrive: contourne }
    else contourne()
  }
  let rangees = 0
  function trie(dt) {
    for (const f of tous) if (f.place && !f.parti && (f.place.dans -= dt) <= 0) f.parti = true, rejoint(f)
    rangees = tous.reduce((n, f) => n + !!f.range, 0) / tous.length
    S.rumeur = 0.62 * lisse(rangees)
    // Those who were not called have been told where they belong, and believe it.
    for (const c of eux) if (c.etat === 'perdu' && !c.emporte && temps > RANGS + 16 && !(L && L.c === c) && loin(c, H) > 3) {
      c.emporte = true
      c.d.tient(DEBOUT)
      c.d.va(...xy(c.id === 'takeru' ? 11.6 : -11.6, { kaede: 69, rino: 60, takeru: 65 }[c.id]), 1.7, c.id === 'takeru' ? OUEST : EST)
    }
  }

  // ---- The arms ---------------------------------------------------------------------------
  const MOTS = NOMS.map((m) => ({ ...m, texte: m.cle === 'moi' ? moiNom : m.texte }))
  const NOTES = { kaede: 'bras gauche', takeru: 'bras gauche', moi: 'près du coude, en plus noir', mio: 'bras droit', genjiro: 'bras droit', isa: 'bras droit', vide: 'sous Isa, rien' }
  const objectif = () => {
    const { game, root } = ctx, p = game?.camera?.position, o = root?.position
    if (t.vu && p && o && typeof document !== 'undefined') {
      const a = game.camera.matrixWorld.elements, x = p.x - o.x - R.x, z = p.z - o.z - R.z
      return { de: [x, p.y, z], vers: [x - a[8] * 4, p.y - a[9] * 4, z - a[10] * 4], fov: game.camera.fov }
    }
    return { de: [H.x + 3.4 * sin(H.yaw), 2.2, H.z + 3.4 * cos(H.yaw)], vers: [H.x - sin(H.yaw), 1.3, H.z - cos(H.yaw)], fov: 50 }
  }
  const pres = (r) => eux.filter((c) => c.etat !== 'revient' && loin(c, H) < r).sort((p, q) => (p.etat === 'la') - (q.etat === 'la') || loin(p, H) - loin(q, H))[0] ?? null
  // The way out of our own eyes: the same lens as before, but behind us. We have turned to
  // look at somebody, and the way back to where the lens was would go through our face.
  const derriere = ({ de, vers, fov }) => {
    const l = max(1.6, Math.hypot(de[0] - H.x, de[2] - H.z)), v = Math.hypot(vers[0] - de[0], vers[2] - de[2]), x = sin(H.yaw), z = cos(H.yaw), o = [H.x + l * x, de[1], H.z + l * z]
    return { de: o, vers: [o[0] - v * x, vers[1], o[2] - v * z], fov }
  }
  function leve() {
    const c = pres(7)
    L = { t: 0, k: 0, rep: 0, n: 0, fix: 0, c, yaw: c ? cap(H, c) : H.yaw, dep: objectif(), elle: !!c && c.id === 'rino' && c.etat === 'perdu' && veille === 'ecrire' && loin(c, H) < 3.2 }
    if (L.elle) C.rino.d.tient(TEND, { vite: 9 })
    if (c && c.etat === 'perdu') c.d.regarde({ get x() { return R.x + H.x }, y: 1.6, get z() { return R.z + H.z } })
    son.toc?.(0)
  }
  function lit(dt, i) {
    L.t += dt
    L.fix += dt
    L.k = min(1, L.k + dt / 0.34)
    if (L.c) L.yaw = cap(H, L.c)
    if (!L.elle) {
      const a = abs(i.x) >= abs(i.y) ? i.x : -i.y
      if (abs(a) < 0.4) L.rep = L.n = 0
      else if ((L.rep -= dt) <= 0) ici_ = (ici_ + (a > 0 ? 1 : -1) + MOTS.length) % MOTS.length, (L.rep = L.n++ ? 0.24 : 0.42), (L.fix = 0), son.toc?.(0)
    }
    const m = L.elle ? { texte: 'Rinô' } : MOTS[ici_]
    if (!L.elle) moi.tient(LIRE[m.bras], { vite: 13 })
    ui.etat.prenom = { text: m.texte || '…', note: L.elle ? 'sur son bras, de notre main' : NOTES[m.cle], reste: 0.3 }
    ui.etat.touche = { text: L.t < FORT ? 'Garde les bras levés' : 'Relâche, et crie', garde: L.t < FORT }
    // She waits for the one that is not there.
    const r = C.rino
    if (L.c === r && r.etat === 'perdu' && !L.elle && !t.parle && ((m.cle === 'vide' && L.fix > 0.5) || r.faux >= 2 || L.t > 7)) pasEcrit()
  }
  function pasEcrit() {
    dune('ecrit', () => t.dis(veille === 'gros'
      ? [['rino', 'Il y a un trou, là, au bout du bras. Il manquait de la place, ou il manquait quelqu’un ?'], ['hero', 'De la place.'], ['rino', 'Alors dites-le.']]
      : [['hero', 'Ce n’est pas écrit.'], ['rino', 'Vous avez noté tout le monde, sauf moi ?'], ['hero', 'C’est toi qui as noté.'], ['rino', 'Alors dites-le.']], () => (C.rino.demande = true)))
  }
  function yeux(dt) {
    const s = L ?? sortie, e = lisse(s.k), f = [-sin(H.yaw), -cos(H.yaw)], y = 1.6 * (moi.scale ?? 1), oe = [H.x + f[0] * 0.1, y, H.z + f[1] * 0.1]
    let vise = [oe[0] + f[0], y - 0.3, oe[2] + f[1]]
    if (s.elle) {
      const p = local(C.rino.d.os('g'))
      vise = [p.x, C.rino.d.os('g').y + 0.03, p.z]
      oe[0] += f[0] * 0.2, oe[1] -= 0.16, (oe[2] += f[1] * 0.2)
    }
    const m = (a, c) => a.map((v, i) => mix(v, c[i], e)), v = oeil(m(s.dep.de, oe), m(s.dep.vers, vise), mix(s.dep.fov, s.elle ? 46 : 60, e))
    if (L && !L.elle) moi.lis(MOTS[ici_].cle, v.from, dt)
    C.rino.d.lis?.(v.from, dt)
    // From inside our own eyes, we do not see our own head.
    moi.rig?.skull.scale.setScalar(e > 0.6 ? 0.001 : 1)
    return v
  }

  // ---- To shout ------------------------------------------------------------------------------
  function relache() {
    const { t: tenu, c, elle } = L, m = elle ? { cle: 'vide' } : MOTS[ici_], fort = tenu >= FORT
    sortie = { ...L, dep: derriere(L.dep) }
    L = null
    cri = 0.55
    ui.etat.touche = ui.etat.prenom = null
    const vise = c && loin(c, H) < (fort ? 8 : 2.6) ? c : null, rino = m.cle === 'vide' && vise?.id === 'rino'
    if (elle) C.rino.d.tient(ACCROUPIE)
    // Nothing is written there. She has to ask for it first.
    if (rino && !elle && !vise.demande) return pasEcrit()
    if (m.cle === 'vide' && !rino) return t.crie('hero', 'Rien. De la peau.')
    const mot = rino ? 'Rinô' : m.texte
    t.crie('hero', mot + (fort ? ' !' : '.'))
    if (fort) moi.joue([[0, CRI, 20], [0.75, LIBRE, 8]], { fin: 1.1 }), t.secoue(0.12)
    // Whoever has no name turns round for anybody's.
    if (fort) for (const f of tous) if (!f.porte && !f.but && loin(local(f.p), H) < 7) f.regard = ici(H.x, H.z), t.apres(1.6 + 1.6 * h(), () => (f.regard = null))
    t.apres(fort ? 0.75 : 0.5, () => repond(vise, m.cle, fort, mot))
  }
  function repond(c, cle, fort, mot) {
    if (etape !== 'jeu') return
    const un = (id, l) => { const s = t.pioche(id, l); return s && t.dis([[c?.id ?? 'x', s]]) }
    if (!c || (c.etat === 'la' && !fort)) {
      const f = voisin(H, 7, (o) => !o.but), s = f && !c && t.pioche(fort ? 'foule' : 'pardon', fort ? FOULE : ['Pardon ?', 'Vous parlez à vos bras ?'])
      if (s) f.regard = ici(H.x, H.z), t.apres(3, () => (f.regard = null)), t.crie(qui(f), s)
      return
    }
    if (c.etat === 'la') {
      if (c.id === 'kaede' && cle === 'mio') return dune('mio', () => t.dis([['kaede', 'Elle est au village. Garde-la.', { mood: 'peine' }]]))
      if (c.id === 'kaede' && cle === 'moi') return dune('mien', () => t.dis([['kaede', 'Toi, tu ne l’as pas perdu.']]))
      if (cle === c.id || (c.id === 'rino' && cle === 'vide')) return un('encore' + c.id, { kaede: ['Je suis juste là.'], rino: ['Oui. Fort, comme ça. Encore une fois, et j’arrête.'], takeru: ['C’est moi ! J’adore.', 'Toujours moi !'] }[c.id])
      const s = t.pioche('foule', FOULE), f = voisin(H, 7, (o) => !o.but)
      return s && f && t.crie(qui(f), s)
    }
    if (!fort) return un('bas' + c.id, BAS[c.id])
    if (cle === c.id || (c.id === 'rino' && cle === 'vide')) return retrouve(c)
    c.faux++
    if (c.id === 'takeru') return t.dis([['takeru', c.faux === 1 ? `${mot} ? Va pour ${mot}. Enchanté.` : c.faux === 2 ? 'J’en ai deux, maintenant. Lequel est le plus solide ?' : 'Arrêtez d’en ajouter. Je n’ai que deux foulards.']])
    const s = FAUX[c.id][cle] ?? FAUX[c.id]['']
    if (s) t.dis([[c.id, s]])
  }

  // ---- They come back ---------------------------------------------------------------------------
  // The lens goes over somebody's shoulder; whoever stands in the way is not drawn.
  const degage = (a, c) => () => {
    rends()
    const dx = c[0] - a[0], dz = c[2] - a[2], l2 = dx * dx + dz * dz || 1
    for (const f of tous) {
      const p = local(f.p), u = clamp(((p.x - a[0]) * dx + (p.z - a[2]) * dz) / l2), d = hypot(p.x - a[0] - dx * u, p.z - a[2] - dz * u)
      if (d < 0.62) f.shown = false, caches.push(f)
    }
    // A friend who waits there is not drawn either: only the two who talk are.
    for (const o of eux) if (o.etat === 'la') {
      const u = clamp(((o.x - a[0]) * dx + (o.z - a[2]) * dz) / l2)
      if (u < 0.85 && hypot(o.x - a[0] - dx * u, o.z - a[2] - dz * u) < 0.75) o.d.montre(false), effaces.push(o)
    }
  }
  const effaces = []
  function rends() {
    for (const f of caches) f.shown = true
    caches = []
    for (const o of effaces.splice(0)) o.d.montre(true)
  }
  let cote = 1, grande = null // Kaede is a head taller than the frame would like
  const sur = (a, c, { recul = 0.85, large = 0.62, ht = 1.58, vise = c === grande ? 1.5 : 1.42, fov = 33, avance = 0.12, ...reste }) => {
    const l = loin(a, c) || 1, u = { x: (c.x - a.x) / l, z: (c.z - a.z) / l }, n = { x: -u.z * cote, z: u.x * cote }
    const de = [a.x - u.x * recul + n.x * large, ht, a.z - u.z * recul + n.z * large], vers = [c.x, vise, c.z]
    return { de, vers, de2: [de[0] + u.x * avance, ht, de[2] + u.z * avance], fov, vide: 0.6, ...reste, quand: [[0, degage(de, vers)], ...(reste.quand ?? [])] }
  }
  const deCote = (a, c, { recul = 3, ht = 1.5, vise = 1.25, fov = 40, glisse = 0.3, ...reste }) => {
    const l = loin(a, c) || 1, u = { x: (c.x - a.x) / l, z: (c.z - a.z) / l }, m = { x: (a.x + c.x) / 2, z: (a.z + c.z) / 2 }
    // From the other side, or from nearer, sooner than out of a stone.
    const la = (s, r) => ({ x: m.x - u.z * s * r - u.x * 0.6, z: m.z + u.x * s * r - u.z * 0.6 }), ouvert = ([s, r]) => [r, r / 2].every((k) => { const p = la(s, k); return libre(p.x, p.z) })
    const [s_, r_] = [[cote, recul], [-cote, recul], [cote, 2.2], [-cote, 2.2]].find(ouvert) ?? [cote, 1.7], p_ = la(s_, r_)
    const de = [p_.x, ht, p_.z], vers = [m.x, vise, m.z]
    return { de, vers, de2: [de[0] + u.x * glisse, ht, de[2] + u.z * glisse], fov, vide: 0.8, ...reste, quand: [[0, degage(de, vers)], ...(reste.quand ?? [])] }
  }
  function retrouve(c) {
    c.etat = 'revient'
    attend = true
    recherche = 0
    if (L) sortie = { ...L, dep: derriere(L.dep) }, (L = null), (ui.etat.touche = ui.etat.prenom = null)
    c.d.but = null
    c.d.tourne(cap(c, H)).regarde({ x: R.x + H.x, y: 1.6, z: R.z + H.z })
    if (c.id !== 'rino') c.d.tient(DEBOUT)
    t.tais()
    t.apres(0.3, () => (c.couleur.met(true), son.bruit?.('verre', 0.25, 3)))
    // Those around them have seen a colour. They look for theirs.
    for (const f of tous) if (!f.but && loin(local(f.p), c) < 6) f.regard = c.d, t.apres(4 + 2 * h(), () => (f.regard = null))
    t.apres(1.35, () => {
      const P = { x: c.x, z: c.z }, l = loin(H, P) || 1, d = c.id === 'rino' ? 1.15 : 1.5, u = { x: (H.x - P.x) / l, z: (H.z - P.z) / l }
      F = { x: P.x + u.x * d, z: P.z + u.z * d }
      if (!libre(F.x, F.z)) F = { x: P.x, z: P.z + d }
      F.yaw = cap(F, P)
      Object.assign(H, { x: F.x, z: F.z, yaw: F.yaw })
      c.d.tourne(cap(P, F)).regarde({ x: R.x + F.x, y: 1.6, z: R.z + F.z })
      moi.tient(DEBOUT, { sec: true }).regarde({ x: R.x + P.x, y: 1.5, z: R.z + P.z })
      sortie = null
      moi.rig?.skull.scale.setScalar(1)
      // The side with fewer people behind it.
      const n = { x: -(P.z - F.z), z: P.x - F.x }, sur_ = (s) => tous.filter((f) => loin(local(f.p), { x: P.x + s * n.x * 1.5, z: P.z + s * n.z * 1.5 }) < 2).length + (libre(P.x + s * n.x * 2, P.z + s * n.z * 2) ? 0 : 50)
      cote = sur_(1) <= sur_(-1) ? 1 : -1
      ;({ kaede: scKaede, rino: scRino, takeru: scTakeru })[c.id](c, F, P)
    })
  }
  function fin(c) {
    rends()
    c.etat = 'la'
    c.d.regarde(null)
    c.d.tient(DEBOUT)
    moi.regarde(null)
    moi.tient(LIBRE, { vite: 10 })
    lache()
    attend = false
    // Nobody left to look for: the scarves can start talking.
    if (!perdus().length && temps < RANGS - 3) temps = RANGS - 3
  }
  const manque = () => {
    const l = perdus().filter((c) => c.etat === 'perdu').map((c) => c.id)
    return l.length > 1 ? 'Rinô est à genoux près d’un pilier. Takeru dit bonjour à des inconnus. Rien de changé.'
      : l[0] === 'rino' ? 'Rinô est à genoux près d’un pilier, les mains pleines. Rien de changé.'
        : l[0] === 'takeru' ? 'Takeru dit bonjour à des inconnus. Rien de changé.' : 'Quatre. On y est tous. J’ai vérifié.'
  }
  function scKaede(c, A, P) {
    grande = P
    run.kaede = true
    plans(t, [
      sur(A, P, { s: 4.4, dit: [[0.3, 'kaede', 'Ne crie pas. Je suis là.', { mood: 'calme' }], [2.5, 'kaede', 'C’était long ?', { mood: 'peur' }]] }),
      sur(P, A, { s: 2.1, dit: [[0.25, 'hero', 'Une minute.']] }),
      sur(A, P, { recul: 0.05, large: 0.62, fov: 31, s: 7.6, dit: [[0.4, 'kaede', 'Je comptais. Je ne savais plus quoi, mais ça tombait juste.', { mood: 'peine' }], [5.2, 'kaede', 'Je n’ai pas aimé.', { mood: 'peine' }]] }),
      deCote(A, P, { s: 1.4 + manque().length / 16, dit: [[0.4, 'kaede', manque()]] }),
    ], () => fin(c))
  }
  function scRino(c, A, P) {
    run.rino = true
    // Back in the bag. She will need every one of them.
    for (const o of c.mains ?? []) o.visible = false
    // Over the left shoulder: the right arm is the one that helps her up.
    cote = -1
    const main = { x: R.x + mix(A.x, P.x, 0.52), y: 0.92, z: R.z + mix(A.z, P.z, 0.52) }, debout = () => c.d.tient(DEBOUT, { vite: 6 })
    const corps = veille === 'ecrire' ? [
      sur(A, P, { ht: 1.68, vise: 1.04, fov: 34, s: 5.2, quand: [[2.8, debout]], dit: [[0.3, 'rino', 'Rinô. C’est moi, ça ?', { mood: 'peur' }], [2.6, 'rino', 'Tu as bien fait de ne pas t’appliquer.', { mood: 'joie' }]] }),
      deCote(A, P, { s: 3.4, quand: [[0, () => (main.y = 1.08)]], dit: [[0.5, 'rino', 'Rends-moi ma main. Tu serres.', { mood: 'ruse' }]] }),
    ] : [
      sur(A, P, { ht: 1.68, vise: 1.04, fov: 34, s: 3.6, quand: [[1.9, debout]], dit: [[0.3, 'rino', 'Voilà. Fort. J’avais dit fort.', { mood: 'joie' }]] }),
      deCote(A, P, { s: 3.4, quand: [[0, () => (main.y = 1.08)]], dit: [[0.5, 'rino', 'Rends-moi ma main. Tu serres.', { mood: 'ruse' }]] }),
    ]
    if (veille === 'moi') corps.push(
      sur(A, P, { s: 2.6, dit: [[0.3, 'rino', 'Et vous, vous êtes qui ?', { mood: 'peur' }]] }),
      sur(P, A, { s: 4.8, dit: [[0.3, 'hero', `${moiNom}. La première fois, tu as mis trois minutes à me suivre.`]] }),
      sur(A, P, { recul: 0.05, large: 0.62, fov: 30, s: 8.6, dit: [[0.3, 'rino', 'Trois ? J’étais lente.', { mood: 'doute' }], [6.2, 'rino', 'Je vous suis.', { mood: 'joie' }]] }),
    )
    moi.prend('d', main)
    c.d.prend('g', main)
    plans(t, corps, () => { moi.prend('d', null), c.d.prend('g', null), fin(c) })
  }
  const REPONSES = {
    fort: [['takeru', 'Je suis là ! Ah oui. C’est pratique.', { mood: 'joie' }]],
    rire: [['takeru', 'Alors, c’est un sabotier qui entre dans une nef. Attends. Je cherche la fin.', { mood: 'ruse' }]],
    peur: [['takeru', 'Tu aurais pu commencer par autre chose.', { mood: 'peine' }]],
    cote: [['takeru', 'De quel côté ?', { mood: 'doute' }], ['hero', 'À droite. À gauche, c’est pris.'], ['takeru', 'Bon. Alors je me mets à droite.', { mood: 'joie' }]],
  }
  function scTakeru(c, A, P) {
    const s = sur(A, P, { s: 7, dit: [[0.4, 'takeru', c.faux ? 'Takeru. C’est moi, ça ? Je préfère à l’autre.' : 'Takeru. C’est moi, ça ? Ça sonne bien.', { mood: 'joie' }], [4, 'takeru', 'Et il est comment, Takeru ?', { mood: 'peur' }]] })
    plan2 = oeil(s.de2, s.vers, s.fov)
    plans(t, [s], () => {
      const cles = ['fort', 'rire', 'peur', 'cote']
      t.choix(['Il parle fort.', 'Il fait rire.', 'Il a peur qu’on l’oublie.', 'Il est à côté de moi.'].map((nom) => ({ nom })), (i) => {
        const cle = (run.takeru = cles[i])
        let q = cle === 'peur' ? 2 : 0.3
        const dit = [['hero', ['Il parle fort.', 'Il fait rire.', 'Il a peur qu’on l’oublie.', 'Il est à côté de moi.'][i]], ...REPONSES[cle],
          ...(flags['coeur.oubli'] && !flags['liens.takeru.retour'] ? [['takeru', 'Et toi, je te connais ?', { mood: 'doute' }], ['hero', 'Pas encore.']] : [['takeru', 'J’ai un truc à te raconter, et c’est embêtant, je ne sais plus lequel.', { mood: 'doute' }]])]
        // Every line in its own picture: whoever speaks is the one we see.
        const l = []
        for (const [who, text, extra] of dit) {
          const o = l.at(-1), d = 0.9 + text.length / 16
          if (o?.who === who) o.dit.push([o.s, who, text, extra]), (o.s += d + 0.2)
          else l.push({ who, dit: [[who === 'takeru' && l.length === 1 ? q : 0.3, who, text, extra]], s: d + 0.4 + (who === 'takeru' && l.length === 1 ? q : 0) })
        }
        plans(t, l.map(({ who, dit, s }, n) => (who === 'hero' ? sur(P, A, { s, dit }) : sur(A, P, { s, dit, ...(n > 2 ? { recul: 0.05, large: 0.62, fov: 31 } : {}) }))), () => { plan2 = null, fin(c) })
      }, { tait: [3, 10] })
    })
  }
  // Behind us, each in their own place. Takeru has asked which side.
  function suit(c, dt) {
    c.pas = (c.pas ?? 0) - dt
    if (c.pas > 0) return
    c.pas = 0.22
    // On both sides, never between the hero and the lens.
    const g = run.takeru === 'cote', [r, a] = { kaede: [-1.25, 0.5], rino: g ? [-2.05, 1.15] : [1.2, 0.6], takeru: g ? [1.1, 0] : [2.05, 1.1] }[c.id]
    const q = (c.vise = autour(H, r * cos(H.yaw) + a * sin(H.yaw), a * cos(H.yaw) - r * sin(H.yaw), eux.filter((o) => o !== c && o.etat === 'la'))), d = loin(q, c)
    if (d > (H.v > 0.5 ? 0.3 : 0.9) && libre(q.x, q.z)) c.d.va(...xy(q.x, q.z), clamp(max(H.v * 1.04, 1.5) + (d - 1) * 0.9, 1.3, 9), H.yaw)
  }

  // ---- What happens around them, by the clock ---------------------------------------------------
  function heures(dt) {
    temps += dt
    if (temps < RANGS && (bruit -= dt) < 0) {
      bruit = 10 + 4 * h()
      const f = voisin(H, 8, (o) => !o.assise), s = f && !t.parle && !eux.some((c) => loin(c, H) < 5) && t.pioche('bruits', BRUITS)
      if (s) t.dis([[qui(f), s]])
    }
    if (temps > RANGS) dune('cousins', () => {
      const f = voisin(H, 14, (o) => o.camp === 0 && !o.assise)
      t.dis([['Un foulard bleu', 'J’ai un foulard bleu. Vous aussi. On doit être cousins.']])
      if (f) f.regard = ici(H.x, H.z)
      range()
    })
    if (tri) trie(dt)
    const la = (...ids) => ids.every((id) => C[id].etat === 'la')
    // One thing at a time, and never over somebody who is being looked for.
    if (tri && !t.parle && !L && (propos -= dt) < 0) {
      const suites = [
        [RANGS + 8, 'bleus', true, [['Un foulard rouge', 'Ils nous veulent quoi, les bleus ?'], ['Un autre rouge', 'S’ils ont des bâtons, c’est qu’il y a une raison.']]],
        [RANGS + 15, 'deuxF', la('takeru', 'kaede'), [['takeru', 'Pourquoi ils se mettent en rang ?'], ['kaede', 'Ils ont la même couleur au cou.'], ['takeru', 'Moi, j’ai les deux.'], ['kaede', 'Enlèves-en un.'], ['takeru', 'Lequel ?']]],
        [RANGS + 25, 'face', la('rino'), [['rino', 'Ils ne savent plus comment ils s’appellent, et ils savent déjà qui est en face.', { mood: 'peur' }]]],
        [RANGS + 30, 'seuls', la('kaede'), [['kaede', 'Ils se rangent. Je n’aime pas quand les gens se rangent tout seuls.', { mood: 'peur' }]]],
      ]
      attendus = suites.some(([, cle, on]) => on && !dits.has(cle))
      const suite = suites.find(([a, cle, on]) => temps > a && on && !dits.has(cle))
      // From above, once: two heaps of people, and a gap that nobody has asked for.
      if (rangees > 0.62 && !dits.has('raison')) return dits.add('raison'), enRangs(), false
      if (suite) dits.add(suite[1]), (propos = 2.2), t.dis(suite[3])
    }
    // Whoever comes near a front line is asked the only question they have.
    if (tri && rangees > 0.25 && !L && !t.parle && !dits.has('camp')) {
      const f = voisin(H, 3.4, (o) => o.range)
      if (f) {
        dits.add('camp')
        const de = f.camp ? 'Un foulard rouge' : 'Un foulard bleu', a = local(f.p), c = cap(H, a)
        f.regard = ici(H.x, H.z)
        t.dis([[de, 'Et vous ? Vous n’avez rien au cou. Vous êtes de quel côté ?']], () => {
          if (etape !== 'jeu' || attend || L) return
          plan2 = oeil([H.x + 1.5 * sin(c) + 0.6 * cos(c), 1.6, H.z + 1.5 * cos(c) - 0.6 * sin(c)], [a.x, 1.4, a.z], 42)
          t.choix(['D’aucun.', revenus().length ? 'Je suis avec eux.' : 'Je cherche des amis.', 'Donnez-m’en un.', '[Montrer ses bras]'].map((nom) => ({ nom })), (n) => {
            run.camp = n
            plan2 = null
            t.dis([[de, ['Alors ne restez pas au milieu. C’est là que ça va se passer.', revenus().length ? 'Ils ne sont même pas de la même couleur, entre eux.' : 'Prenez un rang. On s’en fait vite, paraît-il.', 'On n’en a plus. Revenez après la bataille.', 'Ah. Le camp de ceux qui savent écrire. Il est petit.'][n]]])
            t.apres(4, () => (f.regard = null))
          }, { tait: [0, 9] })
        })
      }
    }
    return temps > DERNIER || (tri && !perdus().length && rangees > 0.92 && temps > RANGS + 28 && !attendus && !t.parle)
  }

  function enRangs() {
    F = { x: H.x, z: H.z, yaw: H.yaw }
    ui.etat.touche = null
    plans(t, [{ de: [2.5, 14, 90], vers: [0, 0, 62], de2: [-1.5, 11.5, 84.5], fov: 52, s: 8.2, net: true, dit: [[1, 'Un foulard bleu', 'On est combien ?'], [3, 'Un autre bleu', 'Beaucoup.'], [4.8, 'Un foulard bleu', 'Alors on a raison.']] }], lache)
  }

  // ---- One single picture: two hundred on the left, two hundred on the right, and us --------------
  // The one who shouts is the one we see: Kaede keeps the side of the bell.
  const PLACES = { hero: [-0.22, 64.75, SUD], takeru: [-1, 63.95, OUEST], rino: [0.72, 64.1, EST], kaede: [0.3, 63.5, NORD] }
  let onde = null, rotation = 0, silence = 0
  function milieu() {
    etape = 'prise'
    k = 0
    L = sortie = null
    ui.etat.touche = ui.etat.prenom = null
    moi.rig?.skull.scale.setScalar(1)
    run.perdus = perdus().map((c) => c.id)
    F = { x: PLACES.hero[0], z: PLACES.hero[1], yaw: PLACES.hero[2] }
    Object.assign(H, F)
    t.pose(R.x + F.x, R.z + F.z, F.yaw)
    moi.tient(DOS, { sec: true })
    for (const c of revenus()) c.d.place(...xy(PLACES[c.id][0], PLACES[c.id][1]), PLACES[c.id][2]).tient(DOS, { sec: true }), c.d.regarde(null)
    for (const c of perdus()) c.d.place(...xy(c.id === 'takeru' ? 11.6 : -11.6, { kaede: 69, rino: 60, takeru: 65 }[c.id]), c.id === 'takeru' ? OUEST : EST).tient(DOS, { sec: true })
    // Whoever is still on the way arrives while nobody is looking.
    for (const f of tous) if (f.place && !f.range) { b.libre(f); Object.assign(f.p, ici(f.place.x, f.place.z)), b.pose(f), (f.p.y = f.gy), (f.yaw = f.place.yaw), (f.but = f.tenue = null), (f.assise = false), (f.range = true), (f.porte = true), (f.gris = f.cendre = 0.45) }
    S.rumeur = 0.75
    const la = (id) => C[id].etat === 'la'
    if (la('takeru') && la('kaede')) t.dis([['takeru', 'Ils courent vers qui ?'], ['kaede', 'Vers nous. On est au milieu.']])
    else if (la('takeru')) t.dis([['takeru', 'C’est vers nous qu’ils regardent ?'], ['hero', 'Vers ceux d’en face.'], ['takeru', 'On est où, nous ?']])
    else if (la('kaede')) t.dis([['kaede', 'Deux cents à gauche. Deux cents à droite.'], ['kaede', 'On est au milieu.']])
    else if (la('rino')) t.dis([['rino', 'J’ai quarante bandes. Ils sont quatre cents.', { mood: 'peur' }]])
  }
  const faits = new Set(), une = (c, fn) => { if (!faits.has(c)) faits.add(c), fn() }
  function tourne(dt, i) {
    k += dt
    if (k > 2.2) for (let n = 0; n < 2; n++) { const f = tous[floor(h() * tous.length)]; if (k < 5 && f.range && f.arme && !(f.fige > 0) && abs(f.p.x - R.x) < 17) b.joue(f, 'brandit', { fade: 0.2 }) }
    if (k > 2.9) une('noires', () => S.corneilles.part())
    if (k > 5.6) une('charge', () => {
      son.cor?.(98, 3, 0.45)
      for (const f of tous) if (f.range) {
        const s = f.p.x < R.x ? 1 : -1
        b.libre(f)
        t.apres(0.05 + 0.06 * abs(abs(f.p.x - R.x) - 13) + 0.25 * h(), () => { if (f.porte) b.charge(f, R.x + s * 9, f.p.z + 1.4 * (h() - 0.5)), (f.but.pace = 2.75 + 0.4 * h()) })
      }
      for (const c of perdus()) c.d.va(...xy(c.id === 'takeru' ? 2.8 : -2.8, c.z), 2.8, null)
    })
    if (k > 5.9) une('coup', () => (onde = S.loi.sonne()))
    const r = onde?.r ?? 0
    // Everybody hears their own shoes, and then nobody hears anything.
    const but = r > 62 && r < 104 ? 0.42 : 1
    b.tempo += (but - b.tempo) * (1 - exp(-dt * 6))
    S.rumeur = r > 74 ? 0.8 * clamp((112 - r) / 34) : min(0.95, S.rumeur + dt * 0.06)
    // A name that is being said when it goes by stays where it is. Nobody explains it.
    for (const c of revenus()) {
      c.dit = max(0, c.dit - dt)
      if (!c.passe && r > hypot(c.x - W.x, c.z - W.z)) {
        c.passe = true
        if (c.dit > 0) run.tenus = (run.tenus ?? 0) + 1, (c.tenu = true)
        else c.couleur.met(false), (c.perd = true), c.d.tient(DEBOUT, { vite: 5 }), (c.d.humeur = 'doute')
      }
    }
    if (k > 5 && !silence) ui.etat.touche = { text: 'Crie' }
    if (i.pressed && k > 5 && !silence && cri <= 0) {
      cri = 0.7
      const l = revenus().filter((c) => !c.passe).sort((p, q) => p.dit - q.dit), c = l[0]
      if (c) {
        c.dit = 2.4
        t.crie('hero', NOM[c.id] + ' !')
        moi.joue([[0, CRI, 24], [0.45, DOS, 10]], { fin: 0.8 })
      } else if (!revenus().length) dune('seul', () => t.crie('hero', 'Il y a quelqu’un ?'))
    }
    // They were running. They do not know towards what, and slow down one after the other.
    for (const f of tous) if (f.gris === 1 && f.elan === null && !f.trotte) {
      f.trotte = true
      const s = f.place.x < 0 ? 1 : -1, p = local(f.p), reste = abs(p.x) > 2.6 ? min(2.4, abs(p.x) - 2.1) : 0
      if (reste > 0.2) f.but = { ...ici(p.x + s * reste * (0.4 + 0.6 * h()), p.z), pace: 1.9, stop: 0.3, arrive: () => (f.but = null) }
    }
    ecarte(CENTRE, 2.05, dt, 11)
    const oe = orbite()
    ecarte({ x: oe[0], z: oe[2] }, 1.35, dt, 11)
    if (r > 104 && !silence) silence = 1e-3, (ui.etat.touche = null), t.tais()
    if (silence) silence += dt
    if (silence > 3.4) apres()
    return oeil(oe, [mix(0, -0.1, rotation), mix(1.35, 1.3, rotation), mix(64.1, 62.2, rotation)], mix(50, 44, rotation))
  }
  function orbite() {
    rotation = lisse(k / 5.4)
    const a = -4.1 * (1 - rotation) + 0.12 + 0.016 * max(0, k - 5), r = mix(4.6, 3.5, rotation)
    return [CENTRE.x + r * sin(a), mix(1.95, 1.6, rotation), CENTRE.z + r * cos(a)]
  }

  function apres() {
    etape = 'film'
    b.tempo = 1
    S.loi.ondes.length = 0
    S.rumeur = 0
    const mets = (f, x, z, yaw) => { b.libre(f), (f.etat = 'scene'), (f.but = f.regard = null), Object.assign(f.p, ici(x, z)), b.pose(f), (f.p.y = f.gy), (f.yaw = yaw), b.joue(f, 'regarde', { fade: 0, tenir: true }) }
    const bleu = tous.filter((f) => f.camp === 0 && !f.nom && [0, 1, 2, 7].includes(f.body) && f.arme), rouge = tous.filter((f) => f.camp === 1 && !f.nom && [3, 4, 5].includes(f.body) && f.arme)
    const pr = (l, x, z) => l.sort((p, q) => loin(local(p.p), { x, z }) - loin(local(q.p), { x, z }))[0], u = pr(bleu, -3, 59), v = pr(rouge, -2, 59)
    const pu = { x: -3.1, z: 59.2 }, pv = { x: -2.2, z: 59.75 }, l = [], perd = revenus().filter((c) => c.perd)
    if (u && v) {
      const la = () => { mets(u, pu.x, pu.z, cap(pu, pv)), mets(v, pv.x, pv.z, cap(pv, pu)), (u.nom = 'Un foulard bleu'), (v.nom = 'Un foulard rouge'), (u.regard = v.p), (v.regard = u.p) }
      const seuls = () => { for (const f of tous) if (f !== u && f !== v && f.shown !== false && loin(local(f.p), { x: -2.65, z: 59.5 }) < 1.3) f.shown = false, caches.push(f); u.shown = v.shown = true }
      cote = 1
      const un = sur(pv, pu, { recul: 0.7, large: 0.66, s: 3.5, dit: [[0.9, 'Un foulard bleu', 'Excusez-moi. J’allais quelque part.']] }), deux_ = sur(pu, pv, { recul: 0.7, large: 0.66, s: 3.4, dit: [[0.4, 'Un foulard rouge', 'Moi aussi. Vers vous, je crois.']] })
      un.quand.unshift([0, la])
      for (const q of [un, deux_]) q.quand.push([0, seuls]), l.push(q)
    }
    // The others are given back what they have just lost. It takes one word each.
    const A = { x: PLACES.hero[0], z: PLACES.hero[1] }
    for (const c of perd.filter((q) => q.id !== 'kaede')) {
      const P = { x: c.x, z: c.z }, [q, rep, mood] = c.id === 'rino' ? ['Rinô.', 'Encore ? Bon. On ne va pas en faire un métier.', 'ruse'] : ['Takeru.', 'Ah. Et il est comment, déjà ?', 'doute']
      const de = c.id === 'rino' ? [P.x + 1.75, 1.5, P.z + 0.45] : [P.x - 1.75, 1.5, P.z - 0.6], vers = [P.x, 1.42, P.z]
      l.push({ de, vers, fov: 34, s: 5.2, vide: 0.9, quand: [[0, degage(de, vers)], [0.8, () => c.couleur.met(true)], [1, () => { c.d.regarde({ x: R.x + A.x, y: 1.6, z: R.z + A.z }), (c.d.humeur = 'calme') }]], dit: [[0.4, 'hero', q], [1.9, c.id, rep, { mood }]] })
    }
    const K = C.kaede
    if (K.etat === 'la') {
      // Between two pictures, Rinô takes one step aside.
      const P = { x: K.x, z: K.z }, de = [P.x + 0.62, 1.52, P.z + 1.85], vers = [P.x + 0.08, 1.38, P.z - 0.2], place = () => C.rino.etat === 'la' && C.rino.d.place(...xy(1.45, 63.9), EST)
      l.push(K.perd
        ? { de, vers, de2: [de[0] - 0.1, 1.52, de[2] - 0.2], fov: 34, s: 7.4, vide: 0.9, quand: [[0, () => { place(), degage(de, vers)(), K.d.tourne(cap(P, A)), K.d.joue([[0.5, EPAULE, 9]], { fin: 2.6 }) }], [2.9, () => K.couleur.met(true)], [3.2, () => (K.d.tourne(SUD + 0.4), (K.d.humeur = 'calme'))]], dit: [[1.2, 'kaede', 'Un.'], [2.6, 'hero', 'Kaede.'], [4.4, 'kaede', 'Je sais. Deux.', { mood: 'peine' }]] }
        : { de, vers, de2: [de[0] - 0.1, 1.52, de[2] - 0.2], fov: 34, s: 4, vide: 0.9, quand: [[0, () => { place(), degage(de, vers)() }], [0.5, () => K.d.tourne(SUD + 0.4)]], dit: [[1.4, 'kaede', 'Deux.', { mood: 'calme' }]] })
    } else {
      // Nobody counts any more. Somebody has to.
      const de = [A.x + 0.6, 1.5, A.z + 1.7], vers = [A.x, 1.42, A.z]
      l.push({ de, vers, de2: [de[0] - 0.12, 1.5, de[2] - 0.2], fov: 34, s: 3.8, vide: 0.9, quand: [[0, () => { degage(de, vers)(), moi.tient(DEBOUT) }]], dit: [[1.6, 'hero', 'Deux.']] })
    }
    plans(t, l, () => { rends(), (etape = 'fini') })
  }

  // ---- To begin with: how many they are, and one voice --------------------------------------------
  function commence() {
    etape = 'jeu'
    run.bras = 1
    lache()
    moi.tient(LIBRE)
  }
  if (!t.essai && !run.bras) {
    etape = 'film'
    plans(t, [{ de: [15, 12.5, 83], vers: [-1, 0.6, 52], de2: [9.5, 8.6, 73], fov: 44, s: 6, net: true, dit: [[1.4, 'kaede', 'Deux cent deux. Deux cent trois.'], [3.9, 'kaede', 'Deux cent quatre.']] }], commence)
  } else commence()

  return {
    get etat() { return { etape, bras: true, C, H, lis: L, mot: MOTS[ici_].cle, temps, rangees, k, attend, veille, revenus: revenus().map((c) => c.id), S } },
    update(dt, time, i) {
      suisLeJeu(dt)
      cri = max(0, cri - dt)
      if (etape === 'fini') return { done: true, hold: true, view: oeil([-0.1, 1.5, 66.3], [-0.2, 1.35, 64.5], 34) }
      for (const c of eux) {
        if (c.etat === 'perdu' && !c.emporte && etape !== 'prise' && !(L && L.c === c)) VIE[c.id](c, dt)
        else if (c.etat === 'perdu' && L?.c === c && c.id !== 'rino') c.d.but = null, c.vise = null
        else if (c.etat === 'la' && etape === 'jeu' && !attend) suit(c, dt)
        if (etape !== 'prise') ecarte(c, 0.7, dt)
      }
      if (t.film) return {}
      if (t.choisit) return { hold: true, view: plan2 }
      if (etape === 'prise') return { hold: true, view: tourne(dt, i) }
      if (etape !== 'jeu') return { hold: true }
      if (attend) {
        if (sortie) sortie.k = max(0, sortie.k - dt * 0.4)
        return { hold: true, ...(sortie ? { view: yeux(dt) } : {}) }
      }
      if (heures(dt) && (!L || temps > DERNIER + 5)) return milieu(), { hold: true, view: tourne(0, {}) }
      if (L) {
        lit(dt, i)
        if (!i.held && L.t > 0.12) relache()
        return { hold: true, view: yeux(dt) }
      }
      if (sortie) {
        if ((sortie.k -= dt / 0.3) <= 0) sortie = null, moi.rig?.skull.scale.setScalar(1), t.pose(R.x + H.x, R.z + H.z, H.yaw), ctx.game?.turn?.(H.yaw, 1)
        else return { hold: true, view: yeux(dt) }
      }
      if (i.pressed && cri <= 0) return leve(), { hold: true, view: yeux(dt) }
      if (!moi.joue_) moi.tient(LIBRE, { vite: 9 })
      ui.etat.touche = perdus().length ? { text: 'Garde appuyé pour lire tes bras' } : null
      // Somebody who looks for a long time is told what can be seen from here.
      recherche += dt
      const c = recherche > 14 ? eux.filter((q) => q.etat === 'perdu').sort((p, q) => loin(p, H) - loin(q, H))[0] : null
      return c ? { target: { name: VU[c.id], ...ici(c.x, c.z) } } : {}
    },
    clear() {
      if (t.b) b.tempo = 1
      ui.etat.prenom = ui.etat.touche = null
      moi.rig?.skull.scale.setScalar(1)
      deux?.removeFromParent()
      deux?.traverse((o) => o.geometry?.dispose())
    },
  }
})
void PI
