// L'avant et l'après de quatre guerres. Celle des portes est dans conseil.js.
// Les armées sont faites de gens qui viennent de se souvenir de leurs morts.
const village = (x, z, name, more) => ({ site: 'konoha', x, z, name, ...more })
const quartier = (ward, ahead, side, name, more) => ({ site: 'konoha', ward, ahead, side, name, ...more })
const refuge = (x, z, name, more) => ({ site: 'ruin', x, z, name, ...more })
const si = (fait, valeur) => ({ is: [fait, valeur] })
// Ce que « La vallée noyée » laisse : le héros était sur la porte avec Oren, puis à l'appel. Absents avec l'ancien exercice.
const PORTE = { flag: 'crue.porte' }, APPEL = { flag: 'crue.silence' }
// « La bataille des noms », jouée jusqu'au bout.
const NOMS = { flag: 'noms.takeru' }

export const people = {
  kiyose: {
    name: 'Kiyose', role: 'Porte-bannière', at: quartier('arena', 6, 6, 'Camp de la bannière'), body: { kind: 4, seed: 52 },
    if: { done: 'coeur.col' },
    voice: 'Ancienne tisserande. Parle de la guerre comme d’un ouvrage mal commencé qu’on ne peut plus défaire.',
    chat: [{ if: { is: ['coeur.fin', 'porter'] }, talk: 'coeur.kiyose.place' }, { if: { done: 'coeur.encrier' }, talk: 'coeur.kiyose.fil' }, { talk: 'coeur.kiyose.camp' }],
  },
  oren: {
    name: 'Oren', role: 'Tambour de l’autre camp', at: quartier('arena', 10, -7, 'Tente de l’autre camp'), body: { kind: 2, seed: 77 },
    if: { done: 'coeur.vallee' },
    voice: 'Dix-sept ans. Pose des questions gênantes d’un ton poli. Tape du doigt sur tout ce qui résonne.',
    chat: [{ if: { is: ['coeur.fin', 'porter'] }, talk: 'coeur.oren.silence' }, { talk: 'coeur.oren.tambour' }],
  },
}

export const talks = {
  'coeur.kiyose.camp': { who: 'kiyose', start: 'a', nodes: {
    a: { say: [['kiyose', 'On dort mal, dans un camp. Tout le monde parle en rêve, et depuis peu, tout le monde appelle quelqu’un.', { mood: 'peine' }]] },
  } },
  'coeur.kiyose.fil': { who: 'kiyose', start: 'a', nodes: {
    a: { say: [['kiyose', 'Il me reste du fil. J’ai commencé à coudre les prénoms de l’autre camp. Ils ont les mêmes que nous, c’est agaçant.', { mood: 'ruse' }]] },
  } },
  'coeur.oren.tambour': { who: 'oren', start: 'a', nodes: {
    a: { say: [['oren', 'Pardon, une question. Quand on arrête une bataille, le tambour, il fait quoi ? Personne ne m’a appris ce rythme-là.', { mood: 'doute' }]] },
  } },

  'coeur.genjiro.beignets': { who: 'genjiro', start: 'a', nodes: {
    a: {
      say: [
        ['genjiro', 'Assieds-toi. J’ai monté des beignets pour fêter la fin de l’examen. Toute la côte, avec mon genou. Ils sont froids.'],
        ['hero', 'On n’a pas le temps.'],
        ['genjiro', 'Rinô compte ses bandages, Takeru attache sa chaise, et en bas ils se rangent encore. Une armée, c’est long à ranger. On a dix minutes.', { shot: 'wide' }],
        ['genjiro', 'La dernière fois, on m’a dit de courir tout de suite. J’ai couru. J’ai eu faim pendant toute une guerre. C’est tout ce qu’il m’en reste, la faim. J’ai toujours trouvé ça bizarre.', { mood: 'peine' }],
      ],
      pick: [
        { text: 'Pourquoi est-ce qu’ils marchent ?', to: 'pourquoi' },
        { text: 'Il est à quoi, le beignet ?', to: 'beignet' },
        { text: '[Manger sans rien dire]', to: 'manger' },
      ],
    },
    pourquoi: { say: [['genjiro', 'Lundi, ma voisine a mis la table pour son fils. Mardi, elle s’est rappelé qu’il était mort il y a dix ans. Mercredi, elle affûtait une bêche. Voilà pourquoi.', { mood: 'peine' }]], to: 'fin', do: { set: ['col.attente', 'pourquoi'] } },
    beignet: { say: [['genjiro', 'Patate douce. Tu vois, on respire déjà mieux. Garde cette question pour quelqu’un qui aura très peur.', { mood: 'joie' }]], to: 'fin', do: { set: ['col.attente', 'beignet'] } },
    manger: { say: [['genjiro', 'Tu manges comme Takeru : en surveillant le deuxième. Prends-le, va. Je n’ai jamais faim avant. C’est pendant.', { mood: 'joie' }]], to: 'fin', do: { set: ['col.attente', 'manger'] } },
    fin: {
      say: [
        ['genjiro', 'C’est toi qui as fait taire les cloches. La semaine dernière, ces gens n’avaient perdu personne.'],
        ['hero', 'J’ai eu tort ?', { mood: 'peur' }],
        ['genjiro', 'Non. Va quand même voir ce que ça coûte.', { shot: 'close' }],
        ['genjiro', 'Vous descendez à combien ?'],
        ['hero', 'Trois.'],
        ['genjiro', 'J’en grave trois en rentrant. La chaise, je verrai au retour.', { mood: 'ruse' }],
      ],
      do: { bond: ['genjiro', 1] },
    },
  } },
  'coeur.kiyose.bannieres': { who: 'kiyose', start: 'a', nodes: {
    a: {
      say: [
        ['kiyose', 'Écarte-toi, ou tiens la lampe. J’ai encore un prénom à coudre, et ils sonnent le départ.'],
        ['hero', 'C’est qui, Kenta ?'],
        ['kiyose', 'Mon mari. Boucher. Il chantait en désossant, les clients venaient d’une rue plus loin pour se plaindre.', { mood: 'joie' }],
        ['kiyose', 'Je l’ai retrouvé avant-hier. J’ai dit son nom à une marmite, comme ça, en remuant. Et j’ai lâché la cuillère.', { mood: 'peine', shot: 'close' }],
        ['kiyose', 'Il me manque depuis dix ans et depuis deux jours. Débrouille-toi avec ça.', { mood: 'épuisé' }],
        ['hero', 'Et ceux d’en face ?'],
        ['kiyose', 'Au feu du milieu, on dit qu’ils l’ont tué. Au feu du fond, on dit qu’il est tombé dans un trou en cherchant de l’eau. Moi, je couds.', { mood: 'doute' }],
      ],
      pick: [
        { text: '[Tenir la lampe]', to: 'lampe' },
        { text: 'En face aussi, ils cousent.', to: 'face' },
        { text: 'Il dirait quoi, Kenta, s’il vous voyait ?', to: 'kenta' },
      ],
    },
    lampe: { say: [['kiyose', 'Merci. Tu trembles moins que moi. C’est mauvais signe, à ton âge.']], to: 'fin', do: [{ set: ['col.kiyose', 'lampe'] }, { bond: ['kiyose', 1] }] },
    face: { say: [['kiyose', 'Tais-toi. Si je pense à leurs aiguilles, je ne pourrai plus lever cette hampe.', { mood: 'colère' }]], to: 'fin', do: { set: ['col.kiyose', 'face'] } },
    kenta: { say: [['kiyose', 'Que j’ai laissé la boutique ouverte.', { mood: 'peine', shot: 'close' }]], to: 'fin', do: { set: ['col.kiyose', 'kenta'] } },
    fin: {
      say: [
        ['kiyose', 'Il ne manque que le nœud. Quand il est fait, on part.', { mood: 'peur' }],
        ['kiyose', 'Tu pourrais me dire d’attendre.', { mood: 'doute', shot: 'close' }],
        ['hero', 'Attendez.'],
        ['kiyose', 'J’ai attendu dix ans sans le savoir. Pousse-toi, maintenant.', { mood: 'peine' }],
      ],
    },
  } },
  'coeur.kiyose.silence': { who: 'kiyose', start: 'a', nodes: {
    a: {
      say: [
        ['kiyose', 'Tu entends ? Plus de tambour.', { mood: 'épuisé', shot: 'wide' }],
        ['kiyose', 'J’ai lu leur bannière de près, avec le nez dessus. Il y avait un autre Kenta. Cousu au point arrière, comme chez nous.'],
        ['kiyose', 'C’est toi qui tenais la lampe. Mon point est droit. C’est le seul de toute la bannière.', { if: { is: ['col.kiyose', 'lampe'] } }],
        ['kiyose', 'Tu avais raison, pour leurs aiguilles. Je t’en veux un peu. Ça passera.', { if: { is: ['col.kiyose', 'face'] } }],
        ['kiyose', 'La boutique est restée ouverte, j’en suis sûre. On a dû me vider l’étal. J’espère que c’était quelqu’un qui avait faim.', { mood: 'joie', if: { is: ['col.kiyose', 'kenta'] } }],
        ['hero', 'Combien de blessés ?'],
        ['kiyose', 'Trente et un. On les a mis dans la même tente. Il n’y avait qu’une tente debout.', { mood: 'peine' }],
        ['kiyose', 'Ton grand ami a posé une chaise au milieu du col, et il s’est éloigné. Une vieille d’en face s’est assise. Moi, j’ai fini par m’appuyer au dossier.', { shot: 'close' }],
        ['hero', 'Elle a dit quelque chose ?'],
        ['kiyose', '« Vous auriez du fil rouge ? » J’en avais.', { mood: 'peine' }],
      ],
      pick: [
        { text: 'C’est moi qui ai fait taire la cloche.', to: 'aveu' },
        { text: 'Qu’est-ce que vous allez faire, maintenant ?', to: 'apres' },
        { text: '[S’asseoir par terre, à côté d’elle]', to: 'asseoir' },
      ],
    },
    aveu: {
      say: [
        ['kiyose', 'Je sais. Au feu du milieu, ils avaient ton signalement.'],
        ['kiyose', 'J’ai eu envie de te gifler, et j’ai eu envie de te faire à manger. Je n’ai plus la force ni pour l’un ni pour l’autre.', { mood: 'épuisé', shot: 'close' }],
      ],
      to: 'fin', do: { set: ['col.silence', 'aveu'] },
    },
    apres: { say: [['kiyose', 'Rentrer. Fermer la boutique. Pleurer un peu, puisque je sais qui. Et la rouvrir jeudi, le jeudi il y a du monde.', { mood: 'peine' }]], to: 'fin', do: { set: ['col.silence', 'apres'] } },
    asseoir: { say: [['kiyose', 'C’est mouillé, là. Voilà. Tu es bien comme tout le monde, tu vérifies après.', { mood: 'joie' }]], to: 'fin', do: [{ set: ['col.silence', 'asseoir'] }, { bond: ['kiyose', 1] }] },
    fin: { say: [['kiyose', 'Prends la bobine. Il reste de quoi coudre quatre prénoms. J’aimerais autant qu’ils ne servent pas.', { mood: 'peine', shot: 'close' }]] },
  } },

  'coeur.rino.rive': { who: 'rino', start: 'a', nodes: {
    a: {
      say: [
        ['rino', 'Tiens ça. Tends. Plus haut. Voilà, tu es un séchoir.'],
        ['hero', 'Il y en a combien ?'],
        ['rino', 'Assez pour une dispute. Pas pour ce qui arrive.', { mood: 'peur' }],
        ['rino', 'Lui, là-bas, il aiguise la même lame depuis une heure. Bientôt ce sera une aiguille.', { shot: 'wide' }],
        ['rino', 'Il t’a dit bonjour comme à un marchand de brosses.', { mood: 'doute' }],
        ['hero', 'Il a été poli.'],
        ['rino', 'Takeru. Poli. J’ai failli lui prendre la température.'],
      ],
      pick: [
        { text: 'Je préférais quand il m’insultait.', to: 'aveu' },
        { text: 'Il a gardé une place à sa gauche.', to: 'gauche' },
        { text: '[Plier les bandages sans répondre]', to: 'plier' },
      ],
    },
    aveu: {
      say: [
        ['rino', 'Tu veux que je le fasse ? J’ai pris des notes. « Tu cours comme une table. » « Même ton ombre est en retard. »', { mood: 'ruse' }],
        ['hero', 'Il le disait mieux.', { mood: 'peine' }],
        ['rino', 'Oui. Il y mettait du sien.', { mood: 'peine' }],
      ],
      to: 'nuit', do: [{ set: ['rives.aveu', 'aveu'] }, { bond: ['rino', 1] }],
    },
    gauche: {
      say: [
        ['rino', 'J’ai vu. Il a refusé trois personnes à cet endroit.'],
        ['rino', 'Il a dit que c’était pris. Et il a regardé la place, et il a eu l’air surpris de l’avoir dit.', { mood: 'doute', shot: 'close' }],
        ['hero', 'Alors j’irai m’y mettre.'],
      ],
      to: 'nuit', do: { set: ['rives.aveu', 'gauche'] },
    },
    plier: {
      say: [
        ['rino', 'En trois, pas en quatre. En quatre, on perd une seconde à déplier.'],
        ['rino', 'Et une seconde, je sais exactement à quoi ça ressemble.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'nuit', do: { set: ['rives.aveu', 'plier'] },
    },
    nuit: {
      say: [
        ['rino', 'Écoute. Si ça tourne mal, tu voudras le protéger lui avant toi.'],
        ['hero', 'Il ferait pareil.'],
        ['rino', 'Avant, oui. Ce soir, pour lui, tu es quelqu’un qui tient bien ses bandages.', { mood: 'peine' }],
      ],
      pick: [
        { text: 'Ça me suffit.', to: 'suffit' },
        { text: 'Je lui sauverai la vie et il me dira merci. Ce sera atroce.', to: 'merci' },
      ],
    },
    suffit: { say: [['rino', 'Tu mens très mal. C’est ma qualité préférée chez toi.', { mood: 'joie' }]], to: 'fin' },
    merci: { say: [['rino', 'S’il te dit merci, viens me chercher. Je le giflerai pour raisons médicales.', { mood: 'joie' }]], to: 'fin', do: { set: 'rives.merci' } },
    fin: {
      say: [
        ['rino', 'Bon. Prends celui-ci dans ta poche. Il est plié en trois. Il est pour toi, pas pour les autres.', { shot: 'close' }],
        ['rino', 'Je vérifierai demain matin qu’il est encore propre.'],
      ],
    },
  } },
  'coeur.takeru.aube': { who: 'takeru', start: 'a', nodes: {
    a: {
      say: [
        ['takeru', 'Ne bouge pas. Il y a un canard.', { shot: 'wide' }],
        ['hero', 'Un canard.'],
        ['takeru', 'Toute la nuit, il est resté au milieu. Des deux côtés, on tirait autour. J’ai vu un type baisser son arc pour lui.', { mood: 'épuisé' }],
        ['takeru', 'C’est lui qui a gagné, en fait.'],
        ['takeru', 'Merci pour le coup de tout à l’heure. Vraiment.', { if: { flag: 'rives.merci' } }],
        ['hero', 'Ne dis pas merci, s’il te plaît.', { mood: 'peine', if: { flag: 'rives.merci' } }],
        ['takeru', 'Dis donc. Tu pares avant que je me découvre. Pas après. Avant.', { mood: 'doute' }],
        ['takeru', 'J’ai un trou dans ma garde, à droite, quand je suis fatigué. Personne ne le sait. Je ne l’ai dit à personne.', { shot: 'close' }],
      ],
      pick: [
        { text: 'Quelqu’un me l’a dit. Il s’en vantait presque.', to: 'quelquun' },
        { text: 'Ça se voit comme un nez.', to: 'nez' },
        { text: '[Lui tendre la gourde, du côté où il boit]', to: 'gourde' },
      ],
    },
    quelquun: {
      say: [
        ['takeru', 'Qui ?'],
        ['hero', 'Un ami. Il jurait que son pire défaut, c’était de ne pas en avoir.'],
        ['takeru', 'Je l’aime bien, ce type.', { mood: 'joie' }],
        ['hero', 'Moi aussi.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'compte', do: { set: ['rives.aube', 'ami'] },
    },
    nez: {
      say: [
        ['takeru', 'Quoi ? Où ça, un nez ?', { mood: 'colère' }],
        ['takeru', 'Ça fait du bien, tiens. Tout le monde est gentil avec moi depuis une semaine. On dirait que je suis malade.', { mood: 'joie' }],
      ],
      to: 'compte', do: { set: ['rives.aube', 'nez'] },
    },
    gourde: {
      say: [
        ['takeru', 'Comment tu sais que je bois de ce côté ?', { mood: 'peur' }],
        ['hero', 'Tu as une dent cassée à gauche.'],
        ['takeru', 'Une chute. J’avais neuf ans. On faisait la course, avec…'],
        ['takeru', 'Je courais tout seul, je crois. C’est idiot, de faire la course tout seul.', { mood: 'doute', shot: 'close' }],
      ],
      to: 'compte', do: [{ set: ['rives.aube', 'gourde'] }, { bond: ['takeru', 1] }],
    },
    compte: {
      say: [
        ['takeru', 'J’en ai relevé onze, cette nuit. Quatre à nous, sept à eux. Il y en a un, je lui tenais la tête, il m’a demandé si on allait se souvenir de lui.', { mood: 'peine' }],
        ['hero', 'Tu as répondu quoi ?'],
        ['takeru', 'J’ai demandé son nom. Je l’ai répété jusqu’à ce que Rinô arrive. Après, je n’ai pas réussi à m’arrêter.', { mood: 'peur' }],
        ['takeru', 'Sôta. Il s’appelle Sôta. Il aime les haricots.', { shot: 'close' }],
      ],
      pick: [
        { text: 'Sôta. Les haricots. On est deux à le savoir.', to: 'deux' },
        { text: 'De quoi tu as peur, Takeru ?', to: 'peur' },
        { text: '[S’asseoir plus près]', to: 'pres' },
      ],
    },
    deux: { say: [['takeru', 'Voilà. C’est ça. C’est exactement ça qu’il faut faire, et ce n’est pas compliqué. Pourquoi personne ne le fait ?', { mood: 'peine' }]], to: 'fin' },
    peur: {
      say: [
        ['takeru', 'De rien.'],
        ['takeru', 'Qu’on enlève mon bol et que ça ne fasse pas de trou. C’est tout. C’est rien.', { mood: 'peur' }],
        ['hero', 'Ça ferait un trou.'],
        ['takeru', 'Tu ne me connais pas.', { mood: 'doute' }],
      ],
      to: 'fin', do: { set: 'takeru.bol' },
    },
    pres: { say: [['takeru', 'Tu es toujours à gauche, toi. C’est reposant.', { mood: 'calme' }]], to: 'fin' },
    fin: {
      say: [
        ['takeru', 'On va bien ensemble, tu sais. C’est bête qu’on ne se soit pas rencontrés plus tôt.', { shot: 'close' }],
        ['hero', 'Oui. C’est bête.', { mood: 'peine' }],
        ['takeru', 'Tiens, il s’en va. Regarde-le. Même pas fatigué.', { shot: 'wide' }],
      ],
    },
  } },

  'coeur.kaede.paille': { who: 'kaede', start: 'a', nodes: {
    a: {
      say: [
        ['kaede', 'Tiens. Elles sont dures. On va les manger quand même, assis sur cette pierre, comme des gens normaux.'],
        ['hero', 'Il y a deux armées dans la vallée.'],
        ['kaede', 'Je les ai vues. Mon poirier est exactement entre les deux. Il a toujours été mal placé.', { mood: 'peur', shot: 'wide' }],
        ['shinobi.sasuke', 'J’ai retrouvé le gué. Tu avais raison, Kaede. À gauche du poirier.'],
        ['hero', 'On peut encore passer ?'],
        ['shinobi.sasuke', 'À pied, oui. J’ai coupé les fils de l’autre côté. Ils avaient piégé le chemin que prennent les familles.', { mood: 'colère' }],
        ['kaede', 'Dans le temps, on y tendait des fils pour le linge.'],
        ['hero', 'On enlève ses chaussures, ici.', { if: { is: ['hameau', 'poirier'] } }],
        ['kaede', 'Tu écoutes trop bien. C’est pour ça que je t’ai confié du courrier. Tu gardes ce qu’on te donne.', { mood: 'peine', if: { is: ['hameau', 'poirier'] } }],
        ['hero', 'Vous connaissez ces gens ?'],
        ['kaede', 'Je leur livre des colis. À gauche comme à droite. L’hiver, ce sont les mêmes chaussettes.', { mood: 'peine' }],
        ['kaede', 'Je connais toutes leurs adresses. Ce soir, personne n’est à son adresse.', { mood: 'peur', shot: 'close' }],
      ],
      pick: [
        { text: 'L’eau est très basse, ce soir.', to: 'eau' },
        { text: 'Vous devriez rester derrière.', to: 'derriere' },
        { text: 'C’était comment, ici, avant ?', to: 'avant' },
      ],
    },
    eau: {
      say: [
        ['kaede', 'J’ai grandi avec ce bruit-là. Et en ce moment, je m’entends mâcher.', { mood: 'doute' }],
        ['kaede', 'Quelqu’un la retient. On ne retient pas une rivière pour rien.', { mood: 'peur' }],
      ],
      to: 'fin', do: { set: ['vallee.veille', 'eau'] },
    },
    derriere: {
      say: [
        ['kaede', 'J’ai passé dix ans derrière un comptoir.', { mood: 'colère' }],
        ['kaede', 'Finis ta poire. Et ne jette pas les pépins, mon grand-père te tirerait les oreilles.', { mood: 'peine' }],
      ],
      to: 'fin', do: [{ set: ['vallee.veille', 'poire'] }, { bond: ['kaede', 1] }],
    },
    avant: {
      say: [
        ['kaede', 'Bruyant. Onze maisons, et une seule où on savait cuire le riz. Tout le monde y passait à midi, par hasard.', { mood: 'joie' }],
        ['hero', 'Laquelle ?'],
        ['kaede', 'La nôtre. Quelqu’un râlait dans la cuisine, et en faisait pour onze maisons. Je ne la revois que de dos.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'fin', do: [{ set: ['vallee.veille', 'avant'] }, { bond: ['kaede', 1] }],
    },
    fin: {
      say: [
        ['kaede', 'Tu vois le petit jeune, là-bas, avec le tambour ? Il a mis son manteau à l’envers. Quelqu’un devrait le lui dire, avant qu’il se batte.', { mood: 'doute', shot: 'wide' }],
        ['hero', 'J’y vais.'],
        ['kaede', 'Empêche-les plutôt de se battre. Le manteau, tu le lui diras après. Je veux qu’il y ait un après.', { mood: 'peur', shot: 'close' }],
      ],
    },
  } },
  'coeur.oren.chaine': { who: 'oren', start: 'a', nodes: {
    a: {
      say: [
        ['oren', 'Pardon, vous auriez un pain ? Vous pouvez me le mettre dans l’autre main ? Celle-ci est prise.', { mood: 'épuisé' }],
        ['hero', 'Tu es blessé ?', { if: { not: PORTE } }],
        ['oren', 'Non. Il y a une dame au bout. Elle s’est endormie en tenant ma manche.', { mood: 'peine', shot: 'close', if: { not: PORTE } }],
        ['oren', 'Hier soir, elle a essayé de m’assommer avec une rame. Et puis l’eau est arrivée, et on s’est retrouvés sur la même porte.', { shot: 'wide', if: { not: PORTE } }],
        ['hero', 'Quelle porte ?', { if: { not: PORTE } }],
        ['oren', 'Une porte de maison. Elle flottait très bien. Au milieu de la nuit, la dame m’a demandé si j’avais mangé.', { mood: 'doute', if: { not: PORTE } }],
        ['hero', 'Elle dort encore ?', { if: PORTE }],
        ['oren', 'Depuis l’aube. Elle n’a pas lâché ma manche. J’apprends à vivre de l’autre main.', { mood: 'peine', shot: 'close', if: PORTE }],
        ['oren', 'Vous m’aviez donné votre part de navet, et elle vous en a coupé une quand même. Vers cinq heures, j’ai compris que c’était sa façon d’être fâchée.', { mood: 'joie', if: si('crue.porte', 'part') }],
        ['oren', 'Elle vous a gardé le trognon du navet. « Pour la politesse. » Je vous le donne, ou je dis que je l’ai perdu ?', { mood: 'doute', if: si('crue.porte', 'navet') }],
        ['oren', 'Elle a dit qu’un ventre vide, ça sonne creux. J’y ai repensé. Un tambour aussi. C’est même le principe.', { mood: 'doute', if: si('crue.porte', 'ventre') }],
        ['oren', 'Le navet, c’était son repas de demain. Et on est demain. Voilà pourquoi, le pain.', { mood: 'peine', if: si('crue.porte', 'vide') }],
        ['oren', 'Elle a demandé deux fois si votre pépin était au sec. La deuxième fois, elle dormait.', { mood: 'joie', if: si('crue.porte', 'pepin') }],
        ['oren', 'Pardon, une question. Demain, on est de nouveau ennemis, ou il faut le redire ?', { mood: 'doute', if: { not: PORTE } }],
        ['oren', 'Pardon, une question. Elle doit m’assommer aujourd’hui, c’était convenu. On est de nouveau ennemis, ou il faut le redire ?', { mood: 'doute', if: PORTE }],
      ],
      pick: [
        { text: 'Il faudrait le redire. En face.', to: 'redire' },
        { text: 'Demande à la dame.', to: 'dame' },
        { text: 'Ton manteau est à l’envers.', to: 'manteau' },
      ],
    },
    redire: { say: [['oren', 'Alors ça va prendre du temps. Tout le monde a perdu sa voix.', { mood: 'joie' }]], to: 'fin', do: { set: ['vallee.apres', 'redire'] } },
    dame: { say: [['oren', 'Elle ronfle. Je ne vais pas la réveiller pour lui demander si elle me déteste.', { mood: 'joie' }]], to: 'fin', do: { set: ['vallee.apres', 'dame'] } },
    manteau: {
      say: [
        ['oren', 'Depuis tout à l’heure ?', { mood: 'peur' }],
        ['hero', 'Depuis hier.'],
        ['oren', 'J’ai fait toute la bataille comme ça ? Et personne ne m’a rien dit ?', { mood: 'colère' }],
        ['hero', 'J’ai essayé, sur la porte. Tu as voulu me le prêter.', { if: PORTE }],
        ['oren', 'Bon. Je le laisse. C’est l’envers qui s’en est sorti.', { mood: 'joie' }],
      ],
      to: 'fin', do: { set: ['vallee.apres', 'manteau'] },
    },
    fin: {
      say: [
        ['oren', 'Hier soir, vous avez crié que l’eau arrivait, et on s’est disputés pour savoir à qui elle était. On a eu la réponse.', { mood: 'peine', if: si('crue.cri', 'eau') }],
        ['oren', 'Hier soir, vous avez crié « Qui attend un colis ? » J’ai répondu « moi ». Je n’attends rien de personne. C’est sorti tout seul.', { mood: 'doute', if: si('crue.cri', 'colis') }],
        ['oren', 'Hier soir, vous avez sifflé, et tout le monde s’est arrêté. J’ai tapé deux coups, pour remplir. Tout le monde est reparti. C’était moi. Pardon.', { mood: 'peur', if: si('crue.cri', 'siffle') }],
        ['oren', 'Hier soir, vous avez crié « Arrêtez ! », et on vous a demandé quoi. C’était une bonne question. J’y pense encore.', { mood: 'doute', if: si('crue.cri', 'arret') }],
        ['oren', 'Il manque des gens, sur le talus. J’ai fait l’appel au tambour. J’ai laissé un temps entre chaque nom. Il y a des temps où personne n’a répondu.', { mood: 'peine', if: { not: APPEL } }],
        ['oren', 'L’appel, je l’ai encore dans les bras. Pas les noms. Les temps où personne n’a répondu.', { mood: 'peine', if: APPEL }],
        ['oren', 'Vous avez gardé la main levée très longtemps, à ces moments-là. J’avais une crampe. Je n’aurais baissé les baguettes pour rien au monde.', { mood: 'peine', if: si('crue.silence', 'long') }],
        ['oren', 'On n’a pas attendu longtemps, à ces moments-là. Moi, j’y serais encore. Il fallait bien que quelqu’un passe au nom suivant.', { mood: 'peine', if: si('crue.silence', 'court') }],
        ['oren', 'Moi, c’est Oren. Si un jour il faut le crier, criez-le deux fois. Je réponds toujours en retard.', { mood: 'peine', shot: 'close', if: { not: APPEL } }],
        ['oren', 'Et le mien, je l’ai tapé moi-même, et j’ai répondu en retard. Si un jour il faut le crier, criez-le deux fois.', { mood: 'peine', shot: 'close', if: APPEL }],
      ],
    },
  } },
  'coeur.kaede.souche': { who: 'kaede', start: 'a', nodes: {
    a: {
      say: [
        ['kaede', 'Deux cent douze. J’ai compté deux fois. Il en est rentré deux cent douze.', { mood: 'épuisé' }],
        ['kaede', 'Moi comprise. C’est toi qui as insisté.', { mood: 'peine', if: si('crue.kaede', 'compte') }],
        ['hero', 'Sur combien ?'],
        ['kaede', 'Je t’ai donné le chiffre que j’ai envie de donner.', { mood: 'peine', shot: 'close' }],
        ['kaede', 'Tu vois la bosse, là, dans la boue ? C’était mon poirier.', { shot: 'wide' }],
        ['kaede', 'Tu m’as demandé s’il me retenait. C’est moi qui ai lâché.', { mood: 'peine', shot: 'close', if: si('crue.kaede', 'retient') }],
        ['kaede', 'Tu as pris la place d’à côté, cette nuit. Personne ne s’y mettait plus, depuis mon grand-père.', { mood: 'peine', shot: 'close', if: si('crue.kaede', 'assis') }],
        ['kaede', 'Tu avais raison, pour la nage. J’apprendrai. Dans un seau, pour commencer.', { mood: 'doute', if: si('crue.kaede', 'nage') }],
      ],
      pick: [
        { text: 'Il était vieux ?', to: 'vieux' },
        { text: 'Pardon, Kaede. C’est moi qui ai réveillé tout ça.', to: 'pardon' },
        { text: '[Creuser avec les mains]', to: 'creuser' },
      ],
    },
    vieux: {
      say: [
        ['kaede', 'Mon grand-père disait que c’était lui qui avait planté la maison.'],
        ['kaede', 'Je l’avais oublié dix ans. Je l’ai eu quatre jours. J’étais en colère qu’il donne d’aussi mauvaises poires.', { mood: 'peine' }],
      ],
      to: 'rapport',
    },
    pardon: {
      say: [
        ['kaede', 'Oui. C’est toi.'],
        ['kaede', 'Avant toi, je n’avais pas de chagrin. Je n’avais pas de grand-père non plus. Je ne sais pas comment on fait cette addition-là.', { mood: 'doute', shot: 'close' }],
        ['kaede', 'Ne me redemande pas pardon. Je serais obligée de répondre.'],
      ],
      to: 'rapport', do: [{ set: 'vallee.pardon' }, { bond: ['kaede', 1] }],
    },
    creuser: {
      say: [
        ['kaede', 'Arrête, tu vas te faire mal. Plus à droite.'],
        ['hero', 'Il y a une racine. Elle tient encore.'],
        ['kaede', 'Laisse-la. Elle ne sait pas que c’est fini. On ne va pas être les premiers à le lui dire.', { mood: 'peine' }],
      ],
      to: 'rapport', do: { set: 'vallee.racine' },
    },
    rapport: {
      say: [
        ['kaede', 'Il avait prévenu. Kuzuri. Par écrit, avec l’heure. Le rapport est arrivé au relais mardi. Je l’ai porté au conseil moi-même.', { mood: 'colère' }],
        ['hero', 'Vous ne l’avez pas ouvert.'],
        ['kaede', 'Je n’ouvre pas. Je porte. J’ai toujours trouvé ça honorable.', { mood: 'peine', shot: 'close' }],
        ['hero', 'Au premier examen, on m’a demandé quoi faire d’une lettre qui ment. J’avais dit que je l’ouvrirais.', { if: { is: ['isao.lettre', 'ouvrir'] } }],
        ['kaede', 'Il me l’avait dit. Je ne t’ai pas parlé de toute la soirée. Tu n’avais rien remarqué, tu mangeais.', { mood: 'peine', if: { is: ['isao.lettre', 'ouvrir'] } }],
      ],
      pick: [
        { text: 'Et maintenant ?', to: 'maintenant' },
        { text: 'Moi non plus, je n’aurais pas ouvert.', if: { not: { is: ['isao.lettre', 'ouvrir'] } }, to: 'nonplus' },
        { text: '[Lui prendre le sac des mains]', to: 'sac' },
      ],
    },
    maintenant: { say: [['kaede', 'Maintenant, j’achète un coupe-papier.', { mood: 'colère' }]], to: 'pepin', do: { set: ['kaede.plis', 'ouvre'] } },
    sac: { say: [['kaede', 'Il est vide. Rends-le-moi. Je ne sais pas quoi faire de mes bras, sinon.', { mood: 'peine', shot: 'close' }]], to: 'pepin', do: { set: ['kaede.plis', 'sac'] } },
    nonplus: { say: [['kaede', 'Je sais. C’est moi qui te l’ai appris. J’aimerais beaucoup que tu l’oublies, et j’aimerais que ce soit une façon de parler.', { mood: 'peine' }]], to: 'pepin', do: { set: ['kaede.plis', 'regret'] } },
    pepin: {
      say: [
        ['hero', 'J’ai gardé le pépin. Celui de l’autre soir.', { if: { is: ['vallee.veille', 'poire'] } }],
        ['kaede', 'Tu as gardé un pépin pendant une bataille.', { mood: 'doute', if: { is: ['vallee.veille', 'poire'] } }],
        ['kaede', 'Garde-le encore. Au sec. Moi, je le planterais trop tôt.', { mood: 'joie', shot: 'close', if: { is: ['vallee.veille', 'poire'] } }],
        ['hero', 'La dame à la rame a dit pareil. Au sec. On a cherché où, tous les trois.', { if: si('crue.porte', 'pepin') }],
        ['kaede', 'Aide-moi à me lever. On rentre. Je dois faire deux cent douze soupes.'],
      ],
    },
  } },

  'coeur.rino.veille': { who: 'rino', start: 'a', nodes: {
    a: {
      say: [
        ['rino', 'Tends les bras. Les deux. J’écris les nôtres dessus.', { mood: 'peur' }],
        ['hero', 'Ça chatouille.'],
        ['rino', 'C’est l’encre de l’hôpital. Elle tient trois semaines. On s’en sert pour marquer la jambe qu’il ne faut pas couper.', { mood: 'ruse' }],
        ['hero', 'C’est rassurant.', { mood: 'doute' }],
        ['rino', 'Kaede. Takeru. Mio. Genjirô. Isao, je n’ai plus la place pour le o. Il s’appellera Isa.', { mood: 'ruse' }],
        ['rino', 'Quand ça sonnera, là-dessous, toi, tu ne sentiras rien. Nous, si. Et si je te demande qui je suis, tu lis. Pas gentiment. Fort.', { mood: 'peur', shot: 'close' }],
        ['hero', 'Tu n’as pas écrit le tien.', { mood: 'doute' }],
        ['rino', 'Tiens. C’est vrai. On croit toujours qu’on se souviendra au moins de celui-là.', { mood: 'peine' }],
      ],
      pick: [
        { text: 'Et si c’est moi que tu oublies ?', to: 'moi' },
        { text: 'Écris-le plus gros que les autres.', to: 'gros' },
        { text: '[Prendre le pinceau et l’écrire sur son bras]', to: 'ecrire' },
      ],
    },
    moi: { say: [['rino', 'Alors présente-toi. La première fois, il m’a fallu trois minutes pour décider de te suivre. Je ferai mieux.', { mood: 'peine', shot: 'close' }]], to: 'coude', do: [{ set: ['noms.veille', 'moi'] }, { bond: ['rino', 1] }] },
    gros: { say: [['rino', 'Tu as des bras de courrier, pas de lutteur. Je fais avec la place qu’il y a.', { mood: 'joie' }]], to: 'coude', do: { set: ['noms.veille', 'gros'] } },
    ecrire: {
      say: [
        ['rino', 'Tes lettres sont affreuses.', { mood: 'joie' }],
        ['hero', 'Elles se lisent de loin.'],
        ['rino', 'Ne souffle pas dessus. Laisse sécher.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'coude', do: [{ set: ['noms.veille', 'ecrire'] }, { bond: ['rino', 1] }],
    },
    coude: {
      say: [
        ['rino', 'Il reste une place, près du coude. Donne.'],
        ['hero', 'C’est mon nom, ça.', { mood: 'doute' }],
        ['rino', 'Oui. Si tu ne peux plus parler, il faut que quelqu’un puisse te lire.', { mood: 'peur' }],
        ['hero', 'Tu repasses dessus.'],
        ['rino', 'Trois fois. C’est l’encre. Elle accroche mal, à cet endroit.', { mood: 'peine', shot: 'close' }],
        ['rino', 'Bon. Il y a quatre cents personnes dans cette cour, et j’ai plié quarante bandes. Trouve-moi une façon de faire où ça suffit.', { mood: 'épuisé', shot: 'wide' }],
      ],
    },
  } },
  'coeur.kiyose.voix': { who: 'kiyose', start: 'a', nodes: {
    a: {
      say: [
        ['kiyose', 'Je n’ai plus de voix. J’ai crié trente prénoms à des gens qui me regardaient comme un meuble. Et puis il y en a un qui s’est retourné.', { mood: 'épuisé', if: { not: NOMS } }],
        ['kiyose', 'Je n’ai plus de voix. J’ai crié trente prénoms, et tu as couru derrière chacun. Et puis il y en a un qui est venu tout seul, avec le mien.', { mood: 'épuisé', if: NOMS }],
        ['hero', 'Lequel ?'],
        ['kiyose', 'Un grand maigre, d’en face. Il m’a dit : « Kiyose. » J’ai demandé qui c’était.', { mood: 'peur' }],
        ['kiyose', 'Il m’a rendu mon nom. Je ne savais pas que je l’avais perdu.', { mood: 'peine', shot: 'close' }],
        ['hero', 'Restez ici. Je descends.'],
        ['kiyose', 'Attends. Le tien. Que quelqu’un puisse le crier, si tu tardes.', { if: { not: NOMS } }],
        ['kiyose', 'Attends. Toute la cour a crié un nom, tout à l’heure, et j’ai demandé qui c’était. C’était toi ? Redis-le. Que je puisse le crier, si tu tardes.', { mood: 'peine', if: NOMS }],
        ['hero', '{nom}.'],
      ],
      pick: [
        { text: 'Criez-le faux, je viendrai quand même.', to: 'faux' },
        { text: 'Et si je ne réponds pas ?', to: 'reponds' },
        { text: '[Lui confier ta gourde vide]', to: 'gourde' },
      ],
      do: { set: 'noms.crie' },
    },
    faux: { say: [['kiyose', 'Dix ans mariée à Kenta. Il chante à table.', { mood: 'joie' }]] },
    reponds: { say: [['kiyose', 'Je descends avec le hachoir. Je t’avais laissé deux jours, et il me reste une demi-heure.', { mood: 'ruse' }]] },
    gourde: {
      say: [
        ['kiyose', 'Elle est vide.', { mood: 'doute' }],
        ['hero', 'C’est pour avoir une raison de remonter.'],
        ['kiyose', 'C’est malin. C’est triste. Donne.', { mood: 'peine', shot: 'close' }],
      ],
      do: { bond: ['kiyose', 1] },
    },
  } },
}

export const quests = {
  'coeur.col': {
    kind: 'main', rank: 'A', title: 'Le col aux bannières', auto: true, if: { done: 'coeur.examen' },
    steps: [
      { kind: 'talk', who: 'genjiro', talk: 'coeur.genjiro.beignets', at: village(-1204, -1078, 'Feu des juges'), goal: 'Genjirô a allumé un feu. Assieds-toi dix minutes avec lui.' },
      { kind: 'go', at: village(-1238, -1076, 'Entrée du camp', { r: 5 }), goal: 'Descends au camp de la première bannière.' },
      {
        kind: 'find', goal: 'Traverse le camp avant le départ.',
        spots: [
          { at: village(-1246, -1084, 'Feu du camp'), name: 'Marmite pour deux cents', note: 'Quelqu’un a servi des bols à des places vides. Personne n’a osé les enlever, alors on mange autour.' },
          { at: village(-1256, -1074, 'Râtelier'), name: 'Outils affûtés', note: 'Des faucilles, des ciseaux, un hachoir de boucher. Cette armée était un marché, il y a trois jours.' },
          { at: village(-1264, -1086, 'Coffre aux bannières'), name: 'Bannière décousue', note: 'Le blason a été retiré point par point. À la place, des prénoms, par dizaines, et une aiguille encore enfilée.' },
        ],
      },
      { kind: 'talk', who: 'kiyose', talk: 'coeur.kiyose.bannieres', at: village(-1270, -1080, 'Pied de la hampe'), goal: 'Parle à la femme qui coud près de la hampe.' },
      { kind: 'wait', hour: 0, at: village(-1230, -1100, 'Pied du col', { r: 8 }), goal: 'Les deux camps se mettent en marche. Descends au pied du col avant le jour.' },
      { kind: 'trial', game: 'guerre', at: village(-1230, -1100, 'Pied du col', { r: 8 }), goal: 'Empêche les deux armées de se détruire au col.', with: { war: 'col' } },
      { kind: 'wait', hour: 2, at: village(-1300, -1085, 'Pierre du col', { r: 5 }), goal: 'Reste au col jusqu’à ce que les feux s’allument.' },
      { kind: 'talk', who: 'kiyose', talk: 'coeur.kiyose.silence', at: village(-1290, -1078, 'La tente debout'), goal: 'Retrouve Kiyose près de la seule tente debout.' },
    ],
    reward: [{ set: 'guerre.col' }, { xp: 200 }, { money: 60 }, { give: 'fil-rouge' }],
  },
  'coeur.rives': {
    kind: 'main', rank: 'A', title: 'La nuit des deux rives', auto: true, if: { done: 'coeur.oubli' },
    steps: [
      { kind: 'wait', hour: 1, at: village(0, 120, 'Allée de la porte', { r: 5 }), goal: 'Rinô plie des bandages depuis le matin. Rejoins-la avant le soir.' },
      { kind: 'talk', who: 'rino', talk: 'coeur.rino.rive', goal: 'Aide Rinô à préparer ses bandages.' },
      {
        kind: 'find', goal: 'Fais le tour de la berge avant la nuit.',
        spots: [
          { at: village(72, 32, 'Ponton'), name: 'Barques retournées', note: 'Gorobei a prêté ses tables pour boucher les trous. Le menu est encore écrit dessus.' },
          { at: village(56, 24, 'Parapet du deuxième pont'), name: 'Tas de pierres', note: 'Les enfants les ont triées par taille. Un mot dit « les petites, c’est pour viser à côté ».' },
          { at: village(61, 32, 'Tête du deuxième pont'), name: 'Sac de Takeru', note: 'Deux rations, deux couvertures. Il a barré la deuxième sur sa liste, puis il l’a emportée quand même.' },
        ],
      },
      { kind: 'wait', hour: 2, at: village(66, 32, 'Berge sud', { r: 5 }), goal: 'Attends la nuit sur la berge. Takeru a pris l’autre bout du pont. Il ne te connaît pas.' },
      { kind: 'trial', game: 'guerre', at: village(56, 31.4, 'Berge du deuxième pont', { r: 6 }), goal: 'Tiens le fleuve jusqu’à l’aube.', with: { war: 'rives' } },
      { kind: 'wait', hour: 0, at: village(64, 32, 'Marche de la berge', { r: 4 }), goal: 'Le jour se lève. Descends te laver les mains.' },
      { kind: 'talk', who: 'takeru', talk: 'coeur.takeru.aube', at: village(66.5, 32, 'Marche de la berge'), goal: 'Takeru s’est assis à ta droite. Écoute-le.' },
    ],
    reward: [{ set: 'guerre.rives' }, { xp: 200 }, { money: 60 }],
  },
  'coeur.vallee': {
    kind: 'main', rank: 'S', title: 'La vallée noyée', auto: true, if: { done: 'coeur.crue' },
    steps: [
      { kind: 'wait', hour: 1, at: village(24, 512, 'Pierre plate', { r: 5 }), goal: 'Rejoins Kaede sur le sentier de la vallée, à la tombée du jour.' },
      { kind: 'talk', who: 'kaede', at: village(26, 514, 'Pierre plate'), talk: 'coeur.kaede.paille', goal: 'Mange une poire avec Kaede.' },
      {
        kind: 'find', goal: 'Regarde ce que la rivière a découvert en baissant.',
        spots: [
          { at: village(72, 497, 'Lit de la rivière'), name: 'Seuils de pierre', note: 'Onze marches de porte, alignées sous la vase. Le hameau n’était pas rayé. Il était dessous.' },
          { at: village(6, 478, 'Vieux gué'), name: 'Poissons échoués', note: 'Des soldats des deux camps les remettent à l’eau, chacun de son côté, en faisant semblant de ne pas se voir.' },
          { at: village(40, 482, 'Mire des écluses'), name: 'Règle graduée', note: 'Une heure est notée au crayon, très lisible, avec « prévenir les riverains » souligné deux fois.' },
        ],
      },
      { kind: 'trial', game: 'guerre', at: village(46, 512, 'Fond de la vallée', { r: 6 }), goal: 'Sépare les deux armées, puis sauve tout le monde.', with: { war: 'crue' } },
      { kind: 'wait', hour: 0, at: village(8, 500, 'Bord du sentier', { r: 5 }), goal: 'Attends que l’eau redescende.' },
      { kind: 'talk', who: 'oren', at: village(30, 505, 'Talus au sec'), talk: 'coeur.oren.chaine', goal: 'Un tambour est assis sur le talus, trempé. Va le voir.' },
      { kind: 'talk', who: 'kaede', at: village(60, 512, 'Place du poirier'), talk: 'coeur.kaede.souche', goal: 'Kaede regarde l’endroit où était le poirier.' },
    ],
    reward: [{ set: 'guerre.crue' }, { xp: 220 }, { money: 60 }],
  },
  'coeur.noms': {
    kind: 'main', rank: 'S', title: 'La bataille des noms', auto: true, if: { done: 'coeur.descente' },
    steps: [
      { kind: 'go', at: refuge(0, 70, 'Route du Refuge', { r: 6 }), goal: 'Rejoins le Refuge. Les armées y sont déjà.' },
      { kind: 'talk', who: 'rino', at: refuge(-5, 48, 'Mur abrité'), talk: 'coeur.rino.veille', goal: 'Laisse Rinô écrire sur tes bras.' },
      {
        kind: 'find', goal: 'Apprends les noms que tu devras crier.',
        spots: [
          { at: refuge(-7, 18, 'Mur des enfants'), name: 'Traits à la craie', note: 'Des tailles d’enfants, avec les dates. Aucun prénom. Une main de grande personne a écrit « pardon » tout en bas.' },
          { at: refuge(6, 18, 'Bannière plantée'), name: 'Bannière de Kiyose', note: 'Elle a cousu les prénoms des deux camps. Il ne reste plus de tissu, alors elle a continué sur la hampe.' },
          { at: refuge(-3, 9, 'Tambour crevé'), name: 'Tambour d’Oren', note: 'Dans la peau fendue, il a glissé une liste. Son nom à lui est en dernier, avec « si possible ».' },
        ],
      },
      { kind: 'trial', game: 'guerre', at: refuge(0, 56, 'Parvis du Refuge', { r: 6 }), goal: 'À chaque coup de cloche, rends leur nom à ceux qui l’oublient.', with: { war: 'noms' } },
      { kind: 'wait', hour: 2, at: refuge(0, -4, 'Escalier de la fonderie', { r: 5 }), goal: 'Écoute. Plus personne ne se bat.' },
      { kind: 'talk', who: 'kiyose', at: refuge(4, -6, 'Première marche'), talk: 'coeur.kiyose.voix', goal: 'Kiyose garde l’escalier. Va la voir avant de descendre.' },
    ],
    reward: [{ set: 'guerre.noms' }, { xp: 240 }, { money: 60 }],
  },
}

export const items = {
  'fil-rouge': { name: 'Bobine de Kiyose', kind: 'gift', text: 'Il reste de quoi coudre quatre prénoms. Elle a dit que ça se choisissait bien.' },
}
export const foes = {}
export const secrets = {}
