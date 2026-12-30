import poussiere from './poussiere.js'
import choc from './choc.js'
import tambour from './tambour.js'
import eboulement from './eboulement.js'
import chefs from './chefs.js'
import salve from './salve.js'
import prenoms from './prenoms.js'

const peine = (run) => (run.blesses ?? 0) + 3 * (run.coups ?? 0) + 2 * (run.rompus ?? 0) + 3 * (run.salve?.faux ?? 0) + 2 * (run.presse ?? 0) + 12 * (run.failures ?? 0)

// The first war: two camps made of shopkeepers, a meadow, and three people in
// the middle who refuse to let it happen.
export default {
  id: 'guerre.col', at: { site: 'konoha', x: -1230, z: -1100, r: 8 },
  phases: [
    { id: 'poussiere', name: 'La poussière', goal: 'Mets la colonne à couvert pendant qu’elle monte.', start: poussiere },
    { id: 'choc', name: 'Premier choc', goal: 'Tiens le mur de portes entre les deux armées.', start: choc },
    { id: 'tambour', name: 'Le tambour', goal: 'Traverse la mêlée et fais ralentir le tambour.', start: tambour },
    { id: 'eboulement', name: 'L’éboulement', goal: 'Retrouve les trente et une personnes sous la pente.', start: eboulement },
    { id: 'chefs', name: 'Les chefs', goal: 'Tiens tête aux deux généraux, ensemble.', start: chefs },
    { id: 'salve', name: 'Un seul souffle', goal: 'Protège la tente avec les signes que tout le monde connaît.', start: salve },
    { id: 'prenoms', name: 'Les prénoms', goal: 'Lis les bannières à voix haute.', start: prenoms },
  ],
  // What the day has cost: the bandages, the doors that gave way, the names cut short.
  peine,
  medals: (run) => (peine(run) <= 30 ? 3 : peine(run) <= 75 ? 2 : 1),
}
