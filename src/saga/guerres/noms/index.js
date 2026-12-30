import enchante from './enchante.js'
import bras from './bras.js'
import mains from './mains.js'
import cordes from './cordes.js'
import paix from './paix.js'
import trente from './trente.js'
import douze from './douze.js'
import apresvous from './apresvous.js'

// The battle of names. Two armies want to go down the same forty steps, and a bell
// takes their names away. Nobody is beaten: at the end, everybody says « après vous ».
export default {
  id: 'guerre.noms',
  at: { site: 'ruin', x: 0, z: 56, r: 6 },
  phases: [
    { id: 'enchante', name: 'Enchanté', goal: 'Salue-les avant qu’ils frappent.', start: enchante },
    { id: 'bras', name: 'Fort', goal: 'Lis tes bras, et crie leur nom.', start: bras },
    { id: 'mains', name: 'Les mains se souviennent', goal: 'Regarde leurs mains, et rends-leur leur nom.', start: mains },
    { id: 'cordes', name: 'Personne ne gagne', goal: 'Va tirer du côté qui perd.', start: cordes },
    { id: 'paix', name: 'Ne me le dites pas', goal: 'Pousse-les vers ceux qui les cherchent.', start: paix },
    { id: 'trente', name: 'Trente prénoms', goal: 'Cours devant l’onde, et crie leur nom juste avant elle.', start: trente },
    { id: 'douze', name: 'Au douzième', goal: 'Suis leur tête, puis : quand on t’appelle, appelle le suivant.', start: douze },
    { id: 'apresvous', name: 'Après vous', goal: 'Traverse la cour.', start: apresvous },
  ],
  // One fall and it is the plain medal; the gold one wants the names right.
  medals: (run) => (run.failures || run.assis ? 1 : !(run.faux ?? []).length && (run.tenus ?? 0) >= 12 && (run.egares ?? 0) >= 3 ? 3 : 2),
}
