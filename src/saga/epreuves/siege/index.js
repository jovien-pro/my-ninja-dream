// The siege: one street, one bell, sixty people who want it. Two minutes to
// set traps, three waves with three rules, a truce with soup, and a captain
// who gets what they came for.
import { medals } from './regles.js'
import { words, names, heading } from './texte.js'
import { reword, strangers as unknown } from '../action/roles.js'
import * as prep from './preparation.js'
import * as cours from './coureurs.js'
import * as porte from './boucliers.js'
import * as tour from './sapeurs.js'
import * as chef from './capitaine.js'
import { steady } from '../action/pause.js'

// The words of the quest are put on at the start of each phase. Name and goal
// go back to the original at the next run that brings none.
const phase = (id, { start }) => steady({
  id, ...heading(words, id),
  start(ctx) {
    const own = reword(words, ctx.options?.texts)
    Object.assign(this, heading(own, id))
    return start(ctx, own)
  },
})
// What the texts of a quest say in vain: unknown keys, wrong shapes.
export const strangers = (texts) => [
  ...unknown(words, texts, { free: Object.keys(names) }),
  // In a scene, [who, text]: voices keep the name of their role, whoever plays it.
  ...Object.entries(texts?.lines ?? {}).flatMap(([key, block]) => (Array.isArray(block) ? block : []).map((line) => line?.[0])
    .filter((who) => !(who in names)).map((who) => `lines.${key} (voix inconnue : ${who})`)),
]
export default {
  id: 'siege',
  phases: [phase('prep', prep), phase('cours', cours), phase('porte', porte), phase('tour', tour), phase('chef', chef)],
  medals,
}
