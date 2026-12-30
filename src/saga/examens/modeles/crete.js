import { gens } from '../../cast/gens.js'
import { tailor } from '../../cast/fabrique.js'

// The people from the other side of the pass, met on the last morning of the
// exam. Tomoe and Ryôta come back in the story: they keep the body they have
// there. The four others are cut here. A brick scarf is the other side; the one
// indigo scarf is from home, and he has the same name as somebody else.
const BRIQUE = 0xa5482c, INDIGO = 0x3a4a78
const de = (id, spec) => [id, tailor({ id, motif: null, glasses: false, freckles: false, stubble: false, ...spec })]

export const crete = {
  'coeur.tomoe': gens['coeur.tomoe'].person,
  'coeur.ryota': gens['coeur.ryota'].person,
  ...Object.fromEntries([
    // He laughs first and thinks of the reason afterwards.
    de('examen.shinta', {
      sex: 'h', age: 19, bulk: 'mince', trade: 'voyageur', tones: { main: 0xc9a24a, band: 0x6a3a2c, under: 0xf4e8cc, sash: BRIQUE, legs: 0x4a4038 }, skin: 3, eyes: 'ambre', hair: { cut: 'epis', fringe: 'epis', color: 0x57294a, beard: null, seed: 12, wild: 1 },
      wear: { sleeve: 'longue', legs: 'bouffant', extras: ['écharpe', 'pieces', 'poignets'] }, tall: 1.03,
      face: { width: 0.985, jaw: 1.02, eye: { up: 12.6, tilt: 5.4 }, brow: { arch: 7.4, tilt: -1.6, thick: 4.6 }, nose: { out: 13.4 }, mouth: { w: 21, curl: 5.4 } },
    }),
    // He has not said a word since the morning. He writes very well.
    de('examen.ginji', {
      sex: 'h', age: 24, bulk: 'sportif', trade: 'voyageur', tones: { main: 0x54605a, band: 0x2b3030, under: 0xe2d8bf, sash: BRIQUE, legs: 0x38363a }, skin: 0, eyes: 'gris', hair: { cut: 'ras', fringe: 'aucune', color: 0x1f2026, beard: null, seed: 4 }, stubble: true,
      wear: { sleeve: 'longue', extras: ['écharpe', 'manteau'] }, tall: 1.07,
      face: { width: 1.0, jaw: 1.14, cheek: 1.2, eye: { up: 9.4, tilt: 1.2, w: 34 }, brow: { arch: 2.2, tilt: 3.4, thick: 7 }, nose: { out: 14.5, bridge: 1.6 }, mouth: { w: 15, curl: 0.4 } }, look: { lashes: 0.5 },
    }),
    // Kenta, from the other side. All arms and legs, and a cap his mother likes.
    de('examen.kenta', {
      sex: 'h', age: 15, bulk: 'mince', trade: 'candidat', hat: 'calot', tones: { main: 0x7d8f5a, band: 0x8a4a34, under: 0xf3e6c8, sash: BRIQUE, legs: 0x5a4c40 }, skin: 1, eyes: 'vert', freckles: true, hair: { cut: 'court', fringe: 'rideau', color: 0xc08a4a, beard: null, seed: 21 },
      wear: { sleeve: 'longue', legs: 'court', extras: ['écharpe', 'chaussettes', 'pieces'] }, tall: 1.1,
      face: { width: 0.97, jaw: 0.98, length: 0.94, eye: { up: 15, tilt: 1.6 }, brow: { arch: 6, tilt: -3.4, thick: 3.8 }, mouth: { w: 15, curl: 1.8 } },
    }),
    // Kenta, from home. The street has six of them, he is the third.
    de('examen.kenta2', {
      sex: 'h', age: 15, bulk: 'rond', trade: 'candidat', tones: { main: 0xe2ddd0, band: INDIGO, under: 0xf7efdc, sash: INDIGO, legs: 0x3c4258 }, skin: 2, eyes: 'brun', glasses: true, hair: { cut: 'boucles', fringe: 'aucune', color: 0x24222c, beard: null, seed: 9 },
      wear: { sleeve: 'longue', extras: ['écharpe', 'sacoche'] }, tall: 0.94,
      face: { width: 1.05, cheek: 5.4, jaw: 1.06, eye: { up: 14.4, tilt: 0.6 }, brow: { arch: 6.6, tilt: -1.8, thick: 4.6 }, nose: { wide: 1.2, out: 9.5 }, mouth: { w: 17, curl: 3.6 } },
    }),
  ]),
}
