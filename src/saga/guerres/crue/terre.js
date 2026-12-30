import { clamp, mix } from '../../../geo.js'
import { sample } from '../../../relief.js'

// The ground of the drowned valley, once and for all (§ 3 of the plan). World
// metres; heights are counted from the foot of the pear tree, and `cote` reads
// them on the real ground, or in the relief itself where the trial by Node has none.
const { hypot, min, exp } = Math
const pale = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k) }
export const POIRIER = { x: 62, z: 510 }
// A ridge of earth: it parts the two camps, then it is the only footing there is.
export const ARETE = { x0: 42, x1: 83, z0: 506, pente: 0.22 }
export const crete = (x) => ARETE.z0 + ARETE.pente * (x - ARETE.x0)
const LONG = hypot(1, ARETE.pente)
// Along the ridge from its western end, and across it: negative to the north.
export const surArete = (s, ecart = 0) => ({ x: ARETE.x0 + s / LONG - (ecart * ARETE.pente) / LONG, z: ARETE.z0 + (s * ARETE.pente) / LONG + ecart / LONG })
export const deArete = (x, z) => ({ s: ((x - ARETE.x0) + (z - ARETE.z0) * ARETE.pente) / LONG, ecart: ((z - ARETE.z0) - (x - ARETE.x0) * ARETE.pente) / LONG })
export const LONGUEUR = (ARETE.x1 - ARETE.x0) * LONG
export const CAP_NORD = Math.atan2(-ARETE.pente, 1), CAP_SUD = CAP_NORD + Math.PI
export const TALUS = { x0: 14, x1: 34, z0: 500, z1: 532, lampe: { x: 30, z: 505 }, pierre: { x: 24, z: 512 } }
export const BRECHE = { x: 80, z: 514, r: 9 }
export const CREUX = { x: 62, z: 540, r: 12 }
export const EST = { x: 124, z: 520 }
// The doorsteps of the old street, the first one to go under first.
export const SEUILS = Array.from({ length: 11 }, (_, i) => ({ n: i + 1, x: 75 - 2.5 * i, z: 499.5 }))

// Ten shoulders under the lamp, then sixteen addresses in the dark: three streets
// that run across the way to the bank, two metres from one door to the next, and
// more than one can jump between two streets.
export const EPAULES = Array.from({ length: 10 }, (_, i) => { const x = 60.4 - 1.21 * i; return { x, z: crete(x) } })
export const ADRESSES = [[48.4, 509.6], [48.5, 511.6], [48.3, 513.5], [46.8, 514.8], [45.1, 513.8], [45.2, 511.9], [45, 510], [45.1, 508], [44.9, 506.1], [43.4, 504.8], [41.8, 505.9], [41.7, 507.8], [41.9, 509.7], [41.7, 511.6], [40.3, 512.9], [38.8, 511.8]].map(([x, z]) => ({ x, z }))

// The wood that already grows there: [x, z, trunk, crown, from, to], heights
// above its own foot. Two of these crowns reach over the pear tree: a camera
// stays under them, or outside, and `degage` tells.
export const BOIS = [
  [57.2, 515.7, 0.46, 9.8, 4.1, 13.5], [70.6, 510, 0.38, 9.6, 3.4, 14.3], [55, 527.2, 0.57, 14.3, 4.6, 20.8], [41.4, 533.4, 0.33, 9.3, 4.7, 14.4],
  [87.3, 507.8, 0.25, 7.1, 3.4, 10.3], [87.1, 529.4, 0.26, 5.4, 2.4, 7.5], [64.3, 551.5, 0.52, 13.2, 4.4, 19.8], [33.6, 540.8, 0.67, 16.9, 4.8, 22.7],
  [38.9, 541, 0.39, 11.1, 5.7, 17.5], [30.6, 535.8, 0.27, 4.2, 0.5, 14.3], [36, 541.4, 0.21, 3.2, 0.3, 10.5], [23.1, 525.4, 0.74, 18.5, 5.5, 26.1],
  [22.2, 523.7, 0.36, 5.5, 0.7, 17.7], [19.5, 540.2, 0.68, 17, 5.4, 25.5], [16, 503.5, 0.5, 10.6, 5.1, 15.8], [17.5, 538.7, 0.4, 8.6, 4, 12.2],
  [57.5, 553.1, 0.32, 8.2, 2.7, 12.3], [88.6, 554.9, 0.48, 12.2, 4.1, 18.3], [59.1, 580.4, 0.62, 15.7, 5.2, 23.6],
].map(([x, z, r, feuille, bas, haut]) => ({ x, z, r, feuille, bas, haut }))
// The ones that stand in the hollow lose their leaves to the wave (fourth phase
// and after, see clairiere.js): the lake is as high as their boughs.
export const NUS = BOIS.filter((a) => [55, 64.3, 57.5, 41.4, 87.1, 88.6, 59.1].includes(a.x))
// The trunk and the old street in one picture (third phase), heights above the
// foot of the pear tree: from the south, under the leaves, over the hats, or
// from the north, high, with the street in front.
export const OEIL_GARDE = { from: { x: 65.4, y: 3.3, z: 518.2 }, to: { x: 62.6, y: 0.7, z: 505 } }
export const OEIL_NORD = { from: { x: 60, y: 9, z: 490 }, to: { x: 62, y: 0.4, z: 507 } }
// Nobody stands inside a trunk: the nearest place beside it.
export function horsTronc(x, z, marge = 0.45) {
  for (const a of BOIS) { const d = hypot(x - a.x, z - a.z) || 0.01, l = a.r + marge; if (d < l) x = a.x + ((x - a.x) * l) / d, z = a.z + ((z - a.z) * l) / d }
  return { x, z }
}
// Does an eye at `de` see `vers`? Points in metres of the map, y as the ground.
// `apres`: once the wave has gone by.
export function degage(t, de, vers, apres = false) {
  for (const a of BOIS) {
    const y = hauteur(t) + cote(t, a.x, a.z)
    for (let i = 0; i <= 60; i++) {
      const k = i / 60, h = mix(de.y, vers.y, k) - y, d = hypot(mix(de.x, vers.x, k) - a.x, mix(de.z, vers.z, k) - a.z)
      if (d < (h < a.bas ? a.r : h < a.haut ? (apres && NUS.includes(a) ? a.r : a.feuille) : 0)) return false
    }
  }
  return true
}

// The same places on paper, for a ground that is flat: the real relief.
let pied = null
const papier = (x, z) => sample(x, z).height - (pied ??= sample(POIRIER.x, POIRIER.z).height)
const plat = new WeakMap()
export const hauteur = (t) => t.sol(POIRIER.x, POIRIER.z)
export function estPlat(t) {
  if (!plat.has(t)) plat.set(t, Math.abs(t.sol(CREUX.x, CREUX.z) - t.sol(TALUS.lampe.x, TALUS.lampe.z)) < 0.01)
  return plat.get(t)
}
export const cote = (t, x, z) => (estPlat(t) ? papier(x, z) : t.sol(x, z) - hauteur(t))
// The tops of the eleven sills, above the foot of the tree.
export const HAUT_SEUIL = 0.17
export const seuilsVus = (t) => SEUILS.map(({ x, z }) => cote(t, x, z) + HAUT_SEUIL)

// ---- Where the water goes, in metres a second (§ 3)
// One smooth field for whoever swims, whatever floats, and the drawing. `niveau`
// is the height of the water, `poussee` 0…1 the river leaning on the chain.
export function courant(x, z, { niveau = 1.2, poussee = 0, lame = 0 } = {}) {
  const { ecart } = deArete(x, z), dx = x - CREUX.x, dz = z - CREUX.z, r = hypot(dx, dz) || 1
  const nord = pale(1.5, -4, ecart), passe = pale(0.2, 0.6, niveau), sud = 1 - nord
  // North: to the east. South: it lets go, slowly.
  let vx = 1.4 * nord, vz = 0.5 * sud
  // Over the ridge, once it is under: a sheet that slides from north to south.
  const dos = exp(-((ecart / 5) ** 2)) * passe * pale(36, 44, x) * pale(92, 84, x), v = mix(0.8, 2.2, poussee)
  vx = mix(vx, -0.21 * v, dos), vz = mix(vz, 0.98 * v, dos)
  // The breach pulls everything through.
  const b = pale(BRECHE.r + 4, BRECHE.r - 5, hypot(x - BRECHE.x, z - BRECHE.z))
  vx = mix(vx, 0.15 * (BRECHE.x - x), b), vz = mix(vz, 3, b)
  // The hollow turns, as the hands of a clock seen from the sky.
  const w = 1.6 * min(1, r / CREUX.r) * pale(23, 17, r), k = pale(23, 17, r)
  vx = mix(vx, (-dz / r) * w - 0.012 * dx, k), vz = mix(vz, (dx / r) * w - 0.012 * dz, k)
  // The sheet behind the wave runs with it, then runs back.
  if (lame > 0.01) { const q = min(1, lame * 1.6); vx = mix(vx, 2.4, q), vz = mix(vz, 3.1, q) }
  return { x: vx, z: vz }
}
