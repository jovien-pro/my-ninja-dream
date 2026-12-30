import pince from './pince.js'
import tatons from './tatons.js'
import monsieur from './monsieur.js'
import veillee from './veillee.js'
import prenoms from './prenoms.js'
import { entree } from '../outils/entree.js'
import { E, sept } from '../genin/troupe.js'
import trois from './trois.js'
import dort from './dort.js'
import cheveu from './cheveu.js'
import place from './place.js'
import isao from './isao.js'

// « Ce qui manquera ». Being written: not listed in ../index.js yet.
const dedans = [...sept, 'rino', 'coeur.tane']
const nuit = entree({
  id: 'chunin',
  phases: [pince, tatons, monsieur, veillee, prenoms],
  medals: (run) => { const n = (run.vus || 0) + (run.chutes || 0) + (run.perdus || 0) + Math.floor((run.bardanes || 0) / 3); return n < 1 ? 3 : n < 4 ? 2 : 1 },
}, {
  sur: 'L’examen des chefs d’équipe',
  titre: 'Ce qui manquera',
  sous: 'Deux heures du matin. Il faut voler ce qui manque au conseil, et personne ne dit ce que c’est.',
  gens: [[...dedans, E('isao')], dedans, [E('takeru'), 'rino', E('setsu'), 'coeur.tane', E('isao')], [...sept, 'rino', E('isao')], [E('takeru'), 'rino', E('isao'), 'coeur.tomoe', 'coeur.ryota', E('shinta'), E('ginji'), E('kenta'), E('kenta2')]],
})

// Months later, in the stadium: the same exam, taken up where it stopped.
const eux = ['coeur.tomoe', 'coeur.ryota', E('shinta'), E('ginji'), E('kenta'), E('kenta2')], nous = [E('takeru'), 'rino', E('yuzu'), E('isao'), 'yorie']
const stade = entree({
  id: 'chunin',
  phases: [trois, dort, cheveu, place, isao],
  // Four things done well, and the one that cannot be done with the hands.
  medals: (run) => { const n = !!run.ensemble + !!run.silence + !!run.precis + !!run.isao; return run.tenu && n > 2 ? 3 : run.tenu || n > 1 ? 2 : 1 },
}, {
  sur: 'L’examen des chefs d’équipe',
  titre: 'Là où il s’est arrêté',
  sous: 'Un coup de trompe avait coupé l’examen en deux. Voici l’autre moitié.',
  gens: [[...nous, ...eux], [...nous, ...eux], [...nous, ...eux], [...nous, ...eux, 'zenroku'], [...nous, ...eux, 'zenroku']],
})
export default { acts: [nuit, stade] }
