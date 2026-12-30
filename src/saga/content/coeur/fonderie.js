// La fin. Sous le Refuge : l'escalier, Ikue, la cloche d'Ito, les trois fins, puis l'investiture.
// Règle propre à ce fichier : un nom pris revient quand on le dit, un nom donné ne revient pas.
const refuge = (x, z, name, more) => ({ site: 'ruin', x, z, name, ...more })
const village = (x, z, name, more) => ({ site: 'konoha', x, z, name, ...more })
const quartier = (ward, ahead, side, name, more) => ({ site: 'konoha', ward, ahead, side, name, ...more })

// Nao de retour, et les proches qui attendent en haut de l'escalier.
const NAO = 'nao-relais'
const KAEDE = 'coeur.kaede-refuge', RINO = 'coeur.rino-refuge', TAKERU = 'coeur.takeru-refuge', KIYOSE = 'coeur.kiyose-refuge'
const SANAE = 'coeur.sanae-marche', KOSEI = 'coeur.kosei-marche'
const GANTS = 'coeur.brule-papier', ITO = 'coeur.ito'

const enBas = { any: [{ active: 'coeur.descente' }, { active: 'coeur.ikue' }, { active: 'coeur.cloche' }] }
const fete = { active: 'coeur.investiture' }
const fin = (v) => ({ is: ['coeur.fin', v] })
const rompre = fin('rompre'), garder = fin('garder'), porter = fin('porter')
const retrouve = { flag: 'liens.takeru.retour' }, perdu = { not: 'liens.takeru.retour' }
// Ce qui attend encore le héros avant le choix. Après, « porter » referme toutes les quêtes de lien et annexes,
// « rompre » celles où quelqu'un cherche ce que la cloche vient de lui rendre.
const LIENS = ['kaede', 'rino', 'takeru', 'nao', 'neri', 'dogo', 'sena', 'hisa'].map((id) => 'liens.' + id)
const SERVICES = ['tabouret', 'silence', 'robe', 'tama', 'prets', 'lettres', 'banquet', 'fete'].map((id) => 'feuille.a-' + id)
// Le lendemain de la bataille des noms (src/saga/guerres/noms), et ce que le héros y a dit.
const lendemain = (fait, v) => ({ all: [{ active: 'coeur.cloche' }, ...(v ? [{ is: [fait, v] }] : [{ flag: fait }, { not: { is: [fait, 'non'] } }])] })
const enCours = (list) => ({ any: list.map((id) => ({ active: id })) })
const lien = (id) => ({ active: 'liens.' + id })
const muets = { any: [...LIENS, ...SERVICES].map((id) => ({ not: { any: [{ active: id }, { done: id }] } })) }
const attendu = { any: [enCours(LIENS), enCours(SERVICES), muets] }

export const people = {
  [KAEDE]: { as: 'kaede', at: refuge(3.6, 47, 'Haut de l’escalier'), if: enBas, chat: [{ talk: 'coeur.kaede.attente' }] },
  [RINO]: { as: 'rino', at: refuge(-3.6, 45, 'Mur au soleil'), if: enBas, chat: [{ talk: 'coeur.rino.attente' }] },
  [TAKERU]: { as: 'takeru', at: refuge(4.2, 42, 'Pan de toit'), if: enBas, chat: [{ talk: 'coeur.takeru.attente' }] },
  [KIYOSE]: { as: 'kiyose', at: refuge(-4.4, 41, 'Hampe plantée'), if: { active: 'coeur.cloche' }, chat: [{ if: { flag: 'noms.kenta' }, talk: 'coeur.kiyose.verifie' }] },
  [SANAE]: { as: 'ame.sanae', at: quartier('bazaar', -3, 6, 'Allée des seaux'), if: fete },
  [KOSEI]: { as: 'ame.kosei', at: quartier('bazaar', -3, 9.5, 'Allée des seaux'), if: fete, chat: [{ talk: 'coeur.kosei.soleil' }] },
  [GANTS]: {
    name: 'L’homme aux gants de cire', role: 'Brûleur de papiers', body: { kind: 9, seed: 12 },
    voice: 'Fatigué, courtois, professionnel. S’excuse de déranger, puis dérange.',
  },
  [ITO]: {
    name: 'Ito', role: 'Dix-sept ans, brancardière', body: { kind: 5, seed: 17 },
    voice: 'Finit les phrases des autres, et les finit mieux. Chante fort et faux.',
  },
}

// Ikue raconte le douzième blessé d'Ito ; le héros a ramené le douzième de la bataille.
const douzieme = { all: [{ flag: 'noms.douze' }, { is: ['ito.question', 'chant'] }] }

export const talks = {
  // Hors quête
  'coeur.kaede.attente': { who: KAEDE, start: 'a', nodes: {
    a: { say: [
      [KAEDE, 'Six cent douze. Six cent treize.'],
      ['hero', 'Vous comptez quoi ?'],
      [KAEDE, 'Rien. Je compte. Six cent… voilà, bravo.', { mood: 'colère' }],
    ] },
  } },
  'coeur.rino.attente': { who: RINO, start: [{ if: lendemain('noms.tokue'), to: 'tokue' }, 'a'], nodes: {
    tokue: { say: [
      [RINO, 'Tokue m’a rendu sa bande. Lavée, repassée, pliée en quatre. Elle l’a bercée toute la nuit.', { mood: 'peine' }],
      [RINO, 'Elle dit que tu l’as appelée trop tôt. Et que tu as bien fait. Dans cet ordre, je lui ai fait répéter.', { mood: 'doute', if: { is: ['noms.tokue', 'dire'] } }],
      [RINO, 'Elle dit que quelqu’un s’est assis dans l’herbe, à côté d’elle, sans rien demander. Elle voulait savoir si j’en avais d’autres, des comme ça.', { mood: 'joie', if: { is: ['noms.tokue', 'assis'] } }],
      [RINO, 'Tu lui avais dit que quelqu’un la cherchait. Elle m’a demandé qui. J’ai répondu : moi. Il me manquait des bras.', { mood: 'ruse', if: { is: ['noms.tokue', 'cherche'] } }],
      [RINO, 'Elle dit que tu lui as gardé son nom toute une soirée, et que tu le lui as rendu sans un pli. J’ai dit que ça ne te ressemblait pas.', { mood: 'ruse', if: { is: ['noms.tokue', 'garde'] } }],
      ['hero', 'Elle va où, maintenant ?'],
      [RINO, 'Nulle part. Il y a des gens qui pleurent, et elle a deux bras. Elle a dit : ça tombe bien.', { mood: 'joie', shot: 'close' }],
    ] },
    a: { say: [
      [RINO, 'Trois bandes propres et une mauvaise impression.', { mood: 'doute' }],
      ['hero', 'Tu commences par quoi ?'],
      [RINO, 'Les bandes. On peut les plier.', { mood: 'peur' }],
    ] },
  } },
  'coeur.takeru.attente': { who: TAKERU, start: [...['fort', 'rire', 'peur', 'cote'].map((v) => ({ if: lendemain('noms.takeru', v), to: v })), 'a'], nodes: {
    // Hier, sans son nom, il a demandé comment il était. Il s'en tient à la réponse.
    fort: { say: [
      [TAKERU, 'Je surveille le toit ! Rien à signaler !', { mood: 'joie' }],
      ['hero', 'Je suis à un mètre.'],
      [TAKERU, 'Hier, tu m’as dit que je parlais fort. Pendant une minute, je n’ai rien su d’autre sur moi. Je m’y suis attaché.', { mood: 'ruse' }],
    ] },
    rire: { say: [
      [TAKERU, 'Et le sabotier dit : après vous !', { mood: 'joie' }],
      ['hero', 'Tu l’as déjà racontée hier.'],
      [TAKERU, 'Hier, elle a servi. Ce matin, ils se la racontent d’une tente à l’autre. Tu avais dit que je faisais rire. J’avais seulement une nuit d’avance.', { mood: 'ruse' }],
    ] },
    peur: { say: [
      [TAKERU, 'Tu aurais pu dire que j’étais grand. Ou beau. Tu as dit : il a peur qu’on l’oublie.', { mood: 'doute' }],
      ['hero', 'C’était faux ?'],
      [TAKERU, 'Dix personnes ont dit mon nom, en rond, chacune à son tour. Vers le troisième tour, ça allait mieux. Ne le répète pas.', { mood: 'peine', shot: 'close' }],
    ] },
    cote: { say: [
      ['hero', 'Tu es sur mon pied.', { mood: 'doute' }],
      [TAKERU, 'Je suis à ta droite. Hier, avec mon nom, c’est tout ce qui m’est revenu : de quel côté je me mets.', { mood: 'ruse' }],
      [TAKERU, 'Hier soir, on m’a prêté la gauche, le temps d’une ronde. J’ai demandé si je pouvais la garder. On m’a tiré la langue.', { mood: 'joie' }],
    ] },
    a: { say: [
      [TAKERU, 'Je surveille le toit.'],
      ['hero', 'Il en manque la moitié.'],
      [TAKERU, 'Voilà. Je surveille l’autre. Il faut bien que quelqu’un s’attache à celle-là.', { mood: 'ruse' }],
    ] },
  } },
  // Kenta était le mari de Kiyose. Un garçon d'en face porte le même prénom, et elle l'avait sauté.
  'coeur.kiyose.verifie': { who: KIYOSE, start: 'a', nodes: {
    a: { say: [
      [KIYOSE, 'Kenta !', { mood: 'doute' }],
      ['hero', 'Il y a un problème ?', { mood: 'peur' }],
      [KIYOSE, 'Non, rien, petit ! Je vérifiais ! Continue, avec ton bois !', { mood: 'joie' }],
      [KIYOSE, 'Celui-là, sur la hampe, je l’avais sauté. Je pensais que ce prénom, je l’avais assez crié.', { mood: 'peine', shot: 'close' }],
      [KIYOSE, 'Tu l’as appelé à ma place, et il s’est retourné, comme n’importe qui. Je recommence toutes les dix minutes. Il me croit un peu folle.', { mood: 'joie' }],
    ] },
  } },
  'coeur.kosei.soleil': { who: KOSEI, start: 'a', nodes: {
    a: { say: [
      [KOSEI, 'Quarante parapluies à livrer, et pas un nuage. J’ai l’air malin.', { mood: 'joie' }],
      ['hero', 'Ça peut changer.'],
      [KOSEI, 'On me dit ça depuis ce matin. Par gentillesse.', { mood: 'ruse' }],
    ] },
  } },

  // ————— Sous les petits lits —————
  'coeur.kaede.corde': { who: 'kaede', start: 'a', nodes: {
    a: {
      say: [
        ['kaede', 'Quarante mètres de corde. Deux lampes. Neuf pains.'],
        ['hero', 'On est deux à descendre.'],
        ['kaede', 'J’ai compté large.', { mood: 'doute' }],
        ['hero', 'Et votre mère ?'],
        ['kaede', 'Elle a ouvert avant que je frappe. Elle m’a regardée manger pendant une heure, et puis elle a dit : « Tu as du monde à nourrir. File. »', { mood: 'joie' }],
        [NAO, 'Un pour toi, un pour moi, sept pour ses nerfs.', { mood: 'ruse' }],
        ['shinobi.tenten', 'Nao, pose deux doigts ici. Tu sens quelque chose ?'],
        [NAO, 'Tu as tiré deux fois. Mais il y a quarante mètres de corde en tas par terre !', { mood: 'doute' }],
        ['shinobi.tenten', 'J’ai passé un fil d’acier dans la tresse. Même en bas, vous pourrez parler à Kaede. Mettez-vous d’accord sur les signaux.', { mood: 'joie' }],
        ['kaede', 'Le comptoir est fermé. J’ai mis un écriteau.'],
        ['hero', 'Vous ne fermez jamais.', { mood: 'doute' }],
        ['kaede', '« Je reviens. » Je n’ai pas su quoi écrire après.', { mood: 'peur', shot: 'close' }],
      ],
      pick: [
        { text: 'Restez au chaud. On vous racontera.', to: 'chaud' },
        { text: 'Mettez l’heure. Les clients adorent ça.', to: 'heure' },
        { text: '[Prendre la corde et lui en donner un bout]', to: 'bout' },
      ],
    },
    chaud: {
      say: [
        ['kaede', 'Vingt ans que j’envoie des gens sur les routes en leur disant : attention à la marche. De loin.', { mood: 'peine' }],
        ['kaede', 'Celle-là, je veux la voir.', { mood: 'colère' }],
      ],
      to: 'lieu',
    },
    heure: {
      say: [
        ['kaede', 'L’heure, je l’aurais inventée.', { mood: 'peine' }],
        ['hero', 'On n’invente pas une heure. C’est vous qui dites ça.'],
        ['kaede', 'Donc pas d’heure.', { mood: 'ruse' }],
      ],
      to: 'lieu',
    },
    bout: {
      say: [
        ['kaede', 'C’est le bout où on ne voit rien.', { mood: 'peur' }],
        [NAO, 'C’est celui que je voulais.', { mood: 'joie' }],
        ['kaede', 'Il est pris.'],
      ],
      to: 'lieu', do: { bond: ['kaede', 1] },
    },
    lieu: {
      say: [
        ['kaede', 'Le Refuge. On y logeait les enfants de la guerre. J’ai cherché la souche hier soir. Il n’y en a pas.', { mood: 'doute' }],
        ['hero', 'Pas une seule lettre ?'],
        ['kaede', 'Trente enfants, et jamais une carte de vœux. J’ai dû trouver que ça raccourcissait la tournée.', { mood: 'peine', shot: 'close' }],
        [NAO, 'Moi, j’aurais écrit. Des bêtises. Avec des dessins.', { mood: 'peine' }],
        ['kaede', 'En haut de cet escalier, je fais quoi ? Dis-le-moi. Je ne sais pas attendre sans consigne.', { mood: 'peur' }],
      ],
      pick: [
        { text: 'Tenez la corde.', to: 'tenir' },
        { text: 'Comptez-nous.', to: 'compter' },
        { text: 'Mangez un pain et pensez à autre chose.', to: 'pain' },
      ],
    },
    tenir: { say: [['kaede', 'Si elle ne pèse plus rien, je descends. Et je serai désagréable avec tout le monde, y compris les murs.', { mood: 'ruse' }]], do: { set: ['coeur.corde', 'tenir'] } },
    compter: { say: [['kaede', 'Deux qui descendent. J’attends deux. Je n’accepte pas d’arrondi.', { shot: 'close' }]], do: { set: ['coeur.corde', 'compter'] } },
    pain: { say: [['kaede', 'Je peux faire la moitié de ça.', { mood: 'peine' }]], do: { set: ['coeur.corde', 'pain'] } },
  } },

  'coeur.gants.intro': { who: GANTS, start: 'a', nodes: {
    a: {
      say: [
        [GANTS, 'Trois salles, et vous avez claqué toutes les portes.', { mood: 'épuisé' }],
        [NAO, 'Les mains en bougie. C’est lui.', { mood: 'peur' }],
        ['hero', 'Vous avez brûlé une lettre, dans la forêt. Page par page.', { mood: 'colère' }],
        [GANTS, 'En lisant. Il faut bien que quelqu’un lise une fois. C’est le minimum.', { mood: 'peine' }],
      ],
      pick: [
        { text: 'Elle était pour moi.', to: 'moi' },
        { text: 'Qui vous paie encore ?', to: 'paie' },
        { text: '[Avancer d’un pas]', to: 'pas' },
      ],
    },
    moi: { say: [[GANTS, '« Six ans, une clochette au poignet. » Elle était bien tournée. Je vous demande pardon pour la fin.', { mood: 'peine', shot: 'close' }]], to: 'non' },
    paie: {
      say: [
        [GANTS, 'Personne. On me réglait le premier du mois. Nous sommes le quatre.', { mood: 'ruse' }],
        ['hero', 'Et vous continuez.'],
        [GANTS, 'Mon contrat ne dit pas comment on arrête.', { mood: 'épuisé' }],
      ],
      to: 'non',
    },
    pas: { say: [[GANTS, 'Vous avez raison. On bavarde trop, dans ce métier.', { mood: 'épuisé' }]], to: 'non' },
    non: {
      say: [
        [GANTS, 'Il reste un carnet, au fond. C’est le dernier papier. Ensuite, je prends ma retraite. Écartez-vous, je vous prie.'],
        ['hero', 'Non.'],
        [GANTS, 'J’aurais été un peu déçu.', { mood: 'ruse' }],
      ],
    },
  } },
  'coeur.gants.assis': { who: GANTS, start: 'a', nodes: {
    a: {
      say: [
        [GANTS, 'Doucement. J’ai soixante ans. J’en avais cinquante ce matin.', { mood: 'épuisé' }],
        [NAO, 'C’est quoi, ton nom ?'],
        [GANTS, 'Fondu. C’était dans le prix. Quelqu’un que personne ne connaît, on ne l’arrête pas. On ne l’invite pas non plus.', { mood: 'peine' }],
        ['hero', 'Ce carnet, vous aviez dix ans pour le brûler.', { mood: 'doute' }],
        [GANTS, 'Elle le lit tout haut, la nuit. Je m’assois dans l’escalier. Page douze, c’est moi.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: 'Et vous alliez mettre le feu à la page douze.', to: 'feu' },
        { text: '[L’asseoir contre le mur, à portée de voix]', to: 'asseoir' },
        { text: 'Je lui demanderai de la lire plus fort.', to: 'fort' },
      ],
    },
    feu: { say: [[GANTS, 'Je voulais que ça s’arrête, ou qu’on m’arrête. J’ai ma réponse. Elle est dans le genou.', { mood: 'épuisé' }]] },
    asseoir: {
      say: [
        [GANTS, 'D’ici, on entend très bien. Vous êtes du métier ?', { mood: 'doute' }],
        ['hero', 'Courrier.'],
        [GANTS, 'Ah. L’autre bout du métier.', { mood: 'ruse' }],
      ],
    },
    fort: {
      say: [
        [GANTS, 'Ne la dérangez pas pour moi.', { mood: 'peine' }],
        [GANTS, 'Un tout petit peu plus fort, alors.', { mood: 'joie', shot: 'close' }],
      ],
    },
  } },
  'coeur.gants.debout': { who: GANTS, start: 'a', nodes: {
    a: { say: [
      [GANTS, 'Relevez-vous. Je ne brûle pas les gens. Seulement ce qu’ils ont écrit.'],
      [GANTS, 'Prenez votre temps. Personne ne m’attend.', { mood: 'épuisé' }],
    ] },
  } },

  'coeur.nao.assis': { who: NAO, start: 'a', nodes: {
    a: {
      say: [
        [NAO, 'Attends. Je m’assois.', { mood: 'peur' }],
        ['hero', 'Toi ?', { mood: 'doute' }],
        [NAO, 'Regarde bien. Je suis assis et je vais dire la vérité. Note la date, on ne me reverra plus comme ça.', { mood: 'ruse' }],
        [NAO, 'D’abord, les trois salles. Tu les as passées comme une lettre. J’ai fait semblant d’éternuer pour ne pas applaudir.', { mood: 'joie', if: { is: ['epreuve.coeur.descente', 3] } }],
        [NAO, 'D’abord, les trois salles. On ne racontera jamais les trois salles.', { mood: 'ruse', if: { is: ['epreuve.coeur.descente', 1] } }],
        ['hero', 'Ce n’est pas ça que tu voulais dire.'],
        [NAO, 'La nuit du pont. Tu m’as couru après. J’ai failli tomber exprès.', { mood: 'peine', if: { is: ['chapitre.5', 'chase'] } }],
        [NAO, 'La nuit du pont. Tu n’as pas couru, tu as écouté. J’ai ralenti, pour que ça dure.', { mood: 'peine', if: { is: ['chapitre.5', 'listen'] } }],
        [NAO, 'Les quarante enveloppes, là. Quelqu’un s’est donné quarante fois plus de mal que moi pour te le dire.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: 'Toi, tu me l’as dit en marchant. C’était mieux.', to: 'mieux' },
        { text: 'Je t’en ai voulu trois jours.', to: 'trois' },
        { text: '[S’asseoir à sa droite]', to: 'droite' },
      ],
    },
    mieux: {
      say: [
        [NAO, 'Je n’en ai dit que la moitié.'],
        ['hero', 'La bonne moitié.'],
        [NAO, 'Arrête, je suis assis, je n’ai nulle part où aller.', { mood: 'joie' }],
      ],
      to: 'question', do: { bond: ['nao', 1] },
    },
    trois: {
      say: [
        [NAO, 'Trois jours ? Tu aurais pu me le dire.', { mood: 'colère' }],
        ['hero', 'Tu n’étais pas là.'],
        [NAO, 'Ah. Oui.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'question',
    },
    droite: { say: [[NAO, 'À droite. Tu m’as laissé ma place.', { mood: 'peine', shot: 'close' }]], to: 'question', do: { bond: ['nao', 1] } },
    question: {
      say: [[NAO, 'Bon. Si ça tourne mal, en bas, on fait quoi ?', { mood: 'peur' }]],
      pick: [
        { text: 'On remonte à deux.', to: 'deux' },
        { text: 'Toi, tu remontes. Il y a une lampe allumée pour toi.', to: 'toi' },
        { text: 'On improvise. C’est notre seul talent.', to: 'improvise' },
      ],
    },
    deux: {
      say: [
        [NAO, 'À deux. Répète, que tu ne puisses pas dire que j’ai mal entendu.'],
        ['hero', 'À deux.', { shot: 'close' }],
      ],
      to: 'grille', do: { set: ['coeur.promesse-nao', 'deux'] },
    },
    toi: { say: [[NAO, 'C’est exactement la réponse que je craignais. Je vais te surveiller comme du lait.', { mood: 'colère' }]], to: 'grille', do: { set: ['coeur.promesse-nao', 'toi'] } },
    improvise: { say: [[NAO, 'On n’a même pas celui-là. On a terminé un exposé sur les ponts en parlant de canards.', { mood: 'joie' }]], to: 'grille', do: { set: ['coeur.promesse-nao', 'improvise'] } },
    grille: {
      say: [
        [NAO, 'Chut. Derrière la grille.', { mood: 'peur', shot: 'wide' }],
        ['hero', 'Quelqu’un lit.'],
        [NAO, 'De dos. Comme une liste de courses.', { mood: 'doute' }],
        ['ikue', 'Page soixante-quatre. Nao. Une gourde cabossée.', { shot: 'wide' }],
        [NAO, 'Elle l’a bien dit. C’est ça qui est horrible, elle l’a très bien dit.', { mood: 'peur', shot: 'close' }],
        ['hero', 'Et ça, au-dessus ? C’est elle aussi ?', { mood: 'doute' }],
        [NAO, 'Non. Ça, c’est un tambour.', { mood: 'peur' }],
        [KAEDE, 'Remontez ! Il y a des bannières plein la plaine, et j’ai arrêté de compter !', { mood: 'peur' }],
      ],
    },
  } },

  // ————— Jeudi —————
  // Première scène majeure. Ikue veut qu'on défasse la chambre, et qu'on l'arrête. Nao veut une raison de la haïr.
  'coeur.ikue.page': { who: 'ikue', start: 'a', nodes: {
    a: {
      say: [
        ['ikue', 'Vous avez pris l’escalier de gauche. Il manque une marche. J’aurais dû mettre un mot.'],
        [NAO, 'On l’a trouvée.', { mood: 'épuisé' }],
        ['ikue', 'Et vous avez sonné six fois. Soit vous êtes en colère, soit vous n’entendez pas.', { mood: 'doute' }],
        ['hero', 'Les deux.', { mood: 'colère' }],
        ['ikue', 'Alors je devrais vous connaître. Comment vous appelez-vous ?', { mood: 'doute' }],
        ['hero', '{nom}.'],
        ['ikue', 'Page soixante-deux.', { mood: 'peine', shot: 'close' }],
        [NAO, 'Elle n’a même pas ouvert le carnet.', { mood: 'peur' }],
        ['ikue', 'Un manteau bleu, six ans, deux boutons dépareillés. Je vous lis tous les soirs. Je ne vous imaginais pas avec des sandales pareilles.', { mood: 'peine' }],
      ],
      pick: [
        { text: 'J’ai grandi. Sans vous demander la permission.', to: 'grandi' },
        { text: '[Montrer les noms écrits sur tes bras]', to: 'bras' },
        { text: 'Les six fois, c’est Nao. Il aime la chaînette.', to: 'clic' },
      ],
    },
    grandi: {
      say: [
        ['ikue', 'Je sais. J’ai compté vos anniversaires. La première année, je me suis trompée, je vous ai laissé six ans.', { mood: 'peine' }],
        ['hero', 'Il y a une chambre vide, là d’où je viens. Ils essaient de la louer.', { mood: 'colère', if: { flag: 'ame.sait' } }],
        ['ikue', 'Je sais qu’elle est vide. C’est moi qui l’ai vidée.', { mood: 'peine', shot: 'close', if: { flag: 'ame.sait' } }],
      ],
      to: 'savoir', do: { set: ['ikue.page', 'grandi'] },
    },
    bras: {
      say: [
        ['ikue', 'Qui a écrit ça ?', { mood: 'doute' }],
        ['hero', 'Quelqu’un qui avait peur d’oublier. Pendant que votre cloche sonnait.', { mood: 'colère' }],
        ['ikue', 'J’ai entendu leur tambour au douzième coup. J’ai continué.', { mood: 'peine', shot: 'close' }],
        [NAO, 'Elle le dit. Elle le dit comme ça.', { mood: 'colère' }],
      ],
      to: 'savoir', do: { set: ['ikue.page', 'bras'] },
    },
    clic: {
      say: [
        [NAO, 'Ça fait un petit clic.', { mood: 'ruse' }],
        ['ikue', 'C’est moi qui ai fait le clic. Merci. Personne ne le remarque.', { mood: 'joie' }],
        [NAO, 'Ne soyez pas gentille. J’ai préparé un discours.', { mood: 'colère' }],
      ],
      to: 'savoir', do: { set: ['ikue.page', 'clic'] },
    },
    savoir: {
      say: [
        ['ikue', 'Pendant dix ans, une seule personne au monde a su que vous aviez disparu. J’en suis désolée. C’était moi.', { mood: 'peine', shot: 'close' }],
        [NAO, 'Et la mienne, de page ? Il y a quoi, dessus ?', { mood: 'colère' }],
        ['ikue', 'Une gourde. Elle a mis longtemps à fondre. Elle faisait glou.', { mood: 'peine' }],
        [NAO, 'Seulement dans les escaliers.', { mood: 'peine' }],
        ['hero', 'Vous saviez qu’on était vivants.', { mood: 'colère' }],
        ['ikue', 'Pour vous, oui. On m’a apporté un petit manteau. J’ai demandé pourquoi il était tiède.', { mood: 'peine', shot: 'close' }],
        ['hero', 'Et qu’est-ce qu’on vous a répondu ?'],
        ['ikue', '« Merci. »', { mood: 'peine' }],
      ],
      to: 'plat',
    },
    plat: {
      say: [
        ['ikue', 'Asseyez-vous. J’ai fait des gâteaux. Je n’en avais pas fait depuis dix ans, j’ai perdu la main pour le sucre.'],
        ['hero', 'Isao m’a dit : pas de gâteaux.', { mood: 'doute' }],
        ['ikue', 'Il se souvient du plat.', { mood: 'peine', shot: 'close' }],
        [NAO, 'Quel plat ?'],
        ['hero', 'Laisse.', { mood: 'peine' }],
      ],
      pick: [
        { text: '[Prendre un gâteau]', to: 'mange' },
        { text: '[Repousser le plat]', to: 'repousse' },
        { text: 'Portez-les à l’homme de l’escalier. Il écoute la page douze.', to: 'douze' },
      ],
    },
    mange: {
      say: [
        ['hero', 'C’est du sel.'],
        ['ikue', 'Oui. J’ai confondu les pots. Je m’en suis aperçue avant de les cuire. Je voulais surtout l’odeur.', { mood: 'peine' }],
        [NAO, 'Donne quand même. On n’a rien mangé depuis la guerre.', { mood: 'épuisé' }],
      ],
      to: 'rideau', do: { set: ['ikue.plat', 'mange'] },
    },
    repousse: {
      say: [
        ['ikue', 'Vous avez raison. À votre place, je ne mangerais pas à ma table.'],
        [NAO, 'Moi, j’avais faim, mais d’accord.', { mood: 'épuisé' }],
      ],
      to: 'rideau', do: { set: ['ikue.plat', 'repousse'] },
    },
    douze: {
      say: [
        ['ikue', 'Je sais qu’il est là. Je la lis un peu plus fort.', { mood: 'joie' }],
        [NAO, 'Vous le saviez, et vous ne l’avez jamais invité à entrer ?', { mood: 'doute' }],
        ['ikue', 'J’avais peur qu’il arrête de venir.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'rideau', do: { set: ['ikue.plat', 'douze'] },
    },
    rideau: {
      say: [
        ['ikue', 'J’ai un service à vous demander. Vous direz non, mais je préfère avoir demandé.', { mood: 'peur' }],
        ['ikue', 'Derrière ce rideau, c’est la chambre de ma fille. Le lendemain, j’ai rangé. Tout, au carré. Je voulais bien faire.', { mood: 'peine' }],
        ['hero', 'On m’a appris à ne jamais ranger une chambre.', { mood: 'doute' }],
        ['ikue', 'Quelqu’un qui vous aime bien.', { mood: 'peine', shot: 'close' }],
        ['ikue', 'Maintenant, elle n’est plus à personne. Remettez-la en désordre. Moi, je n’y arrive pas. Je plie.', { mood: 'peine' }],
        [NAO, 'On était venus pour se battre.', { mood: 'doute' }],
        ['ikue', 'Nous le ferons après. Je vous préviendrai.'],
      ],
    },
  } },

  'coeur.ikue.tabouret': { who: 'ikue', start: 'a', nodes: {
    a: {
      say: [
        ['ikue', 'Aïe.', { mood: 'doute' }],
        ['ikue', 'Le tabouret. En plein passage.', { mood: 'peine', shot: 'close' }],
        [NAO, 'Pardon, c’est moi, je peux le…', { mood: 'peur' }],
        ['ikue', 'Si vous y touchez, je vous assomme.'],
        ['hero', 'Recule, Nao.', { mood: 'ruse' }],
      ],
      pick: [
        { text: 'Et le jeudi, elle est revenue ?', to: 'jeudi' },
        { text: 'Elle chante vraiment comme ça ?', to: 'chant' },
        { text: '[S’asseoir sur le tabouret]', to: 'bancal' },
      ],
    },
    jeudi: {
      say: [
        ['ikue', 'Un officier est venu. Il avait ciré ses bottes. Celles d’Ito étaient encore contre le poêle, et j’ai pensé : il va falloir les…', { mood: 'peine' }],
        [NAO, '… ranger.', { mood: 'peine' }],
      ],
      to: 'merci', do: { set: ['ito.question', 'jeudi'] },
    },
    chant: {
      say: [
        ['ikue', 'Comme une charnière. Dans la fumée, les blessés la suivaient à l’oreille. Elle en a ramené onze. Le douzième était trop loin pour…', { mood: 'peine' }],
        [NAO, '… l’entendre.', { mood: 'peine' }],
      ],
      to: 'merci', do: { set: ['ito.question', 'chant'] },
    },
    bancal: {
      say: [
        ['hero', 'Il est bancal.'],
        ['ikue', 'C’est elle qui l’a fait. Elle disait que sur un tabouret droit, on finit toujours par…', { mood: 'peine' }],
        [NAO, '… s’endormir ?', { mood: 'doute' }],
      ],
      to: 'merci', do: { set: ['ito.question', 'bancal'] },
    },
    merci: {
      say: [
        ['ikue', 'Merci. Elle faisait ça. Elle finissait mes phrases.', { mood: 'peine', shot: 'close' }],
        ['hero', 'Ce soir aussi, il y en avait un trop loin. Contre les roches. Il est rentré.', { if: douzieme }],
        ['ikue', 'Vous avez crié plus fort ?', { mood: 'doute', if: douzieme }],
        ['hero', 'Non. J’ai marché jusqu’à lui.', { if: douzieme }],
        ['ikue', 'Elle disait qu’un nom, quand ça ne s’entend pas, ça se…', { mood: 'peine', if: douzieme }],
        [NAO, '… porte.', { mood: 'peine', shot: 'close', if: douzieme }],
        ['hero', 'Il y a trente petits lits, là-haut.'],
        ['ikue', 'Ils pleuraient, la nuit. Je leur ai fondu une clochette, avec ce qu’ils avaient. Un ruban, un bouton de leur mère.', { mood: 'peine' }],
        ['ikue', 'Ils ont dormi. Au matin, ils ont demandé du pain. Plus leur mère.', { shot: 'close' }],
        [NAO, 'Et vous avez trouvé ça bien.', { mood: 'colère' }],
        ['ikue', 'J’ai pleuré de joie. La semaine suivante, cinq conseils m’avaient écrit.', { mood: 'épuisé' }],
        ['hero', 'Et vous leur avez dit oui.'],
        ['ikue', 'Restez jusqu’au matin. Je lis toute la nuit. Vous saurez au moins de qui vous parlez.'],
      ],
    },
  } },

  // Seconde scène majeure. Ikue a une journée pour oublier sa fille, et elle espère qu'on l'en empêchera.
  'coeur.ikue.lecture': { who: 'ikue', start: 'a', nodes: {
    a: {
      say: [
        ['ikue', 'Page soixante-trois. Le garçon aux anguilles. Je n’ai jamais eu son prénom. J’ai mis ce qu’on savait.', { mood: 'épuisé' }],
        [NAO, 'Elle s’est excusée deux fois d’avoir avalé une syllabe.', { mood: 'épuisé' }],
        ['ikue', 'Page soixante-quatre. Nao.'],
        [NAO, 'Présent.', { mood: 'doute' }],
        ['ikue', 'D’habitude, personne ne répond.', { mood: 'peine', shot: 'close' }],
        ['ikue', 'Page soixante-deux, j’ai corrigé l’âge. J’avais laissé six. J’ai mis seize. Il m’a fallu gratter un peu.', { mood: 'peine', if: { is: ['ikue.page', 'grandi'] } }],
        ['ikue', 'Vous avez dormi une heure, page neuf cents. Vos bras dépassaient. J’ai lu ceux-là aussi, tout bas, pour ne pas en oublier.', { mood: 'peine', if: { is: ['ikue.page', 'bras'] } }],
        [NAO, 'J’ai refait le clic, vers minuit. Elle a dit « entrez » sans lever les yeux. J’étais déjà dedans.', { mood: 'joie', if: { is: ['ikue.page', 'clic'] } }],
        [NAO, 'Elle a refait des gâteaux entre deux pages. Avec le bon pot. Il t’en reste un demi. J’ai été très fort.', { mood: 'joie', if: { is: ['ikue.plat', 'mange'] } }],
        ['ikue', 'Le plat est toujours là. Je ne l’ai pas poussé vers vous. J’ai seulement ôté le torchon.', { mood: 'doute', if: { is: ['ikue.plat', 'repousse'] } }],
        [NAO, 'L’homme de l’escalier est entré, à la page douze. Il s’est assis au bout du banc. Il a mangé un gâteau au sel, et il a dit : délicieux.', { mood: 'peine', if: { is: ['ikue.plat', 'douze'] } }],
        ['ikue', 'Voilà. C’est la fin. Quel jour sommes-nous ?'],
        [NAO, 'Jeudi.'],
        ['ikue', 'Ah.', { mood: 'peur', shot: 'wide' }],
      ],
      to: 'lettre',
    },
    lettre: {
      say: [
        ['hero', 'Il y a quarante enveloppes à mon nom, dans l’escalier. Qui les a écrites ?', { mood: 'doute' }],
        ['ikue', 'Gensai. Mon élève. Il dormait sous cette étagère. Il voulait vous prévenir, j’ai dit non. Il s’est entraîné quand même.', { mood: 'peine' }],
        ['ikue', 'Vous l’avez connu au fond de l’eau. Il a dû se faire appeler l’Accordeur. Son prénom le fait rougir.', { mood: 'joie', if: { flag: 'cloche.ame' } }],
        ['hero', 'Et il a posté la quarante et unième.'],
        ['ikue', 'C’est la seule fois où il m’a désobéi. J’en suis très fière. Je ne lui ai jamais écrit pour le lui dire.', { mood: 'peine', shot: 'close' }],
        [NAO, 'On connaît un bon relais.', { mood: 'ruse' }],
      ],
      to: 'trous',
    },
    trous: {
      say: [
        ['ikue', 'Vous avez fait taire les cinq. Il reste les trous. Une chaise, un bol, une chambre qu’on loue. Les gens se cognent dedans, puis ils cousent des bannières.', { mood: 'peine' }],
        ['hero', 'Hier, vous avez frappé la grande. Là-haut, ils ne savaient plus leur propre nom.', { mood: 'colère' }],
        ['ikue', 'Ils se battaient au-dessus des petits lits. Je voulais que ça s’arrête. J’ai frappé du dehors, au marteau. Quinze fois.', { mood: 'peine' }],
        ['ikue', 'Ça ne tient pas. Vous leur avez tout rendu en criant. Il lui faut son battant.'],
        [NAO, 'La petite. Dans la manche.', { mood: 'peur' }],
        ['ikue', 'C’est celle d’Ito. J’ai accordé les cinq autres sur elle, à l’oreille. Si elle parle, elles répondent. Plus de trous. Plus de chaise. Personne ne cherche personne.'],
        ['hero', 'Et vous, vous oubliez Ito.', { mood: 'doute' }],
        ['ikue', 'Oui.', { mood: 'peur', shot: 'close' }],
        ['ikue', 'Dix ans que je prends ce marteau, chaque soir, et que je le repose. Hier, c’était pour eux. Elle avait dit jeudi. Aujourd’hui, pour moi, je crois que je peux.', { mood: 'peine' }],
      ],
      pick: [
        { text: 'Un bol lavé tous les soirs. C’est comme ça que j’ai retrouvé Nao.', to: 'bol' },
        { text: 'Vous tremblez.', to: 'tremble' },
        { text: '[Se placer entre elle et la cloche]', to: 'entre' },
      ],
    },
    bol: {
      say: [
        ['ikue', 'Et ceux que personne ne retrouvera ?', { mood: 'peine' }],
        ['hero', 'Ils ont une chaise. C’est mieux que rien.'],
        ['ikue', 'Je vis en face d’un tabouret depuis dix ans. Ce n’est pas mieux que rien. C’est tout ce que j’ai.', { mood: 'colère', shot: 'close' }],
        [NAO, 'Elle vient de nous donner raison.', { mood: 'doute' }],
        ['ikue', 'Oui. J’ai entendu.', { mood: 'épuisé' }],
      ],
      to: 'epaule', do: { set: ['ikue.refus', 'bol'] },
    },
    tremble: {
      say: [
        ['ikue', 'J’ai tremblé pour les cinq autres aussi.', { mood: 'peine' }],
        ['hero', 'Et vous les avez faites.'],
        ['ikue', 'Et je les ai faites. Mes mains savaient. Elles tremblaient tellement que j’ai mis des gants, pour ne plus les voir.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'epaule', do: { set: ['ikue.refus', 'tremble'] },
    },
    entre: {
      say: [
        ['ikue', 'Merci.', { mood: 'peur', shot: 'close' }],
        [NAO, 'Elle a dit merci ?', { mood: 'doute' }],
        ['ikue', 'Je me suis trompée de mot. Écartez-vous.', { mood: 'colère' }],
      ],
      to: 'epaule', do: { set: ['ikue.refus', 'entre'] },
    },
    epaule: {
      say: [
        ['ikue', 'Je vais monter à cette cloche, et vous allez m’en empêcher. Je frapperai d’abord à l’épaule gauche. Protégez-la.'],
        [NAO, 'Elle nous prévient ?', { mood: 'doute' }],
        ['ikue', 'Je ne sais pas faire autrement, jeune homme. C’est un gros défaut, dans un combat.', { mood: 'ruse' }],
        ['hero', 'Moi, je ne vous dirai rien.'],
        ['ikue', 'C’est bien. Il faut que l’un de nous deux soit raisonnable.', { mood: 'joie' }],
      ],
    },
  } },

  'coeur.ikue.intro': { who: 'ikue', start: 'a', nodes: {
    a: { say: [
      ['ikue', 'Votre sandale gauche est dénouée. Je patiente.'],
      ['hero', 'C’est une ruse.', { mood: 'doute' }],
      [NAO, 'Elle est vraiment dénouée.', { mood: 'joie' }],
      ['ikue', 'Faites un double nœud. Voilà. L’épaule, maintenant.', { mood: 'peine' }],
    ] },
  } },
  'coeur.ikue.moitie': { who: 'ikue', start: 'a', nodes: {
    a: { say: [
      ['ikue', 'Je sonne celle du dortoir. Vous devriez dormir.', { mood: 'peine' }],
      ['hero', 'Je n’entends rien.'],
      ['ikue', 'Évidemment. J’ai fabriqué moi-même les deux seules personnes que je ne peux pas endormir.', { mood: 'peur', shot: 'close' }],
      [NAO, 'De rien !', { mood: 'joie' }],
      ['ikue', 'À droite, cette fois. Et je vais aller plus vite.'],
    ] },
  } },
  'coeur.ikue.victoire': { who: 'ikue', start: 'a', nodes: {
    a: { say: [
      ['ikue', 'Arrêtez. S’il vous plaît. J’ai posé le marteau il y a trois coups.', { mood: 'épuisé' }],
      ['hero', 'Je n’avais pas vu.', { mood: 'peur' }],
      ['ikue', 'Non. Moi non plus, je n’ai jamais vu quand c’était assez.', { mood: 'peine', shot: 'close' }],
    ] },
  } },
  'coeur.ikue.defaite': { who: 'ikue', start: 'a', nodes: {
    a: { say: [
      ['ikue', 'Pas trop vite, vous avez une bosse. Je vais chercher de l’eau, et nous recommencerons si vous y tenez.', { mood: 'peine' }],
      [NAO, 'Elle va vraiment chercher de l’eau.', { mood: 'doute' }],
    ] },
  } },

  'coeur.ikue.apres': { who: 'ikue', start: 'a', nodes: {
    a: {
      say: [
        ['ikue', 'J’avais monté quatre marches. Il m’en restait trois.', { mood: 'épuisé' }],
        [NAO, 'Il y avait un second marteau, à portée de votre main droite. Vous l’avez contourné.', { mood: 'doute' }],
        ['ikue', 'Vous regardez bien, pour quelqu’un qui plaisante.', { mood: 'doute' }],
        ['hero', 'Vous vouliez perdre.'],
        ['ikue', 'Je ne mens jamais. Alors ne me posez pas la question.', { mood: 'ruse', shot: 'close' }],
        [NAO, 'Et les trois mille autres ? On leur envoie des gâteaux ?', { mood: 'colère' }],
        ['ikue', 'Ce bol, lavé tous les soirs. J’y ai pensé à chaque coup. C’était déloyal.', { mood: 'peine', if: { is: ['ikue.refus', 'bol'] } }],
        ['ikue', 'Vous aviez vu mes mains. D’habitude, on regarde ce qu’elles tiennent.', { mood: 'peine', if: { is: ['ikue.refus', 'tremble'] } }],
        ['ikue', 'Tout à l’heure, je ne m’étais pas trompée de mot.', { mood: 'peine', if: { is: ['ikue.refus', 'entre'] } }],
      ],
      pick: [
        { text: '[Lui rendre son marteau]', to: 'marteau' },
        { text: 'Vous auriez pu vous arrêter au premier manteau.', to: 'premier' },
        { text: 'Un jeudi de plus. Il vous reste ça.', to: 'encore' },
      ],
    },
    marteau: {
      say: [
        ['ikue', 'C’est très imprudent.', { mood: 'peur' }],
        ['hero', 'Vous me préviendriez.', { mood: 'ruse' }],
        ['ikue', 'Oui.', { mood: 'joie', shot: 'close' }],
      ],
      to: 'bouton',
    },
    premier: {
      say: [
        ['ikue', 'Oui.', { mood: 'peine', shot: 'close' }],
        [NAO, 'C’est tout ?', { mood: 'colère' }],
        ['ikue', 'Si j’ajoute un mot, ce sera une excuse.', { mood: 'peine' }],
      ],
      to: 'bouton',
    },
    encore: {
      say: [
        ['ikue', 'J’y ai pensé, en tombant. Que demain, je me cognerais encore dans ce tabouret.', { mood: 'peine' }],
        ['ikue', 'J’ai été contente. C’est terrible, à dire devant vous deux.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'bouton',
    },
    bouton: {
      say: [
        ['ikue', 'Ceci est à vous. Je n’avais pas le droit de le garder. C’est le bouton du milieu.', { mood: 'peine' }],
        ['hero', 'Le dépareillé.'],
        ['ikue', 'Quelqu’un l’avait recousu avec un fil ciré, beaucoup trop solide pour un manteau d’enfant. Tout a fondu en une respiration. Pas ça.', { mood: 'peine', shot: 'close' }],
        ['hero', 'C’est du fil à parapluie.', { mood: 'peine', shot: 'close', if: { flag: 'ame.sait' } }],
        ['ikue', 'Venez. Je vais vous montrer ce que j’ai fait et comment ça se défait. Il y a trois façons. Aucune ne me plaît.'],
      ],
      do: { give: 'bouton-bleu' },
    },
  } },

  // ————— Dix nœuds —————
  // Ikue montre ce qu'elle a fait. Nao cherche le piège, et le trouve.
  'coeur.cloche.trois': { who: 'ikue', start: 'a', nodes: {
    a: {
      say: [
        ['ikue', 'Vous avez posé la main sur la fêlure. J’ai fait un pas vers la porte. Je vous le dis, puisque vous l’avez vu.', { mood: 'peur' }],
        [NAO, '« Ne jamais frapper ici. » C’est écrit à la craie. On dirait une invitation.', { mood: 'ruse' }],
        ['ikue', 'Je l’ai ratée là. Un seul coup, et les six se brisent. Trois mille deux cent six personnes qui rentrent le même matin, et une seule théière.'],
        ['hero', 'C’est pour ça qu’on est là.'],
        ['ikue', 'Avec les noms, il y a la façon dont ils sont morts, et qui tenait la lance. Vous avez vu ce que cinq cloches ont fait remonter en une saison.', { mood: 'peine' }],
        [NAO, 'Et la deuxième façon ? Celle avec un peu moins de lances.', { mood: 'peur' }],
      ],
      to: 'deux',
    },
    deux: {
      say: [
        ['ikue', 'On dévisse le battant. Elle ne sonnera plus jamais. Les trous restent, et les noms restent dans le carnet. Le carnet va à quelqu’un.'],
        ['hero', 'À qui ?'],
        ['ikue', 'À une personne qui sait lire et se taire. Je fais les deux depuis dix ans. De dehors, ça ne se voit pas. C’est ça, le plus fatigant.', { mood: 'épuisé', shot: 'close' }],
        [NAO, 'Et moi, là-haut, je reste qui ?', { mood: 'doute' }],
        ['ikue', 'Un garçon du relais. Aimable. Que l’on vient de rencontrer.', { mood: 'peine' }],
        [NAO, 'J’ai connu pire. J’ai été personne.', { mood: 'ruse' }],
        [NAO, 'Et ce petit creuset ? On n’y ferait pas cuire un œuf.', { mood: 'doute' }],
      ],
      to: 'trois',
    },
    trois: {
      say: [
        ['ikue', 'Il est à la taille d’une clochette de poignet.', { mood: 'peine', shot: 'close' }],
        ['hero', 'La mienne.'],
        ['ikue', 'Elle ne vient pas de chez moi, et votre nom est gravé dedans. Coulez-la dans la fêlure, sonnez une fois. Tout le monde retrouve tout le monde. Sans la colère. Ils auront dix ans de deuil déjà faits.'],
        [NAO, 'Voilà ! Celle-là ! Pourquoi vous ne commencez pas par celle-là ?', { mood: 'joie' }],
        ['ikue', 'Parce qu’une cloche ne se vide jamais tout à fait. Les autres noms, je les ai volés. Le vôtre, vous le lui donnez. Celui-là, elle le garde.', { mood: 'peine' }],
        [NAO, 'Ah. Voilà le piège.', { mood: 'peur' }],
        ['hero', 'On a déjà oublié mon nom. On me l’a rendu.', { mood: 'doute' }],
        ['ikue', 'On vous avait pris votre nom. Un nom pris, il suffit de le dire. Un nom donné ne revient pas. Vous le répéterez chaque matin, et chaque matin ils le trouveront joli.', { mood: 'peine', shot: 'close' }],
        [NAO, 'Pas moi. Je n’entends pas vos cloches.', { mood: 'colère' }],
        ['ikue', 'Vous retrouveriez votre place, jeune homme. Donc vos oreilles.', { mood: 'peine' }],
        [NAO, 'C’est la première fois que je tiens à une infirmité.', { mood: 'peur' }],
      ],
      pick: [
        { text: 'Laquelle auriez-vous choisie, vous ?', to: 'elle' },
        { text: 'Nao, dis quelque chose d’idiot. Vite.', to: 'idiot' },
        { text: '[Refermer la main sur la clochette]', to: 'main' },
      ],
    },
    elle: {
      say: [
        ['ikue', 'J’ai déjà choisi une fois pour tout le monde. Regardez la pièce.', { mood: 'peine' }],
        ['hero', 'Il y a un joli tabouret.'],
        ['ikue', 'Oui. Il est arrivé tout à l’heure.', { mood: 'joie', shot: 'close' }],
      ],
      to: 'fin',
    },
    idiot: {
      say: [
        [NAO, 'On la vend. Au poids. On achète une île, et on interdit les escaliers.', { mood: 'joie' }],
        ['ikue', 'J’y ai pensé. Il n’existe pas de balance assez grande.'],
        [NAO, 'Elle y a pensé.', { mood: 'doute' }],
      ],
      to: 'fin', do: { bond: ['nao', 1] },
    },
    main: {
      say: [
        [NAO, 'Tu fais la tête que tu fais avant de dire « j’ai une idée ».', { mood: 'peur' }],
        ['hero', 'Je n’ai rien dit.'],
        [NAO, 'Continue.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['ikue', 'Montez en parler. Moi, j’ai décidé ici, toute seule, un soir où la lampe fumait. Je ne le conseille pas.', { mood: 'peine' }],
        ['hero', 'L’encre aussi, elle efface ?'],
        ['ikue', 'Non. Un registre, une couture, une entaille, ça reste. Il n’y a que les gens.', { mood: 'peine' }],
      ],
    },
  } },

  // En haut. Chacun plaide pour ce qui lui ferait le moins mal, jusqu'à la troisième façon.
  'coeur.cloche.avis': { who: KAEDE, start: 'a', nodes: {
    a: {
      say: [
        [KAEDE, 'Deux. Bien. Le compte y est.', { mood: 'joie', if: { is: ['coeur.corde', 'compter'] } }],
        [KAEDE, 'Elle pesait. Toute la nuit, elle a pesé. J’ai des ampoules, et je ne les prêterais à personne.', { mood: 'joie', if: { is: ['coeur.corde', 'tenir'] } }],
        [KAEDE, 'J’ai mangé la moitié d’un pain. L’autre moitié, c’est Takeru. Ne regarde pas les miettes.', { mood: 'ruse', if: { is: ['coeur.corde', 'pain'] } }],
        [TAKERU, 'Alors ? On casse quoi ?', { mood: 'joie' }],
        [NAO, 'Tout rendre, tout garder, ou tout payer. Elle présente ça comme le plat du jour.', { mood: 'épuisé' }],
        [KIYOSE, 'Tout rendre, c’est cette nuit ? J’ai trois cents lances dans la plaine. Donnez-moi une heure, que je les couse dans les tentes.', { mood: 'peur' }],
        [RINO, 'Et si on garde tout, chez moi, on mettra une assiette de trop jusqu’à la fin. Ma mère l’essuie. Elle n’a jamais servi, et elle l’essuie.', { mood: 'peine', shot: 'close' }],
        [KAEDE, 'Et la troisième ?', { mood: 'doute' }],
        ['hero', 'La troisième, vous ne vous en plaindrez pas.', { mood: 'peine' }],
        [KAEDE, 'Non.', { mood: 'colère' }],
        ['hero', 'Je n’ai pas dit ce que c’était.'],
        [KAEDE, 'Je prends de l’avance.', { mood: 'peur', shot: 'close' }],
      ],
      to: 'oubli',
    },
    oubli: {
      say: [
        [TAKERU, 'Attendez. Oublier quelqu’un, j’ai essayé. Ça ne fait pas mal du tout. C’est ça qui m’empêche de dormir.', { mood: 'peur', shot: 'close', if: { all: [{ flag: 'coeur.oubli' }, perdu] } }],
        [TAKERU, 'J’ai mis des semaines à te retrouver. Il a fallu que je lise ton nom sous un pont, à la lanterne. Ne me demande pas de recommencer, il faisait très froid.', { mood: 'peur', shot: 'close', if: retrouve }],
        [RINO, 'Je te regarderais les mains tous les matins, alors. Et tous les matins, je me dirais : tiens, quelqu’un qui écrit.', { mood: 'peine' }],
        [NAO, 'On pourrait aussi remonter la corde, et déjeuner.', { mood: 'peur' }],
      ],
      pick: [
        { text: 'Kaede, vous feriez quoi ?', to: 'kaede' },
        { text: 'Takeru, tu m’apprendrais mon nom, tous les matins ?', to: 'takeru' },
        { text: '[Donner ta clochette à tenir à Nao]', to: 'nao' },
      ],
    },
    kaede: {
      say: [
        [KAEDE, 'Moi, je transporte. On me tend un pli fermé, et je ne demande pas ce qu’il y a dedans. Tu as vu où ça mène.', { mood: 'peine' }],
        [KAEDE, 'Cette fois, je demande. Tu me le dis avant. Pas après.', { mood: 'peur', shot: 'close' }],
        ['hero', 'Avant. Promis.'],
      ],
      to: 'fin', do: [{ set: ['coeur.avis', 'kaede'] }, { bond: ['kaede', 1] }],
    },
    takeru: {
      say: [
        [TAKERU, 'Je te l’apprendrais de travers, forcément. Avec un prénom de mule, les jours où tu m’énerves.', { mood: 'joie' }],
        ['hero', 'Et le lendemain ?'],
        [TAKERU, 'Le lendemain, pareil. Je suis très endurant, pour les bêtises.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'fin', do: [{ set: ['coeur.avis', 'takeru'] }, { bond: ['takeru', 1] }],
    },
    nao: {
      say: [
        [NAO, 'Elle ne pèse rien. C’est ça qui paierait pour tout le monde ?', { mood: 'peine' }],
        [NAO, 'Reprends-la. Vite. Je suis en train de lui chercher une cachette, et j’en ai déjà trois.', { mood: 'peur', shot: 'close' }],
      ],
      to: 'fin', do: [{ set: ['coeur.avis', 'nao'] }, { bond: ['nao', 1] }],
    },
    fin: {
      say: [
        [KAEDE, 'La corde. Un coup, tu casses. Deux coups, tu gardes. Trois coups…', { mood: 'peur' }],
        ['hero', 'Trois coups, je paie.'],
        [RINO, 'Et avant tout ça, tu manges. On décide de travers, le ventre vide. C’est médical.', { mood: 'doute' }],
        [TAKERU, 'Elle m’a dit la même chose pour une jambe cassée.', { mood: 'joie' }],
      ],
      to: 'souffrance',
    },
    // Le point de non-retour, dit par celle qui tient les comptes.
    souffrance: {
      say: [
        [KAEDE, 'Encore une chose. Ce que tu fais là-bas, personne ne pourra le défaire. Alors, avant, je te lis le courrier en souffrance.', { mood: 'peur' }],
        [KAEDE, 'Il y a moi. On n’a pas fini l’inventaire, et je ne signe pas la moitié d’un reçu.', { mood: 'ruse', if: lien('kaede') }],
        [RINO, 'Il y a ma manche. La gauche. Je n’en dirai pas plus devant Takeru.', { mood: 'doute', if: lien('rino') }],
        [TAKERU, 'On n’a pas fini de faire connaissance, tous les deux. Je suis lent, avec les gens. Il faut revenir plusieurs fois.', { mood: 'joie', if: lien('takeru') }],
        [NAO, 'Moi, j’ai encore une louche à l’envers et un tablier qui n’est pas à moi. J’espérais que tu resterais à côté.', { mood: 'peur', if: lien('nao') }],
        [KAEDE, 'Neri est devant son four. En t’attendant, elle l’insulte. Trois caravaniers l’ont entendue, un seul a bien voulu répéter.', { mood: 'ruse', if: lien('neri') }],
        [KAEDE, 'Dôgo est dans sa propre file. Il laisse passer tout le monde devant lui.', { mood: 'peine', if: lien('dogo') }],
        [KAEDE, 'Sena est en bas de sa tour. Elle dit qu’elle a tout son temps. Elle n’a jamais eu tout son temps.', { mood: 'doute', if: lien('sena') }],
        [KAEDE, 'Hisa a encore du coton dans les oreilles. Elle m’écrit en très gros, comme si c’était moi, la sourde.', { mood: 'joie', if: lien('hisa') }],
        [KAEDE, 'Au village, il y a des gens à qui tu as dit « je reviens ». Ils ont laissé la lampe.', { mood: 'peine', if: enCours(SERVICES) }],
        [KAEDE, 'Et il y a ceux qui n’ont pas osé demander. Je les reconnais : ils achètent un timbre, et ils ne partent pas.', { mood: 'peine', if: muets }],
        [KAEDE, 'Selon ce que tu choisis, certains ne sauront plus pourquoi ils t’attendaient. Les comptes, ça se règle avant.', { mood: 'peur', shot: 'close', if: attendu }],
        [KAEDE, 'Rien. J’ai tourné la page deux fois. Personne ne t’attend, nulle part. C’est la première fois que ça me rassure.', { mood: 'joie', if: { not: attendu } }],
      ],
      pick: [
        { text: 'J’ai des gens à voir. Gardez-moi la lampe.', to: 'remonter', if: attendu },
        { text: 'Alors on y va.', to: 'descendre' },
      ],
    },
    remonter: {
      say: [
        [KAEDE, 'Va. On rentre aussi, dormir dans de vrais lits. Kiyose garde la corde. Personne ne touche à rien sans toi.'],
        [NAO, 'Elle a attendu dix ans, cette cloche. Elle peut bien attendre que tu dises au revoir.', { mood: 'peine', shot: 'close' }],
      ],
    },
    descendre: { say: [[KAEDE, 'Les nœuds, doucement. Et tu reviens par le même escalier.', { mood: 'peine', shot: 'close' }]] },
  } },

  // Le choix. Rien n'est posé tant qu'on n'a pas confirmé.
  'coeur.cloche.choix': { who: 'ikue', start: 'a', nodes: {
    a: {
      say: [
        ['ikue', 'Dix nœuds. Chaque année, le premier jeudi, je montais pour la sonner. Je redescendais en faisant un nœud.', { mood: 'peine' }],
        [NAO, 'C’est une manche de manteau.', { mood: 'doute' }],
        ['ikue', 'La sienne. Et voilà ce qu’il y avait dedans. Large comme un bol. Ito l’a coulée toute seule, à dix-sept ans, sans me demander mon avis.', { shot: 'close' }],
        ['hero', 'Elle est juste ?'],
        ['ikue', 'Je ne sais pas. Je suis la meilleure oreille de cinq villes, et je ne sais pas.', { mood: 'peine' }],
        [NAO, 'Moi, j’ai mon idée. J’ai entendu comment elle chantait.', { mood: 'ruse', if: { is: ['ito.question', 'chant'] } }],
        ['ikue', 'Je tiendrai le marteau, la clé, ou la lampe. Dites-moi seulement lequel des trois.', { mood: 'peur' }],
      ],
      to: 'main',
    },
    main: {
      say: [['ikue', 'Je vous écoute.']],
      pick: [
        { text: '[Prendre le marteau] On rend tout.', to: 'rompre' },
        { text: '[Prendre la clé] On la fait taire, et je garde les noms.', to: 'garder' },
        { text: '[Détacher ta clochette] C’est moi qui paie.', to: 'porter' },
        { text: '[Relire la page soixante-deux]', to: 'page' },
      ],
    },
    page: {
      say: [
        ['hero', '« Six ans. Un manteau bleu. Ne pleure pas. Demande où sont ses parents. »', { mood: 'peine', shot: 'close' }],
        ['ikue', 'Il y a une ligne en dessous. Je l’ai ajoutée hier.', { mood: 'doute' }],
        ['hero', '« A sonné six fois. »'],
      ],
      to: 'main',
    },
    rompre: {
      say: [
        ['ikue', 'Le marteau. Il n’y aura pas de second coup, et personne ne pourra recoller ça. Moi non plus.', { mood: 'peur' }],
        ['hero', 'Kaede voulait le savoir avant.', { if: { is: ['coeur.avis', 'kaede'] } }],
        [NAO, 'Un coup sur la corde. C’est fait. Elle n’a pas répondu, mais elle a serré.', { mood: 'peine', if: { is: ['coeur.avis', 'kaede'] } }],
      ],
      pick: [
        { text: '[Lever le marteau]', to: 'fait', do: { set: ['coeur.fin', 'rompre'] } },
        { text: 'Attendez.', to: 'main' },
      ],
    },
    garder: {
      say: [
        ['ikue', 'La clé. Ce carnet pèse plus lourd que la cloche. On ne s’en aperçoit que la nuit.', { mood: 'peine' }],
        ['hero', 'Kaede voulait le savoir avant.', { if: { is: ['coeur.avis', 'kaede'] } }],
        [NAO, 'Deux coups sur la corde. Elle en a rendu un. Je crois que ça veut dire « mange ».', { mood: 'peine', if: { is: ['coeur.avis', 'kaede'] } }],
      ],
      pick: [
        { text: '[Poser la clé sur le pas de vis]', to: 'fait', do: { set: ['coeur.fin', 'garder'] } },
        { text: 'Attendez.', to: 'main' },
      ],
    },
    porter: {
      say: [
        ['ikue', 'La clochette. Je dois le répéter, c’est mon défaut. Ils ne reviendront pas. Aucun.', { mood: 'peur' }],
        [NAO, 'À deux. Tu as dit « à deux ». Je te l’ai fait répéter.', { mood: 'colère', shot: 'close', if: { is: ['coeur.promesse-nao', 'deux'] } }],
        ['hero', 'On remontera à deux. C’est juste que tu ne sauras pas avec qui.', { mood: 'peine', if: { is: ['coeur.promesse-nao', 'deux'] } }],
        [NAO, 'J’avais dit que je te surveillerais comme du lait. J’ai surveillé les escaliers. Il fallait surveiller tes mains.', { mood: 'peine', shot: 'close', if: { is: ['coeur.promesse-nao', 'toi'] } }],
        [NAO, 'On avait dit qu’on improviserait. Ça, tu l’avais préparé.', { mood: 'colère', shot: 'close', if: { is: ['coeur.promesse-nao', 'improvise'] } }],
        ['hero', 'Trois coups sur la corde, Nao. Kaede voulait le savoir avant.', { mood: 'peine', if: { is: ['coeur.avis', 'kaede'] } }],
        [NAO, 'Elle tire. Elle tire comme si elle pouvait nous remonter tous les deux.', { mood: 'peur', if: { is: ['coeur.avis', 'kaede'] } }],
      ],
      pick: [
        { text: '[Défaire le lacet de ton poignet]', to: 'fait', do: { set: ['coeur.fin', 'porter'] } },
        { text: 'Attendez.', to: 'main' },
      ],
    },
    fait: { say: [['ikue', 'Bien. Reculez la lampe.', { mood: 'peur' }]] },
  } },

  // ——— Rompre
  'coeur.fin.rompre': { who: 'ikue', start: 'a', nodes: {
    a: {
      say: [
        ['ikue', 'Je tiens le manche avec vous. Ce n’est pas de la gentillesse. Si je vous laisse faire, je dirai toute ma vie que ce n’était pas moi.', { mood: 'peur' }],
        [NAO, 'Et moi, je tiens quoi ?', { mood: 'peur' }],
        ['ikue', 'La lampe. Loin.'],
        ['hero', 'À trois.'],
      ],
      pick: [
        { text: '[Compter tout haut]', to: 'compter' },
        { text: 'Nao, bouche-toi les oreilles.', to: 'oreilles' },
        { text: 'Dites-lui au revoir d’abord.', to: 'revoir' },
      ],
    },
    compter: {
      say: [
        ['hero', 'Un.'],
        ['ikue', 'Deux.', { mood: 'peur' }],
        [NAO, 'Deux et demi.', { mood: 'peur' }],
      ],
      to: 'coup',
    },
    oreilles: {
      say: [
        [NAO, 'Pour quoi faire ? Je ne les entends pas, tes cloches.'],
        ['hero', 'Celle-là, je crois que si.', { shot: 'close' }],
      ],
      to: 'coup',
    },
    revoir: {
      say: [
        ['ikue', 'À la cloche ?', { mood: 'doute' }],
        ['hero', 'À Ito.'],
        ['ikue', 'Je le lui ai dit un lundi. Elle m’a répondu : jeudi. Laissons-lui le dernier mot, elle y tenait.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'coup',
    },
    coup: {
      say: [
        ['hero', 'Trois.', { shot: 'wide' }],
        [NAO, 'Elle bourdonne. Elle n’a pas cassé. Pourquoi elle n’a pas cassé ?', { mood: 'peur' }],
        ['ikue', 'Quel joli son.', { mood: 'joie' }],
        ['ikue', 'À qui est cette manche, par terre ?', { mood: 'doute', shot: 'close' }],
        ['hero', 'Ikue.', { mood: 'peur' }],
        ['ikue', 'Quelqu’un va avoir froid.', { mood: 'doute' }],
        [NAO, 'Elle l’a oubliée. Elle vient de l’oublier. Frappe ! Frappe encore !', { mood: 'peur' }],
        ['hero', 'Il n’y a pas de second coup. Attends. Attends, ça se fend.', { mood: 'peur' }],
      ],
      to: 'brise',
    },
    brise: {
      say: [
        ['ikue', 'Ito.', { mood: 'peine', shot: 'close' }],
        [NAO, 'C’est quoi, ce bruit ? C’est quoi, ce bruit affreux ?', { mood: 'doute' }],
        ['hero', 'La petite. Elle roule sur les morceaux. Je l’entends. Nao, je l’entends !', { mood: 'joie' }],
        ['ikue', 'Elle chante faux.', { mood: 'doute' }],
        ['ikue', 'Écoutez-la ! Elle chante complètement faux !', { mood: 'joie', shot: 'close' }],
        [NAO, 'C’est horrible. Encore. Qu’elle recommence.', { mood: 'joie' }],
        ['ikue', 'Je l’ai perdue, le temps d’une respiration. J’étais bien. Dix ans que je leur fais ça, et je ne l’avais jamais essayé.', { mood: 'peine', shot: 'close' }],
        ['hero', 'Écoutez. Plus loin.', { shot: 'wide' }],
        [NAO, 'Une. Deux. Très loin. On dirait des assiettes, chez des voisins. Trois. Quatre.', { mood: 'peur' }],
        ['ikue', 'Les cinq des villes. Elles suivent. Elles ont toujours été bien accordées.', { mood: 'épuisé' }],
        [NAO, 'Cinq.', { mood: 'peur' }],
      ],
      to: 'cri',
    },
    cri: {
      say: [
        [TAKERU, '{nom} ! {nom} ! Le pont ! Je m’en souviens ! J’avais glissé tout seul, et j’ai raconté partout que c’était toi !', { mood: 'joie', shot: 'wide', if: { all: [{ flag: 'coeur.oubli' }, perdu] } }],
        [TAKERU, '{nom} ! J’ai toute la liste ! D’un coup ! Il y a même une tante dont je ne voulais pas !', { mood: 'joie', shot: 'wide', if: retrouve }],
        [NAO, 'Et là-haut, ils savent qui je suis ? Tous ? En même temps ?', { mood: 'peur' }],
        ['hero', 'Je pense que quelqu’un est déjà en train de t’engueuler dans l’escalier.', { mood: 'joie' }],
        ['ikue', 'Dans la plaine, il y a des gens qui se rappellent qui tenait la lance. En ce moment. Il va leur falloir quelqu’un, et ils auront raison.', { mood: 'peur' }],
      ],
      pick: [
        { text: 'Alors restez. Vous leur répondrez.', to: 'rester' },
        { text: 'Partez avant l’aube. Je dirai que je ne vous ai pas trouvée.', to: 'partir' },
        { text: '[Lui mettre le carnet dans les mains]', to: 'rendre' },
      ],
    },
    rester: {
      say: [
        ['ikue', 'Dans l’ordre du carnet. Une personne après l’autre. Je commencerai par la page un.', { mood: 'peur' }],
        [NAO, 'Il y en a trois mille deux cent six.'],
        ['ikue', 'Je me lèverai tôt.', { shot: 'close' }],
      ],
      to: 'fin', do: { set: ['ikue.suite', 'rester'] },
    },
    partir: {
      say: [
        ['ikue', 'Vous diriez un mensonge pour moi.', { mood: 'doute' }],
        ['hero', 'Un petit.'],
        ['ikue', 'Alors je vous écrirai où je suis. Que vous puissiez au moins l’avouer proprement.', { mood: 'ruse', shot: 'close' }],
      ],
      to: 'fin', do: { set: ['ikue.suite', 'partir'] },
    },
    rendre: {
      say: [
        ['ikue', 'Ils n’en ont plus besoin. Ils ont les noms.', { mood: 'doute' }],
        ['hero', 'Ils n’ont pas les rubans. Ni les boutons. Vous savez ce que chacun avait dans les poches.'],
        ['ikue', 'Il faudrait frapper à chaque porte.', { mood: 'peur' }],
        [NAO, 'Et sonner avant d’entrer.', { mood: 'ruse' }],
      ],
      to: 'fin', do: { set: ['ikue.suite', 'rendre'] },
    },
    fin: {
      say: [
        ['ikue', 'Celle-là, je ne la refondrai pas. Je vais la laisser rouler là, qu’on se prenne les pieds dedans.', { mood: 'peine' }],
        [NAO, 'Vous pourriez en faire d’autres. Des petites. Pour les ânes.', { mood: 'doute' }],
        ['ikue', 'Fausses ? Exprès ? Je ne sais pas faire. Il faudra que quelqu’un me montre.', { mood: 'joie', shot: 'close' }],
        ['ikue', 'Prenez cet éclat. C’est celui qui grince.'],
      ],
      do: [{ give: 'eclat-faux' }, { close: ['liens.rino', 'liens.takeru', 'liens.nao', 'liens.dogo'] }],
    },
  } },

  // ——— Garder
  'coeur.fin.garder': { who: 'ikue', start: 'a', nodes: {
    a: {
      say: [
        ['ikue', 'Un quart de tour vers vous. Doucement. Ç’a été vissé par quelqu’un qui ne voulait pas qu’on y revienne.'],
        [NAO, 'Qui ça ?'],
        ['ikue', 'Moi. J’étais très en colère contre la personne qui la dévisserait.', { mood: 'ruse' }],
        ['hero', 'Elle vient.'],
        [NAO, 'Et si elle sonne en tombant ?', { mood: 'peur' }],
        ['ikue', 'Elle ne tombera pas. Donnez. Donnez-la-moi. Là.', { mood: 'peine', shot: 'close' }],
        ['ikue', 'Elle est tiède. C’est votre main.', { mood: 'peine' }],
        [NAO, 'Et la grande ? Elle sert à quoi, maintenant ?', { mood: 'doute' }],
        ['ikue', 'À rien. C’est un très grand pot.'],
        [NAO, 'J’ai des graines de courge.', { mood: 'joie' }],
        ['hero', 'Pourquoi tu as des graines de courge ?', { mood: 'doute' }],
        [NAO, 'On ne sait jamais quand on va tomber sur un très grand pot.', { mood: 'joie' }],
      ],
      pick: [
        { text: 'Vous voulez l’entendre ? La petite.', to: 'entendre' },
        { text: 'Vous allez la mettre où ?', to: 'ou' },
        { text: '[Lui passer la manche dénouée]', to: 'manche' },
      ],
    },
    entendre: {
      say: [
        ['ikue', 'Toute seule, elle ne ferait plus oublier personne. Je pourrais.', { mood: 'doute' }],
        ['ikue', 'Jeudi.', { mood: 'joie', shot: 'close' }],
        [NAO, 'On est jeudi.'],
        ['ikue', 'Un autre jeudi. Laissez-moi en avoir un devant moi.', { mood: 'peine' }],
      ],
      to: 'carnet',
    },
    ou: {
      say: [
        ['ikue', 'Sur le tabouret.'],
        [NAO, 'En plein passage.'],
        ['ikue', 'En plein passage.', { mood: 'joie', shot: 'close' }],
      ],
      to: 'carnet',
    },
    manche: {
      say: [
        ['ikue', 'Elle est toute froissée. Il faudrait la…', { mood: 'peine' }],
        [NAO, '… laisser comme ça.', { mood: 'ruse' }],
        ['ikue', 'Oui. C’est ce qu’elle aurait dit.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'carnet',
    },
    carnet: {
      say: [
        ['ikue', 'Et le carnet. Prenez-le à deux mains. On croit que c’est du papier.', { mood: 'peine' }],
        ['hero', 'Je le lis quand ?'],
        ['ikue', 'La nuit, et tout haut. Je ne sais pas si ça leur sert. Moi, ça m’a tenue droite.', { mood: 'épuisé' }],
        [NAO, 'Attends. Tu vas rentrer, tu vas croiser la dame de la page onze, elle va te parler du prix des navets, et toi, tu sauras.', { mood: 'peur' }],
        ['hero', 'Oui.', { mood: 'peine' }],
        [NAO, 'Et tu diras quoi ?', { mood: 'peur', shot: 'close' }],
        ['ikue', 'Elle vous demandera pourquoi elle sort toujours deux bols. Elles le demandent toutes, un jour. Sans vous regarder.', { mood: 'peine' }],
      ],
      pick: [
        { text: 'Que je le lui dirai. Pas aujourd’hui, mais je le lui dirai.', to: 'jour' },
        { text: 'Qu’elle attend de la visite. Et j’irai manger chez elle.', to: 'visite' },
        { text: '[Ranger le carnet contre toi, sans répondre]', to: 'silence' },
      ],
    },
    jour: {
      say: [
        ['ikue', 'Quel jour ?'],
        ['hero', 'Quand ils pourront l’entendre sans chercher une lance.'],
        ['ikue', 'J’ai dit la même phrase. Mot pour mot. Écrivez une date, même fausse.', { mood: 'peur', shot: 'close' }],
      ],
      to: 'cave', do: { set: ['carnet.regle', 'jour'] },
    },
    visite: {
      say: [
        [NAO, 'Tu vas manger deux dîners par soir. Trois mille deux cent six familles. Tu vas exploser.', { mood: 'joie' }],
        ['ikue', 'Je n’y avais jamais pensé. Aller manger.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'cave', do: { set: ['carnet.regle', 'visite'] },
    },
    silence: {
      say: [
        [NAO, 'Elle a fait pareil. Regarde où elle habite.', { mood: 'peur' }],
        ['hero', 'J’aurai une fenêtre.'],
        [NAO, 'Je vérifierai.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'cave', do: { set: ['carnet.regle', 'silence'] },
    },
    cave: {
      say: [
        ['ikue', 'Moi, je n’ai jamais su mentir. C’est pour ça que j’habite dans une cave. Vous, vous devrez leur sourire. En plein jour.', { mood: 'peine' }],
        [NAO, 'Et moi, pour eux, je suis quoi ?', { mood: 'doute' }],
        ['hero', 'Le garçon du relais qui siffle faux.'],
        [NAO, 'C’est un début. Je suis parti de plus bas.', { mood: 'joie' }],
        ['ikue', 'Je vais m’asseoir une minute. Il n’y a plus rien à lire. C’est bizarre, comme silence.', { mood: 'épuisé' }],
        [NAO, 'Elle dort.', { mood: 'doute', shot: 'wide' }],
        ['hero', 'Parle moins fort.'],
        [NAO, 'Dix ans qu’elle lit toutes les nuits. Elle ronfle faux, tu entends ? C’est de famille.', { mood: 'joie', shot: 'close' }],
        ['hero', 'Mets-lui la manche sur les épaules. Et éteins la lampe.', { mood: 'peine' }],
      ],
      do: { give: 'carnet-noms' },
    },
  } },

  // ——— Porter
  'coeur.fin.porter': { who: 'ikue', start: 'a', nodes: {
    a: {
      say: [
        ['ikue', 'Elle fond bien. Celui qui l’a coulée connaissait son métier, et il était dur d’oreille. Il a mis du métal pour trois.', { mood: 'peine' }],
        [NAO, 'Tu peux encore changer d’avis. Elle est juste un peu plus chaude.', { mood: 'peur' }],
        ['hero', 'Elle est dans la fêlure, Nao.'],
        [NAO, 'On la ressort. Avec une cuillère. J’ai vu trente cuillères, là-haut.', { mood: 'peur', shot: 'close' }],
        ['ikue', 'Votre nom vient de passer. J’ai vu la première lettre. C’est très lisible.', { mood: 'peine' }],
        ['hero', 'Combien de temps ?'],
        ['ikue', 'Le temps qu’elle prenne. Trois minutes. Je vais compter tout bas, et regarder le mur.', { mood: 'peine' }],
      ],
      to: 'minutes',
    },
    minutes: {
      say: [
        [NAO, 'Trois minutes. D’accord. Trois minutes, c’est énorme. On a fait un exposé en trois minutes.', { mood: 'peur' }],
        ['hero', 'On a eu quatre sur vingt.'],
        [NAO, 'Tu vois, tu es la seule personne qui le sait.', { mood: 'peine', shot: 'close' }],
      ],
      pick: [
        { text: '[Lui rendre sa bille, celle d’avril]', to: 'bille' },
        { text: 'Raconte-moi une blague. Une mauvaise.', to: 'blague' },
        { text: '[Prendre sa main, celle de gauche]', to: 'main' },
      ],
    },
    bille: {
      say: [
        [NAO, 'Tu l’avais ! Je le savais ! Je t’accuse depuis avril !', { mood: 'joie' }],
        ['hero', 'Elle était coincée dans le pupitre. Je l’ai trouvée après ton départ.'],
        [NAO, 'Alors j’avais tort. Tu avais raison, et dans deux minutes je ne le saurai plus. C’est du gâchis, une victoire pareille.', { mood: 'peine', shot: 'close' }],
        ['hero', 'Garde-la dans ta poche. Tu te demanderas.'],
      ],
      to: 'corde', do: { set: ['nao.adieu', 'bille'] },
    },
    blague: {
      say: [
        [NAO, 'C’est un facteur qui oublie tout. Il livre deux fois la même lettre à la même dame.', { mood: 'peur' }],
        ['hero', 'Et alors ?'],
        [NAO, 'Et la dame est contente deux fois.', { mood: 'peine' }],
        ['hero', 'Elle est nulle.', { mood: 'joie' }],
        [NAO, 'Je sais. Tu me diras qu’elle est nulle, la prochaine fois ?', { mood: 'peine', shot: 'close' }],
      ],
      to: 'corde', do: { set: ['nao.adieu', 'blague'] },
    },
    main: {
      say: [
        [NAO, 'C’est ma gauche. Je marche toujours à ta gauche.', { mood: 'peine' }],
        ['hero', 'Je sais.'],
        [NAO, 'Il faudra que tu me le… Non. Ça ne marchera pas, hein. Même ça.', { mood: 'peur' }],
        ['hero', 'Tu iras tout seul. Tu verras. Tes pieds savent.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'corde', do: { set: ['nao.adieu', 'main'] },
    },
    corde: {
      say: [
        ['ikue', 'Elle a pris.', { mood: 'peur' }],
        ['ikue', 'Je ne tirerai pas la corde. C’est la première fois. Prenez-la tous les deux, elle est lourde au départ.', { mood: 'peine' }],
        [NAO, 'Dis-moi ton nom.', { mood: 'peur' }],
        ['hero', 'Tu le connais.'],
        [NAO, 'Oui. Dis-le quand même. Que ce soit la dernière chose dans l’oreille.', { mood: 'peine', shot: 'close' }],
        ['hero', '{nom}.'],
        [NAO, '{nom}. {nom}. {nom}. Bon. Un.', { mood: 'peur' }],
        ['hero', 'Deux.', { mood: 'peine', shot: 'wide' }],
      ],
      to: 'son',
    },
    son: {
      say: [
        [NAO, 'Je n’entends… Si.', { mood: 'doute' }],
        [NAO, 'Je l’entends ! {nom}, je l’entends ! Elle chante faux ! Elle chante complètement faux !', { mood: 'joie', shot: 'close' }],
        ['ikue', 'Ito. C’est Ito. C’est exactement elle.', { mood: 'joie' }],
        [NAO, 'Elle est épouvantable ! {nom}, écoute-la, elle est…', { mood: 'joie' }],
        [NAO, 'Elle est…', { mood: 'doute', shot: 'close' }],
        ['hero', 'Oui.', { mood: 'peine', shot: 'wide' }],
        [NAO, 'Salut.'],
        ['hero', 'Salut.', { mood: 'peine' }],
        [NAO, 'Tu travailles ici ?', { mood: 'doute', shot: 'close' }],
      ],
      pick: [
        { text: 'Je livre le courrier.', to: 'courrier' },
        { text: '[Essuyer ta joue avec ta manche]', to: 'joue' },
        { text: 'J’accompagne quelqu’un.', to: 'accompagne' },
      ],
    },
    courrier: { say: [[NAO, 'Jusqu’ici ? Ils exagèrent. Il manque une marche, en plus, fais attention.', { mood: 'joie' }]], to: 'nom' },
    joue: { say: [[NAO, 'C’est la fumée. Moi aussi, j’ai les yeux qui coulent, et je ne sais même pas pourquoi je suis content.', { mood: 'joie' }]], to: 'nom' },
    accompagne: { say: [[NAO, 'C’est gentil. Il est où ?', { mood: 'doute' }], ['hero', 'Pas loin.', { mood: 'peine' }]], to: 'nom' },
    nom: {
      say: [
        ['ikue', 'Bonjour. Vous avez pris l’escalier de gauche. Il manque une marche. J’aurais dû mettre un mot.', { shot: 'close' }],
        ['hero', 'On l’a trouvée.', { mood: 'peine' }],
        ['ikue', 'Je devrais vous connaître. Vous avez du bronze sur les doigts. Comment vous appelez-vous ?', { mood: 'doute' }],
        ['hero', '{nom}.'],
        ['ikue', 'C’est joli.', { mood: 'joie', shot: 'close' }],
        [NAO, 'C’est vrai, c’est joli. Moi, c’est Nao. Je me rappelle tout le monde, d’un coup, c’est épuisant. Tu remontes ?', { mood: 'joie' }],
        ['hero', 'Oui.'],
        [NAO, 'On remonte à deux ? Je n’aime pas les escaliers.', { shot: 'wide' }],
      ],
      do: [{ close: { kind: 'bond' } }, { close: { kind: 'side' } }],
    },
  } },

  // En haut, après. Le compte de Kaede.
  'coeur.cloche.compte': { who: KAEDE, start: [{ if: rompre, to: 'un' }, { if: garder, to: 'deux' }, 'trois'], nodes: {
    un: {
      say: [
        [KAEDE, 'Un coup. J’ai posé la corde, et je me suis assise par terre. Ça ne m’était jamais arrivé.', { mood: 'peine' }],
        [KAEDE, 'Il y a eu une minute où plus personne ne parlait, dans toute la plaine. Puis tout le monde. En même temps.', { shot: 'wide' }],
        [RINO, 'L’assiette. Je sais à qui elle est.', { mood: 'peine', shot: 'close' }],
        ['hero', 'Va. Ne nous attends pas.'],
        [RINO, 'Elle est à sa taille. Elle a toujours été à sa taille. J’y vais. Je cours. Pourquoi je suis encore là ?', { mood: 'joie' }],
        [KIYOSE, 'J’ai cousu cent dix lances. Il en reste. Ils pleurent, pour l’instant. Après, ils vont chercher quelqu’un.', { mood: 'peur' }],
      ],
      pick: [
        { text: 'C’est moi qui ai frappé. J’y vais.', to: 'aller' },
        { text: 'Combien de pains, Kaede ?', to: 'pains' },
        { text: '[S’asseoir par terre à côté de Kaede]', to: 'terre' },
      ],
    },
    aller: {
      say: [
        [KAEDE, 'Tu y vas avec moi. Je connais leurs adresses. On ne crie pas longtemps sur quelqu’un qui connaît votre adresse.', { mood: 'ruse' }],
        [TAKERU, 'Et moi, je marche devant. Si on lance quelque chose, c’est pour ma belle figure.', { mood: 'peur' }],
      ],
      to: 'finun', do: { set: ['coeur.plaine', 'aller'] },
    },
    pains: {
      say: [
        [KAEDE, 'Sept. Ils sont trois mille.', { mood: 'doute' }],
        [NAO, 'Un pour toi, un pour moi, cinq pour la paix.', { mood: 'ruse' }],
        [KAEDE, 'Coupe-les petit.', { mood: 'joie' }],
      ],
      to: 'finun', do: { set: ['coeur.plaine', 'pains'] },
    },
    terre: {
      say: [
        [KAEDE, 'On a cinq minutes. Après, il faudra être quelqu’un.', { mood: 'peine' }],
        ['hero', 'Quatre.'],
        [KAEDE, 'Ne compte pas à ma place.', { mood: 'joie', shot: 'close' }],
      ],
      to: 'finun', do: [{ set: ['coeur.plaine', 'terre'] }, { bond: ['kaede', 1] }],
    },
    finun: {
      say: [
        [KAEDE, 'Écoute-les. Ils s’appellent. D’un feu à l’autre. J’essaie de compter, et ça n’arrête pas de monter.', { mood: 'joie', shot: 'wide' }],
      ],
    },
    deux: {
      say: [
        [KAEDE, 'Deux coups. J’ai attendu le troisième jusqu’à en avoir mal aux dents.', { mood: 'peur' }],
        ['hero', 'Il n’y en a pas.'],
        [KAEDE, 'Bien. Deux en bas, deux en haut. Le compte est bon.', { mood: 'joie' }],
        [TAKERU, 'Donc, moi, je ne te connais toujours pas ? C’est agaçant. Toi, tu as l’air de me connaître très bien.', { mood: 'doute', if: { all: [{ flag: 'coeur.oubli' }, perdu] } }],
        [TAKERU, 'Moi, je garde ma liste. Tu es tout en haut. C’est à cause de l’ordre d’arrivée, ne va rien imaginer.', { mood: 'ruse', if: retrouve }],
        [RINO, 'Et l’assiette reste là.', { mood: 'peine' }],
        [KAEDE, 'Tu as quelque chose de carré sous le manteau.', { mood: 'doute', shot: 'close' }],
      ],
      pick: [
        { text: 'Un carnet. Ne me demandez pas de l’ouvrir.', to: 'fermer' },
        { text: '[Lui montrer une page. Une seule.]', to: 'page' },
        { text: 'La facture de la corde.', to: 'facture' },
      ],
    },
    fermer: {
      say: [
        [KAEDE, 'La dernière fois que je n’ai rien demandé, j’ai livré cinq cloches.', { mood: 'colère' }],
        ['hero', 'Je sais.', { mood: 'peine' }],
        [KAEDE, 'Je le note. Je ne demande pas, mais je le note.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'findeux', do: { set: ['kaede.sait', 'doute'] },
    },
    page: {
      say: [
        [KAEDE, '« Le garçon aux anguilles. » Je lui donnais du pain, quand je passais. Un jour, j’en ai eu un de trop, et je me suis demandé pourquoi.', { mood: 'peine', shot: 'close' }],
        ['hero', 'Il y en a d’autres.'],
        [KAEDE, 'Referme. Une par semaine. Le jeudi, après la tournée. Tu ne lis pas ça sans personne à côté.', { mood: 'peine' }],
      ],
      to: 'findeux', do: [{ set: ['kaede.sait', 'confiance'] }, { bond: ['kaede', 1] }],
    },
    facture: {
      say: [
        [KAEDE, 'Trois mille pages de facture.', { mood: 'doute' }],
        ['hero', 'Elle est très bien, cette corde.'],
        [KAEDE, 'Tu mens comme Genjirô.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'findeux', do: { set: ['kaede.sait', 'doute'] },
    },
    findeux: {
      say: [
        [NAO, 'Regarde-les, en bas. Ils plient les tentes. Ils ne savent plus très bien pourquoi ils étaient venus.', { shot: 'wide' }],
        [KAEDE, 'Personne ne crie. C’est ce qu’on voulait.', { mood: 'doute' }],
        ['hero', 'Oui.', { mood: 'peine' }],
      ],
    },
    trois: {
      say: [
        [KAEDE, 'Trois coups. J’en ai senti trois. J’ai la corde dans les mains, et je ne sais plus pour qui je la tenais.', { mood: 'doute', shot: 'close' }],
        [TAKERU, 'Nao ! Le voisin de pupitre ! Je me souviens de tout ! Et surtout des douze ryôs !', { mood: 'joie' }],
        [NAO, 'Quels douze ryôs ?', { mood: 'ruse' }],
        [RINO, 'L’assiette. Je sais à qui elle est. Je le sais depuis une minute, et je n’ai pas mal. C’est comme si j’avais déjà pleuré.', { mood: 'joie' }],
        [KAEDE, 'Quelqu’un devait me dire quelque chose avant. Pas après. Je ne sais plus qui.', { mood: 'peine', if: { is: ['coeur.avis', 'kaede'] } }],
        [KAEDE, 'J’en attendais un. J’en ai deux. Tu es ?', { mood: 'doute' }],
      ],
      pick: [
        { text: '{nom}. Du relais.', to: 'relais' },
        { text: 'Personne. Je remontais.', to: 'personne' },
        { text: '[Lui tendre un des neuf pains]', to: 'pain' },
      ],
    },
    relais: {
      say: [
        [KAEDE, 'Je connais tous les miens.', { mood: 'colère' }],
        [KAEDE, 'Ce nom est dans mon registre. De ma main. Je le vois d’ici. Je ne me souviens pas de l’avoir écrit.', { mood: 'peine', shot: 'close' }],
        [TAKERU, 'Il est joli. Je vais très mal le prononcer.', { mood: 'joie', if: { is: ['coeur.avis', 'takeru'] } }],
      ],
      to: 'fintrois',
    },
    personne: {
      say: [
        [KAEDE, 'Avec un sac de chez moi.', { mood: 'doute' }],
        [KAEDE, 'C’est mon point. Double, et trop serré. Je ne fais ça que quand j’ai peur pour quelqu’un.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'fintrois',
    },
    pain: {
      say: [
        [NAO, 'Un pour toi, un pour moi, et le reste pour ses nerfs.', { mood: 'joie' }],
        [KAEDE, 'Qui t’a appris ça ?', { mood: 'doute' }],
        [NAO, 'Je ne sais pas. C’est venu tout seul. C’est bien, non ?', { mood: 'doute', shot: 'close' }],
      ],
      to: 'fintrois',
    },
    fintrois: {
      say: [
        [RINO, 'Tu te tiens le poignet. Il y manque quelque chose, ou ça fait mal ?', { mood: 'doute' }],
        ['hero', 'Les deux.', { mood: 'peine' }],
        [KAEDE, 'Tu sais compter ?'],
        ['hero', 'Oui.'],
        [KAEDE, 'Alors reste un peu. Ils sont trois mille à se retrouver, là-dessous, et je n’ai que deux mains.', { mood: 'joie', shot: 'wide' }],
      ],
    },
  } },

  // ————— L'entaille basse —————
  'coeur.yorie.main': { who: 'yorie', start: [{ if: porter, to: 'inconnu' }, 'a'], nodes: {
    a: {
      say: [
        ['yorie', 'Tu es en retard. J’ai eu le temps de finir le dernier rang.', { mood: 'ruse' }],
        ['hero', 'C’est pour qui ?'],
        ['yorie', 'Pour un cou. Là-haut, il y a du vent, et des gens qui parlent. Je n’ai trouvé de laine que contre le premier.', { mood: 'joie' }],
        ['yorie', 'La dernière fois, c’était pour une course. Descendre, décider, remonter : dans l’ordre, en plus. Alors cette fois, c’est pour la chaise. Onze voix.'],
        ['hero', 'Toutes ?', { mood: 'doute' }],
        ['yorie', 'Dont deux qui t’en veulent à mort depuis qu’elles se souviennent. Elles préfèrent t’avoir sous la main.', { mood: 'ruse', if: rompre }],
        ['yorie', 'Toutes, et pas une question. D’habitude, on me demande au moins « pourquoi ». Ça m’a empêchée de dormir.', { mood: 'doute', if: garder }],
        ['yorie', 'Je compte des mailles depuis soixante ans. Il t’en manque une, là, quand tu souris.', { mood: 'peine', shot: 'close', if: garder }],
        ['hero', 'Et la fondeuse ?', { mood: 'doute' }],
        ['yorie', 'Page huit cent quatre. Elle frappe à chaque porte, et elle prévient. On lui a jeté un seau. Elle a remercié pour l’eau.', { mood: 'peine', if: { is: ['ikue.suite', 'rester'] } }],
        ['yorie', 'Une lettre, sans timbre. « Je suis au sud, chez un potier. Vous pouvez l’avouer proprement. » Avouer quoi, je te prie ?', { mood: 'ruse', if: { is: ['ikue.suite', 'partir'] } }],
        ['yorie', 'Elle est passée chez moi. Elle m’a rapporté un dé à coudre. J’avais préparé des choses à crier. J’ai dit : entrez, il pleut.', { mood: 'peine', if: { is: ['ikue.suite', 'rendre'] } }],
        ['yorie', 'Elle dort depuis l’automne. Elle se réveille pour la soupe. Elle dit merci, et le poids du bol.', { mood: 'ruse', if: garder }],
      ],
      pick: [
        { text: '[Mettre l’écharpe tout de suite]', to: 'mettre' },
        { text: 'Vous n’avez jamais voulu cette chaise ?', to: 'place' },
        { text: 'Et si je me trompe ?', to: 'trompe' },
      ],
    },
    inconnu: {
      say: [
        ['yorie', 'Approchez. Je vous dis « vous », on ne nous a pas présentés.', { mood: 'doute' }],
        ['hero', 'Vous me disiez « tu ».', { mood: 'peine' }],
        ['yorie', 'C’est possible. Le registre dit : onze voix pour {nom}. C’est ma signature. Je ne me rappelle pas avoir levé la main.', { mood: 'doute', shot: 'close' }],
        ['hero', 'Il y avait aussi des portes. Toute l’avenue.'],
        ['yorie', 'Je me rappelle les portes. La mienne a grincé. Je ne sais plus pour qui je l’avais ouverte.', { mood: 'peine' }],
        ['yorie', 'Alors j’ai lu tout ce qui est écrit à ce nom-là. Toute la nuit, comme si c’était quelqu’un que je ne connaissais pas.'],
        ['hero', 'Et ?', { mood: 'peur' }],
        ['yorie', 'Et ce matin, j’ai relevé la main.', { mood: 'joie', shot: 'close' }],
        ['yorie', 'Votre fondeuse est partie un jeudi, chercher un ancien élève. Elle voulait lui dire qu’elle était fière. Elle s’est entraînée sur moi.', { mood: 'joie' }],
      ],
      pick: [
        { text: '[Mettre l’écharpe tout de suite]', to: 'mettre' },
        { text: 'Dites-moi encore « tu », pour voir.', to: 'tutoyer' },
        { text: 'Et si je me trompe ?', to: 'trompe' },
      ],
    },
    mettre: { say: [['yorie', 'Elle gratte. C’est voulu. On n’a jamais vu personne s’endormir en séance avec une écharpe qui gratte.', { mood: 'joie' }]], to: 'fin' },
    place: { say: [['yorie', 'Je l’ai tenue deux jours, en remplacement. J’ai signé une seule page. Tu l’as lue.', { mood: 'peine', shot: 'close' }]], to: 'fin' },
    tutoyer: { say: [['yorie', 'Tu… Tu as une maille de travers au col. Tiens. C’est venu tout seul.', { mood: 'peine', shot: 'close' }]], to: 'fin' },
    trompe: { say: [['yorie', 'On le dit. Tout haut, le jour même. C’est la seule chose que ce conseil n’ait jamais essayée.', { shot: 'close' }]], to: 'fin' },
    fin: { say: [['yorie', 'Au relais, maintenant. Kaede a une aiguille enfilée depuis l’aube. Quand elle est émue, elle pique.', { mood: 'ruse' }]], do: { give: 'echarpe-yorie' } },
  } },

  // La dernière ligne, et les cinq villes.
  'coeur.kaede.bretelle': { who: 'kaede', start: [{ if: porter, to: 'inconnu' }, 'connu'], nodes: {
    connu: {
      say: [
        ['kaede', 'Assieds-toi. Donne la sacoche.'],
        ['hero', 'Il n’y a plus de place, sur le rabat.'],
        ['kaede', 'J’ai vu. Trois lignes, quatre pièces, et une tache de soupe. La dernière va sur la bretelle. Là où ça pèse.', { mood: 'peine', shot: 'close' }],
        ['kaede', 'Ne bouge pas. Et ne dis rien de gentil. J’ai une aiguille.', { mood: 'peine' }],
      ],
      to: 'lettres',
    },
    inconnu: {
      say: [
        ['kaede', 'Tu es en avance. Tu es toujours en avance ?', { mood: 'doute' }],
        ['hero', 'D’une minute. Vous détestez qu’on soit à l’heure.'],
        ['kaede', 'C’est vrai. Qui te l’a dit ? Donne la sacoche.', { mood: 'doute' }],
        ['kaede', 'Trois lignes. C’est mon point. La deuxième est de travers. Je ne couds jamais de travers.', { mood: 'peine', shot: 'close' }],
        ['hero', 'Il y avait le cor du col, ce jour-là. Vous aviez les mains qui tremblaient.'],
        ['kaede', 'Mes mains ne tremblent pas.'],
        ['kaede', 'La quatrième ira sur la bretelle. Là où ça pèse. Mes mains ont l’air de savoir pour qui. Je les laisse faire.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'lettres',
    },
    lettres: {
      say: [
        ['kaede', 'Cinq lettres. Même matin, même sac. Je te les lis en cousant. Comme ça, tu ne regardes pas l’aiguille.'],
        ['kaede', 'Elles sont toutes à ton nom. Aucune n’a l’air de savoir à qui elle écrit.', { mood: 'doute', if: porter }],
        ['kaede', 'La ville de verre. « La place a gardé ses chaises. Le soir, on y dit un nom, et les autres racontent. Hier, on a surtout ri. Apportez un coussin. »', { mood: 'joie', if: { is: ['suna.choix', 'foule'] } }],
        ['kaede', 'La ville de verre. « Les familles ont payé une fontaine. Un robinet par puisatier. Le troisième fuit. Sa sœur interdit qu’on le répare, il était comme ça. »', { mood: 'joie', if: { is: ['suna.choix', 'familles'] } }],
        ['hero', 'Aïe.'],
        ['kaede', 'Ça, c’était l’aiguille. Je t’avais dit de ne pas regarder.', { mood: 'ruse' }],
        ['kaede', 'La ville de pierre. « On a tout remonté. Onze lampes, et une partie de dames pas finie. On l’a finie. Les gris ont gagné. »', { mood: 'peine', if: { is: ['iwa.choix', 'ouvrir'] } }],
        ['kaede', 'La ville de pierre. « La montagne est pleine. On attaque l’autre face. Le tailleur demande si, à l’avenir, les gens pourraient avoir des prénoms plus courts. »', { mood: 'ruse', if: { is: ['iwa.choix', 'graver'] } }],
        ['kaede', 'La ville des cimes. « La championne a perdu, samedi, contre une gamine de huit ans. Elle lui a offert la gourde de sa sœur. La gamine a demandé si elle était propre. »', { mood: 'joie', if: { is: ['kumo.choix', 'avant'] } }],
        ['kaede', 'La ville des cimes. « Elle ne se bat plus. Elle entraîne. Elle met toujours deux serviettes. Un jour, quelqu’un a pris la deuxième, et elle a dit : enfin. »', { mood: 'peine', if: { is: ['kumo.choix', 'apres'] } }],
        ['hero', 'Vous lisez plus vite quand c’est triste.'],
        ['kaede', 'Je lis à la vitesse réglementaire.', { mood: 'peine' }],
        ['kaede', 'Le port de brume. « L’équipage dort à terre. Ils trouvaient que les lits ne bougeaient pas assez. On leur a mis des hamacs, et un voisin pour pousser. »', { mood: 'joie', if: { is: ['kiri.choix', 'quai'] } }],
        ['kaede', 'Le port de brume. « Le navire est passé dimanche. Ils ont pris du sel, laissé des poissons, et embrassé tout le quai. Ils avaient chacun un nom sur le bonnet. »', { mood: 'joie', if: { is: ['kiri.choix', 'large'] } }],
      ],
      to: 'pluie',
    },
    pluie: {
      say: [
        ['kaede', 'La ville de pluie. « {nom}, » et puis rien. Trois pages blanches, une tache, et tout en bas : « Tu manges ? »', { mood: 'joie', shot: 'close', if: { all: [{ is: ['ame.choix', 'dire'] }, { not: { is: ['coeur.fin', 'porter'] } }] } }],
        ['kaede', 'La ville de pluie. Un bon de livraison. Un parapluie, grande taille. « Le fabricant s’excuse, il ne sait pas pour qui il l’a fait. »', { mood: 'peine', shot: 'close', if: { any: [{ is: ['ame.choix', 'taire'] }, porter] } }],
        ['kaede', 'Il y a une sixième enveloppe. Elle ne dit pas bonjour. Quatre pages de quelqu’un qui s’est souvenu d’un seul coup, un mardi, au petit déjeuner.', { mood: 'peur', if: rompre }],
        ['hero', 'Gardez-la sur le dessus. Je commence par elle.', { mood: 'peine', if: rompre }],
        ['kaede', 'Jeudi, on en est à la page quatre-vingts. J’ai acheté des biscuits. Ne me remercie pas, ils sont mauvais.', { mood: 'joie', if: { all: [garder, { is: ['kaede.sait', 'confiance'] }] } }],
        ['kaede', 'Tu dors avec ce carnet. J’ai cousu une poche, dans la doublure. À sa taille. Je n’ai rien demandé, et j’ai pris les mesures.', { mood: 'peine', if: { all: [garder, { is: ['kaede.sait', 'doute'] }] } }],
        ['kaede', 'Je réponds quoi, aux cinq ?', { mood: 'doute' }],
      ],
      pick: [
        { text: 'Que je passerai. À pied.', to: 'pied' },
        { text: 'Mettez « merci », et le poids exact.', to: 'merci' },
        { text: '[Lui prendre la plume]', to: 'plume' },
      ],
    },
    pied: { say: [['kaede', 'Cinq routes. Va voir Rinô pour tes semelles, avant de promettre avec.', { mood: 'joie' }]], to: 'fin' },
    merci: { say: [['kaede', 'Tu as fréquenté des gens bizarres.', { mood: 'ruse' }], ['hero', 'Oui. Vous étiez là.', { mood: 'joie' }]], to: 'fin' },
    plume: { say: [['kaede', 'Tes N ressemblent à des échelles. Toute l’école fait ça. Au moins, ils sauront d’où ça vient.', { mood: 'joie', shot: 'close' }]], to: 'fin' },
    fin: { say: [['kaede', 'Voilà. Quatre. Tourne-toi, que je voie si ça tient.', { mood: 'peine' }], ['hero', 'Ça tient ?'], ['kaede', 'Non. Mais je recoudrai.', { shot: 'close' }]] },
  } },

  'coeur.rino.semelles': { who: 'rino', start: [{ if: porter, to: 'inconnu' }, { if: garder, to: 'assiette' }, 'the'], nodes: {
    the: {
      say: [
        ['rino', 'Deux cents personnes depuis ce matin. Aucune blessure. Ils ont juste tout, d’un coup.', { mood: 'épuisé' }],
        ['hero', 'Tu leur donnes quoi ?'],
        ['rino', 'Une tasse. Ça ne soigne rien, mais on ne peut pas se tordre les mains en tenant une tasse.', { mood: 'peine' }],
        ['rino', 'L’assiette sert, à la maison. Tous les soirs. Il mange pour dix ans, et il critique le riz.', { mood: 'joie', shot: 'close' }],
      ],
      to: 'pieds',
    },
    assiette: {
      say: [
        ['rino', 'Ma mère t’a mis l’assiette, dimanche. Celle de trop. Elle a dit : il faudra bien qu’elle serve.', { mood: 'peine' }],
        ['hero', 'Je viendrai.', { mood: 'peine' }],
        ['rino', 'Tu as regardé l’assiette comme on regarde quelqu’un. Je l’ai vu. Je regarde toujours les yeux en deuxième, après les mains.', { mood: 'doute', shot: 'close' }],
        ['hero', 'Rinô.', { mood: 'peur' }],
        ['rino', 'Je ne demande pas. Enfin, pas aujourd’hui.', { mood: 'peine' }],
      ],
      to: 'pieds',
    },
    inconnu: {
      say: [
        ['rino', 'Assieds-toi, pose le pied là. On me dit que tu vas à la tour, et que tu y vas là-dessus.', { mood: 'colère' }],
        ['rino', 'Tiens. Couture en croix, nœud de soigneuse. C’est à moi, ça. J’ai réparé les sandales de quelqu’un sans regarder sa figure ?', { mood: 'doute' }],
        ['hero', 'Tu as râlé tout le long.', { mood: 'joie' }],
        ['rino', 'Ça me ressemble. Remonte ta manche, tu as de l’encre. C’est… C’est mon écriture. C’est une liste. Il y a tout le monde.', { mood: 'peur', shot: 'close' }],
        ['hero', 'C’était pour les crier. Le soir de la plaine.'],
        ['rino', 'Et le dernier, tout en bas, près du coude ? Il est plus gros que les autres. Il est repassé trois fois.', { mood: 'doute' }],
        ['hero', 'C’est le mien.', { mood: 'peine' }],
        ['rino', 'Je repasse toujours trois fois ce que j’ai peur de perdre.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'pieds',
    },
    pieds: {
      say: [['rino', 'Bon. Tes semelles. Deux villes, ou cinq ?']],
      pick: [
        { text: 'Cinq. Et le retour.', to: 'cinq' },
        { text: 'Deux. Je rentrerai plus souvent.', to: 'deux' },
        { text: 'Ikue les trouvait affreuses.', to: 'affreuses' },
      ],
    },
    cinq: { say: [['rino', 'Alors c’est du bœuf. Un mois d’ampoules, et après, ce sont elles qui te porteront.', { mood: 'joie' }]], to: 'fin' },
    deux: { say: [['rino', 'C’est la première chose sensée qu’on me dise aujourd’hui.', { mood: 'joie', shot: 'close' }]], to: 'fin' },
    affreuses: { say: [['rino', 'La dame qui a effacé trois mille personnes a un avis sur mes sandales ?', { mood: 'colère' }], ['rino', 'Elle a raison. Donne.', { mood: 'peine' }]], to: 'fin' },
    fin: { say: [['rino', 'Il y a un couple perdu, au marché. Lui, il porte un parapluie en plein soleil. Va les sauver, ils sont trop polis pour demander.', { mood: 'ruse' }]], do: { bond: ['rino', 1] } },
  } },

  // Les parents. Quatre versions, selon la fin et ce qu'on leur a dit.
  'coeur.parents.marche': { who: SANAE, start: [{ if: porter, to: 'inconnus' }, { if: { is: ['ame.choix', 'dire'] }, to: 'dire' }, { if: rompre, to: 'souvenir' }, 'taire'], nodes: {
    dire: {
      say: [
        [KOSEI, 'On est en avance. De deux jours.', { mood: 'joie' }],
        [SANAE, 'De trois. Il avait peur d’être en retard, il s’est trompé dans l’autre sens.', { mood: 'ruse' }],
        [SANAE, 'À la porte, un grand monsieur m’a demandé qui on venait voir. La dernière fois, je n’avais pas osé répondre. J’ai dit : « notre enfant ». J’ai dû m’appuyer au mur.', { mood: 'peine', shot: 'close' }],
        [SANAE, 'Cette nuit-là, tu nous as dit de ne pas rester là. On est restés. Je te préviens, on recommence.', { mood: 'ruse', if: { is: ['portes.parents', 'abri'] } }],
        [KOSEI, 'Cette nuit-là, tu as dit : « Vous êtes venus. » J’y ai pensé pendant tout le retour. J’ai marché dans un fossé.', { mood: 'joie', if: { is: ['portes.parents', 'venus'] } }],
        [KOSEI, 'Et la sangle, elle a tenu ? Je l’ai resserrée dans le noir, cette nuit-là. Depuis, j’y pense en me couchant.', { mood: 'doute', if: { is: ['portes.parents', 'dos'] } }],
        [KOSEI, 'C’est le onzième. J’ai mesuré de tête. Tu as encore poussé, non ? Je l’ai fait un peu grand, pour avoir raison plus longtemps.', { mood: 'joie' }],
      ],
      pick: [
        { text: '[L’ouvrir, en plein soleil]', to: 'ouvrir' },
        { text: '« Tu es venue, alors. »', to: 'tu' },
        { text: 'Vous restez jusqu’à quand ?', to: 'rester' },
      ],
    },
    ouvrir: {
      say: [
        [KOSEI, 'Pas sans pluie ! Ça porte malheur !', { mood: 'peur' }],
        [SANAE, 'C’est lui qui a inventé ça. Pour qu’on les use moins vite.', { mood: 'ruse' }],
        [KOSEI, 'Il est à ta taille. Regarde. Il est à ta taille, Sanae.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'findire',
    },
    tu: {
      say: [
        [SANAE, '« Tu. »', { mood: 'peine', shot: 'close' }],
        [SANAE, 'Tu avais dit demain. Ça fait cent quarante-deux jours. Je ne comptais pas. Kôsei, tu as entendu ?', { mood: 'joie' }],
        [KOSEI, 'Je regarde les baleines.', { mood: 'peine' }],
      ],
      to: 'findire',
    },
    rester: {
      say: [
        [SANAE, 'Jusqu’à ce que tu nous mettes dehors. Poliment.', { mood: 'joie' }],
        [KOSEI, 'J’ai fermé la boutique. J’ai écrit « Je reviens ». Je n’ai pas su quoi mettre après.', { mood: 'peur' }],
        ['hero', 'Je connais quelqu’un à qui ça plaira beaucoup.', { mood: 'joie', shot: 'close' }],
      ],
      to: 'findire',
    },
    findire: { say: [[SANAE, 'File, on t’attend. Tiens-toi bien. Non. Tiens-toi comme tu veux. Je regarde, c’est tout.', { mood: 'peine' }]], do: { give: 'parapluie-onze' } },

    souvenir: {
      say: [
        [SANAE, 'Ne dis rien. Laisse-moi la première phrase, j’ai eu trois jours de route pour l’écrire.', { mood: 'peur' }],
        [SANAE, 'Tu étais à ma table. Je t’ai servi de la soupe, je t’ai demandé si l’enfant avait retrouvé ses parents. Et tu m’as dit : oui.', { mood: 'colère', shot: 'close' }],
        ['hero', 'C’était vrai. Depuis dix minutes.', { mood: 'peine' }],
        [KOSEI, 'Moi, ça m’est revenu devant l’armoire. J’ai compté les dix. J’ai compris pour qui était chacun. J’en ai refait un dans la nuit, il est affreux, je tremblais.', { mood: 'peine' }],
        [KOSEI, 'Et devant votre porte, la nuit des lances, j’en portais deux. Je t’ai dit qu’il y en avait un de trop. À toi, je l’ai dit.', { mood: 'peine', shot: 'close', if: { any: ['abri', 'venus', 'dos'].map((v) => ({ is: ['portes.parents', v] })) } }],
      ],
      pick: [
        { text: 'J’ai eu peur de casser quelque chose.', to: 'casser' },
        { text: '[Leur montrer le bouton bleu]', to: 'bouton' },
        { text: 'La soupe était très bonne.', to: 'soupe' },
      ],
    },
    casser: {
      say: [
        [SANAE, 'C’était déjà cassé. On marchait dessus tous les jours en se demandant ce qui piquait.', { mood: 'peine', shot: 'close' }],
        [KOSEI, 'Elle a bien écrit ça. Elle l’a raturé six fois.', { mood: 'joie' }],
      ],
      to: 'finsouvenir',
    },
    bouton: {
      say: [
        [KOSEI, 'C’est mon fil. Du ciré, du gros. Sanae disait que c’était idiot, sur un manteau.', { mood: 'peine', shot: 'close' }],
        ['hero', 'Tout a fondu. Pas ça.'],
        [SANAE, 'Je retire ce que j’ai dit sur le fil.', { mood: 'peine' }],
      ],
      to: 'finsouvenir',
    },
    soupe: {
      say: [
        [KOSEI, 'Elle était très mauvaise.', { mood: 'joie' }],
        [SANAE, 'Elle était très mauvaise, et tu as fini le bol. J’aurais dû comprendre là.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'finsouvenir',
    },
    finsouvenir: { say: [[SANAE, '« Cher toi. » J’avais commencé comme ça, sans savoir. Maintenant, je peux mettre un nom. {nom}. Voilà. Je n’ai pas fait de tache.', { mood: 'joie' }]], do: { give: 'parapluie-onze' } },

    taire: {
      say: [
        [KOSEI, 'Pardon, c’est ici, la fête ? On livre un parapluie. Je me suis encore trompé de taille, alors je le livre à quelqu’un d’important. Comme ça, personne ne dira rien.', { mood: 'joie' }],
        [SANAE, 'Oh, mais c’est notre locataire ! Kôsei, regarde, c’est notre locataire. Tu montes à la tour pour voir ?', { mood: 'joie' }],
        ['hero', 'On peut dire ça.'],
        [KOSEI, 'Essaie-le, tiens. Oh. Il te va. Il te va aussi, celui-là.', { mood: 'doute', shot: 'close' }],
        [SANAE, 'Chez nous, on ne pleure plus. On nous a dit de remercier quelqu’un, au village. Mais quand on demande qui, tout le monde regarde ses pieds.', { mood: 'doute' }],
      ],
      pick: [
        { text: '[Ouvrir le carnet à la page soixante-deux]', to: 'dits', do: { set: ['coeur.parents', 'dits'] } },
        { text: '« Merci pour le parapluie. »', to: 'taits', do: { set: ['coeur.parents', 'taits'] } },
        { text: 'Vous avez gardé la chambre libre ?', to: 'chambre' },
      ],
    },
    chambre: {
      say: [[SANAE, 'Toujours. J’ai changé les draps lundi. On ne sait jamais.', { mood: 'peine', shot: 'close' }]],
      pick: [
        { text: '[Ouvrir le carnet à la page soixante-deux]', to: 'dits', do: { set: ['coeur.parents', 'dits'] } },
        { text: '« Gardez-la. »', to: 'taits', do: { set: ['coeur.parents', 'taits'] } },
      ],
    },
    dits: {
      say: [
        ['hero', '« Page soixante-deux. Six ans. Un manteau bleu, deux boutons dépareillés. »', { mood: 'peur' }],
        [KOSEI, 'C’est moi qui avais recousu le deuxième.', { mood: 'doute' }],
        [KOSEI, 'Pourquoi j’ai dit ça ?', { mood: 'peur', shot: 'close' }],
        ['hero', '« Une clochette au poignet. Ne pleure pas. Demande où sont ses parents. »', { mood: 'peine' }],
        [SANAE, 'Il y a un nom, en haut de la page. Lis-le.', { mood: 'peur' }],
        ['hero', '{nom}.'],
        [SANAE, 'Je t’avais dit que c’était un joli prénom. Que je l’aurais choisi.', { mood: 'peine' }],
        [SANAE, 'Je l’avais choisi.', { mood: 'peine', shot: 'close' }],
        [KOSEI, 'Onze. J’en ai fait onze. Je savais bien que je ne me trompais pas à ce point.', { mood: 'joie' }],
      ],
      do: { give: 'parapluie-onze' },
    },
    taits: {
      say: [
        [KOSEI, 'De rien. Tu nous rends service. Il encombrait.', { mood: 'joie' }],
        [SANAE, 'Quelqu’un t’attend, le soir, quand tu rentres ?', { mood: 'doute', shot: 'close' }],
        ['hero', 'Oui.', { mood: 'peine' }],
        [SANAE, 'Tant mieux. Je me faisais du souci. C’est ridicule, on ne se connaît presque pas.', { mood: 'joie' }],
      ],
      do: { give: 'parapluie-onze' },
    },

    inconnus: {
      say: [
        [KOSEI, 'Pardon, vous êtes du village ? On livre un parapluie. Le bon est à notre nom, et je ne sais plus qui l’a commandé.', { mood: 'doute' }],
        [SANAE, 'Il a insisté pour venir à pied. Avec un parapluie. Il fait un temps superbe.', { mood: 'ruse' }],
        [KOSEI, 'Tenez, vous qui avez l’air d’avoir la bonne taille. Juste pour voir où je me suis trompé.'],
        [KOSEI, 'Au millimètre. On ne se connaît pas, et je suis tombé juste au millimètre.', { mood: 'peur', shot: 'close' }],
        [SANAE, 'On se souvient de tout le monde, chez nous, depuis l’automne. Et pourtant il reste une chambre. On a fait la liste. Il ne manque personne.', { mood: 'doute' }],
        [KOSEI, 'Vous avez un bouton de chez moi. Là, sur la bretelle. C’est mon fil.', { mood: 'doute', shot: 'close' }],
      ],
      pick: [
        { text: 'Je l’ai trouvé sur la route.', to: 'route' },
        { text: '[Le lui poser dans la main]', to: 'rendre' },
        { text: 'Vous louez toujours la chambre ?', to: 'louer' },
      ],
    },
    route: { say: [[KOSEI, 'Gardez-le. Cousu comme ça, il ne vous lâchera pas. Moi non plus, je ne lâchais rien, à l’époque. Je ne sais plus de quelle époque je parle.', { mood: 'peine' }]], to: 'mange' },
    rendre: { say: [[KOSEI, 'Non. Non, reprenez-le. Il a l’air d’avoir ses habitudes.', { mood: 'peine', shot: 'close' }]], to: 'mange' },
    louer: {
      say: [
        [SANAE, 'Non. On la garde.', { mood: 'peur' }],
        [SANAE, 'Mais si vous passez un soir de pluie, vous frappez. Même tard. Vous frappez, c’est tout.', { mood: 'peine', shot: 'close' }],
      ],
      to: 'mange',
    },
    mange: {
      say: [
        [SANAE, 'Vous avez mangé ?', { mood: 'doute' }],
        ['hero', 'Pas encore.', { mood: 'peine' }],
        [SANAE, 'Vous êtes d’une pâleur. J’ai de la soupe, dans le panier. Je vous préviens, elle est mauvaise.', { mood: 'joie' }],
        ['hero', 'Je sais.'],
        [KOSEI, 'Sanae. Sanae, regarde. Quelqu’un en reprend.', { mood: 'joie', shot: 'close' }],
      ],
      do: { give: 'parapluie-onze' },
    },
  } },

  'coeur.takeru.score': { who: 'takeru', start: [{ if: porter, to: 'porter' }, { if: { any: [rompre, retrouve] }, to: 'ami' }, 'neuf'], nodes: {
    ami: {
      say: [
        ['takeru', 'J’ai perdu. À la fête foraine. Contre toi. Ne le dis pas à mes admirateurs.', { mood: 'colère', if: { is: ['epreuve.coeur.investiture', 3] } }],
        ['hero', 'Ils étaient là. Ils ont applaudi.', { if: { is: ['epreuve.coeur.investiture', 3] } }],
        ['takeru', 'J’ai gagné, et je serai modeste. J’ai prévu trois jours de modestie, avec un discours chaque matin.', { mood: 'joie', if: { is: ['epreuve.coeur.investiture', 1] } }],
        ['takeru', 'Depuis que tout m’est revenu, je réentends ma voix. « On se connaît ? » Je te l’ai demandé combien de fois ?', { mood: 'peine', shot: 'close' }],
        ['hero', 'Je n’ai pas compté.'],
        ['takeru', 'Menteur. Tu as pris ça à Kaede. Combien ?', { mood: 'doute' }],
        ['hero', 'Neuf.', { mood: 'peine' }],
      ],
      to: 'main',
    },
    neuf: {
      say: [
        ['takeru', 'Rien n’est revenu. J’ai cherché. J’ai mangé des boulettes au même endroit, au cas où. Rien.', { mood: 'peine' }],
        ['takeru', 'Alors j’ai décidé qu’on commençait aujourd’hui. Tu as de l’avance sur moi, c’est injuste. Raconte-moi une chose que j’ai ratée.', { mood: 'ruse' }],
        ['hero', 'Tu as glissé d’un pont. Tu as dit que c’était voulu.', { mood: 'joie' }],
        ['takeru', 'Ça ne prouve rien. Ça peut être n’importe quel génie.', { mood: 'joie', shot: 'close' }],
      ],
      to: 'main',
    },
    porter: {
      say: [
        ['takeru', 'Belle partie ! Tu joues comme quelqu’un qui m’a vu jouer. C’est quoi, ton nom ?', { mood: 'joie' }],
        ['hero', '{nom}.'],
        ['takeru', '{nom} ? Attends. C’est sous mon pont, ça. « Takeru », et juste à côté, « {nom} ». Je l’ai lu ce matin. C’est mon clou, c’est mon T qui penche.', { mood: 'peur', shot: 'close' }],
        ['hero', 'Tu t’étais dit qu’à deux, on s’ennuierait moins, là-dessous.', { mood: 'peine', if: retrouve }],
        ['takeru', 'C’est exactement ce que je me serais dit.', { mood: 'peur', if: retrouve }],
        ['hero', 'Il est mal écrit.', { mood: 'joie', if: perdu }],
        ['takeru', 'C’est gravé la tête en bas ! Enfin, je suppose.', { mood: 'colère', if: perdu }],
        ['takeru', 'Je n’aurais jamais mis n’importe qui à côté de moi. Alors tu n’es pas n’importe qui. C’est logique. C’est agaçant.', { mood: 'peine' }],
      ],
      to: 'main',
    },
    main: {
      say: [['takeru', 'J’inscris quoi, pour aujourd’hui ?', { mood: 'doute' }]],
      pick: [
        { text: 'Un partout. Et on recommence samedi.', to: 'samedi' },
        { text: 'Écris juste la date.', to: 'date' },
        { text: '[Lui lancer un anneau à la figure]', to: 'anneau' },
      ],
    },
    samedi: { say: [['takeru', 'Samedi. Je l’écris aussi. Comme ça, même si l’un de nous perd la tête, l’autre saura qu’on l’attend.', { mood: 'joie', shot: 'close' }]], to: 'fin' },
    date: { say: [['takeru', 'La date, et « il faisait beau ». C’est tout ? C’est tout. C’est bien, en fait.', { mood: 'peine', shot: 'close' }]], to: 'fin' },
    anneau: { say: [['takeru', 'Aïe ! Raté ! Enfin, non, réussi ! Ça compte ! Je l’écris, coup déloyal, un point pour toi !', { mood: 'joie' }]], to: 'fin' },
    fin: { say: [['takeru', 'Va. Et pour le discours, évite « mes chers amis ». Commence par le bruit que tu fais quand tu te cognes. Ça met tout le monde à l’aise.', { mood: 'ruse' }]], do: { bond: ['takeru', 1] } },
  } },

  'coeur.nao.tour': { who: NAO, start: [{ if: porter, to: 'porter' }, { if: garder, to: 'garder' }, 'rompre'], nodes: {
    rompre: {
      say: [
        [NAO, 'Vingt-trois marches. J’avais raison, et maintenant tout le monde s’en souvient. C’est la plus belle journée de ma vie.', { mood: 'joie' }],
        [NAO, 'Ils sont deux cents, derrière la barrière. La dame à la chaise a une liste.', { mood: 'peur' }],
        [NAO, 'C’est elle qui t’avait lancé un navet, dans la plaine. Elle l’a gardé. Elle dit qu’il peut resservir.', { mood: 'ruse', if: { is: ['coeur.plaine', 'aller'] } }],
        [NAO, 'Ils ont apporté du pain. Déjà coupé, tout petit. Ils disent que c’est la coutume de chez nous.', { mood: 'joie', if: { is: ['coeur.plaine', 'pains'] } }],
        [NAO, 'Kaede est avec eux. Assise par terre. Elle a pris l’habitude, depuis la plaine. Elle dit qu’on compte mieux d’en bas.', { mood: 'joie', if: { is: ['coeur.plaine', 'terre'] } }],
        ['hero', 'Je monte, je parle, je redescends. Et je les écoute, dans l’ordre de la liste.'],
        [NAO, 'Elle est longue.', { mood: 'peine' }],
        ['hero', 'Garde-moi des graines.', { shot: 'close' }],
        ['shinobi.naruto', 'Nao ! {nom} ! À midi, chez Ichiraku. Et cette fois tu vas payer les douze ryôs que tu dois à Takeru !', { mood: 'joie', shot: 'close', direction: { action: 'salut' } }],
        [NAO, 'Il a fallu que tu te souviennes de ça aussi.', { mood: 'épuisé' }],
      ],
      to: 'fin',
    },
    garder: {
      say: [
        [NAO, 'Vingt-trois marches. Dans tout le village, il n’y a que toi pour savoir que ça vaut un point.', { mood: 'ruse' }],
        [NAO, 'Tu l’as sur toi ? Le carré ?', { mood: 'doute' }],
        ['hero', 'Dans la doublure.'],
        [NAO, 'Tu as dit que tu leur dirais. Il y a une date, au moins ?', { mood: 'peur', if: { is: ['carnet.regle', 'jour'] } }],
        ['hero', 'Oui. Elle est fausse. Mais elle est écrite.', { mood: 'peine', if: { is: ['carnet.regle', 'jour'] } }],
        [NAO, 'Tu as pris quatre kilos en allant dîner chez les gens. C’est la meilleure idée que tu aies eue.', { mood: 'joie', if: { is: ['carnet.regle', 'visite'] } }],
        [NAO, 'Il y a une fenêtre, dans ton bureau. J’ai vérifié. Elle ferme mal. Laisse-la comme ça.', { mood: 'peine', if: { is: ['carnet.regle', 'silence'] } }],
        [NAO, 'Si ça pèse trop, là-haut, siffle. Je siffle faux d’en bas. Personne ne saura pourquoi tu ris.', { mood: 'joie', shot: 'close' }],
        ['shinobi.naruto', 'Hé, vous deux ! J’ai enfin réussi à arracher les trois bons du comptoir.'],
        [NAO, 'Comment tu sais qu’on est trois ?'],
        ['shinobi.naruto', 'Parce que ça fait des années que je mange sur le tabouret du milieu. J’ai jamais laissé personne s’asseoir à côté.', { mood: 'joie' }],
      ],
      to: 'fin',
    },
    porter: {
      say: [
        [NAO, 'Vingt-trois marches. Je les ai comptées petit. Personne ne me croyait.', { mood: 'joie' }],
        ['hero', 'Moi, si.'],
        [NAO, 'J’ai une bille, dans ma poche. Je ne sais pas d’où elle vient. Quand je la touche, j’ai l’impression d’avoir eu raison.', { mood: 'joie', if: { is: ['nao.adieu', 'bille'] } }],
        ['hero', 'Tu avais raison.', { mood: 'peine', shot: 'close', if: { is: ['nao.adieu', 'bille'] } }],
        [NAO, 'Tu connais celle du facteur qui oublie tout ?', { mood: 'ruse', if: { is: ['nao.adieu', 'blague'] } }],
        ['hero', 'Il livre deux fois la même lettre. Elle est nulle.', { mood: 'joie', if: { is: ['nao.adieu', 'blague'] } }],
        [NAO, 'Elle est très nulle ! Tu la connais ! C’est la première fois que quelqu’un la connaît !', { mood: 'joie', shot: 'close', if: { is: ['nao.adieu', 'blague'] } }],
        [NAO, 'Donne ta main, il y a du monde. Non, l’autre. C’est bizarre, je voulais la gauche.', { mood: 'doute', if: { is: ['nao.adieu', 'main'] } }],
        ['hero', 'Ce n’est pas bizarre.', { mood: 'peine', shot: 'close', if: { is: ['nao.adieu', 'main'] } }],
        ['shinobi.naruto', 'Salut ! Moi, c’est Naruto. Tu me connais peut-être pas, mais je crois que je te dois un bol de ramen.', { mood: 'doute', shot: 'close', direction: { action: 'salut' } }],
        ['hero', 'Tu dis ça à tous les inconnus ?'],
        ['shinobi.naruto', 'Ah non ! Seulement à ceux qui portent la même clochette que sur ce dessin. Ça fait des années que je la cherche.'],
        ['hero', 'Je m’appelle {nom}. Ça, c’est Nao. Et celui qui a dessiné la clochette, il invite.', { mood: 'joie' }],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['shinobi.naruto', 'Le bon avec la tortue volante, il est à qui ?', { if: { is: ['shinobi.bon', 'tortue'] } }],
        [NAO, 'À moi. Regarde, elle a mes sandales !', { mood: 'joie', if: { is: ['shinobi.bon', 'tortue'] } }],
        ['shinobi.naruto', 'Et la couronne à quatre pointes, c’est pour le Hokage ?', { mood: 'ruse', if: { is: ['shinobi.bon', 'couronne'] } }],
        [NAO, 'Non. C’est pour le roi des voleurs de prunes. Et je refuse de rendre le trône.', { mood: 'joie', if: { is: ['shinobi.bon', 'couronne'] } }],
        ['shinobi.naruto', 'Bon, je file prévenir Teuchi. Trois bols. Et celui de gauche sans oignon.'],
        [NAO, 'Allez. Monte. Et attention à la marche, il y en a toujours une.', { mood: 'joie' }],
      ],
      pick: [
        { text: '[Monter]', to: 'monte' },
        { text: '« Un pour toi, un pour moi. » [Lui laisser la moitié d’un pain]', to: 'pain' },
      ],
    },
    monte: { say: [[NAO, 'Il y a des courges, en haut. J’ai glissé des graines dans tous les pots du conseil.', { mood: 'ruse' }]] },
    pain: { say: [[NAO, 'Et sept pour ses nerfs. J’adore cette phrase. Je ne sais plus à qui je l’ai prise.', { mood: 'joie', shot: 'close' }]], do: { bond: ['nao', 1] } },
  } },

  'coeur.isao.copie': { who: 'isao', start: 'a', nodes: {
    a: {
      say: [
        ['isao', 'L’école. Tu as choisi l’école en premier. J’ai pleuré sur la feuille d’appel. La moitié de la classe est illisible.', { mood: 'joie', if: { is: ['chapitre.17', 'school'] } }],
        ['isao', 'Le guet. Très bien. J’ai annoncé aux élèves que quelqu’un veillait la nuit. Ils ont demandé si tu ronflais.', { mood: 'ruse', if: { is: ['chapitre.17', 'watch'] } }],
        ['isao', 'Le conseil. Bravo. Tu vas mourir d’ennui, mais les autres dormiront. C’est l’échange le plus vieux du monde.', { mood: 'ruse', if: { is: ['chapitre.17', 'council'] } }],
        ['isao', 'Ikue m’a envoyé le cahier d’Ito. Sans gâteaux. Avec un mot : « Vous aviez raison pour le plat. »', { mood: 'peine', shot: 'close', if: { not: { is: ['coeur.fin', 'porter'] } } }],
        ['isao', 'J’ai retrouvé une copie, en rangeant. À ton nom. Quatre sur vingt, exposé sur les ponts. Dans la marge, j’ai écrit : « Ira loin. Si ça se trouve, à pied. »', { mood: 'doute', shot: 'close', if: porter }],
        ['isao', 'Je ne me rappelle pas l’avoir corrigée. Je me rappelle seulement que j’avais hésité à mettre cinq.', { mood: 'peine', if: porter }],
        ['hero', 'Mettez cinq.', { mood: 'joie', if: porter }],
        ['isao', 'Sadao est passé à l’école, avec sa canne. Il voulait savoir contre qui il avait perdu, au stade. J’ai dit : contre personne. On t’avait gardé la place.', { mood: 'joie', if: { not: { is: ['coeur.fin', 'porter'] } } }],
        ['isao', 'Il demande si tu l’attends toujours, au printemps. Yorie a racheté de la laine.', { mood: 'ruse', if: { all: [{ is: ['isao.stade', 'attendre'] }, { not: { is: ['coeur.fin', 'porter'] } }] } }],
        ['isao', 'Tomoe m’écrit. Elle apprend aux petits de chez elle à s’arrêter à un cheveu. Elle demande si Yuzu vend des règles sans zéro.', { mood: 'joie', if: { all: [{ flag: 'chunin.tomoe' }, { not: { is: ['coeur.fin', 'porter'] } }] } }],
        ['shinobi.iruka', 'J’ai une nouvelle de l’école. Depuis ce matin, les élèves font l’appel eux-mêmes.'],
        ['hero', 'Et s’il manque quelqu’un ?'],
        ['shinobi.iruka', 'Celui qui est assis à côté raconte une bêtise qu’ils ont faite ensemble. On en est encore à la première rangée.', { mood: 'joie', shot: 'close', direction: { action: 'rire' } }],
        ['isao', 'Une dernière question, hors programme. C’est quoi, la différence entre un professeur et la personne qui s’assoit là-haut ?', { mood: 'ruse' }],
      ],
      pick: [
        { text: 'Le professeur a des vacances.', to: 'vacances' },
        { text: 'Les élèves, eux, préviennent quand ils dorment.', to: 'dorment' },
        { text: '[Rendre la copie blanche, avec juste ton nom]', to: 'blanche' },
      ],
    },
    vacances: { say: [['isao', 'Exact. Vingt. Tu as mis dix ans à répondre à une question simple. Je suis très fier.', { mood: 'joie', shot: 'close' }]], to: 'fin' },
    dorment: { say: [['isao', 'Dix-huit. Je garde deux points, au cas où tu deviennes insupportable.', { mood: 'ruse' }]], to: 'fin' },
    blanche: { say: [['isao', 'Tes N. Toujours les échelles. Ça, je le reconnaîtrais n’importe où.', { mood: 'peine', shot: 'close' }]], to: 'fin' },
    fin: { say: [['isao', 'La nuit tombe. Genjirô a mis un banc devant la porte. Il fait semblant que c’est pour lui.', { mood: 'joie' }]] },
  } },

  // Dernière scène du jeu.
  'coeur.genjiro.fin': { who: 'genjiro', start: [{ if: porter, to: 'porter' }, { if: garder, to: 'garder' }, 'rompre'], nodes: {
    rompre: {
      say: [
        ['genjiro', 'J’ai sorti la pierre, ce matin. Je n’ai pas rangé la pierre. Trois coups, et elle est partie. Dix ans que je n’osais pas, pour trois coups.', { mood: 'joie', shot: 'close' }],
        ['hero', 'Elle ne vous manque pas ?'],
        ['genjiro', 'Si. Alors j’en ai fait une autre. Regarde, là. À ta hauteur. Il a fallu que je lève le bras.', { mood: 'peine' }],
        ['genjiro', 'Dix ans que je te devais la fin de « pas encore ». La voilà.', { mood: 'joie', if: { is: ['coeur.entaille', 'repondu'] } }],
        ['genjiro', 'Tu m’as reproché de m’être tu. Celle-là, je te l’annonce : elle est neuve, et elle est à toi.', { mood: 'joie', if: { is: ['coeur.entaille', 'dit'] } }],
        ['genjiro', 'Tu disais que tu arrivais. Tu avais raison. Celle-là, je l’ai faite pour une arrivée.', { mood: 'joie', if: { is: ['coeur.entaille', 'arrivais'] } }],
        ['genjiro', 'Il y a deux cents personnes sur l’avenue. La moitié veut te porter, l’autre veut te parler. Je n’ai pas réussi à les ranger.', { mood: 'peur' }],
      ],
      pick: [
        { text: '[Aller s’asseoir avec ceux qui veulent parler]', to: 'parler' },
        { text: 'Ils ont raison. Ouvrez.', to: 'ouvrez' },
        { text: 'Cinq minutes. Sur votre banc.', to: 'banc' },
      ],
    },
    parler: { say: [['genjiro', 'Je prends le banc. Ils sont vieux, pour la plupart. Et moi, je suis curieux.', { mood: 'joie' }]], to: 'finrompre' },
    ouvrez: { say: [['genjiro', 'Elle ouvre vers nous. Recule un peu. Tu l’oublies toujours.', { mood: 'joie' }]], to: 'finrompre' },
    banc: { say: [['genjiro', 'D’ici, on voit toute la route. Elle est pleine. Je n’avais jamais vu ça.', { mood: 'peine', shot: 'wide' }]], to: 'finrompre' },
    finrompre: {
      say: [
        ['genjiro', 'Ils rentrent. Tu entends ? Il y en a un qui chante. C’est épouvantable.', { mood: 'joie' }],
        ['hero', 'C’est Nao.', { mood: 'joie' }],
        ['genjiro', 'Évidemment que c’est Nao.', { mood: 'peine', shot: 'close' }],
      ],
    },
    garder: {
      say: [
        ['genjiro', 'J’ai sorti la pierre. J’ai frotté toute la matinée, pour de vrai, cette fois. Elle ne part pas.', { mood: 'doute' }],
        ['hero', 'Pourtant, me voilà.'],
        ['genjiro', 'Les pieds, oui.', { mood: 'peine', shot: 'close' }],
        ['genjiro', 'Un couple est passé. Ils pleuraient et ils riaient en même temps, ils m’ont demandé le chemin trois fois. Je leur ai montré la marque. Ils ont mesuré avec un parapluie.', { mood: 'joie', if: { is: ['coeur.parents', 'dits'] } }],
        ['genjiro', 'Un monsieur m’a raconté qu’il avait donné un parapluie à quelqu’un. Il s’est retourné quatre fois, sur la route. Il ne savait pas vers quoi.', { mood: 'peine', if: { is: ['coeur.parents', 'taits'] } }],
        ['genjiro', 'Tes parents sont assis là-bas. Ils disent bonsoir à tout le monde, comme si le village était à eux.', { mood: 'joie', if: { is: ['ame.choix', 'dire'] } }],
        ['genjiro', 'Tu portes quelque chose. Tout le monde regarde ta figure. Moi, je regarde comment les gens marchent.', { mood: 'peur' }],
      ],
      pick: [
        { text: 'Je viendrai vous en lire une page, la nuit.', to: 'page' },
        { text: 'Vous mentez trop mal pour que je vous le dise.', to: 'mal' },
        { text: '[S’asseoir contre la porte et ouvrir le carnet]', to: 'ouvrir' },
      ],
    },
    page: { say: [['genjiro', 'La nuit, je suis là. C’est le principe du poste.', { mood: 'joie' }]], to: 'fingarder' },
    mal: { say: [['genjiro', 'C’est vrai. Alors ne me dis rien, et reste assez longtemps pour que je devine.', { mood: 'ruse' }]], to: 'fingarder' },
    ouvrir: { say: [['genjiro', 'Je ne regarde pas. Je tiens la lampe.', { mood: 'peine' }]], to: 'fingarder' },
    fingarder: {
      say: [
        ['hero', '« Page un. »', { shot: 'wide' }],
        ['genjiro', 'Un peu plus fort. Il y a du vent.', { mood: 'peine', shot: 'close' }],
      ],
    },
    porter: {
      say: [
        ['genjiro', 'Halte.', { shot: 'wide' }],
        ['genjiro', 'Tiens. Tu t’arrêtes bien. D’habitude, les gens font trois pas de trop.', { mood: 'joie' }],
        ['hero', 'On me l’a déjà dit.', { mood: 'peine' }],
        ['genjiro', 'Le rabat de ta sacoche.'],
        ['hero', 'Regardez la bretelle, plutôt.'],
        ['genjiro', 'Oh. Pardon. Je ne savais pas. On ne m’a pas dit à quoi tu ressemblais.', { mood: 'peur' }],
        ['hero', 'Ce n’est rien. {nom}.'],
        ['genjiro', 'C’est joli.', { mood: 'joie' }],
        ['hero', 'Oui. On me le dit tous les matins.', { mood: 'peine', shot: 'close' }],
        ['genjiro', 'Assieds-toi, le banc est pour les gens fatigués. Tu regardes ma lance ? Tout le monde regarde ma lance.', { mood: 'ruse' }],
      ],
      pick: [
        { text: 'Elle est basse, celle-là.', to: 'basse' },
        { text: '[Passer le pouce sur l’entaille]', to: 'pouce' },
        { text: '[Se mettre debout, dos à la lance]', to: 'dos' },
      ],
    },
    basse: { say: [['genjiro', 'Hein ? Oui. Il faut se pencher. Je ne grave jamais si bas.', { mood: 'doute' }]], to: 'finporter' },
    pouce: { say: [['genjiro', 'Doucement. Celle-là, je la polis depuis dix ans, et elle ne part pas.', { mood: 'doute' }]], to: 'finporter' },
    dos: { say: [['genjiro', 'Qu’est-ce que tu fais ? Tu te mesures ? Elle t’arrive à la hanche. Tu as grandi.', { mood: 'joie' }], ['genjiro', 'Enfin. Je dis ça comme ça.', { mood: 'doute' }]], to: 'finporter' },
    finporter: {
      say: [
        ['genjiro', 'Il pleuvait. J’avais mes chaussettes bleues. J’ai crié : halte, et quelqu’un s’est arrêté, très bien, pas plus haut que ma ceinture. Après, il y a un trou.', { mood: 'peine' }],
        ['hero', 'Ça ne presse pas.', { mood: 'peine' }],
        ['genjiro', 'La marque est là, pourtant. C’est ma main. C’est mon couteau. J’attends quelqu’un depuis dix ans, et je ne sais pas qui.', { mood: 'peine', shot: 'wide' }],
        ['hero', 'Bonsoir, Genjirô.'],
        ['genjiro', 'On se connaît, non ?', { mood: 'doute', shot: 'close' }],
      ],
    },
  } },
}

export const quests = {
  'coeur.descente': {
    kind: 'main', rank: 'S', title: 'Sous les petits lits', auto: true, if: { done: 'coeur.passation' },
    steps: [
      { kind: 'talk', who: 'kaede', talk: 'coeur.kaede.corde', goal: 'Kaede prépare une corde et beaucoup trop de pain. Va la voir au relais.' },
      { kind: 'go', at: refuge(0, 50, 'Portail du Refuge', { r: 5 }), goal: 'Prends la route de la frontière, jusqu’au vieux Refuge.' },
      {
        kind: 'walk', who: NAO, at: refuge(0, 48, 'Portail du Refuge'), to: refuge(0, 40, 'Porte du dortoir', { r: 4 }), goal: 'Entre dans le Refuge avec Nao.',
        lines: [
          [NAO, '« Essuyez vos pieds. » Ils sont partis depuis dix ans, et l’écriteau tient toujours à la propreté.'],
          ['hero', 'Tu les essuies.'],
          [NAO, 'On ne sait jamais. Un écriteau, ça peut être vexé.'],
          [NAO, 'Marche à droite. Moi, je suis à gauche. C’est comme ça.'],
          ['hero', 'Pourquoi ?'],
          [NAO, 'Parce que ta clochette est à droite et que je l’entends mieux. Avant, je ne l’entendais que d’un côté. J’ai pris l’habitude.'],
        ],
      },
      {
        kind: 'find', goal: 'Fouille le dortoir des enfants.',
        spots: [
          { at: refuge(-4.6, 36, 'Rangée de lits'), name: 'Trente petits lits', note: 'Un prénom était gravé à la tête de chacun. On les a rabotés, très proprement, avec un rabot de menuisier. Il reste la sciure, balayée en tas.' },
          { at: refuge(4.6, 33, 'Placard à cuillères'), name: 'Trente et une cuillères', note: 'Trente petites, et une grande. La grande est tordue : elle a servi à ouvrir quelque chose. Sur le manche, un G, puis une rature.' },
          { at: refuge(-4.4, 30, 'Clou du plafond'), name: 'Clochette du dortoir', note: 'Pas plus grosse qu’une prune. Un ruban dessus : « Pour les aider à dormir. » Nao la secoue. Il attend, puis il la secoue encore.' },
        ],
      },
      { kind: 'trial', game: 'sanctuaire', at: refuge(0, 17, 'Trappe du dortoir', { r: 5 }), goal: 'Descends sous la trappe et passe les trois salles, avant que le plafond s’en mêle.', with: { rooms: ['lumiere', 'ombre', 'poids'], twist: 'eboulement' } },
      { kind: 'fight', foe: GANTS, at: refuge(2, 12, 'Palier aux cendres', { r: 4 }), goal: 'Quelqu’un brûle des papiers sur le palier. Arrête-le.' },
      {
        kind: 'find', goal: 'Regarde ce que l’homme aux gants n’a pas encore brûlé.',
        spots: [
          { at: refuge(-4.6, 2, 'Étagère de l’élève'), name: 'Quarante enveloppes', note: 'La même adresse sur toutes : la tienne. La première tremble. La trentième est presque droite. Il manque la dernière.' },
          { at: refuge(4.6, 0, 'Clous à gants'), name: 'Clous à gants', note: 'Dix paires de gants de cire, et un mot laissé sous le dernier clou : « Parti. Pardon pour la soupe. » L’écriture est la même que sur les enveloppes.' },
          { at: refuge(-4, -7, 'Creux dans le sable'), name: 'Cinq creux', note: 'Cinq moules cassés, hauts comme des portes, rangés en rond. Au milieu, un creux beaucoup plus petit, large comme un bol. On a marché tout autour. Jamais dessus.' },
        ],
      },
      { kind: 'talk', who: NAO, at: refuge(0, -9, 'Banc de la grille'), talk: 'coeur.nao.assis', goal: 'Nao s’est assis. Va voir ce qui ne va pas.' },
    ],
    reward: [{ xp: 200 }, { money: 60 }],
  },

  'coeur.ikue': {
    kind: 'main', rank: 'S', title: 'La fille qui chantait faux', auto: true, if: { done: 'coeur.noms' },
    steps: [
      {
        kind: 'walk', who: NAO, at: refuge(0, -11, 'Grille ouverte'), to: refuge(0, -15, 'Porte de la fonderie', { r: 3 }), goal: 'Va jusqu’à la porte. Nao tient à sonner.',
        lines: [
          [NAO, '« Sonnez avant d’entrer. » Elle est polie, la fin du monde.'],
          ['hero', 'Tu sonnes ?'],
          [NAO, 'J’ai tiré la chaînette. Ça a fait clic. C’est tout ce que j’entends, moi, clic.'],
          [NAO, 'Encore une fois. Pour le clic.'],
          ['hero', 'Ça fait six.'],
          [NAO, 'On compte, maintenant ? Tu as fréquenté Kaede.'],
        ],
      },
      { kind: 'talk', who: 'ikue', talk: 'coeur.ikue.page', goal: 'Entre. Elle vous attendait.' },
      {
        kind: 'trial', game: 'fantome', at: refuge(4.6, -14, 'Chambre au rideau', { r: 4 }), goal: 'Remets en désordre la chambre qu’Ikue a rangée.',
        with: {
          name: 'Ito',
          objects: [
            { name: 'Tabouret bancal', hint: 'Ikue contourne toujours le même endroit vide, au milieu de la pièce, sans s’en rendre compte.', spot: 'en plein passage, devant la porte' },
            { name: 'Brassard de brancardière', hint: 'La poignée de la porte est plus propre que le reste. Quelque chose y pendait.', spot: 'accroché à la poignée' },
            { name: 'Cahier de chansons', hint: 'Isao a raconté qu’elle chantait en classe, et que personne ne pouvait dormir.', spot: 'sous l’oreiller, ouvert' },
            { name: 'Bottes', hint: 'Le bois du plancher est roussi, à côté du poêle, en deux longues taches.', spot: 'trop près du poêle' },
            { name: 'Bol vide', hint: 'Il y a un rond de soupe séchée sur la couverture. Ikue l’a lavée onze fois.', spot: 'sur le lit, en équilibre' },
          ],
          echo: [
            [ITO, 'Tu as rangé ma chambre ? Mais je ne retrouve rien !', { mood: 'colère' }],
            [ITO, 'Je sais que tu voulais bien faire. Tu veux toujours bien faire. C’est épuisant, maman.', { mood: 'joie' }],
            [ITO, 'Ils sont onze, là-bas, dans la fumée. Ils ne voient rien. Alors je chante, et ils me suivent. Tu sais comme je chante.', { mood: 'peur' }],
            [ITO, 'Le tabouret, tu le laisses où il est. Je reviens jeudi.', { shot: 'close' }],
          ],
        },
      },
      { kind: 'talk', who: 'ikue', talk: 'coeur.ikue.tabouret', goal: 'Ikue s’est cognée au tabouret. Attends qu’elle parle.' },
      {
        kind: 'find', goal: 'Regarde ce qu’Ikue a gardé d’Ito.',
        spots: [
          { at: refuge(-4.6, -22, 'Pilier aux traits'), name: 'Traits de taille', note: 'Une ligne par anniversaire. Le dix-septième est repassé à l’encre. Le dix-huitième est exactement à la même hauteur, d’une écriture plus lente.' },
          { at: refuge(4.6, -21, 'Table au cahier'), name: 'Cahier d’école', note: '« Ma mère fond des cloches. Elle dit que c’est pour les fêtes. » En rouge, dessous : « Bien. Et pour les autres jours ? » C’est l’écriture d’Isao.' },
          { at: refuge(1.5, -29, 'Crochet de la manche'), name: 'Manche nouée', note: 'La manche d’un manteau de dix-sept ans, suspendue au plafond. Dix nœuds, un par an. Quelque chose de petit et de lourd pend au bout, enveloppé.' },
        ],
      },
      { kind: 'wait', hour: 0, at: refuge(-1.5, -22, 'Chaise près du poêle', { r: 3 }), goal: 'Ikue lit le carnet à voix haute. Reste jusqu’au matin.' },
      { kind: 'talk', who: 'ikue', talk: 'coeur.ikue.lecture', goal: 'Elle arrive à la dernière page. Écoute.' },
      { kind: 'fight', foe: 'coeur.ikue', at: refuge(0, -25, 'Pied de la grande cloche', { r: 5 }), goal: 'Empêche-la de monter. Elle t’a dit par où elle frapperait.' },
      { kind: 'talk', who: 'ikue', talk: 'coeur.ikue.apres', goal: 'Ikue s’est assise sur les marches. Assieds-toi aussi.' },
    ],
    reward: [{ xp: 320 }, { money: 60 }],
  },

  'coeur.cloche': {
    kind: 'main', rank: 'S', title: 'Dix nœuds', auto: true, if: { done: 'coeur.ikue' },
    steps: [
      {
        kind: 'walk', who: NAO, at: refuge(-1.5, -27.5, 'Marches de la cloche'), to: refuge(-1.5, -31.5, 'Haut des marches', { r: 3 }), goal: 'Monte avec Nao jusqu’à la grande cloche.',
        lines: [
          [NAO, 'Attention, il manque une marche.'],
          ['hero', 'Je sais. J’ai failli tomber dedans.'],
          [NAO, 'Moi, je suis tombé dedans. J’ai fait ça pour vérifier.'],
          [NAO, 'Regarde-la. Elle est aussi haute que la porte du village. Et il y a dedans une cloche pas plus grande qu’un bol.'],
          ['hero', 'C’est la petite qui commande.'],
          [NAO, 'Ah. Comme Mio.'],
        ],
      },
      {
        kind: 'find', goal: 'Fais le tour de la cloche. Cherche les trois endroits qu’Ikue a montrés.',
        spots: [
          { at: refuge(-4.4, -34, 'Flanc de la cloche'), name: 'Fêlure', note: 'Longue comme une main, fine comme un cheveu. À la craie, à côté : « Ne jamais frapper ici, les six se briseraient. » Le « jamais » est souligné trois fois.' },
          { at: refuge(0, -39, 'Dessous de la cloche'), name: 'Pas de vis', note: 'Le battant tient par une seule vis, enduite de cire. La cire porte une empreinte de pouce, et une date, tous les ans, au même jour.' },
          { at: refuge(4.4, -35, 'Petit creuset'), name: 'Creuset de poche', note: 'Assez grand pour une clochette de poignet, et pas plus. Il n’a jamais servi. L’intérieur est si propre qu’on y voit sa figure.' },
        ],
      },
      { kind: 'talk', who: 'ikue', at: refuge(0, -34.5, 'Sous la grande cloche'), talk: 'coeur.cloche.trois', goal: 'Demande à Ikue comment tout ça se défait.' },
      { kind: 'talk', who: KAEDE, talk: 'coeur.cloche.avis', goal: 'Remonte prendre l’avis des autres, en haut de l’escalier.' },
      { kind: 'trial', game: 'seal', at: refuge(1.5, -29, 'Crochet de la manche'), goal: 'Quand plus rien ne te retient, défais les dix nœuds de la manche. Sans tirer.' },
      { kind: 'wait', hour: 2, at: refuge(1.5, -29, 'Crochet de la manche', { r: 5 }), goal: 'Le dixième nœud est défait. Règle tes comptes, puis reviens attendre la nuit ici.' },
      { kind: 'talk', who: 'ikue', at: refuge(0, -34.5, 'Sous la grande cloche'), talk: 'coeur.cloche.choix', goal: 'Ikue tient la lampe. Après cette conversation, personne ne revient en arrière.' },
      { kind: 'talk', who: 'ikue', at: refuge(0, -34.5, 'Sous la grande cloche'), talk: 'coeur.fin.rompre', goal: 'Frappe la fêlure.', if: rompre },
      { kind: 'talk', who: 'ikue', at: refuge(0, -34.5, 'Sous la grande cloche'), talk: 'coeur.fin.garder', goal: 'Dévisse le battant.', if: garder },
      { kind: 'talk', who: 'ikue', at: refuge(0, -34.5, 'Sous la grande cloche'), talk: 'coeur.fin.porter', goal: 'Fais couler ta clochette dans la fêlure.', if: porter },
      { kind: 'talk', who: KAEDE, talk: 'coeur.cloche.compte', goal: 'Remonte. Quelqu’un tient toujours la corde.' },
    ],
    reward: [{ xp: 400 }, { money: 100 }],
  },

  'coeur.investiture': {
    kind: 'main', rank: 'S', title: 'L’entaille basse', auto: true, if: { all: [{ done: 'coeur.cloche' }, { flag: 'coeur.fin' }] },
    steps: [
      { kind: 'wait', hour: 0, at: village(0, 92, 'Seuil du relais', { r: 5 }), goal: 'Rentre au relais et dors. Tout l’hiver, s’il le faut.' },
      { kind: 'talk', who: 'yorie', talk: 'coeur.yorie.main', goal: 'Le printemps est revenu. Yorie t’attend sur le banc du conseil, avec une écharpe finie.' },
      { kind: 'talk', who: 'kaede', talk: 'coeur.kaede.bretelle', goal: 'Kaede a enfilé une aiguille. Porte-lui ta sacoche.' },
      { kind: 'talk', who: 'rino', at: quartier('hospital', 3, 6, 'Banc des soins'), talk: 'coeur.rino.semelles', goal: 'Montre tes semelles à Rinô, à l’hôpital.' },
      { kind: 'talk', who: SANAE, talk: 'coeur.parents.marche', goal: 'Trouve le couple au parapluie, dans l’allée des seaux du marché.' },
      { kind: 'trial', game: 'tournoi', at: quartier('bazaar', 5, 0, 'Fête du marché', { r: 5 }), goal: 'Bats Takeru aux trois stands, avant qu’on te cherche partout.', with: { rival: 'takeru', stands: ['anneaux', 'lanternes', 'bras'] } },
      { kind: 'talk', who: 'takeru', at: quartier('bazaar', 8, -4, 'Derrière les stands'), talk: 'coeur.takeru.score', goal: 'Takeru compte les points. Va lui parler.' },
      {
        kind: 'walk', who: NAO, to: village(0, -19, 'Haut de l’avenue', { r: 5 }), goal: 'Nao t’attend au relais. Remonte l’avenue avec lui, jusqu’à la tour.', if: rompre,
        lines: [
          [NAO, 'Tout le monde me dit bonjour. La boulangère m’a donné un pain. Elle dit qu’elle m’en doit dix ans.'],
          ['hero', 'Tu l’as mangé ?'],
          [NAO, 'Je négocie les intérêts.'],
          [NAO, 'Ceux qui crient, devant la tour, ils sont venus de loin. J’ai demandé à une dame ce qu’elle te voulait. Elle a répondu : « Du silence. Une heure. Le sien. »'],
          ['hero', 'Je peux faire ça.'],
          [NAO, 'Elle a apporté une chaise. Ça va durer.'],
        ],
      },
      {
        kind: 'walk', who: NAO, to: village(0, -19, 'Haut de l’avenue', { r: 5 }), goal: 'Nao t’attend au relais. Remonte l’avenue avec lui, jusqu’à la tour.', if: garder,
        lines: [
          [NAO, 'Six.'],
          ['hero', 'Six quoi ?'],
          [NAO, 'Six fois que tu souris une seconde trop tard, depuis le relais. La dame au panier. Le petit au cerf-volant. L’homme qui plante des iris.'],
          ['hero', 'Ça se voit ?'],
          [NAO, 'Seulement si on a habité dans le même carnet. Page soixante-quatre. On a une très bonne vue, d’ici.'],
          [NAO, 'Souris à l’heure, maintenant. Voilà la dame des iris. Page deux mille cent.'],
        ],
      },
      {
        kind: 'walk', who: NAO, to: village(0, -19, 'Haut de l’avenue', { r: 5 }), goal: 'Un garçon attend au comptoir du relais. Remonte l’avenue avec lui, jusqu’à la tour.', if: porter,
        lines: [
          [NAO, 'Salut. Je ne te connais pas, mais je marche à ta gauche. Ça te gêne ?'],
          ['hero', 'Non. Pas du tout.'],
          [NAO, 'Tant mieux, mes pieds n’ont pas demandé mon avis.'],
          [NAO, 'Tu sais ce que j’ai trouvé, ce matin, sous mon oreiller ? Une lettre de moi. « Aujourd’hui, tu rencontres {nom}. Marche à sa gauche. Sois drôle, ça aide. »'],
          ['hero', 'Tu les écris tous les soirs.'],
          [NAO, 'Il y en a un plein tiroir. Mais écoute la suite. J’ai ouvert l’enveloppe sur le palier. Et j’étais déjà à ta gauche.'],
        ],
      },
      { kind: 'talk', who: NAO, at: village(-1.5, -24.5, 'Pied de la tour'), talk: 'coeur.nao.tour', goal: 'Avant de monter, parle à Nao. Naruto vous attend au pied de la tour.' },
      { kind: 'chapter', n: 17, leave: true, at: village(0, -28, 'Vingt-trois marches', { r: 4 }), goal: 'Monte, et dis au village par quoi tu commences.', do: { rank: 4 } },
      { kind: 'talk', who: 'isao', talk: 'coeur.isao.copie', goal: 'Isao t’attend sur les marches, avec une copie.' },
      { kind: 'wait', hour: 1, at: village(0, 124, 'Avenue de la porte', { r: 5 }), goal: 'Descends l’avenue jusqu’à la porte. Prends ton temps.' },
      { kind: 'talk', who: 'genjiro', talk: 'coeur.genjiro.fin', goal: 'Genjirô est à son poste. Va lui dire bonsoir.' },
    ],
    reward: [{ xp: 400 }, { money: 100 }],
  },
}

export const items = {
  'bouton-bleu': { name: 'Bouton du milieu', kind: 'gear', slot: 'charme', stats: { vie: 12, garde: 2 }, price: 0, text: 'Bleu, dépareillé, cousu avec du fil à parapluie. Il a survécu à tout, y compris à une fondeuse.' },
  'eclat-faux': { name: 'Éclat qui grince', kind: 'gear', slot: 'charme', stats: { souffle: 3, rupture: 2 }, price: 0, text: 'Un morceau de la cloche d’Ito. Si on le frotte, il chante. Très mal. Tout le monde se retourne, et tout le monde se souvient.' },
  'carnet-noms': { name: 'Carnet des noms', kind: 'key', text: 'Trois mille deux cent six noms, et ce que chacun avait dans les poches. Il est plus lourd la nuit.' },
  'echarpe-yorie': { name: 'Écharpe de séance', kind: 'gear', slot: 'tete', stats: { garde: 2, vie: 10 }, price: 0, text: 'Un rang par discours. Elle gratte exprès. On reste éveillé, et on a chaud.' },
  'parapluie-onze': { name: 'Onzième parapluie', kind: 'gear', slot: 'dos', stats: { garde: 4, vie: 8 }, price: 0, text: 'Manche de frêne, toile bleue. Il est à ta taille. Cette fois, on ne sait pas trop si Kôsei s’est trompé.' },
}

export const foes = {
  [GANTS]: {
    name: 'L’homme aux gants de cire', person: GANTS, school: 'scribe', level: 11, fury: 0.6,
    intro: 'coeur.gants.intro', win: 'coeur.gants.assis', lose: 'coeur.gants.debout',
  },
  'coeur.ikue': {
    name: 'Ikue Tamori, la fondeuse', person: 'ikue', school: 'keeper', level: 14, boss: true,
    intro: 'coeur.ikue.intro', half: 'coeur.ikue.moitie', win: 'coeur.ikue.victoire', lose: 'coeur.ikue.defaite',
  },
}

export const secrets = {
  'coeur.marche-mot': {
    at: refuge(-4.6, 13, 'Trou dans l’escalier'), if: { active: 'coeur.descente' }, name: 'Mot de prévenance',
    text: 'Au fond du trou, à l’endroit exact de la marche manquante, un papier : « Attention, il manque une marche. » Elle avait bien mis un mot. Il est tombé dedans.', do: { xp: 20 },
  },
  'coeur.tessons': {
    at: refuge(4.4, -31, 'Tas de tessons'), if: rompre, name: 'Morceaux triés', do: { xp: 25 },
    text: 'Les éclats de la grande cloche, rangés par taille. Un seul morceau est posé à part, sur un linge propre. L’étiquette dit : « Ito. Ne pas refondre. »',
  },
  'coeur.courges': {
    at: refuge(4.4, -31, 'Très grand pot'), if: garder, name: 'Courges sous la montagne', do: { xp: 25 },
    text: 'La grande cloche, retournée, pleine de terre. Trois feuilles de courge en débordent. Un écriteau, d’une écriture très douce : « Arrosées le jeudi. »',
  },
  'coeur.marge': {
    at: refuge(4.4, -31, 'Cahier de l’escalier'), if: porter, name: 'Notes d’Ikue', do: { xp: 25 },
    text: '« Lundi : quelqu’un est venu, avec du bronze sur les doigts. Mardi : la même personne. Mercredi : pareil. Jeudi : je ne sais toujours pas qui c’est. Je l’aime bien. »',
  },
}
