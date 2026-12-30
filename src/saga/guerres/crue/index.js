import adresses from './adresses.js'
import appel from './appel.js'
import chaine from './chaine.js'
import colis from './colis.js'
import eau from './eau.js'
import ficelle from './ficelle.js'
import poirier from './poirier.js'
import porte from './porte.js'

// The words of the plan, for whoever writes the next file.
export const TITRES = {
  ficelle: ['Fragile', 'Cours avec la ficelle entre les deux armées.'],
  colis: ['De main en main', 'Porte les colis de Kaede à la personne qu’elle éclaire.'],
  poirier: ['L’arbre gêne', 'Ne laisse personne toucher au poirier.'],
  eau: ['Vers le large', 'Monte sur une porte, et envoie les gens vers la rive.'],
  chaine: ['La main de l’autre', 'Fais grandir la chaîne jusqu’à Kaede.'],
  porte: ['Une porte, trois personnes', 'Ramène la porte jusqu’à la lampe de Kaede.'],
  adresses: ['Rue des Tanneurs, pardon', 'Ramène Kaede au talus, d’épaule en épaule.'],
  appel: ['Un temps entre chaque nom', 'Éclaire l’eau. Garde le doigt appuyé pour attendre encore.'],
}

// The third war: two camps who fight for a river that is not there any more,
// and the night when it comes back. The phases, in the order of the evening:
// `ficelle`, `colis`, `poirier`, `eau`, `chaine`, `porte`, `adresses`, `appel`.
// [id, name, goal, start]: a phase enters the list with its file.
const PHASES = [
  ['ficelle', ...TITRES.ficelle, ficelle],
  ['colis', ...TITRES.colis, colis],
  ['poirier', ...TITRES.poirier, poirier],
  ['eau', ...TITRES.eau, eau],
  ['chaine', ...TITRES.chaine, chaine],
  ['porte', ...TITRES.porte, porte],
  ['adresses', ...TITRES.adresses, adresses],
  ['appel', ...TITRES.appel, appel],
]

// What the night has cost (§ 8). Time spent in the silences never costs anything.
export function medals(run) {
  if ((run.failures ?? 0) > 0) return 1
  return (run.ruptures ?? 0) <= 1 && (run.sauves ?? 0) >= 28 && !run.vite ? 3 : 2
}
export default {
  id: 'guerre.crue', at: { site: 'konoha', x: 62, z: 510, r: 8 },
  phases: PHASES.map(([id, name, goal, start]) => ({ id, name, goal, start })),
  medals,
}
