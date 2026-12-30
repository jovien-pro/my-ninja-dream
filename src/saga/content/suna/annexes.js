// Huit rencontres de la ville de verre. Chacune a son ton, et un trou au milieu que personne ne nomme.
// Cinq d'entre elles reposent sur l'oubli. Quand la ville a retrouvé ses noms, elles s'offrent encore, autrement :
// `tard` dit que la quête a commencé après les noms, `eau` que les noms ont été dits, peu importe quand.
import { L } from './lieux.js'
import { porter } from './oubli.js'

const eau = { done: 'suna.eau' }
const sansEau = { not: eau }
// Après la fin « porter », plus personne ne connaît le héros : aucune annexe ne s'ouvre, et la scène d'oubli.js passe devant.
const offerte = (quete) => ({ all: [{ done: 'suna.' + quete }, { not: porter }] })
const tard = (quete) => ({ flag: 'suna.' + quete + '.tard' })
const tot = (quete) => ({ not: tard(quete) })
const medaille = (quete, n) => ({ is: ['epreuve.suna.' + quete, n] })

export const talks = {
  // 1. Une portion de trop : un service du soir, un voleur, une main gauche.
  'suna.piment.masae': { who: 'masae', start: [{ if: eau, to: 'tard' }, 'a'], nodes: {
    a: {
      say: [
        ['masae', 'Toi. Tu sais compter jusqu’à quarante ?'],
        ['hero', 'Jusqu’à quarante et un, les bons jours.'],
        ['masae', 'Ne plaisante pas avec ce chiffre.', { mood: 'colère' }],
        ['masae', 'Hier soir, quarante commandes. Quarante et un bols sur la planche. Le dernier, rouge comme une oreille tirée. Du piment. Chez moi.'],
        ['hero', 'Quelqu’un aime ça.'],
        ['masae', 'Personne. Tous les soirs, on me glisse une commande de trop et on ne vient pas la chercher. Je veux un nom. Après, je veux la louche, et cinq minutes.', { mood: 'colère' }],
      ],
      pick: [
        { text: 'Et le bol, il finit où ?', to: 'bol' },
        { text: 'Qui achète le piment ?', to: 'sac' },
        { text: 'Ce soir, j’ai du courrier.', to: 'non' },
      ],
    },
    bol: { say: [['masae', 'Derrière les ballots, dans Heikichi. Il pleure, et il rend le bol propre. J’ai cru que c’était lui. Mais un homme qui demande pardon à sa cuillère, ça ne vole pas.', { mood: 'doute' }]], to: 'offre' },
    sac: {
      say: [
        ['masae', 'Justement, je n’en sais rien ! Je n’en achète pas, et le sac se remplit. J’ai cru aux souris.', { mood: 'colère' }],
        ['hero', 'Des souris qui achètent du piment.'],
        ['masae', 'Pose une question intelligente, ou prends un torchon.', { mood: 'colère' }],
      ],
      to: 'offre',
    },
    offre: {
      say: [['masae', 'Ce soir, tu es en salle. Tu sers, tu comptes, et tu me dis qui a une tête à piment.']],
      pick: [
        { text: '[Nouer le tablier]', to: 'oui' },
        { text: 'Pas ce soir. Je renverse.', to: 'non' },
      ],
    },
    oui: { say: [['masae', 'À l’endroit, le tablier. Fouille où tu veux avant le coup de feu. Sauf dans la marmite. La marmite, c’est moi.', { mood: 'ruse' }]], do: { start: 'suna.piment' } },
    non: {
      say: [
        ['masae', 'Alors pousse-toi, tu fais de l’ombre à mes oignons. Je serai là demain. La quarante et unième aussi.', { if: sansEau }],
        ['masae', 'Alors pousse-toi, tu fais de l’ombre à mes oignons. Je serai là demain. La quarante et unième, je ne promets rien.', { mood: 'peine', if: eau }],
      ],
    },
    tard: {
      say: [
        ['masae', 'Toi. Tu sais compter jusqu’à quarante ?'],
        ['hero', 'Jusqu’à quarante et un, les bons jours.'],
        ['masae', 'C’est celui-là qu’il me faut.', { mood: 'doute' }],
        ['masae', 'Tous les soirs, je trouvais un bol de trop au bout de la planche. Rouge de piment. J’ai soupçonné le voisin, la nièce du voisin et un chat.'],
        ['hero', 'Votre main gauche.'],
        ['masae', 'Elle lui faisait son dîner, à mon Daikichi. Tous les soirs, dans mon dos. Et moi je criais sur les clients.', { mood: 'joie' }],
        ['masae', 'Seulement, depuis que je le sais, elle ne le fait plus. Quarante bols. Quarante tout rond.', { mood: 'peur', shot: 'close' }],
      ],
      pick: [
        { text: 'Alors faites-le exprès.', to: 'expres' },
        { text: 'Montrez-moi cette main.', to: 'gauche' },
        { text: 'Ce soir, j’ai du courrier.', to: 'non' },
      ],
    },
    expres: { say: [['masae', 'J’ai essayé. J’ai pesé, j’ai goûté, je me suis appliquée. C’était une soupe au piment. Ce n’était pas la sienne.', { mood: 'peine' }]], to: 'offre-tard' },
    gauche: { say: [['masae', 'Elle épluche, elle sale, elle a giflé un oignon ce matin. Elle fait tout. Sauf ça. Elle boude.', { mood: 'colère' }]], to: 'offre-tard' },
    'offre-tard': {
      say: [['masae', 'Ce soir, tu es en salle. Tu sers, tu comptes, et moi je pense à autre chose. Très fort.']],
      pick: [
        { text: '[Nouer le tablier]', to: 'oui-tard' },
        { text: 'Pas ce soir. Je renverse.', to: 'non' },
      ],
    },
    'oui-tard': { say: [['masae', 'À l’endroit, le tablier. Et si tu la vois partir vers le sac, pas un mot. Tu me la ferais fuir.', { mood: 'ruse' }]], do: { start: 'suna.piment', set: 'suna.piment.tard' } },
  } },
  'suna.piment.heikichi': { who: 'heikichi', start: [{ if: tard('piment'), to: 'tard' }, 'a'], nodes: {
    a: {
      say: [
        ['heikichi', 'Pardon. Je suis assis dans le passage.'],
        ['hero', 'C’est un mur.'],
        ['heikichi', 'Alors pardon au mur.', { mood: 'peur' }],
        ['hero', 'Ce bol, c’est vous qui le commandez ?'],
        ['heikichi', 'Oh non. Je n’oserais pas. Moi, je le finis. Sinon elle le jette, et après elle reste longtemps devant le seau.', { mood: 'peine' }],
        ['hero', 'Vous pleurez.'],
        ['heikichi', 'C’est le piment.'],
        ['hero', 'Vous n’avez pas encore goûté.'],
        ['heikichi', 'C’est celui d’hier.', { mood: 'peur', shot: 'close' }],
      ],
      pick: [
        { text: '[Goûter le bol]', to: 'gout' },
        { text: 'Vous savez qui le commande.', to: 'sait' },
      ],
    },
    gout: {
      say: [
        ['hero', 'Je ne sens plus mes dents.', { mood: 'épuisé' }],
        ['heikichi', 'Au bout de quelques années, on distingue l’oignon.', { mood: 'joie' }],
      ],
      to: 'fin',
    },
    sait: { say: [['heikichi', 'Je sais qui ce n’est pas. C’est presque tout le monde, pardon.', { mood: 'peur' }]], to: 'fin' },
    fin: {
      say: [
        ['heikichi', 'Il faut vraiment que vous trouviez ?', { mood: 'peur' }],
        ['hero', 'J’ai un tablier.'],
        ['heikichi', 'Regardez les clients, ce soir. Regardez bien les clients. Rien que les clients.', { mood: 'peur' }],
      ],
    },
    tard: {
      say: [
        ['heikichi', 'Pardon. Je suis assis dans le passage.'],
        ['hero', 'C’est un mur. Et vous n’avez pas de bol.'],
        ['heikichi', 'Il n’y en a plus. Je viens quand même. J’ai gardé la cuillère, des fois qu’elle s’y remette.', { mood: 'peine' }],
        ['hero', 'C’est vous qui le finissiez.'],
        ['heikichi', 'Tous les soirs. C’était le dîner de Daikichi, et on ne me l’avait pas dit. J’aurais mâché plus doucement.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: 'Il le mangeait comment, lui ?', to: 'comment' },
        { text: 'Vous vous rappelez le goût ?', to: 'langue' },
      ],
    },
    comment: { say: [['heikichi', 'D’un trait. Après, il soufflait dans la figure des gens. Genta tombait de sa chaise exprès. On n’avait qu’une chaise.', { mood: 'joie' }]], to: 'clients' },
    langue: { say: [['heikichi', 'Deux pincées. À trois, on ne distingue plus l’oignon. Dites-le-lui. Non. Ne lui dites pas que c’est moi. Si, mais avec pardon devant.', { mood: 'joie' }]], to: 'clients' },
    clients: {
      say: [
        ['heikichi', 'Ce qu’il ne faut pas, c’est la regarder, sa main. Un soir je l’ai regardée. Elle s’est arrêtée au-dessus du sac, comme quelqu’un qu’on surprend.', { mood: 'peur' }],
        ['hero', 'Je regarde quoi, alors ?'],
        ['heikichi', 'Les clients. Bien les clients. Rien que les clients.', { mood: 'peur' }],
      ],
    },
  } },
  'suna.piment.quarante': { who: 'masae', start: 'a', nodes: {
    a: {
      say: [
        ['masae', 'Quarante servis, zéro renvoyé, et le monsieur à la soupe sans eau en a repris. Ne souris pas. Compte.', { mood: 'joie', if: medaille('piment', 3) }],
        ['masae', 'On a servi un bol vide à une dame. Elle a laissé un pourboire. On n’en parlera pas.', { mood: 'épuisé', if: medaille('piment', 1) }],
        ['hero', 'Quarante commandes. J’ai compté deux fois.'],
        ['masae', 'Et quarante et un bols. Le voilà, au bout, tout rouge. Qui me l’a mis ?', { mood: 'colère', if: tot('piment') }],
        ['masae', 'Et quarante bols. Elle n’est pas venue.', { mood: 'épuisé', shot: 'close', if: tard('piment') }],
      ],
      pick: [
        { text: 'Servez-m’en un, pour voir.', to: 'voir', if: tot('piment') },
        { text: '[Regarder sa main gauche]', to: 'main', if: tot('piment') },
        { text: 'Il paraît que l’oignon augmente.', to: 'oignon', if: tard('piment') },
        { text: '[Regarder les clients. Rien que les clients]', to: 'clients' },
      ],
    },
    clients: {
      say: [
        ['hero', 'La dame du fond a laissé son pain.'],
        ['masae', 'Quelle dame ? Mon pain ? Montre. Il est très bien, ce pain. Qu’est-ce qu’elle lui reproche, à mon…', { mood: 'colère' }],
        ['hero', 'Ne vous retournez pas.'],
        ['masae', 'Quoi ?', { mood: 'peur', shot: 'wide' }],
      ],
      to: 'pousse',
    },
    oignon: {
      say: [
        ['masae', 'De quatre ryôs ! Et le marchand me l’annonce avec le sourire ! Et mon four tire à gauche, et ma voisine s’est remise à chanter, et…', { mood: 'colère' }],
        ['hero', 'Continuez.'],
        ['masae', 'Pourquoi est-ce que tu regardes le plafond ?', { mood: 'peur', shot: 'wide' }],
      ],
      to: 'pousse',
    },
    pousse: {
      if: tard('piment'), else: 'geste',
      say: [
        ['masae', 'Quarante et un.', { mood: 'peine', shot: 'close' }],
        ['masae', 'Deux pincées, un tour de poignet, au bout de la planche, côté mur. Elle le sait mieux que moi. Je n’ai qu’à ne pas m’en mêler.', { mood: 'joie' }],
        ['masae', 'Il n’avait plus de goût, avec leur poussière. Il fallait taper fort pour qu’il sente qu’il dînait. Je lui disais que c’était de la cuisine de maçon.', { mood: 'peine' }],
      ],
      pick: [
        { text: 'Quarante et un. Je signe où ?', to: 'temoin', do: { set: ['suna.piment.mot', 'temoin'] } },
        { text: '[Couvrir le bol avant qu’il refroidisse]', to: 'couvrir', do: { set: ['suna.piment.mot', 'couvrir'] } },
      ],
    },
    temoin: { say: [['masae', 'Là, sur la planche, au charbon. Que je ne vienne pas me raconter demain que j’ai rêvé.', { mood: 'joie' }]], to: 'fin' },
    voir: {
      say: [
        ['masae', 'À cette heure-ci ? Bouillon. Nouilles. Tu paies. Et arrête de me fixer.'],
        ['hero', 'Continuez. Parlez-moi d’autre chose.'],
        ['masae', 'L’oignon augmente, mon four tire à gauche, et ma voisine chante. Voilà. Mange.'],
        ['hero', 'Il est rouge.'],
        ['masae', 'Je n’ai pas mis de piment.', { mood: 'peur', shot: 'wide' }],
      ],
      to: 'geste',
    },
    main: {
      say: [
        ['masae', 'Quoi, ma main ? Elle travaille, ma main. Elle, au moins.', { mood: 'colère' }],
        ['hero', 'Elle est dans le sac de piment.'],
        ['masae', 'Non.', { mood: 'peur', shot: 'wide' }],
        ['masae', 'Qu’est-ce qu’elle fait là ?', { mood: 'peur' }],
      ],
      to: 'geste',
    },
    geste: {
      say: [
        ['masae', 'Deux pincées, un tour de poignet, et je pousse le bol au bout. Du côté du mur. Personne ne m’a montré ça.', { mood: 'doute', if: sansEau }],
        ['masae', 'À cette dose, c’est pour quelqu’un qui n’a plus de goût. Il faut taper fort pour qu’il sente qu’il dîne.', { mood: 'peine', if: sansEau }],
        ['masae', 'Deux pincées, un tour de poignet, et je pousse le bol au bout. Côté mur. C’est comme ça que je servais Daikichi.', { mood: 'peine', shot: 'close', if: eau }],
        ['masae', 'Tout le monde a retrouvé la mémoire d’un coup. Ma main, elle, ne l’avait pas perdue. Elle aurait pu me prévenir.', { mood: 'colère', if: eau }],
      ],
      pick: [
        { text: 'Donc j’ai votre voleur.', to: 'voleur', do: { set: ['suna.piment.mot', 'voleur'] } },
        { text: '[Couvrir le bol avant qu’il refroidisse]', to: 'couvrir', do: { set: ['suna.piment.mot', 'couvrir'] } },
      ],
    },
    voleur: { say: [['masae', 'J’avais promis la louche et cinq minutes. Je me les dois.', { mood: 'épuisé' }]], to: 'fin' },
    couvrir: {
      say: [
        ['masae', 'Avec l’assiette bleue. Elle fait juste la taille. Elle n’a jamais servi qu’à ça, et je l’apprends maintenant.', { mood: 'doute', if: sansEau }],
        ['masae', 'Avec l’assiette bleue. C’est lui qui l’a ébréchée. J’avais oublié que je lui en voulais.', { mood: 'joie', if: eau }],
      ],
      to: 'fin',
    },
    fin: {
      if: sansEau, else: 'cherche',
      say: [
        ['masae', 'Il me faut une chaise. On ne mange pas debout, chez moi. Derrière, sous les sacs, il doit y en avoir une.'],
        ['hero', 'Vous en êtes sûre ?'],
        ['masae', 'Pas du tout. Va voir.', { mood: 'peur' }],
      ],
    },
    cherche: {
      say: [
        ['masae', 'Sa chaise est derrière, sous les sacs. Je l’ai jetée là le premier hiver, je me cognais dedans. Va me la chercher. Moi, j’ai les mains sales.'],
        ['hero', 'Elles sont propres.'],
        ['masae', 'Va.', { mood: 'peine', shot: 'close' }],
      ],
    },
  } },
  'suna.piment.chaise': { who: 'masae', start: 'a', nodes: {
    a: {
      say: [
        ['masae', 'Au bout. Contre le mur. Non, pas si près, il allonge les jambes.'],
        ['hero', 'Comme ça ?', { if: sansEau }],
        ['masae', 'Recule encore. Voilà. Là, il passe.', { mood: 'doute', if: sansEau }],
        ['hero', 'Il était si grand que ça ?', { if: eau }],
        ['masae', 'Il était assis de travers. Ça tient plus de place que grand.', { mood: 'joie', if: eau }],
        ['heikichi', 'Pardon. Je venais pour le bol. Ah. C’est pris ?', { mood: 'peur' }],
        ['masae', 'C’est pris. Toi, tu t’assois ici, et tu manges une soupe normale.', { assis: { heikichi: 'chaise' } }],
        ['heikichi', 'Elle est bonne. Pardon.', { mood: 'peine' }],
        ['hero', 'Il n’y a pas de piment, dans celle-là.'],
        ['heikichi', 'Non.', { mood: 'peine', shot: 'close' }],
        ['masae', 'Toi, la police, assieds-toi aussi. Je nourris les témoins.', { assis: 'chaise', mood: 'ruse', if: { is: ['suna.piment.mot', 'voleur'] } }],
        ['masae', 'Toi qui as signé, assieds-toi aussi. Je nourris les témoins.', { assis: 'chaise', mood: 'ruse', if: { is: ['suna.piment.mot', 'temoin'] } }],
        ['masae', 'Et rends-moi l’assiette bleue. Elle reste avec lui.', { if: { is: ['suna.piment.mot', 'couvrir'] } }],
        ['heikichi', 'Et lui, on lui dit quoi ?', { mood: 'doute' }],
      ],
      to: 'froid',
    },
    froid: {
      if: sansEau, else: 'grimace',
      say: [['masae', 'Bon. Je ne sais pas qui tu es, mais tu manges froid.', { mood: 'peine', shot: 'close' }]],
      pick: [
        { text: '[Finir ta soupe sans rien dire]', do: { bond: ['masae', 1] } },
        { text: '[Pousser le sel vers la chaise]', to: 'sel' },
      ],
    },
    // Après les noms : la chaise reste vide, et c'est Masae qui mange le bol.
    grimace: {
      say: [
        ['masae', 'Daikichi. Tu manges froid.', { mood: 'peine', shot: 'close' }],
        ['masae', 'Il ne viendra pas. Et chez moi, on ne jette pas. Passe-moi cette cuillère.', { mood: 'peine' }],
        ['hero', 'Vous détestez le piment.'],
        ['masae', 'Je sais ce que je déteste.', { mood: 'colère' }],
        ['masae', 'Ah. Ah, le monstre.', { mood: 'épuisé', shot: 'wide' }],
        ['heikichi', 'C’est cette tête-là ! Il nous la faisait tous les matins, au chantier. On en lâchait nos seaux. Pardon.', { mood: 'joie' }],
        ['masae', 'Il m’imitait ? Devant toute l’équipe ?', { mood: 'colère' }],
        ['heikichi', 'Avec la louche.', { mood: 'joie' }],
        ['masae', 'Donne-moi de l’eau. Et reste assis en face, toi. Je vais la refaire.', { mood: 'joie', shot: 'close' }],
      ],
      pick: [
        { text: '[Prendre une cuillère, toi aussi]', to: 'gouter' },
        { text: '[Pousser le sel vers la chaise]', to: 'sel' },
      ],
    },
    gouter: {
      say: [
        ['masae', 'Toi, tu la fais mal. Il faut plisser le nez.', { mood: 'joie' }],
        ['heikichi', 'Et taper du pied. Elle tape du pied. Pardon, madame Masae, mais vous tapez du pied.', { mood: 'joie' }],
      ],
      do: { bond: ['masae', 1] },
    },
    sel: {
      say: [
        ['masae', 'Il ne sale jamais. Ne me demande pas comment je le sais.', { mood: 'joie', if: sansEau }],
        ['masae', 'Il ne sale jamais. Quatorze ans, je le lui ai passé quand même.', { mood: 'joie', if: eau }],
      ],
      do: { bond: ['masae', 1] },
    },
  } },

  // 2. Directrice : une affaire de cœur, un huissier, un bail.
  'suna.chamelle.zenkichi': { who: 'zenkichi', start: [{ if: eau, to: 'tard' }, 'a'], nodes: {
    tard: {
      say: [
        ['zenkichi', 'Parle plus bas. Elle n’a rien avalé depuis la stèle. À part les fleurs.', { mood: 'peine' }],
        ['zenkichi', 'Ah. On lui a dit, là-bas, qu’il ne reviendrait pas. Elle a écouté jusqu’au bout. Et ce matin, elle est repartie devant la même porte.'],
        ['hero', 'Elle l’attend encore ?'],
        ['zenkichi', 'Non. Je crois qu’elle veut rentrer chez elle. Seulement, chez elle, il y a un monsieur. Il nous fait un procès.', { mood: 'doute' }],
      ],
      pick: [
        { text: 'Et vous, ça vous fait quoi ?', to: 'chez' },
        { text: 'Vous l’avez vu, ce monsieur ?', to: 'monsieur' },
      ],
    },
    chez: { say: [['zenkichi', 'Ah. Tout ce temps, j’ai cru que c’était moi, chez elle.', { mood: 'peine', shot: 'close' }]], to: 'offre' },
    monsieur: { say: [['zenkichi', 'J’y suis allé. J’ai fait trois fois le tour du puits, et je suis rentré. Il paraît qu’il est ponctuel.', { mood: 'peur' }]], to: 'offre' },
    a: {
      say: [
        ['zenkichi', 'Parle plus bas. Elle a mal dormi, et c’est elle qui signe les départs.'],
        ['hero', 'Qui ?'],
        ['zenkichi', 'Directrice. On ne dit pas « la chamelle ». On dit bonjour, et on attend.'],
        ['zenkichi', 'Laisse-moi soupirer d’abord. Voilà. Tous les matins, elle quitte le camp. Elle se plante devant une porte du souk, toujours la même, et elle attend.', { mood: 'peine' }],
        ['zenkichi', 'Et depuis hier, la porte nous fait un procès.', { mood: 'épuisé' }],
      ],
      pick: [
        { text: 'Vous croyez qu’elle voit quelqu’un ?', to: 'autre' },
        { text: 'Suivez-la vous-même.', to: 'suivre' },
      ],
    },
    autre: { say: [['zenkichi', 'J’ai repassé toutes nos étapes dans ma tête. J’ai cherché le jour où j’avais serré la sangle trop fort.', { mood: 'peine' }]], to: 'offre' },
    suivre: { say: [['zenkichi', 'Si je la suis, elle saura que je doute. On ne suit pas une dame. On la fait suivre.', { mood: 'peur' }]], to: 'offre' },
    offre: {
      say: [
        ['zenkichi', 'Tiens. C’est l’heure. Regarde-la partir. Même pas un coup d’œil.', { if: { hour: 0 }, mood: 'peine' }],
        ['zenkichi', 'Elle part au matin, toujours à la même heure. Elle ne se retourne jamais. Même pas un coup d’œil.', { if: { not: { hour: 0 } }, mood: 'peine' }],
      ],
      pick: [
        { text: '[Lui emboîter le pas]', to: 'oui' },
        { text: 'C’est entre elle et vous.', to: 'non' },
      ],
    },
    oui: { say: [['zenkichi', 'De la discrétion. Et si elle te crache dessus, dis merci. C’est une promotion.']], do: { start: 'suna.chamelle' } },
    non: { say: [['zenkichi', 'Je comprends. Moi aussi, j’aurais peur de savoir.', { mood: 'peine' }]] },
  } },
  'suna.chamelle.gonza': { who: 'gonza', start: 'a', nodes: {
    a: {
      say: [
        ['gonza', 'Vous. L’attestation est au mur. Je l’ai accrochée au niveau à bulle.', { if: { is: ['suna.attestation', 'signee'] } }],
        ['gonza', 'Vous. Enfin, le courant d’air. Fermez derrière vous.', { mood: 'colère', if: { is: ['suna.attestation', 'courant'] } }],
        ['gonza', 'Il est sept heures douze, je suis en pause, et vous examinez mon domicile. Je vous préviens que je vais poser une question.'],
        ['gonza', 'Vous représentez l’animal ?', { mood: 'colère' }],
      ],
      pick: [
        { text: 'Oui. Elle nie tout.', to: 'nie' },
        { text: 'Je suis au courrier. Je l’ai suivie.', to: 'courrier' },
      ],
    },
    nie: { say: [['gonza', 'Elle nie. Sur mon paillasson. Avec cet œil.', { mood: 'colère' }]], to: 'griefs' },
    courrier: { say: [['gonza', 'Alors vous savez lire. Grief numéro deux : elle connaît mon heure de lever. Je ne l’ai affichée nulle part.', { mood: 'peur' }]], to: 'griefs' },
    griefs: {
      say: [
        ['gonza', 'Trois mille six cents réveils que j’habite ici. J’ouvre, elle est là, et elle regarde derrière moi. Comme si je bouchais la vue.', { mood: 'doute' }],
        ['hero', 'Vous lui parlez ?'],
        ['gonza', 'Je lui donne l’heure. Par correction.'],
        ['gonza', 'Un matin, elle a eu quatre minutes de retard. Je suis sorti en chaussettes.', { mood: 'peur', shot: 'close' }],
        ['hero', 'Et vous voulez la faire saisir.'],
        ['gonza', 'Maître Tadao est déjà payé. Ne lui adressez pas la parole, il facture au mot. Je vous annonce qu’il saisira par la gauche.', { mood: 'épuisé' }],
      ],
    },
  } },
  'suna.chamelle.table': { who: 'gonza', start: 'a', nodes: {
    a: {
      say: [
        ['gonza', 'Monsieur. Votre chamelle trouble mon domicile.', { mood: 'colère' }],
        ['zenkichi', 'Monsieur. C’est votre domicile qui trouble ma chamelle.', { mood: 'colère' }],
        ['hero', 'Ouvrez la porte et poussez-vous.'],
        ['gonza', 'Elle ne passera jamais. Le linteau est trop bas, il y a la table, et… Elle a baissé la tête. Avant.', { mood: 'peur' }],
        ['zenkichi', 'Elle a contourné la table. Sans regarder.', { mood: 'doute', shot: 'wide' }],
        ['gonza', 'Moi, je me cogne dedans tous les soirs.', { mood: 'peine' }],
        ['zenkichi', 'Elle s’est couchée. Au camp, elle dort debout. J’ai toujours cru que c’était de l’autorité.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: 'Votre baignoire, c’est une mangeoire.', to: 'baignoire', do: { set: ['suna.chamelle.mot', 'baignoire'] } },
        { text: 'Elle était là avant vous.', to: 'bail', do: { set: ['suna.chamelle.mot', 'bail'] } },
      ],
    },
    baignoire: {
      say: [
        ['gonza', 'Je m’y lave. Tous les matins, pendant l’œuf.', { mood: 'peur' }],
        ['zenkichi', 'Ça explique l’œil.', { mood: 'ruse' }],
      ],
      to: 'fin',
    },
    bail: { say: [['gonza', 'J’ai toujours mon bail sur moi. « Loué en l’état, avec son occupante. » J’ai cru que c’était une araignée. Je l’ai cherchée des mois.', { mood: 'peur' }]], to: 'fin' },
    fin: {
      say: [
        ['zenkichi', 'Et avant vous, elle était chez qui ?', { if: sansEau }],
        ['zenkichi', 'Et lui, il est sur le bail ?', { mood: 'doute', if: eau }],
        ['gonza', 'La ligne est blanche.', { mood: 'doute', shot: 'close', if: sansEau }],
        ['gonza', 'La ligne était blanche. J’ai regardé ce matin. Risuke. Il avait un numéro de vestiaire à côté du mien.', { mood: 'peine', shot: 'close', if: eau }],
        ['zenkichi', 'Il l’appelait comment, lui ? Moi, j’ai mis « Directrice » parce que je n’ai pas osé lui demander son nom.', { mood: 'peine', if: eau }],
        ['zenkichi', 'Bon. Je soupire, et je vous le dis. Elle dort ici. Je la reprends à cinq heures, pour la caravane.', { mood: 'peine' }],
        ['gonza', 'Cinq heures cinquante. Elle déjeune.', { mood: 'colère' }],
        ['zenkichi', 'Cinq heures trente.'],
        ['gonza', 'Cinq heures trente. Maître Tadao refera l’acte. Il barrera « l’animal ». Il mettra « la propriétaire ».', { mood: 'joie' }],
      ],
      do: { set: 'suna.gonza.chamelle' },
    },
  } },

  // 3. Vingt-quatre lits : un pari de médecin, une foulure vieille de dix ans.
  'suna.lit.sawa': { who: 'sawa', start: [{ if: eau, to: 'tard' }, 'a'], nodes: {
    a: {
      say: [
        ['sawa', 'Montre ton pied.'],
        ['hero', 'Je n’ai rien au pied.'],
        ['sawa', 'Lui non plus. Tous les mardis, dix heures, Heikichi m’apporte le gauche. Il est parfait. Il est même joli.', { mood: 'épuisé' }],
        ['sawa', 'L’infirmier dit qu’il a mal. Moi, je dis qu’il simule. On a parié.', { mood: 'ruse' }],
      ],
      pick: [
        { text: 'Vous pariez sur vos patients ?', to: 'patients' },
        { text: 'Et d’habitude, qui gagne ?', to: 'gagne' },
      ],
    },
    patients: { say: [['sawa', 'Seulement sur ceux qui vont bien. Les autres, je n’ai pas le temps.', { mood: 'ruse' }]], to: 'offre' },
    gagne: { say: [['sawa', 'L’infirmier. Je recouds très bien et je devine très mal.', { mood: 'épuisé' }]], to: 'offre' },
    tard: {
      say: [
        ['sawa', 'Montre ton pied.'],
        ['hero', 'Je n’ai rien au pied.'],
        ['sawa', 'Lui non plus. Heikichi. Cinq cents mardis, le gauche, dix heures. On lui a rendu ses vingt-trois, et il est rentré droit comme un manche à balai.', { mood: 'doute' }],
        ['hero', 'C’est une bonne nouvelle.'],
        ['sawa', 'J’ai parié que oui. L’infirmier dit qu’un homme guéri, ça dort la nuit, et que celui-là se promène avec une lanterne.', { mood: 'ruse' }],
      ],
      pick: [
        { text: 'Vous pariez sur vos patients ?', to: 'patients' },
        { text: 'Et d’habitude, qui gagne ?', to: 'gagne' },
      ],
    },
    'offre-tard': {
      say: [
        ['sawa', 'L’enjeu, c’est une nuit de garde, où le gagnant décide. Il est sur mon banc. Il n’a plus rien, et il est venu quand même. À l’heure.'],
      ],
      pick: [
        { text: '[Aller t’asseoir à côté de lui]', to: 'oui-tard' },
        { text: 'Je ne suis pas les malades.', to: 'non' },
      ],
    },
    'oui-tard': { say: [['sawa', 'Dis que tu as mal au dos. Ça le détend, les gens qui ont mal au dos.', { mood: 'ruse' }]], do: { start: 'suna.lit', set: 'suna.lit.tard' } },
    offre: {
      if: sansEau, else: 'offre-tard',
      say: [
        ['sawa', 'L’enjeu, c’est une nuit de garde, où le gagnant décide. Alors regarde-le marcher. Il boite du gauche en arrivant, et du droit en repartant.'],
      ],
      pick: [
        { text: '[Aller t’asseoir à côté de lui]', to: 'oui' },
        { text: 'Je ne suis pas les malades.', to: 'non' },
      ],
    },
    oui: { say: [['sawa', 'Dis que tu as mal quelque part. À ton âge, on a forcément mal quelque part.', { mood: 'ruse' }]], do: { start: 'suna.lit' } },
    non: { say: [['sawa', 'Tu as raison, c’est indigne. Repasse mardi, je le serai encore.']] },
  } },
  'suna.lit.banc': { who: 'heikichi', start: [{ if: tard('lit'), to: 'tard' }, 'a'], nodes: {
    a: {
      say: [
        ['heikichi', 'Asseyez-vous. Passez devant, même. Moi, ce n’est rien.', { assis: 'chaise' }],
        ['hero', 'Si ce n’est rien, pourquoi vous attendez ?'],
        ['heikichi', 'C’est mardi.'],
        ['heikichi', 'La soupe est très bonne, depuis l’autre soir. Je pleure moins. Enfin, moins tôt.', { mood: 'joie', if: { done: 'suna.piment' } }],
        ['hero', 'Vous avez tout le banc, et vous vous tenez au bord.'],
        ['heikichi', 'C’est pour laisser de la place aux autres.'],
        ['hero', 'Quels autres ?'],
        ['heikichi', 'Je ne sais pas. J’ai toujours l’impression qu’ils vont arriver tous ensemble.', { mood: 'doute', shot: 'close' }],
      ],
      pick: [
        { text: 'Vous dormez où ?', to: 'chambre' },
        { text: 'Il fait mal quand, ce pied ?', to: 'pied' },
      ],
    },
    tard: {
      say: [
        ['heikichi', 'Asseyez-vous. Passez devant, même. Moi, je suis guéri. C’est officiel.', { assis: 'chaise' }],
        ['hero', 'Alors pourquoi vous attendez ?'],
        ['heikichi', 'C’est mardi. Le pied n’a pas voulu venir. Moi, j’étais déjà en route.', { mood: 'doute' }],
        ['heikichi', 'La soupe est très bonne, depuis l’autre soir. Je pleure moins. Enfin, moins tôt.', { mood: 'joie', if: { done: 'suna.piment' } }],
        ['hero', 'Vous avez tout le banc, et vous vous tenez au bord.'],
        ['heikichi', 'C’est pour laisser de la place aux autres. Avant, je ne savais pas lesquels. C’était plus confortable, pardon.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: 'Vous dormez où ?', to: 'lits' },
        { text: 'Ça fait quoi, un pied guéri ?', to: 'gueri' },
      ],
    },
    lits: { say: [['heikichi', 'Au dortoir. Vingt-quatre lits. Hier, j’ai dit bonne nuit à chacun, par son nom. Il faut le faire bien, on ne peut pas en sauter un. Quand j’ai eu fini, il faisait jour.', { mood: 'épuisé' }]], to: 'fin' },
    gueri: { say: [['heikichi', 'Du bruit. Des deux côtés pareil. Des fois je me retourne, je crois qu’on me suit.', { mood: 'peur' }]], to: 'fin' },
    chambre: { say: [['heikichi', 'Au dortoir. J’ai vingt-quatre lits, j’ai honte. On m’a prêté une vraie chambre. Je me suis relevé sept fois pour voir ce qui n’allait pas. C’était le silence.', { mood: 'épuisé' }]], to: 'fin' },
    pied: { say: [['heikichi', 'Avant le jour. Le temps d’arriver ici, il n’a plus rien, et je n’ose pas repartir. Le docteur a déjà mis ses lunettes.', { mood: 'peur' }]], to: 'fin' },
    fin: { say: [['heikichi', 'Cette nuit, ne me cherchez pas au dortoir. Enfin, vous ne me cherchiez pas. Je serai sorti. Pardon.', { mood: 'peur' }]] },
  } },
  'suna.lit.citerne': { who: 'heikichi', start: [{ if: tard('lit'), to: 'tard' }, 'a'], nodes: {
    a: {
      say: [
        ['heikichi', 'Pardon.', { mood: 'peine', shot: 'wide' }],
        ['hero', 'De quoi ?'],
        ['heikichi', 'Ce n’était pas pour vous. Enfin, maintenant, si. Pardon.', { mood: 'peur' }],
        ['hero', 'C’était pour qui ?'],
        ['heikichi', 'Je ne sais pas. Je viens le dire ici, le mardi, et j’attends un peu. Des fois qu’on me réponde.', { mood: 'peine', shot: 'close' }],
        ['hero', 'Là, vous boitez pour de vrai.'],
        ['heikichi', 'Ici, oui. Devant le docteur, il ne veut plus. J’ai beau lui parler.', { mood: 'épuisé' }],
      ],
      pick: [
        { text: 'Ce n’est rien, Heikichi.', to: 'rien', do: { set: ['suna.lit.mot', 'rien'] } },
        { text: '[S’asseoir sur la margelle et attendre aussi]', to: 'assis', do: { set: ['suna.lit.mot', 'assis'] } },
      ],
    },
    tard: {
      say: [
        ['heikichi', 'Pardon.', { mood: 'peine', shot: 'wide' }],
        ['hero', 'De quoi ?'],
        ['heikichi', 'C’était pour Genta. Enfin, maintenant, pour vous aussi.', { mood: 'peur' }],
        ['heikichi', 'Je venais m’excuser ici sans savoir de quoi. Maintenant je sais. Et je ne trouve plus rien à mettre derrière « pardon ».', { mood: 'peine', shot: 'close' }],
        ['hero', 'Vous ne boitez plus.'],
        ['heikichi', 'C’est bien ça. Je suis resté couché pour une cheville, ce matin-là. Regardez-la. Elle va très bien.', { mood: 'épuisé' }],
      ],
      pick: [
        { text: 'Ce n’est rien, Heikichi.', to: 'rien', do: { set: ['suna.lit.mot', 'rien'] } },
        { text: '[S’asseoir sur la margelle et attendre aussi]', to: 'assis', do: { set: ['suna.lit.mot', 'assis'] } },
      ],
    },
    rien: {
      say: [
        ['heikichi', 'Ah.', { mood: 'peur' }],
        ['heikichi', 'C’est la bonne phrase. La voix n’y est pas. Mais c’est la bonne phrase, merci.', { mood: 'peine' }],
      ],
      to: 'fin',
    },
    assis: {
      say: [
        ['heikichi', 'Vous attendez quelqu’un, vous aussi ?', { mood: 'doute' }],
        ['hero', 'Il répond moins vite que d’habitude.', { mood: 'peine', if: { not: 'cloche.kiri' } }],
        ['hero', 'Plus maintenant. Le mien est rentré. J’ai gardé l’habitude de m’asseoir.', { mood: 'doute', if: { flag: 'cloche.kiri' } }],
        ['heikichi', 'Alors on peut se relayer. Je prends les mardis.', { mood: 'joie' }],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['heikichi', 'Il y a des affaires autour du lit vingt-trois. Je n’ai pas regardé. Mais vous, les affaires des gens, c’est votre métier.', { mood: 'doute', if: tot('lit') }],
        ['heikichi', 'Ses affaires sont restées autour du lit vingt-trois. Je tourne autour. Je n’ose ni les ranger, ni les laisser. Vous, les affaires des gens, c’est votre métier.', { mood: 'peine', if: tard('lit') }],
      ],
    },
  } },
  'suna.lit.diagnostic': { who: 'sawa', start: 'a', nodes: {
    a: {
      say: [
        ['sawa', 'Alors ? Il simule.', { mood: 'ruse', if: tot('lit') }],
        ['hero', 'Une foulure. À gauche.', { if: tot('lit') }],
        ['sawa', 'Impossible. J’ai tâté ce pied cent fois.', { mood: 'colère', if: tot('lit') }],
        ['hero', 'Elle a dix ans.', { if: tot('lit') }],
        ['sawa', 'Une foulure de dix ans, ça ne fait plus mal.', { if: tot('lit') }],
        ['hero', 'Celle-là l’a gardé au lit, un matin. Les vingt-trois autres se sont levés.', { mood: 'peine', if: tot('lit') }],
        ['sawa', 'Alors ? Il va bien.', { mood: 'ruse', if: tard('lit') }],
        ['hero', 'Son pied, oui.', { if: tard('lit') }],
        ['sawa', 'Je n’aime pas ce « oui ». Il a une suite.', { mood: 'doute', if: tard('lit') }],
        ['hero', 'Son voisin de lit a porté ses seaux à sa place, le dernier matin.', { mood: 'peine', if: tard('lit') }],
        ['sawa', 'Et moi qui l’ai félicité pour sa démarche.', { mood: 'peine', shot: 'close', if: tard('lit') }],
        ['sawa', 'Je lui ai demandé de me céder dix lits, l’an dernier. Il a dit non. Il s’excuse auprès des portes, et il m’a dit non.', { mood: 'doute' }],
        ['hero', 'Il garde les places.'],
        ['sawa', 'L’infirmier dit que tu as tout remis en place du premier coup. Il voudrait parier sur toi. Je l’interdis.', { mood: 'épuisé', if: medaille('lit', 3) }],
        ['sawa', 'L’infirmier dit que tu as d’abord rangé la cuvette sous l’oreiller. Il est encore plié en deux.', { mood: 'épuisé', if: medaille('lit', 1) }],
        ['sawa', 'Bon. Et ça se soigne comment ? J’ai du baume pour un pied. Je n’en ai pas pour un dortoir.', { mood: 'colère' }],
      ],
      pick: [
        { text: 'Il lui manque du bruit.', to: 'bruit' },
        { text: '[Poser la pince à linge sur son bureau]', to: 'pince' },
      ],
    },
    bruit: {
      say: [
        ['sawa', 'Je peux faire tomber des plateaux.'],
        ['hero', 'Un ronflement.'],
        ['sawa', 'Je ne ronfle pas.', { mood: 'colère' }],
      ],
      to: 'fin',
    },
    pince: {
      say: [
        ['sawa', 'Ça sert à quoi ?'],
        ['hero', 'Au nez du voisin.'],
        ['sawa', 'Il faudrait un voisin.', { mood: 'doute' }],
      ],
      to: 'fin',
    },
    fin: { say: [['sawa', 'J’ai perdu. C’est donc l’infirmier qui choisit où je passe ma nuit de garde. Il vient de tousser, derrière la cloison. C’est une toux de gagnant.', { mood: 'épuisé' }]] },
  } },
  'suna.lit.nuit': { who: 'heikichi', start: 'a', nodes: {
    a: {
      say: [
        ['heikichi', 'Docteur, il ne fallait pas. Les draps sont de lundi, mais le matelas a des bosses. Pardon pour les bosses.', { mood: 'peur' }],
        ['sawa', 'Je suis de garde. Je garde. Couche-toi.'],
        ['heikichi', 'Vous gardez quoi ?'],
        ['sawa', 'Le vingt-trois. Il a l’air instable.', { mood: 'ruse' }],
        ['heikichi', 'Vous savez, j’ai essayé. De me dire que ce n’était rien. Ça a tenu jusqu’au jeudi.', { mood: 'peine', if: { is: ['suna.lit.mot', 'rien'] } }],
        ['heikichi', 'Mardi, c’est votre tour d’attendre. J’ai mis un coussin sur la margelle.', { mood: 'joie', if: { is: ['suna.lit.mot', 'assis'] } }],
        ['hero', 'Heikichi. Quelqu’un vous avait gardé une gorgée.', { mood: 'peine', if: sansEau }],
        ['heikichi', 'Qui ça ?', { mood: 'peur', shot: 'close', if: sansEau }],
        ['hero', 'Heikichi. Genta n’était pas fâché, pour les seaux.', { mood: 'peine', if: eau }],
        ['heikichi', 'On ne peut pas savoir. On dit ça pour être gentil.', { mood: 'peur', shot: 'close', if: eau }],
      ],
      pick: [
        { text: 'Il a dit que vous auriez enfin la chambre au calme.', to: 'calme', if: eau },
        { text: 'Quelqu’un qui ronflait.', to: 'ronfle', if: sansEau },
        { text: '[Lui tendre ta gourde]', to: 'gourde' },
      ],
    },
    calme: {
      say: [
        ['heikichi', 'Il a dit ça ?', { mood: 'doute' }],
        ['heikichi', 'C’est lui, le bruit. Il s’est toujours cru discret.', { mood: 'joie' }],
      ],
      to: 'nom',
    },
    ronfle: {
      say: [
        ['heikichi', 'Fort ?', { mood: 'doute' }],
        ['hero', 'Vous aviez une pince à linge.'],
        ['heikichi', 'Ah. Fort, alors.', { mood: 'joie' }],
      ],
      to: 'nom',
    },
    gourde: {
      say: [
        ['heikichi', 'Elle est bonne.', { mood: 'peine' }],
        ['heikichi', 'Elle est tiède, et elle a un goût de cuir. Pardon. Elle est très bonne.', { mood: 'joie' }],
      ],
      to: 'nom',
    },
    nom: {
      say: [
        ['heikichi', 'Ne me dites pas qui. S’il repart, il faudra que je m’excuse deux fois.', { mood: 'peur', if: sansEau }],
        ['heikichi', 'Il me donnait sa couverture, aussi. Il disait qu’il avait trop chaud. Ici, la nuit, personne n’a trop chaud.', { mood: 'peine', if: eau }],
        ['sawa', 'Taisez-vous, tous les deux. Je me concentre.', { mood: 'colère' }],
        ['heikichi', 'Vous ne dormez pas, docteur. Vous faites semblant. Ça s’entend sur la fin.', { mood: 'ruse' }],
        ['sawa', 'Je débute.', { mood: 'épuisé' }],
        ['hero', 'Là, elle dort.', { shot: 'wide' }],
        ['heikichi', 'On dirait une scie dans une porte.', { mood: 'joie' }],
        ['hero', 'Qu’est-ce que vous faites avec la pince ?'],
        ['heikichi', 'Rien. Ma main est partie toute seule.', { mood: 'doute', shot: 'close', if: sansEau }],
        ['heikichi', 'Non. Laissez-la ronfler. Laissez.', { mood: 'joie', if: sansEau }],
        ['heikichi', 'Je vérifie quelque chose.', { mood: 'ruse', if: eau }],
        ['hero', 'Vous lui avez pincé le nez. C’est pire.', { shot: 'wide', if: eau }],
        ['heikichi', 'Ça passe en canard. Genta aussi, ça le faisait passer en canard.', { mood: 'joie', shot: 'close', if: eau }],
        ['heikichi', 'Bonne nuit, docteur. Bonne nuit, Genta. Les autres, je les ferai demain.', { mood: 'épuisé', if: eau }],
      ],
    },
  } },

  // 4. Le concours de mensonges : un entraînement de champion, et une phrase de cinq mots.
  'suna.menteurs.tobio': { who: 'tobio', start: [{ if: eau, to: 'tard' }, 'a'], nodes: {
    // Depuis les noms, on plaint Tobio. On ne le contredit plus, et c'est tout ce qui lui manque.
    tard: {
      say: [
        ['tobio', 'Vas-y. Demande-moi un truc. N’importe quoi.', { mood: 'épuisé' }],
        ['hero', 'Tu as combien de chats ?'],
        ['tobio', 'Soixante-douze. Dont un qui parle.', { mood: 'ruse' }],
        ['hero', 'Et alors ?'],
        ['tobio', 'Et alors la dame du pain m’a cru ! Elle m’a fait « mon pauvre petit », et elle m’a donné une brioche. Pour le chat !', { mood: 'colère' }],
        ['tobio', 'Depuis les noms, plus personne me traite de menteur. Je mens, et on me caresse la tête.', { mood: 'peine', shot: 'close' }],
        ['tobio', 'Ce soir, y a le concours. Le premier gagne une gourde. Moi, je veux qu’on me dise « menteur ». Une fois. Fort.'],
      ],
      pick: [
        { text: 'Menteur.', to: 'gentil' },
        { text: 'Et la brioche, elle était bonne ?', to: 'brioche' },
      ],
    },
    gentil: { say: [['tobio', 'Toi, ça compte pas. Tu l’as dit gentiment.', { mood: 'peine' }]], to: 'offre' },
    brioche: { say: [['tobio', 'Le chat a adoré.', { mood: 'ruse' }]], to: 'offre' },
    a: {
      say: [
        ['tobio', 'Je te vois arriver depuis neuf kilomètres quatre cents.'],
        ['hero', 'J’étais au coin de la rue.'],
        ['tobio', 'C’est ce que je dis. Ce soir, y a le concours de mensonges. Le premier gagne une gourde. J’en ai onze.', { mood: 'ruse' }],
        ['hero', 'Tu as onze ans.'],
        ['tobio', 'La première année, j’ai gagné en pleurant.', { mood: 'joie' }],
        ['tobio', 'Neri dit que c’est pas le moment. Justement.', { mood: 'colère', if: { done: 'suna.galerie' } }],
      ],
      pick: [
        { text: 'Combien de fois, pour de vrai ?', to: 'vrai' },
        { text: 'Elles sont où, tes onze gourdes ?', to: 'gourdes' },
      ],
    },
    vrai: { say: [['tobio', 'Zéro. Mais zéro tout rond. J’ai jamais été aussi précis.', { mood: 'peine' }]], to: 'offre' },
    gourdes: {
      say: [
        ['tobio', 'Volées. Par des autruches. Une par une, pour que je voie rien.'],
        ['hero', 'Tobio.'],
        ['tobio', 'Bon. J’en ai pas. Mais elles auraient pu.', { mood: 'peine' }],
      ],
      to: 'offre',
    },
    offre: {
      say: [
        ['tobio', 'Les gens rigolent, et puis ils comptent sur leurs doigts, et c’est fichu. Faut que tu m’entraînes. Et ce soir, tu te mets devant.', { mood: 'doute', if: sansEau }],
        ['tobio', 'Faut que tu m’entraînes. Il m’en faut un tellement gros que même la dame du pain, elle s’énerve. Et ce soir, tu te mets devant.', { mood: 'doute', if: eau }],
        ['hero', 'Devant quoi ?'],
        ['tobio', 'Au premier rang. Les autres, ils ont toujours du monde à eux, devant. Moi j’ai Neri, et elle regarde ses cloques.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: '[Cracher dans ta main et la lui tendre]', to: 'oui' },
        { text: 'Un autre soir, Tobio.', to: 'non' },
      ],
    },
    oui: { say: [['tobio', 'On a quatre heures douze et deux professeurs. Le premier corrige même les murs.', { mood: 'joie' }]], do: { start: 'suna.menteurs' } },
    non: { say: [['tobio', 'T’inquiète. J’ai six cents personnes sur ma liste.', { mood: 'peine' }]] },
  } },
  'suna.menteurs.okume': { who: 'okume', start: 'a', nodes: {
    a: {
      say: [
        ['okume', 'Un menteur qui prend des leçons. Enfin un élève honnête. Je t’écoute.', { mood: 'joie' }],
        ['tobio', 'Hier j’ai mangé quatorze chameaux en six minutes, et le dernier il avait neuf pattes !'],
        ['okume', 'Trois chiffres. Au premier, on t’écoute. Au deuxième, on vérifie. Au troisième, on rentre dîner.'],
        ['okume', 'Et « j’ai mangé ». Le passé composé, c’est pour les aveux. Un mensonge se met à l’imparfait.', { mood: 'ruse' }],
        ['tobio', 'C’est quoi, l’imparfait ?'],
        ['okume', '« Mon père pêchait la baleine. » Personne ne demande laquelle, ni quel jour. Il pêchait. On le voit partir le matin.'],
      ],
      pick: [
        { text: 'Et quand c’est vrai, on prend quel temps ?', to: 'vrai' },
        { text: '[Faire signe à Tobio de recommencer]', to: 'encore' },
      ],
    },
    vrai: { say: [['okume', 'Le même. Quarante ans que j’attends qu’on me pose la question. Il a fallu que ce soit un soir de foire.', { mood: 'peine' }]], to: 'fin' },
    encore: {
      say: [
        ['tobio', 'Je mangeais un chameau.'],
        ['okume', 'Un seul. Tous les jours, peut-être. Tu vois, là, je m’inquiète.', { mood: 'joie' }],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['okume', 'Pour la voix, va voir Shirabe. Il entend tricher une porte. Tu as sept sur vingt.'],
        ['tobio', 'Elle a dit dix-sept.', { mood: 'joie' }],
        ['okume', 'Il a déjà progressé.', { mood: 'ruse' }],
      ],
    },
  } },
  'suna.menteurs.shirabe': { who: 'shirabe', start: 'a', nodes: {
    a: {
      say: [
        ['shirabe', 'Mens.'],
        ['tobio', 'Je mangeais un chameau.'],
        ['shirabe', 'Tu montes d’un demi-ton sur « chameau ». Les gens ne savent pas ce qu’ils entendent. Ils se grattent.', { mood: 'épuisé' }],
        ['shirabe', 'Il me faut ta note à vide. Dis une chose vraie.'],
        ['tobio', 'J’en ai pas sur moi.', { mood: 'peur' }],
        ['shirabe', 'Une petite.'],
        ['tobio', 'J’ai faim.', { mood: 'doute' }],
        ['shirabe', 'La. Un la tout rond. Range-le où tu pourras le retrouver ce soir. Et toi, la clochette, dis quelque chose, que je compare.'],
      ],
      pick: [
        { text: 'Je n’ai peur de rien.', to: 'peur', do: { set: ['suna.menteurs.note', 'peur'] } },
        { text: 'Je m’appelle {nom}.', to: 'nom', if: { not: 'cloche.ame' }, do: { set: ['suna.menteurs.note', 'nom'] } },
        { text: '[Ne rien dire, et faire tinter la clochette]', to: 'tinte', if: { flag: 'cloche.ame' }, do: { set: ['suna.menteurs.note', 'tinte'] } },
      ],
    },
    peur: {
      say: [
        ['shirabe', 'Fa dièse, et il tremble.', { mood: 'ruse' }],
        ['tobio', 'T’as peur de quoi ?'],
        ['hero', 'D’arriver trop tard.', { mood: 'peur', if: { not: 'cloche.kiri' } }],
        ['hero', 'D’arriver trop tard. La dernière fois, j’ai eu de la chance.', { mood: 'peur', if: { flag: 'cloche.kiri' } }],
        ['shirabe', 'La.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'fin',
    },
    tinte: {
      say: [
        ['shirabe', 'Ça, ce n’est pas une phrase.', { mood: 'colère' }],
        ['hero', 'C’est la plus vraie que j’ai.', { mood: 'peine' }],
        ['shirabe', 'La. Bon. J’accepte les phrases sans mots. Exceptionnellement.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'fin',
    },
    nom: {
      say: [
        ['shirabe', 'C’est juste. C’est même très juste.', { mood: 'doute' }],
        ['shirabe', 'Un nom, d’habitude, ça sonne encore un peu après. Le tien s’arrête net. Redis-le ?', { mood: 'doute', shot: 'close' }],
        ['hero', '{nom}.', { mood: 'peur' }],
        ['shirabe', 'Rien. Je manque de sommeil. Ne fais pas attention.', { mood: 'peur' }],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['tobio', 'Et si je mens pile sur le la ?'],
        ['shirabe', 'Alors personne ne pourra plus rien pour eux.', { mood: 'ruse' }],
      ],
    },
  } },
  'suna.menteurs.concours': { who: 'monpei', start: 'a', nodes: {
    a: {
      say: [
        ['tobio', 'J’ai perdu aux trois stands. C’était ma stratégie. Ça s’appelle endormir la foule.', { mood: 'ruse', if: medaille('menteurs', 3) }],
        ['tobio', 'Tu te rends compte ? J’ai gagné les stands pour de vrai, et j’ai même pas le droit de le raconter ce soir.', { mood: 'peine', if: medaille('menteurs', 1) }],
        ['hero', 'Respire, Tobio.'],
        ['tobio', 'T’es au premier rang. T’es même en avance. Tu vois, ça t’arrive.', { mood: 'joie', if: { is: ['suna.menteurs.note', 'peur'] } }],
        ['tobio', 'Si je gagne, je crie ton nom très fort. On verra bien s’il revient.', { mood: 'joie', if: { is: ['suna.menteurs.note', 'nom'] } }],
        ['tobio', 'Si je me perds, tu tintes. J’ai compris que c’était permis.', { mood: 'peur', if: { is: ['suna.menteurs.note', 'tinte'] } }],
        ['monpei', 'Mesdames, messieurs, chers imposteurs ! Un mensonge par tête. J’ai vu des carrières finir sous cette tente. La mienne, notamment.', { mood: 'joie' }],
        ['gonza', 'Hier, j’ai eu trois minutes de retard.', { mood: 'peur' }],
        ['monpei', 'La salle frémit !'],
        ['gonza', 'Je retire. J’étais à l’heure. J’ai des témoins.', { mood: 'peur' }],
        ['kichi', 'L’autre côté de la rue a un goût exquis !', { mood: 'joie' }],
        ['fusa', 'Je suis au deuxième rang.', { mood: 'colère' }],
        ['zenkichi', 'Un jour, Directrice m’a dit merci.', { mood: 'peine' }],
        ['monpei', 'Je m’y suis cru. C’est affreux. Candidat suivant, et perdant fidèle, Tobio !', { mood: 'peine' }],
      ],
      to: 'tour',
    },
    tour: {
      say: [
        ['tobio', 'Alors. J’avais quatre cents autruches. La troisième parlait deux langues, et on est partis à sept…', { mood: 'joie' }],
        ['monpei', 'Ça compte, dans la salle. J’entends les doigts.', { mood: 'peine' }],
      ],
      pick: [
        { text: '[Lever un seul doigt]', to: 'doigt' },
        { text: '[Faire tinter la clochette, tout bas]', to: 'note' },
      ],
    },
    doigt: { say: [['tobio', 'Un seul. Oui. Attends, j’en ai plein, faut que je trie.', { mood: 'peur' }]], to: 'phrase' },
    note: { say: [['tobio', 'C’est mon la. Attends. Je l’avais rangé.', { mood: 'peur' }]], to: 'phrase' },
    // Tout le monde sait. La seule phrase fausse qui reste à Tobio, c'est la plus ordinaire du monde.
    soir: {
      say: [
        ['tobio', 'Ma mère rentrait le soir.', { shot: 'close' }],
        ['monpei', 'Ah.', { mood: 'peine', shot: 'wide' }],
        ['kichi', 'Tard ?', { mood: 'doute' }],
        ['tobio', 'Très tard. Elle avait mal aux pieds.', { mood: 'doute' }],
        ['fusa', 'Avec le métier qu’elle faisait, on s’assoit en rentrant. Elle s’asseyait, j’espère ?', { mood: 'peine' }],
        ['tobio', 'Jamais. Elle criait parce que j’avais pas mangé.', { mood: 'joie' }],
        ['zenkichi', 'Et tu avais mangé ?'],
        ['tobio', 'Deux fois. Chez Masae.', { mood: 'ruse' }],
        ['gonza', 'Je confirme les deux fois. J’étais de service. Je n’ai rien dit à votre mère.', { mood: 'peine', shot: 'close' }],
        ['monpei', 'Je cherche le mensonge. Je suis du métier, et je ne le trouve pas. Quelqu’un le voit ? Personne ? Vainqueur !', { mood: 'peine' }],
        ['tobio', 'C’était pas drôle.', { mood: 'doute' }],
        ['monpei', 'Pas du tout.', { mood: 'peine' }],
        ['neri', 'Menteur ! C’était trois fois, chez Masae !', { mood: 'joie', shot: 'wide' }],
        ['tobio', 'Elle m’a traité de menteur. Devant tout le monde.', { mood: 'joie', shot: 'close' }],
        ['monpei', 'Donnez-lui la gourde, vite, avant que je lui donne le théâtre.', { mood: 'joie' }],
      ],
    },
    phrase: {
      if: sansEau, else: 'soir',
      say: [
        ['tobio', 'Ma mère creusait l’eau.', { shot: 'close' }],
        ['kichi', 'Elle quoi ?', { mood: 'doute', shot: 'wide' }],
        ['monpei', 'Elle creusait l’eau ! Avec quoi ? Une fourchette ? Ah, le monstre !', { mood: 'joie' }],
        ['zenkichi', 'Je pleure. Je pleure, et j’ai oublié de soupirer avant.', { mood: 'joie' }],
        ['gonza', 'Je ris. Je préviens, ça va couler.', { mood: 'peine' }],
        ['monpei', 'Vainqueur ! Donnez-lui la gourde ! Et un mouchoir à la garde !', { mood: 'joie' }],
        ['tobio', 'C’était drôle ?', { mood: 'doute', shot: 'close' }],
      ],
    },
  } },
  'suna.menteurs.gourde': { who: 'tobio', start: [{ if: eau, to: 'soir' }, { if: { done: 'suna.galerie' }, to: 'sait' }, 'a'], nodes: {
    a: {
      say: [
        ['tobio', 'Elle fuit.'],
        ['hero', 'La gourde ?'],
        ['tobio', 'Un premier prix qui fuit. J’adore.', { mood: 'joie' }],
        ['tobio', 'J’avais préparé les autruches. J’ouvre la bouche, et c’est l’autre qui sort. Creuser l’eau, ça veut rien dire. Ça se rebouche.', { mood: 'doute' }],
        ['hero', 'Tu n’as pas ri, toi.'],
        ['tobio', 'Je cherchais la blague.', { mood: 'peine' }],
        ['tobio', 'Et en sortant, y a Shirabe qui passe, et il me fait : « C’était juste. » Pas « c’était bien ». Juste.', { mood: 'doute' }],
        ['tobio', 'Il s’est trompé, hein ? C’est un concours de mensonges.', { mood: 'peur', shot: 'close' }],
      ],
      pick: [
        { text: 'Il s’est trompé.', to: 'ment' },
        { text: 'Il ne se trompe jamais.', to: 'juste' },
      ],
    },
    ment: { say: [['tobio', 'Tu montes d’un demi-ton.', { mood: 'peine', shot: 'close' }]], do: { bond: ['tobio', 1] } },
    juste: {
      say: [
        ['tobio', 'Alors j’ai triché. J’ai dit un truc vrai à un concours de mensonges.', { mood: 'peur' }],
        ['tobio', 'Faut pas le répéter. Ils me reprendraient la gourde.', { mood: 'peine', shot: 'close' }],
      ],
      do: { bond: ['tobio', 1] },
    },
    soir: {
      say: [
        ['tobio', 'Elle fuit.'],
        ['hero', 'La gourde ?'],
        ['tobio', 'Un premier prix qui fuit. J’adore.', { mood: 'joie' }],
        ['tobio', 'Ils demandent encore des nouvelles. Kichi veut savoir ce qu’elle pensait de ses tapis. Gonza a noté l’heure où elle rentrait.', { mood: 'doute' }],
        ['hero', 'Tu as répondu quoi ?'],
        ['tobio', 'Neuf heures et quart. Faut pas qu’il l’attende dehors.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: 'Et pour la gourde, elle a dit quoi ?', to: 'dit' },
        { text: '[Boire à la gourde qui fuit]', to: 'boire' },
      ],
    },
    dit: { say: [['tobio', 'Que je l’avais encore cassée. Et que c’était bien. Dans cet ordre.', { mood: 'joie' }]], do: { bond: ['tobio', 1] } },
    boire: { say: [['tobio', 'T’en as plein la manche. Elle aurait crié sur toi aussi. T’aurais été de la famille.', { mood: 'joie' }]], do: { bond: ['tobio', 1] } },
    sait: {
      say: [
        ['tobio', 'Je savais que c’était vrai. Je l’ai dit exprès. Ils ont ri jusqu’aux larmes.', { mood: 'ruse' }],
        ['hero', 'Et toi ?'],
        ['tobio', 'Moi, j’ai gagné une gourde avec ma mère.', { mood: 'peine', shot: 'close' }],
        ['tobio', 'Elle fuit. On dira que c’est de famille.', { mood: 'joie' }],
      ],
      do: { bond: ['tobio', 1] },
    },
  } },

  // 5. En face : une rue de quatre pas, dix ans de guerre.
  'suna.tapis.fusa': { who: 'fusa', start: 'a', nodes: {
    a: {
      say: [
        ['fusa', 'Vous êtes du courrier. Portez ceci en face.'],
        ['hero', 'C’est à quatre pas.'],
        ['fusa', 'Je ne les ai pas faits depuis dix ans. Je ne vais pas commencer un jour de marché.'],
        ['kichi', 'Qu’est-ce qu’elle dit, l’autre côté de la rue ?', { mood: 'joie' }],
        ['fusa', 'Dites à en face que c’est une sommation.', { mood: 'colère' }],
        ['hero', 'Elle vous entend.'],
        ['fusa', 'Elle entend. Elle ne reçoit pas. Trois croix bleues sur sable, c’est mon motif. Il pend chez elle, et il pend mal.', { mood: 'peine', if: sansEau }],
        ['fusa', 'Elle entend. Elle ne reçoit pas. Trois croix bleues sur sable, Mayu me les a commandées. À moi. Et c’est en face qu’elles pendent.', { mood: 'peine', if: eau }],
        ['kichi', 'À toi ? Elle est venue chez moi ! Elle a bu mon thé !', { mood: 'colère', if: eau }],
        ['fusa', 'On ne boit pas ce thé-là. On le subit.', { mood: 'colère', if: eau }],
      ],
      pick: [
        { text: 'Trois croix. On dirait une bouche cousue.', to: 'bouche' },
        { text: 'Et si c’était vous qui aviez copié ?', to: 'vous' },
      ],
    },
    bouche: { say: [['fusa', 'Une bouche cousue ? Alors ce n’est pas en face qui l’a dessinée.', { mood: 'ruse' }]], to: 'offre' },
    vous: { say: [['fusa', 'Vous n’êtes pas encore en face et vous parlez déjà comme elle. Prenez un foulard, c’est contagieux.', { mood: 'colère' }]], to: 'offre' },
    offre: {
      say: [['fusa', 'Remettez-la en main propre. Enfin. En main.']],
      pick: [
        { text: '[Prendre la lettre et faire les quatre pas]', to: 'oui' },
        { text: 'Faites-en deux chacune.', to: 'non' },
      ],
    },
    oui: { say: [['fusa', 'Si elle rit, ne riez pas. C’est comme ça qu’elle vend.']], do: { start: 'suna.tapis' } },
    non: { say: [['fusa', 'Après elle.', { mood: 'colère' }], ['kichi', 'Jamais de la vie !', { mood: 'joie' }]] },
  } },
  'suna.tapis.lettre': { who: 'kichi', start: 'a', nodes: {
    a: {
      say: [
        ['kichi', '« Madame en face. » Elle m’a appelée madame !', { mood: 'joie' }],
        ['kichi', '« Veuillez décrocher mes trois croix avant samedi. » Ses croix ! J’accrochais les miennes qu’elle cherchait encore son escabeau.', { if: sansEau }],
        ['kichi', '« Veuillez décrocher les trois croix que Mayu m’a confiées. » À elle ! Mayu disait que je lui faisais mal aux joues, à force de rire. On confie tout, à quelqu’un comme ça.', { mood: 'peine', if: eau }],
        ['fusa', 'C’est faux.', { mood: 'colère' }],
        ['kichi', 'Tu entends quelque chose ? Moi, j’entends le vent.', { mood: 'ruse' }],
        ['hero', 'Le vent dit que c’est faux.'],
        ['kichi', 'Réponds au vent que je ris.'],
        ['hero', 'Vous ne riez pas.'],
        ['kichi', 'Dis-lui que je ris très fort.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: 'Je peux trouver laquelle a commencé.', to: 'fin', if: sansEau },
        { text: 'Je peux trouver laquelle elle avait choisie.', to: 'fin', if: eau },
        { text: 'Ça ne vous fatigue pas, à force ?', to: 'fatigue' },
      ],
    },
    fatigue: { say: [['kichi', 'J’ai essayé d’arrêter, un hiver. J’étais aimable. J’ai vendu trois tapis. Elle fait venir les gens, avec sa tête.', { mood: 'ruse' }]], to: 'fin' },
    fin: {
      say: [
        ['kichi', 'Chiche, cherche. Celle qui a copié décroche tout.', { if: sansEau }],
        ['kichi', 'Chiche, cherche. Celle que Mayu n’a pas choisie décroche tout.', { if: eau }],
        ['fusa', 'Accepté.'],
        ['kichi', 'Il a dit quoi, le vent ?', { mood: 'joie' }],
      ],
    },
  } },
  'suna.tapis.temoin-fusa': { who: 'fusa', start: 'a', nodes: {
    a: {
      say: [
        ['fusa', 'J’ai composé ce motif seule, un soir, à la lampe. Personne ne me l’a commandé.', { if: sansEau }],
        ['fusa', 'Écrivez « personne ». Soulignez.', { mood: 'peur', if: sansEau }],
        ['fusa', 'Mayu me l’a commandé un soir, à la lampe. À moi seule. Et elle ne m’a rien versé.', { if: eau }],
        ['fusa', 'Écrivez « rien ». Soulignez.', { mood: 'peur', if: eau }],
        ['hero', 'Je n’écris rien.'],
        ['fusa', 'Alors soulignez de tête.', { mood: 'colère' }],
      ],
    },
  } },
  'suna.tapis.temoin-kichi': { who: 'kichi', start: 'a', nodes: {
    a: {
      say: [
        ['kichi', 'Je l’ai rêvé ! Trois croix, bleu sur sable, et hop, au métier. Si elle dit pareil, c’est qu’elle a copié mon rêve.', { mood: 'joie', if: sansEau }],
        ['kichi', 'Mayu me l’a raconté avec les mains ! Trois croix, bleu sur sable, et hop, au métier. L’autre côté de la rue devait écouter derrière un tapis.', { mood: 'joie', if: eau }],
        ['hero', 'Sans modèle ?'],
        ['kichi', 'Un modèle, moi ! Et arrête de regarder mon matelas.', { mood: 'peur' }],
      ],
    },
  } },
  'suna.tapis.temoin-monpei': { who: 'monpei', start: 'a', nodes: {
    a: {
      say: [
        ['monpei', 'On m’interroge. Enfin ! J’avoue.', { mood: 'joie' }],
        ['hero', 'Quoi ?'],
        ['monpei', 'Que voulez-vous ? J’ai ces trois croix sur un vieux décor. Elles étaient là avant moi. Je fais un bon suspect ?', { mood: 'ruse' }],
        ['hero', 'Un témoin.'],
        ['monpei', 'Un second rôle.', { mood: 'peine' }],
      ],
    },
  } },
  'suna.tapis.temoin-hokusen': { who: 'hokusen', start: 'a', nodes: {
    a: {
      say: [
        ['hokusen', 'Donne les deux coins. Le bleu, c’est du verre tiré, fin comme un cheveu. Même bobine des deux côtés.'],
        ['hero', 'Vous en vendez ?'],
        ['hokusen', 'Deux jours de travail pour une bobine. Ça ne se vend pas. Ça se donne à quelqu’un qu’on veut voir se dépêcher.', { mood: 'doute' }],
        ['hokusen', 'J’ai eu quelqu’un qui savait tirer ça. Je ne me rappelle que l’augmentation que j’ai refusée.', { mood: 'peine', shot: 'close', if: sansEau }],
        ['hokusen', 'C’est du Mayu. Ça accroche un peu, là, tous les trois tours. Elle parlait en tirant. Je lui avais refusé une augmentation, ce mois-là. Elle a pris le verre.', { mood: 'peine', shot: 'close', if: eau }],
      ],
    },
  } },
  'suna.tapis.verdict': { who: 'fusa', start: 'a', nodes: {
    a: {
      say: [
        ['fusa', 'Alors. Laquelle décroche ?'],
        ['kichi', 'Et tu n’as même pas accusé Monpei. Il est rentré se coucher sans dîner.', { mood: 'joie', if: medaille('tapis', 3) }],
        ['kichi', 'Tu as d’abord arrêté Monpei. Il demande si tu peux recommencer demain, avec du monde.', { mood: 'joie', if: medaille('tapis', 1) }],
        ['hero', 'Aucune. C’est un seul dessin. On l’a coupé en deux.'],
        ['fusa', 'Qui ferait travailler ensemble en face et moi ? Un fou.', { mood: 'colère', if: sansEau }],
        ['fusa', 'Elle est venue ici, elle est allée en face, et elle ne l’a dit à personne ? Pourquoi aurait-elle fait une chose pareille ?', { mood: 'colère', if: eau }],
        ['hero', 'C’était écrit sur la bobine. « Sans vous battre. »'],
        ['kichi', 'Un fou qui nous connaissait.', { mood: 'peine', shot: 'close', if: sansEau }],
        ['kichi', 'Pour nous faire traverser. Quatre pas. Elle devait compter là-dessus.', { mood: 'peine', shot: 'close', if: eau }],
        ['fusa', 'Ma moitié est finie. Je la repasse tous les mois.', { mood: 'peur' }],
        ['kichi', 'La mienne aussi.'],
        ['fusa', 'Montrez.'],
        ['kichi', 'Toi d’abord.'],
      ],
      pick: [
        { text: 'Vous vous parlez.', to: 'parler', do: { set: ['suna.tapis.mot', 'rue'] } },
        { text: '[Mettre les deux moitiés du dessin bord à bord]', to: 'bord', do: { set: ['suna.tapis.mot', 'bord'] } },
      ],
    },
    parler: { say: [['fusa', 'Je m’adressais à la rue.', { mood: 'peur' }], ['kichi', 'Et la rue a répondu. C’est une rue très bien élevée.', { mood: 'joie' }]], to: 'fin' },
    bord: { say: [['kichi', 'Ça tombe juste.', { mood: 'doute' }], ['fusa', 'Au poil près. C’est très désagréable.', { mood: 'peine' }]], to: 'fin' },
    fin: { say: [['fusa', 'J’ai pris douze ryôs d’acompte. On livre ce qui est payé. Allez chercher les morceaux. Et une aiguille chez Hokusen, les miennes cassent dans le verre.']] },
  } },
  'suna.tapis.ourlet': { who: 'kichi', start: 'a', nodes: {
    a: {
      say: [
        ['fusa', 'Votre point est trop large.'],
        ['kichi', 'C’est pour que ça respire.'],
        ['fusa', 'C’est une bannière, pas un poumon.', { mood: 'colère' }],
        ['kichi', 'Dis à l’autre côté de la rue qu’elle me pique.'],
        ['hero', 'Elle est assise contre vous.'],
        ['kichi', 'Alors dis-le doucement.', { mood: 'ruse' }],
        ['fusa', 'Passez le fil à en face.'],
        ['hero', 'C’est où, en face, maintenant ?'],
        ['fusa', 'C’est elle. Où qu’elle s’assoie.'],
      ],
      pick: [
        { text: 'Une fois finie, on la livre à qui ?', to: 'qui' },
        { text: '[Approcher la lampe]', to: 'lampe' },
      ],
    },
    qui: {
      say: [
        ['fusa', 'Il n’y a pas de nom. Pas de date non plus. J’ai cherché.', { mood: 'peine', if: sansEau }],
        ['kichi', 'Il y a juste « vite ».', { mood: 'peine', if: sansEau }],
        ['fusa', 'À la stèle. En retard. Je n’ai jamais livré en retard de ma vie.', { mood: 'peine', if: eau }],
        ['kichi', 'Elle va me faire une de ces têtes.', { mood: 'joie', if: eau }],
        ['fusa', 'Nous faire.', { mood: 'peine', if: eau }],
      ],
      to: 'fin',
    },
    lampe: {
      say: [
        ['kichi', 'Elle a les yeux rouges.'],
        ['fusa', 'C’est la lampe.', { mood: 'colère' }],
        ['kichi', 'Je la surveille du matin au soir. Je sais ce que fait la lampe.', { mood: 'peine' }],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['kichi', 'Fusa.', { shot: 'close' }],
        ['fusa', 'Quoi ?', { mood: 'peur' }],
        ['kichi', 'Rien. Je vérifiais que je le savais encore.', { mood: 'doute' }],
        ['fusa', 'Ne recommencez pas. Vous avez sauté un point.', { mood: 'peine' }],
      ],
    },
  } },

  // Après les noms, la bannière a une destinataire. On coud une bouche tant que l'eau n'est pas venue.
  'suna.tapis.stele': { who: 'neri', start: 'a', nodes: {
    a: {
      say: [
        ['fusa', 'Mademoiselle. Livraison. Nous avons dix ans de retard.'],
        ['neri', 'J’ai rien commandé.', { mood: 'doute' }],
        ['kichi', 'Toi, non. Ta mère est passée la prendre, le dernier matin. Je lui ai dit : samedi.', { mood: 'peine' }],
        ['fusa', 'Je lui ai dit samedi aussi.', { mood: 'peine', shot: 'close' }],
        ['neri', 'Donc vous étiez d’accord sur un truc.', { mood: 'doute' }],
        ['kichi', 'Ne le répète à personne.', { mood: 'ruse' }],
        ['neri', 'Déroulez. Plus haut. Il est pas mal, ce bleu. Y a un fil qui dépasse.'],
        ['fusa', 'Ne tirez pas !', { mood: 'peur' }],
        ['neri', 'C’est la bouche cousue. On la coud tant que l’eau est pas venue.', { mood: 'doute' }],
        ['neri', 'Elle est venue.', { mood: 'peine', shot: 'wide' }],
      ],
      pick: [
        { text: '[Tirer le fil avec elle]', to: 'avec' },
        { text: '[Tenir la toile et la laisser tirer]', to: 'seule' },
      ],
    },
    avec: { say: [['neri', 'Doucement. C’est du verre, ça coupe. Tu tires comme on ouvre un paquet. Voilà. Encore.', { mood: 'joie' }]], to: 'fil' },
    seule: { say: [['neri', 'Il accroche un peu, tous les trois tours. C’est elle qui l’a étiré, ce fil. Elle parlait en travaillant, et ça se voit.', { mood: 'peine', shot: 'close' }]], to: 'fil' },
    fil: {
      say: [
        ['hero', 'À gauche, les croix sont parties d’un coup. À droite, elles tiennent.', { shot: 'wide' }],
        ['kichi', 'Elle m’avait demandé des points lâches. J’ai cru que c’était pour aller plus vite.', { mood: 'peine' }],
        ['fusa', 'À moi aussi. J’ai répondu que je ne vendais pas de travail lâche.', { mood: 'colère' }],
        ['fusa', 'Donnez-moi les ciseaux. Ceux-là, c’est à moi de les défaire.', { mood: 'peine', shot: 'close' }],
        ['neri', 'Prenez votre temps. Enfin, pas dix ans.', { mood: 'joie' }],
        ['fusa', 'Et je vous livre quoi, alors ? Un drap ?', { mood: 'peur' }],
        ['neri', 'Un drap avec des trous d’aiguille. Accrochez-le au milieu de votre rue. Que ça vous fasse de l’ombre à toutes les deux.', { mood: 'joie' }],
      ],
      do: { bond: ['neri', 1] },
    },
  } },

  // 6. Une note de trop : un homme qui veut dormir, et surtout pas savoir.
  'suna.note.shirabe': { who: 'shirabe', start: 'a', nodes: {
    a: {
      say: [
        ['shirabe', 'Treize.'],
        ['hero', 'Bonjour.'],
        ['shirabe', 'Chut. Treize. L’orgue a treize tuyaux. Je les recompte depuis l’aube.', { mood: 'colère' }],
        ['shirabe', 'Depuis que la cloche s’est tue, je dormais. Trois nuits de suite, comme un sac. J’avais oublié comme c’est bien.', { mood: 'épuisé', if: { flag: 'cloche.suna' } }],
        ['shirabe', 'Et la nuit, j’en entends quatorze. Un la, trop grave. Il attend que je m’endorme, et il joue.', { mood: 'peur', if: { not: 'cloche.suna' } }],
        ['shirabe', 'Et voilà le quatorzième. Un la, trop grave. Il attend que je m’endorme, et il joue.', { mood: 'peur', if: { flag: 'cloche.suna' } }],
        ['shirabe', 'Ta semelle grince en fa. J’ai déjà quelqu’un en fa, dans cet escalier. Il me suffit.', { mood: 'épuisé' }],
      ],
      pick: [
        { text: 'Vous avez essayé des bouchons ?', to: 'bouchons' },
        { text: 'Depuis quand ?', to: 'quand' },
      ],
    },
    bouchons: { say: [['shirabe', 'Oui. J’entends les bouchons.', { mood: 'épuisé' }]], to: 'offre' },
    quand: {
      say: [
        ['shirabe', 'Depuis la nuit où toute la ville a si bien dormi. Une grosse note, très loin, et mes tuyaux ont répondu. Au matin, il y en avait un de trop.', { mood: 'peur', if: { not: 'cloche.suna' } }],
        ['shirabe', 'Depuis la vague. Elle a secoué l’escalier jusqu’à la cave. Au matin, il y en avait un de trop.', { mood: 'peur', if: { flag: 'cloche.suna' } }],
      ],
      to: 'offre',
    },
    offre: {
      say: [
        ['shirabe', 'Tu as des jambes et une clochette juste. Trouve d’où il vient. Et ne me le dis pas tout de suite.', { mood: 'doute' }],
      ],
      pick: [
        { text: '[Retirer la chaussure qui grince]', to: 'oui' },
        { text: 'Dormez un peu, on verra après.', to: 'non' },
      ],
    },
    oui: { say: [['shirabe', 'Ah. Merci. Commence par les petits. Ils mentent moins.', { mood: 'joie' }]], do: { start: 'suna.note' } },
    non: { say: [['shirabe', 'On me dit ça depuis trente ans, toujours sur le même si bémol. C’est la note des gens qui dorment.', { mood: 'épuisé' }]] },
  } },
  'suna.note.quatorze': { who: 'shirabe', start: 'a', nodes: {
    a: {
      say: [
        ['shirabe', 'Treize.'],
        ['hero', 'Quatorze.'],
        ['shirabe', 'Recompte.', { mood: 'colère' }],
        ['hero', 'Quatorze. Celui-là n’a pas d’étiquette, et il descend.'],
        ['shirabe', 'Un tuyau d’orgue, ça monte. Donc ce n’en est pas un. Donc treize. Et puis il est bouché, je le dis à tout le monde.', { mood: 'ruse' }],
        ['hero', 'Il souffle. Sa bague de verre est fendue.'],
        ['shirabe', 'L’air sort froid. Il sent le sable mouillé.', { mood: 'peur', shot: 'close' }],
      ],
      pick: [
        { text: 'J’ai une lampe. On regarde ?', to: 'lampe', do: { set: ['suna.note.trou', 'lampe'] } },
        { text: '[Parler dans le tuyau]', to: 'parler', do: { set: ['suna.note.trou', 'voix'] } },
      ],
    },
    lampe: {
      say: [
        ['shirabe', 'Éteins-la.', { mood: 'peur' }],
        ['hero', 'Vous ne voulez pas savoir ?'],
        ['shirabe', 'Je veux dormir. C’est un tout autre métier.'],
      ],
      to: 'fin',
    },
    parler: {
      say: [
        ['hero', 'Il y a quelqu’un ?'],
        ['shirabe', 'Tais-toi.', { mood: 'peur' }],
        ['shirabe', 'Une demi-seconde, pour revenir. Tu sais ce qu’il faut creuser, pour une demi-seconde ?', { mood: 'peur', shot: 'wide' }],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['shirabe', 'Oui, on m’a dit, pour la galerie. Tout le monde me raconte. J’ai demandé qu’on arrête.', { mood: 'épuisé', if: { flag: 'cloche.suna' } }],
        ['shirabe', 'Porte la bague à Hokusen. Qu’il me fasse la même. Et qu’il ne pose pas de questions. Il ne sait pas faire, mais demande-lui.'],
      ],
    },
  } },
  'suna.note.bague': { who: 'hokusen', start: 'a', nodes: {
    a: {
      say: [
        ['hokusen', 'Qui a fait ça ?'],
        ['hero', 'Shirabe demande qu’on ne pose pas de questions.'],
        ['hokusen', 'Une bague de rien. Dix hivers en plein courant d’air, sans colle. Qui a fait ça ?', { mood: 'colère' }],
        ['hero', 'Je ne sais pas.', { if: sansEau }],
        ['hero', 'Vous le savez très bien.', { if: eau }],
        ['hokusen', 'Elle me l’avait montrée. J’ai dit : dans une semaine, elle est par terre.', { mood: 'peine', shot: 'close', if: eau }],
        ['hokusen', 'Tiens la canne. Tourne. Comme une clé, dans la porte de quelqu’un qui dort.'],
      ],
      pick: [
        { text: '[Tourner plus lentement]', to: 'lent' },
        { text: 'Vous pouvez faire la même ?', to: 'meme' },
      ],
    },
    lent: {
      say: [
        ['hokusen', 'Tu ne l’as pas cassée.', { mood: 'doute' }],
        ['hero', 'C’est un compliment ?'],
        ['hokusen', 'Il fait combien, dehors ?'],
        ['hero', 'Quarante degrés.'],
        ['hokusen', 'Alors non. Je les fais en hiver.', { mood: 'ruse' }],
      ],
      to: 'fin',
    },
    meme: { say: [['hokusen', 'Non. Je la ferai ronde, et elle fermera. Je suis le meilleur de la rue. Je suis bien placé pour voir l’écart.', { mood: 'peine', shot: 'close' }]], to: 'fin' },
    fin: {
      say: [
        ['hokusen', 'Dis-lui que je n’ai rien demandé.'],
        ['hero', 'Vous avez demandé deux fois.'],
        ['hokusen', 'La même. Ça compte pour une.', { mood: 'ruse' }],
      ],
    },
  } },
  'suna.note.berceuse': { who: 'shirabe', start: 'a', nodes: {
    a: {
      say: [
        ['shirabe', 'Tu entends ?'],
        ['hero', 'Non.'],
        ['shirabe', 'Voilà. Treize tuyaux, tous justes. C’est insupportable.', { mood: 'colère' }],
        ['shirabe', 'J’attends l’autre. Il ne vient pas. Je me suis relevé deux fois pour voir s’il allait bien.', { mood: 'épuisé' }],
        ['shirabe', 'Tu as regardé, au fond, pendant que je posais la bague ?', { mood: 'peur', shot: 'close' }],
      ],
      pick: [
        { text: 'Un peu.', to: 'peu' },
        { text: 'Non. J’ai fermé les yeux.', to: 'ferme' },
      ],
    },
    peu: {
      say: [
        ['shirabe', 'Ne raconte pas. Dis-moi seulement si c’est grand.', { mood: 'peur' }],
        ['hero', 'Très.'],
        ['shirabe', 'Alors c’est normal qu’il soit grave.', { mood: 'peine' }],
      ],
      to: 'fin',
    },
    ferme: { say: [['shirabe', 'Mi bémol. C’est un mensonge très poli. Merci.', { mood: 'joie' }]], to: 'fin' },
    fin: {
      say: [
        ['shirabe', 'J’ai desserré la bague d’un quart de tour. Il est revenu, tout petit. J’ai écrit autour.', { mood: 'ruse' }],
        ['shirabe', 'En haut de la page, j’ai mis : « à jouer sans lampe ».', { mood: 'joie', if: { is: ['suna.note.trou', 'lampe'] } }],
        ['shirabe', 'Il y a une demi-seconde de silence au milieu. Elle est de toi.', { mood: 'joie', if: { is: ['suna.note.trou', 'voix'] } }],
        ['hero', 'Et les treize autres ?'],
        ['shirabe', 'Ils ne le corrigent pas. Ils font le tour. Comme à la soupe, quand on met une chaise de plus et que personne ne demande pour…', { mood: 'calme', shot: 'wide', if: sansEau }],
        ['shirabe', 'Ils ne le corrigent pas. Elle le ratait toujours un peu, son la. Alors ils se poussent. Comme sur un banc, quand…', { mood: 'calme', shot: 'wide', if: eau }],
      ],
      pick: [
        { text: '[Repartir en chaussettes]', do: { bond: ['shirabe', 1] } },
        { text: 'Pour qui ?', to: 'dort', if: sansEau },
        { text: 'Quand quoi ?', to: 'dort', if: eau },
      ],
    },
    dort: { say: [['shirabe', 'La.', { mood: 'calme' }]], do: { bond: ['shirabe', 1] } },
  } },

  // 7. Troisième marche : une lettre sans adresse, une faute laissée exprès.
  'suna.marche.okume': { who: 'okume', start: [{ if: eau, to: 'tard' }, 'a'], nodes: {
    tard: {
      say: [
        ['okume', 'Kanbei n’est toujours pas venu me voir. Et ma troisième marche s’est cassée.', { mood: 'ruse' }],
        ['okume', 'Quelqu’un la répare, une nuit par an. Il ne frappe pas, il ne signe pas. Je me demande bien qui.', { mood: 'ruse' }],
        ['hero', 'C’est Kanbei.'],
        ['okume', 'Tu n’as aucune preuve. J’ai une lettre pour lui. Enfin, pour « celui qui répare la marche ». C’est une proposition relative, et elle est impeccable.'],
      ],
      pick: [
        { text: 'Toujours la troisième ?', to: 'casse' },
        { text: 'Dites-lui bonjour en plein jour.', to: 'jour' },
      ],
    },
    jour: { say: [['okume', 'Il saurait que je sais. Il ne reviendrait plus. On n’interrompt pas un élève qui fait enfin ses devoirs tout seul.', { mood: 'peine', shot: 'close' }]], to: 'offre' },
    a: {
      say: [
        ['okume', 'Tu es du courrier ? Tu penches à gauche, c’est bien cela. J’ai une lettre.'],
        ['okume', 'Un galon. On a donc fini par relire ta copie.', { mood: 'ruse', if: { rank: 2 } }],
        ['hero', '« À celui qui répare la marche. » C’est pas une adresse.'],
        ['okume', '« Ce n’est pas. » C’est une proposition relative, et elle est impeccable.', { mood: 'colère' }],
        ['okume', 'Chaque année, ma troisième marche se casse, et une nuit, quelqu’un la refait. Il ne frappe pas, il ne signe pas. Je voudrais le remercier.'],
      ],
      pick: [
        { text: 'Toujours la troisième ?', to: 'casse' },
        { text: 'Quelqu’un vient la nuit, et vous dormez ?', to: 'nuit' },
      ],
    },
    casse: {
      say: [
        ['okume', 'C’est le gel.'],
        ['hero', 'Il ne gèle jamais, ici.'],
        ['okume', 'Alors c’est le manque de gel.', { mood: 'peur' }],
      ],
      to: 'offre',
    },
    nuit: { say: [['okume', 'Je n’ai pas dit que je dormais. Il tient ses clous dans la bouche. Il en prend toujours un de trop, et il le remporte.', { mood: 'joie' }]], to: 'offre' },
    offre: {
      say: [['okume', 'J’ai corrigé cette lettre trois fois. Il reste une faute, à la deuxième ligne. Elle est pour lui.', { mood: 'ruse' }]],
      pick: [
        { text: '[Glisser la lettre dans la sacoche]', to: 'oui' },
        { text: 'Je cherche déjà quelqu’un, en ce moment.', to: 'non', if: { not: 'cloche.kiri' } },
        { text: 'Je ne porte plus les lettres sans adresse.', to: 'non', if: { flag: 'cloche.kiri' } },
      ],
    },
    oui: { say: [['okume', 'Demande aux voisins. Chez eux aussi, des choses se réparent. Ils disent que c’est le vent.']], do: { start: 'suna.marche' } },
    non: { say: [['okume', 'Alors repasse. La marche ne se sauvera pas, c’est même tout ce qu’on lui demande.']] },
  } },
  'suna.marche.rodeur': { who: 'okume', start: 'a', nodes: {
    a: {
      say: [
        ['okume', 'Qui as-tu jeté dans mes géraniums ?', { mood: 'colère' }],
        ['hero', 'Deux voleurs de paillassons. Un par pot.'],
        ['okume', 'Et qu’ont-ils dit ?'],
        ['hero', '« C’est pas moi. » Et le guetteur : « J’ai rien vu. »'],
        ['okume', 'Deux négations, aucune de complète. Ce n’est ni l’un ni l’autre.', { mood: 'ruse' }],
        ['okume', 'Tu as fait beaucoup de bruit. Celui de la marche ne viendra plus, cette nuit.', { mood: 'peur', shot: 'close' }],
      ],
      pick: [
        { text: 'Vous aviez laissé la lampe pour lui.', to: 'lampe' },
        { text: '[Remettre les géraniums en pot]', to: 'pot' },
      ],
    },
    lampe: {
      say: [
        ['okume', 'Je lisais.', { mood: 'colère' }],
        ['hero', 'Votre livre est à l’envers.'],
        ['okume', 'C’est un exercice.', { mood: 'peur' }],
      ],
      to: 'fin',
    },
    pot: { say: [['okume', 'Tu les étrangles. Les morceaux de marche au fond, les plus vieux d’abord. Quoi ?', { mood: 'peine' }]], to: 'fin' },
    fin: { say: [['okume', 'J’éteins. Il croira que je dors. Toi, derrière le muret. Et si l’on te parle, fais des phrases entières.']] },
  } },
  'suna.marche.kanbei': { who: 'kanbei', start: 'a', nodes: {
    a: {
      say: [
        ['kanbei', 'Bonsoir.', { mood: 'peur', shot: 'wide' }],
        ['hero', 'Vous avez un clou dans la bouche.'],
        ['kanbei', 'Excusez-moi.'],
        ['kanbei', 'Elle tombait.', { mood: 'doute' }],
        ['hero', 'J’ai une lettre pour vous.'],
        ['kanbei', 'Elle est adressée à quelqu’un.'],
        ['hero', 'À celui qui répare la marche.'],
        ['kanbei', 'Alors il faut le trouver.', { mood: 'peur' }],
        ['hero', 'Vous cachez le marteau dans votre dos.'],
        ['kanbei', 'Oui.', { mood: 'peine', shot: 'close' }],
        ['hero', 'C’est encore une de vos vingt-trois maisons ?', { if: { all: [{ done: 'suna.tasses' }, { not: 'cloche.suna' }] } }],
        ['kanbei', 'C’est une marche. S’il vous plaît.', { mood: 'peur', if: { all: [{ done: 'suna.tasses' }, { not: 'cloche.suna' }] } }],
        ['kanbei', 'Le jour, on me regarde. La nuit, je peux travailler.', { mood: 'peine', if: { flag: 'cloche.suna' } }],
        ['kanbei', 'Tenez la lampe plus bas. Elle descend en posant le pied gauche. C’est ce bord-là qui doit tenir.'],
        ['hero', 'Comme ça ?'],
        ['kanbei', 'Je vous demande de n’avoir vu personne.', { mood: 'peur' }],
      ],
      pick: [
        { text: 'Je n’ai vu personne.', to: 'garder', do: { set: ['suna.marche.secret', 'garder'] } },
        { text: 'Elle voudrait vous dire merci.', to: 'dire', do: { set: ['suna.marche.secret', 'dire'] } },
      ],
    },
    garder: { say: [['kanbei', 'Merci. Il reste un clou. Vous pouvez poser la lettre sur la marche. Quelqu’un la prendra.']] },
    dire: {
      say: [
        ['kanbei', 'Je ne saurais pas où mettre mes mains.', { mood: 'peur' }],
        ['kanbei', 'Laissez la lettre sur la marche. Et laissez-moi le temps d’arriver au coin de la rue.', { mood: 'épuisé' }],
      ],
    },
  } },
  'suna.marche.marteau': { who: 'okume', start: [{ if: { is: ['suna.marche.secret', 'garder'] }, to: 'garder' }, 'dire'], nodes: {
    garder: {
      say: [
        ['okume', 'Eh bien ? Qui est-ce ?'],
        ['hero', 'Je n’ai vu personne.'],
        ['okume', 'Sujet, verbe, négation entière. C’est un très beau mensonge.', { mood: 'joie' }],
      ],
      to: 'lettre',
    },
    dire: {
      say: [
        ['hero', 'C’est Kanbei. Le maître des eaux.'],
        ['okume', 'Plus bas !', { mood: 'peur' }],
        ['hero', 'Il n’y a personne.'],
        ['okume', 'La voisine arrose. Elle arrosait déjà hier, la même plante. Avant midi, toute la rue lui aura fait des biscuits.', { mood: 'colère', if: sansEau }],
        ['okume', 'La voisine arrose. Avant midi, toute la rue saura qui répare ses portes. La moitié voudra les démonter.', { mood: 'peur', if: eau }],
        ['okume', 'Je t’avais confié une lettre. Je ne t’avais pas demandé un nom.', { mood: 'épuisé' }],
      ],
      to: 'lettre',
    },
    lettre: {
      say: [
        ['okume', 'Donne. Il a trouvé la faute. Au crayon, pour ne pas me vexer.', { mood: 'joie' }],
        ['okume', 'Et en dessous : « Je vous en pris. » Avec un s.', { mood: 'doute' }],
        ['hero', 'Il s’est trompé.'],
        ['okume', 'Je l’ai eu trois ans au premier rang. Il ne se trompait pas.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: 'Vous saviez que c’était lui.', to: 'savait' },
        { text: 'Il ne gèle jamais, ici.', to: 'gel' },
      ],
    },
    savait: { say: [['okume', 'Depuis la deuxième année. Il tousse au quatrième clou. Il toussait déjà pendant les dictées.', { mood: 'joie' }]], to: 'fin' },
    gel: { say: [['okume', 'Tu insistes. C’est bien. Plus personne n’insiste.', { mood: 'ruse' }]], to: 'fin' },
    fin: {
      say: [
        ['okume', 'Une année, elle a tenu. Pas une fissure. J’ai laissé la lampe jusqu’en décembre.', { mood: 'peine' }],
        ['hero', 'Il n’est pas venu.'],
        ['okume', 'Au printemps, je me suis acheté un marteau.', { mood: 'calme', shot: 'close' }],
      ],
      do: { bond: ['okume', 1] },
    },
  } },

  // 8. Comédie en trois actes : une farce, un dragon qui a ses raisons, un geste du pouce.
  'suna.theatre.monpei': { who: 'monpei', start: [{ if: eau, to: 'tard' }, 'a'], nodes: {
    a: {
      say: [
        ['monpei', 'Ne bougez plus ! Cette façon d’entrer. On dirait quelqu’un qui cherche une porte. C’est exactement le rôle.', { mood: 'joie' }],
        ['hero', 'Quel rôle ?'],
        ['monpei', '« Le Trou », comédie en trois actes. Un homme creuse pour trouver de l’eau. Il trouve du sable. C’est irrésistible.'],
        ['hero', 'Et à la fin ?'],
        ['monpei', 'Encore du sable !', { mood: 'joie' }],
        ['monpei', 'Ma dernière comédie, un canard perd son chapeau : ils pleurent. Celle d’avant, un homme glisse sur un melon : ils pleurent avant qu’il glisse.', { mood: 'colère' }],
      ],
      pick: [
        { text: 'Et moi, je fais quoi ?', to: 'role' },
        { text: 'Pourquoi ils pleurent ?', to: 'pleurs' },
      ],
    },
    tard: {
      say: [
        ['monpei', 'Ne bougez plus ! Cette façon d’entrer. On dirait quelqu’un qui cherche une porte. C’est exactement le rôle.', { mood: 'joie' }],
        ['hero', 'Quel rôle ?'],
        ['monpei', '« Le Trou », tragédie en trois actes. Un homme creuse pour trouver de l’eau. Je l’avais écrite pour rire. On aurait pu me prévenir !', { mood: 'colère' }],
        ['monpei', 'J’ai ôté le seau de sable. J’ai ôté le melon. J’ai gardé le dragon, il était payé. J’ai joué ça hier, avec un respect ! Une lenteur !', { mood: 'peine' }],
        ['hero', 'Et ils ont pleuré.'],
        ['monpei', 'Ils ont ri. Okume a ri ! Elle s’est retenue au rideau, et le rideau n’a pas tenu !', { mood: 'colère' }],
      ],
      pick: [
        { text: 'Et moi, je fais quoi ?', to: 'role' },
        { text: 'Pourquoi ils rient ?', to: 'rires' },
      ],
    },
    rires: { say: [['monpei', 'Par méchanceté ! Une dame m’a attrapé le bras. « C’est tout à fait lui, il creusait en se plaignant. » Elle riait tellement qu’il a fallu l’asseoir.', { mood: 'peur' }]], to: 'offre' },
    role: { say: [['monpei', 'Le deuxième puisatier. Il se bat, il salue, il descend. Rôle muet. Le public croit toujours que c’est profond.', { mood: 'ruse' }]], to: 'offre' },
    pleurs: { say: [['monpei', 'Par méchanceté ! Un spectateur m’a serré les deux mains. « Merci pour mon frère. » Je me suis renseigné. Il n’a pas de frère.', { mood: 'peur' }]], to: 'offre' },
    'oui-tard': { say: [['monpei', 'C’est celui de Heikichi. Il me l’avait vendu avant de savoir. Il n’ose pas me le réclamer. Il s’excuse au casque, quand il croit que je dors.', { mood: 'peine' }]], do: { start: 'suna.theatre', set: 'suna.theatre.tard' } },
    offre: {
      say: [['monpei', 'On joue ce soir. Il me manque une silhouette. La vôtre penche, c’est parfait.']],
      pick: [
        { text: '[Essayer le casque]', to: 'oui', if: sansEau },
        { text: '[Prendre le casque à deux mains]', to: 'oui-tard', if: eau },
        { text: 'Je préfère applaudir.', to: 'non' },
      ],
    },
    oui: { say: [['monpei', 'Il pèse, hein ? C’est un vrai. L’homme à tout faire me l’a vendu. Il s’est excusé du prix, alors j’ai baissé.', { mood: 'joie' }]], do: { start: 'suna.theatre' } },
    non: { say: [['monpei', 'Tout le monde préfère ! Et à la fin, qui applaudit ? Ma concierge. Elle est sourde.', { mood: 'colère' }]] },
  } },
  'suna.theatre.replique': { who: 'heikichi', start: 'a', nodes: {
    a: {
      say: [
        ['monpei', 'Reprenons. Il a une réplique. Une ! « Je descends avec toi. »'],
        ['heikichi', 'Je… Pardon.', { mood: 'peur' }],
        ['monpei', 'Ce n’est pas le texte !', { mood: 'colère' }],
        ['heikichi', 'Je descends après ?', { mood: 'doute' }],
        ['monpei', '« Avec toi » ! Quatre mots, et il en perd deux !', { mood: 'colère' }],
        ['heikichi', 'Je la sais toute la nuit. Et dès que vous mettez le casque, elle s’en va.', { mood: 'peine' }],
        ['heikichi', 'Le pied va mieux, remarquez. C’est la phrase qui boite.', { mood: 'joie', if: { done: 'suna.lit' } }],
        ['hero', 'C’était le vôtre, ce casque ?', { if: tot('theatre') }],
        ['hero', 'C’est votre casque. Reprenez-le.', { if: tard('theatre') }],
        ['heikichi', 'Il était sous mon lit. Je ne sais pas pourquoi j’en avais un. Je ne descends jamais nulle part.', { mood: 'peine', shot: 'close', if: sansEau }],
        ['heikichi', 'Oui. J’aurais dû l’avoir sur la tête, ce matin-là.', { mood: 'peine', shot: 'close', if: { all: [eau, tot('theatre')] } }],
        ['heikichi', 'Pas ce soir. Ce soir, il descend. Moi, j’aurais dû l’avoir sur la tête, ce matin-là.', { mood: 'peine', shot: 'close', if: tard('theatre') }],
        ['monpei', 'Le salut, maintenant ! Trois coups sur la bouche, et hop, dans le trou. C’est idiot. Je l’ai inventé en me rasant.', { mood: 'joie', if: sansEau }],
        ['monpei', 'Le salut, maintenant ! Trois coups sur la bouche, et dans le trou. Je croyais l’avoir inventé en me rasant. J’en étais très fier.', { mood: 'peine', if: eau }],
        ['heikichi', 'Pas comme ça. Pardon. Avec le pouce. Petit, comme si on fermait un bouton.', { mood: 'doute' }],
        ['monpei', 'Qui est l’auteur, ici ?', { mood: 'colère' }],
        ['heikichi', 'Pas moi. Pardon. C’est mon pouce.', { mood: 'peur' }],
      ],
      pick: [
        { text: 'Remontrez-moi, avec le pouce.', to: 'pouce' },
        { text: 'Dites ce qui vient. On s’arrangera.', to: 'vient' },
      ],
    },
    pouce: {
      say: [
        ['heikichi', 'On ne dit pas le mot, pour l’eau. Pas tant qu’elle ne coule pas. Alors on ferme.', { mood: 'doute' }],
        ['monpei', 'Il ne sait pas quatre mots, et il brode !', { mood: 'colère' }],
      ],
    },
    vient: {
      say: [
        ['heikichi', 'Ce qui vient, c’est « attendez-moi ».', { mood: 'peine', shot: 'close' }],
        ['monpei', 'Ce n’est pas drôle du tout.', { mood: 'doute' }],
      ],
    },
  } },
  'suna.theatre.dragon': { who: 'monpei', start: 'a', nodes: {
    a: {
      say: [
        ['monpei', 'Pas de panique. La panique, c’est moi. Le boulanger refuse de mourir.', { mood: 'peur' }],
        ['monpei', 'Et j’ai repeint l’affiche ce matin ! Depuis les noms, c’est une tragédie ! On aurait pu prévenir l’auteur !', { mood: 'colère', if: { all: [eau, tot('theatre')] } }],
        ['hero', 'Le dragon tombe au premier coup.'],
        ['monpei', 'Sa mère est dans la salle ! Il dit que le dragon a ses raisons. Il a mangé du charbon pour la voix, et c’est un rôle muet !', { mood: 'colère' }],
      ],
      pick: [
        { text: '[Prendre la pioche en carton]', to: 'pioche' },
        { text: 'Et s’il gagne ?', to: 'gagne' },
      ],
    },
    pioche: { say: [['monpei', 'Ses écailles sont en pain cuit trois fois. Visez le ventre, il est resté à la mie.', { mood: 'peur' }]] },
    gagne: { say: [['monpei', 'Alors la pièce s’appelle « Le Dragon », et je repeins l’affiche pendant l’entracte.', { mood: 'épuisé' }]] },
  } },
  'suna.theatre.acte2': { who: 'monpei', start: 'a', nodes: {
    a: {
      say: [
        ['monpei', 'Ils ont ri ! Quand il est tombé, ils ont ri ! Sa mère un peu moins.', { mood: 'joie', if: sansEau }],
        ['monpei', 'Acte deux. Le trou, le salut, la descente. C’est là qu’ils s’écroulent.', { mood: 'joie', if: sansEau }],
        ['monpei', 'Un dragon meurt, et ils rient ! Sa propre mère ! Elle a crié « bien fait » !', { mood: 'colère', if: eau }],
        ['monpei', 'Acte deux. Le trou, le salut, la descente. Au premier gloussement, je rembourse, je ferme et je vends des melons.', { mood: 'peur', if: eau }],
      ],
      pick: [
        { text: '[Saluer comme Monpei, très large]', to: 'large', do: { set: ['suna.theatre.salut', 'large'] } },
        { text: '[Saluer comme Heikichi, avec le pouce]', to: 'pouce', do: { set: ['suna.theatre.salut', 'pouce'] } },
      ],
    },
    large: {
      say: [
        ['monpei', 'Un coup. Ils rient. Deux coups. Ils rient encore. Trois…', { mood: 'joie', if: sansEau }],
        ['monpei', 'Un coup. Ils rient. Je vais les tuer. Deux coups. Ils rient encore. Trois…', { mood: 'colère', if: eau }],
        ['monpei', 'Pourquoi ils ne rient plus ?', { mood: 'peur', shot: 'wide', if: sansEau }],
        ['monpei', 'Ils ne rient plus. Voilà. C’est ce que je voulais. Pourquoi est-ce que je n’aime pas ça ?', { mood: 'peur', shot: 'wide', if: eau }],
      ],
      to: 'rang',
    },
    pouce: {
      say: [
        ['monpei', 'Trop petit ! On ne voit rien, du troisième rang !', { mood: 'colère' }],
        ['monpei', 'Ils ont vu.', { mood: 'peur', shot: 'wide' }],
      ],
      to: 'rang',
    },
    rang: {
      say: [
        ['monpei', 'Le troisième rang se lève. Ils s’en vont !', { mood: 'colère' }],
        ['hero', 'Ils restent.'],
        ['monpei', 'Qu’est-ce qu’ils font avec leur pouce ?', { mood: 'doute', if: sansEau }],
        ['monpei', 'Tous. Toute la salle, avec le pouce. Je n’ai pas écrit ça.', { mood: 'peine', if: eau }],
        ['masae', 'Toi, le grand, baisse-toi. Je veux le voir descendre.', { mood: 'peine' }],
        ['okume', 'Tais-toi, Masae. On se tait, quand quelqu’un descend.', { mood: 'peine' }],
        ['heikichi', 'Je descends avec toi.', { mood: 'peine', shot: 'close' }],
        ['monpei', 'Il l’a dite. En entier. Pourquoi est-ce que j’ai froid ?', { mood: 'peur', if: sansEau }],
        ['masae', 'Eh bien descends, grand nigaud ! Ils vont croire que tu as encore mal au pied !', { mood: 'joie', if: eau }],
        ['monpei', 'Et là, ils rient. Et ils pleurent. Les deux, dans la même figure. Il faudrait choisir, à la fin !', { mood: 'peur', shot: 'wide', if: eau }],
      ],
    },
  } },
  'suna.theatre.rideau': { who: 'monpei', start: 'a', nodes: {
    a: {
      say: [
        ['monpei', 'Et mon troisième acte ? J’avais un seau de sable au-dessus de la porte !', { mood: 'colère', if: sansEau }],
        ['monpei', 'Et mon troisième acte ? J’avais un monologue de vingt minutes ! Personne n’est redescendu de scène ! Le boulanger distribue le dragon !', { mood: 'colère', if: eau }],
        ['heikichi', 'Pardon. Je voudrais vous racheter le casque. Au même prix. Un peu plus.', { mood: 'peur' }],
        ['monpei', 'Emportez-le ! Il ferait pleurer un boulanger !', { mood: 'colère' }],
        ['heikichi', 'Merci. Il me va encore.', { mood: 'joie' }],
        ['monpei', 'Et vous. Un salut de clown, large comme une porte. Et ils se lèvent.', { mood: 'doute', if: { is: ['suna.theatre.salut', 'large'] } }],
        ['monpei', 'Et vous. Ce pouce. Qui vous a permis, le pouce ? On aurait entendu tomber un cil.', { mood: 'colère', if: { is: ['suna.theatre.salut', 'pouce'] } }],
      ],
      pick: [
        { text: 'Vous pleurez aussi, Monpei.', to: 'pleure' },
        { text: 'Ils se sont levés pour votre pièce.', to: 'leves' },
      ],
    },
    pleure: { say: [['monpei', 'Évidemment ! Je suis le public le plus facile de cette ville !', { mood: 'peine' }]], to: 'fin' },
    leves: { say: [['monpei', 'Au milieu ! On se lève à la fin ! Ils ne savent même pas être émus au bon endroit !', { mood: 'colère' }]], to: 'fin' },
    fin: {
      say: [
        ['monpei', 'Tenez, un billet pour demain. Je la rejoue tous les soirs, jusqu’à ce qu’ils comprennent.'],
        ['monpei', 'Huit rappels. Et pas un sourire. C’était une comédie !', { mood: 'peine', shot: 'close', if: sansEau }],
        ['monpei', 'Huit rappels. Je leur donne une comédie, ils pleurent. Je leur donne une tragédie, ils rient. Qu’est-ce que j’ai écrit, à la fin ? Il faut que je le mette sur l’affiche !', { mood: 'peine', shot: 'close', if: eau }],
      ],
      do: { give: 'theatre-billet' },
    },
  } },
}

// Le lit d'à côté, et la dernière heure de Genta. `voix` : qui parle au bout du dortoir.
const chevet = (voix) => ({ name: 'Genta', objects: [
  { name: 'Pince à linge', hint: 'L’infirmier l’a ramassée entre deux lits. Il n’y a jamais eu de corde.', spot: 'À la tête du lit, à portée du voisin.' },
  { name: 'Deuxième couverture', hint: 'Heikichi dort sous deux couvertures. La seconde n’est pas à lui.', spot: 'Roulée au pied du lit vingt-quatre.' },
  { name: 'Bout de craie', hint: 'Il y a des traits par cinq, sur le mur. Trop pour des jours.', spot: 'Dans la fente du mur, entre les deux lits.' },
  { name: 'Cuvette', hint: 'Tout le monde trébuche dessus, et tout le monde la remet exactement là.', spot: 'À gauche du lit de Heikichi.' },
  { name: 'Jeu de cartes', hint: 'Masae a perdu trois marmites contre un jeu à cinq as.', spot: 'Sous le matelas, côté mur.' },
], echo: [
  ['genta', 'Debout là-dedans. J’ai ronflé pour tout le monde, vous devez être reposés.', { mood: 'joie' }],
  ['heikichi', 'J’arrive. Pardon. J’ai raté la marche, hier soir.', { mood: 'peine' }],
  ['genta', 'Fais voir. Ah oui. On dirait un navet.', { mood: 'ruse' }],
  [voix, 'Genta, on perce ce matin, pas à la retraite ! Il vient, ton voisin ?', { mood: 'joie' }],
  ['genta', voix === 'mayu' ? 'Il garde le lit. Ordre du navet.' : 'Il garde le lit, patronne. Ordre du navet.'],
  [voix, 'Alors tu portes ses seaux. Et lui, il nous doit une tournée.', { mood: 'ruse' }],
  ['genta', 'Bouge pas. On te garde une gorgée. Et profite, pour une fois que tu as la chambre au calme.', { mood: 'joie', shot: 'close' }],
] })

// L'enquête de la rue : mêmes indices, mais la question change quand on sait qui a passé la commande.
const croix = (question, personne) => ({
  question,
  witnesses: [
    { who: 'fusa', talk: 'suna.tapis.temoin-fusa' },
    { who: 'kichi', talk: 'suna.tapis.temoin-kichi' },
    { who: 'monpei', talk: 'suna.tapis.temoin-monpei' },
    { who: 'hokusen', talk: 'suna.tapis.temoin-hokusen' },
  ],
  clues: [
    { id: 'acompte', at: L.s8, name: 'Acompte dans l’ourlet', note: 'Douze ryôs cousus dans un ourlet de Fusa. « Pour aller vite. Merci. » La couture a souvent été rouverte. Il ne manque rien.' },
    { id: 'dessin', at: L.s7, name: 'Moitié de dessin', note: 'Trois moitiés de croix, avec un pli de matelas au milieu. Au dos : « L’autre moitié est en face. »' },
    { id: 'fil', at: L.soukNord, name: 'Bobine bleue', note: 'Du fil de verre, entamé par les deux bouts. L’étiquette dit : « À partager, sans vous battre. »' },
  ],
  lies: [
    { who: 'fusa', clue: 'acompte', reply: 'Bon. On m’a payée d’avance, et je n’ai pas livré. Les douze ryôs, je les découds, je les compte et je les recouds. Tous les ans, au grand ménage.' },
    { who: 'kichi', clue: 'dessin', reply: 'D’accord, j’avais un modèle. Une moitié. Je croyais qu’elle m’avait volé l’autre. Je dors dessus toutes les nuits, j’ai le dos en croix.' },
  ],
  culprits: [
    { who: 'fusa', text: 'Elle a été payée, et elle l’a caché.' },
    { who: 'kichi', text: 'Elle avait un modèle sous son matelas.' },
    { who: 'monpei', text: 'Il a avoué. Avant la question.' },
    { who: 'personne', text: personne },
  ],
  truth: 'personne',
})

// Les accessoires de la pièce qui ne changent pas.
const casque = { at: L.coulisses, name: 'Casque', note: 'Un vrai, avec un H gravé au clou. Pas une bosse. À l’intérieur, un mouchoir plié pour qu’il ne glisse pas.' }
const dragon = { at: L.s10, name: 'Dragon peint', note: 'Trois couches de vert sur un vieux panneau. Dans la gueule, trois croix bleues reviennent quand même.' }

export const quests = {
  'suna.piment': {
    kind: 'side', title: 'Une portion de trop', rank: 'D', if: offerte('arrivee'), from: { who: 'masae', talk: 'suna.piment.masae' },
    hook: 'Masae sert quarante bols par soir. Depuis quelque temps, le compte ne tombe plus juste, et c’est une question de piment. Il lui faut quelqu’un qui sache compter.',
    steps: [
      { kind: 'wait', hour: 0, if: { not: { hour: 0 } }, at: L.soupe, goal: 'Les étals sont fermés, et le piment dort dedans. Attends le jour près de la marmite.' },
      { kind: 'find', if: tot('piment'), goal: 'Suis le piment de Masae à travers le souk.', spots: [
        { at: L.soupe, name: 'Planche aux commandes', note: 'Quarante clous, quarante commandes, et un clou de plus, sans rien. C’est le plus poli de tous.' },
        { at: L.s7, name: 'Sac de piment', note: 'Un sac par mois, payé comptant. Cent vingt reçus, signés Masae. Sur le dernier, la même main a ajouté : « quelle horreur ».' },
        { at: L.s8, name: 'Campement d’un enrhumé', note: 'Un tabouret tourné vers le mur, et trois mouchoirs qui sèchent. Le premier est raide.' },
      ] },
      { kind: 'find', if: tard('piment'), goal: 'Cherche à travers le souk ce qui coupe l’appétit à la main de Masae.', spots: [
        { at: L.soupe, name: 'Planche aux commandes', note: 'Quarante clous, quarante commandes. Le quarante et unième clou est vide. Elle l’a astiqué.' },
        { at: L.s7, name: 'Sac de piment', note: 'Cent vingt reçus, signés Masae, un par mois. Celui-ci est plein à ras bord. Dessus, elle a posé une pierre, pour ne pas le voir.' },
        { at: L.s8, name: 'Campement d’un fidèle', note: 'Un tabouret tourné vers le mur. Trois mouchoirs secs. Une cuillère bien propre, enveloppée dans le quatrième.' },
      ] },
      { kind: 'talk', who: 'heikichi', talk: 'suna.piment.heikichi', at: L.s8, goal: 'Interroge l’homme qui mange face au mur.' },
      { kind: 'wait', hour: 1, at: L.soupe, goal: 'Reviens à la soupe de Masae pour le service du soir.' },
      { kind: 'trial', game: 'banquet', at: L.soupe, goal: 'Tiens le comptoir de Masae pendant qu’elle guette la quarante et unième.', with: { cook: 'masae', guests: [
        'Une soupe sans eau. Vu le prix de l’eau, je m’en tiens à mes principes.',
        'La même chose que mon voisin, mais qu’il ne le sache pas.',
        'Pour ma chamelle. Elle prend comme moi, mais servi en premier.',
        'Rien, j’accompagne. Bien chaud, le rien.',
        'Un bol à emporter, sans le bol. J’ai mes mains, et je cours vite.',
      ] } },
      { kind: 'talk', who: 'masae', talk: 'suna.piment.quarante', goal: 'Compte les bols avec Masae.' },
      { kind: 'find', goal: 'Trouve de quoi asseoir la quarante et unième portion.', spots: [
        { at: L.s7, name: 'Chaise sous les sacs', note: 'Un coussin est ficelé au dossier, trop haut pour quelqu’un de petit. Quand tu la soulèves, de la poussière de pierre tombe des pieds.' },
      ] },
      { kind: 'talk', who: 'masae', talk: 'suna.piment.chaise', goal: 'Rapporte la chaise à Masae.' },
    ],
    reward: { xp: 90, money: 30, give: ['soupe-masae', 2] },
  },
  'suna.chamelle': {
    kind: 'side', title: 'Directrice', rank: 'D', if: offerte('arrivee'), from: { who: 'zenkichi', talk: 'suna.chamelle.zenkichi' },
    hook: 'Tous les matins, la chamelle de Zenkichi quitte le camp pour une porte du souk, toujours la même. Depuis hier, la porte leur fait un procès. Zenkichi n’ose pas aller voir.',
    steps: [
      { kind: 'wait', hour: 0, if: { not: { hour: 0 } }, at: L.camp, goal: 'Directrice ne part qu’au matin. Attends-la au camp des chameliers, sans la regarder dormir.' },
      { kind: 'trial', game: 'race', at: L.abreuvoir, goal: 'Suis Directrice à travers le souk avant qu’elle ne te sème.' },
      { kind: 'find', goal: 'Fouille le quartier de la porte basse, là où Directrice s’est arrêtée.', spots: [
        { at: L.porteBasse, name: 'Seuil creusé', note: 'La pierre est usée en quatre endroits, trop ronds pour des sandales.' },
        { at: L.s7, name: 'Fenêtre de derrière', note: 'Une baignoire de pierre, très longue. Un pain de savon neuf. Un brin de foin dans la bonde.' },
        { at: L.jarres, name: 'Plainte affichée', note: 'Collée à hauteur d’animal, par correction. « Grief numéro un : elle me regarde comme si j’étais en retard. »' },
      ] },
      { kind: 'talk', who: 'gonza', talk: 'suna.chamelle.gonza', at: L.porteBasse, goal: 'Frappe chez le plaignant.' },
      { kind: 'fight', foe: 'suna.huissier', at: L.duelPorteBasse, goal: 'Empêche l’huissier d’expulser une chamelle.' },
      { kind: 'walk', who: 'zenkichi', at: { ...L.souk, ahead: 0, side: -90, name: 'Entrée du souk' }, to: L.porteBasse, if: eau, goal: 'Zenkichi est venu jusqu’à l’entrée du souk, et il n’ose plus avancer. Amène-le devant la porte basse.', lines: [
        ['zenkichi', 'J’ai mis la chemise propre. C’est ridicule.', { mood: 'peur' }],
        ['hero', 'C’est un capitaine de la garde. Il est énorme.'],
        ['zenkichi', 'Énorme. Bon. Attends, il faut que je soupire.', { mood: 'peine' }],
        ['zenkichi', 'Ah. Voilà. Et elle, elle avait l’air comment, devant lui ?'],
        ['hero', 'Elle regardait derrière lui.'],
        ['zenkichi', 'Derrière lui. Oui. C’est là que l’autre devait poser son sac.', { mood: 'peine' }],
        ['zenkichi', 'Le marchand répétait qu’elle n’était à personne. Il a écrit les papiers devant elle. J’ai payé le double, pour qu’il se taise. Elle écoutait.', { mood: 'peine' }],
      ] },
      { kind: 'walk', who: 'zenkichi', at: { ...L.souk, ahead: 0, side: -90, name: 'Entrée du souk' }, to: L.porteBasse, if: sansEau, goal: 'Zenkichi est venu jusqu’à l’entrée du souk, et il n’ose plus avancer. Amène-le devant la porte basse.', lines: [
        ['zenkichi', 'J’ai mis la chemise propre. C’est ridicule.', { mood: 'peur' }],
        ['hero', 'C’est un capitaine de la garde. Il est énorme.'],
        ['zenkichi', 'Énorme. Bon. Attends, il faut que je soupire.', { mood: 'peine' }],
        ['zenkichi', 'Ah. Voilà. Et elle, elle avait l’air comment, devant lui ?'],
        ['hero', 'Elle regardait derrière lui.'],
        ['zenkichi', 'Donc ce n’est pas lui !', { mood: 'joie' }],
        ['zenkichi', 'Le marchand répétait qu’elle n’était à personne. Il a écrit les papiers devant elle. J’ai payé le double, pour qu’il se taise. Elle écoutait.', { mood: 'peine' }],
      ] },
      { kind: 'talk', who: 'gonza', talk: 'suna.chamelle.table', at: L.porteBasse, goal: 'Fais asseoir tout le monde à la même table.' },
    ],
    reward: { xp: 80, money: 25 },
  },
  'suna.lit': {
    kind: 'side', title: 'Vingt-quatre lits', rank: 'C', if: offerte('atelier'), from: { who: 'sawa', talk: 'suna.lit.sawa' },
    hook: 'Vingt-quatre lits, un seul dormeur, et la soigneuse a parié sur son pied. Elle préférerait que tu gagnes à sa place.',
    steps: [
      { kind: 'wait', hour: 0, if: { not: { hour: 0 } }, at: L.soins, goal: 'Sawa ne réveille personne pour un pied qui va bien. Attends le matin devant la Maison des soins.' },
      { kind: 'talk', who: 'suna.heikichi-banc', talk: 'suna.lit.banc', at: L.soinsBanc, goal: 'Assieds-toi à côté du patient qui s’excuse.' },
      { kind: 'wait', hour: 2, at: L.dortoir, goal: 'Reviens au dortoir de la garde à l’heure où Heikichi ne dort pas.' },
      { kind: 'talk', who: 'heikichi', talk: 'suna.lit.citerne', at: L.margelle, goal: 'Suis la lanterne de Heikichi jusqu’à la Grande citerne.' },
      { kind: 'trial', game: 'fantome', at: L.dortoir, if: sansEau, goal: 'Remets à leur place les affaires du lit d’à côté.', with: chevet('mayu-voix') },
      { kind: 'trial', game: 'fantome', at: L.dortoir, if: eau, goal: 'Remets à leur place les affaires du lit de Genta.', with: chevet('mayu') },
      { kind: 'wait', hour: 0, at: L.soins, goal: 'Sawa prend son service au matin. Attends-la devant la Maison des soins.' },
      { kind: 'talk', who: 'sawa', talk: 'suna.lit.diagnostic', at: L.soins, goal: 'Rapporte la pince à linge à Sawa.' },
      { kind: 'wait', hour: 2, at: L.dortoir, goal: 'Retourne au dortoir à l’heure du coucher.' },
      { kind: 'talk', who: 'heikichi', talk: 'suna.lit.nuit', at: L.dortoir, goal: 'Demande à Heikichi s’il a sommeil.' },
    ],
    reward: { xp: 100, money: 35 },
  },
  'suna.menteurs': {
    kind: 'side', title: 'Le concours de mensonges', rank: 'D', if: offerte('atelier'), from: { who: 'tobio', talk: 'suna.menteurs.tobio' },
    hook: 'Ce soir, à la foire, on couronne le plus gros menteur de la ville. Tobio veut gagner. Il jure que non.',
    steps: [
      { kind: 'wait', hour: 0, if: { not: { hour: 0 } }, at: L.toitTobio, goal: 'La nuit, personne n’écoute mentir. Attends le jour sous le perchoir de Tobio.' },
      { kind: 'walk', who: 'tobio', to: L.perron, goal: 'Laisse Tobio t’essayer ses mensonges jusqu’au perron d’Okume.', lines: [
        ['tobio', 'Cette maison-là, elle a quarante-trois étages. Ils sont dessous.', { mood: 'ruse' }],
        ['hero', 'Un étage, ça suffit.'],
        ['tobio', 'Avec un seul, personne s’arrête.'],
        ['tobio', 'Et là, c’est un type qui a épousé un puits. Ils ont eu trois seaux.', { mood: 'joie' }],
        ['hero', 'Celui-là est bon.'],
        ['tobio', 'C’est parce que c’est vrai.'],
        ['hero', 'Tobio.'],
        ['tobio', 'Deux seaux.', { mood: 'ruse' }],
      ] },
      { kind: 'talk', who: 'okume', talk: 'suna.menteurs.okume', goal: 'Fais corriger le mensonge par Okume.' },
      { kind: 'talk', who: 'shirabe', talk: 'suna.menteurs.shirabe', at: L.hamac, goal: 'Fais écouter le mensonge à Shirabe.' },
      { kind: 'trial', game: 'tournoi', at: L.foire, goal: 'Bats Tobio aux stands de la foire en attendant le concours.', with: { rival: 'tobio', stands: ['anneaux', 'lanternes', 'bras'] } },
      { kind: 'wait', hour: 1, at: L.foire, goal: 'Garde une place au premier rang jusqu’au soir.' },
      { kind: 'talk', who: 'monpei', talk: 'suna.menteurs.concours', at: L.foire, goal: 'Écoute les menteurs.' },
      { kind: 'go', at: L.jarres, leave: true, goal: 'Va remplir la gourde au robinet du souk.' },
      { kind: 'talk', who: 'tobio', talk: 'suna.menteurs.gourde', goal: 'Rapporte la gourde à Tobio.' },
    ],
    reward: { xp: 90, money: 30 },
  },
  'suna.tapis': {
    kind: 'side', title: 'En face', rank: 'C', if: offerte('arrivee'), from: { who: 'fusa', talk: 'suna.tapis.fusa' },
    hook: 'Une rue de quatre pas, deux marchandes de tapis qui ne se parlent plus, une lettre à livrer. D’ici, la destinataire te fait coucou.',
    steps: [
      { kind: 'wait', hour: 0, if: { not: { hour: 0 } }, at: L.souk, goal: 'Le souk dort. Attends que les deux tapis se déroulent, chacun de son côté de la rue.' },
      { kind: 'talk', who: 'kichi', talk: 'suna.tapis.lettre', goal: 'Livre la sommation de l’autre côté de la rue.' },
      { kind: 'trial', game: 'enquete', at: L.souk, if: sansEau, goal: 'Découvre qui a copié les trois croix.', with: croix('Qui a copié le motif aux trois croix ?', 'Un seul dessin, coupé en deux par le client.') },
      { kind: 'trial', game: 'enquete', at: L.souk, if: eau, goal: 'Découvre laquelle des deux Mayu avait choisie.', with: croix('À laquelle des deux Mayu a-t-elle confié les trois croix ?', 'Aux deux. Un seul dessin, qu’elle a coupé par le milieu.') },
      { kind: 'talk', who: 'suna.fusa-verdict', talk: 'suna.tapis.verdict', at: L.souk, goal: 'Annonce le verdict au milieu de la rue.' },
      { kind: 'find', goal: 'Réunis les deux moitiés et de quoi les coudre.', spots: [
        { at: L.tapisFusa, name: 'Moitié droite', note: 'Roulée au fond d’un coffre, avec une étiquette : « invendable ». Elle a été repassée ce mois-ci.' },
        { at: L.tapisKichi, name: 'Moitié gauche', note: 'Sous trois coussins. Kichi dit que c’est tombé là. L’accroc est reprisé si finement qu’il faut le chercher avec l’ongle.' },
        { at: L.etabli, name: 'Aiguille de verre', note: 'Hokusen l’avait dans sa poche de poitrine. Il ne sait plus depuis quand. Il demande qu’on la lui rende.' },
      ] },
      { kind: 'wait', hour: 2, at: L.souk, goal: 'Reviens dans le souk quand les étals sont fermés.' },
      { kind: 'talk', who: 'suna.kichi-ourlet', talk: 'suna.tapis.ourlet', at: L.souk, goal: 'Tiens la lampe entre les deux couturières.' },
      { kind: 'talk', who: 'neri', talk: 'suna.tapis.stele', at: L.stele, if: eau, goal: 'Va livrer la bannière à la stèle, avec ses deux couturières.' },
      { kind: 'find', if: eau, goal: 'Va voir ce que les deux voisines ont accroché au-dessus de la rue.', spots: [
        { at: L.soukNord, name: 'Bannière sans croix', note: 'Six mètres de toile nue. Quand le soleil passe derrière, les trous d’aiguille dessinent trois croix de lumière. Une rue entière lève la tête. Dessous, quelqu’un a mis deux chaises.' },
      ] },
      { kind: 'find', if: sansEau, goal: 'Va voir la bannière accrochée au-dessus de la rue.', spots: [
        { at: L.soukNord, name: 'Bannière', note: 'Trois croix bleues, six mètres de haut. À gauche, un point large. À droite, un point serré. Dessous, les gens ralentissent. Quelqu’un a versé un peu d’eau par terre, et personne n’a crié.' },
      ] },
    ],
    reward: { xp: 100, money: 35 },
  },
  'suna.note': {
    kind: 'side', title: 'Une note de trop', rank: 'D', if: offerte('atelier'), from: { who: 'shirabe', talk: 'suna.note.shirabe' },
    hook: 'L’orgue de verre a treize tuyaux. Shirabe en entend quatorze, et seulement quand il est sur le point de s’endormir.',
    steps: [
      { kind: 'wait', hour: 0, if: { not: { hour: 0 } }, at: L.hamac, goal: 'La nuit, Shirabe en entend quatorze. Attends le jour près de son hamac, pour compter au calme.' },
      { kind: 'find', goal: 'Écoute les tuyaux de l’orgue, du plus petit au plus grand.', spots: [
        { at: L.tuyauAigu, name: 'Petits tuyaux', note: 'Chacun a son étiquette, écrite à la main. Celle du dernier dit : « ment un peu par temps sec ».' },
        { at: L.escalier, name: 'Marche creuse', note: 'Elle sonne le vide. Shirabe l’enjambe chaque fois, sans regarder et sans jamais en parler.' },
        { at: L.tuyauGrave, name: 'Tuyau sans étiquette', note: 'Il est caché derrière le treizième. Les autres montent. Lui, il descend.' },
      ] },
      { kind: 'talk', who: 'shirabe', talk: 'suna.note.quatorze', at: L.tuyauGrave, goal: 'Fais compter les tuyaux à Shirabe.' },
      { kind: 'talk', who: 'hokusen', talk: 'suna.note.bague', at: L.etabli, goal: 'Porte la bague fendue à Hokusen.' },
      { kind: 'trial', game: 'music', at: L.orgue, goal: 'Tiens le la sur l’orgue pendant que Shirabe pose la bague.' },
      { kind: 'wait', hour: 2, at: L.hamac, goal: 'Va voir, de nuit, si Shirabe dort.' },
      { kind: 'talk', who: 'shirabe', talk: 'suna.note.berceuse', at: L.hamac, goal: 'Approche-toi du hamac sans faire grincer ta semelle.' },
    ],
    reward: { xp: 80, money: 25 },
  },
  'suna.marche': {
    kind: 'side', title: 'Troisième marche', rank: 'D', if: offerte('arrivee'), from: { who: 'okume', talk: 'suna.marche.okume' },
    hook: 'Une lettre sans nom, « à celui qui répare la marche ». Il vient une nuit par an, il ne frappe pas, et Okume a laissé une faute exprès.',
    steps: [
      { kind: 'wait', hour: 0, if: { not: { hour: 0 } }, at: L.perron, goal: 'On ne lit pas des copeaux dans le noir. Attends le jour sur le perron d’Okume.' },
      { kind: 'find', goal: 'Cherche dans le quartier les traces du réparateur.', spots: [
        { at: L.marche, name: 'Troisième marche', note: 'Fendue net, au milieu. Les morceaux des autres années sont dans un pot de géraniums, rangés par date.' },
        { at: L.s3, name: 'Rampe refaite', note: 'De vieux clous, redressés un par un. Un chiffon oublié, plié en quatre, bord à bord.' },
        { at: L.s4, name: 'Charnière du jardin', note: 'Elle ne grince plus. L’huile est noire et épaisse. On graisse les vannes avec ça, pas les portails.' },
      ] },
      { kind: 'wait', hour: 2, at: L.marche, goal: 'Reviens au perron quand la rue dort.' },
      { kind: 'trial', game: 'stealth', at: L.marche, goal: 'Guette le réparateur sans te faire voir.' },
      { kind: 'fight', foe: 'suna.rodeur', with: ['suna.guetteur'], at: L.ruePerrons, goal: 'Ils sont deux à descendre la rue avec les paillassons du quartier. Rattrape-les.' },
      { kind: 'talk', who: 'okume', talk: 'suna.marche.rodeur', at: L.perron, goal: 'Explique le bruit à Okume.' },
      { kind: 'talk', who: 'kanbei', talk: 'suna.marche.kanbei', at: L.marche, goal: 'Attends derrière le muret que la lampe s’éteigne.' },
      { kind: 'wait', hour: 0, at: L.marche, goal: 'Reviens au perron au lever du jour.' },
      { kind: 'find', goal: 'Regarde si la lettre a été ramassée.', spots: [
        { at: L.marche, name: 'Marche neuve', note: 'Elle ne bouge pas. La lettre est dessus, pliée en quatre, bord à bord. Il y a du crayon à la deuxième ligne.' },
      ] },
      { kind: 'talk', who: 'okume', talk: 'suna.marche.marteau', at: L.perron, goal: 'Rapporte la réponse à Okume.' },
    ],
    reward: { xp: 90, money: 30 },
  },
  'suna.theatre': {
    kind: 'side', title: 'Comédie en trois actes', rank: 'C', if: offerte('comptoir'), from: { who: 'monpei', talk: 'suna.theatre.monpei' },
    hook: 'Monpei a écrit la pièce de sa vie : un homme creuse un trou. La salle ne réagit jamais comme il faut, et il lui manque quelqu’un pour descendre dedans.',
    steps: [
      { kind: 'wait', hour: 0, if: { not: { hour: 0 } }, at: L.theatre, goal: 'La nuit, Monpei répète en dormant. Attends le jour devant le petit théâtre, il va se réveiller à l’entracte.' },
      { kind: 'find', if: tot('theatre'), goal: 'Rassemble les accessoires de la pièce.', spots: [
        casque, { at: L.theatre, name: 'Affiche', note: '« Farce » est souligné trois fois. Au crayon, dans un coin, quelqu’un conseille : « prévoir deux mouchoirs ».' }, dragon,
      ] },
      { kind: 'find', if: tard('theatre'), goal: 'Rassemble les accessoires de la pièce.', spots: [
        casque, { at: L.theatre, name: 'Affiche', note: '« Farce » est barré trois fois. Au-dessus : « Tragédie ». Au crayon, dans un coin, quelqu’un conseille : « prévoir deux mouchoirs quand même ».' }, dragon,
      ] },
      { kind: 'trial', game: 'mudra', at: L.theatre, goal: 'Répète les gestes de la pièce avec Monpei.' },
      { kind: 'talk', who: 'heikichi', talk: 'suna.theatre.replique', at: L.coulisses, goal: 'Aide ton partenaire à retrouver sa réplique.' },
      { kind: 'wait', hour: 1, at: L.theatre, goal: 'Attends le lever du rideau.' },
      { kind: 'talk', who: 'monpei', talk: 'suna.theatre.dragon', at: L.coulisses, goal: 'Demande à Monpei pourquoi il se cache derrière le rideau.' },
      { kind: 'fight', foe: 'suna.dragon', at: L.theatre, goal: 'Acte un. Fais tomber le Dragon, qui a ses raisons.' },
      { kind: 'talk', who: 'monpei', talk: 'suna.theatre.acte2', at: L.theatre, goal: 'Acte deux. Salue, puis descends dans le trou.' },
      { kind: 'talk', who: 'monpei', talk: 'suna.theatre.rideau', at: L.coulisses, goal: 'Retrouve Monpei derrière le rideau.' },
    ],
    reward: { xp: 100, money: 40 },
  },
}
