import { phase } from '../ruse/scene.js'
import { finale } from './final.js'
import { fair } from './foire.js'
import { match } from './partie.js'
import { verdict } from './regles.js'

const play = (script, stage) => (s) => {
  const f = fair(s, stage)
  f.script = script(f)
  return f.tick
}
// Three stars: no stand lost, three cheats out of four caught, hardly anybody accused for nothing.
export default {
  id: 'tournoi',
  phases: [
    phase('premier', 'Premier stand', 'Marque plus de points que l’autre camp.', play(match, 0)),
    phase('deuxieme', 'Deuxième stand', 'Marque plus de points que l’autre camp.', play(match, 1)),
    phase('troisieme', 'Les derniers stands', 'Marque plus de points que l’autre camp.', play(match, 2)),
    phase('final', 'Tout ou rien', 'Gagne la finale. Tout le reste ne compte plus.', play(finale, 3)),
  ],
  medals: (run) => verdict(run).medal,
}
