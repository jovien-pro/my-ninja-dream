import { DEBOUT, miroir, pose } from '../double.js'

// Everything two bodies do in this war. Numbers are explained in double.js.
// « Garde » is seen from behind most of the night: it lives by its shoulders.
export const GARDE = pose(DEBOUT, {
  hanches: [0, 0.125, -0.02, -0.05, -0.16, 0], torse: [-0.13, 0.05, 0], tete: [0.12, 0.1, 0],
  d: [0.2, 0.2, -0.37, 0.75, -1, 0.35, 0.15, -0.62, 1], g: [-0.21, 0.27, -0.35, -0.8, -1, 0.3, -0.5, 0.18, 0.55],
  pg: [-0.17, 0, -0.17, 0.12, 0], pd: [0.19, 0, 0.15, -0.5, 0],
})
// The same at rest between two blows, shoulder blades touching.
export const ADOSSE = pose(GARDE, {
  hanches: [0, 0.075, 0.03, 0.03, -0.1, 0], torse: [-0.03, 0.04, 0], tete: [0.05, 0.06, 0],
  d: [0.23, 0.08, -0.3, 0.7, -1, 0.4, 0.15, -0.5, 1], g: [-0.24, 0.12, -0.27, -0.8, -1, 0.35, -0.4, 0.16, 0.4],
  pg: [-0.15, 0, -0.1, 0.14, 0], pd: [0.17, 0, 0.09, -0.42, 0],
})
// Three ways to meet a blow: it comes from above, from the left, from the right.
export const PARE = pose(GARDE, {
  hanches: [0, 0.21, 0.02, 0.05, -0.1, 0], torse: [0.1, 0.02, 0], tete: [0.12, 0, 0],
  d: [0.24, 0.7, -0.34, 1, -0.4, 0.2, 1.5, -1.0, 1], g: [-0.2, 0.7, -0.3, -1, -0.5, 0.1, -1.1, 0.35, 0.3],
  pg: [-0.2, 0, -0.2, 0.15, 0], pd: [0.21, 0, 0.2, -0.55, 0],
})
export const PARE_G = pose(GARDE, {
  hanches: [-0.03, 0.17, 0, 0, 0.2, 0.03], torse: [-0.08, 0.5, 0.05], tete: [0.05, 0.2, 0],
  d: [-0.13, 0.36, -0.4, 0.5, -1, 0.1, 0.5, 0.12, 1], g: [-0.3, 0.44, -0.2, -1, -0.7, 0.4, -0.6, 0.4, 0.4],
  pg: [-0.25, 0, -0.14, 0.4, 0], pd: [0.17, 0, 0.14, -0.3, 0],
})
export const PARE_D = pose(GARDE, {
  hanches: [0.03, 0.17, 0, 0, -0.32, -0.03], torse: [-0.08, -0.42, -0.05], tete: [0.05, -0.25, 0],
  d: [0.38, 0.4, -0.33, 0.9, -1, 0.2, -0.3, 0.1, 1], g: [0.02, 0.3, -0.38, -0.7, -1, 0.2, -0.3, 0.3, 0.6],
  pg: [-0.15, 0, -0.12, -0.05, 0], pd: [0.27, 0, 0.1, -0.7, 0],
})
// The answer: hip, shoulder, arm, in that order, and the back foot follows.
export const ARME = pose(GARDE, {
  hanches: [0.02, 0.17, 0.05, -0.02, -0.5, 0], torse: [-0.1, -0.5, 0], tete: [0.08, 0.75, 0],
  d: [0.42, 0.42, 0.02, 1, -0.6, 0.7, 0.2, -0.3, 1], g: [-0.12, 0.35, -0.42, -0.7, -1, 0.1, -0.4, 0.2, 0.3],
})
export const RIPOSTE = pose(GARDE, {
  hanches: [-0.03, 0.2, -0.17, -0.12, 0.34, 0], torse: [-0.17, 0.62, 0.04], tete: [0.12, -0.55, 0],
  d: [-0.09, 0.33, -0.55, 0.7, -0.9, 0.2, 0.9, -0.5, 1], g: [-0.33, 0.2, 0.05, -1, -0.5, 0.6, -0.3, 0.2, 0.8],
  pg: [-0.17, 0, -0.42, 0.08, 0], pd: [0.18, 0, 0.24, -0.6, 0],
})
// A nudge with the shoulder, backwards, to the one behind.
export const EPAULE = pose(GARDE, {
  hanches: [0.02, 0.09, 0.12, 0.1, 0.2, 0.05], torse: [0.13, 0.34, 0.08], tete: [0.02, 0.35, 0.1],
  g: [-0.28, 0.18, -0.18, -1, -0.8, 0.4, -0.4, 0.2, 0.7],
})
// Takeru's right side going: the point falls, the foot opens, the head follows.
export const TROU = pose(GARDE, {
  hanches: [-0.03, 0.15, 0.02, -0.03, 0.18, 0.05], torse: [-0.2, 0.16, 0.11], tete: [-0.13, 0.1, -0.09],
  d: [0.33, -0.02, -0.2, 0.7, -0.7, 0.6, 0.1, -0.95, 0.8], g: [-0.17, 0.22, -0.33, -0.8, -1, 0.3, -0.5, 0.15, 0.5],
  pd: [0.25, 0, 0.17, -1.1, 0],
})
// Hit: the breath goes out before the knee goes down.
export const ENCAISSE = pose(GARDE, {
  hanches: [-0.05, 0.2, 0.1, 0.05, 0.3, 0.1], torse: [-0.46, 0.2, 0.16], tete: [-0.2, 0.1, 0.1],
  d: [0.13, 0.06, -0.24, 0.6, -1, 0.4, 0.4, -0.5, 1], g: [0.02, 0.1, -0.22, -0.8, -1, 0.3, -0.8, 0.5, 0.8],
})
export const GENOU = pose(GARDE, {
  hanches: [0.01, 0.44, 0.04, -0.06, -0.12, 0], torse: [-0.42, -0.05, 0.04], tete: [-0.16, 0, 0.06],
  d: [0.22, 0.14, -0.45, 0.9, -0.5, 0.4, 0.4, 0.55, 1], g: [-0.15, 0.02, -0.33, -0.9, -0.7, 0.4, -0.9, 0.5, 0.35],
  pg: [-0.15, 0, -0.27, 0.05, 0], pd: [0.13, 0.075, 0.37, -0.1, -1.15],
})
// Sitting on the ground, or on the water, back against back.
export const ASSIS = pose(DEBOUT, {
  hanches: [0, 0.8, 0.02, 0.12, 0, 0], torse: [-0.05, 0, 0], tete: [0.12, 0, 0.05],
  d: [0.2, 0.24, -0.44, 0.8, -0.6, 0.3, 0.2, 0.9, 0.2], g: [-0.2, 0.2, -0.4, -0.8, -0.6, 0.3, -0.2, 0.9, 0.2],
  pg: [-0.17, 0, -0.55, 0.2, 0], pd: [0.16, 0, -0.63, -0.14, 0],
})
// Asleep on his feet, all his weight on somebody else.
export const DORT = pose(DEBOUT, {
  hanches: [0.02, 0.07, 0.05, 0.07, -0.05, 0.03], torse: [0.05, -0.05, 0.05], tete: [0.3, -0.12, 0.38],
  d: [0.25, -0.11, -0.05, 0.4, -0.3, 0.9, 0.1, 0.1, 0.12], g: [-0.24, -0.11, -0.05, -0.4, -0.3, 0.9, -0.1, 0.1, 0.12],
  pg: [-0.14, 0, -0.11, 0.18, 0], pd: [0.13, 0, -0.06, -0.24, 0], yeux: 1,
})
export const RETIENT = pose(DEBOUT, {
  hanches: [0, 0.09, 0.045, 0.02, 0, 0], torse: [-0.03, 0, 0], tete: [0.02, 0, 0],
  d: [0.29, 0.0, 0.06, 0.8, -0.4, 0.4, 0.4, 0.25, 0.2], g: [-0.29, 0.0, 0.06, -0.8, -0.4, 0.4, -0.4, 0.25, 0.2],
  pg: [-0.17, 0, -0.16, 0.12, 0], pd: [0.17, 0, -0.06, -0.2, 0],
})
// The rope over the shoulder, against the current.
export const HALE = pose(DEBOUT, {
  hanches: [0, 0.16, -0.12, -0.2, -0.12, 0], torse: [-0.5, -0.1, 0], tete: [0.42, 0, 0],
  d: [0.13, 0.37, -0.19, 0.9, -1, 0, 0.4, 0.5, 1], g: [0.03, 0.27, -0.27, -0.9, -1, 0, -0.4, 0.5, 1],
  pg: [-0.12, 0, -0.34, 0.05, 0], pd: [0.13, 0, 0.34, -0.12, -0.25],
})
// Down to the water, both arms out: somebody is at the end of them.
export const TIRE = pose(DEBOUT, {
  hanches: [0, 0.4, 0.1, -0.35, 0, 0], torse: [-0.62, 0, 0], tete: [0.45, 0, 0],
  d: [0.13, 0.2, -0.52, 0.8, -0.4, 0.4, 0.3, 0.1, 0.9], g: [-0.13, 0.18, -0.52, -0.8, -0.4, 0.4, -0.3, 0.1, 0.9],
  pg: [-0.2, 0, -0.3, 0.2, 0], pd: [0.18, 0.05, 0.24, -0.25, -0.8],
})
export const HISSE = pose(TIRE, {
  hanches: [0, 0.24, 0.16, 0.06, 0, 0], torse: [-0.24, 0, 0], tete: [0.12, 0, 0],
  d: [0.15, 0.16, -0.33, 0.9, -0.6, 0.4, 0.3, 0.2, 1], g: [-0.15, 0.14, -0.33, -0.9, -0.6, 0.4, -0.3, 0.2, 1],
})
// Somebody on the back, held under the knees.
export const PORTE = pose(DEBOUT, {
  hanches: [0, 0.12, -0.04, -0.22, 0, 0], torse: [-0.3, 0, 0], tete: [0.36, 0, 0],
  d: [0.27, -0.02, 0.02, 0.7, -0.2, 0.8, 0.5, 0.75, 0.8], g: [-0.27, -0.02, 0.02, -0.7, -0.2, 0.8, -0.5, 0.75, 0.8], jambes: 0,
})
// Running with both hands over the ears, without knowing why.
export const OREILLES = pose(DEBOUT, {
  torse: [-0.18, 0, 0], tete: [-0.05, 0, 0],
  d: [0.145, 0.74, -0.01, 1, 0.15, -0.25, 0.5, 0.35, 0], g: [-0.145, 0.74, -0.01, -1, 0.15, -0.25, -0.5, 0.35, 0], jambes: 0,
})
// On both knees, a head on the forearm. Nothing else exists.
export const TETE = pose(DEBOUT, {
  hanches: [0, 0.57, 0.16, -0.12, 0.05, 0], torse: [-0.44, 0.08, 0], tete: [-0.3, 0.12, 0.05],
  g: [-0.02, 0.06, -0.4, -1, -0.7, 0.1, -1.2, 0.35, 0.2], d: [0.15, 0.2, -0.4, 0.9, -0.8, 0.2, 0.5, 0.45, 0.15],
  pg: [-0.12, 0.06, 0.4, -0.05, -1.25], pd: [0.12, 0.06, 0.42, 0.05, -1.25],
})
// The table, on the head like the boys of the restaurant.
export const TABLE = pose(DEBOUT, {
  torse: [0.02, 0, 0], tete: [-0.04, 0, 0],
  d: [0.36, 0.83, -0.05, 1, -0.5, -0.1, 1.2, -0.6, 0.35], g: [-0.36, 0.83, -0.05, -1, -0.5, -0.1, -1.2, -0.6, 0.35], jambes: 0,
})
// Setting something down on the water, then taking the hands away slowly.
export const DEPOSE = pose(DEBOUT, {
  hanches: [0, 0.46, 0.06, -0.3, 0, 0], torse: [-0.52, 0, 0], tete: [0.3, 0, 0],
  d: [0.12, 0.16, -0.5, 0.9, -0.5, 0.3, 0.6, 0.3, 0.15], g: [-0.12, 0.16, -0.5, -0.9, -0.5, 0.3, -0.6, 0.3, 0.15],
  pg: [-0.15, 0, -0.27, 0.1, 0], pd: [0.14, 0.075, 0.27, -0.1, -1],
})
export const SOUFFLE = pose(DEPOSE, { torse: [-0.72, 0, 0], tete: [0.14, 0, 0], d: [0.2, 0.03, -0.3, 0.9, -0.5, 0.3, 0.6, 0.3, 0.2], g: [-0.2, 0.03, -0.3, -0.9, -0.5, 0.3, -0.6, 0.3, 0.2] })
// The duck whistle, in both hands, as one hides a cigarette from the wind.
export const SIFFLET = pose(DEBOUT, {
  hanches: [0, 0.05, 0, 0.02, 0, 0], torse: [0.04, 0, 0], tete: [0.05, 0, 0],
  d: [0.035, 0.625, -0.185, 0.9, -1, -0.2, 0.7, 0.45, 0.55], g: [-0.045, 0.605, -0.2, -0.9, -1, -0.2, -0.9, 0.5, 0.35],
})
// Skipping stones: the arm goes back low, the wrist gives everything at the end.
export const VISE = pose(DEBOUT, {
  hanches: [0, 0.09, 0, -0.02, -0.55, 0], torse: [-0.06, -0.12, 0], tete: [0.04, 0.62, 0],
  d: [0.25, 0.03, -0.18, 0.8, -0.8, 0.6, 0.4, 0.2, 0.7], g: [-0.19, 0.16, -0.32, -0.8, -1, 0.3, -0.4, 0.2, 0.3],
  pg: [-0.13, 0, -0.2, -0.1, 0], pd: [0.12, 0, 0.2, -1.0, 0],
})
export const BANDE = pose(VISE, {
  hanches: [0.04, 0.2, 0.08, -0.06, -0.75, -0.06], torse: [-0.16, -0.62, -0.1], tete: [0.05, 1.05, 0.06],
  d: [0.47, 0.28, 0.24, 0.8, -0.5, 0.8, 0.9, -0.35, 0.8], g: [-0.2, 0.34, -0.42, -0.8, -1, 0.1, -0.5, 0.1, 0.2],
  pg: [-0.13, 0, -0.34, -0.05, 0], pd: [0.13, 0, 0.27, -1.2, 0],
})
export const LANCE = pose(VISE, {
  hanches: [-0.03, 0.24, -0.18, -0.12, 0.25, 0.05], torse: [-0.24, 0.62, 0.08], tete: [0.16, -0.5, 0],
  d: [0.02, 0.12, -0.56, 0.8, -0.3, 0.2, 1.4, -0.4, 0.05], g: [-0.4, 0.24, 0.1, -1, -0.4, 0.7, -0.3, 0.2, 0.3],
  pg: [-0.13, 0, -0.4, 0.02, 0], pd: [0.14, 0.05, 0.36, -0.7, -0.7],
})
export const SUIT = pose(VISE, { hanches: [0, 0.12, -0.08, -0.05, 0.1, 0], torse: [-0.1, 0.2, 0], tete: [0.12, -0.2, 0.07], d: [-0.12, 0.3, -0.42, 0.7, -0.8, 0.3, 1.2, 0, 0.1] })
// Two hands, one iron pot, and no time to think about it.
export const MARMITE = pose(BANDE, { d: [0.36, 0.2, 0.2, 0.9, -0.6, 0.7, 0.6, 0.4, 0.95], g: [0.12, 0.13, 0.14, -0.6, -1, 0.2, -0.5, 0.4, 0.95] })
export const MARMITE_PART = pose(LANCE, { d: [0.05, 0.42, -0.54, 0.9, -0.4, 0.2, 0.9, -0.2, 0.05], g: [-0.2, 0.4, -0.5, -0.9, -0.4, 0.2, -0.9, -0.2, 0.05] })
export const TOUSSE = pose(RETIENT, { torse: [-0.3, 0, 0], tete: [-0.12, 0, 0], d: [0.05, 0.6, -0.17, 0.9, -1, 0, 0.6, 0.6, 0.9] })
export { miroir }
