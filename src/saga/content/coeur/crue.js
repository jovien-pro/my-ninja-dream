// Après trois cloches : Takeru oublie le héros ; après la nuit des deux rives, une équipe sans noms.
// Après quatre : la rivière qui recule, la crue ; après la vallée noyée, quatre serviettes sèches.
// Takeru vouvoie dans coeur.oubli. Il tutoie de nouveau depuis coeur.rives (guerres.js), sans rien retrouver.
import { tournee, villesFinies } from './villes.js'

const village = (x, z, name, more) => ({ site: 'konoha', x, z, name, ...more })
const quartier = (ward, ahead, side, name, more) => ({ site: 'konoha', ward, ahead, side, name, ...more })

// Takeru peut avoir retrouvé le héros avant la crue (quête de lien) : chaque scène a ses deux états.
const oubli = { not: 'liens.takeru.retour' }
const retour = { flag: 'liens.takeru.retour' }
const si = (fait, valeur) => ({ is: [fait, valeur] })
const siOubli = (fait, valeur) => ({ all: [oubli, si(fait, valeur)] })
const auBois = { all: [{ flag: 'coeur.loutre' }, { not: { flag: 'coeur.loutre-porte' } }, { not: { flag: 'coeur.loutre-rentree' } }] }

export const people = {
  'coeur.tomoyo': {
    name: 'Tomoyo', role: 'Gardienne des serviettes', at: quartier('bath', -3, 4, 'Guichet des serviettes'), body: { kind: 5, seed: 57 },
    voice: 'Règlement d’abord, bonjour ensuite. Gronde pour ne pas s’inquiéter. Tient ses comptes à la craie.',
    chat: [{ if: { is: ['coeur.fin', 'porter'] }, talk: 'coeur.tomoyo.merci' }, { if: { done: 'coeur.convoi' }, talk: 'coeur.tomoyo.apres' }, { talk: 'coeur.tomoyo.regle' }],
  },
  'coeur.shiori': {
    name: 'Shiori', role: 'Relieuse', body: { kind: 6, seed: 92 },
    voice: 'Parle du papier avec tendresse et des gens comme d’un papier de troisième choix.',
  },
  'coeur.asagi': {
    name: 'Asagi', role: 'Cheffe de l’équipe Loutre', at: quartier('shrine', 5, 44, 'Abri de Loutre'), body: { kind: 4, seed: 66 }, if: auBois,
    voice: 'Dix ans sans être entendue : commente les gens à voix haute devant eux, puis s’excuse. Exacte sur les faits.',
  },
  'coeur.benkichi': {
    name: 'Benkichi', role: 'Chanteur de l’équipe Loutre', at: quartier('bath', 2, 9, 'Bassin du fond'), body: { kind: 3, seed: 74 }, if: { flag: 'coeur.loutre-rentree' },
    voice: 'Large, frileux, chante faux et le sait. Fait le clown jusqu’à ce que ça compte.',
    chat: [{ talk: 'coeur.benkichi.bassin' }],
  },
  'coeur.ushimatsu': {
    name: 'Ushimatsu', role: 'Chef de vanne', body: { kind: 2, seed: 81 },
    voice: 'Obéit à sa feuille pour ne pas avoir à regarder par-dessus. Pas méchant, fatigué.',
  },
  // Les mêmes, le temps d'une scène, à l'endroit où elle se joue.
  'coeur.benkichi-abri': { as: 'coeur.benkichi', at: quartier('shrine', 2, 48, 'Fil à linge de Loutre'), if: auBois },
  'coeur.asagi-bains': { as: 'coeur.asagi', at: quartier('bath', 2, 1, 'Galerie des bains'), if: { done: 'coeur.convoi' }, chat: [{ if: { is: ['coeur.fin', 'porter'] }, talk: 'coeur.asagi.glisse' }, { talk: 'coeur.asagi.galerie' }] },
}

export const talks = {
  // ——— La fin de la phrase ———
  'coeur.takeru.fete': { who: 'takeru', start: 'a', nodes: {
    a: {
      say: [
        ['takeru', 'Te voilà. Ce soir, fête aux lanternes, place du marché. J’ai compté : je te dois dix revanches. Ça ne peut pas durer.', { mood: 'ruse' }],
        ['hero', 'Onze.'],
        ['takeru', 'Dix. La fois du canard ne compte pas.'],
        ['hero', 'Tu as perdu contre un canard.'],
        ['takeru', 'Il connaissait le terrain.', { mood: 'colère' }],
        ['takeru', 'On parie. Si je perds, je paie. Si je gagne, je paie aussi, mais en souriant.', { mood: 'joie' }],
      ],
      pick: [
        { text: 'Tu portes mon sac.', to: 'sac' },
        { text: 'Tu me dis une chose vraie.', to: 'verite' },
        { text: 'Rien. Je viens juste te regarder perdre.', to: 'rien' },
      ],
    },
    sac: { say: [['takeru', 'Il pèse comme un âne et il a moins de conversation. D’accord.', { mood: 'ruse' }]], to: 'fin', do: { set: ['coeur.pari', 'sac'] } },
    verite: { say: [['takeru', 'Une seule. Je choisis laquelle, et tu ne fais pas cette tête en l’écoutant.', { mood: 'doute' }]], to: 'fin', do: { set: ['coeur.pari', 'verite'] } },
    rien: { say: [['takeru', 'Pour rien ? Tu veux dire, juste pour venir ? Ne dis pas ça devant la rambarde. Elle est sensible.', { mood: 'doute' }]], to: 'fin', do: { set: ['coeur.pari', 'rien'] } },
    fin: { say: [['takeru', 'Allez, viens. Je connais un raccourci. Il est plus long, mais il passe devant les beignets.', { mood: 'joie' }]] },
  } },

  'coeur.takeru.phrase': { who: 'takeru', start: 'a', nodes: {
    a: {
      say: [
        ['takeru', 'Ne dis rien. Regarde. Le gros lot : deux sifflets en forme de canard. Le marchand refuse de les séparer, il dit qu’ils dépriment.', { mood: 'joie' }],
        ['takeru', 'Au fait, le monsieur des anneaux replie son stand. Tu l’as ruiné. Il a des enfants. Il a surtout des anneaux truqués.', { mood: 'ruse', if: si('epreuve.coeur.oubli', 3) }],
        ['takeru', 'On a fini si près que le marchand a tiré à pile ou face. Avec une pièce à lui. Je ne dis rien, mais je le dis.', { mood: 'ruse', if: si('epreuve.coeur.oubli', 2) }],
        ['takeru', 'Et la dame qui t’a battu le bras a soixante-dix ans. Je l’ai félicitée de notre part à tous les deux.', { mood: 'ruse', if: si('epreuve.coeur.oubli', 1) }],
        ['hero', 'Souffle, pour voir.'],
        ['takeru', 'C’est affreux. On dirait mon oncle.', { mood: 'joie' }],
        ['hero', 'Il le sait, ton oncle ?'],
        ['takeru', 'Il en est fier. Tiens, le tien. Si tu te perds, tu souffles, et j’arrive en me bouchant les oreilles.', { mood: 'joie' }],
        ['takeru', 'Toi, tu regardes les lanternes. Moi, je regarde les gens. Tu vois le monsieur, là-bas ? Il essaie de rendre un poisson.', { mood: 'calme', shot: 'wide' }],
        ['hero', 'Tu tournes autour de quelque chose.'],
        ['takeru', 'Je tourne autour d’un stand. C’est une fête.', { mood: 'peur' }],
      ],
      pick: [
        { text: 'Crache le morceau.', to: 'pousser' },
        { text: '[Attendre sans rien dire]', to: 'attendre' },
        { text: 'C’est l’oncle ? Tu veux chanter ?', to: 'rire' },
      ],
    },
    pousser: { say: [['takeru', 'Voilà. Tu pousses. Tu pousses toujours, et moi, j’avais préparé une introduction.', { mood: 'colère' }]], to: 'aveu', do: { set: ['coeur.fete', 'pousse'] } },
    attendre: { say: [['takeru', 'Arrête de te taire comme ça. C’est déloyal. On entend tout ce que je ne dis pas.', { mood: 'peur' }]], to: 'aveu', do: { set: ['coeur.fete', 'silence'] } },
    rire: { say: [['takeru', 'Je chante très bien. Ce sont les gens qui écoutent mal.', { mood: 'joie' }]], to: 'aveu', do: { set: ['coeur.fete', 'rire'] } },
    aveu: {
      say: [
        ['takeru', 'La première fois, je t’ai dit que ton ami n’existait pas. Je l’ai dit avec le sourire. J’avais même la main sur la rambarde.', { mood: 'peine' }],
        ['hero', 'Tu ne pouvais pas savoir.'],
        ['takeru', 'Je pouvais demander son nom. Ça prend une seconde. J’y pense pendant ma ronde, et elle est longue, ma ronde.', { mood: 'peine' }],
        ['takeru', 'Alors attends. Je le dis une fois, et tu ne ris pas.', { mood: 'doute' }],
        ['hero', 'Je ne ris pas.'],
        ['takeru', 'Tu souris.'],
        ['hero', 'C’est la lumière.'],
        ['takeru', 'Le jour où tu tomberas, parce que tu tombes souvent, je veux que ce soit moi qui…', { mood: 'doute', shot: 'close' }],
        ['takeru', 'Pardon. Je vous bloque le passage ?', { mood: 'calme', shot: 'close' }],
        ['hero', 'Moi qui quoi ?'],
        ['takeru', 'Excusez-moi, vous me prenez pour quelqu’un d’autre. Ce n’est pas grave, il y a du monde ce soir.', { mood: 'calme' }],
        ['hero', 'Les lanternes ont toutes tremblé. Il n’y a pas de vent.', { mood: 'peur', shot: 'wide' }],
        ['takeru', 'C’est joli, ce que vous tenez. C’est un canard ?', { mood: 'calme' }],
        ['hero', 'C’est toi qui me l’as donné.', { mood: 'peine' }],
        ['takeru', 'C’est gentil de ma part.', { mood: 'calme', shot: 'close' }],
      ],
      pick: [
        { text: 'Arrête. Ce n’est pas drôle.', to: 'drole' },
        { text: '[Dire ton nom]', to: 'nom' },
        { text: '[Souffler dans le canard]', to: 'canard' },
      ],
    },
    drole: {
      say: [
        ['takeru', 'Non, c’est vrai. D’habitude je suis plus drôle que ça.', { mood: 'doute' }],
        ['takeru', 'Vous tremblez. Prenez mon écharpe. Vous me la rendrez un jour, ou pas.', { mood: 'calme' }],
      ],
      to: 'fin', do: [{ set: ['coeur.phrase', 'echarpe'] }, { give: 'echarpe-takeru' }],
    },
    nom: { say: [['takeru', '{nom}. Enchanté. Moi, c’est Takeru. Retenez-le bien, les gens ont tendance à oublier.', { mood: 'calme' }]], to: 'fin', do: { set: ['coeur.phrase', 'nom'] } },
    canard: {
      say: [
        ['takeru', 'Aïe. C’est affreux. On dirait mon oncle.', { mood: 'joie' }],
        ['hero', 'Tu l’as déjà dit.', { mood: 'peine' }],
        ['takeru', 'Vous connaissez mon oncle ?', { mood: 'doute' }],
      ],
      to: 'fin', do: { set: ['coeur.phrase', 'canard'] },
    },
    fin: {
      say: [
        ['takeru', 'J’ai le même dans ma poche. Je ne sais pas qui me l’a mis là. Les gens sont bizarres, dans les fêtes.', { mood: 'doute' }],
        ['takeru', 'Bon. J’attendais quelqu’un, je crois. Si vous voyez une personne qui a l’air de me chercher, dites-lui que je suis aux beignets.', { mood: 'calme' }],
        ['hero', 'Je lui dirai.', { mood: 'peine', shot: 'close' }],
        ['takeru', 'Bonne soirée. Et ne restez pas là. Vous avez l’air d’avoir perdu quelqu’un.', { mood: 'calme', shot: 'wide' }],
      ],
      do: [{ set: 'coeur.oubli' }, { give: 'sifflet-canard' }],
    },
  } },

  'coeur.rino.goutte': { who: 'rino', start: 'a', nodes: {
    a: {
      say: [
        ['rino', 'Avant que tu demandes : oui, je sais qui tu es. J’avais de la cire dans les oreilles. Un petit refusait ses bouchons, je lui montrais l’exemple.'],
        ['hero', 'Takeru m’a dit « vous ».', { mood: 'peine' }],
        ['rino', 'Il va très bien. J’ai cherché partout quelque chose de cassé. J’aurais été soulagée d’en trouver.', { mood: 'peine' }],
        ['shinobi.sakura', 'J’ai vérifié ses réflexes. Quand j’ai fait mine de te lancer mon crayon, il a levé le bras pour te protéger.', { shot: 'close' }],
        ['hero', 'Ino, tu pourrais aller chercher mon nom dans sa tête ?'],
        ['shinobi.ino', 'Je lui ai demandé. Il m’a dit oui. Puis il a voulu savoir si ça risquait de lui faire oublier quelqu’un d’autre.', { mood: 'peine' }],
        ['shinobi.sakura', 'Tu lui as répondu quoi ?'],
        ['shinobi.ino', 'La vérité. Que j’en savais rien. Il a retiré sa main. J’ai retiré la mienne.'],
        ['hero', 'Aucune cloche n’a sonné.'],
        ['rino', 'Elle est trop pleine, elle goutte. Une goutte par personne. Le boulanger a perdu sa belle-mère, il siffle depuis une heure.', { mood: 'ruse' }],
      ],
      pick: [
        { text: 'Tu lui as dit mon nom ?', to: 'neuf' },
        { text: 'Et sans la cire, tu aurais perdu qui ?', to: 'cire' },
        { text: 'Je vais le secouer jusqu’à ce que ça tombe.', to: 'secouer' },
      ],
    },
    neuf: { say: [['rino', 'Neuf fois. Il l’a trouvé joli neuf fois. À la dixième, il m’a demandé si je dormais assez.', { mood: 'peine' }]], to: 'fin', do: { set: ['coeur.rino', 'neuf'] } },
    cire: { say: [['rino', 'Toi, peut-être. Alors je garde la cire ce soir. Parle fort, et articule.', { mood: 'peur' }]], to: 'fin', do: { set: ['coeur.rino', 'cire'] } },
    secouer: { say: [['rino', 'Secoue. Il te demandera si tu te sens mieux après. J’ai essayé avec un oreiller.', { mood: 'épuisé' }]], to: 'fin', do: { set: ['coeur.rino', 'secouer'] } },
    fin: {
      say: [
        ['rino', 'Tiens. Sa fiche de l’an dernier. « Personne à prévenir en cas de malheur. » C’est son écriture.', { shot: 'close' }],
        ['hero', '« {nom}. Viendra en râlant. Vient toujours. »', { mood: 'peine' }],
        ['rino', 'Il doit en remplir une neuve. Rien ne t’oblige à y aller.'],
        ['hero', 'Tu irais, toi ?'],
        ['rino', 'En râlant.', { mood: 'peine', shot: 'close' }],
      ],
      do: { give: 'fiche-takeru' },
    },
  } },

  'coeur.takeru.case': { who: 'takeru', start: 'a', nodes: {
    a: {
      say: [
        ['takeru', 'Ah, c’est vous. On m’a tapé sur les genoux, et on m’a demandé si j’avais un rival. J’ai dit non. J’aimerais bien, remarquez.', { mood: 'calme' }],
        ['hero', 'C’est pénible, un rival.'],
        ['takeru', 'Vous en avez un ?', { mood: 'joie' }],
        ['hero', 'J’en avais un tout à l’heure.', { mood: 'peine', shot: 'close' }],
        ['takeru', 'Donnez-moi ce sac, il vous scie l’épaule. Si, si. Je ne sais pas pourquoi, j’ai l’impression d’avoir promis.', { mood: 'doute', if: si('coeur.pari', 'sac') }],
        ['takeru', 'Je peux vous dire une chose vraie ? C’est plus facile avec les inconnus. J’ai peur qu’un jour on dise mon nom et que personne ne tourne la tête.', { mood: 'peur', if: si('coeur.pari', 'verite') }],
        ['takeru', 'Vous attendez un soin ? Non ? Vous êtes là pour rien, alors. C’est gentil. En général, les gens viennent pour quelque chose.', { mood: 'doute', if: si('coeur.pari', 'rien') }],
        ['takeru', 'Vous écrivez bien ? Il y a une case, là. « Personne à prévenir. » Je tourne autour depuis une heure. Je ne vois personne, et ça ne me ressemble pas.', { mood: 'doute', shot: 'close' }],
      ],
      pick: [
        { text: '[Écrire ton nom dans la case]', to: 'nom' },
        { text: '[Laisser la case vide]', to: 'vide' },
        { text: 'Mets la rambarde du pont.', to: 'rambarde' },
      ],
    },
    nom: {
      say: [
        ['takeru', '{nom}. Mais c’est vous, ça. On se connaît depuis tout à l’heure. Vous viendriez ?', { mood: 'doute', if: si('coeur.phrase', 'nom') }],
        ['takeru', '{nom}. Connais pas. C’est quelqu’un de fiable ?', { mood: 'doute', if: { not: si('coeur.phrase', 'nom') } }],
        ['hero', 'Ça vient en râlant. Mais ça vient.'],
        ['takeru', 'Alors ça ira.', { mood: 'joie' }],
      ],
      to: 'fin', do: { set: ['coeur.case', 'nom'] },
    },
    vide: { say: [['takeru', 'Vous avez raison. On ne remplit pas une case pour faire joli. Je dirai que la personne est en retard.', { mood: 'peine' }]], to: 'fin', do: { set: ['coeur.case', 'vide'] } },
    rambarde: { say: [['takeru', 'Elle ne viendrait pas, mais elle serait là à mon retour. C’est déjà bien. R, A, M. Il y a deux B ?', { mood: 'joie' }]], to: 'fin', do: { set: ['coeur.case', 'rambarde'] } },
    fin: {
      say: [
        ['takeru', 'Merci. Vous êtes vraiment très aimable.', { mood: 'calme', shot: 'close' }],
      ],
      pick: [
        { text: 'Arrête d’être poli. Insulte-moi.', to: 'insulte' },
        { text: '[Renouer le lacet de sa manche]', to: 'manche' },
        { text: 'Bonne nuit, Takeru.', to: 'nuit' },
      ],
    },
    insulte: {
      say: [
        ['takeru', 'Pardon ?', { mood: 'doute' }],
        ['hero', 'N’importe quoi. Ma façon de courir. Mes oreilles.', { mood: 'colère' }],
        ['takeru', 'Je ne vous connais pas assez. Ce serait malpoli.', { mood: 'peine', shot: 'close' }],
      ],
      do: { set: ['coeur.banc', 'insulte'] },
    },
    manche: {
      say: [
        ['takeru', 'Ah. Merci. D’habitude, c’est…', { mood: 'calme' }],
        ['takeru', 'Non. D’habitude, il reste défait.', { mood: 'peur', shot: 'close' }],
      ],
      do: { set: ['coeur.banc', 'manche'] },
    },
    nuit: {
      say: [
        ['takeru', 'Vous avez retenu mon nom ! Ça fait plaisir.', { mood: 'joie', if: si('coeur.phrase', 'nom') }],
        ['takeru', 'Tiens, vous connaissez mon nom. Ça fait plaisir.', { mood: 'joie', if: { not: si('coeur.phrase', 'nom') } }],
        ['hero', 'Je l’avais noté quelque part.', { mood: 'peine', shot: 'close' }],
      ],
      do: { set: ['coeur.banc', 'nuit'] },
    },
  } },

  'coeur.kaede.nom': { who: 'kaede', start: 'a', nodes: {
    a: {
      say: [
        ['hero', 'Vous savez qui je suis ?', { mood: 'peur' }],
        ['kaede', '{nom}. Semelles usées, deux jours de retard, soupe sur le feu. Ferme cette porte, tu chauffes la rue.'],
        ['hero', 'Redites-le.'],
        ['kaede', 'Ferme cette porte.', { mood: 'doute' }],
        ['hero', 'Avant.', { mood: 'peine' }],
        ['kaede', '{nom}.', { mood: 'calme', shot: 'close' }],
        ['kaede', 'Je le dis en me levant et je le dis en me couchant. La petite croit que je prie.', { mood: 'ruse' }],
      ],
      pick: [
        { text: 'Et si un matin vous ne le dites pas ?', to: 'matin' },
        { text: 'Takeru l’a perdu.', to: 'takeru' },
        { text: '[Poser le canard sur le comptoir]', to: 'canard' },
      ],
    },
    matin: { say: [['kaede', 'Il est écrit sur le bocal de sel, sur la porte et sous ma semelle. Je me suis organisée.', { mood: 'peine' }]], to: 'fin', do: { set: ['coeur.kaede', 'bocal'] } },
    takeru: { say: [['kaede', 'Je sais. Il est passé. Il s’est assis sur son tabouret et il a gardé celui d’à côté jusqu’à la fermeture. Il ne savait pas pour qui.', { mood: 'peine' }]], to: 'fin', do: { set: ['coeur.kaede', 'tabouret'] } },
    canard: { say: [['kaede', 'Takeru a posé le même, tout à l’heure. Exactement là. Il l’a repris en partant, et il s’est excusé auprès de la place vide.', { mood: 'peine' }]], to: 'fin', do: { set: ['coeur.kaede', 'canard'] } },
    fin: {
      say: [
        ['kaede', 'Mange. C’est trop chaud, souffle. Pas dans le canard.', { mood: 'ruse' }],
        ['kaede', 'Rinô plie des bandages depuis midi et elle ne dit pas pour qui. Quand elle ne dit pas, moi, je compte la farine.', { mood: 'peur' }],
      ],
    },
  } },

  // ——— Effectif : zéro ———
  'coeur.fumi.armoire': { who: 'fumi', start: 'a', nodes: {
    a: {
      say: [
        ['fumi', 'Deux lignes au rabat. Avec deux lignes, j’ouvre l’armoire du bas. J’attendais ça, elle grince très bien et personne n’en profite.', { mood: 'joie' }],
        ['fumi', 'Le registre des équipes. Qui est parti, avec qui, pour quoi faire. Et il y a dix ans, des missions réussies par personne.', { mood: 'doute' }],
        ['hero', 'Comment ça, par personne ?'],
        ['fumi', '« Pont réparé, moral excellent, effectif : zéro. » J’ai vérifié le pont. Il tient. Je suis même sortie pour ça.', { mood: 'peur' }],
        ['hero', 'Un pont qui se répare tout seul, de bonne humeur.', { mood: 'ruse' }],
        ['fumi', 'J’ai ri aussi. Puis j’ai lu la ligne des repas. Quatre bols, tous les jours, pendant trois semaines.', { mood: 'peur', shot: 'close' }],
      ],
      pick: [
        { text: 'Il y en a beaucoup, des dossiers comme ça ?', to: 'combien' },
        { text: 'Vous êtes sortie ? Vous ?', to: 'sortie' },
        { text: '[Prendre la pile, bien droite]', to: 'pile' },
      ],
    },
    combien: { say: [['fumi', 'Trois ont gardé leur ficelle d’origine. Les autres ont été refaits au cordeau, à neuf. C’est du très beau travail. Je déteste ça.', { mood: 'colère' }]], do: { set: ['coeur.armoire', 'combien'] } },
    sortie: { say: [['fumi', 'Jusqu’au pont. Il y avait du soleil, des gens, un chien. Je suis rentrée en courant, mais avec mes mesures.', { mood: 'joie' }]], do: { set: ['coeur.armoire', 'sortie'] } },
    pile: { say: [['fumi', 'D’équerre. Vous l’avez reprise d’équerre. Excusez-moi, il me faut un instant.', { mood: 'joie' }]], do: { set: ['coeur.armoire', 'pile'] } },
  } },
  'coeur.shiori.intro': { who: 'coeur.shiori', start: 'a', nodes: {
    a: {
      say: [
        ['coeur.shiori', 'Chut, je finis un cahier. Voyez, on n’arrache jamais une page. On défait le fil, on retire quatre noms, on recoud. Le livre ne souffre pas.'],
        ['hero', 'Et les quatre noms ?'],
        ['coeur.shiori', 'Du papier de troisième choix. Reculez, vous me faites de l’ombre, et j’ai une aiguille longue comme ça.', { mood: 'ruse' }],
      ],
    },
  } },
  'coeur.shiori.fin': { who: 'coeur.shiori', start: 'a', nodes: {
    a: {
      say: [
        ['coeur.shiori', 'Vous avez corné la page douze. C’est barbare.', { mood: 'colère' }],
        ['coeur.shiori', 'Gardez votre cahier. On me paie au point, et on me dit merci avant et après. C’est rare, un client qui remercie deux fois.', { mood: 'épuisé' }],
      ],
    },
  } },
  'coeur.shiori.rate': { who: 'coeur.shiori', start: 'a', nodes: {
    a: { say: [['coeur.shiori', 'Reposez-vous contre les poids légers, l’étagère est moins dure. Moi, il me reste un ourlet.', { mood: 'calme' }]] },
  } },
  'coeur.fumi.loutre': { who: 'fumi', start: 'a', nodes: {
    a: {
      say: [
        ['fumi', 'J’ai recompté les dossiers refaits à neuf. Vingt-huit. Elle a eu le temps de tous les faire. Dix ans sans visite, c’est long.', { mood: 'colère', if: si('coeur.armoire', 'combien') }],
        ['fumi', 'Je suis retournée au pont, ce matin. Il y avait encore le chien. Je crois qu’il a retenu mes horaires.', { mood: 'joie', if: si('coeur.armoire', 'sortie') }],
        ['fumi', 'Vous avez corné la page douze. Vous. Avec tout ce que je pensais de vos piles.', { mood: 'peine', if: si('coeur.armoire', 'pile') }],
        ['fumi', 'Elle coud mieux que moi, c’est humiliant. Mais elle a laissé le nom de l’équipe. Il est écrit sur la tranche. Personne ne lit les tranches.', { mood: 'ruse' }],
        ['hero', '« Loutre. »'],
        ['fumi', 'Quatre personnes. Il reste leurs notes de frais. Des cordes, du sel, un peigne, et quatre jetons de bain, chaque semaine. Toujours quatre.', { mood: 'peine', shot: 'close' }],
        ['fumi', 'La gardienne des bains tient ses propres comptes. Elle ne pardonne rien, même au savon.', { mood: 'doute' }],
      ],
      pick: [
        { text: 'Venez la voir avec moi.', to: 'crayon' },
        { text: 'Restez garder l’armoire.', to: 'garde' },
        { text: 'Et s’il ne reste que des serviettes ?', to: 'dossier' },
      ],
    },
    crayon: { say: [['fumi', 'Dehors ? Avec des gens qui parlent à voix normale ? Je vous prête mon crayon. C’est déjà beaucoup d’engagement.', { mood: 'peur' }]], do: { set: ['coeur.fumi', 'crayon'] } },
    garde: { say: [['fumi', 'À double tour. Je dormirai devant. J’y dors déjà, mais cette fois ce sera exprès.', { mood: 'joie' }]], do: { set: ['coeur.fumi', 'garde'] } },
    dossier: { say: [['fumi', 'Alors j’ouvrirai un dossier « Loutre » et je classerai des serviettes. J’ai classé moins que ça.', { mood: 'peine' }]], do: { set: ['coeur.fumi', 'dossier'] } },
  } },
  'coeur.tomoyo.amende': { who: 'coeur.tomoyo', start: 'a', nodes: {
    a: {
      say: [
        ['coeur.tomoyo', 'Jeton, caution, serviette. Dans cet ordre. Si c’est une réclamation, elle est refusée.'],
        ['hero', 'C’est pour quatre jetons. L’équipe Loutre.'],
        ['coeur.tomoyo', 'Ah, ces bandits ! Jamais rendus. Cinq cent vingt semaines d’amende. Je compte à la craie, j’en suis au troisième mur.', { mood: 'colère' }],
      ],
      pick: [
        { text: 'Je peux payer pour eux.', to: 'payer' },
        { text: 'Vous êtes fâchée contre qui, au juste ?', to: 'qui' },
        { text: '[Suivre les traits de craie du doigt]', to: 'mur' },
      ],
    },
    payer: { say: [['coeur.tomoyo', 'Certainement pas. C’est leur amende. Je n’ai que ça d’eux, vous n’allez pas me la prendre.', { mood: 'colère', shot: 'close' }]], to: 'fin', do: { set: ['coeur.tomoyo', 'payer'] } },
    qui: { say: [['coeur.tomoyo', 'Contre quatre serviettes. Je gronde du linge, le soir, toute seule. Vous n’êtes pas la première personne à trouver ça curieux.', { mood: 'doute' }]], to: 'fin', do: { set: ['coeur.tomoyo', 'qui'] } },
    mur: { say: [['coeur.tomoyo', 'Pas les doigts, ça s’efface ! Un trait par semaine. Il y en a de plus appuyés. Je ne sais plus ce qu’elles avaient, ces semaines-là.', { mood: 'peine' }]], to: 'fin', do: { set: ['coeur.tomoyo', 'mur'] } },
    fin: {
      say: [
        ['hero', 'Vous vous souvenez d’eux ?'],
        ['coeur.tomoyo', 'Pas du tout.', { mood: 'peur', shot: 'close' }],
        ['coeur.tomoyo', 'Venez, je vais vous montrer les serviettes. Et essuyez vos pieds. Mieux que ça.', { mood: 'colère' }],
      ],
    },
  } },
  'coeur.takeru.carnet': { who: 'takeru', start: [{ if: retour, to: 'r' }, 'a'], nodes: {
    a: {
      say: [
        ['takeru', 'Halte. Nom, direction, humeur. L’humeur, c’est moi qui l’ai ajoutée.', { mood: 'calme' }],
        ['takeru', 'Ah non, toi, je t’ai. « {nom}. Tient la gauche. » Depuis la nuit des deux rives, tu as une ligne à toi.', { mood: 'joie' }],
        ['takeru', 'Et dessous : « Ne pas lui dire merci. » J’ai souligné. Je ne sais plus pourquoi, mais j’ai appuyé fort.', { mood: 'doute', if: { flag: 'rives.merci' } }],
        ['takeru', 'À la fête, je t’ai dit « vous ». Avant de voir comment tu te bats. On ne dit pas « vous » à quelqu’un qui jette une marmite.', { mood: 'ruse', if: si('coeur.phrase', 'nom') }],
        ['takeru', 'Tiens, mon écharpe. Elle te va mieux qu’à moi, et ça m’agace.', { mood: 'ruse', if: si('coeur.phrase', 'echarpe') }],
        ['takeru', 'L’autre canard, c’est toi. Le mien couine dans ma poche quand tu approches. J’ai un canard plus malin que moi.', { mood: 'joie', if: si('coeur.phrase', 'canard') }],
        ['hero', 'Depuis quand tu notes les gens ?'],
        ['takeru', 'Depuis la fête. J’ai l’impression d’avoir laissé tomber un nom quelque part. Alors je ramasse tous les autres, au cas où.', { mood: 'peine', shot: 'close' }],
        ['hero', 'J’en cherche quatre. Une équipe partie par cette route, il y a dix ans.'],
        ['takeru', 'Et personne pour les attendre ? Va voir Genjirô. Si tu pars les chercher, mets-moi sur la liste. Je paie mon casse-croûte.', { mood: 'colère' }],
      ],
      pick: [
        { text: '[Souffler dans le canard]', to: 'canard' },
        { text: 'Bonne garde, Takeru.', to: 'garde' },
        { text: 'Et toi, tu cherches qui ?', to: 'tache' },
      ],
    },
    canard: { say: [['takeru', 'Eh ! C’est le mien ! Non, le mien est là. Et il répond. Range ça, maintenant ils vont se parler toute la nuit.', { mood: 'joie' }]], do: { set: ['coeur.canard', 'souffle'] } },
    garde: { say: [['takeru', 'Tu dis ça comme si tu l’avais déjà dit cent fois.', { mood: 'doute' }]], do: { set: ['coeur.canard', 'silence'] } },
    tache: {
      say: [
        ['takeru', 'Personne. Enfin, il y a une ligne avec une tache. Je recopie tout au propre le soir, et je recopie la tache aussi.', { mood: 'peine', shot: 'close' }],
      ],
      do: [{ set: ['coeur.canard', 'silence'] }, { set: 'coeur.tache' }],
    },
    r: {
      say: [
        ['takeru', 'Halte. Nom, direction, humeur. Laisse, {nom}, je connais les trois.', { mood: 'joie' }],
        ['hero', 'Tu tiens encore ce carnet ?'],
        ['takeru', 'J’y ai mis tout le village. Même toi. Surtout toi, en fait, tu prends deux pages, et l’une est une liste de plaintes.', { mood: 'ruse' }],
        ['hero', 'Je cherche une équipe. Quatre personnes, parties par cette route il y a dix ans.'],
        ['takeru', 'Et personne pour les attendre ? Va voir Genjirô. Et mets-moi sur la liste. J’ai passé assez de temps du mauvais côté d’un nom.', { mood: 'peine', shot: 'close' }],
      ],
    },
  } },
  'coeur.genjiro.quatre': { who: 'genjiro', start: 'a', nodes: {
    a: {
      say: [
        ['genjiro', 'Tu as la tête de quelqu’un qui va me demander de me lever.'],
        ['hero', 'De regarder en l’air. Quatre personnes, il y a dix ans. Vous gravez pour chaque départ.'],
        ['genjiro', 'Là, sous la poutre du nord. Quatre petites. Je les prenais pour des vers. J’ai mis du vinaigre dessus pendant dix ans.', { mood: 'doute' }],
        ['hero', 'C’est votre couteau.'],
        ['genjiro', 'C’est mon couteau. Et là, c’est mon pouce qui a glissé. Il pleuvait. Quelqu’un s’éloignait en chantant faux. Je n’ai que ça.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: '[Poser la cuillère au pied de la poutre]', to: 'cuillere' },
        { text: 'Je les ramènerai.', to: 'ramener' },
        { text: 'Du vinaigre. Pendant dix ans.', to: 'vinaigre' },
      ],
    },
    cuillere: { say: [['genjiro', 'Bien. Une cuillère attend sans se plaindre du dos. Je mettrai un chiffon dessous.', { mood: 'calme' }]], do: [{ set: ['coeur.poutre', 'cuillere'] }, { take: 'cuillere-loutre' }] },
    ramener: { say: [['genjiro', 'Tu l’as dit devant la porte. Elle n’a pas grincé. Je la connais, elle grince quand on exagère.', { mood: 'ruse' }]], do: { set: ['coeur.poutre', 'parole'] } },
    vinaigre: { say: [['genjiro', 'Tous les dimanches. J’étais si content que ça ne s’étende pas.', { mood: 'peine', shot: 'close' }]], do: { set: ['coeur.poutre', 'vinaigre'] } },
  } },

  // ——— Quatre pour cent ———
  'coeur.heita.canards': { who: 'heita', start: 'a', nodes: {
    a: {
      say: [
        ['heita', 'Les canards sont partis. À pied. En file, avec leurs affaires. Enfin, sans affaires, mais avec cet air-là.', { mood: 'peur' }],
        ['heita', 'Pardon, j’aurais dû saluer d’abord. Deux lignes au rabat. C’est le bras qui tremble, pas moi.', { mood: 'doute' }],
        ['hero', 'Partis où ?'],
        ['heita', 'En haut du village. Au pas. Il y avait une oie devant, qui criait des ordres.', { mood: 'doute' }],
        ['heita', 'La rivière a baissé de deux pieds depuis midi. J’ai cru à une bonne nouvelle. Puis j’ai regardé les canards.', { mood: 'peur', shot: 'close' }],
        ['shinobi.yamato', 'J’ai fait pousser trois pieux en amont. Le plus haut vient de casser.'],
        ['hero', 'Et les deux autres ?'],
        ['shinobi.yamato', 'Tu vois les deux bouts de bois qui passent sous le pont ? Voilà. Je vais étayer la rive côté école.', { mood: 'épuisé' }],
      ],
      pick: [
        { text: 'Respire, Heita.', to: 'respire' },
        { text: 'Tu as prévenu quelqu’un ?', to: 'prevenu' },
        { text: '[Regarder l’eau à côté de lui]', to: 'eau' },
      ],
    },
    respire: { say: [['heita', 'Je respire. Je respire depuis midi, j’en ai mal aux côtes.', { mood: 'épuisé' }]], to: 'fin' },
    prevenu: { say: [['heita', 'La tour. On m’a remercié. On m’a dit que l’eau basse, c’était l’occasion de nettoyer les piles.', { mood: 'colère' }]], to: 'fin' },
    eau: { say: [['heita', 'Tu vois la barque ? Elle est assise. Une barque, ça ne s’assoit pas.', { mood: 'peur' }]], to: 'fin' },
    fin: { say: [['heita', 'Va voir ce qui la retient, cette rivière. Moi, je reste ici. Il faut bien quelqu’un pour agiter les bras.', { mood: 'peur' }]] },
  } },
  'coeur.kuzuri.quatre': { who: 'kuzuri', start: 'a', nodes: {
    a: {
      say: [
        ['kuzuri', 'Merci de ta rapidité. L’eau est retenue en amont, c’est un simple réglage. La digue tient à quatre-vingt-seize pour cent.', { mood: 'calme' }],
        ['hero', 'Et les quatre qui restent ?'],
        ['kuzuri', 'Le quartier du bas. Cent douze foyers, la plupart en location.', { mood: 'calme' }],
      ],
      pick: [
        { text: 'Cent douze. Comme les colis.', to: 'colis' },
        { text: 'Vous habitez où, vous ?', to: 'maison' },
        { text: '[Poser ta main pleine de graisse sur sa feuille]', to: 'graisse' },
      ],
    },
    colis: { say: [['kuzuri', 'Tiens, c’est vrai. Je n’avais pas fait le rapprochement. Merci.', { mood: 'calme', shot: 'close' }]], to: 'suite' },
    maison: { say: [['kuzuri', 'En haut. J’ai choisi l’emplacement sur la carte, avant l’escalier et la vue. Je le conseille à tout le monde.', { mood: 'calme' }]], to: 'suite' },
    graisse: { say: [['kuzuri', 'Une chaîne sèche casse. Je l’ai graissée moi-même, avec mes propres mains. J’avais oublié que ça partait si mal.', { mood: 'doute' }]], to: 'suite' },
    suite: {
      say: [
        ['kuzuri', 'Si j’alerte, on se bouscule : trois blessés en moyenne. Si je me tais, sans doute aucun. Merci de ne pas déranger la moyenne.', { mood: 'calme', shot: 'close' }],
        ['hero', 'Sans doute.', { mood: 'colère' }],
        ['kuzuri', 'C’est un mot très solide, dans mon métier.', { mood: 'calme' }],
      ],
      pick: [
        { text: '[Taper sur toutes les marmites du pont]', to: 'marmites' },
        { text: '[Frapper aux portes, une par une]', to: 'portes' },
        { text: '[Planter sa règle au milieu de la rue basse]', to: 'regle' },
      ],
    },
    marmites: { say: [['kuzuri', 'Ce sera très bruyant. Je note l’heure, et je note ton nom. Merci de l’épeler.', { mood: 'calme' }]], do: { set: ['coeur.alerte', 'marmites'] } },
    portes: { say: [['kuzuri', 'Cent douze portes, une minute par porte. Tu finis dans deux heures. La rivière, dans une. Merci quand même.', { mood: 'calme' }]], do: { set: ['coeur.alerte', 'portes'] } },
    regle: { say: [['kuzuri', 'C’est la règle du bureau. Elle est étalonnée. Merci de la rincer avant de la rendre.', { mood: 'doute' }]], do: { set: ['coeur.alerte', 'regle'] } },
  } },
  'coeur.kaede.compte': { who: 'kaede', start: 'a', nodes: {
    a: {
      say: [
        ['kaede', 'Tout le quartier est sorti en trente secondes, avec n’importe quoi. Un monsieur a sauvé une porte. Gorobei porte le deuil de ses marmites.', { mood: 'ruse', if: si('coeur.alerte', 'marmites') }],
        ['kaede', 'Dix voisins ont frappé avec toi, puis trente. Ils sont sortis en chaussures. Une dame a fait son lit avant de partir.', { mood: 'joie', if: si('coeur.alerte', 'portes') }],
        ['kaede', 'Ils ont regardé l’eau grimper sur ta règle, un trait, deux traits. Au troisième, tout le monde avait compris et portait sa grand-mère.', { mood: 'joie', if: si('coeur.alerte', 'regle') }],
        ['kaede', 'Attends. Ne me parle pas. Trois cent deux, trois cent trois, trois cent quatre.', { mood: 'peur' }],
        ['hero', 'C’est tout le quartier.'],
        ['kaede', 'Il m’en faut trois cent cinq.', { mood: 'peur', shot: 'close' }],
        ['hero', 'Qui manque ?'],
        ['kaede', 'Mio. Elle est repartie rallumer la lampe de la cour.', { mood: 'peur', shot: 'close' }],
      ],
      pick: [
        { text: 'J’y vais.', to: 'vais' },
        { text: 'Depuis combien de temps ?', to: 'temps' },
        { text: '[Détacher la barque]', to: 'barque' },
      ],
    },
    vais: { say: [['kaede', 'Je n’ai rien demandé. Tu m’entends ? Je n’ai pas demandé ça. Prends la corde.', { mood: 'peine' }]], to: 'fin' },
    temps: { say: [['kaede', 'Dix minutes. J’ai recompté trois fois tous les autres avant d’oser te le dire.', { mood: 'peine' }]], to: 'fin' },
    barque: { say: [['kaede', 'La rame gauche est fendue, appuie à droite. Et revenez à deux. Je ne referai pas l’addition.', { mood: 'colère' }]], to: 'fin' },
    fin: { say: [['kaede', 'Je sais compter, {nom}. Je ne sais pas nager.', { mood: 'peine', shot: 'close' }]] },
  } },
  'coeur.takeru.corde': { who: 'takeru', start: [{ if: retour, to: 'r' }, 'a'], nodes: {
    a: {
      say: [
        ['takeru', 'Respire. Encore. Voilà. Ne lâche pas ma manche tout de suite, c’est moi qui tremble.', { mood: 'épuisé' }],
        ['hero', 'Tu as sauté.'],
        ['takeru', 'J’ai entendu ton canard. Mes jambes sont parties devant, je les ai suivies par politesse.', { mood: 'doute', if: si('coeur.canard', 'souffle') }],
        ['takeru', 'Il y avait un canard dans la tempête. Le même que le mien. J’ai sauté, et c’est seulement après que j’ai trouvé ça bizarre.', { mood: 'doute', if: si('coeur.canard', 'silence') }],
        ['hero', 'Tu ne sais même pas qui je suis.', { mood: 'peine' }],
        ['takeru', 'Je sais que tu nages mal. C’est un début.', { mood: 'ruse' }],
        ['takeru', 'Avant de me donner la corde, on m’a demandé qui prévenir. J’ai dit : la personne sur ma fiche. On m’a répondu qu’elle était déjà dans l’eau.', { mood: 'doute', if: si('coeur.case', 'nom') }],
        ['takeru', 'Ma case est toujours vide. J’ai pensé que si je me noyais, personne ne râlerait. Ça m’a mis en colère, j’ai nagé plus vite.', { mood: 'colère', if: si('coeur.case', 'vide') }],
        ['takeru', 'Sur ma fiche, il y a la rambarde. En sautant, je me suis dit : elle, elle ne sait pas nager non plus.', { mood: 'épuisé', if: si('coeur.case', 'rambarde') }],
        ['takeru', 'Ne fais pas cette tête. On dirait que tu vas me dire de cracher le morceau.', { mood: 'doute', if: si('coeur.fete', 'pousse') }],
        ['takeru', 'Tu te tais d’une drôle de façon. Comme quand on garde une chaise à quelqu’un.', { mood: 'doute', if: si('coeur.fete', 'silence') }],
        ['takeru', 'Et ne me demande pas de chanter. Personne ne me demande jamais de chanter. Je préfère prévenir.', { mood: 'doute', if: si('coeur.fete', 'rire') }],
        ['takeru', 'Tu tombais à droite. La droite, c’est moi. Je ne sais pas d’où je sors ça. Je voulais que ce soit moi qui rattrape.', { mood: 'doute', shot: 'close' }],
        ['hero', 'Redis la fin.', { mood: 'peur' }],
        ['takeru', 'Qui rattrape. Pourquoi, c’est important ?'],
      ],
      pick: [
        { text: 'J’attendais la suite depuis un moment.', to: 'suite' },
        { text: 'Non. J’ai de l’eau dans les yeux.', to: 'eau' },
        { text: '[Serrer sa manche]', to: 'manche' },
      ],
    },
    suite: { say: [['takeru', 'Alors excuse-moi. J’ai fait long.', { mood: 'peine', shot: 'close' }]], do: { set: ['coeur.suite', 'suite'] } },
    eau: { say: [['takeru', 'On sort d’une rivière. Sous la pluie. C’est la meilleure excuse que j’aie jamais entendue. Garde-la.', { mood: 'joie' }]], do: { set: ['coeur.suite', 'eau'] } },
    manche: { say: [['takeru', 'D’accord. On reste là. J’ai toute la nuit, et plus qu’une botte.', { mood: 'calme', shot: 'close' }]], do: { set: ['coeur.suite', 'manche'] } },
    r: {
      say: [
        ['takeru', 'Respire. Encore. Et lâche ma manche, {nom}, elle est déjà morte.', { mood: 'épuisé' }],
        ['hero', 'Tu as sauté.'],
        ['takeru', 'Tu tombais à droite. La droite, c’est moi. On s’était mis d’accord sur le chemin des beignets.', { mood: 'ruse' }],
        ['hero', 'Tu t’en souviens ?', { mood: 'doute' }],
        ['takeru', 'De tout. Des beignets, des anneaux, de l’oncle. Et d’un endroit où je m’arrête au milieu, comme un imbécile, la bouche ouverte.', { mood: 'peine' }],
        ['takeru', 'Je te dois une moitié de phrase. Je veux que ce soit moi qui rattrape. Garde-la, je ne la redis pas avant dix ans.', { mood: 'peine', shot: 'close' }],
        ['hero', 'Je la garde.', { mood: 'joie' }],
        ['takeru', 'Et tu nages comme une commode.', { mood: 'joie' }],
      ],
    },
  } },
  'coeur.mio.lampe': { who: 'mio', start: 'a', nodes: {
    a: {
      say: [
        ['mio', 'Elle ne s’est pas éteinte ! Je l’ai tenue au-dessus de ma tête. J’ai les bras morts et les pieds en poisson.', { mood: 'joie' }],
        ['hero', 'Tu as failli te noyer pour une lampe.', { mood: 'colère' }],
        ['mio', 'Ce n’est pas une lampe. C’est l’adresse.', { mood: 'calme', shot: 'close' }],
      ],
      pick: [
        { text: 'L’adresse de qui ?', to: 'qui' },
        { text: 'Ne refais jamais ça.', to: 'jamais' },
        { text: '[Remettre de l’huile dans la lampe]', to: 'huile' },
      ],
    },
    qui: { say: [['mio', 'De ceux qui rentrent tard. Il y en a toujours un. La preuve : toi.', { mood: 'ruse' }]], to: 'fin' },
    jamais: { say: [['mio', 'D’accord. C’est ce que tu réponds aussi, quand Kaede te le demande. Et après, tu repars.', { mood: 'ruse' }]], to: 'fin' },
    huile: { say: [['mio', 'Kaede cache la bonne sous le riz. Je n’ai rien dit. Mets-en jusqu’au trait, et souffle sur tes doigts.', { mood: 'joie' }]], to: 'fin' },
    fin: {
      say: [
        ['mio', 'Le monsieur qui a sauté, il criait « à droite, à droite ». Je lui ai demandé à qui il parlait. Il cherche encore.', { mood: 'doute', if: oubli }],
        ['mio', 'Takeru dit que tu nages comme une commode. Il l’a dit en t’essuyant les cheveux, alors je pense que c’est gentil.', { mood: 'ruse', if: retour }],
      ],
    },
  } },
  'coeur.kaede.bols': { who: 'kaede', start: 'a', nodes: {
    a: {
      say: [
        ['kaede', 'Trois cent cinq personnes. Trois cent neuf bols. J’ai recompté avec les doigts de Rinô.', { mood: 'doute' }],
        ['gorobei', 'Et quatre sont lavés ! Qui fait sa vaisselle pendant une catastrophe ? Ça m’a coupé la louche.', { mood: 'colère' }],
        ['shinobi.choji', 'Ils ont même laissé leur part de riz. J’ai essayé de les rattraper.'],
        ['hero', 'Tu les as vus ?'],
        ['shinobi.choji', 'Le dernier m’a tendu son bol. Il était chaud. J’ai baissé les yeux une seconde et j’avais plus que le bol.', { mood: 'peine' }],
        ['fumi', 'Je suis sortie. Toute seule. J’ai noté le nom de chaque personne mouillée. Il me reste quatre lignes que je ne sais pas remplir.', { mood: 'peur', if: si('coeur.fumi', 'crayon') }],
        ['fumi', 'J’ai traversé avec l’armoire du bas sur le dos. Enfin, un tiroir. Le registre est sec. Moi, moins.', { mood: 'épuisé', if: si('coeur.fumi', 'garde') }],
        ['fumi', 'J’avais ouvert un dossier « Loutre ». Il était vide. J’ai traversé en le tenant contre moi, comme s’il y avait quelqu’un dedans.', { mood: 'peine', if: si('coeur.fumi', 'dossier') }],
        ['kaede', 'Il y avait un mot sous la pile. « Merci. Trop salé, encore. »', { mood: 'doute', shot: 'close' }],
        ['hero', 'C’est Loutre. Ils étaient là. Ils ont mangé avec nous.', { mood: 'peur' }],
        ['rino', 'Quatre paires de bottes, qui repartent vers les bornes de l’est. En courant. On ne court pas vers la forêt un soir pareil, sauf si quelqu’un y attend.', { mood: 'doute' }],
      ],
      pick: [
        { text: 'On part tout de suite.', to: 'suite' },
        { text: 'Ils ont lavé leurs bols pour ne pas gêner.', to: 'gener' },
        { text: '[Remettre les quatre bols à table]', to: 'bols' },
      ],
    },
    suite: { say: [['rino', 'Tu tiens debout parce que personne ne t’a encore dit de tomber. Quand l’eau aura fini de faire l’importante, je te montre leurs traces.', { mood: 'ruse' }]], do: { set: ['coeur.bols', 'suite'] } },
    gener: { say: [['gorobei', 'Gêner ? Chez moi ? Quatre bols de plus, c’est quatre bols de plus ! Dites-leur que je suis vexé. Dites-leur que je les ressers.', { mood: 'colère' }]], do: { set: ['coeur.bols', 'gener'] } },
    bols: { say: [['kaede', 'Laisse-les là. Cette nuit, personne ne les range.', { mood: 'peine', shot: 'close' }]], do: { set: ['coeur.bols', 'bols'] } },
  } },

  // ——— Quatre serviettes ———
  'coeur.rino.bottes': { who: 'rino', start: 'a', nodes: {
    a: {
      say: [
        ['rino', 'Je lui ai redit ton nom ce matin. Vingt-deux fois en tout. Il commence à le trouver un peu long.', { mood: 'ruse', if: siOubli('coeur.rino', 'neuf') }],
        ['rino', 'J’ai retiré la cire. J’ai quand même dit ton nom au réveil, pour vérifier. N’en fais pas une histoire.', { mood: 'ruse', if: si('coeur.rino', 'cire') }],
        ['rino', 'Tu voulais le secouer. Il est sur le sentier, tu peux. Il a demandé une place à côté de toi, et il l’a demandée deux fois.', { mood: 'ruse', if: siOubli('coeur.rino', 'secouer') }],
        ['rino', 'Dix ans de pas dans la même boue. Loutre tourne autour du village, et s’arrête toujours juste à portée de voix.', { mood: 'peine' }],
        ['rino', 'Plus bas, il y a la vieille vanne. Des familles du bois sont coincées derrière, l’eau monte de leur côté. On leur a fermé la porte au nez.', { mood: 'colère' }],
        ['hero', 'Il faudra une file, et quelqu’un devant.'],
        ['rino', 'Kaede dit que c’est toi. Elle l’a dit avec le menton. Je n’avais jamais vu ce menton-là.', { mood: 'joie' }],
      ],
      pick: [
        { text: 'Je ne sais pas mener des gens.', to: 'mener' },
        { text: 'Passe devant, moi je compterai.', to: 'compter' },
        { text: '[Vérifier encore la boucle de ta sacoche]', to: 'boucle' },
      ],
    },
    mener: { say: [['rino', 'Moi non plus, je ne sais pas recoudre. Je pique une fois, et à la fin, il y a une couture.', { mood: 'joie' }]] },
    compter: { say: [['rino', 'Non. Devant, c’est toi. Moi, je ramasse derrière. Je ramasse très bien, alors ne te retourne pas.', { mood: 'calme' }]] },
    boucle: { say: [['rino', 'Elle est fermée. Elle l’était déjà les trois autres fois. Allez, avance.', { mood: 'ruse' }]] },
  } },
  'coeur.takeru.volontaire': { who: 'takeru', start: [{ if: retour, to: 'r' }, 'a'], nodes: {
    a: {
      say: [
        ['takeru', 'Volontaire. Dans « motif », j’ai mis « à droite ». On ne m’a pas posé de question.', { mood: 'ruse' }],
        ['hero', 'C’est moi qui mène. Ça te va ?'],
        ['takeru', 'Tu as une tête à ramener les gens. En retard, mais tous.', { mood: 'calme' }],
        ['takeru', 'Le soir du banc, tu voulais que je t’insulte. J’ai trouvé. Tu marches comme une armoire qu’on descend. Ça va, c’était bien ?', { mood: 'joie', if: si('coeur.banc', 'insulte') }],
        ['hero', 'C’était parfait.', { mood: 'peine', shot: 'close', if: si('coeur.banc', 'insulte') }],
        ['takeru', 'Le nœud de ma manche. Celui que tu as fait. Il a tenu une bataille et une rivière. Je ne sais pas faire ce nœud-là.', { mood: 'doute', if: si('coeur.banc', 'manche') }],
        ['takeru', 'Un soir, tu m’as dit bonne nuit. J’ai dormi comme une bûche. C’est la seule fois du mois.', { mood: 'doute', if: si('coeur.banc', 'nuit') }],
        ['takeru', 'Je marche à ta droite. Enfin, si c’est libre.', { mood: 'peur' }],
      ],
      pick: [
        { text: 'C’est libre.', to: 'libre' },
        { text: 'Tu es en retard. Je te la gardais.', to: 'gardais' },
        { text: '[Faire un pas à gauche]', to: 'pas' },
      ],
    },
    libre: { say: [['takeru', 'Je prends. Personne n’en voulait ? Elle est très bien, cette place.', { mood: 'joie' }]] },
    gardais: { say: [['takeru', 'Tu me la gardais ? Depuis quand ?', { mood: 'doute' }], ['hero', 'Depuis des beignets.', { mood: 'peine', shot: 'close' }]] },
    pas: { say: [['takeru', 'Tu fais ça comme on se pousse à table pour quelqu’un.', { mood: 'doute', shot: 'close' }]] },
    r: {
      say: [
        ['takeru', 'Volontaire. Dans « motif », j’ai mis « à droite ». Kaede a tamponné deux fois.', { mood: 'joie' }],
        ['hero', 'C’est moi qui mène. Ça te va ?'],
        ['takeru', 'Pas du tout. J’ai vingt ans d’expérience dans le fait d’être devant.', { mood: 'colère' }],
        ['hero', 'Tu n’as pas vingt ans.'],
        ['takeru', 'J’ai commencé avant. Allez, passe. Si tu te trompes de chemin, je te suivrai en faisant des commentaires.', { mood: 'joie' }],
      ],
    },
  } },
  'coeur.asagi.rencontre': { who: 'coeur.asagi', start: 'a', nodes: {
    a: {
      say: [
        ['coeur.asagi', 'Tiens, du monde. Regarde-moi ces oreilles. Celles du bûcheron étaient plus droites.', { mood: 'calme' }],
        ['coeur.benkichi', 'Et ça respire par la bouche. Ça va marcher sur mon savon, tu vas voir.', { mood: 'joie' }],
        ['hero', 'Je ne marche pas sur votre savon.'],
        ['coeur.asagi', 'Benkichi. On nous répond.', { mood: 'peur', shot: 'close' }],
        ['coeur.benkichi', 'Mais non. Ça parle au savon.', { mood: 'peur' }],
        ['hero', 'Équipe Loutre. Quatre personnes. Vous devez cinq cent vingt semaines d’amende aux bains.'],
        ['coeur.benkichi', 'Elle compte encore ?', { mood: 'peine', shot: 'close' }],
        ['coeur.asagi', 'La première année, on a crié. Ensuite, on a pris l’habitude de commenter. Excuse-nous pour les oreilles.', { mood: 'peine' }],
        ['coeur.benkichi', 'La petite aux bandages nous a suivis à la trace, hier. J’ai essuyé derrière nous. On ne salit pas une forêt.', { mood: 'ruse', if: si('coeur.bols', 'suite') }],
        ['hero', 'Le cuisinier est vexé, pour les bols. Il veut vous resservir.', { if: si('coeur.bols', 'gener') }],
        ['coeur.benkichi', 'Moins salé, alors. Non. Ne lui dis pas. Pareil.', { mood: 'peine', if: si('coeur.bols', 'gener') }],
        ['coeur.asagi', 'On est repassés, tard. Nos quatre bols étaient encore à table. On n’a pas osé s’asseoir. On les a regardés un moment.', { mood: 'peine', if: si('coeur.bols', 'bols') }],
        ['coeur.asagi', 'On devait écrire que la vallée était vide. On a compté onze maisons, alors on a écrit onze. L’homme du bureau a dit merci.', { mood: 'colère' }],
        ['hero', 'J’ai vu les onze seuils. Sous la vase.', { mood: 'peine' }],
        ['coeur.asagi', 'Trois jours après, à la porte, on ne nous connaissait plus.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: 'Vous rentrerez par la grande porte, en plein jour.', to: 'jour' },
        { text: 'Je ferai prévenir les bains avant.', to: 'avant' },
        { text: 'Vous êtes sûrs de vouloir rentrer ?', to: 'surs' },
      ],
    },
    jour: { say: [['coeur.asagi', 'Devant tout le monde. D’accord. Benkichi, tu mettras une chemise.', { mood: 'joie' }]], to: 'fin', do: { set: ['coeur.loutre-retour', 'jour'] } },
    avant: { say: [['coeur.benkichi', 'Fais dire à Tomoyo que j’ai perdu le jeton. Non. Fais-lui dire que l’eau doit être chaude. Non plus. Dis que j’ai une chemise.', { mood: 'peur' }]], to: 'fin', do: { set: ['coeur.loutre-retour', 'avant'] } },
    surs: { say: [['coeur.asagi', 'Non. On en a trop envie pour être sûrs. Si on se fige devant une porte, ne pousse pas. On mettra le temps.', { mood: 'peur' }]], to: 'fin', do: { set: ['coeur.loutre-retour', 'surs'] } },
    fin: { say: [['coeur.asagi', 'Kinue et Matazo sont derrière la vanne, avec les familles. Elle sale, il compte. Suis-moi, j’ai fait ce chemin trois mille fois.', { mood: 'calme' }]] },
  } },
  'coeur.ushimatsu.intro': { who: 'coeur.ushimatsu', start: 'a', nodes: {
    a: {
      say: [
        ['coeur.ushimatsu', 'Ma feuille dit : derrière la vanne, personne. J’ouvre pour des gens. Je n’ouvre pas pour personne.'],
        ['hero', 'Vous les entendez crier.'],
        ['coeur.ushimatsu', 'J’entends. Ce n’est pas sur la feuille. J’ai une femme, un supérieur et un gourdin, et vous n’avez devant vous que le gourdin.', { mood: 'épuisé' }],
      ],
    },
  } },
  'coeur.ushimatsu.fin': { who: 'coeur.ushimatsu', start: 'a', nodes: {
    a: {
      say: [
        ['coeur.ushimatsu', 'Attendez. Il y a une petite, là-bas, sur le toit. Elle me fait coucou.', { mood: 'peur' }],
        ['coeur.ushimatsu', 'Personne, ça ne fait pas coucou.', { mood: 'peine', shot: 'close' }],
        ['coeur.ushimatsu', 'La roue tourne à gauche, elle force un peu. Et déchirez-moi cette feuille, j’ai les mains prises.'],
      ],
    },
  } },
  'coeur.ushimatsu.rate': { who: 'coeur.ushimatsu', start: 'a', nodes: {
    a: { say: [['coeur.ushimatsu', 'Restez par terre, on y est bien. Non ? Bon. Moi, je suis là jusqu’à la relève.', { mood: 'épuisé' }]] },
  } },
  'coeur.takeru.droite': { who: 'takeru', start: [{ if: retour, to: 'r' }, 'a'], nodes: {
    a: {
      say: [
        ['takeru', 'Trente-huit au départ, trente-huit ici. J’ai compté à voix haute, un bébé a répondu.', { mood: 'épuisé' }],
        ['hero', 'Tu saignes.', { mood: 'peur' }],
        ['takeru', 'C’est de la terre rouge.'],
        ['hero', 'Takeru.', { mood: 'colère' }],
        ['takeru', 'Un rocher venait vers toi. J’étais à droite.', { mood: 'calme' }],
        ['takeru', 'Protéger les gens, c’est mon travail, je le fais depuis toujours. Toi, ça ne ressemble pas à du travail. C’est curieux.', { mood: 'doute', shot: 'close' }],
        ['takeru', 'Tiens, ton sac. Je le porte depuis la vanne. J’ai l’impression d’avoir enfin réglé quelque chose.', { mood: 'joie', if: si('coeur.pari', 'sac') }],
        ['takeru', 'Et tu as crié mon nom, dans l’éboulement. Trente-huit personnes ont tourné la tête. J’ai compté ça aussi.', { mood: 'peine', if: si('coeur.pari', 'verite') }],
        ['takeru', 'Tu as le droit de t’en aller, tu sais. Je n’ai besoin de rien. Tu restes quand même ? Pour rien ?', { mood: 'doute', if: si('coeur.pari', 'rien') }],
        ['takeru', 'La ligne avec la tache, dans mon carnet. J’ai écrit ton nom dessus. Ce n’est peut-être pas ça. Mais ça rentre pile.', { mood: 'peine', shot: 'close', if: { flag: 'coeur.tache' } }],
      ],
      pick: [
        { text: '[Lui bander l’épaule, mal]', to: 'bander' },
        { text: 'La prochaine fois, laisse passer le rocher.', to: 'rocher' },
        { text: 'Tu m’avais prévenu.', to: 'prevenu' },
      ],
    },
    bander: { say: [['takeru', 'C’est très laid, ce que tu fais. Ne change rien.', { mood: 'joie' }]], to: 'fin' },
    rocher: { say: [['takeru', 'Non. Demande-moi autre chose. Je suis serviable, mais pas là-dessus.', { mood: 'colère' }]], to: 'fin' },
    prevenu: { say: [['takeru', 'Moi ? Quand ça ?', { mood: 'doute' }], ['hero', 'Entre deux lanternes.', { mood: 'peine', shot: 'close' }]], to: 'fin' },
    fin: {
      say: [
        ['takeru', 'L’autre nuit, tu m’as dit que tu attendais la suite. J’ai cherché. Je n’ai que ça, comme suite. Une épaule.', { mood: 'peine', if: si('coeur.suite', 'suite') }],
        ['takeru', 'Il ne pleut plus. Il va falloir trouver autre chose, pour tes yeux.', { mood: 'ruse', if: si('coeur.suite', 'eau') }],
        ['takeru', 'Tu peux reprendre la manche, si tu veux. Celle de gauche marche encore.', { mood: 'calme', if: si('coeur.suite', 'manche') }],
      ],
    },
    r: {
      say: [
        ['takeru', 'Trente-huit au départ, trente-huit ici. Et un protecteur avec un caillou dans l’épaule.', { mood: 'épuisé' }],
        ['hero', 'Tu étais à droite.', { mood: 'peine' }],
        ['takeru', 'Je suis toujours à droite. Ce sont les rochers qui changent.', { mood: 'joie' }],
        ['takeru', 'Ne dis rien, {nom}. Tu aurais fait pareil. En moins beau.', { mood: 'ruse', shot: 'close' }],
        ['hero', 'Montre-moi cette épaule.'],
        ['takeru', 'Attends, je fais d’abord semblant que ça ne pique pas. Voilà. C’est fait. Ça pique.', { mood: 'épuisé' }],
      ],
    },
  } },
  'coeur.genjiro.polir': { who: 'genjiro', start: 'a', nodes: {
    a: {
      say: [
        ['genjiro', 'Entrez doucement. Je veux voir chaque tête.', { mood: 'calme' }],
        ['coeur.asagi', 'Genjirô. Les trous de vers, sous la poutre. C’est nous.', { mood: 'peur', shot: 'close' }],
        ['genjiro', 'L’un de vous chantait faux.', { mood: 'doute' }],
        ['coeur.asagi', 'Benkichi. Il n’a pas progressé.', { mood: 'peine' }],
        ['genjiro', 'La première. La deuxième. La troisième. La quatrième a un nœud, il faut appuyer. Excusez l’odeur, c’est le vinaigre.', { mood: 'peine', shot: 'close' }],
        ['genjiro', 'Et voici une cuillère. Elle a attendu au sec. Elle sourit de travers, votre loutre.', { mood: 'joie', if: si('coeur.poutre', 'cuillere') }],
        ['genjiro', 'Tu avais dit que tu les ramènerais. J’ai laissé la pierre à polir dans l’eau toute la nuit, pour qu’elle soit prête.', { mood: 'joie', if: si('coeur.poutre', 'parole') }],
        ['genjiro', 'Tu m’as fait honte, avec ce vinaigre. J’ai rincé la poutre à l’eau claire, sur une échelle, à mon âge. Genou compris.', { mood: 'joie', if: si('coeur.poutre', 'vinaigre') }],
        ['coeur.asagi', 'Vous avez grossi, Genjirô.', { mood: 'peine' }],
        ['genjiro', 'C’est la pomme du soir. Je la mangeais là, dessous. Je ne sais pas pourquoi là.', { mood: 'doute' }],
        ['coeur.asagi', 'Moi, je sais.', { mood: 'joie', shot: 'close' }],
      ],
      pick: [
        { text: 'Qu’il chante, pour être sûrs.', to: 'chante' },
        { text: '[Tenir l’échelle de Genjirô]', to: 'echelle' },
        { text: 'Et ceux qui n’ont pas d’entaille ?', to: 'autres' },
      ],
      do: { set: 'coeur.loutre-rentree' },
    },
    chante: { say: [['genjiro', 'C’est lui. C’est bien lui. Arrêtez-le.', { mood: 'joie' }]] },
    echelle: { say: [['genjiro', 'Plus à gauche. Voilà. Si je pleure sur la poutre, tu diras que c’est pour la faire briller.', { mood: 'peine', shot: 'close' }]] },
    autres: { say: [['genjiro', 'Les trente-quatre du bois ? Je les grave à l’arrivée. Ça use le couteau dans l’autre sens, il en avait besoin.', { mood: 'joie' }]] },
  } },
  'coeur.tomoyo.nom': { who: 'coeur.tomoyo', start: 'a', nodes: {
    a: {
      say: [
        ['coeur.tomoyo', 'On m’a fait dire de chauffer l’eau, sans me dire pour qui. Je me suis coiffée. Pour qui non plus, je n’en sais rien.', { mood: 'doute', if: si('coeur.loutre-retour', 'avant') }],
        ['coeur.tomoyo', 'Toute la rue parle de quatre revenants en chemise. S’ils veulent un bain, c’est un jeton chacun, comme tout le monde.', { mood: 'colère', if: si('coeur.loutre-retour', 'jour') }],
        ['coeur.tomoyo', 'Il y a un monsieur devant ma porte depuis une heure. Il lève la main, il la baisse. Qu’il entre ou qu’il parte, il fait un courant d’air.', { mood: 'colère', if: si('coeur.loutre-retour', 'surs') }],
        ['coeur.benkichi', 'Bonjour. Je viens pour une amende.', { mood: 'peur' }],
        ['coeur.tomoyo', 'Vous, vous avez froid au cou.', { mood: 'doute' }],
        ['coeur.tomoyo', 'Je ne vous connais pas. Pourquoi est-ce que je suis déjà fâchée ?', { mood: 'peur', shot: 'close' }],
      ],
      pick: [
        { text: '[Dire son nom à sa place]', to: 'toi' },
        { text: '[Pousser Benkichi du coude]', to: 'lui' },
        { text: '[Montrer la serviette près du poêle]', to: 'serviette' },
      ],
    },
    toi: { say: [['hero', 'Il s’appelle Benkichi.', { shot: 'close' }]], to: 'fin', do: { set: ['coeur.loutre-nom', 'toi'] } },
    lui: { say: [['coeur.benkichi', 'Benkichi. Avec un B, comme sur le bon pour une chanson.', { mood: 'peur', shot: 'close' }]], to: 'fin', do: { set: ['coeur.loutre-nom', 'lui'] } },
    serviette: {
      say: [
        ['coeur.benkichi', 'Elle est tiède.', { mood: 'peine', shot: 'close' }],
        ['coeur.tomoyo', 'Évidemment qu’elle est tiède. Vous attrapez mal dès qu’il y a du vent. Vous… Comment est-ce que je sais ça ?', { mood: 'peur' }],
        ['coeur.benkichi', 'Parce que je suis Benkichi. Et que je n’écoute jamais.', { mood: 'peur' }],
      ],
      to: 'fin', do: { set: ['coeur.loutre-nom', 'serviette'] },
    },
    fin: {
      say: [
        ['coeur.tomoyo', 'Cinq cent vingt semaines, Benkichi ! Cinq cent vingt soirs… Non. Bien plus. Espèce de grand idiot. Je l’ai chauffée tous les soirs.', { mood: 'peine', shot: 'close' }],
        ['coeur.benkichi', 'Je peux payer en chansons ?', { mood: 'peine' }],
        ['coeur.tomoyo', 'Surtout pas.', { mood: 'joie' }],
      ],
      to: 'essai',
    },
    essai: {
      if: oubli, else: 'r',
      say: [
        ['takeru', 'Un prénom, et hop, une moustache entière qui revient. Moi aussi, je veux.', { mood: 'joie' }],
        ['takeru', 'Dis-moi le tien.', { mood: 'peur' }],
        ['hero', '{nom}.'],
        ['takeru', 'Encore.', { mood: 'doute' }],
        ['hero', '{nom}.', { mood: 'peine', shot: 'close' }],
        ['takeru', 'Non. Je le retiens très bien, remarque. C’est juste qu’il n’y a rien derrière. Je suis désolé.', { mood: 'peine', shot: 'close' }],
        ['coeur.asagi', 'Les nôtres aussi sonnaient creux. Et puis une nuit, une cloche s’est tue quelque part, et le bûcheron m’a dit bonsoir. La sienne n’a pas fini.', { mood: 'calme' }],
      ],
      pick: [
        { text: 'Je te le redirai demain.', to: 'demain' },
        { text: 'Ce n’est pas grave.', to: 'grave' },
        { text: '[Dire ton nom une troisième fois]', to: 'trois' },
      ],
    },
    demain: { say: [['takeru', 'Et après-demain. Les jours où je suis de mauvaise humeur, insiste.', { mood: 'joie' }]], do: { set: ['coeur.promesse', 'demain'] } },
    grave: { say: [['takeru', 'Si. Tu l’as dit en regardant tes chaussures. Redis-le-moi demain, d’accord ?', { mood: 'peine' }]], do: { set: ['coeur.promesse', 'mensonge'] } },
    trois: { say: [['takeru', 'Tu es une vraie tête de mule. Ça, je le sens très bien. Ça ne doit pas être rangé avec le nom.', { mood: 'joie' }]], do: { set: ['coeur.promesse', 'mule'] } },
    r: {
      say: [
        ['takeru', 'Dix secondes. Elle a mis dix secondes. Et moi, combien de temps tu m’as couru après ?', { mood: 'doute' }],
        ['hero', 'Tu es plus lent.', { mood: 'ruse' }],
        ['takeru', 'Plus profond. On dit plus profond.', { mood: 'joie' }],
      ],
    },
  } },
  // Jouée à la fin de coeur.trois (examens.js), qui donne { rank: 3 }.
  'coeur.kaede.troisieme': { who: 'kaede', start: 'a', nodes: {
    a: {
      say: [
        ['kaede', 'Huit sur huit. Isao me l’a dit par la fenêtre. Il a compté sur ses doigts, et puis sur les miens.', { mood: 'joie' }],
        ['kaede', 'Takeru raconte à tout le monde que tu as crié « Ta main ! » en pleine rivière. Il la montre aux clients. Ils sont obligés de la trouver bien.', { mood: 'joie', if: si('jonin.lui', 'couvrir') }],
        ['kaede', 'Takeru est fâché. Tu l’as renvoyé vers les petits, en pleine rivière. Il me l’a expliqué pendant une heure, en leur beurrant des tartines.', { mood: 'joie', if: si('jonin.lui', 'rappeler') }],
        ['kaede', 'Ta sacoche. Et tiens-toi tranquille.'],
        ['kaede', 'Ce matin, j’ai dit ton nom avant d’ouvrir les yeux. Je n’ai pas eu besoin du bocal de sel.', { mood: 'peine', if: si('coeur.kaede', 'bocal') }],
        ['kaede', 'Takeru est repassé s’asseoir. Il a essuyé ton tabouret. C’est l’objet le plus propre de ce relais.', { mood: 'peine', if: siOubli('coeur.kaede', 'tabouret') }],
        ['kaede', 'Takeru garde encore ton tabouret. Il dit qu’il le chauffe.', { mood: 'joie', if: { all: [retour, si('coeur.kaede', 'tabouret')] } }],
        ['kaede', 'Takeru a reposé son canard sur le comptoir. Cette fois, il l’a laissé. Il a dit que l’autre passerait.', { mood: 'peine', if: si('coeur.kaede', 'canard') }],
      ],
      to: 'ligne',
    },
    ligne: {
      say: [
        ['kaede', 'Une troisième ligne. Avec celle-là, tu ne demandes plus la route. Tu la donnes.', { mood: 'calme', shot: 'close' }],
        ['yorie', 'Et tu as une chaise au conseil. Apporte un coussin. Elles sont encore plus dures que nous.', { mood: 'ruse' }],
      ],
      to: 'merci',
    },
    merci: {
      say: [
        ['hero', 'L’homme qui a fait rayer Loutre leur a dit merci. La relieuse aussi avait un client poli. Deux fois merci, avant et après.', { mood: 'doute' }],
        ['kaede', 'Je me suis piquée.', { mood: 'peur', shot: 'close' }],
        ['kaede', 'Au conseil, assieds-toi en face de lui. Jamais à côté.', { mood: 'calme' }],
      ],
      pick: [
        { text: 'Et si j’ai peur ?', to: 'peur' },
        { text: 'À côté, je verrais ses mains.', to: 'mains' },
        { text: '[Couper le fil avec tes dents]', to: 'fil' },
      ],
    },
    peur: { say: [['kaede', 'Tu auras peur en face. Ça se voit moins, avec un coussin.', { mood: 'ruse' }]], to: 'poires' },
    mains: { say: [['kaede', 'Ses mains sont propres, je les ai vues toute ma vie. Regarde ses yeux. Eux, ils ne remercient pas.', { mood: 'doute' }]], to: 'poires' },
    fil: { say: [['kaede', 'Merci. Non. Pas merci. Il va falloir trouver un autre mot, dans cette maison.', { mood: 'doute' }]], to: 'poires' },
    poires: {
      say: [
        ['kaede', 'Ton Asagi m’a rapporté une phrase de mon grand-père. Dix ans de retard. « Elle compte tout, même les poires. »', { mood: 'peine' }],
        ['hero', 'C’était vrai ?'],
        ['kaede', 'Il y en avait vingt-six.', { mood: 'joie', shot: 'close' }],
      ],
      to: 'tournee',
    },
    // Le conseil attend que les cinq villes aient fini : Kaede dit ce qui reste.
    tournee: {
      if: { not: villesFinies },
      say: [
        ['yorie', 'Ta chaise ne se sauvera pas, elle boite. On ne décide pas pour cinq villes avec quelqu’un qu’on attend encore dans l’une d’elles.', { mood: 'ruse' }],
        ['kaede', 'J’ai du courrier pour toi. Assieds-toi, je lis.'],
        ...tournee,
        ['kaede', 'Finis chez eux. Après, tu t’assiéras chez nous.', { shot: 'close' }],
      ],
    },
  } },

  // ——— Hors quête ———
  // À brancher dans takeru.chat (feuille/depart.js) sous { all: [{ flag: 'coeur.oubli' }, { not: 'liens.takeru.retour' }] }.
  'coeur.takeru.poli': {
    who: 'takeru',
    start: [{ if: { done: 'coeur.convoi' }, to: 'c' }, { if: { done: 'coeur.crue' }, to: 'b' }, { if: { flag: 'guerre.rives' }, to: 'rives' }, 'a'],
    nodes: {
      a: { say: [['takeru', 'Bonjour. On se croise souvent, non ? C’est petit, ici. Je retiens la rambarde, si vous voulez vous appuyer.', { mood: 'calme' }]] },
      rives: { say: [['takeru', 'Salut. Tu prends la gauche, je prends la droite, et la rambarde s’occupe du milieu.', { mood: 'joie' }]] },
      b: { say: [['takeru', 'Tu as séché ? Moi, il me reste une botte. L’autre est à la mer, elle écrit.', { mood: 'joie' }]] },
      c: {
        say: [
          ['takeru', '{nom}. Tu vois, je l’ai gardé toute la nuit. Toujours rien derrière.', { mood: 'peine' }],
          ['takeru', 'À demain, alors ?', { mood: 'doute', if: si('coeur.promesse', 'demain') }],
          ['takeru', 'Et tu vas encore me dire que ce n’est pas grave.', { mood: 'ruse', if: si('coeur.promesse', 'mensonge') }],
          ['takeru', 'Par contre, « tête de mule », ça résonne.', { mood: 'joie', if: si('coeur.promesse', 'mule') }],
          ['hero', '{nom}. Ça ne me dérange pas de répéter.'],
        ],
      },
    },
  },
  'coeur.tomoyo.regle': { who: 'coeur.tomoyo', start: 'a', nodes: {
    a: { say: [['coeur.tomoyo', 'On ne court pas, on ne plonge pas, on ne chante pas. Cette dernière règle, je l’ai ajoutée sans savoir contre qui.', { mood: 'doute' }]] },
  } },
  'coeur.tomoyo.apres': { who: 'coeur.tomoyo', start: 'a', nodes: {
    a: {
      say: [
        ['coeur.tomoyo', 'Vous avez dit son nom avant lui. Il me l’a reproché hier. Il voulait le faire en musique. Vous m’avez sauvée.', { mood: 'joie', if: si('coeur.loutre-nom', 'toi') }],
        ['coeur.tomoyo', 'Il a dit son nom lui-même, sans trembler. Après, il s’est assis dans le bassin tout habillé. J’ai compté un bain et une lessive.', { mood: 'joie', if: si('coeur.loutre-nom', 'lui') }],
        ['coeur.tomoyo', 'Il a emporté la serviette. La quatrième. Je la note comme volée, et je lui en prépare une autre.', { mood: 'joie', if: si('coeur.loutre-nom', 'serviette') }],
        ['coeur.tomoyo', 'Vous vouliez payer pour eux. Gardez votre monnaie. Il en a pour dix ans, et je compte bien les voir.', { mood: 'ruse', if: si('coeur.tomoyo', 'payer') }],
        ['coeur.tomoyo', 'Je sais contre qui je suis fâchée, maintenant. C’est beaucoup plus commode.', { mood: 'joie', if: si('coeur.tomoyo', 'qui') }],
        ['coeur.tomoyo', 'J’ai lavé deux murs. Les traits appuyés, c’étaient ses anniversaires. Je garde le troisième.', { mood: 'peine', if: si('coeur.tomoyo', 'mur') }],
      ],
    },
  } },
  'coeur.benkichi.bassin': { who: 'coeur.benkichi', start: 'a', nodes: {
    a: { say: [['coeur.benkichi', 'Je rembourse. Une semaine d’amende par bassin récuré. Il m’en reste cinq cent dix-sept. Je n’ai jamais été aussi content d’avoir une dette.', { mood: 'joie' }]] },
  } },
  'coeur.asagi.galerie': { who: 'coeur.asagi', start: 'a', nodes: {
    a: { say: [['coeur.asagi', 'J’ai dit à une dame que son chapeau ressemblait à un nid. Elle m’a entendue. Il va falloir que je réapprenne à me taire.', { mood: 'ruse' }]] },
  } },
  'coeur.route.canard': { who: 'rino', road: true, if: { all: [{ done: 'coeur.oubli' }, oubli] }, start: 'a', nodes: {
    a: {
      say: [
        ['rino', 'Tu souffles dans ce canard depuis que la lune est levée. Les bêtes ont demandé à dormir plus loin.', { mood: 'ruse' }],
        ['hero', 'Il a dit qu’il arriverait. En se bouchant les oreilles.'],
        ['rino', 'Il est à plusieurs jours de marche.'],
        ['hero', 'Je sais.', { mood: 'peine' }],
        ['rino', 'Donne. Je souffle, tu dors. On se relaie.', { mood: 'peine', shot: 'close' }],
      ],
    },
  } },
}

export const quests = {
  'coeur.oubli': {
    kind: 'main', rank: 'C', title: 'La fin de la phrase', auto: true, if: { all: [{ done: 'coeur.maitre' }, { bells: 3 }] },
    steps: [
      { kind: 'wait', hour: 1, at: village(-1.5, 46, 'Entrée du pont', { r: 5 }), goal: 'Takeru t’a donné rendez-vous au pont, à la tombée du jour.' },
      { kind: 'talk', who: 'takeru', talk: 'coeur.takeru.fete', goal: 'Takeru t’attend à la rambarde, et il a l’air content de lui.' },
      {
        kind: 'walk', who: 'takeru', to: quartier('bazaar', -6, 0, 'Entrée de la fête', { r: 6 }), goal: 'Va à la fête aux lanternes avec Takeru.',
        lines: [
          ['takeru', 'Tu marches toujours en laissant une place à ta gauche. J’ai mis des mois à le voir.'],
          ['hero', 'C’est celle de Nao.'],
          ['takeru', 'Je sais. Enfin, non, je ne sais pas. Je te crois. C’est plus fatigant.', { mood: 'doute' }],
          ['takeru', 'Bon. Alors je prends la droite. La droite, c’est libre ?'],
          ['hero', 'C’est libre.'],
          ['takeru', 'Ne le répète à personne. J’ai une réputation de rambarde.', { mood: 'joie' }],
          ['takeru', 'Deux beignets. Non, garde ta monnaie. J’ai dit que je ne prêtais pas. Je n’ai jamais dit que je ne donnais pas.', { mood: 'ruse' }],
        ],
      },
      { kind: 'trial', game: 'tournoi', at: quartier('bazaar', -6, 12, 'Stands aux lanternes', { r: 5 }), goal: 'Bats Takeru à la fête. Il a prévenu qu’il tricherait.', with: { rival: 'takeru', stands: ['anneaux', 'lanternes', 'bras'] } },
      { kind: 'talk', who: 'takeru', talk: 'coeur.takeru.phrase', at: quartier('bazaar', 0, 14, 'Table des lots'), goal: 'Takeru a gagné quelque chose de ridicule. Va voir.' },
      {
        kind: 'find', leave: true, goal: 'Regarde les gens autour de toi. Quelque chose vient de passer.',
        spots: [
          { at: quartier('bazaar', -5, 28, 'Banc de la fête'), name: 'Un couple sous un parapluie', note: 'Trente ans de mariage, d’après les anneaux. Ils viennent de se présenter. Elle le trouve bien élevé.' },
          { at: quartier('bazaar', 2, 34, 'Étal aux radis'), name: 'Seau d’eau', note: 'Des ronds partent du milieu et reviennent. Personne n’y a touché. Autour, tout le monde cherche un mot.' },
          { at: quartier('bazaar', -3, 41, 'Sortie de la fête'), name: 'Panier abandonné', note: 'Des œufs, une liste : « ne pas oublier ton frère ». La dame au panier demande à un petit garçon s’il attend quelqu’un.' },
        ],
      },
      { kind: 'talk', who: 'rino', talk: 'coeur.rino.goutte', at: quartier('hospital', -4, 8, 'Salle d’attente'), goal: 'Sakura et Ino ont examiné Takeru. Demande à Rinô si elle te reconnaît.' },
      { kind: 'talk', who: 'takeru', talk: 'coeur.takeru.case', at: quartier('hospital', -6, 25, 'Banc de la galerie'), goal: 'Takeru remplit une fiche, sur le banc de la galerie.' },
      { kind: 'wait', hour: 2, at: village(0, 90, 'Seuil du relais', { r: 5 }), goal: 'Rentre au relais. Prends ton temps.' },
      { kind: 'talk', who: 'kaede', talk: 'coeur.kaede.nom', goal: 'Pousse la porte du relais.' },
    ],
    reward: [{ xp: 170 }, { money: 40 }],
  },
  'coeur.equipes': {
    kind: 'main', rank: 'B', title: 'Effectif : zéro', auto: true, if: { done: 'coeur.rives' },
    steps: [
      { kind: 'talk', who: 'fumi', talk: 'coeur.fumi.armoire', goal: 'Fumi a chuchoté quelque chose d’urgent. Va à la salle des registres.' },
      {
        kind: 'find', goal: 'Lis les missions que personne n’a faites.',
        spots: [
          { at: quartier('school', 5, 9, 'Rayon des chantiers'), name: 'Dossier du pont de cordes', note: 'Pont réparé avant la neige. Effectif : zéro. Repas servis : quatre. Dans la marge : « trop salé, encore ».' },
          { at: quartier('school', 7, -9, 'Rayon des escortes'), name: 'Dossier de la nourrice', note: 'Une nourrice et sept enfants, trente lieues sous la pluie. Elle remercie quatre prénoms. Il reste quatre coups de grattoir.' },
          { at: quartier('school', 3, -15, 'Rayon des relevés'), name: 'Dossier de la vallée', note: 'Mesurer une vallée, en amont, pour le bureau des écluses. Date de départ, météo, tampon. La case du retour est vide.' },
        ],
      },
      { kind: 'trial', game: 'sanctuaire', at: quartier('school', 5, 13, 'Trappe de la cave', { r: 5 }), goal: 'Descends dans la cave aux registres. Fumi l’a rangée elle-même : méfie-toi.', with: { rooms: ['poids', 'lumiere', 'echo'] } },
      { kind: 'fight', foe: 'coeur.relieuse', at: quartier('school', 4.3, 29.5, 'Table de la relieuse', { r: 5 }), goal: 'Quelqu’un découd le registre à l’ombre de l’école. Reprends-le.' },
      { kind: 'talk', who: 'fumi', talk: 'coeur.fumi.loutre', goal: 'Rapporte le registre à Fumi.' },
      { kind: 'talk', who: 'coeur.tomoyo', talk: 'coeur.tomoyo.amende', goal: 'Demande à la gardienne des bains qui lui doit quatre jetons.' },
      {
        kind: 'walk', who: 'coeur.tomoyo', to: quartier('bath', -4, 44, 'Vestiaire du fond', { r: 5 }), goal: 'Suis Tomoyo jusqu’au vestiaire du fond.',
        lines: [
          ['coeur.tomoyo', 'J’en plie quatre tous les soirs, à la fermeture. Je les déplie le matin. Les clients croient que c’est du zèle.'],
          ['coeur.tomoyo', 'La quatrième, je la pose près du poêle. C’est pour quelqu’un qui a froid au cou. Ne me demandez pas qui.', { mood: 'doute' }],
          ['hero', 'Qui ?'],
          ['coeur.tomoyo', 'Je viens de vous dire de ne pas demander.', { mood: 'colère' }],
        ],
      },
      {
        kind: 'find', leave: true, goal: 'Regarde ce que Loutre a laissé en caution.', do: { give: 'cuillere-loutre' },
        spots: [
          { at: quartier('bath', -7, 48, 'Crochet numéro un'), name: 'Cuillère en bois', note: 'Une loutre gravée sur le manche. Elle sourit de travers. Le bois sent encore le sel.' },
          { at: quartier('bath', -2, 50, 'Crochet numéro deux'), name: 'Peigne à trois dents', note: 'Quelqu’un tenait beaucoup à ses cheveux. Ses cheveux, un peu moins à lui.' },
          { at: quartier('bath', -6, 55, 'Crochet numéro quatre'), name: 'Papier plié', note: '« Bon pour une chanson, à la sortie. » La vapeur a mangé la signature, sauf un B, très fier de lui.' },
        ],
      },
      { kind: 'talk', who: 'takeru', talk: 'coeur.takeru.carnet', at: village(3.2, 42.2, 'Table de contrôle'), goal: 'Le garde du pont note tout le monde. Aujourd’hui, c’est Takeru.' },
      { kind: 'talk', who: 'genjiro', talk: 'coeur.genjiro.quatre', goal: 'Demande à Genjirô s’il a gravé pour quatre personnes, il y a dix ans.' },
    ],
    reward: [{ xp: 180 }, { money: 45 }],
  },
  'coeur.crue': {
    kind: 'main', rank: 'A', title: 'Quatre pour cent', auto: true, if: { all: [{ done: 'coeur.equipes' }, { bells: 4 }] },
    steps: [
      { kind: 'talk', who: 'heita', talk: 'coeur.heita.canards', goal: 'Heita agite les deux bras devant la guérite du pont.' },
      {
        kind: 'find', goal: 'Trouve pourquoi la rivière recule.',
        spots: [
          { at: village(3.4, 21, 'Milieu du pont'), name: 'Lit de la rivière', note: 'Une barque dort sur le flanc dans la vase. Autour, des bols et une chaussure. Une rivière ne rend jamais ça de bon cœur.' },
          { at: village(-2, 24, 'Pierre des crues'), name: 'Trait tout en haut', note: 'Repeint cette semaine, bien droit, à la règle. Quelqu’un connaît déjà la hauteur de la prochaine crue.' },
          { at: village(-4.1, 35, 'Treuil de la berge'), name: 'Chaîne graissée', note: 'De la graisse de ce matin. Cette chaîne n’a rien ouvert et rien fermé. Elle a retenu.' },
        ],
      },
      { kind: 'talk', who: 'kuzuri', talk: 'coeur.kuzuri.quatre', goal: 'Montre la graisse à Kuzuri, le maître des écluses.' },
      { kind: 'trial', game: 'dispatch', at: village(0, -10, 'Carte de la place', { r: 5 }), goal: 'Envoie les équipes dans les quatre rues du bas. Tu n’as que quatre équipes.' },
      { kind: 'talk', who: 'kaede', talk: 'coeur.kaede.compte', at: village(2.4, 58.4, 'Haut de la berge'), goal: 'Kaede compte les gens sur la berge. Elle recommence.' },
      { kind: 'chapter', n: 11, at: village(1.5, 46, 'Barque amarrée', { r: 5 }), goal: 'Prends la barque. Mio est quelque part derrière la pluie.', with: { lost: 'Mio', twist: 'crue' } },
      { kind: 'talk', who: 'takeru', talk: 'coeur.takeru.corde', at: village(0, 51, 'Bord de l’eau'), goal: 'Reprends ton souffle. Quelqu’un tient encore la corde.' },
      { kind: 'talk', who: 'mio', talk: 'coeur.mio.lampe', goal: 'Mio est sous trois couvertures et réclame sa lampe.' },
      { kind: 'wait', hour: 2, at: quartier('school', -4, -11, 'Cuisine de l’école', { r: 5 }), goal: 'La marmite de Gorobei met une heure à bouillir. Attends la nuit avec lui.' },
      {
        kind: 'trial', game: 'banquet', at: quartier('school', -4, -11, 'Cuisine de l’école', { r: 5 }), goal: 'Aide Gorobei à nourrir trois cents personnes mouillées.',
        with: {
          cook: 'gorobei',
          guests: [
            'Une soupe, mais sèche. J’ai eu assez d’eau pour l’année.',
            'La même chose que mon voisin. Sans le lui dire.',
            'Rien pour moi, je surveille. Bon. Deux bols.',
            'C’est pour le chat. Il a sauvé toute la famille. Il veut du poisson et des excuses.',
            'Quelque chose qui ne se renverse pas. J’ai trois ans.',
          ],
        },
      },
      { kind: 'talk', who: 'kaede', talk: 'coeur.kaede.bols', at: quartier('school', -4, 11, 'Préau de l’école'), goal: 'Kaede compte les bols. Il y a un problème.' },
    ],
    reward: [{ xp: 200 }, { money: 50 }],
  },
  'coeur.convoi': {
    kind: 'main', rank: 'A', title: 'Quatre serviettes', auto: true, if: { all: [{ done: 'coeur.crue' }, { done: 'coeur.vallee' }] },
    steps: [
      { kind: 'talk', who: 'rino', talk: 'coeur.rino.bottes', at: quartier('shrine', 2, 9, 'Bornes de l’est'), goal: 'Rejoins Rinô aux bornes de l’est.' },
      { kind: 'talk', who: 'takeru', talk: 'coeur.takeru.volontaire', at: quartier('shrine', 5, 14, 'Sentier des bornes'), goal: 'Quelqu’un s’est porté volontaire. Il attend sur le sentier, très droit.' },
      {
        kind: 'find', goal: 'Cherche où Loutre a vécu pendant dix ans.', do: { set: 'coeur.loutre' },
        spots: [
          { at: quartier('shrine', 6, 25, 'Souche plate'), name: 'Table pour quatre', note: 'Un jeu de dames avec des cailloux. Score gravé dans le bois : mille deux cent quatre à mille deux cent trois. La revanche est commencée.' },
          { at: quartier('shrine', 1, 31, 'Grand tronc'), name: 'Mur des anniversaires', note: 'Tous ceux du village, année par année. Mio a ses neuf barres. Celui de Tomoyo est entouré : « chanter de loin ».' },
          { at: quartier('shrine', 8, 36, 'Poste de guet'), name: 'Longue-vue en bambou', note: 'Pointée sur la porte du village. Le bois est lisse là où quatre joues se sont posées à tour de rôle.' },
        ],
      },
      { kind: 'talk', who: 'coeur.asagi', talk: 'coeur.asagi.rencontre', goal: 'Des voix parlent de toi derrière le fil à linge. Va répondre.' },
      {
        kind: 'walk', who: 'coeur.asagi', to: quartier('shrine', 6, 108, 'Vieille vanne', { r: 5 }), goal: 'Suis Asagi jusqu’à la vieille vanne.',
        lines: [
          ['coeur.asagi', 'Genjirô mange sa pomme sous la poutre du nord, chaque soir. J’étais derrière lui. Je disais « c’est nous ». Tous les soirs, pendant un an.', { mood: 'peine' }],
          ['coeur.asagi', 'Il a grossi, d’ailleurs. Ne lui dis pas que je l’ai dit. Zut, c’est vrai qu’on m’entend, maintenant.', { mood: 'ruse' }],
          ['coeur.asagi', 'Dans la vallée, un vieux nous a donné des poires dures, dans de la paille. « Ma petite-fille court les routes pour un relais. Elle compte tout, même les poires. »', { mood: 'doute' }],
          ['hero', 'Elle compte toujours.', { mood: 'peine' }],
          ['coeur.asagi', 'Alors j’ai une commission pour elle. Dix ans de retard. J’espère qu’elle ne prend pas d’amende, elle aussi.', { mood: 'peur' }],
        ],
      },
      { kind: 'fight', foe: 'coeur.vannier', at: quartier('shrine', 7, 116, 'Roue de la vanne', { r: 5 }), goal: 'Fais ouvrir la vanne avant que l’eau atteigne les toits.' },
      { kind: 'chapter', n: 12, goal: 'Prends la tête de la file et ramène tout le monde, sans exception.', with: { cargo: 'Les familles du bois et l’équipe Loutre', twist: 'eboulement' }, do: { set: 'coeur.loutre-porte' } },
      { kind: 'wait', hour: 2, leave: true, at: village(0, 120, 'Allée de la porte', { r: 5 }), goal: 'Compte ceux qui passent la porte. Les derniers arrivent à la nuit.' },
      { kind: 'talk', who: 'takeru', talk: 'coeur.takeru.droite', at: village(3.6, 114, 'Talus de la porte'), goal: 'Takeru s’est assis un peu à l’écart. Il cache son épaule.' },
      { kind: 'wait', hour: 0, at: village(0, 124, 'Sous la grande porte', { r: 5 }), goal: 'Attends le jour sous la porte, avec tout le monde.' },
      { kind: 'talk', who: 'genjiro', talk: 'coeur.genjiro.polir', goal: 'Présente l’équipe Loutre à Genjirô.' },
      { kind: 'talk', who: 'coeur.tomoyo', talk: 'coeur.tomoyo.nom', goal: 'Accompagne Benkichi aux bains. Il a mis une chemise.' },
    ],
    reward: [{ xp: 220 }, { money: 60 }],
  },
}

export const items = {
  'sifflet-canard': { name: 'Sifflet-canard', kind: 'key', text: 'Moitié d’une paire. Le son est affreux et porte très loin. L’autre est dans la poche de quelqu’un qui ne sait pas pourquoi.' },
  'echarpe-takeru': { name: 'Écharpe de Takeru', kind: 'gift', text: 'Prêtée à une personne inconnue qui tremblait. Il n’a pas demandé quand on la lui rendrait.' },
  'fiche-takeru': { name: 'Ancienne fiche de Takeru', kind: 'key', text: 'Dans la case « personne à prévenir », ton nom, de son écriture. Et dessous : « Viendra en râlant. Vient toujours. »' },
  'cuillere-loutre': { name: 'Cuillère à la loutre', kind: 'key', text: 'Caution pour un jeton de bain, il y a dix ans. Elle sourit de travers et sent le sel.' },
}

export const foes = {
  'coeur.relieuse': { name: 'Shiori, la relieuse', school: 'scribe', level: 8, fury: 0.6, person: 'coeur.shiori', intro: 'coeur.shiori.intro', win: 'coeur.shiori.fin', lose: 'coeur.shiori.rate' },
  'coeur.vannier': { name: 'Ushimatsu, chef de vanne', school: 'porter', level: 10, person: 'coeur.ushimatsu', intro: 'coeur.ushimatsu.intro', win: 'coeur.ushimatsu.fin', lose: 'coeur.ushimatsu.rate' },
}

export const secrets = {
  'coeur.tabouret': {
    at: village(2.4, 92.5, 'Devant le relais'), name: 'Deux tabourets', if: { done: 'coeur.oubli' }, do: { xp: 20 },
    text: 'L’un est usé. L’autre est propre, essuyé de frais. Dessous, à la craie, quelqu’un a dessiné un canard et l’a barré, puis redessiné.',
  },
  'coeur.revanche': {
    at: quartier('shrine', 6, 25, 'Souche plate'), name: 'La revanche', if: { done: 'coeur.convoi' }, do: { xp: 20 },
    text: 'Le jeu de dames est resté. Mille deux cent quatre partout. Quelqu’un est revenu exprès pour perdre.',
  },
}
