import { DEBOUT, miroir, pose } from '../double.js'

// What the hero and Kaede do with their whole body in the valley. The numbers
// are explained in double.js; hands that hold something get `prend` on top.
// He is the rope: a hand on each side, and everything pulls.
export const ECARTELE = pose(DEBOUT, {
  hanches: [0, 0.13, 0.02, 0.04, 0, 0], torse: [0.1, 0, 0], tete: [-0.1, 0, 0],
  g: [-0.75, 0.46, -0.03, -0.3, -1, 0.3, 0, 0.05, 0.9], d: [0.75, 0.46, -0.03, 0.3, -1, 0.3, 0, 0.05, 0.9],
  pg: [-0.3, 0, -0.02, 0.42, 0], pd: [0.3, 0, 0.02, -0.42, 0],
})
// The same, when a surge leans on him: lower, thrown back, head in the shoulders.
export const ECARTELE_PLIE = pose(ECARTELE, {
  hanches: [0, 0.26, 0.1, -0.08, 0, 0.03], torse: [0.26, 0, -0.04], tete: [-0.34, 0.1, 0.05],
  g: [-0.73, 0.6, -0.1, -0.3, -1, 0.3, 0, 0.05, 1], d: [0.73, 0.58, -0.1, 0.3, -1, 0.3, 0, 0.05, 1],
  pg: [-0.36, 0, -0.2, 0.46, 0], pd: [0.36, 0, -0.08, -0.46, 0], yeux: 0.7,
})
// The open hand that says: wait. He could stand like this all night.
export const ATTENDS = pose(DEBOUT, {
  hanches: [0, 0.035, 0, 0, -0.08, 0], torse: [-0.02, 0.06, 0], tete: [0.04, 0.05, 0],
  d: [0.27, 0.66, -0.36, 0.8, -0.8, 0.1, 3, -0.15, 0],
})
// The other hand is on the handle of the great lamp.
export const LAMPE = pose(DEBOUT, {
  hanches: [0, 0.04, 0, 0, 0.1, 0], torse: [-0.05, -0.06, 0], tete: [0.05, 0, 0],
  g: [-0.2, 0.2, -0.36, -0.8, -0.8, 0.3, -0.2, 0.2, 1],
  pg: [-0.14, 0, -0.1, 0.14, 0], pd: [0.14, 0, 0.09, -0.3, 0],
})
export const LAMPE_ATTENDS = pose(LAMPE, { d: [0.27, 0.66, -0.36, 0.8, -0.8, 0.1, 3, -0.15, 0], torse: [-0.03, 0.05, 0] })
// Kneeling in the middle of the door, the lid of a pot in the right hand.
export const COUVERCLE = pose(DEBOUT, {
  hanches: [0, 0.46, 0.05, -0.04, -0.06, 0], torse: [-0.2, -0.05, 0], tete: [0.12, 0, 0],
  d: [0.36, 0.12, -0.26, 0.9, -0.6, 0.3, 0.3, 0.3, 1], g: [-0.24, -0.02, -0.26, -0.9, -0.5, 0.3, -0.5, 0.4, 0.4],
  pg: [-0.16, 0, -0.27, 0.08, 0], pd: [0.14, 0.075, 0.36, -0.1, -1.15],
})
// Planted: the whole weight goes over the edge.
export const COUVERCLE_PLANTE = pose(COUVERCLE, {
  hanches: [0.09, 0.5, 0.03, -0.06, -0.2, -0.12], torse: [-0.34, -0.22, -0.3], tete: [0.24, 0.12, 0.2],
  d: [0.56, -0.2, -0.16, 0.9, 0.2, 0.4, 0.2, 0.1, 1], g: [-0.34, 0.02, -0.16, -0.9, -0.3, 0.3, -0.5, 0.4, 0.8],
})
// Around the trunk with one arm, the other one towards somebody: `tend(k)`,
// from −1, all to the left, to 1, all to the right.
export const TRONC = pose(DEBOUT, {
  hanches: [0, 0.14, -0.02, -0.05, 0, 0], torse: [-0.12, 0, 0], tete: [0.1, 0, 0],
  g: [-0.2, 0.42, -0.42, -1, -0.4, 0.1, -0.4, 0.3, 0.7], d: [0.2, 0.36, -0.42, 1, -0.4, 0.1, 0.4, 0.3, 0.7],
  pg: [-0.19, 0, -0.1, 0.2, 0], pd: [0.19, 0, 0.12, -0.3, 0],
})
const TEND_D = pose(TRONC, {
  hanches: [0.06, 0.18, 0.02, 0, -0.35, -0.04], torse: [-0.06, -0.5, -0.12], tete: [0.05, -0.55, 0],
  d: [0.72, 0.46, -0.24, 0.3, -1, 0.2, 0.1, 0.0, 0.1], pd: [0.32, 0, 0.1, -0.7, 0],
})
const TEND_G = miroir(TEND_D)
export const tend = (k) => { const q = k < 0 ? TEND_G : TEND_D, m = Math.min(1, Math.abs(k)); return Float32Array.from(TRONC, (v, i) => v + (q[i] - v) * m) }
// Two on one pair of feet. The hero carries, bent, hands under her knees.
export const PORTE_KAEDE = pose(DEBOUT, {
  hanches: [0, 0.12, 0.02, -0.12, 0, 0], torse: [-0.42, 0, 0], tete: [0.36, 0, 0],
  g: [-0.25, 0.06, 0.12, -1, -0.2, 0.3, 0.3, 0.5, 0.9], d: [0.25, 0.06, 0.12, 1, -0.2, 0.3, -0.3, 0.5, 0.9],
  jambes: 0,
})
// Kaede on his back, stiff as a board: she holds the shoulders and nothing else.
// To be placed `DOS` behind him and up.
export const DOS = { h: -0.07, f: -0.28 }
export const SUR_DOS = pose(DEBOUT, {
  hanches: [0, 0, 0, -0.1, 0, 0], torse: [0.06, 0, 0], tete: [0.02, 0, 0],
  g: [-0.18, 0.45, -0.36, -0.8, -0.7, 0, -0.2, 0.3, 0.75], d: [0.18, 0.45, -0.36, 0.8, -0.7, 0, 0.2, 0.3, 0.75],
  pg: [-0.27, 0.42, -0.36, 0.1, 0.2], pd: [0.27, 0.42, -0.36, -0.1, 0.2],
})
// Up to her chest in the river, and counting anyway.
export const SUR_DOS_EAU = pose(SUR_DOS, { torse: [0.14, 0, 0.03], tete: [-0.14, 0.1, 0], yeux: 0.35 })

// ---- The wave, and what comes after it
// Turned right round, one arm for whoever is behind him.
const TEND_A = pose(TRONC, {
  hanches: [-0.05, 0.2, 0.06, 0.04, 0.55, 0.04], torse: [0.02, 0.75, 0.1], tete: [0.02, 0.8, 0],
  g: [-0.6, 0.4, 0.34, -0.6, -0.8, 0.2, -0.2, 0, 0.1], pg: [-0.3, 0, 0.14, 0.8, 0], pd: [0.2, 0, -0.12, -0.05, 0],
})
export const tendArriere = (m) => Float32Array.from(TRONC, (v, i) => v + (TEND_A[i] - v) * Math.min(1, Math.abs(m)))
// Nothing under the feet any more: he is a flag, and the tree is the pole. The
// hips are where the water carries them, a metre above the ground.
export const DRAPEAU = pose(DEBOUT, {
  hanches: [0, -0.02, 0.74, -1.4, 0, 0], torse: [0.16, 0, 0], tete: [0.6, 0, 0],
  g: [-0.13, 0.86, -0.12, -1, 0.1, 0.3, -0.3, 0.2, 1], d: [0.13, 0.86, -0.12, 1, 0.1, 0.3, 0.3, 0.2, 1],
  pg: [-0.13, 0.9, 1.6, 0.05, -1.3], pd: [0.15, 0.84, 1.56, -0.1, -1.4], yeux: 0.6,
})
// Whoever is outside, and would like to be inside: an arm out, on tiptoe.
export const VEUT_MAIN = pose(DEBOUT, {
  hanches: [-0.04, 0.07, -0.1, -0.16, 0.2, 0.05], torse: [-0.16, 0.24, 0.1], tete: [0.12, -0.05, 0],
  g: [-0.34, 0.52, -0.5, -0.4, -0.9, 0.2, 0, -0.1, 0], d: [0.4, 0.3, 0.2, 0.7, -0.3, 0.5, 0, 0.4, 0.1],
  pg: [-0.16, 0, -0.32, 0.1, 0], pd: [0.17, 0.06, 0.26, -0.2, -0.5],
})
export const VEUT_MAIN_D = miroir(VEUT_MAIN)
// At the end of somebody's arm, flat on the water, socks first.
export const EMPORTE = pose(DRAPEAU, {
  hanches: [0, -0.02, 0.8, -1.34, 0.1, 0.12], torse: [0.22, 0.1, 0.1], tete: [0.5, -0.1, 0.1],
  g: [-0.12, 0.9, -0.06, -1, 0.1, 0.3, -0.3, 0.1, 1], d: [0.42, 0.42, -0.2, 0.9, -0.1, 0.3, 0, 0.3, 0],
  pg: [-0.18, 0.95, 1.55, 0.05, -1.2], pd: [0.2, 0.74, 1.62, -0.1, -1.5], yeux: 0.8,
})
export const EMPORTE_D = miroir(EMPORTE)
// Head over heels in a brown sheet of water, then sitting in it.
export const BOULE = pose(DEBOUT, {
  hanches: [0, 0.52, 0.05, -0.5, 0, 0.1], torse: [-0.9, 0, 0], tete: [-0.4, 0, 0],
  g: [-0.16, 0.05, -0.36, -1, 0, 0.2, 0, 0.5, 0.8], d: [0.16, 0.05, -0.36, 1, 0, 0.2, 0, 0.5, 0.8],
  pg: [-0.1, 0.2, -0.3, 0.1, 0.2], pd: [0.1, 0.24, -0.24, -0.1, 0.2], yeux: 1,
})
export const ASSIS_EAU = pose(DEBOUT, {
  hanches: [0, 0.74, 0.18, 0.26, 0, 0], torse: [-0.3, 0.06, 0], tete: [-0.04, 0, 0.03],
  g: [-0.34, -0.14, 0.24, -0.8, 0.1, 0.6, 0, 0.9, 0], d: [0.34, -0.14, 0.22, 0.8, 0.1, 0.6, 0, 0.9, 0],
  pg: [-0.17, 0.02, -0.62, 0.3, 0.4], pd: [0.2, 0.02, -0.56, -0.35, 0.4],
})

// ---- On a door, on a barrel, and between the two
export const EQUILIBRE = pose(DEBOUT, {
  hanches: [0, 0.15, 0.02, -0.06, 0.3, 0], torse: [-0.12, -0.2, 0], tete: [0.1, -0.1, 0],
  g: [-0.56, 0.28, -0.06, -0.6, -0.8, 0.2, 0, -0.1, 0], d: [0.56, 0.24, -0.14, 0.6, -0.8, 0.2, 0, -0.1, 0],
  pg: [-0.19, 0, -0.2, 0.4, 0], pd: [0.21, 0, 0.19, -0.5, 0],
})
export const ELAN = pose(EQUILIBRE, {
  hanches: [0, 0.36, 0.04, -0.35, 0.05, 0], torse: [-0.42, 0, 0], tete: [0.42, 0, 0],
  g: [-0.36, -0.02, 0.42, -0.8, 0.2, 0.3, 0, 0.1, 0.4], d: [0.36, -0.02, 0.42, 0.8, 0.2, 0.3, 0, 0.1, 0.4],
})
export const EN_VOL = pose(DEBOUT, {
  hanches: [0, -0.02, -0.04, -0.3, 0, 0], torse: [-0.2, 0, 0], tete: [0.3, 0, 0],
  g: [-0.5, 0.62, -0.26, -0.7, -0.5, 0.2, 0, -0.2, 0], d: [0.52, 0.5, -0.34, 0.7, -0.5, 0.2, 0, -0.2, 0],
  pg: [-0.13, 0.34, -0.34, 0.05, 0.2], pd: [0.14, 0.24, 0.5, -0.1, -1],
})
export const RETOMBE = pose(EQUILIBRE, {
  hanches: [0, 0.4, 0.05, -0.24, 0.1, 0], torse: [-0.4, 0, 0], tete: [0.34, 0, 0],
  g: [-0.62, 0.1, -0.24, -0.7, -0.5, 0.2, 0, 0.1, 0], d: [0.6, 0.16, -0.2, 0.7, -0.5, 0.2, 0, 0.1, 0],
})
// He raises a hand, not very high: they have both of theirs busy.
export const AU_REVOIR = pose(DEBOUT, { torse: [-0.02, 0.1, 0], tete: [0.05, 0, 0], d: [0.34, 0.62, -0.2, 0.7, -0.8, 0.2, 0.2, -0.2, 0] })

// ---- Kaede in the fork, with a whole lake to keep an eye on
export const PERCHEE = pose(DEBOUT, {
  hanches: [0, 0.03, 0, -0.03, 0.05, 0], torse: [-0.1, -0.04, 0], tete: [-0.1, 0, 0],
  g: [-0.36, 0.5, -0.12, -0.8, -0.6, 0.2, 0, 0.2, 0.9], d: [0.24, -0.04, -0.12, 0.6, -0.3, 0.6, 0, 0.12, 0.3], pg: [-0.13, 0, -0.04, 0.14, 0], pd: [0.13, 0, 0.03, -0.2, 0],
})
// « En bas. » One finger, and it does not point at the mountain.
export const EN_BAS = pose(PERCHEE, { torse: [-0.3, -0.05, 0], tete: [-0.28, 0, 0], d: [0.2, 0.02, -0.56, 0.9, -0.2, 0.2, 0, -0.1, 0.2] })
export const APPELLE = pose(PERCHEE, { hanches: [0, 0.05, -0.05, -0.1, 0.05, 0], torse: [-0.2, 0, 0], tete: [0.12, 0, 0], d: [0.1, 0.62, -0.24, 0.9, -0.7, 0.2, -0.5, 0.2, 0.1], yeux: 0.15 })
// « De l'autre côté ! »: the whole arm, as one waves away a goat.
export const CHASSE = pose(APPELLE, { torse: [-0.2, 0.3, 0.05], d: [0.62, 0.66, -0.3, 0.6, -0.8, 0.2, 0.4, -0.2, 0] })

// ---- Oren and the lady, whatever is under their feet
// The oar above her shoulder, and what he holds dearest against his belly.
export const LEVEE = pose(DEBOUT, { hanches: [0.02, 0.09, 0.02, 0.05, -0.2, 0], torse: [0.02, -0.28, 0.03], tete: [-0.12, 0.36, 0], g: [0.02, 0.6, -0.27, -0.9, -0.4, -0.2, 0, 0.1, 1], d: [0.25, 0.86, -0.06, 0.9, -0.1, 0.3, 0, 0.1, 1], pg: [-0.17, 0, -0.2, 0.15, 0], pd: [0.18, 0, 0.18, -0.4, 0] })
export const SERRE = pose(DEBOUT, { hanches: [0, 0.17, 0.05, -0.16, 0.12, 0], torse: [-0.34, 0.1, 0], tete: [0.06, 0.2, 0.2], g: [-0.13, 0.27, -0.42, -1, -0.2, 0.2, -0.9, 0.5, 0.2], d: [0.15, 0.2, -0.42, 1, -0.3, 0.2, 0.9, 0.5, 0.2], pg: [-0.12, 0, -0.1, -0.1, 0], pd: [0.13, 0, 0.08, -0.35, 0], yeux: 0.75 })
