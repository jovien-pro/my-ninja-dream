// Qui se tient où pendant les scènes à plusieurs. Sans ces fiches, seule la personne que l'étape
// appelle est là : les autres parleraient depuis chez elles, à l'autre bout de la ville.
// Une fiche sous condition d'étape est un séjour : pendant ce temps, la personne n'est pas chez elle.
// Les étapes se comptent à partir de zéro. En ajouter une au milieu d'une quête décale celles d'ici.
// Restent sans corps, et c'est voulu : les voix du navire dans la tempête (kiri.phare 4 et 7) et
// quand il est reparti au large (kiri.osen.large), la gauchère qui crie depuis le mât (kiri.osen.passerelle), les
// fenêtres qui répondent à Osen (kiri.osen.bonsoir), Cuisine derrière son rideau (kiri.mankichi.soupe).
import { spotOf } from '../../places.js'
import { porter } from './oubli.js'

export const people = {}
const port = (ward, ahead, side, name) => ({ site: 'kiri', ward, ahead, side, name })
const pendant = (quete, etapes) => ({ any: etapes.map((n) => ({ step: [quete, n] })) })
// Autour d'un lieu, tournés vers son centre : { qui: [mètres vers le fond, mètres vers la droite] }.
// `reste` : la personne parle de là où elle est, la mise en scène ne la fait pas entrer dans le cercle.
function autour(centre, scene, si, places, plus) {
  const c = spotOf(centre)
  for (const [qui, [ahead, side]] of Object.entries(places)) {
    const at = { ...centre, ahead: centre.ahead + ahead, side: centre.side + side }, p = spotOf(at)
    if (ahead || side) at.yaw = Math.atan2(p.x - c.x, p.z - c.z)
    people['kiri.' + qui + '-' + scene] = { as: qui === 'nao' ? 'nao' : 'kiri.' + qui, at, if: si, ...plus }
  }
}
const planche = port('crane', -1, 0, 'Bas de la passerelle'), rampe = port('light', 1, 0.5, 'Rampe du phare')
const vient = { is: ['kiri.rameur', 'vient'] }

// Ofuji secoue l'escabeau de Tamae tant que personne ne s'est occupé de la quarante-deuxième lanterne.
// Elle rentre chez elle quand la rue l'attend ailleurs, ou quand Tamae a autre chose à dire.
// L'offre de kiri.lanterne (annexes.js) exclut les mêmes moments : sans Ofuji, Tamae ne propose pas la quête.
const libre = (quete) => ({ all: [{ not: { active: quete } }, { not: { done: quete } }] })
autour(port('shrine', 3, -4.6, 'Escabeau aux lanternes'), 'escabeau', { all: [
  { done: 'kiri.brume' }, libre('kiri.lanterne'), { not: porter }, { not: { step: ['kiri.voix', 3] } }, { not: { active: 'kiri.phare' } }, { not: pendant('kiri.courrier', [5, 6, 7]) },
  { not: { all: [{ done: 'kiri.chaine' }, libre('kiri.passeur')] } },
] }, { ofuji: [-1.6, 1.8] })
people['kiri.ofuji-escabeau'].chat = [{ talk: 'kiri.rue.ofuji.epingles' }]

// Le premier soir, Nao parle de dos, sans savoir qui est là. Il ne se retourne qu'à l'étape suivante.
people['kiri.nao-dos'] = { as: 'nao', at: port('crane', -8, 3.4, 'Bout du quai neuf'), if: { step: ['kiri.quai', 6] }, reste: true, turns: false }
// Mousse a tout vu depuis le bord du quai. On ne l'entend qu'à la fin, et elle parle de là-bas.
autour(port('crane', -8, 3.4, 'Bout du quai neuf'), 'guet', { step: ['kiri.quai', 7] }, { mousse: [-3, 0.6] }, { reste: true })
// Après les retrouvailles, il reste au bout du quai, face à nous, jusqu'à ce que la nuit passe.
people['kiri.nao-soir'] = { as: 'nao', at: { ...port('crane', -8, 3.4, 'Bout du quai neuf'), yaw: 3.28 }, if: { step: ['kiri.quai', 8] }, chat: [{ talk: 'kiri.rue.nao.bord' }] }
// La gauchère cogne sur le mât de l'école avant qu'on arrive avec Compas.
const mat = port('school', -12, -1, 'Mât de l’école'), marcheCompas = pendant('kiri.noms', [7, 8])
autour(mat, 'mat', { all: [{ not: 'cloche.kumo' }, marcheCompas] }, { voile: [0, 0] })
autour(mat, 'mat', { all: [{ flag: 'cloche.kumo' }, marcheCompas] }, { tsugumi: [0, 0] })
// Sa carte corrigée, Compas vient voir qui cogne, la craie à la main. Elle ne suit plus le héros.
autour(mat, 'craie', pendant('kiri.noms', [9, 10, 11, 12]), { compas: [2.8, 2.4] })

// La nuit du phare : Tamae tient quarante lanternes sur la rampe avant le combat et après la cloche.
// Entre les deux, elle est tout en haut de l'escalier : le Passeur se cache d'elle, on ne la voit pas.
autour(rampe, 'rampe', pendant('kiri.phare', [3, 4, 5, 11]), { tamae: [0, 0] })
autour(rampe, 'rampe', pendant('kiri.phare', [10]), { eikichi: [-6, 1.3] })

// Le débarquement. Mankichi crie ses prix derrière les cageots, Osen ne quitte plus la passerelle.
autour(planche, 'planche', pendant('kiri.debarquer', [3, 4, 5, 7, 8, 10]), { osen: [0, 0] })
autour(planche, 'cageots', pendant('kiri.debarquer', [2, 3, 4, 5]), { mankichi: [11, -5] })
// Le rameur : resté derrière les tonneaux, trop loin pour qu'on l'entende, ou venu sur le quai.
autour(planche, 'tonneaux', { all: [{ not: vient }, pendant('kiri.debarquer', [2, 3, 4, 5, 6, 7, 8, 9, 10])] }, { eikichi: [18, 7.5] }, { reste: true })
autour(planche, 'venu', { all: [vient, pendant('kiri.debarquer', [2])] }, { eikichi: [2.8, 2.4] })
autour(port('crane', -13, -3.5, 'Marmite du bord'), 'marmite', { all: [vient, pendant('kiri.debarquer', [3, 4, 5, 6, 7, 8, 9, 10])] }, { eikichi: [1.6, 1.1] })
// Vingt-cinq noms, et la ville qui répond. Elle reste jusqu'à ce que le quai se vide.
autour(planche, 'rappel', pendant('kiri.debarquer', [6, 7, 8, 9, 10]), {
  umeko: [4, -2.2], mankichi: [3.2, 2.2], tasuke: [5, 0.6], orin: [5.4, 2.8], oshima: [5.8, -2.6], tamae: [1.5, 4.4], ofuji: [6.6, 1.6], kansuke: [7, -1.4],
})
// Elle tend trois pièces à la mer, et personne ne peut la faire se retourner.
people['kiri.dame-quai'] = {
  name: 'Une dame', role: 'Au bout du quai', voice: 'Ne dit rien.', body: { kind: 5, seed: 231 }, turns: false,
  at: port('crane', -13, 4.5, 'Bout du quai'), if: { all: [{ is: ['kiri.choix', 'large'] }, pendant('kiri.debarquer', [9, 10])] },
}
// La chaise de Gennai : Nao appelle depuis le bout du quai, il n'est pas dans la confidence.
autour(port('crane', 3, -4.6, 'Guérite du capitaine'), 'caisses', pendant('kiri.debarquer', [11]), { nao: [-20, 7.6] }, { reste: true })
// Tsugumi aux cimes : partie devant nous dès qu'on l'a quittée, arrêtée sur la dernière marche, puis au bord, pendant qu'on siffle.
people['kiri.tsugumi-marche'] = { as: 'kiri.tsugumi', at: { site: 'kumo', ward: 'sky', ahead: 12, side: -6, name: 'Dernière marche' }, if: pendant('kiri.grive', [0, 1, 2]) }
people['kiri.tsugumi-belvedere'] = { as: 'kiri.tsugumi', at: { site: 'kumo', ward: 'sky', ahead: -8, side: 1.5, name: 'Bord du belvédère' }, if: { step: ['kiri.grive', 4] } }
// Les quelques jours chez sa sœur : elle nous quitte, et elle a déjà la place qu'elle gardera (tsugumi-kumo, kumo/gens.js).
people['kiri.tsugumi-piste'] = { as: 'kiri.tsugumi', at: { site: 'kumo', ward: 'arena', ahead: 0, side: -4.4, name: 'À la gauche de Tsubame' }, if: pendant('kiri.grive', [10, 11]) }
