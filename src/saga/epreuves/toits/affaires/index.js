// Who tells the race. The same four phases, but every town has its reasons to run.
//   words   same shape as `words` in texte.js, only what changes
//   roles   { meme: id of the book } whose roofs they are
//   alias   what the rival is called as long as nobody knows their name
import { reword } from '../../action/roles.js'
import { words } from '../texte.js'
import * as mitsu from './mitsu.js'
import * as tsubame from './tsubame.js'
import * as mousse from './mousse.js'
import * as tama from './tama.js'
import * as takeru from './takeru.js'

export const affairs = {
  mitsu, tsubame, 'kiri.mousse': mousse, tama,
  // Three races against Takeru. The first is the one of texte.js.
  'takeru/crue': { words: takeru.conseil }, 'takeru/tour': { words: takeru.enchante },
}
export function story({ rival, twist, roles, texts } = {}) {
  const own = affairs[rival + '/' + twist] ?? affairs[rival] ?? {}
  return { words: reword(reword(words, own.words), texts), roles: { ...own.roles, ...roles }, alias: own.alias ?? null }
}
