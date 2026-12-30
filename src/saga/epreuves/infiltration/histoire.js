import { recast, reword, strangers as odd } from '../action/roles.js'
import { affaires } from './affaires/index.js'
import { base, gens, paroles } from './texte.js'

// Whose night this is. The default one, under the one of the quest (chosen by
// what it comes to fetch), under whatever the quest itself passes: options.roles,
// options.texts, options.props.
export const company = {
  rino: { name: 'Rinô', body: { as: 'siege.rino' } }, // the one on the roofs
  takeru: { name: 'Takeru', body: { as: 'siege.takeru' } }, // the loud one
  capitaine: { name: gens.capitaine, body: { as: 'gardes.hatsuyo' } },
  dormeur: { name: gens.dormeur, body: { as: 'gardes.nobuzo' } },
  allumeur: { name: gens.allumeur, body: { as: 'gardes.shobei' } },
  bavard: { name: gens.bavard, body: { as: 'gardes.bunkichi' } },
  oublieux: { name: gens.oublieux, body: { as: 'gardes.kyusaku' } },
  patient: { name: gens.patient, body: { as: 'gardes.otokichi' } },
  // Voices without a face of their own: the crowd and the animal.
  ...Object.fromEntries(['oie', 'garde', 'releve', 'guetteur', 'escouade', 'linge'].map((role) => [role, { name: gens[role], body: null }])),
}
export const usual = {
  heure: 2, // 0 day, 1 dusk, 2 night
  animal: 'oie', // attirail.js, `animaux`
  vacarme: 'cuisine', // what the loud one bangs on: `vacarmes`
  charge: 'rondins', // what falls on the squads: `charges`
  boite: 'gong', // what rings: `boites`
  depot: {}, // colours and sign of the store: decor.js, `depot`
  cape: { couleur: 0x2f3f6b, liseré: 0xd9a448 },
  linge: [0x2f3f6b, 0x34506a, 0x3a3768], // the three cloaks on the line
  tenue: { robe: 0x35476f, ceinture: 0xd9a448, chapeau: 0xc7a45c }, // the crowd
  ronde: 'indigo', // the four patrols, who have no name: a tone of the workshop
}
export function conte(options = {}, book = null) {
  const own = affaires[options?.target] ?? null, mine = Object.entries(own?.roles ?? {})
  // A role is an id of the book, or somebody new: { name, body, short }.
  const invented = Object.fromEntries(mine.map(([role, who]) => [role, typeof who === 'string' ? company[role] ?? { name: who, body: null } : { body: null, ...who }]))
  const ids = Object.fromEntries(mine.filter(([, who]) => typeof who === 'string'))
  const cast = recast({ ...company, ...invented }, { roles: { ...ids, ...options?.roles } }, book)
  // Without a line of its own for the twist, a story keeps quiet about it.
  const fond = own ? { ...base, rino: { ...base.rino, regle: {} } } : base
  return { own, cast, words: reword(reword(fond, own?.texts), options?.texts), props: { ...usual, ...own?.props, ...options?.props } }
}
// What the texts of a quest say in vain: unknown keys, wrong shapes, and lines
// given to somebody who is not in the play.
export const strangers = (texts, roles = {}) => (texts ? [
  ...odd(base, texts),
  ...paroles(texts).filter(([who]) => who && !(who in company) && !(who in roles)).map(([who, text]) => `${text} (voix inconnue : ${who})`),
] : [])
