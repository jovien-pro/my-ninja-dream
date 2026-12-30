import { pose, DEBOUT } from '../double.js'

// Everything one does on the ground, for those who are held by the bones. The crowd
// has the same ones in `armee/gestes.js`: `assis.mange`, `assis.rit`, `assis.ouvert`.
export const HERBE = pose(DEBOUT, { hanches: [0, 0.75, 0.16, 0.1, 0, 0], torse: [-0.24, 0, 0], tete: [0.02, 0, 0], g: [-0.2, 0.12, -0.38, -1, -0.3, 0.3, 0, 0.4, 0.4], d: [0.2, 0.12, -0.38, 1, -0.3, 0.3, 0, 0.4, 0.4], pg: [-0.16, 0, -0.42, 0.25, 0.05], pd: [0.16, 0, -0.46, -0.3, 0.05] })
// A bowl in the left hand. The right one goes from the bowl to the mouth.
export const BOL = pose(HERBE, { torse: [-0.18, 0, 0], g: [-0.08, 0.3, -0.26, -1, -0.5, 0.2, -0.9, 0.3, 0.7], d: [0.1, 0.32, -0.28, 1, -0.5, 0.2, 0, 0.2, 0.8] })
export const MANGE = pose(BOL, { torse: [-0.26, 0, 0], tete: [-0.1, 0, 0], g: [-0.06, 0.38, -0.24, -1, -0.4, 0.2, -0.9, 0.3, 0.7], d: [0.05, 0.53, -0.2, 1, -0.1, 0.2, 0, 0.3, 0.8] })
// Hands behind, face to the sky.
export const CIEL = pose(HERBE, { hanches: [0, 0.75, 0.12, 0.3, 0, 0], torse: [0.02, 0, 0], tete: [0.42, 0.08, 0], g: [-0.32, -0.02, 0.22, -0.6, 0.2, 0.9, 0, -0.9, 0], d: [0.32, -0.02, 0.22, 0.6, 0.2, 0.9, 0, -0.9, 0], pg: [-0.17, 0, -0.5, 0.25, 0.1], pd: [0.15, 0, -0.36, -0.2, 0] })
export const ECRIT = pose(HERBE, { torse: [-0.34, 0.06, 0], tete: [-0.24, 0, 0], g: [-0.06, 0.2, -0.34, -1, -0.4, 0.3, -1.2, 0.2, 0.3], d: [0.07, 0.27, -0.33, 1, -0.4, 0.3, 0, 0.4, 0.9] })
// Two fists on the knees, back very straight, looking for somebody at ground level.
export const DROIT = pose(HERBE, { hanches: [0, 0.75, 0.12, 0.02, 0, 0], torse: [-0.02, 0, 0], tete: [-0.12, 0.2, 0], g: [-0.24, 0.16, -0.3, -1, 0, 0.4, 0, 0.2, 1], d: [0.24, 0.16, -0.3, 1, 0, 0.4, 0, 0.2, 1] })
export const DOIGT = pose(HERBE, { torse: [-0.12, 0, 0], tete: [0.06, 0, 0], d: [0.2, 0.58, -0.3, 1, -0.6, 0.1, 0, 0.1, 0.8] })
export const SERT = (k) => pose(HERBE, { torse: [-0.4 - 0.06 * k, -0.2 + 0.3 * k, 0], tete: [-0.14, 0, 0], d: [0.14 + 0.2 * k, 0.24 + 0.12 * k, -0.52, 1, -0.3, 0.3, 0, 0.3, 0.95], g: [-0.22, 0.14, -0.4, -1, -0.3, 0.3, 0, 0.3, 0.4] })
// Asleep on one side, knees up. Somebody has put a blanket on.
export const DORT = pose(HERBE, { hanches: [0, 0.78, 0.05, 0.05, 0, 1.36], torse: [-0.3, 0.05, 0.08], tete: [-0.2, 0.1, 0.12], g: [-0.06, 0.2, -0.36, -0.8, -0.3, 0.3, 0, 0.6, 0.4], d: [0.08, 0.16, -0.34, 0.8, -0.3, 0.3, 0, 0.6, 0.4], pg: [-0.3, 0, -0.36, 0.2, 0], pd: [-0.16, 0.05, -0.42, 0.2, 0], yeux: 1 })
// A roll of cloth, wound without looking.
export const ENROULE = (k) => pose(HERBE, { torse: [-0.3, 0, 0.02 * k], tete: [-0.12, 0.1, 0], g: [-0.09, 0.26, -0.34 + 0.02 * k, -1, -0.4, 0.3, 0, 0.2, 0.9], d: [0.08 + 0.03 * k, 0.26 + 0.045 * k, -0.34, 1, -0.4, 0.3, 0, 0.2, 0.9] })
