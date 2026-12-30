import './ici.js'
import thes from './thes.js'
import place from './place.js'
import raison from './raison.js'
import tournee from './tournee.js'
import compte from './compte.js'
import { entree } from '../outils/entree.js'

// « La passation. » The last evening: five captains, a gate, sixty doors.
const { min, max } = Math, table = ['yorie', 'gonza', 'hachiro', 'kumo.kinji', 'kiri.gennai', 'ame.daigen']
const porte = ['examen.genjiro', 'examens.sawako', 'zenroku', 'examen.kobo', 'examen.piro', 'examen.yatsu', 'examen.azu', 'examens.hisao', 'kiyose']
export default entree({
  id: 'hokage',
  phases: [thes, place, raison, tournee, compte],
  // Three things nobody announces: every tea still warm, the stick raised without
  // being asked, and hardly a letter on the ground.
  medals(run) {
    const n = !run.froids + (run.faits?.['passation.porte'] === 'lever') + ((run.tombes || 0) <= 5)
    return max(1, run.skipped ? min(2, n) : n)
  },
}, {
  sur: 'L’examen de ceux qui restent',
  titre: 'La passation',
  sous: 'Cinq capitaines, une porte, soixante lampes. Ce soir, personne ne te note.',
  gens: [table, porte, ['examen.genjiro', 'examen.azu', 'kiyose'], ['kaede', 'coeur.tane', 'wasuke', 'examen.gonta', 'gorobei', 'sakichi', 'examen.ritsu', 'otsuru', 'heita', 'examen.setsu', 'examen.yuzu', 'examens.hisao'],
    ['examen.genjiro', 'zenroku', 'examens.hisao', 'coeur.tane', ...['piro', 'daigo', 'toki', 'moko', 'kobo', 'yatsu', 'koma', 'gonta', 'setsu', 'ritsu'].map((n) => 'examen.' + n), 'gorobei', 'kaede']],
})
