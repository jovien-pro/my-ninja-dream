import { make } from './fabrique.js'
import { handheld, ready } from './figure.js'
import { poseClock } from '../../streetMotion.js'

// The thirty-six who walk the streets. The number, the name and the trade are
// those of src/neighbors.js; here is what each of them looks like.
const f = (age, trade, more) => ({ sex: 'f', age, trade, ...more }), h = (age, trade, more) => ({ sex: 'h', age, trade, ...more })
const hair = (cut, color, fringe, more) => ({ cut, color, ...(fringe && { fringe }), ...more })
export const streets = [
  /* Daichi  */ h(34, 'garde', { bulk: 'sportif', tones: 'indigo', skin: 2, eyes: 'gris', hair: hair('court', 'noir', 'epis'), scar: true, motif: null }),
  /* Mina    */ f(22, 'élégante', { bulk: 'mince', tones: 'iris', skin: 0, eyes: 'violet', hair: hair('chignon', 'prune', 'rideau'), motif: 'blossom' }),
  /* Suzu    */ f(21, 'ninja', { bulk: 'mince', tones: 'ardoise', skin: 1, eyes: 'sarcelle', hair: hair('queue', 'encre', 'epis'), motif: null }),
  /* Yuri    */ f(19, 'fleuriste', { bulk: 'mince', tones: 'mousse', skin: 1, eyes: 'ambre', hair: hair('nattes', 'roux', 'balayee'), freckles: true, motif: 'leaf' }),
  /* Keita   */ h(29, 'voyageur', { bulk: 'mince', tones: 'ardoise', skin: 1, eyes: 'ambre', hair: hair('epis', 'brun', 'balayee'), motif: null, extras: ['poignets'] }),
  /* Aoi     */ f(44, 'hôte', { bulk: 'normal', tones: 'iris', skin: 1, eyes: 'ambre', hair: hair('chignon', 'brun', 'balayee'), motif: 'arc' }),
  /* Jun     */ h(48, 'porteur', { bulk: 'costaud', tones: 'indigo', skin: 3, eyes: 'brun', hair: hair('chauve', 'noir', null, { beard: 'moustache' }), motif: null }),
  /* Mari    */ f(24, 'herboriste', { bulk: 'normal', tones: 'mousse', skin: 0, eyes: 'bleu', hair: hair('carre', 'encre', 'droite'), freckles: true, motif: 'leaf' }),
  /* Kenta   */ h(47, 'charpentier', { bulk: 'rond', tones: 'lin', skin: 2, eyes: 'vert', hair: hair('court', 'brun', 'balayee'), stubble: true, motif: null }),
  /* Shigeru */ h(79, 'ancien', { bulk: 'frêle', tones: 'ardoise', skin: 1, eyes: 'bleu', hair: hair('chignon', 'blanc', 'aucune', { beard: 'longue', recede: 0.5 }), glasses: true, motif: null }),
  /* Yui     */ f(25, 'hôte', { bulk: 'mince', tones: 'lagune', skin: 1, eyes: 'sarcelle', hair: hair('natte', 'châtain', 'balayee'), motif: 'dot' }),
  /* Riku    */ h(31, 'porteur', { bulk: 'costaud', tones: 'mousse', skin: 2, eyes: 'ambre', hair: hair('epis', 'roux', 'epis'), stubble: true, motif: null }),
  /* Chiyo   */ f(45, 'soigneur', { bulk: 'normal', tones: 'lin', skin: 1, eyes: 'brun', hair: hair('long', 'châtain', 'rideau'), glasses: true, motif: 'cross' }),
  /* Gorô    */ h(35, 'forgeron', { bulk: 'costaud', tones: 'nuit', skin: 2, eyes: 'gris', hair: hair('court', 'roux', 'balayee', { beard: 'bouc' }), scar: [36, 62, 1.2, 28], motif: null }),
  /* Tadashi */ h(83, 'lettré', { bulk: 'frêle', tones: 'ardoise', skin: 1, eyes: 'brun', hair: hair('couronne', 'blanc', null, { beard: 'longue' }), motif: null }),
  /* Eiji    */ h(42, 'garde', { bulk: 'mince', tones: 'mousse', skin: 2, eyes: 'ambre', hair: hair('court', 'châtain', 'rideau'), stubble: true, motif: null }),
  /* Nami    */ f(18, 'élégante', { bulk: 'mince', tones: 'rose', skin: 1, eyes: 'bleu', hair: hair('macarons', 'encre', 'droite'), motif: 'blossom' }),
  /* Akane   */ f(23, 'ninja', { bulk: 'sportif', tones: 'grenat', skin: 1, eyes: 'ambre', hair: hair('carre', 'roux', 'balayee'), motif: null }),
  /* Koharu  */ f(26, 'fleuriste', { bulk: 'mince', tones: 'rose', skin: 0, eyes: 'violet', hair: hair('bas', 'prune', 'rideau'), motif: 'blossom' }),
  /* Sôta    */ h(20, 'voyageur', { bulk: 'mince', tones: 'pétrole', skin: 1, eyes: 'bleu', hair: hair('queue', 'noir', 'epis'), motif: null }),
  /* Seiji   */ h(71, 'pêcheur', { bulk: 'rond', tones: 'pétrole', skin: 3, eyes: 'vert', hair: hair('court', 'gris', 'balayee', { beard: 'barbe' }), motif: null }),
  /* Haru    */ h(26, 'garde', { bulk: 'sportif', tones: 'grenat', skin: 1, eyes: 'ambre', hair: hair('queue', 'noir', 'balayee'), motif: null }),
  /* Rina    */ f(38, 'musicien', { bulk: 'mince', tones: 'grenat', skin: 0, eyes: 'ambre', hair: hair('long', 'roux', 'balayee'), motif: 'arc' }),
  /* Ayame   */ f(27, 'ninja', { bulk: 'mince', tones: 'pétrole', skin: 2, eyes: 'vert', hair: hair('natte', 'brun', 'rideau'), motif: null }),
  /* Sumire  */ f(19, 'fleuriste', { bulk: 'mince', tones: 'lagune', skin: 1, eyes: 'violet', hair: hair('natte', 'châtain', 'droite'), motif: 'dot' }),
  /* Ryô     */ h(41, 'voyageur', { bulk: 'sportif', tones: 'châtaigne', skin: 2, eyes: 'ambre', hair: hair('court', 'brun', 'rideau', { beard: 'barbe' }), scar: true, motif: null }),
  /* Shinoé  */ f(47, 'hôte', { bulk: 'normal', tones: 'ardoise', skin: 0, eyes: 'gris', hair: hair('carre', 'encre', 'droite'), glasses: true, motif: 'stripe' }),
  /* Saburô  */ h(66, 'porteur', { bulk: 'rond', tones: 'châtaigne', skin: 2, eyes: 'brun', hair: hair('court', 'gris', 'balayee', { beard: 'moustache' }), hat: 'calot', motif: null }),
  /* Nao     */ f(57, 'herboriste', { bulk: 'normal', tones: 'iris', skin: 1, eyes: 'ambre', hair: hair('bas', 'cendre', 'rideau'), motif: 'leaf' }),
  /* Issei   */ h(28, 'charpentier', { bulk: 'mince', tones: 'indigo', skin: 1, eyes: 'brun', hair: hair('queue', 'encre', 'rideau'), stubble: true, motif: null }),
  /* Kôji    */ h(22, 'voyageur', { bulk: 'mince', tones: 'mousse', skin: 0, eyes: 'ambre', hair: hair('epis', 'châtain', 'balayee'), motif: null }),
  /* Fumi    */ f(33, 'hôte', { bulk: 'normal', tones: 'ocre', skin: 1, eyes: 'ambre', hair: hair('chignon', 'roux', 'rideau'), freckles: true, motif: 'blossom' }),
  /* Daisuke */ h(43, 'porteur', { bulk: 'costaud', tones: 'ardoise', skin: 3, eyes: 'brun', hair: hair('court', 'brun', 'epis', { beard: 'bouc' }), motif: null }),
  /* Saki    */ f(23, 'soigneur', { bulk: 'mince', tones: 'lagune', skin: 0, eyes: 'vert', hair: hair('natte', 'prune', 'balayee'), motif: 'leaf' }),
  /* Minoru  */ h(58, 'forgeron', { bulk: 'rond', tones: 'châtaigne', skin: 2, eyes: 'sarcelle', hair: hair('court', 'cendre', 'balayee', { beard: 'moustache' }), glasses: true, motif: null }),
  /* Yasuo   */ h(81, 'ancien', { bulk: 'frêle', tones: 'nuit', skin: 1, eyes: 'bleu', hair: hair('queue', 'blanc', 'aucune', { beard: 'longue' }), motif: null }),
]
const cast = []
export const citizen = (id) => (cast[id] ??= make({ id: 'rue-' + id, seed: id * 131 + 17, ...streets[id] }))

// Somebody the crowd moves by itself, see folk in ../../crowd.js. The body exists
// while it is in sight, and only once its shape has been cast, a slice a picture.
export const stroller = (parent, mat, id) => passer(parent, mat, citizen(id), 'rue-' + id)
export function passer(parent, mat, build, id) {
  const tier = handheld() ? 'phone' : 'crowd'
  const seed = [...id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7)
  let body = null, clock
  return {
    scale: build.person.scale,
    // Returns whether there is somebody to pose.
    show(on, p, range = 0, focus = false) {
      if (!on) {
        if (body) body.root.visible = false
        return false
      }
      if (!body) {
        if (!ready(build.person, tier, range, focus)) return false
        body = build(parent, mat, { id, tier, patient: true })
        clock = poseClock(seed)
      }
      body.root.visible = true
      body.root.position.copy(p)
      return true
    },
    // Fewer poses in the distance, never while someone is speaking.
    due(t, range, talking) {
      return clock(t, talking ? 0 : range > 46 ? 10 : range > 31 ? 15 : range > (tier === 'phone' ? 14 : 20) ? 30 : 0)
    },
    pose: (s) => body.pose(s),
    leave() {
      body?.dispose()
      body = null
    },
  }
}
