// Sur la route avec Rinô, avant et après la ville de pierre. Une seule fois chacune, au feu ou sur le pont d'un bateau :
// ne rien dire qui trahisse l'un ou l'autre, ni la prochaine étape.
const ouvert = { is: ['iwa.choix', 'ouvrir'] }
const grave = { is: ['iwa.choix', 'graver'] }
// Une fois l'histoire finie, ces conversations-là n'ont plus lieu d'être.
const vivante = { not: 'coeur.fin' }

export const talks = {
  // La montagne, vue d'en bas. La dame à la laine revient dans « trousse » et dans « minute ».
  'iwa.route.laine': { who: 'rino-iwa', road: true, if: { all: [{ flag: 'feuille.routes' }, { not: { done: 'iwa.arrivee' } }, { not: { active: 'iwa.arrivee' } }, vivante] }, start: 'a', nodes: {
    a: {
      say: [
        ['rino', 'J’ai demandé à trois personnes comment on monte à la ville de pierre. « En buvant beaucoup. » « Surtout sans boire. » « À dos de mule. »'],
        ['hero', 'La troisième a l’air raisonnable.'],
        ['rino', 'La troisième vend des mules.', { mood: 'ruse' }],
        ['rino', 'Il y en a eu une quatrième. Une dame de là-haut, avec un étal de laine. Au milieu de son conseil, elle s’est assise par terre.', { mood: 'doute' }],
        ['hero', 'Un malaise ?'],
        ['rino', 'J’ai pris son pouls. Parfait. Elle a regardé devant elle, puis elle s’est relevée et elle m’a rendu la monnaie.'],
        ['rino', 'Je lui ai demandé pourquoi elle avait fait ça. Elle m’a demandé : « fait quoi ? »', { mood: 'peur', shot: 'close' }],
      ],
      pick: [
        { text: 'Il était quelle heure ?', to: 'heure' },
        { text: 'Et son conseil, c’était quoi, à la fin ?', to: 'phrase' },
      ],
    },
    heure: {
      say: [
        ['rino', 'Pas tout à fait midi. Tu demandes ça comme un médecin.'],
        ['hero', 'Comme un courrier. On nous dit toujours où. Jamais quand.'],
        ['rino', 'Moins vingt, alors. J’avais faim depuis vingt minutes, et je suis très régulière.', { mood: 'doute' }],
      ],
      to: 'fin', do: [{ set: ['iwa.laine', 'heure'] }, { bond: ['rino', 1] }],
    },
    phrase: {
      say: [
        ['rino', '« Et surtout, là-haut, ne… » Elle n’a jamais repris.'],
        ['hero', 'Ne quoi ?'],
        ['rino', 'Depuis, je ne fais plus rien de tout. Par prudence.', { mood: 'ruse' }],
      ],
      to: 'fin', do: { set: ['iwa.laine', 'phrase'] },
    },
    fin: {
      say: [
        ['rino', 'Je lui ai acheté une pelote. Rouge. Je ne sais pas tricoter.'],
        ['hero', 'Alors pourquoi ?'],
        ['rino', 'Je n’allais pas la laisser là avec sa monnaie.', { mood: 'peine' }],
      ],
    },
  } },

  // Marcher à deux quand on n'a pas le même pas. La gauche est la place de Nao.
  'iwa.route.pas': { who: 'rino-iwa', road: true, if: { all: [{ flag: 'feuille.routes' }, { not: 'cloche.kiri' }, vivante] }, start: 'a', nodes: {
    a: {
      say: [
        ['rino', 'Tu marches trop vite. Tu marches comme une facture.', { mood: 'colère' }],
        ['hero', 'Et toi, tu t’arrêtes tous les vingt pas.'],
        ['rino', 'Je regarde les plantes.'],
        ['hero', 'Sur du gravier ?'],
        ['rino', 'Il y a des lichens.', { mood: 'peur' }],
        ['hero', 'Talon droit. Enlève ta botte.'],
        ['rino', 'Je soigne les autres. C’est une organisation, ne la dérange pas.', { mood: 'colère' }],
        ['hero', 'Tu le sauras dans une minute, quand tu auras fini d’avoir raison.'],
        ['rino', 'C’est à moi, cette phrase.', { mood: 'doute' }],
      ],
      pick: [
        { text: '[Prendre son pied et l’aiguille]', to: 'soigner' },
        { text: '[Lui tendre l’aiguille et regarder ailleurs]', to: 'ailleurs' },
      ],
    },
    soigner: {
      say: [
        ['rino', 'Par le côté. Moins profond. Mais qui t’a appris à tenir une aiguille, un forgeron ?', { mood: 'colère' }],
        ['hero', 'Toi.'],
        ['rino', 'C’est très bien tenu.', { mood: 'joie' }],
      ],
      to: 'fin', do: [{ set: ['iwa.pas', 'aiguille'] }, { bond: ['rino', 1] }],
    },
    ailleurs: {
      say: [
        ['rino', 'Tu as regardé deux fois.'],
        ['hero', 'Tu as dit « aïe » trois fois.'],
        ['rino', 'C’est un mot technique.', { mood: 'ruse' }],
      ],
      to: 'fin', do: { set: ['iwa.pas', 'ailleurs'] },
    },
    fin: {
      say: [
        ['rino', 'Je peux dire une chose, tant que j’ai un pied nu ? Tu me mets toujours à ta droite. On est deux et on prend la largeur de trois. Moi, je finis dans le fossé.', { mood: 'doute' }],
        ['hero', 'Il marchait à gauche.', { mood: 'peine', shot: 'close' }],
        ['rino', 'Je sais. Laisse-lui sa place. Mais fais-la moins large, il n’est pas si gros.', { mood: 'peine' }],
        ['hero', 'Il prend beaucoup de place, tu verras.'],
        ['rino', 'En attendant, ralentis. Vise la carte postale.', { mood: 'joie' }],
      ],
    },
  } },

  // Le silence : elle s'exerce à entendre comme Dôgo.
  'iwa.route.coton': { who: 'rino-iwa', road: true, if: { all: [{ done: 'iwa.dogo' }, vivante] }, start: 'a', nodes: {
    a: {
      say: [
        ['hero', 'Qu’est-ce que tu as dans les oreilles ?'],
        ['rino', 'Non merci, j’ai déjà mangé.', { mood: 'joie' }],
        ['hero', 'Du coton, Rinô.'],
        ['rino', 'Du coton ! Je m’exerce. Dôgo lit les gens toute la journée, je veux savoir où ça fait mal. C’est au front.'],
        ['rino', 'Et articule. Tu parles dans ton col. Tu as toujours parlé dans ton col ?', { mood: 'colère' }],
        ['rino', 'Le pire, c’est le dos. On pourrait être dix derrière moi. Tiens, je me tourne, dis n’importe quoi. Je veux voir si je le sens.', { mood: 'peur' }],
      ],
      pick: [
        { text: 'Je n’entends plus la voix de Nao. Je sais ce qu’il disait. Plus comment.', if: { not: 'cloche.kiri' }, to: 'nao' },
        { text: 'Ta soupe a un goût de pansement.', to: 'soupe' },
        { text: '[Ne rien dire du tout]', to: 'rien' },
      ],
    },
    nao: {
      say: [
        ['rino', 'Tu as parlé ? J’ai cru voir ton ombre bouger.'],
        ['hero', 'Rien d’important.'],
        ['rino', 'Du nez, ou de la gorge ?', { shot: 'close' }],
        ['hero', 'Quoi ?'],
        ['rino', 'Sa voix. Le coton de gauche ne tient pas. J’allais te prévenir.', { mood: 'peine' }],
        ['hero', 'Du nez. Surtout quand il ment.', { mood: 'doute' }],
        ['rino', 'Eh bien voilà. Il te reste le nez.', { mood: 'joie' }],
      ],
      to: 'fin', do: [{ set: ['iwa.coton', 'nao'] }, { bond: ['rino', 2] }],
    },
    soupe: {
      say: [
        ['rino', 'C’est le thym. Je le range avec les bandes.'],
        ['hero', 'Tu entends !'],
        ['rino', 'Le coton de gauche ne tient pas. Et tu en as repris deux fois.', { mood: 'ruse' }],
      ],
      to: 'fin', do: { set: ['iwa.coton', 'soupe'] },
    },
    rien: {
      say: [
        ['rino', 'Alors ? Tu as dit quoi ?'],
        ['rino', 'Tu es là ?', { mood: 'peur', shot: 'close' }],
        ['hero', 'Je suis là. Je n’ai rien dit, c’est tout.'],
        ['rino', 'Ne refais jamais ça. J’ai eu le temps de t’enterrer.', { mood: 'colère' }],
      ],
      to: 'fin', do: { set: ['iwa.coton', 'rien'] },
    },
    fin: {
      say: [
        ['rino', 'Une heure, et j’ai envie de mordre quelqu’un. Lui, il fait des blagues.', { mood: 'épuisé' }],
        ['rino', 'Passe-moi le sel. En articulant.'],
      ],
    },
  } },

  // La trousse, après les lettres de la mine.
  'iwa.route.trousse': { who: 'rino-iwa', road: true, if: { all: [{ flag: 'cloche.iwa' }, vivante] }, start: 'a', nodes: {
    a: {
      say: [
        ['rino', 'Je refais la trousse. Vide tes poches, je prends ce qui sert.'],
        ['hero', 'Un noyau, une ficelle, et un des cailloux que Mitsu t’a vendus. Il était dans ma botte.'],
        ['rino', 'La ficelle.'],
        ['hero', 'Et ça, c’est quoi ? On dirait qu’un chien l’a mangé.'],
        ['rino', 'On mord dedans quand je recouds. Là, c’est Takeru. Là, une mule. La mule a fait moins de bruit.', { mood: 'joie' }],
        ['hero', 'Le crayon, il est nouveau.'],
        ['rino', 'Deux crayons. Et vingt feuilles, dans une boîte qui ferme.'],
        ['hero', 'Pour tes ordonnances ?'],
        ['rino', 'Tu as regardé leurs lettres ? Toutes du même gris. Trente-huit personnes, un seul crayon. Quelqu’un a dû passer en dernier, avec le bout qui reste.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: 'Range ça. On n’en aura pas besoin.', to: 'range' },
        { text: '[Prendre une feuille et écrire une ligne]', to: 'ligne' },
      ],
    },
    range: {
      say: [
        ['rino', 'C’est ce que tu as dit des bandes. Compte ce qu’il en reste.', { mood: 'colère' }],
        ['hero', 'Trois.'],
        ['rino', 'Deux. La troisième, c’est mon mouchoir. Le crayon va au fond, sous le savon. Tu ne le verras pas.', { mood: 'doute' }],
      ],
      to: 'fin', do: { set: ['iwa.trousse', 'range'] },
    },
    ligne: {
      say: [
        ['rino', 'Je ne lis pas. Je ne te demande rien. Tu fais ça tout de suite, comme ça, sans prévenir ?', { mood: 'peur' }],
        ['hero', 'C’est pour Kaede. « Rien n’est arrivé. »'],
        ['rino', 'Ah.', { mood: 'joie' }],
        ['rino', 'Elle va le faire tamponner. Mets la date. Et la prochaine fois que tu écris une dernière lettre, préviens que ce n’en est pas une.', { mood: 'colère' }],
      ],
      to: 'fin', do: [{ set: ['iwa.trousse', 'ligne'] }, { bond: ['rino', 1] }],
    },
    fin: {
      say: [
        ['rino', 'La pelote rouge, je la garde aussi. J’ai appris une maille. Une seule.', { if: { flag: 'iwa.laine' } }],
        ['hero', 'Ça sert à bander quoi, une maille ?', { if: { flag: 'iwa.laine' } }],
        ['rino', 'Un doigt. Petit.', { if: { flag: 'iwa.laine' }, mood: 'joie' }],
        ['rino', 'Et le noyau, rends-le-moi. On ne sait jamais où on va s’arrêter.', { if: { not: 'iwa.laine' } }],
      ],
    },
  } },

  // Ce que Dôgo a dit de la clochette. Il avait lu « Bassine » sur les lèvres d'un enfant qui grelottait.
  'iwa.route.pomme': { who: 'rino-iwa', road: true, if: { all: [{ flag: 'cloche.iwa' }, vivante] }, start: 'a', nodes: {
    a: {
      say: [
        ['rino', 'Tu fixes cette pomme depuis le coucher du soleil. Elle n’avouera pas.', { mood: 'ruse' }],
        ['hero', 'Dôgo m’en a donné une, il y a dix ans. Sur la route, sous la pluie. Il a lu mon nom de travers.'],
        ['rino', 'Il a lu quoi ?'],
        ['hero', 'Bassine.', { mood: 'épuisé' }],
        ['rino', 'Bassine.', { mood: 'joie' }],
        ['hero', 'Non.'],
        ['rino', 'Je n’ai rien dit. Je pense à toutes les fois où ça m’aurait servi.', { mood: 'ruse' }],
      ],
      pick: [
        { text: 'Il aurait pu me garder.', to: 'garder' },
        { text: 'Il y en a peut-être eu d’autres, sur cette route.', to: 'autres' },
      ],
    },
    garder: {
      say: [
        ['rino', 'Il aurait pu. Tu taillerais des marches. Et le jour où j’ai recousu Takeru, personne ne lui aurait tenu les pieds.', { mood: 'doute' }],
        ['hero', 'Quelqu’un d’autre les aurait tenus.'],
        ['rino', 'Quelqu’un d’autre serait tombé dans les pommes. Tu avais la couleur du bouillon, mais tu tenais.', { mood: 'joie', shot: 'close' }],
      ],
      to: 'fin', do: { bond: ['rino', 1] },
    },
    autres: {
      say: [
        ['rino', '« Pardon, monsieur, il y a dix ans, auriez-vous vu passer une bassine ? » On va nous enfermer.', { mood: 'ruse' }],
        ['hero', 'Tu avais dit que tu n’avais rien dit.'],
        ['rino', 'Je n’ai rien dit. J’ai demandé.', { mood: 'joie' }],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['rino', 'Allez, croque. On vérifie si c’est le même bruit.'],
        ['hero', 'Non. Celle-là était plus grosse que ma tête.'],
        ['rino', 'Tu avais six ans. Tout était plus gros que ta tête. Croque quand même, elle va s’abîmer.', { mood: 'peine' }],
      ],
    },
  } },

  // Onze heures quarante, loin de la place.
  'iwa.route.minute': { who: 'rino-iwa', road: true, if: { all: [{ done: 'iwa.montagne' }, vivante] }, start: 'a', nodes: {
    a: {
      say: [
        ['rino', 'Tu faisais quoi, par terre, avant midi ?'],
        ['hero', 'J’avais un caillou dans ma sandale. Et toi ?'],
        ['rino', 'Un lacet.'],
        ['hero', 'Tu as des boucles.', { mood: 'ruse' }],
        ['rino', 'On n’est pas de là-bas. On n’y a même pas passé un mois. Et à moins vingt, mes jambes se plient toutes seules.', { mood: 'colère' }],
        ['hero', 'Le premier jour, j’avais compté. Soixante-quatre secondes.', { if: { is: ['iwa.minute', 'debout'] } }],
        ['rino', 'Aujourd’hui, j’ai compté aussi. J’ai perdu le fil à trente.', { if: { is: ['iwa.minute', 'debout'] }, mood: 'peine' }],
        ['rino', 'Et le monsieur au poulet. Il demande si ça va, je dis « une minute », et il s’assoit avec nous.', { mood: 'doute' }],
        ['rino', 'J’ai revu les brancards. Ils prenaient toute la place, d’un mur à l’autre.', { if: ouvert, mood: 'peine' }],
        ['rino', 'J’ai revu la dame du neuvième rang. Elle crachait, et après elle cherchait son mouchoir. Je lui ai donné une bande.', { if: grave, mood: 'peine' }],
      ],
      pick: [
        { text: 'Moi, j’ai pensé à Nao. Pas à eux.', if: { not: 'cloche.kiri' }, to: 'nao' },
        { text: 'Demain, on reste debout.', to: 'debout' },
        { text: 'Le monsieur, il pensait à qui, tu crois ?', to: 'poulet' },
      ],
    },
    nao: {
      say: [
        ['rino', 'Et moi à l’assiette de ma mère. On s’assoit sur les morts des autres, tu te rends compte ?', { mood: 'peur', shot: 'close' }],
        ['hero', 'Gôra a dit qu’il restait de la place.'],
        ['rino', 'Elle n’a jamais dit ça.', { mood: 'doute' }],
        ['hero', 'Non. Mais elle s’est poussée.'],
      ],
      to: 'fin', do: { bond: ['rino', 1] },
    },
    debout: {
      say: [
        ['rino', 'D’accord. Je parie que tu plies avant moi.'],
        ['hero', 'Tu paries quoi ?'],
        ['rino', 'La dernière boulette. Je prévois de perdre, alors j’en ferai deux.', { mood: 'ruse' }],
      ],
      to: 'fin',
    },
    poulet: {
      say: [
        ['rino', 'Au poulet, d’abord. Et puis à un moment, il ne tenait plus le poulet. Il le serrait.', { mood: 'peine', shot: 'close' }],
        ['hero', 'Tu lui as parlé ?'],
        ['rino', 'Il m’a donné deux œufs en partant. Je les ai gardés pour demain matin. Un chacun.'],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['rino', 'Moins vingt, c’était l’heure de la dame à la laine. Elle le fait toute seule, à côté de son étal, et personne ne lui a dit. On repassera par là-bas.', { if: { is: ['iwa.laine', 'heure'] }, mood: 'peine' }],
        ['rino', 'La dame à la laine. « Et surtout, là-haut, ne… » Je crois que c’était « ne restez pas debout ». On repassera lui finir sa phrase.', { if: { is: ['iwa.laine', 'phrase'] }, mood: 'peine' }],
        ['rino', 'Il parlait du nez, le monsieur au poulet. Tu l’as fait répéter deux fois. Je n’ai rien demandé, tu remarqueras.', { if: { all: [{ is: ['iwa.coton', 'nao'] }, { not: 'cloche.kiri' }] }, mood: 'peine' }],
        ['rino', 'Kaede a répondu à ta ligne. « Rien n’est arrivé : bien reçu. Continuez. » Il y a trois tampons.', { if: { is: ['iwa.trousse', 'ligne'] }, mood: 'joie' }],
        ['rino', 'Si Kaede nous voit faire ça au milieu de sa cour, elle va nous recompter trois fois.', { if: { not: 'iwa.laine' }, mood: 'ruse' }],
      ],
    },
  } },
}
