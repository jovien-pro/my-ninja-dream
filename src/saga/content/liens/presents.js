// Qui se tient où pendant les scènes à plusieurs des quêtes de lien. Mode d'emploi : ../ame/presents.js.
import { autour } from '../ame/presents.js'
import { L } from '../ame/lieux.js'
import { V, S } from './lieux.js'

export const people = {}
const la = (...a) => autour(people, ...a)

// Les caisses de Kaede : elle ne quitte pas la borne tant que Sakuzô compte.
la(V.borne, 'borne', 'liens.kaede', [4, 5], { kaede: [-2.6, 0.8] })
// Nao épluche dans la cour, sous le nez de Mio, puis sert toute la tablée.
la({ ...V.cour, z: 84 }, 'cour', 'liens.nao', [3], { nao: [2, 2] })
la(V.table, 'epluchures', 'liens.nao', [4, 5], { nao: [-1, -2.4] })
la(V.table, 'service', 'liens.nao', [6], { nao: [-1, -2.4], kaede: [-1, 2.6], genjiro: [-3, 1.6], heita: [-3, -1] })
// Le maître juge le vase avec les pouces.
la(S.atelier, 'vase', 'liens.neri', [5], { hokusen: [0, 2.6] })
// Le vote au kiosque.
la(L.kiosque, 'vote', 'liens.hisa', [2], {
  'ame.tetsu': [0, 3], 'ame.otama': [-3, -2], 'ame.mugi': [-2.6, 1.2], 'ame.bunta': [0, -3], 'ame.daigen': [-5, 2.5], 'ame.nagi': [-5, -1],
})
