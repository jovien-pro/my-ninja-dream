// Qui se tient où pendant les scènes à plusieurs. Sans ces fiches, seule la personne que l'étape
// appelle est là : les autres parleraient depuis chez elles, à l'autre bout de la ville.
// Une fiche sous condition d'étape est un séjour : pendant ce temps, la personne n'est pas chez elle.
// Les étapes commencent à zéro. Toute insertion décale les étapes suivantes.
import { spotOf } from '../../places.js'
import { L } from './lieux.js'

// Autour d'un lieu, tournés vers son centre : { qui: [a, b] }, en mètres. Dans une ville, a va vers le
// fond et b vers la droite. À Konoha, a suit x et b suit z. `si` : une condition de plus.
const pas = (n) => Math.round(n * 100) / 100
export function autour(people, lieu, scene, quete, etapes, places, si) {
  const centre = spotOf(lieu), paquet = quete.split('.')[0]
  for (const [qui, [a, b]] of Object.entries(places)) {
    const at = lieu.ward ? { ...lieu, ahead: pas(lieu.ahead + a), side: pas(lieu.side + b) } : { ...lieu, x: pas(lieu.x + a), z: pas(lieu.z + b) }
    const p = spotOf(at), quand = { any: etapes.map((n) => ({ step: [quete, n] })) }
    if (a || b) at.yaw = Math.atan2(p.x - centre.x, p.z - centre.z)
    people[paquet + '.' + qui.split('.').at(-1) + '-' + scene] = { as: qui, at, if: si ? { all: [quand, si] } : quand }
  }
}
export const people = {}
const la = (...a) => autour(people, ...a)

// Le premier soir : la foule au parapet, mouchoir en main. Mugi montre du doigt « le monsieur des
// amendes » et « la dame à la montre ». Kôsei et Sanae n'y sont pas : on ne les a pas encore rencontrés.
la(L.parapet, 'averse', 'ame.arrivee', [5, 6], {
  'ame.tetsu': [1, -4], 'ame.shizu': [1.5, 4.5], 'ame.otama': [-3.5, 2.5], 'ame.daigen': [-3.5, -2.5], 'ame.hibari': [1, -7], 'ame.bunta': [1.5, 7.5],
})
// À la grande vanne, celui qui rapporte la manivelle dépend du sort du voleur.
la(L.vanne, 'manivelle', 'ame.vanne', [5], { 'ame.kinta': [-1, 3] }, { is: ['ame.pilleurs', 'laisser'] })
la(L.vanne, 'manivelle', 'ame.vanne', [5], { 'ame.tetsu': [-1, 3] }, { is: ['ame.pilleurs', 'livrer'] })
// Sous la crue, Mugi, Daigen et Kôsei crient de loin, depuis un toit, l'eau et le quai : on les entend, exprès.
// Hisa est redescendue retenir la cloche : elle est dessous pendant la crue, puis pendant le duel. À la
// fin, elle vient boire le thé.
la(L.cloche, 'cloche', 'ame.gardien', [5, 6], { hisa: [0, 0] })
la(L.fond, 'the', 'ame.gardien', [8], { hisa: [-1.2, 2.2] })
// La lecture des noms : Dame Shizu debout contre le mur, Tetsu à la lanterne, l'écrivaine et son mari au fond.
la(L.halles, 'noms', 'ame.trois-sacs', [1], {
  'ame.shizu': [0, 5], 'ame.tetsu': [0, -3.5], 'ame.bunta': [-3.5, 3], 'ame.otama': [-3.5, -3], 'ame.hibari': [-6, -2.5], 'ame.nagi': [-6, 2.5],
  'ame.sanae': [-8.5, -1], 'ame.kosei': [-8.5, 1],
})
// Le soir où l'averse ne vient pas : tout le monde est là, et personne ne rentre.
la(L.parapet, 'sec', 'ame.trois-sacs', [2, 3, 4], {
  'ame.tetsu': [1, -4], 'ame.shizu': [1.5, 4.5], 'ame.otama': [-3.5, 2.5], 'ame.daigen': [-3.5, -2.5], 'ame.hibari': [1, -7], 'ame.bunta': [1.5, 7.5],
  'ame.sanae': [-4.5, 0],
})
la(L.parapet, 'eau', 'ame.trois-sacs', [2, 3], { 'ame.kosei': [1.5, 1.5] })
// Le bal : Daigen a porté l'enclume.
la(L.kiosque, 'bal', 'ame.bal', [6], { 'ame.daigen': [0, 3], 'ame.otama': [-3, -2.5], 'ame.nagi': [-3, 2], 'ame.hibari': [-5, -0.5] })
