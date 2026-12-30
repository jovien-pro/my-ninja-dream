import { plain } from '../regles.js'
import base from './defaut.js'
import nihai from './nihai.js'
import nao from './nao.js'
import kihei from './kihei.js'
import sakuji from './sakuji.js'
import bunji from './bunji.js'
import iyo from './iyo.js'
import okayo from './okayo.js'
import kozue from './kozue.js'

// One neighbour per absent person of the story: somebody who lives next door, who
// loved them, and who has a reason of their own to say that the room is empty. The
// name in the quest is enough: 'Nao' brings Nihai. A name nobody planned brings her
// too. A voice may be a function of the save, when the story changes it.
const voices = { nao, oriku: kihei, rokuta: sakuji, genta: bunji, tsugumi: iyo, ito: okayo, 'l enfant du fond': kozue }
export function voiceOf(name, save) {
  const found = voices[plain(name).trim()] ?? nihai, own = typeof found === 'function' ? found(save) : found
  return { ...base, ...own, pieces: { ...base.pieces, ...own.pieces }, claims: { ...base.claims, ...own.claims } }
}
// Every name with a voice of its own, the ordinary one first.
export const everyone = ['', ...Object.keys(voices)]
