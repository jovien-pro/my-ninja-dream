// Everything that is not a cook (voix/) or a guest (voix/clients.js): the menu, the
// rules, the neighbour, the lady with the notebook, the impossible table.
// {cook} the cook, {voisin} the neighbour, {nom} {a} {b} people, {plat} a dish.
export const voisin = 'Bidu', critique = 'Dame Ubara'
// Words that follow the person spoken of, not the one who speaks.
export const words = ({ f }) => (f ? { jumeau: 'ma jumelle', lui: 'elle', il: 'elle', Il: 'Elle', le: 'la' } : { jumeau: 'mon jumeau', lui: 'lui', il: 'il', Il: 'Il', le: 'le' })
// {a}, or {de a} where a vowel wants « d’ ».
export const fill = (text, words = {}) => text && text.replace(/\{(de )?(\w+)\}/g, (all, de, k) => (words[k] === undefined ? all : de ? (/^[aeiouyhàâéèêëîïôöûü]/i.test(words[k]) ? 'd’' : 'de ') + words[k] : words[k]))
export const quote = (text, most = 100) => '« ' + (text.length > most ? text.slice(0, most - 1).trimEnd() + '…' : text) + ' »'
const figures = ['zéro', 'une', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize']
export const number = (n) => figures[n] ?? String(n)
export const capital = (t) => t[0].toUpperCase() + t.slice(1)

// ------------------------------------------------------------------ the menu
const baseName = { bouillon: 'Bouillon', vapeur: 'Bouchée vapeur', cru: 'Croquant', rien: 'Assiette vide' }
const touchName = { nature: 'nature', piquant: 'qui pique', miel: 'au miel' }
export const dish = ({ base, touch }) => (base === 'rien' ? 'Assiette vide, bien dressée' : baseName[base] + ' ' + (touch === 'glace' ? (base === 'vapeur' ? 'glacée' : 'glacé') : touchName[touch]))
// {Plat} on its own, {plat} in a sentence, {unplat} with its article.
export function dishWords(d) {
  const Plat = dish(d), plat = Plat[0].toLowerCase() + Plat.slice(1), unplat = (d.base === 'vapeur' || d.base === 'rien' ? 'une ' : 'un ') + plat
  return { Plat, plat, unplat, Unplat: capital(unplat) }
}
const baseNote = { bouillon: 'Ça se boit.', vapeur: 'Mou, léger. Même sans les dents.', cru: 'Ça s’entend jusqu’au bout de la rue.', rien: 'Rien, mais avec du soin.' }
const touchNote = { nature: 'Rien dessus.', piquant: 'Ça réveille.', miel: 'Ça colle au menton.', glace: 'Pour qui a trop chaud.' }
export const note = ({ base, touch }) => (base === 'rien' ? baseNote.rien : baseNote[base] + ' ' + touchNote[touch])
// The table of a guest, said the way a waiter would.
export const where = ({ deg, r }) => (deg < -15 ? 'à gauche' : deg > 15 ? 'à droite' : 'en face') + (r > 8 ? ', au fond' : ', devant')
export const step = { feu: 'remuer', etuve: 'cuire', planche: 'couper', epices: 'assaisonner', glace: 'glacer', passe: 'dresser' }
export const act = {
  feu: 'Remuer', etuve: 'Cuire', planche: 'Couper', epices: 'Assaisonner', glace: 'Casser la glace', passe: 'Dresser', souffler: 'Ranimer le feu', prendre: 'Prendre l’assiette', commande: 'Prendre la commande',
  servir: 'Servir', rentre: 'Raccompagner', ecoute: 'Écouter', poser: 'Poser la bouchée', sentir: 'Faire sentir', designe: 'C’est lui ?',
}
export const stationName = { feu: 'Marmite', etuve: 'Étuve', planche: 'Planche', epices: 'Épices', glace: 'Glace', passe: 'Dressage' }
// What a guest shows without saying it. One object on the table for each.
export const clue = {
  bouillon: ['cache mal la cuillère géante qui dépasse de sa manche', 'a apporté sa cuillère, grande comme une louche'],
  vapeur: ['regarde son dentier sourire tout seul dans un verre', 'a posé ses dents dans un verre, à côté des baguettes'],
  cru: ['a déjà mordu ses baguettes en deux', 'grignote ses baguettes en attendant'],
  nature: ['a retourné le pot à épices, face contre table', 'repousse le pot à épices du bout du doigt'],
  piquant: ['a accroché un collier de piments à la table', 'compte ses piments porte-bonheur'],
  miel: ['lèche le fond d’un pot de miel', 'a le menton qui colle et un pot de miel vide'],
  glace: ['s’évente avec le menu', 's’évente si fort que la lampe vacille'],
}
export const youngClue = { ...clue, vapeur: ['fait parler le dentier de son grand-père, dans un verre', 'a trempé le dentier de son grand-père dans un verre'] }

// ------------------------------------------------------------------ banners
// Sixty characters, one thing to do. The rest is said by somebody.
export const rule = {
  feu: 'Maintiens, puis lâche entre les deux traits.',
  marmite: 'Crève la bulle quand la louche passe dessus.',
  planche: 'Coupe quand la main s’écarte.',
  etuve: 'Maintiens pour lâcher la vapeur avant qu’elle siffle.',
  appat: 'Marche devant {voisin}, sans courir.',
  piquant: 'Maintiens pour verser. Le piment tombe d’un coup.',
  miel: 'Maintiens pour verser. Lâche tôt : le miel traîne.',
  dressage: 'Pose chaque garniture sur sa marque.',
  patience: 'Sers avant que la patience d’un client s’éteigne.',
  tete: 'Marche sans à-coups : l’assiette est sur ta tête.',
  eteint: 'Ranime le feu. Sans lui, plus rien ne cuit.',
  danse: 'Traverse la danse sans toucher personne.',
  seul: 'Cuis tout à la main, marmite et étuve.',
  aide: 'Cours. {voisin} cuit pour toi, et il goûte.',
  moderne: 'Saute le dressage. Chacun décore la sienne.',
  curieux: 'Va chercher ce client et ramène-le à sa table.',
  lui: 'Trouve qui est « lui », et sers pareil, en mieux.',
  autre: 'Trouve qui {il} regarde, et sers pareil, en mieux.',
  deux: 'Sers-le brûlant et glacé, avant que ça tiédisse.',
  girouette: 'Apporte la commande, si elle tient jusque-là.',
  autres: 'Sers la table d’à côté, bien en vue.',
  jumeaux: 'Écoute les deux tables : une moitié du plat chacune.',
  ensemble: 'Sers la première table, puis cours à la seconde.',
  reservee: 'Trouve ce que personne n’a commandé ce soir.',
  flambe: 'Cuis, flambe, puis pose sur la glace.',
  flambeSeul: 'Cuis, puis flambe. {cook} a cassé la glace.',
  mains: 'Redresse l’assiette quand elle penche.',
  radis: 'Coupe des radis pour {voisin}.',
}
export const twistRule = {
  feuilles: 'Pose la garniture entre deux feuilles qui tombent.',
  sable: 'Souffle le sable de l’assiette, puis dresse.',
  eboulement: 'Cherche ton poste : à chaque secousse, deux changent.',
  vent: 'Arrête-toi quand la rafale arrive.',
  brume: 'Suis les voix : les clients se trompent de table.',
  pluie: 'Sers en dix secondes, avant que la pluie noie l’assiette.',
  crue: 'Vise l’endroit où la table va : elles dérivent.',
  tour: 'Pose plus haut : la garniture glisse.',
}
export const label = { rule: 'Nouvelle règle', ce: 'Ce soir', renverse: 'Rien ne va plus', vite: 'Vite', sauve: 'Sauve la soupe. {voisin} attendra.', secousse: 'Tiens bien ce que tu portes.', tremble: 'Secousse' }
export const panel = {
  mise: 'Avant l’ouverture', rush: 'Commandes', hard: 'La table impossible', last: 'Déjà servis ce soir', fin: 'La table réservée', flambe: 'flamber', garde: 'La tenir droite, sans s’affoler', carnet: 'Carnet de {nom}',
  liste: { feu: 'Réveiller le feu', marmite: 'Remuer la marmite', planche: 'Couper les radis', etuve: 'Cuire une bouchée', appat: 'Attirer {voisin} à sa table', epices: 'Assaisonner', passe: 'Dresser l’assiette' }, disparus: 'Radis : disparus. Ça croque encore.',
  attend: '{nom} attend qu’on l’écoute', cuit: '{nom} : {plat}, en cuisine', pret: '{nom} : {plat}, prêt au comptoir', fait: '{nom} : {plat}', servi: '{nom} : servi', parti: '{nom} : reparti sans dîner',
  etapes: '→ {pas}', table: 'table {ou}', appelle: '{nom} appelle : {ou}', ouvre: 'Ouverture dans {t}', cuilleres: 'Patience {de cook}', feuMort: 'Le feu est mort : va souffler', visite: '{nom} visite la cuisine', suivre: 'Suis son regard : qui est-ce ?',
  copie: 'Copier l’assiette {de nom}, garniture double', deux: 'Marmite, glace, puis cours', refait: 'Un plat pour {nom}', chez: 'Apporter l’assiette à {nom}', ecoute: 'Écouter {nom}', ensemble: 'Servir les deux en même temps', chaud: 'Brûlant', froid: 'Glacé', pluie: 'Eau dans l’assiette',
  radis: 'Une commande de {voisin}', assiette: 'Assiette', suite: 'Suite', glacee: 'Glacer : fait par {cook}', raye: 'Rayé par {voisin}.',
}
export const fails = {
  refus: '{cook} plie ton tablier en quatre et le pose devant la porte. Dehors.', gong: 'Ils sont entrés devant un feu éteint. Quelqu’un a commandé une chaise.',
  rush: '{a} et {b} sont repartis sans dîner, bras dessus, bras dessous. Avant ce soir, ils se détestaient.',
  hard: '{a} et {b} s’en vont chercher ensemble quelque chose qui n’existe pas. On les entend rire.',
  lasse: 'Dame Ubara a refermé son carnet. Tout le monde a entendu le petit bruit.',
  tombe: ['', '{a} avait encore ton plat sur l’estomac. Ses mains ont tremblé. {voisin} a rattrapé l’assiette. Avec la bouche.', 'L’assiette a glissé des doigts {de a}. Elle a fait trois tours. La soupe, un seul.', 'Même {a} n’a rien pu faire, et tu sais comme {a} t’aime bien. {voisin} avait déjà la serviette au cou.'],
}

// ----------------------------------------------------------- the neighbour
// Bidu. Says « vous » to everybody, tastes like a professional and hides it badly.
// Wants, once, to be asked. Has given three ladles to two hundred houses and could
// not describe one dish. Remembers every single failure. Never orders: whoever
// orders is recognised.
export const bidu = {
  quels: 'Quels radis ?',
  // Three people would not catch him the same way. It comes back during the rush.
  pris: [
    { id: 'gout', text: '« Ils étaient comment ? »', reply: ['Le premier, un peu long. Le troisième… On ne me l’avait jamais demandé.', 'peine'] },
    { id: 'dette', text: '« Tu me dois cinq radis. »', reply: ['Cinq. C’est noté. Je paie toujours. Tard, mais toujours.', 'doute'] },
    { id: 'moustache', text: '« Il t’en reste un dans la moustache. »', reply: ['Celui-là ? Il est à moi. C’est pour plus tard. Vous avez l’œil.', 'ruse'] },
  ],
  assis: ['Une table ? Pour moi ? D’habitude, on me montre la rue.', 'doute'],
  bouchee: ['Elle est réussie. Tant pis.', 'peine'],
  // gout: he crosses out a wrong dish.
  raye: ['{Unplat} ? Non. Regardez ses mains. Rayez.', 'Pas {unplat}. Vous m’aviez demandé mon avis. Le voilà.'],
  // dette: he brings somebody back to a table, for one radish.
  rembourse: ['Je le ramène. Ça fait un radis. Reste quatre.', 'ruse'], ramene: ['Je la ramène. Ça fait un radis. Reste quatre.', 'ruse'],
  // moustache: the last radish.
  garde: ['Tenez. Celui de la moustache. Il est coupé. Un peu mordu, aussi.', 'joie', 'donne'],
  rate: [
    'Attaque humide. Fin humide. C’est cohérent.', ['Tiens. Du caractère. Très mauvais caractère.', 'joie'], 'Celui-ci, il y avait une idée. Elle est tombée avec.', 'Mieux raté que le précédent. On sent le travail.',
    ['Ne vous excusez pas. On ne m’avait pas surpris depuis le printemps.', 'joie'], 'Long en bouche. Surtout le caillou.', 'Vous le referez ? Exactement comme ça ?', ['On m’en sert de parfaits toute l’année. Vous n’imaginez pas la tristesse.', 'peine'],
  ],
  rien: [['Rien ? Même pas un petit coin brûlé ?', 'peine'], ['Ils sourient tous. C’est inquiétant.', 'doute']],
  aide: ['Moi ? Avec une louche ? On ne m’en a jamais prêté.', 'peur'],
  crie: ['{Plat}. Je vais essayer de ne pas goûter.', '{Plat}. J’ai lu comment on fait.', '{Plat} ! Je l’ai dit fort. C’est comme ça, non ?', '{Plat}. Combien de sel ? Non. Laissez-moi me tromper.'],
  pret: ['{Plat}. Il en manque un peu. C’était pour vérifier.', '{Plat}. Je me suis arrêté à temps. Presque.', '{Plat} ! Quelqu’un va manger ça. C’est moi qui l’ai fait.', '{Plat}. On dirait une vraie. Touchez. Non, ne touchez pas.'],
  mort: ['Le feu est mort. Je n’ai rien touché. Si. La porte.', 'peur'], revit: ['Il est revenu. Merci. Je préparais des excuses.', 'joie'], perdu: ['Oh. Par terre ? Vous permettez ?', 'joie'],
  secours: ['Permettez. J’ai regardé faire deux cents fois. Oh. Ça marche.', 'joie'],
  tient: ['Donnez. J’en ai vu passer, des assiettes. Jamais une qu’il fallait porter.', 'peur'],
  // The page
  tout: ['Tout. Oui.', 'doute'],
  article: {
    'renversé': '« {Unplat}, pour {a}. Arrivé par les airs. Il y avait tout, sauf la surface. »',
    faux: '« {Unplat}. {a} voulait autre chose. {a} avait tort. »',
    'noyé': '« {Unplat}, avec beaucoup de ciel dedans. {a} n’en a rien su. »',
    'tiède': '« {Unplat}, refroidi en route. On y goûtait la course. »',
    parti: '« {Unplat}. {a} n’avait pas attendu. Moi, si. »',
    'tombé': '« Une assiette entière, lâchée par {a}. Attrapée au vol. J’ai crié. »',
  },
  autres: ['Il y en a {n} autres. J’ai repris de tout.', 'joie'],
  autre: ['Il y en a eu un autre. J’ai fini les deux.', 'joie'],
  zero: ['« Rien n’a raté. Je n’ai donc rien goûté. Cinq radis, seulement. Volés. »', 'peine'],
  secret: 'J’ai mangé dans deux cents maisons. Je ne me souviens d’aucune. Celle-ci, si. Il me manque un mot, en bas de la page.',
  fin: [
    { id: 'nom', text: '« Un nom. »' }, { id: 'vrai', text: '« La vérité. Avec les taches. »' }, { id: 'rien', text: '« Rien. Mangez. »' },
  ],
  note: ['', ['Une louche sur trois. La deuxième est tombée dans mon bol. Je ne la rends pas.', 'ruse'], ['Deux louches sur trois. J’ai cherché la dernière. Elle est dans vos cheveux.', 'joie'], ['Trois louches. Comme aux autres. Sauf que là, je sais pourquoi.', 'joie']],
  // The page is put away: said, not written.
  range: ['', ['Une louche sur trois. Je ne l’écris pas. Je le dis.', 'doute'], ['Deux louches sur trois. Je ne l’écris pas. Je le dis.', 'joie'], ['Trois louches. Je ne l’écris pas. Je le dis. Trois.', 'joie']],
  repris: ['Et vous avez recommencé {n}. Ça aussi, je l’ai mis.', 'joie'],
  // Never ordered anything: planted in the first minute, kept for the last.
  commande: { gout: ['Je voudrais commander. Des radis. On m’avait demandé comment ils étaient. Je n’avais pas fini.', 'peur'], dette: ['Je voudrais commander. Des radis. J’en dois {n}. Mettez-en un de plus, que je revienne payer.', 'peur'], moustache: ['Je voudrais commander. Des radis. J’ai fini celui de la moustache.', 'peur'], rien: ['Je voudrais commander. Moi. Des radis. Si ça ne dérange pas.', 'peur'] },
}
// He goes from kitchen to kitchen, and so does the player.
bidu.revu = {
  chut: ['Vous, vous savez. Chut. Quand ils savent, ils salent trop.', 'ruse'],
  gout: ['Le premier, un peu long. Le troisième… Il n’y a que vous pour demander ça.', 'peine'],
  assis: ['La table du coin. Vous y avez pensé. Encore.', 'joie'],
  secret: 'Je ne me souviens d’aucune maison. Sauf celles où vous étiez. Il me manque un mot, en bas de la page.',
}
export const dispute = {
  question: '{cook} s’assoit sur une caisse, le dos tourné. Dans la salle, ça tape avec les cuillères.',
  // Three ways to answer somebody who walks out. It comes back at the end.
  choix: [
    { id: 'seul', text: '« Je vous garde la place. »', note: 'Tu cuis tout, à la main.' },
    { id: 'voisin', text: '« {voisin} ! Tu as faim ? Alors cuisine. »', note: 'Il cuit. Il goûte aussi.' },
    { id: 'clients', text: '« Ce soir, chacun dresse son assiette ! »', note: 'Plus de dressage. Ça se verra.' },
  ],
  clients: ['Moi ? Dresser ? J’ai toujours su que j’avais un don.', 'joie'],
}

// ------------------------------------------------------------------ the room
export const salle = {
  faux: {
    bouillon: ['Et ma cuillère, je la range où ? Je voulais du bouillon.', 'Ça ne se boit pas, ça. J’avais prévu de boire.'],
    vapeur: ['Mes dents sont dans le verre. Il me faut du mou. De la vapeur, quoi.', 'Trop mouillé ou trop dur, je ne sais pas. Je voulais un nuage.'],
    cru: ['Ça ne fait aucun bruit. On dirait que je mange un coussin.', 'Je voulais que ça croque. J’avais prévenu mes baguettes.'],
    rien: ['J’avais dit rien. Et là, il y a quelque chose.', 'Ça, ce n’est pas rien. C’est même beaucoup.'],
    nature: ['Il y a quelque chose dessus. Enlevez.', 'Le pot à épices est à l’envers. C’était un message.'],
    piquant: ['Je ne pleure même pas. C’est très décevant. Où est le piment ?', 'Ça ne pique pas. J’avais apporté mes propres piments, pourtant.'],
    miel: ['Il manque le miel. J’ai fini le pot, moi, en attendant.', 'Et le sucré ? J’ai le menton qui colle pour rien ?'],
    glace: ['J’ai trop chaud, et on m’apporte du chaud.', 'Je voulais du froid. Regardez comme je m’évente.'],
  },
  ailleurs: ['Ce n’est pas à moi, ça. Je veux bien, mais ce n’est pas à moi.', 'J’ai commandé autre chose. Enfin, je crois.', 'Pas pour moi. Ne partez pas trop loin.'],
  brume: ['Par ici ! Non, ce n’est pas ma table. Par ici quand même !', 'Ohé ! Je suis là ! Je crois !', 'Qui a déplacé la rue ? Je suis à la table qui sonne creux !', 'Je vous vois ! Ah non, c’est un poteau. Par ici !'],
  croque: ['Une bouchée. Pour la route.', 'C’est tombé dans ma bouche. Ces choses arrivent.'],
  tendu: ['Tendez, tendez ! J’ai le bras long !', 'Ne bougez plus. Je me penche.'],
}

// ------------------------------------------------------ third phase, impossible
export const impossible = {
  ouvre: ['Il reste ceux que personne ne sert. Je les ai vus renvoyer de l’eau. Enfin. On me l’a raconté.', 'doute'],
  // By the ladles of the rush.
  revient: { peu: ['{a} se rassoit. Après ce que vous avez servi. Quel courage.', '{a} revient. La faim, sans doute. Ou la rancune.'], bien: ['{a} se rassoit. On ne s’éloigne pas d’une assiette pareille.', '{a} en veut encore. Méfiez-vous. C’est comme ça que j’ai commencé.', '{a} revient avec sa cuillère. Lavée.'] },
  lui: {
    text: 'La même chose que lui. En mieux.',
    faux: ['Non. Ça, c’est mon dentiste.', 'Pas par là. On ne se parle plus depuis l’histoire du râteau.', 'Suivez mon nez. Il est assez grand pour ça.'],
    jeune: ['Non. Celui-là, il m’a confisqué une bille.', 'Pas par là. Par là, ça sent la salade.', 'Vous brûlez. Non. Vous gelez.'],
    vrai: { any: ['Voilà. Vous avez vu cette assiette ? Vous avez vu cette tête ?', 'C’est ça. Regardez-moi cette façon de mâcher. On dirait une victoire.', ['Cette table-là. Ne montrez pas du doigt. Trop tard.', 'peur']] },
    jaloux: { any: [['Et pourquoi il y en a quatre, dans la sienne ?', 'colère'], ['Moi aussi, je voulais comme moi, en mieux.', 'peine'], ['On m’avait dit qu’il n’en restait plus, des gros.', 'colère']] },
    bien: { any: [['Pareil, en mieux. Regardez cette figure, là-bas. C’est mon plus beau jour de la semaine.', 'joie'], ['Quatre morceaux ? Je vais manger très lentement. Pour que ça se voie.', 'ruse'], ['C’est mieux que là-bas. Dites-le plus fort.', 'joie']] },
  },
  deux: {
    text: 'Je veux que ça brûle et que ça gèle. En même temps.', question: 'Alors ?',
    options: [
      { text: '« Tiède. C’est la moyenne. »', faux: { any: [['Le tiède, je connais. J’ai fait dix-huit ans de mariage avec.', 'peine'], ['Le tiède, c’est ce qu’on sert à ceux qu’on n’attendait pas.', 'peine']], young: ['Tiède, c’est pour les bébés. J’ai des dents, moi.', 'colère'] } },
      { text: '« Bouillant dedans, sur la glace, et je cours. »', right: true },
      { text: '« Brûlant ce soir, glacé demain. »', faux: { any: [['Demain, je mange chez ma sœur. Autant dire que je ne mange pas.', 'doute']], young: ['Demain, c’est trop loin. J’aurai encore faim, demain.', 'peine'] } },
    ],
    rate: ['Tiède. Des deux côtés. Recommencez, et courez.', 'colère'], bien: { any: [['J’ai le nez gelé et la langue en feu. Je ne sais plus où j’habite. Merci.', 'joie'], ['Ça brûle ! Ça gèle ! Ne m’aidez pas. Je veux savoir qui gagne.', 'joie'], ['Ma dent de gauche vous remercie. Celle de droite est partie.', 'joie']] },
  },
  girouette: {
    text: 'La soupe. Non. Enfin si. Non.', question: 'Vous avez noté quoi ?',
    refus: { any: [['Ah non. Je voulais autre chose. Tenez, comme {b}. Pourquoi c’est toujours mieux chez {b} ?', 'peine'], ['Ce n’est pas ça. Je ne sais pas ce que c’est, mais ce n’est pas ça. Chez {b}, ça sent mieux, non ?', 'doute']] },
    encore: ['Plutôt un poisson. Un oiseau. Un poisson qui vole.', 'La soupe, alors. Mais sans la soupe.', 'Surprenez-moi. Non, pas comme ça.'],
    solution: '{a} ne regarde que l’assiette {de b}. Qu’est-ce que tu fais ?',
    options: [
      { text: 'Refaire un plat. Le quatrième sera le bon.' },
      { text: 'Attendre. Les avis, ça repasse.' },
      { text: 'Servir {b}, bien en vue, et regarder ailleurs.', right: true },
    ],
    vole: { any: [['Celle-là ! C’est celle-là que je veux ! Donnez !', 'joie'], ['Mais voilà ! C’était simple ! Je voulais celle de quelqu’un !', 'joie']] }, volé: { any: [['Eh ! Je n’avais rien demandé, mais c’était à moi !', 'colère'], ['Elle était là. J’avais déjà la bouche ouverte.', 'peine']] }, bien: { any: [['Vous voyez, quand vous voulez.', 'joie'], ['On dira que c’est moi qui l’ai choisie.', 'ruse']] },
  },
  jumeaux: {
    premier: { any: [['Même plat que {jumeau}, au même moment. Le plat, c’est moi. L’assaisonnement, c’est {lui}. On ne se parle plus.', 'colère'], ['Vous voyez {jumeau}, là-bas ? Moi, non. Pareil pour les deux, en même temps. Je dis le plat, {il} dit le reste.', 'colère']] },
    second: { any: [['{Il} vous a dit le plat ? Et l’assaisonnement ? Non ? {Il} oublie toujours ma moitié.', 'peine'], ['{Il} m’a montré du doigt ? Non ? Dommage. L’assaisonnement, c’est moi. Regardez ma table.', 'peine']] },
    question: 'Alors, pour les deux ?', attente: { any: [['{Il} mange déjà ? Je l’entends mâcher ! Dépêchez-vous !', 'peur'], ['On avait dit ensemble ! {Il} a la bouche pleine !', 'colère']] }, tard: ['{Il} a commencé sans moi. Comme pour marcher. Comme pour parler.', 'peine'],
    faux: ['Même ça, {il} l’a mal expliqué.', 'Non. Regardez nos tables. Les deux.', 'C’est {lui} qui a dit ça ? Évidemment.'],
    bien: { any: [['À la bouchée près. Bon. {Il} mâche toujours aussi fort. Ça m’avait manqué.', 'joie'], ['En même temps. {Il} a levé les yeux. Vous avez vu ? Moi, j’ai vu.', 'joie']] },
  },
  parti: ['Je m’en vais. Et je ne sais même pas ce que je voulais.', 'peine'],
}

// ------------------------------------------------------------ last phase, the end
// Dame Ubara. Rents out tables and comes at night to see that none is missing. Wants
// her last one back. Lets nobody serve her since somebody handed her the bill.
export const fin = {
  compte: ['{N}. {M}. {M} ?', 'doute'],
  commande: ['Je prendrai ce que personne n’a pris.', 'ruse'],
  faux: ['On me l’a déjà mangé sous le nez. À gauche.', 'Vu passer. Il y en a sur la nappe.', 'Vous n’écoutez pas les tables. Moi, je ne fais que ça.'],
  oui: ['Voilà. Brûlant. Et glacé. Vous faites une tête.', 'ruse'],
  autres: ['Pas devant moi. La dernière fois, on m’a présenté la note.', 'colère'],
  question: 'Toute la salle s’est levée pour voir. La dame regarde ailleurs.',
  options: [
    { text: 'Fendre la foule et la servir.', faux: 'cook' },
    { text: 'La passer par-dessus les têtes, « pour le fond ».', right: true },
    { text: 'La manger sous ses yeux.', faux: 'bidu' },
  ],
  mangee: ['Non. S’il vous plaît. Une réussie, je ne pourrai pas la rattraper.', 'peine'],
  passe: 'C’est pour le fond ! Faites passer !',
  prend: ['Et celle-ci ? Elle n’est à personne ? Donnez.', 'ruse'], mange: 'Hm.', bon: ['C’est bon. Voilà qui m’ennuie.', 'peine'],
  aveu: ['Je loue les tables. Vous en avez pris {n}. J’en compte {m}. Gardez celle du coin. Une nuit.', 'doute'],
}
// Her tables travel, and she knows who takes one too many.
fin.revu = {
  compte: ['{N}. {M}. Ah. C’est vous.', 'doute'],
  aveu: ['Vous avez pris {n} tables. J’en compte {m}. Avec vous, c’est à chaque fois. Gardez celle du coin.', 'doute'],
}
