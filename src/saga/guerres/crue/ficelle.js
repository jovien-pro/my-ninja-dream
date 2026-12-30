import { clamp } from '../../../geo.js'
import { mire } from '../armee/vallee.js'
import { rame } from '../armee/flotte.js'
import { acte } from '../theatre.js'
import { compagnon } from '../compagnon.js'
import { DEBOUT, pose as pose_ } from '../double.js'
import { ecarte } from './cadres.js'
import { DOS_MIRE, liens } from './contenus.js'
import { heros } from './heros.js'
import { bobine, etiquette, ficelle, pose } from './objets.js'
import { CAP_NORD, CAP_SUD, COULOIRS, NORD, POIRIER, POSTES, ROLES, SEUILS, SUD, crete, deArete, fait, monte, soldat, surArete, tenu } from './lieu.js'
import { NOMMES } from './gens.js'

// 1. « Fragile ». Two armies nine metres apart, eight people who stepped out of
// the ranks to see better, and a ball of parcel string. A string that somebody
// reads has done its work: it falls, and the lane has to be closed again.
const { min, max, hypot, abs, floor, sign, PI, atan2, sin, cos } = Math
const d = (a, b) => hypot(a.x - b.x, a.z - b.z)
const cap = (de, vers) => atan2(de.x - vers.x, de.z - vers.z)
const BOBINE = 160, GRONDE = 4, COURSE = 1.3, LECTURE = 2.2, RECUL = 2.6, DEBOUTS = 8, EST = -PI / 2
// Eleven charges after the first lesson: one at a time, two, then three.
const CHARGES = [[28, 2], [42, 5], [56, 1], [70, 6], [85, 3, 6], [107, 0, 4], [130, 1, 4, 7]].map(([a, ...voies]) => ({ a, voies }))
const NOMS = { yahei: 'Yahei', chika: 'Chika', sakubei: 'Sakubei', jihei: 'Jihei', poirier: 'l’arbre', osan: 'Osan', tomezo: 'Tomezo', okatsu: 'Okatsu', magoichi: 'Magoichi' }
// What they say when it catches on them, once each.
const PRIS = {
  chika: ['Je tiens ça pour qui ?'],
  sakubei: ['C’est marqué « ne pas secouer ». Vous avez entendu, derrière ?'],
  jihei: ['Je ne bouge plus. J’ai l’habitude.'],
  osan: ['On me ficelle, maintenant. De mieux en mieux.'],
  okatsu: ['Pas le foulard. Il déteint.'],
  magoichi: ['Ça tient, ça ?', 'Ça tient.'],
  tomezo: ['Je l’avais vue. Je l’avais très bien vue. C’est une corde à linge.'],
  yahei: ['Une troisième corde. Merci de votre attention.'],
}
// What the ranks read aloud, one exchange each time a string stops them.
const LUS = [
  [['Un soldat indigo', 'Reculez ! C’est écrit « haut » et « bas » !'], ['Un soldat brique', 'Vous êtes dans quel sens, vous ?']],
  [['Un soldat brique', 'C’est pour qui ?'], ['Un soldat indigo', 'Ce n’est pas marqué.'], ['Un soldat brique', 'Alors on n’y touche pas.']],
  [['Un soldat indigo', '« Fragile. » Moi, ou le colis ?'], ['Un soldat brique', 'C’est marqué sur vous.']],
  [['Un soldat brique', '« Urgent, depuis mardi. » On est jeudi.'], ['Un soldat indigo', 'Alors poussez-vous !']],
  [['Un soldat indigo', '« Ne pas secouer, merci. »'], ['Un soldat brique', 'Ils ont dit merci. On recule.']],
  [['Un soldat brique', 'Qui a serré ce nœud ?'], ['Un soldat indigo', 'La poste.'], ['Un soldat brique', 'Ah. Alors il ne bougera plus.']],
]
// The one who answers a call with the string in his fist.
const BOUT = pose_(DEBOUT, {
  hanches: [0, 0.06, 0.02, 0, -0.1, 0], torse: [-0.02, 0.1, 0], tete: [0.05, 0, 0],
  d: [0.19, 0.34, -0.35, 0.9, -0.8, 0.2, -0.2, 0.3, 0.95], g: [-0.3, -0.05, -0.12, -0.8, -0.3, 0.6, 0, 0.1, 0.5], pg: [-0.17, 0, -0.12, 0.2, 0], pd: [0.17, 0, 0.1, -0.35, 0],
})

export default acte({ sur: 'La vallée des Trois Gués · soleil couchant, rivière à sec', nom: 'Fragile', heure: 1, gens: NOMMES }, (t, ctx) => {
  const { b, run } = t, rnd = t.hasard, connu = fait(ctx, 'guerre.col'), rejeu = fait(ctx, 'guerre.crue')
  const L = monte(t, 'ficelle'), { foule: F, amis } = L, { kaede } = amis, vu = t.vu
  // The second time, the eight and the lanes change places: another chain later.
  if (rejeu) run.tirage ??= 1 + floor(Math.random() * 9000)
  let des = run.tirage ?? 0
  const de = () => ((des = (des * 16807 + 11) % 2147483647) / 2147483647)
  const melange = (l) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = floor(de() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }
  const noms = POSTES.map((p) => p.qui)
  if (des) for (const cote of [[1, 3, 6, 8], [2, 5, 7]]) melange(cote.map((i) => noms[i])).forEach((q, k) => (noms[cote[k]] = q))
  // Lanes are numbered from the west; mirrored one time out of two.
  const envers = des ? de() < 0.5 : false, voieDe = (i) => (envers ? COULOIRS - 1 - i : i)

  // ---- the nine posts: eight people, and a tree
  const postes = POSTES.map((p, i) => {
    const qui = noms[i], f = F.nommes[qui] ?? null
    if (f) {
      if (qui !== p.qui) f.p.set(p.x, t.sol(p.x, p.z), p.z), b.pose(f), (f.p.y = f.gy)
      f.yaw = cap(p, surArete(deArete(p.x, p.z).s, 0)) + 0.4 * (rnd() - 0.5)
      f.but = { x: p.x, z: p.z, yaw: f.yaw, stop: 0.18 }
    }
    const y = t.sol(p.x, p.z)
    return { i, qui, f, x: p.x, z: p.z, pris: false, dit: 0, noeud: f ? () => ({ x: f.p.x, y: f.p.y + 1.03 * f.scale, z: f.p.z }) : () => ({ x: p.x, y: y + 1.02, z: p.z }) }
  })
  const nom = (i) => NOMS[noms[i]], N = Object.fromEntries(postes.map((p) => [p.qui, p]))
  kaede.monte = () => { const f = L.arbre.fourche; return { x: f.x, y: f.y, z: f.z, yaw: cap(f, kaede.vise ?? { x: 50, z: 512 }) } }
  // Two at the western end, out of everybody's way, and of the first pictures.
  amis.takeru.place(41, 511.4), amis.rino.place(37.6, 509.6)
  for (const a of [amis.takeru, amis.rino]) a.regarde({ x: 62, z: 511 })
  // Nobody with a pot stands on the old doorsteps: two people have them.
  for (const f of F.civils) if (f.p.z < 503.6 && f.p.x > 63) { const x = 44 + 15 * rnd(), z = crete(x) - 10.6 - 2.4 * rnd(); f.p.set(x, t.sol(x, z), z), b.pose(f), (f.yaw = cap({ x, z }, POIRIER)) }
  // The gauge that Yahei has been reading all day, and that he now belongs to.
  const Y = N.yahei
  pose(t, mire, { x: Y.x - 0.1, y: t.sol(Y.x, Y.z), z: Y.z + DOS_MIRE + 0.05, yaw: 0.1 })
  pose(t, liens, { x: Y.x, y: t.sol(Y.x, Y.z), z: Y.z })
  // Tied is tied: whoever runs past does not push him out of his ropes.
  b.depose(Y.f), (Y.f.solide = false)
  // Four people have been doing their laces for ten minutes.
  const lacets = [[NORD, 0, 9], [NORD, 0, 21], [SUD, 0, 13], [SUD, 0, 26]].map(([c, r, k]) => F.rangs[c][r][k])
  for (const f of lacets) b.depose(f), (f.tenue = 'lacet')

  // ---- the string
  const fil = ficelle(t), H = heros(t), toile = []
  const hanche = () => { const h = t.hero(), c = cos(h.yaw), s = sin(h.yaw); return { x: h.x + 0.26 * c, y: h.y + 0.95, z: h.z - 0.26 * s } }
  const rouleau = pose(t, bobine, { x: 0, y: -50, z: 0 })
  tenu(t, () => t.hero(), rouleau, { d: 0.25, h: 0.86, f: 0.02, tz: PI / 2 })
  let dernier = 0, file = 0
  const ferme = (v) => toile.findLast((s) => s.etat === 'tendue' && s.voies.includes(v)) ?? null
  function range() {
    for (let i = toile.length - 1; i >= 0; i--) if (!fil.brins.includes(toile[i])) toile.splice(i, 1)
    const debout = toile.filter((s) => s.etat === 'tendue'), usees = toile.filter((s) => s.etat !== 'tendue')
    if (debout.length > DEBOUTS) debout[0].tombe()
    if (usees.length > 5) usees[0].ote()
  }
  function lie(a, k, s) {
    s.voies = Array.from({ length: abs(a - k) }, (_, i) => min(a, k) + i)
    s.bouts = [min(a, k), max(a, k)]
    // The same two people again: the old one was in the way, and says so to nobody.
    for (const o of [...toile]) if (o.bouts[0] === s.bouts[0] && o.bouts[1] === s.bouts[1]) o.ote()
    toile.push(s)
    range()
  }
  function ficele(p) {
    p.pris = true
    if (!p.f) return
    p.f.tenue = 'ficele'
    p.f.regard = null
    if (!run.postes.includes(p.qui)) run.postes.push(p.qui)
  }
  function accroche(k) {
    const a = dernier, p = postes[k], s = fil.noue(p.noeud, hanche, { ou: k % 2 ? [0.5] : [0.33, 0.7] })
    dernier = k
    if (s) {
      lie(a, k, s)
      // A scale, from west to east: one plays it by running.
      t.son.corde(174 * 2 ** (k / 6), 0, 0.9)
      if (s.voies.length > 2) {
        s.tombe()
        if (!run.long) run.long = 1, t.crie('kaede', 'Trop long, ça traîne par terre ! De proche en proche !')
      }
    }
    const neuf = !p.pris
    ficele(p)
    p.f && !neuf && p.f.fige <= 0 && s?.frappe(0.6, 0.9)
    if (p.dit || file > 1 || (p.qui === 'yahei' && temps < 30)) return
    p.dit = 1
    if (tuto) return t.crie(ROLES[p.qui] ?? 'kaede', PRIS[p.qui]?.[0] ?? 'Lui, au moins, il ne bouge pas.')
    file++
    // He tries it, of course, before he believes it.
    const [un, deux] = PRIS[p.qui] ?? ['Lui, au moins, il ne bouge pas.']
    t.dis([[ROLES[p.qui] ?? 'kaede', un]], () => (file--, deux && (s?.etat === 'tendue' && s.frappe(2.4, 0.9), t.dis([[ROLES[p.qui], deux]]))))
  }

  // ---- the lanes
  const voies = Array.from({ length: COULOIRS }, (_, i) => {
    const A = POSTES[i], B = POSTES[i + 1], m = { x: (A.x + B.x) / 2, z: (A.z + B.z) / 2 }, long = d(A, B)
    return {
      i, A, B, m: { x: m.x, z: crete(m.x) }, etat: 'calme', t: 0, duree: GRONDE, pas: 0,
      gens: [0, 1].flatMap((camp) => [0, 1].flatMap((r) => F.rangs[camp][r].filter((f) => f.couloir === i))), fond: [0, 1].flatMap((camp) => F.rangs[camp][2].filter((f) => f.couloir === i)),
      sign: t.marque({ kind: 2, x: m.x, z: crete(m.x), w: 0.5 * long, d: 1.15, yaw: CAP_NORD, colour: [1, 0.56, 0.2], value: 0, force: 0 }),
    }
  })
  // Where somebody of the lane stops: on his own side of the string, nose on it.
  function arret(f, v, s, plus = 0) {
    const [P, Q] = s ? [s.p[0], s.p.at(-1)] : [v.A, v.B], x = Q.x - P.x, z = Q.z - P.z, l = hypot(x, z) || 1
    // A string over two lanes: each lane keeps to its own half of it.
    const n = s ? s.voies.length : 1, k = s ? s.voies.indexOf(v.i) : 0, u0 = P.x < Q.x ? k / n : 1 - (k + 1) / n
    const u = clamp(((f.place.x - P.x) * x + (f.place.z - P.z) * z) / (l * l), u0 + 0.13 / n, u0 + 0.87 / n), c = f.camp === NORD ? 1 : -1, w = (0.72 + 0.95 * f.place.rang + plus) * (P.x < Q.x ? 1 : -1) * c
    return { x: P.x + x * u + (z / l) * w, z: P.z + z * u - (x / l) * w, lu: { x: P.x + x * u, z: P.z + z * u } }
  }
  function rentre(f, pace = null) {
    if (f.etat === 'terre') b.releve(f)
    f.etat = 'garde'
    f.rival = f.regard = f.elan = null
    f.assaut = f.alerte = false
    f.tenue = lacets.includes(f) ? 'lacet' : null
    f.but = { x: f.place.x, z: f.place.z, yaw: f.place.yaw, pace: pace ?? f.allure, stop: 0.2 }
  }
  function gronde(i, duree) {
    const v = voies[i]
    Object.assign(v, { etat: 'gronde', t: 0, duree, pas: 0.25 })
    for (const f of [...v.gens, ...v.fond]) if (!lacets.includes(f)) f.tenue = 'pietine', (f.alerte = true)
  }
  function part(v) {
    v.etat = 'court'
    v.t = 0
    v.serre = undefined
    for (const f of v.gens) f.tenue = null
  }
  function vise(v) {
    const s = ferme(v.i)
    if (s === v.serre) return
    v.serre = s
    for (const f of v.gens) {
      const q = arret(f, v, s, s ? 0 : -1.5)
      f.but = { x: q.x, z: q.z, pace: f.allure * (2.5 + 0.4 * f.grain), stop: 0.14 }
      f.lu = q.lu
    }
  }
  let lus = run.lus ?? 0, passes = 0, vide = 0, repriseFil = 0
  function lit(v, s) {
    v.etat = 'lit'
    v.t = 0
    for (const f of v.gens) f.tenue = 'lit', (f.regard = f.lu), (f.alerte = false)
    for (const f of v.fond) if (!lacets.includes(f)) f.tenue = null, (f.alerte = false)
    for (const [k, u] of [0.3, 0.55, 0.75].entries()) t.apres(0.12 * k, () => s.frappe(1.5 - 0.3 * k, u))
    t.dust.souffle(v.m.x, t.sol(v.m.x, v.m.z), v.m.z, { n: 14, r: 2.2, size: 0.8, alpha: 0.3 })
    t.son.gravier?.(d(t.hero(), v.m))
    if (!t.parle && lus < LUS.length) t.dis(LUS[lus++]), (run.lus = lus)
  }
  function recule(v, s) {
    v.etat = 'recule'
    v.t = 0
    s?.tombe()
    for (const f of v.gens) rentre(f, 1.15)
    // They leave backwards, still reading.
    for (const f of v.gens) f.regard = f.lu
  }
  const DITS = [['Une voix', 'Il n’y avait rien d’écrit !'], ['kaede', 'S’il n’y a rien d’écrit, ils passent. Remets-en une.'], ['Une voix', 'On nous a laissés passer !'], ['kaede', 'Encore un couloir comme celui-là, et c’est une mêlée.']]
  function franchi(v) {
    v.etat = 'melee'
    v.retenus = new Set()
    v.t = 0
    passes++
    t.secoue(0.7)
    t.son.impact(0.8)
    t.ui.etat.choc = 1
    for (const f of v.gens) { const q = arret(f, v, null, -2.2); f.souffle = 1.6; b.charge(f, q.x, q.z) }
    if (passes < 3) t.dis(DITS.slice(2 * passes - 2, 2 * passes))
  }

  // Three different attackers stopped in one lane buy enough time to close
  // the breach. This window lasts only until that group withdraws.
  function retient(touches) {
    for (const v of voies) if (v.etat === 'melee') {
      for (const f of touches) if (v.gens.includes(f)) v.retenus.add(f)
      if (v.retenus.size < 3) continue
      passes--
      // Take the point back now. Give the outer rank time to catch the
      // shock and the front rank time to land before calling them home.
      v.etat = 'repoussee'
      v.t = 0
      repriseFil = 1.6
      t.son.bois(1, 0.65)
    }
  }

  // ---- those who cross
  let oren = null, dame = null, oar = null, mene = null
  const fuite = [[86, 507], [90, 520], [84, 526]]
  function traverse(qui, points, pace) {
    const p = compagnon(t, ROLES[qui], points[0][0], points[0][1], cap({ x: points[0][0], z: points[0][1] }, { x: points[1][0], z: points[1][1] }))
    p.route = points.slice(1).map(([x, z]) => ({ x, z }))
    p.pace = pace
    return p
  }
  function marche(p) {
    if (p.but || !p.route.length) return
    const q = p.route.shift()
    p.va(q.x, q.z, p.pace)
  }
  function finit(p) { t.props.delete(p), p.clear() }
  function croise(dt) {
    if (oren) {
      marche(oren)
      fil.souleve(oren, 1.95)
      if (mene === 'cherche') {
        const h = t.hero(), q = deArete(oren.x, oren.z)
        // He comes to the only person here who does not carry a weapon.
        if (d(oren, h) < 4.6 || (oren.age = (oren.age ?? 0) + dt) > 11) {
          if (d(oren, h) > 9 && oren.age < 16) return oren.va(h.x, h.z, 3.4)
          mene = 'parle'
          oren.but = null, oren.regarde(h)
          t.dis([['Oren', connu ? 'Pardon. Encore vous. Je cherche mon camp. Il était là ce matin.' : 'Pardon. Je cherche mon camp. Il était là ce matin.'], ['hero', connu ? 'Oren, ton man…' : 'Attends, ton man…']], () => {
            const v = voies[clamp(floor(((oren?.x ?? 60) - 43) / 5), 0, 7)]
            for (const f of [...v.gens, ...v.fond]) if (f.etat === 'garde' && f.fige <= 0 && !f.tenue) f.tenue = 'pietine', t.apres(1.7, () => f.tenue === 'pietine' && v.etat === 'calme' && (f.tenue = null))
            for (let k = 0; k < 4; k++) t.apres(0.42 * k, () => (t.son.chute(1), t.secoue(0.35)))
            t.apres(0.5, () => t.dis([['Oren', 'Pas le temps, pardon !']]))
            t.apres(0.9, () => { mene = 'part'; if (oren) oren.route = fuite.map(([x, z]) => ({ x, z })), (oren.pace = 3.6) })
          })
        } else if (!oren.but && !oren.route.length) oren.va(h.x + 2.4 * sign(oren.x - h.x || 1), h.z + 0.6 * sign(q.ecart), 2.9)
      } else if (mene === 'part' && !oren.route.length && !oren.but) finit(oren), (oren = mene = null)
      else if (mene === 'poursuivi' && !oren.route.length && !oren.but) finit(oren), (oren = mene = null)
    }
    if (dame) {
      marche(dame)
      fil.souleve(dame, 2.35, 1.25)
      if (!dame.route.length && !dame.but) finit(dame), oar?.retire(), (dame = oar = null)
    }
  }
  const evenements = [
    [80, () => {
      oren = traverse('oren', [[52, 496], [55, 502], [57, 507.6], [60, 514.4]], 2.7)
      mene = 'cherche'
      t.apres(1.3, () => {
        for (const f of b.tous) if (f.etat === 'garde' && f.fige <= 0 && !f.but && d(f.p, oren ?? POIRIER) < 11 && f.arme) f.regard = oren, t.apres(2.6, () => f.regard === oren && (f.regard = null))
        t.crie('Les deux camps', 'C’est un des leurs !')
        t.dis([['Oren', 'Pardon. Vous êtes d’accord, c’est déjà ça.']])
      })
    }],
    [108, () => { oren ??= traverse('oren', [[88, 509], [79, 515.4], [71, 510], [64, 514.6], [55, 507], [49, 512], [42, 519], [36, 524]], 3.5); mene = 'poursuivi'; oren.route.length || (oren.route = [{ x: 42, z: 519 }, { x: 36, z: 524 }]) }],
    [110, () => {
      dame = traverse('dame', [[89, 508.6], [79, 515.2], [71, 510], [64, 514.4], [55, 507.2], [49, 512], [42, 519], [36, 524]], 3.3)
      oar = pose(t, rame, { x: dame.x, y: dame.y, z: dame.z })
      tenu(t, () => ({ x: dame?.x ?? 0, y: dame?.y ?? -50, z: dame?.z ?? 0, yaw: dame?.cap ?? 0 }), oar, { d: 0.05, h: 2.02, f: -0.15, ty: PI / 2 })
      t.apres(3.4, () => t.dis([['Un soldat indigo', 'Elle a fait comment ?'], ['Un soldat brique', 'C’est la dame du vieux gué. Elle ne se prend dans rien.']]))
    }],
  ]

  // ---- the run
  run.postes = t.essai && run.postes ? run.postes : []
  const reprise = t.essai ? clamp(run.charge ?? 0, 0, CHARGES.length - 1) : -1
  let temps = 0, prochaine = 0, etape = 'film', tuto = !t.essai, saut = 0, sol_ = 0, sauteur = false, px = null, pz = null, fini = false, age = 0, calme = 0, cri = null
  const duree = GRONDE + 0.6 * min(3, t.essai), marques_ = new Set()
  if (reprise >= 0) temps = max(26, CHARGES[reprise].a - 9), prochaine = reprise, tuto = false
  for (const e of evenements) if (e[0] < temps) marques_.add(e)
  function commence() {
    etape = 'jeu'
    age = 0
    dernier = 0
    ficele(Y)
    Y.dit = 0
    fil.part(Y.noeud, hanche)
    kaede.vise = null
    t.lentille()
    t.foule(0.55)
    if (tuto) gronde(0, 22), (b.tempo = 0.36), t.crie('kaede', `Là, devant toi ! Passe derrière ${nom(1)} !`)
    else t.crie('kaede', 'Voilà le bout. On reprend, de proche en proche.')
  }
  function echoue() {
    etape = 'paquet'
    age = 0
    t.foule(1)
    run.charge = max(0, min(prochaine, CHARGES.length) - 1)
    for (const s of toile) s.tombe()
    for (const v of voies) {
      v.sign.force = 0
      for (const f of v.gens) { f.tenue = null; const q = arret(f, v, null, -1.1 + 0.5 * rnd()); b.libre(f); if (f.etat !== 'terre') f.etat = 'scene', (f.but = { x: q.x, z: q.z, pace: f.allure * 2.6, stop: 0.3 }), t.apres(1.15 + 1.1 * rnd(), () => b.assied(f)) }
    }
    for (const p of postes) if (p.f) t.apres(1.6 + rnd(), () => b.assied(p.f))
    t.crie('kaede', 'Ils ont marché sur l’étiquette. Trouve-moi le bout.')
  }
  // His nose in the grass, and the label stays on the ankle a moment.
  let patte = null
  function trebuche(s, u) {
    s.casse(u)
    sol_ = 0.8
    H.trebuche(0.8)
    t.son.chute(0)
    t.secoue(0.3)
    if (vu) {
      patte?.retire()
      patte = pose(t, etiquette, {}, { mot: 0, k: 0.9, fin: false })
      const p = tenu(t, () => t.hero(), patte, { d: 0.14, h: 0.17, f: 0.05, ty: 0.6, tz: 0.3 }), mien = patte
      t.apres(5, () => (p.lache?.(), mien.retire(), patte === mien && (patte = null)))
    }
    if (!run.pieds) run.pieds = 1, t.dis([['Un soldat brique', 'Il a marché dessus.'], ['Un soldat indigo', 'C’était pourtant marqué.']])
  }

  function jeu(dt, time, input) {
    const h = t.hero(), avant = temps
    saut = max(0, saut - dt)
    if (sol_ > 0) return (sol_ -= dt), (px = h.x), (pz = h.z), { hold: true, meter: 1 - temps / BOBINE }
    if (input.pressed) {
      if (ctx.game?.sim?.jump && h.grounded !== false) ctx.game.sim.jump()
      saut = 0.75
    }
    const vole = saut > 0 || h.grounded === false || h.y > t.sol(h.x, h.z) + 0.35
    // The lesson takes the time it takes; nothing else moves on meanwhile.
    if (tuto) {
      const v = voies[0]
      if (v.etat !== 'gronde') tuto = false, (b.tempo = 1), (temps = max(14, min(24, v.t0 ?? 14)))
      else v.t0 = (v.t0 ?? 0) + dt
      if (ferme(0) && v.etat === 'gronde') part(v)
    } else temps += dt
    for (const e of evenements) if (!marques_.has(e) && temps >= e[0] && avant < e[0] + 1) marques_.add(e), e[1]()
    while (prochaine < CHARGES.length && temps >= CHARGES[prochaine].a) {
      const c = CHARGES[prochaine++]
      const l = c.voies.map((i) => { const k = voieDe(i); return voies[k].etat === 'calme' ? k : voies.find((v) => v.etat === 'calme')?.i }).filter((k) => k !== undefined)
      for (const k of l) if (voies[k].etat === 'calme') gronde(k, duree)
      const [a, z] = [l[0], l.at(-1)]
      if (l.some((k) => !ferme(k))) t.crie('kaede', l.length === 1 ? `Entre ${nom(a)} et ${nom(a + 1)} !` : l.length === 2 ? `Deux à la fois ! ${nom(a) === 'l’arbre' ? 'L’arbre' : nom(a)}, et ${nom(z)} !` : 'Trois ! Choisis l’ordre, je ne regarde plus.')
    }

    // The string follows him, and takes whoever it touches.
    const D = postes[dernier]
    if (px !== null && d(h, { x: px, z: pz }) < 3) for (const p of postes) {
      if (p.i === dernier) continue
      const c0 = (px - D.x) * (p.z - D.z) - (pz - D.z) * (p.x - D.x), c1 = (h.x - D.x) * (p.z - D.z) - (h.z - D.z) * (p.x - D.x), l2 = (h.x - D.x) ** 2 + (h.z - D.z) ** 2, u = ((p.x - D.x) * (h.x - D.x) + (p.z - D.z) * (h.z - D.z)) / (l2 || 1)
      if (d(h, p) < (tuto ? 1.9 : 1.3) || (c0 * c1 < 0 && u > 0.04 && u < 1)) { accroche(p.i); break }
    }
    // His own web is in his way.
    let saute = false
    if (px !== null) {
      const vx = h.x - px, vz = h.z - pz, v = hypot(vx, vz)
      const c = v > 1e-4 && v < 2 && fil.coupe(px, pz, h.x, h.z)
      if (c && c.u > 0.08 && c.u < 0.92) vole ? c.s.frappe(-0.5, c.u) : trebuche(c.s, c.u)
      else if (v > 0.02 && v < 2) { const e = fil.coupe(h.x, h.z, h.x + (vx / v) * 1.5, h.z + (vz / v) * 1.5); saute = !!e && e.u > 0.06 && e.u < 0.94 }
    }
    sauteur = saute && !vole
    px = h.x, pz = h.z

    for (const v of voies) {
      v.t += dt * (v.etat === 'gronde' ? 1 : b.tempo)
      const s = v.sign
      if (v.etat === 'gronde') {
        const k = min(1, v.t / v.duree)
        s.value = k, s.force += (0.55 + 0.4 * k - s.force) * min(1, dt * 6)
        if ((v.pas -= dt * (tuto ? 0.42 : 1)) < 0) {
          v.pas = 0.9 / (0.85 + 0.3 * k)
          const loin = d(h, v.m)
          t.son.chute(loin * 0.6)
          if (loin < 14) t.secoue(0.1 + 0.15 * k)
          for (const c of [-1, 1]) { const q = surArete(deArete(v.m.x, v.m.z).s + 3 * (rnd() - 0.5), 4.6 * c); t.dust.souffle(q.x, t.sol(q.x, q.z), q.z, { n: 4, r: 1.6, size: 0.6, alpha: 0.3 }) }
        }
        if (v.t >= v.duree) part(v)
      } else s.force = max(0, s.force - dt * 2.2)
      if (v.etat === 'court') {
        vise(v)
        if (v.t >= COURSE) v.serre ? lit(v, v.serre) : franchi(v)
      } else if (v.etat === 'lit' && v.t >= LECTURE) recule(v, v.serre)
      else if (v.etat === 'recule' && v.t >= RECUL) { v.etat = 'calme'; for (const f of v.gens) f.regard = null }
      else if (v.etat === 'repoussee' && v.t >= 1.25) recule(v)
      else if (v.etat === 'melee' && v.t >= 6.5) { v.etat = 'recule', v.t = 0; for (const f of v.gens) rentre(f) }
    }
    croise(dt)
    rouleau.reste?.(clamp(1 - temps / BOBINE))
    if (passes >= 3) return echoue(), { hold: true }
    if (temps >= BOBINE && voies.every((v) => v.etat === 'calme')) {
      etape = 'vide', age = 0
      silence()
    }
    const menace = voies.filter((v) => (v.etat === 'gronde' || v.etat === 'court') && !ferme(v.i)).sort((a, z) => d(a.m, h) - d(z.m, h))[0]
    let target = null, text = temps > 142 ? 'La bobine se vide. Tends tout ce que tu peux.' : temps > 118 ? 'Tends d’avance : une ficelle ne sert qu’une fois.' : 'Tends-la en travers, à hauteur de tibia : on n’enjambe pas un paquet.'
    if (menace) {
      const { i } = menace, k = dernier === i ? i + 1 : dernier === i + 1 ? i : d(h, postes[i]) < d(h, postes[i + 1]) ? i : i + 1, p = postes[k], c = sign(deArete(p.x, p.z).ecart || 1)
      target = { name: p.f ? 'Derrière ' + nom(k) : 'Autour de l’arbre', x: p.x, z: p.z + 0.9 * c }
      text = tuto ? `Passe derrière ${nom(1)} : la ficelle s’accroche à qui elle touche.` : `Ça gronde. Tends la ficelle entre ${nom(i)} et ${nom(i + 1)}.`
    }
    t.ui.etat.touche = sauteur ? { text: 'Sauter la ficelle' } : null
    const melee = voies.find((v) => v.etat === 'melee')
    repriseFil = max(0, repriseFil - dt)
    if (repriseFil && !melee && !menace) text = 'Brèche refermée. Reprends la ficelle.'
    else if (melee && !menace) {
      text = 'Repousse trois assaillants pour refermer la brèche. ' + melee.retenus.size + ' sur 3.'
      target = { name: 'La brèche', x: melee.m.x, z: melee.m.z }
    }
    return { front: (melee || voies.some((v) => v.etat === 'repoussee')) && !H.la && retient, text, meter: 1 - temps / BOBINE, ...(target && { target }) }
  }

  // The reel is empty. Nobody shouts any more: they read.
  function silence() {
    t.foule(0)
    t.ui.etat.touche = null
    for (const v of voies) for (const f of [...v.gens, ...v.fond]) {
      const s = ferme(v.i), q = arret(f, v, s, 0.75)
      Object.assign(f, { etat: 'garde', alerte: false, tenue: 'lit', regard: q.lu, but: { x: q.x, z: q.z, pace: 0.9 + 0.4 * f.grain, stop: 0.2 } })
    }
    t.dis([['Un soldat indigo', 'On recule d’un pas ?'], ['Un soldat brique', 'Un seul. Après, c’est la défaite.']])
  }
  // What the last film needs: a whole web, whoever tied it.
  function toute() {
    fil.court?.ote(), (fil.court = null)
    for (const v of voies) if (!ferme(v.i)) {
      const s = fil.brin(postes[v.i].noeud, postes[v.i + 1].noeud, { etiquettes: 0 })
      lie(v.i, v.i + 1, s)
    }
    for (const p of postes) ficele(p)
    for (const s of [...toile]) if (s.etat !== 'tendue' && toile.length > 13) s.ote()
  }

  // ---- films
  // A tailored body for whoever is seen from close by; the light one waits.
  const pres = new Map()
  function deprès(qui, yaw = null) {
    const f = F.nommes[qui], p = compagnon(t, ROLES[qui], f.p.x, f.p.z, yaw ?? f.yaw)
    f.shown = false
    pres.set(qui, p)
    return p
  }
  function rend(qui) { const p = pres.get(qui); if (!p) return; F.nommes[qui].shown = true; finit(p); pres.delete(qui) }
  // The horn of the locks, somewhere in the west, where the river should be.
  const trompe = (n) => { for (let k = 0; k < n; k++) t.apres(1.25 * k, () => t.son.cor(147, 1.1, 0.3)) }

  function filmA() {
    // Two people on the third sill, in the mud, and an old habit.
    const S = SEUILS[3], y0 = t.sol(S.x, S.z) + 0.16
    const essuyeur = soldat(t, NORD, 200, S.x, S.z, -2.1, { kit: 'libre', extra: ['foulard'], body: 6, nom: 'Son voisin' }), voisin = soldat(t, NORD, 201, S.x - 0.6, S.z + 1.25, 0.9, { kit: 'lance', extra: ['foulard'], body: 0, nom: 'Soldat indigo' })
    for (const f of [essuyeur, voisin]) f.etat = 'scene', (f.solide = false)
    essuyeur.gy = essuyeur.p.y = y0, (essuyeur.hx = S.x), (essuyeur.hz = S.z), (essuyeur.tenue = 'essuie')
    voisin.regard = essuyeur.p
    const mirier = deprès('yahei', -0.75)
    let chute = null
    t.pose(44.4, 504.6, cap({ x: 44.4, z: 504.6 }, Y))
    rouleau.visible = false
    const h1 = t.sol(POIRIER.x, POIRIER.z)
    t.foule(0.35)
    t.plan([
      { de: [74.3, 0.85, 501.2], vers: [S.x, 0.75, S.z + 0.5], de2: [70.7, 1, 500.2], fov: 44, fov2: 42, s: 9, dit: [[2.6, 'Soldat indigo', 'Pourquoi tu t’essuies les pieds ?'], [5.6, 'Son voisin', 'Je ne sais pas. C’est la pierre.']] },
      { de: [66, 3, 494], vers: [62, 1, 511], de2: [52, 16, 486], fov: 46, fov2: 50, s: 10, quand: [[0.2, () => t.foule(0.9)], [9, () => t.foule(0.3)]], dit: [[1.6, 'Des voix au nord', 'Rendez la rivière !'], [5, 'Des voix au sud', 'Rendez-la vous-mêmes !']] },
      { de: [60, 1.8, 513], vers: [62, 2, 510], de2: [60.3, 1.8, 512.7], fov: 34, s: 9, quand: [[0, () => (kaede.vise = { x: 57, z: 518 })], [4.6, () => (kaede.vise = { x: 60, z: 516 })]], dit: [[1.4, 'kaede', 'J’en ai quatre qui refont leur lacet depuis dix minutes. Ce sont mes préférés.']] },
      { de: [46.3, 1.3, 507.6], vers: [43.6, 1.3, 505.4], de2: [46, 1.3, 507.1], fov: 42, s: 2.9, quand: [[0, () => mirier.regarde(t.hero())]], dit: [[0.7, 'hero', 'Pourquoi vous êtes attaché ?']] },
      { de: [42.7, 1.45, 503.5], vers: [43.05, 1.32, 506], de2: [42.9, 1.45, 503.8], fov: 36, s: 7.6, dit: [[0.2, ROLES.yahei, 'Garde-mire. Bureau des écluses. Je venais prévenir. À gauche, ils ont cru que je venais de la droite.']] },
      { de: [45, 1.25, 507.3], vers: [43.1, 1.15, 506.15], de2: [44.8, 1.2, 507.2], fov: 38, s: 7.6, dit: [[0.3, ROLES.yahei, 'La droite m’a libéré, puis elle m’a rattaché. Leur nœud est mieux. Merci de votre attention.']], quand: [[6.5, () => trompe(1)]] },
      { de: [44.1, 1.5, 503.5], vers: [43, 1.36, 506], de2: [43.9, 1.5, 503.8], fov: 38, s: 9.2, quand: [[0, () => mirier.regarde({ x: 41, z: 502 })]], dit: [[1.2, ROLES.yahei, 'C’est une trompe de service. Un coup, on s’écarte. Deux coups, on s’écarte vite. Trois coups, on n’a plus besoin de trompe.']] },
      { de: [59.8, 1.5, 513.7], vers: [62.2, 1.75, 510.6], fov: 44, s: 7.6, dur: true, quand: [[0, () => (t.pose(62.7, 512.9, cap({ x: 62.7, z: 512.9 }, POIRIER)), (kaede.vise = { x: 62.2, z: 513 }))], [5.9, () => {
        rouleau.visible = true
        const o = L.arbre.fourche
        chute = { t: 0, x: o.x - 0.25, y: o.y + 0.7, z: o.z + 0.35 }
      }]], dit: [[0.4, 'kaede', 'Ficelle à colis. Passe entre eux, et ne la lâche pas. Les gens tapent sur les gens. Pas sur un paquet.']] },
      { de: [60.8, 1.6, 511.8], vers: [62.7, 1.4, 512.9], fov: 40, s: 2.8, quand: [[0, () => (chute = null)]], dit: [[0.2, 'hero', 'Il y a encore les étiquettes.']] },
      { de: [60.3, 1.75, 512.9], vers: [62, 2.05, 510], fov: 32, s: 2.8, dit: [[0.2, 'kaede', 'C’est ce qui tient le mieux.']] },
      { de: [41, 1.9, 506], vers: [62, 1.1, 510.6], de2: [41.6, 1.75, 506.6], fov: 48, s: 5.4, quand: [[0, () => {
        rend('yahei')
        t.pose(44, 507.5, cap({ x: 44, z: 507.5 }, { x: 62, z: 510.6 }))
        ficele(Y)
        fil.part(Y.noeud, hanche)
        t.foule(0.6)
      }]] },
    ], () => {
      rouleau.visible = true
      rend('yahei')
      for (const f of [essuyeur, voisin]) f.tenue = null, (f.etat = 'garde')
      essuyeur.solide = voisin.solide = true
      commence()
    })
    // From the fork to his hands, and everybody follows it with their eyes.
    t.props.add({ update(dt) {
      if (!chute || !rouleau.visible) return
      chute.t += dt
      const k = min(1, chute.t / 0.62), h = t.hero(), y1 = h.y + 1.15
      rouleau.position.set(chute.x + (h.x - 0.1 - chute.x) * k, max(y1, chute.y - 4.9 * chute.t * chute.t * 0.9), chute.z + (h.z - 0.25 - chute.z) * k)
      rouleau.rotation.set(chute.t * 7, 0.4, chute.t * 3)
    }, clear() {} })
    return h1
  }

  // The last string gives way, and everybody looks at whoever holds the end.
  const CRIS = ['eau', 'colis', 'siffle', 'arret'], MOTS = { eau: 'L’eau arrive !', colis: 'Qui attend un colis ?', arret: 'Arrêtez !' }
  const REPONSES = {
    eau: [[0.3, 'Un soldat indigo', 'Enfin ! C’est à nous !'], [2, 'Un soldat brique', 'Non, à nous !']],
    colis: [[0.3, 'Quarante têtes', 'Moi !'], [1.6, 'Une voix', 'Moi, depuis trois semaines !']],
    arret: [[0.3, 'Un soldat brique', 'Arrêtez quoi ?'], [2, 'Un soldat indigo', 'On vient de commencer !']],
    siffle: [],
  }
  const I = { x: 60.9, z: 512.5 }, RAS = { x: 61, z: 510.6 } // where he stands, a step from the tree; and where the string shows, until it does not
  function ecrase() {
    t.foule(1)
    t.secoue(0.6)
    for (const v of voies) {
      const s = ferme(v.i)
      for (const f of [...v.gens, ...v.fond]) {
        const q = arret(f, v, s, -0.22 - 0.35 * f.place.rang), a = 0.976 * (RAS.x - q.x) + 0.217 * (RAS.z - q.z), w = 0.217 * (q.x - RAS.x) - 0.976 * (q.z - RAS.z), large = 1.15 + 0.06 * a
        // One has to see it break: they leave it a street of five metres.
        if (a > -2 && a < 5.5 && abs(w) < large) { const k = large * (w < 0 ? -1 : 1) - w; q.x += 0.217 * k, q.z -= 0.976 * k }
        f.tenue = null, (f.regard = null), (f.but = { x: q.x, z: q.z, pace: f.allure * 2.9, stop: 0.12 })
      }
      for (let k = 0; k < 9; k++) t.apres(0.7 + 0.27 * k + 0.1 * rnd(), () => s?.etat === 'tendue' && (s.frappe(2 + rnd(), 0.2 + 0.6 * rnd()), t.son.corde(110 + 14 * k, 0, 0.5)))
    }
  }
  function rompt() {
    for (const v of voies) t.apres(0.09 * abs(v.i - 3.5), () => { ferme(v.i)?.casse(v.i < 4 ? 0.82 : 0.18); t.son.corde(98 + 9 * v.i, 0, 0.8) })
    t.son.craque?.()
    t.secoue(1)
    t.apres(0.45, () => { for (const v of voies) for (const f of v.gens) { const q = arret(f, v, null, -2); f.souffle = 6; b.charge(f, q.x, q.z) } })
  }
  function filmB() {
    etape = 'film'
    toute()
    croise(0)
    for (const p of [oren, dame]) if (p) finit(p)
    oar?.retire()
    oren = dame = oar = mene = null
    for (const v of voies) for (const f of [...v.gens, ...v.fond]) { const q = arret(f, v, ferme(v.i), 0.75); f.p.x = q.x, f.p.z = q.z, b.pose(f), (f.p.y = f.gy), (f.but = null), (f.tenue = 'lit'), (f.regard = q.lu) }
    t.pose(I.x, I.z, 0.4)
    const e = fil.lire(0) ?? { x: 57, y: t.sol(57, 509) + 1, z: 509, yaw: 0, s: toile[0], u: 0.5 }, ey = e.y - t.sol(e.x, e.z) - 0.1, nx = sin(e.yaw), nz = cos(e.yaw)
    const O = N.okatsu, M = N.magoichi, ok = deprès('okatsu', CAP_SUD), ma = deprès('magoichi', CAP_NORD), ya = deprès('yahei', CAP_SUD + 0.4)
    const voir = (p, dx, h, dz, fov, s, plus) => ({ de: [p.x + dx, h, p.z + dz], vers: [p.x, 1.38, p.z], fov, s, ...plus })
    t.plan([
      { de: [62, 9, 498], vers: [62, 0.6, 511], de2: [62, 5, 501], fov: 56, s: 5 },
      { de: [e.x + 0.62 * nx, ey + 0.05, e.z + 0.62 * nz], vers: [e.x, ey, e.z], de2: [e.x + 0.5 * nx, ey + 0.03, e.z + 0.5 * nz], fov: 30, s: 3.2, dur: true, quand: [[0.8, () => trompe(2)], [0.95, () => e.s?.frappe(1.2, e.u)], [2.2, () => e.s?.frappe(1.6, e.u)]] },
      voir(O, 1.5, 1.5, 1.9, 40, 1.9, { quand: [[0, () => { t.foule(0.7); ok.regarde({ x: O.x + 2, z: O.z + 5 }) }]], dit: [[0.1, ROLES.okatsu, 'C’est leur charge !']] }),
      voir(M, -1.3, 1.6, -2.1, 40, 1.9, { quand: [[0, () => ma.regarde({ x: M.x - 2, z: M.z - 5 })]], dit: [[0.1, ROLES.magoichi, 'C’est leur charge !']] }),
      voir(Y, 1.7, 1.5, 1.5, 40, 2.7, { quand: [[0, () => ya.regarde({ x: Y.x + 3, z: Y.z + 2.4 })]], dit: [[0.1, ROLES.yahei, 'C’est la mienne ! C’est le bureau !']] }),
      { de: [63, 3.7, 514], vers: [56, 0.6, 509.2], de2: [62.1, 2.8, 513], fov: 50, s: 6.4, dur: true, quand: [[0, () => { for (const q of ['okatsu', 'magoichi', 'yahei']) rend(q); ecarte(t, RAS, { x: 55.6, z: 509.4 }, 1.2); ecrase() }], [3.7, rompt]] },
    ], () => {
      etape = 'choix'
      age = 0
      H.prend(BOUT)
      fil.part({ x: POIRIER.x, y: t.sol(POIRIER.x, POIRIER.z) + 1.02, z: POIRIER.z }, () => { const h = t.hero(), c = cos(h.yaw), s = sin(h.yaw); return { x: h.x + 0.19 * c - 0.36 * s, y: h.y + 1.25, z: h.z - 0.19 * s - 0.36 * c } }).mou = 0.35
      for (const v of voies) for (const f of [...v.gens, ...v.fond]) { b.libre(f); if (f.etat === 'terre') continue; f.etat = 'garde', (f.rival = f.but = null), (f.alerte = true); if (d(f.p, I) < 16) f.regard = I }
      const v = oeil()
      ecarte(t, v.from, I, 1.25)
      sortie.view = v
      t.foule(0.12)
      t.choix([{ nom: '« L’eau arrive ! »' }, { nom: '« Qui attend un colis ? »' }, { nom: '[Siffler très fort]' }, { nom: '« Arrêtez ! »' }], repond)
    })
  }
  const oeil = () => { const k = 0.35 * (1 - Math.exp(-age * 0.25)), y = t.sol(I.x, I.z); return { from: { x: I.x - 1.9 + k, y: y + 1.55, z: I.z - 2.5 + 0.3 * k }, to: { x: I.x + 0.1, y: y + 1.35, z: I.z }, fov: 46 } }
  function repond(i) {
    run.cri = cri = CRIS[i]
    etape = 'reponse'
    const y = t.sol(I.x, I.z), v = oeil(), h = (p) => p.y - t.sol(p.x, p.z), siffle = cri === 'siffle'
    const arrete = (on) => { for (const w of voies) for (const f of [...w.gens, ...w.fond]) if (f.etat !== 'terre') on ? ((f.etat = 'garde'), (f.regard = I), (f.rival = f.but = null)) : ((f.regard = null), f.place.rang < 2 && ((f.souffle = 6), b.charge(f, f.p.x, crete(f.p.x)))) }
    t.plan([
      { de: [v.from.x, h(v.from), v.from.z], vers: [I.x + 0.1, 1.35 + y - t.sol(I.x + 0.1, I.z), I.z], fov: 46, fov2: 42, s: siffle ? 1.5 : 1.9, dur: true, quand: [[0.05, () => { if (siffle) t.son.sifflet(0), t.foule(0) }]], dit: siffle ? [] : [[0.1, 'hero', MOTS[cri]]] },
      { de: [I.x + 1.2, 2.5, I.z + 3.6], vers: [I.x - 2, 1.1, I.z - 5], de2: [I.x + 1.5, 2.9, I.z + 4], fov: 54, s: siffle ? 4.6 : 4.2, quand: siffle ? [[0, () => arrete(true)], [2, () => t.son.tambour(0.7, 14)], [2.5, () => t.son.tambour(0.7, 14)], [3.1, () => (arrete(false), t.foule(0.9))]] : [[0, () => arrete(true)], [2.7, () => (arrete(false), t.foule(0.9))]], dit: REPONSES[cri] },
    ], () => (fini = true, sortie.view = garde))
  }

  // What the last picture returned: a film that ends hands its view to what follows.
  let sortie = {}, garde = null
  if (t.essai) commence(), t.pose(44, 507.5, EST - 0.1)
  else filmA()
  return {
    get etat() {
      const v = voies.filter((q) => (q.etat === 'gronde' || q.etat === 'court') && !ferme(q.i)).map((q) => q.i)
      return { jeu: 'ficelle', etape, postes, tendus: voies.map((q) => !!ferme(q.i) || q.etat === 'lit' || q.etat === 'recule'), menaces: v, saute: sauteur, passes, temps, ...(etape === 'vide' && { retour: POIRIER }) }
    },
    update: (dt, time, input) => (sortie = tour(dt, time, input)),
    watch() {},
    clear() { H.lache(); patte?.retire() },
  }
  function tour(dt, time, input) {
    age += dt
    garde = sortie.view ?? garde
    if (fini) return { done: true, hold: true, view: garde }
    if (t.film) return { hold: true }
    if (etape === 'jeu') return jeu(dt, time, input)
    if (etape === 'vide') {
      const h = t.hero()
      calme += dt
      if ((d(h, POIRIER) < 2.6 && calme > 3.4) || calme > 12) filmB()
      return { text: 'La bobine est vide. Rapporte le bout au poirier.', target: { name: 'Le poirier', x: POIRIER.x, z: POIRIER.z }, meter: 0 }
    }
    if (etape === 'choix') return { hold: true, view: oeil() }
    if (etape === 'paquet') return age > 3.6 ? { hold: true, failed: 'Ils ont marché sur l’étiquette. Trouve-moi le bout.' } : { hold: true, view: { from: { x: 57 + 0.5 * age, y: L.H + 4.6, z: 500.5 }, to: { x: 62, y: L.H + 0.5, z: 510.5 }, fov: 58 } }
    return { hold: true }
  }
})
