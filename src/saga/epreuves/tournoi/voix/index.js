import base from './defaut.js'
import benzo from './benzo.js'
import mugi from './mugi.js'
import nihei from './nihei.js'
import takeru from './takeru.js'
import tetsuma from './tetsuma.js'
import tobio from './tobio.js'
import tokuji from './tokuji.js'
import yorie from './yorie.js'

// One voice per person of the story who may be met at the fair. The last word of
// the id is enough: 'ame.mugi' is Mugi. Whatever a voice leaves out, the ordinary
// one says. A voice may be a function of the save, when the story changes it.
//   vous     the hero says « vous » to this person
//   open     two lines around the cloth, planted for the last minute
//   talks    before each of the first three stands: an attitude, and its answer
//   tone     opens the final, after three answers of the same kind
//   recall   what this person remembers of the last stand
//   claim    over the second rule of a stand, by stand
//   got, proof, quits, filch   caught, then what you did with it, then what it was worth
//   stake    what is written on the board of the final, said by Toupie
//   end      doux or dur, by the way you have behaved. gagne: you gave the final away
const voices = { benzo, mugi, nihei, takeru, tetsuma, tobio, tokuji, yorie }

const deep = ['recall', 'got', 'proof', 'swap', 'gift', 'end', 'tone', 'trick', 'chose', 'kept']
export function voiceOf(rival, save) {
  const found = voices[String(rival).split('.').pop()] ?? {}, own = typeof found === 'function' ? found(save) : found, all = { ...base, ...own }
  for (const k of deep) all[k] = { ...base[k], ...own[k] }
  return all
}
export const everyone = ['defaut', ...Object.keys(voices)]
