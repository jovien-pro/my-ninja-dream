// La fin « porter » : le nom du héros est passé dans la grande cloche. La ville de verre se souvient de tout, sauf de lui.
// Personne ne le reconnaît, mais une main, un objet ou une habitude sait encore. Le héros, lui, n'a rien oublié.
// À ce moment-là, l'histoire de la ville est toujours finie (coeur/villes.js) et son poignet est nu.
export const porter = { is: ['coeur.fin', 'porter'] }

const si = (fait, valeur) => ({ is: [fait, valeur] })
const pas = (condition) => ({ not: condition })
const foule = si('suna.choix', 'foule')
const familles = si('suna.choix', 'familles')
const mains = si('suna.geste', 'mains')

// Une scène sans choix : une liste de répliques. Les autres donnent leurs nœuds.
const scenes = {
  neri: {
    a: {
      say: [
        ['neri', 'Tu achètes, ou tu apprends ? Tiens-moi cette canne, ça m’évitera de poser la question.'],
        ['neri', 'Tu la portes comme un bol trop plein. C’est ma phrase, ça. Qui te l’a dite ?', { if: mains, mood: 'doute' }],
        ['neri', 'Tu tournes avant de respirer. Personne tourne avant de respirer. Qui t’a montré ?', { if: pas(mains), mood: 'doute' }],
        ['hero', 'Une verrière. Elle insultait les vases.', { mood: 'peine' }],
        ['neri', 'Elle avait raison.', { mood: 'joie' }],
        ['neri', 'J’ai un navet, là-haut, sur l’étagère. En verre. Un raté. Je refonds tous mes ratés. Lui, je monte sur l’escabeau, je le prends, et je le repose.', { if: mains, mood: 'doute', shot: 'close' }],
        ['neri', 'L’autre matin, j’ai mis deux cannes à chauffer. Je m’en suis aperçue quand la deuxième était prête. J’étais toute seule dans l’atelier.', { if: pas(mains), mood: 'doute', shot: 'close' }],
      ],
      pick: [
        { text: '[Souffler dans la canne]', to: 'souffle' },
        { text: 'Il est à vendre, ton navet ?', if: mains, to: 'navet' },
        { text: 'Elle était pour qui, la deuxième ?', if: pas(mains), to: 'canne' },
      ],
    },
    souffle: {
      say: [
        ['neri', 'Doucement. Je fredonne, tu souffles. Je respire, tu arrêtes. Et si ça rate…'],
        ['hero', 'On l’engueule. Lui, pas moi.', { mood: 'joie' }],
        ['neri', 'Voilà.', { mood: 'joie' }],
        ['neri', 'Je te l’avais pas encore dit, ça.', { mood: 'peur', shot: 'close' }],
      ],
      to: 'fin',
    },
    navet: {
      say: [
        ['neri', 'Non.', { mood: 'colère' }],
        ['neri', 'C’est un navet. Je sais pas pourquoi j’ai dit non aussi vite.', { mood: 'doute' }],
      ],
      to: 'fin',
    },
    canne: { say: [['neri', 'Pour personne. C’est bien ça qui m’énerve. Elle est chaude, prends-la.', { mood: 'colère' }]], to: 'fin' },
    fin: {
      say: [
        ['neri', 'Repasse demain. J’ai pas besoin d’aide, je te préviens. Repasse quand même.', { mood: 'peine' }],
        ['hero', 'Dans quatre cuissons.', { mood: 'joie' }],
      ],
    },
  },

  tobio: {
    a: {
      say: [
        ['tobio', 'Première fois en ville ? Visite guidée, trois ryôs. La vérité, c’est cinq.', { mood: 'ruse' }],
        ['hero', 'À gauche, la ville. Mille quatre cents fontaines. Les autres sont derrière.', { mood: 'joie' }],
        ['tobio', 'C’est ma visite ! Qui t’a vendu ma visite ?', { mood: 'colère' }],
        ['hero', 'Elle était gratuite. On payait à la fin.'],
        ['tobio', 'Et t’as payé ?', { mood: 'doute' }],
        ['hero', 'Non.'],
        ['tobio', 'Moi, les gens qui me doivent des sous, je les ai tous là. La tête, la somme, les chaussures. Toi, j’ai les chaussures.', { mood: 'peur', shot: 'close' }],
      ],
      pick: [
        { text: '[Lui tendre un ryô]', to: 'ryo' },
        { text: '[Faire semblant de partir]', to: 'sortie' },
      ],
    },
    ryo: {
      say: [
        ['tobio', 'Un. On est quittes.'],
        ['tobio', 'Non. Reprends-le.', { mood: 'peine' }],
        ['hero', 'Pourquoi ?'],
        ['tobio', 'Si tu me dois plus rien, tu reviens pas. C’est du commerce.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'archers',
    },
    sortie: {
      say: [
        ['tobio', 'Attends ! Attends, je te la fais à deux !', { mood: 'peur' }],
        ['tobio', 'Eh. C’était une fausse sortie. C’est ma technique, ça, la fausse sortie !', { mood: 'colère' }],
        ['hero', 'Elle marche seulement au-dessus de cinquante.', { if: si('suna.facture', 'ryo'), mood: 'ruse' }],
        ['tobio', 'On me l’a jamais faite. Ça fait mal au ventre, en vrai.', { mood: 'peine' }],
      ],
      to: 'archers',
    },
    archers: {
      say: [
        ['tobio', 'Bon. Viens sur le toit, je te montre les archers. Le troisième demande des nouvelles de quelqu’un. Je lui dis que je vois pas qui.', { mood: 'doute' }],
        ['hero', 'Salue-le de ma part.', { mood: 'peine' }],
      ],
    },
  },

  kanbei: {
    a: {
      say: [
        ['kanbei', 'Un instant. Je pose ma tasse.'],
        ['kanbei', 'Veuillez m’excuser. Le soir, j’en sors une de trop. Je recompte. Les vingt-trois, celle de Seki, la mienne. Et il y en a une au bout.', { mood: 'doute' }],
        ['hero', 'Elle est à qui ?'],
        ['kanbei', 'J’ai demandé. J’ai fait le tour des portes, en plein jour. Elle n’est à personne. On me l’a confirmé partout.', { mood: 'peur' }],
        ['kanbei', 'Je connais ce genre de tasse, voyez-vous. Je sais ce que cela veut dire. J’en ai lavé vingt-trois.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: 'Rangez-la. Vous avez assez veillé.', to: 'ranger' },
        { text: '[T’asseoir au bout du muret]', to: 'bout' },
      ],
    },
    ranger: {
      say: [
        ['kanbei', 'Non.'],
        ['kanbei', 'La première fois, je me suis tu dix ans. Cette fois-ci, je la sors, je la remplis, et je raconte à tout le monde qu’il m’en reste une.', { mood: 'peine' }],
        ['hero', 'Et ils répondent quoi ?'],
        ['kanbei', 'Ils se poussent.', { mood: 'joie', shot: 'close' }],
      ],
      to: 'fin',
    },
    bout: {
      say: [
        ['kanbei', 'Pas là, je vous prie. Là, c’est…', { mood: 'peur' }],
        ['hero', 'Un peu plus à droite ?'],
        ['kanbei', 'Non. Restez. C’est la première fois que je la vois à côté de quelqu’un.', { mood: 'doute', shot: 'close' }],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['kanbei', 'Buvez pendant que c’est chaud. Une gorgée au sable, d’abord. Ici, c’est l’usage.'],
        ['hero', 'Elle est bonne.', { mood: 'peine' }],
        ['kanbei', 'Oui. On vous a bien appris.', { mood: 'joie' }],
      ],
    },
  },

  seki: [
    ['seki', 'Quatre mètres onze. Quelqu’un a bu.'],
    ['hero', 'Quatorze à la minute.', { mood: 'joie' }],
    ['seki', 'Pardon ?', { mood: 'doute' }],
    ['hero', 'Vos ronflements.'],
    ['seki', 'Ce chiffre est dans mon carnet, au crayon, dernière page. Je ne prête pas mon carnet.', { mood: 'peur' }],
    ['seki', 'Je relis tout, le soir. Mardi, j’ai écrit : « Visite. Bonne question. » J’ai noté l’heure, la question et ma réponse. Et pas qui. Moi !', { mood: 'peine', shot: 'close' }],
    ['hero', 'C’est une erreur de relevé.', { mood: 'peine' }],
    ['seki', 'Je ne fais pas d’erreur de relevé. Je laisse la ligne ouverte. Votre nom ?'],
    ['hero', '{nom}.'],
    ['seki', 'Ça tient pile dans l’espace. J’avais laissé juste cette longueur-là.', { mood: 'doute' }],
  ],

  shigeto: [
    ['shigeto', 'Entrez, entrez ! C’est gratuit. Je m’entraîne à le dire sans tousser.', { if: pas(familles), mood: 'joie' }],
    ['shigeto', 'Entrez, entrez ! C’est encore deux ryôs, jusqu’à la saison prochaine. Je le dis en regardant mes chaussures.', { if: familles, mood: 'peine' }],
    ['hero', 'Trois glaçons. Je les compte avec vous.'],
    ['shigeto', 'Vous connaissez la maison !', { mood: 'joie' }],
    ['shigeto', 'J’ai là un papier. « Réserves ouvertes, gratuitement. » C’est ma main, elle tremble. Et dans la marge, il y a un pouce qui n’est pas le mien. Il tenait la feuille.', { if: si('suna.shigeto', 'signe'), mood: 'doute' }],
    ['shigeto', 'J’ai une veste d’un pays où il pleut. Un matin, je l’ai retrouvée pliée sur une borne, bien au carré, avec ma pelle à côté. Je ne plie rien, moi. On m’aidait.', { if: si('suna.shigeto', 'bras'), mood: 'doute' }],
    ['shigeto', 'Et puis il y a cette question. « Par où passe l’eau, avant le robinet ? » On me l’a posée un jour, et ma vie s’est écroulée très poliment. J’aurais aimé remercier. Ou me plaindre.', { mood: 'peine', shot: 'close' }],
    ['hero', 'Et avant le tuyau ?', { mood: 'ruse' }],
    ['shigeto', 'Ah non ! Ne commencez pas !', { mood: 'peur' }],
    ['shigeto', 'Rasseyez-vous. Il reste un glaçon. Je ne sais pas pourquoi, j’ai envie de vous le laisser.', { mood: 'joie' }],
  ],

  gonza: [
    ['gonza', 'Le guichet ouvre dans trois minutes. Je vous vois, mais pas encore officiellement.'],
    ['hero', 'J’attends. C’est votre pause.'],
    ['gonza', 'Personne ne respecte ma pause.', { mood: 'doute' }],
    ['gonza', 'J’ai une attestation, sous verre. « Battu dans les règles, après annonce. » Le mot « annonce » est souligné. Je ne remets pas la signature. Pour un document officiel, c’est fâcheux.', { if: si('suna.attestation', 'signee'), mood: 'doute' }],
    ['gonza', 'D’après mon procès-verbal, j’ai perdu contre un courant d’air. J’ai cru ce papier. Puis j’ai mesuré les bleus. Un courant d’air n’a pas de poing gauche.', { if: si('suna.attestation', 'courant'), mood: 'doute' }],
    ['hero', 'Jeudi, dix heures dix. Vous commencez par la droite.', { mood: 'ruse' }],
    ['gonza', 'C’est inscrit à mon horaire. Tous les jeudis. En face, il n’y a pas de nom. J’y vais quand même. Je me mets en garde, j’annonce, et j’attends un quart d’heure.', { mood: 'peine', shot: 'close' }],
    ['hero', 'J’y serai.', { mood: 'peine' }],
    ['gonza', 'Alors je préviens tout de suite : je taperai moins fort au début. Ce n’est pas de la faiblesse, c’est de l’accueil.', { mood: 'joie' }],
  ],

  ririka: [
    ['ririka', 'Ne buvez pas.'],
    ['hero', 'D’abord, une gorgée au sable.'],
    ['ririka', 'C’est l’article premier. On ne le récite pas avant moi. C’est mon moment.', { mood: 'colère' }],
    ['ririka', 'Dans mon registre, il y a quelqu’un qui a bu d’un trait. « Motif : soif. » J’ai noté l’heure, le motif et le temps qu’il faisait. À « nom », il n’y a rien.', { if: si('suna.gorgee', 'trait'), mood: 'doute' }],
    ['ririka', 'Dans mon registre, il y a quelqu’un qui a donné deux gorgées au sable. Deux ! J’ai noté l’heure et le temps qu’il faisait. À « nom », il n’y a rien.', { if: si('suna.gorgee', 'sable'), mood: 'doute' }],
    ['ririka', 'Dans mon registre, un témoin a signé pour les trois anomalies. J’ai noté l’heure et le temps qu’il faisait. À « nom », il n’y a rien.', { if: si('suna.gorgee', 'articles'), mood: 'doute' }],
    ['ririka', 'Je n’oublie jamais la case « nom ». C’est la seule qui a un article pour elle toute seule.', { mood: 'peur', shot: 'close' }],
    ['hero', 'Que dit l’article, quand la case est vide ?', { mood: 'peine' }],
    ['ririka', 'Il n’existe pas. Attendez. « Quelqu’un qu’on ne remet pas a droit au grand verre, et à la table, et à revenir. »', { mood: 'doute' }],
    ['ririka', 'Ne bougez pas la table, l’encre est mouillée.', { mood: 'joie' }],
  ],

  masae: [
    ['masae', 'Pose ce sac. Mange.'],
    ['hero', 'Je n’ai rien commandé.', { mood: 'joie' }],
    ['masae', 'Je ne t’ai rien demandé.', { mood: 'colère' }],
    ['masae', 'Ta ceinture serre au deuxième trou. Avant, c’était au troisième, le cuir est encore plié. Quelqu’un t’a fait manger.', { mood: 'doute' }],
    ['hero', 'Oui.', { mood: 'peine' }],
    ['masae', 'Et elle était comment, sa soupe ?', { mood: 'ruse' }],
    ['hero', '« Bonne », ça se dit pour l’eau. Pour la soupe, on dit « encore ».', { mood: 'peine' }],
    ['masae', 'C’est Daikichi qui disait ça. À moi. Dans ma cuisine.', { mood: 'peur', shot: 'close' }],
    ['masae', 'Assieds-toi. Pas là.', { mood: 'colère' }],
    ['masae', 'Si. Là. Il n’aimait pas manger tout seul.', { mood: 'peine', shot: 'close' }],
  ],

  zenkichi: [
    ['zenkichi', 'Ah. Recule. Elle a baissé les oreilles, elle va…', { mood: 'peur' }],
    ['zenkichi', 'En plein sur le sac. Pardon. Elle ne fait jamais ça aux clients. Les clients, elle les ignore.', { mood: 'épuisé' }],
    ['hero', 'Merci, Directrice.', { mood: 'joie' }],
    ['zenkichi', 'Tu as dit merci.', { mood: 'doute' }],
    ['hero', 'C’est une promotion.'],
    ['zenkichi', 'Ah. Ça, c’est de moi. Je ne le dis pas aux gens. On me prendrait pour un fou.', { mood: 'peur', shot: 'close' }],
    ['hero', 'Quelqu’un du métier me l’a expliqué.', { mood: 'peine' }],
    ['zenkichi', 'Dans le métier, il n’y a que moi.', { mood: 'peine' }],
    ['zenkichi', 'Ah. Elle s’assoit. Quand elle s’assoit, la réunion commence. Prends une caisse. On va attendre qu’elle nous explique.', { mood: 'joie' }],
  ],

  heikichi: [
    ['heikichi', 'Pardon. Vous êtes sur le bord.', { mood: 'peur' }],
    ['hero', 'J’aime bien le bord.', { mood: 'joie' }],
    ['heikichi', 'C’est le mien, d’habitude. Pardon. Je ne sais pas me mettre au milieu. C’est très large.', { mood: 'doute' }],
    ['hero', 'On s’y fait.'],
    ['heikichi', 'Le mardi, je porte une lanterne à la citerne, et je m’assois. J’ai un coussin pour moi. L’autre semaine, j’en ai porté deux. Je n’ai pas su quoi dire au deuxième.', { mood: 'peine', shot: 'close' }],
    ['hero', 'Pardon, peut-être.', { mood: 'ruse' }],
    ['heikichi', 'C’est ce que j’ai dit !', { mood: 'joie' }],
    ['heikichi', 'Vous boitez, en partant ? Non, ne me dites pas de quel pied. Je vais vous le faire de l’autre côté. À deux, ça marche droit.', { mood: 'joie' }],
  ],

  sawa: [
    ['sawa', 'Ne dis rien. Épaule, côté lanière. Tu dors sur le dos et tu détestes ça. Deux ryôs.', { mood: 'ruse' }],
    ['hero', 'Il a parié sur quoi, votre infirmier ?'],
    ['sawa', 'Sur « bonjour ». Il s’obstine.', { mood: 'joie' }],
    ['sawa', 'Attends. Qui t’a dit qu’on pariait ?', { mood: 'doute' }],
    ['hero', 'Je l’ai lu au dos d’une béquille.', { if: { flag: 'suna.score' } }],
    ['hero', 'Je devine.', { if: { not: 'suna.score' } }],
    ['sawa', 'Montre tes mains. Rien de cassé. Bien. Repasse me les montrer.', { mood: 'doute' }],
    ['hero', 'Je repasse.', { mood: 'peine' }],
    ['sawa', 'C’est la première fois que je te vois. C’est écrit au registre : aucune visite.', { mood: 'peur' }],
    ['hero', 'Oui.', { mood: 'peine' }],
    ['sawa', 'Deux ryôs que tu mens. Et je n’ai jamais eu aussi envie de perdre.', { mood: 'peine', shot: 'close' }],
  ],

  shirabe: [
    ['shirabe', 'Ne bouge plus. Ce pas-là, je l’ai déjà rangé. Courrier, sac plein, talon qui traîne. En face, il n’y a personne.', { mood: 'doute' }],
    ['hero', 'On ne se connaît pas.', { mood: 'peine' }],
    ['shirabe', 'Une chaise qu’on traîne.', { mood: 'colère' }],
    ['hero', 'C’est la fatigue.'],
    ['shirabe', 'Une deuxième chaise.', { mood: 'ruse' }],
    ['shirabe', 'Tu mens pour que je dorme tranquille. Je connais bien, c’est mon mensonge. Je l’ai fait à Kanbei tous les matins, pendant dix ans.', { mood: 'peine' }],
    ['shirabe', 'Redis-le. Pas pour les mots. Pour la voix.', { mood: 'peur', shot: 'close' }],
    ['hero', 'On ne se connaît pas.', { mood: 'peine' }],
    ['shirabe', 'Voilà. Je l’avais sur le bout de l’oreille. Assieds-toi, et ne dis plus rien. Tu te tais très juste.', { mood: 'joie' }],
  ],

  monpei: [
    ['monpei', 'Vous étiez à ma pièce, hier. Ne dites rien. Vous n’avez pas pleuré.', { mood: 'colère' }],
    ['hero', 'C’était drôle.', { mood: 'joie' }],
    ['monpei', 'Répétez.', { mood: 'peur' }],
    ['hero', 'Le canard perd son chapeau. C’est drôle.'],
    ['monpei', 'Saluez, pour voir. Oui, vous. On ne salue pas comme ça ! Large comme une porte ! C’est mon salut ! Où est-ce que vous avez pris mon salut ?', { if: si('suna.theatre.salut', 'large'), mood: 'doute' }],
    ['monpei', 'Saluez, pour voir. Oui, vous. Le pouce ! Il y a eu un pouce comme celui-là, sur ma scène, un soir. On aurait entendu tomber un cil.', { if: si('suna.theatre.salut', 'pouce'), mood: 'doute' }],
    ['monpei', 'Sur mon programme, entre le boulanger et l’infirmier, il y a une ligne vide. L’imprimeur jure que je l’ai payée. On ne paie pas du vide, au prix du plomb !', { if: { done: 'suna.theatre' }, mood: 'peine', shot: 'close' }],
    ['monpei', 'Je garde un fauteuil au fond. Il n’est pas cassé, il n’est pas vendu. J’ai mis un carton dessus : « Rit au bon endroit. » Je ne sais plus pour qui.', { if: pas({ done: 'suna.theatre' }), mood: 'peine', shot: 'close' }],
    ['hero', 'Je le prends.', { mood: 'peine' }],
    ['monpei', 'C’est douze ryôs ! Non. Entrez. Et si vous pleurez, je vous fais payer double.', { mood: 'joie' }],
  ],

  fusa: [
    ['fusa', 'Ne regardez pas en face.', { mood: 'colère' }],
    ['hero', 'C’est à quatre pas.'],
    ['fusa', 'Quatre. Je disais vingt minutes. Quelqu’un les a comptés devant moi, un jour, et je n’ai plus jamais pu dire vingt.', { mood: 'peine', shot: 'close' }],
    ['kichi', 'Elle pose la question à toute la rue ! Elle l’a posée à une chèvre !', { mood: 'joie' }],
    ['fusa', 'En face exagère. C’était un âne.', { mood: 'ruse' }],
    ['fusa', 'Le dessin aux trois croix a été recollé bord à bord. Je n’ai pas touché la colle. En face jure que non plus. Pour une fois, je la crois.', { if: si('suna.tapis.mot', 'bord'), mood: 'doute' }],
    ['fusa', '« Vous vous parlez. » Voilà ce qu’on nous a dit. Trois mots, sans facture. Je n’ai jamais retrouvé à qui les payer.', { if: si('suna.tapis.mot', 'rue'), mood: 'doute' }],
    ['hero', 'Un tapis rouge. C’est pour ma tante.', { mood: 'ruse' }],
    ['fusa', 'Vous n’avez pas de tante. C’est moi qui dis ça aux gens.', { mood: 'peur' }],
    ['fusa', 'Prenez-le. Il se trouve que votre tante est quelqu’un de très bien.', { mood: 'joie' }],
  ],

  kichi: [
    ['kichi', 'Touche-moi ce tapis ! Non, pas là.', { mood: 'joie' }],
    ['hero', 'Là, c’est l’aération.', { mood: 'joie' }],
    ['kichi', 'Eh ! Mon boniment !', { mood: 'colère' }],
    ['kichi', 'C’est l’autre côté de la rue qui t’envoie.', { mood: 'ruse' }],
    ['hero', 'Non. Un trou, ça ne coûte rien. Ça, c’est douze ryôs.'],
    ['kichi', 'Je n’ai jamais vendu ce tapis-là. À personne. Je l’ai pourtant dit à quelqu’un, tout ça, dans cet ordre. J’ai encore la bouche qui sourit.', { mood: 'doute', shot: 'close' }],
    ['kichi', 'Ton nom ?'],
    ['hero', '{nom}.'],
    ['kichi', 'Connais pas. Bon. Je te le couds autour du trou.', { mood: 'peine' }],
    ['hero', 'C’est combien ?'],
    ['kichi', 'Le trou, douze. Le nom, c’est cadeau. Il faut bien que ça tienne à quelque chose.', { mood: 'joie' }],
  ],

  okume: [
    ['okume', 'Bonjour. Bonjour qui ?', { mood: 'ruse' }],
    ['hero', 'Bonjour, Okume.'],
    ['okume', 'Avec la virgule. Les inconnus ne la mettent jamais.', { mood: 'doute' }],
    ['okume', 'J’ai fait l’appel, ce matin. J’ai tous mes trous, maintenant, et je sais de qui ils sont. Et tout au bout, après Yohei, j’ai repris mon souffle. Il n’y a rien, après Yohei.', { mood: 'peine', shot: 'close' }],
    ['hero', 'C’est l’âge qui veut ça.', { mood: 'peine' }],
    ['okume', '« Ça » n’a jamais rien voulu !', { mood: 'colère' }],
    ['okume', 'Tu le savais. Tu l’as dite exprès, celle-là, avec la faute dedans. Conjugue-moi « revenir ».', { mood: 'doute' }],
    ['hero', 'Je reviens. Tu reviens.', { mood: 'peine' }],
    ['okume', 'Cela suffit. La première personne me suffit. Assieds-toi.', { mood: 'joie', shot: 'close' }],
  ],

  hokusen: [
    ['hokusen', 'Des pas de courrier. Donne ta main. Hm.', { mood: 'doute' }],
    ['hero', 'Il dit quoi, votre pouce ?'],
    ['hokusen', 'Il te connaît. Moi, non. À mon âge, c’est vexant d’être le dernier prévenu.', { mood: 'ruse' }],
    ['hokusen', 'Là, sous l’index. C’est la brûlure du premier jour. Toute la rue l’a. On la prend quand on attrape la canne par le mauvais bout.'],
    ['hero', 'On m’avait dit : l’autre bout. J’ai compris trop tard.', { mood: 'joie' }],
    ['hokusen', 'Elle vient de mon four. Il brûle en croissant, le trois. Donc tu as travaillé ici, dans mon dos, et personne ne m’en parle.', { mood: 'doute' }],
    ['hokusen', 'On peut retirer quelqu’un d’une tête. Pas une brûlure d’une main. Le verre est moins poli que les cloches.', { mood: 'peine', shot: 'close' }],
    ['hokusen', 'Neri ! Troisième tabouret ! Enlève-moi le cactus !', { mood: 'joie' }],
  ],

  rino: [
    ['rino', 'Assieds-toi. Tu portes à droite, toi.'],
    ['hero', 'Toujours.'],
    ['rino', 'J’ai un pot de pommade pour épaule droite. Il est aux trois quarts vide. Je porte à gauche. Explique-moi ça.', { mood: 'doute' }],
    ['rino', 'Et à mon sac, il y a un bout de ficelle avec un double nœud. Je trouve ça ridicule, les doubles nœuds. Je n’arrive pas à le défaire. Je n’essaie pas beaucoup.', { if: si('suna.route.fil', 'ficelle'), mood: 'doute' }],
    ['rino', 'Le pire, c’est le soir. J’attends qu’on me pose une question. Une. Je prépare même des réponses. Alors vas-y, pose-la, qu’on en finisse.', { mood: 'colère' }],
    ['hero', 'Tu bois quoi, le matin ?', { mood: 'peine' }],
    ['rino', 'Du thé.'],
    ['rino', 'Je déteste le thé.', { mood: 'peur', shot: 'close' }],
    ['rino', 'Repasse demain. Une par soir. Je préparerai mieux mes réponses.', { mood: 'peine' }],
  ],
}

export const talks = Object.fromEntries(Object.entries(scenes).map(([who, scene]) =>
  ['suna.oubli.' + who, { who, start: 'a', nodes: Array.isArray(scene) ? { a: { say: scene } } : scene }]))
