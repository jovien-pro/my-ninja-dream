// La fin « porter », aux cimes : chacun se souvient de tout et de tous, sauf du héros, qui n'a rien oublié.
// Une scène par personne, avant toute autre ambiance. Ce qui reste : une main, un registre, une chèvre.
import { rue } from './voix.js'

export const porter = { is: ['coeur.fin', 'porter'] }
const joie = { mood: 'joie' }, peine = { mood: 'peine' }, doute = { mood: 'doute' }, peur = { mood: 'peur' }, ruse = { mood: 'ruse' }, colere = { mood: 'colère' }
const pres = (mood) => ({ mood, shot: 'close' })
const si = (cond, plus) => ({ if: cond, ...plus })
const est = (fait, valeur) => ({ is: ['kumo.' + fait, valeur] })
const fait = (quete) => ({ done: 'kumo.' + quete }), pas = (quete) => ({ not: { done: 'kumo.' + quete } })
const sansRang = { not: { any: [est('kiku.rang', 'refus'), est('kiku.rang', 'appetit')] } }
const avant = est('choix', 'avant'), apres = est('choix', 'apres')

export const talks = {
  ...rue('kumo.oubli.sena', 'sena', [
    [
      ['sena', 'Pas à droite. Il y a un clou.'],
      ['hero', 'Septième meilleur banc de la ville. La vue est bonne. Le clou, moins.', peine],
      ['sena', 'C’est ma phrase. Au mot près. Je ne la dis qu’aux gens qui attendent que j’aie fini de respirer.', pres('doute')],
      ['sena', 'Dans mon carnet des bancs, il y a des notes d’une autre main. Des grosses lettres, qui penchent. Cette personne avait bon goût. Je suis vexée de ne pas savoir qui.', si(fait('bancs'), doute)],
      ['sena', 'Et tu ne m’as pas demandé si ça va. Tout le monde me demande si ça va.', peine],
      ['hero', 'Tu n’avais pas fini de respirer.'],
      ['sena', 'Assieds-toi. À gauche. Ce n’est pas de la politesse, je fais une expérience.', pres('ruse')],
    ],
    [
      ['sena', 'J’ai retrouvé un sermon, dans mes carnets. Quatre pages. Très solennel. Je ne sais plus contre qui.', doute],
      ['hero', 'Lis-le-moi.', peine],
      ['sena', '« Toi. » C’est le début. Il est excellent, le début. Après, il me faut quelqu’un à regarder dans les yeux.', ruse],
      ['hero', 'Regarde-moi.'],
      ['sena', 'Non. Avec toi, ça ne prend pas. Tu as la tête de quelqu’un à qui j’ai déjà pardonné.', pres('peine')],
      ['sena', 'C’est très agaçant, pour un sermon.', ruse],
    ],
  ]),
  ...rue('kumo.oubli.tsubame', 'tsubame', [
    [
      ['tsubame', 'Talon. Hanche. Épaule.'],
      ['hero', 'On laisse reposer. On sert chaud.', joie],
      ['tsubame', 'C’est ma recette.', pres('peur')],
      ['tsubame', 'Je l’ai dite à des poireaux, et à une seule personne. Tu n’es pas un poireau.', doute],
      ['tsubame', 'Quelqu’un s’est assis à ma table, la veille d’un combat, pour me dire que j’avais une sœur. Je devais lui en vouloir longtemps. Je me lève pour ça, et il n’y a personne au bout.', si(avant, peine)],
      ['tsubame', 'Quelqu’un a soufflé trois fois sur un bol qui n’était pas le sien, et n’a rien dit. Je lui parle encore, le soir. Je ne sais plus à qui.', si(apres, peine)],
      ['hero', 'Et vous faites quoi ?', si(avant, peine)],
      ['hero', 'Et vous lui dites quoi ?', si(apres, peine)],
      ['tsubame', 'Je laisse reposer.', si(avant, pres('peine'))],
      ['tsubame', 'Que je n’ai plus envie de lui jeter la soupière.', si(apres, pres('peine'))],
      ['hero', 'Il paraît que ça se mange chaud.', si(avant, ruse)],
      ['hero', 'C’est une bonne nouvelle.', si(apres, joie)],
      ['tsubame', 'Mets-toi à ma droite. Je ne sais pas pourquoi. C’est mieux rangé, comme ça.', doute],
    ],
  ]),
  ...rue('kumo.oubli.tsugumi', 'kiri.tsugumi', [
    [
      ['kiri.tsugumi', 'Toi, tu as une tête à tenir les portes ouvertes.', ruse],
      ['hero', 'On m’a surtout demandé de faire le mur.', joie],
      ['kiri.tsugumi', 'C’est drôle, ça ! Le jour où je suis rentrée, il y avait un mur. Au milieu de la piste. Tsubame dit qu’il souriait.', joie],
      ['kiri.tsugumi', 'C’est moi qui ai bu la tasse, et c’est elle qui voit sourire les murs !', joie],
      ['hero', 'Il faisait quoi, d’autre, ce mur ?', peine],
      ['kiri.tsugumi', 'Il restait.', pres('peine')],
      ['kiri.tsugumi', 'On allait se regarder dans les yeux, on aurait dit une bêtise, on se serait fâchées. Il fallait quelqu’un. Il y a eu un mur. Je le salue, en passant, au cas où.', joie],
    ],
  ]),
  ...rue('kumo.oubli.masae', 'kumo.masae', [
    [
      ['kumo.masae', 'Vous avez rendez-vous ?'],
      ['hero', 'Non. On m’a promis une chaise. Celle qui grince.', ruse],
      ['kumo.masae', 'Je l’ai fait réparer lundi. Comment savez-vous qu’elle grinçait ?', pres('doute')],
      ['hero', 'C’était pour m’entendre partir.', peine],
      ['kumo.masae', 'Le jour où j’ai lu les noms, sur ce perron, quelqu’un tenait l’autre bout de la cordelette. J’ai interrogé onze témoins. Ils ont tous vu une main.', si(est('lecture', 'deux'), doute)],
      ['kumo.masae', 'Le jour où j’ai lu les noms, sur ce perron, quelqu’un m’a rendu la cordelette, et a attendu que je finisse. J’ai interrogé onze témoins. Ils ont tous vu une main.', si(est('lecture', 'seule'), doute)],
      ['kumo.masae', 'Il existe donc un dossier, avec un merci dedans, et aucune adresse. J’ai horreur de ça.', peine],
      ['hero', 'Laissez-le ouvert.'],
      ['kumo.masae', 'Il a été… Je laisse tout ouvert, maintenant. Asseyez-vous. Pas là. Prenez celle du couloir, elle grince encore.', pres('peine')],
    ],
  ]),
  ...rue('kumo.oubli.bunzo', 'kumo.bunzo', [
    [
      ['kumo.bunzo', 'Goûte ! Et pèse tes mots, je suis un homme fragile.', ruse],
      ['hero', 'Ça brûle.'],
      ['kumo.bunzo', 'Aïe.', peine],
      ['hero', 'Une première, ça ne brûle pas, ça se la raconte.', joie],
      ['kumo.bunzo', 'Mais oui ! Mais voilà ! D’où tu sors, toi ? Tu as de la famille dans le bouillon ?', joie],
      ['kumo.bunzo', 'Un jour, on m’a dit qu’il manquait quelque chose. En face ! J’ai boudé trois jours. C’était vrai, il manquait Mumé. Je dois un bol à cette personne, et je ne sais plus à qui le tendre.', si({ all: [fait('soupe'), est('soupe.avis', 'franc')] }, peine)],
      ['kumo.bunzo', 'Un jour, quelqu’un a fini un bol raté jusqu’à la dernière goutte, pour ne pas me faire de peine. Je lui en dois un bon. Je ne sais plus à qui le tendre.', si({ all: [fait('soupe'), est('soupe.avis', 'bol')] }, peine)],
      ['hero', 'Je peux le boire à sa place.', si(fait('soupe'), joie)],
      ['kumo.bunzo', 'Certainement pas ! Celui-là, il attend. Toi, tu auras le tien.', si(fait('soupe'), pres('joie'))],
      ['kumo.bunzo', 'Reste là. Je te ressers. Une bouche pareille, j’aurais dû la remarquer avant.', si(pas('soupe'), pres('doute'))],
    ],
  ]),
  ...rue('kumo.oubli.mume', 'kumo.mume', [
    [
      ['kumo.mume', 'On s’assoit. On mange. On paie.'],
      ['hero', 'Et on souffle.'],
      ['kumo.mume', 'C’est moi qui le dis.', doute],
      ['kumo.mume', 'Je ne te connais pas.'],
      ['hero', 'Non.', peine],
      ['kumo.mume', 'Ta main, si. En entrant, elle a cherché le tablier. Troisième clou. Il y est toujours.', si(fait('soupe'), pres('doute'))],
      ['kumo.mume', 'Ton dos, si. Il s’est poussé pour laisser passer Densuke. Avant que Densuke arrive.', si(pas('soupe'), pres('doute'))],
      ['kumo.mume', 'Range tes pièces.'],
      ['hero', 'Vous n’offrez jamais.'],
      ['kumo.mume', 'Je sais. Mange avant que je me reprenne.', pres('peine')],
    ],
  ]),
  ...rue('kumo.oubli.kiku', 'kumo.kiku', [
    [
      ['kumo.kiku', 'Il y a un nom à moi, sur mon Tableau, que je ne connais pas ! À moi ! {nom}, craie bleue, bien d’aplomb. J’ai appuyé sur la majuscule. Je n’appuie que pour les gens que j’aime bien !', peur],
      ['hero', 'Dans quel classement ?', doute],
      ['kumo.kiku', '« Refus polis », cinquième. Tu voudrais voir ?', si(est('kiku.rang', 'refus'), joie)],
      ['hero', 'C’est très aimable, mais je ne voudrais pas déranger.', si(est('kiku.rang', 'refus'), peine)],
      ['kumo.kiku', 'Oh ! Il y a de la retenue. Il y a du velours. Quatrième ! Mais alors, ça décale ce pauvre {nom} d’une…', si(est('kiku.rang', 'refus'), joie)],
      ['kumo.kiku', '« Appétit ». Avec une note : « a des témoins ». Une chèvre a protesté.', si(est('kiku.rang', 'appetit'), joie)],
      ['hero', 'Mumé avait dit « hum ».', si(est('kiku.rang', 'appetit'), peine)],
      ['kumo.kiku', 'Elle avait dit « hum » ! Exactement ! C’est un discours, chez elle ! Comment tu…', si(est('kiku.rang', 'appetit'), joie)],
      ['kumo.kiku', '« Escaliers ». Quatrième, sur quatre. J’ai dessiné un petit soleil à côté. Je ne mets jamais de soleil aux derniers !', si(sansRang, doute)],
      ['hero', 'C’était très serré.', si(sansRang, joie)],
      ['kumo.kiku', 'Attends. Attends, attends. Tu t’appelles comment ?', pres('peur')],
      ['hero', '{nom}.'],
      ['kumo.kiku', 'Alors il est bien écrit.', pres('peine')],
    ],
  ]),
  ...rue('kumo.oubli.okinu', 'kumo.okinu', [
    [
      ['kumo.okinu', 'Montre tes mains.'],
      ['kumo.okinu', 'Tu serres les poings en dormant. Je ne demande pas pourquoi.'],
      ['hero', 'Vous élargissez.', joie],
      ['kumo.okinu', 'J’élargis. Je ne demande jamais rien, moi, je mesure. Et j’ai un patron, dans mon tiroir, exactement à cette taille. Avec un cœur au crayon dans le coin.', doute],
      ['hero', 'Un cœur ?'],
      ['kumo.okinu', 'C’est pour les gens qui rapportent les gants des autres. Je n’en ai fait qu’un.', pres('peine')],
      ['kumo.okinu', 'Vous, silence. On a de la visite.', colere],
      ['hero', 'C’est le bouton, qui parlait ?'],
      ['kumo.okinu', 'Il me nargue. On ne se connaît pas, et il me nargue déjà. Approche, mon chou, je le recouds. Tu me raconteras qui tu es pendant ce temps-là. Lentement. J’ai du fil.', pres('joie')],
    ],
  ]),
  ...rue('kumo.oubli.gin', 'kumo.gin', [
    [
      ['kumo.gin', 'Trois, dis bonjour à la visite. … Trois ? Où tu vas ?', doute],
      ['kumo.gin', 'Quatre, reviens ici ! On ne lèche pas les inconnus !', colere],
      ['hero', 'Pardon, Quatre. Je suis encore sur ton herbe.', joie],
      ['kumo.gin', 'Elle te laisse dessus. Elle n’y laisse même pas moi.', doute],
      ['kumo.gin', 'Et voilà Deux. Deux, elle ne vient que si on l’appelle. Personne n’a rien dit !', si(fait('chevre'), peur)],
      ['kumo.gin', 'Une. C’est qui, cette personne ?', doute],
      ['kumo.gin', '…', pres('doute')],
      ['hero', 'Elle dit quoi ?'],
      ['kumo.gin', 'Que tout le monde le sait. Et que si moi, je ne m’en souviens pas, je n’ai qu’à brouter plus près.', pres('peine')],
    ],
  ]),
  ...rue('kumo.oubli.yasuke', 'kumo.yasuke', [
    [
      ['kumo.yasuke', 'Tiens ce bout.'],
      ['hero', 'Comme la main de quelqu’un qui dort.', peine],
      ['kumo.yasuke', 'Je ne l’avais pas encore dit.', pres('doute')],
      ['kumo.yasuke', 'Un nœud, il faut être deux. Le jour de la coupe, j’en ai serré un, et on tirait de l’autre côté. Bien. Droit. Je l’ai dans la paume. Il me manque la tête.', si(est('noeud', 'tenu'), peine)],
      ['kumo.yasuke', 'Le jour de la coupe, j’ai serré un nœud qui me faisait mal. Quelqu’un est resté debout à côté, sans rien dire. Je me rappelle le silence. Il me manque la tête.', si(est('noeud', 'laisse'), peine)],
      ['hero', 'Ça vous gêne ?'],
      ['kumo.yasuke', 'Hama disait : une corde, on ne lui demande pas d’où elle vient. On tire dessus, et on voit.'],
      ['kumo.yasuke', 'Tu tiens.', pres('joie')],
    ],
  ]),
  ...rue('kumo.oubli.riku', 'kumo.riku', [
    [
      ['kumo.riku', 'Tu es courrier ? C’est vrai que vous dormez debout ? Et vous tombez de quel côté ?', joie],
      ['hero', 'Du côté de la lettre.', peine],
      ['kumo.riku', 'Je le savais.', joie],
      ['kumo.riku', '…Comment je le savais ?', pres('doute')],
      ['kumo.riku', 'Le tonnerre a répondu à ma lettre. Kinji jure qu’il n’est pas monté tout seul. Moi non plus. Alors on était combien ? Je sais compter jusqu’à mille, et là, il me manque un !', si(fait('tonnerre'), colere)],
      ['kumo.riku', 'Je compte tout, ici. Les marches, les éclairs, les gens. Ce matin, sur la terrasse, j’ai trouvé une personne de trop. J’ai recompté. C’est toi.', si(pas('tonnerre'), doute)],
      ['hero', 'Tu peux arrondir.', peine],
      ['kumo.riku', 'On n’arrondit pas les gens !', pres('colère')],
      ['kumo.riku', 'Bon. Je te mets avec. Tu fais un.', joie],
    ],
  ]),
  ...rue('kumo.oubli.densuke', 'kumo.densuke', [
    [
      ['kumo.densuke', 'Elle ne reçoit pas avant midi.'],
      ['hero', 'Elle sèche ?', joie],
      ['kumo.densuke', 'Elle sèche. Je vois qu’on a de l’éducation.', joie],
      ['kumo.densuke', 'C’est singulier. Elle frémit. Elle ne frémit que devant les personnes qui l’ont connue dans une enveloppe.', si(fait('moustache'), pres('peur'))],
      ['hero', 'Je n’ai rien vu.', si(fait('moustache'), ruse)],
      ['kumo.densuke', 'C’est exactement ce que répondrait cette personne. Omatsu lui garde une part de tarte. Nous en mangeons la moitié tous les soirs, pour qu’elle reste fraîche.', si(fait('moustache'), peine)],
      ['kumo.densuke', 'C’est singulier. Elle vient de vous saluer. La première. Neuf années de carrière, et elle a toujours attendu qu’on commence.', si(pas('moustache'), pres('peur'))],
      ['hero', 'Je la salue aussi.', si(pas('moustache'), joie)],
      ['kumo.densuke', 'Plus bas. Elle a sa fierté. Voilà. Et maintenant, dites-moi tout de suite d’où elle vous connaît.', si(pas('moustache'), doute)],
    ],
  ]),
  ...rue('kumo.oubli.omatsu', 'kumo.omatsu', [
    [
      ['kumo.omatsu', 'Ne me dis rien. La manche.', ruse],
      ['kumo.omatsu', 'Boulettes au sésame. Tu dors en boule. Et là, au poignet, un lacet qui a serré longtemps, et qui ne serre plus.', doute],
      ['hero', 'Je l’ai donné.', peine],
      ['kumo.omatsu', 'Et ce col, c’est mon savon. Mon savon, mon pli, mon fer. Je ne lave jamais pour des inconnus, ils paient mal.', pres('doute')],
      ['hero', 'Tout le monde regarde les visages.', peine],
      ['kumo.omatsu', 'Quelle perte de temps. C’est ce que je dis toujours !', joie],
      ['kumo.omatsu', 'Bon. Ta tête, je ne la remets pas. La manche est de la maison. Enlève, je la rince.', pres('joie')],
    ],
  ]),
  ...rue('kumo.oubli.kinji', 'kumo.kinji', [
    [
      ['kumo.kinji', 'Tu as des clous, sous tes semelles ?', joie],
      ['hero', 'Quelques-uns. Je recule.'],
      ['kumo.kinji', 'Encore.'],
      ['hero', 'Voilà. On est bien, là, non ?', joie],
      ['kumo.kinji', 'C’est au pas près ! D’habitude, les gens reculent trop, ils tombent. Ou pas assez, et on se retrouve à deux sans sourcils. Tu aimes le chou ?', joie],
      ['kumo.kinji', 'Je suis allé au mariage de ma sœur. Sous l’orage ! Il y avait quelqu’un avec moi, tout le long. Je raconte, je raconte, et là, je dis « le gâteau a fait pouf », parce que je ne sais plus qui c’était.', si(fait('pointes'), pres('peine'))],
      ['hero', 'Le gâteau, c’est le meilleur moment.', si(fait('pointes'), joie)],
      ['kumo.kinji', 'La foudre, elle m’a retrouvé sept fois. Sept ! Sans adresse ! Toi, je t’ai devant moi, et je ne te retrouve pas. Je devrais lui demander comment elle fait.', si(pas('pointes'), pres('doute'))],
      ['kumo.kinji', 'Reste un peu. Pas plus près. Mais reste.', joie],
    ],
  ]),
  ...rue('kumo.oubli.tokuji', 'kumo.tokuji', [
    [
      ['kumo.tokuji', 'Je, je ne m’entraîne pas. C’est, c’est le sac qui…'],
      ['hero', 'Qui progresse.', joie],
      ['kumo.tokuji', 'Voilà. On, on s’est déjà battus, tous les deux ?', doute],
      ['hero', 'Vous aviez visé à côté.', peine],
      ['kumo.tokuji', 'C’est, c’est tout moi, ça. Attends. Mon poing vient de s’excuser tout seul. Il, il fait ça avec les gens qu’il aime bien. C’est vexant.', pres('doute')],
      ['kumo.tokuji', 'Le jour de ma revanche, il y avait onze personnes. C’est, c’est écrit. Moi, j’en ai compté douze. J’avais, j’avais la tête en bas, mais je comptais très bien.', si(fait('revanche'), peine)],
      ['kumo.tokuji', 'Combat quarante-sept. Per, personne ne le retient, d’habitude. Toi, tu as regardé l’affiche, et, et tu as hoché la tête.', si(pas('revanche'), peine)],
      ['kumo.tokuji', 'Il, il reste une place à côté de moi, au dernier rang. C’est de là qu’on voit le mieux les gens perdre.', joie],
    ],
  ]),
  ...rue('kumo.oubli.nobu', 'kumo.nobu', [
    [
      ['kumo.nobu', 'Ne bougez pas. Je cherche à quoi vous comparer. D’habitude, ça vient tout seul.', doute],
      ['kumo.nobu', 'Une lettre qu’on a lue. On a perdu la lettre, et on sait encore par cœur l’odeur du papier.', pres('peine')],
      ['hero', 'Asa demanderait la date.', joie],
      ['kumo.nobu', 'Elle demanderait la date ! Et le poids du papier !', joie],
      ['kumo.nobu', 'Elle jure qu’un courrier m’a suivi, un soir, jusqu’à notre auvent. Je lui ai dit que c’était un très gros chat.', si(fait('passerelle'), ruse)],
      ['hero', 'Très gros.', si(fait('passerelle'), peine)],
      ['kumo.nobu', 'C’est curieux. Il me manque.', si(fait('passerelle'), pres('doute'))],
      ['kumo.nobu', 'Vous la connaissez donc ? Si vous descendez, dites-lui que le ciel… Non. Dites-lui qu’il est midi et quart. Elle comprendra.', si(pas('passerelle'), pres('peine'))],
    ],
  ]),
  ...rue('kumo.oubli.asa', 'kumo.asa', [
    [
      ['kumo.asa', 'Vous venez d’enjamber la quarantième marche. Sans la regarder.', doute],
      ['hero', 'Elle danse.', joie],
      ['kumo.asa', 'Elle bouge. D’un demi-doigt, vers la gauche.', colere],
      ['kumo.asa', 'Or on n’enjambe pas une marche qu’on ne connaît pas. Vous la connaissez, et vous n’êtes dans aucun de mes relevés. Mes relevés sont exacts. Vous comprenez mon problème.', pres('peur')],
      ['hero', 'Il vous manque une ligne.', peine],
      ['kumo.asa', 'Nobu et moi, on s’est écrit deux lettres. La même main les a portées. J’ai noté l’heure, le vent, l’état des semelles. Pour le nom, j’ai mis « voir au dos ». Au dos, il n’y a rien.', si(fait('passerelle'), peine)],
      ['kumo.asa', 'Nom. Heure. Direction. J’ouvre une ligne. Et cette fois, je repasse dessus à l’encre toutes les semaines.', pres('peine')],
    ],
  ]),
  ...rue('kumo.oubli.tetsuji', 'kumo.tetsuji', [
    [
      ['kumo.tetsuji', 'Article trois : nul n’entre sans être inscrit. Nom ?'],
      ['hero', '{nom}.'],
      ['kumo.tetsuji', '{nom}. Combat 214. C’est mon encre, c’est mon tampon, et là, c’est ma transpiration.', peur],
      ['kumo.tetsuji', 'Il s’agit donc de quelqu’un d’autre, qui porte le même nom. Article trente : les homonymes.', doute],
      ['hero', 'Il dit quoi ?'],
      ['kumo.tetsuji', 'Qu’il ne peut pas y en avoir deux.', pres('peur')],
      ['kumo.tetsuji', 'Quelqu’un a tout raconté sur moi, et depuis, je dors. J’aimerais lui dire ma façon de penser. J’ai même apporté un témoin.', si(est('tetsuji', 'parle'), doute)],
      ['kumo.tetsuji', 'Quelqu’un a gardé mon secret, et ça m’a empêché de dormir jusqu’à la cloche. J’ai cherché à qui le reprocher. L’article exige un nom.', si(est('tetsuji', 'promis'), peine)],
      ['kumo.tetsuji', 'Entrez. Je n’ai rien vu. Pour une fois, c’est vrai, et je n’aime pas ça du tout.', pres('peine')],
    ],
  ]),
  ...rue('kumo.oubli.rino', 'rino', [
    [
      ['rino', 'Toi, tu montes en te taisant. Merci. Assieds-toi, donne ta paume.', joie],
      ['rino', 'Brûlure de corde, en travers. Comme toute la ville. Mais la tienne est jeune. Tu as serré quoi, là-haut, aussi fort ?', doute],
      ['hero', 'Une cloche.'],
      ['rino', 'Je ne te demande pas si c’est vrai. Les gens mentent, les paumes non.'],
      ['rino', 'C’est bizarre. Quand je serre la main d’un inconnu, elle se raidit. Toujours. La tienne s’est ouverte.', pres('doute')],
      ['hero', 'Elle a l’habitude.', peine],
      ['rino', 'De qui ?', pres('peine')],
      ['rino', 'Non, ne réponds pas. J’ai encore ton autre main à faire.', joie],
    ],
  ]),
}
