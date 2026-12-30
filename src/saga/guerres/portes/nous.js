import { Group } from 'three'
import { Batch, CLOTH, METAL, V, WOOD, tint } from '../../../geo.js'
import { RONDE } from '../armee/lanternes.js'
import { DEBOUT, double, pose } from '../double.js'
import { visages } from '../visages.js'
import { NORD, OUEST, SUD, VILLES } from './lieu.js'
import { craie, gant } from './objets.js'

// « Nous étions là les premiers ». Five spokespeople, each with the same letter in
// the pocket, find out in front of a shut door that somebody invited all of them.
// It is played by the crowd of the phase that follows, standing where they were told.
const { sin } = Math
const LETTRE = pose(DEBOUT, { torse: [-0.03, 0, 0], tete: [-0.05, 0, 0], d: [0.13, 0.15, -0.36, 0.8, -0.6, 0.2, 0.3, 0.25, 0.55], g: [-0.26, -0.04, -0.06, -0.7, -0.3, 0.6, 0, 0.1, 0.5] })
const LIT = pose(DEBOUT, { torse: [-0.06, 0, 0], tete: [-0.32, 0, 0], d: [0.1, 0.17, -0.33, 0.8, -0.6, 0.2, 0.3, 0.25, 0.55], g: [-0.12, 0.14, -0.33, -0.8, -0.6, 0.2, 0.3, 0.2, 0.5] })
const TABLEAU = pose(DEBOUT, { torse: [-0.03, 0.05, 0], tete: [-0.24, -0.05, 0], g: [-0.1, 0.1, -0.33, -0.8, -0.5, 0.3, 0.6, 0.2, 0.5], d: [0.13, 0.17, -0.34, 0.8, -0.6, 0.2, -0.3, 0.2, 0.75] })
const DECLARE = pose(DEBOUT, { hanches: [0, 0.03, -0.02, -0.03, -0.08, 0], torse: [0.04, -0.08, 0], tete: [0.07, 0.03, 0], d: [0.3, 0.34, -0.42, 0.8, -0.6, 0.2, 0.2, -0.2, 0.05], g: [-0.24, 0.02, -0.2, -0.8, -0.4, 0.5, 0, 0.1, 0.3], pg: [-0.17, 0, -0.12, 0.2, 0], pd: [0.17, 0, 0.1, -0.3, 0] })
const PERDU = pose(DEBOUT, { torse: [-0.1, 0, 0.02], tete: [-0.16, 0.16, 0], d: [0.16, 0.02, -0.26, 0.8, -0.4, 0.4, 0, 0.2, 0.4], g: [-0.14, 0.03, -0.27, -0.8, -0.4, 0.4, 0, 0.2, 0.4] })
const MAIN = pose(DEBOUT, { hanches: [0, 0.03, 0, -0.03, 0, 0], tete: [0.05, 0, 0], d: [0.2, 0.42, -0.36, 0.9, -0.7, 0.1, 0, -0.9, 0], g: [-0.26, -0.03, -0.02, -0.7, -0.3, 0.6, 0, 0.1, 0.7] })
const MAIN2 = pose(MAIN, { torse: [0.02, -0.08, 0], d: [0.2, 0.62, -0.36, 0.95, -0.35, 0.1, 0, -0.95, 0] })
const ROND = pose(DEBOUT, { torse: [-0.06, 0, 0], tete: [0.04, 0.1, 0], d: [0.15, 0.06, 0.12, 0.7, -0.3, 0.7, 0, 0.1, 0.6], g: [-0.15, 0.06, 0.12, -0.7, -0.3, 0.7, 0, 0.1, 0.6] })
const FACE = pose(DEBOUT, { hanches: [0, 0.03, 0, -0.02, 0, 0], torse: [0.02, 0, 0], tete: [0.04, 0, 0], g: [-0.27, -0.03, -0.02, -0.7, -0.3, 0.6, 0, 0.1, 0.6], d: [0.27, -0.03, -0.02, 0.7, -0.3, 0.6, 0, 0.1, 0.6] })

// The letter: folded in three, six lines by one hand, and a blue stamp of no office.
function lettre(mat) {
  const b = new Batch(), g = new Group(), pli = (y) => 0.008 * Math.abs(sin((y / 0.062) * Math.PI))
  for (const [y, a] of [[0.062, 0.2], [0, -0.14], [-0.062, 0.2]]) b.place(0, y, 0, [a, 0, 0], () => b.box(0, 0, 0, 0.13, 0.062, 0.0016, tint(0xf5ecd6, 1 - 0.08 * Math.abs(a)), 0, CLOTH))
  for (let l = 0; l < 6; l++) for (let k = 0, x = -0.05; x < 0.045; k++) {
    // Words of the same length at the same place, on all five.
    const w = 0.007 + 0.013 * Math.abs(sin(l * 5.3 + k * 2.1))
    for (const s of [1, -1]) b.box(s * (x + w / 2), 0.074 - 0.021 * l, s * (0.0045 + pli(0.074 - 0.021 * l)), w, 0.0042, 0.001, 0x2b2622, 0, CLOTH)
    x += w + 0.006
  }
  b.box(0.044, -0.076, 0.012, 0.022, 0.026, 0.0014, 0x2f63a8, 0, CLOTH), b.box(0.044, -0.076, 0.0132, 0.014, 0.017, 0.001, 0xcfe0f2, 0, CLOTH)
  b.box(0.044, -0.076, -0.012, 0.022, 0.026, 0.0014, 0x2f63a8, 0, CLOTH), b.box(0.044, -0.076, -0.0132, 0.014, 0.017, 0.001, 0xcfe0f2, 0, CLOTH)
  b.mesh(g, mat)
  return g
}
// Somebody serious has a board, a clip, ruled lines, and one of them is late.
function planchette(mat) {
  const b = new Batch(), g = new Group()
  b.box(0, 0, 0, 0.2, 0.28, 0.009, 0x9a6b3e, 0.004, WOOD), b.box(0, -0.008, 0.0055, 0.178, 0.245, 0.002, 0xf6efdd, 0, CLOTH)
  for (let i = 0; i < 9; i++) b.box(0, 0.09 - 0.024 * i, 0.0068, 0.16, 0.0018, 0.0008, 0x4b6b86, 0, CLOTH)
  for (const x of [-0.03, 0.03]) b.box(x, -0.008, 0.0068, 0.0018, 0.2, 0.0008, 0x4b6b86, 0, CLOTH)
  for (let i = 0; i < 6; i++) b.box(-0.055, 0.101 - 0.024 * i, 0.007, 0.028 + 0.01 * sin(i * 3), 0.006, 0.001, i === 4 ? 0xb23a2c : 0x2b2622, 0, CLOTH)
  b.box(0, 0.131, 0.008, 0.07, 0.022, 0.012, 0xb99a4d, 0.003, METAL), b.pipe([V(-0.028, 0.142, 0.01), V(0, 0.158, 0.008), V(0.028, 0.142, 0.01)], 0.003, 0xb99a4d, METAL, 5)
  b.mesh(g, mat)
  return g
}

// `gens(k)` gives the people of one city; `cache` puts away what is not there yet.
export function nous(t, ctx, { gens, cache }, puis) {
  const { b, army, run, son, vu } = t, h = t.hasard, mat = ctx.game?.celMat, avant = [], carres = []
  cache(true)
  // ---- everybody in the square that was drawn for them ------------------------
  const CARRES = [[2, -23], [0, -14], [1, -5], [4, 5], [3, 14]], cimes = []
  for (const [k, x] of CARRES) {
    carres.push(craie(t, x, 155, 4, 4, VILLES[k].teinte))
    gens(k).slice(0, 27).forEach((f, i) => {
      avant.push([f, { x: f.p.x, y: f.p.y, z: f.p.z, gy: f.gy, saut: f.saut, px: f.px, pz: f.pz, yaw: f.yaw, shown: f.shown, regard: f.regard, etat: f.etat, solide: f.solide, fige: f.fige }])
      const l = Math.floor(i / 6), c = i % 6, raide = k === 2 ? 0 : 1
      f.p.set(x + (c - 2.5) * 1.18 + 0.36 * raide * (h() - 0.5) + 0.5 * (l % 2), 0, 153.7 + 1.12 * l + 0.4 * raide * (h() - 0.5))
      Object.assign(f, { gy: 0, saut: 0, px: 0, pz: 0, etat: 'scene', solide: false, fige: 1e9, shown: true, yaw: NORD + 0.3 * raide * (h() - 0.5), regard: null })
      army.play(f, 'regarde', { fade: 0, at: k === 2 ? 0 : h() })
      if (k === 2) cimes.push(f)
    })
  }

  // ---- the five, and the three who have only a door behind them ------------------
  const H = double(t, 'hero', 0, 148.6, SUD), G = double(t, 'genjiro', -1.25, 148.15, SUD), K = double(t, 'kaede', 1.2, 148.2, SUD)
  const D = { densuke: double(t, 'kumo.densuke', -3.9, 151.5, NORD - 0.5), gonza: double(t, 'gonza', -2.35, 151.7, NORD - 0.3), Isokichi: double(t, visages.isokichi, -0.75, 151.55, NORD - 0.1), daigen: double(t, 'ame.daigen', 0.95, 151.9, NORD + 0.15), oshima: double(t, 'kiri.oshima', 2.5, 151.5, NORD + 0.35) }
  const joueurs = [H, G, K, ...Object.values(D)], tous = (o, sauf) => { for (const n in D) if (n !== sauf) D[n].regarde(o) }
  H.tient(FACE, { sec: true }), G.tient(ROND, { sec: true }), K.tient(DEBOUT, { sec: true })
  D.Isokichi.tient(DEBOUT, { sec: true }), D.gonza.tient(TABLEAU, { sec: true })
  for (const n of ['densuke', 'daigen', 'oshima']) D[n].tient(DEBOUT, { sec: true })
  for (const o of joueurs) o.marche = false
  const papiers = {}
  if (vu) {
    D.Isokichi.objet('g', gant(mat, -1), { p: [0, 0, 0] }).objet('d', gant(mat, 1), { p: [0, 0, 0] })
    D.gonza.objet('g', planchette(mat), { p: [0.05, -0.12, -0.03], tour: [0.5, Math.PI, 0.1] })
    for (const n in D) { const g = (papiers[n] = lettre(mat)); g.visible = false; D[n].objet('d', g, { p: [n === 'Isokichi' ? 0.01 : 0, -0.13, -0.03], tour: [0.35, 0, 0.05] }) }
    papiers.kaede = lettre(mat), (papiers.kaede.visible = false), K.objet('d', papiers.kaede, { p: [0, -0.12, -0.03], tour: [0.45, 0, 0.05] })
  }
  const sort = (n, p = LETTRE) => { D[n].tient(p, { vite: 9 }), papiers[n] && (papiers[n].visible = true), son.papier?.(3) }
  const levres = { ...D, isokichi: D.Isokichi }
  const parle = { entend(who, texte) { const o = levres[who]; o && (o.who.name ?? o.who) !== who && o.entend(o.who.name ?? o.who, texte) } }
  t.props.add(parle)
  // Two lanterns on the ground, or nobody would have a face at this hour.
  const feux = [[-3.1, 150.4], [3.3, 150.2], [0.4, 153.1]].map(([x, z]) => t.lampes.pose({ x, y: 0.5, z, taille: 0.8, feu: 1, force: 0.85 }))
  for (const [, x] of CARRES) feux.push(t.lampes.pose({ sorte: RONDE, x: x + (x < 0 ? -4.4 : 4.4), y: 1.05, z: 159.4, taille: 0.9, feu: 1, force: 0.8 }))
  t.foule(0.3)
  t.pose(0, 148.6, SUD)

  let vue = null
  const ici = { x: 0, y: 1.5, z: 148.6 }
  tous(ici)
  t.plan([
    { de: [-4.2, 20.5, 180], vers: [-4.5, 1, 151.5], de2: [-4.4, 17.6, 177.4], fov: 52, s: 5.6, quand: [[0.5, () => son.semelle?.(1, 8)]], dit: [[1, 'Cinq voix à la fois', 'Nous étions là les premiers.', { mood: 'colère' }]] },
    { de: [0.75, 1.55, 148.9], vers: [-0.85, 1.42, 151.6], de2: [0.45, 1.55, 149.3], fov: 32, s: 12.6, quand: [[0.3, () => D.Isokichi.tient(DECLARE, { vite: 7 })], [5.6, () => tous(D.Isokichi, 'Isokichi')], [6.4, () => { D.Isokichi.humeur = 'peur', D.Isokichi.tient(PERDU, { vite: 7 }).regarde({ x: -0.8, y: 0.9, z: 150.9 }) }]], dit: [[0.5, 'Isokichi', 'Nous exigeons la page. Au nom de la ville de pierre, au nom de ceux d’en bas, et au nom de.'], [8.2, 'Isokichi', 'Je reprendrai plus tard.', { mood: 'peur' }]] },
    { de: [-1.35, 1.52, 149.4], vers: [-2.45, 1.4, 151.7], de2: [-1.45, 1.52, 149.6], fov: 32, s: 9, quand: [[0, () => tous(D.gonza, 'gonza')], [6.4, () => D.gonza.tient(DEBOUT, { vite: 6 }).regarde(ici)]], dit: [[0.4, 'gonza', 'Assaut prévu à vingt heures. Il est vingt heures dix-neuf. Je signale que le retard vient de la chaussée.']] },
    { de: [0.8, 1.52, 149.0], vers: [2.80, 1.34, 151.25], de2: [1.05, 1.5, 149.3], fov: 35, s: 11.4, quand: [[0, () => { tous(D.oshima, 'oshima'), K.place(3.18, 151.08, 0.95).tient(DEBOUT, { vite: 9, sec: true }).regarde(D.oshima) }], [0.5, () => sort('oshima')], [6, () => { D.oshima.tient(DEBOUT, { vite: 9 }); if (papiers.oshima) papiers.oshima.visible = false, (papiers.kaede.visible = true); K.tient(LIT, { vite: 10 }).regarde(null) }]], dit: [[0.6, 'oshima', 'Vingt heures ? À nous aussi, on a dit vingt heures. C’était affranchi.', { mood: 'doute' }], [6, 'kaede', 'Montrez le timbre. Ce n’est pas passé par chez moi.']] },
    { de: [-3.7, 1.36, 149.7], vers: [-3.5, 1.24, 151.6], de2: [2.1, 1.36, 149.7], vers2: [2.2, 1.24, 151.6], fov: 34, s: 8.8, vide: 1.2, quand: [[0, () => { K.place(3.3, 149.1, SUD + 0.6); for (const n in D) t.apres(0.15 + 0.5 * ['densuke', 'gonza', 'Isokichi', 'daigen', 'oshima'].indexOf(n), () => { D[n].regarde(null), sort(n, LIT) }) }]], dit: [[0.7, 'densuke', 'Nous aussi ! Et j’étais en avance !', { mood: 'colère' }], [4.6, 'daigen', 'Pardon. Nous aussi.', { mood: 'peine' }]] },
  ], demande, { noir: 0.4 })

  function demande() {
    tous(ici)
    K.place(1.3, 148.15, SUD).tient(LIT, { sec: true })
    H.regarde(null)
    vue = { from: { x: 0.42, y: 1.6, z: 151.15 }, to: { x: -0.02, y: 1.4, z: 148.5 }, fov: 40 }
    t.foule(0.12)
    t.choix([{ nom: 'Elle est ici. Elle ne va pas vous plaire.', note: 'dire vrai' }, { nom: 'Un par un, s’il vous plaît.', note: 'faire la queue' }, { nom: 'Lever la main, sans un mot', note: 'comme lui' }, { nom: 'Cinq lettres, une seule écriture.', note: 'montrer' }], reponse, { tait: [2, 11] })
  }
  function reponse(i) {
    vue = null
    run.accueil = ['honnete', 'ordre', 'main', 'lettres'][i]
    if (run.accueil === 'main') run.entailles = (run.entailles ?? 24) + 2
    const heros = { de: [0.62, 1.58, 150.9], vers: [-0.02, 1.42, 148.5], de2: [0.52, 1.56, 150.6], fov: 36 }
    const dit = [
      { de: [0.7, 1.5, 149], vers: [-0.8, 1.36, 151.6], de2: [0.55, 1.46, 149.3], fov: 30, s: 7.8, quand: [[0.2, () => { D.Isokichi.humeur = 'peine', D.Isokichi.tient(PERDU, { vite: 5 }).regarde(ici) }], [3.6, assoit]], dit: [[0.9, 'Isokichi', 'On n’est pas venus pour qu’elle nous plaise.', { mood: 'peine' }]] },
      { de: [-1.35, 1.52, 149.4], vers: [-2.4, 1.4, 151.7], de2: [-1.5, 1.52, 149.7], fov: 30, s: 5.6, quand: [[0.3, () => { D.gonza.humeur = 'joie', papiers.gonza && (papiers.gonza.visible = false), D.gonza.tient(TABLEAU, { vite: 9 }) }]], dit: [[0.6, 'gonza', 'Enfin quelqu’un de sérieux. J’ai un tableau.', { mood: 'joie' }]] },
      { ...heros, vers: [-0.45, 1.42, 148.4], s: 6.6, quand: [[0, () => { H.tient(MAIN, { vite: 9 }), G.regarde(H), (G.humeur = 'joie') }], [2.6, () => H.tient(MAIN2, { vite: 7 })]], dit: [[1.1, 'genjiro', 'Le coude un peu plus haut. Voilà. On dirait moi.', { mood: 'joie' }]] },
      { de: [0.95, 1.5, 149.3], vers: [2.4, 1.32, 151.5], de2: [1.05, 1.5, 149.5], fov: 30, s: 7.4, quand: [[0.2, () => { D.oshima.humeur = 'joie', D.oshima.tient(DEBOUT, { vite: 7 }).regarde(ici) }]], dit: [[0.6, 'oshima', 'On nous a donné rendez-vous ? À tous les cinq ? C’est presque galant.', { mood: 'ruse' }]] },
    ][i]
    t.plan([
      dit,
      { de: [3.6, 1.75, 149.7], vers: [-4, 1.25, 152.6], de2: [3.2, 1.95, 149.3], fov: 38, s: 8.2, quand: [[0, () => { for (const n in papiers) papiers[n].visible = false; tous(D.gonza, 'gonza'), D.densuke.tient(FACE, { vite: 9 }) }], [4.9, partent]], dit: [[0.4, 'gonza', 'De toute façon, on ne passe pas à trois cents par une porte. Les bleus d’abord. Ils piaffent.']] },
    ], finit, { noir: 0.5 })
  }
  // Those who came for an answer have one: they sit down and will not fight tonight.
  function assoit() { for (const [f] of avant) if (f.ville !== 2 && h() < 0.24) t.apres(1.6 * h(), () => army.play(f, 'assis', { fade: 0.35 })) }
  // The blue ones turn to the wall on the same foot.
  function partent() { D.densuke.regarde({ x: -30, y: 8, z: 148 }).tourne(OUEST), son.semelle?.(1, 4); for (const f of cimes) army.play(f, 'courseLibre', { fade: 0.1, at: 0 }), (f.yaw = OUEST) }
  function finit() {
    for (const [f, o] of avant) { const { x, y, z, ...r } = o; f.p.set(x, y, z), Object.assign(f, r), f.ville !== 2 && army.play(f, b.geste.repos(f), { fade: 0 }) }
    for (const o of joueurs) o.clear(), t.props.delete(o)
    for (const c of carres) c.clear(), t.props.delete(c)
    for (const l of feux) l.clear()
    t.props.delete(parle)
    run.nous = 1
    cache(false)
    puis()
  }
  return { get vue() { return vue } }
}
