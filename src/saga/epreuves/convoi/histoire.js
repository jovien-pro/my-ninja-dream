import { recast, reword } from '../action/roles.js'
import { affaires } from './affaires/index.js'
import { company, lines, script } from './texte.js'

// Whose story this convoy tells. The default one, under the one of the quest,
// under whatever the quest itself passes: options.roles, options.texts, options.props.
export const usual = {
  cargo: 'caisse', // what the six are: attirail.js, `goods`
  seventh: 'caisse', // the one nobody ordered: `sevenths`
  bird: 'oie', flock: 14,
  tower: 'gateau', // what stands at the end of the street: `towers`
  surprise: null, // who comes out of the seventh instead of the clerk: `surprises`
  mate: null, // who sleeps on the spare brake: `surprises` too
  dust: 0xfaf6ec, sack: 0xe8dfca, // the sacks one runs into
  party: [], // roles who travel with the convoy, two at most
  file: null, // { count, pack, looks }: people walking behind the cart
  smoke: false,
  bolt: 2, // which of the three opening lines of the breakdown is said over the runaway wheel
  robes: [[0x5c6f7d, 0xc9b27c, 0x231a16], [0x8a4a3a, 0xe9d9b0, 0x4a3428], [0x4f6b4a, 0xd8b45c, 0x6a6460]], // whoever stands in the street
  guests: [[0x7c4460, 0xd8b45c, 0x231a16], [0x2f6a72, 0xe9d9b0, 0x5a5550]], // the procession, then the last table
  gang: [0x35454f, 0x8fa3a0, 0x3f6a63],
  banner: [0x2f5f7a, 0xf0d9a0],
}
export function tale(options = {}, book = null) {
  const people = book?.people ?? {}, own = affaires[options?.cargo] ?? null, mine = Object.entries(own?.roles ?? {})
  // A role is an id of the book, or somebody new: { name, body, short }.
  const invented = Object.fromEntries(mine.map(([role, who]) => [role, typeof who === 'string' ? company[role] ?? { name: who, body: null } : { body: null, ...who }]))
  const ids = Object.fromEntries(mine.filter(([, who]) => typeof who === 'string'))
  const cast = recast({ ...company, ...invented }, { roles: { ...(own ? {} : { scout: 'rino' }), ...ids, ...options?.roles } }, book)
  // Without a line of its own for the twist, a story keeps quiet about it.
  const base = own ? { ...lines, twist: {}, push: [], rubble: [] } : lines
  const words = script(options?.cargo, people, reword(reword(base, own?.texts), options?.texts), cast.driver.short)
  return { own, cast, words, props: { ...usual, ...own?.props, ...options?.props } }
}
