// Quêtes 5 à 8 : la page de trop, la vanne, l'Accordeur, les trois sacs.
import { L } from './lieux.js'
import { names, roles, texts } from './crue.js'

const si = (fait, valeur) => ({ is: [fait, valeur] })

export const talks = {
  // 5. La page de trop
  'ame.yae.archives': { who: 'ame.yae', start: 'a', nodes: {
    a: {
      say: [
        ['ame.yae', 'Chut.', { mood: 'épuisé' }],
        ['hero', 'Je n’ai rien dit.'],
        ['ame.yae', 'Tu allais.', { mood: 'épuisé' }],
        ['ame.yae', 'Ils ont retiré ma chaise pour m’empêcher de dormir. J’ai appris debout. Ne leur dis pas que ça marche mieux.', { mood: 'ruse' }],
        ['hero', 'Une copiste travaillait là-haut, il y a dix ans. Sanae.'],
        ['ame.yae', 'Pupitre du fond. Elle appuyait si fort que sa dernière page est restée dans le sous-main. On me demande de le changer chaque printemps. Je dis oui, et je me rendors.'],
        ['hero', 'Je peux monter ?'],
        ['ame.yae', 'Non. Les archives sont fermées. J’ai une clé exprès pour ça.'],
      ],
      pick: [
        { text: 'Et par où ne faut-il surtout pas passer ?', to: 'ruse', do: { set: ['ame.yae', 'ruse'] } },
        { text: 'Cette page parle de moi, je crois.', to: 'vrai', do: [{ set: ['ame.yae', 'vrai'] }, { bond: ['ame.yae', 1] }] },
      ],
    },
    ruse: { say: [['ame.yae', 'Enfin une question sérieuse. Écoute bien, que ça n’arrive pas par accident.', { mood: 'ruse' }]], to: 'chemin' },
    vrai: {
      say: [
        ['ame.yae', 'Ah.', { mood: 'doute', shot: 'wide' }],
        ['ame.yae', 'Alors je me rendors. Je parle énormément en dormant, toute la tour s’en plaint.'],
      ],
      to: 'chemin',
    },
    chemin: {
      say: [
        ['ame.yae', 'La lucarne nord ne ferme plus depuis mardi. C’est honteux. N’y mets pas les pieds.'],
        ['ame.yae', 'La quatrième marche couine, il serait très vilain de l’enjamber. Et à dix heures, les gardes mangent des brioches sous l’auvent. Je t’interdis d’en profiter.'],
        ['hero', 'Quel genre de brioches ?'],
        ['ame.yae', 'Au sésame. Longues à mâcher.', { mood: 'ruse' }],
        ['ame.yae', 'Et ne redresse rien, là-haut. Le dernier qui a fait une pile bien droite m’a perdu trois ans de courrier.', { mood: 'peur' }],
      ],
    },
  } },
  'ame.tetsu.halte': { who: 'ame.tetsu', start: 'a', nodes: {
    a: {
      say: [
        ['ame.tetsu', 'Halte. Article 3. L’article 4 m’oblige à le dire deux fois. Halte.'],
        ['hero', 'Je sortais.'],
        ['ame.tetsu', 'On ne sort pas d’un endroit où on n’entre pas. Article 6.'],
        ['ame.tetsu', 'Je ne suis même pas de la tour. Les gardes de la tour mâchent. Je remplace.', { mood: 'épuisé' }],
        ['ame.tetsu', 'Il paraît que tout est en ordre, là-haut. Rien n’est jamais en ordre, là-haut. J’ai couru.', { mood: 'ruse', if: si('epreuve.ame.annexe', 3) }],
        ['ame.tetsu', 'Ils ont quand même entendu vos semelles. L’un d’eux battait la mesure.', { if: { not: si('epreuve.ame.annexe', 3) } }],
        ['ame.tetsu', 'Vous portez un insigne. Ça ne change pas l’article, ça ajoute une copie.', { if: { rank: 2 } }],
        ['ame.tetsu', 'Une arrestation se fait à deux. Article 9. Je suis seul. Je me mets donc à gauche, et ensuite je ferai celui de droite.'],
      ],
      pick: [
        { text: 'Et celui de droite, il est d’accord ?', to: 'droite', do: { set: ['ame.halte', 'droite'] } },
        { text: 'Regardez cette page avant de taper.', to: 'page', do: { set: ['ame.halte', 'page'] } },
      ],
    },
    droite: { say: [['ame.tetsu', 'Depuis le temps, il n’a jamais fait une objection.', { mood: 'doute' }]], to: 'fin' },
    page: { say: [['ame.tetsu', 'Je ne peux pas lire une pièce avant de l’avoir saisie. Et pour la saisir, il faut que je vous tape. C’est mal rédigé, je l’ai signalé.']], to: 'fin' },
    fin: { say: [['ame.tetsu', 'Posez votre sac au sec. Lui, il n’a rien fait.']] },
  } },
  'ame.tetsu.article': { who: 'ame.tetsu', start: 'a', nodes: {
    a: {
      say: [
        ['ame.tetsu', 'L’article de la défaite tient en une ligne : « Se relever, si possible. »', { mood: 'épuisé' }],
        ['ame.tetsu', 'La pièce n’est toujours pas saisie, donc je ne la lis pas. Tenez-la un peu plus haut. De face.', { mood: 'ruse', if: si('ame.halte', 'page') }],
        ['ame.tetsu', 'Celui de droite voudrait voir votre papier. Il est tombé du bon côté, lui.', { if: si('ame.halte', 'droite') }],
        ['hero', 'Quarante et un noms. Le chantier du réservoir.'],
        ['ame.tetsu', 'Impossible. « Sans un seul blessé. » Je passe devant cette plaque tous les soirs. L’article 12 dit de la saluer.', { mood: 'colère' }],
        ['ame.tetsu', 'Je n’y arrive jamais. Je me gratte l’oreille, à la place. J’ai cru que c’était l’oreille.', { mood: 'doute' }],
        ['hero', 'Lisez le dix-neuvième.'],
        ['ame.tetsu', '« Garde, détaché au chantier. » On ne détache jamais un garde sans l’autre.', { mood: 'peur', shot: 'close' }],
        ['ame.tetsu', 'Qui était l’autre ?', { mood: 'doute' }],
      ],
      pick: [
        { text: 'Combien de lanternes portez-vous ?', to: 'lanternes', do: { bond: ['ame.tetsu', 1] } },
        { text: 'Je vais poser la question à qui a signé.', to: 'signe', do: { set: 'ame.conge' } },
      ],
    },
    lanternes: { say: [['ame.tetsu', 'Deux. Vous le voyez bien. Une dans chaque… Ne dites rien. J’ai jusqu’à la fin de ma ronde pour trouver.', { mood: 'peine' }]], to: 'fin' },
    signe: { say: [['ame.tetsu', 'C’est Dame Shizu. Je connais ce S par cœur, il est sur tous mes refus de congé.', { mood: 'ruse' }]], to: 'fin' },
    fin: {
      say: [
        ['ame.tetsu', 'La gardienne dit que vous aviez une autorisation. Elle l’a rédigée devant moi, sans ouvrir les yeux. C’est un dessin de poisson. Il est tamponné.', { if: si('ame.yae', 'vrai') }],
        ['ame.tetsu', 'La gardienne jure qu’elle a interdit la lucarne, la quatrième marche et l’heure des brioches. C’est précis, pour quelqu’un qui dort.', { if: si('ame.yae', 'ruse') }],
        ['ame.tetsu', 'Dame Shizu est au bureau des écluses. Frappez deux coups, trois l’agacent. Et partez avant que je retrouve l’article des poursuites. Je lis lentement.', { mood: 'ruse' }],
      ],
    },
  } },
  'ame.shizu.signature': { who: 'ame.shizu', start: 'a', nodes: {
    a: {
      say: [
        ['ame.shizu', 'Vous avez quatre minutes. La chaise est pour les gens qui en ont dix.', { if: { not: { rank: 3 } } }],
        ['ame.shizu', 'On me dit que vous siégez, chez vous. Quatre minutes, donc, mais avec une chaise.', { if: { rank: 3 } }],
        ['ame.shizu', 'Le garde Tetsu m’a prévenue de votre visite. Il en a profité pour redemander un congé.', { if: { flag: 'ame.conge' } }],
        ['hero', 'J’ai un papier pour vous.'],
        ['ame.shizu', 'Sur la pile. Je signe sans lire jusqu’à midi, et je lis sans signer jusqu’au soir.'],
        ['hero', 'Celui-là, vous l’avez déjà signé.'],
        ['ame.shizu', 'C’est ma signature. Je signe toujours trop grand. Où avez-vous eu cela ?', { mood: 'doute' }],
        ['hero', 'Dans un sous-main.'],
        ['ame.shizu', 'Quarante et un noms, chantier du Grand réservoir. Erreur de classement. Ce chantier n’a pas eu un blessé, c’est gravé sur la plaque. Trois minutes.'],
        ['hero', 'Qui a commandé la plaque ?'],
        ['ame.shizu', 'Moi.', { mood: 'doute' }],
      ],
      pick: [
        { text: 'Lisez le dernier nom.', to: 'lire' },
        { text: 'Posez cette montre. Lisez jusqu’en bas.', to: 'temps', do: { bond: ['ame.shizu', 1] } },
      ],
    },
    temps: { say: [['ame.shizu', 'Personne ne m’a jamais demandé de la poser. Je ne sais même pas de quel côté elle se couche.', { mood: 'doute' }]], to: 'lire' },
    lire: {
      say: [
        ['ame.shizu', '« Hayato, contremaître. Frère de la première éclusière. » La première éclusière, c’est moi. Je n’ai pas de frère.'],
        ['ame.shizu', 'Qui est-ce ?', { mood: 'doute' }],
        ['hero', 'C’est écrit. Votre frère.'],
        ['ame.shizu', 'Bien. Quarante et un, disions-nous. Le dernier s’appelle Hayato. Qui est-ce ?', { shot: 'close' }],
        ['hero', 'Vous venez de le demander.'],
        ['ame.shizu', 'Certainement pas. Je ne pose jamais deux fois une question.', { mood: 'peur' }],
        ['hero', 'Il y a un H, dans le couvercle de votre montre.'],
        ['ame.shizu', 'C’est l’horloger.'],
        ['ame.shizu', 'L’horloger s’appelle Tomo.', { mood: 'peine' }],
        ['hero', 'Il reste une ligne.'],
        ['ame.shizu', '« Et l’enfant de la copiste. » C’est une autre main. On a rajouté un enfant au bas d’une liste, comme on rajoute du sel. Quel âge ?', { mood: 'colère' }],
        ['hero', 'Six ans. J’en ai seize.'],
        ['ame.shizu', 'Je me lève. Le protocole ne prévoit rien d’autre, et je vois bien que c’est peu.', { mood: 'peine', shot: 'wide' }],
      ],
      pick: [
        { text: 'Gardez la page jusqu’à demain. Et choisissez.', to: 'montrer', do: [{ set: ['ame.shizu', 'montrer'] }, { take: 'page-copiste' }] },
        { text: 'Ce soir, elle sera au panneau des halles.', to: 'afficher', do: [{ set: ['ame.shizu', 'afficher'] }, { take: 'page-copiste' }] },
      ],
    },
    montrer: {
      say: [
        ['ame.shizu', 'Vous laissez la preuve à celle qui a signé. C’est imprudent.'],
        ['hero', 'Vous signez trop grand pour tricher.'],
        ['ame.shizu', 'Je la mets dans ce tiroir. Je l’ouvrirai toutes les heures, à la montre. Si demain je vous demande ce que vous voulez, ouvrez-le vous-même.', { mood: 'peur', shot: 'close' }],
      ],
      to: 'fin',
    },
    afficher: {
      say: [
        ['ame.shizu', 'Ils viendront me demander des comptes. Je n’aurai que ma signature à leur montrer.', { mood: 'peur' }],
        ['hero', 'Eux, ils ont un crochet de trop à leur porte.'],
        ['ame.shizu', 'Alors prenez ces clous. Les punaises rouillent en une nuit, par ici. Et plantez-la droite. Tout le monde va la lire.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['ame.shizu', 'La commande précise : « sous le Grand réservoir, avant la mise en eau ». Ce que vous cherchez est dessous. Il faut le vider, et mes pompes tournent à l’envers depuis l’inspection.'],
        ['hero', 'Quelle inspection ?'],
        ['ame.shizu', 'Kuzuri, le maître des écluses de votre village. Très courtois. Il m’a remerciée neuf fois. J’ai compté ses mercis, j’aurais dû compter mes vannes.', { mood: 'colère' }],
        ['ame.shizu', 'Vous avez dépassé de six minutes. Je ne les noterai pas.', { if: { not: { bond: ['ame.shizu', 1] } } }],
        ['ame.shizu', 'Quelle heure est-il ? Je n’ai pas regardé.', { mood: 'doute', if: { bond: ['ame.shizu', 1] } }],
      ],
    },
  } },

  // 6. Vider le ciel
  'ame.hisa.plan': { who: 'hisa', start: 'a', nodes: {
    a: {
      say: [
        ['hisa', 'Bonjour, Odette. Bonjour, toi. J’ai commencé par Odette, elle se vexe.'],
        ['hisa', 'J’ai lu ta page, au panneau. Entre deux chapeaux. Il y avait un monde fou, et pas un bruit.', { mood: 'peine', if: si('ame.shizu', 'afficher') }],
        ['hisa', 'Dame Shizu ouvre un tiroir toutes les heures. On l’entend de la rue. Les gens croient qu’elle s’est acheté une horloge.', { mood: 'doute', if: si('ame.shizu', 'montrer') }],
        ['hisa', 'Tu as une tête de tuyau bouché. Non, attends. Une tête de tuyau qui a beaucoup servi. C’est affectueux, je te jure.', { mood: 'doute' }],
        ['hero', 'J’ai dormi dans ma chambre. C’est une drôle de phrase.'],
        ['hisa', 'Oui. Bon. J’ai un plan. Un : on remet les pompes à l’endroit. Deux : on ouvre la grande vanne, et le réservoir se vide. Trois : courir.', { mood: 'joie' }],
      ],
      pick: [
        { text: 'On peut inverser le deux et le trois ?', to: 'ordre', do: { set: ['ame.plan', 'ordre'] } },
        { text: 'Et s’il y a quelqu’un, en bas ?', to: 'bas', do: { set: ['ame.plan', 'bas'] } },
      ],
    },
    ordre: { say: [['hisa', 'J’ai étudié la question. On arrive très en avance, on reste au sec, et le réservoir reste plein.', { mood: 'ruse' }]], to: 'fin' },
    bas: {
      say: [
        ['hisa', 'Sous neuf mètres d’eau ? Il n’y a personne. Les pompes changent de régime toutes seules, chaque soir, à la minute près.'],
        ['hisa', 'Toutes seules. À la minute près. Tu fais ça souvent, aux gens ?', { mood: 'peur' }],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['shinobi.konan', 'J’ai envoyé un oiseau dans chaque conduite. Ils sont tous revenus par la même grille.'],
        ['hero', 'Avec de la rouille sur les ailes ?'],
        ['shinobi.konan', 'De la cire. Quelqu’un a bouché les fentes de la porte derrière la grille.', { mood: 'doute' }],
        ['hisa', 'Le monsieur poli a posé trois verrous. L’eau, puis les contrepoids, puis l’écho. Il les a numérotés. Je me méfie des gens qui numérotent.'],
        ['hero', 'Un, deux, trois, courir.'],
        ['hisa', 'Moi, c’est du rythme.', { mood: 'joie' }],
      ],
    },
  } },
  'ame.hisa.pompes': { who: 'hisa', start: 'a', nodes: {
    a: {
      say: [
        ['hisa', 'Trois salles, et pas une goutte par terre. Basile voudrait te serrer la main. Il réfléchit à comment.', { mood: 'joie', if: si('epreuve.ame.vanne', 3) }],
        ['hisa', 'On a inondé le vestiaire. Ce n’est rien. C’était un vestiaire triste.', { mood: 'épuisé', if: si('epreuve.ame.vanne', 1) }],
        ['hisa', 'J’ai décollé les plaques neuves. Dessous, il y a les vieilles marques. « Doucement le matin. » « Basile n’aime pas qu’on siffle. »', { mood: 'joie' }],
        ['hero', 'C’est de qui ?'],
        ['hisa', 'De mon maître. Il barre ses sept deux fois, pour qu’ils ne s’échappent pas. Regarde, là : « Joint refait par Hisa. Rien à redire. »'],
        ['hero', 'C’est gentil.'],
        ['hisa', 'Il ne m’a jamais dit ça.', { mood: 'doute' }],
        ['hisa', 'Et ce joint, je l’ai refait cet hiver.', { mood: 'peur', shot: 'close' }],
        ['hero', 'L’encre tache encore.'],
        ['hisa', '« Crépuscule, vingt minutes. Pas plus, ils ont à dîner. »', { mood: 'peur' }],
      ],
      pick: [
        { text: 'Il est vivant, et il ne te l’a pas dit.', to: 'franc', do: { set: ['ame.maitre', 'franc'] } },
        { text: 'Il avait peut-être une raison.', to: 'doux', do: { set: ['ame.maitre', 'doux'] } },
      ],
    },
    franc: { say: [['hisa', 'Tu aurais pu tourner un peu autour. Non, c’est mieux. Quand on arrache un joint, on tire d’un coup.', { mood: 'peine' }]], to: 'fin' },
    doux: { say: [['hisa', 'Il en a toujours une. Il en avait une pour manger ses nouilles froides. Elle était si bonne que j’ai mangé froid pendant un an.', { mood: 'peine' }]], to: 'fin' },
    fin: {
      say: [
        ['hisa', 'Toute la ville pleure à la même heure, et c’est lui qui règle la montre. Il a pensé au dîner. Il a pensé à tout le monde.', { mood: 'colère' }],
        ['hisa', 'Viens. La grande vanne est à l’autre bout. Je vais parler tout du long. Si je crie, tu me fais signe.'],
      ],
    },
  } },
  'ame.shizu.vanne': { who: 'ame.shizu', start: [{ if: si('ame.shizu', 'montrer'), to: 'montrer' }, 'afficher'], nodes: {
    montrer: {
      say: [
        ['ame.shizu', 'Vous désirez ?', { mood: 'doute' }],
        ['hero', 'Le tiroir. Vite.'],
        ['ame.shizu', 'C’était une plaisanterie. C’est ma première depuis longtemps, je ne savais pas combien de temps il faut la tenir.', { mood: 'ruse' }],
        ['ame.shizu', 'Chaque fois que je lis cette page pour la première fois, je fais un trait dans la marge. Il y a dix-neuf traits.', { mood: 'peur', shot: 'close' }],
        ['hero', 'Et vous avez choisi ?'],
        ['ame.shizu', 'Dix-neuf fois. Toujours la même chose, apparemment. Ouvrons cette vanne.'],
      ],
      to: 'manivelle',
    },
    afficher: {
      say: [
        ['ame.shizu', 'On m’a jeté un chou. Bien visé, à trente pas. J’ai demandé le nom de la lanceuse, il me manque quelqu’un aux amarres.', { mood: 'ruse' }],
        ['ame.shizu', 'Ensuite, une vieille dame m’a demandé où était son mari. J’ai noté sa question sur une liste. Je ne sais faire que des listes.', { mood: 'peine', shot: 'close' }],
        ['hero', 'Vous êtes venue quand même.'],
        ['ame.shizu', 'J’ai la clé. On peut me haïr et avoir besoin de la clé. Ouvrons.'],
      ],
      to: 'manivelle',
    },
    manivelle: {
      say: [
        ['ame.shizu', 'Il faudrait la manivelle. Elle a disparu au printemps.'],
        ['ame.kinta', 'Pardon. Bonjour. Pardon. C’est moi, le printemps. Vous m’aviez laissé filer, alors je la rapporte. J’ai mis la brouette avec. Elle est à qui, la brouette ?', { mood: 'peur', if: si('ame.pilleurs', 'laisser') }],
        ['ame.tetsu', 'Présente. Le prévenu Kinta a avoué la manivelle, une brouette et neuf robinets. L’article 22 lui donne droit à une brioche par aveu. Il cherche encore.', { mood: 'ruse', if: si('ame.pilleurs', 'livrer') }],
        ['ame.shizu', 'Bien. J’ouvre, et l’eau prend le canal sec. C’est-à-dire ici.'],
        ['hero', 'C’est le point trois.'],
        ['hisa', 'C’est le point trois !', { mood: 'joie' }],
        ['ame.shizu', 'Avant cela. Le dernier nom de la page. Je voudrais l’entendre dans une autre bouche que la mienne.', { mood: 'peine' }],
      ],
      pick: [
        { text: 'Hayato.', to: 'dit', do: { set: ['ame.hayato', 'dit'] } },
        { text: 'Après. Quand il pourra rester.', to: 'garde', do: { set: ['ame.hayato', 'garde'] } },
      ],
    },
    dit: {
      say: [
        ['ame.shizu', 'Hayato. C’est un prénom qui…', { mood: 'peine' }],
        ['ame.shizu', 'Le dernier nom de la page, s’il vous plaît. Je voudrais l’entendre.', { shot: 'close' }],
        ['hero', 'Hayato. Ouvrez, maintenant.'],
      ],
      to: 'fin',
    },
    garde: { say: [['ame.shizu', 'Après. J’inscris « après ». En face de son nom.', { mood: 'peine' }]], to: 'fin' },
    fin: {
      say: [
        ['ame.shizu', 'J’ouvre à trois. Un.'],
        ['hisa', 'Méfie-toi, elle compte vite.', { mood: 'peur' }],
        ['ame.shizu', 'Trois.', { mood: 'ruse' }],
      ],
    },
  } },

  // 7. L'heure exacte
  'ame.hisa.main': { who: 'hisa', start: 'a', nodes: {
    a: {
      say: [
        ['hisa', 'J’ai fermé les douze conduites. Ce qui sonnera ici restera ici. Là-haut, ils n’entendront rien. C’est mon meilleur plan, et il n’y a même pas « courir » dedans.', { mood: 'joie' }],
        ['hero', 'Et toi ?'],
        ['hisa', 'Moi, je suis ici.'],
        ['hero', 'Bouche-toi les oreilles.'],
        ['hisa', 'Pour la faire taire, il faut la caler, un diapason après l’autre, à l’oreille. Si je n’entends pas, je pose au hasard et elle se fend. J’ai fait le calcul. Il est moche.', { mood: 'peur' }],
        ['hero', 'Moche comment ?'],
        ['hisa', 'Avec des retenues.', { mood: 'épuisé' }],
        ['hisa', 'Toi, tu voulais courir d’abord. Ce soir, si tu me le redemandes, je dis oui. Alors ne me le redemande pas.', { mood: 'peur', if: si('ame.plan', 'ordre') }],
        ['hisa', 'Tu avais demandé s’il y avait quelqu’un en bas. J’aurais pu t’écouter avant de voir les pantoufles.', { mood: 'épuisé', if: si('ame.plan', 'bas') }],
        ['hisa', 'Toi, tu ne sens rien. Le premier soir, j’ai dit formidable, puis triste, puis utile. Ce soir, je reste sur utile.', { if: si('ame.aveu', 'vrai') }],
        ['hisa', 'Toi, tu as un œil en service et l’autre qui se repose. J’ai gardé la fiche. Ce soir, il me faut les deux.', { mood: 'ruse', if: si('ame.aveu', 'feinte') }],
        ['hisa', 'Passe-moi ton crayon. Le gras. Voilà, sur le dos de la main : « La personne qui ne pleure pas : confiance. »', { shot: 'close' }],
      ],
      pick: [
        { text: 'Tu n’écris pas mon nom ?', to: 'nom', do: { set: ['ame.consigne', 'nom'] } },
        { text: 'Et si la main ne suffit pas ?', to: 'vanne', do: { set: ['ame.consigne', 'vanne'] } },
      ],
    },
    nom: { say: [['hisa', 'Un nom que je ne connais plus, je croirais que c’est une marque de robinet. Une consigne, je la suis. Je suis très obéissante avec mon écriture.', { mood: 'doute' }]], to: 'fin' },
    vanne: {
      say: [
        ['hisa', 'Alors parle-moi comme à une vanne grippée. Doucement, toujours dans le même sens, et on ne tape pas dessus.', { mood: 'doute' }],
        ['hero', 'Et si ça grince ?'],
        ['hisa', 'Ça grince toujours juste avant de tourner.'],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['hero', 'Sur l’autre main, tu as écrit « œufs ».'],
        ['hisa', 'C’est pour demain matin. Je tenais à ce qu’il y ait un demain matin.'],
        ['hero', 'Et tu as pris sa grande clé.'],
        ['hisa', 'Je la lui rapporte.'],
        ['hero', 'Dans la main, ou dans les dents ?'],
        ['hisa', 'Je verrai sur place.', { mood: 'ruse' }],
        ['hisa', 'Si je te dis vous, tout à l’heure, tu ne boudes pas.', { mood: 'peine', shot: 'close' }],
        ['hero', 'Je bouderai un peu.'],
        ['hisa', 'Un peu, d’accord.', { mood: 'joie' }],
      ],
    },
  } },
  'ame.accordeur.accueil': { who: 'accordeur', start: 'a', nodes: {
    a: {
      say: [
        ['accordeur', 'Un instant, je retire ma cire. Voilà. Merci d’avoir essuyé vos pieds, peu de gens y pensent.'],
        ['hisa', 'Six ans.', { mood: 'colère' }],
        ['accordeur', 'Et deux mois. Tu as changé de bottes. Les anciennes prenaient l’eau, je m’inquiétais.'],
        ['hisa', 'Je vous ai cherché dans tous les canaux ! Avec une perche !', { mood: 'colère' }],
        ['accordeur', 'Je sais. Je t’entendais passer au-dessus. Tu sondais très régulièrement. J’étais fier.', { mood: 'peine' }],
        ['hero', 'Vous l’entendiez, et vous n’avez rien dit.'],
        ['accordeur', 'Elle serait descendue.'],
        ['hisa', 'On m’avait prévenue que vous étiez vivant. D’un coup, comme on arrache un joint. Eh bien, ça tire encore.', { mood: 'colère', if: si('ame.maitre', 'franc') }],
        ['hisa', 'On m’a dit que vous auriez peut-être une raison. Allez-y. J’ai mangé mes nouilles froides pendant un an, je suis entraînée.', { mood: 'colère', if: si('ame.maitre', 'doux') }],
        ['hisa', 'Tenez. Votre grande clé. Je la nettoie tous les dimanches. Vous l’aviez laissée si propre que j’ai cru que vous reveniez.', { mood: 'peine' }],
        ['accordeur', 'Je l’avais laissée pour que tu t’en serves.', { mood: 'peine', shot: 'close' }],
        ['hisa', 'Il fallait mettre un mot !', { mood: 'colère' }],
        ['accordeur', 'Asseyez-vous, je vous en prie. Je n’ai que deux tasses, je prendrai le couvercle.'],
      ],
      pick: [
        { text: '[Prendre la tasse]', to: 'bu', do: { set: ['ame.the', 'bu'] } },
        { text: '[Ne pas s’asseoir]', to: 'debout', do: { set: ['ame.the', 'debout'] } },
      ],
    },
    bu: {
      say: [
        ['accordeur', 'C’est de l’orge grillée. Le vrai thé m’empêche de dormir, et il vaut mieux que quelqu’un soit reposé, ici.'],
        ['hisa', 'Tu bois son thé ?', { mood: 'colère' }],
        ['hero', 'Il est bon.'],
        ['hisa', 'Évidemment qu’il est bon !', { mood: 'peine' }],
      ],
      to: 'carnets',
    },
    debout: {
      say: [
        ['accordeur', 'Je comprends. Je pose la tasse près de vous, elle restera chaude un moment. Personne ne vous presse.'],
        ['hisa', 'Moi non plus, je n’en veux pas. C’est laquelle, la mienne ?', { mood: 'colère' }],
      ],
      to: 'carnets',
    },
    carnets: {
      say: [
        ['accordeur', 'Voici mes carnets. La hauteur des larmes, soir par soir, en pouces. Hier, quatre. Le soir où le chien du boulanger est mort, cinq et demi. C’était un très bon chien.'],
        ['hero', 'C’est vous qui faites pleurer la ville.'],
        ['accordeur', 'Elle est pleine, vous comprenez. Si elle ne respire pas un peu chaque soir, elle se fend. La première semaine, j’ai essayé à trois heures du matin. Je les entendais, un par un, derrière les murs.', { mood: 'peine' }],
        ['accordeur', 'Au crépuscule, ils sont dehors, ils sont ensemble. Vingt minutes, un mouchoir, et la soupe. J’ai tâché que ce soit commode.'],
        ['hero', 'Ils ne savent même pas qui ils pleurent.'],
        ['accordeur', 'J’ai habité ici quand ils le savaient. Une dame mettait un manteau d’homme à sécher tous les soirs. Le matin, elle le remouillait, pour avoir à le faire sécher.', { mood: 'peine', shot: 'wide' }],
        ['accordeur', 'La cloche a sonné. Le lendemain, elle a ri au marché. J’étais derrière elle, j’achetais des poireaux. Dites-moi à quel moment j’aurais dû intervenir.', { mood: 'doute' }],
      ],
      pick: [
        { text: 'Quand elle n’a plus su à qui était le manteau.', to: 'droit', do: { set: ['ame.manteau', 'droit'] } },
        { text: 'Vous auriez pu lui demander son avis.', to: 'avis', do: { set: ['ame.manteau', 'avis'] } },
        { text: 'Je ne sais pas.', to: 'doute', do: { set: ['ame.manteau', 'doute'] } },
      ],
    },
    droit: { say: [['accordeur', 'Je me le suis dit aussi, les trois premières années. Puis je l’ai croisée avec un petit chapeau à cerises. On ne porte pas de cerises quand on fait sécher un manteau.']], to: 'refus' },
    avis: { say: [['accordeur', '« Madame, préférez-vous votre mari ou votre appétit ? » J’ai cherché une tournure polie. J’ai vraiment cherché.', { mood: 'peine' }]], to: 'refus' },
    doute: { say: [['accordeur', 'Merci. Je m’attendais à une réponse, et j’aurais été obligé de ne pas vous croire.', { mood: 'peine' }]], to: 'refus' },
    refus: {
      say: [
        ['hero', 'On est là pour la faire taire.'],
        ['accordeur', 'Si on la touche, elle s’ouvre. Ils reprendront tout le même soir, en rentrant, avec les courses dans les bras.', { mood: 'peur' }],
        ['hisa', 'Je sais caler une cloche !', { mood: 'colère' }],
        ['accordeur', 'Je sais que tu sais. C’est moi qui ai peur, Hisa. Pas toi.'],
        ['hero', 'On va essayer quand même.'],
        ['accordeur', 'Bien. Alors je range les tasses, elles étaient à ma mère.', { mood: 'peine' }],
        ['accordeur', 'Il faut qu’elle respire en grand, une seule fois. Vous aurez un peu froid, vous chercherez un mur. Je vous ai préparé un mot à chacun pour le retour, et deux parapluies.'],
        ['hisa', '« Tu es Hisa. Tu accordes les tuyaux. Personne ne le fait mieux que toi. »', { mood: 'doute' }],
        ['hisa', 'J’attends ça depuis que j’ai huit ans, et vous l’écrivez sur un mode d’emploi !', { mood: 'colère', shot: 'close' }],
        ['hero', 'Sur le mien, il n’y a rien.'],
        ['accordeur', 'Il me manquait votre nom. J’ai laissé la place.'],
        ['hero', 'C’est ce que tout le monde fait.'],
        ['accordeur', 'J’ai ôté le frein pendant que nous parlions. Je ne voulais pas que vous ayez peur.', { mood: 'peine' }],
        ['hisa', 'Raté ! J’ai fermé les douze conduites !', { mood: 'ruse' }],
        ['accordeur', 'Les douze ?', { mood: 'peur', shot: 'wide' }],
        ['hero', 'Vos tasses tremblent.'],
        ['accordeur', 'Hisa. Quand on bouche douze trous, par où sort le souffle ?', { mood: 'peur' }],
        ['hisa', 'Par… par les tuyaux. Tous les tuyaux. Odette !', { mood: 'peur' }],
        ['hero', 'Point trois.'],
      ],
    },
  } },
  'ame.nagi.barque': { who: 'ame.nagi', start: 'a', nodes: {
    a: {
      say: [
        ['ame.nagi', 'Le réservoir est vide et la ville est pleine ! Qui a lu le plan à l’envers ?', { mood: 'colère' }],
        ['hisa', 'C’est moi.', { mood: 'peine' }],
        ['hero', 'Il me faut ta barque.'],
        ['ame.nagi', 'Personne touche à ma barque. Elle tire à gauche, elle mord, et… c’est l’école, là-bas ? Avec de l’eau jusqu’aux fenêtres ?', { mood: 'peur' }],
        ['ame.mugi', 'Je suis sur le toit ! J’ai parié que je serais la dernière ! Commencez par les autres !', { mood: 'joie' }],
        ['ame.daigen', 'L’armoire ! Prenez l’armoire d’abord !', { mood: 'peur' }],
        ['hero', 'Vous avez de l’eau jusqu’au menton.'],
        ['ame.daigen', 'Moi, je suis grand ! Elle, elle a les bols dedans !', { mood: 'peur' }],
        ['ame.kosei', 'Ohé ! J’ai retourné les parapluies, ça flotte ! J’ai mis une dame dans le septième !', { mood: 'joie' }],
        ['ame.kosei', 'Et toi, là-haut ! Tu vas te mouiller !', { mood: 'peur', shot: 'close' }],
        ['hero', 'C’est fait.'],
      ],
      pick: [
        { text: 'On charge l’armoire. Tenez-la bien.', to: 'charge', do: [{ set: ['ame.armoire', 'charge'] }, { bond: ['ame.daigen', 1] }] },
        { text: 'Lâchez ce meuble, ou je le coule.', to: 'coule', do: { set: ['ame.armoire', 'coule'] } },
      ],
    },
    charge: { say: [['ame.daigen', 'Côté charnières, doucement ! Voilà. Moi, je nage derrière. Je ne voudrais pas la gêner.', { mood: 'joie' }]], to: 'fin' },
    coule: {
      say: [
        ['ame.daigen', 'Alors coulez-nous ensemble !', { mood: 'colère' }],
        ['ame.nagi', 'Trop tard, elle est montée toute seule. Il est en bas et l’armoire est assise. J’adore ce métier.', { mood: 'ruse' }],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['hisa', 'Je redescends la retenir. Quand tu auras fini avec les meubles, il me faudra quelqu’un qui ne pleure pas.', { mood: 'peur' }],
        ['ame.nagi', 'Excellence, prends la rame. Non. Ça, c’est l’ancre.', { mood: 'ruse', if: { rank: 3 } }],
        ['ame.nagi', 'Prends la rame. Non. Ça, c’est l’ancre.', { mood: 'ruse', if: { not: { rank: 3 } } }],
      ],
    },
  } },
  'ame.accordeur.intro': { who: 'accordeur', start: 'a', nodes: {
    a: {
      say: [
        ['accordeur', 'Vous ruisselez. Il y avait pourtant deux parapluies près de la porte.', { mood: 'peine' }],
        ['hero', 'La ville est sous l’eau. Arrêtez.'],
        ['accordeur', 'Je ne peux plus. Si elle se fend maintenant, ils auront l’eau et le chagrin le même soir. Je vais la frapper à la main, bien au milieu.', { mood: 'peur' }],
        ['accordeur', 'Je remets ma cire. Si je vous fais mal, levez la main. Je m’arrêterai aussitôt, vous avez ma parole.'],
      ],
      pick: [
        { text: '[Lever la main]', to: 'main', do: { set: 'ame.leve' } },
        { text: '[Se mettre en garde]', to: 'garde' },
      ],
    },
    main: {
      say: [
        ['accordeur', 'Vous avez mal ?', { mood: 'peur' }],
        ['hero', 'Non. Arrêtez.'],
        ['accordeur', 'Alors je ne peux pas. Mais vous avez bien fait de vérifier.', { mood: 'peine' }],
      ],
    },
    garde: { say: [['accordeur', 'Vos appuis sont bons. Quelqu’un s’est donné du mal pour vous. Vous remercierez cette personne de ma part.']] },
  } },
  'ame.accordeur.moitie': { who: 'accordeur', start: [{ if: { flag: 'ame.sonne' }, to: 'encore' }, 'a'], nodes: {
    a: {
      say: [
        ['accordeur', 'Vous m’avez fait tomber une cire. Ce n’est rien, je la chercherai après. C’est l’heure. Pardonnez-moi.'],
        ['hero', 'L’eau saute toute seule. Je n’entends rien.', { mood: 'doute', shot: 'wide' }],
        ['accordeur', 'Prenez appui sur le mur, le sol va tourner un peu.'],
        ['hero', 'Il ne tourne pas.'],
        ['accordeur', 'Vous ne l’entendez pas ?', { mood: 'peur' }],
        ['accordeur', 'Alors c’est que vous êtes dedans.', { mood: 'peur' }],
        ['accordeur', 'Un manteau bleu. Une poche décousue. Six ans.', { mood: 'peine' }],
        ['hisa', 'Excusez-moi.', { mood: 'doute' }],
        ['hisa', 'Je crois que j’ai poussé la mauvaise porte. J’ai de l’eau plein les bottes. Vous saignez un peu, là, au sourcil.', { mood: 'doute' }],
        ['hero', 'Hisa.'],
        ['hisa', 'Oui ? Pardon. Qui êtes-vous ?', { mood: 'doute', shot: 'close' }],
      ],
      pick: [
        { text: 'C’est moi. {nom}.', to: 'nom', do: { set: ['ame.main', 'nom'] } },
        { text: 'Regarde ta main.', to: 'main', do: { set: ['ame.main', 'main'] } },
        { text: '[Lui parler comme à une vanne grippée]', if: si('ame.consigne', 'vanne'), to: 'vanne', do: { set: ['ame.main', 'vanne'] } },
      ],
    },
    nom: {
      say: [
        ['hisa', '{nom}. C’est joli. Vous venez pour une fuite ?', { if: { not: si('ame.consigne', 'nom') } }],
        ['hisa', '{nom}. C’est une marque de robinet ?', { mood: 'doute', if: si('ame.consigne', 'nom') }],
        ['accordeur', 'Tant qu’elle vibre, un nom ne tient pas. Il glisse. Je suis sincèrement désolé.', { mood: 'peine' }],
      ],
      to: 'maitre',
    },
    main: { say: [['hisa', 'On se dit tu ? Ma main. Bon. Laquelle ?', { mood: 'doute' }]], to: 'maitre' },
    vanne: {
      say: [
        ['hero', 'Doucement. Tourne la main. Encore un peu, dans le même sens.'],
        ['hisa', 'Vous me parlez comme à une vanne.', { mood: 'doute' }],
        ['hero', 'C’est toi qui l’as demandé.'],
        ['hisa', 'Ça me ressemble.'],
      ],
      to: 'maitre',
    },
    maitre: {
      say: [
        ['accordeur', 'Laissez-la, je vous en prie. Elle grelotte.', { mood: 'peine' }],
        ['hisa', 'Cette voix.', { mood: 'doute' }],
        ['hisa', 'Maître ! C’est vous ! Je vous ai trouvé ! Six ans, avec une perche, et je vous ai trouvé !', { mood: 'joie' }],
        ['accordeur', 'Oui, Hisa. Tu m’as trouvé.', { mood: 'peine', shot: 'wide' }],
        ['accordeur', 'Rentre te sécher. Je monte dans un instant. Nous ferons chauffer de l’eau.', { mood: 'peine' }],
        ['hisa', 'Vous montez ? Pour de bon ?', { mood: 'joie' }],
        ['hero', 'Hisa. Lis ta main.'],
        ['hisa', '« Œufs. »'],
        ['hero', 'L’autre.'],
        ['hisa', '« La personne qui ne pleure pas : confiance. » C’est mon écriture. Je fais les f comme des siphons.', { mood: 'doute' }],
        ['hisa', 'Eh bien, c’est lui ! Il ne pleure jamais. Il dit que ça rouille.', { mood: 'joie' }],
        ['hisa', 'Maître. Vous avez les joues mouillées.', { mood: 'doute', shot: 'close' }],
        ['accordeur', 'C’est l’humidité.', { mood: 'peine' }],
        ['hisa', 'Oui. On dit tous ça.', { mood: 'peine' }],
        ['hisa', 'Vous, là. Dites quelque chose.', { mood: 'peur' }],
        ['hero', 'Bonjour, Odette.'],
        ['hisa', 'Ré. Un ré fatigué.', { mood: 'doute' }],
        ['hisa', 'Lui, je l’ai cherché six ans. Et vous, je ne vous connais pas. Dites-moi quoi faire, vite, avant que je réfléchisse.', { mood: 'peur' }],
        ['hero', 'La caler. Avec tes diapasons.'],
        ['hisa', 'Germaine aussi ?', { mood: 'peur' }],
        ['hero', 'Surtout Germaine.'],
        ['accordeur', 'Hisa, non ! Je monte ! Je monte avec toi, je te le promets !', { mood: 'peur' }],
        ['hisa', 'Le dernier soir, vous m’avez dit : « Ferme bien. »', { mood: 'peine', shot: 'close' }],
        ['hisa', 'Je ferme.'],
      ],
      do: { set: 'ame.sonne' },
    },
    encore: {
      say: [
        ['accordeur', 'Encore une fois. Pardonnez-moi encore.', { mood: 'peine' }],
        ['hisa', 'J’ai relu ma main. C’est toujours vous. Continuez, j’ai trois diapasons entre les dents.', { mood: 'ruse' }],
      ],
    },
  } },
  'ame.accordeur.victoire': { who: 'accordeur', start: 'a', nodes: {
    a: {
      say: [
        ['accordeur', 'J’ai levé la main, et vous avez baissé la vôtre. C’était convenu dans l’autre sens.', { mood: 'épuisé' }],
        ['accordeur', 'Vous, vous aviez levé la vôtre sans avoir mal. Moi, j’ai un peu mal, en fait. C’est nouveau.', { mood: 'épuisé', if: { flag: 'ame.leve' } }],
        ['hisa', 'Plus à gauche, Germaine. Non. Encore. Là. Elle ronfle du côté de la couture.', { mood: 'doute' }],
        ['accordeur', 'Elle les pose sans compter. J’ai toujours dû compter, moi.', { mood: 'peine' }],
        ['hero', 'Elle va se fendre ?'],
        ['accordeur', 'Je l’ai écrit chaque soir : « Demain, si on la touche, elle se fend. » Il y a six ans, je n’avais qu’à lui demander de tenir la lampe.', { mood: 'peine', shot: 'close' }],
        ['accordeur', 'L’eau me lâche les genoux. C’est très délicat de sa part.', { mood: 'épuisé' }],
      ],
      pick: [
        { text: '[L’aider à s’asseoir]', to: 'asseoir', do: [{ set: ['ame.bras', 'coude'] }, { bond: ['accordeur', 1] }] },
        { text: '[Aller tenir la lampe à Hisa]', to: 'lampe', do: [{ set: ['ame.bras', 'lampe'] }, { bond: ['hisa', 1] }] },
      ],
    },
    asseoir: { say: [['accordeur', 'Vous venez de me battre et vous me tenez le coude. On vous a très bien… Quelqu’un vous a très bien appris.', { mood: 'peine' }]] },
    lampe: { say: [['accordeur', 'Oui. Allez. Un peu à droite, elle déteste avoir l’ombre de ses doigts.']] },
  } },
  'ame.accordeur.defaite': { who: 'accordeur', start: [{ if: { flag: 'ame.perdu' }, to: 'encore' }, 'a'], nodes: {
    a: {
      say: [
        ['accordeur', 'Ne bougez pas tout de suite. Je vous tiens la tête hors de l’eau.'],
        ['accordeur', 'Vous ouvrez trop le coude gauche. Je vous le signale parce que nous allons recommencer, et que je ne voudrais pas vous faire mal.', { mood: 'peine' }],
        ['hero', 'Vous m’apprenez à vous battre ?'],
        ['accordeur', 'Je vous apprends à ne pas tomber. Respirez. Vous me direz quand.'],
      ],
      do: { set: 'ame.perdu' },
    },
    encore: { say: [['accordeur', 'C’était bien mieux. Le coude, surtout. Soufflez, j’attends.']] },
  } },
  'ame.hisa.silence': { who: 'hisa', start: 'a', nodes: {
    a: {
      say: [
        ['hisa', 'Sept diapasons, une cuillère à soupe et une grande clé. Elle ne bougera plus. C’était bien ça que vous vouliez ?', { mood: 'épuisé' }],
        ['hero', 'C’était ça.'],
        ['hisa', 'Quelqu’un m’a tenu la lampe. Du bon côté. D’habitude, je dois demander.', { mood: 'doute', if: si('ame.bras', 'lampe') }],
        ['hisa', 'Vous l’avez aidé à s’asseoir. Moi, je n’aurais pas pu. Je crois que je suis fâchée, et je ne sais plus depuis quand.', { mood: 'doute', if: si('ame.bras', 'coude') }],
        ['hisa', 'Je peux vous dire un truc idiot ? J’ai descendu l’escalier avec quelqu’un. On comptait les marches. J’en ai sauté deux, et quelqu’un l’a remarqué.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: 'La trois et la quatre. C’est moi, {nom}.', to: 'moi', do: { set: ['ame.retour', 'moi'] } },
        { text: '[Tout reprendre au premier soir]', to: 'debut', do: { set: ['ame.retour', 'debut'] } },
      ],
    },
    moi: {
      say: [
        ['hisa', '{nom}.', { mood: 'doute' }],
        ['hisa', 'Elles étaient glissantes. {nom}. Elles étaient glissantes !', { mood: 'peine', shot: 'close' }],
      ],
      to: 'retour',
    },
    debut: {
      say: [
        ['hero', 'Trente-huit et demi.'],
        ['hisa', 'Et demi ? C’est très précis. De quoi ?', { mood: 'doute' }],
        ['hero', 'Je ne sens rien.', { if: si('ame.aveu', 'vrai') }],
        ['hisa', 'C’est formidable. Non, c’est triste. Non. C’est…', { mood: 'doute', if: si('ame.aveu', 'vrai') }],
        ['hero', 'Utile. Tu cherchais le mot. Je m’appelle {nom}.', { if: si('ame.aveu', 'vrai') }],
        ['hero', 'J’ai de l’eau dans l’œil.', { if: si('ame.aveu', 'feinte') }],
        ['hisa', 'Dans un seul ? D’habitude, ils travaillent par…', { mood: 'doute', if: si('ame.aveu', 'feinte') }],
        ['hero', 'L’autre se repose. Je m’appelle {nom}.', { if: si('ame.aveu', 'feinte') }],
        ['hisa', '{nom}.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'retour',
    },
    retour: {
      say: [
        ['hisa', 'C’est toi ! Je t’ai dit vous ! Je t’ai demandé qui tu étais !', { mood: 'joie' }],
        ['hero', 'J’ai boudé un peu.'],
        ['hisa', 'Tu me l’avais dit, ton nom. Je l’ai senti partir, comme un savon dans le bain.', { mood: 'peine', if: si('ame.main', 'nom') }],
        ['hisa', 'Le moment le plus important de ma vie, et j’ai lu « œufs ».', { mood: 'joie', if: si('ame.main', 'main') }],
        ['hisa', 'Et tu m’as parlé comme à une vanne. Juste assez serré. Tu as raté un métier.', { mood: 'joie', if: si('ame.main', 'vanne') }],
        ['hisa', 'Il a dit qu’il montait. Je l’ai cru. Pendant une phrase entière, j’étais contente.', { mood: 'peine' }],
        ['hero', 'Tu as fermé quand même.'],
        ['hisa', 'Je suis contente que tu sois… étanche. Non. Zut. Attends, je la refais.', { mood: 'doute' }],
        ['hisa', 'Tu m’as manqué. Un quart d’heure, et je ne savais même pas que c’était toi. Celle-là, je la garde.', { mood: 'peine' }],
        ['hisa', 'Écoute.'],
        ['hero', 'Je n’entends rien.'],
        ['hisa', 'Moi non plus.', { mood: 'joie', shot: 'wide' }],
      ],
    },
  } },
  'ame.accordeur.apres': { who: 'accordeur', start: 'a', nodes: {
    a: {
      say: [
        ['accordeur', 'Vous n’aviez pas fini votre tasse. Je l’ai réchauffée. C’est une hérésie, mais l’orge a pris l’eau.', { if: si('ame.the', 'bu') }],
        ['accordeur', 'Vous n’aviez pas voulu de tasse. J’en ai refait une. On peut changer d’avis, il n’y a pas d’heure. Il n’y a plus d’heure.', { if: si('ame.the', 'debout') }],
        ['accordeur', 'Le coude était parfait, à la fin.', { if: { flag: 'ame.perdu' } }],
        ['accordeur', 'Mon coude vous remercie. On ne l’avait pas tenu depuis longtemps.', { mood: 'peine', if: si('ame.bras', 'coude') }],
        ['accordeur', 'J’ai jeté la cire. C’est plein de bruits, en fait. Une goutte, là. Hisa qui renifle.'],
        ['hisa', 'Je ne renifle pas !', { mood: 'colère' }],
        ['accordeur', 'Quelqu’un a crié « glissantes », tout à l’heure, avec beaucoup de cœur. Je n’ai pas osé demander.', { mood: 'doute', if: si('ame.retour', 'moi') }],
        ['accordeur', 'Trente-huit et demi. Je m’en souviens, de ce soir-là. J’avais ouvert un peu tôt. Je me demandais qui l’avait remarqué.', { mood: 'doute', if: si('ame.retour', 'debut') }],
        ['accordeur', 'Ma clé est dans la cloche, je crois.'],
        ['hisa', 'Vous l’aviez laissée pour que je m’en serve.', { mood: 'colère' }],
        ['accordeur', 'Oui. Oui, c’est vrai. Elle est très bien, là.', { mood: 'peine' }],
        ['accordeur', 'Ceci est à vous. C’était dans la poche du manteau bleu. J’avais ordre de tout fondre. On ne fond pas un caillou.', { mood: 'peine', shot: 'close' }],
        ['hero', 'Il est gris.'],
        ['accordeur', 'Je l’ai beaucoup regardé. Je n’ai jamais trouvé ce qu’il avait de particulier.'],
        ['accordeur', 'J’ai écrit une lettre, aussi. Une seule. Je me suis exercé trois soirs avant de poser le nom sur l’enveloppe. Pour l’adresse, je ne savais pas. Je l’ai confiée à la route.', { mood: 'peine' }],
      ],
      pick: [
        { text: 'Elle est peut-être arrivée.', to: 'arrivee', do: [{ set: ['ame.courrier', 'arrive'] }, { bond: ['accordeur', 1] }] },
        { text: 'Une lettre. En dix ans.', to: 'reproche', do: { set: ['ame.courrier', 'reproche'] } },
      ],
    },
    arrivee: { say: [['accordeur', 'Je n’oserai pas vous demander si l’écriture était lisible.', { mood: 'peine' }]], to: 'suite' },
    reproche: { say: [['accordeur', 'Contre trois mille six cents soirs de carnets. J’ai fait la division, elle est honteuse.', { mood: 'peine' }]], to: 'suite' },
    suite: {
      say: [
        ['hero', 'Qui a fondu les cinq cloches ?'],
        ['accordeur', 'Une femme qui m’a tout appris, et qui se souvient de tout le monde. Je ne vous mentirai pas, et je ne la livrerai pas. Elle est là où plus rien ne sonne.'],
        ['accordeur', 'Le dernier nom ajouté, la nuit des cinq cloches, venait de chez vous. Il paraît qu’il est parti avec ceux qui prennent la mer.', { mood: 'doute' }],
        ['hero', 'Je l’ai retrouvé.', { if: { flag: 'cloche.kiri' } }],
        ['accordeur', 'Retrouvé. Alors permettez, je vous ressers. Cela se fête, et je n’ai que de l’orge.', { mood: 'joie', if: { flag: 'cloche.kiri' } }],
        ['accordeur', 'Celle-ci ne prendra plus personne. Elle ne rendra rien non plus. Il faudra dire chaque nom à quelqu’un, et lui dire qui c’était. Sinon, c’est un passant qui se présente.'],
        ['hero', 'Un nom et une adresse. Ça se livre.'],
        ['accordeur', 'Les parapluies et l’écritoire, sur le quai. Je les entends par la gouttière. Le mardi, il raconte une histoire drôle. Elle ne l’est pas. Elle rit. Ils vont bien, vous savez.', { mood: 'peine', shot: 'close' }],
        ['hero', 'Je sais.'],
        ['accordeur', 'Vous allez leur dire ?', { mood: 'doute' }],
        ['hero', 'Je ne sais pas.'],
        ['accordeur', 'La vôtre n’aurait que deux rues à faire.', { if: si('ame.courrier', 'arrive') }],
        ['accordeur', 'N’attendez pas d’avoir une division aussi longue que la mienne.', { mood: 'peine', if: si('ame.courrier', 'reproche') }],
        ['hisa', 'Et lui, on en fait quoi ? Ne me demande pas. J’ai deux réponses, et l’une des deux est une clé de douze.', { mood: 'colère' }],
      ],
      pick: [
        { text: 'Vous lirez les noms. Tous. À voix haute, la porte ouverte.', to: 'reste', do: { set: ['ame.accordeur', 'reste'] } },
        { text: 'Quittez la ville. Ils n’ont plus besoin qu’on les garde.', to: 'part', do: { set: ['ame.accordeur', 'part'] } },
      ],
    },
    reste: {
      say: [
        ['accordeur', 'La porte ouverte. Ils vont m’entendre.', { mood: 'peur' }],
        ['hero', 'Commencez par le vôtre.'],
        ['accordeur', 'Gensai. Pardon, c’est un peu rouillé. Gensai.', { mood: 'doute' }],
        ['accordeur', 'Ensuite, le mari de la dame au manteau. Il est à quelqu’un, vous aviez raison.', { mood: 'peine', if: si('ame.manteau', 'droit') }],
        ['accordeur', 'Ensuite, le mari de la dame au manteau. Et si elle passe, je lui demanderai son avis. Avec dix ans de retard, et sans tournure.', { mood: 'peine', if: si('ame.manteau', 'avis') }],
        ['accordeur', 'Ensuite, le mari de la dame au manteau. Je ne sais toujours pas, vous savez. Si elle passe, je le lui dirai comme ça.', { mood: 'peine', if: si('ame.manteau', 'doute') }],
        ['hisa', 'J’apporterai de l’eau. Pour les gens qui descendront. S’il en reste au fond, il en aura.', { mood: 'colère' }],
      ],
      do: { bell: 'ame' },
    },
    part: {
      say: [
        ['accordeur', 'Au bout de la digue, on n’entend ni les pompes, ni personne. Je n’avais jamais pensé que ça pouvait être une punition.', { mood: 'peine' }],
        ['accordeur', 'Je laisse les carnets. Les quarante et un sont à la fin, avec ce que chacun mettait dans sa soupe. Je déjeunais avec eux, sur le chantier.', { mood: 'peine', shot: 'close' }],
        ['accordeur', 'Pour la dame au manteau, voyez page six. Il chantait en marchant. Elle aimera peut-être le savoir. Ou peut-être pas.', { mood: 'doute' }],
        ['hisa', 'Maître Gensai. Prenez un des deux parapluies. C’est vous qui les aviez préparés.', { mood: 'peine' }],
      ],
      do: { bell: 'ame' },
    },
  } },

  // 8. Trois sacs
  'ame.daigen.noms': { who: 'ame.daigen', start: 'a', nodes: {
    a: {
      say: [
        ['ame.daigen', 'Trente-neuf. Je m’arrête. Il me faut un verre d’eau, un tabouret, et que Dame Shizu s’en aille.', { mood: 'colère' }],
        ['hero', 'Elle est contre le mur. Debout.'],
        ['ame.daigen', 'Elle a apporté son bol ! Elle a signé quarante et un noms, et elle a apporté son bol !', { mood: 'colère' }],
        ['ame.shizu', 'Je n’attends pas la soupe. J’attends le quarante et unième.'],
        ['ame.daigen', 'Eh bien, attendez ! Pardon. Non. Pas pardon !', { mood: 'colère' }],
        ['ame.daigen', 'Je ne me suis jamais mis en colère. Je ne sais pas où ça se pose. J’ai plié une louche.', { mood: 'peur' }],
        ['shinobi.nagato', 'Donne. Je vais servir pendant que tu lis.'],
        ['ame.daigen', 'Si je lis maintenant, je vais hurler son nom.'],
        ['shinobi.nagato', 'Quand j’ai perdu mon ami, j’ai hurlé le sien jusqu’à perdre la voix.'],
        ['ame.daigen', 'Et après ?'],
        ['shinobi.nagato', 'Konan l’a dit pour moi. Je connais les deux derniers noms, Daigen. Si ta voix lâche, je continue.', { mood: 'peine' }],
        ['ame.daigen', 'L’autre jour, on lui a jeté un chou. Moi, je l’ai ramassé et je l’ai mis dans la soupe. Aujourd’hui, je le relancerais. Cuit.', { mood: 'colère', if: si('ame.shizu', 'afficher') }],
        ['ame.daigen', 'Elle m’a donné la page. Il y a trente traits dans la marge, elle l’a découverte trente fois. Et je devrais la plaindre ?', { mood: 'colère', if: si('ame.shizu', 'montrer') }],
      ],
      pick: [
        { text: 'Servez-la. Elle n’a plus que ce bol.', to: 'servir', do: { set: ['ame.louche', 'servir'] } },
        { text: 'Qu’elle attende. Les autres ont attendu dix ans.', to: 'debout', do: { set: ['ame.louche', 'debout'] } },
        { text: '[Redresser la louche]', to: 'louche', do: [{ set: ['ame.louche', 'louche'] }, { bond: ['ame.daigen', 1] }] },
      ],
    },
    servir: {
      say: [
        ['ame.daigen', 'Non. Demain, peut-être. Et demain, je dirai non aussi.', { mood: 'colère' }],
        ['ame.shizu', 'Bien. À quelle heure ?'],
        ['ame.daigen', 'Midi.', { mood: 'doute' }],
        ['ame.shizu', 'J’y serai.'],
      ],
      to: 'suite',
    },
    debout: {
      say: [
        ['ame.shizu', 'C’est exact. J’ai de bonnes chaussures.'],
        ['ame.daigen', 'Elle ne se défend même pas. C’est très énervant.', { mood: 'peine' }],
      ],
      to: 'suite',
    },
    louche: {
      say: [
        ['ame.daigen', 'Elle penche encore.'],
        ['hero', 'Elle servira mieux à gauche.'],
        ['ame.daigen', 'Ceux de gauche en ont toujours moins. Bon. Au moins, elle n’aura pas été pliée pour rien.', { mood: 'joie' }],
      ],
      to: 'suite',
    },
    suite: {
      say: [
        ['ame.daigen', 'Quarante. Il mettait du gingembre partout. On a tous dit : « Ah oui, le gingembre. »', { mood: 'peine' }],
        ['ame.daigen', 'Quarante et un. Hayato, contremaître.', { mood: 'peine', shot: 'wide' }],
        ['ame.daigen', 'Mon bain ! C’était lui ! Je me suis excusé auprès d’un nuage de vapeur, tu te rends compte ? Il a été très correct.', { mood: 'joie', if: { done: 'ame.casiers' } }],
        ['ame.shizu', 'Il avançait ma montre de cinq minutes. Sinon, j’arrivais quand tout était froid. Je l’ai fait réparer. Deux fois.', { mood: 'peine', shot: 'close' }],
        ['ame.shizu', 'Son nom, vous me l’aviez dit deux fois, à la vanne. Il m’en fallait une troisième.', { mood: 'peine', if: si('ame.hayato', 'dit') }],
        ['ame.shizu', 'En face de son nom, j’avais inscrit « après ». J’ai barré.', { mood: 'peine', if: si('ame.hayato', 'garde') }],
        ['ame.tetsu', 'Pour le dix-neuvième, j’ai posé la seconde lanterne devant son bol. Ce n’est dans aucun article.', { mood: 'peine', if: { bond: ['ame.tetsu', 1] } }],
        ['ame.daigen', 'Au sixième, une dame est partie en courant. Elle est revenue avec un manteau d’homme. Regarde comme elle le tient. On dirait qu’il y a quelqu’un dedans.', { mood: 'peine' }],
        ['ame.daigen', 'Au douzième, Bunta a répondu : « Présent. » Pas fort, pour une fois. On n’a rien corrigé.', { mood: 'peine', if: si('ame.bal', 'dire') }],
        ['ame.daigen', 'Tu as sorti les bols de l’eau avant moi. On ne m’a jamais fait un cadeau pareil.', { mood: 'joie', if: si('ame.armoire', 'charge') }],
        ['ame.daigen', 'Tu voulais couler mon armoire. Regarde ce qu’il y avait dedans.', { if: si('ame.armoire', 'coule') }],
        ['ame.daigen', 'Dix-neuf à table, quarante et un au mur. Soixante. Dix ans que je tombe juste, et que je me corrige.', { mood: 'peine', shot: 'close' }],
        ['ame.daigen', 'Il reste une ligne, tout en bas. « Et l’enfant de la copiste. » L’écrivaine est au fond, avec son mari. Je fais quoi, moi ?', { mood: 'doute' }],
      ],
      pick: [
        { text: 'Lisez-la. Sans regarder personne.', to: 'lue', do: { set: ['ame.ligne', 'lue'] } },
        { text: 'Tournez la page.', to: 'passee', do: { set: ['ame.ligne', 'passee'] } },
      ],
    },
    lue: {
      say: [
        ['ame.daigen', '« Et l’enfant de la copiste. »'],
        ['ame.daigen', 'J’ai regardé le plafond, comme tu as dit. Elle a posé sa plume. Je l’ai entendue la poser.', { mood: 'peur' }],
      ],
      to: 'fin',
    },
    passee: { say: [['ame.daigen', 'Je tourne. J’ai de gros doigts, ça arrive. Mais je sors quand même un bol de plus. Voilà, mon compte est faux. Je respire mieux.', { mood: 'peine' }]], to: 'fin' },
    fin: { say: [['ame.daigen', 'Prends-en un, va. Ils ne finiront pas.']] },
  } },
  'ame.mugi.sec': { who: 'ame.mugi', start: 'a', nodes: {
    a: {
      say: [
        ['ame.mugi', 'Il se passe rien !', { mood: 'colère' }],
        ['ame.mugi', 'J’avais tout mis sur le boulanger. C’est toujours lui qui pleure en premier. Regarde-le. Il se mouche à vide.'],
        ['hero', 'Ils ont tous sorti leur mouchoir.'],
        ['ame.mugi', 'Ils savent plus quoi en faire. La dame, là, elle essuie la rambarde. Et lui, il a plié un bateau.', { mood: 'joie' }],
        ['ame.mugi', 'Et pour nos flaques, l’autre soir, j’ai recompté. Y en avait plus qu’une. Elle faisait toute la ville. T’as perdu quand même.', { mood: 'ruse', if: si('ame.flaques', 'parie') }],
        ['ame.mugi', 'Tu sais, les flaques ? Y en avait quarante-quatre. J’en gardais deux pour moi. Je te le dis parce que tu m’avais crue.', { mood: 'doute', if: si('ame.flaques', 'parole') }],
        ['ame.mugi', 'C’est fini pour toujours ? Alors moi, je pleurerai jamais comme les grands ?', { mood: 'doute', if: { not: { done: 'ame.larmes' } } }],
        ['ame.mugi', 'C’est fini pour toujours ? Heureusement que je l’ai fait une fois. C’était nul, mais c’est fait.', { if: { done: 'ame.larmes' } }],
      ],
      pick: [
        { text: 'Tu auras d’autres occasions.', to: 'occasions', do: { set: ['ame.billes', 'occasions'] } },
        { text: 'Tu paries sur quoi, maintenant ?', to: 'pari', do: { set: ['ame.billes', 'pari'] } },
      ],
    },
    occasions: {
      say: [
        ['ame.mugi', 'Lesquelles ? Combien ? À quel âge ?', { mood: 'joie' }],
        ['hero', 'Les genoux. Les départs. Les gens.'],
        ['ame.mugi', 'Je prends genoux.'],
      ],
      to: 'fin',
    },
    pari: { say: [['ame.mugi', 'Sur le premier qui rentre chez lui. Mais y en a pas un qui bouge. Ils restent, alors qu’y a rien à faire. C’est le pire pari de ma vie.', { mood: 'colère' }]], to: 'fin' },
    fin: {
      say: [
        ['ame.mugi', 'Et l’autre fois, on avait trouvé personne à gronder. Ben moi, j’ai trouvé. La cloche.', { mood: 'ruse' }],
        ['hero', 'C’est fait.'],
        ['ame.mugi', 'Fort ?'],
        ['hero', 'Avec une clé et une cuillère.'],
        ['ame.mugi', 'Ah ouais.', { mood: 'joie' }],
        ['ame.mugi', 'Y a le monsieur des parapluies qui t’attend. Il fait semblant de regarder l’eau. Y a plus d’eau.', { mood: 'ruse' }],
      ],
    },
  } },
  'ame.sanae.choix': { who: 'ame.sanae', start: 'a', nodes: {
    a: {
      say: [
        ['ame.kosei', 'Goûte ! Non, attends, souffle. Goûte ! Elle est bonne, et je n’ai rien changé !', { mood: 'joie' }],
        ['ame.sanae', 'Il est comme ça depuis ce matin. Les sacs sont dans l’entrée, la soupe est sur la table, et personne n’a mis le couvert.', { mood: 'ruse' }],
      ],
      pick: [
        { text: '[Prendre trois bols dans le placard]', to: 'bols', do: { set: ['ame.couvert', 'bols'] } },
        { text: '[S’asseoir sur la chaise qui boite]', to: 'chaise', do: { set: ['ame.couvert', 'chaise'] } },
      ],
    },
    bols: {
      say: [
        ['ame.sanae', 'Deuxième étagère, à… Oui. Là.', { mood: 'doute' }],
        ['ame.kosei', 'Moi, je les cherche encore. Vingt ans de mariage.', { mood: 'joie' }],
      ],
      to: 'table',
    },
    chaise: {
      say: [
        ['ame.sanae', 'Pas celle-là.'],
        ['hero', 'Incessamment.'],
        ['ame.kosei', 'Avec deux m ! Je me suis renseigné.', { mood: 'joie' }],
      ],
      to: 'table',
    },
    table: {
      say: [
        ['ame.sanae', 'Je vous remplis le troisième. L’autre nuit, vous l’aviez fini froid.', { if: si('ame.bol', 'reste') }],
        ['ame.sanae', 'L’autre nuit, vous m’aviez demandé de vous le garder. L’assiette est toujours dessus. À cause des mouches.', { mood: 'ruse', if: si('ame.bol', 'laisse') }],
        ['ame.sanae', 'À la halle, on a lu « et l’enfant de la copiste ». J’étais copiste. Il n’y en avait qu’une.', { mood: 'doute', if: si('ame.ligne', 'lue') }],
        ['ame.sanae', 'À la halle, Daigen a tourné deux pages. Il y avait encore une ligne. Je n’y peux rien, je vois les trous.', { mood: 'doute', if: si('ame.ligne', 'passee') }],
        ['ame.kosei', 'Mange, Sanae. Ça refroidit.', { mood: 'peur' }],
        ['ame.sanae', 'Vous m’aviez demandé quel matin. J’avais répondu qu’il pleuvait. Je l’ai retrouvé, hier, en lavant un bol.', { mood: 'doute' }],
        ['ame.sanae', 'Il y avait un enfant, là, debout devant l’évier. Personne de la rue. J’ai dit : « Bonjour, toi. Où sont tes parents ? » J’ai été très aimable.', { mood: 'peine' }],
        ['ame.kosei', 'L’enfant a dit : « Ben, là. » Et moi : « Là, c’est l’évier. » J’étais content de moi. J’en ai fait une blague, pour les clients.', { mood: 'peine' }],
        ['ame.sanae', 'Avant de sortir, l’enfant m’a demandé de garder son bol. J’ai dit : « Bien sûr. »', { mood: 'peine', shot: 'close' }],
        ['hero', 'Et vous l’avez gardé ?'],
        ['ame.sanae', 'Je ne sais plus. Je ne sais pas lequel c’était.', { mood: 'peur' }],
        ['ame.kosei', 'Il pleuvait dru. J’avais la main sur les parapluies. J’ai dit que je n’avais rien à sa taille.', { mood: 'peine' }],
        ['ame.kosei', 'Ses parents étaient au coin de la rue. Je me le dis tous les matins, sinon je ne peux plus toucher un manche.', { mood: 'peur' }],
        ['ame.sanae', 'Je sais. Je t’entends te le dire.', { mood: 'peine' }],
        ['ame.kosei', 'On a dormi, cette nuit. Tous les deux. Laisse-le dormir aussi, ce matin-là.', { mood: 'peine' }],
        ['ame.sanae', 'Moi, j’aimerais mieux savoir. Même mal écrit. Même avec une fin que je n’aime pas.', { mood: 'peine' }],
        ['ame.kosei', 'Et si la fin, c’est nous ?', { mood: 'peur', shot: 'wide' }],
        ['ame.sanae', 'Alors je voudrais la lire avant toi.', { mood: 'peine' }],
        ['ame.sanae', 'Vous qui portez le courrier partout. Vous croyez que cet enfant a retrouvé ses parents ?', { mood: 'doute', shot: 'close' }],
      ],
      pick: [
        { text: 'Oui. Ce soir. C’est moi.', to: 'dire', do: { set: ['ame.choix', 'dire'] } },
        { text: 'Oui. Ils vont bien, tous les trois.', to: 'taire', do: { set: ['ame.choix', 'taire'] } },
      ],
    },
    dire: {
      say: [
        ['ame.sanae', '« Ce soir » ne va pas avec « a retrouvé ». Il faudrait… Il faudrait mettre…', { mood: 'doute' }],
        ['hero', '{nom}. C’est gravé dans ma clochette. C’est vous qui l’aviez choisi.'],
        ['ame.sanae', '{nom}.', { mood: 'peine', shot: 'close' }],
        ['ame.kosei', 'Il faut que je remue la soupe.', { mood: 'peur', shot: 'wide' }],
        ['hero', 'Il est parti sans la cuillère.'],
        ['ame.sanae', 'Quand il quitte la table comme ça, c’est qu’il est allé chercher ce qu’il veut dire. Laissez-le. Laisse-le.', { mood: 'peine' }],
        ['ame.sanae', 'Je t’ai dit « Bonjour, toi ». Comme à l’enfant des voisins.', { mood: 'peine' }],
        ['hero', 'Je vous avais demandé de garder mon bol.'],
        ['ame.sanae', 'Le troisième. Je le sors tous les soirs. Je croyais que je comptais mal.', { mood: 'peine', shot: 'close' }],
        ['ame.sanae', 'Tu as pris les bols sans demander où. Je l’ai vu. Je n’ai rien dit, j’avais peur que tu aies une bonne explication.', { mood: 'peine', if: si('ame.couvert', 'bols') }],
        ['ame.kosei', 'Six ans. Sept. Huit, la toile est mauvaise, c’était une mauvaise année. Neuf. Dix. Celui de onze ans penche.', { mood: 'peine' }],
        ['ame.kosei', 'Douze. Treize, il est vert, tu aurais râlé. Quatorze.', { mood: 'peine' }],
      ],
      to: 'dixieme',
    },
    dixieme: {
      if: si('ame.parapluie', 'prendre'), else: 'rendu',
      say: [
        ['ame.kosei', 'Il en manque un.'],
        ['hero', 'Je l’ai sur le dos.'],
        ['ame.kosei', 'Oui. Oui, bien sûr. C’est là qu’il va.', { mood: 'peine' }],
      ],
      to: 'connaitre',
    },
    rendu: {
      say: [
        ['ame.kosei', 'Et celui-là. Tu me l’avais laissé sur les bras.'],
        ['hero', 'Je n’osais pas vous dire qu’il m’allait.'],
        ['ame.kosei', 'Prends-le. S’il te plaît. Je vais le casser, à force de le tenir.', { mood: 'peine' }],
      ],
      to: 'connaitre', do: { give: 'parapluie-dix' },
    },
    connaitre: {
      say: [
        ['hero', 'Tenez. On m’en a vendu deux. Le second était pour vous.', { if: { item: 'mouchoirs-otama' } }],
        ['ame.kosei', 'Tu sautais. Sur le paillasson, à pieds joints, avant d’entrer. Je n’ai que ça. Je n’ai rien d’autre, je cherche, et je n’ai que ça.', { mood: 'peine', shot: 'close' }],
        ['ame.kosei', 'Et j’ai loué ta chambre à un marchand de sel ! Un mois ! Il est parti en demandant pardon. C’est moi qui lui dois des excuses, à celui-là aussi.', { mood: 'colère' }],
        ['hero', 'Écrivez-les. Je les porterai.'],
        ['hero', 'J’ai déjà eu votre lettre. « Cher toi, ».', { if: { item: 'lettre-sanae' } }],
        ['ame.sanae', 'Il y a une faute dedans !', { mood: 'peur', if: { item: 'lettre-sanae' } }],
        ['hero', 'Je ne l’ai pas trouvée.', { if: { item: 'lettre-sanae' } }],
        ['ame.sanae', 'Tu m’avais dit que tu connaissais quelqu’un. Et moi, je t’ai répondu : « Pas aujourd’hui. »', { mood: 'peine', if: si('ame.lettre', 'promise') }],
        ['hero', 'J’ai remis un caillou dans la boîte. Il en manquait un.'],
        ['ame.sanae', 'Tous pareils. Je crois que tu les voulais tous pareils. Pour que les autres ne soient pas jaloux.', { mood: 'doute' }],
        ['ame.sanae', 'Je ne sais rien de toi. C’est affreux. Il me faut du papier.', { mood: 'peur' }],
        ['ame.kosei', 'Il y a le cahier, à l’atelier. Je n’y ai pas touché. C’était marqué : « Même papa. »', { mood: 'peine' }],
        ['ame.sanae', 'La première ligne est à toi. Écris. Tu tiens ta plume trop près du bec.', { mood: 'joie' }],
        ['hero', 'J’appuie trop ?'],
        ['ame.sanae', 'Oui.', { mood: 'joie' }],
        ['ame.kosei', 'Cette chaise, je n’arrivais pas à la réparer. Il me fallait quelqu’un pour l’essayer.', { mood: 'joie', if: si('ame.couvert', 'chaise') }],
        ['ame.kosei', 'La petite des tuyaux est devant la porte, sous un parapluie. Il ne pleut pas.', { mood: 'doute', if: si('ame.promesse', 'comment') }],
        ['hero', 'C’est pour moi. Elle avait promis.', { if: si('ame.promesse', 'comment') }],
        ['ame.sanae', 'Alors quatre bols. Kôsei, quatre ! Recompte !', { mood: 'joie', if: si('ame.promesse', 'comment') }],
        ['ame.sanae', 'Tu peux nous dire tu, tu sais.'],
        ['hero', 'Demain.'],
        ['ame.sanae', 'Demain. Je le note.', { mood: 'joie' }],
      ],
      do: [{ bond: ['ame.sanae', 2] }, { bond: ['ame.kosei', 2] }],
    },
    taire: {
      say: [
        ['ame.sanae', 'Tous les trois.', { mood: 'doute' }],
        ['hero', 'Je passe dans beaucoup de maisons. On finit par savoir.'],
        ['ame.kosei', 'Tu vois. Tu vois, Sanae ! Au coin de la rue !', { mood: 'joie' }],
        ['hero', 'Pas bien loin.', { mood: 'peine', shot: 'close' }],
        ['ame.kosei', 'Et pour la pluie ? On lui a trouvé un parapluie ?', { mood: 'doute' }],
        ['hero', 'Fait exprès. À sa taille.'],
        ['ame.kosei', 'Ah. Ça, c’est du travail. Je suis content que quelqu’un l’ait fait.', { mood: 'joie' }],
        ['ame.sanae', 'Des copistes, il y en a dans toutes les villes, je suppose.', { mood: 'doute', if: si('ame.ligne', 'lue') }],
        ['ame.sanae', 'Et la ligne de trop, c’était sans doute une tache.', { mood: 'doute', if: si('ame.ligne', 'passee') }],
        ['hero', 'Sans doute.'],
        ['ame.sanae', 'Et le bol ?', { mood: 'peur' }],
        ['hero', 'On le lui a gardé.'],
        ['ame.sanae', 'Bien. Alors celui-ci, je peux débarrasser.', { mood: 'peine', shot: 'close' }],
        ['hero', 'Pas encore. Je n’ai pas fini.', { mood: 'peine' }],
        ['ame.kosei', 'Prends-en donc ! Elle est bonne ! Pour une fois, elle est bonne !', { mood: 'joie' }],
        ['ame.sanae', 'Sur votre bail, il y a « Courrier ». J’ai beau retirer les guillemets, ce n’est pas un nom. J’écris quoi ?', { mood: 'ruse', if: si('ame.bail', 'courrier') }],
        ['ame.sanae', 'Il reste une ligne blanche, sur votre bail. Vous deviez la remplir en partant. À quel nom ?', { mood: 'ruse', if: si('ame.bail', 'blanc') }],
        ['hero', '{nom}.'],
        ['ame.sanae', '{nom}. C’est un joli prénom. Je l’aurais choisi.', { shot: 'close' }],
        ['ame.sanae', 'Et voilà, un pâté. En plein sur la majuscule. Ma main a sauté.', { mood: 'doute' }],
        ['ame.kosei', 'C’est l’humidité.'],
        ['ame.sanae', 'Et ma lettre ? Vous avez trouvé à qui la donner ?', { if: { item: 'lettre-sanae' } }],
        ['hero', 'Elle est arrivée. On n’a pas trouvé la faute.', { if: { item: 'lettre-sanae' } }],
        ['ame.sanae', 'Ce quelqu’un que vous connaissiez. Ne me dites toujours pas qui. Dites-moi si on lui regarde ses ourlets.', { mood: 'peine', if: si('ame.lettre', 'promise') }],
        ['hero', 'Depuis peu.', { if: si('ame.lettre', 'promise') }],
        ['ame.kosei', 'La petite des tuyaux est devant la porte, sous un parapluie. Il ne pleut pas.', { mood: 'doute', if: si('ame.promesse', 'comment') }],
        ['hero', 'Elle s’est trompée de jour.', { if: si('ame.promesse', 'comment') }],
        ['ame.sanae', 'La chambre, on ne la louera plus. On la garde libre. Au cas où.'],
      ],
      to: 'garde',
    },
    garde: {
      if: si('ame.parapluie', 'prendre'), else: 'donne',
      say: [['ame.kosei', 'Et fais attention au parapluie. Il est idiotement à ta taille. L’an prochain, je n’en ferai peut-être pas. J’ai l’impression d’avoir fini.', { mood: 'joie' }]],
      to: 'cailloux',
    },
    donne: {
      say: [['ame.kosei', 'Et le parapluie, cette fois, tu ne discutes pas. Il est idiotement à ta taille. Chez moi, il ne fait que pendre.', { mood: 'joie' }]],
      to: 'cailloux', do: { give: 'parapluie-dix' },
    },
    cailloux: {
      say: [
        ['ame.kosei', 'Et la chaise, je la répare demain. Avec deux m.', { mood: 'joie', if: si('ame.couvert', 'chaise') }],
        ['ame.sanae', 'Vous rangerez les bols ? Vous savez où.', { mood: 'calme', if: si('ame.couvert', 'bols') }],
        ['ame.sanae', 'Kôsei, tu as touché à la boîte ? J’avais compté quatorze cailloux. Il y en a quinze.', { mood: 'doute' }],
        ['ame.kosei', 'Tu en avais oublié un.', { shot: 'wide' }],
      ],
      do: [{ bond: ['ame.sanae', 1] }, { bond: ['ame.kosei', 1] }],
    },
  } },
  'ame.otama.depart': { who: 'ame.otama', start: 'a', nodes: {
    a: {
      if: si('ame.prix', 'marchande'), else: 'sept',
      say: [['ame.otama', 'Mes mouchoirs. Je reprends et je rembourse la moitié. La moitié de cinq, ça fait deux. Ne discute pas, tu as déjà discuté à l’arrivée.', { mood: 'ruse' }]],
      to: 'dire', do: { money: 2 },
    },
    sept: {
      say: [['ame.otama', 'Mes mouchoirs. Je reprends et je rembourse la moitié. La moitié de sept, ça fait trois. Le demi reste dans la maison.', { mood: 'ruse' }]],
      to: 'dire', do: { money: 3 },
    },
    dire: {
      if: si('ame.choix', 'dire'), else: 'taire',
      say: [
        ['ame.otama', 'Un sec, un trempé. Qui a pleuré dans mon article ?', { mood: 'doute' }],
        ['hero', 'Mon père.'],
        ['ame.otama', 'Celui-là, je le reprends au prix du neuf. Tu n’en parles à personne, j’ai mis quarante ans à avoir mauvaise réputation.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'affaires', do: [{ take: 'mouchoirs-otama' }, { money: 3 }],
    },
    taire: {
      say: [
        ['ame.otama', 'Deux secs. Pas un pli. Tu sors de chez l’écrivaine avec deux mouchoirs secs.', { mood: 'doute' }],
        ['hero', 'Personne n’en a eu besoin.'],
        ['ame.otama', 'Garde-les. Et garde l’argent. Ces choses-là, ça vous prend sur la route, et sur la route, je n’ai pas d’étal.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'affaires',
    },
    affaires: {
      say: [['ame.otama', 'Tu ne t’en vas pas. C’est que tu as une question. Une seule, et vite : sans averse, je n’ai plus que mon temps à vendre.', { mood: 'ruse' }]],
      pick: [
        { text: 'Vous allez vendre quoi, maintenant ?', to: 'vendre' },
        { text: 'Et Mugi, ses billes ?', to: 'mugi' },
        { text: 'Les deux initiales, sur vos mouchoirs ?', if: { done: 'ame.mouchoirs' }, to: 'initiales' },
      ],
    },
    vendre: { say: [['ame.otama', 'Des souvenirs de l’averse. Un flacon d’eau, un bouchon, six ryôs. Le boulanger en a pris deux. C’est de l’eau du robinet, il le sait, il a pleuré quand même.', { mood: 'ruse' }]], to: 'fin' },
    mugi: {
      say: [
        ['ame.otama', 'Elle m’en a emprunté sept. À un taux que je n’oserais pas faire à un adulte.', { mood: 'joie' }],
        ['ame.otama', 'Depuis hier soir, elle se jette exprès sur les genoux. Je ne sais pas qui lui a mis ça en tête. Je le saurai.', { mood: 'colère', if: si('ame.billes', 'occasions') }],
        ['ame.otama', 'Elle a fini par gagner, remarque. Le premier rentré, hier soir, c’était moi. Mes pieds.', { mood: 'joie', if: si('ame.billes', 'pari') }],
      ],
      to: 'fin',
    },
    initiales: { say: [['ame.otama', 'Au vingt-troisième nom, je me suis piquée. J. N. J’étais mariée, figure-toi. Il ronflait. Je l’aurais étouffé.', { mood: 'peine', shot: 'close' }]], to: 'fin' },
    fin: {
      say: [
        ['ame.otama', 'Le marchand de parapluies a remonté un crochet, ce matin, dans son entrée. Il a fait venir toute la rue. Pour un crochet.', { mood: 'joie', if: si('ame.choix', 'dire') }],
        ['ame.otama', 'Le marchand de parapluies a sifflé en ouvrant ses volets, ce matin. Faux, d’ailleurs. En dix ans de voisinage, c’est une première.', { mood: 'joie', if: si('ame.choix', 'taire') }],
        ['shinobi.konan', 'Cet oiseau vient de chez toi. Ta mère a écrit sur les deux ailes.', { if: si('ame.choix', 'dire') }],
        ['hero', '« Rentre quand tu veux. » Et sur l’autre, elle a mis les horaires des repas.', { mood: 'joie', if: si('ame.choix', 'dire') }],
        ['shinobi.konan', 'J’ai plié un oiseau pour toi. Il retrouvera la fenêtre de la copiste.', { if: si('ame.choix', 'taire') }],
        ['hero', 'Il est tout blanc.', { if: si('ame.choix', 'taire') }],
        ['shinobi.konan', 'Tu écriras quand tu voudras.', { mood: 'peine', if: si('ame.choix', 'taire') }],
        ['ame.otama', 'Dame Shizu fait la queue à midi pour qu’on lui dise non. Elle est à l’heure. C’est toi qui as arrangé ça ? J’aurais pris une commission.', { mood: 'ruse', if: si('ame.louche', 'servir') }],
        ['ame.otama', 'Dame Shizu est restée debout contre ce mur jusqu’à la fermeture. J’ai fini par lui vendre un tabouret. Au double. Elle a dit que c’était le prix.', { mood: 'doute', if: si('ame.louche', 'debout') }],
        ['ame.otama', 'Daigen montre sa louche à tout le monde. Il dit que c’est un modèle pour gauchers.', { mood: 'joie', if: si('ame.louche', 'louche') }],
        ['ame.otama', 'Allez, file. Et repasse un soir, à l’heure de l’averse. Il n’y a plus rien à voir. On y va tous.'],
      ],
    },
  } },
}

// L'heure ne passe pas toute seule : une scène de jour commence par attendre le jour, si le joueur arrive de nuit.
const pasLeJour = { not: { hour: 0 } }
export const quests = {
  'ame.annexe': {
    kind: 'main', title: 'La page de trop', rank: 'B',
    steps: [
      { kind: 'wait', hour: 0, at: L.guet, if: pasLeJour, goal: 'La tour n’ouvre qu’au matin. Attends devant la porte : elle grince, tu ne la rateras pas.' },
      { kind: 'talk', who: 'ame.yae', talk: 'ame.yae.archives', goal: 'Demande à la gardienne de la tour comment monter aux archives.' },
      { kind: 'trial', game: 'infiltration', at: L.archives, goal: 'Entre dans la tour pendant l’heure des brioches.', with: { target: 'le sous-main de la copiste', twist: 'pluie' } },
      { kind: 'trial', game: 'code', at: L.copies, goal: 'Frotte le sous-main au fusain et lis ce qui remonte.' },
      {
        kind: 'find', do: { give: 'page-copiste' }, goal: 'Lis la page, puis cherche ce que la tour a gardé de cette année-là.',
        spots: [
          { at: { ...L.copies, name: 'Pupitre du fond' }, name: 'Dernière page de Sanae', note: 'Quarante et un noms, serrés comme des gens sous un auvent. Dessous, d’une autre main, qui appuyait à peine : « et l’enfant de la copiste ». Sanae relit toujours deux fois. Le lendemain, elle n’a rien trouvé à corriger.' },
          { at: { ...L.copies, name: 'Pupitre du fond' }, name: 'Bas de la page', note: 'Cinq signatures. L’eau en a mangé quatre. La cinquième est si grande qu’il en reste assez : Shizu.' },
          { at: L.archives, name: 'Reçu de dix parapluies', note: '« Livrés en pleine séance par Kôsei, du quai. » Au dos, d’une main pressée : « Il a attendu que la pluie se calme. Il a tout entendu. »' },
          { at: L.trouves, name: 'Registre des objets trouvés', note: '« Manteau d’enfant, bleu, une poche décousue. Repris par le conseil. Motif : fonte. » Yae a mis un point d’interrogation dans la marge. L’année suivante, elle en a mis un deuxième.' },
        ],
      },
      { kind: 'talk', who: 'ame.tetsu', talk: 'ame.tetsu.halte', at: L.duelArchives, goal: 'Sors de la tour. Deux lanternes te barrent la route.' },
      { kind: 'fight', foe: 'ame.garde', at: L.duelArchives, goal: 'Résiste à une arrestation réglementaire.' },
      { kind: 'talk', who: 'ame.tetsu', talk: 'ame.tetsu.article', at: L.duelArchives, goal: 'Montre la page à Tetsu.' },
      { kind: 'talk', who: 'ame.shizu', talk: 'ame.shizu.signature', goal: 'Porte la page à celle qui l’a signée, au bureau des écluses.' },
      { kind: 'wait', hour: 1, at: L.ecluses, if: si('ame.shizu', 'montrer'), goal: 'Reste devant le bureau des écluses jusqu’au soir. Toutes les heures, un tiroir s’ouvre. Toutes les heures, un silence.' },
      { kind: 'wait', hour: 1, at: L.panneau, if: si('ame.shizu', 'afficher'), goal: 'Cloue la page bien droite au panneau des halles, et reste jusqu’au soir. Il y a foule. Personne ne parle.' },
    ],
    reward: [{ xp: 180 }, { money: 50 }, { start: 'ame.vanne' }],
  },
  'ame.vanne': {
    kind: 'main', title: 'Vider le ciel', rank: 'B',
    steps: [
      { kind: 'wait', hour: 0, at: L.chambre, goal: 'Rentre dormir dans ta chambre, quai des Baleines. Hisa te fait dire : demain matin, et avec des bottes.' },
      { kind: 'talk', who: 'hisa', talk: 'ame.hisa.plan', goal: 'Hisa a un plan. Va l’entendre au banc des diapasons.' },
      { kind: 'chapter', n: 10, at: L.sceaux, goal: 'Remets les pompes à l’endroit, salle par salle.', with: { rooms: ['eau', 'poids', 'echo'] } },
      { kind: 'talk', who: 'hisa', talk: 'ame.hisa.pompes', at: L.manometre, goal: 'Hisa regarde fixement le grand manomètre. Rejoins-la.' },
      {
        kind: 'walk', who: 'hisa', at: L.manometre, to: L.vanne, goal: 'Traverse la ville avec Hisa jusqu’à la grande vanne.',
        lines: [
          ['hisa', 'Il me tapait le front avec un diapason. Il disait : « C’est creux, c’est bien, ça résonne. »', { mood: 'joie' }],
          ['hero', 'C’était un compliment ?'],
          ['hisa', 'Le seul en cinq ans. Je m’en suis contentée.'],
          ['hisa', 'Le dernier soir, il m’a dit : « Ferme bien. » J’ai vérifié le robinet. Deux fois. J’étais fière, il ne gouttait pas.', { mood: 'peine' }],
          ['hisa', 'Après, j’ai sondé les canaux avec une perche. Tous. J’ai remonté une baignoire.'],
          ['hero', 'Entière ?'],
          ['hisa', 'Avec un crapaud dedans. J’ai gardé la baignoire. Le crapaud m’a gardée.', { mood: 'joie' }],
          ['hisa', 'Si c’est lui, en bas. Je lui dis quoi, en premier ?', { mood: 'peur' }],
          ['hero', 'Que ses sept ressemblent à des échelles.'],
          ['hisa', 'Oh, ça va le tuer.', { mood: 'joie' }],
        ],
      },
      { kind: 'talk', who: 'ame.shizu', talk: 'ame.shizu.vanne', at: L.vanne, goal: 'Dame Shizu attend à la grande vanne, la clé à la main.' },
      { kind: 'trial', game: 'race', at: L.vanne, goal: 'Point trois : cours plus vite que l’eau.' },
      { kind: 'go', at: L.escalier, goal: 'Retourne au réservoir. L’eau descend.' },
      { kind: 'wait', hour: 1, at: L.escalier, goal: 'Neuf mètres d’eau, ça ne se vide pas d’un coup. Compte les marches qui sortent, jusqu’au soir.' },
      {
        kind: 'find', goal: 'Regarde ce que l’eau cachait.',
        spots: [
          { at: L.escalier, name: 'Des bottes', note: 'Quarante et une paires, rangées par pointure sur la dernière marche. On a noué les lacets deux par deux, pour que le courant ne les sépare pas.' },
          { at: L.echelle, name: 'Montant de l’échelle', note: 'Des entailles au couteau, une par barreau. Quelqu’un surveillait la montée de l’eau. La dernière est à peine commencée.' },
          { at: { ...L.fond, name: 'Porte de cuivre' }, name: 'Une porte et un paillasson', note: 'Une porte de cuivre au fond d’un réservoir. Devant, une paire de pantoufles et un paillasson sec : « Merci d’essuyer vos pieds. »' },
        ],
      },
    ],
    reward: [{ xp: 190 }, { money: 50 }, { start: 'ame.gardien' }],
  },
  'ame.gardien': {
    kind: 'main', title: 'L’heure exacte', rank: 'A',
    steps: [
      { kind: 'talk', who: 'hisa', talk: 'ame.hisa.main', at: L.escalier, goal: 'Hisa écrit quelque chose, assise sur la dernière marche. Va la voir.' },
      // La marche tient sur place : elle sert à garder Hisa avec toi jusqu'à la fin de la quête.
      {
        kind: 'walk', who: 'hisa', at: L.escalier, to: { ...L.escalier, r: 5 }, goal: 'Descends avec Hisa.',
        lines: [
          ['hisa', 'Compte les marches avec moi, ça m’occupe. Une. Deux.'],
          ['hero', 'Elles sont balayées.'],
          ['hisa', 'Il balayait toujours. Il disait que la poussière mange les graves. Cinq. Six.', { mood: 'doute' }],
          ['hero', 'Tu as sauté la trois et la quatre.'],
          ['hisa', 'Elles étaient glissantes.'],
          ['hisa', 'Tu sens ça ? De l’orge grillée. Au fond d’un réservoir. Je vais lui faire avaler sa théière.', { mood: 'colère' }],
        ],
      },
      { kind: 'trial', game: 'seal', at: { ...L.fond, name: 'Porte de cuivre' }, goal: 'Ouvre la porte de cuivre. Essuie tes pieds.' },
      { kind: 'talk', who: 'accordeur', talk: 'ame.accordeur.accueil', at: L.fond, goal: 'Quelqu’un a mis de l’eau à chauffer. Entre.' },
      { kind: 'talk', who: 'ame.nagi', talk: 'ame.nagi.barque', at: L.margelle, goal: 'Remonte à la margelle. Vite.' },
      { kind: 'trial', game: 'tempete', at: L.margelle, leave: true, goal: 'Repêche la ville avec la barque de Nagi.', with: { lost: 'les gens des halles', twist: 'crue', props: 'ame', roles, texts: { ...texts, names } } },
      { kind: 'fight', foe: 'ame.accordeur', at: L.duelCloche, goal: 'Redescends sous la cloche. Empêche l’Accordeur de la frapper.' },
      { kind: 'talk', who: 'hisa', talk: 'ame.hisa.silence', at: L.cloche, goal: 'Rejoins Hisa sous la cloche.' },
      { kind: 'talk', who: 'accordeur', talk: 'ame.accordeur.apres', at: L.fond, goal: 'L’Accordeur a refait chauffer de l’eau. Va l’entendre.' },
    ],
    reward: [{ xp: 300 }, { money: 60 }, { start: 'ame.trois-sacs' }],
  },
  'ame.trois-sacs': {
    kind: 'main', title: 'Trois sacs', rank: 'A',
    steps: [
      { kind: 'wait', hour: 0, at: L.halles, goal: 'Trois jours à tordre des tapis et à écouter des gens. Attends, à la grande halle, le matin où l’on lira les noms.' },
      { kind: 'talk', who: 'ame.daigen', talk: 'ame.daigen.noms', at: L.halles, goal: 'Retrouve Daigen et Nagato à la grande halle pour la lecture des noms.' },
      { kind: 'wait', hour: 1, at: L.parapet, goal: 'Attends l’heure de l’averse au parapet, avec tout le monde.' },
      { kind: 'talk', who: 'ame.mugi', talk: 'ame.mugi.sec', at: L.margelle, goal: 'Mugi est furieuse, sur la margelle. Va voir.' },
      // Deux marches de suite : la première va chercher Kôsei au parapet, la seconde mène au quai.
      {
        kind: 'walk', who: 'ame.kosei', at: L.parapet, to: L.parapet, goal: 'Kôsei regarde l’eau qui n’est plus là. Rejoins-le.',
        lines: [
          ['ame.kosei', 'Je regardais le niveau. Il est bas. Tu rentres par le quai ? Ça tombe bien, j’y habite.'],
          ['hero', 'Je sais. Je loge chez vous.'],
          ['ame.kosei', 'C’est vrai. C’est vrai !', { mood: 'joie' }],
          ['ame.kosei', 'L’autre jour, sur la barque, tu ramais à l’envers. Je l’ai raconté à tout le quai. J’étais fier. Je n’ai pas compris de quoi.', { mood: 'doute' }],
        ],
      },
      {
        kind: 'walk', who: 'ame.kosei', to: L.quai, goal: 'Rentre avec Kôsei par le quai des Baleines.',
        lines: [
          ['ame.kosei', 'C’est un parapluie qui entre dans une auberge. On lui dit : « Laissez-vous à la porte. »', { mood: 'joie' }],
          ['hero', 'Et ensuite ?'],
          ['ame.kosei', 'Ensuite rien, il est resté à la porte. Sanae rit, d’habitude.'],
          ['ame.kosei', 'J’ai dormi, cette nuit. Toute la nuit. On se levait toujours à trois heures, elle et moi, pour voir si la porte était bien ouverte.', { mood: 'doute' }],
          ['hero', 'Fermée, vous voulez dire.'],
          ['ame.kosei', 'Non. Ouverte. Tiens, c’est idiot, ça. Attention au bord, ça glisse.', { mood: 'doute' }],
          ['ame.kosei', 'Pardon. Tu sais marcher. Je ne dis jamais ça aux gens.'],
          ['ame.kosei', 'Sanae a descendu le petit sac à côté des deux autres. On va les défaire, après manger. Trois sacs prêts pour nulle part, ça prend une place folle.', { mood: 'peine' }],
          ['hero', 'Je vous aiderai.'],
          ['ame.kosei', 'Bon. Bien. Alors tu manges avec nous. J’ai pris un parapluie pour rien, tu as vu ? Pas une goutte.', { mood: 'joie' }],
        ],
      },
      {
        kind: 'find', goal: 'Trois sacs attendent dans l’entrée.',
        spots: [
          { at: L.seuil, name: 'Le grand', note: 'Deux chemises, un marteau, un rouleau de papier huilé. Kôsei comptait réparer des parapluies là où ils iraient. Il n’avait pas prévu qu’il puisse faire beau.' },
          { at: L.seuil, name: 'Le moyen', note: 'De l’encre, trois plumes, et le gilet gris que Sanae cherche depuis dix ans. Elle a fini par se tricoter le même.' },
          { at: L.seuil, name: 'Le tout petit', note: 'Les chaussettes roulées, la toupie, le biscuit. Sanae a posé dessus une boîte trouvée sous le lit : quatorze cailloux gris, rangés par taille. Entre le septième et le huitième, il reste un creux. Le tien y va tout juste.' },
        ],
      },
      { kind: 'talk', who: 'ame.sanae', talk: 'ame.sanae.choix', at: L.table, goal: 'Assieds-toi à table avec Sanae et Kôsei.' },
      { kind: 'wait', hour: 0, at: L.chambre, leave: true, if: si('ame.choix', 'dire'), goal: 'Va dormir dans ta chambre. En diagonale.' },
      { kind: 'wait', hour: 0, at: L.chambre, leave: true, if: si('ame.choix', 'taire'), goal: 'Dors une dernière nuit dans la chambre du fond.' },
      { kind: 'talk', who: 'ame.otama', talk: 'ame.otama.depart', goal: 'Rends ses mouchoirs à Otama avant de partir.' },
    ],
    reward: [{ xp: 200 }, { money: 60 }],
  },
}
