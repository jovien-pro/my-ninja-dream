import { gens } from '../../cast/gens.js'
import { genjiro } from '../../cast/genjiro.js'
import { isao } from '../../cast/isao.js'
import { embodied } from '../../cast/jeu.js'
import { kaede } from '../../cast/kaede.js'
import { mio } from '../../cast/mio.js'
import { rino } from '../../cast/rino.js'
import { takeru } from '../../cast/takeru.js'
import { incarne, kept } from './corps.js'
import { crete } from './crete.js'
import { enfants } from './enfants.js'
import { hisao } from './hisao.js'
import { promotion } from './promotion.js'
import { sawako } from './sawako.js'

// The seven candidates, their twin, and the three people of the village who
// have to move during the exam. Colour of the person = colour of the ribbon on
// the plaque that bears their name.
export const teintes = {
  'examen.takeru': 0x3f73b5, 'examen.setsu': 0x7d63b8, 'examen.yuzu': 0xf0b429, 'examen.gonta': 0xe0803c,
  'examen.jubei': 0x5f8f58, 'examen.nene': 0xd9618c, 'examen.nono': 0xd9618c, 'examen.ritsu': 0x3fa39a, hero: 0xd8402c, nao: 0xf5efe0,
}
// The candidates come from promotion.js. The others are the same people as in the
// village, who also sit, carry and hang from a rope here.
export const gensDeLExamen = { ...promotion, 'examen.takeru': takeru, 'examen.isao': isao, 'examen.genjiro': genjiro, rino, kaede, mio, 'coeur.tane': gens['coeur.tane'].person, yorie: gens.yorie.person, zenroku: gens.zenroku.person, ...Object.fromEntries(['gonza', 'hachiro', 'kumo.kinji', 'kiri.gennai', 'ame.daigen', 'kiyose', 'wasuke', 'gorobei', 'sakichi', 'otsuru', 'heita'].map((id) => [id, gens[id].person])), ...hisao, ...sawako, ...enfants, ...crete }
// Like any model of the village, each says who it is and prepares itself while one
// walks up: a duel dresses its opponent, and paints the portrait, from `person`.
export const looks = Object.fromEntries(Object.entries(gensDeLExamen).map(([id, person]) => [id, Object.assign(kept(incarne(person)), { person, ready: (range) => embodied(person).ready(range) })]))
