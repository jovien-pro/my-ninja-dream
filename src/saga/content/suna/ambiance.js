// Ce que les gens de la ville de verre disent entre deux étapes.
// Une cloche muette ne rend rien : tant que « suna.eau » n'est pas finie, chaque « apres » reste au nœud d'attente.
// Après la fin « porter », c'est oubli.js qui parle.
const fini = { done: 'suna.eau' }
const foule = { is: ['suna.choix', 'foule'] }
const familles = { is: ['suna.choix', 'familles'] }
const siege = { rank: 3 }
const chef = { all: [{ rank: 2 }, { not: siege }] }
const chamelle = { flag: 'suna.gonza.chamelle' }
const tapis = { done: 'suna.tapis' }
const port = { flag: 'cloche.kiri' }
const piment = { done: 'suna.piment' }
const unefois = (fait) => ({ all: [{ flag: fait }, { not: fait + '.dit' }] })

export const talks = {
  'suna.neri.avant': { who: 'neri', start: [{ if: { done: 'suna.arrivee' }, to: 'tri' }, 'vase'], nodes: {
    vase: {
      say: [
        ['neri', 'Pas un pas de plus. Il refroidit, il boude, et au moindre courant d’air il se fend.'],
        ['hero', 'Qui ça ?'],
        ['neri', 'Le vase. Ce crapaud.', { mood: 'colère' }],
      ],
      pick: [
        { text: '[Retenir ta respiration]', to: 'souffle' },
        { text: 'Il est joli, pourtant.', to: 'joli' },
      ],
    },
    souffle: { say: [['neri', 'Voilà. Encore. Encore un peu.', { mood: 'peur' }], ['neri', 'Il s’est fendu. Tu peux respirer. C’est pas toi, c’est lui.', { mood: 'épuisé' }]] },
    joli: { say: [['neri', 'Plus bas. S’il t’entend, il progressera jamais.', { mood: 'ruse' }]] },
    tri: {
      say: [
        ['neri', 'Cent quatre-vingt-dix perles depuis ce matin. Dans ma cruche, dans mon lit. J’en ai mâché une.', { mood: 'colère' }],
        ['hero', 'Et tu les gardes.'],
        ['neri', 'Je les trie. Par taille. J’aime détester les choses dans l’ordre.'],
      ],
      pick: [
        { text: '[Ajouter la tienne au tas]', to: 'tas' },
        { text: 'Tu pourrais les vendre.', to: 'vendre' },
      ],
    },
    tas: { say: [['neri', 'Troisième bol. Non, quatrième. Elle a pris le sable quand elle était molle, cette andouille. Qui irait souffler du verre dans du sable ?', { mood: 'doute' }], ['neri', 'Passe-moi la pince. La longue.']] },
    vendre: { say: [['neri', 'Tobio en a vendu douze. J’en ai racheté neuf aux clients. C’est ma plus grosse dépense du mois.', { mood: 'épuisé' }]] },
  } },
  'suna.neri.galerie': { who: 'neri', start: 'a', nodes: {
    a: {
      say: [
        ['neri', 'Tiens-moi ça. Plus haut. Tu trembles, ou c’est moi ?'],
        ['hero', 'Tu as dormi ?'],
        ['neri', 'Deux cuissons.', { mood: 'épuisé' }],
        ['neri', 'Tu voulais que je me calme. Je me calme. J’ai cassé quatre carafes en me calmant.', { if: { is: ['suna.colere', 'calmer'] }, mood: 'colère' }],
        ['neri', 'Toi, tu m’as pas retenue. Hokusen m’a dit que t’aurais dû. Moi, je sais toujours pas.', { if: { is: ['suna.colere', 'laisser'] }, mood: 'doute' }],
        ['hero', 'Pose la canne une minute.'],
        ['neri', 'J’avais sept ans. À sept ans, on retient des choses. Moi, j’ai retenu un chien jaune. Il était même pas à nous.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: 'Il s’appelait comment ?', to: 'chien' },
        { text: '[Ne plus bouger]', to: 'tenir' },
      ],
    },
    chien: { say: [['neri', 'Nouille.', { mood: 'peine' }], ['neri', 'Dix ans que je garde une place à Nouille. La pince, s’il te plaît. Celle qui ferme mal.']] },
    tenir: { say: [['neri', 'Voilà. Reste comme ça une cuisson. Et pas un mot aimable, j’ai du verre chaud dans les mains.', { mood: 'épuisé' }]] },
  } },
  'suna.neri.apres': { who: 'neri', start: 'a', nodes: {
    a: {
      say: [
        ['neri', 'Vingt-trois noms, au propre. J’ai fait une tache sur Genta. Kanbei trouve ça ressemblant.', { mood: 'joie' }],
        ['hero', 'Tu les apprends par cœur ?'],
        ['neri', 'Je bute au quatorzième. C’est un monsieur qui me montait sur ses épaules pour que je touche le haut de la porte.', { mood: 'peine' }],
      ],
      pick: [
        { text: 'Reprends au treizième.', to: 'huit' },
        { text: 'Ça peut attendre demain.', to: 'demain' },
      ],
    },
    huit: { say: [['neri', 'Treizième. Quatorzième. Il sentait la laine mouillée, et il se cognait à chaque fois.', { mood: 'peine', shot: 'close' }], ['neri', 'Et celle-là, qui l’a rangée la pointe en l’air ? Donne-moi un chiffon.']] },
    demain: { say: [['neri', 'Dix ans qu’on me remet ça à demain. Pousse-toi, tu me fais de l’ombre sur Matabei.', { mood: 'colère' }]] },
  } },
  'suna.neri.reste': { who: 'neri', start: 'a', nodes: {
    a: {
      say: [
        ['neri', 'Il paraît que tu fais ça dans toutes les villes. Tu as mangé, au moins ?', { if: { bells: 2 } }],
        ['neri', 'On m’a rapporté un gobelet jaune. Il est affreux. Il est à moi. Personne y touche.', { if: { flag: 'suna.gobelet' }, mood: 'joie' }],
        ['neri', 'Tout le monde vient me raconter ma mère. Elle chantait faux, elle payait en retard, elle a volé un compas à Hokusen. Je note.', { mood: 'joie' }],
        ['hero', 'Et ça donne quoi ?'],
        ['neri', 'Une dame épouvantable.', { mood: 'joie' }],
      ],
      pick: [
        { text: 'Et toi, tu as retrouvé quoi ?', to: 'genoux' },
        { text: 'Kanbei vient te voir ?', to: 'kanbei' },
      ],
    },
    genoux: { say: [['neri', 'Ses genoux. J’arrivais là.', { mood: 'peine', shot: 'close' }], ['neri', 'Regarde-moi cette pince. Qui range une pince comme ça ? Moi. C’est moi.']] },
    kanbei: { say: [['neri', 'Le soir. On se dit rien. Il tient la canne, je souffle. Une fois, il a voulu souffler. On a fait une patate. Il l’a emportée.', { mood: 'joie' }]] },
  } },

  'suna.tobio.avant': { who: 'tobio', start: [{ if: unefois('suna.caillou'), to: 'caillou' }, { if: { done: 'suna.menteurs' }, to: 'champion' }, 'toit'], nodes: {
    toit: {
      say: [
        ['tobio', 'Toit surveillé. Quatorze archers. Lève pas la tête, ils sont susceptibles.', { mood: 'ruse' }],
        ['hero', 'Je n’en vois aucun.'],
        ['tobio', 'C’est dire s’ils sont bons.'],
      ],
      pick: [
        { text: '[Saluer les archers]', to: 'salut' },
        { text: 'Et ils gardent quoi ?', to: 'vue' },
      ],
    },
    salut: { say: [['tobio', 'Le troisième t’a répondu ! Il avait répondu à personne depuis quatre ans et deux mois.', { mood: 'joie' }]] },
    vue: { say: [['tobio', 'La vue. Tu viens de t’en servir. Trois ryôs.', { mood: 'ruse' }]] },
    caillou: {
      say: [
        ['tobio', 'Mes ballots ont bougé. De quatre centimètres. C’est toi ?', { mood: 'peur' }],
        ['hero', 'Le petit est toujours dans son chiffon.'],
        ['tobio', 'Je m’en fiche. C’est un caillou. Il était dans mon berceau, il vaut rien.', { mood: 'peine' }],
        ['tobio', 'Neuf mille.'],
      ],
      do: { set: 'suna.caillou.dit' },
    },
    champion: {
      say: [
        ['tobio', 'Depuis que j’ai gagné, les gens rient avant que je parle. Ça me gâche le métier.', { mood: 'épuisé' }],
        ['tobio', 'Et toi, aux stands, tu m’as ridiculisé devant six mille personnes.', { if: { is: ['epreuve.suna.menteurs', 3] }, mood: 'colère' }],
        ['tobio', 'Et toi, aux anneaux, tu as eu le marchand. En plein front. J’en parle encore à des gens.', { if: { is: ['epreuve.suna.menteurs', 1] }, mood: 'joie' }],
        ['hero', 'Ils te redemandent lequel ?'],
        ['tobio', 'Le puits. « Ma mère creusait l’eau. » Je le fais plus. Il me donne mal au ventre.', { mood: 'doute', shot: 'close' }],
      ],
      pick: [
        { text: 'Alors donne-moi un mensonge neuf.', to: 'neuf' },
        { text: '[Ne pas rire]', to: 'serieux' },
      ],
    },
    neuf: { say: [['tobio', 'Demain, je dis la vérité toute la journée.', { mood: 'ruse' }]] },
    serieux: { say: [['tobio', 'Ah, toi, tu ris pas. Descends de mon toit. Enfin, pas tout de suite.', { mood: 'peine' }]] },
  } },
  'suna.tobio.apres': { who: 'tobio', start: [{ if: fini, to: 'a' }, 'vague'], nodes: {
    vague: {
      say: [
        ['tobio', 'J’ai chevauché la vague. Debout. Vingt-sept minutes.', { mood: 'ruse' }],
        ['hero', 'Je t’ai repêché par le col.'],
        ['tobio', 'Oui. C’est comme ça qu’on en descend.'],
      ],
    },
    a: {
      say: [
        ['tobio', 'Quand on a dit les noms, tout le monde a retrouvé des trucs. Moi, j’avais un an. J’ai attendu. Même pas une odeur.', { mood: 'peine' }],
        ['tobio', 'Du coup j’en fabrique. J’en suis à six mères. La quatrième dresse des pélicans.', { mood: 'ruse' }],
      ],
      pick: [
        { text: 'Laquelle tu préfères ?', to: 'neri' },
        { text: 'Et la septième ?', to: 'sept' },
        { text: 'Et le petit caillou, dans son chiffon ?', if: { flag: 'suna.caillou' }, to: 'caillou' },
      ],
    },
    caillou: {
      say: [
        ['tobio', 'J’ai demandé à Neri. C’est le premier truc que ma mère a remonté du puits. Elle l’a mis dans mon berceau. Elle disait que ça ferait un toit.', { mood: 'peine', shot: 'close' }],
        ['hero', 'Tu en demandais neuf mille.'],
        ['tobio', 'C’était donné.', { mood: 'joie' }],
      ],
    },
    neri: {
      say: [
        ['tobio', 'Celle de Neri. Elle vole pas, elle se bat pas, elle chante faux. Franchement, à côté des miennes, elle fait pitié.'],
        ['tobio', 'Mais c’est la seule où je suis dedans. J’y mange un tablier.', { mood: 'peine', shot: 'close' }],
      ],
    },
    sept: {
      if: { not: { done: 'suna.menteurs' } }, else: 'invitee',
      say: [
        ['tobio', 'La septième, je la garde. Elle rentre tard. Elle a mal aux pieds. Elle crie parce que j’ai pas mangé.'],
        ['hero', 'Et après ?'],
        ['tobio', 'Rien. Je mange.', { mood: 'peine', shot: 'close' }],
      ],
    },
    invitee: {
      say: [
        ['tobio', 'La septième, je l’ai sortie au concours. Depuis, Kichi l’invite à prendre le thé. Faut que je lui trouve des excuses.', { mood: 'ruse' }],
        ['hero', 'Elle fait quoi, à cette heure-ci ?'],
        ['tobio', 'Elle rentre. Elle a mal aux pieds.', { mood: 'peine', shot: 'close' }],
        ['tobio', 'Alors je peux pas rester, tu comprends. Je mets la table.', { mood: 'joie' }],
      ],
    },
  } },

  'suna.kanbei.avant': { who: 'kanbei', start: [{ if: { flag: 'suna.tasse' }, to: 'main' }, 'a'], nodes: {
    main: {
      say: [
        ['kanbei', 'Un instant. Je pose ma…'],
        ['hero', 'Votre quoi ?'],
        ['kanbei', 'L’habitude. J’en ai égaré une. Je refais le chemin chaque soir, au cas où elle rentrerait seule.', { mood: 'peine' }],
      ],
      pick: [
        { text: 'Vous ne vous asseyez jamais ?', to: 'assis' },
        { text: 'Vous avez de l’huile sur les doigts.', to: 'huile' },
      ],
    },
    a: {
      say: [
        ['kanbei', 'Un instant. Je pose ma tasse.'],
        ['kanbei', 'Voilà. Vous disiez ?'],
        ['hero', 'Bonjour.'],
        ['kanbei', 'Bonjour. Je l’avais posée pour une question. Je la reprends.', { mood: 'doute' }],
      ],
      pick: [
        { text: 'Vous ne vous asseyez jamais ?', to: 'assis' },
        { text: 'Vous avez de l’huile sur les doigts.', to: 'huile' },
      ],
    },
    assis: {
      say: [
        ['kanbei', 'Le soir.'],
        ['hero', 'Où ça ?'],
        ['kanbei', 'Il y a un muret qui garde la chaleur. Pardonnez-moi, je bavarde.', { mood: 'doute' }],
      ],
    },
    huile: {
      say: [
        ['kanbei', 'Une porte grinçait.'],
        ['hero', 'Laquelle ?'],
        ['kanbei', 'Aucune, à présent.', { mood: 'peur' }],
      ],
    },
  } },
  'suna.kanbei.sait': { who: 'kanbei', start: [{ if: { flag: 'cloche.suna' }, to: 'cire' }, { if: { done: 'suna.maree' }, to: 'veille' }, 'a'], nodes: {
    veille: {
      say: [
        ['kanbei', 'J’ai lavé les tasses. Je les laisse sécher en bas, ce soir.'],
        ['hero', 'Vous sonnez quand même ?'],
        ['kanbei', 'Demandez-moi autre chose. L’heure, par exemple. Je sais répondre.', { mood: 'peur' }],
        ['hero', 'Quelle heure est-il ?'],
        ['kanbei', 'Il est tard.', { mood: 'peine', shot: 'close' }],
      ],
    },
    a: {
      say: [
        ['kanbei', 'Mademoiselle est passée. Elle n’a pas frappé. Le carreau, si.', { if: { done: 'suna.galerie' }, mood: 'épuisé' }],
        ['kanbei', 'Vous êtes encore en ville.'],
        ['hero', 'J’ai raté six heures.'],
        ['kanbei', 'Il y en a demain aussi. Asseyez-vous, l’eau chauffe.', { mood: 'épuisé' }],
      ],
      pick: [
        { text: 'C’est lourd, vingt-trois tasses ?', to: 'poids' },
        { text: 'Et celle qui est à l’envers ?', to: 'envers' },
      ],
    },
    poids: { say: [['kanbei', 'Non. On fait deux voyages.', { mood: 'peine', shot: 'close' }]] },
    envers: {
      say: [
        ['kanbei', 'Elle sèche.'],
        ['hero', 'Depuis quand ?'],
        ['kanbei', 'Depuis la nuit où vous n’avez rien entendu.', { mood: 'peur', shot: 'close' }],
      ],
    },
    cire: {
      say: [
        ['kanbei', 'J’ai ôté la cire. Les charrettes, je m’y attendais. Personne ne m’avait parlé des pigeons.', { mood: 'épuisé' }],
        ['hero', 'Vous arrivez à dormir ?'],
        ['kanbei', 'Cette nuit, quelqu’un a ri, dans la rue. J’ai ouvert la fenêtre. Il était déjà passé.', { mood: 'peine' }],
      ],
    },
  } },
  'suna.kanbei.apres': { who: 'kanbei', start: 'a', nodes: {
    a: {
      say: [
        ['kanbei', 'Un instant. Je pose ma tasse.'],
        ['kanbei', 'Sawa m’a ôté les quatre points. Elle avait misé sur une semaine. Je me suis excusé d’avoir cicatrisé.', { if: foule, mood: 'peine' }],
        ['kanbei', 'Masae a posé une soupe devant ma porte. Par terre. Elle est repartie sans frapper. Le bol fumait.', { if: familles, mood: 'peine' }],
        ['hero', 'Vous sortez encore les vingt-trois, le soir ?'],
        ['kanbei', 'Oui. Des gens viennent, maintenant. Ils s’assoient sur le muret et ils parlent de leurs genoux.'],
        ['kanbei', 'Hier, il a manqué des tasses.', { mood: 'joie', shot: 'close' }],
      ],
      pick: [
        { text: 'Et celle de Seki ?', to: 'seki' },
        { text: '[En prendre une, toi aussi]', to: 'tasse' },
      ],
    },
    seki: {
      if: { not: port }, else: 'rentre',
      say: [
        ['kanbei', 'Je la lave et je la retourne. Il voudra savoir pourquoi la sienne contient moins que les autres. Il le demandait chaque soir.', { mood: 'peine' }],
        ['hero', 'Il voulait vous rapporter un beignet. C’est dans son carnet.', { if: { flag: 'suna.carnet' } }],
        ['kanbei', 'Avec du sucre ?', { if: { flag: 'suna.carnet' }, mood: 'doute' }],
        ['hero', 'Il n’a pas précisé.', { if: { flag: 'suna.carnet' } }],
        ['kanbei', 'Avec du sucre.', { if: { flag: 'suna.carnet' }, mood: 'peine', shot: 'close' }],
      ],
    },
    rentre: {
      say: [
        ['kanbei', 'Elle sert.', { mood: 'joie' }],
        ['kanbei', 'Elle contient deux gorgées de moins que les autres. Il me l’a démontré par écrit. C’est exact.'],
        ['hero', 'Il vous parle ?'],
        ['kanbei', 'De la pression. Hier, il m’a apporté un beignet. J’ai dit merci. Je l’ai rangé dans une boîte. J’ignore combien de temps cela se garde.', { mood: 'peine', shot: 'close' }],
      ],
    },
    tasse: {
      say: [
        ['kanbei', 'Attention. Il en manque un morceau, à gauche.'],
        ['hero', 'Je bois à droite.'],
        ['kanbei', 'Mayu avait ébréché la sienne exprès. Pour que personne ne la lui prenne. J’ai mis quatre ans à trouver la même.', { mood: 'peine' }],
      ],
    },
  } },

  // Le port est libre, l'apprenti est rentré : voir kiri/rues.js, « Le jeune homme du palier ».
  'suna.seki.retour': { who: 'seki', start: 'a', nodes: {
    a: {
      say: [
        ['seki', 'Quatre mètres douze.'],
        ['hero', 'Kanbei dit quatre mètres dix.'],
        ['seki', 'Il arrondit quand il dort mal. J’ai relu ses registres. Il a arrondi pendant dix ans.', { mood: 'doute' }],
        ['hero', 'Vous le lui avez dit ?'],
        ['seki', 'On a parlé de la pression. Il m’a tendu ma tasse, à l’endroit. Il a mis un moment à lâcher l’anse.', { mood: 'peine' }],
        ['seki', 'Le soir des cloches, je venais de lire le bon de livraison. J’avais ma question, au propre. Je l’ai emportée jusqu’au phare et je l’ai rapportée. Et je lui ai demandé où était la jauge.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: 'Vous lui en voulez ?', to: 'marge' },
        { text: 'Il paraît que vous ronflez.', to: 'ronfle' },
        { text: 'Il y avait un beignet, dans votre carnet.', if: { flag: 'suna.carnet' }, to: 'beignet' },
      ],
    },
    marge: {
      say: [
        ['seki', 'J’ai des semaines de colonnes vides. Je remplis les colonnes d’abord. Ça, je le mets dans la marge.'],
        ['hero', 'Elle est large, la marge ?'],
        ['seki', 'J’ai dû coller une feuille.', { mood: 'épuisé' }],
      ],
    },
    ronfle: {
      say: [
        ['seki', 'C’est inexact. Il y avait du vent.', { mood: 'colère' }],
        ['seki', 'Sur le palier du phare, une demoiselle comptait les marches. Entre deux étages, elle comptait mes ronflements. Quatorze à la minute.'],
        ['hero', 'Vous l’avez noté.'],
        ['seki', 'Au crayon.', { mood: 'joie' }],
      ],
    },
    beignet: {
      say: [
        ['seki', '« Lui rapporter un beignet demain. » Je l’ai relu en rentrant. J’ai couru jusqu’au souk. C’était fermé. Elle ferme le mardi. Je l’avais noté.', { mood: 'peine' }],
        ['hero', 'Et alors ?'],
        ['seki', 'Je les ai faits moi-même. Ils ont la dureté du quartz. Il a dit merci. Il n’a pas menti sur la dureté.', { mood: 'joie' }],
      ],
    },
  } },

  'suna.shigeto.avant': { who: 'shigeto', start: [
    { if: { all: [{ done: 'suna.maree' }, { is: ['suna.shigeto', 'bras'] }] }, to: 'ampoule' }, { if: { done: 'suna.maree' }, to: 'signature' }, 'a',
  ], nodes: {
    a: {
      say: [
        ['shigeto', 'Deux ryôs la gourde du matin. Quatre celle de midi. Mon père disait que l’eau a ses heures, comme les roses.', { mood: 'joie' }],
        ['hero', 'Et le soir ?'],
        ['shigeto', 'Le soir, on ne vend pas. Elle a travaillé toute la journée, la pauvre.'],
      ],
      pick: [
        { text: 'Personne ne demande un verre gratuit ?', to: 'gratuit' },
        { text: 'C’est votre père, sur le tableau ?', to: 'pere' },
      ],
    },
    gratuit: {
      say: [
        ['shigeto', 'Une enfant, une fois. J’ai ri, elle a ri. Je lui ai offert un bonbon au miel. Un ryô, le bonbon.', { mood: 'joie' }],
        ['hero', 'Et le verre ?'],
        ['shigeto', 'Tiens. Non. Elle est restée là, avec son bonbon, à regarder la carafe.', { mood: 'doute' }],
      ],
    },
    pere: { say: [['shigeto', 'Le jour où il a trouvé la source ! Lui, sa pioche et le désert. Il est rentré sans une tache. C’était un homme très soigné.', { mood: 'joie' }]] },
    ampoule: {
      say: [
        ['shigeto', 'Regardez ! Une ampoule. J’ai réveillé Sawa pour savoir si c’était grave.', { mood: 'joie' }],
        ['hero', 'Et c’est grave ?'],
        ['shigeto', 'Elle a parié que non. C’est curieux. J’ai tenu la main de mon père pendant vingt ans, et il n’en avait pas une.', { mood: 'doute' }],
      ],
    },
    signature: {
      say: [
        ['shigeto', 'Depuis que j’ai signé, on me salue. Une dame m’a offert une figue. Offert ! J’ai demandé le prix trois fois.', { mood: 'joie' }],
        ['hero', 'Vous avez porté des sacs, vous ?'],
        ['shigeto', 'Je les ai regardés passer, de la fenêtre. La figue était très bonne.', { mood: 'doute' }],
      ],
    },
  } },
  'suna.shigeto.apres': { who: 'shigeto', start: [{ if: fini, to: 'a' }, 'entre'], nodes: {
    entre: { say: [['shigeto', 'Il y a du sable dans mes tiroirs, dans mes manches et dans mon père. Dans le cadre, je veux dire.', { mood: 'épuisé' }]] },
    a: {
      say: [
        ['shigeto', 'J’ai trouvé la facture du peintre, au dos de mon père. « Pioche : en supplément. »', { mood: 'peine' }],
        ['shigeto', 'Je rembourse dix ans de gourdes. Okume avait gardé ses reçus. Elle a corrigé les miens.', { if: foule, mood: 'épuisé' }],
        ['shigeto', 'Les comptes ont brûlé. Alors chacun vient me dire combien je lui dois, et je le crois. Un monsieur m’a réclamé une fontaine.', { if: familles, mood: 'épuisé' }],
        ['hero', 'Vous l’avez raccroché ?'],
        ['shigeto', 'Pas encore. J’essaie le clou avec ma pelle. Elle est tordue. C’est moi qui l’ai tordue !', { if: { is: ['suna.shigeto', 'bras'] }, mood: 'joie' }],
        ['shigeto', 'Pas encore. Les gens lisent ma signature, puis ils regardent mes mains. Je les laisse bien à plat sur la table.', { if: { is: ['suna.shigeto', 'signe'] }, mood: 'peine' }],
      ],
      pick: [
        { text: 'Vous lui en voulez, à votre père ?', to: 'pere' },
        { text: 'Combien, la gourde, aujourd’hui ?', to: 'prix' },
      ],
    },
    pere: { say: [['shigeto', 'Je lui ai écrit une lettre très dure. Quatre pages. À la fin, j’ai mis « je vous embrasse ». C’est la formule, n’est-ce pas ?', { mood: 'peine', shot: 'close' }]] },
    prix: {
      say: [
        ['shigeto', 'Rien. Je n’arrive pas à le dire sans ajouter quelque chose. Rien, et un verre propre.', { if: foule, mood: 'joie' }],
        ['shigeto', 'Deux, jusqu’à la saison prochaine, c’est la règle. J’en rends un sous le comptoir. Je me vole de mieux en mieux.', { if: familles, mood: 'ruse' }],
      ],
    },
  } },

  'suna.gonza.avant': { who: 'gonza', start: [{ if: { done: 'suna.comptoir' }, to: 'attestation' }, 'guichet'], nodes: {
    guichet: {
      say: [
        ['gonza', 'Le guichet ouvre dans trois minutes. Je vous vois, mais pas encore officiellement.'],
        ['gonza', 'Un siège au conseil. Pour vous frapper, il me faudrait une lettre et huit jours. Je préfère le dire tout de suite.', { if: siege, mood: 'doute' }],
        ['gonza', 'Deux lignes au rabat. À un chef d’équipe, j’annonce deux coups d’avance au lieu d’un.', { if: chef }],
      ],
      pick: [
        { text: '[Attendre trois minutes]', to: 'attendre' },
        { text: 'Et si je reste devant ?', to: 'devant' },
      ],
    },
    attendre: {
      say: [
        ['gonza', 'Bonjour ! Que puis-je pour vous ?', { mood: 'joie' }],
        ['hero', 'Rien. Je passais.'],
        ['gonza', 'C’était ma pause.', { mood: 'colère' }],
      ],
    },
    devant: { say: [['gonza', 'Alors je vous pousse. Main gauche, à plat, sur l’épaule. Je dirai « attention » juste avant.', { mood: 'ruse' }]] },
    attestation: {
      say: [
        ['gonza', '« Battu dans les règles, après annonce. » Je l’ai sous verre. Ma mère en veut une copie.', { if: { is: ['suna.attestation', 'signee'] }, mood: 'joie' }],
        ['gonza', 'Sur ma feuille, j’ai perdu contre un courant d’air de deux mètres. Ma hiérarchie m’a envoyé un rideau.', { if: { is: ['suna.attestation', 'courant'] }, mood: 'colère' }],
        ['hero', 'Et les archives ?', { if: { flag: 'epreuve.suna.comptoir' } }],
        ['gonza', 'J’ai interrogé mes hommes un par un sur ce qu’ils n’avaient pas vu. On y a passé la nuit.', { if: { is: ['epreuve.suna.comptoir', 3] }, mood: 'épuisé' }],
        ['gonza', 'Mes hommes vous entendaient depuis la cuisine. Ils ont cru à une livraison. Ils ont signé le bon.', { if: { all: [{ flag: 'epreuve.suna.comptoir' }, { not: { is: ['epreuve.suna.comptoir', 3] } }] }, mood: 'épuisé' }],
        ['gonza', 'Six heures huit est passé. Je suis resté devant l’étagère vide, avec mon œuf.', { if: { not: 'cloche.suna' }, mood: 'peine' }],
        ['hero', 'J’en ai encore besoin, de ce contrat.', { if: { not: 'cloche.suna' } }],
        ['gonza', 'J’ai mis une fiche à la place : « Sorti prendre l’air. » Elle est valable un an.', { if: { not: 'cloche.suna' } }],
        ['hero', 'On remet ça, tous les deux ?'],
        ['gonza', 'Jeudi. Dix heures dix. Je commencerai par la droite. Oubliez que je l’ai dit. Non, n’oubliez pas, ce serait incorrect.', { mood: 'doute' }],
      ],
    },
  } },
  'suna.gonza.apres': { who: 'gonza', start: [{ if: fini, to: 'a' }, 'entre'], nodes: {
    entre: { say: [['gonza', 'Le sable est entré sans s’annoncer. J’ai dressé un procès-verbal. Il refuse de signer.', { mood: 'colère' }]] },
    a: {
      say: [
        ['gonza', 'Je me lave chez les voisins. La baignoire est occupée. J’ai fixé un horaire, elle ne le respecte pas. Je n’ai jamais été aussi ponctuel.', { if: { is: ['suna.chamelle.mot', 'baignoire'] }, mood: 'joie' }],
        ['gonza', 'Directrice dort en travers du couloir. J’ai fait ajouter mon nom au bail. Sous le sien.', { if: { is: ['suna.chamelle.mot', 'bail'] }, mood: 'joie' }],
        ['gonza', 'Je prends mes pauses debout, depuis lundi. D’ici, on voit la rue de la porte.', { if: { not: chamelle } }],
        ['gonza', 'On a installé une table, là-bas. Les gens donnent leur nom. Trente ans que je garde des files. Ça râle. Là, j’entendais la plume.', { mood: 'peur' }],
        ['hero', 'Ils s’inscrivent à quoi ?'],
        ['gonza', 'C’est vous qui siégez. On ne vous a pas donné l’heure ?', { if: siege, mood: 'peur' }],
        ['gonza', 'Ils m’ont promis un galon comme le vôtre. J’ai demandé l’heure du déjeuner. Ils n’y avaient pas pensé.', { if: chef, mood: 'doute' }],
        ['gonza', 'J’ai demandé. On m’a répondu « plus tard ». Ce n’est pas un horaire.', { if: { not: { rank: 2 } }, mood: 'doute' }],
      ],
      pick: [
        { text: 'Vous avez signé, vous ?', to: 'signer' },
        { text: '[Regarder la rue avec lui]', to: 'rue' },
      ],
    },
    signer: { say: [['gonza', 'J’ai lu la feuille. Nom, prénom, pointure. Il n’y a pas de case pour le retour.', { mood: 'peur', shot: 'close' }]] },
    rue: { say: [['gonza', 'Votre épaule touche la mienne. Je ne l’ai pas annoncé. Restez, je ferai une note.', { mood: 'joie' }]] },
  } },

  'suna.ririka.avant': { who: 'ririka', start: [{ if: unefois('suna.brouillon'), to: 'panier' }, 'a'], nodes: {
    a: {
      say: [
        ['ririka', 'Article 9. On ne court pas avec une gourde pleine. Article 9 bis. Ni avec une gourde vide, ça inquiète les autres.'],
        ['hero', 'L’encre du 9 bis est encore mouillée.'],
        ['ririka', 'C’est l’humidité.', { mood: 'peur' }],
        ['ririka', 'Article 15. Les gens du conseil font la queue comme tout le monde. Et tout le monde a le droit de se retourner.', { if: siege, mood: 'doute' }],
        ['ririka', 'Article 16. Un galon ne donne pas droit à deux verres. Il donne droit à un verre essuyé.', { if: chef }],
      ],
      pick: [
        { text: 'Et pour les gens qui inventent des articles ?', to: 'trente' },
        { text: '[Boire lentement]', to: 'boire' },
      ],
    },
    trente: { say: [['ririka', 'Article 30. Il est très sévère. Il n’est pas encore sec non plus.', { mood: 'peur' }]] },
    boire: { say: [['ririka', 'Neuf gorgées. La moyenne est à quatre.', { mood: 'joie' }], ['ririka', 'Je ne compte pas. C’est le verre qui compte.']] },
    panier: {
      say: [
        ['ririka', 'Quelqu’un a soulevé le troisième panier.', { mood: 'peur' }],
        ['hero', 'Je cherchais autre chose.'],
        ['ririka', 'L’article 31 est provisoire. J’ai pris deux centimètres depuis.', { mood: 'colère' }],
      ],
      do: { set: 'suna.brouillon.dit' },
    },
  } },
  'suna.ririka.apres': { who: 'ririka', start: [{ if: fini, to: 'a' }, 'entre'], nodes: {
    entre: {
      say: [
        ['ririka', 'Article 34. En cas de vague, la verseuse sauve la cruche. Je l’ai tenue toute la nuit. Elle n’a rien.', { mood: 'épuisé' }],
        ['hero', 'Et la verseuse ?'],
        ['ririka', 'L’article ne précise pas.'],
      ],
    },
    a: {
      say: [
        ['ririka', 'Vingt-trois gourdes. Article 35 : on n’y touche pas. Article 35 bis : sauf pour les essuyer.', { if: foule }],
        ['ririka', 'Quinze gourdes, vingt-trois crochets. Article 35 : on ne demande pas pourquoi. J’ai demandé.', { if: familles, mood: 'peine' }],
        ['hero', 'Elles brillent.'],
        ['ririka', 'J’essuie beaucoup.', { mood: 'peine' }],
        ['ririka', 'Vous êtes du conseil. Vous pouvez faire enlever l’autre table ? Elle n’a aucun règlement. J’ai regardé dessous.', { if: siege, mood: 'peur' }],
        ['ririka', 'Il y a une deuxième table, à côté de la mienne. On y laisse son nom. Elle n’a aucun règlement. J’ai regardé dessous.', { if: { not: siege }, mood: 'peur' }],
      ],
      pick: [
        { text: '[Boire, et reposer le verre]', to: 'verre' },
        { text: 'Écris-leur un règlement.', to: 'regle' },
      ],
    },
    verre: {
      say: [
        ['ririka', 'En général, là, les gens disent quelque chose. Ce n’est pas un article. Personne ne vous oblige.', { mood: 'peine' }],
        ['hero', 'Elle est bonne.'],
        ['ririka', 'Voilà.', { mood: 'joie', shot: 'close' }],
      ],
    },
    regle: { say: [['ririka', 'J’ai commencé. « Article 1. Avant de s’inscrire, on rentre manger chez soi. » Ils s’en sont servis pour caler la table.', { mood: 'colère' }]] },
  } },

  'suna.masae.avant': { who: 'masae', start: [{ if: { done: 'suna.piment' }, to: 'chaise' }, 'a'], nodes: {
    a: {
      say: [
        ['masae', 'Pose ce sac. Mange.'],
        ['hero', 'Je n’ai rien commandé.'],
        ['masae', 'Je ne t’ai rien demandé.', { mood: 'colère' }],
      ],
      pick: [
        { text: '[Vider le bol]', to: 'vider' },
        { text: 'Elle est bonne.', to: 'bonne' },
      ],
    },
    vider: {
      say: [
        ['masae', 'Encore un. Tu as des poignets de moineau.'],
        ['hero', 'Je vous dois combien ?'],
        ['masae', 'Tu paieras quand ta ceinture servira à quelque chose.', { mood: 'ruse' }],
      ],
    },
    bonne: { say: [['masae', 'Ça se dit pour l’eau. Pour la soupe, on dit « encore ».'], ['masae', 'Qui m’a appris ça, tiens ?', { mood: 'doute' }]] },
    chaise: {
      say: [
        ['masae', 'Assieds-toi. Pas là.'],
        ['hero', 'Je sais.'],
        ['masae', 'Elle est servie, ce soir. Et ne me demande pas pour qui, j’ai quarante bols à remplir.', { mood: 'doute' }],
        ['masae', 'Toi, tu reviens en cuisine quand tu veux. C’est un ordre.', { if: { is: ['epreuve.suna.piment', 3] }, mood: 'joie' }],
        ['masae', 'Et tu ne touches plus à ma louche. J’en rêve la nuit.', { if: { is: ['epreuve.suna.piment', 1] }, mood: 'colère' }],
      ],
    },
  } },
  'suna.masae.apres': { who: 'masae', start: [{ if: fini, to: 'a' }, 'entre'], nodes: {
    entre: {
      say: [
        ['masae', 'J’ai du sable dans la marmite, dans les bols et dans les oreilles.', { mood: 'colère' }],
        ['hero', 'Je peux aider ?'],
        ['masae', 'Oui. Lève les pieds.'],
      ],
    },
    a: {
      say: [
        ['masae', 'J’ai jeté une pierre à un homme. Devant deux cents personnes, avec la main qui sale. Mange.', { if: foule, mood: 'colère' }],
        ['masae', 'Quarante bols trop salés, le jour où vous êtes venus. Pas un renvoyé. Je leur en veux encore. Mange.', { if: familles, mood: 'peine' }],
        ['hero', 'Et la rouge ?', { if: piment }],
        ['masae', 'À sept heures. Heikichi s’assoit en face, et il réclame la grimace. Il dit que je progresse.', { if: piment, mood: 'joie' }],
        ['hero', 'Elle n’est pas rouge.', { if: { not: piment } }],
        ['masae', 'Non. La sienne, je n’arrive plus à la faire. Repasse un soir de service, si tu sais compter.', { if: { not: piment }, mood: 'peine' }],
        ['masae', 'Quatorze ans, il m’a fait goûter. Il me servait des parts de souris. Et il s’asseyait en face, exprès, pour voir ma tête.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: '[Goûter la rouge]', if: piment, to: 'reprendre' },
        { text: 'La grimace, vous la faites encore ?', to: 'grimace' },
      ],
    },
    reprendre: { say: [['masae', 'Doucement. Bois. Pas trop vite. Tu es rouge jusqu’aux oreilles, et tu en reprends. Il mentait comme ça, lui aussi. La bouche pleine.', { mood: 'joie' }]] },
    grimace: {
      say: [
        ['masae', 'J’ai essayé, ce matin. Devant la casserole. On a l’air de quoi, toute seule ?', { mood: 'peine' }],
        ['hero', 'De quelqu’un qui attend sept heures.', { if: piment, mood: 'joie' }],
        ['masae', 'Mange, au lieu d’avoir raison.', { if: piment, mood: 'ruse' }],
      ],
    },
  } },

  'suna.zenkichi.avant': { who: 'zenkichi', start: [{ if: chamelle, to: 'logement' }, 'a'], nodes: {
    a: {
      say: [
        ['zenkichi', 'Ah. Directrice m’a convoqué ce matin. Elle m’a regardé longtemps. Je crois que c’est au sujet des dattes.', { mood: 'peur' }],
        ['hero', 'Elle a dit quoi ?'],
        ['zenkichi', 'Rien. C’est comme ça qu’on monte, dans ce métier.'],
        ['zenkichi', 'Ah. Un siège au conseil. Elle s’est levée ! Elle ne se lève pour personne. Non. Pardon. C’était une mouche.', { if: siege, mood: 'épuisé' }],
        ['zenkichi', 'Ah. Elle a vu ta deuxième ligne. Elle te tourne le dos, c’est de l’estime. Moi, elle me marche dessus.', { if: chef, mood: 'joie' }],
      ],
      pick: [
        { text: '[Saluer la chamelle en premier]', to: 'saluer' },
        { text: 'Elle est à vous, ou c’est l’inverse ?', to: 'papiers' },
      ],
    },
    saluer: { say: [['zenkichi', 'Tu as de l’éducation. Moi, il m’a fallu deux ans et une morsure.', { mood: 'joie' }]] },
    papiers: { say: [['zenkichi', 'Ah. J’avais des papiers qui disaient qu’elle est à moi. Elle s’est assise dessus. On n’en a plus reparlé.', { mood: 'épuisé' }]] },
    logement: {
      say: [
        ['zenkichi', 'Ah. Directrice a pris un logement en ville. Elle repasse à l’aube vérifier que je suis debout.'],
        ['hero', 'Elle vous manque ?'],
        ['zenkichi', 'Je dors beaucoup mieux. Je me réveille toutes les heures pour m’en rendre compte.', { mood: 'peine' }],
        ['hero', 'Dans la ville de pierre, la sergente est une chèvre.', { if: { flag: 'iwa.biquette' } }],
        ['zenkichi', 'Sergente. Ah. Et elle est montée par le rang, ou par relations ?', { if: { flag: 'iwa.biquette' }, mood: 'doute' }],
      ],
    },
  } },
  'suna.zenkichi.apres': { who: 'zenkichi', start: [{ if: fini, to: 'a' }, 'entre'], nodes: {
    entre: { say: [['zenkichi', 'Ah. Elle a senti la vague avant tout le monde. Elle s’est assise sur moi. J’ai cru à une sanction.', { mood: 'joie' }]] },
    a: {
      say: [
        ['zenkichi', 'La maison à la porte basse, c’était à l’un des vingt-trois. Il la logeait l’hiver. Elle est allée l’attendre tous les matins, pendant dix ans.', { if: chamelle, mood: 'peine' }],
        ['zenkichi', 'Tous les matins, elle partait attendre quelqu’un en ville. Le jour des noms, elle s’est couchée devant la stèle. On lui a posé des fleurs dessus. Elle les a mangées à la nuit.', { if: { not: chamelle }, mood: 'peine' }],
        ['hero', 'Et vous, le matin, vous lui disiez quoi ?'],
        ['zenkichi', 'Ah. Je lui retenais ses dattes. Pour absentéisme.', { mood: 'peine', shot: 'close' }],
        ['zenkichi', 'Toi qui sièges au conseil. Dix ans de dattes à rattraper, on dépose ça où ?', { if: siege, mood: 'doute' }],
      ],
      pick: [
        { text: 'Faites-lui des excuses.', to: 'excuses' },
        { text: 'Donnez-lui de l’avancement.', to: 'avancement' },
      ],
    },
    excuses: { say: [['zenkichi', 'C’est fait. À voix haute, devant tout le camp. Elle a regardé ailleurs. Je crois que c’est accepté.', { mood: 'joie' }]] },
    avancement: { say: [['zenkichi', 'Au-dessus de Directrice, je n’ai rien trouvé. Hier soir, j’ai essayé « Madame ». Elle m’a craché dessus.', { mood: 'épuisé' }]] },
  } },

  'suna.heikichi.avant': { who: 'heikichi', start: [{ if: { done: 'suna.lit' }, to: 'ronfle' }, 'a'], nodes: {
    a: {
      say: [
        ['heikichi', 'Pardon. Je suis sur votre banc.', { mood: 'peur' }],
        ['hero', 'C’est le banc de tout le monde.'],
        ['heikichi', 'Alors pardon à tout le monde. C’est mon pied. Le gauche.'],
      ],
      pick: [
        { text: 'Vous boitiez du droit, en arrivant.', to: 'droit' },
        { text: '[Te serrer pour lui faire de la place]', to: 'bord' },
      ],
    },
    droit: { say: [['heikichi', 'Il remplace. Le gauche n’est de service que le mardi. Pardon, on n’est pas mardi ?', { mood: 'peur' }]] },
    bord: { say: [['heikichi', 'Non, non, je prends le bord. J’aime bien le bord. On m’a toujours laissé le bord.', { mood: 'joie' }], ['heikichi', '« On ». Je dis ça, je ne sais pas qui c’est.', { mood: 'doute' }]] },
    ronfle: {
      say: [
        ['heikichi', 'Sawa a ronflé dans le lit d’à côté. C’était affreux. J’ai dormi neuf heures. Pardon.', { mood: 'joie' }],
        ['hero', 'Elle revient quand ?'],
        ['heikichi', 'Je n’ai pas osé demander. J’ai laissé le lit fait. Avec le coin ouvert. C’est trop, le coin ouvert ?', { mood: 'doute' }],
      ],
    },
  } },
  'suna.heikichi.apres': { who: 'heikichi', start: [{ if: fini, to: 'a' }, 'entre'], nodes: {
    entre: { say: [['heikichi', 'Pardon pour la vague. Je n’y suis pour rien, mais j’étais réveillé.', { mood: 'peur' }]] },
    a: {
      say: [
        ['heikichi', 'Je ne boite plus. Je ne sais pas quoi faire de l’autre jambe. Pardon.', { mood: 'doute' }],
        ['hero', 'Marchez un peu, pour voir.'],
        ['heikichi', 'Le graveur m’a demandé les noms, pour la stèle. Je lui en ai donné vingt-quatre. J’avais mis le mien. C’est l’habitude de l’appel.', { if: foule, mood: 'peine' }],
        ['heikichi', 'Je repasse aux huit portes qui n’ouvrent pas. Je dis pardon à la poignée. À la sixième, hier, ça a toussé.', { if: familles, mood: 'peine' }],
        ['heikichi', 'Ce matin-là, Genta m’avait dit : « Reste au lit, avec ta cheville. On te garde une gorgée. »', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: '[Marcher à côté de lui, en boitant]', to: 'boiter' },
        { text: 'Il était comment, Genta ?', to: 'genta' },
      ],
    },
    boiter: { say: [['heikichi', 'Vous vous êtes fait mal ?', { mood: 'peur' }], ['hero', 'Je vous tiens compagnie.'], ['heikichi', 'Ah. C’est très bien imité. Pardon, c’est plutôt l’autre pied.', { mood: 'joie' }]] },
    genta: { say: [['heikichi', 'Bruyant. On jouait aux dés pour ne pas dormir à côté de lui. Je trichais pour perdre.', { mood: 'joie' }]] },
  } },

  'suna.sawa.avant': { who: 'sawa', start: [{ if: unefois('suna.score'), to: 'score' }, 'a'], nodes: {
    score: {
      say: [
        ['sawa', 'Tu as retourné mes béquilles. Il y a un compte derrière.', { mood: 'doute' }],
        ['hero', 'Cent douze à neuf. Pour lui.'],
        ['sawa', 'Cent treize. Il avait parié que tu fouillerais.', { mood: 'colère' }],
      ],
      do: { set: 'suna.score.dit' },
    },
    a: {
      say: [
        ['sawa', 'Ne dis rien. Ampoule, talon droit. Deux ryôs.', { mood: 'ruse' }],
        ['hero', 'Je venais dire bonjour.'],
        ['sawa', 'Il avait misé sur « bonjour ». Je le déteste.', { mood: 'colère' }],
        ['sawa', 'Un siège au conseil, alors. Dans un an, ton dos est à moi. Les paris sont ouverts.', { if: siege, mood: 'ruse' }],
        ['sawa', 'Et ta deuxième ligne, j’avais dit pas avant l’hiver. Tu ne pouvais pas traîner un peu ?', { if: chef }],
      ],
      pick: [
        { text: 'On vous amène quoi, surtout ?', to: 'dos' },
        { text: 'Deux ryôs que vous perdez le prochain pari.', to: 'perdu' },
      ],
    },
    dos: { say: [['sawa', 'Des dos. J’ai dix-huit personnes qui dorment sur dix centimètres, au bord d’un grand lit. Je prescris un petit lit. Elles se fâchent.', { mood: 'doute' }]] },
    perdu: {
      say: [
        ['sawa', 'Tenu.', { mood: 'ruse' }],
        ['sawa', 'Attends. C’est celui-ci, le prochain ?', { mood: 'doute' }],
        ['sawa', 'J’ai déjà perdu contre un pied, ce mois-ci. Garde ton argent.', { if: { done: 'suna.lit' }, mood: 'épuisé' }],
      ],
    },
  } },
  'suna.sawa.apres': { who: 'sawa', start: [{ if: fini, to: 'a' }, 'entre'], nodes: {
    entre: { say: [['sawa', 'Verre dans la main, verre dans le pied, verre dans un chat. Fais voir tes paumes. Rien. Alors tu me tiens le chat.', { mood: 'épuisé' }]] },
    a: {
      say: [
        ['sawa', 'J’avais dix-huit dos coincés. Tous guéris la même nuit. Maintenant ils pleurent. C’est plus sain, et ça mouille tout.'],
        ['sawa', 'Ta Rinô m’a laissé Kanbei à découdre. Quatre points. Il m’a remerciée à chacun. J’ai failli en remettre un, pour voir.', { if: foule, mood: 'ruse' }],
        ['hero', 'Et le mardi ?'],
        ['sawa', 'Le mardi, je recouds des coussins.', { mood: 'peine' }],
        ['sawa', 'J’ai aussi des poings ouverts. Quatre, cette semaine. Ils sont tombés, paraît-il. Sur un mur. Plusieurs fois.', { mood: 'peur' }],
      ],
      pick: [
        { text: 'Vous pariez que ça leur passera ?', to: 'pari' },
        { text: '[Lui montrer tes mains]', to: 'mains' },
      ],
    },
    pari: { say: [['sawa', 'J’ai proposé. L’infirmier n’a pas voulu.', { mood: 'peur', shot: 'close' }]] },
    mains: {
      say: [
        ['sawa', 'Rien de cassé. Repasse me les montrer. Je ne parie pas, je demande.', { mood: 'doute' }],
        ['sawa', 'Et à ton conseil, compte celles qui restent sous la table.', { if: siege }],
      ],
    },
  } },

  'suna.shirabe.avant': { who: 'shirabe', start: [{ if: { done: 'suna.note' }, to: 'dort' }, 'a'], nodes: {
    a: {
      say: [
        ['shirabe', 'Fa. C’est la grille du souk. Hier, elle faisait fa dièse. Quelqu’un l’a huilée dans la nuit.', { mood: 'doute' }],
        ['hero', 'Vous ne dormez jamais ?'],
        ['shirabe', 'Il y a un chien qui respire en sol, rue des Souffleurs. Tu dormirais, toi ?', { mood: 'épuisé' }],
        ['shirabe', 'Et toi, tu as deux clochettes. Tu en as emballé une dans un mouchoir. Elle le prend mal.', { if: { item: 'clochette-nao' }, mood: 'peine' }],
      ],
      pick: [
        { text: '[Repartir sur la pointe des pieds]', to: 'pointe' },
        { text: 'Un mensonge, ça sonne comment ?', to: 'mensonge' },
      ],
    },
    pointe: { say: [['shirabe', 'C’est pire. Maintenant, je t’entends faire attention.', { mood: 'colère' }]] },
    mensonge: {
      say: [
        ['shirabe', 'Essaie.'],
        ['hero', 'J’ai très bien dormi.'],
        ['shirabe', 'Une chaise qu’on traîne.', { mood: 'joie' }],
      ],
    },
    dort: {
      say: [
        ['shirabe', 'Hm ? Je dors.', { mood: 'épuisé' }],
        ['hero', 'Vous me répondez.'],
        ['shirabe', 'Je dors. Va le dire à tout le monde. En mi, et pas trop fort.', { mood: 'joie' }],
      ],
    },
  } },
  'suna.shirabe.apres': { who: 'shirabe', start: [{ if: fini, to: 'a' }, 'entre'], nodes: {
    entre: {
      say: [
        ['shirabe', 'Tu entends ?', { mood: 'peur' }],
        ['hero', 'Non.'],
        ['shirabe', 'Moi non plus. Derrière l’orgue, plus rien ne bourdonne. Ça m’a réveillé.'],
      ],
    },
    a: {
      say: [
        ['shirabe', 'Le deuxième oreiller était à Fujie. Elle disait que je ronflais en si. J’ai toujours nié.', { mood: 'peine' }],
        ['hero', 'Et maintenant que vous dormez ?'],
        ['shirabe', 'Je me suis réveillé tout seul, cette nuit. C’était un si.', { mood: 'peine', shot: 'close' }],
        ['shirabe', 'Neri chante en travaillant, à présent. Aussi faux que sa mère, et au même endroit. Je ferme la fenêtre, et puis je la rouvre.', { mood: 'joie' }],
      ],
      pick: [
        { text: 'C’était quelle note, sa mère ?', to: 'la' },
        { text: 'Et ce tambour, vers la porte ?', to: 'tambour' },
      ],
    },
    la: { say: [['shirabe', 'Elle visait le la. Elle le ratait par le dessus. Et vingt-deux gosiers derrière elle, bien en place, à côté du la.', { mood: 'joie' }]] },
    tambour: { say: [['shirabe', 'Un tambour de fête, on le tend à la main. Celui-là, depuis trois soirs, ils le tendent à la pince.', { mood: 'peur' }]] },
  } },

  'suna.monpei.avant': { who: 'monpei', start: [{ if: { done: 'suna.theatre' }, to: 'trou' }, 'a'], nodes: {
    a: {
      say: [
        ['monpei', 'Vous étiez à ma matinée pour enfants. Ne dites rien. Vous avez pleuré.', { mood: 'colère' }],
        ['monpei', 'Un canard perd son chapeau ! Voilà toute l’histoire ! Au premier rang, un grand-père sanglotait : « Il ne le retrouvera jamais. »', { mood: 'colère' }],
        ['monpei', 'C’était pour les trois à six ans !', { mood: 'peine' }],
      ],
      pick: [
        { text: 'Et il le retrouve ?', to: 'acte' },
        { text: 'Pauvre canard.', to: 'pauvre' },
      ],
    },
    acte: { say: [['monpei', 'Au troisième acte. Personne n’a jamais tenu jusque-là.', { mood: 'épuisé' }]] },
    pauvre: { say: [['monpei', 'Dehors.', { mood: 'colère' }], ['monpei', 'Non, revenez. Il me faut quelqu’un qui paie sa place.', { mood: 'ruse' }]] },
    trou: {
      say: [
        ['monpei', 'Ils redemandent « Le Trou ». Tous les soirs. Ils apportent leurs propres mouchoirs, maintenant. Ils les comparent.', { mood: 'colère' }],
        ['hero', 'C’est un succès.'],
        ['monpei', 'C’est une inondation.'],
      ],
    },
  } },
  'suna.monpei.apres': { who: 'monpei', start: [
    { if: { all: [fini, { flag: 'suna.theatre.tard' }] }, to: 'affiche' }, { if: { all: [fini, { not: { done: 'suna.theatre' } }] }, to: 'trou' }, { if: fini, to: 'a' }, 'entre',
  ], nodes: {
    affiche: {
      say: [
        ['monpei', 'On me demande à la caisse si c’est triste ou si c’est drôle. J’ai mis « pièce ». Ils font la queue.', { mood: 'épuisé' }],
        ['hero', 'Et vous, vous l’avez vue ?'],
        ['monpei', 'Hier. Du troisième rang, au milieu d’eux. J’ai ri au mauvais endroit. Après, j’ai voulu savoir quel animal avait écrit ça.', { mood: 'peine', shot: 'close' }],
      ],
    },
    trou: {
      say: [
        ['monpei', 'J’ai une tragédie, un trou, et personne pour descendre dedans.', { mood: 'peine' }],
        ['hero', 'C’est drôle ?'],
        ['monpei', 'Sortez.', { mood: 'colère' }],
        ['monpei', 'Restez dans le quartier.', { mood: 'ruse' }],
      ],
    },
    entre: { say: [['monpei', 'J’avais une mer en carton. J’ai un désert. Il faut que je récrive tout, et le canard refuse.', { mood: 'épuisé' }]] },
    a: {
      say: [
        ['monpei', 'Catastrophe. J’ai enfin écrit une tragédie. Vingt-trois rôles. Ils ont ri.', { mood: 'colère' }],
        ['hero', 'Tous ?'],
        ['monpei', 'Masae a ri. Masae ! Elle s’est tapé sur les cuisses. Le foreur demandait du piment, c’était une réplique déchirante !', { mood: 'colère' }],
        ['monpei', 'Après, une dame m’attendait dehors. « C’est tout à fait lui. » Elle m’a serré la main trop longtemps. Et je fais quoi, moi, de ça ?', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: 'Vous la rejouez demain.', to: 'demain' },
        { text: 'Ajoutez un canard.', to: 'canard' },
      ],
    },
    demain: { say: [['monpei', 'Demain, après-demain, et jusqu’à ce qu’ils se tiennent convenablement !', { mood: 'joie' }]] },
    canard: { say: [['monpei', 'Un canard. Au fond d’un puits. Taisez-vous. Où est ma plume ? Avec ou sans chapeau ?', { mood: 'joie' }]] },
  } },

  'suna.fusa.avant': { who: 'fusa', start: [{ if: tapis, to: 'ourlet' }, 'a'], nodes: {
    a: {
      say: [
        ['fusa', 'Ne regardez pas en face.', { mood: 'colère' }],
        ['kichi', 'Regarde en face !', { mood: 'joie' }],
        ['hero', 'C’est à quatre pas.'],
        ['fusa', 'Et qu’y a-t-il, à quatre pas ? Je demande pour en rire.', { mood: 'ruse' }],
      ],
      pick: [
        { text: 'Un tapis rouge. Assez beau.', to: 'rouge' },
        { text: 'Traversez, vous verrez bien.', to: 'traverser' },
      ],
    },
    rouge: {
      say: [
        ['fusa', 'Rouge. Bordé ?', { mood: 'doute' }],
        ['hero', 'Bordé.'],
        ['fusa', 'Achetez-le-moi. Dites que c’est pour votre tante.', { mood: 'ruse' }],
      ],
    },
    traverser: { say: [['fusa', 'J’ai juré que non. Quand il me faut du fil d’en face, je passe par la citerne. C’est à vingt minutes. J’y tiens beaucoup.']] },
    ourlet: {
      say: [
        ['fusa', 'Nous cousons ensemble. Provisoirement. En face fait ses ourlets comme on ferme un sac de navets.'],
        ['hero', 'Et des vôtres, elle dit quoi ?'],
        ['fusa', 'J’ai eu la faiblesse de le demander. Elle a ri jusqu’au soir.', { mood: 'colère' }],
      ],
    },
  } },
  'suna.fusa.apres': { who: 'fusa', start: [{ if: fini, to: 'a' }, 'entre'], nodes: {
    entre: { say: [['fusa', 'Nous avons secoué nos tapis au même moment. L’une vers l’autre. C’était involontaire. La deuxième fois aussi.', { mood: 'ruse' }]] },
    a: {
      say: [
        ['fusa', 'Quarante bannières. Je fais les lettres, en face fait les bords.', { if: tapis }],
        ['fusa', 'Quarante bannières. J’en ai vingt. En face a reçu les autres, on se demande pourquoi.', { if: { not: tapis } }],
        ['fusa', 'Un prénom sur chacune. J’ai demandé pour quelle fête. On m’a demandé si la teinture tenait à la pluie.', { mood: 'doute' }],
        ['hero', 'Il ne pleut jamais, ici.'],
        ['fusa', 'Non.', { mood: 'peur', shot: 'close' }],
      ],
      pick: [
        { text: 'Vous pourriez refuser.', to: 'refuser' },
        { text: '[Regarder les lettres de près]', to: 'lettres' },
      ],
    },
    refuser: { say: [['fusa', 'J’avais refusé. Puis j’ai lu le premier prénom. C’est moi qui lui ai vendu sa couverture de berceau. À crédit.', { mood: 'peine' }]] },
    lettres: { say: [['fusa', 'Ôtez vos doigts. Le fil est doublé. On ne me l’avait pas commandé, et on ne me le paiera pas.', { mood: 'peine' }]] },
  } },

  'suna.kichi.avant': { who: 'kichi', start: [{ if: tapis, to: 'penche' }, 'a'], nodes: {
    a: {
      say: [
        ['kichi', 'Touche-moi ce tapis ! Non, pas là. Là, c’est l’aération.', { mood: 'joie' }],
        ['hero', 'C’est un trou.'],
        ['kichi', 'Un trou, ça ne coûte rien. Ça, c’est douze ryôs.', { mood: 'ruse' }],
      ],
      pick: [
        { text: 'Et les trois croix, dans le coin ?', to: 'croix' },
        { text: 'En face, ils n’ont pas de trou.', to: 'face' },
      ],
    },
    croix: { say: [['kichi', 'Porte-bonheur. Contre l’autre côté de la rue.', { mood: 'joie' }], ['kichi', 'Ma main les fait toute seule. Je n’ai jamais appris. C’est le génie, je suppose.', { mood: 'doute' }]] },
    face: { say: [['kichi', 'Pas encore ! L’autre côté de la rue te dira que ce sont les mites. Et elle lèvera un sourcil. Le gauche. C’est le plus menteur.', { mood: 'ruse' }]] },
    penche: {
      say: [
        ['kichi', 'L’autre côté de la rue m’a dit bonjour. À six heures du matin. J’ai cru à un incendie.', { mood: 'joie' }],
        ['hero', 'Vous avez répondu ?'],
        ['kichi', '« Ton ourlet penche. » Elle a vérifié. J’ai passé une journée merveilleuse.', { mood: 'joie' }],
      ],
    },
  } },
  'suna.kichi.apres': { who: 'kichi', start: [{ if: fini, to: 'a' }, 'entre'], nodes: {
    entre: { say: [['kichi', 'Véritable tapis des sables ! Garanti ! Il en reste deux kilos dedans !', { mood: 'joie' }]] },
    a: {
      say: [
        ['kichi', 'Huit bannières « Genta ». Il avait des cousins partout, celui-là, et il leur devait de l’argent à tous.', { mood: 'joie' }],
        ['hero', 'C’est pour quelle fête ?'],
        ['kichi', 'J’ai fait la même blague au client. Il n’a pas ri. Il voulait des hampes plus solides.', { mood: 'peur' }],
        ['kichi', 'Hier, j’ai marché sur le pied de l’autre côté de la rue. Elle m’a dit pardon. À moi !', { if: tapis, mood: 'peur', shot: 'close' }],
        ['kichi', 'Elle a gardé le dessin recollé. Elle dit que c’est pour surveiller ma moitié.', { if: { is: ['suna.tapis.mot', 'bord'] }, mood: 'joie' }],
        ['kichi', 'L’autre côté de la rue a la même commande. On s’est regardées en même temps. Ça n’était jamais arrivé. Elle a les yeux marron.', { if: { not: tapis }, mood: 'doute' }],
      ],
      pick: [
        { text: 'Cousez-les de travers.', to: 'travers' },
        { text: 'Elles sont belles.', to: 'belles' },
      ],
    },
    travers: { say: [['kichi', 'Et tu crois que je fais quoi, depuis ce matin ?', { mood: 'ruse' }]] },
    belles: { say: [['kichi', 'Oui. Tu ne veux pas plutôt un tapis ?', { mood: 'peine' }]] },
  } },

  'suna.okume.avant': { who: 'okume', start: [
    { if: { is: ['suna.marche.secret', 'garder'] }, to: 'vent' }, { if: { is: ['suna.marche.secret', 'dire'] }, to: 'biscuits' }, 'a',
  ], nodes: {
    a: {
      say: [
        ['okume', 'Bonjour. Bonjour qui ?', { mood: 'ruse' }],
        ['hero', 'Bonjour, Okume.'],
        ['okume', 'Avec la virgule. Je l’ai entendue.', { mood: 'joie' }],
        ['okume', 'J’ai fait l’appel, ce matin, pour m’entretenir. Quarante ans de classes. Je reprends mon souffle là où il n’y a pas de virgule.', { mood: 'doute' }],
      ],
      pick: [
        { text: 'C’est l’âge qui veut ça.', to: 'age' },
        { text: 'Recommencez. J’écoute.', to: 'appel' },
      ],
    },
    age: { say: [['okume', '« Ça » n’a jamais rien voulu. Et l’âge non plus. Va me conjuguer « se taire » au bas du perron.', { mood: 'colère' }]] },
    appel: { say: [['okume', 'Tu es bien la première personne à le proposer. Les autres me parlent de ma vue.', { mood: 'peine' }], ['okume', 'Assieds-toi. Et l’on répond « présent », même pour les absents.']] },
    vent: {
      say: [
        ['okume', 'La porte de ma voisine ne frotte plus. « C’est le vent », dit-elle. Quarante ans de dictées, et je n’ai pas corrigé.', { mood: 'joie' }],
        ['hero', 'Ça vous a coûté ?'],
        ['okume', '« Cela ». Énormément.', { mood: 'ruse' }],
      ],
    },
    biscuits: {
      say: [
        ['okume', 'Tu m’as dit son nom, je ne pouvais plus faire semblant. J’ai laissé des biscuits sur la marche. Il n’approche plus.', { mood: 'colère' }],
        ['hero', 'Et les biscuits ?'],
        ['okume', 'Je les mange. Il faut bien que quelqu’un fasse disparaître les preuves. Ne me regarde pas mâcher.', { mood: 'ruse' }],
      ],
    },
  } },
  'suna.okume.apres': { who: 'okume', start: [{ if: fini, to: 'a' }, 'entre'], nodes: {
    entre: { say: [['okume', '« Y a du sable partout. » Il manque le « il ». Il manque surtout quelqu’un avec un balai.', { mood: 'colère' }]] },
    a: {
      say: [
        ['okume', 'Neri m’a montré sa liste. Vingt-trois noms. J’y ai cherché une faute. Deux fois.', { mood: 'peine' }],
        ['okume', 'J’en ai eu neuf dans ma classe. Genta copiait. Sur Kanbei, le malheureux.', { mood: 'joie' }],
        ['hero', 'Et Kanbei, vous l’avez revu ?'],
        ['okume', 'Il est venu en plein jour, avec son marteau. Il a frappé. À la porte, j’entends. Il ne savait pas où mettre ses mains. Je lui ai donné un gâteau à tenir.', { if: { is: ['suna.marche.secret', 'garder'] }, mood: 'joie' }],
        ['okume', 'J’ai renoncé aux biscuits. J’ai posé un clou sur la troisième marche. Un seul. Le lendemain, il n’y était plus.', { if: { is: ['suna.marche.secret', 'dire'] }, mood: 'peine' }],
        ['okume', 'Pas encore. Et ma troisième marche s’est cassée. Ne me regarde pas comme cela.', { if: { not: 'suna.marche.secret' }, mood: 'ruse' }],
      ],
      pick: [
        { text: 'Neuf sur vingt-trois.', to: 'neuf' },
        { text: 'Il était bon élève ?', to: 'eleve' },
        { text: '[Appuyer du pied sur la troisième marche]', if: { flag: 'suna.marche.secret' }, to: 'marche' },
      ],
    },
    neuf: { say: [['okume', 'Dis-le autrement. Neuf, chez moi, c’était une note.', { mood: 'peine', shot: 'close' }]] },
    eleve: { say: [['okume', 'Appliqué. Il levait la main pour demander s’il pouvait lever la main.', { mood: 'joie' }]] },
    marche: { say: [['okume', 'Doucement ! Elle doit tenir jusqu’à l’automne. Après, j’ai mon marteau.', { mood: 'ruse' }]] },
  } },

  'suna.hokusen.avant': { who: 'hokusen', start: 'a', nodes: {
    a: {
      say: [
        ['hokusen', 'Donne ta main. Hm. Courrier. Tu serres trop ta lanière, et tu as mangé chez Masae.'],
        ['hero', 'Vous sentez ça avec les pouces ?'],
        ['hokusen', 'L’ail, c’est avec le nez.', { mood: 'joie' }],
      ],
      pick: [
        { text: 'Neri travaille bien, non ?', to: 'pate' },
        { text: '[Lui donner l’autre main]', to: 'main' },
      ],
    },
    pate: { say: [['hokusen', 'Elle insulte la pâte. Moi, à son âge, je la suppliais. On obtenait les mêmes vases.', { mood: 'ruse' }]] },
    main: { say: [['hokusen', 'Celle-ci, tu la laisses ouverte. Un peu à gauche du corps. C’est pour attraper qui ?', { mood: 'doute', shot: 'close' }], ['hokusen', 'Range-la. J’ai des pouces mal élevés.']] },
  } },
  'suna.hokusen.apres': { who: 'hokusen', start: [{ if: fini, to: 'a' }, 'entre'], nodes: {
    entre: { say: [['hokusen', 'Ils m’ont versé tout le verre bleu de la rue sur l’établi. Il est bon. J’en suis malade.', { mood: 'épuisé' }]] },
    a: {
      say: [
        ['hokusen', 'Il me manquait un compas. J’ai renvoyé deux apprentis, à cause de ce compas.'],
        ['hero', 'C’était Mayu.'],
        ['hokusen', 'Évidemment que c’était Mayu. J’ai deux lettres d’excuses à dicter, et je l’entends rigoler d’ici.', { mood: 'joie' }],
        ['hokusen', 'Hier, j’ai dit une gentillesse à Neri, sans le faire exprès. J’ai toussé après. Elle avait déjà lâché le vase.', { mood: 'peine' }],
      ],
      pick: [
        { text: 'Vous lui avez dit quoi ?', to: 'bien' },
        { text: 'Et Mayu, elle en a eu combien ?', to: 'huit' },
      ],
    },
    bien: {
      say: [
        ['hokusen', '« Bien. »'],
        ['hero', 'C’est tout ?'],
        ['hokusen', 'J’avais préparé une deuxième phrase. J’ai pensé au four.', { mood: 'ruse' }],
      ],
    },
    huit: { say: [['hokusen', 'Sept. Elle les comptait sur le mur, derrière les moules. J’y ai passé le pouce. Il y en a huit.', { mood: 'joie' }], ['hokusen', 'Le huitième, je le lui donne.', { mood: 'peine', shot: 'close' }]] },
  } },

  'suna.rino.avant': { who: 'rino', start: 'a', nodes: {
    a: {
      say: [
        ['rino', 'J’ai soigné six personnes chez elles. Six fois, on m’a dit « pas cette chaise ». Et personne n’a su me dire pourquoi.', { mood: 'doute' }],
      ],
      pick: [
        { text: 'Tu t’es assise où ?', to: 'chaise' },
        { text: 'C’est l’assiette de ta mère.', to: 'assiette' },
      ],
    },
    chaise: {
      say: [
        ['rino', 'Dessus, évidemment. La sixième fois. Le monsieur m’a servi à manger sans lever les yeux. Il a dit : « Tu rentres tard. »', { mood: 'peur', shot: 'close' }],
        ['hero', 'Tu as répondu quoi ?'],
        ['rino', 'Que j’avais eu du monde.', { mood: 'peine' }],
      ],
    },
    assiette: { say: [['rino', 'J’y ai pensé à la deuxième chaise. À la troisième, je l’ai appelée Itsuki. Pas fort.', { if: { done: 'liens.rino' }, mood: 'peine' }], ['rino', 'J’y ai pensé à la deuxième chaise. À la troisième, j’ai regardé mes pieds.', { if: { not: { done: 'liens.rino' } }, mood: 'peine' }], ['rino', 'Et les tiens, tu les regardes ? Tu marches en crabe. Montre.']] },
  } },
  'suna.rino.tasses': { who: 'rino', start: [{ if: port, to: 'riz' }, 'a'], nodes: {
    riz: {
      say: [
        ['rino', 'Nao dit que, sur le bateau, on leur donnait du riz.', { mood: 'doute' }],
        ['hero', 'Froid ?'],
        ['rino', 'Il a dit : beaucoup.'],
        ['hero', 'Donc froid.', { mood: 'joie' }],
        ['rino', 'J’ai demandé à Masae combien de bols elle remplissait, il y a dix ans. Elle a dit quarante. Puis soixante-trois. Puis elle m’a servi une soupe, pour que je me taise.', { mood: 'peur', shot: 'close' }],
      ],
      pick: [
        { text: 'Soixante-trois moins quarante.', to: 'compte' },
        { text: 'Ceux-là n’ont pas pris le bateau.', to: 'tasses' },
      ],
    },
    compte: { say: [['rino', 'Je sais soustraire. Ne le fais pas tout haut.', { mood: 'peine' }]], to: 'tasses' },
    a: {
      say: [
        ['rino', '« Les vivants, par bateau. » J’ai interrogé tous ceux d’ici qui ont vu la mer. Ils sont deux. L’un ment, l’autre a vomi rien que d’en parler.', { mood: 'ruse' }],
        ['hero', 'Nao vomit aussi, en bateau.'],
        ['rino', 'Parfait. Quelqu’un aura nettoyé. Un visage, ça s’oublie. Ça, jamais.', { mood: 'joie' }],
      ],
      pick: [
        { text: 'Tu crois qu’ils lui donnent à manger ?', to: 'manger' },
        { text: 'Vingt-trois n’ont pas pris le bateau.', to: 'tasses' },
      ],
    },
    manger: { say: [['rino', 'Un bateau, un équipage, des cordes neuves. On ne dépense pas ça pour affamer les gens.'], ['rino', 'Je me répète ça depuis ce matin. Ça marche une fois sur deux.', { mood: 'peine', shot: 'close' }]] },
    tasses: {
      say: [
        ['rino', 'Je sais. Et Neri, elle sait ?', { mood: 'doute' }],
        ['hero', 'Pour la gauchère, oui.', { if: { is: ['suna.aveu', 'dit'] } }],
        ['rino', 'Tu lui as recousu la moitié de la plaie. Retournes-y.', { if: { is: ['suna.aveu', 'dit'] }, mood: 'colère' }],
        ['hero', 'Je lui ai dit que l’air était frais.', { if: { is: ['suna.aveu', 'tu'] }, mood: 'peur' }],
        ['rino', 'Et tu me le racontes, à moi. Donc on est deux à se taire devant elle. Merci bien.', { if: { is: ['suna.aveu', 'tu'] }, mood: 'colère' }],
      ],
    },
  } },
  'suna.rino.apres': { who: 'rino', start: [{ if: { all: [fini, { done: 'liens.rino' }] }, to: 'deux' }, { if: fini, to: 'a' }, 'entre'], nodes: {
    entre: {
      say: [
        ['rino', 'Assieds-toi. Pas sur le banc, il est plein. Tu as du verre dans les cheveux.', { mood: 'épuisé' }],
        ['hero', 'Et toi dans la main.'],
        ['rino', 'C’est la gauche. Je m’en occuperai quand la droite aura fini.'],
      ],
    },
    a: {
      say: [
        ['rino', 'Toute la journée, j’ai vu des gens retrouver quelqu’un. Alors, le soir, j’ai dit des prénoms dans le noir. Tous ceux que je connais.', { mood: 'peine' }],
        ['hero', 'Et ?'],
        ['rino', 'Cinquante-deux, et rien. J’ai même essayé Takeru. J’ai eu mal à la tête.', { mood: 'épuisé' }],
      ],
      pick: [
        { text: '[Dire un prénom au hasard]', to: 'hasard' },
        { text: 'On en trouvera d’autres.', to: 'autres' },
      ],
    },
    hasard: {
      say: [
        ['hero', 'Donpachi.'],
        ['rino', 'C’est un nom de chèvre.', { mood: 'joie' }],
        ['rino', 'Encore un.', { mood: 'peine', shot: 'close' }],
      ],
      do: { bond: ['rino', 1] },
    },
    autres: { say: [['rino', 'Il me reste les moches. Je les gardais pour la route.', { mood: 'ruse' }]] },
    deux: {
      say: [
        ['rino', 'Masae m’a servi deux bols. Elle n’a rien demandé. J’ai bu le mien, et puis j’ai bu celui d’Itsuki.', { mood: 'peine' }],
        ['hero', 'Et ?'],
        ['rino', 'Ça fait beaucoup de soupe.', { mood: 'joie' }],
      ],
    },
  } },
}
