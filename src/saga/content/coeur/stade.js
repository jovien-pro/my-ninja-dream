// L'examen des chefs d'équipe reprend au stade, là où le cor l'avait coupé. Trois manches : une qui
// se bat, un qui ne veut plus, un qui n'a pas pu venir. Alors Isao se lève.
// Toute la soirée se joue dans src/saga/examens/chunin (acte 2), qui lit d'ici, par leur nom :
// coeur.yorie.forfait, coeur.isao.garde, moitie, tombe, gagne, et le combat coeur.isao. Ne pas
// renommer ces scènes ni leurs nœuds. La première manche laisse quatre faits :
//   chunin.trois  ensemble, quittes, tard     la bardane lancée à trois avec Kenta
//   chunin.dort   gagne, perdu                le duel sans bruit, autour de Shinta qui dort
//   chunin.silence oui, non, rien             personne n'a réveillé Shinta, il a fallu balayer, ou il ne s'est rien passé
//   chunin.quart  takeru, rino, setsu         l'épaule choisie pour dormir, au refuge (première partie)
//   chunin.tomoe  tenu, esquive               le visage laissé devant le poing de Tomoe, ou retiré
//   chunin.ryota  poing, mains                le poing arrêté devant lui, ou jamais levé
//   chunin.isao   gagne, leve                 le duel gagné, ou la main levée après trois défaites
// Une manche passée après trois échecs n'en laisse aucun : tout se tient aussi sans eux.
// Sa règle de combat (combat/guardians.js, « lecon ») se dit ici : il demande les mains, puis le
// souffle, puis les deux. Le milieu du duel ouvre la dernière partie.
const quartier = (ward, ahead, side, name, more) => ({ site: 'konoha', ward, ahead, side, name, ...more })
// Dix mètres de sol plat tout autour : mesuré.
export const PISTE = quartier('arena', -2, 0, 'Milieu du stade', { r: 4 })

export const people = {
  'coeur.tomoe': {
    name: 'Tomoe', role: 'Candidate d’en face', body: { kind: 4, seed: 207 },
    voice: 'Revient d’une guerre et trouve le règlement reposant. Pratique, étonnée par la politesse.',
  },
  'coeur.ryota': {
    name: 'Ryôta', role: 'Candidat d’en face', body: { kind: 2, seed: 219 },
    voice: 'Grand, doux, a répété sa phrase tout le long du chemin. Ne lève plus la main sur personne.',
  },
}

const seul = (who, text, mood) => ({ who, start: 'a', nodes: { a: { say: [[who, text, { mood }]] } } })
const tenue = (v) => ({ is: ['isao.duel', v] })
const tenu = { is: ['chunin.tomoe', 'tenu'] }, esquive = { is: ['chunin.tomoe', 'esquive'] }
const bardane = (who) => ({ who, start: [{ if: { is: ['chunin.trois', 'ensemble'] }, to: 'ensemble' }, { if: { is: ['chunin.trois', 'quittes'] }, to: 'quittes' }, { if: { is: ['chunin.trois', 'tard'] }, to: 'tard' }, 'a'], nodes: {
  ensemble: { say: [[who, 'J’ai ramassé les deux bardanes. On n’arrive plus à les séparer. Je crois que je vais les laisser comme ça.', { mood: 'joie' }]] },
  quittes: { say: [[who, 'Ta bardane est restée sur mon manteau. On m’a proposé de l’enlever. J’ai dit : pas encore.', { mood: 'joie' }]] },
  tard: { say: [[who, 'J’écoute encore si le cor sonne. Il ne sonne pas. Je continue quand même, c’est agréable.', { mood: 'calme' }]] },
  a: { say: [[who, 'Au col, on avait compté jusqu’à deux. Trois jours de marche pour entendre la suite.', { mood: 'ruse' }]] },
} })
export const talks = {
  // Première manche en secours : si l’examen n’est pas là, monde/arena.js joue coeur.tomoe,
  // coeur.yorie.forfait, puis coeur.isao. Aucune étape ne nomme ces trois scènes.
  'coeur.tomoe.garde': { who: 'coeur.tomoe', start: 'a', nodes: {
    a: {
      say: [
        ['coeur.tomoe', 'On s’est déjà vus. Au col. Tu m’as arraché une faucille des mains, et tu as dit pardon.', { mood: 'doute' }],
        ['hero', 'Elle vous a manqué ?'],
        ['coeur.tomoe', 'Elle est à ma tante. J’ai eu des ennuis.', { mood: 'ruse' }],
        ['yorie', 'Première manche. On ne vise pas les bandages, on ne vise pas les visages, et on s’arrête quand je pose mon tricot.'],
        ['coeur.tomoe', 'Des règles. Si tu savais comme ça m’a manqué.', { mood: 'épuisé', shot: 'close' }],
      ],
    },
  } },
  'coeur.tomoe.assise': { who: 'coeur.tomoe', start: 'a', nodes: {
    a: {
      say: [
        ['coeur.tomoe', 'Bon. Je suis par terre. Et quand on tombe, ici, quelqu’un vient demander si ça va ?', { mood: 'épuisé' }],
        ['hero', 'Ça va ?'],
        ['coeur.tomoe', 'Voilà. C’est exactement de ça que je parle.', { mood: 'joie', shot: 'close' }],
      ],
    },
  } },
  'coeur.tomoe.debout': { who: 'coeur.tomoe', start: 'a', nodes: {
    a: { say: [['coeur.tomoe', 'On recommence ? Je n’avais encore jamais rien gagné sans que quelqu’un pleure. J’aimerais m’habituer.', { mood: 'joie' }]] },
  } },

  // Deuxième et troisième manches.
  'coeur.yorie.forfait': { who: 'yorie', start: 'a', nodes: {
    a: {
      say: [
        ['yorie', 'Première manche. Personne n’a visé les bandages. Je tricote mieux quand on m’obéit.', { mood: 'joie', if: { not: 'chunin.tomoe' } }],
        ['yorie', 'Première manche. J’ai posé mon tricot pour la regarder. Ne le lui dites pas, il se croit indispensable.', { mood: 'joie', if: { flag: 'chunin.tomoe' } }],
        ['yorie', 'Dans la case du résultat, Yuzu n’a rien écrit. Elle a encadré le rien, à la règle. J’ai contresigné.', { mood: 'ruse', if: tenu }],
        ['yorie', 'Dans la case du résultat, Yuzu a écrit : « Avant le un. » C’est le plus petit chiffre jamais rendu dans ce stade.', { mood: 'ruse', if: esquive }],
        ['yorie', 'Deuxième manche. Ryôta.'],
        ['coeur.ryota', 'Je suis là. J’ai marché trois jours pour le dire en face. Je ne lève plus la main sur personne.', { mood: 'peur', shot: 'close' }],
        ['yorie', 'Vous savez ce que cela vous coûte ?'],
        ['coeur.ryota', 'Une ligne sur ma sacoche. Au col, j’ai assommé un monsieur avec une marmite. Quand il s’est réveillé, il a demandé si la soupe était sauvée.', { mood: 'peine' }],
        ['takeru', 'Toi, tu viens t’asseoir avec nous. Pousse-toi, Rinô. Encore. Il est large.', { mood: 'joie' }],
        ['yorie', 'Troisième manche. Sadao.'],
        ['yorie', 'Sadao ?', { mood: 'doute', shot: 'wide' }],
        ['coeur.tomoe', 'Il est resté couché là-haut. Sa jambe est en trois morceaux. Il a fait demander si on pouvait l’attendre.', { mood: 'peine' }],
        ['yorie', 'Le règlement ne sait pas attendre. L’absent perd, le présent gagne. Vous n’avez plus rien à faire. Félicitations.', { mood: 'calme' }],
      ],
      pick: [
        { text: 'Non. Je ne gagne pas contre quelqu’un qui n’est pas là.', to: 'non' },
        { text: '[Regarder la place vide]', to: 'place' },
        { text: 'Alors attendons-le.', to: 'attendre' },
      ],
    },
    non: { say: [['yorie', 'Vous refusez une victoire. Le règlement n’a pas prévu cela non plus. Il est très court, finalement.', { mood: 'ruse' }]], to: 'fin', do: { set: ['isao.stade', 'non'] } },
    place: {
      say: [
        ['rino', 'Vous avez vu ? Personne ne s’est mis dedans. On s’est tous poussés, et on ne s’est rien dit.', { mood: 'peine', if: { not: 'chunin.trois' } }],
        ['rino', 'Une écharpe, un bol, une flûte. Il y a des places comme ça dans tous les rangs. On s’est poussés. Takeru a dit bonsoir à l’écharpe.', { mood: 'peine', if: { flag: 'chunin.trois' } }],
        ['yorie', 'J’ai vu. J’ai failli compter une personne de trop. Cela devient une habitude.', { mood: 'peur' }],
      ],
      to: 'fin', do: { set: ['isao.stade', 'place'] },
    },
    attendre: { say: [['yorie', 'Jusqu’au printemps ? J’ai de la laine pour deux soirs.', { mood: 'ruse' }], ['hero', 'Alors donnez-moi quelqu’un d’autre. Mais quelqu’un.']], to: 'fin', do: { set: ['isao.stade', 'attendre'] } },
    fin: {
      say: [
        ['isao', 'Moi.', { mood: 'calme', shot: 'close' }],
        ['yorie', 'Asseyez-vous, Isao. Vous êtes l’examinateur.'],
        ['isao', 'C’est bien ce qui me gêne. Il y a dix ans, j’ai examiné quelqu’un sans lever la tête.', { mood: 'peine' }],
        ['isao', 'Cette fois, je veux voir de près. À peu près d’ici.', { mood: 'ruse' }],
        ['takeru', 'Il va se battre ? Isao ? Il se fait mal au dos quand il ramasse une craie !', { mood: 'peur' }],
        ['isao', 'Takeru. Assis.'],
        ['rino', 'Tu t’es assis.', { mood: 'joie' }],
        ['takeru', 'Je sais. Je ne sais pas pourquoi.', { mood: 'peur' }],
        ['yorie', 'Rien ne l’interdit. J’ai lu vite. Troisième manche.', { mood: 'ruse' }],
      ],
    },
  } },

  // Le duel.
  'coeur.isao.garde': { who: 'isao', start: 'a', nodes: {
    a: {
      say: [
        ['isao', 'Je vais te demander deux choses. Tes mains, et ton souffle. Réponds à la question posée, pas à celle que tu préfères.', { mood: 'calme' }],
        ['hero', 'Et si je me trompe ?'],
        ['isao', 'Je souligne.', { mood: 'ruse' }],
        ['isao', 'Et ne compte pas sur la victoire pour avoir ma signature. Ito gagnait tout le temps.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: 'Vous allez vous faire mal.', to: 'mal' },
        { text: 'Ne me ménagez pas.', to: 'franc' },
        { text: 'Et si je perds ?', to: 'perds' },
      ],
    },
    mal: { say: [['isao', 'C’est probable. J’ai annulé mes cours de demain. Les enfants étaient ravis, ça m’a vexé.', { mood: 'ruse' }]], to: 'fin', do: { set: ['isao.duel', 'mal'] } },
    franc: { say: [['isao', 'On ne me l’avait jamais demandé. D’habitude, on me demande si c’est noté.', { mood: 'joie' }], ['hero', 'C’est noté ?'], ['isao', 'Évidemment.', { mood: 'ruse' }]], to: 'fin', do: { set: ['isao.duel', 'franc'] } },
    perds: { say: [['isao', 'On recommence. C’est tout l’intérêt d’une école. Dehors, on ne recommence pas.', { mood: 'peine' }]], to: 'fin', do: { set: ['isao.duel', 'perds'] } },
    fin: {
      say: [
        ['rino', 'On est là !', { mood: 'joie', shot: 'wide' }],
        ['takeru', 'Tous les deux ! Frappe-le poliment !', { mood: 'joie' }],
        ['isao', 'Qu’est-ce que tu regardais, derrière toi ?', { mood: 'doute' }],
        ['hero', 'Rien. Allez-y.'],
        ['isao', 'Hm.', { mood: 'doute', shot: 'close' }],
      ],
    },
  } },
  'coeur.isao.moitie': { who: 'isao', start: 'a', nodes: {
    a: {
      say: [
        ['isao', 'Attends. Non, n’attends pas. Si, attends. J’ai trente ans de craie dans les poumons.', { mood: 'épuisé' }],
        ['isao', 'Tu avais raison, ça fait mal. Ici, surtout. Et là, mais là, c’était avant toi.', { mood: 'ruse', if: tenue('mal') }],
        ['isao', 'Je ne te ménage pas. Je le précise, parce que vu d’en face, ça ne doit plus sauter aux yeux.', { mood: 'épuisé', if: tenue('franc') }],
        ['isao', 'Tu m’as demandé ce qui arrive quand on perd. Moi, j’ai oublié de demander à Ito ce qu’elle faisait quand elle gagnait.', { mood: 'peine', if: tenue('perds') }],
        ['isao', 'Elle, c’est là qu’elle s’arrêtait. Elle avait gagné, alors elle me tournait le dos pour saluer. Et moi, j’applaudissais.', { mood: 'peine', shot: 'close' }],
        ['isao', 'Donc je continue. La suite de la leçon, je ne l’ai jamais donnée à personne.', { mood: 'peur' }],
        ['isao', 'Tes mains et ton souffle, ensemble. Comme quand on porte quelqu’un, et qu’il faut encore lui parler pour qu’il reste réveillé.', { mood: 'calme' }],
        ['hero', 'Vous allez tenir ?'],
        ['isao', 'Je suis professeur. Je tiens jusqu’à la cloche.', { mood: 'ruse' }],
      ],
    },
  } },
  'coeur.isao.tombe': { who: 'isao', start: 'a', nodes: {
    a: {
      say: [
        ['isao', 'Stop. Stop. Je lève la main.', { mood: 'épuisé' }],
        ['isao', 'En trente ans, c’est la première fois que je la lève dans ce sens-là.', { mood: 'joie', shot: 'close' }],
        ['yorie', 'Troisième manche. Un élève debout, un professeur assis. C’est à peu près le but du métier.', { mood: 'ruse' }],
        ['zenroku', 'Caporal a baissé la tête devant la place de Sadao. Elle ne fait ça que pour les gens qui manquent. Je ne lui ai rien appris.', { mood: 'doute' }],
        ['isao', 'Laisse-moi cinq minutes, et viens au vestiaire. Je ne signe pas par terre. J’ai ma dignité, elle a roulé quelque part par là.', { mood: 'ruse' }],
        ['takeru', 'Je peux me lever, maintenant ?', { mood: 'doute', shot: 'close' }],
        ['isao', 'Non.', { mood: 'joie' }],
      ],
    },
  } },
  'coeur.isao.gagne': { who: 'isao', start: 'a', nodes: {
    a: {
      say: [
        ['rino', 'Rien de cassé. J’ai vérifié deux fois, il y a du monde qui regarde.', { mood: 'ruse' }],
        ['isao', 'Debout. Doucement. Voilà. Ici, un zéro, je le mets au crayon. Souffle, et reviens.', { mood: 'calme' }],
      ],
    },
  } },

  // Ce que disent ceux qui attendent au bord de la piste.
  'coeur.stade.takeru': { who: 'takeru', start: 'a', nodes: { a: { say: [
    ['takeru', 'Tu as dormi sur mon épaule, au refuge. Il reste un creux. Je ne me plains pas, j’y pose mes beignets.', { mood: 'joie', if: { is: ['chunin.quart', 'takeru'] } }],
    ['takeru', 'J’ai gardé deux beignets. Un pour toi si tu gagnes, un pour moi si tu perds. J’ai beaucoup réfléchi, c’est juste.', { mood: 'ruse' }],
  ] } } },
  'coeur.stade.rino': { who: 'rino', start: 'a', nodes: { a: { say: [
    ['rino', 'Au refuge, tu as parlé en dormant sur mon épaule. Je n’ai rien noté. Enfin, presque rien.', { mood: 'ruse', if: { is: ['chunin.quart', 'rino'] } }],
    ['rino', 'Setsu m’a reparlé de son épaule, celle du refuge. Elle a cherché l’article toute la semaine. Je crois que ça lui a plu.', { mood: 'ruse', if: { is: ['chunin.quart', 'setsu'] } }],
    ['rino', 'J’ai trois bandages et une attelle. Choisis un endroit du corps, et essaie de t’y tenir.', { mood: 'ruse' }],
  ] } } },
  'coeur.stade.kuzuri': seul('kuzuri', 'Merci de contourner mon coussin. Quatorze appuis à gauche, neuf à droite. Ta jambe droite fatigue. À ta place, je le signalerais.', 'calme'),
  'coeur.stade.phrase': seul('coeur.ryota', 'C’est bientôt à moi ? Je ne suis pas pressé. J’ai une phrase à dire, je la répète depuis le col.', 'peur'),
  'coeur.stade.beignet': seul('coeur.ryota', 'Ça y est, je l’ai dite. J’ai les jambes en coton. Et on m’a donné un beignet, comme si j’avais gagné.', 'joie'),
  'coeur.stade.mouchoir': seul('takeru', 'J’ai applaudi avec un mouchoir. Sans crier. Tu peux demander, il y a deux cents témoins, et aucun n’a fait de bruit.', 'joie'),
  'coeur.stade.assis': seul('takeru', 'Isao m’a dit « assis », et je me suis assis. Devant tout le stade. Si Kaede l’apprend, elle va essayer.', 'peur'),
  'coeur.stade.pouls': seul('rino', 'Shinta dort pour de vrai. Pouls lent, bouche ouverte. C’est mon plus beau résultat de la soirée, et je n’ai rien fait.', 'joie'),
  'coeur.stade.lit': { who: 'coeur.ryota', start: 'a', nodes: { a: { say: [
    ['coeur.ryota', 'Ton poing s’est arrêté devant moi. J’avais fermé les yeux. J’ai entendu Takeru mâcher, et j’ai su que ça irait.', { mood: 'joie', if: { is: ['chunin.ryota', 'poing'] } }],
    ['coeur.ryota', 'Tu n’as pas levé la main non plus. Yorie a cherché notre ligne dans le règlement. Il n’y en avait pas. Elle l’a écrite.', { mood: 'joie', if: { is: ['chunin.ryota', 'mains'] } }],
    ['coeur.ryota', 'J’ai porté Shinta jusqu’à un vrai lit. Il a demandé si c’était fini. J’ai dit oui. D’habitude, je mentais.', { mood: 'joie', if: { flag: 'chunin.dort' } }],
  ] } } },
  'coeur.stade.main': { who: 'coeur.tomoe', start: [{ if: tenu, to: 'tenu' }, { if: esquive, to: 'esquive' }, 'a'], nodes: {
    tenu: { say: [['coeur.tomoe', 'Tu n’as pas bougé. Depuis, je regarde ma main. On dirait qu’on vient de me la rendre.', { mood: 'joie' }]] },
    esquive: { say: [['coeur.tomoe', 'Tu as bien fait de reculer, j’aurais reculé aussi. Mais elle s’est arrêtée. Toute seule. Elle ne m’avait même pas prévenue.', { mood: 'joie' }]] },
    a: { say: [['coeur.tomoe', 'On m’a demandé trois fois si ça allait. À la troisième, j’ai vérifié. Ça va.', { mood: 'joie' }]] },
  } },
  'coeur.stade.regle': { who: 'examen.yuzu', start: [{ if: tenu, to: 'tenu' }, { if: esquive, to: 'esquive' }, 'a'], nodes: {
    tenu: { say: [['examen.yuzu', 'Ma règle a perdu son zéro quand j’avais six ans. Je l’ai retrouvé ce soir. Il était entre son poing et vous.', { mood: 'joie' }]] },
    esquive: { say: [['examen.yuzu', 'Avant le un, ma règle est cassée. Sa main s’est arrêtée juste là, dans le morceau qui manque. Je voulais que vous le sachiez.', { mood: 'calme' }]] },
    a: { say: [['examen.yuzu', 'J’ai compté les gens, puis les places gardées pour quelqu’un. Je n’ai pas su quoi faire de la seconde colonne.', { mood: 'peine' }]] },
  } },
  'coeur.stade.ginji': { who: 'examen.ginji', start: [{ if: { flag: 'chunin.dort' }, to: 'dort' }, 'a'], nodes: {
    dort: { say: [['examen.ginji', 'Dort encore.', { mood: 'joie' }]] },
    a: { say: [['examen.ginji', 'Bien.', { mood: 'calme' }]] },
  } },
  // L'écharpe choisie au col décide lequel des deux Kenta était en face.
  'coeur.stade.bardane': bardane('examen.kenta'), 'coeur.stade.bardane2': bardane('examen.kenta2'),
  'coeur.stade.prenom': seul('examen.kenta', 'Quelqu’un a crié « Vas-y, Kenta ! » dans les gradins. J’y suis allé. Ce n’était pas moi.', 'doute'),
  'coeur.stade.prenom2': seul('examen.kenta2', 'Quelqu’un a crié « Kenta ! » dans les gradins. On s’est retournés à quatre. On va dîner ensemble.', 'joie'),
  'coeur.stade.tomoe': seul('coeur.tomoe', 'Votre professeur, il se bat souvent ? Il a remonté ses manches comme un monsieur qui va faire la vaisselle.', 'doute'),
}

export const foes = {
  'coeur.tomoe': { name: 'Tomoe', school: 'porter', level: 2, person: 'coeur.tomoe', intro: 'coeur.tomoe.garde', win: 'coeur.tomoe.assise', lose: 'coeur.tomoe.debout' },
  // Phases, attaques et réglages : combat/guardians.js, « isao ».
  'coeur.isao': { name: 'Isao, maître de l’école', school: 'master', level: 6, boss: true, person: 'isao', intro: 'coeur.isao.garde', half: 'coeur.isao.moitie', win: 'coeur.isao.tombe', lose: 'coeur.isao.gagne' },
}
