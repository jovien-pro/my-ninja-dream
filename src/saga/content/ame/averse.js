// Quêtes principales 1 à 4 : la petite averse, le quart de ton, la note du quai, la chambre à louer.
import { L } from './lieux.js'

const est = (fait, valeur) => ({ is: [fait, valeur] })

export const talks = {
  // 1. La petite averse
  'ame.otama.arrivee': { who: 'ame.otama', start: 'a', nodes: {
    a: {
      say: [
        ['ame.otama', 'Sans parapluie. Soit tu viens de loin, soit tu as perdu un pari.', { mood: 'ruse' }],
        ['hero', 'Je viens de loin.'],
        ['ame.otama', 'Avec un galon sur la sacoche, en plus. Ne te réjouis pas, c’est le même prix.', { if: { rank: 2 } }],
        ['ame.otama', 'Deux mouchoirs, sept ryôs. Tu en auras besoin à la tombée du jour. Tout le monde en a besoin.'],
        ['hero', 'Je n’ai pas de rhume. Je cherche une cloche.'],
        ['ame.otama', 'Il y en a une au parapluie de chaque gosse. Tu veux laquelle ? Elles sonnent toutes, et surtout le matin.'],
      ],
      pick: [
        { text: 'Sept ryôs. Voilà.', to: 'paye', do: [{ money: -7 }, { set: ['ame.prix', 'paye'] }] },
        { text: 'Quatre, et je livre votre panier.', to: 'marchande', do: [{ money: -5 }, { set: ['ame.prix', 'marchande'] }, { bond: ['ame.otama', 1] }] },
        { text: 'Et si je ne pleure pas ?', to: 'sec', do: [{ money: -7 }, { set: ['ame.prix', 'sec'] }] },
      ],
    },
    paye: {
      say: [
        ['ame.otama', 'Sans discuter ? Range-moi ça, on va croire que je vole les gens.', { mood: 'doute' }],
        ['hero', 'Vous les volez ?'],
        ['ame.otama', 'Un peu. Mais d’habitude, ils participent.', { mood: 'joie' }],
      ],
      to: 'fin',
    },
    marchande: {
      say: [
        ['ame.otama', 'Cinq, le panier, et tu me dis que l’ourlet est beau.', { mood: 'ruse' }],
        ['hero', 'L’ourlet est beau.'],
        ['ame.otama', 'Il est superbe. Enfin quelqu’un qui sait parler d’argent.', { mood: 'joie' }],
      ],
      to: 'fin',
    },
    sec: {
      say: [
        ['ame.otama', 'Tout le monde dit ça à midi. À six heures, ils me paient le double et ils s’essuient sur ma manche.', { mood: 'ruse' }],
        ['hero', 'Donnez toujours.'],
        ['ame.otama', 'Les yeux secs, c’est sept ryôs aussi. Je ne fais pas de jaloux.'],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['ame.otama', 'Le second est pour quelqu’un qui pleurera à ta place. Et je ne rembourse jamais.'],
        ['ame.otama', 'Le panier est là. Huit clients, autour des halles. Un mouchoir en retard, c’est une manche fichue.', { if: est('ame.prix', 'marchande') }],
        ['ame.otama', 'Et prends donc ce panier, puisque tu vas aux halles. Huit clients. Un mouchoir en retard, c’est une manche fichue.', { if: { not: est('ame.prix', 'marchande') } }],
        ['hero', 'Il se passe quoi, à la tombée du jour ?'],
        ['ame.otama', 'L’averse.'],
        ['hero', 'Il pleut déjà.'],
        ['ame.otama', 'Ça ? Ça, c’est le temps qu’il fait.'],
      ],
      do: [{ give: 'mouchoirs-otama' }, { start: 'ame.arrivee' }],
    },
  } },
  'ame.daigen.arrivee': { who: 'ame.daigen', start: 'a', nodes: {
    a: {
      say: [
        ['ame.daigen', 'Attention à la marche. Et à la poutre. Et à moi, pardon, je recule.'],
        ['ame.daigen', 'Tu as mangé ? Dis non. Il me reste des bols.'],
        ['hero', 'Combien ?'],
        ['ame.daigen', 'J’en pose dix-neuf, un par bouche. Ça tombe juste. Et puis ça ne va pas, alors j’en rajoute jusqu’à ce que ça aille.', { mood: 'doute' }],
        ['hero', 'Et ça va à combien ?'],
        ['ame.daigen', 'Soixante.', { mood: 'peine' }],
        ['hero', 'Vous êtes dix-neuf.'],
        ['ame.daigen', 'Depuis dix ans, oui. Le cuisinier ne me parle plus.'],
      ],
      pick: [
        { text: 'Donnez-m’en un. Deux, si ça aide.', to: 'mange', do: [{ set: ['ame.halles', 'mange'] }, { bond: ['ame.daigen', 1] }] },
        { text: 'La pancarte dit « fermé pour averse ». Fermé quand ?', to: 'question', do: { set: ['ame.halles', 'question'] } },
      ],
    },
    mange: {
      say: [
        ['ame.daigen', 'Ça aide ! Prends la cuillère en bois. Celles en fer, je les ai pliées en faisant la vaisselle.', { mood: 'joie' }],
        ['hero', 'Toutes ?'],
        ['ame.daigen', 'Elles étaient fines.', { mood: 'peine' }],
      ],
      to: 'fin',
    },
    question: {
      say: [
        ['ame.daigen', 'Ce soir, six heures. L’équipe s’assoit, je distribue les mouchoirs, on pleure vingt minutes, et on recharge les péniches.'],
        ['hero', 'Vous pleurez pourquoi ?'],
        ['ame.daigen', 'L’humidité. Il y a eu une circulaire.'],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['ame.daigen', 'Ne te mets pas trop près de moi, ce soir. Il paraît que j’éclabousse.', { mood: 'peine' }],
        ['ame.daigen', 'Et va voir notre panneau, il est très beau. Je l’ai redressé hier. Maintenant, il penche de l’autre côté.'],
      ],
    },
  } },
  'ame.mugi.averse': { who: 'ame.mugi', start: 'a', nodes: {
    a: {
      say: [
        ['ame.mugi', 'Toi non plus, tu pleures pas.', { mood: 'doute' }],
        ['ame.mugi', 'Baisse-toi. Montre. T’as mis quelque chose dedans ?', { mood: 'ruse' }],
        ['hero', 'Non.'],
        ['ame.mugi', 'Faut le dire, si t’as triché, j’ai des paris en cours. T’as six ans ?'],
        ['hero', 'Un peu plus.'],
        ['ame.mugi', 'Dix ?'],
        ['hero', 'Un peu plus.'],
        ['ame.mugi', 'Alors t’as pas le droit. Après dix ans, tout le monde pleure. Regarde, même le monsieur des amendes.'],
        ['ame.mugi', 'C’est toi qui as payé mamie sans discuter ? Elle s’inquiète pour toi.', { if: est('ame.prix', 'paye') }],
        ['ame.mugi', 'C’est toi qui as marchandé avec mamie ? Elle a chanté tout l’après-midi.', { if: est('ame.prix', 'marchande'), mood: 'joie' }],
        ['ame.mugi', 'C’est toi qui as dit à mamie que tu pleurerais pas ? J’ai mis deux bonbons sur toi. J’ai gagné.', { if: est('ame.prix', 'sec'), mood: 'joie' }],
        ['hero', 'Des paris sur quoi ?'],
        ['ame.mugi', 'Sur qui commence. Le boulanger, toujours. La dame à la montre, elle pleure debout et elle vérifie que ça dure pas trop.', { mood: 'ruse' }],
      ],
      pick: [
        { text: 'Et pourquoi ils pleurent ?', to: 'pourquoi', do: { set: ['ame.secs', 'enquete'] } },
        { text: 'Et toi, tu fais quoi, pendant ce temps ?', to: 'toi', do: [{ set: ['ame.secs', 'seule'] }, { bond: ['ame.mugi', 1] }] },
      ],
    },
    pourquoi: {
      say: [
        ['ame.mugi', 'Ils savent pas ! J’ai demandé à tout le monde. On m’a dit l’humidité. Je suis mouillée jusqu’à la culotte, moi, et j’ai rien.', { mood: 'colère' }],
        ['hero', 'Qui d’autre a les yeux secs ?'],
        ['ame.mugi', 'Les petits. Moi. Toi. Les pigeons, faut que je vérifie.'],
      ],
      to: 'fin',
    },
    toi: {
      say: [
        ['ame.mugi', 'J’attends. Des fois, ils se tiennent la main. Moi, je tiens la caisse.', { mood: 'peine' }],
        ['hero', 'Tu veux un mouchoir ? J’en ai un de trop.'],
        ['ame.mugi', 'C’est un de mamie. Tu l’as payé combien ? Oh là là.', { mood: 'doute' }],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['ame.mugi', 'Pourquoi t’as une cloche de parapluie et pas de parapluie ?'],
        ['hero', 'C’est une clochette de courrier.'],
        ['ame.mugi', 'Ben non.', { shot: 'close' }],
        ['ame.mugi', 'Va voir Hisa, aux pompes. Elle pleure aussi, mais en grondant les tuyaux. Dis-leur bonjour en premier, sinon elle répond pas.'],
      ],
    },
  } },
  'ame.hisa.rencontre': { who: 'hisa', start: 'a', nodes: {
    a: {
      say: [
        ['hisa', 'Toi, là, derrière ! Il dit combien, le cadran ? Vite, il remonte !', { mood: 'peur' }],
        ['hero', 'Trente-huit et demi.'],
        ['hisa', 'Et demi ! Tu entends, Odette ? Et tu me soutenais que tu n’avais pas bougé.', { mood: 'colère' }],
        ['hisa', 'Attends. Tu as lu.', { mood: 'doute' }],
        ['hero', 'C’est écrit gros.'],
        ['hisa', 'Il est six heures et quart. À six heures et quart, personne ne lit rien. Moi, à la place du cadran, je vois une pomme de terre.'],
        ['hisa', 'Approche. Encore. Dis quelque chose.'],
        ['hero', 'Bonjour, Odette.'],
        ['hisa', 'Ré. Un ré fatigué. C’est un compliment ! Enfin, « ré » est un compliment. « Fatigué », c’est une mesure.', { mood: 'joie' }],
        ['hisa', 'Et ça clapote un peu. Tu sors de chez Daigen ?', { if: est('ame.halles', 'mange') }],
        ['hisa', 'Et tes yeux sont secs.', { mood: 'doute', shot: 'close' }],
      ],
      pick: [
        { text: 'Je ne sens rien.', to: 'vrai', do: [{ set: ['ame.aveu', 'vrai'] }, { bond: ['hisa', 1] }] },
        { text: 'J’ai de l’eau dans l’œil.', to: 'feinte', do: { set: ['ame.aveu', 'feinte'] } },
      ],
    },
    vrai: {
      say: [
        ['hisa', 'Rien ? Même pas un creux, là, comme quand on part de chez soi et qu’on a laissé couler un robinet ?'],
        ['hero', 'Rien.'],
        ['hisa', 'C’est formidable. Non, c’est triste. Non. C’est utile ! Voilà. C’est le mot que je cherchais.', { mood: 'joie' }],
      ],
      to: 'fin',
    },
    feinte: {
      say: [
        ['hisa', 'Dans un seul ? D’habitude, ils travaillent par deux.', { mood: 'ruse' }],
        ['hero', 'L’autre se repose.'],
        ['hisa', 'Très bien. J’écris « un œil en service ». Je te préviens, je reviens toujours sur les fuites.'],
      ],
      to: 'fin',
    },
    fin: { say: [['hisa', 'Assieds-toi sur Gaspard. Non, ça, c’est Firmin, il brûle. Voilà. Dans quatre minutes, j’y vois clair. Ne pars pas. Enfin, tu as le droit. Mais ne pars pas.', { mood: 'peur' }]] },
  } },

  // 2. Le quart de ton
  'ame.hisa.quart': { who: 'hisa', start: 'a', nodes: {
    a: {
      say: [
        ['hisa', 'Voilà. Sèche. Bonjour, Firmin. Bonjour, Odette. Rebonjour, toi.'],
        ['hisa', 'Donc, rien du tout. Je l’ai écrit dans mon carnet et je l’ai souligné. On ne m’avait jamais donné un chiffre aussi net.', { if: est('ame.aveu', 'vrai'), mood: 'joie' }],
        ['hisa', 'Et cet œil ? J’ai vérifié : tu étais sous l’auvent, et l’auvent est sec. Je ne dis rien. Enfin, je viens de le dire.', { if: est('ame.aveu', 'feinte'), mood: 'ruse' }],
        ['hisa', 'Pose la main sur Odette. Là, elle est juste. Chaque soir, un peu avant l’averse, elle baisse d’un quart de ton. Firmin aussi. Tous.'],
        ['hero', 'Et après, les gens pleurent.'],
        ['hisa', 'Après ! Tu as dit « après » ! Tout le monde me répond que c’est l’humidité qui fait les deux.', { mood: 'joie' }],
        ['shinobi.konan', 'Montre-lui l’oiseau.'],
        ['hisa', 'Konan l’a plié pour moi. Je l’avais posé sur le tuyau, sous l’auvent. Regarde les ailes.'],
        ['hero', 'Deux traits de rouille.'],
        ['shinobi.konan', 'Il a battu des ailes contre le fer. Je lui avais pourtant retiré tout mon chakra.', { mood: 'doute' }],
        ['hisa', 'Et ça, c’était juste avant que je me mette à pleurer.'],
        ['hero', 'Il y a une circulaire, paraît-il.', { if: est('ame.halles', 'question') }],
        ['hisa', 'Je l’ai lue. Elle a trois fautes et un rond de café.', { if: est('ame.halles', 'question'), mood: 'colère' }],
        ['hero', 'Tu en as parlé à qui ?'],
        ['hisa', 'Au bureau des écluses. Dame Shizu m’a accordé quatre minutes. Il en restait deux, alors on a regardé sa montre ensemble.', { mood: 'peine' }],
        ['hisa', 'Il me faudrait des chiffres. J’ai six ans de relevés. Tiens, mardi : une tache. Mercredi : une tache plus grosse. À l’heure où ça baisse, je n’y vois plus.'],
        ['hero', 'Tu veux mes yeux.'],
        ['hisa', 'Je les rends ! Et je paie. J’ai onze robinets.', { mood: 'peur' }],
      ],
      pick: [
        { text: 'Donne-moi le carnet. Je lirai les cadrans.', to: 'lire', do: { bond: ['hisa', 1] } },
        { text: 'Et si c’était vraiment l’humidité ?', to: 'doute', do: { set: 'ame.humidite' } },
      ],
    },
    lire: { say: [['hisa', 'Comme ça ? Sans même un robinet ? Méfie-toi des gens qui te tendent un carnet. Pas de moi. Enfin, tiens, voilà le carnet.', { mood: 'joie' }]], to: 'fin' },
    doute: {
      say: [
        ['hisa', 'Odette est un tuyau. Elle est pleine d’eau depuis trente ans. L’humidité, elle s’y est faite.', { mood: 'colère' }],
        ['hero', 'Bon. Ils sont où, tes cadrans ?'],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['hisa', 'Prends Germaine aussi. C’est mon diapason. Si tu la perds, je te pardonnerai. Pas tout de suite. Vers la fin de l’hiver.'],
        ['hisa', 'D’abord, le collecteur. S’ils ne partent pas tous de la même note, on ne mesurera que leur mauvaise humeur.'],
      ],
      do: { give: 'fourche-hisa' },
    },
  } },
  'ame.kinta.pince': { who: 'ame.kinta', start: 'a', nodes: {
    a: {
      say: [
        ['ame.kinta', 'Pardon. Pardon pour le coup de tête. Et pardon, mais vous êtes sur ma main.', { mood: 'peine' }],
        ['hisa', 'Ils ont scié Firmin !', { mood: 'colère' }],
        ['ame.kinta', 'Il s’appelle Firmin ?', { mood: 'peur' }],
        ['ame.kinta', 'Les gars. Il s’appelle Firmin.', { mood: 'peine' }],
        ['hero', 'Pourquoi à cette heure-ci ?'],
        ['ame.kinta', 'C’est l’averse. Les gardes pleurent, ils n’y voient rien. C’est mon idée.', { mood: 'ruse' }],
        ['hero', 'Vous pleuriez aussi.'],
        ['ame.kinta', 'C’est le point faible. La semaine dernière, on a volé onze mètres de rambarde. Elle était en bois.', { mood: 'peine' }],
        ['ame.kinta', 'Le cuivre, c’est pour le toit de ma tante. Il pleut dans sa soupe. Elle dit que ça l’allonge, mais elle le dit avec un chapeau.'],
      ],
      pick: [
        { text: 'Tu le ressoudes ce soir. Et tu lui demandes pardon.', to: 'laisser', do: [{ set: ['ame.pilleurs', 'laisser'] }, { bond: ['ame.kinta', 1] }] },
        { text: 'Tu expliqueras ça aux gardes des écluses.', to: 'livrer', do: { set: ['ame.pilleurs', 'livrer'] } },
      ],
    },
    laisser: {
      say: [
        ['ame.kinta', 'À lui ? Au tuyau ?', { mood: 'doute' }],
        ['hisa', 'Il écoute.', { mood: 'colère' }],
        ['ame.kinta', 'Pardon, Firmin. C’était sans méchanceté. C’était avec une scie, mais sans méchanceté.', { mood: 'peine' }],
        ['hisa', 'Il dit que ça ira. Il dit aussi qu’il y a de vieilles tôles derrière la forge, et que personne ne les compte.'],
      ],
    },
    livrer: {
      say: [
        ['ame.kinta', 'C’est normal. Vous pourrez leur dire que je me suis bien battu ?', { mood: 'peine' }],
        ['hero', 'Tu as foncé dans un poteau.'],
        ['ame.kinta', 'Sans ralentir.', { mood: 'ruse' }],
        ['hisa', 'Ils vont lui faire recopier le règlement. Et moi, je passerai mettre une tôle chez sa tante. Ne me regarde pas comme ça, j’ai de la tôle.'],
      ],
    },
  } },
  'ame.hisa.reponse': { who: 'hisa', start: 'a', nodes: {
    a: {
      say: [
        ['hisa', 'Tes trois relevés. Lentement. J’attends ça depuis que j’ai treize ans.', { mood: 'joie' }],
        ['hero', 'Un quart de ton. Partout. À la même seconde.'],
        ['hisa', 'Je le savais. Odette aussi. Elle ne parle que de toi depuis le collecteur, c’est agaçant.', { if: est('epreuve.ame.diapason', 3), mood: 'joie' }],
        ['hisa', 'Et le collecteur, on n’en parle pas. Ce sont les jumeaux qui me l’ont demandé.', { if: est('epreuve.ame.diapason', 1), mood: 'ruse' }],
        ['hisa', 'La même seconde ? Alors ça ne vient pas des pompes. Firmin baisserait le premier, et la gouttière longtemps après.', { mood: 'doute' }],
        ['hisa', 'Et tu as fait une marge. Personne ne fait de marge pour moi. Je vais encadrer cette page.', { if: { not: 'ame.humidite' }, mood: 'joie' }],
        ['hisa', 'Et ton humidité, elle en dit quoi ?', { if: { flag: 'ame.humidite' }, mood: 'ruse' }],
        ['hero', 'Qu’elle a bon dos.', { if: { flag: 'ame.humidite' } }],
        ['hisa', 'Il faut que ça parte d’en dessous. Sous tous les tuyaux à la fois. Sauf que là-dessous il n’y a rien, c’est moi qui tiens le plan.', { mood: 'peur' }],
        ['hero', 'Une cloche.', { if: { not: { bells: 1 } } }],
        ['hero', 'Une cloche. J’en ai déjà trouvé une. Elle n’était sur aucun plan non plus.', { if: { bells: 1 } }],
        ['hisa', 'Une cloche sous une ville, et personne ne se serait plaint du bruit ? Attends. Ne bouge plus.', { mood: 'doute' }],
        ['hisa', 'Quand l’aiguille est tombée, tu as tinté. Tu ne marchais pas. Tu tenais un crayon.', { shot: 'close' }],
      ],
      pick: [
        { text: '[Tendre le poignet]', to: 'tendu', do: [{ set: ['ame.poignet', 'tendu'] }, { bond: ['hisa', 1] }] },
        { text: '[Fermer la main sur la clochette]', to: 'ferme', do: { set: ['ame.poignet', 'ferme'] } },
      ],
    },
    tendu: { say: [['hisa', 'Merci. J’ai les mains froides. J’aurais dû le dire avant.']], to: 'fin' },
    ferme: {
      say: [
        ['hisa', 'Je ne la casserai pas. Je casse surtout ce que je ne regarde pas, et là, je regarde.', { mood: 'doute' }],
        ['hisa', 'S’il te plaît.'],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['hisa', 'Étain, cuivre, un rien de plomb. Le battant en goutte d’eau. Ça, ce n’est pas une clochette de courrier.', { mood: 'doute' }],
        ['hero', 'Je l’ai toujours eue.'],
        ['hisa', 'Ça vient d’ici. On les accroche aux parapluies des enfants, pour ne pas les perdre dans la brume.', { mood: 'peine', shot: 'close' }],
        ['hero', 'Et ça marche ?'],
        ['hisa', 'À tous les coups. Enfin, sauf toi. Enfin, je veux dire. Je vais aller parler à Gaspard cinq minutes.', { mood: 'peur' }],
        ['hisa', 'Bon. Je recommence. Tu te rappelles quoi, d’avant ?'],
        ['hero', 'La pluie sur du papier. Et une odeur de colle.'],
        ['hisa', 'De la pluie. Ici. C’est comme se rappeler un caillou dans une carrière.', { mood: 'doute' }],
        ['hisa', 'Mais chaque rue a sa note. Donc, tu as une rue. Bunta te dira laquelle, à la forge. Parle-lui fort. Non, plus fort que ça.'],
      ],
    },
  } },

  // 3. La note du quai
  'ame.bunta.clochette': { who: 'ame.bunta', start: 'a', nodes: {
    a: {
      say: [
        ['hero', 'Je cherche la rue de cette clochette.'],
        ['ame.bunta', 'La grue ? Au port ! Ici, c’est la forge, et la forge déjeune !'],
        ['hero', 'Une clochette !'],
        ['ame.bunta', 'Des crevettes ? Au port aussi ! Tout est au port !', { mood: 'colère' }],
      ],
      pick: [
        { text: 'C’est vous qui l’avez faite ?', to: 'crier', do: { set: ['ame.forge', 'crier'] } },
        { text: '[La poser sur l’enclume, sous son nez]', to: 'montrer', do: { set: ['ame.forge', 'montrer'] } },
      ],
    },
    crier: { say: [['ame.bunta', 'La fête ? À l’automne ! Et ce n’est pas la peine de hurler, je ne suis pas… Oh.', { mood: 'doute' }]], to: 'goutte' },
    montrer: { say: [['ame.bunta', 'Pas là ! C’est chaud, c’est sale, c’est mon déjeuner ! C’est… Oh.', { mood: 'doute' }]], to: 'goutte' },
    goutte: {
      say: [
        ['ame.bunta', 'La goutte à la queue tordue. C’est mon poinçon. Je suis tombé dessus l’hiver du grand gel, et je ne l’ai jamais redressé. Moi non plus, d’ailleurs.', { shot: 'close' }],
        ['ame.bunta', 'Il y a un prénom gravé dedans. J’en mets un dans chacune. {nom}. C’est à qui, ça, {nom} ?'],
        ['hero', 'C’est moi.'],
        ['ame.bunta', 'Du bois ? C’est de l’étain ! On n’apprend donc plus rien, dans les écoles !', { mood: 'colère' }],
        ['hero', 'Moi. {nom}, c’est moi.'],
        ['ame.bunta', 'Ah.', { mood: 'doute' }],
        ['ame.bunta', 'Je ne te remets pas. Je les remets tous, pourtant. J’en fonds une par enfant, et j’accroche le double au mur, chacun son clou.'],
        ['ame.bunta', 'Il y en a un sans rien. J’y pends ma casquette, des fois. Je la retrouve par terre.', { mood: 'peine' }],
        ['hero', 'Et la rue ?'],
        ['ame.bunta', 'Une verrue ? Où ça ? Ah, la rue ! Donne. Chut, j’écoute.'],
        ['hero', 'Vous la mordez.'],
        ['ame.bunta', 'Je n’ai plus d’oreilles, j’ai des dents ! C’est grave. C’est un bord de l’eau. Lequel, il faudrait la molaire du fond, et elle est restée dans un nougat.', { mood: 'peine' }],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['ame.bunta', 'Compare avec la fontaine, les barques et la gouttière. Et puis va à l’école : les parapluies de toutes les rues y sont pendus en rang.'],
        ['ame.bunta', 'En passant, essaie-la sur le clou. Moi, je n’ose pas.', { mood: 'peur', shot: 'close' }],
      ],
    },
  } },
  'ame.mugi.quai': { who: 'ame.mugi', start: 'a', nodes: {
    a: {
      say: [
        ['ame.mugi', 'Toute la classe t’écoutait parler à Bunta. La maîtresse en a fait une dictée.', { if: est('ame.forge', 'crier'), mood: 'joie' }],
        ['ame.mugi', 'Bunta a pas crié, ce matin. La maîtresse a envoyé quelqu’un voir s’il était mort.', { if: est('ame.forge', 'montrer') }],
        ['ame.mugi', 'Celui qui répond, là, il est à un grand du quai des Baleines. Il veut pas qu’on y touche. J’y touche tous les jours.', { mood: 'ruse' }],
        ['hero', 'C’est loin ?'],
        ['ame.mugi', 'Quarante-deux flaques.'],
        ['ame.mugi', 'Et j’ai vérifié, pour les pigeons. Ils pleurent pas. Y en a un qui m’a regardée bizarre.', { if: est('ame.secs', 'enquete') }],
        ['ame.mugi', 'Hier soir, j’ai presque pleuré. En fait, c’était un éternuement.', { if: { all: [est('ame.secs', 'seule'), { not: { done: 'ame.larmes' } }] }, mood: 'peine' }],
        ['ame.mugi', 'Je sais pleurer, maintenant. C’est nul, ça mouille. La quarante-deuxième, elle est de moi.', { if: { all: [est('ame.secs', 'seule'), { done: 'ame.larmes' }] } }],
      ],
      pick: [
        { text: 'Quarante. Il y en a deux qui se touchent.', to: 'parie', do: { set: ['ame.flaques', 'parie'] } },
        { text: 'Je te crois sur parole.', to: 'parole', do: [{ set: ['ame.flaques', 'parole'] }, { bond: ['ame.mugi', 1] }] },
      ],
    },
    parie: { say: [['ame.mugi', 'Deux qui se touchent, c’est deux copines. Ça compte deux. Et c’est une bille par flaque.', { mood: 'ruse' }]] },
    parole: {
      say: [
        ['ame.mugi', 'Faut jamais croire les gens sur parole. C’est mamie qui le dit.', { mood: 'doute' }],
        ['hero', 'Et elle, on peut la croire ?'],
        ['ame.mugi', 'Ben non.'],
      ],
    },
  } },
  'ame.kosei.parapluies': { who: 'ame.kosei', start: 'a', nodes: {
    a: {
      say: [
        ['ame.kosei', 'Tu tombes bien. Tiens ça. Là, entre deux doigts. Si tu lâches, j’ai perdu ma journée.', { mood: 'peur' }],
        ['hero', 'Je venais pour…'],
        ['ame.kosei', 'Cinq minutes, le temps que ça prenne. D’habitude, ce coin-là, je le tiens avec le menton.', { mood: 'joie' }],
        ['hero', 'Ça sent la colle.'],
        ['ame.kosei', 'Colle de riz. Les clients se bouchent le nez. Toi, tu respires.', { mood: 'doute' }],
        ['hero', 'Et ce bruit, dehors ?'],
        ['ame.kosei', 'La pluie sur du papier huilé. J’ai un parapluie qui sèche dans la cour. Sous la pluie, oui. Sanae me l’a déjà fait remarquer.'],
      ],
      pick: [
        { text: 'Je connais ce bruit.', to: 'bruit', do: [{ set: ['ame.bruit', 'dit'] }, { bond: ['ame.kosei', 1] }] },
        { text: 'Vous faites sécher un parapluie sous la pluie.', to: 'moque', do: { set: ['ame.bruit', 'tu'] } },
        { text: '[Lever les yeux vers le plafond]', to: 'plafond', do: { set: ['ame.bruit', 'tu'] } },
      ],
    },
    bruit: {
      say: [
        ['ame.kosei', 'Tout le monde connaît la pluie.'],
        ['hero', 'Pas la pluie. Elle, là-dessus.'],
        ['ame.kosei', 'Ah. Pour ça, il faut avoir dormi au-dessus d’un atelier. Ne bouge pas le pouce.', { mood: 'doute' }],
      ],
      to: 'dix',
    },
    moque: {
      say: [
        ['ame.kosei', 'S’il apprend au sec, la première averse le vexe. C’est une théorie.', { mood: 'joie' }],
        ['ame.kosei', 'Sanae dit que c’est une blague. Dans le doute, je ris.', { mood: 'joie' }],
      ],
      to: 'dix',
    },
    plafond: {
      say: [
        ['ame.kosei', 'Ne les fixe pas comme ça, ils vont s’ouvrir. C’est une blague. Une blague à baleines.', { mood: 'joie' }],
        ['ame.kosei', 'Prends ton temps, elle est lente.'],
      ],
      to: 'dix',
    },
    dix: {
      say: [
        ['hero', 'Il y en a dix, là-haut.'],
        ['ame.kosei', 'Ceux-là ne sont pas à vendre.'],
        ['hero', 'Je n’ai rien demandé.'],
        ['ame.kosei', 'Non. Je le dis toujours trop vite.', { mood: 'doute' }],
        ['ame.kosei', 'J’en fais un chaque automne. Je suis sûr d’avoir une commande. Je le finis, je cherche le bon, et il n’y a pas de bon.'],
        ['hero', 'Ils grandissent.'],
        ['ame.kosei', 'Je me trompe de taille. Chaque année. Vers le haut.', { mood: 'joie' }],
        ['hero', 'Et le tout petit, au fond ?'],
        ['ame.kosei', 'Le premier. Il irait à quelqu’un de six ans. Un client a voulu me l’acheter, une fois. J’ai dit qu’il était percé.'],
        ['ame.kosei', 'Il n’est pas percé.', { mood: 'peine', shot: 'close' }],
        ['hero', 'Je peux lâcher ?'],
        ['ame.kosei', 'Pas encore. Ton autre main ne fait rien. Prends le dernier, là. Personne ne l’a jamais essayé.'],
        ['ame.kosei', 'Le manche à la paume. Le bord à l’épaule. Deux doigts au-dessus de la tête.', { shot: 'wide' }],
        ['ame.kosei', 'D’habitude, je prends des mesures.', { mood: 'doute', shot: 'close' }],
      ],
      pick: [
        { text: 'Je vous dois combien ?', to: 'prendre', do: [{ set: ['ame.parapluie', 'prendre'] }, { give: 'parapluie-dix' }] },
        { text: 'Raccrochez-le. Il manquerait, là-haut.', to: 'refuser', do: { set: ['ame.parapluie', 'refuser'] } },
      ],
    },
    prendre: {
      say: [
        ['ame.kosei', 'Rien. Si je faisais payer mes erreurs, on aurait un étage de plus.', { mood: 'joie' }],
        ['ame.kosei', 'Marche un peu, que je voie la toile. Jusqu’à la porte. Reviens.'],
        ['hero', 'Et votre collage ?'],
        ['ame.kosei', 'Il est sec depuis un moment. Encore une fois, jusqu’à la porte.', { mood: 'peine', shot: 'wide' }],
      ],
      to: 'fin',
    },
    refuser: {
      say: [
        ['ame.kosei', 'C’est vrai que dix, ça fait un compte. Je le mets au clou près de la porte. S’il pleut, tu le prends.'],
        ['hero', 'Il pleut toujours.'],
        ['ame.kosei', 'Voilà.', { mood: 'peine' }],
        ['hero', 'Et votre collage ?'],
        ['ame.kosei', 'Il est sec depuis un moment.', { mood: 'peine', shot: 'wide' }],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['ame.kosei', 'Tu dors où ?'],
        ['hero', 'Je n’ai pas encore cherché.'],
        ['ame.kosei', 'On a une chambre. On n’a jamais réussi à la louer. Si, un marchand de sel, un mois. Il est parti en demandant pardon, il n’a pas su dire à qui.', { mood: 'doute' }],
        ['hero', 'Elle a un défaut ?'],
        ['ame.kosei', 'La soupe. C’est moi qui la fais. Pour le reste, demande à Sanae, elle est à la cuisine. Dis-lui que je n’ai pas insisté.', { mood: 'joie' }],
      ],
    },
  } },

  // 4. La chambre à louer
  'ame.sanae.chambre': { who: 'ame.sanae', start: 'a', nodes: {
    a: {
      say: [
        ['hero', 'Kôsei n’a pas insisté.'],
        ['ame.sanae', 'Alors il a insisté. Asseyez-vous.', { mood: 'ruse' }],
        ['ame.sanae', 'Vous avez su où porter des lettres sans adresse. Vous trouverez bien laquelle de ces chaises tient debout.', { if: { done: 'ame.lettres' }, mood: 'ruse' }],
        ['ame.sanae', 'Pas celle-là, elle boite. Kôsei la répare « incessamment » depuis le printemps. Il l’écrit avec un seul m.'],
        ['ame.sanae', 'Douze ryôs la semaine, les bottes à la porte, soupe comprise.'],
        ['ame.kosei', 'Comprise, comprise… Vingt ans que je la fais, et je ne la comprends toujours pas.', { mood: 'joie' }],
        ['ame.sanae', 'Il rit tout seul. C’est dans le prix.'],
        ['hero', 'Vous m’attendiez ?'],
        ['ame.sanae', 'Non. Pourquoi ?'],
        ['hero', 'Il y a trois bols.'],
        ['ame.sanae', 'Ah. J’en mets trois. Je compte mal, le soir. Après, j’en range un.', { mood: 'doute', shot: 'close' }],
        ['ame.sanae', 'Vous avez le dixième, je vois. Moi, il me prête celui qui fuit.', { if: est('ame.parapluie', 'prendre'), mood: 'doute' }],
        ['ame.sanae', 'Il vient de raccrocher son dixième parapluie trois fois de suite. Il le trouvait de travers. Vous lui avez dit quelque chose ?', { if: est('ame.parapluie', 'refuser'), mood: 'doute' }],
        ['ame.sanae', 'Votre nom, pour le registre ?'],
      ],
      pick: [
        { text: 'Mettez « courrier ».', to: 'courrier', do: { set: ['ame.bail', 'courrier'] } },
        { text: 'Laissez la ligne blanche.', to: 'blanc', do: { set: ['ame.bail', 'blanc'] } },
      ],
    },
    courrier: { say: [['ame.sanae', 'C’est un métier. Je vous mets des guillemets, pour qu’on sache que je n’étais pas d’accord.', { mood: 'ruse' }]], to: 'fin' },
    blanc: {
      say: [
        ['ame.sanae', 'Une ligne blanche, chez moi, c’est une faute.', { mood: 'doute' }],
        ['ame.sanae', 'Bien. Vous la remplirez en partant.'],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['ame.kosei', 'De la chambre, on entend l’auvent. Le papier huilé, toute la nuit. Tu m’as dit que tu connaissais.', { if: est('ame.bruit', 'dit') }],
        ['ame.kosei', 'De la chambre, on entend l’auvent. Le papier huilé, toute la nuit. Il y a des gens que ça empêche de dormir.', { if: est('ame.bruit', 'tu') }],
        ['ame.sanae', 'La soupe, Kôsei. Et vous, retenez-lui le bras quand il arrive au sel. Il rate toujours la même chose.'],
        ['ame.kosei', 'Je sale pour trois. J’ai beau nous recompter avant.', { mood: 'joie' }],
        ['hero', 'On est trois. Salez comme d’habitude.', { shot: 'close' }],
      ],
    },
  } },
  'ame.sanae.nuit': { who: 'ame.sanae', start: 'a', nodes: {
    a: {
      say: [
        ['ame.sanae', 'Ne regardez pas. C’est une facture.', { mood: 'peur' }],
        ['hero', 'À cette heure-ci ?'],
        ['ame.sanae', 'Une toute petite facture.', { mood: 'ruse' }],
        ['ame.sanae', 'J’ai entendu les meubles. Vous les soulevez, vous. Moi, dans cette chambre, je me cogne.', { if: est('epreuve.ame.chambre', 3), mood: 'doute' }],
        ['ame.sanae', 'J’ai entendu les meubles. Et votre orteil. Toutes mes condoléances.', { if: { not: est('epreuve.ame.chambre', 3) }, mood: 'ruse' }],
        ['ame.sanae', 'Vous devriez dormir. J’ai besoin de la table.'],
      ],
      pick: [
        { text: 'Et moi, d’une chaise.', to: 'chaise', do: { set: ['ame.insomnie', 'chaise'] } },
        { text: 'La chambre fait du bruit.', to: 'bruit', do: { set: ['ame.insomnie', 'bruit'] } },
        { text: '[Souffler sur l’encre, qui va baver]', to: 'encre', do: [{ set: ['ame.insomnie', 'encre'] }, { bond: ['ame.sanae', 1] }] },
      ],
    },
    chaise: {
      say: [
        ['ame.sanae', 'Pas celle-là.'],
        ['hero', 'Je sais. Incessamment.'],
        ['ame.sanae', 'Avec deux m. On sent que vous faites un effort.', { mood: 'joie' }],
      ],
      to: 'bol',
    },
    bruit: {
      say: [
        ['ame.sanae', 'Il n’y a personne dedans.'],
        ['hero', 'Non.'],
        ['ame.sanae', 'Kôsei dit que c’est le bois. Je lui réponds que le bois ne court pas.', { mood: 'doute' }],
      ],
      to: 'bol',
    },
    encre: {
      say: [
        ['ame.sanae', 'Merci. Vous avez lu ?', { mood: 'peur' }],
        ['hero', 'Deux mots.'],
        ['ame.sanae', 'Il n’y en a que deux. J’y suis depuis minuit.', { mood: 'peine' }],
      ],
      to: 'bol',
    },
    bol: {
      say: [
        ['ame.sanae', 'Je vous ai gardé votre bol.', { shot: 'close' }],
        ['hero', 'Il ne fallait pas.', { shot: 'wide' }],
        ['ame.sanae', 'Vous l’aviez laissé à moitié. Je n’aime pas jeter.'],
        ['ame.sanae', 'Et puis elle était bonne. Vingt ans qu’il la sale trop. Ne le lui dites pas, il voudrait savoir comment il a fait.', { mood: 'joie' }],
        ['ame.sanae', 'Ma lettre. Vous l’avez toujours ?', { if: { item: 'lettre-sanae' }, mood: 'doute' }],
        ['hero', 'Poche intérieure. Au sec.', { if: { item: 'lettre-sanae' } }],
        ['hero', 'Vous appuyez fort, sur cette plume.'],
        ['ame.sanae', 'Un défaut de copiste. J’étais à la tour, pour le conseil. Mon sous-main se lisait mieux que mes pages, on me l’a assez reproché.'],
        ['hero', 'Pourquoi avoir arrêté ?'],
        ['ame.sanae', 'Un matin, je n’y suis pas retournée.'],
        ['hero', 'Quel matin ?'],
        ['ame.sanae', 'Il pleuvait.'],
        ['hero', 'Ça ne réduit pas beaucoup.'],
        ['ame.sanae', 'J’ai pourtant une très belle mémoire. Demandez-moi le prix du papier, année par année. Mais ce matin-là, je bute dessus comme sur une marche.', { mood: 'doute' }],
        ['ame.sanae', 'J’ai relu votre bail. J’ai enlevé les guillemets. « Courrier », ça se défend.', { if: est('ame.bail', 'courrier') }],
        ['ame.sanae', 'J’ai relu votre bail. J’ai posé la plume sur la ligne blanche, et j’ai fait un pâté. Je ne fais jamais de pâtés.', { if: est('ame.bail', 'blanc'), mood: 'peur' }],
      ],
      pick: [
        { text: '[Finir le bol]', to: 'reste', do: [{ set: ['ame.bol', 'reste'] }, { bond: ['ame.sanae', 1] }] },
        { text: '[Laisser le bol sur la table]', to: 'laisse', do: { set: ['ame.bol', 'laisse'] } },
      ],
    },
    reste: {
      say: [
        ['ame.sanae', 'Elle est froide.'],
        ['hero', 'Elle est bien.'],
        ['ame.sanae', 'Vous tenez la cuillère à l’envers. Kôsei aussi. Lui, j’ai renoncé à le corriger.', { mood: 'doute' }],
        ['ame.sanae', 'Donnez, je le lave. Trois bols sales. D’habitude, j’en range un propre. C’est bête, d’être contente pour de la vaisselle.', { mood: 'joie' }],
      ],
      to: 'fin',
    },
    laisse: {
      say: [
        ['ame.sanae', 'Vous n’en voulez plus ?'],
        ['hero', 'Gardez-le encore un peu.'],
        ['ame.sanae', 'Je pose une assiette dessus. À cause des mouches.'],
        ['hero', 'Il pleut. Il n’y a pas de mouches.'],
        ['ame.sanae', 'Alors à cause de rien.', { mood: 'peine' }],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['ame.sanae', 'Allez, au lit. Laissez la chaise tirée, je vous la garde aussi.', { if: est('ame.insomnie', 'chaise') }],
        ['ame.sanae', 'Allez, au lit. Et si le bois se remet à courir, laissez-le faire.', { if: est('ame.insomnie', 'bruit') }],
        ['ame.sanae', 'Allez, au lit. J’ai deux mots à finir.', { if: est('ame.insomnie', 'encre') }],
        ['ame.sanae', 'Tire fort la porte, elle gonfle quand il pleut.'],
        ['ame.sanae', 'Tirez. Je vous demande pardon. Tirez fort.', { mood: 'peur' }],
        ['hero', 'Ne corrigez pas.', { mood: 'peine', shot: 'close' }],
      ],
    },
  } },
  'ame.hisa.matin': { who: 'hisa', start: 'a', nodes: {
    a: {
      say: [
        ['hisa', 'J’ai trouvé ! Vingt-deux tuyaux, toute la nuit, un par un ! Je sais d’où vient ta clochette ! Elle vient…', { mood: 'joie' }],
        ['hero', 'D’ici.'],
        ['hisa', 'D’ici. J’avais préparé la phrase.', { mood: 'peine' }],
        ['hisa', 'Tu loges chez Kôsei ? Tu as mangé la soupe ? Combien j’ai de doigts ?', { mood: 'peur' }],
        ['hero', 'Elle était bonne.'],
        ['hisa', 'Qu’est-ce qui s’est passé ?', { mood: 'peur' }],
        ['hero', 'J’ai loué la chambre du fond.'],
        ['hisa', 'Celle de l’annonce ? Elle existe ? Elle est comment ?'],
      ],
      pick: [
        { text: 'Le lit est trop court.', to: 'lit', do: { set: ['ame.lit', 'court'] } },
        { text: 'Rangée. J’ai tout remis en place.', to: 'range', do: { set: ['ame.lit', 'range'] } },
      ],
    },
    lit: {
      say: [
        ['hisa', 'Mets-toi en diagonale ! Je dors entre deux vannes, je sais tout sur les diagonales.', { mood: 'joie' }],
        ['hero', 'Il était à la bonne taille, avant.'],
      ],
      to: 'chambre',
    },
    range: {
      say: [
        ['hisa', 'Tu ranges les chambres que tu loues ? Viens voir ma cabane. Prends ton temps. Prends une pelle.', { mood: 'joie' }],
        ['hero', 'Je savais où allaient les choses.'],
      ],
      to: 'chambre',
    },
    chambre: {
      say: [
        ['hisa', 'Avant quoi ?', { if: est('ame.lit', 'court') }],
        ['hisa', 'Comment ça, tu savais ?', { if: est('ame.lit', 'range') }],
        ['hero', 'C’est ma chambre.', { shot: 'close' }],
        ['hisa', 'Jusqu’à dimanche, oui. C’est le principe d’un loyer.'],
        ['hero', 'Hisa.'],
        ['hisa', 'Oh.', { mood: 'peur', shot: 'wide' }],
        ['hisa', 'Et moi, je te parle de diagonales.', { if: est('ame.lit', 'court'), mood: 'peine' }],
        ['hisa', 'Et moi, je te parle d’une pelle.', { if: est('ame.lit', 'range'), mood: 'peine' }],
        ['hero', 'Ce n’est rien.'],
        ['hisa', 'Au moins, tu n’as pas eu à demander où étaient les toilettes.', { mood: 'peur' }],
        ['hisa', 'Non. Efface. Enfin, n’efface pas. Je recommence.', { mood: 'peine' }],
        ['hisa', 'Douze ryôs, vue sur le quai. Tu sais ce que je paie, pour ma cabane ?'],
        ['hero', 'Quinze ?'],
        ['hisa', 'Dix-huit. Il y a un crapaud, et il y a une liste d’attente. Alors la leur, vide depuis dix ans, c’est qu’elle était prise.', { mood: 'peine', shot: 'close' }],
        ['hero', 'Elle était bien, celle-là.'],
        ['hisa', 'J’ai toujours les mains froides. Mais si tu en veux une, elle est là.', { if: est('ame.poignet', 'tendu') }],
        ['hisa', 'Garde le poing fermé, si tu veux. Je m’assois à côté. Je ne demande rien.', { if: est('ame.poignet', 'ferme') }],
      ],
      pick: [
        { text: 'Ne leur dis rien. Pas encore.', to: 'silence', do: { set: ['ame.promesse', 'silence'] } },
        { text: 'Comment on dit ça à des gens ?', to: 'comment', do: { set: ['ame.promesse', 'comment'] } },
      ],
      do: { set: 'ame.sait' },
    },
    silence: { say: [['hisa', 'Promis. Même pas aux tuyaux. Surtout pas à Odette, tout passe par elle.']], to: 'fin' },
    comment: { say: [['hisa', 'Moi, je commence par bonjour. C’est après que ça se gâte.', { mood: 'peine' }]], to: 'fin' },
    fin: {
      say: [
        ['hero', 'Sanae était copiste, à la tour. Elle appuyait fort.'],
        ['hisa', 'C’est une piste, ça ?', { mood: 'doute' }],
        ['hero', 'C’est un sous-main.'],
        ['hisa', 'Alors va à la tour. Moi, je ne sais rien, je n’ai rien entendu, et je suis venue pour le crapaud.', { if: est('ame.promesse', 'silence'), mood: 'ruse' }],
        ['hisa', 'Alors cherche d’abord qui a fait ça. Le jour du bonjour, je viendrai. Je tiendrai quelque chose. Un parapluie.', { if: est('ame.promesse', 'comment') }],
        ['hisa', 'C’est Yae qui garde les archives. Elle dort debout. Si tu la réveilles, elle ne crie pas, elle chuchote. On se sent encore plus bête.', { mood: 'joie' }],
      ],
    },
  } },
}

// L'heure ne passe pas toute seule : une scène de jour commence par attendre le jour, si le joueur arrive de nuit.
const pasLeJour = { not: { hour: 0 } }
export const quests = {
  'ame.arrivee': {
    kind: 'main', rank: 'C', title: 'La petite averse', hook: 'Une marchande vend des mouchoirs à des gens qui ne pleurent pas. Pas encore.',
    if: { flag: 'feuille.routes' }, from: { who: 'ame.otama', talk: 'ame.otama.arrivee' },
    steps: [
      { kind: 'wait', hour: 0, at: L.mouchoirs, if: pasLeJour, goal: 'Les halles ont fermé. Attends le jour sous l’auvent d’Otama. C’est gratuit, elle a hésité.' },
      { kind: 'go', at: L.halles, goal: 'Passe la grue et rejoins les halles.' },
      { kind: 'talk', who: 'ame.daigen', talk: 'ame.daigen.arrivee', goal: 'Laisse passer l’homme à la pile de bols. Ou aide-le.' },
      {
        kind: 'find', goal: 'Fais le tour du quartier et lis ce qui est affiché.',
        spots: [
          { at: L.panneau, name: 'Pancarte des halles', note: '« Fermé pour averse, de six heures à six heures vingt. » Il pleut depuis ce matin et tout est ouvert.' },
          { at: { ...L.cantine, name: 'Entrée de la cantine' }, name: 'Crochets à parapluie', note: 'Un crochet par personne, un prénom sous chaque crochet. Le dernier n’a pas de prénom. On y a pendu une louche, pour l’occuper.' },
          { at: { ...L.ecole, name: 'Mur de l’école' }, name: 'Emploi du temps', note: 'Calcul, chagrin, goûter. Le chagrin dure vingt minutes. Un élève a demandé par écrit qu’on échange avec le calcul.' },
          { at: L.parapet, name: 'Plaque du Grand réservoir', note: '« Construit sans un seul blessé. » C’est la seule plaque de la ville que personne ne fait briller.' },
        ],
      },
      { kind: 'trial', game: 'dispatch', at: L.fontaine, goal: 'Livre le panier d’Otama avant la fermeture.' },
      { kind: 'wait', hour: 1, at: L.parapet, goal: 'Trouve une place au parapet avant la tombée du jour.' },
      { kind: 'talk', who: 'ame.mugi', talk: 'ame.mugi.averse', at: { ...L.parapet, name: 'Au milieu de la foule' }, goal: 'Une enfant te fixe, au milieu des mouchoirs. Va la voir.' },
      { kind: 'go', at: { ...L.sceaux, r: 5 }, goal: 'Suis les gros tuyaux jusqu’aux pompes.' },
      { kind: 'talk', who: 'hisa', talk: 'ame.hisa.rencontre', goal: 'Quelqu’un se dispute avec un tuyau. Approche.' },
    ],
    reward: [{ xp: 140 }, { money: 30 }, { start: 'ame.diapason' }],
  },
  'ame.diapason': {
    kind: 'main', rank: 'C', title: 'Le quart de ton',
    steps: [
      { kind: 'talk', who: 'hisa', talk: 'ame.hisa.quart', goal: 'Rejoins Hisa et Konan aux pompes pour comprendre ce qui déclenche l’averse.' },
      { kind: 'wait', hour: 0, at: L.pompes, goal: 'Un collecteur se réveille mal le soir. Dors sur le banc des diapasons, contre Gaspard. Firmin brûle.' },
      {
        kind: 'walk', who: 'hisa', to: { ...L.collecteur, r: 5 }, goal: 'Suis Hisa jusqu’au collecteur sud. Dis bonjour aux tuyaux.',
        lines: [
          ['hisa', 'À gauche, Firmin. Eau chaude, mauvais caractère. Au-dessus, les jumeaux. On a voulu les séparer, une fois. La rue a flotté.'],
          ['hero', 'Et celui qui goutte ?'],
          ['hisa', 'Basile. Il ne goutte pas. Il réfléchit.'],
          ['hisa', 'C’est mon maître qui les a baptisés. On dit bonjour à un tuyau avant de le frapper. Le tuyau s’en moque, mais on frappe moins fort.'],
          ['hero', 'Il travaille avec toi ?'],
          ['hisa', 'Il est parti, il y a six ans. Il a laissé sa grande clé sur l’établi, bien nettoyée. Je me suis dit : s’il l’a nettoyée, c’est qu’il revient.', { mood: 'peine' }],
          ['hero', 'Et la clé ?'],
          ['hisa', 'Je la nettoie.'],
          ['hisa', 'Bon ! Le collecteur. Vingt-deux tuyaux, dont un qui boude. Frappe quand je lève le doigt. Et souris à Odette, elle sent ces choses-là.', { mood: 'joie' }],
        ],
      },
      { kind: 'trial', game: 'carillon', at: { ...L.collecteur, r: 5 }, goal: 'Accorde les tuyaux du collecteur avec Hisa, sous la pluie.', with: { partner: 'hisa', twist: 'pluie' } },
      { kind: 'wait', hour: 1, at: { ...L.manometre, r: 4 }, goal: 'Attends l’heure de l’averse devant le grand manomètre.' },
      {
        kind: 'find', goal: 'Note ce que disent les cadrans pendant que tout le monde se mouche.',
        spots: [
          { at: L.manometre, name: 'Grand manomètre', note: 'L’aiguille descend d’un cheveu. L’employé de service pleure dans son sandwich et te fait signe que tout est normal.' },
          { at: L.chaudiere, name: 'Chaudière tiède', note: 'Trois chauffeurs se mouchent en cadence. La tôle ronfle plus bas qu’eux, et c’est elle qui a commencé.' },
          { at: L.gouttiere, name: 'Longue gouttière', note: 'Un quart de ton, pile. Puis plus rien. Au loin, quelqu’un scie en reniflant.' },
        ],
      },
      { kind: 'fight', foe: 'ame.pilleurs', with: ['ame.cousin', 'ame.cousin2'], at: L.duelFerraille, goal: 'Suis le bruit de la scie jusqu’à la cour à ferraille.' },
      { kind: 'talk', who: 'ame.kinta', talk: 'ame.kinta.pince', at: L.duelFerraille, goal: 'Le voleur demande à parler. Écoute ce qu’il a à dire.' },
      { kind: 'talk', who: 'hisa', talk: 'ame.hisa.reponse', at: L.pompes, leave: true, goal: 'Hisa est retournée à son banc. Rapporte-lui tes trois relevés.' },
    ],
    reward: [{ xp: 150 }, { money: 40 }, { start: 'ame.clochette' }],
  },
  'ame.clochette': {
    kind: 'main', rank: 'C', title: 'La note du quai',
    steps: [
      { kind: 'wait', hour: 0, at: L.forge, goal: 'Bunta a rangé ses oreilles pour la nuit. Attends le jour devant la forge.' },
      { kind: 'talk', who: 'ame.bunta', talk: 'ame.bunta.clochette', goal: 'Montre ta clochette à Bunta. Parle fort.' },
      {
        kind: 'find', goal: 'Compare ta clochette avec celles des autres rues.',
        spots: [
          { at: L.clochettes, name: 'Clou vide', note: 'Le mur est noir de fumée, sauf un rond clair sous ce clou. Tu y poses ta clochette. Le rond disparaît.' },
          { at: L.fontaine, name: 'Parapluie de la fontaine', note: 'Trop aigu. Un enfant te réclame deux ryôs pour y avoir touché. Mugi lui a donné des cours.' },
          { at: L.barques, name: 'Parapluie du ponton', note: 'Trop grave. La passeuse s’en sert pour appeler les canards. Elle sonne, elle attend, elle insulte les canards.' },
          { at: L.gouttiere, name: 'Parapluie de la gouttière', note: 'Presque. Germaine tremble dans ta poche comme quelqu’un qui a une remarque à faire.' },
        ],
      },
      { kind: 'trial', game: 'echo', at: { ...L.ecole, name: 'Porte-parapluies de l’école', r: 4 }, goal: 'Devant l’école, trouve le parapluie qui répond à ta clochette.' },
      { kind: 'talk', who: 'ame.mugi', talk: 'ame.mugi.quai', at: { ...L.ecole, name: 'Porte-parapluies de l’école' }, goal: 'Mugi sait à qui est ce parapluie. Demande-lui.' },
      {
        kind: 'walk', who: 'ame.mugi', to: { ...L.quai, r: 5 }, goal: 'Suis Mugi jusqu’au quai des Baleines. Compte les flaques.',
        lines: [
          ['ame.mugi', 'Une. Deux. Saute pas dedans, après elles se mélangent et faut tout refaire.', { mood: 'colère' }],
          ['ame.mugi', 'Trois. On voit plus la grue. Moi, si je me perds dans la brume, je sonne et on vient me chercher.'],
          ['hero', 'Et si personne ne vient ?'],
          ['ame.mugi', 'Ben, tu marches jusqu’à quelqu’un.'],
          ['ame.mugi', 'On peut perdre ses parents par exprès ?', { mood: 'doute' }],
          ['hero', 'Non.'],
          ['ame.mugi', 'Et eux, ils peuvent nous perdre par exprès ?', { mood: 'doute' }],
          ['hero', 'Non plus.'],
          ['ame.mugi', 'Alors y a personne à gronder. C’est nul. Flaque trente-huit !', { mood: 'colère' }],
        ],
      },
      {
        kind: 'find', leave: true, goal: 'Regarde de plus près la dernière maison du quai.',
        spots: [
          { at: L.quai, name: 'Enseigne', note: '« Parapluies. Réparations. Chambre à louer. » La dernière ligne a été repeinte si souvent qu’elle fait une bosse.' },
          { at: L.seuil, name: 'Crochets de l’entrée', note: 'Deux crochets à hauteur d’adulte, un pour les visites. Le quatrième est tout en bas. Il faut se baisser pour y pendre quelque chose.' },
          { at: { ...L.atelier, name: 'Porte de l’atelier' }, name: 'Paillasson', note: 'Usé à trois endroits. Deux grandes paires de pieds bien sages et, au bord, une petite, qui sautait.' },
        ],
      },
      { kind: 'talk', who: 'ame.kosei', talk: 'ame.kosei.parapluies', goal: 'La porte de l’atelier est ouverte. Entre.' },
    ],
    reward: [{ xp: 150 }, { money: 40 }, { start: 'ame.chambre' }],
  },
  'ame.chambre': {
    kind: 'main', rank: 'C', title: 'La chambre à louer',
    steps: [
      { kind: 'wait', hour: 1, at: L.atelier, goal: 'Aide Kôsei à rentrer ses parapluies jusqu’au soir. Sanae ne parle loyer qu’une fois les yeux secs.' },
      { kind: 'talk', who: 'ame.sanae', talk: 'ame.sanae.chambre', at: L.table, goal: 'Demande à Sanae le prix de la chambre.' },
      { kind: 'trial', game: 'ramen', at: L.table, goal: 'Fais la soupe avec Kôsei.' },
      { kind: 'wait', hour: 2, at: L.chambre, goal: 'Monte tes affaires dans la chambre du fond et attends la nuit.' },
      {
        kind: 'trial', game: 'fantome', at: L.chambre, goal: 'Les meubles ont laissé des marques au sol. Remets chaque chose à sa place.',
        with: {
          name: 'L’enfant du fond',
          objects: [
            { name: 'Lit court', hint: 'Kôsei se cogne toujours le tibia au même endroit. À cet endroit, il n’y a rien.', spot: 'Contre le mur du fond' },
            { name: 'Tabouret à deux marches', hint: 'Devant la fenêtre, Sanae lève le pied pour enjamber quelque chose. Elle dit que c’est le parquet.', spot: 'Sous la fenêtre' },
            { name: 'Bateau en papier huilé', hint: 'Une goutte de colle au plafond, avec un bout de fil. Kôsei soutient que c’est une fuite.', spot: 'Pendu au-dessus du lit' },
            { name: 'Lampe basse', hint: 'Chaque soir, Sanae laisse cette porte ouverte de trois doigts. Pour aérer, dit-elle. Il pleut dans le couloir.', spot: 'Près de la porte' },
            { name: 'Boîte à cailloux', hint: 'Le marchand de sel entendait rouler des choses sous son matelas. On a mis des pièges à souris. Les souris n’ont rien compris.', spot: 'Sous le lit, contre la plinthe' },
          ],
          echo: [
            ['ame.sanae', 'Bonjour, toi. Où sont tes parents ?'],
            ['hero', 'Ben, là.'],
            ['ame.kosei', 'Là, c’est l’évier.', { mood: 'joie' }],
            ['hero', 'Alors je vais les chercher. Vous me gardez mon bol ?'],
            ['ame.sanae', 'Bien sûr. Tire fort la porte, elle gonfle quand il pleut.'],
            ['ame.kosei', 'Attends, tu vas te mouiller. Ah, non. Je n’ai rien à ta taille.'],
          ],
        },
      },
      {
        kind: 'find', goal: 'Fais le tour de la maison sans réveiller personne.',
        spots: [
          { at: { ...L.chambre, name: 'Porte de la chambre' }, name: 'Traits de crayon', note: 'Sur le montant, des traits, avec les mois à côté. Le dernier t’arrive au coude. Au-dessus, le bois est tout neuf.' },
          { at: { ...L.seuil, name: 'Placard de l’entrée' }, name: 'Tout petit sac', note: 'Jamais défait. Deux chaussettes roulées, une toupie, et un biscuit enveloppé pour la route.' },
          { at: { ...L.atelier, name: 'Étagère de l’atelier' }, name: 'Cahier neuf', note: '« Ce cahier appartient à », et la ligne est blanche. Dessous, en lettres énormes : « Pas toucher. Même papa. »' },
        ],
      },
      { kind: 'talk', who: 'ame.sanae', talk: 'ame.sanae.nuit', at: L.table, goal: 'Il y a de la lumière à la cuisine.' },
      { kind: 'wait', hour: 0, at: { ...L.quai, name: 'Bord du quai' }, goal: 'Sors prendre l’air jusqu’au matin.' },
      { kind: 'talk', who: 'hisa', talk: 'ame.hisa.matin', at: { ...L.quai, name: 'Bord du quai' }, goal: 'Hisa arrive en courant sur le quai. Attends-la.' },
    ],
    reward: [{ xp: 170 }, { money: 40 }, { start: 'ame.annexe' }],
  },
}
