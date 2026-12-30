import { tailor } from '../../cast/fabrique.js'

// The man with the suitcase. Sixty years of other people's locks: narrow shoulders,
// good shoes, the coat one keeps for funerals and for trains.
export const hisao = {
  'examens.hisao': tailor({
    id: 'examens.hisao', sex: 'h', age: 71, bulk: 'mince', trade: 'marchand', tones: { main: 0x55606b, band: 0x2f353d, under: 0xf0e8d6, sash: 0x8a5a3a, legs: 0x3a3c44 }, skin: 1, eyes: 'gris', glasses: true, freckles: false, motif: null, hat: null,
    hair: { cut: 'couronne', color: 0xd8d4cc, seed: 4, beard: 'moustache' }, wear: { sleeve: 'longue', legs: 'droit', feet: 'bottes', extras: ['manteau'] }, tall: 0.97,
    face: { width: 0.96, brow: { arch: 5, tilt: -4, thick: 4.4 }, mouth: { w: 15, curl: -1.2 } },
  }),
}
