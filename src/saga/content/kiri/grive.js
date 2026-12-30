// La place à gauche : Tsugumi remonte aux cimes. Il faut avoir fait taire les deux cloches.
import { porter } from './oubli.js'
const joie = { mood: 'joie' }, peine = { mood: 'peine' }, doute = { mood: 'doute' }, peur = { mood: 'peur' }, ruse = { mood: 'ruse' }, colere = { mood: 'colère' }
const pres = (mood) => ({ mood, shot: 'close' }), loin = (mood) => ({ mood, shot: 'wide' })
const cimes = (ward, ahead, side, name, more) => ({ site: 'kumo', ward, ahead, side, name, ...more })
const port = (ahead, side, name) => ({ site: 'kiri', ward: 'crane', ahead, side, name })
const avant = { is: ['kumo.choix', 'avant'] }, apres = { is: ['kumo.choix', 'apres'] }
const t = 'kiri.tsugumi'

export const talks = {
  'kiri.tsugumi.sac': { who: t, start: [{ if: { flag: 'kiri.grive.nuit' }, to: 'encore' }, 'a'], nodes: {
    a: {
      say: [
        [t, 'Il est bien, hein, ce sac ? Je l’ai fait lundi.', joie],
        ['hero', 'On est jeudi.'],
        [t, 'Nous sommes très organisées. Je. Je suis très organisée.', doute],
        ['hero', 'Les cimes sont à deux jours.'],
        [t, 'Un jour et demi par vent d’ouest. J’ai regardé. J’ai aussi regardé combien de temps il faut pour ne pas y aller. C’est plus court.', ruse],
      ],
      pick: [
        { text: 'Tous les matins, elle sort deux bols.', to: 'bols', do: { set: ['kiri.grive', 'bols'] } },
        { text: 'Qu’est-ce qui te retient ?', to: 'retient', do: { set: ['kiri.grive', 'polie'] } },
        { text: 'Je peux monter sans toi, et lui raconter le sac.', to: 'menace', do: { set: ['kiri.grive', 'sac'] } },
      ],
    },
    bols: {
      say: [
        [t, 'Tous les matins ?', peine],
        ['hero', 'Et elle accuse le placard.'],
        [t, 'Elle a toujours accusé le placard ! Je cassais tout, et elle disait à notre mère : « C’est le placard. »', joie],
        [t, 'Et il l’a laissée dire. Pauvre placard.', peine],
      ],
      to: 'fin',
    },
    retient: {
      say: [
        [t, 'Je l’ai battue, tu sais. En finale. La seule fois de ma vie.', joie],
        [t, 'Le lendemain, je suis entrée dans notre cuisine, et elle m’a demandé, très gentiment, si je cherchais quelqu’un.', pres('peine')],
        [t, 'Alors, si je frappe, laquelle va ouvrir ? Celle que j’ai battue, ou celle qui était si gentille ?', peur],
      ],
      to: 'fin',
    },
    menace: {
      say: [
        [t, 'Tu ferais ça ?', doute],
        ['hero', 'Avec les gestes.'],
        [t, 'C’est ignoble.', colere],
        [t, 'C’est exactement ce qu’elle ferait. Vous avez dû bien vous entendre.', joie],
      ],
      to: 'fin',
    },
    encore: { say: [[t, 'Il est toujours bien, ce sac. Il a pris la rosée. Vas-y, insiste, je suis presque mûre.', ruse]], to: 'fin' },
    fin: {
      say: [
        [t, 'J’ai laissé trois choses à bord. Et on ne quitte pas un navire comme une auberge : il faut que Compas le dise.'],
        [t, 'Et dans l’escalier, il me faudrait quelqu’un devant. De large.', doute],
        ['hero', 'Pour ouvrir la marche ?'],
        [t, 'Pour me cacher derrière.', peur],
      ],
      pick: [
        { text: 'Je passe devant. Je me ferai le plus large possible.', to: 'oui' },
        { text: 'Dors encore une nuit dessus.', to: 'non' },
      ],
    },
    oui: { say: [[t, 'Alors je pars avant toi. Comme ça, je ne pourrai pas dire que je t’attends. Retrouve-moi là-haut !', joie]], do: { start: 'kiri.grive' } },
    non: { say: [[t, 'Une nuit. Voilà. C’est ce que je me dis depuis lundi. Repasse, et sois plus désagréable.', peine]], do: { set: 'kiri.grive.nuit' } },
  } },

  'kiri.compas.conge': { who: 'kiri.compas', start: 'a', nodes: {
    a: {
      say: [
        ['kiri.compas', 'Elle a grimpé à tous mes mâts sans jamais demander la permission, et pour descendre, elle m’envoie quelqu’un.', colere],
        ['hero', 'Elle a peur que vous disiez non.'],
        ['kiri.compas', 'Et moi, que je dise oui. Ça fait deux poltronnes pour un seul bateau.', ruse],
        ['kiri.compas', 'Quand on l’a sortie de l’eau, elle avait les paumes ouvertes jusqu’à l’os, et elle riait. J’ai pensé : celle-là, elle ne passera pas la semaine.', peine],
        ['kiri.compas', 'Elle a grimpé au mât le mardi.', joie],
      ],
      pick: [
        { text: 'Elle reviendra vous voir.', to: 'revenir' },
        { text: 'Vous voulez que je lui dise quelque chose ?', to: 'dire' },
      ],
    },
    revenir: { say: [['kiri.compas', 'Ne promets pas à la place des gens. C’est comme ça qu’on casse des ancres.', doute]], to: 'fin' },
    dire: { say: [['kiri.compas', 'Que la vergue de droite grince depuis qu’elle a fait son sac. Que ce n’est pas ma faute. Que ça m’empêche de dormir.', peine], ['hero', 'C’est la vergue qui vous manque ?'], ['kiri.compas', 'C’est ça. La vergue.', pres('peine')]], to: 'fin' },
    fin: {
      say: [
        ['kiri.compas', 'Donne-lui mon ciré. Je dis bien : le mien. Il faudra donc qu’elle me le rende.'],
        ['kiri.compas', 'Oui, c’est exprès. File, morue, avant que je compte tes brasses.', joie],
      ],
      do: { give: 'kiri-cire' },
    },
  } },

  'kiri.tsugumi.marche': { who: t, start: 'a', nodes: {
    a: {
      say: [
        ['hero', 'Tu avais de l’avance.'],
        [t, 'Deux jours !', joie],
        ['hero', 'Et tu campes sur la dernière marche.'],
        [t, 'Elle est très bien, cette marche. Je salue. Je suis connue, maintenant. Il y a un petit qui compte à côté de moi.', ruse],
        [t, 'Une dame m’a donné une pomme. Elle m’a dit : « Vous cherchez quelqu’un ? » J’ai failli la lui lancer.', peine],
      ],
      pick: [
        { text: '[Lui poser le ciré de Compas sur les épaules]', to: 'cire' },
        { text: 'Compas exige que tu lui rendes son ciré.', to: 'rendre' },
      ],
    },
    cire: { say: [[t, 'Il sent le hareng et la mauvaise foi.', joie], [t, 'Il sent chez moi.', pres('peine')]], to: 'fin', do: { take: 'kiri-cire' } },
    rendre: { say: [[t, 'Elle a dit « rendre » ? Avec ce mot-là ?', doute], ['hero', 'Elle a dit que c’était exprès.'], [t, 'La vieille morue.', joie]], to: 'fin', do: { take: 'kiri-cire' } },
    fin: {
      say: [
        [t, 'Siffle, toi. Trois notes, la dernière monte. Moi, je n’ai plus de souffle, c’est l’altitude.'],
        ['hero', 'Tu grimpes à des mâts.'],
        [t, 'Siffle ! Si elle répond, j’y vais. Si elle ne répond pas, on dira que c’était une mouette.', peur],
      ],
    },
  } },
  'kiri.tsubame.retour': { who: 'tsubame', start: 'a', nodes: {
    a: {
      say: [
        ['tsubame', 'C’est fermé. On balaie.', pres('calme')],
        [t, 'Tu balaies mal.', pres('peur')],
        ['tsubame', 'Le coin gauche, c’est exprès.', peur],
        [t, 'C’est toujours mon coin, alors.', peine],
        ['tsubame', 'Tu as dix ans de poussière en retard.', peine],
        [t, 'J’étais en mer.'],
        ['tsubame', 'Je ne savais pas que tu.'],
        ['hero', 'Que tu quoi ?'],
        ['tsubame', 'C’est la phrase entière. Elle s’est toujours arrêtée là.', pres('peine')],
        [t, 'Je suis entrée dans la cuisine, Tsubame. Tu m’as demandé si je cherchais quelqu’un. Tu m’as tenu la porte !', colere],
        ['tsubame', 'J’ai fait ça ?', peur],
        [t, 'Tu m’as donné une pomme.', pres('peine')],
        ['tsubame', 'Le soir où on m’a dit que j’avais une sœur, j’ai cherché ton visage jusqu’au matin. Je n’ai trouvé qu’une pomme. Je ne comprenais pas ce qu’elle faisait là.', { if: avant, mood: 'peine', shot: 'close' }],
        ['tsubame', 'J’ai gagné deux cents fois à côté d’un trou. Et je saluais la foule. Des deux mains.', { if: apres, mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: '[Reculer vers la sortie, sans bruit]', to: 'sortir' },
        { text: 'Dans sa boîte, il y a un dé pipé.', to: 'de' },
        { text: 'Quelqu’un a faim ?', to: 'faim' },
      ],
    },
    sortir: {
      say: [
        ['tsubame', 'Non.'],
        [t, 'Non !'],
        [t, 'Si tu pars, on va être obligées de se regarder.', peur],
        ['tsubame', 'Reste. Tu fais le mur.', doute],
      ],
      to: 'suite',
    },
    de: {
      say: [
        [t, 'Je t’avais confié cette boîte, sale mouchard de courrier !', colere],
        ['tsubame', 'Tu trichais.', doute],
        [t, 'Tu ne le savais pas ?', ruse],
        ['tsubame', 'Je viens de l’apprendre. Huit cents ryôs. Plus les intérêts.', joie],
      ],
      to: 'suite',
    },
    faim: {
      say: [
        ['tsubame', 'J’ai deux bols.', peine],
        [t, 'Je sais. Arrête. On me l’a dit, et j’ai pleuré sur tout un hareng.', peine],
        ['tsubame', 'Ils sont ébréchés.'],
        [t, 'C’est le placard.', joie],
      ],
      to: 'suite',
    },
    suite: {
      say: [
        [t, 'La dernière fois, je t’avais battue.'],
        ['tsubame', 'Oui.'],
        [t, 'Je n’ai pas eu de lendemain. J’avais préparé des phrases. J’allais être insupportable pendant au moins un mois.', peine],
        ['tsubame', 'Alors on la refait. En garde.', ruse],
        [t, 'Maintenant ? Mais j’arrive ! J’ai marché deux jours !', colere],
        ['tsubame', 'Tu es sur la dernière marche depuis mardi. Kinji t’a vue. Riku t’a vue. Une chèvre t’a vue.'],
        [t, 'Tu savais ?', doute],
        ['tsubame', 'Je suis allée jusqu’au tournant de l’escalier. Trois soirs de suite. Je t’entendais siffler en dormant.', peine],
        ['tsubame', 'Deux cent treize victoires, et je n’ai pas su descendre trente marches.', pres('peine')],
        [t, 'On est vraiment deux andouilles.', joie],
        ['tsubame', 'On.', joie],
        ['tsubame', 'Toi, le mur. Mets-toi en face.'],
      ],
      pick: [
        { text: 'Contre laquelle ?', to: 'laquelle' },
        { text: '[Regarder la porte avec regret]', to: 'porte' },
      ],
    },
    laquelle: { say: [[t, 'Laquelle ! On m’a parlé au pluriel !', joie], ['tsubame', 'Il n’y a pas de « laquelle ». Elle prend la gauche.', joie]] },
    porte: { say: [['tsubame', 'Elle est fermée. Je viens de le dire. Personne ne m’écoute, quand je balaie.', doute], [t, 'Laisse. À gauche, c’est à moi. Oh, que ça m’a manqué, de dire ça.', joie]] },
  } },

  'kiri.soeurs.moitie': { who: 'tsubame', start: 'a', nodes: {
    a: {
      say: [
        [t, 'Tu as mis ton coude dans mon oreille !', colere],
        ['tsubame', 'La dernière fois, tu étais plus petite. Je vise de mémoire.'],
        [t, 'On change au troisième ?', joie],
        ['tsubame', 'On change au troisième.', joie],
      ],
    },
  } },
  'kiri.soeurs.battues': { who: 'tsubame', start: 'a', nodes: {
    a: {
      say: [
        [t, 'On a perdu !', joie],
        ['tsubame', 'Oui.', joie],
        [t, 'À deux !', joie],
        ['tsubame', 'C’est bien plus agréable.', pres('joie')],
      ],
    },
  } },
  'kiri.soeurs.gagnent': { who: 'tsubame', start: 'a', nodes: {
    a: {
      say: [
        ['tsubame', 'Relève-toi. Tu avais une ouverture à gauche, au troisième échange.', ruse],
        [t, 'Il n’y a plus d’ouverture à gauche !', joie],
        ['tsubame', 'Je voulais l’entendre dire.', joie],
      ],
    },
  } },

  'kiri.yasuke.peigne': { who: 'kumo.yasuke', start: 'a', nodes: {
    a: {
      say: [
        [t, 'Bonjour. Vous êtes le mari de Hama.', peur],
        ['kumo.yasuke', 'Tu es la petite qui est descendue.'],
        [t, 'Oui.'],
        ['kumo.yasuke', 'Deux jours. Avec une corde trop courte.', peine],
        [t, 'J’ai rapporté les anneaux. Pas le reste. Il y avait des choses, dans leurs poches.', peine],
        [t, 'Je ne l’avais pas encore dit. Et le lendemain, il n’y avait plus personne à qui le dire. Alors j’ai gardé.', peine],
        ['kumo.yasuke', 'Montre.'],
        [t, 'Pour elle, c’était ça. Une moitié de peigne. Je suis désolée, je n’ai pas trouvé l’autre. J’ai cherché. J’y suis redescendue.', peine],
        ['kumo.yasuke', 'L’autre moitié est dans ma poche.', pres('peine')],
        ['kumo.yasuke', 'Je me coiffe avec. Tous les matins. Je me disais : il est cassé, il faudrait le changer.', peine],
      ],
      pick: [
        { text: '[Poser les deux moitiés bord à bord]', to: 'bord', do: { set: ['kiri.grive.peigne', 'bord'] } },
        { text: '[Regarder ailleurs, longtemps]', to: 'ailleurs', do: { set: ['kiri.grive.peigne', 'ailleurs'] } },
      ],
    },
    bord: { say: [['kumo.yasuke', 'Non. Ne le recolle pas.'], ['kumo.yasuke', 'Elle l’avait cassé exprès. Le matin, on se le disputait. Chacun sa moitié. Ça l’amusait beaucoup.', joie]], to: 'fin' },
    ailleurs: { say: [['kumo.yasuke', 'Tu peux te retourner. J’ai fini.', peine], ['kumo.yasuke', 'Elle l’avait cassé exprès, tu sais. On se le disputait, le matin. Elle avait dit : « Comme ça, on sera coiffés de travers tous les deux. »', joie]], to: 'fin' },
    fin: {
      say: [
        ['kumo.yasuke', 'Donne ta main, la petite. La gauche.'],
        [t, 'C’est le nœud de ma famille.', doute],
        ['kumo.yasuke', 'Je l’ai fait trente fois à l’envers sans comprendre. Celui-là est dans le bon sens. Tire.', peine],
        [t, 'Il tient.', peine],
        [t, 'Il me reste trente poches. Tu viens, courrier ? Tu sais frapper aux portes, toi. C’est ton métier.', peur],
      ],
    },
  } },

  'kiri.tsubame.bols': { who: 'tsubame', start: 'a', nodes: {
    a: {
      say: [
        ['tsubame', 'Assieds-toi. J’ai mis trois bols.'],
        ['hero', 'Exprès ?'],
        ['tsubame', 'Exprès.', pres('joie')],
        [t, 'Elle a fait la soupe. Méfie-toi. Elle dit « on laisse reposer », et elle oublie.', ruse],
        ['tsubame', 'Je n’oublie pas. Je n’oublie plus.', doute],
        [t, 'Tu as salé deux fois.'],
        ['tsubame', 'C’est le placard.', joie],
        [t, 'Tu m’avais promis de lui raconter, pour le sac. Tu as fait les gestes ?', { if: { is: ['kiri.grive', 'sac'] }, mood: 'joie' }],
        [t, 'Ce matin, elle m’a encore demandé si je cherchais quelqu’un. J’ai lâché ma tasse. Elle riait tellement qu’elle a dû s’asseoir.', { if: { is: ['kiri.grive', 'polie'] }, mood: 'joie' }],
        [t, 'Ce matin, il y en avait deux. Pleins. J’ai regardé le mien refroidir. Je n’osais pas l’abîmer.', { if: { is: ['kiri.grive', 'bols'] }, mood: 'peine' }],
      ],
      pick: [
        { text: 'Vous dormez où, toutes les deux ?', to: 'dormir' },
        { text: 'Et maintenant, qui est la championne ?', to: 'qui' },
      ],
    },
    dormir: { say: [['tsubame', 'Elle a repris le côté du mur. Il n’était pas défait.', peine], [t, 'Il y avait ma forme dans le matelas. J’ai grossi des épaules, elle ne me va plus.', joie]], to: 'fin' },
    qui: { say: [[t, 'Moi.', joie], ['tsubame', 'Moi.'], [t, 'Kiku a tranché. Première, et deuxième. Elle a refusé d’écrire laquelle.', joie], ['tsubame', 'Il y a une file devant le Tableau. Les gens parient. Nous aussi.', ruse]], to: 'fin' },
    fin: {
      say: [
        ['tsubame', 'Okinu a fait une paire à ta taille. La gauche et la droite. Elle dit que ça s’appelle une paire, et elle pleure.'],
        [t, 'Elle dit aussi que tu serres les poings en dormant. Moi, je n’ai rien dit. Mange.', joie],
      ],
    },
  } },
}

export const quests = {
  'kiri.grive': {
    kind: 'side', title: 'La place à gauche', hook: 'Un sac bouclé attend sur le quai neuf depuis trois jours. Sa propriétaire aussi.', rank: 'B',
    if: { all: [{ done: 'kumo.cloche' }, { done: 'kiri.debarquer' }, { not: porter }] }, from: { who: t, talk: 'kiri.tsugumi.sac' },
    steps: [
      {
        kind: 'find', goal: 'Rassemble les trois choses que Tsugumi a laissées à bord.',
        spots: [
          { at: port(-10, 0, 'Pied du grand mât'), name: 'Grand mât', note: 'À gauche, le bois est poli à hauteur d’épaule. À droite, il est neuf. On s’est entraîné là contre quelqu’un qui n’était pas là pour parer.' },
          { at: port(12, -6, 'Couchette du haut'), name: 'Dessous de couchette', note: 'Trente et un prénoms au couteau, dans la planche. Le quatrième est plus profond que les autres. C’est là que le tonnerre l’avait coupée.' },
          { at: port(13, 6, 'Coffre de la gauchère'), name: 'Boîte à clous', note: 'Pas un clou. Un dé pipé, une dent en or, un noyau de pêche, une moitié de peigne. Le contenu de trente et une poches, trié par propriétaire.' },
        ],
      },
      { kind: 'talk', who: 'kiri.compas', talk: 'kiri.compas.conge', goal: 'Demande à Compas le congé de Tsugumi.' },
      { kind: 'go', at: cimes('sky', 12, -6, 'Dernière marche', { r: 5 }), goal: 'Rejoins Tsugumi aux cimes. Elle a pris de l’avance.' },
      { kind: 'talk', who: t, talk: 'kiri.tsugumi.marche', at: cimes('sky', 12, -6, 'Dernière marche'), goal: 'Tsugumi s’est arrêtée sur la dernière marche. Va voir pourquoi.' },
      { kind: 'trial', game: 'music', at: cimes('sky', -9, 0, 'Bord du belvédère', { r: 5 }), goal: 'Siffle le rappel de la cordée vers l’arène, et attends.' },
      {
        kind: 'walk', who: t, at: cimes('sky', -8, 1.5, 'Bord du belvédère'), to: cimes('arena', -9, 0, 'Entrée de la piste', { r: 5 }), goal: 'Quelqu’un a répondu. Marche devant Tsugumi jusqu’à l’arène.',
        lines: [
          [t, 'Elle a répondu faux.', peur],
          ['hero', 'La dernière montait.'],
          [t, 'Elle a toujours sifflé comme une bouilloire. C’est elle. C’est elle !', joie],
          [t, 'Marche moins vite. Non, plus vite. Qu’est-ce qu’on fait de ses mains, d’habitude, quand on marche ?', peur],
          [t, 'Il y a une boulangerie, là ? Il n’y avait pas de boulangerie. Si je commence à pleurer pour une boulangerie, pousse-moi.', peine],
        ],
      },
      { kind: 'talk', who: 'tsubame', talk: 'kiri.tsubame.retour', goal: 'Tsubame balaie la piste sans lever les yeux. Ne dis rien.' },
      { kind: 'fight', foe: 'kiri.soeurs', with: ['kiri.tsubame-piste'], at: cimes('arena', 0, 0, 'Centre de la piste', { r: 5 }), goal: 'Affronte les deux sœurs. Il n’y a plus de côté ouvert.' },
      { kind: 'talk', who: 'kumo.yasuke', talk: 'kiri.yasuke.peigne', goal: 'Accompagne Tsugumi chez Yasuke, avec la boîte.' },
      {
        kind: 'find', goal: 'Frappe aux portes avec Tsugumi et rends ce qu’il y avait dans les poches.',
        spots: [
          { at: cimes('sky', -13, 4, 'Porte de Riku'), name: 'La dent en or', note: 'Riku l’a tenue contre la sienne pour comparer. Il a dit : « Il souriait du même côté. » Il a demandé si ça repousse.' },
          { at: cimes('school', -12, 3, 'Fenêtre d’Asa'), name: 'Le noyau de pêche', note: 'Asa l’a pesé. Elle a noté le poids. Puis elle l’a planté dans un pot, et elle n’a écrit aucune date dessus.' },
          { at: cimes('arena', -13, -4, 'Casier de Tokuji'), name: 'Le mot plié en quatre', note: '« Penser à inscrire Tokuji. Il n’osera pas. » Tokuji l’a lu debout, puis assis, puis il est allé taper dans son sac très doucement.' },
        ],
      },
      { kind: 'wait', hour: 2, at: cimes('arena', -7, 0, 'Gradins vides', { r: 5 }), leave: true, goal: 'Laisse-leur quelques jours. Un soir, une fenêtre s’allume, puis deux.' },
      { kind: 'talk', who: 'tsubame', talk: 'kiri.tsubame.bols', goal: 'Quelques jours ont passé. Tsubame a sorti trois bols au bord de la piste.' },
    ],
    reward: [{ xp: 100 }, { money: 40 }, { give: 'kumo-paire' }, { bond: ['tsubame', 2] }, { bond: [t, 2] }],
  },
}

export const items = {
  'kiri-cire': { name: 'Ciré de Compas', kind: 'key', text: 'Un prêt, pas un cadeau. La différence est cousue à l’intérieur : « À rendre. »' },
  'kumo-paire': { name: 'Paire d’Okinu', kind: 'gear', slot: 'mains', stats: { garde: 4, vie: 12 }, text: 'Une gauche et une droite. Dans la doublure, deux nœuds identiques, dont un dans le miroir.' },
}
export const foes = {
  // Les deux ensemble (saga/COMBATS-GROUPES.md). Sans `boss: false`, Tsubame viendrait en gardienne, avec ses phases.
  'kiri.tsubame-piste': { name: 'Tsubame', school: 'master', level: 16, person: 'tsubame', boss: false, fury: 0.55, fate: 'Les deux sœurs s’assoient par terre en même temps, du même côté.' },
  'kiri.soeurs': { name: 'Tsugumi', school: 'voltige', level: 16, person: t, fury: 0.55, fate: 'Les deux sœurs s’assoient par terre en même temps, du même côté.', half: 'kiri.soeurs.moitie', win: 'kiri.soeurs.battues', lose: 'kiri.soeurs.gagnent' },
}
