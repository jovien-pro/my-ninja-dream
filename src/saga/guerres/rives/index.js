import cote from './cote.js'
import dos from './dos.js'
import tables from './tables.js'
import bougies from './bougies.js'
import canard from './canard.js'
import gue from './gue.js'
import aube from './aube.js'

// The second war: two armies, one river, and a duck that got there first.
export default {
  id: 'guerre.rives', at: { site: 'konoha', x: 56, z: 31.4, r: 6 },
  phases: [
    { id: 'cote', name: 'Viser à côté', goal: 'Fais ricocher devant les barques, sans les toucher.', start: cote },
    { id: 'dos', name: 'Dos contre dos', goal: 'Tiens le milieu du pont avec Takeru.', start: dos },
    { id: 'tables', name: 'Mettre la table', goal: 'Pose les tables devant ceux qui dérivent.', start: tables },
    { id: 'bougies', name: 'Vider les carquois', goal: 'Garde la barge dans le noir. Donne-leur autre chose à viser.', start: bougies },
    { id: 'canard', name: 'Le sifflet dans la brume', goal: 'Retrouve Takeru.', start: canard },
    { id: 'gue', name: 'Vous, tu', goal: 'Tenez le gué. Tous les deux.', start: gue },
    { id: 'miroir', name: 'Ne bouge pas', goal: 'Ne bouge pas.', start: aube },
  ],
  medals: (run) => { const n = (run.touchees ?? 0) + 2 * (run.piles ?? 0) + 2 * (run.barge ?? 0) + 2 * (run.rates ?? 0) + (run.ronds ?? 0); return run.failures ? 1 : n < 7 && (run.avant ?? 0) > (run.apres ?? 0) ? 3 : 2 },
}
