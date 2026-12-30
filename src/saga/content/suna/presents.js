// Qui se tient où pendant les scènes à plusieurs. Sans ces fiches, seule la personne que l'étape
// appelle est là : les autres parleraient depuis chez elles, à l'autre bout de la ville.
// Une fiche sous condition d'étape est un séjour : pendant ce temps, la personne n'est pas chez elle.
// Les étapes se comptent à partir de zéro. En ajouter une au milieu d'une quête décale celles d'ici.
// Le jeu rapproche du héros tous ceux qui parlent à moins de 48 m. `loin` les laisse à leur place : un
// public, une fenêtre, un cri. L'image va les chercher là où ils sont.
// Celui que l'étape appelle est déjà là : pas de fiche à cette étape-là, sinon le jeu hésite entre deux corps
// et le dialogue ne s'ouvre pas quand on arrive du mauvais côté.
import { spotOf } from '../../places.js'
import { L } from './lieux.js'

export const people = {
  // Ceux qu'on affronte. L'étape du combat les pose sur place, on les voit donc avant.
  'suna.huissier': { name: 'Tadao', role: 'Huissier', voice: 'Range ses papiers dans l’ordre. Ne lève pas la voix.', body: { look: 'suna.huissier', kind: 8, seed: 10 } },
  'suna.rodeur': { name: 'Le rôdeur', role: 'Voleur de paillassons', voice: 'Nie tout, avant même la question.', body: { look: 'suna.rodeur', kind: 8, seed: 5 } },
  'suna.guetteur': { name: 'Le guetteur', role: 'Guetteur du souk', voice: 'N’a rien vu, et le répète. Regarde toujours ailleurs.', body: { look: 'suna.guetteur', kind: 8, seed: 14 } },
  'suna.dragon': { name: 'Le Dragon', role: 'Rôle muet', voice: 'N’a pas de texte, et le fait sentir.', body: { look: 'suna.dragon', kind: 1, seed: 2 } },
  'suna.ferrailleur': { name: 'Moroku', role: 'Ferrailleur', voice: 'Des boulons plein la bouche. « Mmh. »', body: { look: 'suna.ferrailleur', kind: 2, seed: 11 } },
}
const loin = { reste: true }
// Autour d'un lieu, tournés vers son centre : { qui: [pas vers le fond, pas vers la droite, 'sol' ou 'chaise' s'il est assis] }.
// Quelqu'un d'assis reste à sa place. Si c'est lui que l'étape appelle, elle nomme sa fiche : who: 'iwa.isuzu-conseil'.
function autour(lieu, scene, quete, etapes, places, plus) {
  const centre = spotOf(lieu)
  for (const [qui, [ahead, side, assis]] of Object.entries(places)) {
    const at = { ...lieu, ahead: lieu.ahead + ahead, side: lieu.side + side }, p = spotOf(at)
    if (ahead || side) at.yaw = Math.atan2(p.x - centre.x, p.z - centre.z)
    people['suna.' + qui + '-' + scene] = { as: qui, at, if: { any: etapes.map((n) => ({ step: [quete, n] })) }, ...(assis && { assis }), ...plus }
  }
}


// La foule : des voisins qu'on voit et qui ne parlent pas. { qui: [pas vers le fond, pas vers la droite, 'sol' ou 'chaise'] }.
// Les mêmes visages reviennent d'une scène à l'autre. `vers` : ce qu'ils regardent, si ce n'est pas le centre.
function foule(lieu, scene, si, places, vers = lieu) {
  const but = spotOf(vers)
  for (const [qui, [ahead, side, assis]] of Object.entries(places)) {
    const at = { ...lieu, ahead: lieu.ahead + ahead, side: lieu.side + side }, p = spotOf(at)
    at.yaw = Math.atan2(p.x - but.x, p.z - but.z)
    people['suna.' + scene + '-' + qui] = { ...voisins[qui], at, if: si, reste: true, ...(assis && { assis }) }
  }
}
const pendant = (quete, ...etapes) => ({ any: etapes.map((n) => ({ step: [quete, n] })) })
const voisins = {
  seaux: { name: 'Voisin', role: 'Porteur d’eau', voice: 'Les épaules marquées par la palanche. Ne dit rien.', body: { kind: 2, seed: 1 } },
  etoffes: { name: 'Voisine', role: 'Marchande d’étoffes', voice: 'Touche la manche de tout le monde. Ne dit rien.', body: { kind: 1, seed: 3 } },
  ancien: { name: 'Voisin', role: 'Ancien du souk', voice: 'Arrive le premier et garde les meilleures places. Ne dit rien.', body: { kind: 3, seed: 5 } },
  chamelier: { name: 'Voisin', role: 'Chamelier', voice: 'Sent la chamelle, et le sait. Ne dit rien.', body: { kind: 8, seed: 1 } },
  tisserande: { name: 'Voisine', role: 'Herboriste', voice: 'Un brin de quelque chose aux lèvres. Ne dit rien.', body: { kind: 9, seed: 4 } },
  apprenti: { name: 'Voisin', role: 'Apprenti menuisier', voice: 'Il devrait être à l’atelier. Ne dit rien.', body: { kind: 6, seed: 3 } },
  pain: { name: 'Voisine', role: 'La dame du fond', voice: 'Laisse toujours son pain. Ne dit rien.', body: { kind: 7, seed: 4 } },
  menuisier: { name: 'Voisin', role: 'Menuisier', voice: 'Regarde les pieds des chaises. Ne dit rien.', body: { kind: 6, seed: 6 } },
}
// Midi, la place : ceux qui sont venus voir qui s'assoit.
foule(L.place, 'midi', pendant('suna.eau', 3, 4, 5), {
  seaux: [-7, -6, 'chaise'], etoffes: [-7, 6, 'chaise'], chamelier: [6.5, 7, 'chaise'], tisserande: [6.5, -6.5, 'chaise'], ancien: [-11, -3.5, 'chaise'], pain: [-10.5, 2.6, 'chaise'], apprenti: [10.5, 4.5, 'chaise'], menuisier: [10.5, -4.5, 'chaise'],
})
// Les bancs du concours, la salle du petit théâtre, le service du soir chez Masae.
foule(L.foire, 'bancs', pendant('suna.menteurs', 5, 6), {
  ancien: [-4.7, -2.5, 'chaise'], etoffes: [-3, 3, 'chaise'], seaux: [4.5, -4.5, 'chaise'], pain: [3.6, 3.8, 'chaise'], chamelier: [0, 6, 'chaise'], apprenti: [-7, 0, 'chaise'],
})
foule(L.theatre, 'salle', pendant('suna.theatre', 5, 7, 8), { ancien: [-6, 3.5, 'chaise'], etoffes: [-6, -3.5, 'chaise'], menuisier: [4.5, 6, 'chaise'], pain: [4.5, -6, 'chaise'], seaux: [-8.5, 1.5, 'chaise'] })
// Pendant l'acte un, Monpei souffle depuis le bord : la scène est au Dragon.
autour(L.theatre, 'souffleur', 'suna.theatre', [7], { monpei: [1, 4] }, loin)
foule(L.soupe, 'clients', pendant('suna.piment', 5, 6, 7, 8), { seaux: [-3.5, 2.5, 'chaise'], ancien: [-4.5, -1.5, 'chaise'], chamelier: [3.5, 3, 'chaise'], menuisier: [0, 5, 'chaise'], pain: [6.5, 0, 'chaise'] })

// Le matin de la farine : Tobio dort là aussi.
autour(L.maison, 'matin', 'suna.atelier', [9], { tobio: [0, -3] })
// La fontaine crache du sable, Masae crie dessus.
autour(L.fontaine, 'sable', 'suna.maree', [1], { masae: [-3, 0] })
// Le ferrailleur a la bouche pleine de boulons : Tobio traduit.
autour(L.duelVanne, 'boulons', 'suna.maree', [5], { tobio: [-4.5, -2] })
// La nuit de la voûte, puis l'aube : Neri ne quitte pas la tranchée.
autour(L.tranchee2, 'voute', 'suna.maree', [7, 8, 9], { neri: [-3, 0] })
// Derrière l'orgue, une fois la vague passée, Tobio ne redescend plus. Le lendemain, il lit par-dessus l'épaule.
// Neri l'a assis là avant le duel : il s'écarte avec les témoins, et il raconte.
autour(L.duelCloche, 'duel', 'suna.cloche', [6], { tobio: [-4, -5], neri: [-5, 1] })
autour(L.cloche, 'orgue', 'suna.cloche', [7, 8], { tobio: [0, -3, 'sol'], neri: [-3, 0] })
// Pendant la vague, elle ne le lâche pas des yeux.
autour(L.duelCloche, 'corde', 'suna.cloche', [5], { kanbei: [0, 0], neri: [-3, 0] })
autour(L.tasses, 'muret', 'suna.eau', [1], { tobio: [0, -3] })
// La place : d'abord la dispute, puis toute la ville devant les vingt-trois chaises.
autour(L.place, 'dispute', 'suna.eau', [2], { rino: [-3, 0], kanbei: [0, -3], shigeto: [-1.5, 3] })
autour(L.place, 'vote', 'suna.eau', [3, 4], { kanbei: [-3, 0] })
autour(L.place, 'chaises', 'suna.eau', [3, 4, 5], {
  tobio: [0, 3], rino: [-3, -2.5],
  shigeto: [-6, 0], fusa: [-9, 0, 'chaise'], kichi: [0, -9, 'chaise'], hokusen: [0, 9, 'chaise'], sawa: [9, 0, 'chaise'],
})
// Ceux-là répondent depuis leur chaise : personne ne vient se ranger autour de Neri.
autour(L.place, 'assis', 'suna.eau', [3, 4, 5], { gonza: [0, -4], okume: [4, 0, 'chaise'], masae: [-4, 3, 'chaise'], heikichi: [3, -4, 'chaise'] }, loin)
// Le départ. Neri attend déjà pendant que Tobio porte les bagages.
autour(L.porte, 'depart', 'suna.eau', [16, 17], { neri: [0, 0], ririka: [-3, 0], rino: [3, 0], zenkichi: [-9, 0] })

// Neri au bord du trou, Heikichi au bord de son banc : l'étape appelle ces fiches-là.
autour(L.trappe, 'trou', 'suna.galerie', [2], { neri: [0, 0, 'sol'] })
autour(L.soinsBanc, 'banc', 'suna.lit', [1], { heikichi: [0, 0, 'chaise'] })

// Annexes. Leur première étape attend le jour, quand on arrive de nuit.
autour(L.soupe, 'chaise', 'suna.piment', [8], { heikichi: [-3, 0] })
// La salle répond à Monpei depuis ses bancs. Neri est au fond : elle ne devait pas venir.
autour(L.foire, 'concours', 'suna.menteurs', [5, 6], { gonza: [-2.5, -2, 'chaise'], kichi: [-2.5, 2, 'chaise'], fusa: [2, -2.5, 'chaise'], zenkichi: [2, 3, 'chaise'], neri: [0, -5] }, loin)
// Sawa tient la garde, allongée dans le lit d'à côté.
autour(L.dortoir, 'garde', 'suna.lit', [9], { sawa: [-2.5, 0, 'lit'] }, loin)
// Le reste du temps, Fusa et Kichi se crient dessus par-dessus la rue (voir gens.js). Deux fois, elles font les quatre pas.
autour(L.souk, 'verdict', 'suna.tapis', [4], { fusa: [0, 0], kichi: [-2.5, 0] })
autour(L.souk, 'ourlet', 'suna.tapis', [7], { kichi: [0, 0], fusa: [0, 1.4] })
autour(L.stele, 'banniere', 'suna.tapis', [8], { fusa: [-3, 0], kichi: [0, -3] })
// Le public du petit théâtre, et Heikichi qui souffle.
autour(L.theatre, 'public', 'suna.theatre', [5, 6, 7, 8], { heikichi: [-3, 0], zenkichi: [0, 7, 'chaise'], ririka: [7, 0, 'chaise'] })
autour(L.theatre, 'troisieme-rang', 'suna.theatre', [5, 6, 7, 8], { masae: [-6, 0, 'chaise'], okume: [0, -6, 'chaise'] }, loin)
autour(L.coulisses, 'rideau', 'suna.theatre', [9], { heikichi: [0, -3] })
