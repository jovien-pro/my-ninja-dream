import coeur from './content/coeur/index.js'
import feuille from './content/feuille/index.js'
import suna from './content/suna/index.js'
import iwa from './content/iwa/index.js'
import kumo from './content/kumo/index.js'
import kiri from './content/kiri/index.js'
import ame from './content/ame/index.js'
import liens from './content/liens/index.js'
import combat from './combat/index.js'
import examens from './examens/textes/index.js'
import marchands from './monde/keepers.js'
import shinobi from './content/shinobi.js'

export const packs = { coeur, feuille, suna, iwa, kumo, kiri, ame, liens, combat, examens, marchands, shinobi }
export const shelves = ['people', 'talks', 'quests', 'items', 'foes', 'secrets', 'skies']
// A mistake in one pack is listed in `faults`, and never stops the others.
export function bind(list = packs) {
  const book = Object.fromEntries(shelves.map((s) => [s, {}])), faults = []
  for (const [name, pack] of Object.entries(list))
    for (const shelf of shelves)
      for (const [id, value] of Object.entries(pack[shelf] || {})) {
        if (book[shelf][id]) {
          faults.push(id + ' : déjà pris dans ' + shelf + ' par « ' + book[shelf][id].pack + ' », ignoré dans « ' + name + ' »')
          continue
        }
        book[shelf][id] = { ...value, id, pack: name }
      }
  // A step can be written with `type` as well as `kind`.
  for (const [id, q] of Object.entries(book.quests)) q.steps = (q.steps || []).map((s) => (s.kind || !s.type ? s : { ...s, kind: s.type }))
  // One person met in several places: { as: 'nao', at, chat }.
  for (const [id, p] of Object.entries(book.people)) {
    if (!p.as) continue
    const base = book.people[p.as]
    if (!base || base.as) {
      faults.push(id + ' : personne inconnue « ' + p.as + ' »')
      delete book.people[id]
      continue
    }
    const { name, role, voice, body } = base
    // With a name of their own, they only borrow the voice and the body.
    book.people[id] = { name, role, voice, body, ...p, self: p.name && p.name !== name ? id : p.as, wears: p.body ? null : p.as }
  }
  return Object.assign(book, { faults })
}
export const book = bind()
