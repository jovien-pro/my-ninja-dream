// The original people of the story, one model each. Loaded once by the world.
// The key is person.body.look (or body.squad) in the story packs; the contract
// of build() is at the top of ../monde/bodies.js.
import { registerExtras, registerLooks, sighted } from '../monde/bodies.js'
import { dress } from '../../shinobi.js'
import { folk } from '../../crowd.js'
import { champion, embodied } from './jeu.js'
import { hero } from './heros.js'
import { kaede } from './kaede.js'
import { nao } from './nao.js'
import { rino } from './rino.js'
import { takeru } from './takeru.js'
import { figurant, make } from './fabrique.js'
import { duelist, enemies } from './adversaires.js'
import { gens } from './gens.js'
import { genjiro } from './genjiro.js'
import { expect, host, known, local, resident, vendor, workshop } from './habitants.js'
import { ikue } from './ikue.js'
import { isao } from './isao.js'
import { kuzuri } from './kuzuri.js'
import { contender, opponent } from './lutte.js'
import { mio } from './mio.js'
import { stroller } from './passants.js'
import { tokuha, tsuji } from './voisins.js'
import { ring } from '../../localRivals.js'

const looks = { ...gens, tokuha: make(tokuha), tsuji: make(tsuji), ...Object.fromEntries([genjiro, ikue, isao, kaede, kuzuri, mio, nao, rino, takeru].map((person) => [person.id, embodied(person)])) }
registerLooks(looks)
// The same people under a second key of the book, for another hour or place.
const again = { 'ofuku-soir': 'ofuku', 'coeur.kiyose-refuge': 'kiyose', 'coeur.asagi-bains': 'coeur.asagi', 'coeur.benkichi-abri': 'coeur.benkichi' }
registerLooks(Object.fromEntries(Object.entries(again).map(([key, id]) => [key, gens[id]])))
// Those one fights walk the streets before the duel, under the key of the duel.
registerLooks(Object.fromEntries(enemies.filter((key) => !looks[key]).map((key) => [key, duelist(key)])))
registerExtras(figurant)
// The one the player leads, the people of the streets and of the houses.
dress.hero = (parent, mat, { grade, affinity }) => sighted(champion(parent, mat, hero(grade, affinity)))
known(looks)
Object.assign(folk, { body: stroller, local, expect, host, workshop, resident, vendor })
// And the same faces once they accept a duel.
ring.body = (parent, mat, person, key) => {
  const { person: who, tier } = opponent(person, key, looks)
  return contender(parent, mat, who, key, tier)
}
