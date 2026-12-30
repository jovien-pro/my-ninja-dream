import { Quaternion, Vector3 } from 'three'
import { acte } from '../theatre.js'
import { batteur } from './batteur.js'
import { C, CHEFS, EST, OUEST, TAMBOUR, bannieres, compagnon, gombei, laRoche, leBloc, leTronc, lesPierres, lesTambours, pleine } from './lieu.js'

// 4. The slope came down on both camps. Thirty-one people are under it. The
// drum that started everything is used to hear them: one beat, then silence.
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const bout = (k, a) => ({ x: k.x + Math.sin(a) * 2.5 * k.size, z: k.z + Math.cos(a) * 2.5 * k.size })
// x, z from the centre; n people; bras: hands needed; poids: good heaves needed.
const TAS = [
  { x: -3.5, z: -8.5, n: 3, bras: 3, poids: 3, size: 1.1, mots: [['Une voix', 'Je suis de l’autre camp, je vous préviens.'], ['rino', 'Tu es surtout de l’autre côté du rocher. Pousse.']] },
  { x: -11, z: -10.5, n: 4, bras: 4, poids: 4, size: 1.35, mots: [['Une voix', 'On jouait à qui respire le moins. Je menais.'], ['rino', 'Tu as gagné. Assieds-toi. Compte tes doigts devant moi.']] },
  { x: 5.5, z: -11, n: 5, bras: 5, poids: 4, size: 1.45, tronc: true, mots: [['Une voix', 'J’ai sauvé la louche !'], ['takeru', 'Je le savais. Je savais qu’il y avait une louche.']] },
  { x: -17, z: -7, n: 3, bras: 4, poids: 4, size: 1.3, dame: true, mots: [['Une vieille dame', 'Vous n’auriez pas vu un panier ? Avec du fil. Tout était rangé par couleur.'], ['hero', 'On va le chercher, madame.'], ['Une vieille dame', 'Oh, non. Cherchez les gens d’abord. Le bleu peut attendre.']] },
  { x: 11, z: -7.5, n: 6, bras: 6, poids: 5, size: 1.7, mots: [['Une voix', 'On est cinq !'], ['rino', 'Six. J’en vois six.'], ['Wakaba', 'Bonjour. Je me suis trompée de trou.']] },
  { x: -8, z: -15, n: 4, bras: 6, poids: 5, size: 1.6, tronc: true, takeru: true, mots: [['rino', 'Takeru. Depuis combien de temps tu tiens cette pierre tout seul ?'], ['takeru', 'Je la tiens pas. Je m’appuie.'], ['rino', 'Montre ton dos. Non. Montre ton dos.']] },
  { x: 1, z: -15.5, n: 4, bras: 7, poids: 5, size: 1.75, mots: [['Une voix', 'La main dehors, c’est la mienne. Merci de l’avoir tenue.'], ['Une autre voix', 'C’était pas moi.'], ['Une voix', 'Alors quelqu’un d’autre est très gentil.']] },
  { x: -3.4, z: -19, n: 2, bras: 9, poids: 6, size: 2.1, chefs: true },
]
// How high above the ground the middle of a buried stone is, for a size of one.
const ENFONCE = 0.42, PENCHE = 0.44, HAUT = new Vector3(0, 1, 0), AXE = new Vector3(), PLAT = new Quaternion()
const TOTAL = TAS.reduce((n, k) => n + k.n, 0)
const COULEES = [34, 78, 124, 172, 226]
const DIT = ['', 'Un', 'Deux', 'Trois', 'Quatre', 'Cinq', 'Six', 'Sept', 'Huit', 'Neuf', 'Dix']

export default acte({ sur: 'Sous la pente', nom: 'L’éboulement' }, (t, ctx) => {
  const { b, run } = t, rnd = t.hasard
  t.pose(C.x - 1, C.z - 1.5, 0)
  t.brise(0.25, 0.7, 0.8)
  bannieres(t, 0, 0.86, C.x + 24)
  bannieres(t, 1, 0.86, C.x - 23)
  const { oren: caisse } = lesTambours(t), oren = batteur(t, caisse, { garde: 0.5 }), rino = compagnon(t, 'rino', C.x - 5, C.z - 4.4, 0.4), takeru = compagnon(t, 'takeru', C.x + TAS[5].x + 1.6, C.z + TAS[5].z + 0.6, Math.PI * 0.6)
  const murs = [], petites = []
  const tas = TAS.map((k, i) => {
    const x = C.x + k.x, z = C.z + k.z, a = i * 1.9, gros = laRoche(t, { x, z, yaw: a }, k.size, i + 2), forme = leBloc(k.size, i + 2), q0 = new Quaternion().setFromAxisAngle(HAUT, a)
    return { ...k, i, x, z, a, gros, forme, q0, sol: t.sol(x, z) }
  })
  tas.forEach((k, i) => {
    const { x, z, gros, forme, a, q0, sol } = k, vers = pente(k)
    // The rubble lies on both sides: one way the stone will go, the other way people push.
    for (let j = 0; j < 8; j++) {
      const s = j % 2 ? 1 : -1, u = vers + s * (0.95 + 0.62 * rnd()), size = k.size * (j < 4 ? 0.24 + 0.18 * rnd() : 0.09 + 0.08 * rnd()), q = k.size * 1.06 + size * 0.75 + 0.45 * rnd(), px = x + q * Math.sin(u), pz = z + q * Math.cos(u)
      petites.push({ x: px, y: t.sol(px, pz) + 0.3 * size, z: pz, yaw: u, size, seed: i * 7 + j + 20 })
    }
    // The trunk leans on the stone, and drops when the stone goes.
    const cote = i % 2 ? 1 : -1, tronc = k.tronc && leTronc(t, { x: x + Math.cos(vers) * cote * k.size * 1.15 + Math.sin(vers) * 0.7, z: z - Math.sin(vers) * cote * k.size * 1.15 + Math.cos(vers) * 0.7, yaw: vers - Math.PI / 2 + 0.2 }, 4.4, 0.24, i)
    if (tronc) tronc.position.y += 0.46
    gros.position.y = sol + ENFONCE * k.size
    if (ctx.solids && t.vu) murs[i] = ctx.solids([pleine({ x, z, w: k.size * 0.72, d: k.size * 0.72 }, k.size * 1.4)])
    Object.assign(k, { vers, tronc, fin: bout(k, vers), pris: forme.assise(q0) - ENFONCE * k.size, leve: 0, vu: 0, fait: false, entendu: 0, marque: null, aides: new Set() })
  })
  lesPierres(t, petites)
  // The others stand where the slope left them, grey with dust.
  const libres = []
  for (let i = 0; i < 74; i++) {
    const a = rnd() * 6.283, q = 5 + 15 * rnd(), x = C.x - 3 + q * Math.sin(a) * 1.25, z = C.z - 1 + q * Math.abs(Math.cos(a)) * 0.8 * (rnd() < 0.72 ? 1 : -1)
    if (tas.some((k) => dist(k, { x, z }) < k.size + 1.4)) continue
    const f = b.recrute({ camp: i % 2, x, z, yaw: Math.atan2(x - C.x, z - C.z + 12), kit: rnd() < 0.7 ? 'libre' : undefined })
    f.etat = 'hebete'
    f.tenue = rnd() < 0.3 ? 'rendu' : null
    libres.push(f)
  }
  const G = gombei(t, C.x + 3, C.z - 4.4, 0)
  G.etat = 'hebete'
  libres.push(G)
  const suite = new Set()
  let etape = 'film', temps = 0, sauves = 0, tenu = 0, garde = false, ecoute = 0, effort = null, coulee = null, suivante = 0, dit = 0, appels = 0, voile = 0, blesses = 0, hiss = 0, chefs = null
  t.foule(0.1)

  const nuage = (n, w = 22) => { for (let i = 0; i < n; i++) { const x = C.x - 3 + w * 2 * (rnd() - 0.5), z = C.z - 10 + 16 * (rnd() - 0.5); t.dust.voile(x, t.sol(x, z), z, 2.4, { n: 1, size: 5.4, life: 8, alpha: 0.3, vx: 0.2 }) } }
  nuage(34)
  t.plan([
    { de: [C.x - 2, 1.2, C.z + 3.4], vers: [C.x - 4, 1.4, C.z - 10], de2: [C.x - 2, 1.5, C.z + 1.6], fov: 48, s: 5.4, dur: true, quand: [[1.6, () => nuage(16)]], dit: [[1, 'Quelqu’un', 'Un.'], [1.9, 'Quelqu’un d’autre', 'Deux.'], [3, 'Une voix', 'Chez vous ou chez nous ?'], [4.2, 'rino', 'Continuez !']] },
    { de: [TAMBOUR.x - 0.1, 1.3, TAMBOUR.z + 1.95], vers: [TAMBOUR.x - 1.15, 1.36, TAMBOUR.z], de2: [TAMBOUR.x - 0.3, 1.34, TAMBOUR.z + 1.75], fov: 36, s: 7.6, dit: [[0.2, 'oren', 'Il en manque trente et un. Je les ai vus d’ici. Je compte tout, pardon.'], [4.2, 'rino', 'Où ?'], [5.2, 'oren', 'Dessous. Si vous me laissez taper une fois, une seule, ils pourront répondre.']] },
  ], () => {
    etape = 'cherche'
    t.lentille()
    ecouter(true)
  })

  // One beat. Everyone holds their breath, and the buried knock back.
  function ecouter(premier = false) {
    ecoute = 4.6
    oren.frappe()
    t.son.tambour(1, 12)
    t.foule(0)
    for (const f of libres) if (f.etat !== 'porte' && f.etat !== 'terre' && f.fige <= 0) f.but = null
    if (premier || b.time > dit) {
      dit = b.time + 12
      if (!premier) t.crie('rino', ['Chut. Tout le monde.', 'Taisez-vous. Vous aussi, là-bas.', 'Plus un mot.'][appels % 3])
    }
    const h = t.hero()
    tas.filter((k) => !k.fait && (!k.chefs || sauves >= TOTAL - 2)).forEach((k) => {
      const d = dist(k, h)
      t.apres(0.7 + 0.07 * d, () => {
        for (const s of [0, 0.22]) t.apres(s, () => t.son.toc(d * 0.5))
        k.entendu = 6
        k.marque ??= t.marque({ kind: 1, x: k.x, z: k.z, w: k.size + 1.5, colour: [1, 0.8, 0.4], value: 1, force: 0 })
        t.dust.souffle(k.x, t.sol(k.x, k.z) + 0.3, k.z, { n: 3, r: 0.6, size: 0.5 })
      })
    })
  }
  function appelle() {
    const h = t.hero(), place = 12 - suite.size
    const viens = libres.filter((f) => (f.etat === 'hebete' || f.etat === 'libre') && !suite.has(f) && dist(f.p, h) < 8.5).sort((p, q) => dist(p.p, h) - dist(q.p, h)).slice(0, Math.min(3, place))
    for (const f of viens) {
      suite.add(f)
      b.libre(f)
      if (f.arme && f.style !== 'porte') b.depose(f)
      f.etat = 'suite'
      f.tenue = null
      f.regard = null
    }
    t.son.corde(viens.length ? 262 : 175, 0, 0.6)
    // The string answers at once. The words wait for whoever is talking under there.
    if (b.time > hiss && !t.parle) {
      hiss = b.time + (viens.length ? 3 : 9)
      const deux = viens.some((f) => f.camp) && viens.some((f) => !f.camp)
      ctx.say?.('hero', viens.length ? (deux ? ['Vous, et vous aussi. Avec moi.', 'Tous les deux camps, par ici.', 'Vos mains. N’importe lesquelles.'] : ['Venez. J’ai besoin de mains.', 'Vous, avec moi.', 'Par ici, vite.'])[appels % 3] : 'Personne n’est assez près.')
    }
    appels++
  }
  // Which way a stone can go: away from the others, and from those who talk last.
  function pente(k) {
    const D = 2.5 * k.size, fin = tas.find((o) => o.chefs)
    let best = 0, moins = 1e9
    for (let i = 0; i < 32; i++) {
      const a = (i / 32) * 6.283, dx = Math.sin(a), dz = Math.cos(a)
      let prix = k.chefs ? 9 * Math.abs(dz) : 0.8 * Math.max(0, dz)
      for (const o of tas) if (o !== k) for (const u of o.fin ? [o, o.fin] : [o]) {
        const s = Math.max(0, Math.min(D, (u.x - k.x) * dx + (u.z - k.z) * dz)), d = Math.hypot(k.x + dx * s - u.x, k.z + dz * s - u.z)
        prix += 6 * Math.max(0, k.size + o.size + 0.3 - d)
      }
      if (!k.chefs) prix += 4 * Math.max(0, 5.4 + k.size - Math.hypot(k.x + dx * D - fin.x, k.z + dz * D - fin.z - 2.6))
      if (prix < moins) (moins = prix), (best = a)
    }
    return best
  }
  function commence(k) {
    effort = { k, t: 0, faute: 0, n: 0 }
    const gens = [...suite], milieu = k.vers + Math.PI, large = Math.min(1.25, 0.3 * gens.length)
    gens.forEach((f, i) => {
      suite.delete(f)
      k.aides.add(f)
      // Everybody on the same side, hands on the stone where the stone is.
      const a = milieu + (gens.length > 1 ? (i / (gens.length - 1)) * 2 - 1 : 0) * large, q = k.forme.bord(a - k.a, 1.16 - ENFONCE * k.size) + 0.5
      f.etat = 'porte'
      f.but = { x: k.x + q * Math.sin(a), z: k.z + q * Math.cos(a), pace: 4.4, stop: 0.25, yaw: Math.atan2(Math.sin(a), Math.cos(a)), arrive: () => b.joue(f, 'pousse', { fade: 0.2, tenir: true }) }
      f.regard = { x: k.x, z: k.z }
    })
  }
  // « Ho… hisse. » The ring falls on the second word.
  function hisse(dt, input) {
    const { k } = effort, T = 1.7
    effort.t += dt
    const v = effort.t / T, bon = v > 0.8 && v < 1.18
    t.ui.etat.peau = Object.assign(t.ui.etat.peau ?? {}, { avance: Math.min(1, v) })
    t.ui.etat.touche = { text: v < 0.55 ? 'Ho…' : '…hisse !', garde: v > 0.76 }
    if (effort.t - dt < 0.02) t.son.bord(2)
    if (input.pressed && bon) {
      effort.t = 0
      effort.n++
      k.leve = effort.n / k.poids
      t.ui.etat.peau.bon = 1
      t.secoue(0.35)
      t.son.bois(1, 0.7)
      t.son.gravier(0.5)
      t.foule(0.45)
      t.dust.souffle(k.x, t.sol(k.x, k.z), k.z, { n: 8, r: k.size, size: 1 })
      if (effort.n >= k.poids) return libere(k)
    } else if (input.pressed || v >= 1.18) {
      effort.t = input.pressed ? 0 : -0.25
      t.ui.etat.peau.rate = 1
      if (input.pressed || effort.n) {
        effort.n = Math.max(0, effort.n - 1)
        k.leve = effort.n / k.poids
        t.son.impact(0.35)
      }
      if (++effort.faute % 3 === 1 && b.time > dit) {
        dit = b.time + 6
        t.crie('Gombei', ['« Hisse », c’est le deuxième mot !', 'Ensemble ! J’ai tout le poids, moi !', 'Attendez le « ho » !'][effort.faute % 3])
      }
    }
  }
  function lache() {
    if (!effort) return
    for (const f of effort.k.aides) if (f.etat === 'porte') b.libre(f), (f.etat = 'hebete'), (f.regard = null), (f.but = null)
    effort.k.aides.clear()
    effort.k.leve = 0
    effort = null
    t.ui.etat.peau = null
  }
  function libere(k) {
    k.fait = true
    murs[k.i]?.()
    k.marque?.clear()
    k.marque = null
    // It stops on one of its sides, never on its narrow top: the turn is chosen
    // for the lowest rest, and shows the earth that was under it.
    const axe = new Vector3(Math.cos(k.vers), 0, -Math.sin(k.vers)), q = new Quaternion()
    let bas = 9, tour = 1.6
    for (let a = 1.15; a < 2.5; a += 0.03) { const h = k.forme.assise(q.setFromAxisAngle(axe, a).multiply(k.q0)); if (h < bas - 1e-3) (bas = h), (tour = a) }
    k.roule = { t: 0, axe, tour, D: 0.92 * k.size * tour }
    k.fin = { x: k.x + Math.sin(k.vers) * k.roule.D, z: k.z + Math.cos(k.vers) * k.roule.D }
    if (ctx.solids && t.vu) murs[k.i] = ctx.solids([pleine({ ...k.fin, w: k.size * 0.8, d: k.size * 0.8 }, k.size * 1.4)])
    sauves += k.n
    t.son.eboulement(1.6, 0.4)
    t.secoue(0.7)
    const aides = [...k.aides]
    effort = null
    t.ui.etat.peau = null
    t.foule(0.7)
    t.apres(1.2, () => t.foule(0.2))
    if (k.chefs) return dispute(k, aides)
    for (let i = 0; i < k.n; i++) {
      const a = i * 2.1 + k.i, x = k.x + 0.6 * Math.sin(a), z = k.z + 0.6 * Math.cos(a), f = b.recrute({ camp: (i + k.i) % 2, x, z, yaw: a, kit: 'libre', nom: k.dame && !i ? 'Une vieille dame' : '', body: k.dame && !i ? 3 : undefined, habits: k.dame && !i ? { haut: 0x6d4a52, bas: 0x4a4038, cheveux: 0xd8d4cc, peau: 0xf0c4a0 } : null })
      f.etat = 'scene'
      f.solide = false
      b.joue(f, 'rendu', { fade: 0, tenir: true })
      const aide = aides[i % aides.length]
      t.apres(1.1 + 0.5 * i, () => {
        // Whoever pulled them out takes them by the arm, whichever camp it is.
        b.libre(f)
        const x2 = C.x + 5 + 7 * rnd(), z2 = C.z + 3 + 7 * rnd()
        f.but = { x: x2, z: z2, pace: 1.3, stop: 0.3, arrive: () => b.assied(f, { doux: true }) }
        if (aide?.etat === 'porte') b.libre(aide), (aide.regard = null), (aide.but = { x: x2 + 0.75, z: z2, pace: 1.35, stop: 0.3, arrive: () => { aide.etat = 'hebete'; aide.tenue = 'soigne' } })
      })
    }
    aides.slice(k.n).forEach((f) => { b.libre(f), (f.etat = 'suite'), (f.regard = null), suite.add(f) })
    if (k.takeru) t.apres(2, () => etape === 'cherche' && takeru.va(C.x + 2, C.z - 3, 1.5))
    t.dis(k.mots)
    if (sauves === TOTAL - 2) t.dis([['oren', 'Vingt-neuf. Il en manque deux. Chut, écoutez : ils ne tapent pas, ils discutent.']], () => ecouter(true))
  }
  // The slope is not finished. Pebbles first, then the rest.
  function gronde() {
    const vise = effort ? effort.k.x : tas.filter((k) => !k.fait).sort((p, q) => dist(p, t.hero()) - dist(q, t.hero()))[0]?.x ?? C.x
    coulee = { x: vise + 1.2 * (rnd() - 0.5), w: 4.6, t: 0, T: 4.4, bruit: 0 }
    coulee.bande = t.marque({ kind: 2, x: coulee.x, z: C.z - 11, w: coulee.w, d: 13, colour: [0.9, 0.3, 0.16], value: 0, force: 0.8 })
    t.son.gravier(1)
    t.crie('oren', ['Pardon ! Ça recommence !', 'Encore ! Au-dessus de vous !', 'Bougez de là, s’il vous plaît ! Vite !'][suivante % 3])
  }
  // Lifted, the stone tips over its far edge; let go, it rolls and settles.
  const tourne = new Quaternion(), couche = new Quaternion(), droit = new Vector3()
  // The slope under a stone, over its own width: a flat face lies along it.
  function versant(x, z, r) {
    droit.set(t.sol(x - r, z) - t.sol(x + r, z), 2 * r, t.sol(x, z - r) - t.sol(x, z + r)).normalize()
    if (droit.y < 0.8) droit.set(0, 1, 0)
    return couche.setFromUnitVectors(HAUT, droit)
  }
  function bouge(k, dt) {
    const r = k.roule
    if (r ? r.t > 3 : Math.abs(k.vu - k.leve) < 1e-3) return
    k.vu += (k.leve - k.vu) * (1 - Math.exp(-dt * 7))
    let angle = PENCHE * k.vu, sort = k.vu, pose = 0
    if (r) {
      const avant = r.t
      r.t += dt
      const u = Math.min(1, r.t / 1.5), e = u * u * (2.2 - 1.2 * u), reste = r.t - 1.5
      angle = PENCHE + (r.tour - PENCHE) * e + (reste > 0 ? 0.07 * Math.exp(-4.5 * reste) * Math.sin(15 * reste) : 0)
      sort = 1
      pose = e
      if (k.tronc) k.tronc.position.y -= Math.min(dt * 0.6, Math.max(0, k.tronc.position.y - t.sol(k.tronc.position.x, k.tronc.position.z) - 0.2))
      if (avant < 1.45 && r.t >= 1.45) {
        t.son.impact(0.8)
        t.secoue(0.5)
        t.dust.souffle(k.fin.x, t.sol(k.fin.x, k.fin.z), k.fin.z, { n: 14, r: k.size, size: 1.5 })
      }
    }
    const loin = r ? r.D * Math.min(1, (angle - PENCHE) / (r.tour - PENCHE)) : 0, x = k.x + Math.sin(k.vers ?? 0) * loin, z = k.z + Math.cos(k.vers ?? 0) * loin
    if (k.vers !== undefined) tourne.setFromAxisAngle(AXE.set(Math.cos(k.vers), 0, -Math.sin(k.vers)), angle).multiply(k.q0)
    else tourne.copy(k.q0)
    k.gros.position.x = x
    k.gros.position.z = z
    const haut = k.forme.assise(tourne)
    let y = t.sol(x, z) + haut - k.pris * (1 - sort)
    if (pose) {
      // It ends flat on the slope, a hand deep in the earth it has just crushed.
      const q = versant(x, z, 0.8 * k.size), n = droit.y
      y += (haut / n - haut - 0.13 * k.size) * pose
      tourne.premultiply(q.slerp(PLAT, 1 - pose))
    }
    k.gros.position.y = y
    k.gros.quaternion?.copy(tourne)
  }
  const dans = (p, c) => Math.abs(p.x - c.x) < c.w && p.z < C.z - 1
  function roule(dt) {
    const c = coulee
    c.t += dt
    c.bande.value = Math.min(1, c.t / c.T)
    if ((c.bruit -= dt) < 0) {
      c.bruit = 0.7
      t.son.gravier(0.5 + 0.5 * (c.t / c.T))
      t.secoue(0.3)
    }
    if (c.t > 1.4 && !c.fuite) {
      // People who are not holding anything run by themselves.
      c.fuite = true
      for (const f of libres) if (['hebete', 'suite'].includes(f.etat) && dans(f.p, c)) {
        b.libre(f)
        const s = f.p.x > c.x ? 1 : -1, de = f.etat
        f.etat = 'gare'
        f.tenue = null
        f.but = { x: c.x + s * (c.w + 1.6), z: f.p.z + 1, pace: 4.8, stop: 0.5, arrive: () => (f.etat = de) }
      }
    }
    if (c.t < c.T) return
    c.bande.clear()
    coulee = null
    t.son.eboulement(3.4, 0.9)
    t.secoue(1)
    for (let i = 0; i < 16; i++) t.dust.voile(c.x + c.w * 1.6 * (rnd() - 0.5), t.sol(c.x, C.z - 12), C.z - 24 + 1.4 * i, 2.5, { n: 1, size: 5, life: 5, alpha: 0.5, vz: 3 })
    lesPierres(t, Array.from({ length: 9 }, (_, i) => {
      const x = c.x + c.w * 1.7 * (rnd() - 0.5), z = C.z - 18 + 13 * rnd(), size = i < 4 ? 0.34 + 0.3 * rnd() : 0.12 + 0.14 * rnd()
      return { x, y: t.sol(x, z) + 0.34 * size, z, yaw: 6 * rnd(), size, seed: 60 + i + suivante * 9 }
    }))
    let pris = 0
    for (const f of libres) if (f.etat !== 'terre' && dans(f.p, c)) {
      suite.delete(f)
      b.libre(f)
      b.assied(f)
      pris++
    }
    if (effort && dans(effort.k, c)) lache()
    if (dans(t.hero(), c)) {
      pris += 2
      t.ui.etat.choc = 1
      t.crie('rino', 'Je t’ai. Lève-toi. La prochaine fois, tu lâches la pierre. Elle, elle a tout son temps.')
    } else if (pris) t.crie('rino', (DIT[pris] ?? pris) + ' de plus à asseoir. Personne n’est dessous. On continue.')
    blesses += pris
  }
  function dispute(k, aides) {
    etape = 'final'
    t.foule(0)
    for (const f of aides) b.libre(f), (f.regard = null), (f.etat = 'scene'), (f.but = { x: f.p.x + (f.p.x - k.x) * 0.9, z: f.p.z + (f.p.z - k.z) * 0.9, pace: 1.6 })
    const D = compagnon(t, CHEFS.dojima, k.x - 0.75, k.z + 0.5, -OUEST), S = compagnon(t, CHEFS.sadae, k.x + 0.75, k.z + 0.5, OUEST)
    chefs = [D, S]
    run.sortis = sauves
    run.blesses = (run.blesses ?? 0) + blesses
    run.eboulement = { sauves, blesses, temps: Math.round(temps) }
    const h = { x: k.x + 0.4, z: k.z + 4.4 }
    t.pose(h.x, h.z, 0)
    takeru.place(h.x - 1.15, h.z + 0.25, 0)
    rino.place(h.x + 1.1, h.z + 0.2, 0)
    const face = { de: [k.x + 0.6, 1.5, k.z + 3.7], vers: [k.x, 1.3, k.z + 0.4], fov: 36 }
    t.plan([
      { ...face, s: 8.6, dit: [[0.3, 'Dojima', 'Retirez votre coude de ma hanche.'], [2.4, 'Sadae', 'C’est ma hanche. Votre hanche est restée dessous.'], [5.4, 'Dojima', 'Votre montagne m’est tombée dessus !']] },
      { de: [k.x + 0.1, 1.4, k.z - 2.3], vers: [k.x + 0.1, 1.34, k.z + 0.8], fov: 36, s: 7, dit: [[0.2, 'Sadae', '« Notre » montagne. Elle est au milieu. Et elle penchait de chez vous.'], [4, 'Dojima', 'C’est qui, eux ?']], quand: [[3.8, () => [D, S].forEach((a) => a.regarde({ x: h.x, z: h.z }))]] },
      { de: [k.x + 1.75, 1.45, k.z - 0.9], vers: [h.x - 0.1, 1.3, h.z], fov: 38, s: 6.4, dit: [[0.2, 'takeru', 'On est ceux du milieu.'], [2.2, 'Sadae', 'Du milieu de quoi ?'], [4, 'rino', 'De vous.']] },
      { ...face, de: [k.x - 0.2, 1.45, k.z + 3.2], s: 7.4, dit: [[0.6, 'Dojima', 'Vous seriez d’accord pour commencer par eux ?'], [3.4, 'Sadae', '« D’accord avec vous », c’est beaucoup dire.'], [5.8, 'Sadae', 'Mais oui.']], quand: [[2.6, () => D.regarde(S)], [3, () => S.regarde(D)], [5.6, () => [D, S].forEach((a) => a.regarde({ x: h.x, z: h.z }))]] },
    ], () => (etape = 'fini'))
  }

  return {
    get etat() { return { etape, tas, sauves, suite, effort, coulee, temps, ecoute, TOTAL } },
    update(dt, time, input) {
      if (etape === 'fini') return { done: true }
      if (t.vu && (voile -= dt) < 0 && etape !== 'final') {
        voile = 0.9
        nuage(1)
      }
      for (const k of tas) {
        k.entendu = Math.max(0, k.entendu - dt)
        if (k.marque) k.marque.force = k.fait ? 0 : Math.min(0.9, 0.25 + k.entendu * 0.3)
        bouge(k, dt)
      }
      if (etape === 'film' || etape === 'final') return {}
      temps += dt
      const h = t.hero()
      if (ecoute > 0 && (ecoute -= dt) <= 0) t.foule(0.18)
      if (suivante < COULEES.length && temps > COULEES[suivante] && !coulee) gronde(suivante++)
      if (coulee) roule(dt)
      // Followers walk in the steps of the hero.
      let i = 0
      for (const f of suite) {
        const a = h.yaw + Math.PI + (i % 2 ? 1 : -1) * 0.35 * ((i >> 1) + 0.6), q = 1.7 + 0.42 * (i >> 1)
        f.but = { x: h.x - q * Math.sin(a) * -1, z: h.z - q * Math.cos(a) * -1, pace: 5.4, stop: 0.6 }
        i++
      }
      const pret = (k) => !k.fait && (!k.chefs || sauves >= TOTAL - 2)
      const ici = tas.filter(pret).sort((p, q) => dist(p, h) - dist(q, h))[0], proche = ici && dist(ici, h) < ici.size + 2.1
      if (effort) {
        if (dist(effort.k, h) > effort.k.size + 3.6) lache()
        else hisse(dt, input)
        if (etape === 'final') return {}
      } else {
        // A touch calls hands or lifts; a held key asks for silence.
        if (input.pressed) tenu = 0.001
        if (tenu && input.held) {
          if ((tenu += dt) > 0.5 && !garde) {
            garde = true
            ecouter()
          }
        } else if (tenu) {
          if (!garde) proche && suite.size >= ici.bras ? commence(ici) : appelle()
          tenu = 0
          garde = false
        }
        const manque = proche ? ici.bras - suite.size : 0
        t.ui.etat.touche = proche && manque <= 0 ? { text: 'Soulever la pierre', garde: true } : proche ? { text: 'Il manque ' + manque + (manque > 1 ? ' personnes' : ' personne') + ' : appelle', garde: true } : { text: ecoute > 0 ? 'Écoute' : 'Appelle des mains. Garde la touche : silence' }
      }
      if (!rino.but) {
        const s = libres.find((f) => f.etat === 'terre')
        if (s && dist(rino, s.p) > 1.4) rino.va(s.p.x + 0.8, s.p.z + 0.4, 3.4)
      }
      t.ui.etat.troupe = [{ nom: 'Sortis', nombre: sauves + ' sur ' + TOTAL, valeur: sauves / TOTAL }, { nom: 'Avec toi', nombre: suite.size + (effort?.k.aides.size ?? 0) }]
      if (temps > 330) return { failed: 'La poussière retombe sur ' + (TOTAL - sauves) + ' personnes. Oren recommence à compter depuis un.' }
      if (blesses > 26) return { failed: 'Plus personne n’a de bras pour soulever. Oren recommence à compter depuis un.' }
      const but = coulee && dans(h, coulee) ? { name: 'À l’abri', x: coulee.x + (h.x > coulee.x ? 1 : -1) * (coulee.w + 2), z: h.z + 1 } : ici && { name: ici.entendu > 0 ? 'On tape là-dessous' : 'Les pierres', x: ici.x, z: ici.z }
      return {
        text: coulee && dans(h, coulee) ? 'Lâche tout et sors de la bande rouge !' : effort ? 'Appuie sur « hisse ».' : suite.size < (ici?.bras ?? 3) ? 'Rassemble assez de mains pour la pierre la plus proche.' : 'Amène-les à la pierre.',
        meter: sauves / TOTAL, target: but,
      }
    },
    clear() {
      for (const m of murs) m?.()
    },
  }
})
