import base from './defaut.js'
import cuisine from './cuisine.js'
import gorobei from './gorobei.js'
import masae from './masae.js'
import mume from './mume.js'
import nao from './nao.js'
import sayo from './sayo.js'

// One voice per person of the story who may hold a kitchen. The last word of the id
// is enough: 'kumo.mume' is Mumé. Whatever a voice leaves out, the ordinary one says.
// A voice may be a function of the save, when the evening is not the same.
const voices = { cuisine, gorobei, masae, mume, nao, sayo }
const deep = ['radis', 'depart', 'retour', 'signe', 'ciel']
export function voiceOf(cook, save) {
  const found = voices[String(cook).split('.').pop()] ?? {}, own = typeof found === 'function' ? found(save) : found, all = { ...base, ...own }
  for (const k of deep) all[k] = { ...base[k], ...own[k] }
  return all
}
// What one voice says itself, for the tests.
export const own = (cook, save) => (typeof voices[cook] === 'function' ? voices[cook](save) : voices[cook])
export const everyone = Object.keys(voices)
