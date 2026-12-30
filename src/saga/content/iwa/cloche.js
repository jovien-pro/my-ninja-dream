// La ville de pierre, quêtes 5 à 8 : l'audience, la Douce, l'armure, et ce qu'on fait des trente-huit.
import { L } from './lieux.js'
import { roles, texts } from './siege.js'

const est = (fait, valeur) => ({ is: ['iwa.' + fait, valeur] })
const medaille = (quete, n) => ({ is: ['epreuve.iwa.' + quete, n] })
// La seconde épreuve de la quête donne toujours la médaille du milieu : la plus basse ne peut pas être gardée.
const imparfait = (quete) => ({ all: [{ flag: 'epreuve.iwa.' + quete }, { not: medaille(quete, 3) }] })

export const talks = {
  // ---------------------------------------------------------------- 5. L'audience
  'iwa.audience.guichet': { who: 'isuzu', start: 'a', nodes: {
    a: {
      say: [
        ['isuzu', 'Approchez. Vous savez signer ?'],
        ['hero', 'Mon nom, oui.'],
        ['isuzu', 'Avec les mains. L’accusé est sourd. On me l’a signalé de vive voix, en présence de l’accusé.'],
        ['hero', 'Depuis avant-hier. Il paraît que j’ai un accent.'],
        ['isuzu', 'Mitsu a traduit une amende par un compliment. Le condamné m’a remerciée et il n’a jamais payé. Elle ne traduira plus rien devant moi.', { mood: 'colère' }],
        ['hero', 'Elle m’en veut déjà.'],
        ['isuzu', 'Vous avez du galon, je vois. Ici, il donne droit à une chaise.', { if: { rank: 2 } }],
        ['isuzu', 'Vous m’avez promis de traduire même ce qui me fâche. J’ai apporté de quoi être fâchée.', { if: est('interprete', 'tout'), mood: 'ruse' }],
        ['isuzu', 'Article un, vous traduisez tout. Article deux, y compris les soupirs.'],
        ['hero', 'Ça se traduit comment, un soupir ?', { mood: 'doute' }],
        ['isuzu', 'On soupire. Article trois, vous n’avez pas d’avis. S’il vous en vient un, gardez-le pour la soupe.'],
      ],
      pick: [
        { text: 'Et si Dôgo ne dit rien ?', to: 'rien' },
        { text: '[Regarder le tricot descendre jusqu’au sol]', to: 'tricot' },
        { text: '[Soupirer]', to: 'soupir' },
      ],
    },
    rien: { say: [['isuzu', 'Alors vous ne dites rien non plus, mais dans sa langue. J’ai essayé dix minutes, une fois. J’ai fini par parler du temps.', { mood: 'doute' }]], to: 'fin' },
    tricot: {
      say: [
        ['isuzu', 'C’est une manche. Elle n’est pas trop longue. Il a de grands bras.'],
        ['hero', 'Qui ?'],
        ['isuzu', 'Ici, c’est moi qui pose les questions. C’est peint sur la porte.', { mood: 'peur', shot: 'close' }],
      ],
      to: 'fin',
    },
    soupir: { say: [['isuzu', 'Refusé. Celui-là était de vous.', { mood: 'ruse' }]], to: 'fin' },
    fin: {
      say: [
        ['isuzu', 'Le greffe est derrière. Mes gardes y ont laissé quatre rapports sur la même nuit. Il y en a un qui ment. Barrez-le.'],
        ['hero', 'Comment je sais lequel ?'],
        ['isuzu', 'Les trois autres sont d’accord entre eux. Ici, ça suffit à faire une vérité.', { mood: 'ruse' }],
        ['isuzu', 'Ensuite, la plainte, les reçus et le vieux registre, vous les portez à l’arène. Fermés. Si vous lisez, vous aurez un avis. Voyez article trois.'],
      ],
    },
  } },

  'iwa.audience.proces': { who: 'isuzu', start: 'a', nodes: {
    a: {
      say: [
        ['isuzu', 'Assis. Pas vous, Dôgo. Vous êtes l’accusé, vous restez debout.'],
        ['teppei', 'Il ne vous regardait pas, madame la présidente.'],
        ['isuzu', 'Interprète. C’est maintenant que vous servez.'],
        ['dogo', 'J’ai une voix, vous savez. Elle marche.'],
        ['isuzu', 'Elle marche jusqu’au marché. L’accusé dépose avec les mains. C’est le règlement, et ce sont mes oreilles.', { mood: 'colère' }],
        ['dogo', 'Avec les mains. Ici. La dernière fois, ça n’a pas beaucoup servi.', { mood: 'peine' }],
        ['hachiro', 'Quelle dernière fois ?'],
        ['isuzu', 'Teppei, la plainte. Vite.'],
        ['teppei', 'L’accusé a gravé, de nuit, trente-huit dalles de pierre publique. Article quatre cent douze.'],
        ['isuzu', 'Il y a quatre cents articles.'],
        ['teppei', 'C’est bien pour ça que personne ne respecte celui-là.', { mood: 'colère' }],
      ],
      to: 'pieces',
    },
    pieces: {
      say: [
        ['teppei', 'Pièces jointes. Trente-huit reçus de brosse. Et le registre d’il y a dix ans, où il manque une page.'],
        ['isuzu', 'Arrachée ?'],
        ['teppei', 'Découpée. Il reste une rangée de petits trous, très régulière. Comme si on avait piqué le bord avec une aiguille.', { mood: 'doute' }],
        ['isuzu', 'Passons.'],
        ['mokichi', 'Je préviens la cour, je ne tiendrai pas jusqu’au trente-huitième.', { mood: 'joie' }],
        ['isuzu', 'Mourez entre deux. Premier chef.'],
        ['teppei', 'Il faut lire l’inscription, madame la présidente. Sans l’inscription, c’est un caillou.'],
        ['isuzu', 'Les trente-huit ?'],
        ['teppei', 'À voix haute.'],
        ['dogo', 'Tape-moi l’épaule à chaque nom. Je ne les ai jamais vus sortir d’une bouche.', { mood: 'peur' }],
      ],
      pick: [
        { text: '[Poser la main sur son épaule]', to: 'main' },
        { text: 'Je vous dirai aussi comment elle les lit.', to: 'comment' },
      ],
    },
    main: {
      say: [
        ['teppei', 'L’interprète touche l’accusé. C’est permis ?'],
        ['isuzu', 'C’est de la traduction. Assis, Teppei.'],
      ],
      to: 'noms',
    },
    comment: { say: [['dogo', 'Comme une facture, je vois bien. Ça me va. Une facture, quelqu’un finit par la payer.', { mood: 'ruse' }]], to: 'noms' },
    noms: {
      say: [
        ['isuzu', '« Sahei, quarante ans. Il comptait en mangeant. »'],
        ['hachiro', 'Il comptait quoi ?'],
        ['isuzu', 'Ce n’est pas précisé. Deux. « Tomezô, soixante-trois ans. Il rendait les outils graissés. »'],
        ['gora', 'Ah, voilà quelqu’un de bien !', { mood: 'joie' }],
        ['isuzu', 'Trois. « Shimeko, trente et un ans. Elle détestait les lacets. »'],
        ['kinu', 'Quatre cents ryôs !', { mood: 'peur' }],
        ['isuzu', 'Qui enchérit ? On ne vend rien, ici.', { mood: 'colère' }],
        ['teppei', 'Madame la présidente, le troisième rang vient de s’asseoir.', { mood: 'doute' }],
        ['isuzu', 'C’est un gradin, Teppei.'],
        ['teppei', 'C’étaient des places debout.'],
        ['hachiro', 'Il est quelle heure ?'],
        ['teppei', 'Dix heures vingt.'],
        ['hachiro', 'Alors pourquoi je suis assis ?', { mood: 'peur', shot: 'wide' }],
      ],
      to: 'histoire',
    },
    histoire: {
      say: [
        ['isuzu', 'Silence. Vingt-deux. « Harue, vingt-neuf ans. Sa fille l’a mordue au pouce. »'],
        ['mitsu', 'Eh ! C’est notre histoire du soir, ça !', { mood: 'joie' }],
        ['isuzu', 'Je vous demande pardon ?'],
        ['mitsu', 'Vous la lisez mal, faut faire les voix ! Après, c’est le monsieur aux bras trop longs.'],
        ['isuzu', 'Vingt-trois. « Gosaku, cinquante-huit ans. Toutes ses manches étaient trop… »'],
        ['gora', 'Courtes ! J’ai trouvé avant vous !', { mood: 'joie' }],
        ['isuzu', 'Gosaku.', { mood: 'peine', shot: 'close' }],
        ['teppei', 'Vous l’avez déjà dit, madame la présidente.', { mood: 'doute' }],
        ['isuzu', 'Il met les mains dans ses poches, pour qu’on ne voie pas ses poignets. Je lui avais dit : donne-moi trois jours et de la laine, je te…', { mood: 'peine' }],
        ['dogo', 'Elle vient de sonner. Je l’ai dans les dents. Regarde-les.', { mood: 'peur', shot: 'wide' }],
        ['isuzu', 'Vingt-quatre.', { mood: 'calme' }],
        ['isuzu', 'J’ai perdu une maille. Je ne perds jamais de maille. Et qui a permis à ces gens de s’asseoir ?', { mood: 'doute' }],
        ['hachiro', 'Personne, madame la présidente. On se relève.'],
      ],
      pick: [
        { text: 'Madame la présidente, relisez le vingt-trois.', to: 'relire' },
        { text: 'Dôgo. Elle l’avait retrouvé.', to: 'avait' },
      ],
    },
    relire: {
      say: [
        ['isuzu', 'Il est coché. On ne relit pas ce qui est coché, on y passerait la nuit.'],
        ['dogo', 'Laisse. Tu vas le lui faire perdre deux fois dans la même matinée.', { mood: 'peine' }],
      ],
      to: 'toux',
    },
    avait: { say: [['dogo', 'Ses aiguilles se sont arrêtées. Tu as vu ? Même quand le plafond de la salle est tombé, elle avait fini son rang.', { mood: 'peine' }]], to: 'toux' },
    toux: {
      say: [
        ['dogo', 'Préviens-moi pour le trente-deux. Avant, pas après.', { mood: 'peur' }],
        ['isuzu', 'Trente-deux. « Ro… »'],
        ['dogo', 'Hrrrm. Khof. Hrrrrm.', { mood: 'ruse' }],
        ['isuzu', 'L’accusé vient de tousser sur le trente-deuxième chef.', { mood: 'colère' }],
        ['gora', 'Il a du coffre, pour un homme qui ne s’entend pas !', { mood: 'joie' }],
        ['dogo', 'C’est la poussière.', { mood: 'peine', shot: 'close' }],
        ['teppei', 'Il faut relire. Une dalle toussée n’est pas une dalle lue.'],
      ],
      pick: [
        { text: 'J’ai entendu, moi. C’est traduit.', to: 'traduit' },
        { text: '[Tousser aussi]', to: 'aussi' },
      ],
    },
    traduit: {
      say: [
        ['isuzu', 'Et que disait-elle, cette dalle ?'],
        ['hero', 'Qu’il sifflait.'],
        ['gora', 'J’aime bien les gens qui sifflent. On sait où ils sont.', { mood: 'joie' }],
        ['isuzu', 'Trente-trois.'],
      ],
      to: 'mains',
    },
    aussi: {
      say: [
        ['isuzu', 'C’est contagieux. Teppei, notez « poussière ». Trente-trois.'],
        ['gora', 'Vous voulez une pastille, vous deux ? J’en ai toujours sur moi. Je n’ai jamais mal à la gorge, pourtant.', { mood: 'joie' }],
      ],
      to: 'mains',
    },
    mains: {
      say: [
        ['mokichi', 'Trente-huit. J’ai tenu. C’est vexant.', { mood: 'épuisé' }],
        ['isuzu', 'L’accusé a la parole. Enfin, les mains.'],
        ['hero', 'Il dit qu’il y avait une mine. Sous vos pieds.'],
        ['gora', 'Je l’aurais vue, j’ai de grands pieds !', { mood: 'joie' }],
        ['hero', 'Il dit qu’il l’a sentie bouger, et qu’il est venu le crier ici. On l’a prié de se taire, et de le dire avec les mains.'],
        ['isuzu', 'C’est le règlement.', { mood: 'peur' }],
        ['hero', 'On lui avait trouvé un interprète.'],
        ['isuzu', 'Qui a traduit quoi ?'],
        ['hero', '« Il est fatigué. »', { mood: 'peine' }],
        ['hero', 'Et là, il y a un signe que je ne connais pas. La main à plat, qui tremble.', { mood: 'doute' }],
        ['mitsu', 'Moi non plus. Il nous l’a jamais fait.', { mood: 'peur' }],
        ['gora', 'Ça veut dire « dehors ».'],
        ['gora', 'Pourquoi je sais ça, moi ?', { mood: 'peur', shot: 'close' }],
        ['isuzu', 'Au fait. Reconnaît-il avoir gravé ces dalles, oui ou non ?'],
      ],
      pick: [
        { text: '« Oui. Je l’ai fait, et je recommencerai. »', to: 'coupable', do: { set: ['iwa.signe', 'coupable'] } },
        { text: '« Il regrette, pour la pierre. »', to: 'innocent', do: { set: ['iwa.signe', 'innocent'] } },
        { text: '[Chercher Mitsu des yeux]', to: 'mitsu' },
      ],
    },
    mitsu: {
      say: [['mitsu', 'Dis qu’il regrette. Dis qu’il a de la fièvre. Dis n’importe quoi, ils vont nous le prendre.', { mood: 'peur' }]],
      pick: [
        { text: '« Oui. Je l’ai fait, et je recommencerai. »', to: 'coupable', do: { set: ['iwa.signe', 'coupable'] } },
        { text: '« Il regrette, pour la pierre. »', to: 'innocent', do: { set: ['iwa.signe', 'innocent'] } },
      ],
    },
    coupable: {
      say: [
        ['isuzu', 'Voilà une phrase qui se juge.', { mood: 'épuisé' }],
        ['dogo', 'Tu l’as dit comme je l’ai dit ?'],
        ['hero', 'Au mot près.'],
        ['dogo', 'C’est la première fois que ça arrive entier.', { mood: 'joie' }],
        ['teppei', 'Trois membres du conseil réclament un bulletin neuf, madame la présidente. Ils disent qu’ils s’étaient trompés de case.', { mood: 'peur' }],
        ['mitsu', 'Bravo. Tu lui porteras la soupe, en exil.', { mood: 'colère' }],
      ],
      to: 'fin',
    },
    innocent: {
      say: [
        ['gora', 'Ah, vous voyez ! Il regrette !', { mood: 'joie' }],
        ['dogo', 'C’était plus long, avec les mains.', { mood: 'doute' }],
        ['hero', 'J’ai résumé.'],
        ['dogo', 'J’ai lu « regrette ». Je ne connais pas ce signe.', { mood: 'peine' }],
        ['mitsu', 'C’était très bien. J’aurais dit pareil.', { mood: 'joie' }],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['teppei', 'Monsieur Rikizo demande la parole. Il est déjà debout sur le banc de l’accusé.', { mood: 'peur' }],
        ['isuzu', 'Interprète, allez voir ce qu’il veut dire.'],
      ],
    },
  } },

  'iwa.carrier.intro': { who: 'teppei', start: 'a', nodes: {
    a: {
      say: [
        ['iwa.carrier', 'Ma journée ! Qui me la rend, ma journée ? Le greffier ? Il sait même pas tenir une pioche !', { mood: 'colère' }],
        ['teppei', 'Monsieur Rikizo, carrier, tient à signaler qu’il a perdu une journée de paie.'],
        ['hachiro', 'Ce n’est pas ce qu’il a crié.', { mood: 'ruse' }],
        ['teppei', 'J’ai reformulé. Il a aussi un projet pour l’interprète, avec un verbe que je ne trouve pas au dictionnaire.', { mood: 'doute' }],
        ['hachiro', 'Il va te réduire en gravier, quoi.'],
      ],
      pick: [
        { text: 'Dites-lui qu’on lui paiera sa journée.', to: 'payer' },
        { text: 'Demandez-lui à quel nom il s’est assis.', to: 'nom' },
      ],
    },
    payer: { say: [['teppei', 'Il répond… Non. Ça, je ne le reformule pas. Il y a des enfants.', { mood: 'peur' }]] },
    nom: { say: [['teppei', 'Il ne répond plus. Il descend du banc. Vite.', { mood: 'peur' }]] },
  } },
  'iwa.carrier.battu': { who: 'dogo', start: 'a', nodes: {
    a: {
      say: [
        ['iwa.carrier', '[Ses lèvres bougent. Aucun son.]', { mood: 'épuisé', shot: 'close', assis: { 'iwa.carrier': 'sol' } }],
        ['dogo', 'Arrête. Il parle, et personne ne le regarde. Attends, je lis.'],
        ['dogo', '« Au dix-septième, mes jambes se sont assises sans moi. »', { mood: 'peine', shot: 'close' }],
        ['dogo', 'Il voudrait savoir à qui on se plaint.'],
        ['teppei', 'Au guichet. Entre deux et quatre.'],
      ],
      pick: [
        { text: '[L’aider à se relever]', to: 'relever' },
        { text: '[S’asseoir à côté de lui]', to: 'asseoir' },
      ],
    },
    relever: { say: [['dogo', 'Il dit que tu tapes comme un éboulement. Chez un carrier, c’est poli.', { mood: 'joie', assis: { 'iwa.carrier': 'debout' } }]] },
    asseoir: { say: [['dogo', 'Il dit qu’il ne pleure pas. Je ne lis que les lèvres, alors je suis obligé de le croire.', { mood: 'peine', assis: { hero: 'sol' } }]] },
  } },

  'iwa.audience.verdict': { who: 'gora', start: 'a', nodes: {
    a: {
      say: [
        ['gora', 'Je vote la première, sinon je vais changer d’avis.'],
        ['isuzu', 'C’est à ça que sert un débat.'],
        ['gora', 'Dôgo. Regarde-moi, je vais doucement. Tu es le meilleur tailleur de la ville. Tu ne dors pas, tu manges debout, tu graves des gens que personne ne connaît.', { mood: 'peine' }],
        ['dogo', 'Je mange assis. Le dimanche.'],
        ['gora', 'Moi aussi, je dors mal. C’est caillou, avec sa question. J’ai cuit trois œufs, ce matin, pour être tranquille.', { if: est('gora.sait', 'question'), mood: 'doute' }],
        ['gora', 'Et toi, caillou, ne fais pas cette tête. Tu avais la même devant mon œuf.', { if: est('gora.sait', 'silence'), mood: 'doute' }],
        ['gora', 'Je vote contre lui. Qu’il s’arrête un peu. Il est fatigué, ça se voit.', { mood: 'peine', shot: 'close' }],
        ['dogo', 'Elle l’a dit pareil.', { mood: 'peine' }],
        ['hero', 'Pareil que qui ?', { mood: 'doute' }],
        ['dogo', 'Traduis, toi.'],
      ],
      pick: [
        { text: 'Dites-lui, Dôgo. Dites-lui ce qu’elle a perdu.', to: 'dire' },
        { text: '[Traduire le vote, mot pour mot]', to: 'mot' },
      ],
    },
    dire: {
      say: [
        ['dogo', 'Non. Ça sonnerait, et je l’aurais fait pleurer pour rien.', { mood: 'peine' }],
        ['gora', 'Qu’est-ce que vous complotez, là-bas ?', { mood: 'joie' }],
      ],
      to: 'question',
    },
    mot: {
      say: [
        ['dogo', 'Je l’avais lue. Elle articule très bien, Gôra.'],
        ['gora', 'C’est l’habitude. Avec le bruit qu’il y avait en bas, il fallait bien.', { mood: 'joie' }],
        ['gora', 'En bas de quoi ?', { mood: 'peur' }],
      ],
      to: 'question',
    },
    question: {
      say: [
        ['isuzu', 'Sept contre un. Quand il a dit qu’il recommencerait, trois voix ont changé de côté.', { if: est('signe', 'coupable'), mood: 'épuisé' }],
        ['isuzu', 'Quatre contre quatre. La neuvième voix, c’est la mienne, et je déteste qu’on la regarde.', { if: est('signe', 'innocent'), mood: 'ruse' }],
        ['isuzu', 'Je vous avais posé une question, interprète. À qui manquent-ils, vos trente-huit ?'],
      ],
      pick: [
        { text: 'Au gradin qui s’est assis tout seul, au troisième nom.', to: 'gradin' },
        { text: 'À quelqu’un qui sort toujours une cuillère de trop.', to: 'cuillere' },
        { text: 'À vous. Au vingt-trois, vos aiguilles se sont arrêtées.', to: 'maille' },
      ],
    },
    gradin: {
      say: [
        ['isuzu', 'Ils avaient mal aux jambes.', { mood: 'doute' }],
        ['hero', 'Tous ? Au même nom ?'],
        ['hachiro', 'Moi, c’étaient les genoux. Les deux.', { mood: 'peur' }],
      ],
      to: 'enveloppe',
    },
    cuillere: {
      say: [
        ['gora', 'Tiens, moi aussi ! C’est qu’elles se collent.', { mood: 'joie' }],
        ['isuzu', 'Continuez, interprète.', { mood: 'doute' }],
        ['hero', 'J’ai fini.', { mood: 'peine' }],
      ],
      to: 'enveloppe',
    },
    maille: {
      say: [
        ['isuzu', 'J’avais perdu une maille.', { mood: 'doute' }],
        ['teppei', 'Vous n’en perdez jamais, madame la présidente.', { mood: 'peur' }],
        ['isuzu', 'Merci, Teppei.', { mood: 'colère' }],
      ],
      to: 'enveloppe',
    },
    enveloppe: {
      say: [
        ['isuzu', 'Ce n’est pas une preuve. C’est pire, c’est un courant d’air. Teppei, l’enveloppe.', { mood: 'épuisé' }],
        ['teppei', '« À n’ouvrir qu’en cas de Dôgo. » C’est votre écriture, madame la présidente.'],
        ['isuzu', 'Je reconnais mes D. Donnez.'],
        ['isuzu', 'Elle est vide.', { mood: 'doute' }],
        ['teppei', 'Complètement ?'],
        ['isuzu', 'Une date. Un mardi, il y a dix ans.'],
        ['teppei', 'Et au dos ?'],
        ['isuzu', 'Au dos, il y a de la colle, Teppei.', { mood: 'colère' }],
        ['isuzu', 'C’est la semaine où j’ai commencé cette manche.', { mood: 'peur', shot: 'close' }],
      ],
      to: 'verdict',
    },
    verdict: {
      say: [
        ['isuzu', 'Il recommencerait, dit-il. Trois jours pour me prouver qu’il y a eu une mine. Sinon, c’est la route du haut, et on ne la redescend pas.', { if: est('signe', 'coupable') }],
        ['isuzu', 'Il regrette, selon l’interprète. C’est tiède, mais ça se vote. Trois jours pour me prouver qu’il y a eu une mine.', { if: est('signe', 'innocent'), mood: 'ruse' }],
        ['isuzu', 'Sinon, un an sur la route du haut. Il verra ses petits le dimanche.', { if: est('signe', 'innocent') }],
        ['dogo', 'Elle a dit combien ?'],
        ['hero', 'Trois jours.'],
        ['dogo', 'Bon. Il me faut une lampe.'],
      ],
    },
  } },

  'iwa.audience.gorge': { who: 'rino-iwa', start: 'a', nodes: {
    a: {
      say: [
        ['rino', 'Bois. C’est ce qui arrive quand on parle pour deux.'],
        ['hero', 'J’ai surtout mal aux doigts.'],
        ['rino', 'Quand ça a sonné, au vingt-trois, une dame pleurait à côté de moi. Elle a regardé son mouchoir, et elle s’en est servie pour essuyer le banc.', { mood: 'peine' }],
        ['hero', 'Tu as vu quelqu’un courir ?'],
        ['rino', 'Personne. Toute la ville était dans l’arène. La cloche est partie toute seule.', { mood: 'peur' }],
        ['rino', 'Trois voix, à cause de ta phrase. Il risque de ne jamais revenir. Et depuis, il marche plus droit.', { if: est('signe', 'coupable'), mood: 'doute' }],
        ['rino', 'Un an au lieu de toujours, grâce à ta phrase. Et depuis, il te regarde la bouche.', { if: est('signe', 'innocent'), mood: 'peine' }],
        ['hero', 'Il est quelle heure ?'],
        ['rino', 'Trente-neuf. La dame aux poireaux vient de poser son panier.'],
        ['dogo', 'Asseyez-vous, vous deux. Vous faites tache.', { assis: { hero: 'sol', rino: 'sol' } }],
        ['rino', 'Pose la main par terre. À plat. Comme sur un front.', { shot: 'wide' }],
        ['hero', 'Trois.', { mood: 'doute' }],
        ['rino', 'Attends.'],
        ['hero', 'Rien. Et trois. C’est bien plus fort que l’autre jour, sur la paroi.', { mood: 'peur', shot: 'close' }],
        ['dogo', 'D’habitude, la ville marche dessus.'],
      ],
      pick: [
        { text: 'Il y a quelqu’un, en bas.', to: 'quelqu' },
        { text: '[Frapper trois coups en retour]', to: 'retour' },
      ],
    },
    quelqu: { say: [['rino', 'Baisse la tête quand tu dis ça. Il lit.', { mood: 'peur' }]], to: 'fin' },
    retour: { say: [['dogo', 'J’ai essayé. Tous les jours, la première année. Ils ne répondent pas. Ils continuent, c’est tout. Ce sont des têtus.', { mood: 'peine' }]], to: 'fin' },
    fin: {
      say: [
        ['rino', 'C’est peut-être de l’eau.', { mood: 'doute' }],
        ['dogo', 'C’est sûrement de l’eau.'],
        ['hero', 'Oui. De l’eau.'],
        ['dogo', 'Rinô. Tu as combien de couvertures, dans ton sac ?', { mood: 'doute', shot: 'close' }],
        ['rino', 'Deux.'],
        ['dogo', 'L’auberge en prête ?', { mood: 'peur' }],
      ],
    },
  } },

  // ---------------------------------------------------------------- 6. La Douce
  'iwa.douce.corde': { who: 'enju', start: 'a', nodes: {
    a: {
      say: [
        ['enju', 'Trente et un mètres. Pardon. Trente. J’avais compté le nœud.'],
        ['enju', 'Et ça, ce sont des couvertures. Il y en a huit. Vous êtes deux.', { mood: 'doute' }],
        ['dogo', 'Il fait froid, en bas.', { mood: 'peur' }],
        ['enju', 'Et les six autres, c’est pour qui ?', { mood: 'doute' }],
        ['dogo', 'Je n’ai pas lu.', { mood: 'ruse', shot: 'close' }],
        ['hero', 'Et vous, Enju, vous descendez ?'],
        ['enju', 'Moi, je tiens le bout. Il faut quelqu’un au bout, c’est un vrai poste.', { mood: 'peur' }],
        ['dogo', 'Il descend ou il tient ?'],
        ['hero', 'Il tient.'],
        ['dogo', 'Tant mieux. Il s’excuserait à chaque marche.', { mood: 'ruse' }],
        ['enju', 'Cent quatre maisons. J’ai signé tous les plans. Si je vais là-dessous, je vais les entendre peser.', { mood: 'peur' }],
        ['dogo', 'Moi, ça ne me gênera pas.', { mood: 'ruse' }],
        ['enju', 'La vraie carte, sans la chèvre. Un puits, six galeries. La tache sur la troisième, ce n’est pas un lac. C’est moi, hier soir.', { mood: 'peine' }],
      ],
      pick: [
        { text: 'Faites au moins trois marches avec nous.', to: 'marches' },
        { text: 'Elles tiendront combien de temps, vos maisons ?', to: 'temps' },
      ],
    },
    marches: {
      say: [
        ['enju', 'Une. Deux.', { mood: 'peur' }],
        ['enju', 'Deux et demie. C’est déjà un relevé. Je remonte.', { mood: 'joie' }],
      ],
      to: 'signal', do: { bond: ['enju', 1] },
    },
    temps: { say: [['enju', 'J’ai une date. Elle ne me plaisait pas, alors j’ai tout recalculé. J’ai obtenu la même, avec l’heure.', { mood: 'peur' }]], to: 'signal' },
    signal: {
      say: [
        ['enju', 'Un coup sur la corde, tout va bien. Deux, je tire.'],
        ['hero', 'Et trois ?'],
        ['dogo', 'Trois, c’est pris.', { mood: 'peine', shot: 'close' }],
        ['teppei', 'Pour information, je garde ce scellé. Très attentivement. De l’autre côté du mur.', { mood: 'ruse' }],
        ['teppei', 'Vous siégez, vous pourriez m’ordonner de regarder ailleurs. Je vous épargne la phrase.', { if: { rank: 3 }, mood: 'ruse' }],
        ['dogo', 'Passe devant. Quand tes mains disent « marche », je sais qu’il y a une marche.', { if: est('signe', 'coupable'), mood: 'joie' }],
        ['dogo', 'Passe devant. S’il y a un trou, tes mains me disent « trou ». Pas « légère surprise ».', { if: est('signe', 'innocent'), mood: 'ruse' }],
      ],
    },
  } },

  'iwa.douce.pompe': { who: 'dogo', start: 'a', nodes: {
    a: {
      say: [
        ['dogo', 'Trois salles, et tu n’as rien fait tomber. Mon premier mois ici, j’ai cassé une échelle, un seau et un cousin.', { if: medaille('douce', 3), mood: 'joie' }],
        ['dogo', 'Tu as du plâtre jusque dans les oreilles. Enfin. Ce n’est pas moi qui vais m’en plaindre.', { if: medaille('douce', 1), mood: 'ruse' }],
        ['dogo', 'Approche la lampe. C’est ici.'],
        ['hero', 'On dirait quelqu’un, juste derrière la tôle.', { mood: 'peur' }],
        ['dogo', 'C’est un bidon.'],
        ['dogo', 'L’eau le remplit, la soupape claque. Trois fois. Il se vide, ça fait le silence. C’est une pompe.'],
        ['hero', 'Toute seule ? Depuis tout ce temps ?', { mood: 'doute' }],
        ['dogo', 'C’est Harue. Il n’y avait qu’elle pour souder comme ça. On dirait du beurre étalé par un enfant.', { mood: 'joie' }],
        ['dogo', 'Je crois que je le savais. Un homme qui tape, ça fatigue. Celui-là n’a jamais ralenti.', { mood: 'peine' }],
        ['hero', 'Vous ne m’avez rien dit.'],
        ['dogo', 'Tu portais huit couvertures.', { mood: 'peine' }],
      ],
      to: 'porte',
    },
    porte: {
      say: [
        ['dogo', 'Au bout, il y a une porte. J’ai frappé.'],
        ['hero', 'Et alors ?'],
        ['dogo', 'Et alors je suis sourd. Toi, tu as des oreilles. Va me dire.', { mood: 'ruse' }],
        ['hero', 'Dôgo. Ça fait dix ans.', { mood: 'peine' }],
        ['dogo', 'Je sais compter. Écoute quand même.', { mood: 'peur', shot: 'close' }],
      ],
      pick: [
        { text: '[Coller l’oreille à la porte, longtemps]', to: 'long' },
        { text: 'Il n’y a que la pompe, Dôgo.', to: 'court' },
      ],
    },
    long: {
      say: [
        ['hero', 'Rien. J’ai attendu trois fois qu’elle se taise, pour bien entendre.', { mood: 'peine' }],
        ['dogo', 'Trois fois. Moi, j’aurais arrêté à deux.', { mood: 'peine' }],
      ],
      to: 'boite', do: { bond: ['dogo', 1] },
    },
    court: {
      say: [
        ['dogo', 'Tu n’as même pas bougé.', { mood: 'doute' }],
        ['hero', 'J’entends d’ici.'],
        ['dogo', 'Ça doit être pratique.', { mood: 'peine' }],
      ],
      to: 'boite',
    },
    boite: {
      say: [
        ['dogo', 'Les manches, dans les fentes, c’est contre le mauvais air. On bouche, on se couche derrière, on respire peu, et on attend les pioches.', { mood: 'peine' }],
        ['hero', 'Elles se sont arrêtées.', { mood: 'peine', shot: 'close' }],
        ['dogo', 'Oui.', { mood: 'peine' }],
        ['dogo', 'Il y a une boîte à casse-croûte, sous le bidon. Posée pour quelqu’un qui aurait suivi le bruit.'],
        ['hero', 'C’est du papier. Des feuilles de paie, écrites derrière.'],
        ['dogo', 'Trente-huit personnes qui s’ennuient. Ne lis pas ici. Viens sous la cheminée, il me faut du jour sur ta bouche.', { mood: 'peur' }],
      ],
      do: { give: 'lettres-iwa' },
    },
  } },

  'iwa.douce.lettres': { who: 'dogo', start: 'a', nodes: {
    a: {
      say: [
        ['dogo', 'Lis tout. Même les fautes.'],
        ['hero', '« Jour 1. Mardi, onze heures quarante, la galerie est tombée. Pas de blessé. Tomezô a dit : tout le monde s’assoit une minute, et on réfléchit. »'],
        ['dogo', 'Un mardi. Comme dans l’enveloppe d’Isuzu.', { mood: 'doute' }],
        ['hero', 'Et onze heures quarante.'],
        ['dogo', 'Et une minute, assis.', { mood: 'peur' }],
        ['dogo', 'Continue.'],
        ['hero', '« Casse-croûte : navet. Si on y reste, que ce soit écrit quelque part, c’était du navet. Et ça manquait de sel. »', { mood: 'joie' }],
        ['hero', 'Les enfants de l’école ont fait la même tête.', { if: { done: 'iwa.gamelles' }, mood: 'joie' }],
        ['dogo', 'Sahei. Il aurait compté les morceaux.', { mood: 'joie' }],
        ['hero', '« Dix-sept morceaux. »', { mood: 'joie' }],
        ['dogo', 'Voilà.'],
        ['hero', '« La lampe trois est cassée, ce n’est pas moi. » En dessous, une autre main : « C’est lui. » Et sept signatures.', { mood: 'joie' }],
        ['hero', '« Le nouveau siffle. Il connaît deux notes. On lui a demandé d’arrêter, il a dit que c’était ça ou pleurer. On lui a demandé de continuer. »', { mood: 'peine' }],
        ['dogo', 'Rokuta. Sa première semaine.', { mood: 'peine' }],
      ],
      pick: [
        { text: 'On peut s’arrêter là pour aujourd’hui.', to: 'arreter' },
        { text: '[Passer directement au neuvième jour]', to: 'sauter' },
      ],
    },
    arreter: { say: [['dogo', 'Cet escalier, je le descends toutes les nuits dans ma tête. Je ne le referai pas demain. Lis.', { mood: 'colère' }]], to: 'neuf' },
    sauter: {
      say: [
        ['dogo', 'Tu en sautes.', { mood: 'doute' }],
        ['hero', 'Des scores de dames. Huit jours de scores de dames.'],
        ['dogo', 'Harue gagnait ?'],
        ['hero', 'Il y a une pétition contre elle.', { mood: 'joie' }],
      ],
      to: 'neuf',
    },
    neuf: {
      say: [
        ['hero', '« Jour 9. On dort par six. Harue a fait une pompe qui tape à notre place. On l’appelle le trente-neuvième. Il ne dort jamais et il ne se plaint pas du navet. »'],
        ['hero', 'La suite parle de Kota.', { mood: 'doute' }],
        ['dogo', 'Alors tu replies. C’est son courrier.'],
        ['hero', 'Jour 19. Il n’y a que deux lignes.', { mood: 'peur' }],
        ['dogo', 'C’est l’écriture de qui ?'],
        ['hero', 'Ça change à chaque mot. Ils ont fait passer le crayon.', { mood: 'peine' }],
      ],
      pick: [
        { text: '[Lire]', to: 'lire' },
        { text: '[Lui donner la feuille]', to: 'donner' },
      ],
    },
    lire: {
      say: [
        ['hero', '« Rendez son gant à Dôgo. »'],
        ['dogo', 'Et l’autre ?'],
        ['hero', '« Il avait bien entendu. »', { mood: 'peine', shot: 'close' }],
        ['dogo', 'Redis. J’ai raté le dernier mot.', { mood: 'doute' }],
        ['hero', 'Entendu.'],
        ['dogo', 'Non. Je ne l’avais pas raté.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'bouge',
    },
    donner: {
      say: [
        ['dogo', '« Rendez son gant à Dôgo. » Dix-neuf jours là-dessous, et ils s’occupent d’un gant.', { mood: 'joie' }],
        ['dogo', '« Il avait bien entendu. »', { mood: 'peine', shot: 'close' }],
        ['dogo', 'Retourne-toi une minute. Je ne sais pas si je fais du bruit.', { mood: 'peine' }],
      ],
      to: 'bouge',
    },
    bouge: {
      say: [
        ['dogo', 'Ça bouge.', { mood: 'peur' }],
        ['hero', 'Je n’entends rien.'],
        ['dogo', 'Moi non plus. Cours.', { mood: 'peur' }],
      ],
    },
  } },

  'iwa.douce.enfants': { who: 'mitsu', start: 'a', nodes: {
    a: {
      say: [
        ['mitsu', 'On a pas suivi. On était là avant.', { mood: 'ruse' }],
        ['kota', 'On a suivi.'],
        ['enju', 'J’ai senti trois coups sur la corde ! Je sais que c’est pris. J’ai tiré quand même !', { mood: 'peur' }],
        ['dogo', 'Jusqu’où, vous deux ?', { mood: 'colère' }],
        ['mitsu', 'Nulle part.'],
        ['kota', 'Jusqu’au tableau. Celui des tours, avec Sahei qui dort en premier. Comme quand tu racontes.', { mood: 'doute' }],
        ['mitsu', 'C’est un décor. C’est lui qui l’a fabriqué, pour nous. La nuit. Hein que t’en es capable ?', { mood: 'peur' }],
        ['dogo', 'Donne-leur leur courrier.', { mood: 'peine' }],
        ['hero', 'Mitsu. Il y a une ligne pour toi.'],
        ['mitsu', 'Personne m’écrit.', { mood: 'doute' }],
        ['hero', '« Pour Mitsu, quand elle saura lire. Ta mère triche aux dames et j’ai laissé faire. Surveille-toi. Je crois que c’est dans le sang. Papa. »'],
        ['hero', 'Et en dessous, une autre main. « Je ne triche pas. J’anticipe. »', { mood: 'joie' }],
        ['mitsu', 'C’est moi qui dis ça.', { mood: 'peur', shot: 'close' }],
        ['kota', 'Et moi ?'],
      ],
      to: 'kota',
    },
    kota: {
      say: [
        ['hero', '« Kota a trois mois. Dans son berceau, il tape du pied. Trois coups, il souffle, trois coups. On lui a pris son rythme pour appeler. On le lui rendra. »', { mood: 'peine' }],
        ['dogo', 'Qui tape, là ?', { mood: 'doute' }],
        ['hero', 'C’est Kota.'],
        ['dogo', 'Je croyais qu’il l’avait appris du sol.', { mood: 'doute' }],
        ['kota', 'C’est le sol qui l’a appris de moi.', { shot: 'close' }],
        ['mitsu', 'C’était pas une histoire.', { mood: 'peine' }],
        ['dogo', 'Non.'],
        ['mitsu', 'Tu l’avais dit.'],
        ['dogo', 'Oui.'],
        ['kota', 'Et les voix que tu fais, c’étaient les vraies ?', { mood: 'doute' }],
        ['dogo', 'Les dernières que j’ai entendues. Je les répète tous les soirs, pour ne pas les perdre.', { mood: 'peine' }],
        ['dogo', 'Sauf Rokuta. Quand il est arrivé, j’étais déjà sourd. Lui, je l’invente.', { mood: 'peine' }],
      ],
      to: 'pli',
    },
    pli: {
      say: [
        ['hero', 'Il en reste une, pliée à part. « Pour ma mère. Elle est grande, vous ne pouvez pas la rater. »'],
        ['mitsu', 'Gôra.', { mood: 'peur' }],
        ['kota', 'Lis-la.'],
        ['mitsu', 'On lit pas le courrier des gens.', { mood: 'colère' }],
        ['dogo', 'Elle ne sait même pas qu’elle attend une lettre. Si on ne la lit pas ce soir, il n’aura peut-être parlé à personne.', { mood: 'peine' }],
      ],
      pick: [
        { text: '[L’ouvrir et la lire à voix haute]', to: 'lue', do: { set: ['iwa.lettre', 'lue'] } },
        { text: '[La ranger avec le courrier à livrer]', to: 'gardee', do: { set: ['iwa.lettre', 'gardee'] } },
      ],
    },
    lue: {
      say: [
        ['rokuta', '« Dis à maman que j’ai pas eu peur. C’est faux mais dis-lui. »', { mood: 'peine', shot: 'close' }],
        ['rokuta', '« J’avais juré qu’en bas, il fait chaud. C’est faux aussi. Qu’elle mette l’écharpe. J’ai froid au cou. »', { mood: 'peine' }],
        ['kota', 'On lui dit que c’est faux, ou on lui dit pas ?', { mood: 'doute' }],
        ['mitsu', 'Il veut qu’on dise le faux, et il écrit que c’est faux. Même moi, je saurais pas le traduire.', { mood: 'peine' }],
        ['dogo', 'On lui dira tout. Elle triera.'],
      ],
      to: 'fin',
    },
    gardee: {
      say: [
        ['mitsu', 'Voilà. Y a une adresse, on livre.', { mood: 'joie' }],
        ['dogo', 'Et si elle ne se rappelle jamais qu’elle a un fils ?', { mood: 'doute' }],
        ['hero', 'Alors je repasserai.'],
        ['dogo', 'Souvent ?'],
        ['hero', 'C’est sur ma tournée.'],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['kota', 'On va montrer les feuilles à la présidente ?'],
        ['dogo', 'Elle les lira. Elle pleurera. Ça sonnera, et elle me demandera ce que c’est que ces papiers.', { mood: 'épuisé' }],
        ['hero', 'Il faut la faire taire d’abord.'],
        ['kota', 'La présidente ?', { mood: 'peur' }],
        ['hero', 'La cloche, Kota.', { mood: 'joie' }],
        ['dogo', 'Dès que je passe devant la forge, j’ai mal aux dents. Je croyais que c’était l’âge.', { mood: 'doute' }],
      ],
    },
  } },

  // ---------------------------------------------------------------- 7. L'armure
  'iwa.armure.cle': { who: 'yone', start: 'a', nodes: {
    a: {
      say: [
        ['yone', 'Trente-huit. Astiqués le lundi. Ne demande pas.'],
        ['hero', 'Rien n’y pend jamais ?'],
        ['yone', 'Un torchon, une fois. J’ai eu l’impression de m’asseoir sur quelqu’un.', { mood: 'doute' }],
        ['yone', 'Ton wagon fleurit. La nuit, il roule jusqu’à ce mur. Je le remets. Il revient.', { if: { is: ['iwa.wagon.sort', 'garde'] }, mood: 'ruse' }],
        ['yone', 'Ton wagon sonne, au-dessus de la porte. Il a réveillé un voisin. Celui de l’arène.', { if: { is: ['iwa.wagon.sort', 'fonte'] }, mood: 'ruse' }],
        ['hero', 'Et la cheminée du fond ? Elle fume quand ?'],
        ['yone', 'Jamais.'],
        ['hero', 'Dans une forge.'],
        ['yone', 'J’ai remarqué. Un hiver. Ensuite, j’ai eu à faire.', { mood: 'peur' }],
        ['yone', 'Les frères Kanamono aussi. Ils achètent le bronze au poids. J’ai dit : pas de bronze ici. Ils ont regardé la cheminée.', { mood: 'colère' }],
        ['yone', 'J’ai la clé. J’ai mis une étiquette dessus. « Ne sert à rien. »', { mood: 'doute', shot: 'close' }],
        ['hero', 'C’est la seule qui brille.', { if: { flag: 'iwa.etiquettes' } }],
      ],
      pick: [
        { text: 'Donnez-la-moi.', to: 'donner' },
        { text: 'Vous préférez ouvrir vous-même ?', to: 'ouvrir' },
        { text: '[Tendre la main sans rien dire]', to: 'tendre' },
      ],
    },
    donner: { say: [['yone', 'Non.', { mood: 'colère' }], ['yone', 'Si. Vite. Avant que je trouve quelque chose à balayer.', { mood: 'peur' }]], to: 'fin' },
    ouvrir: {
      say: [
        ['yone', 'Je tiens le feu.'],
        ['hero', 'Il est éteint.'],
        ['yone', 'C’est là qu’il faut le surveiller.', { mood: 'peur' }],
      ],
      to: 'fin',
    },
    tendre: { say: [['yone', 'Tiens. Elle pèse. Ce n’est pas le fer.', { mood: 'peine' }]], to: 'fin' },
    fin: {
      say: [
        ['yone', 'Gôra y va, le soir. Elle dit qu’elle range. Elle ressort en chantant, et c’est pire que d’habitude.'],
        ['hero', 'Vous ne l’avez jamais suivie ?'],
        ['yone', 'Fumée.', { mood: 'peine' }],
      ],
    },
  } },

  'iwa.armure.corde': { who: 'gora', start: 'a', nodes: {
    a: {
      say: [
        ['gora', 'Vous voilà. J’ai ciré l’armure. Je trouvais ça plus correct.'],
        ['hero', 'Vous nous attendiez ?'],
        ['gora', 'Yone sait tout faire, sauf mentir. Je lui ai demandé l’heure, elle a pleuré.', { mood: 'peine' }],
        ['gora', 'Tiens, lis, je n’ai pas de secrets.'],
        ['hero', '« Si quelqu’un touche à la cloche, arrête-le. Ne demande pas pourquoi. Tu me remercieras. »', { mood: 'doute' }],
        ['gora', 'C’est mon écriture. Mes R, on dirait des chaises. Je me fais confiance, je n’ai pas mieux.'],
        ['hero', 'Je les ai déjà vus, vos R. En bas. Au bout d’un ordre.', { mood: 'peur' }],
        ['gora', 'Un ordre de quoi ?', { mood: 'doute' }],
        ['dogo', 'Gôra. Il fait beau.', { mood: 'peur' }],
        ['gora', 'On est dans une cheminée, Dôgo.', { mood: 'joie' }],
      ],
      pick: [
        { text: 'Et si celle qui a écrit ça s’était trompée ?', to: 'trompee' },
        { text: 'Vous n’avez jamais eu envie de savoir ?', to: 'envie' },
        { text: '[Regarder la cloche de près]', to: 'cloche' },
      ],
    },
    trompee: { say: [['gora', 'Elle me connaît depuis cinquante ans. Toi, depuis mardi.', { mood: 'doute' }]], to: 'corde' },
    envie: { say: [['gora', 'Tous les soirs. Je m’assieds là, je la regarde, et je relis. « Ne demande pas. » Tu crois que j’écrirais ça pour rigoler ? Moi ?', { mood: 'peine' }]], to: 'corde' },
    cloche: {
      say: [
        ['hero', 'Il y a des bords de casques, dans le bronze. Et des anses de lampes.', { mood: 'peur' }],
        ['gora', 'C’est joli, hein ? On dirait des écailles.', { mood: 'joie' }],
      ],
      to: 'corde',
    },
    corde: {
      say: [
        ['dogo', 'J’ai une phrase. Une seule. Laisse-moi arriver au bout.', { mood: 'peur' }],
        ['gora', 'Après, Dôgo. Promis.', { mood: 'peine' }],
        ['gora', 'D’habitude, elle part toute seule. Il suffit que quelqu’un pleure un peu fort, en bas. Ce soir, je l’aide.', { mood: 'peine' }],
        ['hero', 'Et vous, elle ne vous fait rien ?', { mood: 'doute' }],
        ['gora', 'J’ai du coton. Une fois, je l’ai oublié. Je suis redescendue sans savoir ce que j’étais montée faire.'],
        ['gora', '[Elle tire la corde. Un seul coup.]', { shot: 'wide' }],
        ['dogo', 'Sous nos pieds. Ça s’ouvre.', { mood: 'peur' }],
        ['teppei', 'Le rempart ! Il s’ouvre en deux ! Et des messieurs avec des crochets entrent par le milieu !', { mood: 'peur' }],
        ['gora', 'Mes murs !', { mood: 'colère' }],
        ['gora', 'Non. C’est écrit, je reste. Vas-y, toi. Il y a des gens qui dorment, là-bas.', { mood: 'peur' }],
        ['hero', 'Et Dôgo ?'],
        ['gora', 'Il ne bouge pas d’ici. Fais vite, caillou. Je ne voudrais pas avoir à commencer par lui.', { mood: 'peine', shot: 'close' }],
      ],
    },
  } },

  'iwa.armure.mur': { who: 'hachiro', start: 'a', nodes: {
    a: {
      say: [
        ['hachiro', 'On ne passe pas ! Ah. Toi, passe. Baisse la tête.', { mood: 'colère' }],
        ['teppei', 'Ils sont trente. J’ai vérifié si c’était interdit. C’est interdit. Ils continuent.', { mood: 'peur' }],
        ['hero', 'C’est qui, « ils » ?'],
        ['hachiro', 'Les frères Kanamono, et tous leurs cousins. D’habitude, ils achètent. Ce soir, ils ont oublié cette partie-là.', { mood: 'ruse' }],
        ['enju', 'Quatre mètres vingt de trou. J’ai mesuré pendant qu’ils entraient. Il y en a un qui m’a tenu le mètre.', { mood: 'peur' }],
        ['hero', 'Ils veulent quoi ?'],
        ['hachiro', 'Le gong du poste. Du bronze, en veux-tu, en voilà. Ils ont apporté la charrette.', { mood: 'colère' }],
        ['rino', 'Et le petit frère crie : « Le gong d’abord, la cloche après ! » Ils savent, pour la cloche.', { mood: 'peur' }],
        ['hero', 'Elle est à la forge. Avec Dôgo.', { mood: 'peur' }],
        ['teppei', 'On pourrait leur laisser le gong. Le temps qu’ils le chargent…', { mood: 'doute' }],
        ['hachiro', 'Il sonne à six heures du soir. À six heures, les gens sortent sur le pas de leur porte. Ils regardent le bout de la rue. Et ils rentrent.', { mood: 'peine' }],
        ['hachiro', 'Je n’ai jamais su qui ils attendaient. Mais on ne le charge pas.', { mood: 'peine', shot: 'close' }],
        ['hero', 'Les poutres qui le tiennent. C’est du bois de mine.'],
        ['enju', 'Alors on ne leur laisse pas les poutres non plus.', { mood: 'colère' }],
        ['hachiro', 'La sergente prend le milieu. Ne lui donnez pas d’ordre, elle les mange.', { if: { flag: 'iwa.biquette' }, mood: 'joie' }],
        ['hachiro', 'Le caporal prend le milieu. C’est la chèvre. Elle a plus d’ancienneté que toi.', { if: { not: 'iwa.biquette' }, mood: 'ruse' }],
      ],
      pick: [
        { text: 'Hachiro, c’est votre mur. On fait comment ?', to: 'mur', do: { set: ['iwa.mur', 'hachiro'] } },
        { text: 'Enju, restez derrière moi.', to: 'derriere', do: { set: ['iwa.mur', 'enju'] } },
        { text: '[Prendre le maillet et frapper le gong]', to: 'gong', do: { set: ['iwa.mur', 'gong'] } },
      ],
    },
    mur: {
      say: [
        ['hachiro', 'On… Attends. On ne m’a jamais demandé ça.', { mood: 'doute' }],
        ['hachiro', 'Teppei à gauche. Celle qui n’a pas de sandales à droite. Toi, devant la brèche. Et on ne casse rien, c’est moi qui balaie.', { mood: 'colère' }],
      ],
    },
    derriere: {
      say: [
        ['enju', 'Derrière vous à combien ?', { mood: 'peur' }],
        ['hero', 'Deux pas.'],
        ['enju', 'Un et demi. Je préfère.', { mood: 'peur' }],
      ],
    },
    gong: {
      say: [
        ['hachiro', 'Il n’est pas six heures !', { mood: 'colère' }],
        ['rino', 'Non. Mais regarde la rue.', { mood: 'doute', shot: 'wide' }],
        ['hachiro', 'Ils sortent quand même. En chemise. Avec des poêles.', { mood: 'joie' }],
      ],
    },
  } },

  'iwa.gora.intro': { who: 'gora', start: 'a', nodes: {
    a: {
      say: [
        ['gora', 'Pas une pierre de perdue. On me l’a crié de la rue, en riant. Ça m’a fait plaisir. Et puis je me suis rappelé que tu revenais.', { if: medaille('armure', 3), mood: 'peine' }],
        ['gora', 'De la porte, j’ai vu le mur. Enfin, l’endroit du mur. Tu tiens debout, toi, c’est l’essentiel.', { if: imparfait('armure'), mood: 'doute' }],
        ['gora', 'J’ai entendu le gong. Je suis allée jusqu’à la porte, voir qui rentrait. Il n’y avait personne.', { if: est('mur', 'gong'), mood: 'peine' }],
        ['hero', 'Le gong est tombé sur l’aîné des Kanamono. Il tapait, là-dessous. Tout le monde a soulevé.'],
        ['gora', 'Évidemment. Quand ça tape, on creuse.', { mood: 'calme' }],
        ['dogo', 'Redis-le.', { mood: 'peur', shot: 'close' }],
        ['gora', 'Quoi ? Que ça creuse, quand ça tape ? Un enfant sait ça. Tu es tout blanc, Dôgo.', { mood: 'doute' }],
        ['gora', 'En t’attendant, il m’a dit quatre fois qu’il faisait beau. Dès qu’il lève un bras, je me lève aussi. Il a quelque chose, Dôgo ?', { mood: 'doute' }],
        ['hero', 'Il a une phrase à vous dire.'],
        ['gora', 'Après.', { mood: 'peur' }],
        ['gora', 'J’ai froid partout, sauf à l’épaule gauche. C’est la seule qui soit rembourrée.', { mood: 'doute' }],
        ['gora', 'J’ai balayé. Je ne voudrais pas que tu glisses.', { mood: 'peine' }],
      ],
      pick: [
        { text: 'Rien ne nous oblige à faire ça.', to: 'oblige' },
        { text: '[Poser sa sacoche loin d’elle, contre le mur]', to: 'sacoche' },
      ],
    },
    oblige: { say: [['gora', 'Si. Moi.', { mood: 'peine' }]], to: 'fin' },
    sacoche: { say: [['gora', 'Tu as raison. S’il y a du courrier dedans, il ne faut pas l’abîmer.', { mood: 'peine' }]], to: 'fin' },
    fin: { say: [['gora', 'Je ne tape pas fort. Non, ce n’est pas vrai. Excuse-moi d’avance.', { mood: 'peine', shot: 'close' }]] },
  } },

  'iwa.gora.moitie': { who: 'gora', start: 'a', nodes: {
    a: {
      say: [
        ['hero', 'Votre coton. Il est tombé.', { mood: 'peur' }],
        ['gora', 'On faisait quoi, caillou ?', { mood: 'calme', shot: 'close' }],
        ['gora', 'Mais tu saignes ! Qui t’a fait ça ? Donne-moi son nom, je vais aller lui parler, moi.', { mood: 'colère' }],
      ],
      pick: [
        { text: 'Vous.', to: 'vous' },
        { text: 'Une marche. Ce n’est rien.', to: 'marche' },
      ],
    },
    vous: { say: [['gora', 'Ha ! Elle est bonne. Moi, taper sur quelqu’un qui m’arrive au coude.', { mood: 'joie' }]], to: 'oeuf' },
    marche: { say: [['gora', 'C’est toujours une marche. Tu es comme… Non, rien. Je l’avais sur la langue.', { mood: 'doute' }]], to: 'oeuf' },
    oeuf: {
      say: [
        ['gora', 'Tiens, j’ai un œuf. J’en cuis toujours un de trop. Mange, tu n’as pas de couleurs.', { mood: 'joie' }],
        ['gora', 'C’est quoi, ce papier que j’ai dans la main ?', { mood: 'doute' }],
        ['hero', 'Ne le lisez pas.', { mood: 'peur' }],
        ['gora', 'C’est mon écriture, je ne vais pas me gêner. « Si quelqu’un touche à la cloche… »'],
        ['gora', 'Ah.', { mood: 'peine', shot: 'close' }],
        ['gora', 'C’est toi. Zut. Pose l’œuf, caillou, je ne voudrais pas l’écraser.', { mood: 'peine' }],
      ],
      to: 'encore',
    },
    encore: {
      say: [
        ['dogo', 'Elle sonne encore ! Je l’ai jusque dans les genoux !', { mood: 'peur' }],
        ['gora', 'On faisait quoi, caillou ?', { mood: 'calme', shot: 'close' }],
      ],
      pick: [
        { text: 'On rentrait. Venez, j’ai laissé une soupe sur le feu.', to: 'rentrer' },
        { text: '[Lui prendre la lettre des mains]', to: 'prendre' },
        { text: 'On mangeait un œuf.', to: 'manger' },
      ],
    },
    rentrer: { say: [['gora', 'Bonne idée. Passe devant, je… Attends. J’ai un papier dans la main.', { mood: 'doute' }]], to: 'relire' },
    prendre: { say: [['gora', 'Doucement ! C’est à moi, ça. C’est mon écriture. Qu’est-ce qu’elle me veut, mon écriture ?', { mood: 'doute' }]], to: 'relire' },
    manger: { say: [['gora', 'Il n’y en a qu’un. J’en cuis deux, d’habitude. Où est passé l’autre ? Et c’est quoi, ce papier ?', { mood: 'peur' }]], to: 'relire' },
    relire: {
      say: [
        ['gora', '« … arrête-le. »', { mood: 'peine' }],
        ['gora', 'Pourquoi j’ai déjà mal aux mains ?', { mood: 'peur', shot: 'close' }],
        ['hero', 'Dôgo ! Elle ne va jamais s’arrêter !', { mood: 'peur' }],
        ['dogo', 'Laquelle ?'],
        ['dogo', 'Occupe-toi de celle d’en bas. Je monte.', { mood: 'colère' }],
        ['gora', 'Dôgo, descends de là ! Elle sonne, tu vas te casser les oreilles !', { mood: 'peur', shot: 'wide' }],
        ['dogo', 'Je n’entends rien.', { mood: 'joie' }],
      ],
    },
  } },

  'iwa.gora.tombe': { who: 'gora', start: 'a', nodes: {
    a: {
      say: [
        ['gora', 'Attends. Attends, caillou. Je n’ai plus de jambes.', { mood: 'épuisé' }],
        ['gora', 'Il s’est arrêté, le bruit. Comme quand le voisin arrête de scier.', { mood: 'doute', shot: 'wide' }],
        ['dogo', 'C’est très lourd. Est-ce que quelqu’un regarde en bas ? Je vais le lâcher.'],
        ['hero', 'Il l’a décroché.', { mood: 'joie' }],
        ['gora', 'À la main ? Pendant qu’elle sonnait ? Il n’est pas bien, lui.', { mood: 'peur' }],
        ['gora', 'C’est écrit que je dois t’arrêter, Dôgo.', { mood: 'peine' }],
        ['dogo', 'Vas-y.'],
        ['gora', 'J’ai mal à l’épaule.', { mood: 'peine', shot: 'close' }],
        ['hero', 'Elle s’est fendue. Il y a quelque chose de rouge qui dépasse.', { mood: 'doute' }],
      ],
      pick: [
        { text: '[Ramasser ce qui est tombé]', to: 'ramasser' },
        { text: 'Ne bougez pas, vous êtes peut-être en train de saigner.', to: 'saigner' },
      ],
    },
    ramasser: { say: [['gora', 'Laisse, ce n’est rien. C’est ce qui rembourre.', { mood: 'épuisé' }]], do: { give: 'echarpe-iwa' } },
    saigner: { say: [['gora', 'Je ne saigne pas en laine, quand même.', { mood: 'doute' }]], do: { give: 'echarpe-iwa' } },
  } },
  'iwa.gora.gagne': { who: 'gora', start: 'a', nodes: {
    a: {
      say: [
        ['gora', 'Ne bouge plus. On est bien, par terre. Regarde, on voit trois étoiles par le conduit.', { mood: 'peine' }],
        ['hero', 'J’en vois neuf.', { mood: 'épuisé' }],
        ['gora', 'C’est moi, ça. Pardon.', { mood: 'peine' }],
      ],
      pick: [
        { text: '[Se relever]', to: 'relever' },
        { text: '[Accepter l’œuf qu’elle tend]', to: 'oeuf' },
      ],
    },
    relever: { say: [['gora', 'Oh non. Tu étais très bien, par terre. Bon. Bon, d’accord. On recommence.', { mood: 'peine' }]] },
    oeuf: { say: [['gora', 'Mâche. Rien ne presse. Et si après tu y retournes, je retape. Je préfère prévenir.', { mood: 'peine' }]] },
  } },

  'iwa.armure.echarpe': { who: 'gora', start: 'a', assis: { hero: 'sol', gora: 'sol' }, nodes: {
    a: {
      say: [
        ['gora', 'Donne. C’est mon rembourrage.', { mood: 'épuisé' }],
        ['hero', 'C’est une écharpe.'],
        ['gora', 'C’est long. C’est de travers. Il y a une maille qui saute tous les dix rangs. Qui met ça dans une armure ?', { mood: 'doute' }],
        ['dogo', 'Toi.'],
        ['gora', 'Vous avez la tête des gens qui apportent un pli. C’est à quelqu’un ?', { mood: 'peur' }],
        ['hero', 'Oui.'],
        ['gora', 'À quelqu’un que je connais.', { mood: 'peur' }],
        ['hero', 'Oui.'],
        ['gora', 'Est-ce que j’ai envie de savoir ?', { mood: 'peur', shot: 'close' }],
        ['hero', 'Ça, c’est à vous.'],
      ],
      to: 'temps',
    },
    temps: {
      say: [
        ['gora', 'Laissez-moi un moment. Je ne suis pas rapide, assise.', { mood: 'calme', shot: 'wide' }],
        ['gora', 'Si je dis non, vous rentrez chez vous ?'],
        ['dogo', 'J’habite à côté.'],
        ['gora', 'C’est moi qui ai fait la bêtise ?', { mood: 'peur' }],
      ],
      pick: [
        { text: 'Vous avez signé un papier.', to: 'papier' },
        { text: '[Regarder Dôgo]', to: 'regard' },
        { text: 'Pas toute seule.', to: 'long' },
      ],
    },
    papier: {
      say: [
        ['gora', 'Un papier qui disait quoi ?', { mood: 'doute' }],
        ['hero', '« On continue. »'],
        ['gora', 'Avec mon R.', { mood: 'peine' }],
      ],
      to: 'pret',
    },
    regard: {
      say: [
        ['dogo', 'Une moitié. L’autre, c’est moi. J’avais prévenu, mais pas assez fort.', { mood: 'peine' }],
        ['gora', 'Toi ? Pas assez fort ?', { mood: 'doute' }],
      ],
      to: 'pret',
    },
    long: { say: [['gora', 'C’est gentil. Ça veut dire oui.', { mood: 'peine' }]], to: 'pret' },
    pret: {
      say: [
        ['gora', 'Bon.'],
        ['gora', 'Vas-y. Je veux bien.', { mood: 'peur' }],
      ],
      pick: [
        { text: '[Dire le nom]', to: 'nom' },
        { text: '[Laisser Dôgo le dire]', to: 'nomDogo' },
      ],
    },
    nom: { say: [['hero', 'Rokuta.', { shot: 'close' }]], to: 'siffle' },
    nomDogo: {
      say: [
        ['dogo', 'Rokuta.', { shot: 'close' }],
        ['dogo', 'Je l’ai dit ? Je n’ai rien senti sortir.', { mood: 'peur' }],
        ['hero', 'Vous l’avez dit.'],
      ],
      to: 'siffle',
    },
    siffle: {
      say: [
        ['gora', '…', { mood: 'calme', shot: 'wide' }],
        ['dogo', 'Il faisait ça, lui aussi, avec sa bouche. Je n’ai jamais su ce que ça donnait.', { mood: 'peine' }],
        ['gora', 'Il faisait quoi ?', { mood: 'doute' }],
        ['hero', 'Vous sifflez.'],
        ['gora', 'Moi ? Je ne sais pas siffler. C’est lui qui…', { mood: 'peine' }],
        ['gora', 'Deux notes. Elles étaient justes ?', { mood: 'peine' }],
        ['hero', 'Non. Aucune des deux.'],
        ['gora', 'Alors c’est lui.', { mood: 'joie', shot: 'close' }],
        ['gora', 'Trois mois à tricoter sous sa couverture. Il croyait que je dormais. Il me l’a donnée le matin même, tout rouge, et j’ai dit : elle est affreuse.', { mood: 'peine' }],
        ['dogo', 'Elle est affreuse.'],
        ['gora', 'Elle est vraiment affreuse.', { mood: 'joie' }],
      ],
      to: 'oeufs',
    },
    oeufs: {
      say: [
        ['gora', 'Ça fait combien, dix ans d’œufs ?', { mood: 'doute' }],
        ['hero', 'Trois mille six cents. Et quelques.'],
        ['gora', 'Je disais que c’était pour le chien. Je n’ai pas de chien. Et ça ne m’a jamais paru bizarre.', { mood: 'peine' }],
        ['gora', 'Tu m’avais demandé à qui il était, le deuxième. Je t’ai crié dessus.', { if: est('gora.sait', 'question'), mood: 'peine' }],
        ['gora', '« Mis de côté. » Et toi, tu n’as pas demandé pour quand. Tu le savais.', { if: est('gora.sait', 'silence'), mood: 'peine' }],
        ['hero', 'Je ne savais pas comment le dire.', { if: est('gora.sait', 'silence') }],
        ['gora', 'C’était poli. Ne me refais jamais ça.', { if: est('gora.sait', 'silence'), mood: 'colère' }],
        ['hero', 'Il vous a laissé un mot.'],
        ['gora', 'Il en laissait partout. Sur la porte, sur le pain. Avec des fautes. Il est où ?', { mood: 'peur' }],
      ],
      to: 'lettre',
    },
    lettre: {
      if: est('lettre', 'lue'), else: 'gardee',
      say: [
        ['hero', 'Je l’ai déjà lu. Aux autres.', { mood: 'peine' }],
        ['gora', 'Alors je suis la dernière. Ça m’apprendra. Regarde-moi et dis-le.', { mood: 'peine' }],
        ['hero', '« Dis à maman que j’ai pas eu peur. »'],
        ['gora', 'Menteur.', { mood: 'joie' }],
        ['hero', '« C’est faux mais dis-lui. »'],
        ['gora', 'Ah, l’animal.', { mood: 'peine' }],
        ['gora', 'C’est tout ?', { mood: 'doute' }],
      ],
      pick: [
        { text: 'Non. Il ne faisait pas chaud, en bas. Il a froid au cou.', to: 'cou', do: { set: ['iwa.cou', 'dit'] } },
        { text: 'C’est tout.', to: 'tout', do: { set: ['iwa.cou', 'tu'] } },
      ],
    },
    cou: {
      say: [
        ['gora', 'Il m’avait juré le contraire. C’est comme ça qu’il me l’a laissée.', { mood: 'peine' }],
        ['gora', 'Bon. Elle est propre. Il faudra la lui rendre.', { mood: 'calme' }],
      ],
      to: 'compte',
    },
    tout: {
      say: [
        ['gora', 'Il se grattait l’oreille, lui aussi, quand il en gardait un bout.', { mood: 'doute' }],
        ['gora', 'Garde-le. Je te le demanderai un jour où je tiendrai debout.', { mood: 'peine' }],
      ],
      to: 'compte',
    },
    gardee: {
      say: [
        ['hero', 'Une lettre. Elle est fermée. Personne ne l’a lue.'],
        ['gora', 'Personne ? Elle a mis tout ce temps à remonter, et personne n’a regardé ?', { mood: 'peur' }],
        ['hero', 'Il y avait une adresse.'],
        ['gora', 'Ouvre, j’ai les doigts trop gros. Et ne regarde pas.', { mood: 'peine' }],
        ['gora', '« Dis à maman que j’ai pas eu peur. » Menteur.', { mood: 'joie' }],
        ['hero', 'C’est écrit, « menteur » ?', { mood: 'doute' }],
        ['gora', 'Non, c’est moi. Ah, si. Il l’a mis juste après. « C’est faux mais dis-lui. »', { mood: 'peine' }],
        ['gora', 'Il y a encore deux lignes. Celles-là, elles sont à moi.', { mood: 'peine' }],
      ],
      to: 'compte',
    },
    compte: {
      say: [
        ['gora', 'Toi. Tu le savais.', { mood: 'colère' }],
        ['dogo', 'Oui.'],
        ['gora', 'J’ai voté contre toi devant toute la ville. Tu n’avais qu’à ouvrir la bouche !', { mood: 'colère' }],
        ['dogo', 'Je l’ai ouverte. J’ai toussé.'],
        ['gora', 'Le trente-deuxième. C’était lui. Tu toussais, et moi je rigolais.', { mood: 'peine' }],
        ['gora', 'Et la première fois, à l’arène, c’est moi qui traduisais. J’ai dit que tu étais fatigué. Et le soir, j’ai signé pour qu’on continue.', { mood: 'peur' }],
        ['dogo', 'Tu l’as redit avant-hier. Exactement la même bouche.', { mood: 'peine' }],
        ['gora', 'Et tout à l’heure. « Quand ça tape, on creuse. » Je te l’ai dit à toi.', { mood: 'peur' }],
        ['dogo', 'Tu creusais, Gôra. Trois semaines. Quand elle a sonné, tu as regardé tes ongles, et tu es rentrée faire la soupe.', { mood: 'peine', shot: 'close' }],
        ['gora', 'La soupe. Avec ces mains-là.', { mood: 'peine' }],
        ['dogo', 'Je t’avais tout raconté, Gôra. Quatre fois, la première année.'],
        ['gora', 'Ce n’est pas vrai.', { mood: 'peur' }],
        ['dogo', 'Tu pleurais. Ça sonnait. Tu me demandais pourquoi, moi, je pleurais, et tu me donnais un œuf.', { mood: 'peine' }],
        ['dogo', 'Je ne mange plus d’œufs.'],
        ['gora', 'Il fallait me le dire une cinquième fois.', { mood: 'colère' }],
        ['dogo', 'Oui.', { mood: 'peine' }],
        ['gora', 'Tous les jours, s’il fallait !', { mood: 'colère' }],
        ['dogo', 'C’est la cinquième.', { mood: 'peine' }],
        ['gora', 'Celle-là, je la garde.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['dogo', 'Quelqu’un peut me prendre ce battant ? J’ai les bras qui s’allongent.', { mood: 'épuisé' }],
        ['gora', 'Et ça, caillou, débarrasse-moi de ça aussi. « Tu me remercieras. » Tu parles.', { mood: 'colère' }],
        ['gora', 'Et si je m’écris encore une fois, tu brûles la lettre.', { mood: 'ruse' }],
      ],
      do: [{ bell: 'iwa' }, { give: 'battant-iwa' }, { give: 'mot-gora' }, { take: 'echarpe-iwa' }, { bond: ['gora', 1] }],
    },
  } },

  'iwa.armure.clochette': { who: 'dogo', start: 'a', nodes: {
    a: {
      say: [
        ['dogo', 'J’ai planté un trente-neuvième crochet. Pour mon gant. Yone dit qu’il est de travers. Elle est partie surveiller un feu éteint.', { mood: 'joie' }],
        ['dogo', 'Montre ta main. L’autre. Celle qui sonne.'],
        ['hero', 'Comment vous savez qu’elle sonne ?', { mood: 'doute' }],
        ['dogo', 'Les chiens se retournent.'],
        ['dogo', 'Cette bosse, côté pouce. Je l’avais déjà vue.', { mood: 'doute' }],
        ['hero', 'Où ?', { mood: 'peur' }],
        ['dogo', 'Sur la route du haut, il y a dix ans. J’étais parti chercher quelqu’un qui m’écoute. On m’a écouté partout, très poliment. Je rentrais.', { mood: 'épuisé' }],
        ['dogo', 'Il pleuvait. Un enfant, au milieu du chemin. Pas de manteau. Personne autour. Et ça, au poignet.', { mood: 'peine' }],
        ['hero', 'Quel âge ?', { mood: 'peur', shot: 'close' }],
        ['dogo', 'Six ans. Sept avec la boue.'],
        ['hero', 'Ça pouvait être n’importe qui.'],
        ['dogo', 'Avec la même bosse, du même côté ?'],
      ],
      pick: [
        { text: 'C’était moi. J’ai retrouvé la maison, depuis.', if: { flag: 'cloche.ame' }, to: 'maison' },
        { text: 'Je venais d’où ?', if: { not: 'cloche.ame' }, to: 'dou' },
        { text: 'Et vous êtes reparti.', to: 'reparti' },
        { text: 'J’allais où ?', to: 'ou' },
      ],
    },
    maison: {
      say: [
        ['dogo', 'C’était loin ?', { mood: 'doute' }],
        ['hero', 'Quatre jours. Avec mes jambes de maintenant.', { mood: 'peine' }],
      ],
      to: 'pomme',
    },
    dou: {
      say: [
        ['dogo', 'Du côté où il pleut tout le temps. Tes sandales étaient gonflées comme du pain.', { mood: 'peine' }],
        ['dogo', 'J’ai voulu te ramener. Tu as mis tes deux mains derrière ton dos. Ça se lit très bien, ça.', { mood: 'peine' }],
      ],
      to: 'pomme',
    },
    reparti: { say: [['dogo', 'J’avais deux petits qui m’attendaient, dont un au biberon. Je me suis retourné jusqu’au virage. Après, il y avait le virage.', { mood: 'peine' }]], to: 'pomme' },
    ou: { say: [['dogo', 'Tout droit. Je t’ai montré mon toit, au loin. Tu as montré la route. On n’a pas discuté, tu avais l’air de savoir.', { mood: 'peine' }]], to: 'pomme' },
    pomme: {
      say: [
        ['dogo', 'J’avais deux pommes. Tu en as eu une. Depuis, j’en garde une de trop, au cas où tu repasserais.', { mood: 'peine', shot: 'close' }],
        ['hero', 'Je me souviens du bruit. Quand j’ai croqué.', { mood: 'peine' }],
        ['dogo', 'Je t’ai demandé ton nom. Tu claquais des dents, j’ai mal lu. J’ai lu « Bassine ».'],
        ['hero', 'Bassine.', { mood: 'doute' }],
        ['dogo', 'Tous les hivers, je me demande comment va Bassine.', { mood: 'joie' }],
        ['dogo', 'Isuzu m’a pris ma liste. Elle va la lire ce soir, à sa fenêtre. Fort.', { mood: 'peur' }],
        ['hero', 'Les trente-huit ?'],
        ['dogo', 'Les trente-huit. J’ai enlevé mon pouce.', { mood: 'peine' }],
      ],
    },
  } },

  // ---------------------------------------------------------------- 8. Ouvrir ou graver
  // Dôgo cannot hear the reading: he follows it by the windows lighting up.
  'iwa.montagne.fenetre': { who: 'dogo', start: 'a', nodes: {
    a: {
      say: [
        ['dogo', 'Vingt et un.'],
        ['hero', 'Vous l’entendez ?', { mood: 'doute' }],
        ['dogo', 'Je regarde la rue. Chaque fois qu’elle ouvre la bouche, une fenêtre s’allume. J’en suis à vingt et une.', { mood: 'peine', shot: 'wide' }],
        ['isuzu', '« Harue, vingt-neuf ans. Sa fille l’a mordue au pouce. »'],
        ['kota', 'C’est la tienne.'],
        ['mitsu', 'Je sais. J’avais quatre dents.', { mood: 'peine', shot: 'close' }],
        ['dogo', 'Kota. Allume notre lampe.', { mood: 'peine' }],
        ['isuzu', '« Gosaku, cinquante-huit ans. Toutes ses manches étaient… »', { mood: 'calme' }],
        ['isuzu', '« Toutes ses manches… »', { mood: 'peine' }],
        ['dogo', 'Sa bouche ne bouge plus. C’est lequel ?', { mood: 'doute' }],
        ['hero', 'Le sien.', { mood: 'peine' }],
      ],
      pick: [
        { text: 'Quelqu’un devrait monter lire à sa place.', to: 'monter' },
        { text: '[Attendre avec toute la rue]', to: 'attendre' },
      ],
    },
    monter: { say: [['dogo', 'Laisse. Elle l’attendait sans le savoir. Elle a bien droit à une minute.', { mood: 'peine' }]], to: 'courtes' },
    attendre: {
      say: [
        ['kota', 'Elle a perdu une maille ?', { mood: 'doute' }],
        ['mitsu', 'Tais-toi, Kota.', { mood: 'peine' }],
      ],
      to: 'courtes',
    },
    courtes: {
      say: [
        ['gora', 'Courtes, Isuzu. Elles étaient trop courtes.', { mood: 'peine', shot: 'close' }],
        ['teppei', 'Pardon. C’est moi qui lis, maintenant. Vingt-quatre.', { mood: 'peur' }],
        ['dogo', 'Elle vient d’allumer une deuxième lampe. À côté de la sienne.', { mood: 'peine' }],
      ],
      to: 'trente',
    },
    trente: {
      say: [
        ['dogo', 'Trente et une. Gôra, le prochain, c’est…', { mood: 'peur' }],
        ['gora', 'Je sais compter. Et toi, ne tousse pas.', { mood: 'colère' }],
        ['teppei', '« Rokuta, dix-sept ans. Il sifflait. »'],
        ['gora', '…', { mood: 'calme', shot: 'wide' }],
        ['hero', 'Elle siffle. La rue s’est tue pour l’écouter.', { mood: 'peine' }],
      ],
      pick: [
        { text: '[Siffler avec elle]', to: 'siffler' },
        { text: '[Lever la lampe de Kota]', to: 'lampe' },
      ],
    },
    siffler: { say: [['gora', 'Tu es pire que lui.', { mood: 'joie' }]], to: 'fin' },
    lampe: { say: [['gora', 'Plus haut. Il faut qu’on la voie d’en bas.', { mood: 'peine' }]], to: 'fin' },
    fin: {
      say: [
        ['dogo', 'Trente-huit. J’ai recompté. Toute la rue y est.', { mood: 'joie', shot: 'wide' }],
        ['kota', 'Et elle sonne pas.', { mood: 'doute' }],
        ['hero', 'Non. Elle ne sonne pas.'],
        ['mitsu', 'On fait quoi, alors, maintenant ?', { mood: 'peur' }],
        ['gora', 'On laisse allumé.', { mood: 'peine' }],
      ],
    },
  } },

  'iwa.montagne.parvis': { who: 'isuzu', start: 'a', nodes: {
    a: {
      say: [
        ['isuzu', 'Asseyez-vous. Par terre, comme tout le monde. Teppei n’a plus de voix, il ne vous citera rien.', { mood: 'épuisé', assis: 'sol' }],
        ['isuzu', 'Je suis veuve depuis hier soir, je serai donc brève. L’accusé avait trois jours pour prouver sa mine, il en a pris deux. Qu’est-ce qu’on en fait ? Enju.', { mood: 'calme' }],
        ['enju', 'On peut les remonter. Mais il faut ouvrir par le dessus.', { mood: 'peur' }],
        ['hero', 'Et le puits ? On l’a pris, Dôgo et moi.', { mood: 'doute' }],
        ['enju', 'Il s’est refermé derrière vous. Et la porte aux chemises, c’est elle qui tient la pente. Si on l’ouvre, tout ce qui pèse dessus descend.', { mood: 'peur' }],
        ['enju', 'Ce qui pèse dessus, c’est le Quartier Neuf. Il faut l’enlever d’abord. Cent quatre maisons. Pardon. Toutes.', { mood: 'peine' }],
        ['hero', 'Ônoki en a déjà soulevé une.'],
        ['shinobi.kurotsuchi', 'Tu aurais dû voir ses mains quand il l’a reposée. J’ai dû lui tenir sa tasse.'],
        ['hero', 'Il m’a dit qu’il avait réussi.'],
        ['shinobi.kurotsuchi', 'Il a réussi. Et si tu lui demandes les cent trois autres, mon grand-père va te dire oui.', { mood: 'peur' }],
        ['dogo', 'Et l’autre moitié de la phrase ?'],
        ['enju', 'Ou bien on étaie. Soixante poutres au printemps, et chaque printemps. On grave les noms sur la falaise. Les maisons restent. Eux aussi.', { mood: 'peine' }],
        ['wataru', 'Neuf familles ont signé ce mois-ci. Pendant la visite, j’ai dit « un sol vivant ».', { mood: 'peur' }],
        ['wataru', 'Au numéro six, il y a un berceau. Il roule tout seul jusqu’à la fenêtre. Ils sont ravis, ils disent que le bébé aime la vue.', { mood: 'peine' }],
      ],
      to: 'dispute',
    },
    dispute: {
      say: [
        ['dogo', 'En bas, il y a une liste. Elle s’appelle « ce qu’on mangera dehors ». Dehors. Même moi, je l’ai bien lu.', { mood: 'colère' }],
        ['enju', 'La pente est toujours là, Dôgo. C’est à cause d’elle qu’on a voulu arrêter de creuser.', { mood: 'peur' }],
        ['dogo', 'Ils tapaient encore.', { mood: 'peine' }],
        ['isuzu', 'J’ai signé l’arrêt des pioches le dix-neuvième soir. Au matin, toute la ville creusait toujours. Personne ne m’obéissait.', { mood: 'peine' }],
        ['dogo', 'Et puis ils ont tous levé la tête du même côté.', { mood: 'peine' }],
        ['hero', 'La cloche.'],
        ['isuzu', 'Ils ont posé leurs pioches en tas, bien rangées. Et moi, j’ai trouvé qu’on m’obéissait enfin.', { mood: 'peine', shot: 'close' }],
        ['isuzu', 'Le conseil a voté dans la nuit. Quatre contre quatre. Il manque la voix de Gôra.'],
        ['gora', 'Elle est enrouée.', { mood: 'colère' }],
        ['isuzu', 'Gôra.'],
        ['gora', 'La dernière fois que j’ai signé pour la mine, c’était une très belle signature.', { mood: 'peine' }],
        ['gora', 'Donnez ma voix à caillou.'],
        ['hero', 'Je ne suis même pas d’ici.', { mood: 'peur' }],
        ['gora', 'Justement. Tu repars. On pourra t’en vouloir tranquillement.', { mood: 'ruse' }],
      ],
      pick: [
        { text: 'Qu’est-ce qu’il voudrait, Rokuta ?', to: 'voudrait' },
        { text: 'Dôgo, vous feriez quoi ?', to: 'feriez' },
        { text: 'J’ai combien de temps ?', to: 'combien' },
      ],
    },
    voudrait: {
      say: [
        ['gora', 'Rentrer manger. Il a dix-sept ans.', { mood: 'peine' }],
        ['gora', 'Et si on lui disait qu’un bébé est tombé dans le trou à sa place, il ne mangerait plus. Débrouille-toi avec ça.', { mood: 'colère' }],
      ],
      to: 'choix',
    },
    feriez: { say: [['dogo', 'Les deux. Je ne suis pas un bon exemple.', { mood: 'épuisé' }]], to: 'choix' },
    combien: { say: [['isuzu', 'Jusqu’au bout de mon rang. Je tricote vite quand j’ai peur.', { mood: 'peur' }]], to: 'choix' },
    choix: {
      say: [['isuzu', 'J’ai fini mon rang. On vous écoute.', { shot: 'wide' }]],
      pick: [
        { text: 'Ouvrez. On les remonte.', to: 'ouvrir', do: { set: ['iwa.choix', 'ouvrir'] } },
        { text: 'Étayez. On grave leurs noms, et ils restent.', to: 'graver', do: { set: ['iwa.choix', 'graver'] } },
      ],
    },
    ouvrir: {
      say: [
        ['wataru', 'Bien. Je vais les prévenir. Je ferai la visite à l’envers. « Et voici la porte. »', { mood: 'peine' }],
        ['isuzu', 'Cent quatre familles au conseil. Teppei, poussez les tables. Et commencez par le berceau.'],
        ['shinobi.kurotsuchi', 'Je prends le berceau. J’irai doucement. Il dort à cette heure-ci.'],
        ['enju', 'Je les ai toutes signées. Est-ce que je pourrais ne pas regarder ? Non. Je regarderai.', { mood: 'peur' }],
        ['isuzu', 'Quatre-vingts familles n’ont personne en bas, interprète. Ce soir, elles n’auront plus de maison, et elles sauront votre prénom.', { mood: 'peine' }],
        ['gora', 'Il me faut trente-huit draps. Dont un long. Il poussait encore.', { mood: 'peine', shot: 'close' }],
      ],
    },
    graver: {
      say: [
        ['dogo', 'Redis.', { mood: 'peur' }],
        ['hero', 'On grave.'],
        ['dogo', 'Bon. Je sais faire.', { mood: 'peine', shot: 'close' }],
        ['wataru', 'Merci. Non. Je retire « merci ». Je ne sais pas ce qu’on dit.', { mood: 'peine' }],
        ['isuzu', 'Il me faudra un trou assez large pour y passer une manche.', { mood: 'peine' }],
        ['shinobi.kurotsuchi', 'Dôgo, laisse-moi de la place au pied de la falaise. Je graverai le nombre de poutres. Et la date où on doit les changer.'],
        ['gora', 'Vingt familles ne te diront plus bonjour, caillou. Moi, je te le dirai. Pas aujourd’hui.', { mood: 'épuisé' }],
      ],
    },
  } },

  'iwa.montagne.ouvrir': { who: 'gora', start: 'a', nodes: {
    a: {
      say: [
        ['gora', 'La grand-mère dit que tu conduis comme on porte une soupe. Et ses six poules ont pondu en route.', { if: medaille('montagne', 3), mood: 'joie' }],
        ['gora', 'Tu as perdu deux buffets et une poule. La poule est revenue. Elle avait l’air de t’en vouloir.', { if: medaille('montagne', 1), mood: 'doute' }],
        ['dogo', 'On les sort dans l’ordre du tableau. Celui des tours de sommeil. Personne n’a voulu en changer.'],
        ['isuzu', 'J’ai mesuré le vingt-troisième. Je m’étais trompée d’un bon mètre. Il n’avait pas les bras si longs que ça.', { mood: 'peine' }],
        ['gora', 'La jeune dame du six est passée, avec son berceau. Elle n’a perdu personne, en bas. Elle a compté mes draps et elle m’a demandé lequel valait sa cuisine.', { mood: 'peine' }],
        ['hero', 'Vous avez répondu quoi ?', { mood: 'peine' }],
        ['gora', 'Que c’était toi qui avais choisi. Elle viendra te le demander aussi.', { mood: 'épuisé' }],
        ['dogo', 'Gôra. Le prochain, c’est le trente-deux. Assieds-toi.', { mood: 'peur' }],
        ['gora', 'Pas sur ce banc, il casse.'],
        ['hero', 'Vous voulez qu’on soulève le drap ?'],
        ['gora', 'Pas la peine. Regarde-moi ces lacets. Un double nœud à gauche, et à droite, rien du tout. Je lui ai montré cent fois.', { shot: 'close', assis: { gora: 'sol' } }],
        ['dogo', 'Je lui attache l’autre ?', { mood: 'peine' }],
        ['gora', 'Non. Il faut qu’il apprenne.', { mood: 'peine' }],
        ['gora', 'Il a froid au cou, c’est lui qui l’écrit. Deux mètres, cette horreur. Je n’y arriverai pas toute seule.', { if: { any: [est('lettre', 'gardee'), est('cou', 'dit')] }, mood: 'épuisé' }],
        ['gora', 'Mitsu m’a lu le bout que tu m’avais gardé. Il a froid au cou. Viens m’aider, au lieu de faire cette tête.', { if: est('cou', 'tu'), mood: 'peine' }],
      ],
      pick: [
        { text: '[Tenir l’autre bout de l’écharpe]', to: 'tenir' },
        { text: '[Laisser la place à Dôgo]', to: 'laisser' },
      ],
    },
    tenir: {
      say: [
        ['gora', 'Pas si serré. Il râle, quand c’est serré.', { mood: 'joie' }],
        ['gora', 'Voilà. Tu es affreux.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'fin', do: { bond: ['gora', 1] },
    },
    laisser: {
      say: [
        ['dogo', 'Elle est de dos. Qu’est-ce qu’elle lui dit ?', { mood: 'doute' }],
        ['hero', 'Elle l’engueule. Pour les lacets.'],
        ['dogo', 'Bien. J’y vais, alors.', { mood: 'peine' }],
      ],
      to: 'fin', do: { bond: ['dogo', 1] },
    },
    fin: {
      say: [
        ['kota', 'Et le trente-neuvième ?', { mood: 'doute' }],
        ['gora', 'Il n’y en a pas, de trente-neuvième.'],
        ['kota', 'Si. La pompe. Elle a travaillé plus longtemps que tout le monde.'],
        ['isuzu', 'C’est un bidon, Kota.'],
        ['gora', 'Vous avez entendu ? Un brancard. Et un drap propre.', { mood: 'joie', assis: { gora: 'debout' } }],
      ],
    },
  } },

  'iwa.montagne.graver': { who: 'gora', start: 'a', nodes: {
    a: {
      say: [
        ['dogo', 'On l’entend depuis le marché. Le boulanger pétrit en mesure et il dit que le pain lève mieux.', { if: medaille('montagne', 3), mood: 'joie' }],
        ['dogo', 'Il tape quatre coups quand le vent tourne, ton tuyau. Surtout, n’y touche plus.', { if: medaille('montagne', 1), mood: 'ruse' }],
        ['gora', 'Où est le R ?'],
        ['dogo', 'Au-dessus de ta main.'],
        ['gora', 'Il est trop beau.', { mood: 'colère' }],
        ['dogo', 'C’est le meilleur de ma vie.', { mood: 'doute' }],
        ['gora', 'Les siens, ils tombaient. Des chaises à trois pieds. Il tenait ça de moi.', { mood: 'peine' }],
        ['dogo', 'Tu me demandes de rater une lettre haute comme un homme, sur une falaise, devant toute la ville.'],
        ['gora', 'Juste un peu.', { mood: 'peur' }],
        ['dogo', 'Tiens-moi l’échelle.', { mood: 'joie' }],
        ['gora', 'Une dame est venue, ce matin. Son frère est au neuvième rang. Elle a craché par terre et elle est partie. C’était pour toi, caillou. J’ai dit que je transmettrais.'],
        ['hero', 'C’est transmis.', { mood: 'peine' }],
      ],
      pick: [
        { text: 'Et vous, vous m’en voulez ?', to: 'veux' },
        { text: '[Poser la main sur le tuyau]', to: 'tuyau' },
      ],
    },
    veux: {
      say: [
        ['gora', 'Oui.', { shot: 'close' }],
        ['gora', 'Reviens quand même. Je te préviendrai, si ça change.', { mood: 'peine' }],
      ],
      to: 'fossette',
    },
    tuyau: {
      say: [
        ['hero', 'Trois. Rien. Trois.'],
        ['gora', 'C’est un bidon.'],
        ['hero', 'Je sais.'],
        ['gora', 'Moi aussi. Je lui dis bonsoir quand même.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'fossette',
    },
    fossette: {
      say: [
        ['gora', 'Il avait une fossette. Je ne sais plus de quel côté. Je ne pourrai pas aller vérifier.', { mood: 'peur' }],
        ['dogo', 'À gauche.'],
        ['gora', 'Tu es sûr ?', { mood: 'peur' }],
        ['dogo', 'J’étais sourd depuis huit jours. Je ne regardais plus que les bouches. À gauche.', { mood: 'peine', shot: 'close' }],
        ['gora', 'À gauche.', { mood: 'joie' }],
        ['dogo', 'Qu’est-ce que tu fabriques, avec mon tuyau ?', { mood: 'doute' }],
        ['gora', 'Je lui mets l’écharpe. Il l’a écrit, qu’il avait froid au cou.', { if: { any: [est('lettre', 'gardee'), est('cou', 'dit')] } }],
        ['gora', 'Je lui mets l’écharpe. Mitsu m’a lu le bout que caillou m’avait gardé. Il avait froid au cou.', { if: est('cou', 'tu'), mood: 'peine' }],
        ['dogo', 'Ça va étouffer le son.'],
        ['gora', 'Lui ? Ça ne l’a jamais arrêté.', { mood: 'joie' }],
      ],
    },
  } },

  'iwa.montagne.tsuji': { who: 'enju', start: 'a', nodes: {
    a: {
      say: [
        ['enju', 'Entrez. Vous avez hésité une seconde. Vous vous habituez.'],
        ['enju', 'Au rempart, j’étais à un pas et demi derrière vous. C’est le relevé le plus courageux de ma carrière.', { if: est('mur', 'enju'), mood: 'joie' }],
        ['enju', 'J’ai nettoyé les autres lunettes. Il y a des lettres gravées dans la branche. Minuscules.', { mood: 'peur' }],
        ['hero', 'Et elles disent quoi ?'],
        ['enju', 'Avec les miennes, je ne lis pas si petit. Avec celles-ci, je ne peux pas, elles sont dessus. J’ai essayé toute la matinée. Dans les deux sens.', { mood: 'épuisé' }],
        ['hero', 'Vous auriez pu demander à Teppei. Il est dans l’escalier.'],
        ['enju', 'J’aurais pu.', { mood: 'peur' }],
      ],
      pick: [
        { text: '[Prendre les lunettes et lire]', to: 'nom' },
        { text: 'Asseyez-vous d’abord.', to: 'asseoir' },
      ],
    },
    asseoir: {
      say: [
        ['enju', 'Sur lequel ?'],
        ['hero', 'Le vôtre.'],
        ['enju', 'Alors je reste debout.', { mood: 'peur' }],
      ],
      to: 'nom',
    },
    nom: {
      say: [
        ['hero', '« Tsuji. »'],
        ['enju', 'Elle compte tout haut.', { mood: 'peine', shot: 'close' }],
        ['enju', 'En marchant. Les pas, les marches, mes soupirs. Trois ans que je lui dis : en silence, Tsuji, je vous en supplie.', { mood: 'peine' }],
        ['hero', 'Quel âge ?'],
        ['enju', 'Vingt ans. Environ. Non. Vingt.', { mood: 'peine' }],
        ['enju', 'La nuit des cloches, elle est partie remesurer le quartier. Mes chiffres ne lui plaisaient pas. J’ai dit bonsoir sans lever la tête, je faisais une loutre.', { mood: 'colère' }],
        ['hero', 'Il y a un homme avec des gants. Les gens comme elle, il les emmène vers la mer. Vivants.', { if: { not: 'cloche.kiri' } }],
        ['enju', 'Vivants à combien près ?', { if: { not: 'cloche.kiri' }, mood: 'peur' }],
        ['hero', 'J’en cherche un. J’y vais.', { if: { not: 'cloche.kiri' } }],
        ['hero', 'Je l’ai entendue. Au port, dans l’escalier du phare. Un vieux monsieur la laisse dormir sur le palier.', { if: { flag: 'cloche.kiri' } }],
        ['enju', 'Vivante ? À combien près ?', { if: { flag: 'cloche.kiri' }, mood: 'peur' }],
        ['hero', 'Elle comptait les marches à voix haute. Cent douze. Si on lui parlait, elle repartait du bas.', { if: { flag: 'cloche.kiri' }, mood: 'joie' }],
        ['enju', 'C’est elle. C’est exactement elle.', { if: { flag: 'cloche.kiri' }, mood: 'peine' }],
        ['enju', 'Elle déteste la mer. Elle dit que ça ne se mesure pas, que c’est de la provocation.', { mood: 'joie' }],
      ],
      pick: [
        { text: 'Je lui dis quoi, si je la croise ?', to: 'dire' },
        { text: '[Regarder le trou au milieu de la carte]', to: 'trou' },
      ],
    },
    dire: { say: [['enju', 'Qu’elle peut compter plus fort. Et que la borne était bien à sept pas.', { mood: 'peine' }]], to: 'chevre' },
    trou: { say: [['enju', 'J’ai gommé un peu fort. On voit la table.', { mood: 'peine' }]], to: 'chevre' },
    chevre: {
      say: [
        ['hero', 'Où est passée la chèvre ?'],
        ['enju', 'Effacée. Et puis refaite, là, dans la marge. Elle n’y est pour rien.', { mood: 'doute' }],
        ['hero', 'Elle a des lunettes.'],
        ['enju', 'Un peu.', { mood: 'joie' }],
      ],
    },
  } },

  'iwa.montagne.adieu': { who: 'dogo', start: 'a', nodes: {
    a: {
      say: [
        ['teppei', 'La présidente tient à prononcer le verdict elle-même. Avec les mains.', { mood: 'peur' }],
        ['dogo', '« Coupable de trente-huit jambons. »', { mood: 'joie' }],
        ['isuzu', 'Dégradations !', { mood: 'colère' }],
        ['dogo', 'Laissez jambons. C’est plus clair.', { mood: 'ruse' }],
        ['isuzu', 'Et condamné à en graver d’autres. Autant qu’il en viendra, au tarif du conseil. Article quatre cent treize.'],
        ['teppei', 'Il n’y en a que neuf, madame la présidente. J’ai vérifié.', { mood: 'peur' }],
        ['isuzu', 'Alors vous m’en devez quatre cent quatre.'],
        ['dogo', 'Je recommencerai, donc. C’est ce que j’avais dit. Au mot près.', { if: est('signe', 'coupable'), mood: 'joie' }],
        ['dogo', 'Traduis-moi ça, et ne m’excuse pas, cette fois. Je recommencerai.', { if: est('signe', 'innocent'), mood: 'ruse' }],
        ['hero', '« Il recommencera. »', { if: est('signe', 'innocent') }],
      ],
      to: 'page',
    },
    page: {
      say: [
        ['isuzu', 'L’enveloppe, c’était moi. J’avais écrit la date, et je n’ai pas eu le courage de la suite. La suite, je l’ai fourrée dans mon panier à laine.', { mood: 'peine' }],
        ['isuzu', 'C’est la page qui manquait au registre. J’avais dessiné un bras dessus. Au dos, il y a la commande de la cloche.', { mood: 'peine' }],
        ['hero', 'C’est signé ?'],
        ['isuzu', 'Cinq fois. Une par ville. Quatre gribouillis, et mon nom. J’avais corrigé une faute d’accord avant de signer.', { mood: 'peine' }],
        ['isuzu', 'Une dame est venue prendre la commande. Très douce. Elle avait un carnet. Elle m’a demandé comment s’écrivait « Gosaku ».', { mood: 'peur' }],
        ['hero', 'Et vous avez répondu ?'],
        ['isuzu', 'J’ai épelé.', { mood: 'peine', shot: 'close' }],
        ['isuzu', 'Le deuxième gribouillis vient de chez vous, d’après le tampon. Je n’en ai jamais vu d’aussi soigné. Cherchez quelqu’un de propre, qui dort bien.', { mood: 'doute' }],
        ['isuzu', 'Quant à moi, je me convoque jeudi. Je compte être très sévère.', { mood: 'ruse' }],
        ['hachiro', 'La rue n’a pas su lire les gribouillis. Elle a su lire « cinq villes ». Ce matin, on m’a demandé si le rempart pouvait servir dans l’autre sens.', { mood: 'peur' }],
        ['hachiro', 'Depuis que tu m’as demandé comment on faisait, ils me le demandent tous. Mais eux, c’est pour attaquer.', { if: est('mur', 'hachiro'), mood: 'peine' }],
        ['isuzu', 'Qu’est-ce que vous leur avez dit ?'],
        ['hachiro', 'De voir avec la sergente. Elle a mangé la question.', { if: { flag: 'iwa.biquette' } }],
        ['hachiro', 'Que c’était un mur.', { if: { not: 'iwa.biquette' } }],
        ['hachiro', 'Il y a des gens de la ville de verre, au portail. Ils ont la même feuille. Ils attendent, bien rangés. J’aurais préféré qu’ils crient.', { if: { flag: 'cloche.suna' }, mood: 'peur' }],
      ],
      pick: [
        { text: 'On arrive à lire le nom ?', to: 'lire' },
        { text: 'Et vous, qu’est-ce que vous voulez leur faire ?', to: 'faire' },
        { text: '[Regarder l’heure]', to: 'heure' },
      ],
    },
    lire: {
      say: [
        ['isuzu', 'Non. C’est fait exprès. Moi, au moins, j’ai mis le mien.', { mood: 'colère' }],
        ['isuzu', 'Vous siégez peut-être à côté. Avant d’en parler, faites asseoir tout le monde. Un conseil debout, ça finit par sortir.', { if: { rank: 3 }, mood: 'peur' }],
      ],
      to: 'cadeaux',
    },
    faire: {
      say: [
        ['isuzu', 'Les asseoir. Les faire lire. À voix haute, du premier au dernier.', { mood: 'colère' }],
        ['hachiro', 'Et s’ils refusent ?'],
        ['isuzu', 'Je n’ai pas dormi, Hachiro. Ne me demandez pas ça aujourd’hui.', { mood: 'épuisé' }],
      ],
      to: 'cadeaux',
    },
    heure: { say: [['hachiro', 'Trente-quatre. Je dis ça, je ne pousse personne.', { mood: 'ruse' }]], to: 'cadeaux' },
    cadeaux: {
      say: [
        ['dogo', 'Une pierre. Tu la poses par terre, elle te dit qui arrive.'],
        ['hero', 'Merci. Vous…'],
        ['dogo', '« Vous » et « tu », sur une bouche, c’est la même grimace. Alors j’ai décidé que tu me disais « tu ». Depuis le début.', { mood: 'ruse' }],
        ['hero', 'Tu aurais pu me prévenir.', { mood: 'joie' }],
        ['dogo', 'Et ça.'],
        ['hero', 'Celle que tu as toujours de trop ?'],
        ['dogo', 'Non. Celle-là, je l’ai prise pour toi.', { mood: 'peine', shot: 'close' }],
        ['teppei', 'Onze heures quarante.', { shot: 'wide', assis: { teppei: 'sol', dogo: 'sol', gora: 'sol', kota: 'sol', mitsu: 'sol', isuzu: 'sol', hachiro: 'sol', enju: 'sol', rino: 'sol', yone: 'sol', chisa: 'sol', sayo: 'sol', mokichi: 'sol', 'iwa.rue-poireaux': 'sol', 'iwa.rue-dame': 'sol', 'iwa.rue-hotte': 'sol', 'iwa.rue-boulanger': 'sol', 'iwa.rue-vieux': 'sol', 'iwa.rue-mere': 'sol' } }],
      ],
      pick: [
        { text: '[S’asseoir entre Kota et Gôra]', to: 'asseoir' },
        { text: '[Poser la main à plat par terre]', to: 'main' },
      ],
      do: [{ give: 'pierre-sonore' }, { give: 'pomme-dogo' }],
    },
    asseoir: {
      say: [
        ['gora', 'Le premier jour, tu m’as demandé à qui tu faisais de l’ombre. C’était à lui.', { if: est('minute', 'debout'), mood: 'peine', assis: 'sol' }],
        ['gora', 'Le premier jour, tu m’as demandé si quelqu’un était mort. Viens. Assieds-toi.', { if: est('minute', 'mort'), mood: 'peine', assis: 'sol' }],
        ['gora', 'Respire tant que tu veux, caillou.', { if: est('minute', 'assise'), mood: 'joie', assis: 'sol' }],
        ['kota', 'Tu penses à qui, toi ?'],
        ['hero', 'À Nao.', { if: { not: 'cloche.kiri' } }],
        ['kota', 'Il est mort ?', { if: { not: 'cloche.kiri' } }],
        ['hero', 'Non.', { if: { not: 'cloche.kiri' } }],
        ['kota', 'Alors reste pas par terre trop longtemps.', { if: { not: 'cloche.kiri' }, mood: 'doute' }],
        ['hero', 'À celui qui sifflait.', { if: { flag: 'cloche.kiri' } }],
        ['kota', 'Ah non. Lui, il est pris. Y a déjà Gôra.', { if: { flag: 'cloche.kiri' }, mood: 'joie' }],
      ],
      to: 'levres',
    },
    main: {
      say: [
        ['hero', 'Rien.', { if: est('choix', 'ouvrir'), mood: 'peine', assis: 'sol' }],
        ['dogo', 'Rien du tout. Je me réveille toutes les nuits pour vérifier.', { if: est('choix', 'ouvrir'), mood: 'peine' }],
        ['hero', 'Trois. Un blanc. Trois.', { if: est('choix', 'graver'), assis: 'sol' }],
        ['dogo', 'Le conseil m’a demandé si on pouvait l’éteindre la nuit. J’ai fait celui qui n’avait pas lu.', { if: est('choix', 'graver'), mood: 'ruse' }],
      ],
      to: 'levres',
    },
    levres: {
      say: [
        ['dogo', 'Regarde-les. Toute la rue remue les lèvres.', { mood: 'peur', shot: 'wide' }],
        ['hero', 'On n’entend presque rien.'],
        ['dogo', 'Attends. Sahei. Tomezô. La dame aux poireaux dit « Natsuno ». Trois fois de suite. C’est exact.', { mood: 'joie' }],
        ['dogo', 'Il y en a un, là-bas, qui dit juste « papa ».', { mood: 'peine', shot: 'close' }],
        ['dogo', 'La dame au berceau est restée debout. Elle te regarde. Sa bouche ne dit rien.', { if: est('choix', 'ouvrir'), mood: 'peine' }],
        ['dogo', 'La dame du neuvième rang s’est assise dos à nous. Elle a pris le temps de choisir sa place.', { if: est('choix', 'graver'), mood: 'peine' }],
        ['rino', 'Moi aussi, j’ai remué les lèvres. Je n’avais pas de nom à mettre dessus.', { mood: 'peine' }],
        ['hero', 'Gôra siffle.'],
        ['dogo', 'Juste ?'],
        ['hero', 'Non.'],
        ['dogo', 'Bien.', { mood: 'joie' }],
        ['dogo', 'Bonne route, Bassine.', { mood: 'joie' }],
      ],
      do: { bond: ['dogo', 1] },
    },
  } },
}

export const quests = {
  'iwa.audience': {
    kind: 'main', rank: 'B', title: 'L’audience',
    steps: [
      { kind: 'wait', hour: 0, at: L.guichet, goal: 'Une nuit pour apprendre à te taire avec les mains. Attends le matin de l’audience.' },
      { kind: 'talk', who: 'isuzu', at: L.guichet, talk: 'iwa.audience.guichet', goal: 'Présente-toi au guichet. L’interprète de Dôgo, c’est toi.' },
      { kind: 'trial', game: 'scrolls', at: L.guichet, goal: 'Au greffe, quatre rapports racontent la même nuit. Trois disent vrai. Barre celui qui ment.' },
      {
        kind: 'walk', who: 'mitsu', at: { ...L.guichet, ahead: -80, side: 0 }, to: L.arene, goal: 'Marche jusqu’à l’arène avec Mitsu. Elle a une heure pour t’apprendre toute une langue.',
        lines: [
          ['mitsu', 'Ça, c’est « pierre ». Ça, c’est « jamais ». Ça, c’est « la présidente ressemble à une théière ». T’en auras besoin.', { mood: 'ruse' }],
          ['hero', 'Il ne va pas dire ça.'],
          ['mitsu', 'Il le dit tous les jeudis. Moi, je traduis « mes respects ».'],
          ['hero', 'Isuzu dit que tu mens.'],
          ['mitsu', 'Je mens pas. J’anticipe.', { mood: 'colère' }],
          ['mitsu', 'Quand les gens entendent ce qu’il dit pour de vrai, ils ferment leur porte. Quand j’arrange, ils donnent du pain.'],
          ['hero', 'Et lui, il le sait ?', { mood: 'doute' }],
          ['mitsu', 'Il lit sur les lèvres, il est pas bête. Il reprend du pain.', { mood: 'peine' }],
        ],
      },
      { kind: 'talk', who: 'iwa.isuzu-presidence', talk: 'iwa.audience.proces', goal: 'Traduis tout, y compris les soupirs. L’audience est ouverte.' },
      { kind: 'fight', foe: 'iwa.carrier', at: L.accuse, goal: 'Un carrier vient de monter sur le banc de l’accusé. Fais-le descendre.' },
      { kind: 'talk', who: 'gora', at: L.juge, talk: 'iwa.audience.verdict', goal: 'Reprends ta place à côté de Dôgo. Le conseil vote.' },
      { kind: 'talk', who: 'rino-iwa', at: L.gorge, talk: 'iwa.audience.gorge', leave: true, goal: 'Rinô t’attend au bord de la gorge, avec de l’eau et pas de sandales.' },
    ],
    reward: [{ xp: 180 }, { money: 50 }, { start: 'iwa.douce' }],
  },

  'iwa.douce': {
    kind: 'main', rank: 'B', title: 'La Douce',
    steps: [
      { kind: 'talk', who: 'enju', at: L.puitsMine, talk: 'iwa.douce.corde', goal: 'Rejoins Dôgo devant l’entrée murée du Bastion. Quelqu’un a apporté trente mètres de corde.' },
      { kind: 'trial', game: 'sanctuaire', at: L.puitsMine, goal: 'Descends. Dôgo marche derrière toi et lit la roche avec ses paumes.', with: { rooms: ['ombre', 'poids', 'echo'], twist: 'eboulement' } },
      {
        kind: 'find', goal: 'Trente-huit personnes ont vécu ici dix-neuf jours. Regarde comment.',
        spots: [
          { at: { ...L.bastion, name: 'Cabane du chef de poste' }, name: 'Ordre de service', note: 'Punaisé à la porte, daté de la veille de l’éboulement. « L’écouteur signale un danger. Il est fatigué. On continue. » La signature est superbe, sauf le R, qui ressemble à une chaise.' },
          { at: { ...L.puitsMine, name: 'Salle basse' }, name: 'Tableau des tours', note: 'Qui dort, qui tape, qui fait la soupe : tout est tracé à la règle. Trois personnes ont barré leur nom dans la colonne « dort » pour écrire « Rokuta » à la place. Il a dû protester. Quelqu’un a ajouté « ordre du chef ».' },
          { at: { ...L.s9, name: 'Deuxième galerie' }, name: 'Partie en cours', note: 'Un jeu de dames sur une plaque de tôle, boulons contre écrous. Les boulons gagnent. En recomptant, il y a un boulon de trop, glissé là en douce.' },
          { at: { ...L.borne, name: 'Galerie sous la borne' }, name: '« Ce qu’on mangera dehors »', note: 'Deux mètres de liste, au charbon. Du sel. Des nouilles. « Tout sauf du navet. » Tout en bas, quelqu’un a écrit « une pêche », et les trente-sept autres ont signé pour la pêche.' },
          { at: { ...L.fissure, name: 'Au pied de la fissure' }, name: 'Gant gauche', note: 'Un gant sans doigts, celui d’un écouteur, pendu bien droit à son clou. « Dôgo » est cousu dans l’ourlet. Tout le mur est gris de poussière, sauf autour du gant.' },
          { at: { ...L.rempart, name: 'Sous le chemin de ronde' }, name: 'Porte aux chemises', note: 'Les fentes sont bouchées avec des manches de chemise, bien tassées, de l’intérieur. Personne n’a essayé de la forcer. Tu retiens ton souffle pour écouter. Les trois coups viennent d’à côté.' },
        ],
      },
      { kind: 'talk', who: 'dogo', at: L.caporal, talk: 'iwa.douce.pompe', goal: 'Suis les trois coups. Dôgo est arrivé avant toi.' },
      { kind: 'talk', who: 'dogo', at: L.cheminee, talk: 'iwa.douce.lettres', goal: 'Porte la boîte sous la cheminée d’air, là où il y a du jour.' },
      { kind: 'trial', game: 'defend', at: L.etai, goal: 'Étaie la cheminée d’air pendant que la galerie essaie de se refermer.' },
      { kind: 'talk', who: 'mitsu', at: L.puitsMine, talk: 'iwa.douce.enfants', goal: 'Remonte. Il y a deux paires de chaussures en trop devant l’entrée.' },
    ],
    reward: [{ xp: 190 }, { money: 50 }, { start: 'iwa.armure' }],
  },

  'iwa.armure': {
    kind: 'main', rank: 'A', title: 'L’armure',
    steps: [
      { kind: 'wait', hour: 1, at: L.dogo, goal: 'Dôgo a une phrase à dire à Gôra. Il l’a cherchée toute la nuit, puis toute la journée. Attends le soir dans sa cour.' },
      {
        kind: 'walk', who: 'dogo', to: L.crochets, goal: 'Dôgo doit dire une phrase à Gôra. Fais-la-lui répéter jusqu’à la forge.',
        lines: [
          ['dogo', '« Gôra, assieds-toi. » Non. Avec l’armure, le banc casse.', { mood: 'peur' }],
          ['dogo', '« Gôra, tu as eu un fils. » Trop vite ?'],
          ['hero', 'Un peu.'],
          ['dogo', '« Gôra, il fait beau. Et tu as eu un fils. »'],
          ['hero', 'C’est pire.'],
          ['dogo', 'Et là, c’est trop fort ?'],
          ['hero', 'Là, vous avez juste bougé les lèvres.'],
          ['dogo', 'C’est la meilleure de toutes.', { mood: 'épuisé' }],
          ['dogo', 'J’ai pris une pomme, pour m’occuper les doigts. Si je crie, tu baisses la main.', { mood: 'peur' }],
        ],
      },
      { kind: 'talk', who: 'yone', at: L.crochets, talk: 'iwa.armure.cle', goal: 'Demande à Yone pourquoi une cheminée de sa forge ne fume jamais.' },
      { kind: 'trial', game: 'seal', at: L.cloche, goal: 'Ouvre la cheminée froide avec la clé qui ne sert à rien.' },
      { kind: 'talk', who: 'gora', at: L.cloche, talk: 'iwa.armure.corde', goal: 'Quelqu’un a allumé une lampe, là-dedans, et balayé. Entre.' },
      { kind: 'talk', who: 'hachiro', at: L.rempart, talk: 'iwa.armure.mur', leave: true, goal: 'La ville se fend. Cours au chemin de ronde, on y crie beaucoup.' },
      { kind: 'trial', game: 'siege', at: L.rempart, goal: 'Les frères Kanamono veulent le gong du poste. Défends-le avec Teppei, Hachiro, Enju et Rinô.', with: { captain: 'iwa.kanamono', twist: 'eboulement', props: 'iwa', roles, texts } },
      { kind: 'fight', foe: 'iwa.gora', at: L.cloche, goal: 'Retourne à la cheminée froide. Dôgo y est toujours, avec Gôra et la cloche.' },
      { kind: 'talk', who: 'gora', at: L.cloche, talk: 'iwa.armure.echarpe', goal: 'Assieds-toi à côté de Gôra. Tu tiens quelque chose de rouge.' },
      { kind: 'talk', who: 'dogo', at: L.crochets, talk: 'iwa.armure.clochette', goal: 'Dôgo plante un clou au mur de Yone, et il regarde ton poignet.' },
    ],
    reward: [{ xp: 300 }, { money: 60 }, { start: 'iwa.montagne' }],
  },

  'iwa.montagne': {
    kind: 'main', rank: 'B', title: 'Ouvrir ou graver',
    steps: [
      { kind: 'wait', hour: 2, at: L.conseil, goal: 'Isuzu a ouvert sa fenêtre, au-dessus du conseil. Attends la nuit sur la place.' },
      {
        kind: 'find', goal: 'Isuzu lit les noms à sa fenêtre. Marche dans les rues pendant ce temps-là.',
        spots: [
          { at: L.pave, name: 'Pavé retourné', note: 'La voix d’Isuzu descend toute la rue. On a remis le pavé à l’endroit, le nom dessus, et lavé les lettres à l’eau claire. Une brosse numérotée sèche à côté. Les gens n’enjambent plus. Ils font le tour.' },
          { at: L.ecole, name: '« Kinzô »', note: 'Chisa est sortie avec la brioche. Elle n’a rien répété. Elle laisse passer le premier tour. Elle attend le deuxième, une main sur la grille.' },
          { at: L.koto, name: '« Shimeko »', note: 'Les bottes sont descendues de l’étagère. Kinu est assise par terre, à côté, comme on attend quelqu’un qui se chausse. La pancarte « Tout est à vendre » est retournée contre la vitre.' },
          { at: L.s11, name: 'Plat à tarte', note: 'Une dame dit le prénom de son mari. Elle attend, le plat serré contre elle. Elle le redit. Cette fois, rien ne vient le lui reprendre.' },
          { at: L.forge, name: '« Umekichi »', note: 'Yone a lâché la corde du second soufflet. Elle s’essuie les yeux avec le bras, une fois, deux fois. Le feu est éteint. Il n’y a pas de fumée.' },
        ],
      },
      { kind: 'talk', who: 'dogo', at: L.conseil, talk: 'iwa.montagne.fenetre', goal: 'Il en reste dix-sept à lire. Dôgo t’attend sous la fenêtre.' },
      { kind: 'wait', hour: 0, at: L.parvis, goal: 'Le conseil se réunit au jour, dehors. Attends le matin sur le parvis.' },
      { kind: 'talk', who: 'iwa.isuzu-conseil', at: L.parvis, talk: 'iwa.montagne.parvis', goal: 'Le conseil s’est assis sur le parvis, dehors, à même la pierre. Va les écouter.' },
      { kind: 'trial', game: 'convoi', if: est('choix', 'ouvrir'), at: L.neuf, goal: 'Vide le Quartier Neuf avant ce soir. La grand-mère du douze ne part pas sans ses poules.', with: { cargo: 'les meubles du Quartier Neuf, une grand-mère et six poules', twist: 'eboulement' } },
      {
        kind: 'find', if: est('choix', 'ouvrir'), goal: 'Vérifie qu’il ne reste personne dans les maisons.',
        spots: [
          { at: L.penchee, name: 'Maison penchée', note: 'Sur la porte : « Dernière visite. » Wataru a barré le prix. La maison attend que tu sois dehors, puis elle fait un petit bruit de chaise qu’on recule.' },
          { at: L.neuf, name: 'Numéro six', note: 'Le berceau a laissé deux rails bien nets sur le plancher, du mur à la fenêtre. Pour le caler, on avait plié un papier en huit sous un pied. C’est le contrat de vente.' },
          { at: L.s12, name: 'Escalier neuf', note: 'Il ne monte plus à rien. Une dame l’a balayé ce matin, marche après marche, à reculons, et elle a emporté le balai.' },
        ],
      },
      { kind: 'wait', hour: 2, at: L.puitsMine, if: est('choix', 'ouvrir'), goal: 'On creuse au Bastion, par équipes. Personne ne parle, on écoute la pompe. Prends ton tour jusqu’à la nuit.' },
      { kind: 'wait', hour: 0, at: L.puitsMine, if: est('choix', 'ouvrir'), goal: 'Troisième nuit. La pompe s’est tue : quelqu’un est arrivé jusqu’à elle. Attends le jour avec les autres.' },
      { kind: 'talk', who: 'gora', if: est('choix', 'ouvrir'), at: L.puitsMine, talk: 'iwa.montagne.ouvrir', goal: 'On remonte les brancards au Bastion. Gôra a apporté un drap long.' },
      { kind: 'trial', game: 'carillon', if: est('choix', 'graver'), at: L.corniche, goal: 'Amène les coups de la pompe jusqu’au jour et accorde le tuyau avec Dôgo. Il écoute avec les dents.', with: { partner: 'dogo' } },
      { kind: 'wait', hour: 2, at: L.corniche, if: est('choix', 'graver'), goal: 'Dôgo grave, la ville taille des étais. Personne n’ose regarder la falaise. Passe-lui ses ciseaux jusqu’à la nuit.' },
      { kind: 'wait', hour: 0, at: L.corniche, if: est('choix', 'graver'), goal: 'Sixième nuit. Dôgo pose son ciseau, et il n’ose pas reculer pour regarder. Attends le jour avec lui.' },
      {
        kind: 'find', if: est('choix', 'graver'), goal: 'Passe devant la falaise le matin où la ville découvre les noms.',
        spots: [
          { at: L.corniche, name: 'Bout du tuyau', note: 'Trois coups, un blanc, trois coups. Un enfant y colle l’oreille et demande qui c’est. Son père répond : « Ton oncle. » L’enfant crie bonjour dans le tuyau.' },
          { at: L.paroi, name: 'Shimeko', note: 'Deux lacets défaits pendent du K. Kinu a trouvé ça déplacé et l’a dit très haut. Elle est revenue deux fois depuis, la deuxième avec des bottes sous le bras.' },
          { at: L.dalles, name: 'Brosse cassée', note: 'La brosse de Hachiro, cassée en deux sur le genou. Il a joint le reçu. Motif : « Usure. »' },
        ],
      },
      { kind: 'talk', who: 'gora', if: est('choix', 'graver'), at: L.corniche, talk: 'iwa.montagne.graver', goal: 'Gôra cherche une lettre au pied de la falaise.' },
      { kind: 'talk', who: 'enju', at: L.cartes, talk: 'iwa.montagne.tsuji', goal: 'Enju a posé deux tabourets devant sa porte. Va voir lequel est pour toi.' },
      {
        kind: 'walk', who: 'mitsu', at: L.bassin, to: L.arrivee, goal: 'Mitsu t’attend au bassin des bêtes. Remonte la rue avec elle : Dôgo et Kota sont partis devant, et Rinô devant eux.',
        lines: [
          ['mitsu', 'Là-haut, regarde. Il nous parle déjà. C’est pratique, pas besoin de crier.', { mood: 'joie' }],
          ['hero', 'Il dit quoi ?'],
          ['mitsu', 'Que tu marches comme un tiroir.', { mood: 'ruse' }],
          ['hero', 'Il a dit ça ?'],
          ['mitsu', 'Au mot près. J’arrange plus rien, maintenant. Il dit aussi que la soupe de Rinô, c’est de l’eau chaude avec des regrets.', { mood: 'joie' }],
          ['hero', 'Je préférais quand tu mentais.'],
          ['mitsu', 'Il dit que c’est sa meilleure semaine. Et que c’est idiot, une semaine pareille.', { mood: 'doute' }],
          ['hero', 'Ça, tu l’as arrangé.'],
          ['kota', 'Non.'],
        ],
      },
      { kind: 'talk', who: 'dogo', at: L.arrivee, talk: 'iwa.montagne.adieu', goal: 'Fais tes adieux en haut de la rue. Il est onze heures vingt-huit.' },
    ],
    reward: [{ xp: 200 }, { money: 60 }],
  },
}
