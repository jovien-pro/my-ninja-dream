// Liens 1 à 4 : Kaede, Rinô, Takeru et Nao. Tout se joue autour du relais et dans le village.
import { V } from './lieux.js'
import { porter, rompre } from '../ame/oubli.js'

export const talks = {
  // ——— Kaede ———
  'liens.kaede.inventaire': { who: 'kaede', start: 'a', nodes: {
    a: {
      say: [
        ['kaede', 'Cent huit. Cent neuf. Ne parle pas.'],
        ['hero', 'On a fait l’inventaire au printemps.'],
        ['kaede', 'Voilà. Tu as parlé. Il faut recommencer.', { mood: 'colère' }],
        ['hero', 'Recommencer quoi ?'],
        ['kaede', 'L’inventaire. Avec toi, aujourd’hui. J’ai déjà sorti la charrette.', { mood: 'doute' }],
        ['hero', 'Une charrette. Pour compter des ficelles.'],
        ['kaede', 'Il en manque une.', { mood: 'peur' }],
      ],
      pick: [
        { text: 'Une ficelle. Vous avez prévenu la tour ?', to: 'oui', do: { bond: ['kaede', 1] } },
        { text: 'Vous ne dormez plus, Kaede.', to: 'dort', do: { bond: ['kaede', 1] } },
        { text: 'Comptez sans moi, j’ai un sac à vider.', to: 'non' },
      ],
    },
    dort: { say: [['kaede', 'Si. Assise. On gagne du temps au réveil.', { mood: 'épuisé' }]], to: 'oui' },
    oui: { say: [['kaede', 'Trois coins à vérifier. La liste est sur le comptoir. Ne lis que ce qui n’est pas rayé.', { mood: 'peur' }]], do: { start: 'liens.kaede' } },
    non: { say: [['kaede', 'Bien sûr. Ça ne presse pas. Ça fait dix ans que ça ne presse pas.', { mood: 'épuisé' }]] },
  } },
  'liens.kaede.colis': { who: 'kaede', start: 'a', nodes: {
    a: {
      say: [
        ['kaede', 'Colis non réclamés. Je lis, tu vérifies. Un parapluie.'],
        ['hero', 'Un parapluie.'],
        ['kaede', 'Un jambon.'],
        ['hero', 'Une ficelle, avec une odeur.'],
        ['kaede', 'Voilà la ficelle.', { mood: 'joie' }],
        ['kaede', 'Une caisse marquée « fragile, vivant ». Déposée il y a six ans.'],
        ['hero', 'Elle est ouverte. De l’intérieur.'],
        ['kaede', 'Raye-la. Et si tu croises un furet, dis-lui qu’il me doit le port.'],
        ['kaede', 'Un cor de chasse pour un monsieur Tobei. Il a déménagé.'],
        ['hero', 'Où ça ?'],
        ['kaede', 'Loin de celui qui lui envoyait le cor.', { mood: 'ruse' }],
        ['hero', 'Il reste la caisse du fond. Celle qui boude.'],
        ['kaede', 'Elle prend l’humidité. On porte les archives chez Sakuzô, à la vieille borne. Toutes. C’est sec, chez lui.', { mood: 'doute' }],
        ['hero', 'On demande ce qu’on porte. C’est votre règle, maintenant.', { if: { flag: 'coeur.feuilles' } }],
        ['kaede', 'Du papier. C’est une très bonne règle. Je la regrette déjà.', { if: { flag: 'coeur.feuilles' }, mood: 'ruse' }],
      ],
      pick: [
        { text: 'C’est sec ici aussi.', to: 'sec' },
        { text: 'Vingt-six caisses, pour une qui boude ?', to: 'toutes' },
      ],
    },
    sec: { say: [['kaede', 'Tu veux discuter avec le toit, ou charger la charrette ?', { mood: 'ruse' }]], to: 'fin', do: { set: ['liens.kaede.pretexte', 'sec'] } },
    toutes: { say: [['kaede', 'Une caisse toute seule sur une charrette, ça fait parler. Vingt-six, c’est un déménagement. Personne ne pose de question à un déménagement.']], to: 'fin', do: { set: ['liens.kaede.pretexte', 'toutes'] } },
    fin: { say: [['kaede', 'Et garde ta clochette. Je sais qu’on l’enlève pour porter. Garde-la.', { mood: 'peur', shot: 'close' }]] },
  } },
  'liens.sakuzo.carnet': { who: 'liens.sakuzo', start: 'a', nodes: {
    a: {
      say: [
        ['liens.sakuzo', 'Quatre roues. Une patronne. Un courrier. Vingt-six caisses, pas un coin abîmé. J’ai vu des mariages moins bien tenus.', { if: { is: ['epreuve.liens.kaede', 3] }, mood: 'joie' }],
        ['liens.sakuzo', 'Quatre roues. Une patronne. Un courrier. Vingt-cinq caisses et une oie, assise sur la vingt-sixième. Je ne juge pas, je compte.', { if: { is: ['epreuve.liens.kaede', 1] }, mood: 'doute' }],
        ['liens.sakuzo', 'Quatre roues. Une patronne. Un courrier. Vingt-six caisses et une feuille qui se sauve, là-bas.', { if: { all: [{ not: { is: ['epreuve.liens.kaede', 3] } }, { not: { is: ['epreuve.liens.kaede', 1] } }] } }],
        ['kaede', 'Bonsoir, Sakuzô. C’est pour mettre au sec.'],
        ['liens.sakuzo', 'Chez moi ? Je cultive des champignons dans le lit.', { mood: 'doute' }],
        ['hero', 'Le toit du relais avait un autre avis.', { if: { is: ['liens.kaede.pretexte', 'sec'] } }],
        ['hero', 'On déménage. Personne ne doit poser de question.', { if: { is: ['liens.kaede.pretexte', 'toutes'] } }],
        ['kaede', 'On m’avait dit que c’était sec.'],
        ['liens.sakuzo', 'Qui ça ?'],
        ['kaede', 'Moi.', { mood: 'épuisé' }],
        ['liens.sakuzo', 'Puisque vous êtes là, j’ai une ardoise à votre nom. Elle a dix ans. Un passage et quart.'],
        ['kaede', 'Pas maintenant.', { mood: 'peur' }],
      ],
      pick: [
        { text: 'Comment est-ce qu’on passe un quart ?', to: 'quart' },
        { text: '[Attendre que Kaede parle la première]', to: 'laisser' },
      ],
    },
    quart: {
      say: [
        ['liens.sakuzo', 'C’est le tarif enfant. Plus bas que la borne, un quart. Celui-là m’arrivait au deuxième caillou, chapeau compris.'],
        ['hero', 'Et le chapeau, il était comment ?'],
        ['liens.sakuzo', 'Il n’y en avait pas. C’est pour dire.'],
      ],
      to: 'suite', do: { set: ['liens.kaede.quart', 'demande'] },
    },
    laisser: {
      say: [
        ['kaede', 'Il pleuvait. J’avais deux jours de retard. Je voulais mon lit.', { mood: 'peine' }],
        ['liens.sakuzo', 'Et derrière, un quart.'],
        ['kaede', 'Lis, Sakuzô. Tu lis mieux que je ne raconte.', { mood: 'épuisé' }],
      ],
      to: 'suite', do: [{ set: ['liens.kaede.quart', 'laisse'] }, { bond: ['kaede', 1] }],
    },
    suite: {
      say: [
        ['liens.sakuzo', '« Passe un courrier, vite. Passe la pluie. Passe un enfant, seul, avec une clochette. Dit bonsoir. N’a pas de quoi payer. »'],
        ['liens.sakuzo', 'J’ai mis ça sur le compte de la dame. Ça se suivait de si près, j’ai cru que vous étiez ensemble.'],
        ['hero', 'C’était quel soir ?', { mood: 'peur', shot: 'close' }],
        ['liens.sakuzo', 'La veille du matin où Genjirô a trouvé quelqu’un devant sa porte. J’ai fait le rapprochement. Je ne l’ai pas facturé.'],
        ['kaede', 'Combien, pour le quart ?', { mood: 'peine' }],
        ['liens.sakuzo', 'Deux sous. Les intérêts, je les calcule tous les hivers, ça m’occupe. Je ne les réclame pas.'],
        ['kaede', 'Tiens. {nom}, on rentre à pied. Passe derrière moi.', { mood: 'peur' }],
      ],
    },
  } },
  'liens.kaede.demi-tour': { who: 'kaede', start: 'a', nodes: {
    a: {
      say: [
        ['kaede', 'Voilà. Je me suis retournée.', { mood: 'peine', shot: 'wide' }],
        ['hero', 'C’est tout ?'],
        ['kaede', 'Oui. Ça prend une seconde. Je l’ai chronométré, depuis. Plusieurs fois.', { mood: 'épuisé' }],
        ['kaede', 'Au deuxième caillou, chapeau compris. C’est le péager qui me l’apprend. Moi, je n’ai pas vérifié.', { if: { is: ['liens.kaede.quart', 'demande'] }, mood: 'peine' }],
        ['kaede', 'Je voulais mon lit. Il était à cinquante pas d’ici, avec une bouillotte. Je n’ai pas demandé où était le tien.', { if: { is: ['liens.kaede.quart', 'laisse'] }, mood: 'peine' }],
        ['hero', 'Je sortais d’une cuisine où on m’avait demandé où étaient mes parents. Alors je les cherchais.', { if: { flag: 'ame.sait' } }],
        ['kaede', 'Et la première grande personne sur ta route regardait l’heure.', { if: { flag: 'ame.sait' }, mood: 'peine' }],
        ['hero', 'Je venais d’où ?', { if: { not: 'ame.sait' } }],
        ['kaede', 'Je ne sais pas. J’aurais pu te le demander. C’est ce qu’on demande, sur une route.', { if: { not: 'ame.sait' }, mood: 'peine' }],
        ['kaede', 'Tu m’as dit que j’aurais dû poser une question, pour les plis. Cette semaine-là, j’en avais deux à poser. La deuxième, c’était toi.', { if: { is: ['kaede.pacte', 'question'] }, mood: 'peine' }],
        ['kaede', 'Tu m’as pardonné les plis en trois secondes. Ne refais pas ça ici. Prends ton temps.', { if: { is: ['kaede.pacte', 'pardon'] }, mood: 'peur' }],
      ],
      pick: [
        { text: 'Vous avez entendu la clochette, et vous avez accéléré.', to: 'voix', do: { set: ['liens.kaede.choix', 'voix'] } },
        { text: 'Racontez-moi cet enfant.', to: 'conte', do: [{ set: ['liens.kaede.choix', 'conte'] }, { bond: ['kaede', 1] }] },
        { text: '[Faire sonner la clochette, trois coups]', to: 'sonne', do: [{ set: ['liens.kaede.choix', 'conte'] }, { set: 'liens.kaede.sonne' }] },
      ],
    },
    voix: {
      say: [
        ['kaede', 'Oui.'],
        ['hero', 'J’avais six ans.', { mood: 'colère' }],
        ['kaede', 'Oui.'],
        ['hero', 'Dites autre chose que oui !', { mood: 'colère' }],
        ['kaede', 'J’ai écrit des excuses, en quatre points. Elles sont dans la caisse du fond. Le troisième point parle surtout de la météo.', { mood: 'peine' }],
        ['hero', 'C’est pour ça qu’elle boude ?'],
        ['kaede', 'Elle a vraiment pris l’humidité. Je n’ai pas menti sur tout.', { mood: 'doute' }],
        ['hero', 'Je vous ai suivie parce que vous marchiez comme quelqu’un qui a une maison.', { mood: 'peine' }],
        ['kaede', 'J’en avais une. Il y avait même de la soupe.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'matin',
    },
    sonne: {
      say: [
        ['kaede', 'Arrête.', { mood: 'peur' }],
        ['kaede', 'C’était ça. Trois coups, et plus rien. Tu attendais qu’on t’ouvre.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'conte',
    },
    conte: {
      say: [
        ['kaede', 'En chaussons. Enfin, ce qu’il en restait. Ça faisait un bruit de canard.', { mood: 'peine' }],
        ['kaede', 'Et tu chantais. Très faux. Une chanson avec des légumes dedans.'],
        ['hero', 'Quels légumes ?'],
        ['kaede', 'Le navet, surtout. Tu y revenais.', { mood: 'joie' }],
        ['hero', 'Et la clochette ?', { if: { not: 'liens.kaede.sonne' } }],
        ['kaede', 'Trois coups, puis tu attendais. Trois coups, puis tu attendais. Comme on frappe chez les gens.', { if: { not: 'liens.kaede.sonne' }, mood: 'peine', shot: 'close' }],
        ['hero', 'Vous avez retenu tout ça sans vous retourner.'],
        ['kaede', 'C’est ce qui aurait dû m’inquiéter.', { mood: 'épuisé' }],
      ],
      to: 'matin',
    },
    matin: {
      say: [
        ['kaede', 'Le lendemain, Genjirô est entré au relais avec toi dans les bras. Il a demandé si quelqu’un connaissait cet enfant.', { shot: 'wide' }],
        ['hero', 'Vous avez répondu quoi ?', { mood: 'peur' }],
        ['kaede', 'Non.', { mood: 'peine', shot: 'close' }],
        ['kaede', 'Et tout de suite après, j’ai dit qu’il y avait un lit. Je l’ai dit très fort. Pour qu’on ne me redemande pas.', { mood: 'peine' }],
      ],
      pick: [
        { text: 'Dix ans que vous me comptez deux fois.', to: 'compte', do: { set: ['liens.kaede.route', 'compte'] } },
        { text: 'Il fallait me le dire.', to: 'liste', do: { set: ['liens.kaede.route', 'liste'] } },
        { text: 'On rentre ? J’ai froid.', to: 'manteau', do: { set: ['liens.kaede.route', 'manteau'] } },
      ],
    },
    compte: {
      say: [
        ['kaede', 'Trois. Le matin, le soir, et quand il pleut.', { mood: 'peine' }],
        ['hero', 'Il pleut souvent.'],
        ['kaede', 'Je sais. J’ai du travail en retard, à cause de toi.', { mood: 'joie' }],
      ],
    },
    liste: {
      say: [
        ['kaede', 'C’est sur la liste. Chaque inventaire, tout en bas. Tous les ans.', { mood: 'peine' }],
        ['hero', 'C’est rayé.'],
        ['kaede', 'Tous les ans.', { mood: 'épuisé' }],
      ],
    },
    manteau: {
      say: [
        ['kaede', 'Mon manteau. Ne discute pas. Donne ton bras. L’autre.', { mood: 'peur' }],
        ['hero', 'Il est trop grand.'],
        ['kaede', 'Ce soir-là aussi. J’y ai pensé, au manteau. J’y ai pensé en marchant.', { mood: 'peine' }],
      ],
    },
  } },
  'liens.kaede.recu': { who: 'kaede', start: [{ if: { is: ['liens.kaede.choix', 'voix'] }, to: 'plainte' }, 'journal'], nodes: {
    plainte: {
      say: [
        ['kaede', 'Formulaire de réclamation. J’ai rempli le plus gros. Déposé par : toi. Mise en cause : moi. Motif : ne s’est pas arrêtée.'],
        ['hero', 'Délai de réponse ?'],
        ['kaede', 'Dix ans. C’est à peine plus que d’habitude.', { mood: 'ruse' }],
        ['hero', 'Vous avez écrit « dédommagement : une soupe ».'],
        ['kaede', 'Elle est sur le feu. Elle y était aussi, ce soir-là. J’ai mangé les deux parts.', { mood: 'peine' }],
      ],
      to: 'recu',
    },
    journal: {
      say: [
        ['kaede', 'J’ai complété le journal de route. « Enfant, en chaussons, chante des légumes. » Fumi va me demander où ça se range.'],
        ['hero', 'À navet.'],
        ['kaede', 'C’est ce que j’ai mis.', { mood: 'joie' }],
      ],
      to: 'recu',
    },
    recu: {
      say: [
        ['kaede', 'Un.', { if: { is: ['liens.kaede.route', 'compte'] } }],
        ['hero', 'Seulement ?', { if: { is: ['liens.kaede.route', 'compte'] } }],
        ['kaede', 'Ce soir, une fois suffit.', { if: { is: ['liens.kaede.route', 'compte'] }, mood: 'joie' }],
        ['hero', 'Je vois que la liste de l’an prochain est déjà prête.', { if: { is: ['liens.kaede.route', 'liste'] } }],
        ['kaede', 'Oui. J’ai gagné une ligne.', { if: { is: ['liens.kaede.route', 'liste'] }, mood: 'joie' }],
        ['hero', 'Votre manteau.', { if: { is: ['liens.kaede.route', 'manteau'] } }],
        ['kaede', 'Quel manteau ? Je l’ai compté dans tes affaires.', { if: { is: ['liens.kaede.route', 'manteau'] }, mood: 'joie' }],
        ['kaede', 'Le cinquième reçu. En bas, il y a une case, « incidents de route ». J’avais écrit « rien à signaler ».', { mood: 'peine' }],
        ['hero', 'C’est barré.'],
        ['kaede', 'C’était faux. Je ne garde pas de faux dans mes caisses.', { shot: 'close' }],
      ],
      pick: [
        { text: '[Ranger le reçu dans ta sacoche]', to: 'range', do: { bond: ['kaede', 1] } },
        { text: 'Il vous manquera, dans la caisse.', to: 'manque', do: { bond: ['kaede', 1] } },
      ],
    },
    range: { say: [['kaede', 'Pas plié en quatre. L’encre est de tout à l’heure.', { mood: 'doute' }]], to: 'fin' },
    manque: { say: [['kaede', 'J’espère bien. Il m’a tenu compagnie dix ans, et c’était un menteur.', { mood: 'ruse' }]], to: 'fin' },
    fin: {
      say: [
        ['kaede', 'Quand tu rentres tard, fais sonner. Je sors, maintenant. J’ai déjà ouvert trois fois à une chèvre.', { mood: 'ruse' }],
        ['hero', 'Et l’inventaire ?'],
        ['kaede', 'Il me reste une clé sans personne. Mais toi, tu es dedans, et à la bonne page.', { if: { not: { done: 'liens.nao' } }, mood: 'peine' }],
        ['kaede', 'Complet.', { if: { done: 'liens.nao' }, mood: 'joie' }],
      ],
      do: [{ give: 'recu-cinq' }, { bond: ['kaede', 2] }],
    },
  } },

  // ——— Rinô ———
  'liens.rino.manche': { who: 'rino', start: 'a', nodes: {
    a: {
      say: [
        ['rino', 'Arrête de regarder mon bras.'],
        ['hero', 'Je ne le regardais pas.'],
        ['rino', 'Alors regarde-le. Il me gratte depuis que ta première cloche s’est tue.', { mood: 'colère' }],
        ['rino', 'Vieille cicatrice. J’avais six ans, je suis tombée d’un toit avec un chat dans les bras. Le chat va très bien.'],
        ['hero', 'Elle est cousue à l’envers.'],
        ['rino', 'De la main gauche. Chez moi, on est tous droitiers. J’ai demandé à table qui m’avait recousue. On m’a répondu que la soupe refroidissait.', { mood: 'doute' }],
        ['rino', 'J’ai recousu trente et une personnes au col. J’ai regardé tous les autres points. Il n’y en a pas deux comme ça.', { if: { flag: 'guerre.col' }, mood: 'épuisé' }],
      ],
      pick: [
        { text: 'On va trouver qui.', to: 'oui' },
        { text: 'Et le chat, qu’est-ce qu’il en dit ?', to: 'chat' },
        { text: 'Mets de la pommade. J’ai du courrier.', to: 'non' },
      ],
    },
    chat: { say: [['rino', 'Il a dix-sept ans, il dort, et il est gaucher aussi. J’ai vérifié. C’est te dire où j’en suis.', { mood: 'ruse' }]], to: 'oui', do: { bond: ['rino', 1] } },
    oui: { say: [['rino', 'On commence par l’entrée des soins. Il me faut tes deux mains et un poireau.']], do: { start: 'liens.rino' } },
    non: { say: [['rino', 'J’en ai mis. C’est la pommade qui a eu peur.', { mood: 'colère' }]] },
  } },
  'liens.rino.poireau': { who: 'rino', start: 'a', nodes: {
    a: {
      say: [
        ['rino', 'Voici le patient.'],
        ['hero', 'C’est un poireau.'],
        ['rino', 'C’est un poireau avec une plaie longue comme le doigt. Recouds-le pareil que mon bras, mais de la main droite.'],
        ['hero', 'Il perd ses feuilles.'],
        ['rino', 'Il panique. Fais quelque chose.', { mood: 'ruse' }],
      ],
      pick: [
        { text: '[Rassurer le poireau]', to: 'parler' },
        { text: '[Coudre plus vite]', to: 'vite' },
      ],
    },
    parler: {
      say: [
        ['hero', 'Ça va aller. Tu as de la famille ? Un oignon ?'],
        ['rino', 'Pas l’oignon. On ne parle jamais de l’oignon à un poireau.', { mood: 'joie' }],
      ],
      to: 'fin', do: { set: ['liens.rino.poireau', 'parle'] },
    },
    vite: {
      say: [
        ['rino', 'Tu viens de le coudre à ta manche.'],
        ['hero', 'Il tient.'],
        ['rino', 'Vous partez en convalescence ensemble, alors.', { mood: 'joie' }],
      ],
      to: 'fin', do: { set: ['liens.rino.poireau', 'vite'] },
    },
    fin: {
      say: [
        ['rino', 'Heure du décès : le goûter. Donc c’est impossible de la main droite, même en y mettant de la mauvaise volonté.'],
        ['rino', 'Il nous faut quelqu’un qui ait vu cette main. Otsuru connaît toutes les aiguilles du village. Sakuzô compte les gens depuis quarante ans.'],
        ['rino', 'Et Wakana recoud du cuir. Une peau têtue, elle sait ce que c’est.'],
        ['hero', 'Et s’ils se taisent tous les trois ?'],
        ['rino', 'Alors on regarde qui a des cernes. Il y en a un que ça empêche de dormir. Je veux celui-là.', { shot: 'close' }],
      ],
    },
  } },
  'liens.temoin.otsuru': { who: 'otsuru', start: 'a', nodes: {
    a: {
      say: [
        ['otsuru', 'Approche ce bras. Plus près, j’ai mes épingles, je ne peux pas me pencher.'],
        ['otsuru', 'Beau travail. L’aiguille entrait par la gauche. Et ça riait, en cousant : un point sur trois fait un petit saut.', { mood: 'doute' }],
        ['rino', 'On ne rit pas en recousant quelqu’un.'],
        ['otsuru', 'Cette personne-là, si. J’ai failli dire « comme toujours ». Je ne sais pas d’où ça m’est venu.', { mood: 'peur' }],
      ],
    },
  } },
  'liens.temoin.sakuzo': { who: 'liens.sakuzo', start: 'a', nodes: {
    a: {
      say: [
        ['liens.sakuzo', 'Des soigneurs pour la frontière. Il y a dix ans, un dimanche. Une charrette, deux roues, dont une qui se plaint. Sept places payées.'],
        ['hero', 'Sept noms ?'],
        ['liens.sakuzo', 'Six. Sept places et six noms. J’ai accusé la roue.', { mood: 'peine' }],
        ['rino', 'Et une main gauche, dans le lot ?'],
        ['liens.sakuzo', 'Connais pas. Au péage, on écrit de la droite, moi le premier. Regardez mes sourcils : est-ce qu’ils mentent ?', { mood: 'ruse' }],
        ['hero', 'Celui de gauche, un peu.'],
      ],
    },
  } },
  'liens.temoin.wakana': { who: 'liens.wakana', start: 'a', nodes: {
    a: {
      say: [
        ['liens.wakana', 'Oh, mes pauvres. Qui vous a fait ça ?', { mood: 'peine' }],
        ['hero', 'Je vais bien, merci.'],
        ['liens.wakana', 'Je parle à tes semelles.'],
        ['rino', 'On cherche une gauchère. Une soignante, il y a dix ans.'],
        ['liens.wakana', 'Je fais des pieds, pas des mains. Il n’est jamais passé de gaucher ici.', { mood: 'colère' }],
        ['hero', 'On a dit une gauchère.'],
        ['liens.wakana', 'Une, un, la semelle s’en moque. Et je n’ai aucune paire en attente. Ce qui est fini est parti. Tirez la porte en sortant.', { mood: 'peur' }],
      ],
    },
  } },
  'liens.wakana.lundi': { who: 'liens.wakana', start: 'a', nodes: {
    a: {
      say: [
        ['liens.wakana', 'Vous n’avez accusé personne de travers. C’est rare. D’habitude on commence par moi, à cause du ton.', { if: { is: ['epreuve.liens.rino', 3] } }],
        ['liens.wakana', 'Il paraît que vous avez soupçonné la moitié du village avant moi. Je suis vexée pour les deux moitiés.', { if: { is: ['epreuve.liens.rino', 1] }, mood: 'colère' }],
        ['liens.wakana', 'Pose-les par terre. Pas sur le comptoir, elles vont croire que je les vends.', { mood: 'peur' }],
        ['rino', 'Elles sont à qui ?'],
        ['liens.wakana', 'Toi, la petite, à côté. Va compter mes lacets.'],
        ['rino', 'Il y en a combien ?'],
        ['liens.wakana', 'C’est ce que je te demande.', { mood: 'colère' }],
        ['hero', 'Elle y est allée. Elle n’obéit jamais à personne.', { mood: 'doute', shot: 'wide' }],
        ['liens.wakana', 'Elle n’obéit pas. Elle préfère compter.', { mood: 'peine' }],
        ['liens.wakana', 'Regarde ce talon. Usé en dedans. Quelqu’un qui passe ses journées penché sur les autres.'],
        ['hero', 'Un soigneur.'],
        ['liens.wakana', 'Il voulait des semelles pour la neige. J’ai dit : lundi. Je n’avais rien d’autre à faire, cette semaine-là. J’ai dit lundi parce que je dis toujours lundi.', { mood: 'peine', shot: 'close' }],
        ['hero', 'Et la charrette est partie le dimanche.'],
        ['liens.wakana', 'Tu as vu le péager. Il parle trop, celui-là, pour une paire de sourcils.', { mood: 'colère' }],
      ],
      pick: [
        { text: 'Dites-moi qui c’était.', to: 'qui', do: { set: ['liens.rino.wakana', 'qui'] } },
        { text: 'Et vous n’avez rien dit à sa famille ?', to: 'mere', do: { set: ['liens.rino.wakana', 'mere'] } },
        { text: 'Elles sont bien soignées, pour des oubliées.', to: 'cuir', do: { set: ['liens.rino.wakana', 'cuir'] } },
      ],
    },
    qui: {
      say: [
        ['liens.wakana', 'Je n’en sais rien ! Je peux te réciter les pieds de ce village sur trois générations. Lui, j’ai ses pieds, et au-dessus c’est du brouillard.', { mood: 'colère' }],
        ['hero', 'Il avait bien une voix.'],
        ['liens.wakana', 'Il devait. Il a dit « pas de hâte », et moi, je l’ai cru.', { mood: 'peine' }],
      ],
      to: 'craie',
    },
    mere: {
      say: [
        ['liens.wakana', 'La mère était venue payer. Un mois après, je lui demande : et les bottes du fils ? Elle me répond qu’elle n’a qu’une fille.', { mood: 'peine' }],
        ['liens.wakana', 'Et elle m’a acheté neuf paires de lacets en pleurant.', { mood: 'peine' }],
        ['hero', 'Neuf ?'],
        ['liens.wakana', 'Je n’allais pas l’arrêter.'],
      ],
      to: 'craie',
    },
    cuir: {
      say: [
        ['liens.wakana', 'Le cuir qui ne sert pas, ça casse. Le premier du mois, je les fais marcher. Autour de l’établi. À la main.', { mood: 'peine' }],
        ['hero', 'Et elles vont bien ?'],
        ['liens.wakana', 'Elles s’ennuient.', { mood: 'peine' }],
      ],
      to: 'craie',
    },
    craie: {
      say: [
        ['liens.wakana', 'Le nom du client, je l’écris à la craie, sous la semelle intérieure. Personne ne le sait. Je n’ai jamais soulevé celle-là.', { mood: 'peur' }],
        ['hero', 'Vous aviez peur que ce soit effacé ?'],
        ['liens.wakana', 'J’avais peur que ça ne le soit pas.', { mood: 'peur' }],
      ],
      pick: [
        { text: '[Soulever la semelle]', to: 'moi', do: { bond: ['liens.wakana', 1] } },
        { text: 'Faites-le, vous. C’est votre écriture.', to: 'elle', do: { bond: ['liens.wakana', 1] } },
      ],
    },
    moi: { say: [['hero', '« Itsuki. » Et dessous : « plus une petite paire, pour la sœur qui grimpe ».', { shot: 'close' }]], to: 'fin' },
    elle: { say: [['liens.wakana', '« Itsuki. » Je fais des I affreux. Et dessous : « plus une petite paire, pour la sœur qui grimpe ».', { mood: 'peine', shot: 'close' }]], to: 'fin' },
    fin: {
      say: [
        ['liens.wakana', 'Les petites, la mère les a emportées. Elle a cru à un cadeau de la maison. Je ne fais pas de cadeaux.', { mood: 'peine' }],
        ['rino', 'Quatre-vingt-seize. Et il y a un trou dans les bruns, de quoi mettre neuf paires.', { if: { is: ['liens.rino.wakana', 'mere'] }, mood: 'doute' }],
        ['rino', 'Quatre-vingt-seize. Vous avez fini de parler de moi ?', { if: { not: { is: ['liens.rino.wakana', 'mere'] } }, mood: 'peur' }],
        ['liens.wakana', 'On parlait de pieds. Emportez ça, c’est payé.', { mood: 'colère' }],
        ['liens.wakana', 'Allez, mes grandes. C’est lundi.', { mood: 'peine', shot: 'close' }],
      ],
    },
  } },
  'liens.rino.nom': { who: 'rino', start: 'a', nodes: {
    a: {
      say: [
        ['rino', 'Tu portes une botte sous chaque bras et tu regardes le ciel. C’est donc grave.', { mood: 'peur' }],
        ['hero', 'J’ai un nom.'],
        ['rino', 'Attends. Une fracture, je sais décider. Là, non.', { mood: 'peur' }],
        ['rino', 'Si c’est quelqu’un à nous, ma mère a le droit de l’entendre. Mon père aussi. Mais c’est mon bras. Et si ça ne me fait rien, je ne veux pas qu’on me regarde.'],
      ],
      pick: [
        { text: 'Ce soir, chez toi, devant tout le monde.', to: 'famille', do: { set: ['liens.rino.choix', 'famille'] } },
        { text: 'À toi d’abord. Rien qu’à toi.', to: 'seule', do: { set: ['liens.rino.choix', 'seule'] } },
      ],
    },
    famille: {
      say: [
        ['rino', 'D’accord. Alors pas un mot jusque-là. Et change de tête. La tienne raconte tout.'],
        ['hero', 'Je n’en ai qu’une.'],
        ['rino', 'Mets une botte devant.', { mood: 'ruse' }],
      ],
    },
    seule: {
      say: [
        ['rino', 'Pas ici. Il passe trop de gens propres.'],
        ['rino', 'Au jardin, sous le prunier recousu. Ce soir. S’il faut que je tombe de quelque chose, je préfère que ce soit de là.', { mood: 'ruse' }],
      ],
    },
  } },
  'liens.rino.assiette': { who: 'rino', start: 'a', nodes: {
    a: {
      say: [
        ['rino', 'Quatre personnes, cinq assiettes, et te voilà. Ma mère est ravie, pour une fois elle a le compte juste.', { mood: 'peine' }],
        ['hero', 'Je mange debout. Cette place est prise.'],
        ['rino', 'Bravo. Maintenant tout le monde te regarde. Mon père fait semblant de couper le pain.', { mood: 'peur' }],
        ['hero', 'Itsuki.', { shot: 'close' }],
        ['rino', 'Rien. Personne ne bouge. Mon père a fini le pain, il attaque la planche.', { mood: 'peur', shot: 'wide' }],
      ],
      pick: [
        { text: '[Le redire, plus fort]', to: 'fort', do: { bond: ['rino', 1] } },
        { text: '[Poser les bottes à côté de la chaise vide]', to: 'bottes', do: { bond: ['rino', 1] } },
      ],
    },
    fort: { say: [['rino', 'Tu cries dans la soupe de ma mère.', { mood: 'peur' }], ['hero', 'Il a commandé deux paires de bottes. Les siennes, et des petites pour sa sœur qui grimpe.']], to: 'rire' },
    bottes: { say: [['rino', 'Mon père vient de les tourner. Pointes vers la porte. Il ne sait pas pourquoi il a fait ça.', { mood: 'doute' }], ['hero', 'Il y avait une petite paire, avec. Pour sa sœur qui grimpe.']], to: 'rire' },
    rire: {
      say: [
        ['rino', 'Ha ! Non. Attends. C’était quoi, ce bruit ? C’est sorti de moi.', { mood: 'joie' }],
        ['hero', 'On aurait dit une mule qui éternue.'],
        ['rino', 'C’est son rire ! Il riait comme ça en me recousant, cet imbécile. C’est pour ça que les points sautent !', { mood: 'joie', shot: 'close' }],
        ['rino', 'Et c’est tout. Pas sa figure, pas sa voix. Mon père dit qu’il a le bruit de ses pas. Ma mère ne dit pas ce qu’elle a.', { mood: 'peine' }],
        ['hero', 'Elle fait quoi, là ?'],
        ['rino', 'Elle remplit la cinquième assiette. À ras bord. Toi, on te propose le tabouret du chat.', { mood: 'joie' }],
      ],
    },
  } },
  'liens.rino.prunier': { who: 'rino', start: 'a', nodes: {
    a: {
      say: [
        ['rino', 'Je suis en haut. D’ici, si je tombe, ce sera l’autre bras. Vas-y.', { mood: 'peur', shot: 'wide' }],
        ['hero', 'Itsuki. C’était ton grand frère.', { shot: 'close' }],
        ['rino', 'Itsuki.'],
        ['rino', 'Non. Rien. Redis-le, j’ai respiré par-dessus.', { mood: 'peur' }],
      ],
      pick: [
        { text: 'Itsuki.', to: 'nom', do: { bond: ['rino', 1] } },
        { text: '[Lui lancer une botte]', to: 'botte', do: { bond: ['rino', 1] } },
      ],
    },
    nom: { say: [['rino', 'C’est joli. C’est un joli prénom, et ça ne me fait rien. Continue.', { mood: 'peine' }], ['hero', 'Il a commandé deux paires de bottes. Les siennes, et des petites pour sa sœur qui grimpe.']], to: 'rire' },
    botte: { say: [['rino', 'Eh ! Il y a quelqu’un, dans cet arbre !', { mood: 'colère' }], ['hero', 'C’est la sienne. Il y avait une petite paire, avec. Pour sa sœur qui grimpe.']], to: 'rire' },
    rire: {
      say: [
        ['rino', 'Ha ! Oh non. C’était quoi, ce bruit ? C’est moi qui ai fait ça ?', { mood: 'joie' }],
        ['hero', 'On aurait dit une mule qui éternue.'],
        ['rino', 'C’est son rire ! Il riait comme ça en me recousant, cet imbécile. C’est pour ça que les points sautent !', { mood: 'joie', shot: 'close' }],
        ['rino', 'Et c’est tout. Pas sa figure, pas sa voix. J’ai un frère qui tient dans un éternuement.', { mood: 'peine' }],
        ['hero', 'Et chez toi ?'],
        ['rino', 'Ce soir, je m’assieds devant l’assiette de trop. Si on me demande pourquoi, je dirai que ma chaise est bancale.', { mood: 'doute' }],
      ],
    },
  } },
  'liens.rino.aiguille': { who: 'rino', start: 'a', nodes: {
    a: {
      say: [
        ['rino', 'Mon père s’est cogné deux fois dans les bottes, ce matin. Il leur a demandé pardon.', { if: { is: ['liens.rino.choix', 'famille'] }, mood: 'joie' }],
        ['rino', 'Je me suis assise à sa place. Ma mère m’a servie, puis elle a servi la chaise que je venais de quitter. On n’en sortira jamais. On fait tourner.', { if: { is: ['liens.rino.choix', 'seule'] }, mood: 'peine' }],
        ['hero', 'Et ton bras ?'],
        ['rino', 'Il ne gratte plus. J’ai récupéré la trousse à la lingerie, et j’ai essayé son aiguille. De la main gauche.'],
        ['hero', 'Sur qui ?', { mood: 'peur' }],
        ['rino', 'Un poireau. Très courageux. Il a demandé de tes nouvelles.', { if: { is: ['liens.rino.poireau', 'parle'] }, mood: 'ruse' }],
        ['rino', 'Un poireau. Celui-là, au moins, je ne l’ai cousu à personne.', { if: { is: ['liens.rino.poireau', 'vite'] }, mood: 'ruse' }],
        ['hero', 'Il s’en est sorti ?'],
        ['rino', 'En soupe.'],
        ['rino', 'Wakana dit qu’il faut faire marcher les bottes une fois par mois. J’ai fait le tour du jardin avec, à la main. Les patients n’ont posé aucune question.', { if: { is: ['liens.rino.wakana', 'cuir'] }, mood: 'joie' }],
        ['rino', 'Tends la main. L’aiguille est pour toi.'],
      ],
      pick: [
        { text: 'Garde-la. C’est tout ce que tu as de lui.', to: 'garde', do: { bond: ['rino', 1] } },
        { text: 'Je vais me piquer.', to: 'pique', do: { bond: ['rino', 1] } },
      ],
    },
    garde: { say: [['rino', 'Non. J’ai le bras.', { mood: 'joie', shot: 'close' }]], do: [{ give: 'aiguille-itsuki' }, { bond: ['rino', 1] }] },
    pique: { say: [['rino', 'Lui aussi, il se piquait. Il y a du sang plein l’étui. C’est dégoûtant. C’est mon frère.', { mood: 'joie', shot: 'close' }]], do: [{ give: 'aiguille-itsuki' }, { bond: ['rino', 1] }] },
  } },

  // ——— Takeru ———
  'liens.takeru.enchante': { who: 'takeru', start: 'a', nodes: {
    a: {
      say: [
        ['takeru', 'Mets-toi là. Non, plus à gauche. Voilà. Ne bouge plus.', { mood: 'doute' }],
        ['hero', 'Je retiens la rambarde aussi ?'],
        ['takeru', 'Tais-toi, je vérifie.'],
        ['takeru', 'C’est bien ça. Depuis la nuit du gué, il y a un trou à ma gauche. Des gens s’y mettent. Ils sont très bien. Ils m’énervent.', { mood: 'colère' }],
        ['hero', 'Et moi ?'],
        ['takeru', 'Toi aussi, tu m’énerves. Mais au bon endroit.', { mood: 'doute', shot: 'close' }],
        ['takeru', 'On n’a même pas été présentés. Enchanté, Takeru. Toi, je sais, on me l’a dit. Ça m’a donné une crampe. Ne le répète pas.', { mood: 'peur' }],
        ['hero', 'C’est tout ce que tu voulais ?'],
        ['takeru', 'Non. J’ai envie de te battre à la course. Toi, pas les autres. Ça n’a aucun sens, tu as des jambes tout à fait ordinaires.', { mood: 'colère' }],
      ],
      pick: [
        { text: 'Alors arrête de parler, et cours.', to: 'oui' },
        { text: 'Tu me dois déjà onze revanches.', to: 'dette', do: { set: ['liens.takeru.accueil', 'dette'] } },
        { text: 'Pas maintenant. Garde-moi la place.', to: 'non' },
      ],
    },
    dette: { say: [['takeru', 'Onze ? Je n’ai jamais perdu onze fois. Dix, à la rigueur. Contre un ours.', { mood: 'colère' }]], to: 'oui' },
    oui: { say: [['takeru', 'La place de la tour, par les toits. Le dernier porte les boulettes. Pas de coup bas. Sauf si j’en ai besoin.', { mood: 'joie' }]], do: { start: 'liens.takeru' } },
    non: { say: [['takeru', 'Je ne garde rien du tout. Je suis debout, avec de la place à côté. C’est un hasard.', { mood: 'peur' }]] },
  } },
  'liens.takeru.boulettes': { who: 'takeru', start: 'a', nodes: {
    a: {
      say: [
        ['takeru', 'J’ai glissé. Huit fois. Les toits sont humides. Ce sont des toits.', { if: { is: ['epreuve.liens.takeru', 3] }, mood: 'épuisé' }],
        ['takeru', 'J’ai gagné. Et j’ai ralenti deux fois pour voir si tu suivais. Je ne ralentis jamais. Qu’est-ce que tu m’as fait ?', { if: { is: ['epreuve.liens.takeru', 1] }, mood: 'doute' }],
        ['takeru', 'On va dire que ce sont les toits qui ont gagné.', { if: { all: [{ not: { is: ['epreuve.liens.takeru', 3] } }, { not: { is: ['epreuve.liens.takeru', 1] } }] }, mood: 'épuisé' }],
        ['hero', 'Assieds-toi, tu souffles comme une bouilloire.'],
        ['takeru', 'Tu as coupé par le séchoir à radis. Personne ne connaît le séchoir à radis.', { mood: 'doute' }],
        ['hero', 'C’est toi qui me l’as montré.'],
        ['takeru', 'Impossible. J’étais seul quand je l’ai trouvé. Je m’en souviens très bien, j’ai même dit « regarde ça ! ».', { mood: 'doute', shot: 'close' }],
        ['hero', 'À qui ?'],
        ['takeru', 'Bon. Boulettes. J’ai deux brochettes, j’en achète toujours deux. Je mange les deux, et la deuxième n’a aucun goût.', { mood: 'peine' }],
      ],
      pick: [
        { text: 'Donne-moi la deuxième.', to: 'mange' },
        { text: 'Pourquoi tu en achètes deux, alors ?', to: 'pourquoi' },
      ],
    },
    mange: { say: [['takeru', 'Tiens. Et ne dis pas merci. C’est bizarre, la mienne est meilleure. Mange plus lentement.', { mood: 'joie' }]], to: 'grave', do: [{ set: ['liens.takeru.brochette', 'mangee'] }, { bond: ['takeru', 1] }] },
    pourquoi: { say: [['takeru', 'Pour l’équilibre. Une dans chaque main. Un protecteur qui penche, ça n’inspire pas confiance.', { mood: 'ruse' }]], to: 'grave', do: { set: ['liens.takeru.brochette', 'laissee'] } },
    grave: {
      say: [
        ['hero', 'Il y a ton nom, gravé sous ce banc.'],
        ['takeru', 'C’est un autre Takeru.', { mood: 'peur' }],
        ['hero', '« Takeru, protecteur ».'],
        ['takeru', 'On est nombreux dans le métier.'],
        ['takeru', 'J’ai une ronde. Ne va pas chercher les autres.', { mood: 'peur' }],
        ['hero', 'Quels autres ?'],
        ['takeru', 'Il n’y en a pas. Surtout pas sur le mur de l’école.', { mood: 'peur' }],
      ],
    },
  } },
  'liens.takeru.genjiro': { who: 'genjiro', start: 'a', nodes: {
    a: {
      say: [
        ['genjiro', 'Tu as de la sciure aux genoux. Tu as trouvé des Takeru.'],
        ['hero', 'Quatre. Et celui du banc.'],
        ['genjiro', 'À neuf ans, il est venu me demander quel bois durait le plus longtemps. J’ai dit le mélèze. Il m’a demandé : plus longtemps que les gens ?', { mood: 'peine' }],
      ],
      pick: [
        { text: 'Vous lui avez répondu quoi ?', to: 'clou' },
        { text: 'De quoi il a peur ?', to: 'peur' },
      ],
    },
    clou: { say: [['genjiro', 'Que ça dépendait des gens. Il a réfléchi, il a dit « donc, le mélèze », et il est parti avec mon clou.', { mood: 'ruse' }]], to: 'fin', do: { set: ['liens.takeru.garde', 'clou'] } },
    peur: { say: [['genjiro', 'Son grand-père ne remettait plus personne, à la fin. Il l’appelait « le petit qui crie ». Alors Takeru a crié plus fort. Tu connais la suite.', { mood: 'peine' }]], to: 'fin', do: { set: ['liens.takeru.garde', 'peur'] } },
    fin: {
      say: [
        ['genjiro', 'Il me rapporte le clou chaque fois, pour que je le redresse. Il croit que je ne sais pas à quoi il sert. Il en est à onze.'],
        ['genjiro', 'C’est lui qui dit onze. Moi, ce clou, je l’ai redressé douze fois.', { mood: 'doute', shot: 'close' }],
        ['hero', 'Où est-il ?'],
        ['genjiro', 'À l’abri des bâches. Il garde de la toile. Elle ne risque rien, mais ne le lui dis pas.', { mood: 'ruse' }],
      ],
    },
  } },
  'liens.takeru.onze': { who: 'takeru', start: 'a', nodes: {
    a: {
      say: [
        ['takeru', 'Combien ?', { mood: 'peur' }],
        ['hero', 'Cinq.'],
        ['takeru', 'Cinq, c’est une coïncidence.'],
        ['hero', 'Genjirô dit que tu en as fait onze.'],
        ['takeru', 'Genjirô parle beaucoup, pour quelqu’un qui ne dit rien.', { mood: 'colère' }],
        ['hero', 'Sur la poutre du relais, dessous, il y a « s’il vous plaît ».'],
        ['takeru', 'C’est une faute d’orthographe.', { mood: 'peur', shot: 'close' }],
        ['hero', 'Il m’a parlé de ton grand-père.', { if: { is: ['liens.takeru.garde', 'peur'] } }],
        ['takeru', 'Il était gentil. Il me demandait mon prénom tous les matins, et il le trouvait joli. Tous les matins.', { if: { is: ['liens.takeru.garde', 'peur'] }, mood: 'peine' }],
        ['takeru', 'Voilà l’idée. Si un jour plus personne ne sait qui je suis, il reste onze planches qui le savent. J’avais pensé à tout.', { mood: 'peine' }],
        ['hero', 'Au gué, tu m’as parlé d’un bol qu’on enlève et qui ne fait pas de trou.', { if: { flag: 'takeru.bol' } }],
        ['takeru', 'Je parle trop, la nuit. C’est toi qui faisais le trou, en plus. Je veux dire, à gauche.', { if: { flag: 'takeru.bol' }, mood: 'peur' }],
        ['takeru', 'Sauf que ça m’arrive à l’envers. Je te regarde, et il manque une marche. C’est moi qui ai oublié quelqu’un, c’est ça ?', { mood: 'peur', shot: 'close' }],
      ],
      pick: [
        { text: 'Oui. Je vais tout te raconter.', to: 'raconte', do: { set: ['liens.takeru.choix', 'raconte'] } },
        { text: 'Oui. Tant pis. On fait du neuf.', to: 'neuf', do: { set: ['liens.takeru.choix', 'neuf'] } },
      ],
    },
    raconte: {
      say: [
        ['takeru', 'Tout ? Même les fois où je perds ?'],
        ['hero', 'Ça va prendre du temps.'],
        ['takeru', 'Fais court sur celles-là.', { mood: 'ruse' }],
      ],
      to: 'fin',
    },
    neuf: {
      say: [
        ['takeru', 'Du neuf. Bien. Enchanté, Takeru.'],
        ['hero', 'Tu l’as déjà dit.'],
        ['takeru', 'Je l’avais mal dit.', { mood: 'joie' }],
      ],
      to: 'fin',
    },
    fin: { say: [['takeru', 'Viens au pont. Je réfléchis mieux quand je retiens la rambarde.']] },
  } },
  'liens.takeru.douze': { who: 'takeru', start: 'a', nodes: {
    a: {
      say: [
        ['takeru', 'Le gant. Je savais, pour le gant. Et si je sais ça, qu’est-ce que je sais d’autre ?', { if: { is: ['liens.takeru.choix', 'raconte'] }, mood: 'peur' }],
        ['hero', 'Ne force pas.', { if: { is: ['liens.takeru.choix', 'raconte'] } }],
        ['takeru', 'Je force toujours. C’est ma seule méthode.', { if: { is: ['liens.takeru.choix', 'raconte'] }, mood: 'colère' }],
        ['takeru', 'On grave la règle trois. Ici, dessous. Tiens la lanterne. Plus bas. Là, tu éclaires un canard.', { if: { is: ['liens.takeru.choix', 'neuf'] }, mood: 'joie' }],
        ['takeru', 'Attends. Il y a des creux sous ma main.', { mood: 'doute' }],
        ['hero', 'C’est déjà pris.'],
        ['takeru', '« Takeru. » C’est mon T, il penche. Mais celui-là, je ne l’ai pas compté. Je les ai tous comptés.', { mood: 'doute' }],
        ['hero', 'Genjirô a redressé le clou douze fois.'],
        ['takeru', 'Il y a un autre nom à côté du mien.', { mood: 'peur', shot: 'wide' }],
      ],
      pick: [
        { text: 'Lis-le.', to: 'nom', do: { bond: ['takeru', 1] } },
        { text: 'C’est très mal écrit.', to: 'mal', do: { bond: ['takeru', 1] } },
        { text: '[Baisser la lanterne]', to: 'baisse', do: { bond: ['takeru', 1] } },
      ],
    },
    mal: {
      say: [
        ['takeru', 'C’est gravé à l’envers, sous un pont, en pleine nuit !', { mood: 'colère' }],
        ['hero', 'Comment tu sais que c’était la nuit ?'],
        ['takeru', 'J’avais froid aux doigts.', { mood: 'peur' }],
      ],
      to: 'nom',
    },
    baisse: {
      say: [
        ['takeru', 'Qu’est-ce que tu fais ?', { mood: 'peur' }],
        ['hero', 'Rien ne t’oblige.'],
        ['takeru', 'Remonte cette lampe. J’ai tenu un fleuve toute une nuit, je peux lire un prénom.', { mood: 'colère' }],
      ],
      to: 'nom',
    },
    nom: {
      say: [
        ['takeru', '« {nom}. »', { mood: 'peur', shot: 'close' }],
        ['hero', 'Oui. C’est…'],
        ['takeru', 'Tais-toi. C’est moi qui le dis. {nom}.', { mood: 'peine' }],
        ['takeru', 'Le soir du duel. J’avais mal partout, je suis revenu avec le clou. Je me suis dit qu’à deux, on s’ennuierait moins, là-dessous.', { mood: 'peine' }],
        ['hero', 'Tu ne me l’as jamais dit.'],
        ['takeru', 'Évidemment. C’est gravé dessous.', { mood: 'colère' }],
        ['takeru', 'Attends. « C’est bête qu’on ne se soit pas rencontrés plus tôt. » J’ai dit ça. Au gué, à toi. Et tu m’as laissé dire ça ?', { mood: 'colère' }],
        ['hero', 'Tu avais l’air content.', { mood: 'peine' }],
        ['takeru', 'J’étais très content !', { mood: 'colère', shot: 'close' }],
      ],
      pick: [
        { text: 'Moi aussi.', to: 'aussi', do: { bond: ['takeru', 1] } },
        { text: 'Tu m’as dit « vous », aussi.', to: 'poli', do: { bond: ['takeru', 1] } },
      ],
    },
    aussi: {
      say: [
        ['takeru', 'C’est malin. J’ai de la sciure dans l’œil.', { mood: 'peine' }],
        ['hero', 'Il n’y a pas de sciure.'],
        ['takeru', 'Il y en a eu.', { mood: 'peine' }],
      ],
      to: 'fin',
    },
    poli: {
      say: [
        ['takeru', 'Non.', { mood: 'peur' }],
        ['hero', 'Rinô a voulu te prendre la température.'],
        ['takeru', 'Jette-moi à la rivière. Maintenant. Ne dis rien, pousse.', { mood: 'épuisé' }],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['takeru', 'La deuxième brochette, c’était la tienne ! Tu l’as mangée, d’ailleurs. Donc on est quittes. Non. J’en ai mangé trente avant.', { if: { is: ['liens.takeru.brochette', 'mangee'] }, mood: 'joie' }],
        ['takeru', 'La deuxième brochette, c’était la tienne ! Je mange pour deux depuis des semaines. J’ai le ventre en bois, {nom}.', { if: { is: ['liens.takeru.brochette', 'laissee'] }, mood: 'joie' }],
        ['hero', 'Et le gant ?', { if: { is: ['liens.takeru.choix', 'raconte'] } }],
        ['takeru', 'Il était à moi. Il me fallait une raison de courir.', { if: { is: ['liens.takeru.choix', 'raconte'] }, mood: 'ruse' }],
        ['hero', 'On garde la règle trois ?', { if: { is: ['liens.takeru.choix', 'neuf'] } }],
        ['takeru', 'On garde les trois. Surtout le coude.', { if: { is: ['liens.takeru.choix', 'neuf'] }, mood: 'joie' }],
        ['hero', 'Et mes onze revanches ?', { if: { is: ['liens.takeru.accueil', 'dette'] } }],
        ['takeru', 'Dix. La fois du canard ne compte pas.', { if: { is: ['liens.takeru.accueil', 'dette'] }, mood: 'ruse' }],
        ['hero', 'Il connaissait le terrain.', { if: { is: ['liens.takeru.accueil', 'dette'] }, mood: 'joie' }],
        ['hero', 'Tu l’abîmes, ce clou.'],
        ['takeru', 'Prends-le. J’ai fini.'],
        ['hero', 'Tu n’en as plus besoin ?'],
        ['takeru', 'Tu racontes à tout le monde que j’ai glissé sur ce pont. À ce rythme-là, je suis tranquille pour cent ans.', { mood: 'joie', shot: 'close' }],
      ],
      do: [{ give: 'clou-takeru' }, { bond: ['takeru', 2] }],
    },
  } },

  // ——— Nao ———
  'liens.nao.menteur': { who: 'nao-relais', start: 'a', nodes: {
    a: {
      say: [
        ['nao', 'Chut. Pas mon nom. Ici, je suis cuisinier.', { mood: 'ruse' }],
        ['hero', 'Tu ne sais pas cuisiner.'],
        ['nao', 'Oui, mais personne ne s’en souvient !', { mood: 'joie' }],
        ['hero', 'Il suffirait que je dise ton nom. Une fois, assez fort.'],
        ['nao', 'Et si tu le dis, et que Mio me répond « enchantée » ? Tant que personne n’a essayé, j’ai encore une chance sur deux.', { mood: 'peur', shot: 'close' }],
      ],
      pick: [
        { text: 'Tu as jusqu’à ce soir.', to: 'soir' },
        { text: 'Tu leur as raconté quoi, à tous ?', to: 'tous' },
        { text: 'Préviens-moi quand tu auras fini de te cacher.', to: 'non' },
      ],
    },
    soir: { say: [['nao', 'Ce soir, c’est court. Tu négocies comme une porte.', { mood: 'ruse' }]], to: 'oui', do: { set: ['liens.nao.delai', 'soir'] } },
    tous: {
      say: [
        ['nao', 'Une histoire par personne. Toutes différentes. J’avais fait un tableau pour ne pas m’y perdre.'],
        ['hero', 'Montre.'],
        ['nao', 'Je l’ai perdu.', { mood: 'peur' }],
      ],
      to: 'oui', do: [{ set: ['liens.nao.delai', 'tableau'] }, { bond: ['nao', 1] }],
    },
    oui: { say: [['nao', 'Kaede m’a embauché pour le repas des caravaniers. Elle m’a confié sa louche. Tu vois, elle ne se doute de rien.', { mood: 'joie' }]], do: { start: 'liens.nao' } },
    non: { say: [['nao', 'Je ne me cache pas. Je porte une louche, ça se voit de loin.', { mood: 'peine' }]] },
  } },
  'liens.nao.louche': { who: 'kaede', start: 'a', nodes: {
    a: {
      say: [
        ['kaede', 'Ton ami tient ma louche par le mauvais bout.'],
        ['hero', 'C’est peut-être comme ça, sur la côte.'],
        ['kaede', 'Il dit avoir nourri quarante marins. J’ai demandé avec quoi. Il a répondu « avec patience ».', { mood: 'ruse' }],
        ['hero', 'Et vous l’avez embauché.'],
        ['kaede', 'Il a pris la treizième clé au tableau, dans le noir, sans tâtonner. Un inconnu tâtonne.', { mood: 'doute', shot: 'close' }],
      ],
      pick: [
        { text: 'Vous savez qui c’est.', to: 'sait' },
        { text: 'Ne lui faites pas peur. Il repartirait.', to: 'peur' },
      ],
    },
    sait: { say: [['kaede', 'Non. Mes mains, peut-être. Elles ont posé son oreiller par terre, côté porte. Je les ai laissées faire. Moi, j’attends qu’on me présente.', { mood: 'peine' }]], to: 'fin', do: { set: ['liens.nao.kaede', 'oreiller'] } },
    peur: { say: [['kaede', 'Je lui ai dit que s’il brûle ma marmite, il la rembourse en quatre ans, sur place. Il n’ira pas loin.', { mood: 'ruse' }]], to: 'fin', do: { set: ['liens.nao.kaede', 'marmite'] } },
    fin: { say: [['kaede', 'Trente caravaniers à la tombée du jour. Vingt-cinq mangent n’importe quoi. Va l’aider pour les cinq autres.'], ['kaede', 'Et la petite lui montre comment on épluche. Elle l’appelle « monsieur ». Je n’aime pas entendre ça, et je ne sais pas pourquoi.', { mood: 'doute' }]] },
  } },
  'liens.nao.monsieur': { who: 'mio', start: 'a', nodes: {
    a: {
      say: [
        ['mio', 'Le monsieur épluche vers lui. Tu peux lui dire ? Je n’ose pas, on ne se connaît pas.'],
        ['nao', 'Chère madame, c’est ainsi qu’on épluche sur les grands navires.', { mood: 'ruse' }],
        ['mio', 'Vous saignez, monsieur.'],
        ['nao', 'C’est ainsi qu’on saigne sur les grands navires.', { mood: 'épuisé' }],
        ['mio', 'Vous avez des enfants ?'],
        ['nao', 'Non. J’ai quelqu’un qui me bat aux osselets.', { mood: 'peine' }],
        ['mio', 'Il fait l’idiot, le monsieur. Il fait ça depuis ce matin.', { if: { is: ['mio.promesse', 'rire'] }, mood: 'doute' }],
        ['mio', 'Moi, je bats le mur. Mais il ne fait plus d’efforts. Vous voulez jouer ?', { mood: 'doute' }],
      ],
      pick: [
        { text: 'Joue. Je finis les carottes.', to: 'joue' },
        { text: 'Il a trente repas à préparer, Mio.', to: 'tard' },
      ],
    },
    joue: {
      say: [
        ['nao', 'Perdu ! Vous êtes redoutable, madame.', { mood: 'joie' }],
        ['mio', 'Vous avez fait exprès.'],
        ['nao', 'Jamais de la vie.'],
        ['mio', 'C’est ce que disent les gens qui font exprès.', { mood: 'doute', shot: 'close' }],
      ],
      to: 'fin', do: { set: ['liens.nao.osselets', 'joue'] },
    },
    tard: {
      say: [
        ['nao', 'Oui. Les carottes. C’est bien, les carottes, ça ne vous regarde pas.', { mood: 'peur' }],
        ['mio', 'Je vous garde la place contre le mur, monsieur. Personne ne s’y met jamais.'],
      ],
      to: 'fin', do: { set: ['liens.nao.osselets', 'tard'] },
    },
    fin: {
      say: [
        ['mio', 'Il vous manque un bol pour ce soir. Je peux vous prêter celui-là. Il faudra me le rendre, il est à quelqu’un.'],
        ['nao', 'À qui ?', { mood: 'peur' }],
        ['mio', 'J’ai son nom. Il me manque la personne.', { if: { is: ['mio.sait', 'nom'] }, mood: 'peine' }],
        ['mio', 'Quelqu’un qui rentre tard. Je n’en sais pas plus.', { if: { not: { is: ['mio.sait', 'nom'] } }, mood: 'peine' }],
        ['nao', 'Je le laverai deux fois.', { mood: 'peine', shot: 'close' }],
      ],
    },
  } },
  'liens.nao.service': { who: 'gorobei', start: 'a', nodes: {
    a: {
      say: [
        ['gorobei', 'C’était bon. Je le dis une fois, à voix basse, et demain je nierai.', { if: { is: ['epreuve.liens.nao', 3] }, mood: 'colère' }],
        ['gorobei', 'J’ai mangé une semelle. Une semelle honnête, bien chaude. Mais une semelle.', { if: { is: ['epreuve.liens.nao', 1] }, mood: 'peine' }],
        ['gorobei', 'Trop salé au début, pas assez à la fin. Au milieu, trois cuillères de bonheur. Je les ai comptées.', { if: { all: [{ not: { is: ['epreuve.liens.nao', 3] } }, { not: { is: ['epreuve.liens.nao', 1] } }] }, mood: 'doute' }],
        ['hero', 'Vous avez fini l’assiette.'],
        ['gorobei', 'Et maintenant, monsieur l’inspecteur des soupes, donnez-moi ma note.'],
        ['heita', 'Quel inspecteur ? C’est le marchand de silence. Il m’en a laissé un échantillon.', { mood: 'doute' }],
        ['genjiro', 'Il collectionne les portes.'],
        ['kaede', 'Il a nourri quarante marins.', { mood: 'ruse' }],
        ['nao', 'Tout ça se tient. J’inspecte la soupe, en silence, devant une porte. Sur un bateau.', { mood: 'peur' }],
        ['gorobei', 'Mais alors, vous êtes qui ?', { mood: 'colère' }],
      ],
      pick: [
        { text: 'C’est mon ami. Ça suffira pour ce soir.', to: 'ami' },
        { text: 'Il vous le dira lui-même. Demain.', to: 'demain' },
      ],
    },
    ami: { say: [['gorobei', 'Il fallait le dire avant que je repasse mon tablier ! Asseyez-vous, l’ami. Vous êtes maigre comme une facture.', { mood: 'joie' }]], to: 'fin', do: [{ set: ['liens.nao.service', 'ami'] }, { bond: ['nao', 1] }] },
    demain: {
      say: [
        ['nao', 'Demain. Voilà. J’ai besoin d’un peu de temps.', { mood: 'peur' }],
        ['gorobei', 'Pour un nom ? Il est long comment ?', { mood: 'doute' }],
        ['nao', 'Trois lettres.', { mood: 'peine' }],
      ],
      to: 'fin', do: { set: ['liens.nao.service', 'demain'] },
    },
    fin: {
      say: [
        ['nao', 'Il faut jeter les épluchures à la rivière. C’est loin, la rivière. Il faut marcher.', { mood: 'doute' }],
        ['hero', 'Il y a un tas derrière la cour.'],
        ['nao', '{nom}. Il faut marcher.', { mood: 'peur' }],
      ],
    },
  } },
  'liens.nao.trois-semaines': { who: 'nao-relais', start: 'a', nodes: {
    a: {
      say: [
        ['nao', 'Je les jette une par une. Ça te laisse le temps de crier. La rivière couvre.', { mood: 'peur', shot: 'wide' }],
        ['hero', 'Tu avais jusqu’à ce soir.', { if: { is: ['liens.nao.delai', 'soir'] } }],
        ['nao', 'Il fait encore jour. Là-bas, derrière l’arbre. Un petit bout.', { if: { is: ['liens.nao.delai', 'soir'] }, mood: 'peur' }],
        ['hero', 'Trois semaines.'],
        ['nao', 'Vingt-quatre jours. J’avais arrondi. À mon avantage.', { mood: 'peine' }],
        ['hero', 'Tous les soirs, tu me demandais si je reprenais du riz.'],
        ['nao', 'Je vérifiais que tu étais encore là.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: 'Tu croyais que j’allais partir sans vous ?', to: 'partir', do: { bond: ['nao', 1] } },
        { text: 'Elle disait quoi d’autre, cette lettre ?', to: 'lettre', do: { bond: ['nao', 1] } },
        { text: '[Jeter le seau d’un coup, épluchures comprises]', to: 'seau', do: { set: ['liens.nao.rive', 'seau'] } },
      ],
    },
    partir: {
      say: [
        ['nao', 'Tu aurais dit que non. Tu aurais écrit. De très belles lettres, tous les mois.', { mood: 'peine' }],
        ['nao', 'Et c’est moi qui aurais fait la tournée ce jour-là. Tu imagines ? Livrer ça à Mio ?', { mood: 'ruse' }],
      ],
      to: 'suite',
    },
    lettre: {
      say: [
        ['nao', 'Des excuses. Des pages d’excuses, très polies. Et au milieu, toi.', { mood: 'doute' }],
        ['hero', 'C’est pour ça que tu l’as cachée ?'],
        ['nao', 'Non. Ça, c’est la raison que j’aurais aimé avoir.', { mood: 'peine' }],
      ],
      to: 'suite',
    },
    seau: {
      say: [
        ['nao', 'Eh ! C’était ma soirée, ça !', { mood: 'peur' }],
        ['hero', 'Il flotte bien.'],
        ['nao', 'C’est le seau de Kaede. Elle le compte.', { mood: 'peur' }],
        ['hero', 'Parle, Nao.'],
      ],
      to: 'suite',
    },
    suite: {
      say: [
        ['nao', 'À deux, quand l’un est en retard, l’autre regarde la porte. À trois, il y en a toujours un qui a déjà commencé à manger. J’aimais bien ce bruit-là.', { mood: 'peine' }],
        ['hero', 'J’ai vu ma chambre, là-bas. Ils l’avaient gardée.', { if: { flag: 'ame.sait' } }],
        ['nao', 'Alors c’était vrai. J’espérais qu’ils l’avaient louée. Vas-y, crie, c’est le moment.', { if: { flag: 'ame.sait' }, mood: 'peine' }],
        ['hero', 'Et si j’ai une maison, quelque part ?', { if: { not: 'ame.sait' } }],
        ['nao', 'Je t’accompagne. J’attendrai dehors. On me dit très bon avec les portes.', { if: { not: 'ame.sait' }, mood: 'ruse' }],
        ['nao', 'Et puis j’ai voulu tout réparer en une heure, sans rien te dire. Tu as vu comme j’ai bien réparé.', { mood: 'peine' }],
        ['hero', 'Tout le village t’a oublié.'],
        ['nao', 'J’ai toujours eu tendance à en faire trop.', { mood: 'ruse' }],
      ],
      pick: [
        { text: 'C’est bon, Nao. C’est pardonné.', to: 'pardon', do: { set: ['liens.nao.choix', 'pardon'] } },
        { text: 'Porte-le encore un peu.', to: 'porte', do: { set: ['liens.nao.choix', 'porte'] } },
      ],
    },
    pardon: {
      say: [
        ['nao', 'Déjà ? J’avais préparé un discours. Il y avait tout un passage sur les crapauds.', { mood: 'peur' }],
        ['hero', 'Quel rapport ?'],
        ['nao', 'Aucun. C’était pour repousser la fin.', { mood: 'peine' }],
      ],
      to: 'fin', do: { bond: ['nao', 2] },
    },
    porte: {
      say: [
        ['nao', 'Combien de temps ?', { mood: 'peur' }],
        ['hero', 'Vingt-quatre jours.'],
        ['nao', 'C’est correct. Et on se parle, pendant ?', { mood: 'peine' }],
        ['hero', 'Tous les soirs. Je te demanderai si tu reprends du riz.'],
      ],
      to: 'fin', do: { bond: ['nao', 1] },
    },
    fin: {
      say: [
        ['nao', 'Tout à l’heure, tu as dit « mon ami » devant Gorobei. J’ai failli lâcher la louche dans la soupe d’un monsieur.', { if: { is: ['liens.nao.service', 'ami'] }, mood: 'joie' }],
        ['nao', 'Tu leur as promis un nom pour demain. C’est malin. Maintenant, il m’en faut un.', { if: { is: ['liens.nao.service', 'demain'] }, mood: 'ruse' }],
        ['nao', 'Il me reste un bol à rendre. J’ai pris la mer avec des gens sans nom, et là, j’ai les jambes en coton.', { mood: 'peur' }],
        ['hero', 'Marche fort. Elle aime bien.'],
      ],
    },
  } },
  'liens.nao.compte': { who: 'mio', start: 'a', nodes: {
    a: {
      say: [
        ['nao', 'Bonsoir, madame. Je vous rapporte le bol.', { mood: 'peur' }],
        ['mio', 'Vous l’avez lavé ?'],
        ['nao', 'Deux fois.'],
        ['mio', 'Je vous ai entendu depuis la porte. Personne ne marche aussi fort la nuit. On dirait que vous le faites exprès.', { mood: 'doute' }],
      ],
      pick: [
        { text: '[Se taire et attendre]', to: 'tait', do: { bond: ['mio', 1] } },
        { text: '[Donner un coup de coude à Nao]', to: 'coude', do: { bond: ['nao', 1] } },
      ],
    },
    tait: { say: [['nao', '{nom}, dis quelque chose.', { mood: 'peur' }], ['hero', 'Non.', { shot: 'wide' }]], to: 'nom' },
    coude: {
      say: [
        ['nao', 'Aïe.', { mood: 'épuisé' }],
        ['mio', 'On vous tape souvent ?'],
        ['nao', 'Seulement quand je le mérite.'],
        ['mio', 'Ça va, alors.'],
      ],
      to: 'nom',
    },
    nom: {
      if: { is: ['mio.sait', 'nom'] }, else: 'odeur',
      say: [
        ['mio', '{nom} m’a donné un nom, avant de partir. Je l’ai gardé. Je ne savais pas sur qui le mettre.', { mood: 'doute' }],
        ['mio', 'Nao. Ça vous va ?', { mood: 'peur', shot: 'close' }],
        ['nao', 'C’est exactement ma taille.', { mood: 'peine' }],
      ],
      to: 'suite',
    },
    odeur: {
      say: [
        ['mio', 'Et vous sentez la pluie. Il n’a pas plu.', { mood: 'peur' }],
        ['nao', 'Je m’appelle Nao. C’est court. C’est fait pour être crié depuis une cour.', { mood: 'peur' }],
        ['mio', 'Nao.', { mood: 'peur', shot: 'close' }],
      ],
      to: 'suite',
    },
    suite: {
      say: [
        ['mio', 'Ta chaussure.', { mood: 'doute' }],
        ['nao', 'Quoi, ma chaussure ?', { mood: 'peur' }],
        ['mio', 'J’avais mis ma dent dedans.', { mood: 'peine' }],
        ['nao', 'J’ai marché dessus toute la journée.', { mood: 'peine', shot: 'close' }],
        ['mio', 'C’était fait pour.', { mood: 'joie' }],
        ['mio', 'Et aux osselets, tu fais exprès de perdre.', { if: { is: ['liens.nao.osselets', 'joue'] }, mood: 'joie' }],
        ['nao', 'Jamais de la vie.', { if: { is: ['liens.nao.osselets', 'joue'] }, mood: 'joie' }],
        ['mio', 'Et tu me dois une partie. Le mur n’en peut plus.', { if: { is: ['liens.nao.osselets', 'tard'] }, mood: 'joie' }],
        ['nao', 'J’avais préparé un discours.', { if: { is: ['liens.nao.choix', 'pardon'] }, mood: 'peine' }],
        ['mio', 'Avec des crapauds ?', { if: { is: ['liens.nao.choix', 'pardon'] } }],
        ['hero', 'Assieds-toi, Nao. Tu reprends du riz ?', { if: { is: ['liens.nao.choix', 'porte'] } }],
        ['nao', 'Oui. Beaucoup.', { if: { is: ['liens.nao.choix', 'porte'] }, mood: 'peine' }],
        ['mio', '{nom}, tu peux te pousser, maintenant.', { if: { is: ['mio.promesse', 'place'] }, mood: 'joie' }],
        ['mio', 'Tu as fait l’idiot toute la journée. J’ai failli rire deux fois. J’ai tenu.', { if: { is: ['mio.promesse', 'rire'] }, mood: 'joie' }],
        ['hero', 'Mio, tu as sorti un bol de trop.'],
        ['mio', 'Un. Deux. Trois.', { mood: 'doute' }],
        ['mio', 'Non.', { mood: 'joie', shot: 'close' }],
      ],
      do: [{ give: 'bol-nao' }, { bond: ['nao', 2] }, { bond: ['mio', 1] }],
    },
  } },

  // ——— Ambiances ———
  'liens.sakuzo.ambiance': { who: 'liens.sakuzo', start: [{ if: porter, to: 'inconnu' }, { if: { done: 'liens.kaede' }, to: 'apres' }, 'avant'], nodes: {
    avant: {
      say: [
        ['liens.sakuzo', 'Aujourd’hui : neuf roues, quatorze oies, un courrier. Les oies ont payé, elles.', { if: { not: { rank: 2 } }, mood: 'ruse' }],
        ['hero', 'Neuf roues ?', { if: { not: { rank: 2 } } }],
        ['liens.sakuzo', 'La neuvième roulait toute seule. Je l’ai laissée passer, elle avait l’air de savoir où elle allait.', { if: { not: { rank: 2 } } }],
        ['liens.sakuzo', 'Un galon de plus sur la manche ? Au péage, ça ne change rien. J’ai déjà fait payer un général et sa chèvre. La chèvre a discuté.', { if: { all: [{ rank: 2 }, { not: { rank: 3 } }] } }],
        ['liens.sakuzo', 'Avec ton insigne, tu passes sans payer. C’est le règlement. Ça me manque un peu, de te voir retourner tes poches.', { if: { rank: 3 }, mood: 'peine' }],
      ],
      to: 'main',
    },
    apres: {
      say: [
        ['liens.sakuzo', 'La patronne revient, certains soirs. Elle marche, elle s’arrête, elle écoute, elle repart. Je lui fais un prix.'],
        ['liens.sakuzo', 'Elle voulait savoir si j’avais des formulaires de réclamation. Je lui ai donné un champignon.', { if: { is: ['liens.kaede.choix', 'voix'] }, mood: 'doute' }],
        ['liens.sakuzo', 'Hier, elle chantait une histoire de navet. J’ai regardé ailleurs, avec les deux sourcils.', { if: { is: ['liens.kaede.choix', 'conte'] }, mood: 'joie' }],
      ],
      to: 'main',
    },
    inconnu: {
      say: [
        ['liens.sakuzo', 'Aujourd’hui : six roues, onze oies, et toi, sur une ligne à part. C’est ma main qui a choisi. Je ne discute pas avec elle.', { mood: 'doute' }],
        ['liens.sakuzo', 'La dame du relais me fait relire une vieille page, certains soirs. « Passe un enfant, seul, avec une clochette. Dit bonsoir. » Elle pleure à « bonsoir ». Elle ne sait pas pourquoi.', { if: { done: 'liens.kaede' }, mood: 'peine' }],
        ['liens.sakuzo', 'J’ai une vieille page qui me tracasse. « Passe un enfant, seul, avec une clochette. Dit bonsoir. » J’ai tout le monde, dans ce carnet. Celui-là, je ne sais plus où il va.', { if: { not: { done: 'liens.kaede' } }, mood: 'doute' }],
        ['hero', 'Bonsoir, Sakuzô.', { mood: 'peine', shot: 'close' }],
        ['liens.sakuzo', 'Bonsoir.'],
        ['liens.sakuzo', 'C’est curieux. J’ai l’impression d’avoir fait une addition, et qu’elle tombe juste.', { mood: 'doute' }],
      ],
    },
    main: { say: [['liens.sakuzo', 'Deux armées sont passées, l’autre nuit. Je n’ai rien fait payer. J’ai compté, par habitude, à l’aller et au retour. J’aurais dû m’arrêter à l’aller.', { if: { flag: 'guerre.rives' }, mood: 'peine' }], ['liens.sakuzo', 'J’écris de la gauche devant tout le monde, maintenant. Personne n’a rien remarqué. Quarante ans de précautions pour des gens qui ne regardaient pas.', { if: { done: 'liens.rino' }, mood: 'colère' }]] },
  } },
  'liens.wakana.ambiance': { who: 'liens.wakana', start: [{ if: porter, to: 'inconnu' }, { if: { done: 'liens.rino' }, to: 'apres' }, 'avant'], nodes: {
    avant: {
      say: [
        ['liens.wakana', 'Bonjour, vous deux.'],
        ['hero', 'Il n’y a que moi.'],
        ['liens.wakana', 'Je parle à tes sandales. Attends ton tour.', { mood: 'colère' }],
        ['liens.wakana', 'La gauche dit que tu pars avant de regarder. La droite n’ose pas te contredire.', { if: { not: { rank: 2 } } }],
        ['liens.wakana', 'Elles me disent qu’on te salue, maintenant. Elles, elles marchent toujours dans la boue. Pense à elles.', { if: { all: [{ rank: 2 }, { not: { rank: 3 } }] } }],
        ['liens.wakana', 'La tour m’a commandé des bottes de cérémonie pour toi. J’ai refusé. Elles auraient eu honte, toujours assises.', { if: { rank: 3 }, mood: 'ruse' }],
      ],
    },
    inconnu: {
      say: [
        ['liens.wakana', 'Bonjour, vous deux.'],
        ['hero', 'Elles vont bien ?'],
        ['liens.wakana', 'La gauche dit qu’elle me connaît. La droite n’ose pas la contredire.', { mood: 'doute' }],
        ['hero', 'Et vous, vous me connaissez ?', { mood: 'peine' }],
        ['liens.wakana', 'J’ai tes pieds. Au-dessus, c’est du brouillard.', { mood: 'peur' }],
        ['liens.wakana', 'Ça m’est arrivé une fois. Je n’ai rien dit à personne, et ça a duré dix ans.', { if: { done: 'liens.rino' }, mood: 'peine' }],
        ['liens.wakana', 'Déchausse-toi. Je t’écris ton nom sous la semelle, à la craie. Celui-là, je soulèverai pour vérifier. Tous les lundis.', { mood: 'colère', shot: 'close' }],
      ],
    },
    apres: {
      say: [
        ['liens.wakana', 'On m’a rapporté les chaussures du col. Une d’ici, une d’en face, toutes mélangées. Elles s’entendent très bien. Ce sont les pieds qui font des histoires.', { if: { flag: 'guerre.col' }, mood: 'ruse' }],
        ['liens.wakana', 'L’étagère du bas est vide. J’y ai mis une plante. Elle est aimable, mais elle n’a pas de conversation.', { mood: 'peine' }],
        ['liens.wakana', 'La mère est venue me rendre neuf paires de lacets. On les a rangées ensemble, une par une. Elle est restée jusqu’à la fermeture.', { if: { is: ['liens.rino.choix', 'famille'] }, mood: 'peine' }],
        ['liens.wakana', 'La petite passe le lundi. Elle s’assied, elle ne commande rien. Alors je lui ressemelle ce qu’elle a aux pieds.', { if: { is: ['liens.rino.choix', 'seule'] } }],
      ],
    },
  } },
  'liens.nao.ambiance': { who: 'nao-relais', start: [{ if: { not: { done: 'liens.nao' } }, to: 'avant' }, 'apres'], nodes: {
    avant: { say: [['nao', 'Si on te demande, je suis cuisinier. Si on te demande de goûter, tu as déjà mangé.', { mood: 'ruse' }]] },
    apres: {
      say: [
        ['nao', 'Je reprends du riz tous les soirs. Je n’ose pas dire non. Je crois que tu remplis exprès.', { if: { is: ['liens.nao.choix', 'porte'] }, mood: 'ruse' }],
        ['nao', 'Mio a réclamé le discours. Elle a tenu jusqu’au bout. Elle trouve que les crapauds arrivent trop tard.', { if: { is: ['liens.nao.choix', 'pardon'] }, mood: 'joie' }],
        ['nao', 'J’ai retrouvé mon tableau de mensonges. J’avais prévu « dompteur » pour Isao. Quel gâchis.', { if: { is: ['liens.nao.delai', 'tableau'] }, mood: 'ruse' }],
        ['nao', 'Otsuru avait rallongé les manches de mon manteau, au cas où. Elles tombent juste. Elle a dit « évidemment » et elle a pleuré dans l’ourlet.', { if: { is: ['manteau', 'garde'] }, mood: 'peine' }],
        ['nao', 'Otsuru a recousu ma poche secrète. « Si tu caches encore quelque chose, que ce soit proprement. »', { if: { is: ['manteau', 'poche'] }, mood: 'joie' }],
        ['nao', 'Kaede cherche un seau. J’ai dit que c’était toi. J’ai arrêté de mentir, tu vois.', { if: { is: ['liens.nao.rive', 'seau'] }, mood: 'ruse' }],
        ['nao', 'Kaede compte les oreillers, maintenant. Le mien, elle le compte deux fois.', { if: { is: ['liens.nao.kaede', 'oreiller'] } }],
        ['nao', 'La marmite est intacte. J’ai demandé à Kaede si je pouvais la brûler un peu, pour les quatre ans. Elle a dit qu’on s’arrangerait.', { if: { is: ['liens.nao.kaede', 'marmite'] }, mood: 'joie' }],
        ['nao', 'Un garde m’a salué parce que je te connais. J’ai salué aussi. Ça a duré, on ne savait pas qui devait s’arrêter.', { if: { rank: 3 }, mood: 'joie' }],
      ],
    },
  } },
}

// Une fois l'histoire finie, un lien ne s'ouvre plus s'il n'a plus de sens : « porter » efface le héros des mémoires, « porter » et « rompre » rendent tous les souvenirs.
// L'heure ne passe pas toute seule : une scène de jour commence par attendre le jour, si le joueur arrive de nuit.
const pasLeJour = { not: { hour: 0 } }
export const quests = {
  'liens.kaede': {
    kind: 'bond', title: 'Le cinquième accusé de réception', hook: 'Kaede veut refaire un inventaire déjà fait.',
    if: { all: [{ bells: 2 }, { not: porter }] }, from: { who: 'kaede', talk: 'liens.kaede.inventaire' },
    steps: [
      { kind: 'wait', hour: 0, at: V.cour, if: pasLeJour, goal: 'Kaede ne fait jamais d’inventaire à la lampe : ça ajoute des caisses. Attends le jour dans la cour.' },
      {
        kind: 'find', goal: 'Fais le tour du relais avec la liste de Kaede.',
        spots: [
          { at: V.comptoir, name: 'Liste de Kaede', note: 'Cordes, bâches, lanternes, ficelle. Et tout en bas, rayé deux fois : « lui en parler ».' },
          { at: V.reserve, name: 'Caisses de reçus', note: 'Une caisse par année, étiquette vers la porte. Celle d’il y a dix ans est tournée contre le mur, comme une punie.' },
          { at: V.abri, name: 'Bâches pliées', note: 'Comptées, pliées, ficelées. Kaede a refait chaque nœud hier soir. Certains ont encore chaud, on dirait.' },
        ],
      },
      { kind: 'talk', who: 'kaede', talk: 'liens.kaede.colis', at: V.reserve, goal: 'Finis l’inventaire avec Kaede, dans la réserve.' },
      { kind: 'trial', game: 'convoi', at: V.relais, goal: 'Mène les archives jusqu’à la vieille borne.', with: { cargo: 'les archives du relais', twist: 'vent' } },
      { kind: 'wait', hour: 1, at: V.borne, goal: 'Sakuzô recompte les caisses une par une. Reste à la vieille borne jusqu’au soir.' },
      { kind: 'talk', who: 'liens.sakuzo', talk: 'liens.sakuzo.carnet', goal: 'Demande à Sakuzô où poser les caisses.' },
      {
        kind: 'walk', who: 'kaede', at: { ...V.borne, x: 0.4, z: 166.8 }, to: V.arche, goal: 'Marche derrière Kaede jusqu’à la porte.',
        lines: [
          ['kaede', 'Plus loin. Vingt pas. Voilà. Maintenant avance, et laisse sonner.'],
          ['hero', 'Vous marchez vite.'],
          ['kaede', 'Ce soir-là, encore plus. J’avais livré cinq plis, en avance partout. C’est au retour que j’étais en retard.', { mood: 'épuisé' }],
          ['kaede', 'Il pleuvait. J’ai croisé un enfant tout seul, qui allait dans l’autre sens. Je me suis dit : quelqu’un suit.', { mood: 'peine' }],
          ['hero', 'Et quelqu’un suivait ?'],
          ['kaede', 'La pluie. Cent pas plus loin, la clochette avait changé de côté. Elle était derrière moi.', { mood: 'peur' }],
          ['hero', 'C’est vous que je suivais.'],
          ['kaede', 'Jusqu’à cette porte. Je l’ai entendue tout du long. Et je me disais que mes bottes prenaient l’eau, et qu’il fallait que je me dépêche.', { mood: 'peine' }],
        ],
      },
      { kind: 'talk', who: 'kaede', talk: 'liens.kaede.demi-tour', at: V.arche, goal: 'Kaede s’est arrêtée. Va la rejoindre.' },
      { kind: 'wait', hour: 2, at: V.cour, leave: true, goal: 'Laisse à Kaede le temps de finir ses écritures.' },
      { kind: 'talk', who: 'kaede', talk: 'liens.kaede.recu', goal: 'La lampe du comptoir est restée allumée. Va voir Kaede.' },
    ],
    reward: [{ xp: 170 }, { money: 40 }, { learn: 'equipe.kaede' }],
  },
  'liens.rino': {
    kind: 'bond', title: 'Le point de gauchère', hook: 'Rinô se gratte le bras et accuse la météo.',
    if: { all: [{ bells: 1 }, { not: porter }, { not: rompre }] }, from: { who: 'rino', talk: 'liens.rino.manche' },
    steps: [
      { kind: 'wait', hour: 0, at: V.abri, if: pasLeJour, goal: 'Rinô ne montre pas ses points à la lampe. Attends le jour à l’abri des bâches.' },
      {
        kind: 'walk', who: 'rino', to: V.infirmerie, goal: 'Accompagne Rinô à l’entrée des soins.',
        lines: [
          ['rino', 'Tu poses le pied gauche de travers depuis trois jours. J’attendais que tu te plaignes.'],
          ['hero', 'Je ne me plains pas.'],
          ['rino', 'C’est noté. Dans la colonne des symptômes.', { mood: 'ruse' }],
          ['hero', 'Et ta mère, elle met toujours une assiette de trop ?'],
          ['rino', 'Toujours. Avant, j’y posais mes arêtes. Depuis quelque temps, je n’ose plus.', { mood: 'doute' }],
          ['rino', 'À la maison, on dit que mon bras, c’était une soignante de passage. Une gauchère. On a oublié son nom, sa tête, et si elle avait mangé.'],
          ['hero', 'Ta mère a oublié si quelqu’un avait mangé ?'],
          ['rino', 'Ah. Toi aussi, ça te fait peur.', { mood: 'peur' }],
        ],
      },
      { kind: 'talk', who: 'rino', talk: 'liens.rino.poireau', at: V.infirmerie, goal: 'Aide Rinô à faire sa démonstration.' },
      {
        kind: 'trial', game: 'enquete', at: V.infirmerie, goal: 'Trouve qui se tait à propos de la main gauche.',
        with: {
          question: 'Qui sait à qui était la main gauche, et n’en dort plus ?',
          witnesses: [
            { who: 'otsuru', talk: 'liens.temoin.otsuru' },
            { who: 'liens.sakuzo', talk: 'liens.temoin.sakuzo' },
            { who: 'liens.wakana', talk: 'liens.temoin.wakana' },
          ],
          clues: [
            { id: 'trousse', at: V.lingerie, name: 'Trousse sans nom', note: 'Oubliée sous une pile de draps. L’aiguille est tordue du mauvais côté. Prends-la de la main gauche, et elle devient droite.' },
            { id: 'greffe', at: V.jardin, name: 'Prunier recousu', note: 'On a soigné cet arbre comme on soigne un bras. Le nœud est à l’envers, et l’écorce a poussé dix ans par-dessus.' },
            { id: 'bottes', at: V.bains, name: 'Bottes dans l’étuve', note: 'Des bottes d’homme cachées derrière le linge. Semelle neuve, cuir graissé de ce matin, marque de Wakana. Le ticket dit « pour lundi ».' },
            { id: 'quittance', at: V.abri, name: 'Quittance de péage', note: 'L’encre a bavé sur toute la ligne, comme quand la main repasse sur ce qu’elle vient d’écrire. C’est signé Sakuzô, avec un petit sourcil.' },
          ],
          lies: [
            { who: 'liens.wakana', clue: 'bottes', reply: 'Je les ai sorties par-derrière quand vous avez tourné le coin. Dix ans que je les graisse. Le cuir qu’on oublie, ça casse.' },
            { who: 'liens.sakuzo', clue: 'quittance', reply: 'Bon. J’écris de la gauche. Le règlement voulait la droite, alors la droite tenait mon chapeau. Quarante ans de fraude. Vous allez prévenir les oies ?' },
          ],
          culprits: [
            { who: 'otsuru', text: 'Elle lit ce point comme une lettre, et jure qu’elle n’en connaît pas l’auteur.' },
            { who: 'liens.sakuzo', text: 'Il a compté sept places et six noms. Et son sourcil gauche ment.' },
            { who: 'liens.wakana', text: 'On lui parle d’une gauchère, elle répond « un gaucher ».' },
          ],
          truth: 'liens.wakana',
        },
      },
      { kind: 'talk', who: 'liens.wakana', talk: 'liens.wakana.lundi', goal: 'Retourne voir Wakana, avec les bottes.' },
      { kind: 'talk', who: 'rino', talk: 'liens.rino.nom', at: V.banc, leave: true, goal: 'Rinô s’est assise devant les bains. Rejoins-la.' },
      { kind: 'wait', hour: 1, at: V.jardin, goal: 'Attends le soir au jardin des simples.' },
      { kind: 'talk', who: 'rino', talk: 'liens.rino.assiette', at: { ...V.lingerie, name: 'Maison de Rinô' }, if: { is: ['liens.rino.choix', 'famille'] }, goal: 'Va dîner chez Rinô. Emporte les bottes.' },
      { kind: 'talk', who: 'rino', talk: 'liens.rino.prunier', at: { ...V.jardin, name: 'Prunier recousu' }, if: { is: ['liens.rino.choix', 'seule'] }, goal: 'Rinô est dans le prunier. Approche.' },
      { kind: 'wait', hour: 0, at: V.infirmerie, goal: 'Reviens à l’entrée des soins au matin.' },
      { kind: 'talk', who: 'rino', talk: 'liens.rino.aiguille', at: V.infirmerie, goal: 'Demande à Rinô si elle a dormi.' },
    ],
    reward: [{ xp: 180 }, { money: 40 }, { learn: 'equipe.rino' }],
  },
  'liens.takeru': {
    kind: 'bond', title: 'Enchanté, Takeru', hook: 'Takeru te regarde comme un mot qu’il a sur le bout de la langue.',
    if: { all: [{ flag: 'guerre.rives' }, { not: porter }, { not: rompre }] }, from: { who: 'takeru', talk: 'liens.takeru.enchante' },
    steps: [
      { kind: 'trial', game: 'toits', at: V.pont, goal: 'Cours contre Takeru jusqu’à la place de la tour.', with: { rival: 'takeru', twist: 'tour' } },
      { kind: 'talk', who: 'takeru', talk: 'liens.takeru.boulettes', at: V.tour, goal: 'Reprends ton souffle à côté de Takeru.' },
      {
        kind: 'find', goal: 'Va chercher les autres, justement.',
        spots: [
          { at: V.ruelle, name: 'Sous le troisième seau', note: '« Takeru ». Le seau fuit depuis. Il a gravé des excuses à côté, puis il a réparé le seau, mal.' },
          { at: V.rue, name: 'Montant d’une échoppe', note: '« Takeru », et la date de son anniversaire. Il se l’est souhaité à lui-même, avec un point d’exclamation.' },
          { at: V.mur, name: 'Mur de l’école', note: 'Sept fois son nom, l’un au-dessus de l’autre. Un par année d’école, toujours à hauteur de ses yeux.' },
          { at: V.reserve, name: 'Poutre du relais', note: '« Takeru était là. » Dessous, beaucoup plus petit : « s’il vous plaît ».' },
        ],
      },
      { kind: 'talk', who: 'genjiro', talk: 'liens.takeru.genjiro', goal: 'Genjirô connaît le bois et les clous. Parle-lui.' },
      { kind: 'talk', who: 'takeru', talk: 'liens.takeru.onze', at: V.abri, goal: 'Trouve Takeru à l’abri des bâches.' },
      {
        kind: 'walk', who: 'takeru', at: V.abri, to: V.milieu, if: { is: ['liens.takeru.choix', 'raconte'] }, goal: 'Raconte tout à Takeru, jusqu’au pont.',
        lines: [
          ['hero', 'La première fois, tu m’as dit que je cherchais quelqu’un qui n’existait pas. Puis on s’est battus sur ce pont.'],
          ['takeru', 'J’ai gagné.'],
          ['hero', 'Tu as glissé.'],
          ['takeru', 'C’est humide, un pont.', { mood: 'colère' }],
          ['hero', 'C’est ce que tu as dit. Mot pour mot. Le matin de l’examen, tu sautillais. Tu disais que tu avais froid de l’intérieur.'],
          ['takeru', 'C’est bien trouvé. J’étais drôle, avec toi.', { mood: 'peine' }],
          ['hero', 'Et un matin où je partais, tu as couru jusqu’à la vieille borne pour me rendre un gant. Il n’était pas à moi.'],
          ['takeru', 'Je sais bien qu’il n’était pas à toi.'],
          ['takeru', 'Pourquoi est-ce que je sais ça ?', { mood: 'peur' }],
        ],
      },
      {
        kind: 'walk', who: 'takeru', at: V.abri, to: V.milieu, if: { is: ['liens.takeru.choix', 'neuf'] }, goal: 'Invente la suite avec Takeru, jusqu’au pont.',
        lines: [
          ['takeru', 'Règle numéro un. On a un salut secret. Avec le coude, comme ça.'],
          ['hero', 'On dirait que tu t’es coincé dans une porte.'],
          ['takeru', 'Exactement. Personne ne nous le volera.', { mood: 'joie' }],
          ['hero', 'Règle numéro deux. C’est toi qui paies les boulettes. C’est la tradition.'],
          ['takeru', 'Depuis quand ?', { mood: 'doute' }],
          ['hero', 'Depuis la règle numéro deux.'],
          ['takeru', 'Règle trois. Si l’un oublie l’autre, l’autre se présente. Autant de fois qu’il faut, et sans soupirer.', { mood: 'peine' }],
          ['hero', 'Sans soupirer, c’est beaucoup demander.'],
          ['takeru', 'Un soupir par semaine. C’est mon dernier prix.', { mood: 'ruse' }],
        ],
      },
      { kind: 'talk', who: 'takeru', talk: 'liens.takeru.douze', at: V.milieu, goal: 'Regarde sous la rambarde avec Takeru.', do: [{ set: 'liens.takeru.retour' }] },
    ],
    reward: [{ xp: 190 }, { money: 45 }, { learn: 'equipe.takeru' }],
  },
  'liens.nao': {
    kind: 'bond', title: 'Le troisième bol', hook: 'Un cuisinier inconnu tient sa louche à l’envers. Tu le connais.',
    if: { all: [{ done: 'kiri.debarquer' }, { not: porter }, { not: rompre }] }, from: { who: 'nao-relais', talk: 'liens.nao.menteur' },
    steps: [
      { kind: 'wait', hour: 0, at: V.cour, if: pasLeJour, goal: 'Les témoins de Nao dorment, et ses mensonges aussi. Attends le jour dans la cour.' },
      {
        kind: 'find', goal: 'Ramasse les mensonges de Nao avant qu’ils se rencontrent.',
        spots: [
          { at: V.porte, name: 'Planche de Genjirô', note: '« Passé ce matin : un collectionneur de portes. La mienne est dans ses trois préférées. » Le mot « trois » est souligné. Genjirô est vexé.' },
          { at: V.rambarde, name: 'Carnet de Heita', note: '« Un marchand de silence, venu de loin. M’en a laissé un échantillon. Bonne qualité. »' },
          { at: V.rue, name: 'Ardoise de Gorobei', note: '« Fermé une heure : visite de l’inspecteur des soupes. » Gorobei a repassé son tablier. Il ne l’avait pas fait pour son mariage.' },
        ],
      },
      { kind: 'talk', who: 'kaede', talk: 'liens.nao.louche', goal: 'Demande à Kaede ce qu’elle pense du nouveau cuisinier.' },
      { kind: 'talk', who: 'mio', talk: 'liens.nao.monsieur', goal: 'Sauve les carottes de Nao, dans la cour.' },
      { kind: 'wait', hour: 1, at: V.table, goal: 'Trente bols à remplir. Épluche avec Nao jusqu’à la tombée du jour, et compte ses doigts.' },
      {
        kind: 'trial', game: 'banquet', at: V.table, goal: 'Nourris les caravaniers avec un cuisinier qui n’en est pas un.',
        with: {
          cook: 'nao',
          guests: [
            'Deux bouillons pour mes mules. Patience ne veut pas de poivre. L’autre Patience ne mange que si on s’excuse.',
            'La même chose que mon voisin, mais en mieux. Et servez-moi pendant qu’il regarde.',
            'Un plat comme ceux de ma grand-mère. Elle cuisinait très mal. J’y tiens.',
            'Rien pour moi, je n’ai pas faim. Je vais juste finir les assiettes des autres. Faites-les grandes.',
            'Une soupe pour l’inspecteur des soupes. C’est moi qui offre. Je veux le voir goûter la sienne.',
          ],
        },
      },
      { kind: 'talk', who: 'gorobei', talk: 'liens.nao.service', at: V.table, goal: 'Gorobei veut dire un mot au cuisinier. Reste à côté.' },
      {
        kind: 'walk', who: 'nao-relais', at: { ...V.table, x: 2.6, z: 85.6 }, to: V.milieu, goal: 'Porte les épluchures à la rivière avec Nao.',
        lines: [
          ['nao', 'Inspecteur des soupes, c’était quand même bien trouvé.', { mood: 'ruse' }],
          ['hero', 'Nao.'],
          ['nao', 'Et le silence ! Heita m’a demandé s’il se gardait au frais.', { mood: 'joie' }],
          ['hero', 'Nao. On marche.'],
          ['nao', 'Oui. Bon. La lettre avec ton nom. Je t’ai dit que je l’avais lue. Je ne t’ai pas dit depuis quand.', { mood: 'doute' }],
          ['nao', 'Trois semaines. Je lui avais cousu une poche exprès dans mon manteau. Mal.', { mood: 'peur' }],
          ['hero', 'Pourquoi ?'],
          ['nao', 'Le soir, on mangeait à trois avec deux bols. Tu prenais la casserole. J’ai lu la lettre, et j’ai regardé la casserole.', { mood: 'peine' }],
          ['nao', 'Alors j’ai recousu la poche. Voilà. On est arrivés, c’est malin.', { mood: 'peine' }],
        ],
      },
      { kind: 'talk', who: 'nao-relais', talk: 'liens.nao.trois-semaines', at: V.milieu, goal: 'Vide le seau, et réponds à Nao.' },
      { kind: 'wait', hour: 2, at: V.cour, goal: 'Rentre avec Nao quand la cour est vide.' },
      { kind: 'talk', who: 'mio', talk: 'liens.nao.compte', at: V.table, goal: 'Mio a laissé la lampe allumée. Accompagne Nao.' },
    ],
    reward: [{ xp: 190 }, { money: 45 }, { learn: 'equipe.nao' }],
  },
}
