import { strangers as unknown } from '../action/roles.js'
import { foule } from './marche.js'
import { pistes } from './pistes.js'
import { retour } from './retour.js'
import { medals } from './regles.js'
import { words, names } from './texte.js'
import { script } from './plateau.js'
import { steady } from '../action/pause.js'

// THE TAIL. Follow a hat through the market, find it again among three, then
// find out who has been following us all along.
const usual = words()
// Name and goal belong to the story of the quest: put on at each start, they go
// back to the default ones for a quest that brings none.
const phase = (id, start) => steady({
  id, name: usual.titres[id], goal: usual.goals[id],
  start(ctx) {
    const { w } = script(ctx)
    Object.assign(this, { name: w.titres[id], goal: w.goals[id] })
    return start(ctx)
  },
})
// What the texts of a quest say in vain: unknown keys, wrong shapes, and lines
// given to somebody who is not in the play.
const spoken = ['ouverture', 'achat', 'trois', 'rivalChoisit', 'chaises', 'chaisesTard', 'chevre', 'mamieChaise', 'vide', 'suivis', 'statues', 'choisir', 'piege', 'seme', 'rendezvous', 'demenage', 'adieu', 'rapport', 'enquete', 'chute']
export const strangers = (texts) => [
  ...unknown(usual, texts),
  ...spoken.flatMap((key) => (Array.isArray(texts?.[key]) ? texts[key] : []).map((line) => line?.[0]).filter((who) => who !== 'hero' && who !== 'suspect' && !(who in names)).map((who) => `${key} (voix inconnue : ${who})`)),
]
export default { id: 'filature', phases: [phase('foule', foule), phase('pistes', pistes), phase('retour', retour)], medals }
