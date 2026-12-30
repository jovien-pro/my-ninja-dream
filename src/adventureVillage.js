// Independent strands of Nao’s story, playable in any order, even after the oath.
export const tales = {
  ramen: {
    title: 'Un couvert de trop', person: 'Sumi', place: 'Rue commerçante', action: 'Cuisiner',
    intro: '« Le garçon du dernier tabouret commandait toujours deux bols. Un pour lui, un pour quelqu’un qu’aucun de nous n’a vu. Tu m’aides à refaire sa recette ? »',
    end: 'Sumi retourne le second bol. Sous la laque, Nao a gravé une barque et le nom de sa sœur. « Ah… Le bouillon refroidissait le temps de traverser. C’est pour ça qu’il le demandait si chaud. »',
    again: '« Tu te souviens du deuxième bol ? Désormais, les gamins de l’autre rive viennent le chercher eux-mêmes. Tu prends le service ? »',
    favor: 'Le bouillon de Sumi réduit de moitié le premier coup que tu reçois en duel.',
    after: 'Sumi sert le premier repas de la rentrée dans la cour de l’Académie.',
  },
  fishing: {
    title: 'Le fil de cuivre', person: 'Tôma', place: 'Grand pont', action: 'Pêcher',
    intro: '« Un poisson est remonté de la vallée. Regarde sa nageoire. Il a emporté un bout du filet de Nao. Aide-moi à le libérer, il pourrait nous ramener quelque chose. »',
    end: 'Tôma dénoue la maille et rend le poisson au courant. Un fil de cuivre reliait les nœuds. « Un filet qui sonne quand on ouvre les vannes. Ce gamin a fabriqué une alarme pour toute la vallée. »',
    again: '« Le gros aux écailles rouges a de nouveau mordu. On le sort pour vérifier sa nageoire ? »',
    favor: 'Le talisman en cuivre de Tôma réduit de moitié les dégâts de foudre de Kuzuri.',
    after: 'Tôma relie les filets des deux rives pour avertir les familles de la prochaine crue.',
  },
  music: {
    title: 'La note manquante', person: 'Mio', place: 'Dojo des cerisiers', action: 'Jouer en duo',
    intro: '« J’ai fabriqué les clochettes de l’Académie. Quand Nao venait ici, il jouait toujours la même phrase. J’ai appris la deuxième voix. Tu veux essayer la première ? »',
    end: 'Mio retourne sa cloche. Un mot se cache à l’intérieur. « Si je manque à l’appel, jouez ceci pour ma sœur. Elle saura que je rentre par le fleuve. »',
    again: '« Même les élèves de première année savent la fredonner. On joue ensemble ? »',
    favor: 'L’accord de Mio renforce de 10 % les techniques qui infligent des dégâts en duel.',
    after: 'Mio dirige les premières notes du concert de la vallée.',
  },
}

export const letter = '« Je pensais qu’en effaçant mon nom, ils m’enlèveraient tout. Puis Sumi m’a gardé une place. Tôma m’a prêté sa barque. Mio a joué ma chanson. Un nom sur un registre, ça se rature. Essaie donc de raturer tout un village. » — Nao'

