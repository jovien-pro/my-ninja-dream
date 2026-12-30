import './ici.js'
import vol from './vol.js'
import file from './file.js'
import gue from './gue.js'
import heron from './heron.js'
import compte from './brume.js'
import crue from './crue.js'
import huit from './huit.js'
import { entree } from '../outils/entree.js'
import { E } from '../genin/troupe.js'
import { ordre } from '../modeles/enfants.js'

// « Rendre tout le monde ». Eight children, one river, one night.
const tous = [...ordre, E('takeru'), E('isao')]
export default entree({
  id: 'jonin',
  phases: [vol, file, gue, heron, compte, crue, huit],
  // One for bringing them back, one for bringing them back dry, one for the
  // ninth: whoever counts eight has not looked behind them.
  medals(run) {
    const ennuis = (run.vus || 0) + (run.coupures || 0) + (run.mouille || 0) + (run.bains || 0) + (run.chocs || 0)
    return 1 + ((run.failures || 0) <= 1 && !run.skipped && ennuis <= 5 ? 1 : 0) + (run.neuf ? 1 : 0)
  },
}, {
  sur: 'L’examen de ceux qu’on suit',
  titre: 'Rendre tout le monde',
  sous: 'Huit enfants, une rivière, une nuit. On t’en prête huit, il faut en rendre huit.',
  gens: [tous, tous, tous, tous, tous, tous, tous],
})
