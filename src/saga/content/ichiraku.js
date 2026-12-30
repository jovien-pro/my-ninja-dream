// Le repas promis au relais. Les anciennes parties n’ont pas de dessin sur le bon.
const nao = 'nao-relais'
const comptoir = { site: 'konoha', x: -0.5, z: 8, name: 'Devant Ichiraku', r: 4 }
const choix = (valeur) => ({ is: ['shinobi.service', valeur] })
const fin = (valeur) => ({ is: ['coeur.fin', valeur] })

export const quests = {
  'shinobi.demain': {
    kind: 'side', title: 'Demain, à midi', minutes: 5, auto: true,
    if: { all: [{ done: 'coeur.investiture' }, { not: { active: 'liens.nao' } }] },
    steps: [
      { kind: 'wait', hour: 0, if: { not: { hour: 0 } }, at: { site: 'konoha', x: 0, z: 96, name: 'Relais des courriers', r: 5 }, goal: 'Passe la nuit au relais. Demain, Naruto vous invite chez Ichiraku.' },
      { kind: 'talk', who: nao, talk: 'shinobi.commande', goal: 'Retrouve Nao au relais. Ayame a un message de Naruto.' },
      {
        kind: 'walk', who: nao, to: comptoir, goal: 'Traverse le pont avec Nao jusqu’à Ichiraku.',
        lines: [
          ['nao', 'Tu crois que ça se fait de doubler le Hokage ?', { mood: 'ruse' }],
          ['hero', 'À la course ou dans la file ?'],
          ['nao', 'Les deux. J’ai faim.'],
          ['hero', 'Alors pourquoi tu ralentis ?'],
          ['nao', 'Le pont. J’aime bien être là. Avec les deux clochettes.', { mood: 'joie' }],
        ],
      },
      { kind: 'talk', who: nao, at: comptoir, talk: 'shinobi.comptoir', goal: 'Parle à Nao devant Ichiraku. Naruto et Teuchi ont sorti les bols.' },
    ],
    reward: [{ give: 'bon-ichiraku' }, { bond: ['nao', 1] }],
    end: 'Trois bols vides. Trois noms au dos d’un bon.',
  },
}

export const talks = {
  'shinobi.commande': { who: nao, start: 'billet', nodes: {
    billet: {
      say: [
        ['shinobi.ayame', 'Naruto m’a demandé de livrer un pli urgent au relais. D’habitude, c’est vous qui faites ça.', { mood: 'joie' }],
        [nao, '« Au secours. » C’est signé Naruto. Il a fait un trou dans le papier avec le point.'],
        ['hero', 'Où est-il ?'],
        ['shinobi.ayame', 'Au comptoir. Il a commandé trois bols et promis de ne pas commencer sans vous. Ça fait huit minutes.', { mood: 'ruse' }],
        [nao, 'Huit minutes ? Les nouilles !'],
      ],
      pick: [
        { text: 'Dis-lui qu’il peut commencer. On arrive.', to: 'partir' },
        { text: 'Donne-lui mon œuf pour le faire patienter.', to: 'oeuf' },
      ],
    },
    partir: { say: [['shinobi.ayame', 'Il m’a dit que tu dirais ça. Il a aussi dit de te répondre que tu cours très bien.']], do: { set: ['shinobi.service', 'courir'] } },
    oeuf: { say: [[nao, 'La première décision du Hokage qui me donne envie de pleurer.', { mood: 'peine' }]], do: { set: ['shinobi.service', 'oeuf'] } },
  } },
  'shinobi.comptoir': { who: nao, start: 'bols', nodes: {
    bols: {
      say: [
        ['shinobi.naruto', 'Vous en avez mis, du temps !', { mood: 'joie', shot: 'close', direction: { action: 'salut' } }],
        ['hero', 'Tu n’as même pas séparé tes baguettes.', { if: choix('courir') }],
        ['shinobi.naruto', 'Évidemment. Si je commence tout seul, à quoi ça sert de vous avoir attendus ?', { if: choix('courir') }],
        ['hero', 'Tu as laissé mon œuf dans mon bol.', { if: choix('oeuf') }],
        ['shinobi.naruto', 'Regarde mieux. Je t’ai laissé la moitié du mien. Le tien, je l’ai mangé.', { if: choix('oeuf'), mood: 'ruse' }],
        ['shinobi.teuchi', 'Double portion d’algues à gauche. Un miso au milieu. Et le bol du Hokage, à droite.'],
        [nao, 'Tu vois, Naruto ? Même quand tout le monde se souvient de moi, je passe encore avant le Hokage.', { if: fin('rompre'), mood: 'ruse' }],
        [nao, 'Comment vous saviez, pour les algues ?', { if: fin('garder') }],
        ['shinobi.teuchi', 'Je l’ai écrit sous le bol le premier soir où j’ai eu peur d’oublier.', { if: fin('garder'), mood: 'peine' }],
        ['hero', 'Vous pouvez m’appeler {nom}.', { if: fin('porter') }],
        ['shinobi.teuchi', 'Alors, {nom}, dis-moi comment tu les aimes. Je retiendrai pour la prochaine fois.', { if: fin('porter'), mood: 'joie' }],
        ['shinobi.naruto', 'Hé ! On a oublié le plus important. Qui fait l’appel ?', { mood: 'joie' }],
      ],
      pick: [
        { text: 'Naruto Uzumaki ?', to: 'naruto' },
        { text: 'Nao ?', to: 'nao' },
        { text: '[Faire tinter les deux clochettes]', to: 'deux' },
      ],
    },
    naruto: { say: [['shinobi.naruto', 'Présent !'], [nao, 'Il a craché une nouille dans mon bol. Je le déclare présent aussi.']], to: 'fin' },
    nao: { say: [[nao, 'Présent.', { shot: 'close' }], ['hero', 'Nao ?'], [nao, 'Présent. Tu peux demander autant de fois que tu veux.', { mood: 'joie' }]], to: 'fin' },
    deux: { say: [['shinobi.naruto', 'Ça fait deux.'], [nao, 'Frappe ton bol avec tes baguettes, idiot.'], ['shinobi.naruto', 'Ah. Là, ça fait trois.', { mood: 'joie' }]], to: 'fin' },
    fin: { say: [
      ['shinobi.teuchi', 'Les bons, maintenant. Il faut que je les barre.'],
      ['shinobi.naruto', 'Barre juste le prix. Là, derrière, on a signé tous les trois.'],
      [nao, 'Et on a laissé la date.'],
      ['hero', 'Demain, à midi.', { mood: 'joie', shot: 'close' }],
    ] },
  } },
}

export const items = {
  'bon-ichiraku': { name: 'Bon d’Ichiraku', kind: 'key', text: 'Un petit trou de clou, une tache de bouillon et trois signatures serrées pour tenir sur le même bout de papier.' },
}
