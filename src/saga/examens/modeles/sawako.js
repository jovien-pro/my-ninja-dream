import { tailor } from '../../cast/fabrique.js'

// The midwife. Sixty-one, and she runs: sleeves cut short, hair out of the way,
// an apron that has been boiled more often than any soup of the village.
export const sawako = {
  'examens.sawako': tailor({
    id: 'examens.sawako', sex: 'f', age: 61, bulk: 'rond', trade: 'passant', tones: { main: 0xa5493f, band: 0xe9c98f, under: 0xf6efe0, sash: 0xf3ead6, legs: 0x3f4a5c }, skin: 2, eyes: 'brun', glasses: false, freckles: true, motif: 'dot', hat: 'fichu',
    hair: { cut: 'bas', color: 0xb4aca4, seed: 7, fringe: 'rideau' }, wear: { sleeve: 'courte', legs: 'court', feet: 'sandales', extras: ['tablier', 'sacoche'] }, tall: 0.96,
    look: { age: 0.82 }, face: { width: 1.05, length: 0.9, brow: { arch: 6, tilt: 2, thick: 4 }, mouth: { w: 17, curl: 2.4 } },
  }),
}
