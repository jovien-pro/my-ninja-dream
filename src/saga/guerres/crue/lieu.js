import { TAU, clamp, mix } from '../../../geo.js'
import { compagnon } from '../compagnon.js'
import { seuil } from '../armee/vallee.js'
import { arbre } from './arbre.js'
import { clairiere, denude } from './clairiere.js'
import { BRIQUE, GENS, INDIGO, LES_HUIT, NEUTRE, NORD, ROLES, SUD, civil, quelqu_un, soldat } from './gens.js'
import { pose } from './objets.js'
import { flotte, laRue, laVallee, souffle, vase } from './onde.js'
import { ADRESSES, CAP_NORD, CAP_SUD, CREUX, EPAULES, LONGUEUR, POIRIER, SEUILS, TALUS, cote, deArete, surArete } from './terre.js'

// The set of the drowned valley, put back as it was at any moment of the night.
// Every phase begins with `monte(t, moment)`: a game may start again anywhere.
export * from './terre.js'
export * from './gens.js'
export { PAS_SEUIL, PIED, SOUFFLE, VAGUE, flotte, lame, laRue, laVallee, marches, retour, signes, souffle, vase } from './onde.js'

const { min, hypot, atan2, sqrt, floor } = Math
const wave = (i) => { const s = Math.sin(i * 127.1 + 11.7) * 43758.5453; return s - floor(s) }
const vers = (a, b) => atan2(a.x - b.x, a.z - b.z)

// ---- Who has come (§ 2)
// Two towns out of the five, and always from those whose bell is silent.
export const NOMS_VILLES = { kiri: 'Kiri', ame: 'Ame', kumo: 'Kumo', suna: 'Suna', iwa: 'Iwa' }
export const GRIEFS = {
  kiri: 'Nos barques sont assises dans la vase.',
  ame: 'Il pleut tous les jours chez nous, et la rivière est vide. Expliquez-moi.',
  kumo: 'On a descendu quatre cents marches avec des seaux.',
  suna: 'Chez nous, on boit à la cuillère. En face, ils font tremper des draps.',
  iwa: 'Nos pompes toussent.',
}
export function villes(ctx) {
  const { run } = ctx, f = ctx.save?.flags ?? {}, muette = (v) => !!f['cloche.' + v]
  // Kept in the run: a bell that falls silent later does not change the banners.
  run.villes ??= [['kiri', 'ame', 'kumo'].find(muette) ?? 'kiri', ['suna', 'iwa'].find(muette) ?? 'suna']
  return run.villes.map((v, camp) => ({ id: v, nom: NOMS_VILLES[v], grief: GRIEFS[v], camp, couleur: [INDIGO, BRIQUE][camp] }))
}
export const fait = (ctx, k) => ctx.save?.flags?.[k]

// ---- The hour
// Dusk for the first half, night for the second. The hour of the player comes
// back when the set is taken down.
export function heure(t, mode) {
  const l = t.ctx.game?.light
  if (!l?.hour || !l.u) return
  const avant = l.u.night?.value ? 2 : l.u.dusk?.value ? 1 : 0
  if (avant === mode) return
  l.hour(mode)
  t.props.add({ clear: () => l.hour(avant) })
}

// ---- Where people stand
// Three ranks of thirty-two on each side of the ridge. `couloir` 0…7: the lane,
// between two posts, that growls and charges.
export const RANGS = 3, COLONNES = 32, COULOIRS = 8
function rangs(t, foule) {
  foule.rangs = [NORD, SUD].map((camp) => Array.from({ length: RANGS }, (_, r) => Array.from({ length: COLONNES }, (_, c) => {
    const i = r * COLONNES + c, k = camp === NORD ? -1 : 1
    const p = surArete(((c + 0.5 + 0.34 * (wave(i + camp * 97) - 0.5)) / COLONNES) * LONGUEUR, k * (4.5 + 1.5 * r + 0.4 * (wave(i * 3 + camp) - 0.5)))
    const f = soldat(t, camp, i, p.x, p.z, (camp === NORD ? CAP_SUD : CAP_NORD) + 0.3 * (wave(i * 5) - 0.5))
    f.etat = 'garde'
    f.place = { ...p, yaw: f.yaw, rang: r, colonne: c }
    f.couloir = floor((c * COULOIRS) / COLONNES)
    return f
  })))
}
// Around the tree: `n` pairs hitting each other in a disc, and the others behind.
function melee(t, foule, paires = 30, rayon = 12) {
  foule.paires = []
  for (let i = 0; i < paires; i++) {
    const r = sqrt(mix(0.09, 1, (i + 0.5) / paires)) * rayon, a = i * 2.39996, x = POIRIER.x + r * Math.cos(a), z = POIRIER.z + r * Math.sin(a), b = wave(i * 7) * TAU, d = 0.62
    const paire = [NORD, SUD].map((camp) => { const s = camp === NORD ? -1 : 1, f = soldat(t, camp, i * 2 + camp, x + s * d * Math.sin(b), z + s * d * Math.cos(b), b + (camp === NORD ? Math.PI : 0)); f.paire = i; return f })
    paire[0].rival = paire[1], paire[1].rival = paire[0]
    foule.paires.push(paire)
  }
  autour(t, foule, 192 - paires * 2, rayon + 2.4, 6)
}
// Circles, seen from the tree: each side keeps to its own half.
function autour(t, foule, n, r0, anneaux, ecart = 1.45) {
  foule.cercle = []
  let i = 0
  for (let k = 0; k < anneaux && i < n; k++) {
    const r = r0 + 1.55 * k, m = min(n - i, floor((TAU * r) / ecart))
    for (let q = 0; q < m; q++, i++) {
      const a = ((q + 0.5 * (k % 2) + 0.3 * (wave(i * 3) - 0.5)) / m) * TAU, x = POIRIER.x + r * Math.cos(a), z = POIRIER.z + (r + 0.3 * (wave(i) - 0.5)) * Math.sin(a), camp = deArete(x, z).ecart < 0 ? NORD : SUD
      const f = soldat(t, camp, i, x, z, vers({ x, z }, POIRIER))
      f.etat = 'garde'
      f.anneau = k
      foule.cercle.push(f)
    }
  }
}
// The boulder stands where it stands on the map, and nobody sits inside it.
const libre = [[35, 504, 2.4], [TALUS.lampe.x, TALUS.lampe.z, 1.6], [TALUS.pierre.x, TALUS.pierre.z, 2.3], [28.6, 507.3, 2.3]]
// The bank, from the edge of the water upwards. Everybody mixed.
export function placesTalus(t, n) {
  const list = []
  for (let z = TALUS.z0 - 1; z <= TALUS.z1 + 4; z += 1.22) for (let x = TALUS.x0 - 4; x <= TALUS.x1 + 5; x += 1.22) {
    const i = list.length * 3 + x * 7 + z * 13, u = x + 0.7 * (wave(i) - 0.5), v = z + 0.7 * (wave(i * 1.7) - 0.5)
    if (cote(t, u, v) < 1.95 || libre.some(([a, b, r]) => hypot(u - a, v - b) < r)) continue
    list.push({ x: u, z: v, d: hypot(u - 38, (v - 508) * 0.55) + 3.4 * wave(i * 2.3) })
  }
  return list.sort((a, b) => a.d - b.d).slice(0, n)
}
function talus(t, foule, n, { une = 0, assis = 0 } = {}) {
  foule.talus = placesTalus(t, n).map((p, i) => {
    const f = i % 5 === 4 ? civil(t, i % 2, i, p.x, p.z, 0) : soldat(t, i % 2, i, p.x, p.z, 0, i % 4 ? { kit: 'libre' } : {})
    f.yaw = vers(p, { x: 58, z: 512 + 12 * (wave(i * 9) - 0.5) }) + 0.5 * (wave(i) - 0.5)
    f.etat = 'garde'
    decolore(t, f, une)
    if (wave(i * 4.4) < assis) t.b.assied(f, { doux: true })
    return f
  })
}
// Sixty people in the hollow, all around, and already too far.
function nageurs(t, foule, n = 60) {
  foule.nageurs = Array.from({ length: n }, (_, i) => {
    const r = mix(4.5, 15.5, sqrt((i + 0.5) / n)), a = i * 2.39996 + 0.4, x = CREUX.x + r * Math.cos(a), z = CREUX.z + 0.86 * r * Math.sin(a), f = soldat(t, i % 2, i, x, z, wave(i) * TAU, { kit: 'libre' })
    f.etat = 'eau'
    f.sauve = false
    return f
  })
}
// The chain, along the ridge from the bank. Whoever was caught by the string
// comes first, and in front of them the hand that the hero had held.
export const MAILLON = 1.24
export function ordreChaine(run) {
  const reste = (run.postes?.length ? run.postes : LES_HUIT).filter((q) => ['chika', 'sakubei', 'jihei'].includes(q)), l = [...new Set([...(run.main === 'chika' || run.main === 'sakubei' ? [run.main] : []), ...reste, 'chika', 'sakubei', 'jihei'])]
  return l
}
function chaine(t, foule, run, n) {
  const noms = ordreChaine(run)
  foule.chaine = Array.from({ length: n }, (_, i) => {
    const p = surArete(0.4 + i * MAILLON, 0), f = GENS[noms[i]] ? foule.nomme(noms[i], p.x, p.z, CAP_NORD) : i === 8 ? foule.nomme('okatsu', p.x, p.z, CAP_NORD) : i === 9 ? foule.nomme('magoichi', p.x, p.z, CAP_NORD) : soldat(t, i % 2, i * 5 + 2, p.x, p.z, CAP_NORD, { kit: 'libre' })
    f.etat = 'scene'
    f.s = 0.4 + i * MAILLON
    return f
  })
}
// Everybody of the last road: ten under the lamp, sixteen in the dark.
function epaules(t, foule) {
  foule.epaules = [...EPAULES, ...ADRESSES].map((p, i) => {
    const f = i === 3 ? foule.nomme('okatsu', p.x, p.z, CAP_NORD) : i === 4 ? foule.nomme('magoichi', p.x, p.z, CAP_NORD) : soldat(t, i % 2, i * 3 + 1, p.x, p.z, CAP_NORD, { kit: i < 10 ? 'libre' : 'lampe' })
    f.etat = 'scene'
    f.adresse = i - 10
    // The road is dark: a lamp is lit by whoever is asked where he is.
    f.eteint = i > 9
    decolore(t, f, 0.75)
    return f
  })
}
// Those of the rear, with the pots: twenty-four on each side.
function arriere(t, foule, n = 48) {
  foule.civils = Array.from({ length: n }, (_, i) => {
    const camp = i % 2, k = camp === NORD ? -1 : 1, p = surArete(LONGUEUR * (0.04 + 0.92 * wave(i * 3.3)), k * (10.5 + 5 * wave(i * 8.1))), f = civil(t, camp, i, p.x, p.z, 0)
    f.yaw = vers(p, POIRIER)
    return f
  })
}
// The dye runs: in six seconds of water a camp loses its colour.
export function decolore(t, f, k) {
  if (!k && !f.passe) return
  const a = f.camp === NORD ? INDIGO : f.camp === SUD ? BRIQUE : f.tissu0 ?? NEUTRE, c = (s) => Math.round(mix((a >> s) & 255, (NEUTRE >> s) & 255, clamp(k)))
  f.passe = k
  t.army.paint?.(f, (c(16) << 16) | (c(8) << 8) | c(0))
}
// Call it every picture: whoever is in the water fades, and nobody comes back.
export function deteindre(t, dt) {
  for (const f of t.b.tous) if (f.nage && (f.passe ?? 0) < 1) { const k = min(1, (f.passe ?? 0) + dt / 6); if (floor(k * 12) !== floor((f.passe ?? 0) * 12)) decolore(t, f, k); else f.passe = k }
}

// ---- Things that somebody holds
// Keeps a model in the place of a hand, a back or a shoulder, whoever walks.
// `sur` gives { x, y, z, yaw }; `at` is to the right, up and forwards.
export function tenu(t, sur, g, at = {}) {
  const { d = 0, h = 0, f = 0, tx = 0, ty = 0, tz = 0 } = at
  if (!g?.isObject3D) return { g, clear() {} }
  const p = { g, at: { d, h, f, tx, ty, tz }, update() {
    const o = typeof sur === 'function' ? sur() : sur, q = p.at, c = Math.cos(o.yaw), s = Math.sin(o.yaw)
    g.position.set(o.x + c * q.d - s * q.f, o.y + q.h, o.z - s * q.d - c * q.f)
    g.rotation.set(q.tx, o.yaw + q.ty, q.tz, 'YXZ')
  }, clear() {} }
  t.props.add(p)
  p.lache = () => t.props.delete(p)
  p.update()
  return p
}

// ---- The moments
export const POSTES = [['yahei', 43, 506], ['chika', 47, 509.3], ['sakubei', 52, 506], ['jihei', 57, 511.5], ['poirier', 62, 510], ['osan', 67, 509.3], ['tomezo', 72, 514.8], ['okatsu', 77, 511.5], ['magoichi', 82, 517]].map(([qui, x, z]) => ({ qui, x, z }))
const HUIT = Object.fromEntries(POSTES.filter((p) => p.qui !== 'poirier').map(({ qui, x, z }) => [qui, [x, z]]))
const MOMENTS = {
  ficelle: { heure: 1, hero: [44, 507.5], vase: true, amis: { kaede: [60.6, 508.4], takeru: [40.6, 508.4], rino: [38.6, 506.2] }, gens: HUIT, camps(t, F) { rangs(t, F), arriere(t, F) } },
  colis: { heure: 1, hero: [58, 514.5], vase: true, perchee: true, amis: { takeru: [55, 517.5], rino: [47, 515] }, gens: { sakubei: [57.4, 503.6], chika: [68, 515.2], osan: [70.5, 505.6], tomezo: [54.2, 514.6], jihei: [63.6, 519.4], okatsu: [61.4, 500.4], magoichi: [74.4, 512.4], yahei: [51.4, 507.6], dame: [66.8, 501.2] }, camps(t, F) { melee(t, F), arriere(t, F) } },
  poirier: { heure: 1, hero: [62, 513.4], vase: true, eau: 'marches', perchee: true, amis: { takeru: [55.6, 514.4], rino: [54, 512.4] }, gens: { tomezo: [66.6, 515.2], chika: [58.6, 516.4], sakubei: [59.6, 503.4], osan: [66.4, 504.6], magoichi: [62.6, 517.6], okatsu: [61.6, 502.6], jihei: [69.6, 512.6], yahei: [54.6, 507.4] }, camps(t, F) { autour(t, F, 150, 7.6, 4, 1.3), arriere(t, F) } },
  vague: { heure: 1, hero: [61.2, 508.9], eau: 'vague', perchee: true, amis: { takeru: [55.6, 514.4], rino: [28, 507] }, gens: { chika: [59.4, 509.4], sakubei: [63.2, 507.8], magoichi: [62.4, 512.4], okatsu: [64.8, 513.2], yahei: [54.6, 507.4], jihei: [69.6, 512.6], osan: [66.4, 504.6], tomezo: [66.6, 515.2] }, camps(t, F) { autour(t, F, 150, 7.6, 4, 1.3), arriere(t, F) } },
  eau: { heure: 1, hero: [58, 512], eau: 'retour', s: 45, perchee: true, amis: { takeru: [44, 512], rino: [31, 506.4] }, gens: { chika: [48, 507.6], sakubei: [46.4, 508.6], jihei: [44.6, 506.4], okatsu: [70, 548.6], magoichi: [70.9, 549.2], osan: [58, 548], tomezo: [52, 544], yahei: [73, 536] }, camps(t, F) { nageurs(t, F), talus(t, F, 110, { une: 0.35 }), arriere(t, F, 0) } },
  chaine: { heure: 2, hero: [48, 508.8], eau: 1.2, perchee: true, amis: { takeru: [41.2, 505.2], rino: [31.4, 505.8] }, maillons: 4, gens: {}, camps(t, F, run, o) { chaine(t, F, run, o.maillons), talus(t, F, 110, { une: 0.8, assis: 0.3 }) } },
  porte: { heure: 2, hero: [70, 548], eau: 1.2, perchee: true, amis: { oren: [70.4, 547.4], dame: [69.5, 548.7], takeru: [44, 507.2], rino: [31.4, 505.8] }, gens: {}, camps(t, F) { chaine(t, F, t.run, 17), talus(t, F, 110, { une: 0.9, assis: 0.4 }) } },
  adresses: { heure: 2, hero: [61, 511.4], eau: 1.2, perchee: true, amis: { takeru: [34.6, 505.2], rino: [31.4, 505.8] }, gens: { chika: [32.6, 508.8] }, camps(t, F) { epaules(t, F), talus(t, F, 150, { une: 0.95, assis: 0.4 }) } },
  appel: { heure: 2, hero: [35, 504], eau: 1.9, parti: true, amis: { kaede: [33.4, 503.4], oren: [32.8, 505.6], dame: [32, 506.8], takeru: [31.4, 502], rino: [30, 503.6] }, gens: { chika: [33.4, 507.6], okatsu: [34.2, 507.4], magoichi: [34.6, 508.8] }, camps(t, F) { talus(t, F, 200, { une: 1, assis: 0.62 }) } },
  aube: { heure: 1, hero: [35, 504], eau: 1.9, parti: true, amis: { kaede: [33.6, 503], takeru: [33.2, 505.6] }, gens: { okatsu: [30.6, 508], magoichi: [31.6, 508.6] }, camps(t, F) { talus(t, F, 200, { une: 1, assis: 0.85 }) } },
}
// At dusk the bank is in the shade. People put down the lamp they had brought,
// where nobody walks: each place was measured against everybody's steps.
const AU_PIED = [[58.2, 514.2], [61, 515.7], [67.6, 513.6], [68.4, 510.5], [60.2, 507], [55.5, 510]]
const POSEES = {
  ficelle: [[47.8, 505.1], [51.5, 513], [63.4, 506.6], [67, 514.5], [72.8, 509.2], [72, 516.5]],
  colis: [[48.8, 510], [55.7, 510.8], [60.8, 504.8], [55, 515], [68.4, 514], [71.5, 503.5]],
  poirier: AU_PIED, vague: AU_PIED,
}
// `s`: seconds since the crest (moment `eau`), or since « un » (moment `poirier`).
// `maillons`: how many hold hands already. `entailles`: 0 to 9, else what the run
// says. Gives back everything the phase will want to touch.
export function monte(t, moment, o = {}) {
  const M = MOMENTS[moment], { ctx, run } = t, F = { nommes: {} }
  ctx.passers?.(false)
  heure(t, o.heure ?? M.heure)
  clairiere(t)
  if (!['ficelle', 'colis', 'poirier', 'vague'].includes(moment)) denude(t)
  const L = {
    moment, foule: F, H: t.sol(POIRIER.x, POIRIER.z), villes: villes(ctx), amis: {}, cote: (x, z) => cote(t, x, z),
    entailles: clamp(o.entailles ?? (moment === 'ficelle' || moment === 'colis' ? 0 : run.entailles ?? 0), 0, 9),
  }
  F.nomme = (qui, x, z, yaw) => (F.nommes[qui] ??= quelqu_un(t, qui, x, z, yaw))
  L.arbre = arbre(t, { ...POIRIER, entailles: L.entailles, parti: !!(o.parti ?? M.parti) })
  // The street is under two metres of water once the wave has passed: nobody sees it.
  L.seuils = M.vase ? SEUILS.map((s, i) => pose(t, (r, m) => seuil(r, m, { seed: i + 3, long: 1.35 + 0.35 * wave(i) }), { ...s, yaw: 0.12 * (wave(i * 3) - 0.5) })) : []
  L.vase = M.vase ? vase(t) : null
  if (M.eau === 'marches') L.eau = laRue(t, { s: o.s ?? 0 })
  else if (M.eau === 'vague') L.eau = laVallee(t, { front: o.s ?? -60 / 9, rue: true, trouble: 0.9 })
  else if (M.eau === 'retour') L.eau = laVallee(t, { s: o.s ?? M.s, trouble: 0.8 })
  else if (M.eau) L.eau = laVallee(t, { niveau: o.niveau ?? M.eau, trouble: { chaine: 0.75, porte: 0.6, adresses: 0.5, appel: 0.4, aube: 0.35 }[moment] })
  if (L.eau) L.souffle = souffle(t, { appui: (h) => !!L.appui?.(h) })
  M.camps(t, F, run, { ...M, ...o })
  for (const [qui, [x, z]] of Object.entries(M.gens)) {
    const f = F.nomme(qui, x, z, vers({ x, z }, POIRIER))
    decolore(t, f, M.heure === 2 ? 0.9 : 0)
  }
  // People do not stand inside each other: the crowd makes room for the names.
  const nus = Object.values(F.nommes)
  for (const f of t.b.tous) if (!f.qui) for (const g of nus) { const dx = f.p.x - g.p.x, dz = f.p.z - g.p.z, d = hypot(dx, dz); if (d < 0.85) f.p.x += (dx / (d || 1)) * (0.9 - d), f.p.z += (dz / (d || 1)) * (0.9 - d) }
  const ami = (qui, x, z) => (L.amis[qui] = compagnon(t, ROLES[qui] ?? qui, x, z, vers({ x, z }, qui === 'kaede' ? POIRIER : { x: 62, z: 511 })))
  for (const [qui, [x, z]] of Object.entries(M.amis)) ami(qui, x, z)
  if (M.perchee && !(o.parti ?? M.parti)) {
    // Kaede is standing in the fork, and goes wherever the tree goes.
    const k = ami('kaede', POIRIER.x, POIRIER.z), regard = o.regard ?? { x: 58, z: 514 }
    k.monte = () => { const f = L.arbre.fourche; return { x: f.x, y: f.y, z: f.z, yaw: vers(f, k.vise ?? regard) } }
  }
  if (M.perchee) {
    const p = L.arbre.lampe
    L.lampe = t.lanterne({ sorte: 1, x: p.x, y: p.y, z: p.z, taille: 0.9, feu: M.heure === 2 ? 1 : 0.8, force: M.heure === 2 ? 1.1 : 0.7 })
    L.arbre.accroche(L.lampe)
  }
  // A lamp on the grass, and its light a little higher, so that it spreads.
  L.posees = (POSEES[moment] ?? []).map(([x, z], i) => {
    const y = t.sol(x, z)
    return { x, z, corps: t.lanterne({ sorte: 2, x, y, z, yaw: 2.4 * i, taille: 1.3, force: 0 }), feu: t.lanterne({ sorte: 2, x, y: y + 0.65, z, taille: 0.001, force: 1.3 }) }
  })
  // The wave puts them out one after the other.
  if (M.eau === 'vague') t.props.add({ update() { for (const l of L.posees) if (l.corps.taille && L.eau.reste(l.x, l.z) < 0) l.corps.taille = l.corps.but = l.feu.but = 0 }, clear() {} })
  // The eight lamps of Rinô, on the bank, from the chain on.
  L.lampes = M.heure === 2 ? Array.from({ length: 8 }, (_, i) => { const x = 33.6 - 0.35 * i * (i % 2), z = 498.6 + 2.6 * i; return t.lanterne({ sorte: 1, x, z, y: t.sol(x, z) + 0.17, yaw: i, taille: 0.8, feu: 1, force: 0.85 }) }) : []
  L.hero = { x: M.hero[0], z: M.hero[1], yaw: vers({ x: M.hero[0], z: M.hero[1] }, moment === 'appel' || moment === 'aube' ? { x: 62, z: 520 } : POIRIER) }
  if (o.place !== false) t.ctx.place?.(L.hero.x, L.hero.z, L.hero.yaw)
  t.props.add({ update: (dt) => deteindre(t, dt), clear() {} })
  return L
}
export const LES_MOMENTS = Object.keys(MOMENTS)
