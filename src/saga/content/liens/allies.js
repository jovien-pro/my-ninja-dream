// Quêtes de lien 5 à 8 : Neri, Dôgo, Sena, Hisa. Voir ../ame/NOTES.md.
// Faits posés : liens.neri.*, liens.dogo.*, liens.orie.sait, liens.sena.*, liens.hisa.*.
import { S, I, K } from './lieux.js'
import { L } from '../ame/lieux.js'
import { porter, rompre } from '../ame/oubli.js'

const est = (fait, valeur) => ({ is: ['liens.' + fait, valeur] })

export const talks = {
  // ---------------------------------------------------------------- Neri
  'liens.neri.limace': { who: 'neri', start: 'a', nodes: {
    a: {
      say: [
        ['neri', 'Recule. Pas là, c’est chaud. Pas là non plus, c’est fragile. Voilà. Respire, mais vers la porte.'],
        ['hero', 'Bonjour, Neri.'],
        ['neri', 'Le maître veut ma pièce de maîtrise ce soir. Un vase, un seul, fini. J’en suis à dix-neuf.', { mood: 'épuisé' }],
        ['hero', 'Dix-neuf vases ?'],
        ['neri', 'Dix-neuf tas. Cette pâte est une lâche. Une limace. Une soupe qui a des ambitions.', { mood: 'colère' }],
      ],
      pick: [
        { text: 'Et le maillet, il sert à quoi ?', to: 'maillet' },
        { text: 'Qu’est-ce que je peux porter ?', to: 'porter' },
        { text: 'Je reviendrai quand ça aura refroidi.', to: 'tard' },
      ],
    },
    maillet: {
      say: [
        ['neri', 'À casser des noix.', { mood: 'ruse' }],
        ['hero', 'Je ne vois pas de noix.'],
        ['neri', 'C’est un très bon maillet.'],
      ],
      to: 'fin', do: { set: ['liens.neri.maillet', 'noix'] },
    },
    porter: { say: [['neri', 'Rien de lourd. Tu as les mains calmes et tu ne connais rien au verre. C’est reposant, quelqu’un qui n’a pas d’avis.', { mood: 'joie' }]], to: 'fin', do: { bond: ['neri', 1] } },
    tard: { say: [['neri', 'Dans trois cuissons, alors. Et ferme derrière toi, la limace s’enrhume.']] },
    fin: {
      say: [['neri', 'Il me faut du sable blanc, celui du banc d’en bas. Tu passeras devant le tas de casse. Regarde-le bien, tu verras : c’est la pâte.']],
      do: { start: 'liens.neri' },
    },
  } },
  'liens.neri.terrasse': { who: 'neri', start: 'a', nodes: {
    a: {
      say: [
        ['neri', 'Alors ? Lequel sonne mou ?'],
        ['hero', 'Aucun.'],
        ['neri', 'Recommence. Le troisième.', { mood: 'doute' }],
        ['hero', 'Il est juste. Son voisin aussi. Ils sont tous justes, Neri.'],
        ['neri', 'Le verre ment. C’est du sable qui fait le malin.', { mood: 'colère' }],
        ['hero', 'Dix-neuf pieds cassés au même endroit. Il a de la suite dans les idées, ton sable.'],
        ['neri', 'Tu as regardé le tas.', { mood: 'peur', shot: 'close' }],
        ['hero', 'Tu me l’as demandé.'],
        ['neri', 'Je demande plein de choses, il faut trier.', { mood: 'doute' }],
      ],
      pick: [
        { text: 'J’ai vu ton nom, en bas, dans le sable.', to: 'nom' },
        { text: 'C’est joli, tous ces morceaux au vent.', to: 'joli' },
      ],
    },
    nom: {
      say: [
        ['neri', 'C’était le vent.'],
        ['hero', 'Il écrit bien.'],
        ['neri', 'Il s’entraîne beaucoup.', { mood: 'peine' }],
      ],
      to: 'fin', do: { set: ['liens.neri.preuve', 'nom'] },
    },
    joli: { say: [['neri', 'C’est la honte de l’atelier, et les voisins adorent. Une dame m’a demandé le prix. J’ai dit que c’était de la lessive.', { mood: 'joie' }]], to: 'fin', do: { set: ['liens.neri.preuve', 'joli'] } },
    fin: {
      say: [
        ['neri', 'Bon. Tu as déjà soufflé dans quelque chose ?'],
        ['hero', 'Dans de la soupe.'],
        ['neri', 'Parfait. Même geste, en plus chaud. Viens au four. Tu vas voir ce que c’est, une pâte qui boude, et tu seras de mon avis.', { mood: 'ruse' }],
      ],
    },
  } },
  'liens.neri.canne': { who: 'neri', start: 'a', nodes: {
    a: {
      say: [
        ['neri', 'Tiens la canne. Tourne. Ne t’arrête jamais de tourner. Si tu t’arrêtes, ça pend, et si ça pend, je ris.'],
        ['hero', 'Ça pend.'],
        ['neri', 'Je ne ris pas. J’ai du sable dans la gorge.', { mood: 'joie' }],
        ['neri', 'Souffle. Moins fort. Plus fort. Pas avec les joues ! Qu’est-ce que tu as fait à son cou ?'],
        ['hero', 'C’est lui qui a commencé.'],
      ],
      pick: [
        { text: 'Voilà. Un vase.', to: 'vase' },
        { text: 'Je crois que c’est un canard.', to: 'canard' },
        { text: '[Tendre la main vers le maillet]', to: 'casse' },
      ],
    },
    vase: { say: [['neri', 'Un vase avec un bec. Et il me suit des yeux.', { mood: 'ruse' }]], to: 'maitre', do: { set: ['liens.neri.oeuvre', 'vase'] } },
    canard: { say: [['neri', 'C’est un canard. Il est affreux. Et il a l’air content, en plus.', { mood: 'joie' }]], to: 'maitre', do: { set: ['liens.neri.oeuvre', 'canard'] } },
    casse: {
      say: [
        ['neri', 'Touche pas à ça ! Il est entier. On ne casse pas une pièce entière.', { mood: 'colère' }],
        ['hero', 'Dix-neuf fois, si.'],
        ['neri', 'Tourne ta canne.', { mood: 'peine' }],
      ],
      to: 'maitre', do: { set: ['liens.neri.oeuvre', 'sauve'] },
    },
    maitre: {
      say: [
        ['neri', 'Chut. Le maître. Il ne voit presque plus, il lit avec les pouces. Donne-lui le machin et ne respire pas.', { mood: 'peur' }],
        ['hokusen', 'C’est laid. C’est vraiment très laid. Et ça tient debout. Enfin quelqu’un qui finit.', { mood: 'ruse' }],
        ['hero', 'C’était un compliment ?'],
        ['neri', 'C’était celui de l’année.', { mood: 'peine', shot: 'close' }],
        ['neri', 'La pince longue se range à gauche. À gauche. Je le répète tous les jours à cette pince.'],
        ['hero', 'Neri.'],
        ['neri', 'Retourne-le. Prends la pointe et mets ton nom dessous, pendant que c’est tiède.', { mood: 'doute' }],
        ['hero', 'Voilà. Ça penche un peu.'],
        ['neri', 'Quatre secondes. Tu as mis quatre secondes. Moi, je suis dessus depuis trois ans.', { mood: 'peine' }],
      ],
    },
  } },
  'liens.neri.vingt': { who: 'neri', start: 'a', nodes: {
    a: {
      say: [
        ['hero', 'Il est beau.'],
        ['neri', 'Il est fini. J’ai cherché ce que je pouvais encore lui faire. J’ai épousseté le dessous.', { mood: 'peur' }],
        ['neri', 'Regarde, là, dans l’épaule. Une bulle, grosse comme un grain de riz. Je l’ai vue entrer et j’ai pensé : chic, une excuse.', { mood: 'peine' }],
        ['hero', 'Tu tiens déjà le maillet.'],
        ['neri', 'Pour les noix.', { mood: 'doute', if: est('neri.maillet', 'noix') }],
        ['neri', 'Dans cette ville, un nom, ça se gratte. J’ai vu des pièces superbes, grattées dessous. On continuait de boire dedans.', { mood: 'peur', shot: 'close' }],
        ['hero', 'J’ai signé un canard. Je respire encore.', { if: est('neri.oeuvre', 'canard') }],
        ['hero', 'J’ai signé un vase à bec. Je respire encore.', { if: est('neri.oeuvre', 'vase') }],
        ['hero', 'J’ai signé la chose que tu as sauvée du maillet. Je respire encore.', { if: est('neri.oeuvre', 'sauve') }],
        ['neri', 'Toi, tu n’as aucun goût. Ça protège.', { mood: 'ruse' }],
      ],
      pick: [
        { text: '[Poser la main sur le maillet]', to: 'garder' },
        { text: '[Aller chercher un deuxième maillet]', to: 'casser' },
      ],
    },
    garder: {
      say: [
        ['neri', 'Lâche ça.', { mood: 'colère' }],
        ['hero', 'Quatre secondes. Je compte. Une.'],
        ['neri', 'Tu comptes trop vite. N. Qui a affûté cette pointe, un boulanger ? E. Tais-toi, je vais déraper. R.', { mood: 'peur' }],
        ['hero', 'Il manque le i.'],
        ['neri', 'Je sais qu’il manque le i, c’est mon nom ! Voilà. Et un point. Il est parti tout seul, le point.', { mood: 'colère' }],
        ['hero', 'Neuf secondes.'],
        ['neri', 'Il restait une goutte au bout de la canne, j’en ai fait une bille. Avec la sœur de la bulle dedans. Le maître dira que c’est un défaut.', { mood: 'joie' }],
      ],
      to: 'fin', do: { set: ['liens.neri.piece', 'entiere'] },
    },
    casser: {
      say: [
        ['neri', 'Qu’est-ce que tu fais avec ça ?', { mood: 'doute' }],
        ['hero', 'Je t’accompagne. On tape à trois. Après, tu finis quelque chose.'],
        ['neri', 'D’accord. Un. Deux. Attends. Un, deux… C’est beaucoup plus dur quand on me regarde.', { mood: 'peur' }],
        ['hero', 'Trois.'],
        ['neri', 'Oh, le bruit ! On a réveillé la rue. Et le maître. Et son chat, qui est sourd !', { mood: 'joie' }],
        ['hero', 'Quelque chose a roulé sous le banc.'],
        ['neri', 'Une goutte de l’épaule. Elle est partie toute ronde, avec la bulle dedans. J’ai beau chercher, je ne vois pas ce que je pourrais lui faire de plus.', { mood: 'peine', shot: 'close' }],
        ['hero', 'Alors signe.'],
        ['neri', 'Il y a la place pour une lettre. N. Ma première signature tient sur un petit pois.', { mood: 'joie' }],
      ],
      to: 'fin', do: { set: ['liens.neri.piece', 'cassee'] },
    },
    fin: {
      say: [
        ['hero', 'Joli N. On dirait le vent.', { if: est('neri.preuve', 'nom') }],
        ['neri', 'Demain, le vase va sur l’étagère du bas. J’ai déjà décollé « bientôt ».', { if: est('neri.piece', 'entiere') }],
        ['neri', 'Demain, je refais le vase. Toi, tu emportes le maillet. Oui, les deux.', { if: est('neri.piece', 'cassee') }],
        ['neri', 'Tiens, la bille. Garde-la dans une poche sans clés. Moi, je trouve qu’elle respire, cette bulle.'],
        ['neri', 'La dame est revenue pour la lessive. Je lui ai fait un prix pour toute la corde.', { mood: 'joie', if: est('neri.preuve', 'joli') }],
        ['neri', 'Au fait, ton canard est vendu. Douze ryôs. La dame a demandé s’il en existait d’autres.', { mood: 'ruse', if: est('neri.oeuvre', 'canard') }],
        ['neri', 'Au fait, ton vase à bec est vendu. Douze ryôs. La dame a demandé s’il en existait d’autres.', { mood: 'ruse', if: est('neri.oeuvre', 'vase') }],
        ['neri', 'Au fait, ta chose est vendue. Douze ryôs. La dame a demandé s’il en existait d’autres.', { mood: 'ruse', if: est('neri.oeuvre', 'sauve') }],
        ['hero', 'Et tu as répondu quoi ?'],
        ['neri', 'Que l’artiste était en tournée.', { mood: 'joie' }],
      ],
      do: [{ give: 'bille-neri' }, { bond: ['neri', 2] }],
    },
  } },

  // ---------------------------------------------------------------- Dôgo
  'liens.orie.tour': { who: 'liens.orie', start: 'a', nodes: {
    a: {
      say: [
        ['liens.orie', 'Bonjour. La fin de la file est là-bas, derrière la dame aux deux paniers. Cela m’ennuie beaucoup de vous le dire.'],
        ['hero', 'La file pour quoi ?'],
        ['liens.orie', 'Pour Monsieur Dôgo. Il se souvient de tout le monde, alors nous venons. Je suis la première. J’arrive avant les coqs, j’en suis navrée.'],
        ['hero', 'Et le gâteau ?'],
        ['liens.orie', 'Aux prunes. On ne pose pas une question les mains vides. C’est le vingt-sixième.', { mood: 'joie' }],
      ],
      pick: [
        { text: 'Il aime les prunes ?', to: 'prunes' },
        { text: 'Je ne demande rien. Je passe voir un ami.', to: 'ami' },
        { text: '[Prendre un caillou numéroté]', to: 'caillou' },
      ],
    },
    prunes: { say: [['liens.orie', 'Il dit « posez-le là ». Je n’ai jamais osé demander où cela partait ensuite.', { mood: 'doute' }]], to: 'fin', do: { set: ['liens.dogo.entree', 'gateau'] } },
    ami: { say: [['liens.orie', 'Il a des amis ? Ciel. En vingt-six gâteaux, je n’ai pas pensé à le lui demander.', { mood: 'peine' }]], to: 'fin', do: [{ set: ['liens.dogo.entree', 'ami'] }, { bond: ['dogo', 1] }] },
    caillou: { say: [['liens.orie', 'Le soixante-trois. C’est une bonne journée, hier nous étions quatre-vingts. Tenez-le au sec, l’encre coule.']], to: 'fin', do: { set: ['liens.dogo.entree', 'caillou'] } },
    fin: {
      say: [['liens.orie', 'Si vous le connaissez, passez donc par la cour. Et si vous pouviez lui glisser ma question… C’est toujours la même. Il sait laquelle.']],
      do: { start: 'liens.dogo' },
    },
  } },
  'liens.dogo.bloc': { who: 'dogo', start: 'a', nodes: {
    a: {
      say: [
        ['dogo', 'Baisse-toi. Derrière le bloc. S’ils voient tes cheveux, ils sauront où sont les miens.'],
        ['hero', 'Ils sont soixante-trois.'],
        ['dogo', 'Soixante-quatre. Il y a un bébé. Sa mère veut savoir s’il ressemble à son grand-père. Il ressemble à un genou.', { mood: 'épuisé' }],
        ['dogo', 'C’est un caillou, dans ta main ? Toi aussi ? Donne. Je vais le tailler en quelque chose d’utile.', { mood: 'ruse', if: est('dogo.entree', 'caillou') }],
        ['hero', 'Orie se demande où partent ses gâteaux.', { if: est('dogo.entree', 'gateau') }],
        ['dogo', 'Sous le linteau du fond. Vingt-cinq couches. Il n’a pas bougé d’un cheveu.', { mood: 'ruse', if: est('dogo.entree', 'gateau') }],
        ['hero', 'J’ai dit que je venais voir un ami. Ça a jeté un froid.', { if: est('dogo.entree', 'ami') }],
        ['dogo', 'Un ami. Tu ne veux pas savoir le prénom d’un cousin ? Rien ? Assieds-toi. Prends la bonne pierre.', { mood: 'joie', if: est('dogo.entree', 'ami') }],
        ['hero', 'Depuis quand tu n’as rien taillé ?'],
        ['dogo', 'Depuis que la cloche se tait. Ils ont tous un trou dans la tête, et ils pensent que j’ai les bouchons.'],
        ['dogo', 'Leurs noms sont gravés sur la montagne, hauts comme des portes. Ils viennent quand même me demander de les lire.', { if: { is: ['iwa.choix', 'graver'] } }],
        ['dogo', 'Les noms, je les ai. Mais ils veulent la couleur des chaussettes. Je regardais les gens, moi, pas leurs pieds.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: 'Dis-leur non.', to: 'non' },
        { text: 'Je tiens la file. Toi, tu tailles.', to: 'file' },
      ],
    },
    non: { say: [['dogo', 'J’ai essayé. J’ai fait une phrase. Ils ont cru que l’histoire commençait, ils se sont assis.', { mood: 'épuisé' }]], to: 'fin', do: { set: ['liens.dogo.conseil', 'non'] } },
    file: { say: [['dogo', 'Méfie-toi, ils sont polis. Un homme en colère, on le pousse. Un homme poli, il te laisse un gâteau.']], to: 'fin', do: { bond: ['dogo', 1] } },
    fin: { say: [['dogo', 'Une heure. J’ai un seuil de porte à finir. Un seuil, on marche dessus et il ne pose pas de questions.', { mood: 'joie' }]] },
  } },
  'liens.dogo.non': { who: 'dogo', start: 'a', nodes: {
    a: {
      say: [
        ['dogo', 'J’ai suivi ton conseil. J’ai dit non à la chèvre. Elle est restée pour la suite.', { mood: 'épuisé', if: est('dogo.conseil', 'non') }],
        ['hero', 'On apprend un mot. Répète après moi. Non.'],
        ['dogo', 'Non, sauf si c’est pressé.'],
        ['hero', 'Juste non.'],
        ['dogo', 'Non !', { mood: 'colère' }],
        ['hero', 'Toute la vallée s’est arrêtée de travailler.'],
        ['dogo', 'C’était fort ?', { mood: 'doute' }],
        ['hero', 'Une chèvre s’est excusée.', { mood: 'joie' }],
        ['dogo', 'Je ne m’entends pas crier. Si tu baisses la main, je baisse. Allez. Fais-moi quelqu’un de la file.'],
      ],
      pick: [
        { text: '[Jouer la cliente très polie]', to: 'polie' },
        { text: '[Jouer l’enfant à l’ardoise]', to: 'enfant' },
        { text: '[Jouer l’homme en colère]', to: 'colere' },
      ],
    },
    polie: {
      say: [
        ['hero', 'Cela me gêne affreusement, mais ma grand-tante, celle qui avait un chignon…'],
        ['dogo', 'Et trois canards. Le petit boitait. Elle les promenait le jeudi, avec…'],
        ['hero', 'Dôgo.'],
        ['dogo', 'Elle est forte, cette dame.', { mood: 'épuisé' }],
      ],
      to: 'craie', do: { set: ['liens.dogo.role', 'polie'] },
    },
    enfant: {
      say: [
        ['hero', 'Mon oncle, il était gentil ? Oui ou non.'],
        ['dogo', 'Oui.'],
        ['hero', 'Tu devais dire non.'],
        ['dogo', 'Il était gentil.', { mood: 'peine' }],
      ],
      to: 'craie', do: { set: ['liens.dogo.role', 'enfant'] },
    },
    colere: {
      say: [
        ['hero', 'Dix ans que vous saviez ! Dix ans sans rien dire !', { mood: 'colère' }],
        ['dogo', 'Je l’ai dit. Au marché, tous les matins. Ils m’offraient une tisane.', { mood: 'peine', shot: 'close' }],
        ['hero', 'On arrête là, si tu veux.'],
        ['dogo', 'Non. Tiens ! Il est sorti tout seul.', { mood: 'joie' }],
      ],
      to: 'craie', do: { set: ['liens.dogo.role', 'colere'] },
    },
    craie: {
      say: [
        ['dogo', 'Par écrit, j’y arrive mieux. Regarde l’ardoise.'],
        ['hero', '« Non merci. »'],
        ['dogo', 'C’est pour le gâteau.', { mood: 'ruse' }],
        ['hero', 'Et Orie ? C’est quoi, sa question ?'],
        ['dogo', 'Comment son Tamekichi prenait son thé.'],
        ['hero', 'Tu le sais ?'],
        ['dogo', 'Non. On a monté des murs ensemble pendant six ans, je ne l’ai jamais vu boire que de l’eau. Si je le lui dis, plus personne ne sait. Alors je dis « demain ».', { mood: 'peine', shot: 'close' }],
      ],
    },
  } },
  'liens.orie.the': { who: 'liens.orie', start: 'a', nodes: {
    a: {
      say: [
        ['liens.orie', 'Bonsoir. J’ai toujours le gâteau. Il a un peu pris le vent, je suis confuse.'],
        ['liens.orie', 'Monsieur Dôgo, excusez-moi. Mon Tamekichi. Son thé, il le prenait comment ?'],
        ['dogo', 'Je ne sais pas.'],
        ['liens.orie', 'Demain, alors.', { mood: 'doute' }],
        ['dogo', 'Demain non plus. Tamekichi posait ses pierres trop vite, il chantait faux et il me doit une lime. Le thé, je n’ai pas.', { mood: 'peine' }],
        ['liens.orie', 'Une lime ? Il les oubliait dans ses poches. Je les retrouvais dans la lessive. Une fois, dans la théière.', { mood: 'doute' }],
        ['hero', 'Dans la théière ?'],
        ['liens.orie', 'Il disait que cela donnait du goût. Moi, je disais que le sel suffisait bien. Le sel ! Du sel, dans son thé, cet imbécile !', { mood: 'joie', shot: 'close' }],
      ],
      pick: [
        { text: 'C’est vous qui le saviez.', to: 'vous' },
        { text: 'Du sel ? Pour de vrai ?', to: 'sel' },
      ],
    },
    vous: { say: [['liens.orie', 'Moi ? Oh non. Je ne voudrais pas prendre la place de quelqu’un.', { mood: 'peur' }]], to: 'fin', do: { set: ['liens.orie.sait', 'vous'] } },
    sel: { say: [['liens.orie', 'C’était infect. Je le lui ai dit tous les matins pendant neuf ans. Excusez-moi, il faut que je m’assoie.', { mood: 'peine' }]], to: 'fin', do: { set: ['liens.orie.sait', 'sel'] } },
    fin: {
      say: [
        ['dogo', 'Orie. Le gâteau. Non merci.'],
        ['liens.orie', 'Pardon ?'],
        ['dogo', 'Je n’aime pas les prunes.'],
        ['liens.orie', 'Vingt-six gâteaux, Monsieur Dôgo.', { mood: 'colère' }],
        ['dogo', 'Vingt-cinq. Ils tiennent le linteau. Venez voir, c’est du beau travail.', { mood: 'joie' }],
        ['liens.orie', 'Je vois. Et aux noix, cela tiendrait mieux ?', { mood: 'doute' }],
      ],
    },
  } },
  'liens.dogo.dalle': { who: 'dogo', start: 'a', nodes: {
    a: {
      say: [
        ['dogo', 'Elle est repartie en chantant. Je l’ai vu à ses épaules. Je n’ai rien fait et j’ai mal au dos.', { mood: 'épuisé' }],
        ['dogo', 'Le petit à l’ardoise est passé pendant que tu admirais le linteau. J’ai entouré le oui une deuxième fois.', { mood: 'joie', if: est('dogo.role', 'enfant') }],
        ['dogo', 'J’ai repensé à ta grand-tante au chignon. Elle n’existe pas. J’allais quand même te donner la couleur du peigne.', { mood: 'doute', if: est('dogo.role', 'polie') }],
        ['dogo', 'Pendant que tu admirais le linteau, un homme en colère est venu. Un vrai. J’ai tendu l’ardoise. Il a lu, il m’a serré la main, il est parti. C’est tout ?', { mood: 'joie', if: est('dogo.role', 'colere') }],
        ['hero', 'Demain, ils seront encore soixante-trois.'],
        ['dogo', 'Soixante-quatre. Le genou revient aussi.'],
        ['dogo', 'J’ai une belle dalle. Debout, ça fait une porte. Couchée, ça fait une table. Je la regarde depuis hier.', { mood: 'doute' }],
      ],
      pick: [
        { text: 'Debout. Tu as droit à une porte.', to: 'fermer' },
        { text: 'Couchée. Ils se poseront les questions entre eux.', to: 'former' },
      ],
    },
    fermer: {
      say: [
        ['dogo', 'Avec un mot gravé dessus ?'],
        ['hero', 'Un mot court.'],
        ['dogo', 'J’en connais un. J’ai pris des cours.', { mood: 'ruse' }],
        ['dogo', 'Ils vont trouver ça dur.', { mood: 'peine' }],
        ['hero', 'Ils ont tous une théière chez eux.'],
      ],
      to: 'cloche', do: { set: ['liens.dogo.porte', 'fermer'] },
    },
    former: {
      say: [
        ['dogo', 'Orie en bout de table. Elle s’excusera tout du long, mais elle ne laissera sortir personne sans réponse.', { mood: 'ruse' }],
        ['hero', 'Et toi ?'],
        ['dogo', 'Moi, au fond, avec mon seuil. J’aurai le droit de ne pas lever la tête.'],
        ['hero', 'Et si on t’appelle ?'],
        ['dogo', 'Je suis sourd. Ça doit bien servir une fois.', { mood: 'joie' }],
      ],
      to: 'cloche', do: { set: ['liens.dogo.porte', 'former'] },
    },
    cloche: {
      say: [
        ['dogo', 'À moi. Une question, une seule, et je n’ai pas de gâteau. La cloche, elle faisait quel bruit ?', { mood: 'doute' }],
        ['hero', 'Je ne l’ai pas entendue.'],
        ['dogo', 'Parle moins vite. J’ai lu que tu ne l’avais pas entendue.'],
        ['hero', 'C’est ce que j’ai dit. Rien. Jamais. Les autres dormaient, moi je regardais les gens dormir.', { mood: 'peine' }],
        ['dogo', 'Ils me la racontent tous. Grave, belle, un peu sucrée. Je fais oui de la tête.', { shot: 'close' }],
        ['hero', 'Moi aussi, je fais oui de la tête.'],
        ['dogo', 'Bon. Viens t’asseoir dehors. On ne va rien entendre ensemble, il fait doux.', { mood: 'joie' }],
        ['dogo', 'Et prends ma craie. Le côté usé, c’est pour écrire non. L’autre est presque neuf, je te le laisse.'],
      ],
      do: [{ give: 'craie-dogo' }, { bond: ['dogo', 2] }],
    },
  } },
  'liens.orie.ambiance': {
    who: 'liens.orie',
    start: [
      { if: porter, to: 'inconnu' },
      { if: est('dogo.porte', 'former'), to: 'table' },
      { if: est('dogo.porte', 'fermer'), to: 'porte' },
      'file',
    ],
    nodes: {
      inconnu: {
        say: [
          ['liens.orie', 'Bonjour. Je suis confuse, je ne vous remets pas. Cela ne m’arrive plus, pourtant. Je me suis beaucoup exercée.', { mood: 'doute' }],
          ['hero', 'Ce n’est pas grave.', { mood: 'peine' }],
          ['liens.orie', 'Si. Je vous poserai la même question tous les jours, jusqu’à ce que cela me revienne. J’ai l’habitude. Les prunes, ou les noix ?', { mood: 'joie', shot: 'close' }],
          ['hero', 'Les noix.'],
          ['liens.orie', 'Vous voyez. Nous avançons.', { mood: 'joie' }],
        ],
      },
      file: {
        say: [
          ['liens.orie', 'J’entends son ciseau. C’est la première fois depuis des semaines. J’ai demandé à la file de tousser moins fort.'],
          ['liens.orie', 'La dame aux deux paniers a dit que je prenais des airs. Je lui ai présenté mes excuses. Pas toutes.', { mood: 'ruse' }],
        ],
      },
      table: {
        say: [
          ['liens.orie', 'Bonjour. Asseyez-vous, je suis désolée, il ne reste que la place qui boite. Ce matin, nous avons retrouvé un oncle et deux recettes.', { mood: 'joie' }],
          ['liens.orie', 'On me demande beaucoup. Moi ! J’ai failli laisser ma place, et puis je me suis resservi du thé.', { if: est('orie.sait', 'vous') }],
          ['liens.orie', 'J’ai fait goûter le thé au sel à toute la table. Ils se sont souvenus très vite qu’ils avaient à faire ailleurs.', { mood: 'ruse', if: est('orie.sait', 'sel') }],
          ['liens.orie', 'Monsieur Dôgo n’a pas levé la tête une seule fois. Il a seulement repris du gâteau aux noix. Je n’ai rien dit. J’ai compté.'],
        ],
      },
      porte: {
        say: [
          ['liens.orie', 'C’est fermé. Il a gravé « non » sur la porte. Les lettres sont ravissantes, on n’ose pas frapper.'],
          ['liens.orie', 'Je viens quand même. Je m’assieds et je cherche mes limes. Hier, la dame aux deux paniers s’est assise aussi. Elle cherchait un chapeau.', { if: est('orie.sait', 'vous') }],
          ['liens.orie', 'J’ai refait le thé avec du sel. C’est toujours infect. J’ai fini la tasse.', { mood: 'peine', if: est('orie.sait', 'sel') }],
          ['liens.orie', 'Le soir, je laisse un gâteau aux noix sur le seuil. Le matin, il n’y a plus que le plat. Il est lavé. Cela ne me regarde pas.', { mood: 'joie' }],
        ],
      },
    },
  },

  // ---------------------------------------------------------------- Sena. En montant : six mots par phrase, pas un de plus.
  'liens.sena.tour': { who: 'sena', start: 'a', nodes: {
    a: {
      say: [
        ['sena', 'Tu tombes bien. Je monte la tour des orages. Seule.'],
        ['hero', 'D’accord. Bonne montée.'],
        ['sena', 'Seule, avec quelqu’un derrière.', { mood: 'ruse' }],
        ['hero', 'Ça fait deux.'],
        ['sena', 'Ça fait une, et un témoin. Ma mère a un rapport sur mes poumons. Neuf pages. La tour est page deux, sous « il a été décidé que non ».'],
      ],
      pick: [
        { text: 'Et si tu dois t’arrêter ?', to: 'arret' },
        { text: 'Qu’est-ce qu’il y a, là-haut ?', to: 'vue' },
        { text: 'Quatre cents marches ? Une autre fois.', to: 'plus' },
      ],
    },
    arret: {
      say: [
        ['sena', 'Je m’arrêterai. Tu regarderas le mur. Et tu ne feras pas la tête.'],
        ['hero', 'Quelle tête ?'],
        ['sena', 'Celle-là. Voilà. Tu la laisses en bas.', { mood: 'joie' }],
      ],
      to: 'fin', do: { set: ['liens.sena.depart', 'tete'] },
    },
    vue: { say: [['sena', 'La vue. On me la raconte depuis que j’ai six ans. Je pourrais la dessiner. Je voudrais vérifier qu’ils n’ont pas brodé.', { mood: 'doute' }]], to: 'fin', do: { set: ['liens.sena.depart', 'vue'] } },
    plus: { say: [['sena', 'Une autre fois, c’est ce que dit la page trois. Je suis sur le banc. Il vaut sept sur dix, je peux attendre.']] },
    fin: {
      say: [['sena', 'Trois règles. Tu ne me portes pas. Tu ne me doubles pas. Et là-haut, chaque mot me coûte de l’air, alors évite les questions longues.']],
      do: { start: 'liens.sena' },
    },
  } },
  'liens.sena.chaise': { who: 'sena', start: 'a', nodes: {
    a: {
      say: [
        ['sena', 'Cent. Je souffle. Regarde le mur.', { mood: 'épuisé' }],
        ['hero', 'Le mur a une chaise.'],
        ['sena', 'Une chaise ? Ici ?', { mood: 'doute' }],
        ['hero', 'Pliante, avec un coussin. Elle est tiède.'],
        ['sena', 'Un garde. Il s’est reposé.'],
        ['hero', 'Un garde qui brode des hirondelles ?'],
        ['sena', 'Un garde sensible.', { mood: 'ruse' }],
        ['hero', 'Tu t’assieds ?'],
        ['sena', 'Non.'],
        ['sena', 'Bon. Pour la noter. Huit.', { mood: 'joie' }],
      ],
      pick: [
        { text: 'Prends mon bras pour la suite.', to: 'bras' },
        { text: 'Je compte les marches tout haut ?', to: 'compte' },
      ],
    },
    bras: {
      say: [
        ['sena', 'Règle une.', { mood: 'colère' }],
        ['hero', 'Je ne te porte pas. Je te prête un bras.'],
        ['sena', 'Je le rends en haut.', { mood: 'ruse' }],
      ],
      do: { set: ['liens.sena.appui', 'bras'] },
    },
    compte: {
      say: [
        ['sena', 'Tu sais compter jusque-là ?', { mood: 'ruse' }],
        ['hero', 'On verra bien où je m’arrête.'],
        ['sena', 'Fort, alors. Que ça résonne.', { mood: 'joie' }],
      ],
      do: { set: ['liens.sena.appui', 'compte'] },
    },
  } },
  'liens.sena.pilier': { who: 'sena', start: 'a', nodes: {
    a: {
      say: [
        ['hero', 'Troisième chaise.'],
        ['sena', 'Même coussin.', { mood: 'doute' }],
        ['hero', 'Plus que tiède, celle-là.'],
        ['sena', 'Ce garde me suit. Par devant.'],
        ['hero', 'Sena. Le pilier vient d’éternuer.'],
        ['sena', 'Un pilier, ça n’éternue pas.'],
        ['hero', 'Celui-là a dit pardon.', { mood: 'joie' }],
        ['sena', 'Il a des souliers vernis.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: '[Montrer le pilier du menton]', to: 'dit' },
        { text: 'C’est un très vieux pilier.', to: 'tu' },
      ],
    },
    dit: {
      say: [
        ['sena', 'Je sais. J’ai vu les hirondelles. J’ai les mêmes, en rideaux.'],
        ['hero', 'Et tu t’es assise quand même.'],
        ['sena', 'Elle porte une chaise. À son âge.', { mood: 'peine' }],
      ],
      to: 'fin', do: { set: ['liens.sena.mere', 'dit'] },
    },
    tu: {
      say: [
        ['sena', 'Très vieux. Très têtu.', { mood: 'ruse' }],
        ['hero', 'Il souffle fort, pour un pilier.'],
        ['sena', 'C’est de famille.', { mood: 'joie' }],
      ],
      to: 'fin', do: { set: ['liens.sena.mere', 'tu'] },
    },
    fin: {
      say: [
        ['sena', 'Refais tes lacets. Lentement.'],
        ['hero', 'Je n’ai pas de lacets.'],
        ['sena', 'Alors très lentement. Elle doit passer.', { mood: 'ruse' }],
      ],
    },
  } },
  'liens.sena.haut': { who: 'kumo.masae', start: 'a', nodes: {
    a: {
      say: [
        ['sena', 'Quatre cents.', { mood: 'épuisé' }],
        ['hero', 'Alors, cette vue ?'],
        ['sena', 'C’est blanc.'],
        ['hero', 'C’est très blanc.'],
        ['sena', 'Dix ans qu’on me la raconte. Les vallées. Les aigles. C’est l’intérieur d’un oreiller.', { mood: 'joie' }],
        ['sena', 'Ils avaient brodé. Comme le garde.', { mood: 'ruse', if: est('sena.depart', 'vue') }],
        ['hero', 'Il y a une chaise.'],
        ['sena', 'Il y en a deux.', { mood: 'peine', shot: 'close' }],
        ['kumo.masae', 'Il a été. Décidé. De s’asseoir.', { mood: 'épuisé' }],
        ['sena', 'Maman. Ne parle pas. Souffle par le nez. Compte avec moi. Un. Deux.'],
        ['kumo.masae', 'La bibliothèque. Ton manteau. Il n’a pas tourné une page. En deux heures.', { mood: 'colère' }],
        ['sena', 'Trois. Quatre. Tu as grimpé l’échelle de service en souliers vernis ?'],
        ['kumo.masae', 'J’avais une réunion.'],
      ],
      pick: [
        { text: '[Regarder le mur]', to: 'mur' },
        { text: '[S’asseoir par terre entre les deux chaises]', to: 'terre' },
      ],
    },
    mur: { say: [['sena', 'Tu peux te retourner. On ne pleure pas, on respire. Ça fait le même bruit.', { mood: 'joie' }]], to: 'bilan', do: { bond: ['sena', 1] } },
    terre: { say: [['kumo.masae', 'Il sera demandé une chaise supplémentaire. Pas aujourd’hui. Aujourd’hui, je ne redescends rien.', { mood: 'épuisé' }]], to: 'bilan', do: { bond: ['kumo.masae', 1] } },
    bilan: {
      say: [
        ['kumo.masae', 'Et on ne montre pas les piliers du menton. C’est très mal élevé.', { if: est('sena.mere', 'dit') }],
        ['kumo.masae', 'Vous avez vraiment cru au pilier ?', { mood: 'doute', if: est('sena.mere', 'tu') }],
        ['hero', 'Jusqu’au bout.', { if: est('sena.mere', 'tu') }],
        ['sena', 'Tiens, ton bras. J’ai fait deux cent douze marches sans lui. Les autres, je reviendrai les chercher.', { mood: 'joie', if: est('sena.appui', 'bras') }],
        ['sena', 'Il y en a quatre cent une. J’ai compté derrière toi. Même la tour, on me l’avait arrondie.', { mood: 'joie', if: est('sena.appui', 'compte') }],
        ['kumo.masae', 'La page deux sera réécrite.', { mood: 'peine' }],
        ['sena', 'Par qui ?'],
        ['kumo.masae', 'Il a été décidé que ce serait par toi.'],
        ['sena', 'Tu refais la tête. Celle d’en bas.', { mood: 'ruse', if: est('sena.depart', 'tete') }],
        ['hero', 'C’est le vent.', { if: est('sena.depart', 'tete') }],
        ['sena', 'Tournez-vous. Vite ! Ça s’ouvre !', { mood: 'joie' }],
        ['sena', 'Des toits. Du linge. Un monsieur qui se gratte en croyant que personne ne le voit. Ça, on ne me l’avait jamais raconté.', { mood: 'joie', shot: 'close' }],
        ['sena', 'Prends le coussin. Il a monté plus de marches que nous. Neuf sur dix, je lui enlève un point pour la tache de thé.'],
      ],
      do: [{ give: 'coussin-sena' }, { bond: ['sena', 2] }],
    },
  } },

  // ---------------------------------------------------------------- Hisa
  'liens.hisa.faux': { who: 'hisa', start: 'a', nodes: {
    a: {
      say: [
        ['hisa', 'Chut. Paulette d’abord. Là, ma belle, là, ça va passer. Bonjour, {nom}. Tu entends ça ?'],
        ['hero', 'Une bouilloire qui se dispute avec un robinet.'],
        ['hisa', 'Et ils ont tort tous les deux.', { mood: 'colère' }],
        ['hisa', 'Sans la cloche, plus rien ne donne le ton. Les tuyaux montent, les gouttières descendent. Hier, la sirène des pompes a joué un air de noces. À un enterrement.', { mood: 'épuisé' }],
        ['hero', 'Et la famille ?'],
        ['hisa', 'Elle a dansé. Un peu. C’est très entraînant.', { mood: 'doute' }],
      ],
      pick: [
        { text: 'Tu as dormi, cette semaine ?', to: 'dormi' },
        { text: 'Remets l’ancienne note.', to: 'ancienne' },
        { text: 'Moi, je trouve ça plutôt gai.', to: 'gai' },
      ],
    },
    dormi: { say: [['hisa', 'Mon oreiller est en si et ça ne te regarde pas. Non. Pardon. Je voulais dire : merci de demander. C’est sorti à l’envers.', { mood: 'peine' }]], to: 'fin', do: [{ set: ['liens.hisa.humeur', 'dormi'] }, { bond: ['hisa', 1] }] },
    ancienne: { say: [['hisa', 'Paulette la connaît encore. Je l’ai jouée une fois, tout bas. Trois personnes ont sorti leur mouchoir dans la rue.', { mood: 'peine' }]], to: 'fin', do: { set: ['liens.hisa.humeur', 'ancienne'] } },
    gai: { say: [['hisa', 'Un tambour dans un escalier, c’est gai aussi. Vu d’en haut.', { mood: 'ruse' }]], to: 'fin', do: { set: ['liens.hisa.humeur', 'gai'] } },
    fin: {
      say: [
        ['hisa', 'Il m’en faut une neuve. Une seule, pour toute la ville. Va écouter la fontaine, le mur de Bunta et la longue gouttière. Puis viens au kiosque.'],
        ['hisa', 'J’organise un vote. Prends du coton pour tes oreilles.', { mood: 'peur' }],
      ],
      do: { start: 'liens.hisa' },
    },
  } },
  'liens.hisa.vote': { who: 'hisa', start: 'a', nodes: {
    a: {
      say: [
        ['hisa', 'Silence. Chacun propose une note. Une seule. Et personne ne la tient plus de dix secondes, on a eu un malaise hier.'],
        ['hisa', 'Toi qui trouvais ça gai, mets-toi devant. Tout devant.', { mood: 'ruse', if: est('hisa.humeur', 'gai') }],
        ['ame.tetsu', 'Article 31. Une note publique doit pouvoir être sifflée par un agent en service.'],
        ['ame.bunta', 'Des bottes ? J’en ai ! Quelle pointure ?', { mood: 'joie' }],
        ['ame.otama', 'La mienne est à vendre. Trois ryôs. Cinq avec le mouchoir.', { mood: 'ruse' }],
        ['ame.mugi', 'Moi je propose le tuyau de la cantine quand il fait son prout. Tout le monde le connaît déjà. C’est pratique.', { mood: 'joie' }],
        ['hisa', 'C’est un fa. Il est très pur. Je vais aller m’allonger.', { mood: 'épuisé' }],
      ],
      pick: [
        { text: 'Je vote pour la cantine.', to: 'cantine' },
        { text: 'Et si chacun gardait la sienne ?', to: 'chacun' },
        { text: 'Qui avait choisi la note d’avant ?', to: 'avant' },
      ],
    },
    cantine: {
      say: [
        ['ame.mugi', 'Deux voix ! On gagne ! Hisa, on gagne !', { mood: 'joie' }],
        ['hisa', 'J’avais une liste des gens sérieux. Tu étais dessus. Tu étais la liste.', { mood: 'épuisé' }],
      ],
      to: 'fin', do: { set: ['liens.hisa.vote', 'cantine'] },
    },
    chacun: {
      say: [
        ['ame.tetsu', 'Alors, à la première alarme, la moitié de la ville croira que son bain est prêt.', { mood: 'peur' }],
        ['ame.otama', 'Et l’autre moitié aussi. Je vends des serviettes.', { mood: 'ruse' }],
      ],
      to: 'fin', do: { set: ['liens.hisa.vote', 'chacun'] },
    },
    avant: {
      say: [
        ['hisa', 'Tu sais très bien qui.', { mood: 'colère' }],
        ['ame.otama', 'Celle-là, de question, je l’aurais fait payer.'],
      ],
      to: 'fin', do: { set: ['liens.hisa.vote', 'avant'] },
    },
    fin: {
      say: [
        ['ame.bunta', 'Bon ! Et ces bottes, alors, c’est pour qui ?'],
        ['hisa', 'La séance est levée. Je connais quelqu’un qui sait choisir une note. Je n’ai aucune envie de le voir.', { mood: 'peine' }],
        ['hisa', 'Je lui porte juste sa soupe. Tu tiens le couvercle.', { mood: 'colère' }],
      ],
    },
  } },
  'liens.hisa.soupe': { who: 'accordeur', start: 'a', nodes: {
    a: {
      say: [
        ['accordeur', 'Bonsoir, Hisa. Bonsoir, {nom}. Merci de tenir le couvercle.'],
        ['hisa', 'Je pose ça et je m’en vais.', { mood: 'colère' }],
        ['hero', 'Elle a pris deux cuillères.'],
        ['hisa', 'La deuxième, c’est si la première tombe.'],
        ['accordeur', 'Elle est très bonne. Il manque peut-être un peu de sel.'],
        ['hisa', 'Je sais. C’est exprès.', { mood: 'ruse' }],
        ['accordeur', 'Alors elle est parfaite. Merci.'],
      ],
      pick: [
        { text: 'Comment choisit-on une note ?', to: 'choisir' },
        { text: '[Donner la deuxième cuillère à Hisa]', to: 'cuillere' },
      ],
    },
    choisir: {
      say: [
        ['hisa', 'Ce n’est pas moi qui demande. C’est le couvercle.', { mood: 'colère' }],
        ['accordeur', 'Alors je réponds au couvercle. L’ancienne, je ne l’ai pas choisie. J’ai posé la main sur la cloche, et j’ai réglé six cents tuyaux sur ce que je sentais.', { mood: 'peine' }],
      ],
      to: 'suite', do: { bond: ['accordeur', 1] },
    },
    cuillere: {
      say: [
        ['hisa', 'Une seule. Pour vérifier qu’elle est ratée.', { mood: 'colère' }],
        ['hisa', 'Elle est ratée. La note d’avant. D’où elle sortait ?', { mood: 'doute' }],
        ['accordeur', 'De la cloche. J’ai posé la main dessus, et j’ai réglé six cents tuyaux sur ce que je sentais.', { mood: 'peine' }],
      ],
      to: 'suite', do: [{ set: ['liens.hisa.cuillere', 'oui'] }, { bond: ['hisa', 1] }],
    },
    suite: {
      say: [
        ['hisa', 'Donc tout ce que je trouvais juste, c’était elle.', { mood: 'peine', shot: 'close' }],
        ['accordeur', 'Oui.'],
        ['accordeur', 'Si je peux me permettre. Ne cherchez pas une grande note. Prenez-en une qui puisse s’enrhumer.'],
        ['hisa', 'La soupe refroidit. Je ne la réchaufferai pas.', { mood: 'colère' }],
        ['accordeur', 'Bien sûr. Après-demain ?', { mood: 'doute' }],
        ['hisa', 'Après-demain.'],
      ],
    },
  } },
  'liens.hisa.nuit': { who: 'hisa', start: 'a', nodes: {
    a: {
      say: [
        ['hisa', 'Les vannes sont ouvertes, les coudes sont propres. Germaine tient toujours la cloche, alors je frappe à la louche. Il ne manque que la note. Un détail.', { mood: 'épuisé' }],
        ['hisa', 'Pour le carillon, j’ai dit aux voisins que c’était un exercice d’alerte. Ils ont évacué très proprement.', { mood: 'ruse', if: { is: ['epreuve.liens.hisa', 1] } }],
        ['hisa', 'Tu as réveillé tout le quartier sans une fausse note. J’ai mis six ans à savoir faire ça. Je suis ravie. Je suis très vexée.', { mood: 'joie', if: { is: ['epreuve.liens.hisa', 3] } }],
        ['hisa', 'J’ai failli reprendre l’ancienne. Paulette a toussé. Elle a raison.', { mood: 'peine', if: est('hisa.humeur', 'ancienne') }],
        ['hero', 'Je crois que j’ai pris froid.'],
        ['hisa', 'Redis ça.', { mood: 'doute' }],
        ['hero', 'Que j’ai le nez bouché ?'],
        ['hisa', 'Paulette a répondu ! Elle ne répond à personne ! Dis encore quelque chose. N’importe quoi.', { mood: 'joie', shot: 'close' }],
        ['hero', 'Bonsoir, Paulette.'],
        ['hisa', 'Elle t’a rendu ton bonsoir. Attends. Tais-toi. Au-dessus de la cantine, ça crie.', { mood: 'peur' }],
        ['hero', 'Quelqu’un a mal ?'],
        ['hisa', 'Quelqu’un vient de naître. Chez la boulangère. Écoute cette attaque ! Zéro technique, et c’est pile au milieu.', { mood: 'joie' }],
        ['hisa', 'Des semaines que je cherche, et j’en ai deux dans la même minute. Choisis. Moi, j’ai de l’eau dans l’œil. Tu connais.', { mood: 'peine', if: { is: ['ame.aveu', 'feinte'] } }],
        ['hisa', 'Des semaines que je cherche, et j’en ai deux dans la même minute. Choisis. Moi, je pleure, et cette fois c’est moi qui ai décidé l’heure.', { mood: 'peine', if: { not: { is: ['ame.aveu', 'feinte'] } } }],
      ],
      pick: [
        { text: 'Prends ma voix. Avec le rhume.', to: 'voix' },
        { text: 'Prends le cri. Il est tout neuf.', to: 'cri' },
      ],
    },
    voix: {
      say: [
        ['hisa', 'Dis bonjour dans le gros tuyau. Comme quand tu livres un pli. Pas mieux.'],
        ['hero', 'Bonjour. C’était faux, non ?'],
        ['hisa', 'C’est la note de référence. À partir de maintenant, ça ne peut plus être faux. Ce sont les autres qui le seront.', { mood: 'joie' }],
      ],
      to: 'fin', do: { set: ['liens.hisa.note', 'voix'] },
    },
    cri: {
      say: [
        ['hisa', 'Je la descends de trois étages, sinon tous les robinets vont hurler. Encore un. Là. Tu l’entends, dessous ?'],
        ['hero', 'Comment s’appelle le bébé ?'],
        ['hisa', 'Ils ne sont pas d’accord. Toute la ville va connaître sa note avant son prénom.', { mood: 'joie' }],
      ],
      to: 'fin', do: { set: ['liens.hisa.note', 'cri'] },
    },
    fin: {
      say: [
        ['hisa', 'Ouvre la vanne. Doucement. On va la donner à tout le monde d’un coup.'],
        ['hero', 'Et si ça rate ?'],
        ['hisa', 'On dira que c’était Mugi.', { mood: 'ruse' }],
      ],
    },
  } },
  'liens.hisa.matin': { who: 'hisa', start: 'a', nodes: {
    a: {
      say: [
        ['hisa', 'Appuie-toi là. Dans une minute, le premier lève-tôt ouvre son robinet.', { mood: 'peur' }],
        ['hisa', 'J’ai dormi une heure, debout, contre Paulette. Tu vois, je réponds, maintenant.', { mood: 'joie', if: est('hisa.humeur', 'dormi') }],
        ['hero', 'Tu as mis tes bottes de course.'],
        ['hisa', 'Au cas où. Là ! Et là. La bouilloire d’Otama. La sirène. Ils disent tous bonjour avec ton nez bouché.', { mood: 'joie', if: est('hisa.note', 'voix') }],
        ['hisa', 'Au cas où. Là ! Et là. La bouilloire d’Otama. La sirène. Six cents tuyaux, et on dirait qu’ils viennent tous de naître.', { mood: 'joie', if: est('hisa.note', 'cri') }],
        ['hisa', 'La cantine est restée en fa. Mugi avait deux voix, je respecte le scrutin.', { mood: 'ruse', if: est('hisa.vote', 'cantine') }],
        ['hisa', 'Tetsu a écrit un article exprès pour toi : au bain, chacun garde sa note.', { mood: 'joie', if: est('hisa.vote', 'chacun') }],
        ['hisa', 'Otama m’a facturé ta question du kiosque. Deux ryôs. Je les ai mis sur ton compte.', { mood: 'ruse', if: est('hisa.vote', 'avant') }],
        ['hero', 'Les gens s’arrêtent. Ils tâtent leurs poches.'],
        ['hisa', 'Ils cherchent leur mouchoir. Et puis non. Regarde, l’allumeur, il a sorti le sien et il ne sait plus quoi en faire. Il se mouche.', { mood: 'peine' }],
        ['hisa', 'Après-demain, je mettrai du sel. Une pincée. Il ne faut pas qu’il s’habitue.', { mood: 'ruse', if: est('hisa.cuillere', 'oui') }],
        ['hisa', 'Bon. Au début, je t’ai dit que tu étais un ré fatigué.'],
      ],
      pick: [
        { text: 'C’était assez juste.', to: 'juste' },
        { text: 'Et maintenant ?', to: 'maintenant' },
      ],
    },
    juste: { say: [['hisa', 'Assez juste, ça n’existe pas. C’est juste, ou c’est Bunta.', { mood: 'ruse' }]], to: 'fin', do: { bond: ['hisa', 1] } },
    maintenant: { say: [['hisa', 'J’ai essayé toutes les cases. Tu ne rentres dans aucune. C’est gentil ! Ça devait être gentil. Attends. Je recommence.', { mood: 'peur' }]], to: 'fin', do: { bond: ['hisa', 1] } },
    fin: {
      say: [
        ['hisa', 'Une note toute seule, on ne sait pas si elle est haute ou basse. Il en faut une autre à côté. Depuis que tu traînes ici, moi, je sais où je suis.', { shot: 'close' }],
        ['hero', 'C’était gentil, ça.'],
        ['hisa', 'Je l’ai répétée neuf fois à Paulette.', { mood: 'joie' }],
        ['hisa', 'Tiens. Il est neuf. J’ai gravé moi-même, ça se voit, j’ai dérapé deux fois. D’habitude on écrit la note.'],
        ['hero', 'Tu as écrit {nom}.', { mood: 'peine' }],
        ['hisa', 'Ben oui. C’est ce qu’il sonne. Et ne le range pas avec les cuillères, il est susceptible.', { mood: 'joie' }],
      ],
      do: [{ give: 'diapason-neuf' }, { bond: ['hisa', 2] }],
    },
  } },
}

// La soupe va au fond du réservoir ou au bout de la digue, selon le sort de l'Accordeur.
const soupe = [
  ['hisa', 'Ne la penche pas. Elle est déjà assez triste comme ça.'],
  ['hero', 'C’est toi qui l’as faite ?'],
  ['hisa', 'Je cuisine comme je console. Ça part d’une bonne idée, et puis il y a une arête.', { mood: 'doute' }],
  ['hero', 'Tu lui en portes tous les jours ?'],
  ['hisa', 'Un jour sur deux. L’autre jour, je suis fâchée.'],
  ['hero', 'Et aujourd’hui ?'],
  ['hisa', 'Je suis fâchée aussi. Mais j’avais des poireaux.', { mood: 'colère' }],
  ['hero', 'Il la mange ?'],
  ['hisa', 'Il me rend le bol lavé, séché, avec un mot de remerciement plié en quatre. Tu imagines comme c’est pénible ?', { mood: 'peine' }],
]

// Une fois l'histoire finie, un lien ne s'ouvre plus s'il n'a plus de sens : « porter » efface le héros des mémoires, « porter » et « rompre » rendent tous les souvenirs.
// L'heure ne passe pas toute seule : une scène de jour commence par attendre le jour, si le joueur arrive de nuit.
const pasLeJour = { not: { hour: 0 } }
export const quests = {
  'liens.neri': {
    kind: 'bond', title: 'Le défaut', hook: 'Quelqu’un insulte un four, avec beaucoup de vocabulaire.', if: { all: [{ flag: 'cloche.suna' }, { not: porter }] },
    from: { who: 'neri', talk: 'liens.neri.limace' },
    steps: [
      { kind: 'wait', hour: 0, at: { ...S.atelier, r: 5 }, if: pasLeJour, goal: 'La nuit, tous les sables sont gris, et Neri le prend mal. Attends le jour près du four.' },
      {
        kind: 'find', goal: 'Rapporte du sable blanc à Neri. Le tas de casse est sur le chemin.',
        spots: [
          { at: S.rebut, name: 'Tas de casse', note: 'Dix-neuf pieds de vase, brisés d’un seul coup bien net. Toujours au même endroit : là où un verrier signe.' },
          { at: S.etal, name: 'Étagère du bas', note: 'Une place vide entre deux carafes. L’étiquette dit « Neri, bientôt ». Le mot « bientôt » a jauni.' },
          { at: S.sable, name: 'Banc de sable blanc', note: 'Quelqu’un s’exerce ici du bout du doigt. Un N. Un Ne. Une fois, Neri en entier. Puis la paume a tout effacé.' },
        ],
      },
      {
        kind: 'walk', who: 'neri', to: { ...S.vent, r: 5 }, goal: 'Neri veut une preuve. Aide-la à porter ses morceaux jusqu’à la terrasse au vent.',
        lines: [
          ['neri', 'Je vais te le prouver. On pend les morceaux au vent et on écoute. Un verre malade, ça sonne mou.'],
          ['hero', 'Elle est lourde, ta caisse.'],
          ['neri', 'Dix-neuf lâches. Évidemment qu’ils se laissent porter.', { mood: 'ruse' }],
          ['hero', 'Tobio dit que tu en es à cent sept.'],
          ['neri', 'Cent sept, c’est le nombre de ses mensonges depuis lundi.', { mood: 'joie' }],
          ['hero', 'Ils sont tous cassés par le pied.'],
          ['neri', 'Attention à la marche, elle est en verre. Celle-là, je l’ai finie. Personne ne signe une marche.', { mood: 'doute' }],
          ['hero', 'Elle est bien, cette marche.'],
          ['neri', 'Oui. Bon. C’est une marche. Avance, les lâches prennent le soleil.'],
        ],
      },
      { kind: 'trial', game: 'echo', at: S.vent, goal: 'Les morceaux pendent au vent. Rejoue leurs notes et trouve celle qui sonne mou.' },
      { kind: 'talk', who: 'neri', talk: 'liens.neri.terrasse', at: S.vent, goal: 'Dis à Neri ce que tu as entendu.' },
      { kind: 'talk', who: 'neri', talk: 'liens.neri.canne', at: S.atelier, goal: 'Prends la canne que te tend Neri. Par le bout froid.' },
      { kind: 'trial', game: 'scrolls', at: S.etal, goal: 'Remets dans l’ordre les recettes de cuisson du maître. Neri tente le vingtième vase.' },
      { kind: 'wait', hour: 2, at: { ...S.atelier, name: 'Porte du four', r: 5 }, leave: true, goal: 'Le vase refroidit. Attends la nuit près du four.' },
      { kind: 'talk', who: 'neri', talk: 'liens.neri.vingt', at: S.atelier, goal: 'Neri n’a pas posé le maillet. Va la voir.' },
    ],
    reward: [{ xp: 160 }, { money: 40 }, { learn: 'equipe.neri' }],
  },
  'liens.dogo': {
    kind: 'bond', title: 'Un homme, pas un registre', hook: 'Une file d’attente, soixante cailloux et un gâteau aux prunes.', if: { all: [{ flag: 'cloche.iwa' }, { not: porter }, { not: rompre }] },
    from: { who: 'liens.orie', talk: 'liens.orie.tour' },
    steps: [
      { kind: 'wait', hour: 0, at: I.file, if: pasLeJour, goal: 'La file est rentrée dormir. Tiens la première place jusqu’au jour. Il n’y a pas de caillou pour ça.' },
      { kind: 'talk', who: 'dogo', talk: 'liens.dogo.bloc', at: I.atelier, goal: 'Passe par la cour et trouve Dôgo. Il n’est pas sur son banc.' },
      { kind: 'trial', game: 'defend', at: I.file, goal: 'Tiens la file une heure. Personne ne passe, même avec un gâteau.' },
      {
        kind: 'find', goal: 'La file se disperse. Ramasse ce que les gens ont oublié.',
        spots: [
          { at: I.file, name: 'Panier à questions', note: '« Où mon père cachait-il la clé ? » Dessous, une autre écriture a ajouté : « Le nôtre aussi ! »' },
          { at: I.source, name: 'Ardoise d’enfant', note: '« Est-ce que mon oncle était gentil ? Réponds oui ou non. » Le oui est déjà entouré.' },
          { at: I.banc, name: 'Pierre retournée', note: 'Un seul mot gravé, « Dôgo », et la face tournée contre le mur. L’accent a été refait trois fois.' },
        ],
      },
      {
        kind: 'walk', who: 'dogo', to: { ...I.paroi, r: 5 }, goal: 'Emmène Dôgo loin de sa porte, jusqu’à la paroi des essais.',
        lines: [
          ['dogo', 'Marche devant, à reculons. Sinon je ne vois pas ta bouche.'],
          ['hero', 'Je vais tomber.'],
          ['dogo', 'Mais non. Il y a une chèvre derrière toi. Plus à gauche. L’autre gauche.', { mood: 'ruse' }],
          ['hero', 'J’ai trouvé ton nom sur le banc.'],
          ['dogo', 'Tu articules mal. J’ai lu que tu avais mangé le banc.', { mood: 'joie' }],
          ['hero', 'Ton nom. Gravé. Et retourné contre le mur.'],
          ['dogo', 'Je voulais voir si je savais encore le faire. Celui de tous les autres, je l’écris les yeux fermés. Le mien, j’ai hésité sur l’accent.', { mood: 'peine' }],
          ['hero', 'Quelqu’un te demande des nouvelles, des fois ? De toi ?'],
          ['dogo', 'Marche.'],
          ['hero', 'D’accord, je me tais.'],
          ['dogo', 'Non. Il y avait une marche. Tu t’es fait mal ?', { mood: 'joie' }],
        ],
      },
      { kind: 'talk', who: 'dogo', talk: 'liens.dogo.non', at: I.paroi, goal: 'Apprends à Dôgo un mot de trois lettres.' },
      { kind: 'wait', hour: 1, at: I.paroi, goal: 'Laisse Dôgo dire non à la paroi jusqu’au soir. Elle, au moins, n’insiste pas.' },
      { kind: 'talk', who: 'liens.orie', talk: 'liens.orie.the', at: I.atelier, goal: 'Retourne à l’atelier avec Dôgo. Orie n’a pas quitté sa place.' },
      { kind: 'talk', who: 'dogo', talk: 'liens.dogo.dalle', at: I.atelier, leave: true, goal: 'Dôgo tourne autour d’une grande dalle. Demande-lui ce qu’il en fait.' },
    ],
    reward: [{ xp: 170 }, { money: 40 }, { learn: 'equipe.dogo' }],
  },
  'liens.sena': {
    kind: 'bond', title: 'Quatre cents marches', hook: 'Sena regarde une tour comme on regarde quelqu’un qui a triché.', if: { all: [{ flag: 'cloche.kumo' }, { not: porter }] },
    from: { who: 'sena', talk: 'liens.sena.tour' },
    steps: [
      {
        kind: 'walk', who: 'sena', to: K.bas, goal: 'Accompagne Sena jusqu’au pied de la tour.',
        lines: [
          ['sena', 'Sur le plat, je parle autant que je veux. J’en profite. Tu as remarqué que les gens ralentissent quand ils marchent avec moi ?'],
          ['hero', 'Tu vas plus vite que moi.'],
          ['sena', 'Voilà. Ils ralentissent quand même.', { mood: 'ruse' }],
          ['hero', 'C’est pénible ?'],
          ['sena', 'C’est gentil. On ne peut pas mordre quelqu’un de gentil, c’est tout le problème.'],
          ['hero', 'Ta mère sait où tu vas ?'],
          ['sena', 'À la bibliothèque. J’ai laissé mon manteau sur une chaise, avec un livre ouvert devant. De dos, il me ressemble beaucoup.', { mood: 'joie' }],
          ['hero', 'Il te reste combien de mots gratuits ?'],
          ['sena', 'Dix. Neuf. Arrête de me faire parler.', { mood: 'ruse' }],
        ],
      },
      { kind: 'trial', game: 'race', at: K.bas, goal: 'Monte derrière Sena, à son pas. Ne la double jamais.' },
      { kind: 'talk', who: 'sena', talk: 'liens.sena.chaise', at: K.palier1, goal: 'Premier palier. Attends que Sena reprenne son souffle.' },
      {
        kind: 'find', goal: 'Monte au pas de Sena, et cherche à qui est cette chaise.',
        spots: [
          { at: K.palier1, name: 'Sous la chaise', note: 'Un tampon à l’encre : « Salle des réunions, ne pas déplacer. »' },
          { at: K.palier2, name: 'Deuxième chaise', note: 'Le même coussin, les mêmes hirondelles, la même tache de thé. Il a monté cent marches plus vite que vous.' },
          { at: { ...K.palier2, name: 'Meurtrière' }, name: 'Meurtrière', note: 'Dehors, une échelle de service longe la tour. Un bout de cordelette, roulé bien serré, s’est pris dans un barreau. Le barreau vibre encore.' },
        ],
      },
      {
        kind: 'walk', who: 'sena', to: K.palier3, goal: 'Monte au bras de Sena. Ou l’inverse.', if: est('sena.appui', 'bras'),
        lines: [
          ['sena', 'Ton bras tire.', { mood: 'colère' }],
          ['hero', 'Il suit.'],
          ['sena', 'Il suit vers le haut.'],
          ['hero', 'C’est un bras ambitieux.'],
          ['sena', 'Dis-lui de s’asseoir.', { mood: 'ruse' }],
          ['hero', 'Il dit que tu serres fort.'],
          ['sena', 'Il est douillet.'],
          ['hero', 'Il ne sent plus ses doigts.'],
          ['sena', 'Tant mieux. Il se plaindra moins.', { mood: 'joie' }],
        ],
      },
      {
        kind: 'walk', who: 'sena', to: K.palier3, goal: 'Compte les marches tout haut. Sena écoute.', if: est('sena.appui', 'compte'),
        lines: [
          ['hero', 'Deux cent un. Deux cent deux.'],
          ['sena', 'Moins triste.'],
          ['hero', 'Deux cent trois !'],
          ['sena', 'Trop gai.', { mood: 'ruse' }],
          ['hero', 'Deux cent… quelque chose.'],
          ['sena', 'Quatre. Deux cent quatre.', { mood: 'colère' }],
          ['hero', 'Tu comptais aussi.'],
          ['sena', 'Je vérifie. On m’arrondit toujours tout.', { mood: 'peine' }],
          ['hero', 'Deux cent cinq. Pas arrondi.'],
          ['sena', 'Voilà. Celle-là, je l’ai sentie.', { mood: 'joie' }],
        ],
      },
      { kind: 'talk', who: 'sena', talk: 'liens.sena.pilier', at: K.palier3, goal: 'Troisième palier. Quelqu’un respire, et ce n’est pas Sena.' },
      { kind: 'talk', who: 'kumo.masae', talk: 'liens.sena.haut', at: K.haut, goal: 'Monte les dernières marches. Derrière elle.' },
    ],
    reward: [{ xp: 170 }, { money: 40 }, { learn: 'equipe.sena' }],
  },
  'liens.hisa': {
    kind: 'bond', title: 'La première note', hook: 'Toute la ville sonne faux, et Hisa a du coton dans les oreilles.', if: { all: [{ done: 'ame.trois-sacs' }, { not: porter }] },
    from: { who: 'hisa', talk: 'liens.hisa.faux' },
    steps: [
      { kind: 'wait', hour: 0, at: L.pompes, if: pasLeJour, goal: 'La nuit, même les fausses notes se reposent. Attends le jour sur le banc des diapasons.' },
      {
        kind: 'find', goal: 'Va écouter ce qui sonne faux en ville.',
        spots: [
          { at: L.fontaine, name: 'Fontaine à trois becs', note: 'Trois becs, trois avis. Une femme remplit sa cruche à celui qui ne la contrarie pas.' },
          { at: L.clochettes, name: 'Mur des clochettes', note: 'Le vent passe, et tout le mur se dispute. Au milieu, il y a un clou vide. C’est le seul qui ne sonne pas faux.' },
          { at: L.gouttiere, name: 'Longue gouttière', note: 'Un chat dormait ici tous les soirs. Il a déménagé son chiffon de l’autre côté de la rue, et il regarde la gouttière avec reproche.' },
        ],
      },
      { kind: 'talk', who: 'hisa', talk: 'liens.hisa.vote', at: L.kiosque, goal: 'Rejoins Hisa au kiosque. Le vote commence.' },
      { kind: 'wait', hour: 1, at: L.pompes, goal: 'Laisse à Hisa jusqu’au soir pour rater la soupe. Elle la rate exprès, c’est plus long.' },
      { kind: 'walk', who: 'hisa', to: L.fond, goal: 'Passe prendre Hisa et sa soupe, puis descends avec elle au fond du réservoir.', if: { not: { is: ['ame.accordeur', 'part'] } }, lines: soupe },
      { kind: 'walk', who: 'hisa', to: L.digue, goal: 'Passe prendre Hisa et sa soupe, puis va avec elle au bout de la digue.', if: { is: ['ame.accordeur', 'part'] }, lines: soupe },
      { kind: 'talk', who: 'accordeur', talk: 'liens.hisa.soupe', at: L.fond, goal: 'Tiens le couvercle. Hisa n’a pas l’intention de rester.', if: { not: { is: ['ame.accordeur', 'part'] } } },
      { kind: 'talk', who: 'ame.accordeur-digue', talk: 'liens.hisa.soupe', at: L.digue, goal: 'Tiens le couvercle. Hisa n’a pas l’intention de rester.', if: { is: ['ame.accordeur', 'part'] } },
      { kind: 'trial', game: 'carillon', at: L.pompes, leave: true, goal: 'Réveille les tuyaux du quartier avec Hisa, un par un, pour la nuit qui vient.', with: { partner: 'hisa', twist: 'vent' } },
      { kind: 'wait', hour: 2, at: { ...L.cabane, r: 5 }, goal: 'Attends la nuit à la cabane de Hisa. Les tuyaux parlent mieux quand la ville se tait.' },
      { kind: 'talk', who: 'hisa', talk: 'liens.hisa.nuit', at: L.cabane, goal: 'Hisa a l’oreille collée à un tuyau. Approche sans faire de bruit.' },
      { kind: 'wait', hour: 0, at: L.parapet, goal: 'Attends le petit jour au parapet.' },
      { kind: 'talk', who: 'hisa', talk: 'liens.hisa.matin', at: L.parapet, goal: 'Hisa guette le premier robinet. Va t’appuyer à côté d’elle.' },
    ],
    reward: [{ xp: 190 }, { money: 50 }, { learn: 'equipe.hisa' }],
  },
}
