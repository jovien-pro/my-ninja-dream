// Huit rencontres du port de brume. Les quatre premières s'ouvrent après « kiri.brume », les autres après « kiri.quai ».
import { porter } from './oubli.js'
import { enMer } from './gens.js'
const port = (ward, ahead, side, name, more) => ({ site: 'kiri', ward, ahead, side, name, ...more })
const joie = { mood: 'joie' }, peine = { mood: 'peine' }, doute = { mood: 'doute' }, peur = { mood: 'peur' }, ruse = { mood: 'ruse' }, colere = { mood: 'colère' }, epuise = { mood: 'épuisé' }
const pres = (mood) => ({ mood, shot: 'close' }), loin = (mood) => ({ mood, shot: 'wide' })
const si = (cond, extra) => ({ ...extra, if: cond })
const est = (fait, valeur) => ({ is: [fait, valeur] }), non = (cond) => ({ not: cond }), tous = (...all) => ({ all })
const medaille = (quete, n) => est('epreuve.' + quete, n)
// Tant que la cloche sonne, personne d'autre que le héros n'entend le nom d'un effacé.
const sonne = { not: 'cloche.kiri' }, muette = { flag: 'cloche.kiri' }
const dehors = { not: { done: 'kiri.debarquer' } }, rentres = { done: 'kiri.debarquer' }
const mikan = { flag: 'kiri.mikan' }, sansNom = { not: 'kiri.mikan' }

export const talks = {
  // La voix d'Osen
  'kiri.osen.aphone': { who: 'kiri.osen', start: 'a', nodes: {
    a: {
      say: [
        ['kiri.osen', 'Approche ! Encore ! Je n’ai plus de voix !', epuise],
        ['hero', 'On vous entend du phare.'],
        ['kiri.osen', 'C’est un chuchotement ! C’est le plus bas que j’aie ! Dedans, c’est un désert !', peine],
        ['hero', 'C’est arrivé comment ?'],
        ['kiri.osen', 'Un marchand d’anguilles ! Il s’annonçait trop bas, ça me faisait de la peine ! J’ai fait les deux voix toute la journée !', si(dehors, joie)],
        ['kiri.osen', 'C’est les vingt-cinq noms ! Elle est partie avec le dernier, et elle n’est jamais revenue entière !', si(rentres, peine)],
        ['kiri.osen', 'Et ce soir, il faut crier les coins ! Sans ça, les gens tournent au hasard ! Et ici, au bout du hasard, il y a le canal !', peur],
        ['kiri.osen', 'Fais-le pour moi, et j’oublie tes deux ryôs d’amende ! Je les avais déjà oubliés, mais là, j’oublie que je m’en souviens !', si(est('kiri.osen', 'amende'), ruse)],
        ['kiri.osen', 'Et ne me dis pas que c’est le sommeil ! Je dors ! C’est ma voix qui a des insomnies !', si(est('kiri.osen', 'dort'), colere)],
      ],
      pick: [
        { text: 'Donnez ce porte-voix. Je crierai mieux que vous.', to: 'mieux', do: { set: ['kiri.osen.defi', 'mieux'] } },
        { text: 'Dites-moi quoi crier, et je le crie.', to: 'quoi', do: { set: ['kiri.osen.defi', 'quoi'] } },
        { text: 'Pas ce soir, Osen.', to: 'non' },
      ],
    },
    mieux: {
      say: [
        ['kiri.osen', 'Mieux que moi ! Osen annonce qu’elle rit ! Ha !', joie],
        ['hero', 'Vous riez fort, pour quelqu’un sans voix.'],
        ['kiri.osen', 'Le rire, ça passe par un autre tuyau !', ruse],
      ],
      to: 'oui',
    },
    quoi: {
      say: [
        ['kiri.osen', 'Enfin une question de métier ! Le coin, puis le côté ! Coin du four, à droite ! Coin des lanternes, à gauche !', joie],
        ['hero', 'Et si je me trompe ?'],
        ['kiri.osen', 'Soixante personnes posent le pied dans du blanc parce que tu l’as dit ! Alors tu ne te trompes pas !', ruse],
      ],
      to: 'oui',
    },
    oui: {
      say: [
        ['hero', 'Et vous, qui vous annonce, quand vous rentrez chez vous ?'],
        ['kiri.osen', 'Moi ? On n’annonce pas la crieuse ! C’est la crieuse qui annonce !', joie],
        ['kiri.osen', 'Quelle question.', pres('doute')],
        ['kiri.osen', 'Et règle-moi ce pavillon ! Il est taillé pour mes poumons ! Avec les tiens, il va faire le canard !', ruse],
      ],
      do: { start: 'kiri.voix' },
    },
    non: {
      say: [
        ['kiri.osen', 'Je comprends ! Je vais m’éteindre ici, sur mon estrade, sans déranger !', peine],
        ['kiri.osen', 'On m’a bien entendue m’éteindre, jusqu’au canal ?', ruse],
      ],
    },
  } },

  'kiri.tasuke.collision': { who: 'kiri.tasuke', start: 'a', nodes: {
    a: {
      say: [
        ['kiri.ofuji', 'Plus un geste il y a trente épingles par terre et une botte sur mon pied.', colere],
        ['kiri.tasuke', 'Semelle de corde. Talon gauche mangé par le dehors.', doute],
        ['kiri.tasuke', 'Bonsoir, Ofuji.', peur],
        ['kiri.ofuji', 'Onze ans qu’il change de trottoir et il me salue par les pieds.', colere],
        ['kiri.tasuke', 'C’est vous qui changez. Moi, je reste en face, pour ne pas gêner.'],
        ['kiri.ofuji', 'Il m’a dit devant toute une file que je penchais on ne dit pas à une femme qu’elle penche.', colere],
        ['kiri.tasuke', 'Je n’ai jamais dit que c’était laid.', peine],
        ['kiri.ofuji', 'Et toi là avec le porte-voix, « à droite » pour lui « à gauche » pour moi et on arrive nez à nez, fais-moi un dessin.', colere],
      ],
      pick: [
        { text: 'Je confonds la droite et la gauche.', to: 'erreur', do: { set: ['kiri.osen.coin', 'erreur'] } },
        { text: 'C’était exprès.', to: 'expres', do: { set: ['kiri.osen.coin', 'expres'] } },
      ],
    },
    erreur: {
      say: [
        ['kiri.ofuji', 'Ça se soigne donne ton pouce, je noue un fil rouge, le rouge c’est la droite.', ruse],
        ['hero', 'C’est mon pouce gauche.'],
        ['kiri.ofuji', 'Eh bien maintenant c’est ta droite.', ruse],
      ],
      to: 'fin',
    },
    expres: {
      say: [
        ['kiri.tasuke', 'Mauvaise semelle. Bonne idée.', ruse],
        ['kiri.ofuji', 'Vous étiez au courant.', colere],
        ['kiri.tasuke', 'Non. Mais je n’ai pas freiné.', doute],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['kiri.tasuke', 'Le trottoir d’en face était plein de trous. Je l’ai rebouché le premier hiver, de nuit. Vous descendiez avec des talons.', peine],
        ['kiri.ofuji', 'J’ai avalé une épingle.', peur],
        ['kiri.tasuke', 'Elle est dans ma manche.', doute],
        ['kiri.ofuji', 'Rendez-la-moi.'],
        ['kiri.tasuke', 'Laissez-la un peu.', pres('peine')],
      ],
    },
  } },

  'kiri.osen.bonsoir': { who: 'kiri.osen', start: 'a', nodes: {
    a: {
      say: [
        ['kiri.osen', 'Alors ! Combien à l’eau ?', peur],
        ['hero', 'Aucun. Un marchand de balais a fini par s’annoncer à lui-même.'],
        ['kiri.osen', 'Et soixante personnes dans le mur d’Orin, en file, poliment ! J’ai tout entendu ! En une soirée, tu m’as fait passer pour un génie !', joie],
        ['kiri.osen', 'Tu devais crier mieux que moi ! On t’entendait jusqu’au puits ! Moi, on m’entend jusqu’aux crabes !', si(est('kiri.osen.defi', 'mieux'), ruse)],
        ['kiri.osen', 'Et tu articules bien ! C’étaient les mauvais côtés, mais on aurait pu les écrire !', si(est('kiri.osen.defi', 'quoi'), ruse)],
        ['kiri.osen', 'Tasuké dans Ofuji, exprès ! Onze ans que je crie l’un, que je compte dix et que je crie l’autre ! Il suffisait de ne pas compter !', si(est('kiri.osen.coin', 'expres'), joie)],
        ['kiri.osen', 'Tasuké dans Ofuji ! Onze ans que je crie l’un, que je compte dix et que je crie l’autre ! Ma plus belle manœuvre, ruinée par un pouce !', si(est('kiri.osen.coin', 'erreur'), ruse)],
        ['hero', 'Votre voix va beaucoup mieux.'],
        ['kiri.osen', 'Non ! Si. Bon.', doute],
        ['kiri.osen', 'Quand ils se sont perdus. Ils ont appelé quelqu’un ?', peur],
        ['hero', 'Osen. Toute la rue appelait Osen.'],
        ['kiri.osen', 'Évidemment. Ils étaient perdus.', peine],
        ['kiri.osen', 'Je crie deux cents noms par jour. Le mien, c’est moi qui le dis, en passant les coins. Comme on tâte ses clés.', peine],
        ['kiri.osen', 'Ce soir, je ne l’ai pas dit. Pour voir.', pres('peine')],
      ],
      pick: [
        { text: '[Crier son nom dans le porte-voix]', to: 'crier', do: { set: ['kiri.osen.nom', 'crie'] } },
        { text: '[Poser le porte-voix et ne plus rien dire]', to: 'silence', do: { set: ['kiri.osen.nom', 'silence'] } },
      ],
    },
    crier: {
      say: [
        ['hero', 'Ici {nom} ! Je n’ai rien à annoncer ! Bonsoir, Osen !', loin('joie')],
        ['kiri.osen', 'Mais tais-toi ! On va t’entendre !', peur],
        ['hero', 'Bonsoir, Osen !', joie],
        ['kiri.osen', 'Moins fort ! Les gens vont croire qu’il se passe quelque chose !', peur],
      ],
      to: 'reponse',
    },
    silence: {
      say: [
        ['kiri.osen', 'Quoi ? Qu’est-ce que tu écoutes ?', doute],
        ['kiri.osen', 'C’est ça que vous avez dans les oreilles, vous autres, toute la journée ? Mais c’est affreux.', peur],
        ['hero', 'Attendez.'],
        ['kiri.osen', 'J’attends. Je n’ai jamais attendu aussi bas.', doute],
      ],
      to: 'reponse',
    },
    reponse: {
      say: [
        ['kiri.tamae', 'Ici Tamae, et. Bonsoir, Osen.', si(sonne, loin('calme'))],
        ['kiri.tamae', 'Ici Tamae, et Eikichi. Bonsoir, Osen.', si(muette, loin('calme'))],
        ['kiri.eikichi', 'Bonsoir. Eikichi. Pardon, elle venait de le dire.', si(muette, doute)],
        ['kiri.mankichi', 'Maquereau, deux ! Non ! Je ne vends rien ! (Bonsoir, Osen.)'],
        ['kiri.orin', 'Bonsoir Osen il me reste un pain il est pour toi il est plat il a pris soixante personnes !', joie],
        ['kiri.oshima', 'Oshima, quatre-vingt-un ans, hanche gauche. Je ne tourne nulle part, je suis dans mon lit. Bonsoir, Osen.', si(sonne)],
        ['kiri.oshima', 'Oshima, quatre-vingt-deux ans, hanche gauche. Je ne tourne nulle part, je suis dans mon lit. Bonsoir, Osen.', si(muette)],
        ['kiri.tasuke', 'Ici Tasuké. À gauche. Bonsoir, Osen.', doute],
        ['kiri.ofuji', 'Ici Ofuji à gauche aussi ça n’a aucun rapport bonsoir Osen.', ruse],
        ['hero', 'Vous ne répondez pas ?'],
        ['kiri.osen', 'Là. Là, par contre, je n’ai vraiment plus de voix.', pres('peine')],
      ],
    },
  } },

  // Le plus beau poisson
  'kiri.mankichi.enchere': { who: 'kiri.mankichi', start: 'a', nodes: {
    a: {
      say: [
        ['kiri.oshima', 'Oshima, quatre-vingt-un ans, hanche gauche, et je mets trente ryôs sur cette dorade.', si(sonne, colere)],
        ['kiri.oshima', 'Oshima, quatre-vingt-deux ans, hanche gauche, et je mets trente ryôs sur cette dorade.', si(muette, colere)],
        ['kiri.mankichi', 'Pas à vendre ! Elle est à quelqu’un ! Maquereau, deux !', colere],
        ['kiri.oshima', 'Elle était déjà à quelqu’un quand je marchais sans canne. À qui ?'],
        ['kiri.mankichi', '(Je ne sais pas.)', si(dehors, doute)],
        ['kiri.mankichi', '(Ça ne regarde pas votre hanche.)', si(rentres, doute)],
        ['kiri.oshima', 'Trente-cinq.', ruse],
        ['kiri.mankichi', 'Pas à vendre !', colere],
        ['kiri.oshima', 'Quarante.', ruse],
        ['kiri.mankichi', 'Vendue !', joie],
        ['kiri.mankichi', '(Qu’est-ce que j’ai fait.)', peur],
        ['kiri.oshima', 'Une affaire. Pour une fois.', ruse],
        ['kiri.mankichi', '(Chaque matin, la plus belle va sur ce crochet. C’est ma main qui choisit. Je lui demande pour qui, elle ne me répond pas.)', si(tous(dehors, non(est('kiri.mankichi', 'dit'))), peine)],
        ['kiri.mankichi', '(Tu m’as dit qu’il était au quai neuf. Depuis, j’accroche, je décroche, et je ne traverse pas. On donne comment, à quelqu’un qu’on ne connaît pas ?)', si(tous(dehors, est('kiri.mankichi', 'dit')), peine)],
        ['kiri.mankichi', '(Je sais pour qui, maintenant. Je prépare une phrase. Il arrive, je lui crie un prix. Et le soir, je jette son poisson derrière l’étal, comme avant.)', si(rentres, peine)],
        ['kiri.mankichi', '(Et là, le crochet est vide. Il n’a jamais été vide. Regarde mes mains.)', pres('peur')],
      ],
      pick: [
        { text: 'Je vais vous en pêcher une autre.', to: 'oui' },
        { text: 'Vous en aurez une plus belle demain.', to: 'non' },
      ],
    },
    oui: {
      say: [
        ['kiri.mankichi', '(Au quai neuf, ça mord, depuis que ce navire fait de l’ombre.)', doute],
        ['kiri.mankichi', 'Et choisis-la ! Ne la prends pas, choisis-la ! C’est la moitié du métier !', joie],
      ],
      do: { start: 'kiri.poisson' },
    },
    non: {
      say: [
        ['kiri.mankichi', '(Demain, oui. Et ce soir ?)', peine],
        ['kiri.mankichi', 'Maquereau, deux.', epuise],
      ],
    },
  } },

  'kiri.mankichi.crochet': { who: 'kiri.mankichi', start: 'a', nodes: {
    a: {
      say: [
        ['kiri.mankichi', 'Par les ouïes ! On ne tient pas une dame par la queue !', colere],
        ['kiri.mankichi', 'Oh. Elle fait la tête ! Une dorade qui fait la tête, elle est de ce matin !', joie],
        ['kiri.mankichi', '(Voilà. Elle est à sa place. Je respire.)', epuise],
        ['hero', 'Et ce soir, elle va où ?'],
        ['kiri.mankichi', '(Je ferme. Je la décroche. Je la jette derrière l’étal.)', doute],
        ['hero', 'La plus belle de la journée ?'],
        ['kiri.mankichi', '(J’ai essayé de la manger, une fois. Je l’ai cuite, je l’ai posée sur la table, et j’ai attendu une heure que quelqu’un commence.)', pres('peine')],
      ],
      pick: [
        { text: 'Ce soir, donnez-la.', to: 'donner', do: { set: ['kiri.mankichi.soir', 'donner'] } },
        { text: 'Jetez-la. Je regarderai où elle tombe.', to: 'jeter', do: { set: ['kiri.mankichi.soir', 'jeter'] } },
      ],
    },
    donner: {
      say: [
        ['kiri.mankichi', '(Moi ? Me planter au milieu du pont avec une dorade et l’air aimable ?)', peur],
        ['hero', 'Par exemple.'],
        ['kiri.mankichi', '(Je ne sais pas donner. Je sais jeter. C’est presque le même geste. On lâche plus vite.)', peine],
      ],
    },
    jeter: {
      say: [
        ['kiri.mankichi', '(Je tourne le dos, à ce moment-là. J’entends un bruit. Je me dis : ça, c’est l’eau.)', doute],
        ['hero', 'Et ce n’est pas l’eau ?'],
        ['kiri.mankichi', '(Ça ne fait pas plouf.)', pres('peur')],
      ],
    },
  } },

  'kiri.cuisine.arete': { who: 'kiri.cuisine', start: 'a', nodes: {
    a: {
      say: [
        ['kiri.cuisine', 'Attention à la planche, elle est mouillée. C’est moi. C’est les radis.', peine],
        ['kiri.cuisine', 'On m’appelle Cuisine. C’est court, pour quelqu’un de ma largeur, mais je n’ai que ça.', si(non({ done: 'kiri.quai' }), doute)],
        ['hero', 'Elle vient tous les soirs, cette dorade ?'],
        ['kiri.cuisine', 'Depuis qu’on est à quai. C’est le gris qui livre. Le premier soir, j’ai couru pour la rendre. Il s’est assis et il a attendu son pourboire.', joie],
        ['kiri.cuisine', 'Regarde, sous l’ouïe. Une entaille, une seule, pour que l’écaille reste belle. Tu en connais beaucoup, des gens qui font ça à un poisson qu’ils jettent ?', peine],
        ['hero', 'Vous savez qui c’est.'],
        ['kiri.cuisine', 'Moi, j’en connais un. Enfin. J’en ai connu un. Passe-moi ce radis.', si(tous(dehors, non({ done: 'kiri.quai' })), doute)],
        ['kiri.cuisine', 'C’est Murmure tout craché. Il crie comme un phoque et il coupe comme une maman.', si(tous(dehors, { done: 'kiri.quai' }), joie)],
        ['kiri.cuisine', 'Il me crie dix-huit le bar en pleine figure, et le soir il me fait livrer par un chat. On a toujours été une famille de timides.', si(rentres, ruse)],
        ['kiri.cuisine', 'Celle d’hier, je l’ai faite au sel. Tiens, l’arête, de la tête à la queue, rien de cassé. Chez nous, on la rend entière. Ça veut dire qu’on n’a rien laissé.'],
        ['hero', 'C’est où, chez vous ?', si(dehors)],
        ['kiri.cuisine', 'Derrière le rideau, à gauche de la balance. Baisse la tête, la poutre est basse.', si(dehors)],
        ['hero', 'La balance de qui ?', si(dehors)],
        ['kiri.cuisine', 'Ils sont forts, les radis, cette année.', si(dehors, pres('peine'))],
        ['hero', 'Vous pourriez lui parler.', si(rentres)],
        ['kiri.cuisine', 'De quoi ? Tout est dans l’arête. Ah, si. Dis-lui que j’ai encore la bosse de sa poutre.', si(rentres, ruse)],
      ],
      pick: [
        { text: 'Je lui dirai qui l’a mangée.', to: 'dire', do: [{ set: ['kiri.cuisine.arete', 'dire'] }, { give: 'kiri-arete' }] },
        { text: 'Je lui rends l’arête, c’est tout.', to: 'rendre', do: [{ set: ['kiri.cuisine.arete', 'rendre'] }, { give: 'kiri-arete' }] },
      ],
    },
    dire: {
      say: [
        ['kiri.cuisine', 'Dis-lui que c’est quelqu’un de grand.', si(dehors, doute)],
        ['kiri.cuisine', 'Non. Dis-lui que c’était bon. S’il insiste, tu montres avec la main. Pas trop haut, il va avoir peur.', si(dehors, ruse)],
        ['kiri.cuisine', 'Il le sait. Dis-le quand même. Il aime bien vérifier.', si(rentres, joie)],
      ],
    },
    rendre: {
      say: [
        ['kiri.cuisine', 'C’est déjà bavard, une arête.', peine],
        ['hero', 'Et s’il pose des questions ?'],
        ['kiri.cuisine', 'Tu réponds que la peau était croustillante. Il va s’inquiéter toute la nuit, il adore ça.', joie],
      ],
    },
  } },

  'kiri.mankichi.entiere': { who: 'kiri.mankichi', start: 'a', nodes: {
    a: {
      say: [
        ['kiri.mankichi', 'Rouget, six ! Rouget…', joie],
        ['kiri.mankichi', '(C’est quoi, ça ?)', doute],
        ['hero', 'La réponse.'],
        ['kiri.mankichi', '(Elle est entière.)', pres('peur')],
        ['kiri.mankichi', '(Les gens la cassent. Ils la cachent sous le pain. Il n’y a qu’à la table de ma mère qu’on la rendait comme ça. On était trois à savoir le faire.)', doute],
        ['kiri.mankichi', '(Ma mère. Moi.)', si(dehors)],
        ['hero', 'Ça fait deux.', si(dehors)],
        ['kiri.mankichi', '(J’ai compté aussi.)', si(dehors, peine)],
        ['hero', 'Celui qui l’a mangée est haut comme ça.', si(tous(dehors, est('kiri.cuisine.arete', 'dire')))],
        ['kiri.mankichi', '(Monte encore. Encore. Voilà. C’est là que je regarde, le matin, quand je crie mon premier prix.)', si(tous(dehors, est('kiri.cuisine.arete', 'dire')), peur)],
        ['hero', 'La peau était croustillante, paraît-il.', si(tous(dehors, est('kiri.cuisine.arete', 'rendre')))],
        ['kiri.mankichi', '(Croustillante ou brûlée ? Il a dit lequel ? Non. Ne me dis pas qui c’est. Croustillante ou brûlée ?)', si(tous(dehors, est('kiri.cuisine.arete', 'rendre')), peur)],
        ['hero', 'Il connaît la poutre, derrière votre rideau.', si(dehors)],
        ['kiri.mankichi', '(Il y a un chiffon cloué dessus. Moi, je passe sans me baisser. Je le lave tous les printemps, et je n’ai jamais su quelle tête je protégeais.)', si(dehors, peine)],
        ['kiri.mankichi', '(Ma mère. Moi. Et ce grand idiot, le jour où Suzu l’a amené à table. Il l’a rendue entière, avec les yeux. Ma mère a dit : celui-là, on le garde.)', si(rentres, peine)],
        ['hero', 'Il l’a finie. Je devais vous le dire quand même.', si(tous(rentres, est('kiri.cuisine.arete', 'dire')))],
        ['hero', 'La peau était croustillante, paraît-il.', si(tous(rentres, est('kiri.cuisine.arete', 'rendre')))],
        ['kiri.mankichi', '(Et sa bosse ? Il l’a toujours ? J’ai cloué un chiffon sur cette poutre le lendemain de son départ. Et puis j’ai oublié pourquoi il y avait un chiffon.)', si(rentres, peine)],
        ['kiri.mankichi', '(Il faut que j’y aille. Avec quoi ? On n’arrive pas chez les gens avec juste sa tête.)', peur],
      ],
      pick: [
        { text: 'Avec le bar. C’est le plus beau qui vous reste.', to: 'bar', do: { set: ['kiri.mankichi.mains', 'bar'] } },
        { text: 'Les mains vides. Vous lui devez une visite.', to: 'vides', do: { set: ['kiri.mankichi.mains', 'vides'] } },
      ],
    },
    bar: {
      say: [
        ['kiri.mankichi', 'Bar de ligne ! Dix-huit !', joie],
        ['hero', 'Vous n’allez pas le lui vendre.'],
        ['kiri.mankichi', '(C’est sorti tout seul.)', peur],
      ],
      to: 'fin',
    },
    vides: {
      say: [
        ['kiri.mankichi', '(Vides ? Et j’en fais quoi ? Regarde-les. Elles ne savent même pas où se mettre.)', peur],
        ['hero', 'Dans les poches.'],
        ['kiri.mankichi', '(Il y a du gros sel, dans mes poches.)', doute],
      ],
      to: 'fin',
    },
    fin: {
      say: [['kiri.mankichi', '(Si je dis un prix devant lui, marche-moi sur le pied. Fort.)', peur]],
      do: { take: 'kiri-arete' },
    },
  } },

  'kiri.cuisine.reserve': { who: 'kiri.cuisine', start: [{ if: est('kiri.mankichi.mains', 'vides'), to: 'vides' }, 'bar'], nodes: {
    bar: {
      say: [
        ['kiri.mankichi', 'Bar de ligne ! Dix-huit ! Dix-huit le bar !', peur],
        ['hero', 'Votre pied.'],
        ['kiri.mankichi', 'Aïe ! (Merci.)'],
        ['kiri.cuisine', 'Dix-huit ? Avec cet œil-là ? Il en vaut vingt.', ruse],
      ],
      to: 'suite',
    },
    vides: {
      say: [
        ['kiri.mankichi', 'Gros sel ! Un ryô la poignée !', peur],
        ['hero', 'Votre pied.'],
        ['kiri.mankichi', 'Aïe ! (Je n’ai rien apporté.)'],
        ['kiri.cuisine', 'Il y a une queue qui dépasse de votre tablier.', doute],
        ['kiri.mankichi', '(C’est une sardine. Elle était déjà là.)', ruse],
      ],
      to: 'suite',
    },
    suite: {
      say: [
        ['kiri.mankichi', '(On m’a dit de donner. C’est plus long que jeter. On se retrouve les bras ballants, et l’autre est encore là.)', si(est('kiri.mankichi.soir', 'donner'), peur)],
        ['kiri.mankichi', '(On a suivi mon poisson dans la brume jusqu’ici. Moi, je n’ai jamais tourné la tête.)', si(est('kiri.mankichi.soir', 'jeter'), peine)],
        ['kiri.cuisine', 'Et le gris ? C’était son emploi.', doute],
        ['kiri.mankichi', '(Il touchera la tête. On ne renvoie pas un chat.)', ruse],
      ],
      to: 'famille',
    },
    famille: {
      if: rentres, else: 'inconnu',
      say: [
        ['kiri.mankichi', 'C’est réservé ! Au nom de Gohei !', colere],
        ['kiri.cuisine', 'C’est moi.', pres('peine')],
        ['kiri.mankichi', 'Je sais que c’est toi, grand idiot ! Dix ans que je te garde la plus belle ! Dix ans que je la jette !', colere],
        ['kiri.cuisine', 'Assieds-toi. Je t’ai gardé le tabouret qui penche.', joie],
        ['kiri.mankichi', '(Je te rendrai l’arête entière.)', peine],
        ['kiri.cuisine', 'Tu la casses toujours au milieu du dos, Murmure.', ruse],
        ['kiri.mankichi', '(Ne m’appelle pas comme ça devant les rougets.)', joie],
      ],
      to: 'table',
    },
    inconnu: {
      say: [
        ['kiri.mankichi', '(C’est réservé. C’est pour vous.)', doute],
        ['kiri.cuisine', 'À quel nom ?', peur],
        ['kiri.mankichi', '(Je ne l’ai pas. J’ai le crochet, j’ai l’heure, j’ai le poisson. Le nom, non.)', peine],
        ['kiri.cuisine', 'Je ne l’ai pas non plus. On va bien s’entendre.', joie],
        ['kiri.cuisine', 'Vous entaillez toujours un doigt trop haut.', ruse],
        ['kiri.mankichi', 'Trop haut ! Vingt ans que tu me dis trop haut, et vingt ans que…', colere],
        ['kiri.mankichi', '(Pardon. Je ne sais pas à qui je parlais.)', peur],
        ['kiri.cuisine', 'Non, non. Criez-moi encore un peu dessus.', pres('peine')],
      ],
      to: 'soupe',
    },
    soupe: {
      if: { done: 'kiri.noms' }, else: 'table',
      say: [
        ['kiri.mankichi', '(Depuis votre soupe, l’autre soir, j’ai un nom sur le bout de la langue, et je ne crache que des prix.)', peine],
        ['kiri.cuisine', 'On va manger d’abord. Il sortira bien pour le dessert.', doute],
        ['kiri.mankichi', '(Et s’il ne sort pas ?)', peur],
        ['kiri.cuisine', 'Vous avez du poisson pour demain, non ?', peine],
      ],
      to: 'table',
    },
    table: {
      say: [
        ['kiri.cuisine', 'Le bar, on se le garde pour demain. Allez, dix-neuf.', si(est('kiri.mankichi.mains', 'bar'), ruse)],
        ['kiri.cuisine', 'La sardine, je la pose au milieu. C’est elle, l’invitée.', si(est('kiri.mankichi.mains', 'vides'), joie)],
        ['kiri.cuisine', 'Et toi, ne reste pas debout. Ça refroidit.', { ...joie, assis: { 'kiri.cuisine': 'chaise', 'kiri.mankichi': 'chaise' } }],
      ],
      pick: [
        { text: '[S’asseoir entre eux deux]', to: 'assis', do: { set: ['kiri.poisson.table', 'assis'] } },
        { text: '[Les laisser tous les deux]', to: 'parti', do: { set: ['kiri.poisson.table', 'parti'] } },
      ],
    },
    assis: {
      say: [
        ['kiri.mankichi', '(Recule un peu, je ne le vois pas.)', { ...doute, assis: 'chaise' }],
        ['kiri.cuisine', 'Passez-moi le laurier.', si(dehors)],
        ['kiri.mankichi', '(Il est à gauche, votre laurier. Il a toujours été à gauche.)', si(dehors)],
        ['kiri.mankichi', '(Pourquoi je sais ça ?)', si(dehors, pres('peur'))],
        ['kiri.cuisine', 'Passe-moi le laurier.', si(rentres)],
        ['kiri.mankichi', '(À gauche. Toujours à gauche. Tu n’as rien changé.)', si(rentres, peine)],
      ],
    },
    parti: {
      say: [
        ['kiri.cuisine', 'Je te garde une assiette ! Sous le torchon !', loin('joie')],
        ['kiri.mankichi', '(Demain, je l’accroche et je crie « réservé ». Vous levez la main ?)', si(dehors, doute)],
        ['kiri.cuisine', 'Et si on vous demande à qui ?', si(dehors, doute)],
        ['kiri.mankichi', '(Je crierai plus fort.)', si(dehors, ruse)],
        ['kiri.mankichi', '(Ne commence pas la peau sans moi.)', si(rentres, joie)],
        ['kiri.cuisine', 'Quelle peau ?', si(rentres, ruse)],
      ],
    },
  } },

  // La lanterne en trop
  'kiri.tamae.compte': { who: 'kiri.tamae', start: 'a', nodes: {
    a: {
      say: [
        ['kiri.ofuji', 'Quarante et une maisons quarante-deux lanternes il y en a une de trop c’est compté c’est écrit c’est signé.', colere],
        ['kiri.tamae', 'Ici Tamae, et. Tiens l’escabeau, s’il te plaît. Elle le secoue en parlant.', si(sonne)],
        ['kiri.tamae', 'Ici Tamae, et Eikichi, qui devait tenir l’escabeau. Tiens-le, toi. Elle le secoue en parlant.', si(muette)],
        ['kiri.ofuji', 'La règle dit une maison une lanterne, celle du bout n’éclaire personne et cette nuit on l’éteint.', si(dehors)],
        ['kiri.ofuji', 'La règle dit une maison une lanterne, les absents sont rentrés celle du bout n’attend plus personne et cette nuit on l’éteint.', si(rentres)],
        ['hero', 'Elle est à qui, celle du bout ?'],
        ['kiri.tamae', 'Je l’allume tous les soirs. Personne ne me l’a demandé. Personne ne m’a dit d’arrêter. J’ai fini par la croire timide.', ruse],
        ['kiri.ofuji', 'Une lanterne ce n’est pas timide c’est de trop.', colere],
        ['kiri.tamae', 'Avant de souffler une flamme, j’aime bien savoir qui elle attend.', doute],
        ['kiri.ofuji', 'Jusqu’à cette nuit pas plus après quoi pfuit, et ramasse cette épingle.', ruse],
      ],
      pick: [
        { text: 'Je vais la voir de près.', to: 'oui' },
        { text: 'Si c’est la règle, éteignez-la.', to: 'non' },
      ],
    },
    oui: { say: [['kiri.tamae', 'La dernière du quai, après le banc. Tu la reconnaîtras. Les autres regardent la rue.']], do: { start: 'kiri.lanterne' } },
    non: {
      say: [
        ['kiri.ofuji', 'Voilà quelqu’un qui parle bien.', joie],
        ['kiri.tamae', 'Voilà quelqu’un qui parle comme le registre. Repasse avant qu’elle la souffle.'],
      ],
    },
  } },

  'kiri.tamae.armoire': { who: 'kiri.tamae', start: 'a', nodes: {
    a: {
      say: [
        ['kiri.tamae', 'Tu as ouvert l’armoire. Ofuji change l’ordre des clochettes toutes les semaines. Elle a peur qu’on vole de l’huile.'],
        ['hero', 'Celle du bout est pleine à ras bord.'],
        ['kiri.tamae', 'Je sais. Je ne l’ai jamais remplie.'],
        ['hero', 'Et ça ne vous a pas étonnée ?'],
        ['kiri.tamae', 'J’ai cru que c’était la ville. La ville croit que c’est moi. Regarde le cahier : pas une goutte n’est sortie pour elle.', doute],
        ['kiri.tamae', 'On me laisse des pièces sous trois lanternes, le compte juste, sans un mot. Sous celle-là, jamais. Celle-là boit chez quelqu’un d’autre.', si(non({ done: 'kiri.passeur' }), doute)],
        ['kiri.tamae', 'Quelqu’un vient la nuit. Quelqu’un de discret, qui sent la friture.', ruse],
      ],
      pick: [
        { text: 'Soufflez-la. On verra qui se plaint.', to: 'souffler', do: { set: ['kiri.lanterne.nuit', 'soufflee'] } },
        { text: 'Laissez-la brûler. On se cache et on regarde.', to: 'guetter', do: { set: ['kiri.lanterne.nuit', 'guet'] } },
      ],
    },
    souffler: {
      say: [
        ['kiri.tamae', 'Je ne l’ai jamais soufflée, celle-là.', peur],
        ['hero', 'C’est pour une nuit.'],
        ['kiri.tamae', 'Donne-moi ta main une seconde. Voilà. C’est fait.', pres('peine')],
        ['kiri.tamae', 'Il fait plus froid, ou c’est moi ?', loin('peine')],
      ],
    },
    guetter: {
      say: [
        ['kiri.tamae', 'Sous l’escabeau, alors. Il n’a jamais caché personne, mais il a de la bonne volonté.', joie],
        ['hero', 'On va voir mes pieds.'],
        ['kiri.tamae', 'Dans cette ville, personne ne regarde les pieds. Sauf Tasuké. Rentre les pieds.', ruse],
      ],
    },
  } },

  'kiri.orin.burette': { who: 'kiri.orin', start: [{ if: est('kiri.lanterne.nuit', 'soufflee'), to: 'noir' }, 'a'], nodes: {
    a: { say: [['kiri.orin', 'Je passais j’avais une burette à la main ça arrive à tout le monde !', peur]], to: 'suite' },
    noir: { say: [['kiri.orin', 'Elle est éteinte qui a fait ça personne n’a rien vu je la rallume et on n’en parle plus !', peur]], to: 'suite' },
    suite: {
      say: [
        ['hero', 'Vous venez souvent ?'],
        ['kiri.orin', 'Jamais ! Le mardi. Et les autres jours.', doute],
        ['kiri.orin', 'C’est du sésame. Un soir, ma pâte ne levait pas, et cette lanterne baissait. J’ai versé. Je suis rentrée, la pâte avait levé. Depuis, je n’ose plus sauter un soir.', peine],
        ['kiri.orin', 'Pas un mot à Tamae elle croirait que je critique !', ruse],
      ],
    },
  } },

  'kiri.kansuke.burette': { who: 'kiri.kansuke', start: 'a', nodes: {
    a: {
      say: [
        ['kiri.kansuke', 'On ne passe pas. C’est une inspection.'],
        ['hero', 'Avec une bouteille d’huile de friture ?'],
        ['kiri.kansuke', 'Une inspection grasse.', doute],
        ['hero', 'Il y a un avis cloué dessous. Vous l’avez lu ?'],
        ['kiri.kansuke', 'Évidemment. Très bien écrit. Belle marge. Il fait humide, non, pour la saison ?', si(non({ done: 'kiri.chaine' }), peur)],
        ['kiri.kansuke', 'J’ai lu « la ». J’ai lu « lanterne ». J’ai lu « sera ». Et là, j’ai arrêté de savoir lire.', si({ done: 'kiri.chaine' }, peine)],
      ],
      pick: [
        { text: '« Sera éteinte cette nuit. » C’est la fin de la phrase.', to: 'lit', do: { set: ['kiri.kansuke.avis', 'lit'] } },
        { text: 'C’est vrai. Très belle marge.', to: 'marge', do: { set: ['kiri.kansuke.avis', 'marge'] } },
      ],
    },
    lit: {
      say: [
        ['kiri.kansuke', 'Cette nuit ? Celle-ci ?', peur],
        ['hero', 'C’est signé Ofuji.'],
        ['kiri.kansuke', 'Alors je mets le double. Une signature, ça ne flotte pas sur l’huile.', ruse],
      ],
      to: 'cou',
    },
    marge: {
      say: [
        ['kiri.kansuke', 'N’est-ce pas. Et ça finit bien ?', doute],
        ['hero', 'Ça dépend de cette nuit.'],
        ['kiri.kansuke', 'Je n’aime pas les papiers qui dépendent. Pousse-toi, je verse.', peur],
      ],
      to: 'cou',
    },
    cou: {
      say: [
        ['hero', 'Elle vous sert à quoi, cette lanterne ?'],
        ['kiri.kansuke', 'Je garde le treuil dos à la mer. Quand elle est allumée, je tourne le dos. Quand elle baisse, je me retourne toute la nuit.', pres('peine')],
        ['kiri.kansuke', 'C’est pour mon cou.', doute],
        ['kiri.kansuke', 'Tu n’as rien vu. Je le mettrais bien dans le rapport, mais j’ai oublié ma plume.', ruse],
      ],
    },
  } },

  'kiri.ofuji.burette': { who: 'kiri.ofuji', start: 'a', nodes: {
    a: {
      say: [
        ['kiri.ofuji', 'Je viens l’éteindre c’est mon avis c’est ma signature c’est l’heure.', si(est('kiri.lanterne.nuit', 'guet'), colere)],
        ['kiri.ofuji', 'Qui l’a éteinte avant moi et qui l’a rallumée, on ne me dit rien à moi je suis seulement le registre.', si(est('kiri.lanterne.nuit', 'soufflee'), peur)],
        ['hero', 'Et la burette, dans votre manche ?'],
        ['kiri.ofuji', 'De l’huile à ciseaux elle fume moins que la friture de l’autre.', doute],
        ['hero', 'Vous saviez, pour Kansuke ?'],
        ['kiri.ofuji', 'Je sais pour les neuf, neuf burettes neuf cachotiers chacun se croit tout seul et moi je compte et je me tais.'],
        ['kiri.ofuji', 'Chaque automne je la déclare en trop et chaque soir je la remplis, il faut bien qu’elle tienne jusqu’à ce qu’on l’éteigne.', ruse],
        ['kiri.ofuji', 'Pousse-toi c’est l’heure.', colere],
      ],
      pick: [
        { text: '[Lui tendre l’éteignoir]', to: 'eteignoir', do: { set: ['kiri.ofuji.regle', 'eteignoir'] } },
        { text: 'Une maison, une lanterne. Vous comptez les maisons comment ?', to: 'compter', do: { set: ['kiri.ofuji.regle', 'compter'] } },
      ],
    },
    eteignoir: {
      say: [
        ['kiri.ofuji', 'Donne.'],
        ['kiri.ofuji', 'Il est trop petit.', doute],
        ['hero', 'C’est le bon.'],
        ['kiri.ofuji', 'Ce soir il est trop petit.', pres('peine')],
        ['kiri.ofuji', 'Si je l’éteins je ne sais pas qui ne rentre pas.', si(dehors, peine)],
        ['kiri.ofuji', 'Si je l’éteins et qu’il en manquait encore un.', si(rentres, peine)],
        ['kiri.ofuji', 'Je ne peux pas changer la règle je l’ai recopiée de ma main, à partir de quand est-ce que c’est une maison.', doute],
        ['hero', 'Quand il y a une porte ?'],
        ['kiri.ofuji', 'Viens.', joie],
      ],
    },
    compter: {
      say: [
        ['kiri.ofuji', 'Aux portes évidemment qui a le temps d’entrer chez les gens.', colere],
        ['hero', 'Et si celle-là avait une porte ?'],
        ['kiri.ofuji', 'Il n’y a rien derrière.', doute],
        ['hero', 'Vous venez de dire que vous n’entrez pas.'],
        ['kiri.ofuji', 'Des années que je cherche une faute dans ce règlement.', peine],
        ['kiri.ofuji', 'Viens vite avant que je réfléchisse.', joie],
      ],
    },
  } },

  'kiri.tamae.porte': { who: 'kiri.tamae', start: 'a', nodes: {
    a: {
      say: [
        ['kiri.tamae', 'Une porte. Debout, toute seule, au bout du quai.', doute],
        ['kiri.ofuji', 'Une porte une maison une maison une lanterne la règle est la règle.', ruse],
        ['hero', 'Derrière, il y a la mer.'],
        ['kiri.ofuji', 'C’est très grand chez eux.'],
        ['kiri.tamae', 'J’ai eu froid aux mains toute la nuit. Ne me redemande jamais de la souffler.', si(est('kiri.lanterne.nuit', 'soufflee'), peine)],
        ['kiri.tamae', 'De sous l’escabeau, j’ai compté neuf façons de marcher sur la pointe des pieds. Celle de Kansuke fait trembler les vitres.', si(est('kiri.lanterne.nuit', 'guet'), joie)],
        ['kiri.tamae', 'Et Kansuke a versé le double. Ce matin, j’ai traversé le quai assise.', si(est('kiri.kansuke.avis', 'lit'), ruse)],
        ['kiri.ofuji', 'J’ai vu j’ai noté deux glissades et un courrier par terre.', si(est('kiri.kansuke.avis', 'lit'), ruse)],
        ['kiri.tamae', 'Et Kansuke a cloué son avis à côté du vôtre. Il n’y a rien d’écrit. La marge est très belle.', si(est('kiri.kansuke.avis', 'marge'), ruse)],
        ['kiri.ofuji', 'Je l’ai tamponné.', si(est('kiri.kansuke.avis', 'marge'), doute)],
        ['kiri.tamae', 'Elle ne m’a pas rendu mon éteignoir. Elle s’en est servie pour remuer son thé.', si(est('kiri.ofuji.regle', 'eteignoir'), ruse)],
        ['kiri.tamae', 'Elle a recompté tout le quartier en portes. On a gagné un placard et deux cabanes de jardin.', si(est('kiri.ofuji.regle', 'compter'), ruse)],
        ['kiri.tamae', 'Et vous savez où elle va, toute cette huile ? Le matin, ça déborde. Avec le trop-plein, je remplis les suivantes.'],
        ['kiri.ofuji', 'Combien de suivantes.', doute],
        ['kiri.tamae', 'La moitié du quai.', ruse],
        ['kiri.ofuji', 'Ça je ne l’écris pas.', joie],
        ['kiri.tamae', 'Il manque quelque chose, à cette porte.', doute],
      ],
      pick: [
        { text: 'Un paillasson.', to: 'paillasson', do: { set: ['kiri.lanterne.porte', 'paillasson'] } },
        { text: 'Une sonnette.', to: 'sonnette', do: { set: ['kiri.lanterne.porte', 'sonnette'] } },
      ],
    },
    paillasson: {
      say: [
        ['kiri.ofuji', 'Évidemment un paillasson ils vont sortir de l’eau ils vont en mettre partout.', joie],
        ['kiri.tamae', 'Prenez le mien. Il n’est usé que d’un côté.', si(sonne, peine)],
        ['kiri.tamae', 'Prenez le mien. Eikichi s’essuie les pieds pendant dix minutes, ça nous fera gagner la soirée.', si(muette, joie)],
      ],
      to: 'fin',
    },
    sonnette: {
      say: [
        ['kiri.tamae', 'Et qui ira ouvrir ?', doute],
        ['kiri.ofuji', 'Moi j’ai le sommeil léger.', peur],
        ['kiri.ofuji', 'C’est pour le registre.', ruse],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['kiri.tamae', 'Ils sont tous rentrés, Ofuji.', si(rentres)],
        ['kiri.ofuji', 'Il y en a toujours un en retard.', si(rentres, peine)],
        ['kiri.tamae', 'Elle s’ouvre de quel côté ?'],
        ['kiri.ofuji', 'Vers la ville c’est pour des gens qui rentrent.'],
        ['kiri.tamae', 'Alors je ne mets pas le loquet.', pres('peine')],
      ],
    },
  } },

  // Priorité à droite
  'kiri.ichibei.priorite': { who: 'kiri.ichibei', start: 'a', nodes: {
    a: {
      say: [
        ['kiri.ichibei', 'Tais-toi, Nihei.', colere],
        ['hero', 'Votre frère est à l’autre bout de la ville.'],
        ['kiri.ichibei', 'Et il me coupe quand même la parole ! Là, il vient de lever les yeux au ciel. Je l’ai senti.', colere],
        ['kiri.ichibei', 'Ce soir, c’est la fête des bateliers. Trois stands. Qui gagne a la priorité au goulet pendant un an. Un an sans dire « après toi ». Tu imagines le repos ?', epuise],
        ['hero', 'Et vous ne jouez pas vous-même ?'],
        ['kiri.ichibei', 'Je me suis démis l’épaule à force de faire signe de passer. Lui, il joue. Lui, il a deux épaules. Il a toujours eu plus que moi.', colere],
      ],
      pick: [
        { text: 'Je gagnerai pour vous.', to: 'gagner', do: { set: ['kiri.freres.promesse', 'gagner'] } },
        { text: 'Et si je perds ?', to: 'perdre', do: { set: ['kiri.freres.promesse', 'perdre'] } },
        { text: 'Réglez ça entre frères.', to: 'non' },
      ],
    },
    gagner: {
      say: [
        ['kiri.ichibei', 'Bien. Très bien. N’y mets pas non plus toute ta force.', doute],
        ['hero', 'Vous voulez gagner, ou pas ?'],
        ['kiri.ichibei', 'Évidemment que je veux gagner ! Un peu. Vers la fin.', peur],
      ],
      to: 'fin',
    },
    perdre: {
      say: [
        ['kiri.ichibei', 'Ce serait une honte. Une honte terrible.', joie],
        ['kiri.ichibei', 'Tu penses que tu pourrais ?', doute],
        ['hero', 'Perdre ?'],
        ['kiri.ichibei', 'Je n’ai jamais dit ça ! C’est lui qui l’a dit ! Tais-toi, Nihei !', colere],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['kiri.ichibei', 'Passe le voir avant. Dis-lui que je ne lui dis rien.'],
        ['kiri.ichibei', 'Et s’il répond quelque chose, ne me le répète pas. Mot pour mot, si possible.', ruse],
      ],
      do: { start: 'kiri.freres' },
    },
    non: { say: [['kiri.ichibei', 'Entre frères, parfaitement. On va régler ça. Qu’il commence.', ruse]] },
  } },

  'kiri.nihei.jeudi': { who: 'kiri.nihei', start: 'a', nodes: {
    a: {
      say: [
        ['kiri.nihei', 'Non, c’était un jeudi, et c’est toi qui as freiné !', colere],
        ['hero', 'Je viens d’arriver.'],
        ['kiri.nihei', 'Pas toi. Mon frère. Hier, il a dit mercredi. J’ai trouvé quoi répondre ce matin.'],
        ['hero', 'Qu’est-ce qui s’est passé, ce jeudi ?'],
        ['kiri.nihei', 'Une brume de lait. On entre au goulet en même temps, lui d’un bout, moi de l’autre. Je dis : après toi. Il dit : après toi.'],
        ['hero', 'Et ?'],
        ['kiri.nihei', 'Une heure. Deux. À la troisième, il m’a demandé si j’avais mangé. J’ai dit : et toi ? À la quatrième, l’eau s’est retirée. On a fini sur la vase, à se faire signe.', doute],
        ['hero', 'Et vous ne vous parlez plus pour ça ?'],
        ['kiri.nihei', 'Il faut que quelqu’un s’excuse. C’est l’aîné. Je ne vais pas lui passer devant.'],
        ['kiri.nihei', 'Qu’est-ce qu’il dit de moi ?', pres('peur')],
      ],
      pick: [
        { text: 'Que c’était mercredi.', to: 'mercredi', do: { set: ['kiri.freres.message', 'mercredi'] } },
        { text: 'Rien. Il regarde de votre côté.', to: 'regarde', do: { set: ['kiri.freres.message', 'regarde'] } },
      ],
    },
    mercredi: {
      say: [
        ['kiri.nihei', 'Mercredi ! Le mercredi, j’étends mon linge ! Il le sait, il me regarde l’étendre !', colere],
        ['hero', 'Il vous regarde étendre votre linge ?'],
        ['kiri.nihei', 'De loin. Je mets ses vieilles chemises devant. Qu’il voie qu’elles tiennent.', peine],
      ],
      to: 'fin',
    },
    regarde: {
      say: [
        ['kiri.nihei', 'De quel œil ?', doute],
        ['hero', 'Pardon ?'],
        ['kiri.nihei', 'S’il plisse le gauche, c’est le soleil. S’il plisse le droit, c’est moi.', peine],
      ],
      to: 'fin',
    },
    fin: { say: [['kiri.nihei', 'Ce soir, je le bats. Enfin, c’est toi que je bats. N’y vois rien de personnel, tu as l’air très bien.', ruse]] },
  } },

  'kiri.ichibei.podium': { who: 'kiri.ichibei', start: 'a', nodes: {
    a: {
      say: [
        ['kiri.ichibei', 'Les trois stands. Tous. Jusqu’au panier de poires. Et moi qui te faisais confiance !', si(medaille('kiri.freres', 3), colere)],
        ['kiri.ichibei', 'D’un cheveu ! Il fallait prévenir que ce serait serré, j’avais préparé les deux têtes.', si(medaille('kiri.freres', 2), doute)],
        ['kiri.ichibei', 'Tu as perdu. Contre quelqu’un qui faisait tout pour perdre. Je ne savais pas que c’était possible. Merci. Merci !', si(medaille('kiri.freres', 1), joie)],
        ['kiri.ichibei', 'Tu avais promis de gagner. Personne ne tient ses promesses, dans cette ville, et il a fallu que ça tombe sur toi.', si(tous(est('kiri.freres.promesse', 'gagner'), non(medaille('kiri.freres', 1))), epuise)],
        ['kiri.ichibei', 'Tu m’avais presque promis de perdre. J’y ai cru.', si(tous(est('kiri.freres.promesse', 'perdre'), non(medaille('kiri.freres', 1))), epuise)],
        ['kiri.ichibei', 'Me voilà avec la priorité pour un an. Qu’est-ce que tu veux que j’en fasse ?', si(non(medaille('kiri.freres', 1)), epuise)],
        ['kiri.ichibei', 'Il a la priorité pour un an. Il est allé droit au goulet, il m’a fait signe de passer pendant dix minutes, et il est rentré chez lui.', si(medaille('kiri.freres', 1), epuise)],
        ['hero', 'Vous vouliez qu’il gagne.'],
        ['kiri.ichibei', 'Le père, à la fin, il a dit : partagez la barque. On avait beaucoup de peine. On a pris une scie.', peine],
        ['hero', 'Vous avez scié la barque.', doute],
        ['kiri.ichibei', 'Tout le monde le dit sur ce ton-là ! J’ai eu l’avant, avec la lanterne. Lui, l’arrière. Neuf ans qu’il pousse sa moitié sans voir où il va.', colere],
        ['kiri.ichibei', 'Je voulais qu’il passe devant. Une fois.', pres('peine')],
      ],
      pick: [
        { text: 'Je vais le lui dire.', to: 'courrier', do: { set: ['kiri.freres.aveu', 'courrier'] } },
        { text: 'Vous allez le lui dire.', to: 'face', do: { set: ['kiri.freres.aveu', 'face'] } },
      ],
    },
    courrier: {
      say: [
        ['kiri.ichibei', 'Surtout pas ! Et pas trop vite, qu’il comprenne bien. Et dis « une fois ». Ne dis pas « toujours ».', peur],
        ['hero', 'Je vous l’amène. Vous corrigerez.'],
        ['kiri.ichibei', 'Attends ! De quel côté je me mets ?', peur],
      ],
    },
    face: {
      say: [
        ['kiri.ichibei', 'Moi ? Avant lui ? C’est mon petit frère. Je lui laisse la place.', doute],
        ['hero', 'Ne bougez pas. Je vous l’amène.'],
        ['kiri.ichibei', 'Bouger ? Il faudrait déjà décider dans quel sens.', peur],
      ],
    },
  } },

  'kiri.ichibei.banc': { who: 'kiri.ichibei', start: 'a', nodes: {
    a: {
      say: [
        ['kiri.ichibei', 'Nihei.', doute],
        ['kiri.nihei', 'Ichibei.', doute],
        ['kiri.nihei', 'Il paraît que tu voulais que je passe devant.', si(est('kiri.freres.aveu', 'courrier'), peur)],
        ['kiri.ichibei', 'Une fois ! J’ai dit une fois !', si(est('kiri.freres.aveu', 'courrier'), colere)],
        ['kiri.nihei', 'Notre courrier a la tête de quelqu’un à qui on a dit quelque chose.', si(est('kiri.freres.aveu', 'face'), peur)],
        ['kiri.ichibei', 'C’est sa tête de tous les jours.', si(est('kiri.freres.aveu', 'face'), ruse)],
        ['hero', 'À trois, vous vous excusez tous les deux. Un. Deux. Trois.'],
        ['kiri.ichibei', 'Je lui laissais le temps.', doute],
        ['kiri.nihei', 'Moi aussi.', doute],
        ['kiri.ichibei', 'C’était un jeudi. J’ai revérifié.', si(est('kiri.freres.message', 'mercredi'), peine)],
        ['kiri.nihei', 'Mercredi. J’ai revérifié aussi.', si(est('kiri.freres.message', 'mercredi'), peine)],
        ['kiri.nihei', 'Tu plisses l’œil droit.', si(est('kiri.freres.message', 'regarde'), peine)],
        ['kiri.ichibei', 'C’est le soleil.', si(est('kiri.freres.message', 'regarde'), peine)],
        ['kiri.nihei', 'On ne voit pas le bout de ta barque, Ichibei.', si(est('kiri.freres.message', 'regarde'), ruse)],
      ],
      pick: [
        { text: '[Attacher les deux moitiés de barque ensemble]', to: 'noeud', do: { set: ['kiri.freres.fin', 'noeud'] } },
        { text: 'Nihei préfère le banc. Ichibei vous attendait devant. Voilà.', to: 'dire', do: { set: ['kiri.freres.fin', 'dire'] } },
      ],
    },
    noeud: {
      say: [
        ['kiri.ichibei', 'Qu’est-ce que tu fais avec mon amarre ?', colere],
        ['kiri.nihei', 'Et avec la mienne ? Ichibei. Ça se touche.', peur],
        ['kiri.ichibei', 'Je vois bien que ça se touche.', peine],
      ],
      to: 'coque',
    },
    dire: {
      say: [
        ['kiri.ichibei', 'Tu préfères le banc ?', peur],
        ['kiri.nihei', 'C’est là qu’il s’asseyait. Si je te l’avais dit, tu m’aurais donné tout le reste avec.', peine],
        ['kiri.ichibei', 'Neuf ans que je te plains !', colere],
        ['kiri.nihei', 'Je sais. C’était agréable.', ruse],
        ['kiri.ichibei', 'Donne ton amarre, imbécile.', joie],
      ],
      to: 'coque',
    },
    coque: {
      say: [
        ['hero', 'Il y a un nom gravé sur la coque.'],
        ['kiri.nihei', '« Les D », c’est son bout. « Eux », c’est le mien. J’ai toujours trouvé ça un peu froid.'],
        ['kiri.ichibei', '« Les Deux ». Neuf ans que je n’avais pas lu la fin.', peine],
        ['kiri.nihei', 'Elle flotte. Monte.', joie],
        ['kiri.ichibei', 'Après toi.'],
        ['kiri.nihei', 'Je n’en ferai rien.'],
        ['kiri.ichibei', 'Moi non plus.', ruse],
        ['kiri.nihei', 'Tu as mangé ?', loin('doute')],
        ['kiri.ichibei', 'Et toi ?', pres('joie')],
      ],
    },
  } },

  // Le chat aux quatorze noms
  'kiri.mousse.quatorze': { who: 'kiri.mousse', start: 'a', nodes: {
    a: {
      say: [
        ['kiri.mousse', 'Quatorze ! C’est Cuisine qui a compté, moi je tenais les doigts. C’est un scandale. C’est bien le mot, scandale ? Ou c’est un meuble ?', colere],
        ['hero', 'C’est le mot. Quatorze quoi ?'],
        ['kiri.mousse', 'Noms ! Le chat gris ! Virgule, Loyer, Stratus, Courrier ! On a déjà un Courrier, à bord ! C’est du gâchis !', colere],
        ['kiri.mousse', 'J’ai demandé à qui il était. Personne n’a de chat, dans cette ville. Quatorze maisons, quatorze fois non, et un bol devant chaque porte.', ruse],
        ['kiri.mousse', 'Lui, quatorze. Moi, zéro.', pres('colère')],
        ['hero', 'Toi, on t’appelle Mousse.'],
        ['kiri.mousse', 'C’est mon travail. Toi, on ne t’appelle pas Sacoche.'],
        ['kiri.mousse', 'À bord, ils ont tous retrouvé le leur. Moi, j’ai aidé à chercher.', si(rentres, peine)],
        ['kiri.mousse', 'Je veux que le chat m’en rende un. Un qui a déjà servi. Cuisine dit que les habits neufs, ça gratte.', doute],
      ],
      pick: [
        { text: 'On va lui demander lequel il n’aime pas.', to: 'demander', do: { set: ['kiri.chat.idee', 'demander'] } },
        { text: 'Et si on t’en trouvait un neuf ?', to: 'neuf', do: { set: ['kiri.chat.idee', 'neuf'] } },
        { text: 'Pas maintenant, Mousse.', to: 'non' },
      ],
    },
    demander: {
      say: [
        ['kiri.mousse', 'C’est poli. J’aime bien.', joie],
        ['hero', 'Et s’il refuse ?'],
        ['kiri.mousse', 'Je le chatouille.', ruse],
      ],
      to: 'fin',
    },
    neuf: {
      say: [
        ['kiri.mousse', 'Un neuf, on ne sait pas s’il tient. Imagine qu’il casse au milieu. On ne m’appelle plus que par un bout.', peur],
        ['hero', 'Ça se répare.'],
        ['kiri.mousse', 'Toi, tu as toujours eu le tien. Tu ne peux pas savoir.', peine],
      ],
      to: 'fin',
    },
    fin: {
      say: [['kiri.mousse', 'Toi, tu fais les maisons. Moi, aux coins, on me demande mon nom, et on y passe la nuit. Je prends les toits. Là-haut, on ne demande rien.', ruse]],
      do: { start: 'kiri.chat' },
    },
    non: { say: [['kiri.mousse', '« Pas », je l’ai déjà. « Maintenant » aussi. Collés ensemble, ils ne valent plus rien. Je te les rends.', doute]] },
  } },

  'kiri.mousse.oreille': { who: 'kiri.mousse', start: 'a', nodes: {
    a: {
      say: [
        ['kiri.mousse', 'Tu cours bien, pour la terre ferme. J’ai glissé deux fois exprès, pour voir si tu m’attendais. Tu ne m’attendais pas.', si(medaille('kiri.chat', 3), joie)],
        ['kiri.mousse', 'Égalité. C’est le chat qui gagne. Il s’est assis sur la dernière tuile et il a attendu qu’on finisse.', si(medaille('kiri.chat', 2), ruse)],
        ['kiri.mousse', 'Tu as traversé un toit. Il y avait un monsieur dans son bain. Il a dit « ici Denbei », et il t’a demandé de quel côté tu passais.', si(medaille('kiri.chat', 1), joie)],
        ['kiri.mousse', 'Chut, il dort sur mon bras. J’ai essayé les quatorze. Il bouge l’oreille à chaque fois. Même pour Loyer.', doute],
        ['kiri.mousse', 'Je lui ai demandé lequel il n’aimait pas. Il a bâillé. Je crois que c’est un nom en bâillement, je ne pourrai pas le prendre.', si(est('kiri.chat.idee', 'demander'), ruse)],
        ['kiri.mousse', 'Tu disais : un neuf. Ça se pêche où, ça ?', si(est('kiri.chat.idee', 'neuf'), doute)],
        ['hero', 'Lequel est le vrai ?'],
        ['kiri.mousse', 'Aucun. Quand on crie « Mousse », je tourne la tête. Quand on crie « une corde », aussi. Ça ne prouve rien, une oreille.', pres('peine')],
        ['kiri.mousse', 'Toi, si tu trouves un nom par terre, tu fais quoi ?', doute],
      ],
      pick: [
        { text: 'Je demande à qui il est.', to: 'rendre', do: { set: ['kiri.mousse.trouve', 'rendre'] } },
        { text: 'Je le garde au chaud. On viendra le chercher.', to: 'garder', do: { set: ['kiri.mousse.trouve', 'garder'] } },
      ],
    },
    rendre: {
      say: [
        ['kiri.mousse', 'J’ai déjà demandé, pour le mien. À tout le bord. Ils se mettent à ranger des cordes.', peine],
        ['hero', 'On va demander ailleurs.'],
        ['kiri.mousse', 'Il y a un ailleurs ?', doute],
      ],
      to: 'fin',
    },
    garder: {
      say: [
        ['kiri.mousse', 'Comme celui de Courrier.', doute],
        ['kiri.mousse', 'J’étais là quand tu le lui as rendu. Il était encore tiède.', peine],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['hero', 'Viens. Il a une écuelle au four.'],
        ['kiri.mousse', 'Au four ? Le chat ?', peur],
        ['hero', 'À côté du four.'],
        ['kiri.mousse', 'Vous êtes durs à suivre, sur la terre.', ruse],
      ],
    },
  } },

  'kiri.orin.tablier': { who: 'kiri.orin', start: 'a', nodes: {
    a: {
      say: [
        ['kiri.orin', 'Entrez essuyez-vous Virgule descends de là, et cette petite elle a faim ça se voit tiens c’est chaud !', joie],
        ['kiri.mousse', 'Vous m’avez dit que vous n’aviez pas de chat.'],
        ['kiri.orin', 'Je n’en ai pas c’est un client !', ruse],
        ['kiri.mousse', 'Il y a un petit tablier, derrière la porte. C’est à qui ? On m’a dit de demander.', si(est('kiri.mousse.trouve', 'rendre'), doute)],
        ['kiri.mousse', 'Il y a un petit tablier, au-dessus du four. Vous le gardez au chaud pour qui ?', si(est('kiri.mousse.trouve', 'garder'), doute)],
        ['kiri.orin', 'Pour personne.', peur],
        ['kiri.mousse', '« Personne », c’est ce qu’on écrit aux coins quand je passe. Alors il est à moi ?', doute],
        ['kiri.mousse', 'Il y a des lettres cousues. Un M. Je le connais, c’est mon début. Après, ce n’est pas ma suite.'],
        ['kiri.orin', 'Mikan.', peine],
        ['kiri.orin', 'J’avais le tablier. J’avais le prénom. La petite n’est pas venue.', peine],
        ['kiri.orin', 'J’ai fait des brioches à la mandarine, à la place. Elles partent très bien.', peine],
        ['kiri.mousse', 'Il a déjà servi ?'],
        ['kiri.orin', 'Jamais.'],
        ['kiri.mousse', 'Alors il gratte.', doute],
        ['kiri.orin', 'Sûrement. Au début.'],
        ['kiri.mousse', 'Je peux l’essayer ?', pres('peur')],
        ['kiri.orin', 'Le tablier ?', doute],
        ['kiri.mousse', 'Non.', peur],
      ],
      pick: [
        { text: 'Appelez-la, pour voir.', to: 'appel', do: { set: ['kiri.mikan.essai', 'appel'] } },
        { text: '[Nouer le tablier dans le dos de Mousse]', to: 'noeud', do: { set: ['kiri.mikan.essai', 'tablier'] } },
      ],
    },
    appel: {
      say: [
        ['kiri.orin', 'Je ne sais pas faire. Je l’ai dit au four, je l’ai dit à la pâte, je ne l’ai jamais dit vers quelqu’un. Il faut viser ?', peur],
        ['kiri.mousse', 'On fait comme si j’étais au bout de la rue. Je ferme les yeux. Si vous ratez, je ne verrai rien.', ruse],
      ],
      to: 'fin',
    },
    noeud: {
      say: [
        ['kiri.orin', 'Il lui arrive au nombril.', joie],
        ['kiri.mousse', 'Ça tire sous les bras. C’est normal ?'],
        ['kiri.orin', 'C’est que tu as grandi sans me prévenir.', peine],
        ['kiri.mousse', 'On fait comme si j’étais au bout de la rue. Vous, vous criez que c’est prêt.', ruse],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['kiri.orin', 'Et si personne ne se retourne ?', peur],
        ['hero', 'Criez.'],
        ['kiri.orin', 'Mikan ! C’est prêt !', loin('joie')],
        ['kiri.mousse', 'J’ai tourné la tête avant de savoir que c’était moi.', pres('peur')],
        ['kiri.orin', 'Eh bien rentre, Mikan. Ça refroidit.', peine],
      ],
      do: [{ set: 'kiri.mikan' }, { give: 'kiri-brioche' }],
    },
  } },

  'kiri.osen.nouveau': { who: 'kiri.osen', start: 'a', nodes: {
    a: {
      say: [
        ['kiri.osen', 'La barque des deux frères au canal, en un seul morceau ! Joli nœud ! Osen annonce que c’est un joli nœud !', si(est('kiri.freres.fin', 'noeud'), joie)],
        ['kiri.osen', 'Les deux frères au canal ! Ils se répondent, maintenant ! C’est beaucoup plus long qu’avant !', si(est('kiri.freres.fin', 'dire'), joie)],
        ['kiri.osen', 'Au suivant ! Nom, côté, et on articule !'],
        ['kiri.mousse', 'Mikan.', doute],
        ['kiri.osen', 'Plus fort ! Un nom neuf, au début, ça colle aux dents !', ruse],
        ['kiri.mousse', 'Ici Mikan !', joie],
        ['kiri.osen', 'De quel côté ?'],
        ['kiri.mousse', 'C’est lequel, le bon ?', pres('peur')],
      ],
      pick: [
        { text: 'Celui que tu veux.', to: 'libre', do: { set: ['kiri.mikan.cote', 'libre'] } },
        { text: 'Tous. Elle a onze ans de retard.', to: 'tous', do: { set: ['kiri.mikan.cote', 'tous'] } },
      ],
    },
    libre: {
      say: [
        ['kiri.mousse', 'Gauche ! Non. Droite ! Non.', joie],
        ['kiri.osen', 'Il faut choisir ! On n’a pas toute la nuit !', colere],
        ['kiri.mousse', 'Moi, si.', ruse],
      ],
      to: 'fin',
    },
    tous: {
      say: [
        ['kiri.osen', 'Ça n’existe pas, tous ! Il y a la droite, il y a la gauche !', colere],
        ['kiri.mousse', 'Je n’ai jamais passé un seul coin de rue. Il faut bien que je rattrape.'],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['kiri.osen', 'Un soir, on a crié mon nom pour rien. Je peux bien crier le sien pour quelque chose.', si(est('kiri.osen.nom', 'crie'), peine)],
        ['kiri.osen', 'Un soir, on m’a offert une minute de silence. Je vais la rendre en bruit.', si(est('kiri.osen.nom', 'silence'), peine)],
        ['kiri.osen', 'Poussez-vous. Il me faut de l’air.'],
        ['kiri.osen', 'Ici Mikan ! Onze ans ! Elle passe à droite, à gauche et au milieu ! Écartez-vous, elle a du retard !', loin('joie')],
        ['kiri.mousse', 'Il y a quelqu’un d’autre qui m’appelle. Là-bas, dans la brume.', peur],
        ['hero', 'C’est l’écho.'],
        ['kiri.mousse', 'Il l’a appris vite.', joie],
        ['kiri.osen', 'Osen annonce qu’elle pleure ! Circulez !', peine],
      ],
    },
  } },

  'kiri.mousse.quinze': { who: 'kiri.mousse', start: 'a', nodes: {
    a: {
      say: [
        ['kiri.mousse', 'Chut. Il dort sur ma corde. Il fait un bruit de treuil.', si(non({ done: 'kiri.bottes' }))],
        ['kiri.mousse', 'Chut. Il dort dans mon seau, une patte dans une petite botte. À lui, elles vont.', si(est('kiri.mousse.bottes', 'seau'), joie)],
        ['kiri.mousse', 'Chut. Il dort sur la passerelle, contre les petites bottes. Il croit qu’il garde une porte.', si(est('kiri.mousse.bottes', 'passerelle'), joie)],
        ['kiri.mousse', 'J’ai passé un coin à gauche. J’ai changé d’avis, je l’ai repassé à droite. Le monsieur a dit : encore toi, Mikan.', si(est('kiri.mikan.cote', 'libre'), joie)],
        ['kiri.mousse', 'J’ai passé tous les coins de la ville par le milieu. J’ai fait tomber un monsieur. Il a dit : pardon, Mikan.', si(est('kiri.mikan.cote', 'tous'), joie)],
        ['kiri.mousse', 'Orin m’a appelée pour manger. Trois fois. J’ai mangé trois fois. Je n’ai pas encore appris à ne pas venir.', si(est('kiri.mikan.essai', 'appel'), joie)],
        ['kiri.mousse', 'Orin a rallongé le tablier deux fois. Elle dit que je pousse pendant qu’elle coud.', si(est('kiri.mikan.essai', 'tablier'), joie)],
        ['hero', 'Et tu l’as rangé où, ce nom ?'],
        ['kiri.mousse', 'Avec mes mots. À côté de « dimanche ». C’est les deux que je sors le plus.', si(est('kiri.mot', 'dimanche'), joie)],
        ['kiri.mousse', 'Avec mes mots. À côté de « rendez-vous ». Comme ça, il y en a un qui attend l’autre.', si(est('kiri.mot', 'rendezvous'), joie)],
        ['kiri.mousse', 'Avec mes mots. À côté de « pupitre ». Il a fallu se serrer.', si(est('kiri.mot', 'pupitre'), joie)],
        ['kiri.mousse', 'Et puis j’ai réfléchi. « Mousse », je n’en ai plus besoin. Mais il est encore bon. Il a servi onze ans, il ne gratte plus du tout.', doute],
        ['hero', 'Et ?'],
        ['kiri.mousse', 'Je l’ai donné au chat. Il a bougé l’oreille.', joie],
        ['kiri.mousse', 'Ça lui en fait quinze. Je ne suis plus fâchée. C’est lui qui va avoir du mal à s’annoncer.', ruse],
        ['hero', 'Et toi, ça t’en fait combien ?'],
        ['kiri.mousse', 'Un. Dis-le, pour voir s’il tient.', pres('doute')],
      ],
      pick: [
        { text: 'Mikan.', to: 'doux', do: { set: ['kiri.mikan.dit', 'doux'] } },
        { text: '[Le crier jusqu’au bout du quai]', to: 'crie', do: { set: ['kiri.mikan.dit', 'crie'] } },
      ],
    },
    doux: {
      say: [
        ['kiri.mousse', 'Encore.', joie],
        ['hero', 'Mikan.'],
        ['kiri.mousse', 'Il tient.', pres('joie')],
      ],
    },
    crie: {
      say: [
        ['hero', 'Mikan !', loin('joie')],
        ['kiri.mousse', 'Il y a une mouette qui s’est retournée.', doute],
        ['kiri.mousse', 'Hé ! Il n’est pas à toi ! Il est à moi !', joie],
      ],
    },
  } },

  // La robe de sel
  'kiri.ofuji.robe': { who: 'kiri.ofuji', start: 'a', nodes: {
    a: {
      say: [
        ['kiri.ofuji', 'Tiens ce bout-là ne tire pas ne respire pas c’est de la soie.'],
        ['hero', 'C’est une robe de mariée.'],
        ['kiri.ofuji', 'Commandée finie payée jamais retirée, chaque automne je la déplie pour qu’elle ne jaunisse pas dans les plis et chaque automne il tombe du sel de l’ourlet.', colere],
        ['hero', 'Elle est à quel nom ?'],
        ['kiri.ofuji', 'Un blanc, j’ai la date j’ai les mesures et à la place du nom un blanc de la longueur d’un nom.', si(dehors, peur)],
        ['kiri.ofuji', 'Osen m’a crié vingt-cinq noms dans les oreilles et aucun n’a réclamé de robe, la cliente m’avait fait jurer de me taire et j’ai tellement bien juré que je ne sais plus.', si(rentres, peur)],
        ['kiri.ofuji', 'Et les mesures elle les a prises toute seule, tour de taille une demi-brasse et un pouce j’ai cru que j’habillais une baleine.', ruse],
        ['hero', 'Il ne vous reste rien d’autre ?'],
        ['kiri.ofuji', 'Un courant d’air dans la boutique et quelqu’un qui m’appelle sardine.', doute],
        ['kiri.ofuji', 'Et tiens-la à l’endroit toi avec ton fil rouge au mauvais pouce.', si(est('kiri.osen.coin', 'erreur'), ruse)],
        ['kiri.ofuji', 'Ne regarde pas dehors c’est le bottier il vient demander des nouvelles de mon talon il fait tout le tour du pâté pour arriver par la droite.', si(est('kiri.osen.coin', 'expres'), joie)],
        ['kiri.ofuji', 'Et parle plus bas j’ai mal dormi on a sonné à la porte du bout j’ai couru pieds nus c’était le chat.', si(est('kiri.lanterne.porte', 'sonnette'), peine)],
        ['kiri.ofuji', 'Et si tu vois le chat dis-lui de rendre le paillasson de la porte du bout, il dort dessus depuis lundi il a l’air d’attendre quelqu’un.', si(est('kiri.lanterne.porte', 'paillasson'), peine)],
      ],
      pick: [
        { text: 'Je connais quelqu’un qui compte en brasses.', to: 'devine', do: { set: ['kiri.robe.idee', 'devine'] } },
        { text: 'Et si elle n’en voulait plus ?', to: 'doute', do: { set: ['kiri.robe.idee', 'doute'] } },
        { text: 'Repliez-la bien. Je repasserai.', to: 'non' },
      ],
    },
    devine: {
      say: [
        ['kiri.ofuji', 'Quelqu’un ce n’est pas un nom, je n’habille pas une supposition apporte-moi une preuve.', doute],
        ['hero', 'Quel genre de preuve ?'],
        ['kiri.ofuji', 'Une femme dedans.', ruse],
      ],
      to: 'fin',
    },
    doute: {
      say: [
        ['kiri.ofuji', 'Avec tout le papier de soie que j’y ai mis elle peut bien me le dire en face.', colere],
        ['hero', 'Et si elle vous le dit ?'],
        ['kiri.ofuji', 'Je serai très polie et j’avalerai mes épingles.', peine],
      ],
      to: 'fin',
    },
    fin: { say: [['kiri.ofuji', 'Et d’abord mes livraisons en retard quatre paquets quatre quartiers, tu as deux jambes et moi j’ai deux mains.', ruse]], do: { start: 'kiri.robe' } },
    non: { say: [['kiri.ofuji', 'C’est exactement ce qu’elle a dit.', peine]] },
  } },

  'kiri.nobue.rondelle': { who: 'kiri.nobue', start: 'a', nodes: {
    a: {
      say: [
        ['kiri.nobue', 'La nuit, je suis quelqu’un de merveilleux et de tout à fait disponible pour les confidences. Le jour, je dors.', si(non({ hour: 2 }), epuise)],
        ['kiri.nobue', 'Vous venez de nuit, sans lanterne, avec une question plein les yeux, comme dans les livres. Entrez.', si({ hour: 2 }, joie)],
        ['hero', 'Qui gardait le phare, avant vous ?'],
        ['kiri.nobue', 'Un homme qui repassait sa chemise tous les soirs pour allumer une lampe que personne ne regardait. Tomekichi.', peine],
        ['kiri.nobue', 'Il m’a tout appris, et il est mort il y a quatre ans, dans son fauteuil, face à la mer, une nuit de calme plat. Propre.', peine],
        ['hero', 'Il vivait seul ?'],
        ['kiri.nobue', 'Il répondait que non, et ensuite il restait là, la bouche ouverte, à chercher la suite de sa phrase dans la pièce. Longtemps.', doute],
        ['hero', 'Il a laissé quelque chose ?'],
        ['kiri.nobue', 'Un tabouret, trois chemises, et cette petite rondelle dorée qui tient l’axe de la lampe. Jolie.'],
        ['hero', 'C’est une bague.'],
        ['kiri.nobue', 'C’est une rondelle, voyons, le diamètre est gravé à l’intérieur, lisez vous-même. Douze.', ruse],
        ['hero', 'C’est une alliance, Nobué.'],
        ['kiri.nobue', 'Je la graisse.', pres('peur')],
        ['kiri.nobue', 'Il l’a vissée là lui-même, le dernier automne, en disant qu’au moins elle tournerait. J’ai cru qu’il parlait de la lampe.', peine],
      ],
      pick: [
        { text: '[Dévisser la bague]', to: 'prendre', do: [{ set: ['kiri.robe.bague', 'prise'] }, { give: 'kiri-bague' }] },
        { text: '[La laisser où elle est]', to: 'laisser', do: { set: ['kiri.robe.bague', 'laissee'] } },
      ],
    },
    prendre: {
      say: [
        ['kiri.nobue', 'Écoutez.', loin('peur')],
        ['kiri.nobue', 'Elle grince, maintenant, elle va grincer toute la nuit, et c’est moi qui dors dessous. Dépêchez-vous.', peur],
      ],
    },
    laisser: {
      say: [
        ['kiri.nobue', 'Merci, parce que sans elle la lampe grince, et que je n’aurais pas su vous le dire sans avoir l’air d’une voleuse. Allez.', joie],
        ['hero', 'Il disait quoi, en l’allumant ?'],
        ['kiri.nobue', 'Il s’excusait du retard, chaque soir, tout bas, alors qu’il n’y avait personne et qu’il était à l’heure. Deux secondes.', peine],
      ],
    },
  } },

  'kiri.compas.brasse': { who: 'kiri.compas', start: 'a', nodes: {
    a: {
      say: [
        ['kiri.compas', 'Tu as du fil blanc sur la manche et une question en travers. À six brasses, ça se voyait déjà.'],
        ['hero', 'Une demi-brasse et un pouce. C’est un tour de taille.'],
        ['kiri.compas', 'Morue.', colere],
        ['kiri.compas', 'C’était. J’ai pris un pouce depuis.', doute],
        ['kiri.compas', 'Elle l’a finie ?', pres('peur')],
        ['hero', 'Elle la déplie tous les ans. Il en tombe du sel.'],
        ['kiri.compas', 'Il fallait la vendre à une jeune. Vieille lotte que je suis.', peine],
        ['hero', 'Vous deviez épouser le gardien du phare.'],
        ['kiri.compas', 'Je devais épouser le phare. Le gardien était compris dedans.', ruse],
        ['kiri.compas', 'Vingt ans que je rentrais au port sur sa lampe. Un soir, je monte lui dire que son feu a deux secondes de retard. Il me répond : je vous attendais.', joie],
        ['kiri.compas', 'Il m’a demandée depuis le balcon, moi à l’ancre par douze brasses. Toute la rade a entendu. Sauf moi. J’ai fait répéter.', joie],
        ['hero', 'Nobué dit qu’il est mort il y a quatre ans.'],
        ['kiri.compas', 'En octobre. Une nuit, la lampe a tourné autrement. Une pause trop courte. J’étais à quatorze milles. J’ai fait descendre le pavillon, l’équipage a cru que c’était pour le vent.', loin('peine')],
        ['hero', 'Vous l’aviez revu ?'],
        ['kiri.compas', 'Une fois. Il m’a dit : vous cherchez quelqu’un ? Sa chemise était repassée.', pres('peine')],
      ],
      to: 'bague',
    },
    bague: {
      if: est('kiri.robe.bague', 'prise'), else: 'lampe',
      say: [
        ['hero', 'Il l’avait vissée dans l’axe de la lampe.'],
        ['kiri.compas', 'Douze. Il a fait graver la profondeur, l’imbécile.', peine],
        ['kiri.compas', 'Ce soir, je monte la lui remettre. Cent douze marches, et j’ai le vertige. Cette lampe grinçait déjà avant moi, il s’en plaignait plus que de son dos.', joie],
      ],
      do: { take: 'kiri-bague' },
      to: 'fin',
    },
    lampe: {
      say: [
        ['hero', 'Sa bague tient l’axe de la lampe. Il y a « douze » gravé dedans.', si(est('kiri.robe.bague', 'laissee'))],
        ['kiri.compas', 'Il a fait graver la profondeur, l’imbécile.', peine],
        ['kiri.compas', 'Et tu l’as laissée tourner. Bien. C’est la seule chose de ce mariage qui soit partie à l’heure.', joie],
      ],
      to: 'fin',
    },
    fin: {
      say: [['kiri.compas', 'Dis à la couturière que je passerai. Non. Qu’elle la garde. Non. Raie !', doute]],
      pick: [
        { text: 'Je vous l’apporte.', to: 'apporte', do: { set: ['kiri.compas.robe', 'apporte'] } },
        { text: 'Vous avez peur d’une robe ?', to: 'peur', do: { set: ['kiri.compas.robe', 'peur'] } },
      ],
    },
    apporte: {
      say: [
        ['kiri.compas', 'Essaie, et je largue les amarres.', colere],
        ['hero', 'Il vous manque la voile d’avant. Vous n’irez pas loin.'],
        ['kiri.compas', 'Qui t’a parlé de ma voile ?', doute],
      ],
    },
    peur: {
      say: [
        ['kiri.compas', 'J’ai tenu trois tempêtes attachée à la barre avec une ceinture de pantalon.', colere],
        ['hero', 'Ce n’était pas ma question.'],
        ['kiri.compas', 'Je sais.', peur],
      ],
    },
  } },

  'kiri.compas.voile': { who: 'kiri.compas', start: 'a', nodes: {
    a: {
      say: [
        ['kiri.ofuji', 'C’est vous la demi-brasse et un pouce.', colere],
        ['kiri.compas', 'Deux pouces.'],
        ['kiri.ofuji', 'Ça se reprend tournez-vous levez les bras.'],
        ['kiri.compas', 'J’avais dit que je larguerais les amarres. J’ai dû compter un peu lentement.', si(est('kiri.compas.robe', 'apporte'), doute)],
        ['hero', 'Vous avez remonté votre col. Il ne pleut pas.', si(est('kiri.compas.robe', 'peur'))],
        ['kiri.compas', 'Il va pleuvoir.', si(est('kiri.compas.robe', 'peur'), peur)],
        ['kiri.compas', 'Elle est belle, sardine.', pres('peine')],
        ['kiri.ofuji', 'C’était vous le courant d’air.', peine],
        ['kiri.compas', 'Elle est beaucoup trop belle. Le marié a éteint. Moi, j’ai soixante ans et un bateau.', peine],
        ['kiri.ofuji', 'On me l’avait dit qu’il y avait quelqu’un qui comptait en brasses, le jour où j’ai coupé la taille ça m’aurait arrangée.', si(est('kiri.robe.idee', 'devine'), peine)],
        ['kiri.ofuji', 'On me l’avait dit que vous n’en voudriez plus, j’ai horreur des gens qui ont raison.', si(est('kiri.robe.idee', 'doute'), peine)],
        ['kiri.ofuji', 'Alors quoi je la replie jusqu’à l’automne prochain avec le même sel.', colere],
        ['kiri.compas', 'Combien de tissu ?'],
        ['kiri.ofuji', 'Pourquoi.', peur],
        ['kiri.compas', 'Il me manque une petite voile, à l’avant. Sans elle, on ne remonte pas le vent. On lui demande poliment.', ruse],
        ['kiri.ofuji', 'Quarante-deux boutons de nacre dehors sous la pluie.', colere],
      ],
      pick: [
        { text: '[Tendre les ciseaux à Compas]', to: 'compas', do: { set: ['kiri.robe.ciseaux', 'compas'] } },
        { text: '[Tendre les ciseaux à Ofuji]', to: 'ofuji', do: { set: ['kiri.robe.ciseaux', 'ofuji'] } },
      ],
    },
    compas: {
      say: [
        ['kiri.compas', 'On coupe droit, de l’épaule au bas. Comme une route.', doute],
        ['kiri.ofuji', 'Pas dans le droit fil malheureuse une voile c’est une jupe et le vent c’est une hanche, dans le biais !', colere],
        ['kiri.compas', 'Tu as déjà navigué, toi ?'],
        ['kiri.ofuji', 'Non j’ai déjà dansé.', ruse],
      ],
      to: 'fin',
    },
    ofuji: {
      say: [
        ['kiri.ofuji', 'Si quelqu’un doit lui faire du mal ce sera moi regardez ailleurs.', peine],
        ['kiri.compas', 'Je regarde le phare.', loin('peine')],
        ['kiri.ofuji', 'Voilà c’est coupé.', peine],
        ['kiri.ofuji', 'Dans le biais, une voile c’est une jupe et le vent c’est une hanche.', joie],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['kiri.ofuji', 'Et l’oiseau de l’ourlet.', doute],
        ['kiri.compas', 'En haut. Il a toujours été en haut.', peine],
        ['kiri.ofuji', 'L’autre voile a déjà un canard.', si(est('kiri.choix', 'large'), ruse)],
        ['kiri.compas', 'Celui-là, au moins, on voit que c’est une aigrette.', si(est('kiri.choix', 'large'), joie)],
        ['kiri.ofuji', 'Et mes boutons.'],
        ['kiri.compas', 'Une voile n’a pas de boutons.'],
        ['kiri.ofuji', 'La mienne en aura un.', ruse],
        ['kiri.ofuji', 'Et dans le carnet je mets quel nom.'],
        ['kiri.compas', 'Otaké.', si(tous({ done: 'kiri.noms' }, sonne), peur)],
        ['kiri.ofuji', 'Pardon j’avais une épingle dans l’oreille.', si(tous({ done: 'kiri.noms' }, sonne), doute)],
        ['kiri.compas', 'Laisse le blanc. Il est à ma taille.', si(sonne, peine)],
        ['kiri.compas', 'Otaké. À l’encre. Elle tient, maintenant.', si(muette, joie)],
        ['kiri.compas', 'Ce soir, on l’essaie devant le phare. Il faut bien qu’elle y arrive, cette robe.', loin('peine')],
      ],
      do: { give: 'kiri-bouton' },
    },
  } },

  // Trois éclats, une pause
  'kiri.nobue.confidence': { who: 'kiri.nobue', start: 'a', nodes: {
    a: {
      say: [
        ['kiri.nobue', 'Quelqu’un me répond, la nuit, depuis le bord de l’eau, avec une toute petite lumière qui tremble. Je n’ai pas rêvé.', doute],
        ['kiri.nobue', 'Depuis que vous m’avez appris la différence entre une bague et une rondelle, je regarde tout autrement. C’est votre faute.', si({ done: 'kiri.robe' }, ruse)],
        ['kiri.nobue', 'Trois éclats, une pause, trois éclats, une pause, sans se lasser, jusqu’à ce que le ciel devienne gris. Trois.', joie],
        ['hero', 'Et ça veut dire quelque chose, trois éclats ?'],
        ['kiri.nobue', 'Dans l’alphabet du phare, cela veut dire une chose, une seule, et bien trop intime pour qu’on la répète à la légère. Non.', peur],
        ['kiri.nobue', 'Je le vois debout à sa barre, grand, silencieux, avec une écharpe qu’il ne sait pas nouer. J’en suis sûre.', joie],
        ['hero', 'Vous avez vu une écharpe dans trois éclats ?'],
        ['kiri.nobue', 'Le deuxième tremble toujours un peu, et un homme bien couvert ne tremble pas au deuxième. Réfléchissez.', ruse],
      ],
      pick: [
        { text: 'Je vous le ramène, avec ou sans écharpe.', to: 'elan', do: { set: ['kiri.nobue.espoir', 'elan'] } },
        { text: 'Je vais vérifier. N’achetez pas de robe.', to: 'prudence', do: { set: ['kiri.nobue.espoir', 'prudence'] } },
        { text: 'Il a peut-être juste une lampe à finir.', to: 'non' },
      ],
    },
    elan: {
      say: [
        ['kiri.nobue', 'Alors je sors deux tasses, je fais chauffer de l’eau, et je m’occupe de mes cheveux. Vite.', joie],
        ['hero', 'Et s’il n’aime pas le thé ?'],
        ['kiri.nobue', 'Un homme qui tremble au deuxième éclat aime le thé, c’est dans tous les livres. Filez.', ruse],
      ],
      do: { start: 'kiri.eclats' },
    },
    prudence: {
      say: [
        ['kiri.nobue', 'Je n’achète rien, je vais seulement regarder, de tout près, celle qui est dans la vitrine d’Ofuji. La verte.', ruse],
        ['hero', 'Nobué.'],
        ['kiri.nobue', 'Regarder n’engage à rien, et puis je l’ai déjà essayée deux fois. Filez.', joie],
      ],
      do: { start: 'kiri.eclats' },
    },
    non: { say: [['kiri.nobue', 'Vous avez raison, restons chacun dans notre coin de noir à faire des signes à personne, c’est très raisonnable. Bonsoir.', peine]] },
  } },

  'kiri.nobue.sept': { who: 'kiri.nobue', start: 'a', nodes: {
    a: {
      say: [
        ['kiri.nobue', 'Nous avons sonné si juste que toute la ville a ouvert ses volets pour écouter la brume. Parfait.', si(medaille('kiri.eclats', 3), joie)],
        ['kiri.nobue', 'Il manquait deux notes et la troisième était en avance, mais de loin, dans la brume, on aurait dit exprès. Passons.', si(medaille('kiri.eclats', 2), ruse)],
        ['kiri.nobue', 'Orin a cru à un incendie, Ofuji à un mariage, et le capitaine Gennai a mis son casque à l’envers. Bravo.', si(medaille('kiri.eclats', 1), epuise)],
        ['kiri.nobue', 'Et il a répondu, regardez, là, tout au bord, quatre, cinq, six éclats d’affilée sans reprendre son souffle. Sept !', loin('joie')],
        ['hero', 'C’est quoi, sept, dans votre alphabet ?'],
        ['kiri.nobue', 'Cela n’existe pas, l’alphabet s’arrête à cinq, personne n’a jamais eu besoin de sept. Jamais.', doute],
        ['kiri.nobue', 'Il invente des mots.', pres('peur')],
        ['hero', 'Ça vient du quai neuf.'],
        ['kiri.nobue', 'Alors allez le chercher, parce que je ne peux pas quitter la lampe et que mes jambes ont décidé de rester. Attendez !', peur],
        ['kiri.nobue', 'Il fait froid, au bord de l’eau, et on ne va pas chercher un homme les mains vides, je ne suis pas n’importe qui. Choisissez.', doute],
      ],
      pick: [
        { text: '[Prendre l’écharpe de Nobué]', to: 'echarpe', do: { set: ['kiri.nobue.cadeau', 'echarpe'] } },
        { text: '[Prendre la tasse de thé brûlante]', to: 'the', do: { set: ['kiri.nobue.cadeau', 'the'] } },
      ],
    },
    echarpe: { say: [['kiri.nobue', 'Elle est à ma taille, donc elle sera un peu courte pour lui, vous direz que c’est la mode du phare. Courez.', joie]] },
    the: { say: [['kiri.nobue', 'Ne renversez pas, ne soufflez pas dessus, et s’il demande combien de sucres, dites que c’est moi qui demande. Courez.', joie]] },
  } },

  'kiri.mousse.compte': { who: 'kiri.mousse', start: 'a', nodes: {
    a: {
      say: [
        ['kiri.mousse', 'Chut ! Je compte. Cinq. Six. Et celui d’après.', doute],
        ['hero', 'Sept.'],
        ['kiri.mousse', 'Sept ! J’ai fait sept ! D’habitude, je fais trois, je vais voir les doigts de Cuisine, et je recommence.', joie],
        ['hero', 'La pause, c’était les doigts de Cuisine.'],
        ['kiri.mousse', 'Ils sont gros. Il faut le temps d’en faire le tour.'],
        ['kiri.mousse', 'C’est pour qui, l’écharpe ?', si(est('kiri.nobue.cadeau', 'echarpe'), doute)],
        ['hero', 'Pour toi, je crois.', si(est('kiri.nobue.cadeau', 'echarpe'))],
        ['kiri.mousse', 'Elle fait trois fois le tour de moi. Il y a un géant qui a froid, quelque part.', si(est('kiri.nobue.cadeau', 'echarpe'), joie)],
        ['kiri.mousse', 'C’est pour qui, la tasse ?', si(est('kiri.nobue.cadeau', 'the'), doute)],
        ['hero', 'Pour toi, je crois. Combien de sucres ?', si(est('kiri.nobue.cadeau', 'the'))],
        ['kiri.mousse', 'Sept !', si(est('kiri.nobue.cadeau', 'the'), joie)],
        ['kiri.mousse', 'C’est le phare qui m’apprend. Il est gentil. Quand je me trompe, il refait trois, doucement, sans rigoler.'],
        ['hero', 'Le phare ?'],
        ['kiri.mousse', 'Ben oui, le phare. Pourquoi, il y a quelqu’un dedans ?', pres('doute')],
      ],
      pick: [
        { text: 'Il y a quelqu’un. Elle t’a répondu toutes les nuits.', to: 'dame', do: { set: ['kiri.eclats.annonce', 'dame'] } },
        { text: 'Viens. Je te présente le phare.', to: 'phare', do: { set: ['kiri.eclats.annonce', 'phare'] } },
      ],
    },
    dame: {
      say: [
        ['kiri.mousse', 'Depuis le début ?', peur],
        ['kiri.mousse', 'Mais je me trompais ! Devant elle ! Il fallait me le dire, j’aurais rangé mes cheveux !', colere],
        ['hero', 'Elle a eu la même idée.'],
      ],
    },
    phare: {
      say: [
        ['kiri.mousse', 'Je mets des chaussures ?', joie],
        ['kiri.mousse', 'Je n’en ai pas. Il ne verra rien, hein ? Il regarde loin.', si(non({ done: 'kiri.bottes' }), peur)],
        ['kiri.mousse', 'J’en ai des petites. Je les mets aux mains. Il ne verra rien, il regarde loin.', si({ done: 'kiri.bottes' }, ruse)],
      ],
    },
  } },

  'kiri.nobue.alphabet': { who: 'kiri.nobue', start: 'a', nodes: {
    a: {
      say: [
        ['kiri.mousse', 'Bonjour madame. Il paraît que vous êtes dedans.', si(est('kiri.eclats.annonce', 'dame'), doute)],
        ['kiri.mousse', 'Bonjour, le phare. Vous êtes moins haut que de loin.', si(est('kiri.eclats.annonce', 'phare'), joie)],
        ['kiri.nobue', 'C’est lui ?', peur],
        ['hero', 'C’est lui.'],
        ['kiri.nobue', 'J’ai fait chauffer l’eau quatre fois, j’ai nettoyé deux tasses et un tabouret pour un marin au grand cœur. Quatre.', si(est('kiri.nobue.espoir', 'elan'), peine)],
        ['kiri.nobue', 'Vous m’aviez dit de ne pas acheter la robe verte, et je l’ai sur moi, et elle me va très bien. Taisez-vous.', si(est('kiri.nobue.espoir', 'prudence'), peine)],
        ['kiri.mousse', 'Elle est à vous, l’écharpe ? Vous êtes moins grande que votre écharpe.', si(est('kiri.nobue.cadeau', 'echarpe'), joie)],
        ['kiri.mousse', 'J’ai fini votre tasse. C’est bon. On dirait de l’eau qui a voyagé.', si(est('kiri.nobue.cadeau', 'the'), joie)],
        ['kiri.nobue', 'Je me suis recoiffée pour une enfant de onze ans et un couvercle de marmite. Je suis vexée.', colere],
        ['kiri.nobue', 'Cela va durer trois minutes, parce que je me connais et que j’ai de la tenue. Comptez.', colere],
        ['kiri.mousse', 'Moi ? Un, deux, trois, quatre, cinq, six, sept.', joie],
        ['kiri.mousse', 'Je n’en ai plus.', peur],
      ],
      pick: [
        { text: 'Huit.', to: 'souffle', do: { set: ['kiri.mousse.huit', 'hero'] } },
        { text: '[Regarder Nobué]', to: 'regard', do: { set: ['kiri.mousse.huit', 'nobue'] } },
      ],
    },
    souffle: {
      say: [
        ['kiri.mousse', 'Huit. C’est joli, huit. Ça finit comme un pas dans l’eau. Et après ?', joie],
        ['hero', 'Après, je crois que la dame est vexée.'],
        ['kiri.nobue', 'Neuf.', peine],
      ],
      to: 'suite',
    },
    regard: {
      say: [
        ['kiri.nobue', 'Ne me regardez pas comme cela, il me reste deux minutes et j’ai bien l’intention de m’en servir jusqu’au bout.', colere],
        ['kiri.nobue', 'Huit.', peine],
        ['kiri.mousse', 'Huit. C’est joli, huit. Ça finit comme un pas dans l’eau. Et après ?', joie],
      ],
      to: 'suite',
    },
    suite: {
      say: [
        ['kiri.nobue', 'Après, tu tiens cette manivelle à deux mains, tu ne regardes jamais la lampe en face, et on reprend tout depuis le début. Assieds-toi.', joie],
        ['kiri.mousse', 'Je m’appelle Mikan. Il tient, on a vérifié. Ça s’écrit, en lumière ?', si(est('kiri.mikan.dit', 'doux'), doute)],
        ['kiri.mousse', 'Je m’appelle Mikan. Les mouettes sont au courant. Ça s’écrit, en lumière ?', si(est('kiri.mikan.dit', 'crie'), doute)],
        ['kiri.mousse', 'Je m’appelle Mikan. C’est tout neuf. Ça s’écrit, en lumière ?', si(tous(mikan, non(est('kiri.mikan.dit', 'doux')), non(est('kiri.mikan.dit', 'crie'))), doute)],
        ['kiri.nobue', 'Un long, un court, un long, et on te lira depuis l’autre côté de la baie. Retiens-le.', si(mikan, joie)],
        ['kiri.mousse', 'Et trois éclats, une pause ? Ça voulait dire quelque chose, quand même ?', doute],
        ['kiri.nobue', 'Oui.'],
        ['kiri.mousse', 'J’ai dit un gros mot ?', peur],
        ['kiri.nobue', 'Tu as dit « je suis là ».', pres('peine')],
        ['kiri.mousse', 'Toutes les nuits ?', doute],
        ['kiri.nobue', 'Sauf une, où tu as fait trois et demi, et je me suis inquiétée jusqu’au matin. Toutes.'],
        ['kiri.mousse', 'J’avais éternué.', ruse],
        ['kiri.mousse', 'Et vous, vous répondiez quoi ?', doute],
        ['kiri.nobue', 'La même chose.', joie],
      ],
    },
  } },

  // Vingt-cinq paires
  'kiri.tasuke.debarras': { who: 'kiri.tasuke', start: 'a', nodes: {
    a: {
      say: [
        ['kiri.tasuke', 'Pointe usée, talon neuf. Ça part vite et ça freine mal. Entre.'],
        ['kiri.tasuke', 'Vingt-cinq paires, au mur. Commandées la même semaine, payées d’avance, jamais retirées. J’en ai assez. Je veux la place.', colere],
        ['hero', 'Elles sont cirées de ce matin.'],
        ['kiri.tasuke', 'On ne jette pas du sale.', ruse],
        ['kiri.tasuke', 'L’encre des étiquettes est partie. Mais sous la semelle, je cloue les initiales du client, en têtes de clous. Ça, ça reste.', si(non({ done: 'kiri.noms' }))],
        ['kiri.tasuke', 'Tu les as déjà retournées, celles-là. Tu sais ce qu’il y a de cloué dessous.', si({ done: 'kiri.noms' })],
        ['kiri.tasuke', 'Au quai neuf, il y a un navire plein de pieds nus. Je ne suis pas sentimental. Je sais faire une soustraction.', si(dehors, doute)],
        ['kiri.tasuke', 'Ils passent devant ma vitrine en regardant ailleurs. Ils avaient dit jeudi. Ils n’osent pas me demander lequel.', si(rentres, peine)],
        ['hero', 'Vous les avez vus de près ?', si(dehors)],
        ['kiri.tasuke', 'Pas besoin. Ça laisse des traces mouillées. J’y passe le matin, avant que ça sèche.', si(dehors, pres('peine'))],
        ['hero', 'Et vous, vous n’êtes pas sorti ?', si(rentres)],
        ['kiri.tasuke', 'J’avais de la colle sur les doigts.', si(rentres, peine)],
        ['kiri.tasuke', 'Tu leur portes la droite. La gauche reste ici.'],
        ['hero', 'Pourquoi seulement la droite ?'],
        ['kiri.tasuke', 'Un client, ça se déplace.', ruse],
      ],
      pick: [
        { text: 'Vous voulez savoir si elles leur vont.', to: 'pointure', do: { set: ['kiri.tasuke.aveu', 'pointure'] } },
        { text: 'Venez les chausser vous-même.', to: 'venir', do: { set: ['kiri.tasuke.aveu', 'venir'] } },
        { text: 'Je ne livre pas des demi-paires.', to: 'non' },
      ],
    },
    pointure: {
      say: [
        ['kiri.tasuke', 'Je veux un mur vide.', colere],
        ['kiri.tasuke', 'Si elles serrent, tu me le dis. Si elles vont, tu me le dis aussi. Mais lentement.', doute],
      ],
      to: 'fin',
    },
    venir: {
      say: [
        ['kiri.tasuke', 'Au quai ? C’est plein de gens, au quai. Avec des têtes dessus.', peur],
        ['hero', 'Vous regarderez les pieds.'],
        ['kiri.tasuke', 'Justement. Ils sont nus.', peine],
      ],
      to: 'fin',
    },
    fin: { say: [['kiri.tasuke', 'D’abord, les fiches du lot. Il y en a quatre, et l’une des quatre raconte n’importe quoi. Mon apprenti buvait.', epuise]], do: { start: 'kiri.bottes' } },
    non: { say: [['kiri.tasuke', 'Alors reprends ta pointe usée et va freiner ailleurs.', colere]] },
  } },

  'kiri.cuisine.essayage': { who: 'kiri.cuisine', start: 'a', nodes: {
    a: {
      say: [
        ['kiri.cuisine', 'Elle me va. Ne me parle pas tout de suite.', peine],
        ['kiri.compas', 'Au pouce près, nom d’un congre. Il a même laissé la place de mon orteil qui annonce la pluie.', joie],
        ['kiri.cuisine', 'La boulangère ne me connaît pas. Mon beau-frère ne me connaît pas. Et là-dedans, il y a la bosse de mon petit doigt de pied.', si(dehors, peine)],
        ['kiri.cuisine', 'On lui avait dit jeudi. Tu entres comment, toi, dans une boutique, avec un retard pareil ?', si(rentres, peine)],
        ['kiri.cuisine', 'Au fait, ton assiette de l’autre soir, sous le torchon. Elle a changé de couleur. Je n’ose plus soulever.', si(est('kiri.poisson.table', 'parti'), ruse)],
        ['kiri.cuisine', 'Murmure est revenu manger. Il s’est mis à ta place, et il m’a demandé de reculer.', si(est('kiri.poisson.table', 'assis'), joie)],
        ['kiri.compas', 'Une seule botte chacun. Au premier roulis, vingt-quatre personnes tombent du même côté.', ruse],
        ['kiri.compas', 'Remarque, ma voile tire à gauche, je l’ai coupée comme une route. Ça s’équilibre.', si(est('kiri.robe.ciseaux', 'compas'), ruse)],
        ['kiri.compas', 'Heureusement que ma voile tire droit. On voit que ce n’est pas moi qui l’ai coupée.', si(est('kiri.robe.ciseaux', 'ofuji'), ruse)],
        ['kiri.mousse', 'J’ai compté les bottes toute seule ! Huit, c’est toi qui me l’avais donné !', si(est('kiri.mousse.huit', 'hero'), joie)],
        ['kiri.mousse', 'J’ai compté les bottes toute seule ! La dame du phare m’en a donné jusqu’à trente !', si(est('kiri.mousse.huit', 'nobue'), joie)],
        ['kiri.mousse', 'Il en reste une. Avec un H.', doute],
        ['kiri.cuisine', 'Pose-la là, mon poussin. Doucement.', pres('peine')],
        ['hero', 'Qui est-ce, H ?'],
        ['kiri.compas', 'Hachi. Par-dessus bord, la sixième année, par quatre brasses de creux. Il rattrapait un seau.', peine],
        ['kiri.cuisine', 'Il l’a rattrapé. Il nous l’a lancé.', peine],
        ['kiri.mousse', 'C’est le mien. Je m’assois dessus pour manger.'],
        ['kiri.cuisine', 'Son nom, on le dit tous les soirs en rinçant les bols. Les nôtres, on n’y a pas pensé. On était là pour répondre.', si(dehors, peine)],
        ['kiri.cuisine', 'Son nom, on le disait tous les soirs en rinçant les bols. Des vingt-cinq, c’est le seul qui ne se soit jamais usé.', si(rentres, peine)],
        ['kiri.mousse', 'Il chantait qu’à quai, j’aurais des bottes. J’ai toujours cru que c’était pour la rime.', doute],
      ],
      pick: [
        { text: 'On la lui envoie. Il est par là.', to: 'mer', do: { set: ['kiri.hachi', 'mer'] } },
        { text: 'On la met sur la passerelle, avec les autres.', to: 'passerelle', do: { set: ['kiri.hachi', 'passerelle'] } },
      ],
    },
    mer: {
      say: [
        ['kiri.compas', 'À mon signal, derrière la vague. Devant, elle revient, et c’est vexant pour tout le monde.', ruse],
        ['kiri.cuisine', 'Attends. Je lui mets du laurier.', peine],
        ['kiri.compas', 'Maintenant.', loin('peine')],
      ],
    },
    passerelle: {
      say: [
        ['kiri.compas', 'La pointe vers la ville. S’il arrive, je ne veux pas qu’il ait à faire demi-tour.', peine],
        ['kiri.mousse', 'Il va la trouver ?', doute],
        ['kiri.cuisine', 'Il trouvait toujours les miennes, pour marcher dessus.', joie],
      ],
    },
  } },

  'kiri.tasuke.petites': { who: 'kiri.tasuke', start: 'a', nodes: {
    a: {
      say: [
        ['kiri.tasuke', 'Un pas lourd, un pas nu. Un pas lourd, un pas nu. D’ici, j’entends que le cou-de-pied est bon.', joie],
        ['kiri.tasuke', 'Tu m’avais dit de venir. J’ai regardé par terre tout le long. J’ai demandé pardon à un poteau.', si(est('kiri.tasuke.aveu', 'venir'), peur)],
        ['kiri.tasuke', 'Je ne viens pas pour la pointure. Je passais. Avec un marteau.', si(est('kiri.tasuke.aveu', 'pointure'), doute)],
        ['kiri.tasuke', 'Et le H ?', doute],
        ['hero', 'Hachi.'],
        ['kiri.tasuke', 'Tes lèvres ont bougé. Je n’ai rien entendu. Garde-le bien. Moi, je garde le H.', si(sonne, peine)],
        ['kiri.tasuke', 'Hachi. Pied large, cheville raide. Il riait avant la fin de ses phrases.', si(muette, peine)],
        ['hero', 'Sa botte est à la mer.', si(est('kiri.hachi', 'mer'))],
        ['kiri.tasuke', 'Une seule, ça coule. Tiens. La gauche. À deux, ça marche.', si(est('kiri.hachi', 'mer'), peine)],
        ['hero', 'Sa botte est sur la passerelle, tournée vers la ville.', si(est('kiri.hachi', 'passerelle'))],
        ['kiri.tasuke', 'Tiens. La gauche. Pose-la à côté. Qu’il ait l’air d’arriver, pas de boiter.', si(est('kiri.hachi', 'passerelle'), peine)],
        ['kiri.mousse', 'C’est quoi, derrière ton dos ?', doute],
        ['kiri.tasuke', 'Une erreur de l’apprenti.', peur],
        ['kiri.tasuke', 'Sur la fiche du H, il y a deux paires. La sienne, et une d’enfant. Taille : une main à hauteur de genou. Pour qui : « le premier qui monte ».', si(sonne, peine)],
        ['kiri.tasuke', 'Il avait commandé deux paires. J’ai demandé la taille de la petite, il a mis la main à hauteur de genou. J’ai demandé pour qui. Il a dit : le premier qui monte.', si(muette, peine)],
        ['kiri.mousse', 'C’est moi qui suis montée.', pres('peur')],
        ['kiri.mousse', 'Elles sont trop petites.', doute],
        ['kiri.tasuke', 'Tu as mis du temps.', peine],
        ['kiri.mousse', 'Je les garde quand même.'],
        ['kiri.tasuke', 'Elles ne te serviront à rien.'],
        ['kiri.mousse', 'Le seau non plus. Il est percé.'],
      ],
      pick: [
        { text: 'Range-les dans le seau.', to: 'seau', do: { set: ['kiri.mousse.bottes', 'seau'] } },
        { text: 'Pose-les sur la passerelle, pointe vers la ville.', to: 'passerelle', do: { set: ['kiri.mousse.bottes', 'passerelle'] } },
      ],
    },
    seau: {
      say: [
        ['kiri.mousse', 'Ça rentre. Juste.', joie],
        ['kiri.mousse', 'Il fuit moins, comme ça. Il y a un talon dans le trou.', doute],
      ],
      to: 'fin',
    },
    passerelle: {
      say: [
        ['kiri.mousse', 'On va croire qu’il y a une toute petite personne à bord.', doute],
        ['kiri.tasuke', 'Il y en a eu une.', pres('peine')],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['kiri.mousse', 'Pourquoi tu regardes ma figure ? On m’a dit que tu ne regardais que les pieds.', doute],
        ['kiri.tasuke', 'Je vérifie que le reste suit.', si(non({ done: 'kiri.voix' }), ruse)],
        ['kiri.tasuke', 'Je m’entraîne. J’ai commencé par Ofuji. C’est plein de détails, une figure.', si({ done: 'kiri.voix' }, joie)],
        ['kiri.tasuke', 'Demain, tu viens à l’échoppe avec tes pieds. Je te fais les suivantes. Je cloue un M dessous.', joie],
        ['kiri.mousse', 'M comme Mousse ?', si(sansNom, doute)],
        ['kiri.tasuke', 'Comme tu voudras. Un M, ça laisse le choix.', si(sansNom)],
        ['kiri.mousse', 'M comme Mikan !', si(mikan, joie)],
        ['kiri.tasuke', 'J’appuierai.', si(mikan, joie)],
        ['kiri.tasuke', 'Et toi, donne ton pied. Non. Laisse-le dans la chaussure, je préfère.', ruse],
        ['kiri.tasuke', 'Les gauches, je les ai décrochées. Elles sont en rang derrière ma porte. Le jour où on laisse descendre ces gens, ils n’auront qu’à pousser.', si(dehors, peine)],
        ['kiri.tasuke', 'Les gauches, je les ai décrochées. Elles sont en rang derrière ma porte. J’ouvre jeudi. Ils avaient dit jeudi.', si(rentres, peine)],
      ],
      do: { give: 'kiri-bottes' },
    },
  } },
}

export const quests = {
  'kiri.voix': {
    kind: 'side', rank: 'D', title: 'La voix d’Osen', hook: 'La crieuse de brume a perdu sa voix. Toute la ville est au courant, elle l’a crié.', if: { done: 'kiri.brume', not: porter }, from: { who: 'kiri.osen', talk: 'kiri.osen.aphone' },
    steps: [
      { kind: 'trial', game: 'echo', at: port('center', -66, -1, 'Devant l’estrade', { r: 5 }), goal: 'Accorde le porte-voix d’Osen à ta voix.' },
      { kind: 'wait', hour: 1, at: port('center', -76, -2, 'Milieu de l’avenue', { r: 5 }), goal: 'Attends que la brume du soir avale les façades.' },
      {
        kind: 'find', goal: 'Crie les coins de rue à la place d’Osen.',
        spots: [
          { at: port('fish', 2, 1.5, 'Coin du four'), name: 'Coin du four', note: 'Tu annonces la droite. Soixante pas obéissent aussitôt et entrent dans le mur du four, l’un derrière l’autre, en s’excusant.' },
          { at: port('shrine', -12, 2, 'Coin des lanternes'), name: 'Coin des lanternes', note: 'Tu annonces la gauche d’une voix ferme. Un marchand de balais tourne, revient, tourne encore, puis se dit bonsoir à lui-même.' },
          { at: port('crane', 13, -6, 'Coin du quai neuf'), name: 'Coin du quai neuf', note: 'Deux creux de mains dans la rambarde. Osen s’appuie là chaque soir pour prendre une respiration immense. Sur sa feuille, en face, il n’y a rien à crier.' },
          { at: port('forge', -11, 0, 'Coin des enclumes'), name: 'Coin des enclumes', note: '« À droite » pour les bottes qui montent, « à gauche » pour les talons qui descendent. Un silence. Un choc. Une pluie d’épingles.' },
        ],
      },
      { kind: 'talk', who: 'kiri.tasuke', talk: 'kiri.tasuke.collision', at: port('forge', -7.5, 0, 'Milieu de la rue des enclumes'), goal: 'Va voir qui tu viens de faire entrer en collision.' },
      { kind: 'go', at: port('center', -98, 2, 'Bas de l’avenue', { r: 5 }), goal: 'Remonte vers l’estrade. Dans la brume, des gens appellent quelqu’un.' },
      { kind: 'talk', who: 'kiri.osen', talk: 'kiri.osen.bonsoir', goal: 'Rends son porte-voix à Osen.' },
    ],
    reward: [{ xp: 70 }, { money: 25 }, { bond: ['kiri.osen', 1] }],
  },
  'kiri.poisson': {
    kind: 'side', rank: 'D', title: 'Le plus beau poisson', hook: 'Mankichi refuse de vendre sa plus belle dorade. Les enchères montent.', if: { done: 'kiri.brume', not: porter }, from: { who: 'kiri.mankichi', talk: 'kiri.mankichi.enchere' },
    steps: [
      { kind: 'trial', game: 'fishing', at: port('crane', -12, 0, 'Bord du quai neuf', { r: 5 }), goal: 'Pêche une pièce digne du crochet de Mankichi.' },
      { kind: 'talk', who: 'kiri.mankichi', talk: 'kiri.mankichi.crochet', goal: 'Rapporte la dorade à Mankichi.' },
      { kind: 'wait', hour: 1, at: port('fish', -8, 0, 'Milieu du marché', { r: 5 }), goal: 'Attends que Mankichi ferme son étal et jette son poisson.' },
      {
        kind: 'find', goal: 'Suis la dorade.',
        spots: [
          { at: port('fish', -12.5, -2.5, 'Marche derrière l’étal'), name: 'Marche derrière l’étal', note: 'La dorade n’a jamais touché l’eau. Sur la dernière marche, des griffures fraîches, et dessous, des années de griffures.' },
          { at: port('center', -99.5, 3.6, 'Rebord du pont'), name: 'Trois écailles', note: 'Posées en ligne sur la pierre. On s’arrête ici pour changer de prise. La dorade pèse plus lourd que celui qui la porte.' },
          { at: port('crane', -9, -1, 'Bas de la passerelle'), name: 'Livraison', note: 'Un chat gris, assis très droit devant une dorade posée sur une planche propre. Il a l’air d’attendre qu’on signe.' },
        ],
      },
      { kind: 'talk', who: 'kiri.cuisine', talk: 'kiri.cuisine.arete', goal: 'Demande au grand cuisinier ce qu’il fait de ce poisson.' },
      { kind: 'talk', who: 'kiri.mankichi', talk: 'kiri.mankichi.entiere', goal: 'Rapporte l’arête à Mankichi.' },
      {
        kind: 'walk', who: 'kiri.mankichi', to: port('crane', -10, 0, 'Marmite du bord', { r: 5 }), goal: 'Accompagne Mankichi jusqu’au quai neuf.',
        lines: [
          ['kiri.mankichi', 'Ici Mankichi ! Je passe à droite ! Je ne vends rien !', joie],
          ['hero', 'Personne n’a rien demandé.'],
          ['kiri.mankichi', '(Justement. D’habitude, ils se retournent pour le prix.)', doute],
          ['kiri.mankichi', '(Avant, je ne venais jamais par ce quai. Je faisais le tour par le puits. Vingt minutes de plus, et j’aurais juré que c’était un raccourci.)', peur],
        ],
      },
      { kind: 'talk', who: 'kiri.cuisine', talk: 'kiri.cuisine.reserve', goal: 'Marche sur le pied de Mankichi s’il annonce un prix.' },
    ],
    reward: [{ xp: 80 }, { money: 30 }, { give: 'kiri-dorade' }, { bond: ['kiri.mankichi', 1] }],
  },
  'kiri.lanterne': {
    kind: 'side', rank: 'D', title: 'La lanterne en trop', hook: 'Quarante et une maisons, quarante-deux lanternes. Quelqu’un veut souffler la dernière.', if: { done: 'kiri.brume', not: { any: [porter, { active: 'kiri.robe' }, { active: 'kiri.phare' }, { step: ['kiri.voix', 3] }, { step: ['kiri.courrier', 5] }, { step: ['kiri.courrier', 6] }, { step: ['kiri.courrier', 7] }] } }, from: { who: 'kiri.tamae', talk: 'kiri.tamae.compte' },
    steps: [
      {
        kind: 'find', goal: 'Examine la lanterne qui n’éclaire aucune maison.',
        spots: [
          { at: port('shrine', -12.5, 0, 'Bout du quai'), name: 'Dernière lanterne', note: 'Pas de porte dessous, pas de numéro, pas de nom. Toutes les autres éclairent la rue. Celle-ci est tournée vers le large.' },
          { at: port('shrine', -9, 4, 'Poteau de la lanterne'), name: 'Clou du poteau', note: 'Il faut un escabeau pour atteindre les autres. Ce clou-là est à hauteur de poitrine. On voulait que n’importe qui puisse l’allumer, même en courant.' },
          { at: port('shrine', -10, -3.8, 'Goutte sur la pierre'), name: 'Huile renversée', note: 'Le réservoir est plein à ras bord. Ça sent le sésame, la friture, le poisson et la mercerie. Aucune boutique ne vend une huile pareille.' },
        ],
      },
      { kind: 'trial', game: 'code', at: port('shrine', -5.5, 0, 'Armoire à huile', { r: 5 }), goal: 'Ouvre l’armoire à huile : trois clochettes, dans le bon ordre.' },
      { kind: 'talk', who: 'kiri.tamae', talk: 'kiri.tamae.armoire', at: port('shrine', -11, 1, 'Dernière lanterne'), goal: 'Tamae t’attend sous la dernière lanterne. Montre-lui le cahier d’huile.' },
      { kind: 'wait', hour: 2, at: port('shrine', -7, 1, 'Dessous de l’escabeau', { r: 5 }), goal: 'Attends la nuit près de la dernière lanterne.' },
      { kind: 'talk', who: 'kiri.orin', talk: 'kiri.orin.burette', at: port('shrine', -11, 1, 'Dernière lanterne'), goal: 'Quelqu’un approche sur la pointe des pieds.' },
      { kind: 'talk', who: 'kiri.kansuke', talk: 'kiri.kansuke.burette', at: port('shrine', -11, 1, 'Dernière lanterne'), goal: 'Quelqu’un d’autre approche. Les vitres tremblent.' },
      { kind: 'talk', who: 'kiri.ofuji', talk: 'kiri.ofuji.burette', at: port('shrine', -11, 1, 'Dernière lanterne'), goal: 'Encore quelqu’un. Des épingles tombent sur la pierre.' },
      {
        kind: 'walk', who: 'kiri.ofuji', at: port('shrine', -11, 1, 'Dernière lanterne'), to: port('crane', 13, 6, 'Tas de portes du chantier', { r: 5 }), goal: 'Va choisir une porte au chantier avec Ofuji.',
        lines: [
          ['kiri.ofuji', 'Ici Ofuji je passe à gauche en service commandé.', ruse],
          ['kiri.ofuji', 'Il la faut solide pas neuve pas fière, une porte neuve ça ne connaît personne.'],
          ['hero', 'La bleue ? Elle grince.'],
          ['kiri.ofuji', 'Prends la bleue on les entendra rentrer.', peine],
        ],
      },
      { kind: 'wait', hour: 0, if: { hour: [1, 2] }, at: port('shrine', -11, 1, 'Dernière lanterne', { r: 5 }), goal: 'Plante la porte sous la lanterne, puis attends le matin.' },
      { kind: 'talk', who: 'kiri.tamae', talk: 'kiri.tamae.porte', at: port('shrine', -11, 1, 'Dernière lanterne'), goal: 'Montre la porte à Tamae.' },
    ],
    reward: [{ xp: 80 }, { money: 25 }, { bond: ['kiri.tamae', 1] }],
  },
  'kiri.freres': {
    kind: 'side', rank: 'C', title: 'Priorité à droite', hook: 'Ichibei se dispute avec son frère, qui n’est pas là.', if: { done: 'kiri.brume', not: porter }, from: { who: 'kiri.ichibei', talk: 'kiri.ichibei.priorite' },
    steps: [
      { kind: 'talk', who: 'kiri.nihei', talk: 'kiri.nihei.jeudi', goal: 'Va dire à Nihei que son frère ne lui dit rien.' },
      {
        kind: 'find', goal: 'Cherche ce qui s’est passé entre les deux bateliers.',
        spots: [
          { at: port('school', -12.5, -1, 'Barque de Nihei'), name: 'Barque sans avant', note: 'Elle commence tout de suite, comme un tiroir. À la place de la proue, des planches clouées. Sur le flanc, gravé au ciseau : « Eux ».' },
          { at: port('center', -86.5, 3.8, 'Barque d’Ichibei'), name: 'Barque sans arrière', note: 'Elle s’arrête net au milieu du deuxième banc. Sur le flanc, gravé au ciseau : « Les D ».' },
          { at: port('center', -50, 0, 'Goulet des perches'), name: 'Trous de perche', note: 'Deux trous face à face, très profonds, dans la vase dure. Il faut pousser quatre heures pour creuser ça sans avancer d’un pouce.' },
        ],
      },
      { kind: 'wait', hour: 1, at: port('center', -97, -2, 'Guirlandes de la fête', { r: 5 }), goal: 'Attends que la fête des bateliers s’allume.' },
      { kind: 'trial', game: 'tournoi', at: port('center', -92, -1, 'Stands des bateliers', { r: 5 }), goal: 'Représente Ichibei contre Nihei à la fête des bateliers.', with: { rival: 'kiri.nihei', stands: ['anneaux', 'lanternes', 'bras'] } },
      { kind: 'talk', who: 'kiri.ichibei', talk: 'kiri.ichibei.podium', goal: 'Annonce le résultat à Ichibei.' },
      {
        kind: 'walk', who: 'kiri.nihei', to: port('center', -84.5, 1, 'Berge d’Ichibei', { r: 5 }), goal: 'Amène Nihei à son frère.',
        lines: [
          ['kiri.nihei', 'Je viens, mais je reste derrière. Qu’il n’aille pas croire que je mène.', doute],
          ['hero', 'Vous marchez à reculons.'],
          ['kiri.nihei', 'L’habitude. Ma barque n’a pas d’avant. Je l’ai mise à l’eau, le courant la porte chez lui. Elle arrivera avant moi.'],
          ['kiri.nihei', 'Il a eu la proue, avec la lanterne du père. Moi, le banc. Je n’ai jamais osé dire que je préférais le banc.', peine],
        ],
      },
      { kind: 'talk', who: 'kiri.ichibei', talk: 'kiri.ichibei.banc', goal: 'Fais parler les deux frères. En même temps, si possible.' },
    ],
    reward: [{ xp: 100 }, { money: 40 }, { bond: ['kiri.ichibei', 1] }],
  },
  'kiri.chat': {
    kind: 'side', rank: 'C', title: 'Le chat aux quatorze noms', hook: 'Mousse a fait compter quelque chose, et le total la met hors d’elle.', if: { done: 'kiri.quai', not: { any: [porter, enMer] } }, from: { who: 'kiri.mousse', talk: 'kiri.mousse.quatorze' },
    steps: [
      {
        kind: 'find', goal: 'Fais le tour des maisons qui n’ont pas de chat.',
        spots: [
          { at: port('fish', 0, 2, 'Seuil du four'), name: 'Écuelle du four', note: '« Virgule », peint sur le bord. À cause de la queue, et parce qu’il s’installe toujours au milieu de la file.' },
          { at: port('forge', 0, -2, 'Seuil du bottier'), name: 'Souris en cuir', note: 'Cousue main, semelles comprises. L’étiquette dit « Rien du Tout ». C’est ce que répond Tasuké quand on lui demande pour qui elle est.' },
          { at: port('crane', 0, -2, 'Seuil de la guérite'), name: 'Registre du capitaine', note: '« Auxiliaire de deuxième classe », tamponné deux fois. Solde : une sardine par semaine. Un avertissement pour sieste.' },
          { at: port('school', 0, 2, 'Seuil de la classe'), name: 'Cahier de brume', note: '« Stratus », troisième rang, près du poêle. Dans la marge, à l’encre rouge : très doué, n’écoute rien.' },
        ],
      },
      { kind: 'trial', game: 'toits', at: port('forge', -9, -1, 'Gouttière des enclumes', { r: 5 }), goal: 'Attrape le chat gris avant Mousse, par les toits.', with: { rival: 'kiri.mousse', twist: 'brume' } },
      { kind: 'talk', who: 'kiri.mousse', talk: 'kiri.mousse.oreille', at: port('forge', -9, 0, 'Bas de la gouttière'), goal: 'Rejoins Mousse et le chat au bas de la gouttière.' },
      {
        kind: 'walk', who: 'kiri.mousse', at: port('forge', -9, 0, 'Bas de la gouttière'), to: port('fish', 0, 2, 'Seuil du four', { r: 5 }), goal: 'Ramène le chat à son écuelle avec Mousse.',
        lines: [
          ['kiri.mousse', 'La Mâchoire m’a proposé un matricule. Avec tampon. Il avait l’air ému.'],
          ['kiri.mousse', 'Le bottier m’a donné ma pointure. Il a dit : trente-quatre, c’est déjà quelqu’un.', joie],
          ['kiri.mousse', 'La dame aux épingles m’en a proposé un de six syllabes. Le temps qu’on m’appelle, je suis à l’eau.', ruse],
          ['hero', 'Et toi, tu voudrais lequel ?'],
          ['kiri.mousse', 'Un qu’on crie quand c’est prêt.', peine],
        ],
      },
      { kind: 'talk', who: 'kiri.orin', talk: 'kiri.orin.tablier', goal: 'Rends Virgule à Orin.' },
      { kind: 'talk', who: 'kiri.osen', talk: 'kiri.osen.nouveau', goal: 'Emmène Mikan se faire annoncer par Osen.' },
      { kind: 'talk', who: 'kiri.mousse', talk: 'kiri.mousse.quinze', leave: true, goal: 'Laisse-lui quelques jours, puis retrouve Mikan au quai neuf. Le chat y est aussi.' },
    ],
    reward: [{ xp: 100 }, { money: 30 }, { bond: ['kiri.mousse', 2] }, { bond: ['kiri.orin', 1] }],
  },
  'kiri.robe': {
    kind: 'side', rank: 'C', title: 'La robe de sel', hook: 'Ofuji déplie une robe de mariée. Il en tombe du sel.', if: { done: 'kiri.quai', not: { any: [porter, { active: 'kiri.lanterne' }] } }, from: { who: 'kiri.ofuji', talk: 'kiri.ofuji.robe' },
    steps: [
      { kind: 'trial', game: 'dispatch', at: port('forge', -8.5, 0, 'Paquets en retard', { r: 5 }), goal: 'Répartis les livraisons d’Ofuji entre les coursiers.' },
      {
        kind: 'find', goal: 'Cherche à qui était promise la robe.',
        spots: [
          { at: port('forge', -11.5, 2.5, 'Robe sur son mannequin'), name: 'Ourlet de la robe', note: 'Brodés en blanc sur blanc, au ras du sol : sept, neuf, douze. Des profondeurs. Et un oiseau aux longues pattes, qu’on ne trouve qu’avec les doigts.' },
          { at: port('forge', -2, 0.5, 'Boîte à reçus'), name: 'Dernier reçu', note: 'Trois versements, en pièces mouillées. Sous le blanc du nom : « Ne rien dire à personne. À cinquante ans on ne se marie pas, on se fait remarquer. »' },
          { at: port('light', -12, 1.5, 'Pierre plate du phare'), name: 'Pierre plate', note: 'Un « douze » gravé, là où l’eau est la plus noire. À côté, deux creux de talons, larges, et deux autres plus petits. On s’est beaucoup assis ici.' },
        ],
      },
      { kind: 'talk', who: 'kiri.nobue', talk: 'kiri.nobue.rondelle', goal: 'Demande à Nobué qui s’asseyait au pied du phare.' },
      { kind: 'talk', who: 'kiri.compas', talk: 'kiri.compas.brasse', goal: 'Va trouver celle qui compte tout en brasses.' },
      {
        kind: 'walk', who: 'kiri.ofuji', to: port('crane', -6.5, -0.5, 'Pied de la passerelle', { r: 5 }), goal: 'Porte la robe au quai neuf avec Ofuji.',
        lines: [
          ['kiri.ofuji', 'Elle passera elle passera elles disent toutes ça, on y va prends la traîne.', colere],
          ['kiri.ofuji', 'Je ne sors que pour le registre et jamais avec de la soie il y a du vent ici qui a mis du vent.', peur],
          ['hero', 'C’est dehors.'],
          ['kiri.ofuji', 'Eh bien c’est mal coupé.', ruse],
          ['kiri.ofuji', 'Quarante-deux boutons je les ai recousus deux fois, une fois pour le sel et une fois sans raison un soir d’hiver.', peine],
        ],
      },
      { kind: 'talk', who: 'kiri.compas', talk: 'kiri.compas.voile', goal: 'Présente sa robe à Compas.' },
    ],
    reward: [{ xp: 90 }, { money: 35 }, { bond: ['kiri.compas', 1] }, { bond: ['kiri.ofuji', 1] }],
  },
  'kiri.eclats': {
    kind: 'side', rank: 'C', title: 'Trois éclats, une pause', hook: 'Quelqu’un répond au phare, la nuit. La gardienne ne dort plus, même le jour.', if: { done: 'kiri.quai', not: porter }, from: { who: 'kiri.nobue', talk: 'kiri.nobue.confidence' },
    steps: [
      {
        kind: 'find', goal: 'Cherche d’où viennent les éclats.',
        spots: [
          { at: port('light', -1, 1.5, 'Table de veille'), name: 'Carnet de veille', note: 'Une ligne par nuit. Trois. Trois. Trois. Trois et demi. Trois. Puis, hier, un quatre entouré en rouge, avec une tache de thé et un cheveu.' },
          { at: port('crane', -7, 0.5, 'Creux des cordages'), name: 'Couvercle de marmite', note: 'D’un côté, de la soupe séchée. De l’autre, il est poli comme un miroir. On l’a calé entre deux cordages, face au phare.' },
          { at: port('crane', -11.5, 0, 'Bois du quai'), name: 'Encoches au canif', note: 'Des traits, par paquets de trois. Plus bas, quelqu’un a tenté un paquet plus long. Il y a eu des ratures.' },
        ],
      },
      { kind: 'wait', hour: 2, at: port('light', -3.5, 0, 'Pied du phare', { r: 5 }), goal: 'Attends la nuit et le premier éclat.' },
      { kind: 'trial', game: 'carillon', at: port('light', -10, 1.5, 'Cordes des cloches de brume', { r: 5 }), goal: 'Fais sonner les cloches de brume avec Nobué, pour que l’inconnu réponde.', with: { partner: 'kiri.nobue', twist: 'brume' } },
      { kind: 'talk', who: 'kiri.nobue', talk: 'kiri.nobue.sept', goal: 'Demande à Nobué si on lui a répondu.' },
      { kind: 'go', at: port('crane', -9.5, 0.5, 'Petite lumière du quai', { r: 4 }), goal: 'Approche de la lumière sans faire de bruit.' },
      { kind: 'talk', who: 'kiri.mousse', talk: 'kiri.mousse.compte', goal: 'Découvre qui répond au phare.' },
      {
        kind: 'walk', who: 'kiri.mousse', to: port('light', 0, 2, 'Porte du phare', { r: 5 }), goal: 'Conduis l’inconnu au phare.',
        lines: [
          ['kiri.mousse', 'Compas compte en brasses. Cuisine compte en œufs. Courrier compte sur les autres. Il n’y a que le phare qui compte en nombres.'],
          ['hero', 'Pourquoi tu veux apprendre ?'],
          ['kiri.mousse', 'Pour savoir combien on est, à bord. Quand je demande, on me répond « plein ». Et puis on regarde l’eau.', peine],
          ['kiri.mousse', 'Tu crois qu’il y a beaucoup de choses, après sept ?', doute],
        ],
      },
      { kind: 'talk', who: 'kiri.nobue', talk: 'kiri.nobue.alphabet', goal: 'Présente à Nobué son grand marin à l’écharpe.' },
    ],
    reward: [{ xp: 100 }, { money: 30 }, { bond: ['kiri.nobue', 1] }, { bond: ['kiri.mousse', 1] }],
  },
  'kiri.bottes': {
    kind: 'side', rank: 'D', title: 'Vingt-cinq paires', hook: 'Tasuké veut se débarrasser de vingt-cinq paires de bottes. Il les a cirées ce matin.', if: { done: 'kiri.quai', not: porter }, from: { who: 'kiri.tasuke', talk: 'kiri.tasuke.debarras' },
    steps: [
      { kind: 'trial', game: 'scrolls', at: port('forge', 0, -1.5, 'Établi de Tasuké', { r: 5 }), goal: 'Démêle les quatre fiches de Tasuké et barre celle qui ment.' },
      {
        kind: 'find', goal: 'Dépose les bottes droites le long du navire.',
        spots: [
          { at: port('crane', -10.5, -1, 'Près de la marmite'), name: 'Botte marquée G', note: 'La plus grande. Une main énorme sort de la vapeur, palpe le cuir, trouve la feuille de laurier glissée dedans contre l’humidité. On renifle très fort.' },
          { at: port('crane', -6.5, -0.5, 'Pied de la passerelle'), name: 'Botte marquée O', note: 'Semelle de pont, cuir mince. Le temps de te retourner, quelqu’un l’a redressée, exactement parallèle au quai.' },
          { at: port('crane', -1.5, 1.5, 'Long de la coque'), name: 'Vingt bottes en file', note: 'Des pieds nus descendent l’échelle de corde, un par un. Personne ne cherche. Chacun s’arrête devant la sienne.' },
        ],
      },
      { kind: 'talk', who: 'kiri.cuisine', talk: 'kiri.cuisine.essayage', goal: 'Demande à l’équipage si les bottes vont.' },
      { kind: 'wait', hour: 1, at: port('crane', -9, 0, 'Bord du quai neuf', { r: 5 }), goal: 'Attends le soir sur le quai. Un marteau approche dans la brume.' },
      { kind: 'talk', who: 'kiri.tasuke', talk: 'kiri.tasuke.petites', at: port('crane', -9.5, 0.5, 'Bord du quai neuf'), goal: 'Tasuké est venu jusqu’au quai. Il cache quelque chose derrière lui.' },
      { kind: 'go', at: port('crane', -1.5, 0, 'Bas de l’échelle de corde', { r: 4 }), goal: 'Va écouter vingt-quatre personnes marcher avec une seule botte.' },
    ],
    reward: [{ xp: 80 }, { money: 25 }, { bond: ['kiri.tasuke', 1] }, { bond: ['kiri.cuisine', 1] }],
  },
}

export const items = {
  'kiri-arete': { name: 'Arête entière', kind: 'key', text: 'De la tête à la queue, rien de cassé. On n’a rien laissé, et on tient à le faire savoir.' },
  'kiri-dorade': { name: 'Dorade au sel de Cuisine', kind: 'food', text: 'Au laurier. Un peu trop salée sur le dessus, à l’endroit où il s’est penché.', stats: { soin: 45 } },
  'kiri-brioche': { name: 'Brioche à la mandarine', kind: 'food', text: 'Orin l’a inventée un jour où il lui restait un tablier. Elle en met une de côté, maintenant, tous les matins.', stats: { soin: 35 } },
  'kiri-bague': { name: 'Rondelle dorée', kind: 'key', text: '« 12 », gravé à l’intérieur. Elle sent la graisse de lampe et tourne très bien toute seule.' },
  'kiri-bouton': { name: 'Bouton de robe', kind: 'gear', slot: 'charme', text: 'De la nacre, et un grain de sel coincé dans un des quatre trous. Il en reste quarante sur l’établi. Le dernier est en mer.', stats: { vie: 8, souffle: 2 }, price: 30 },
  'kiri-bottes': { name: 'Bottes de Tasuké', kind: 'gear', slot: 'pieds', text: 'Pointe renforcée, talon qui freine. Dessous, en têtes de clous, ton initiale. Il n’a pas demandé ton nom, il a regardé ton sac.', stats: { vie: 10, garde: 2 }, price: 40 },
}

export const foes = {}
