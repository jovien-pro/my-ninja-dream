import envol from './envol.js'
import pause from './pause.js'
import corde from './corde.js'
import sud from './sud.js'
import soleil from './soleil.js'
import duel from './duel.js'
import nom from './nom.js'
import { entree } from '../outils/entree.js'
import { E, sept } from './troupe.js'

// The first great exam: « Le nom de l'autre ».
const promotion = [...sept, E('nono')], isao = E('isao'), genjiro = E('genjiro')
// Mio only comes when « Personne » was written down, see place.js.
const petite = (f) => (f['porte.banc'] === 'personne' ? 'mio' : null)
export default entree({
  id: 'genin',
  phases: [envol, pause, corde, sud, soleil, duel, nom],
  // Isao marks two things: how it went, and what was done while nothing was marked.
  medals(run) {
    const propre = (run.failures || 0) <= 1 && (run.vus || 0) <= 3 && (run.chutes || 0) <= 2
    const main = ['gonta', 'jubei', 'les-deux'].includes(run.arret) || run.neuvieme || run.deux === 'sauves'
    return 1 + (propre ? 1 : 0) + (main ? 1 : 0)
  },
}, {
  sur: 'L’examen de l’académie',
  titre: 'Le nom de l’autre',
  sous: 'Huit plaques de bois, huit candidats. Personne n’a le droit de garder la sienne.',
  gens: [[isao, ...promotion], [isao, ...promotion], [isao, ...sept], [...sept, 'kaede'], [genjiro, isao, ...promotion], [genjiro, isao, 'kaede', petite, ...sept], [isao, genjiro, 'kaede', petite, ...promotion]],
})
