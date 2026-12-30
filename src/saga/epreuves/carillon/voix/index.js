import base from './defaut.js'
import dogo from './dogo.js'
import hisa from './hisa.js'
import nobue from './nobue.js'
import rino from './rino.js'

// One voice per person of the story who may pull the ropes. The last word of the
// id is enough: 'kiri.nobue' is Nobué. What a voice leaves out, the ordinary one
// says. A voice may be a function of the save, when the story changes it.
const voices = { dogo, hisa, nobue, rino }
export function voiceOf(partner, save) {
  const found = voices[String(partner).split('.').pop()]
  return { ...base, ...(typeof found === 'function' ? found(save) : found) }
}
// One name for each voice, the ordinary one first.
export const everyone = ['', ...Object.keys(voices)]
