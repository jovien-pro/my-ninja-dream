import { Batch, V, PI, tint, METAL, CLOTH, WOOD } from '../../../geo.js'
import { tailor } from '../../cast/fabrique.js'

// The eight children Yorie lends for one evening. They come from the valley the
// river took. In order of the count: a number, a note, a colour, a silhouette one
// knows from the back and from far away.
const N = 'examen.'
// The workshop draws a child as a small slim person. These are read from thirty
// metres away, at dusk: a bigger head on a shorter body says five years old.
const de = (id, { petit = 0.87, tete = 1.36, ...spec }) => {
  const p = tailor({ id: N + id, motif: null, glasses: false, freckles: false, ...spec })
  return [N + id, Object.assign(p, { head: p.head * tete, scale: p.scale * petit })]
}
export const ordre = ['azu', 'daigo', 'toki', 'kobo', 'piro', 'moko', 'yatsu', 'koma'].map((id) => N + id)
export const numeros = ['Un', 'Deux', 'Trois', 'Quatre', 'Cinq', 'Six', 'Sept', 'Huit']
// The tune of the count, in hertz: it climbs, turns back, and stops one step
// before home. The ninth note is home.
export const air = [392, 440, 494, 587.3, 494, 440, 523.3, 370], neuvieme = 196
export const couleurs = [0xb8433f, 0x3f6f9e, 0xe0b23c, 0xcf7a35, 0x5fa056, 0xd9d2c4, 0x7d5aa6, 0xe58aa0]

export const enfants = Object.fromEntries([
  // One. The big sister. She has slept with one hand on somebody for a week.
  de('azu', {
    petit: 0.93, tete: 1.24, sex: 'f', age: 11, bulk: 'mince', trade: 'enfant', tones: { main: 0xb8433f, band: 0x4a1f2a, under: 0xf6e8d2, sash: 0x2f4263, legs: 0x3a2c40 }, skin: 1, eyes: 'brun', hair: { cut: 'natte', fringe: 'droite', color: 0x241d2a, seed: 7 },
    wear: { sleeve: 'longue', legs: 'droit', extras: ['châle', 'retroussées'] }, tall: 1.06,
    face: { width: 0.98, eye: { up: 14.5, tilt: 3 }, brow: { arch: 5, tilt: 2.6, thick: 3.8 }, mouth: { w: 14, curl: 1 } },
  }),
  // Two. Not afraid. He just does not feel like it. The saucepan stays on.
  de('daigo', {
    sex: 'h', age: 9, bulk: 'rond', trade: 'enfant', tones: { main: 0x3f6f9e, band: 0x1f3550, under: 0xf2ead6, sash: 0xd98a3a, legs: 0x4a4038 }, skin: 2, eyes: 'brun', hair: { cut: 'ras', fringe: 'aucune', color: 0x2a2024, seed: 3 },
    wear: { sleeve: 'courte', extras: ['harnais', 'poignets'] }, tall: 1.06,
    face: { width: 1.05, cheek: 5.6, brow: { arch: 3, tilt: 4.4, thick: 6 }, mouth: { w: 19, curl: 2 } },
  }),
  // Three. Counts drops, steps, teeth. It keeps the rest quiet.
  de('toki', {
    sex: 'f', age: 8, bulk: 'mince', trade: 'enfant', tones: { main: 0xe0b23c, band: 0x7a4a1c, under: 0xfff6de, sash: 0x3f7f86, legs: 0x4b3a30 }, skin: 0, eyes: 'vert', glasses: true, hair: { cut: 'macarons', fringe: 'droite', color: 0x6a4028, seed: 11 },
    wear: { sleeve: 'mi', extras: ['sacoche'] }, face: { width: 0.99, eye: { up: 17, tilt: 1 }, brow: { arch: 7, tilt: -2.4, thick: 3 }, mouth: { w: 12, curl: 2 } },
  }),
  // Four. Pockets. He has never said no to a biscuit.
  de('kobo', {
    sex: 'h', age: 7, bulk: 'rond', trade: 'enfant', hat: 'calot', tones: { main: 0xcf7a35, band: 0x5a3421, under: 0xf9eed8, sash: 0x5f8070, legs: 0x4a5a44 }, skin: 3, eyes: 'ambre', hair: { cut: 'court', fringe: 'rideau', color: 0x3a2418, seed: 5 },
    wear: { sleeve: 'longue', legs: 'bouffant', extras: ['bourse', 'tablier'] }, face: { width: 1.07, cheek: 7, eye: { up: 14 }, mouth: { w: 18, curl: 5 } },
  }),
  // Five. Has never finished a line, a soup or a sentence.
  de('piro', {
    sex: 'h', age: 7, bulk: 'mince', trade: 'enfant', hat: 'bandeau', freckles: true, tones: { main: 0x5fa056, band: 0x2b4a2b, under: 0xf3ebd2, sash: 0xd8402c, legs: 0x3e3b30 }, skin: 0, eyes: 'vert', hair: { cut: 'epis', fringe: 'epis', color: 0xc2542a, seed: 14, wild: 1 },
    wear: { sleeve: 'aucune', extras: ['pieces'] }, tall: 1.03, face: { width: 0.97, eye: { up: 15.6, tilt: 4 }, brow: { arch: 8, tilt: -2, thick: 4 }, mouth: { w: 20, curl: 5 } },
  }),
  // Six. She has not spoken since the river. She claps.
  de('moko', {
    sex: 'f', age: 7, bulk: 'frêle', trade: 'enfant', tones: { main: 0xd9d2c4, band: 0x5f6f7a, under: 0xffffff, sash: 0x8a9aa6, legs: 0x5a6470 }, skin: 0, eyes: 'gris', hair: { cut: 'carre', fringe: 'droite', color: 0x3a3d4a, seed: 9 },
    wear: { top: 'robe', sleeve: 'large', legs: 'nu', extras: ['noeud'] }, face: { width: 0.97, eye: { up: 17.5, tilt: -0.6 }, brow: { arch: 6.4, tilt: -4, thick: 2.8 }, mouth: { w: 10.5, curl: 0.2 } },
  }),
  // Seven. His name means eight. He has explained it to everybody.
  de('yatsu', {
    sex: 'h', age: 8, bulk: 'normal', trade: 'enfant', tones: { main: 0x7d5aa6, band: 0x2f2747, under: 0xf4e8ea, sash: 0xdcaa4e, legs: 0x302d48 }, skin: 4, eyes: 'ambre', hair: { cut: 'boucles', fringe: 'aucune', color: 0x1d1a20, seed: 8 },
    wear: { sleeve: 'mi', extras: ['écharpe', 'chaussettes'] }, face: { width: 1.0, eye: { up: 14.6, tilt: 2 }, brow: { arch: 6, tilt: 3.4, thick: 5.4 }, mouth: { w: 16, curl: -0.4 } },
  }),
  // Eight. Five years old, one shoe of her sister's, stuffed with straw.
  de('koma', {
    petit: 0.83, tete: 1.46, sex: 'f', age: 5, bulk: 'rond', trade: 'enfant', tones: { main: 0xe58aa0, band: 0x7a3048, under: 0xfff2e6, sash: 0xb8433f, legs: 0x5c2542 }, skin: 1, eyes: 'brun', hair: { cut: 'couettes', fringe: 'rideau', color: 0x241d2a, seed: 6 },
    wear: { sleeve: 'longue', legs: 'court', feet: 'tabi', extras: ['gilet'] }, tall: 0.98, face: { width: 1.05, cheek: 6.6, eye: { up: 17.6, tilt: 1 }, brow: { arch: 7, tilt: -3 }, mouth: { w: 12.5, curl: 3 } },
  }),
])

// Profiles below are written radius first, points as plain lists.
const tour = (l) => l.map(([r, y]) => [y, r]), fil = (l) => l.map((q) => V(...q))

// A saucepan worn by a boy who is not afraid. Hung from the skull.
export function casserole(parent, mat) {
  const b = new Batch(), fer = 0x8d97a3
  b.lathe(0, 0, 0, tour([[0.152, -0.012], [0.152, -0.004], [0.146, 0], [0.142, 0.088], [0.135, 0.104], [0.1, 0.112], [0.001, 0.113]]), fer, METAL, 26)
  b.lathe(0, 0, 0, tour([[0.1455, 0.058], [0.149, 0.062], [0.149, 0.068], [0.1445, 0.072]]), 0x5d6671, METAL, 26)
  b.pipe(fil([[0, 0.055, 0.14], [0, 0.066, 0.2], [0, 0.082, 0.34]]), 0.0125, 0x3d3a3c, METAL, 8)
  b.pipe(fil([[0, 0.074, 0.27], [0, 0.084, 0.35], [0, 0.086, 0.385]]), 0.0175, 0x7a4a2c, WOOD, 8)
  for (const s of [-1, 1]) b.ball(s * 0.15, 0.012, 0.01, 0.012, 0.012, 0.012, 0xcfa24a, METAL, 8)
  return b.mesh(parent, mat)
}
// The shoe: a boot of a girl of eleven at the end of a leg of five. Straw sticks
// out, a red lace goes round it twice.
// The other half of the same story: a bare foot, cold, with a little mud on it.
export function piedNu(parent, mat, peau = 0xeab990) {
  const b = new Batch(), froid = tint(peau, 0.93), boue = 0x7d6a52
  b.lathe(0, 0, 0.012, tour([[0.03, 0.006], [0.043, 0.022], [0.044, 0.05], [0.039, 0.082], [0.033, 0.108], [0.026, 0.134], [0.018, 0.15]]), (k) => (k < 1 ? tint(boue, 1.1) : froid), CLOTH, 14)
  // The instep slopes from the ankle to the toes, broad where they begin.
  const dos = [[0.012, 0.042, 0.092], [-0.02, 0.046, 0.09], [-0.052, 0.049, 0.078], [-0.084, 0.05, 0.06], [-0.112, 0.047, 0.042], [-0.132, 0.036, 0.024]]
  b.skin(dos.map(([z, w, h]) => Array.from({ length: 15 }, (_, i) => { const a = (i / 14) * 2 * PI; return V(w * Math.cos(a), h * 0.5 + h * 0.5 * Math.sin(a), z) })), (k, i) => (i > 8 ? boue : froid), CLOTH, true)
  for (let i = 0; i < 5; i++) b.ball(-0.034 + i * 0.0168, 0.016 - 0.001 * i, -0.133 + 0.0024 * i * i, 0.0118 - 0.0011 * i, 0.012, 0.018 - 0.001 * i, tint(froid, 1.05), CLOTH, 8)
  return b.mesh(parent, mat)
}
export function godasse(parent, mat) {
  const b = new Batch(), cuir = 0x8a4b2b, semelle = 0x3a2820
  b.lathe(0, 0, 0.012, tour([[0.045, 0.004], [0.052, 0.03], [0.05, 0.075], [0.053, 0.13], [0.058, 0.136], [0.055, 0.142], [0.02, 0.139]]), cuir, CLOTH, 14)
  b.ball(0, 0.034, -0.045, 0.049, 0.036, 0.074, cuir, CLOTH, 12)
  b.box(0, 0.007, -0.034, 0.096, 0.014, 0.176, semelle, 0.006, CLOTH)
  for (let i = 0; i < 9; i++) { const a = (i / 9) * 2 * PI, r = 0.047; b.pipe(fil([[r * Math.cos(a), 0.12, 0.012 + r * Math.sin(a)], [1.2 * r * Math.cos(a), 0.158 + 0.012 * (i % 3), 0.012 + 1.2 * r * Math.sin(a)]]), 0.0024, 0xe0c27c, CLOTH, 4) }
  for (const y of [0.078, 0.098]) b.pipe(fil(Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * 2 * PI; return [0.0535 * Math.cos(a), y + 0.004 * Math.sin(3 * a), 0.012 + 0.0535 * Math.sin(a)] })), 0.0034, 0xd8402c, CLOTH, 5)
  for (const s of [-1, 1]) b.pipe(fil([[0, 0.098, -0.043], [s * 0.022, 0.108, -0.056], [s * 0.03, 0.09, -0.06], [0.002 * s, 0.096, -0.045]]), 0.003, 0xd8402c, CLOTH, 5)
  return b.mesh(parent, mat)
}
