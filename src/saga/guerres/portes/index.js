import battant from './battant.js'
import belier from './belier.js'
import halte from './halte.js'
import gouttiere from './gouttiere.js'
import houle from './houle.js'
import passe from './passe.js'
import silence from './silence.js'
import soufflets from './soufflets.js'

// The fourth war: five armies in front of one gate, and somebody underneath.
export default {
  id: 'guerre.portes', at: { site: 'konoha', x: 0, z: 127, r: 5 },
  phases: [
    { id: 'halte', name: 'Halte', goal: 'Conduis chaque ville à sa place, sans qu’elles se touchent.', start: halte },
    { id: 'gouttiere', name: 'Le mur est complet', goal: 'Pousse les échelles le long de la gouttière, jusqu’aux filets.', start: gouttiere },
    { id: 'belier', name: 'Ouvrez', goal: 'Tiens la porte. Quand le bélier est là, lâche-la.', start: belier },
    { id: 'passe', name: 'La passe', goal: 'Garde la sacoche loin d’eux le temps de clouer dix planches.', start: passe },
    { id: 'soufflets', name: 'Lâche ce parapluie', goal: 'Vole de colonne en colonne, et tombe sur les soufflets.', start: soufflets },
    { id: 'houle', name: 'Faites de la place', goal: 'Ouvre ton parapluie dans la foule, et garde la place ouverte.', start: houle },
    { id: 'battant', name: 'Quelqu’un dessous', goal: 'Va sous le côté qui plie, et porte.', start: battant },
    { id: 'silence', name: 'On ne s’entend plus', goal: 'Fais taire chaque bruit, sans courir.', start: silence },
  ],
  // Gold: nobody went down in the crowd, the beam keeps its marks, the satchel stayed with us.
  medals: (run) => (run.failures ? 1 : !run.bras && (run.entailles ?? 24) >= 18 && (run.prises ?? 0) <= 1 ? 3 : 2),
}
