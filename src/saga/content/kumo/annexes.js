// Les cimes, à côté de l'histoire : une soupe, des bancs, une chèvre, une moustache, le tonnerre, un gâteau, un combat, une averse.
import { porter } from './oubli.js'
const lieu = (ward, ahead, side, name, more) => ({ site: 'kumo', ward, ahead, side, name, ...more })
const joie = { mood: 'joie' }, peine = { mood: 'peine' }, doute = { mood: 'doute' }, peur = { mood: 'peur' }, ruse = { mood: 'ruse' }, colere = { mood: 'colère' }, epuise = { mood: 'épuisé' }
const pres = (mood) => ({ mood, shot: 'close' }), loin = (mood) => ({ mood, shot: 'wide' })
const si = (condition, extra) => ({ if: condition, ...extra })
const muette = { flag: 'cloche.kumo' }, sonne = { not: 'cloche.kumo' }
const est = (fait, valeur) => ({ is: [fait, valeur] })
const fache = { all: [{ is: ['kumo.choix', 'apres'] }, { not: { done: 'kiri.grive' } }] } // elle ne dit pas encore bonjour
const medaille = (quete, n) => est('epreuve.' + quete, n)

export const talks = {}, quests = {}, items = {}, foes = {}

// Troisième, derrière personne
Object.assign(talks, {
  'kumo.mume.embauche': { who: 'kumo.mume', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.mume', 'Tu sais lire.'],
        ['hero', 'C’est un peu mon métier.'],
        ['kumo.mume', 'Va lire la recette de Bunzo. Clouée au-dessus de sa marmite. Rapporte-moi les mots.'],
        ['hero', 'Vous voulez la voler ?'],
        ['kumo.mume', 'La corriger.', ruse],
        ['kumo.mume', 'Six ans que sa vapeur passe devant mon comptoir. Il y a une faute dedans. Je la sens. Je ne dors plus.', colere],
      ],
      pick: [
        { text: 'Et s’il me demande qui m’envoie ?', to: 'oui', do: { start: 'kumo.soupe' } },
        { text: 'Il est à dix pas. Allez-y, vous.', to: 'pas' },
        { text: 'Je ne me mêle pas des marmites des autres.', to: 'non' },
      ],
    },
    pas: {
      say: [
        ['kumo.mume', 'Quinze.'],
        ['hero', 'Pardon ?'],
        ['kumo.mume', 'Quinze pas. Je balaie jusqu’à sept. Il balaie jusqu’à sept. Il en reste un, au milieu. Il est très sale.', doute],
      ],
      pick: [
        { text: 'Bon. Je vais lire.', to: 'oui', do: { start: 'kumo.soupe' } },
        { text: 'Il faudra bien que quelqu’un le balaie. Pas moi.', to: 'non' },
      ],
    },
    oui: {
      say: [
        ['kumo.mume', 'Dis : la faim.'],
        ['kumo.mume', 'Et reviens vite. Le jury passe déguisé en clients. Il me faut des bras. Les tiens ont l’air de savoir porter.'],
      ],
    },
    non: { say: [['kumo.mume', 'Sage. Et maigre. Reviens quand tu auras faim.', ruse]] },
  } },
  'kumo.bunzo.attendre': { who: 'kumo.bunzo', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.bunzo', 'Tu regardes ma recette ! Normal. Des gens viennent de très loin pour ne pas la comprendre.', joie],
        ['hero', 'L’étape six. Attendre quoi ?'],
        ['kumo.bunzo', 'Attendre ! Soixante secondes, les bras croisés, face à la rue. C’est là que tout se joue.', ruse],
        ['hero', 'Et il se passe quoi, pendant ces soixante secondes ?'],
        ['kumo.bunzo', 'Ça… Ça infuse. C’est du métier, ça ne s’explique pas à quelqu’un qui a encore faim.', doute],
        ['kumo.bunzo', 'Du temps du grand comptoir, je me tournais vers la rue, je prenais l’air profond, et quand je me retournais, elle était bonne ! Comme par magie !', joie],
        ['hero', 'Et Mumé, elle faisait quoi, à l’étape six ?'],
        ['kumo.bunzo', 'Mumé ? Elle toussait dans mon dos. Toujours au même moment. Je n’ai jamais osé lui dire à quel point c’était agaçant.', doute],
        ['kumo.bunzo', 'Tiens, un bol. Et parle-moi comme à une casserole. Les gens d’ici me ménagent, je déteste ça.'],
      ],
      pick: [
        { text: 'Il manque quelque chose.', to: 'franc', do: { set: ['kumo.soupe.avis', 'franc'] } },
        { text: '[Finir le bol, jusqu’à la dernière goutte]', to: 'bol', do: { set: ['kumo.soupe.avis', 'bol'] } },
      ],
    },
    franc: {
      say: [
        ['kumo.bunzo', 'Il manque ! Il manque ! Tout le monde me le dit et personne ne me dit quoi !', colere],
        ['kumo.bunzo', 'Six ans que je rajoute. Du miel. Du piment. Une fois, une botte. La botte, ce n’était pas exprès.', peine],
        ['hero', 'Et la botte, c’était mieux ?'],
        ['kumo.bunzo', 'C’est l’année où je suis monté troisième.', doute],
      ],
      to: 'fin',
    },
    bol: {
      say: [
        ['kumo.bunzo', 'Tu l’as fini.', doute],
        ['hero', 'J’avais faim.'],
        ['kumo.bunzo', 'Personne ne le finit. Ils me laissent toujours deux doigts, au fond. Ils disent que c’est pour mon chat. Je n’ai pas de chat.', peine],
        ['kumo.bunzo', 'Donne-moi ce bol. Je ne le lave pas. Je l’accroche.', joie],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['kumo.bunzo', 'Le jury goûte partout, aujourd’hui. Si je suis encore troisième, j’arrête. Je vends la marmite et je fais des brochettes.', peur],
        ['kumo.bunzo', 'Ne lui dis pas, à elle.'],
        ['kumo.bunzo', 'Ou dis-le. Mais comme si ça t’échappait.', ruse],
      ],
    },
  } },
  'kumo.mume.six': { who: 'kumo.mume', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.mume', 'Alors.'],
        ['hero', 'Os, eau froide, poireau, gingembre. Écumer. Attendre. Saler au bol. Servir en se taisant.'],
        ['kumo.mume', 'Il se tait ?'],
        ['hero', 'Pas vraiment.'],
        ['kumo.mume', 'Redis le six.', doute],
        ['hero', 'Attendre. Soixante secondes, les bras croisés, face à la rue.'],
        ['kumo.mume', 'Passe-moi la louche. Non. L’autre.', doute],
        ['kumo.mume', 'Au bol, le sel flotte. Il s’ennuie. Ça se sale au six. Dans la marmite.'],
        ['kumo.mume', 'Lui, au six, il voulait du miel. Alors je salais dans son dos. Et je toussais, pour couvrir le bruit.', ruse],
        ['hero', 'Il n’a jamais su ?'],
        ['kumo.mume', 'Il disait que c’était l’air d’ici.'],
        ['kumo.mume', 'Six ans qu’il attend devant sa marmite. Et personne ne tousse.', pres('peine')],
        ['kumo.mume', 'Tu lui as dit qu’il manquait quelque chose. Je l’ai entendu crier d’ici. Il criait juste.', si(est('kumo.soupe.avis', 'franc'), ruse)],
        ['kumo.mume', 'Tu as fini son bol. Il l’a montré à toute la rue. Même aux pigeons.', si(est('kumo.soupe.avis', 'bol'), ruse)],
        ['kumo.mume', 'Et pour le jury. Il t’a dit quoi ?', doute],
      ],
      pick: [
        { text: 'S’il est troisième, il vend sa marmite. Ça m’échappe.', to: 'dit', do: { set: ['kumo.soupe.marmite', 'dit'] } },
        { text: '[Te taire, et chercher un tablier]', to: 'tu', do: { set: ['kumo.soupe.marmite', 'tu'] } },
      ],
    },
    dit: {
      say: [
        ['kumo.mume', 'Elle est à moi, cette marmite. La moitié.', colere],
        ['hero', 'Quelle moitié ?'],
        ['kumo.mume', 'Le fond.'],
      ],
      to: 'fin',
    },
    tu: {
      say: [
        ['kumo.mume', 'Tu te tais drôlement.'],
        ['hero', 'C’est l’étape sept.'],
        ['kumo.mume', 'Hum.', ruse],
      ],
      to: 'fin',
    },
    fin: { say: [['kumo.mume', 'Voilà les clients. Celui-là, c’est ton tablier. Serre. Le sel, c’est après.']] },
  } },
  'kumo.mume.sel': { who: 'kumo.mume', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.mume', 'Rien renversé. Rien brûlé. Le monsieur sans crayon a pleuré dans son bol.', si(medaille('kumo.soupe', 3), joie)],
        ['kumo.mume', 'Ne t’habitue pas. Je complimente les jours pairs.', si(medaille('kumo.soupe', 3), ruse)],
        ['kumo.mume', 'Tu sers comme tu marches. Ça déborde, mais ça arrive.', si(medaille('kumo.soupe', 2), ruse)],
        ['kumo.mume', 'La grande marmite. Trente ans, qu’elle avait.', si(medaille('kumo.soupe', 1), peine)],
        ['hero', 'Le trou n’est pas si grand.', si(medaille('kumo.soupe', 1))],
        ['kumo.mume', 'Il a la forme de ton coude. J’y planterai des oignons. Ils auront une porte.', si(medaille('kumo.soupe', 1), ruse)],
        ['kumo.mume', 'Le jury est chez lui dans un quart d’heure. Prends ce cornet. Au six, dans la marmite.'],
        ['hero', 'Vous ne voulez pas le porter vous-même ?'],
        ['kumo.mume', 'S’il me voit, il parle. S’il parle, je réponds. Et la soupe tourne.', doute],
      ],
      pick: [
        { text: 'Je lui dirai que le sel vient de vous.', to: 'nom', do: { set: ['kumo.soupe.sel', 'nom'] } },
        { text: 'Dans son dos, alors. Et je tousserai.', to: 'toux', do: { set: ['kumo.soupe.sel', 'toux'] } },
      ],
    },
    nom: {
      say: [
        ['kumo.mume', 'Dis : du sel. C’est tout.'],
        ['hero', 'Il demandera de qui.'],
        ['kumo.mume', 'Il ne demandera pas. Il va regarder par ici.', doute],
        ['kumo.mume', 'Je serai baissée. Je chercherai une cuillère. Longtemps.', peur],
      ],
      do: { give: 'kumo-cornet-sel' },
    },
    toux: {
      say: [
        ['kumo.mume', 'Montre.'],
        ['hero', 'Hum. Hum.'],
        ['kumo.mume', 'Trop jeune. Plus bas. Comme si tu avais déjà fait la vaisselle.'],
        ['hero', 'Hrrm.'],
        ['kumo.mume', 'Oui. C’est moi, ça.', peine],
      ],
      do: { give: 'kumo-cornet-sel' },
    },
  } },
  'kumo.kiku.jury': { who: 'kumo.kiku', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.kiku', 'Silence ! Le jury a voté. Le jury a aussi renversé, alors si la feuille sent le poireau, je n’y suis pour rien !', joie],
        ['kumo.kiku', 'Soupes de la ville, saison des orages. Première : la marmite de Bunzo !', loin('joie')],
        ['kumo.bunzo', 'Quoi ?', peur],
        ['kumo.kiku', 'Première. Accent grave, je vérifie toujours. Et troisième : le comptoir de Mumé.'],
        ['kumo.bunzo', 'Troisième. Elle. Sous moi.', peur],
        ['kumo.kiku', 'Sous toi, oui, c’est le principe d’une liste.'],
        ['kumo.bunzo', 'Mais non ! Il y a le trou, entre les deux ! Elle va se retrouver toute seule, là-dessous ! J’y ai passé six ans, moi ! Il y a un courant d’air !', peur],
        ['kumo.mume', 'Je mettrai un châle.'],
        ['kumo.bunzo', 'Et puis cette soupe n’est pas à moi. C’est ton sel. Le courrier a dit : du sel. J’ai regardé chez toi, et il n’y avait plus personne au comptoir. Juste un chignon.', si(est('kumo.soupe.sel', 'nom'), doute)],
        ['kumo.bunzo', 'Et puis cette soupe n’est pas à moi. Au six, quelqu’un a toussé. Je n’ai pas osé me retourner. J’ai compté jusqu’à cent vingt, pour que ça dure.', si(est('kumo.soupe.sel', 'toux'), doute)],
        ['kumo.bunzo', 'Kiku. Elle, tu la mets première. Et moi, tu me mets deuxième.'],
        ['kumo.kiku', 'Tu veux que je te mette… comment ?', si(sonne, doute)],
        ['kumo.bunzo', 'Deuxième. Juste derrière elle. Assez près pour lui marcher sur le tablier.', si(sonne)],
        ['kumo.kiku', 'Bunzo. On ne demande pas ça. Il y a des enfants.', si(sonne, peur)],
        ['kumo.kiku', 'Deuxième ? Depuis l’arène, j’ai le droit, remarque. Mais pour les soupes, personne ne l’avait encore demandé. Personne n’osait. Je croyais que c’était mon écriture !', si(muette, doute)],
        ['kumo.bunzo', 'Pourquoi plus personne ne mange ?', loin('peur')],
      ],
      pick: [
        { text: '« Deuxième ! » Vous l’avez tous entendu. Deuxième !', to: 'mot', do: { set: ['kumo.soupe.silence', 'mot'] } },
        { text: '[Laisser tomber ton bol]', to: 'bol', do: { set: ['kumo.soupe.silence', 'bol'] } },
      ],
    },
    mot: {
      say: [
        ['kumo.kiku', 'Moins fort ! Il y a des gens qui l’ont dans l’oreille, maintenant !', peur],
        ['kumo.bunzo', 'Tu vois ? Ça se dit ! Ça se dit, et la vapeur continue de monter !', joie],
        ['kumo.mume', 'Tu cries comme lui. J’en ai deux, à présent.', ruse],
      ],
      to: 'fin',
    },
    bol: {
      say: [
        ['kumo.kiku', 'Un bol cassé, un ! Merci, courrier, on n’entendait plus que moi !', joie],
        ['kumo.bunzo', 'C’était un bol à moi, ça.', doute],
        ['kumo.mume', 'À nous.'],
        ['kumo.bunzo', 'À qui ?', peur],
        ['kumo.mume', 'Regarde le fond. Il y a ton pouce dans la terre. Et le mien.'],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['kumo.kiku', 'J’essaie, hein ! J’essaie ! D, E, U… Ça ne prend pas ! Ça me tombe dans les cils !', si(sonne, peur)],
        ['kumo.kiku', 'Ça prend. Je l’écris. Deux accents, Bunzo, je t’en mets même un troisième, il me reste de la craie !', si(muette, joie)],
        ['kumo.mume', 'La craie, ça s’efface. Pousse-toi. Courrier, tiens-moi ce clou.'],
        ['kumo.kiku', 'Mumé, non ! Pas une louche ! C’est de l’ardoise, on ne cloue pas une louche dans de l’ardoise ! Ah. Eh bien si.', peur],
        ['kumo.bunzo', 'C’est ma louche.', pres('peine')],
        ['kumo.mume', 'Tu l’avais oubliée.'],
        ['kumo.bunzo', 'Il y a six ans.'],
        ['kumo.mume', 'Elle me gênait.', doute],
        ['kumo.mume', 'Et tu ne vends pas la marmite. Le fond est à moi.', si(est('kumo.soupe.marmite', 'dit'), colere)],
        ['kumo.bunzo', 'J’allais vendre la marmite. Le courrier ne te l’a pas dit ?', si(est('kumo.soupe.marmite', 'tu'), doute)],
        ['kumo.mume', 'Pas un mot. Mais le tablier était à l’envers.', si(est('kumo.soupe.marmite', 'tu'))],
        ['kumo.mume', 'Demain, cinq heures. Ta marmite. Au six, je me tourne vers la rue. C’est toi qui sales.'],
        ['kumo.bunzo', 'Et si j’en mets trop ?', peur],
        ['kumo.mume', 'Je tousserai.', joie],
      ],
    },
  } },
})
quests['kumo.soupe'] = {
  kind: 'side', rank: 'D', title: 'Troisième, derrière personne', hook: 'Mumé, première soupe de la ville, cherche quelqu’un qui sait lire.',
  if: { done: 'kumo.deuxieme', not: porter }, from: { who: 'kumo.mume', talk: 'kumo.mume.embauche' },
  steps: [
    {
      kind: 'find', goal: 'Lis la recette de Bunzo sans avoir l’air de lire.',
      spots: [
        { at: lieu('center', -61.5, -5, 'Marmite de Bunzo'), name: 'Recette clouée', note: 'Un, les os. Deux, l’eau froide. Trois, le poireau. Quatre, le gingembre. Cinq, écumer. Six, attendre. Sept, saler au bol et servir en se taisant. Le six est souligné deux fois.' },
        { at: lieu('center', -70, -5, 'Bout du comptoir'), name: 'Comptoir usé', note: 'Le bois est creusé à quatre endroits, deux et deux, côte à côte. Un seul cuisinier, et la place de quatre coudes.' },
        { at: lieu('center', -57, 4.8, 'Tas d’épluchures'), name: 'Planche peinte', note: 'Elle retient les poireaux. Côté mur, on lit encore « Chez Mumé et ». Le trait de scie passe juste après. L’autre moitié est accrochée au-dessus de la marmite.' },
      ],
    },
    { kind: 'talk', who: 'kumo.bunzo', talk: 'kumo.bunzo.attendre', goal: 'Demande à Bunzo ce qu’on attend, à l’étape six.' },
    { kind: 'talk', who: 'kumo.mume', talk: 'kumo.mume.six', goal: 'Récite la recette à Mumé.' },
    {
      kind: 'trial', game: 'banquet', at: lieu('center', -71.5, 4, 'Cuisine de Mumé', { r: 4 }), goal: 'Tiens la cuisine de Mumé pendant que le jury se cache parmi les clients.',
      with: {
        cook: 'kumo.mume',
        guests: [
          'Une soupe première. Pas la première du service. La première. Et je veux voir le Tableau avant de payer.',
          'La même que mon voisin. Mais mieux classée.',
          'Ne me parlez pas. Je suis quatrième mangeur de la ville et je défends mon titre.',
          'Un bol sans os, sans poireau, sans gingembre. Et ne me dites pas que c’est de l’eau. Je suis juge d’eau.',
          'Je ne fais pas partie du jury. Je le précise sans qu’on me le demande. Un bol, vite, on m’a pris mon crayon.',
        ],
      },
    },
    { kind: 'talk', who: 'kumo.mume', talk: 'kumo.mume.sel', goal: 'Rends ton tablier à Mumé.' },
    {
      kind: 'find', goal: 'Sale la marmite de Bunzo pendant qu’il attend, face à la rue.',
      spots: [{ at: lieu('center', -63, -3, 'Marmite de Bunzo'), name: 'Marmite, étape six', note: 'Bunzo croise les bras et prend l’air profond. Soixante secondes. Le sel tombe sans bruit, et l’odeur de toute la rue change d’avis.' }],
      do: { take: 'kumo-cornet-sel' },
    },
    { kind: 'wait', hour: 1, if: { hour: 0 }, at: lieu('center', -71, 0, 'Ardoise des soupes', { r: 5 }), goal: 'Attends que le jury ait fini de lécher ses cuillères.' },
    { kind: 'talk', who: 'kumo.kiku', talk: 'kumo.kiku.jury', at: lieu('center', -71, 0.5, 'Ardoise des soupes'), goal: 'Kiku monte sur un tabouret. Écoute le classement.' },
  ],
  reward: [{ xp: 90 }, { money: 35 }, { bond: ['kumo.mume', 2] }, { bond: ['kumo.bunzo', 1] }, { give: 'kumo-soupe-deux' }],
}
Object.assign(items, {
  'kumo-cornet-sel': { name: 'Cornet de sel', kind: 'key', text: 'Une page de vieux menu, roulée serré. « Chez Mumé et Bunzo, bouillon du jour : le même. »' },
  'kumo-soupe-deux': { name: 'Soupe à deux louches', kind: 'food', stats: { soin: 45 }, price: 20, text: 'Un peu trop salée. Personne n’a rien dit. Quelqu’un a toussé.' },
})

// Le classement des bancs
Object.assign(talks, {
  'kumo.sena.carnetbancs': { who: 'sena', start: 'a', nodes: {
    a: {
      say: [
        ['sena', 'Quarante-trois bancs dans la ville. Je les ai tous essayés.'],
        ['sena', 'Il m’en manque quatre à revoir. Ils sont trop hauts, cette année.', doute],
        ['hero', 'Un banc, ça ne monte pas.'],
        ['sena', 'C’est ce que je leur dis.', ruse],
        ['hero', 'Tu notes quoi ?'],
        ['sena', 'La vue. Le craquement. L’ombre à midi.'],
        ['sena', 'Et combien de respirations avant de pouvoir dire bonjour.'],
        ['hero', 'Celui-ci ?'],
        ['sena', 'Dix-neuf. Il est septième. Tu as attendu le bonjour sans regarder ailleurs, c’est rare.'],
      ],
      pick: [
        { text: 'Donne-moi ton carnet. Je m’assois où tu veux.', to: 'oui', do: { start: 'kumo.bancs' } },
        { text: 'J’ai du courrier. Je préfère rester debout.', to: 'non' },
      ],
    },
    oui: {
      say: [
        ['sena', 'Deux règles. On s’assoit vraiment. Et on regarde dessous.'],
        ['hero', 'Dessous ?'],
        ['sena', 'Les gens signent dessous. Au clou. C’est là qu’ils disent pour qui.', ruse],
      ],
      do: { give: 'kumo-carnet-bancs' },
    },
    non: { say: [['sena', 'Ça passe. Avec les escaliers.', ruse]] },
  } },
  'kumo.masae.dessous': { who: 'kumo.masae', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.masae', 'Courrier. Il y a deux pieds qui dépassent d’un banc de la ville. Il me semble que ce sont les vôtres.'],
        ['hero', 'Je vérifie les clous. C’est pour un classement.'],
        ['kumo.masae', 'Les bancs ne sont pas classés. J’en serais informée.'],
        ['hero', 'Ils le sont. Par votre fille.'],
        ['kumo.masae', 'Ah.', doute],
        ['kumo.masae', 'Et pourquoi n’est-elle pas venue sous ce banc elle-même ?'],
      ],
      pick: [
        { text: 'Elle dit que c’est trop haut, cette année.', to: 'vrai', do: { set: ['kumo.bancs.mere', 'vrai'] } },
        { text: 'Elle va très bien. Elle délègue.', to: 'couvre', do: { set: ['kumo.bancs.mere', 'couvre'] } },
      ],
    },
    vrai: {
      say: [
        ['kumo.masae', 'Onze cents pas depuis l’arène. L’an dernier, elle les faisait en un quart d’heure. Avec deux arrêts.', peine],
        ['hero', 'Vous avez compté ?'],
        ['kumo.masae', 'Il a été… On m’en a fait la remarque.', peur],
      ],
      to: 'long',
    },
    couvre: {
      say: [
        ['kumo.masae', 'Vous mentez pour rendre service. Nous avons un tiroir entier de gens comme vous.'],
        ['hero', 'Il est plein ?'],
        ['kumo.masae', 'Je dors dedans.', ruse],
      ],
      to: 'long',
    },
    long: {
      say: [
        ['hero', 'Celui-là a trente et une places. Qui s’asseyait dessus ?', si({ not: { done: 'kumo.nacelle' } })],
        ['kumo.masae', 'Des gens qui attendaient des ordres.', si({ not: { done: 'kumo.nacelle' } })],
        ['hero', 'Et maintenant ?', si({ not: { done: 'kumo.nacelle' } })],
        ['kumo.masae', 'Il a été décidé de le vernir.', si({ not: { done: 'kumo.nacelle' } })],
        ['kumo.masae', 'Je l’ai fait vernir au printemps. Je voyais les creux de ma fenêtre. Le vernis brille, on ne voit plus qu’eux.', si({ done: 'kumo.nacelle' }, peine)],
        ['kumo.masae', 'Lequel est premier, sur sa liste ?'],
        ['hero', 'Elle ne me l’a pas encore dit.'],
        ['kumo.masae', 'Naturellement. Cela ne concerne pas l’intendance. Vous repasserez me le dire.', doute],
      ],
    },
  } },
  'kumo.sena.releve': { who: 'sena', start: 'a', nodes: {
    a: {
      say: [
        ['sena', 'Assieds-toi. Lis. Écouter, ça ne me coûte pas d’air.'],
        ['hero', 'Le banc scié en deux boite. Un M au clou d’un côté, un B de l’autre.'],
        ['sena', 'Onzième. Dix-neuvième, si on tombe du côté du B.', si({ not: { done: 'kumo.soupe' } }, ruse)],
        ['sena', 'Ils l’ont recloué hier. À deux. Il penche dans l’autre sens. Je le passe quatrième.', si({ done: 'kumo.soupe' }, joie)],
        ['hero', 'Sous celui de l’auberge : « Pour ma fille et son fiancé. Chacun chez soi. » L’accoudoir du milieu est usé des deux côtés.'],
        ['sena', 'Par les coudes. Vingt ans de coudes. Neuvième.', joie],
        ['hero', 'Et le tout petit, c’était pour un chien.'],
        ['sena', 'Pépin. Je l’ai connu. Il soufflait comme moi.'],
        ['sena', 'On montait ensemble. Les gens ne savaient pas lequel des deux plaindre.', joie],
        ['hero', 'Et celui à trente et une places ?'],
        ['sena', 'Hors classement. Je me suis assise une fois. J’ai eu l’impression de prendre la place de quelqu’un.', si({ not: { done: 'kumo.nacelle' } }, doute)],
        ['sena', 'Hors classement. Je sais qui s’asseyait là, maintenant. J’y pose mon carnet, en passant. Pas moi.', si({ done: 'kumo.nacelle' }, peine)],
        ['sena', 'On raconte que tu as crié « deuxième » devant toute l’avenue. J’aurais payé pour être assise là.', si(est('kumo.soupe.silence', 'mot'), joie)],
        ['sena', 'On raconte que tu as cassé un bol pour que Bunzo ait moins peur. Personne ne sait que je sais que c’était exprès.', si(est('kumo.soupe.silence', 'bol'), ruse)],
        ['sena', 'Tu as parlé à ma mère. J’ai reçu une canne. Avec un ruban. C’est signé « l’intendance ».', si(est('kumo.bancs.mere', 'vrai'), colere)],
        ['sena', 'Tu as dit à ma mère que je déléguais. Elle m’a demandé si j’avais besoin d’un bureau.', si(est('kumo.bancs.mere', 'couvre'), joie)],
        ['sena', 'Et toi ? S’il fallait en garder un.'],
      ],
      pick: [
        { text: 'Celui de Pépin. Quelqu’un s’est mis à genoux pour le mesurer.', to: 'pepin', do: { set: ['kumo.bancs.mien', 'pepin'] } },
        { text: 'L’accoudoir. Vingt ans à se toucher le coude.', to: 'coude', do: { set: ['kumo.bancs.mien', 'coude'] } },
        { text: 'Le long. Il attend du monde.', to: 'long', do: { set: ['kumo.bancs.mien', 'long'] } },
      ],
    },
    pepin: { say: [['sena', 'C’est moi. À genoux. J’avais onze ans.', joie], ['sena', 'Je ne l’avais dit à personne. Continue comme ça, et je te prête mon crayon.', ruse]], to: 'fin' },
    coude: { say: [['sena', 'Le père a mis l’accoudoir. La fille a mis du beurre dessus. Pour que ça glisse.', joie]], to: 'fin' },
    long: { say: [['sena', 'Oui.', peine], ['sena', 'Je passe devant vite. Enfin. À ma vitesse.']], to: 'fin' },
    fin: {
      say: [
        ['hero', 'Et le premier de ta liste ?'],
        ['sena', 'Le plus laid de la ville. Viens. Il est juste là. Enfin, juste là-haut.', ruse],
        ['sena', 'Quatre-vingt-huit marches. Je les ai comptées à six ans. Jamais une de plus, j’arrive toujours au banc.'],
      ],
    },
  } },
  'kumo.sena.marches': { who: 'sena', start: 'a', nodes: {
    a: {
      say: [['sena', 'Alors. Au clou. C’est pour qui ?', epuise]],
      pick: [
        { text: 'Personne n’a signé. Mais il a bougé. Quatre fois.', to: 'dit', do: { set: ['kumo.bancs.trous', 'dit'] } },
        { text: '[Glisser la chaussette dans ta manche] Du bois. Des clous.', to: 'tu', do: { set: ['kumo.bancs.trous', 'tu'] } },
      ],
    },
    dit: {
      say: [
        ['sena', 'Bougé comment ?', doute],
        ['hero', 'Il y a ses anciens trous dans la pierre. Au-dessus. Une marche à chaque fois.'],
        ['sena', 'Au-dessus.'],
      ],
      to: 'compte',
    },
    tu: {
      say: [
        ['sena', 'Tu as quelque chose dans la manche.'],
        ['hero', 'Non.'],
        ['sena', 'Une chaussette. Grise. Reprisée au talon.'],
        ['sena', 'C’est moi qui l’ai reprisée. L’hiver dernier. Fais voir la pierre, derrière toi.', doute],
      ],
      to: 'compte',
    },
    compte: {
      say: [
        ['sena', 'Quatre-vingt-huit, à six ans. Aujourd’hui, quatre-vingt-quatre.', doute],
        ['sena', 'Je croyais que je tenais.', pres('peine')],
        ['hero', 'Sena.'],
        ['sena', 'Attends. Je compte.'],
        ['sena', 'Il pèse combien, ce banc, à ton avis ?'],
        ['hero', 'Plus que moi.'],
        ['sena', 'Cet hiver, elle avait mal au dos. Elle a dit que c’était un dossier.', doute],
        ['sena', 'Un dossier ! Et quatre pieds !', joie],
        ['hero', 'La nuit, en chaussettes. Pour que tu n’entendes pas.'],
        ['sena', 'Et le matin, elle me demandait si j’étais bien montée. Avec sa tête de guichet.', peine],
        ['sena', 'Je ne lui parle plus depuis des jours. J’étais assise dessus.', si({ all: [{ done: 'kumo.nacelle' }, sonne] }, colere)],
        ['hero', 'Tu vas lui dire ?'],
        ['sena', 'Elle a déménagé quatre fois un banc pour ne pas avoir à me le dire. Je ne vais pas lui gâcher ça.', ruse],
        ['sena', 'Il grince. Il est vert. On voit un mur. Écris : premier.', joie],
        ['sena', 'Et juste après, le banc de Pépin. C’est le tien. Je te garde la ligne.', si(est('kumo.bancs.mien', 'pepin'))],
        ['sena', 'Et juste après, l’accoudoir. C’est le tien. Je te garde la ligne. On apportera du beurre.', si(est('kumo.bancs.mien', 'coude'))],
        ['sena', 'Et juste après, le long. C’est le tien. On ira s’asseoir au bout. On ne prendra la place de personne.', si(est('kumo.bancs.mien', 'long'))],
        ['sena', 'Hier, elle mesurait l’escalier avec sa ficelle. Pour un rideau, elle a dit.', doute],
        ['sena', 'Toi, tu as des bras. Repasse par ici cette nuit. Par hasard. Et prends le côté lourd.', ruse],
      ],
    },
  } },
  'kumo.masae.aplomb': { who: 'kumo.masae', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.masae', 'Courrier.', peur],
        ['hero', 'Intendante.'],
        ['kumo.masae', 'Il a été décidé de contrôler l’aplomb de ce banc.', si({ not: { done: 'kumo.cloche' } })],
        ['kumo.masae', 'J’ai décidé de contrôler l’aplomb de ce banc.', si({ done: 'kumo.cloche' })],
        ['hero', 'À minuit ?'],
        ['kumo.masae', 'L’aplomb est meilleur la nuit.', doute],
        ['hero', 'En chaussettes ?'],
        ['kumo.masae', 'En chaussette. J’en ai égaré une. Tenez, elle était là-dessous. Le monde est petit.', si(est('kumo.bancs.trous', 'dit'), peur)],
        ['kumo.masae', 'On m’a rendu celle qui manquait. Ce soir, pliée sur mon oreiller. Reprisée.', si(est('kumo.bancs.trous', 'tu'), peine)],
        ['hero', 'Qui vous l’a rendue ?', si(est('kumo.bancs.trous', 'tu'))],
        ['kumo.masae', 'Je n’ai pas posé la question. J’ai plié la chaussette, je l’ai dépliée. C’était une bonne soirée.', si(est('kumo.bancs.trous', 'tu'), peine)],
        ['kumo.masae', 'Puisque le hasard vous a mis dans cet escalier, prenez l’autre bout. Une marche. Sans racler.'],
        ['hero', 'Il est lourd.'],
        ['kumo.masae', 'Un peu plus chaque année. Avec moi. Un, deux.', epuise],
        ['kumo.masae', 'Elle avait six ans. Elle s’est arrêtée là, un soir, au milieu, et elle m’a dit : je regarde le mur. J’ai acheté le premier banc qui passait.', pres('peine')],
        ['hero', 'Il est affreux.'],
        ['kumo.masae', 'Il passait.'],
        ['kumo.masae', 'Elle ne me parle plus. Elle s’assoit encore dessus. Encore un peu à gauche.', si({ all: [{ done: 'kumo.nacelle' }, sonne] }, peine)],
        ['kumo.masae', 'Naturellement, elle ne se doute de rien. N’est-ce pas ?', doute],
      ],
      pick: [
        { text: 'De rien du tout.', to: 'rien', do: { set: ['kumo.bancs.secret', 'rien'] } },
        { text: 'Elle compte très bien, vous savez.', to: 'compte', do: { set: ['kumo.bancs.secret', 'compte'] } },
      ],
    },
    rien: {
      say: [
        ['kumo.masae', 'Vous avez mis quatre secondes à répondre.'],
        ['hero', 'Le banc est lourd.'],
        ['kumo.masae', 'Oui. Ce doit être le banc.', peine],
      ],
      to: 'fin',
    },
    compte: {
      say: [
        ['kumo.masae', 'C’est moi qui lui ai appris. Ici. Une marche, un nombre. Elle a commencé par…', doute],
        ['kumo.masae', 'Non. N’achevez pas. Un peu à gauche.', peur],
        ['hero', 'Je n’ai rien dit.'],
        ['kumo.masae', 'Et je n’ai rien entendu. Il a été entendu que je n’avais rien entendu.', peine],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['kumo.masae', 'Vous deviez me rapporter le premier de sa liste.'],
        ['hero', 'Elle dit que ça ne regarde pas l’intendance.'],
        ['kumo.masae', 'Elle a raison. L’intendance demandait pour une amie.', peine],
        ['kumo.masae', 'Asseyez-vous, maintenant. De tout votre poids.'],
        ['hero', 'Il grince.'],
        ['kumo.masae', 'Bien. Elle entendra que c’est le même.', si(est('kumo.bancs.secret', 'rien'), joie)],
        ['kumo.masae', 'Bien. Elle saura que c’est le même.', si(est('kumo.bancs.secret', 'compte'), joie)],
        ['kumo.masae', 'Prenez ces chaussettes, courrier. Elles ne raclent pas. Et cette conversation n’a pas eu lieu, je vous ferai suivre l’attestation.', ruse],
      ],
    },
  } },
})
quests['kumo.bancs'] = {
  kind: 'side', rank: 'D', title: 'Le classement des bancs', hook: 'Sena cherche quelqu’un qui sache s’asseoir.',
  if: { done: 'kumo.deuxieme', not: porter }, from: { who: 'sena', talk: 'kumo.sena.carnetbancs' },
  steps: [
    { kind: 'wait', hour: 0, if: { hour: [1, 2] }, at: lieu('arena', -7, 0, 'Pied des gradins', { r: 5 }), goal: 'Sous un banc, la nuit, on ne voit que la nuit. Attends le jour au pied des gradins.' },
    {
      kind: 'find', goal: 'Essaie trois bancs, entre l’avenue et le Tableau. Regarde dessous.',
      spots: [
        { at: lieu('center', -86, -5, 'Bas de l’avenue'), name: 'Banc scié en deux', note: 'Les deux moitiés se tournent le dos. Dessous, d’un côté, quatre clous forment un M. De l’autre, un B. La moitié du B a une cale en croûton.' },
        { at: lieu('center', -42, -5, 'En face de l’auberge'), name: 'Banc à gros accoudoir', note: 'Un accoudoir énorme, planté en plein milieu. Dessous, au clou : « Pour ma fille et son fiancé. Chacun chez soi. »' },
        { at: lieu('court', -9.5, 4.8, 'Coin du Tableau'), name: 'Tout petit banc', note: 'L’assise t’arrive au genou. « Pour Pépin, qui ne peut plus sauter. » Il reste des poils roux, et deux creux de la taille d’une patte.' },
      ],
    },
    {
      kind: 'find', goal: 'Il en reste un, très long, sous les fenêtres de l’intendance. Glisse-toi dessous.',
      spots: [
        { at: lieu('court', -3, -4.2, 'Sous les fenêtres de l’intendance'), name: 'Banc trop long', note: 'Trente et un creux bien séparés, comme une boîte à œufs. On l’a verni depuis. Le vernis est neuf partout : plus personne ne s’est assis.' },
      ],
    },
    { kind: 'talk', who: 'kumo.masae', talk: 'kumo.masae.dessous', goal: 'Quelqu’un tousse au-dessus du banc. Sors de là et réponds à l’intendante.' },
    { kind: 'talk', who: 'sena', talk: 'kumo.sena.releve', goal: 'Rapporte tes notes à Sena.', do: { take: 'kumo-carnet-bancs' } },
    {
      kind: 'walk', who: 'sena', to: lieu('arena', 12, 10.8, 'Banc de mi-escalier', { r: 4 }), goal: 'Monte jusqu’au premier du classement, au pas de Sena.',
      lines: [
        ['sena', 'Douze. Ne parle pas.'],
        ['sena', 'Vingt-six. Si. Parle, toi.'],
        ['hero', 'Pour dire quoi ?'],
        ['sena', 'N’importe. Ça raccourcit.'],
        ['hero', 'Sous le banc de Pépin, il y a des traits de scie partout. Un pied, puis l’autre, puis encore le premier. Il a dû pencher longtemps.'],
        ['sena', 'Cinquante et un. Continue.', joie],
        ['hero', 'Je n’ai plus rien sur les chiens.'],
        ['sena', 'Soixante-dix. Les chats.', epuise],
        ['sena', 'Quatre-vingt-trois. Quatre-vingt-quatre.', epuise],
        ['sena', 'Quatre-vingt-quatre ?', doute],
      ],
    },
    {
      kind: 'find', goal: 'Regarde sous le banc pendant que Sena reprend son souffle.',
      spots: [
        { at: lieu('arena', 11, 10, 'Banc de mi-escalier'), name: 'Dessous du banc', note: 'Aucun nom. Quatre gros clous tordus, redressés, replantés. Ils ont beaucoup servi. Une chaussette grise est restée coincée sous un pied.' },
        { at: lieu('arena', 14.2, 11.9, 'Marches du dessus'), name: 'Trous dans la pierre', note: 'Une rangée de trous par marche, sur quatre marches. En haut, la mousse les a bouchés. En bas, la pierre est encore blanche.' },
      ],
    },
    { kind: 'talk', who: 'sena', talk: 'kumo.sena.marches', at: lieu('arena', 12, 10.8, 'Banc de mi-escalier'), goal: 'Sena veut savoir ce qui est écrit dessous.' },
    { kind: 'wait', hour: 2, at: lieu('arena', 11, 10.4, 'Banc de mi-escalier', { r: 5 }), goal: 'Repasse par l’escalier cette nuit. Par hasard.', leave: true },
    { kind: 'talk', who: 'kumo.masae', talk: 'kumo.masae.aplomb', at: lieu('arena', 12, 10.8, 'Banc de mi-escalier'), goal: 'Quelqu’un essaie de soulever le banc sans bruit.' },
  ],
  reward: [{ xp: 80 }, { money: 25 }, { bond: ['sena', 3] }, { give: 'kumo-chaussettes-nuit' }],
}
Object.assign(items, {
  'kumo-carnet-bancs': { name: 'Carnet des bancs', kind: 'key', text: 'Quarante-trois croquis. Sena a dessiné chaque clou, et dans la marge, des petits bâtons : ses respirations.' },
  'kumo-chaussettes-nuit': { name: 'Chaussettes de nuit', kind: 'gear', slot: 'pieds', stats: { garde: 1, vie: 8 }, price: 45, text: 'Grises, épaisses, reprisées au talon. Elles n’ont jamais réveillé personne.' },
})

// La chèvre numéro deux
Object.assign(talks, {
  'kumo.gin.numeros': { who: 'kumo.gin', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.gin', 'Une, trois, quatre. Quatre, recompte avec moi, il en manque une.', doute],
        ['hero', 'Vous venez d’en compter trois. Il y en a trois.'],
        ['kumo.gin', 'Trois, dis-lui qu’il y en a quatre.'],
        ['hero', 'Et la deux ?'],
        ['kumo.gin', 'Une, change de sujet.', peur],
        ['kumo.gin', 'Elle n’a pas de numéro, celle-là. Elle s’est sauvée hier soir, avec ma corde, mon piquet, et la barrière qui tenait au piquet.', colere],
        ['hero', 'Il s’est passé quelque chose ?'],
        ['kumo.gin', 'Quatre, est-ce que je me suis moqué d’elle ? … Quatre dit que non. Quatre ment comme elle respire.', doute],
      ],
      pick: [
        { text: 'Je vais la chercher. Elle répond à quoi ?', to: 'oui', do: { start: 'kumo.chevre' } },
        { text: 'Elle rentrera quand elle aura faim.', to: 'faim' },
        { text: 'Je porte des plis. Pas des chèvres.', to: 'non' },
      ],
    },
    faim: {
      say: [
        ['kumo.gin', 'Trois, raconte.'],
        ['kumo.gin', 'Trois préfère que ce soit moi. Elle n’a pas touché à son foin depuis lundi. Elle le poussait vers les autres. Avec le nez. Proprement.', peine],
      ],
      pick: [
        { text: 'Par où elle est partie ?', to: 'oui', do: { start: 'kumo.chevre' } },
        { text: 'Je repasserai voir si elle est rentrée.', to: 'non' },
      ],
    },
    oui: {
      say: [
        ['kumo.gin', 'Elle ne répond à rien, voilà le souci. Les autres, je les appelle. Elle, je dis : « Et toi, là. »', peine],
        ['kumo.gin', 'Prends une pomme. Une, ne fais pas cette tête, c’est pour ta sœur.'],
      ],
    },
    non: { say: [['kumo.gin', 'Une, pousse-toi, laisse passer. C’est quelqu’un de très occupé.', ruse], ['kumo.gin', 'Moi non plus, Une. Moi non plus, je n’y crois pas.']] },
  } },
  'kumo.yasuke.epissure': { who: 'kumo.yasuke', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.yasuke', 'Marche doucement. Elle repose.'],
        ['hero', 'La chèvre est ici ?'],
        ['kumo.yasuke', 'La corde. Je viens de la mouiller.'],
        ['kumo.yasuke', 'La chèvre, je l’ai eue ce matin. Elle vient tous les soirs. Elle se met devant mes boucles. Elle ne touche pas. Elle regarde.'],
        ['hero', 'Vous l’avez dit à Gin ?'],
        ['kumo.yasuke', 'Il m’aurait demandé ce que ça me faisait.', doute],
        ['kumo.yasuke', 'Ce matin, elle a mordu. L’anneau, là, sur le clou. Elle a tendu. J’ai tendu. J’ai lâché le premier.', ruse],
        ['hero', 'Quel genre d’anneau ?'],
        ['kumo.yasuke', 'De bât. Ça passe au cou d’une bête, pour porter. Trois tours, le bout rentré à gauche. C’est ma main.'],
        ['hero', 'Vous en faites pour les chèvres ?'],
        ['kumo.yasuke', 'Jamais.', si(sonne)],
        ['kumo.yasuke', 'Et celui-là est usé jusqu’au cœur. Une bête a marché des années avec. Je sais pas laquelle.', si(sonne, peur)],
        ['kumo.yasuke', 'Un seul. Hama ne voulait plus porter les couvertures. Elle disait : la chèvre a quatre jambes.', si(muette, pres('peine'))],
      ],
      pick: [
        { text: 'Vous auriez pu tirer plus fort.', to: 'tirer', do: { set: ['kumo.chevre.corde', 'tirer'] } },
        { text: 'Vous voulez que je vous le rapporte ?', to: 'rendre', do: { set: ['kumo.chevre.corde', 'rendre'] } },
      ],
    },
    tirer: { say: [['kumo.yasuke', 'Oui.'], ['kumo.yasuke', 'Elle avait les yeux fermés. Je n’ai pas voulu gagner contre ça.', peine]], to: 'fin' },
    rendre: { say: [['kumo.yasuke', 'Non.'], ['kumo.yasuke', 'Je voudrais savoir où elle le range.', doute]], to: 'fin' },
    fin: { say: [['kumo.yasuke', 'Elle a pris par la corniche. Ne cours pas derrière, elle tire. Cours à côté.']] },
  } },
  'kumo.gin.corniche': { who: 'kumo.gin', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.gin', 'Trois m’a dit de ne pas monter. Je suis monté.', epuise],
        ['kumo.gin', 'Et toi, là. On rentre.'],
        ['hero', 'Elle vous tourne le dos.'],
        ['kumo.gin', 'Je connais. C’est surtout ça que je connais, d’elle.', peine],
        ['kumo.gin', 'Cinq !'],
        ['hero', 'Cinq ?'],
        ['kumo.gin', 'J’essaie. Cinq ! Douze ! Zéro !', colere],
        ['hero', 'À zéro, elle a baissé les oreilles.'],
        ['kumo.gin', 'Pas zéro. Pardon. Pas zéro.'],
        ['hero', 'Elle est chez vous depuis quand ?'],
        ['kumo.gin', 'Il n’y a personne, ici, pour répondre à ma place.', loin('peur')],
        ['hero', 'Il y a elle.'],
        ['kumo.gin', 'Dix ans. Elle est montée par ce chemin, une nuit d’orage. Toute seule. Un bât sur le dos, bien sanglé, et des couvertures trempées.'],
        ['hero', 'Les couvertures de qui ?'],
        ['kumo.gin', 'Je me suis dit : ils arrivent derrière. J’ai laissé la barrière ouverte. J’ai fait chauffer du lait. Beaucoup de lait.', peine],
        ['hero', 'Et ?'],
        ['kumo.gin', 'Il a tourné.'],
        ['kumo.gin', 'Trente et un bols, il m’aurait fallu. Je peux le dire, maintenant. Ça ne le réchauffe pas.', si(muette, peine)],
        ['kumo.gin', 'On ne donne pas un numéro à la chèvre de quelqu’un. J’ai sauté le sien. Le temps qu’on vienne la chercher.'],
        ['kumo.gin', 'Et un hiver, j’ai compté : une, trois, quatre. Et ça m’a paru juste.', doute],
        ['hero', 'Vous le lui avez dit ?'],
        ['kumo.gin', 'À elle ? C’est une chèvre !', colere],
        ['kumo.gin', 'Quatre est au courant.', doute],
        ['kumo.gin', 'Bon. Deux.', pres('peur')],
        ['hero', 'Elle a levé la tête.'],
        ['kumo.gin', 'Deux. C’est à toi. C’était à toi le premier soir. Et moi, je regardais par-dessus ta tête pour voir si quelqu’un arrivait. Excuse-moi.', peine],
        ['kumo.gin', 'Ne bouge plus. Elle recule. Elle recule encore. Elle m’a marché sur le pied.', joie],
        ['hero', 'Exprès ?'],
        ['kumo.gin', 'J’espère bien.', joie],
        ['kumo.gin', 'Elle ne lâche pas l’anneau. Qu’est-ce que j’en fais, moi ? C’est à toi que je demande. Les autres sont en bas.'],
      ],
      pick: [
        { text: 'Laissez-le-lui au cou. Elle le portait avant d’être à vous.', to: 'anneau', do: { set: ['kumo.chevre.signe', 'anneau'] } },
        { text: 'Gravez d’abord sa gamelle. Elle le posera quand elle voudra.', to: 'grave', do: { set: ['kumo.chevre.signe', 'grave'] } },
      ],
    },
    anneau: {
      say: [
        ['kumo.gin', 'Avant d’être à moi. Oui.', doute],
        ['kumo.gin', 'Il faudra le recoudre, il s’ouvre. Fais-le, toi. Moi, si je lui touche le cou, je vais lui raconter ma vie.', ruse],
      ],
    },
    grave: {
      say: [
        ['kumo.gin', 'Un deux, ça se dessine comment ? Je n’en ai jamais fait un.', doute],
        ['hero', 'Un cou, une tête, une barre dessous.'],
        ['kumo.gin', 'C’est presque une chèvre, alors. Fais le cou. Je ferai la barre.', joie],
      ],
    },
  } },
  'kumo.gin.rentree': { who: 'kumo.gin', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.gin', 'Une, on se tait. Ce soir, c’est le courrier qui fait rentrer.'],
        ['hero', 'Pourquoi moi ?'],
        ['kumo.gin', 'J’ai une mauvaise habitude dans la bouche. Elle part toute seule. Mets-toi là. Tu fais l’appel. Après, elles rentrent.', doute],
        ['hero', 'Une.'],
        ['kumo.gin', 'Elle a entendu. Elle te snobe, c’est normal, elle snobe aussi la pluie.', joie],
        ['kumo.gin', 'Trois, attends. J’ai dit : attends.'],
      ],
      pick: [
        { text: '« Deux ! »', to: 'crier', do: [{ set: ['kumo.chevre.appel', 'crier'] }, { bond: ['kumo.gin', 1] }] },
        { text: '[Te taire et regarder Gin]', to: 'taire', do: [{ set: ['kumo.chevre.appel', 'taire'] }, { bond: ['kumo.gin', 1] }] },
      ],
    },
    crier: {
      say: [
        ['kumo.gin', 'La tête de Trois ! Regarde la tête de Trois ! Elle lui passait devant depuis toujours !', joie],
        ['kumo.gin', 'Trois, ne boude pas. Allez, on rentre. Dans l’ordre !', joie],
      ],
    },
    taire: {
      say: [
        ['kumo.gin', 'Eh bien ? C’est ton tour.'],
        ['kumo.gin', 'Ah.', peur],
        ['kumo.gin', 'Deux.'],
        ['kumo.gin', 'Ses oreilles ! Tu as vu ses oreilles ? Allez, on rentre. Dans l’ordre !', joie],
      ],
    },
  } },
  // Entre les deux conversations, les quatre chèvres passent la barrière à pied.
  'kumo.gin.fermee': { who: 'kumo.gin', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.gin', 'Deux est rentrée juste après Une. Trois boude encore. Regarde-la.', si(est('kumo.chevre.appel', 'crier'), joie)],
        ['kumo.gin', 'Elle est passée. Elle n’a même pas ralenti. Tu as vu comme elle n’a pas ralenti ?', si(est('kumo.chevre.appel', 'taire'), joie)],
        ['kumo.gin', 'Avant, elle attendait dehors que je ferme. Et elle entrait par le trou de la haie. Je croyais que c’était un genre qu’elle se donnait.', peine],
        ['hero', 'Et ce soir ?'],
        ['kumo.gin', 'L’anneau a tapé contre la barrière. Toc. Quatre en veut un aussi, maintenant. Merci bien.', si(est('kumo.chevre.signe', 'anneau'), ruse)],
        ['kumo.gin', 'Elle mange dans sa gamelle. Il est affreux, notre deux. Elle l’a léché avant le foin.', si(est('kumo.chevre.signe', 'grave'), joie)],
        ['kumo.gin', 'Yasuke est venu. Il a salué. Pas moi. Elle. Il lui a dit : « Tu tires bien. »', si(est('kumo.chevre.corde', 'tirer'), doute)],
        ['kumo.gin', 'Yasuke est venu. Il a posé une corde neuve devant la porte. Pour qu’elle la range avec l’autre, il a dit.', si(est('kumo.chevre.corde', 'rendre'), doute)],
        ['hero', 'Elle regarde encore vers le col.', si(sonne)],
        ['kumo.gin', 'Oui. Mais en mâchant.', si(sonne, peine)],
        ['hero', 'Elle ne regarde plus le col.', si(muette)],
        ['kumo.gin', 'Non. Elle regarde Trois manger. C’est bien pire.', si(muette, joie)],
        ['kumo.gin', 'Tiens, un fromage. C’est de la part de Quatre.'],
        ['hero', 'Merci, Quatre.'],
        ['kumo.gin', 'Elle dit : de rien.'],
        ['kumo.gin', 'Moi aussi.', joie],
      ],
    },
  } },
})
quests['kumo.chevre'] = {
  kind: 'side', rank: 'D', title: 'La chèvre numéro deux', hook: 'Gin compte ses chèvres et n’aime pas le total.',
  if: { done: 'kumo.deuxieme', not: porter }, from: { who: 'kumo.gin', talk: 'kumo.gin.numeros' },
  steps: [
    {
      kind: 'find', goal: 'Regarde comment vivait la chèvre qui s’est sauvée.',
      spots: [
        { at: lieu('shrine', -12, -5, 'Mangeoires'), name: 'Quatre gamelles', note: 'Un 1, un 3, un 4, creusés au couteau. La quatrième n’a rien dessus. C’est la seule que quelqu’un astique.' },
        { at: lieu('shrine', -4.4, -2.8, 'Litière'), name: 'Creux dans la paille', note: 'Trois au fond, serrés, au chaud. Un tout seul devant la porte, tourné vers le col.' },
        { at: lieu('shrine', -10.5, 4.6, 'Trou de la barrière'), name: 'Traces', note: 'Elle n’a pas sauté la barrière. Elle est partie avec. Deux sillons bien droits mènent au hangar aux cordes.' },
      ],
    },
    { kind: 'talk', who: 'kumo.yasuke', talk: 'kumo.yasuke.epissure', goal: 'Les sillons s’arrêtent chez le cordier. Demande à Yasuke.' },
    { kind: 'trial', game: 'hunt', with: { proie: 'chevre' }, at: lieu('shrine', 12.4, 0.4, 'Pied de la corniche', { r: 5 }), goal: 'Rattrape la chèvre. Elle a quatre pattes, de l’avance et un bout de barrière.' },
    {
      kind: 'find', goal: 'Approche-toi de la corniche où elle s’est arrêtée.',
      spots: [
        { at: lieu('shrine', 15, 6.8, 'Corniche'), name: 'Anneau de corde', note: 'Elle se tient dessus, les quatre pieds serrés. Tu tends la main. Elle ne mord pas. Elle repousse tes doigts du bout du nez, un par un.' },
        { at: lieu('shrine', 12, 5, 'Corniche'), name: 'Herbe', note: 'Bien verte, bien haute. Elle n’y a pas touché. La terre est usée juste au bord, là où l’on voit tout le col.' },
      ],
    },
    { kind: 'talk', who: 'kumo.gin', talk: 'kumo.gin.corniche', at: lieu('shrine', 13.4, 5.8, 'Corniche'), goal: 'Gin est monté. Il parle à la chèvre, et elle regarde ailleurs.' },
    {
      kind: 'find', if: est('kumo.chevre.signe', 'grave'), goal: 'Grave le cou du 2 sur la gamelle.',
      spots: [{ at: lieu('shrine', -12, -5, 'Mangeoires'), name: 'Gamelle sans numéro', note: 'Le cou est de toi. La barre est de Gin, elle part vers le bas. La chèvre surveille les travaux et marche deux fois sur l’outil.' }],
    },
    {
      kind: 'find', if: est('kumo.chevre.signe', 'anneau'), goal: 'Recouds l’anneau de corde, près des mangeoires.',
      spots: [{ at: lieu('shrine', -12, -5, 'Mangeoires'), name: 'Anneau de bât', note: 'Elle baisse le cou toute seule, à la bonne hauteur, comme une bête qu’on a sanglée tous les matins. Tu couds. Elle mâche ta manche.' }],
    },
    { kind: 'wait', hour: 1, at: lieu('shrine', -7.5, 0, 'Barrière réparée', { r: 5 }), goal: 'Attends l’heure de rentrer les chèvres.' },
    { kind: 'talk', who: 'kumo.gin', talk: 'kumo.gin.rentree', goal: 'Aide Gin à rentrer ses chèvres. Dans l’ordre.' },
    { kind: 'talk', who: 'kumo.gin', talk: 'kumo.gin.fermee', goal: 'Elles rentrent toutes les quatre. Rejoins Gin à l’enclos.' },
  ],
  reward: [{ xp: 80 }, { money: 25 }, { bond: ['kumo.gin', 2] }, { bond: ['kumo.yasuke', 1] }, { give: 'kumo-fromage-quatre' }],
}
Object.assign(items, {
  'kumo-fromage-quatre': { name: 'Fromage de Quatre', kind: 'food', stats: { soin: 40 }, price: 18, text: 'Fort, salé, têtu. Il y a une trace de sabot dessus. C’est sa signature.' },
})

// Le crime de la première moustache
Object.assign(talks, {
  'kumo.densuke.crime': { who: 'kumo.densuke', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.densuke', 'Courrier. N’approchez pas. Ou alors par la gauche.', peur],
        ['hero', 'Vous avez un foulard sur la bouche.'],
        ['kumo.densuke', 'Un linceul.', peine],
        ['kumo.densuke', 'Nous dormions, elle et moi. Ce matin, j’étais seul.'],
        ['hero', 'On a enlevé votre femme ?'],
        ['kumo.densuke', 'Ma moustache. Ma femme se porte très bien, merci.', colere],
        ['kumo.densuke', 'Neuf années première. Coupée dans son sommeil. Ce matin, j’ai salué la glace, et la glace a attendu la suite.', peine],
        ['hero', 'Et vous n’avez rien senti ?'],
        ['kumo.densuke', 'Rien. Je dormais comme une pierre. Une pierre qui dort vraiment.', doute],
        ['kumo.densuke', 'Je veux savoir qui.'],
        ['kumo.densuke', 'Et je voudrais aussi savoir… Non. Qui. Cela suffira.', doute],
      ],
      pick: [
        { text: 'Montrez-moi où elle dormait.', to: 'oui', do: { start: 'kumo.moustache' } },
        { text: 'Ça repousse, une moustache.', to: 'repousse' },
        { text: 'Je porte des plis. Je n’arrête personne.', to: 'non' },
      ],
    },
    repousse: {
      say: [
        ['kumo.densuke', 'Il ne vous a jamais manqué quelqu’un, à vous ?', colere],
        ['kumo.densuke', 'Pardonnez-moi. Je dis des choses. J’ai la lèvre à l’air.', peine],
      ],
      pick: [
        { text: 'Je vais trouver qui c’est.', to: 'oui', do: { start: 'kumo.moustache' } },
        { text: 'Je repasserai. Couvrez-vous.', to: 'non' },
      ],
    },
    oui: {
      say: [
        ['kumo.densuke', 'Le fauteuil n’a pas été touché. Le petit coussin est le sien. Le grand, c’est moi.'],
        ['kumo.densuke', 'J’ai convoqué trois témoins. Kiku, parce qu’elle voit tout. Bunzo, parce qu’il crie. Et la blanchisseuse.'],
        ['hero', 'Pourquoi la blanchisseuse ?'],
        ['kumo.densuke', 'Pour rien. Pour le linge.', doute],
      ],
    },
    non: { say: [['kumo.densuke', 'Je serai à la vitrine. Ne regardez pas la vitrine.', peine]] },
  } },
  'kumo.kiku.temoin': { who: 'kumo.kiku', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.kiku', '« Dépouillé », deux L ou un seul ? Deux. Je note, je note, c’est pour le Tableau ! Il n’y a jamais eu de crime de première catégorie !', joie],
        ['kumo.kiku', 'J’étais là, cette nuit. Je refais les accents la nuit, le jour on me pousse le coude. Vers trois heures, il y a eu de la lumière chez lui.'],
        ['hero', 'Vous avez vu quelqu’un ?'],
        ['kumo.kiku', 'J’ai entendu. Quelqu’un a ri. Un grand rire de lavoir. Après, plus rien. Et après, quelqu’un s’est mouché. Longtemps.', doute],
        ['hero', 'Un voleur qui se mouche ?'],
        ['kumo.kiku', 'Je n’ai pas dit voleur, j’ai dit quelqu’un ! Il faut être précis, après, on l’écrit !', colere],
      ],
    },
  } },
  'kumo.bunzo.temoin': { who: 'kumo.bunzo', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.bunzo', 'Ce n’est pas moi ! Et si j’ai dit que c’était moi, c’était une image !', peur],
        ['hero', 'Quelle image ?'],
        ['kumo.bunzo', 'Que je lui ferais avaler sa moustache. Devant douze clients. Il avait rincé son peigne dans mon bouillon !', colere],
        ['hero', 'Où étiez-vous, cette nuit ?'],
        ['kumo.bunzo', 'À ma marmite ! J’ai servi Tokuji jusqu’à l’aube. Quatre bols. Il écrivait une lettre, il la froissait, il mangeait, il recommençait.'],
        ['kumo.bunzo', 'Il m’a laissé neuf boulettes. De papier, hein. Les miennes, il les a finies.', joie],
      ],
    },
  } },
  'kumo.omatsu.temoin': { who: 'kumo.omatsu', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.omatsu', 'Densuke ? Un client. Col de trente-neuf, amidon léger.', ruse],
        ['hero', 'Vous le connaissez bien ?'],
        ['kumo.omatsu', 'De linge. Il ronfle. Côté gauche.'],
        ['hero', 'Comment savez-vous qu’il ronfle ?'],
        ['kumo.omatsu', 'Les taies d’oreiller. C’est très bavard, une taie.', doute],
        ['kumo.omatsu', 'Cette nuit-là, je dormais. Je n’ai rien entendu, je n’ai pas bougé, et mes ciseaux non plus.'],
        ['hero', 'Je n’ai pas parlé de ciseaux.'],
        ['kumo.omatsu', 'Alors nous sommes deux.', joie],
      ],
    },
  } },
  'kumo.omatsu.drap': { who: 'kumo.omatsu', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.omatsu', 'Tu n’as pas bafouillé, tout à l’heure. « C’est elle. » J’en ai lâché une pince.', si(medaille('kumo.moustache', 3), joie)],
        ['kumo.omatsu', 'Tu en as fait, des détours, pour arriver jusqu’à moi. J’ai eu le temps d’étendre deux draps.', si(medaille('kumo.moustache', 2), ruse)],
        ['kumo.omatsu', 'Il paraît que tu en as accusé un autre, pour commencer. Il a failli avouer. Les gens sont serviables, ici.', si(medaille('kumo.moustache', 1), joie)],
        ['kumo.omatsu', 'Attrape l’autre bout. Lève. Plus haut. Voilà, comme ça, je ne te vois pas.', loin('ruse')],
        ['hero', 'Pourquoi vous avez fait ça ?'],
        ['kumo.omatsu', 'L’autre nuit, je me suis réveillée d’un coup. Il manquait quelqu’un. J’en étais sûre comme on est sûr d’avoir laissé une lampe.', doute],
        ['hero', 'Et en se rendormant, ça ne passait pas.'],
        ['kumo.omatsu', 'Tiens. Tu connais.', peine],
        ['kumo.omatsu', 'Alors j’ai compté la maison. Moi. Le chat. Et à côté de moi, une moustache.'],
        ['hero', 'Densuke.'],
        ['kumo.omatsu', 'Une moustache. On la salue, on lui tient la porte. Même moi, le soir, je lui disais bonne nuit, à elle.', ruse],
        ['kumo.omatsu', 'Et si c’était lui, celui qui manquait ? Et qu’on m’avait seulement laissé les poils ?', peur],
        ['hero', 'Alors vous avez coupé.'],
        ['kumo.omatsu', 'Avec les ciseaux à ourlets. Il y a une cicatrice, dessous. Il est tombé de l’échelle, le soir où il a demandé. J’ai dit oui. Il a dit aïe.', joie],
        ['kumo.omatsu', 'La cicatrice y était. C’était bien lui. Avec un petit air bête, tout nu. J’ai ri à réveiller la rue.', joie],
        ['hero', 'Kiku a entendu autre chose, après.'],
        ['kumo.omatsu', 'Kiku a de la craie dans les oreilles.', colere],
        ['kumo.omatsu', 'Baisse le drap. J’ai fini.'],
        ['kumo.omatsu', 'Elle est dans cette enveloppe. Rangée dans l’ordre, avec de la lavande. Je n’allais pas la jeter aux pelures.'],
      ],
      pick: [
        { text: 'Il est à vingt pas. Venez la lui rendre.', to: 'elle', do: { set: ['kumo.moustache.verite', 'elle'] } },
        { text: 'Je la pose sur son fauteuil. Personne n’a rien vu.', to: 'voleur', do: { set: ['kumo.moustache.verite', 'voleur'] } },
      ],
    },
    elle: {
      say: [
        ['kumo.omatsu', 'Comme ça ? En tablier ?', peur],
        ['kumo.omatsu', 'Je l’enlève. Non, je le garde. Il me reconnaîtra mieux.', doute],
      ],
    },
    voleur: {
      say: [
        ['kumo.omatsu', 'Et tu lui diras quoi ?'],
        ['hero', 'Que le voleur a eu des remords.'],
        ['kumo.omatsu', 'Dis que le voleur l’a trouvé beau.', peine],
        ['kumo.omatsu', 'Non. Ne dis pas ça. Dis : « Rendue en bon état. »', ruse],
      ],
      do: { give: 'kumo-enveloppe-moustache' },
    },
  } },
  'kumo.densuke.ensemble': { who: 'kumo.densuke', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.densuke', 'Courrier. Vous avez le nom ?'],
        ['kumo.omatsu', 'Tourne-toi, Densuke.'],
        ['kumo.densuke', 'Je ne reçois pas. Je suis dégarni.', peur],
        ['kumo.omatsu', 'Je sais. C’est moi qui ai dégarni.', ruse],
        ['kumo.densuke', 'Avec les ciseaux à ourlets.'],
        ['kumo.omatsu', 'Comment tu sais ça ?', doute],
        ['kumo.densuke', 'Ils grincent.'],
        ['kumo.omatsu', 'Tu dormais.', peur],
        ['kumo.densuke', 'J’ai dormi très fort. Tu avais l’air d’y tenir.'],
        ['kumo.omatsu', 'Neuf ans première ! Je coupe, et tu ne lèves pas un cil !', colere],
        ['kumo.densuke', 'Tu as approché la lampe. Tu as ri. J’étais très content.', joie],
        ['kumo.densuke', 'Et puis tu as pleuré. Et je ne savais plus quelle tête faire. Je n’avais plus rien devant.', peine],
        ['kumo.omatsu', 'C’était la lampe. Elle fumait.', peur],
        ['kumo.densuke', 'Voilà pourquoi j’ai demandé une enquête. Les questions difficiles, chez nous, c’est la moustache qui les recevait.', doute],
      ],
      pick: [
        { text: 'Cette nuit-là, elle a compté la maison. Il manquait quelqu’un.', to: 'dire', do: { set: ['kumo.moustache.mot', 'dire'] } },
        { text: '[Regarder très attentivement tes bottes]', to: 'taire', do: { set: ['kumo.moustache.mot', 'taire'] } },
      ],
    },
    dire: { say: [['kumo.omatsu', 'De quoi tu te mêles, toi ?', colere], ['kumo.densuke', 'C’est vrai ?', peur]], to: 'fin' },
    taire: { say: [['kumo.omatsu', 'Bon. Elle ne fumait pas.', peine], ['kumo.densuke', 'Je sais. C’est moi qui nettoie la mèche.']], to: 'fin' },
    fin: {
      say: [
        ['kumo.omatsu', 'J’ai cru que tu étais parti, idiot. Et qu’on m’avait laissé les poils.', peine],
        ['kumo.densuke', 'Je suis là. J’ai froid à la lèvre, mais je suis là.'],
        ['kumo.omatsu', 'Montre.'],
        ['kumo.densuke', 'Elle ne reçoit pas avant…'],
        ['kumo.omatsu', 'Pas elle. Toi. Baisse ce foulard.', { shot: 'close' }],
        ['kumo.densuke', 'Aïe.', peur],
        ['kumo.omatsu', 'Je n’ai encore rien fait.'],
        ['kumo.densuke', 'Je me prépare.', joie],
        ['kumo.densuke', 'Courrier, vous parlez beaucoup. Merci. Regardez le Tableau, à présent. Longtemps.', si(est('kumo.moustache.mot', 'dire'), ruse)],
        ['kumo.densuke', 'Courrier, vous avez de très belles bottes. Merci. Regardez le Tableau, à présent. Longtemps.', si(est('kumo.moustache.mot', 'taire'), ruse)],
      ],
    },
  } },
  'kumo.densuke.lavande': { who: 'kumo.densuke', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.densuke', 'Il y a quelque chose sur mon fauteuil. La glace dit que c’est vous.'],
        ['hero', 'Le voleur a eu des remords. « Rendue en bon état. »'],
        ['kumo.densuke', 'Elle sent la lavande.', doute],
        ['hero', 'C’est quelqu’un de soigneux.'],
        ['kumo.densuke', 'Côté gauche à gauche. Côté droit à droite. Et un petit papier : « Eau tiède, ne pas frotter. »', joie],
        ['kumo.densuke', 'Je vais vous dire une chose, courrier. Regardez le Tableau.', doute],
        ['kumo.densuke', 'Je ne dormais pas.', pres('calme')],
        ['hero', 'Elle vous a…'],
        ['kumo.densuke', '« Elle » ?'],
        ['hero', 'La personne. Le voleur.'],
        ['kumo.densuke', 'Merci. C’est délicat.'],
        ['kumo.densuke', 'Le voleur a approché la lampe. Il a ri. Un rire que je n’avais plus entendu depuis l’échelle.', joie],
        ['kumo.densuke', 'Ensuite il a pleuré, sans bruit, comme on essore. Et moi, à dix centimètres, je faisais semblant de ronfler.', peine],
        ['hero', 'Vous saviez qui. Alors, l’enquête ?'],
        ['kumo.densuke', 'Je cherchais pourquoi. Il y a des choses qu’un témoin dit à un courrier.', doute],
      ],
      pick: [
        { text: 'Le voleur a eu peur que vous ne soyez plus derrière.', to: 'dire', do: { set: ['kumo.moustache.mot', 'dire'] } },
        { text: 'Demandez-le au voleur. Il a mis la table pour deux.', to: 'taire', do: { set: ['kumo.moustache.mot', 'taire'] } },
      ],
    },
    dire: {
      say: [
        ['kumo.densuke', 'Derrière quoi ?'],
        ['hero', 'Derrière elle.'],
        ['kumo.densuke', 'J’y étais. J’y étais très bien. C’était chaud, et on ne me demandait rien.', peine],
      ],
      to: 'fin',
    },
    taire: {
      say: [
        ['kumo.densuke', 'Il fait toujours trop de riz, ce voleur.', doute],
        ['kumo.densuke', 'Depuis quarante ans. Il me ressert, et je dis : « Elle a assez mangé. » Je n’ai jamais dit : « Moi aussi. »', peine],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['kumo.densuke', 'Je ferme. Je n’ai jamais fermé avant l’heure. Poussez-vous, courrier, je suis attendu et je ne le sais que maintenant !', joie],
      ],
      do: { take: 'kumo-enveloppe-moustache' },
    },
  } },
  'kumo.kiku.moustache': { who: 'kumo.kiku', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.kiku', 'Toi, tu restes ! Il me faut un témoin ! Il m’a fait refaire la ligne quatre fois !', colere],
        ['hero', 'Densuke s’est retiré du classement ?'],
        ['kumo.kiku', 'Pire ! « Première moustache : Omatsu » ! J’ai dit : elle n’en a pas. Il a dit : « Si. Dans une enveloppe. Moi, je n’en ai plus. »', joie],
        ['kumo.kiku', 'Et la craie a pris du premier coup. Je ne sais plus à quoi me fier.', doute],
        ['kumo.kiku', 'Ils sont passés bras dessus, bras dessous. Elle lui tenait la lèvre. À deux doigts. À cause du vent, elle a dit !', si(est('kumo.moustache.verite', 'elle'), joie)],
        ['kumo.kiku', 'Il est passé en courant ! Densuke ! Sans saluer ! Et cinq minutes après, toute la ville a entendu Omatsu crier : « Tu ne dormais pas ? »', si(est('kumo.moustache.verite', 'voleur'), joie)],
        ['hero', 'Et ensuite ?'],
        ['kumo.kiku', 'Ensuite, elle l’a grondé d’avoir écouté un courrier, et elle a dit que le courrier avait raison. Dans cet ordre.', si(est('kumo.moustache.mot', 'dire'), joie)],
        ['kumo.kiku', 'Ensuite, il lui a posé une question. Une vraie, avec le ton. Il n’avait jamais fait le ton.', si(est('kumo.moustache.mot', 'taire'), joie)],
        ['kumo.kiku', 'Et il a ri. Densuke. Vingt ans que je le classe, et je ne l’avais jamais entendu rire. On dirait une porte.', peine],
        ['hero', 'Qui grince ?'],
        ['kumo.kiku', 'Qui coince ! Et puis qui ne coince plus !', joie],
        ['kumo.kiku', 'Et maintenant, il n’est plus nulle part ! Ni premier, ni dernier, ni rien ! Où est-ce que je le range, moi ?', peur],
      ],
      pick: [
        { text: 'Ouvre un tableau des époux. Il sera premier.', to: 'epoux', do: { set: ['kumo.moustache.rang', 'epoux'] } },
        { text: 'Nulle part. Il a l’air d’y être très bien.', to: 'rien', do: { set: ['kumo.moustache.rang', 'rien'] } },
      ],
    },
    epoux: { say: [['kumo.kiku', '« Premier époux : Densuke. » Oh, les autres vont hurler ! Il va y avoir des fleurs dans toutes les maisons, ce soir ! Et des disputes !', joie]], to: 'fin' },
    rien: { say: [['kumo.kiku', 'Nulle part. On peut ? On a le droit d’être quelqu’un et de n’être nulle part ?', doute], ['hero', 'Je connais des gens très bien, dans ce cas-là.']], to: 'fin' },
    fin: {
      say: [
        ['kumo.kiku', 'J’ai voulu écrire la deuxième, tant que j’y étais. J’ai levé la craie. Et puis je me suis demandé ce que je faisais là, le bras en l’air.', si(sonne, doute)],
        ['kumo.kiku', 'Il y a une deuxième, maintenant ! Un jeune du bas. Trois poils. Densuke lui a déjà offert un peigne.', si(muette, joie)],
        ['kumo.kiku', 'Tiens, c’est pour toi. Son pot de cire. Il dit que ça tient aussi les bottes, les cheveux et les promesses. « Promesses », avec deux S.', ruse],
      ],
    },
  } },
})
quests['kumo.moustache'] = {
  kind: 'side', rank: 'D', title: 'Le crime de la première moustache', hook: 'Densuke porte un foulard, et la ville retient son souffle.',
  if: { done: 'kumo.deuxieme', not: porter }, from: { who: 'kumo.densuke', talk: 'kumo.densuke.crime' },
  steps: [
    {
      kind: 'find', goal: 'Examine l’endroit où dormait la moustache.',
      spots: [
        { at: lieu('court', -13, 3.2, 'Fauteuil du barbier'), name: 'Petit coussin de soie', note: 'Large comme la main, brodé, posé à côté du grand. Il garde encore la forme : deux pointes bien peignées.' },
        { at: lieu('court', -8.6, -4.6, 'Porte du barbier'), name: 'Registre d’entretien', note: 'Neuf ans de cire et de peigne, jour après jour. Hier : « Elle est en beauté. » Aujourd’hui, il a commencé un E, et il a refermé le livre.' },
      ],
    },
    {
      kind: 'trial', game: 'enquete', at: lieu('court', -9, 0, 'Devant la vitrine du barbier', { r: 5 }), goal: 'Interroge les témoins et trouve qui a coupé la première moustache de la ville.',
      with: {
        question: 'Qui a coupé la moustache de Densuke pendant son sommeil ?',
        witnesses: [{ who: 'kumo.omatsu', talk: 'kumo.omatsu.temoin' }, { who: 'kumo.kiku', talk: 'kumo.kiku.temoin' }, { who: 'kumo.bunzo', talk: 'kumo.bunzo.temoin' }],
        clues: [
          { id: 'mousse', at: lieu('court', -12.6, 1, 'Fauteuil du barbier'), name: 'Mousse séchée', note: 'Quelqu’un a voulu nettoyer le dossier. Ça ne sent pas la crème à raser. Ça sent la lessive.' },
          { id: 'ourlet', at: lieu('court', -7, -5, 'Caniveau de la cour'), name: 'Bout de fil bleu', note: 'Du fil à ourlet, coupé net. Un poil ciré est resté pris dedans. Il se tient encore très droit.' },
          { id: 'taie', at: lieu('court', 3, 3.4, 'Corde à linge de l’intendance'), name: 'Taie pour deux têtes', note: 'Lavée toute seule, en pleine nuit. À gauche, neuf ans de cire. À droite, un rond de sel, gros comme une joue.' },
        ],
        lies: [{ who: 'kumo.omatsu', clue: 'taie', reply: 'Bon. Quarante ans qu’il ronfle à ma gauche. Je suis sa femme. Ça ne se sait pas, on ne nous a jamais classés.' }],
        culprits: [
          { who: 'kumo.tokuji', text: 'Il rêve d’être premier de quelque chose. Il a acheté un rasoir mardi, et il n’a pas de barbe.' },
          { who: 'kumo.bunzo', text: 'Il a promis de lui faire avaler sa moustache. Devant douze clients, dont un qui a pris des notes.' },
          { who: 'kumo.omatsu', text: 'Sa blanchisseuse. Elle connaît ses cols, ses taies et ses ronflements. Ça fait beaucoup de linge.' },
        ],
        truth: 'kumo.omatsu',
      },
    },
    { kind: 'talk', who: 'kumo.omatsu', talk: 'kumo.omatsu.drap', at: lieu('court', 4, 3.6, 'Corde à linge de l’intendance'), goal: 'Omatsu étend un drap, et elle prend son temps. Va lui parler.' },
    {
      kind: 'walk', who: 'kumo.omatsu', at: lieu('court', 4, 3.6, 'Corde à linge de l’intendance'), to: lieu('court', 4, 3.6, 'Corde à linge de l’intendance', { r: 5 }), if: est('kumo.moustache.verite', 'elle'), goal: 'Attends qu’Omatsu ait plié son tablier. Ou pas.',
      lines: [['kumo.omatsu', 'Marche devant. S’il crie, tu cours mieux que moi.', ruse]],
    },
    {
      kind: 'walk', who: 'kumo.omatsu', at: lieu('court', 4, 3.6, 'Corde à linge de l’intendance'), to: lieu('court', -10.5, -1.6, 'Vitrine du barbier', { r: 4 }), if: est('kumo.moustache.verite', 'elle'), goal: 'Traverse la cour avec Omatsu avant qu’elle change d’avis.',
      lines: [
        ['kumo.omatsu', 'Quarante ans, et je ne suis jamais venue le voir travailler. Il fait quoi, au juste ?', doute],
        ['hero', 'Il se tient derrière une vitre.'],
        ['kumo.omatsu', 'Il est tout petit, vu de dos.', peine],
        ['kumo.omatsu', 'J’ai encore une pince dans les cheveux ?'],
        ['hero', 'Trois.'],
      ],
    },
    { kind: 'talk', who: 'kumo.densuke', talk: 'kumo.densuke.ensemble', if: est('kumo.moustache.verite', 'elle'), goal: 'Reste avec eux. Ils ont besoin de quelqu’un à qui parler.' },
    {
      kind: 'find', if: est('kumo.moustache.verite', 'voleur'), goal: 'Pose l’enveloppe sur le fauteuil sans te faire remarquer.',
      spots: [{ at: lieu('court', -13, 3.2, 'Fauteuil du barbier'), name: 'Fauteuil vide', note: 'Tu poses l’enveloppe sur le petit coussin. Dans la glace, un foulard a bougé. Il regarde poliment ailleurs.' }],
    },
    { kind: 'talk', who: 'kumo.densuke', talk: 'kumo.densuke.lavande', if: est('kumo.moustache.verite', 'voleur'), goal: 'Densuke tousse. Il aimerait que tu viennes.' },
    { kind: 'wait', hour: 1, at: lieu('court', -3, 0.6, 'Pied du grand Tableau', { r: 5 }), goal: 'Repasse au Tableau ce soir. Kiku agite les bras.', leave: true },
    { kind: 'talk', who: 'kumo.kiku', talk: 'kumo.kiku.moustache', goal: 'Demande à Kiku ce qu’elle a écrit.' },
  ],
  reward: [{ xp: 95 }, { money: 35 }, { bond: ['kumo.densuke', 2] }, { bond: ['kumo.omatsu', 2] }, { give: 'kumo-cire-moustache' }],
}
Object.assign(items, {
  'kumo-enveloppe-moustache': { name: 'Enveloppe à la lavande', kind: 'key', text: 'Elle ne pèse rien. Dessus, d’une écriture de blanchisserie : « Densuke. Une pièce. Fragile. »' },
  'kumo-cire-moustache': { name: 'Cire de la première moustache', kind: 'gear', slot: 'charme', stats: { garde: 2, vie: 6 }, price: 60, text: 'Neuf ans de premières places dans un pot rond. Une noisette suffit pour garder la tête haute.' },
})

// Lettre au tonnerre
Object.assign(talks, {
  'kumo.riku.lettre': { who: 'kumo.riku', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.riku', 'Tu livres partout ? Partout partout ? Même si la personne n’a pas de porte ? Même si elle crie ?', joie],
        ['hero', 'Ça dépend. C’est pour qui ?'],
        ['kumo.riku', 'Le tonnerre.'],
        ['kumo.riku', 'J’ai écrit son nom très gros, parce qu’il est loin. Et il y a un timbre. C’est une feuille d’arbre, mais je l’ai léchée.', joie],
        ['hero', 'Tu lui veux quoi ?'],
        ['kumo.riku', 'Qu’il parle moins fort. Il fait exprès ? Il est sourd ? On le lui a déjà demandé poliment ?'],
        ['hero', 'Il te fait peur ?'],
        ['kumo.riku', 'Non ! C’est pour les oiseaux.', doute],
      ],
      pick: [
        { text: 'Il me faut son adresse.', to: 'oui', do: { start: 'kumo.tonnerre' } },
        { text: 'Et s’il ne répond pas ?', to: 'repond' },
        { text: 'Le tonnerre ne sait pas lire.', to: 'non' },
      ],
    },
    repond: {
      say: [
        ['kumo.riku', 'Alors c’est qu’il a reçu la lettre et qu’il réfléchit. Les gens qui n’ont rien reçu, ils se plaignent. Tu ne t’es jamais fait gronder pour ça ?'],
        ['hero', 'Si. Beaucoup.'],
        ['kumo.riku', 'Tu vois.', joie],
      ],
      pick: [
        { text: 'Il habite où ?', to: 'oui', do: { start: 'kumo.tonnerre' } },
        { text: 'Garde-la encore un peu. Je repasserai.', to: 'non' },
      ],
    },
    oui: {
      say: [
        ['kumo.riku', 'Il ne reste jamais longtemps au même endroit. Cherche là où il a posé les pieds. La dernière fois, c’était l’épaule de Kinji.'],
        ['kumo.riku', 'Et ne lis pas ! Tu peux lire l’enveloppe. L’enveloppe, elle est très bien.', ruse],
      ],
      do: { give: 'kumo-lettre-tonnerre' },
    },
    non: { say: [['kumo.riku', 'Il ne sait pas, ou il n’a pas appris ? Parce que moi, je peux lui apprendre. J’ai du temps, entre deux.', peine]] },
  } },
  'kumo.kinji.chaudron': { who: 'kumo.kinji', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.kinji', 'Il paraît qu’on cherche mon épaule ! La gauche ! C’est la bonne ! Tu as mangé ?', joie],
        ['hero', 'J’ai une lettre pour le tonnerre.'],
        ['kumo.kinji', 'Ah bon. À moi, il ne m’a jamais écrit. Il passe, il ne reste pas.', doute],
        ['kumo.kinji', 'Fais voir l’écriture. C’est le petit de la rambarde. Il me demande tous les jours si ça fait mal. Les autres me demandent si je peux reculer.', peine],
        ['hero', 'Comment on la livre ?'],
        ['kumo.kinji', 'On la pique sur la pointe, là. Et on appelle. Au chaudron ! Il aime le chaudron. Ma grand-mère tapait dessus pour l’envoyer sur les choux du voisin.', joie],
        ['hero', 'Ça marchait ?'],
        ['kumo.kinji', 'Le voisin a déménagé. J’aimais bien le voisin.', doute],
      ],
      pick: [
        { text: 'Je tiens la pointe, vous tapez.', to: 'pointe', do: [{ set: ['kumo.tonnerre.loin', 'pointe'] }, { bond: ['kumo.kinji', 1] }] },
        { text: 'Je tape. Vous, vous restez loin de la pointe.', to: 'loin', do: [{ set: ['kumo.tonnerre.loin', 'voix'] }, { bond: ['kumo.kinji', 1] }] },
      ],
    },
    pointe: { say: [['kumo.kinji', 'Tu tiendrais la pointe ? Toi ? À côté de moi ?', peine], ['kumo.kinji', 'Non, tu taperas. Mais c’est noté. Je vais y repenser très longtemps. Tu as un canard ?', joie]], to: 'fin' },
    loin: { say: [['kumo.kinji', 'Loin comment ? Je suis très fort, en loin. Je peux te montrer mon loin.', joie], ['hero', 'À portée de voix.'], ['kumo.kinji', 'Ah. Ce loin-là, je l’avais oublié.', peine]], to: 'fin' },
    fin: { say: [['kumo.kinji', 'Cette nuit, alors. Ne mets pas de boutons en métal. Ou si, mets-en, on verra bien !', ruse]] },
  } },
  'kumo.kinji.coin': { who: 'kumo.kinji', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.kinji', 'C’était moi ? Non ! C’était la pointe ! J’ai encore mes sourcils. Enfin, ceux que je n’avais plus.', joie],
        ['kumo.kinji', 'Tu voulais la tenir, la pointe. J’y ai repensé à chaque coup de chaudron. Ne la tiens jamais.', si(est('kumo.tonnerre.loin', 'pointe'), peine)],
        ['kumo.kinji', 'Tu as entendu ? J’ai crié « attention », et tu as répondu « quoi ». C’est drôlement bien, à portée de voix.', si(est('kumo.tonnerre.loin', 'voix'), joie)],
        ['hero', 'La lettre a brûlé.'],
        ['kumo.kinji', 'Il lit comme ça. Il lit vite.'],
        ['kumo.kinji', 'Il reste un coin. Lis, toi. Moi, j’ai des étoiles.'],
        ['hero', '« … pas que j’ai peur. C’est que Maman dit quelque chose à la fenêtre, toujours pendant que tu parles. Et je n’entends jamais quoi. »', peine],
        ['kumo.kinji', 'Il m’avait dit que c’était pour les oiseaux.', doute],
        ['kumo.kinji', 'Il attend en bas. Il a mis son beau manteau, pour la réponse.', peine],
        ['hero', 'Il répond, d’habitude ?'],
        ['kumo.kinji', 'Sept fois. C’est court, comme style.', joie],
        ['kumo.kinji', 'Dis donc. J’ai un crayon. J’ai la main qui tremble. C’est tout à fait son écriture. Dicte.', ruse],
      ],
      pick: [
        { text: '« Je t’envoie toujours la lumière avant. Sers-t’en pour courir. »', to: 'lumiere', do: { set: ['kumo.tonnerre.reponse', 'lumiere'] } },
        { text: '« Pardon. J’ai un rhume depuis mille ans. »', to: 'rhume', do: { set: ['kumo.tonnerre.reponse', 'rhume'] } },
      ],
    },
    lumiere: {
      say: [
        ['kumo.kinji', '« La lumière avant. » Oh. Il fait ça, c’est vrai. Il prévient. Sept fois qu’il me prévient, et je n’ai jamais dit merci.', peine],
        ['kumo.kinji', '« Courir », ça prend combien de R ?'],
        ['hero', 'Lui, il en mettrait trois.'],
        ['kumo.kinji', 'Tu as raison, ça roule mieux.', joie],
      ],
      to: 'fin',
    },
    rhume: {
      say: [
        ['kumo.kinji', 'Mille ans ! Le pauvre vieux ! Et personne pour lui faire un bouillon !', peine],
        ['hero', 'Vous avez oublié le H de « rhume ».'],
        ['kumo.kinji', 'Il a le nez bouché.', joie],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['kumo.kinji', 'Il faut signer. Tire-moi la manche. Plus haut.'],
        ['hero', 'C’est votre cicatrice.'],
        ['kumo.kinji', 'La septième. Elle fait un petit arbre, tu vois ? Il a déjà signé là. Je n’ai qu’à recopier.'],
        ['kumo.kinji', 'Va la lui donner, toi. Moi, il verrait le crayon sur mes doigts. Il voit tout. Il ferait un bon paratonnerre.', joie],
      ],
      do: [{ take: 'kumo-lettre-tonnerre' }, { give: 'kumo-reponse-tonnerre' }],
    },
  } },
  'kumo.riku.reponse': { who: 'kumo.riku', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.riku', 'Il l’a eue ? Il était comment ? Il était debout ? Pourquoi tu as du noir sur le nez ?', joie],
        ['hero', 'Il a répondu.'],
        ['kumo.riku', 'Elle est encore chaude.', peur],
        ['kumo.riku', '« Je t’envoie toujour la lumiaire avant. Ser t’en pour courrrir. » Il y a trois R.', si(est('kumo.tonnerre.reponse', 'lumiere'), doute)],
        ['kumo.riku', '« Pardon. J’ai un rume depui mille ans. » Il manque un H. Et un S. Il est vraiment malade.', si(est('kumo.tonnerre.reponse', 'rhume'), peine)],
        ['kumo.riku', 'C’est vraiment lui qui l’a écrite ?', doute],
      ],
      pick: [
        { text: 'Regarde comme ça tremble.', to: 'tremble', do: { set: ['kumo.tonnerre.vrai', 'tremble'] } },
        { text: 'Regarde la signature.', to: 'signe', do: { set: ['kumo.tonnerre.vrai', 'signe'] } },
      ],
    },
    tremble: { say: [['kumo.riku', 'Il a froid ? Il a peur ? Il a peur de quoi, lui ? De nous ?', peine]], to: 'fin' },
    signe: { say: [['kumo.riku', 'Un petit arbre. On dirait l’épaule de Kinji.', doute], ['hero', 'Ils se connaissent bien.'], ['kumo.riku', 'Oui.'], ['kumo.riku', 'Oui, oui.', ruse]], to: 'fin' },
    fin: {
      say: [
        ['kumo.riku', 'Oh ! Tu as vu ? Là-bas ! Tout blanc ! Un. Deux. Trois. Quatre.', loin('peur')],
        ['hero', 'Riku. Ta mère est où ?'],
        ['kumo.riku', 'À la fenêtre, elle ferme. Sept. Huit. Pourquoi ?'],
        ['hero', 'Il t’a prévenu. Il te laisse combien de temps, avant de parler ?', si(est('kumo.tonnerre.reponse', 'lumiere'))],
        ['kumo.riku', 'Trente ! Toujours au moins trente ! Et jusqu’à la maison, il m’en faut vingt ! Dix-huit si je saute la grosse marche !', si(est('kumo.tonnerre.reponse', 'lumiere'), joie)],
        ['hero', 'Avec un rhume pareil, il ne parlera jamais moins fort. Il faut te rapprocher.', si(est('kumo.tonnerre.reponse', 'rhume'))],
        ['kumo.riku', 'De lui ?', si(est('kumo.tonnerre.reponse', 'rhume'), doute)],
        ['hero', 'D’elle.', si(est('kumo.tonnerre.reponse', 'rhume'))],
        ['kumo.riku', 'D’elle comment ? Près comme ça ? Près comme quand on dort ? J’ai le droit de la coller ?', si(est('kumo.tonnerre.reponse', 'rhume'), joie)],
        ['kumo.riku', 'Dix ! Onze ! Tiens ma lanterne ! Tiens mon bonnet, il freine !', joie],
        ['kumo.riku', 'Treize ! Quatorze !', joie],
      ],
    },
  } },
  'kumo.riku.matin': { who: 'kumo.riku', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.riku', 'Mon bonnet ! Tu l’as gardé toute la nuit ? Tu l’as mis ? Il te va ?'],
        ['hero', 'Il gratte. Alors ?'],
        ['kumo.riku', 'Je suis arrivé à vingt-huit. Elle avait les mains sur les volets. J’ai mis mon oreille dans son dos. Ça gronde aussi, là-dedans.', joie],
        ['hero', 'Et tu as entendu.'],
        ['kumo.riku', 'Elle a dit : « Rentre. »', pres('calme')],
        ['hero', 'C’est tout ?'],
        ['kumo.riku', 'Tout bas. À la fenêtre. Mais moi, j’étais déjà rentré ! J’étais collé à elle ! Alors j’ai dit : « Je suis là. »', doute],
        ['kumo.riku', 'Elle a sauté en l’air. Elle s’est cogné la tête au volet. Elle a ri, et elle m’a serré, et ça m’a fait mal au nez.', joie],
        ['kumo.riku', 'Ce n’était pas à moi qu’elle parlait, hein ?', peine],
      ],
      pick: [
        { text: 'Non. Je ne crois pas.', to: 'vrai', do: [{ set: ['kumo.tonnerre.matin', 'vrai'] }, { bond: ['kumo.riku', 1] }] },
        { text: 'C’est toi qui as répondu.', to: 'repondu', do: [{ set: ['kumo.tonnerre.matin', 'repondu'] }, { bond: ['kumo.riku', 1] }] },
      ],
    },
    vrai: {
      say: [
        ['kumo.riku', 'Je lui ai demandé. Elle a dit : « C’est une habitude. » On peut avoir l’habitude de quelqu’un qu’on ne connaît pas ?', si(sonne, doute)],
        ['hero', 'Ici, oui.', si(sonne)],
        ['kumo.riku', 'Maintenant, elle met un nom derrière. « Rentre, papa. » Il ne va pas rentrer, hein. C’est juste pour lui dire que c’est ouvert.', si(muette, peine)],
      ],
      to: 'fin',
    },
    repondu: {
      say: [
        ['kumo.riku', 'Oui. Et ça lui a fait drôle. Personne ne répondait jamais, avant.', peine],
        ['kumo.riku', 'La prochaine fois, je répondrai encore. Je ferai une grosse voix. Quelqu’un doit le faire, non ? Tu crois que je saurai ?', joie],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['kumo.riku', 'J’ai recompté sans saluer la voisine : vingt-six. Il me laisse de la marge. En fait, il est bien élevé.', si(est('kumo.tonnerre.reponse', 'lumiere'), joie)],
        ['kumo.riku', 'J’ai accroché une écharpe à la pointe, pour son rhume. Ce matin, il l’avait prise ! Kinji a la même, maintenant. C’est drôle, non ?', si(est('kumo.tonnerre.reponse', 'rhume'), joie)],
        ['kumo.riku', 'Kinji m’a donné du pain, tout à l’heure. Ses mains, elles tremblent pareil que la lettre. C’est de famille ?', si(est('kumo.tonnerre.vrai', 'tremble'), doute)],
        ['kumo.riku', 'Et ne dis pas à Kinji que j’ai vu, pour l’arbre. Il était tellement content. Il avait du crayon jusque-là.', si(est('kumo.tonnerre.vrai', 'signe'), ruse)],
        ['kumo.riku', 'Tiens, c’est une cuillère qu’il a léchée. Elle est à toi. Moi, j’ai une lettre.', joie],
      ],
      do: { take: 'kumo-reponse-tonnerre' },
    },
  } },
})
quests['kumo.tonnerre'] = {
  kind: 'side', rank: 'D', title: 'Lettre au tonnerre', hook: 'Riku a un pli à faire porter très haut.',
  if: { done: 'kumo.gauche', not: porter }, from: { who: 'kumo.riku', talk: 'kumo.riku.lettre' },
  steps: [
    {
      kind: 'find', goal: 'Trouve la dernière adresse du tonnerre.',
      spots: [
        { at: lieu('sky', -8.6, 4.8, 'Dalles de la rambarde'), name: 'Dalle noire', note: 'Un trou gros comme le poing, avec des bords en verre. Une petite main a écrit à côté, à la craie : « Il est passé mardi. Il n’a pas dit bonjour. »' },
        { at: lieu('sky', 0, -4.8, 'Rebord de la terrasse au linge'), name: 'Cuillère fondue', note: 'Elle a coulé comme une bougie. Étiquette d’enfant : « Il a mangé avec. »' },
        { at: lieu('sky', 3.6, 4.8, 'Mur du belvédère'), name: 'Bâtons à la craie', note: 'Un paquet par orage, bien rangés, plusieurs saisons de suite. Beaucoup de paquets de trente et un. Tout en bas, un dessin : une fenêtre, et quelqu’un dedans, de dos.' },
      ],
    },
    { kind: 'talk', who: 'kumo.kinji', talk: 'kumo.kinji.chaudron', at: lieu('sky', -7.4, -4, 'Pointe du belvédère'), goal: 'Quelqu’un agite un chaudron sous la pointe du belvédère.' },
    { kind: 'wait', hour: 2, at: lieu('sky', -6.4, -2, 'Pointe du belvédère', { r: 5 }), goal: 'Attends la nuit et le premier grondement.' },
    { kind: 'trial', game: 'music', at: lieu('sky', -6.4, -2, 'Pointe du belvédère', { r: 5 }), goal: 'Appelle le tonnerre au chaudron. Il aime qu’on tienne le rythme.' },
    { kind: 'talk', who: 'kumo.kinji', talk: 'kumo.kinji.coin', at: lieu('sky', -7.4, -4, 'Pointe du belvédère'), goal: 'Kinji est encore debout. Demande-lui si le tonnerre a répondu.' },
    { kind: 'talk', who: 'kumo.riku', talk: 'kumo.riku.reponse', at: lieu('sky', 17.5, -3.7, 'Bas du belvédère'), goal: 'Porte la réponse à Riku, en bas du belvédère.' },
    { kind: 'wait', hour: 0, at: lieu('sky', -3, 0, 'Rambarde du belvédère', { r: 5 }), goal: 'Garde la lanterne et le bonnet jusqu’au matin.' },
    { kind: 'talk', who: 'kumo.riku', talk: 'kumo.riku.matin', goal: 'Rends son bonnet à Riku.' },
  ],
  reward: [{ xp: 85 }, { money: 20 }, { bond: ['kumo.riku', 2] }, { give: 'kumo-cuillere-tonnerre' }],
}
Object.assign(items, {
  'kumo-lettre-tonnerre': { name: 'Lettre au tonnerre', kind: 'key', text: '« M. le Tonnerre, en haut, un peu à gauche. Urgent. Ne pas plier, il y a un dessin. »' },
  'kumo-reponse-tonnerre': { name: 'Réponse du tonnerre', kind: 'key', text: 'L’écriture tremble. Le papier est tiède. En bas, un petit arbre sans feuilles.' },
  'kumo-cuillere-tonnerre': { name: 'Cuillère du tonnerre', kind: 'gear', slot: 'charme', stats: { souffle: 2, elan: 1 }, price: 55, text: 'Inutile pour la soupe. Elle vibre un peu, avant l’orage, comme quelqu’un qui va parler.' },
})

// Sept fois la foudre
Object.assign(talks, {
  'kumo.kinji.invitation': { who: 'kumo.kinji', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.kinji', 'Ma sœur se marie ! Tu as de belles oreilles. Je n’y vais pas.', joie],
        ['hero', 'Pourquoi ?'],
        ['kumo.kinji', 'La foudre me suit partout. Elle n’est pas invitée. Elle viendrait quand même, elle n’a aucune éducation.'],
        ['kumo.kinji', 'J’ai taillé un cadeau. Une louche. Tout en bois. J’ai refusé le ruban, il brillait.', joie],
        ['hero', 'Elle vous attend ?'],
        ['kumo.kinji', 'Elle me garde une chaise. À tout. Aux anniversaires, aux crêpes. C’est une très bonne chaise, on m’en dit beaucoup de bien.', peine],
      ],
      pick: [
        { text: 'Un sceau de terre, ça tient la foudre dehors. On essaie ?', to: 'oui', do: { start: 'kumo.pointes' } },
        { text: 'Huit fois, ça ferait un compte rond.', to: 'huit' },
        { text: '[Reculer d’un pas]', to: 'non' },
      ],
    },
    huit: {
      say: [
        ['kumo.kinji', 'Huit ! Ah ! Il est bon, celui-là ! Huit !', joie],
        ['kumo.kinji', 'La huitième, il y aurait du monde autour. Il y aurait elle.', peur],
      ],
      pick: [
        { text: 'Alors on va bien fermer la porte. Un sceau, ça vous va ?', to: 'oui', do: { start: 'kumo.pointes' } },
        { text: 'Je repasserai. La plaisanterie était mauvaise.', to: 'non' },
      ],
    },
    oui: { say: [['kumo.kinji', 'Un sceau ? Ça chatouille ? Je veux bien. On ne m’a jamais rien fermé, à moi. On m’ouvre surtout des fenêtres. Pour que je parte.', joie]] },
    non: { say: [['kumo.kinji', 'Oui ! Très raisonnable ! Encore un peu. Voilà. Là, on est bien. On est bien, non ?', joie]] },
  } },
  'kumo.kinji.manche': { who: 'kumo.kinji', start: 'a', nodes: {
    a: {
      say: [
        ['hero', 'C’est quoi, ce manche de parapluie ?'],
        ['kumo.kinji', 'Pas celui-là ! Regarde plutôt la fourchette ! Elle a fait un nœud ! Toute seule !', peur],
        ['hero', 'Il est rangé à part.'],
        ['kumo.kinji', 'La septième fois, je descendais les pointes. Il tombait des cordes. Ma sœur est montée m’apporter un parapluie. Elle a tendu le bras.', doute],
        ['kumo.kinji', 'Elle n’a rien eu ! Rien ! Les cheveux tout droits, pendant une semaine. Elle trouvait ça très drôle. Elle a de grandes dents, ma sœur.', joie],
        ['kumo.kinji', 'Elle était à deux mètres.', peur],
        ['hero', 'Et la corde de trois mètres, au mur ?'],
        ['kumo.kinji', 'C’est ma distance. J’ai mis un mètre de plus, pour être tranquille. Avec tout le monde. Surtout avec elle.', peine],
        ['hero', 'Et elle, elle en dit quoi ?'],
        ['kumo.kinji', 'Elle parle plus fort.', peine],
        ['kumo.kinji', 'Le petit m’a montré la réponse du tonnerre. « Il me prévient avant », il répète ça partout. Je crois que je vais essayer de regarder la lumière, moi aussi.', si(est('kumo.tonnerre.reponse', 'lumiere'), doute)],
        ['kumo.kinji', 'Le petit laisse du bouillon sous la pointe, pour le rhume du tonnerre. Je le bois. Il ne faut pas qu’il croie que ça ne sert à rien.', si(est('kumo.tonnerre.reponse', 'rhume'), joie)],
        ['kumo.kinji', 'Tu as déjà mangé du gâteau à trois mètres ? On te le lance !', joie],
      ],
      pick: [
        { text: '[Prendre le manche] Si elle vous cherche, elle me trouvera d’abord.', to: 'manche', do: { set: ['kumo.pointes.route', 'manche'] } },
        { text: '[Décrocher la corde] Alors on prend votre distance avec nous.', to: 'corde', do: { set: ['kumo.pointes.route', 'corde'] } },
      ],
    },
    manche: {
      say: [
        ['kumo.kinji', 'Ça, c’est très bête.', peine],
        ['kumo.kinji', 'Ne le lève pas. Ne le pointe pas. Et ne pense pas à des nuages. Tu y penses ! Arrête !', joie],
      ],
      to: 'fin',
    },
    corde: {
      say: [
        ['kumo.kinji', 'Un bout chacun ! Comme un chien ! Ou comme un cerf-volant ! C’est qui, le cerf-volant ?', joie],
        ['kumo.kinji', 'Si je m’envole, tu lâches. Promets.', pres('peur')],
        ['hero', 'Non.'],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['kumo.kinji', 'Je descends par les roches. Il n’y a personne, par les roches. On se retrouve au pied des échelles.'],
        ['kumo.kinji', 'Si tu entends un grand bruit, commence le gâteau sans moi.', ruse],
      ],
    },
  } },
  'kumo.okinu.noce': { who: 'kumo.okinu', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.okinu', 'Kinji ! Viens là que je redresse ce col. Viens. Allez, viens ! On dirait que j’appelle un chat !', joie],
        ['kumo.kinji', 'Je suis très bien où je suis !', peur],
        ['kumo.okinu', 'Tu as déjà un pied dehors, mon chou.'],
        ['kumo.okinu', 'Ta sœur t’a vu. Elle est derrière la bâche. Elle ne bouge plus. Elle a peur que tu t’envoles.', peine],
        ['kumo.kinji', 'Je ne m’envole pas ! Je recule !', peur],
        ['kumo.okinu', 'Je lui ai cousu ses gants de noce. Le bras droit est plus long que l’autre. À force de tendre des choses de loin.', peine],
        ['kumo.okinu', 'Et vous, on ne pleure pas. Vous êtes en satin, ça marque.', colere],
        ['hero', 'Je ne…'],
        ['kumo.okinu', 'Les gants. Toi, tu fais ce que tu veux.', ruse],
        ['kumo.okinu', 'Densuke est au fond. Premier époux. Il a gardé un peu de craie sur la manche, pour qu’on lui pose la question.', si(est('kumo.moustache.rang', 'epoux'), ruse)],
        ['kumo.okinu', 'Densuke est au fond, la lèvre à l’air. Personne ne l’a reconnu. Il en est à sa quatrième part de tarte.', si(est('kumo.moustache.rang', 'rien'), joie)],
        ['kumo.okinu', 'Qu’est-ce que tu trimballes ? Un parapluie sans parapluie ? Donne. Non. Garde-le. Je l’ai reconnu.', si(est('kumo.pointes.route', 'manche'), doute)],
        ['kumo.okinu', 'Et cette corde, entre vous deux ? Trois mètres. J’ai l’œil. Elle est bien tendue, votre amitié.', si(est('kumo.pointes.route', 'corde'), ruse)],
        ['kumo.kinji', 'Dis-lui quelque chose, toi ! De ma part ! Moi, je crie, et ça lui fait peur !', peur],
      ],
      pick: [
        { text: 'Il vous a taillé une louche. Il a refusé le ruban, il brillait.', to: 'louche', do: { set: ['kumo.pointes.mot', 'louche'] } },
        { text: 'Il est à trois mètres. Il a compté.', to: 'metres', do: { set: ['kumo.pointes.mot', 'metres'] } },
      ],
    },
    louche: { say: [['kumo.okinu', 'La bâche a reniflé. Elle demande si la louche est droite.'], ['kumo.kinji', 'Pas du tout !'], ['kumo.okinu', 'Elle dit : tant mieux.', joie]], to: 'fin' },
    metres: { say: [['kumo.okinu', 'Elle dit que toi, tu comptes en mètres. Elle, elle compte en gâteaux.'], ['kumo.kinji', 'Et elle en est à combien ?', doute], ['kumo.okinu', 'Regarde derrière toi.', ruse]], to: 'fin' },
    fin: {
      say: [
        ['hero', 'Il est énorme, ce gâteau.'],
        ['kumo.okinu', 'Sept étages. C’est elle qui l’a voulu. Défense d’en demander une part. Va donc le voir par-derrière.', ruse],
        ['kumo.kinji', 'Sept ? Pourquoi sept ?', peur],
        ['kumo.okinu', 'Un par fois. Elle t’a pardonné, elle. Alors elle plaisante.', joie],
      ],
    },
  } },
  'kumo.kinji.gateau': { who: 'kumo.kinji', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.kinji', 'Il y a une porte. Dans le gâteau. Une petite porte, à ma taille.', peine],
        ['kumo.kinji', 'Elle s’est dit : il ne viendra pas s’asseoir, alors il viendra se cacher. Elle a mis un coussin.', peine],
        ['hero', 'Il commence à pleuvoir.'],
        ['kumo.kinji', 'Ça gronde. Tu entends ? C’est pour moi. J’y vais. De là-dedans, je verrai tout, et si elle tombe, elle tombera sur moi et sur de la crème.', peur],
      ],
      pick: [
        { text: 'Votre chaise est libre. Il y a votre nom dessus.', to: 'chaise', do: { set: ['kumo.pointes.place', 'chaise'] } },
        { text: '[Lui tenir la petite porte]', to: 'porte', do: { set: ['kumo.pointes.place', 'porte'] } },
      ],
    },
    chaise: {
      say: [
        ['kumo.kinji', 'Elle est à trois mètres du gâteau. J’ai compté. C’est elle qui a mesuré, tu crois ?', doute],
        ['kumo.kinji', 'Je m’assois juste au bord. Juste une fesse.', peur],
        ['kumo.okinu', 'Les deux, mon chou. Elle te regarde.'],
      ],
      to: 'foudre',
    },
    porte: {
      say: [
        ['kumo.kinji', 'Il y a une part de gâteau. Du vrai. Et une fourchette en bois. En bois, tu te rends compte ?', joie],
        ['kumo.okinu', 'Kinji ! Ta sœur demande qui lui tient le parapluie !'],
        ['kumo.kinji', 'Quelqu’un d’autre !', peur],
        ['kumo.okinu', 'Elle dit qu’elle attend. Elle est trempée. Elle a les dents qui claquent, et elle en a beaucoup.', ruse],
        ['kumo.kinji', 'Oh, la bourrique ! Pousse-toi ! J’y vais et je reviens !', colere],
      ],
      to: 'foudre',
    },
    foudre: {
      say: [
        ['kumo.okinu', 'À terre !', loin('peur')],
        ['kumo.kinji', 'Huit ? C’est huit ? Où est-ce que j’ai mal ? Je n’ai mal nulle part. C’est grave ?', peur],
        ['hero', 'C’est le gâteau.'],
        ['kumo.okinu', 'Il a fait « pouf ».', joie],
        ['kumo.kinji', 'Elle m’a raté.', doute],
        ['kumo.kinji', 'Trois mètres ! Elle m’a raté de trois mètres ! Elle vise très mal ! Elle a toujours très mal visé !', joie],
        ['kumo.kinji', 'Le coussin fume. Si je m’étais caché…', si(est('kumo.pointes.place', 'chaise'), peur)],
        ['hero', 'Vous avez pris la chaise.', si(est('kumo.pointes.place', 'chaise'))],
        ['kumo.kinji', 'On m’en avait dit beaucoup de bien.', si(est('kumo.pointes.place', 'chaise'), peine)],
        ['kumo.kinji', 'J’étais dedans. Il y a dix secondes, j’étais dedans.', si(est('kumo.pointes.place', 'porte'), peur)],
        ['hero', 'Vous êtes sorti.', si(est('kumo.pointes.place', 'porte'))],
        ['kumo.kinji', 'Pour un parapluie.', si(est('kumo.pointes.place', 'porte'), peine)],
      ],
    },
  } },
  // La mariée arrive en courant : une étape à part, pour qu'on la voie approcher.
  'kumo.kinji.metre': { who: 'kumo.kinji', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.kinji', 'Rends-moi le manche, toi. Cette fois, c’est moi qui le lui tends.', si(est('kumo.pointes.route', 'manche'), joie)],
        ['kumo.kinji', 'Enlève la corde, vite ! Elle court ! Elle va se prendre les pieds dedans !', si(est('kumo.pointes.route', 'corde'), joie)],
        ['kumo.okinu', 'Ouvre les bras, mon chou. C’est le même geste que pour un manteau.', peine],
        ['kumo.kinji', 'Elle a ma louche dans la ceinture ! Par-dessus la robe ! Elle est affreuse, cette louche !', si(est('kumo.pointes.mot', 'louche'), joie)],
        ['kumo.kinji', 'Elle compte ! Tu entends ? Elle compte les mètres, tout haut, à l’envers !', si(est('kumo.pointes.mot', 'metres'), joie)],
        ['kumo.kinji', 'Elle rit de toutes ses dents. Elle est à un mètre. Un mètre ! Qu’est-ce qu’on fait, à un mètre ?', peur],
        ['kumo.okinu', 'On avance.', { shot: 'close' }],
      ],
    },
  } },
})
quests['kumo.pointes'] = {
  kind: 'side', rank: 'D', title: 'Sept fois la foudre', hook: 'Kinji n’ira pas au mariage de sa sœur. Il a de très bonnes raisons, il en a sept.',
  if: { done: 'kumo.gauche', not: porter, any: [{ not: { done: 'kumo.diner' } }, { done: 'kumo.cloche' }] }, from: { who: 'kumo.kinji', talk: 'kumo.kinji.invitation' },
  steps: [
    { kind: 'trial', game: 'seal', at: lieu('sky', -2, 0, 'Pied des pointes', { n: 1, r: 5 }), goal: 'Trace un sceau de terre autour de Kinji. Il gigote.' },
    {
      kind: 'find', goal: 'Regarde ce que Kinji garde dans sa guérite.',
      spots: [
        { at: lieu('sky', -8.6, 4.8, 'Guérite des pointes', { n: 1 }), name: 'Sept entailles', note: 'Creusées dans la porte, la date dessous. Les six premières ont un petit dessin rigolo. La septième, rien.' },
        { at: lieu('sky', -1.6, 4.8, 'Mur de la guérite', { n: 1 }), name: 'Corde de trois mètres', note: 'Pendue à un clou, avec un nœud à chaque bout. Elle sert souvent. Une étiquette : « moi », et à l’autre bout : « les gens ».' },
        { at: lieu('sky', -8, -4, 'Caisse à souvenirs', { n: 1 }), name: 'Métaux fondus', note: 'Une fourchette nouée, une clé en virgule, un bouton plat comme une crêpe. Et, enveloppé à part dans un torchon propre, un manche de parapluie.' },
      ],
    },
    { kind: 'talk', who: 'kumo.kinji', talk: 'kumo.kinji.manche', goal: 'Montre le manche de parapluie à Kinji.' },
    {
      kind: 'walk', who: 'kumo.kinji', at: lieu('school', -12.6, 1.4, 'Pied des échelles'), to: lieu('school', -12.6, 1.4, 'Pied des échelles', { r: 5 }), goal: 'Retrouve Kinji au pied des échelles, du côté où il n’y a personne.',
      lines: [['kumo.kinji', 'J’ai mis des sabots. On m’entend venir, hein ? C’est pour que les gens aient le temps.', joie]],
    },
    {
      kind: 'walk', who: 'kumo.kinji', at: lieu('school', -12.6, 1.4, 'Pied des échelles'), to: lieu('school', 13, 5.8, 'Cour de la noce', { r: 4 }), goal: 'Emmène Kinji jusqu’à la noce. Ne le laisse pas s’arrêter.',
      lines: [
        ['kumo.kinji', 'Tu crois que les nuages ont des préférés ? Moi, j’avais un canard.'],
        ['hero', 'Il pleut.'],
        ['kumo.kinji', 'Ça goutte. C’est les toits. Les toits font ça.', peur],
        ['kumo.kinji', 'Et si je regardais d’ici ? On voit bien, d’ici. On voit un bout de nappe.', peur],
        ['hero', 'Encore vingt pas.'],
        ['kumo.kinji', 'C’est une belle nappe.', peine],
      ],
    },
    { kind: 'talk', who: 'kumo.okinu', talk: 'kumo.okinu.noce', at: lieu('school', 12.2, 5, 'Cour de la noce'), goal: 'Okinu a repéré Kinji. Présente-le.' },
    {
      kind: 'find', goal: 'Va voir le gâteau par-derrière.',
      spots: [
        { at: lieu('school', 15, 6.8, 'Table de la noce'), name: 'Gâteau de sept étages', note: 'De la crème sur du plâtre. Derrière, une petite porte. Dedans, un tabouret, un coussin, une vraie part de gâteau et deux trous à hauteur d’yeux.' },
        { at: lieu('school', 12, 6.8, 'Premier rang'), name: 'Chaise vide', note: 'Son nom est peint sur le dossier. La peinture a été refaite souvent, par quelqu’un qui dépasse. Le siège n’a pas une rayure.' },
      ],
    },
    { kind: 'wait', hour: 1, at: lieu('school', 13, 5.8, 'Cour de la noce', { r: 5 }), goal: 'Attends que la noce commence. Le ciel attend aussi.' },
    { kind: 'talk', who: 'kumo.kinji', talk: 'kumo.kinji.gateau', at: lieu('school', 13, 5.8, 'Cour de la noce'), leave: true, goal: 'Kinji a trouvé la petite porte. Parle-lui.' },
    { kind: 'talk', who: 'kumo.kinji', talk: 'kumo.kinji.metre', at: lieu('school', 13, 5.8, 'Cour de la noce'), goal: 'Elle court droit sur Kinji. Reste à côté de lui.' },
  ],
  reward: [{ xp: 95 }, { money: 30 }, { bond: ['kumo.kinji', 3] }, { bond: ['kumo.okinu', 1] }, { give: 'kumo-gateau-foudre' }],
}
Object.assign(items, {
  'kumo-gateau-foudre': { name: 'Part de gâteau foudroyé', kind: 'food', stats: { soin: 55 }, price: 25, text: 'Un peu fumée. La seule vraie part des sept étages. Elle se donne de la main à la main.' },
})

// Combat 47
Object.assign(talks, {
  'kumo.tokuji.ami': { who: 'kumo.tokuji', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.tokuji', 'Tu, tu sais lire des lettres ratées ?'],
        ['hero', 'C’est la moitié du métier.'],
        ['kumo.tokuji', 'C’est, c’est pour un ami. Il veut demander une revanche. Il cherche la formule. Depuis, depuis un moment.', doute],
        ['hero', 'Un ami qui a glissé ?'],
        ['kumo.tokuji', 'Sur, sur du sable. Voilà. Tu le connais ?', peur],
        ['hero', 'De loin. Il a l’air très bien.'],
        ['kumo.tokuji', 'Oh. Je, je lui dirai.', joie],
        ['kumo.tokuji', 'Il écrit, il relit, il jette. Il doit y en avoir une bonne, dans le tas. Il, il y a un gros tas.', peine],
      ],
      pick: [
        { text: 'Il les jette où ?', to: 'oui', do: { start: 'kumo.revanche' } },
        { text: 'Qu’il frappe à sa porte. C’est plus court.', to: 'porte' },
        { text: 'Qu’il y réfléchisse encore un peu.', to: 'non' },
      ],
    },
    porte: {
      say: [
        ['kumo.tokuji', 'J’ai, j’ai frappé. Il a frappé. Il y a trois ans. Elle a ouvert.'],
        ['hero', 'Et alors ?'],
        ['kumo.tokuji', 'J’ai dit : « Pardon, je me suis trompé de maison. » Et je, je suis entré dans celle d’à côté. J’ai dû y rester dîner.', peine],
      ],
      pick: [
        { text: 'Montrez-moi les brouillons. De votre ami.', to: 'oui', do: { start: 'kumo.revanche' } },
        { text: 'Le dîner était bon, au moins ? Bon courage.', to: 'non' },
      ],
    },
    oui: { say: [['kumo.tokuji', 'Un, un peu partout. Quand je jette, je jette loin. C’est ce que je fais de mieux.', joie], ['kumo.tokuji', 'Et ne, ne cherche pas la bleue. Celle-là, je l’ai mangée.', doute]] },
    non: { say: [['kumo.tokuji', 'Oui. Je, je lui dirai. Il a l’habitude.', peine]] },
  } },
  'kumo.tetsuji.case': { who: 'kumo.tetsuji', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.tetsuji', 'Article trente-neuf. Toute revanche se demande par écrit, de la main du perdant, avant le dernier coup de craie de la saison.'],
        ['hero', 'C’est quand ?'],
        ['kumo.tetsuji', 'Ce soir.', ruse],
        ['hero', 'Kiku m’a dit que c’était hier.'],
        ['kumo.tetsuji', 'L’horloge du guichet retarde. D’un jour. Depuis ce matin. Depuis que quelqu’un ramasse des papiers dans mes gouttières.', peur],
        ['kumo.tetsuji', 'Depuis que vous avez parlé, j’ai juré de ne plus rien arranger. L’horloge, ça ne compte pas. C’est de la mécanique.', si(est('kumo.tetsuji', 'parle'), doute)],
        ['kumo.tetsuji', 'Vous savez ce que j’ai arrangé, à ce guichet, et vous n’avez rien dit. Je peux bien arranger une horloge.', si(est('kumo.tetsuji', 'promis'), peine)],
        ['kumo.tetsuji', 'Je lui garde une case, dans le registre. Vide. Je l’époussette. Tous les matins, il passe devant moi, il ouvre la bouche, et il me demande l’heure.', peine],
        ['hero', 'Et vous lui répondez quoi ?'],
        ['kumo.tetsuji', 'L’heure.', peine],
        ['kumo.tetsuji', 'Bon. Il me faut un écrit. Lequel ?'],
      ],
      pick: [
        { text: '[Donner la lettre des neuf secondes]', to: 'neuf', do: { set: ['kumo.revanche.lettre', 'neuf'] } },
        { text: '[Donner la page de « pardon »]', to: 'pardon', do: { set: ['kumo.revanche.lettre', 'pardon'] } },
      ],
    },
    neuf: {
      say: [
        ['kumo.tetsuji', '« J’en réclame une dixième. » C’est recevable. C’est même la première demande chiffrée que je reçois. J’ai envie de l’encadrer.', joie],
      ],
      to: 'fin',
    },
    pardon: {
      say: [
        ['kumo.tetsuji', '« Pardon », quarante-sept fois. Ce n’est pas une demande.', doute],
        ['hero', 'Comptez ce qui reste de papier, en bas.'],
        ['kumo.tetsuji', 'Il restait la place d’une ligne. Il l’a laissée.'],
        ['kumo.tetsuji', 'Dans ce registre, un blanc, c’est recevable. Je ne sais pas pourquoi, mais c’est recevable.', doute],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['kumo.tetsuji', 'Article quarante. Le demandeur prouve qu’il tient debout, contre quelqu’un. Il me faut quelqu’un.'],
        ['hero', 'Je suis là.'],
        ['kumo.tetsuji', 'C’est ce que j’ai mis dans la case. En tout petit. Au cas où vous diriez non.', ruse],
      ],
    },
  } },
  'kumo.tokuji.garde': { who: 'kumo.tokuji', start: 'a', nodes: {
    a: { say: [
      ['kumo.tokuji', 'Tu, tu as donné laquelle ? Pas celle où il fait beau ? Non ! Ne me dis pas !', peur],
      ['kumo.tokuji', 'Tu frappes pour de vrai. Sinon, je le saurai. Je ferai semblant de ne pas le savoir. Et, et ce sera pire pour tout le monde.', colere],
    ] },
  } },
  'kumo.tokuji.milieu': { who: 'kumo.tokuji', start: 'a', nodes: {
    a: { say: [
      ['kumo.tokuji', 'D’ha, d’habitude, à ce moment-là, je suis déjà en train de remercier les gens.', joie],
      ['kumo.tokuji', 'Je, je ne sais pas ce qu’on fait, après. Je n’y suis jamais allé !', joie],
    ] },
  } },
  'kumo.tokuji.assis': { who: 'kumo.tokuji', start: 'a', assis: { 'kumo.tokuji': 'sol' }, nodes: {
    a: { say: [
      ['kumo.tokuji', 'Par, par terre. J’y suis allé. J’ai fait combien ?', epuise],
      ['hero', 'Beaucoup plus que neuf.'],
      ['kumo.tokuji', 'Vrai ?'],
      ['hero', 'J’ai mal partout.'],
      ['kumo.tokuji', 'Oh. C’est, c’est la chose la plus gentille qu’on m’ait dite dans cette arène.', joie],
      ['kumo.tokuji', 'Va la voir, toi. Dis-lui… Dis-lui que je suis rentré chez moi. Non. Dis-lui que je suis encore là.', peur],
    ] },
  } },
  'kumo.tokuji.oups': { who: 'kumo.tokuji', start: 'a', nodes: {
    a: { say: [
      ['kumo.tokuji', 'Oh non. Pardon ! Je t’ai fait mal ? Tu, tu veux de l’eau ? Une chaise ? Mon sac de sable ? Il est très doux.', peur],
      ['hero', 'Vous avez gagné.'],
      ['kumo.tokuji', 'Ne, ne le répète pas, je n’ai pas l’habitude ! Relève-toi, on recommence !', joie],
    ] },
  } },
  'kumo.tsubame.chaise': { who: 'tsubame', start: 'a', nodes: {
    a: {
      say: [
        ['tsubame', 'Tu viens pour quelque chose.', si(fache, doute)],
        ['hero', 'Pour Tokuji.', si(fache)],
        ['tsubame', 'Alors assieds-toi.', si(fache)],
        ['tsubame', 'Tetsuji a glissé un papier sous la porte. L’enveloppe était trempée. Il transpire même de loin.'],
        ['hero', 'C’est Tokuji. Le combat quarante-sept.', si({ not: fache })],
        ['tsubame', 'Je me souviens. Le quarante-sept.'],
        ['hero', 'Il est persuadé que non.'],
        ['tsubame', 'Premier échange, tiède. Deuxième, il chauffe. Troisième, il a le poing parti. Il le retient. Et il dit : « Pardon. »'],
        ['hero', 'À vous ?'],
        ['tsubame', 'À côté.', pres('peine')],
        ['tsubame', 'Comme on parle à quelqu’un dont on a failli renverser la chaise. Les autres tapent dedans, tombent dans rien, et c’est servi. Lui, il s’est excusé auprès de la chaise.'],
        ['tsubame', 'C’était la place de ma sœur. Il est le seul à lui avoir adressé la parole.', si({ not: { done: 'kiri.grive' } }, peine)],
        ['tsubame', 'C’était la place de Tsugumi. Je le lui ai raconté. Elle veut l’embrasser. Ne le préviens pas.', si({ done: 'kiri.grive' }, ruse)],
        ['tsubame', '« J’en réclame une dixième. » Il a compté neuf. C’était onze. Il était poli, ça l’a distrait.', si(est('kumo.revanche.lettre', 'neuf'), ruse)],
        ['tsubame', '« Pardon », quarante-sept fois. La douzième tremble. C’est là qu’il a dû avoir faim.', si(est('kumo.revanche.lettre', 'pardon'), doute)],
        ['tsubame', 'Qu’est-ce qu’il veut ?'],
      ],
      pick: [
        { text: 'Que vous ne fassiez pas semblant.', to: 'vrai', do: { set: ['kumo.revanche.demande', 'vrai'] } },
        { text: 'Allez-y doucement. Il attend depuis longtemps.', to: 'doux', do: { set: ['kumo.revanche.demande', 'doux'] } },
      ],
    },
    vrai: { say: [['tsubame', 'Alors ce sera chaud. Il faudra souffler dessus.', ruse]], to: 'fin' },
    doux: { say: [['tsubame', 'Doucement.'], ['tsubame', 'Il doit y en avoir, au fond du placard. Derrière la farine.', doute]], to: 'fin' },
    fin: { say: [['tsubame', 'Ce soir, quand les gradins seront vides. Il préférera.'], ['hero', 'Tetsuji a mis une affiche.'], ['tsubame', 'Ah.'], ['tsubame', 'Ne le lui dis pas. Il irait dîner à côté.', ruse]] },
  } },
  'kumo.tokuji.perdre': { who: 'kumo.tokuji', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.tetsuji', 'Revanche. Articles trente-neuf, quarante, et horloge. Tsubame. Tokuji. Onze spectateurs, dont deux qui s’abritent.', joie],
        ['kumo.tokuji', 'On, onze ?', peur],
        ['kumo.tokuji', 'Ma mère est au premier rang. Au quarante-sept, elle, elle s’était levée trop tôt. Là, elle ne bouge plus. Elle dit qu’elle attend de voir.', peine],
        ['tsubame', 'Vous avez apporté une chaise.'],
        ['kumo.tokuji', 'C’est, c’est pour la place. À côté de vous. C’est idiot. Je la remporte.', peur],
        ['tsubame', 'À gauche. Un peu plus près. Voilà.', doute],
        ['tsubame', 'Épaule.', si(est('kumo.revanche.demande', 'vrai'))],
        ['kumo.tokuji', 'Aïe !', si(est('kumo.revanche.demande', 'vrai'))],
        ['tsubame', 'Hanche.', si(est('kumo.revanche.demande', 'vrai'))],
        ['kumo.tokuji', 'Aïe, aïe ! Je, je suis debout ! Huit ! Neuf ! Je suis encore debout !', si(est('kumo.revanche.demande', 'vrai'), joie)],
        ['tsubame', 'Épaule. À feu doux.', si(est('kumo.revanche.demande', 'doux'))],
        ['kumo.tokuji', 'Vous, vous retenez.', si(est('kumo.revanche.demande', 'doux'), doute)],
        ['kumo.tokuji', 'Je n’ai pas écrit tout ça pour qu’on, qu’on me pose par terre comme un œuf !', si(est('kumo.revanche.demande', 'doux'), colere)],
        ['tsubame', 'Qu’est-ce que vous voulez, alors ? Gagner ?', doute],
        ['kumo.tokuji', 'Perdre.', pres('calme')],
        ['tsubame', 'C’est déjà fait. En neuf secondes.'],
        ['kumo.tokuji', 'Non. Ce jour-là, je me suis arrêté. Ça, ça ne compte pas comme perdre. Ça ne compte comme rien.', peine],
        ['kumo.tokuji', 'Je voudrais savoir ce que ça fait. Tout, tout le combat. Avec la fin.', peine],
        ['tsubame', 'Je vous regarde, Tokuji.'],
        ['kumo.tokuji', 'Alors, alors allez-y. Jus, jusqu’au bout. Et je ne toucherai pas à la chaise.'],
      ],
      pick: [
        { text: '[Compter les secondes tout haut]', to: 'compter', do: [{ set: ['kumo.revanche.fin', 'compter'] }, { bond: ['kumo.tokuji', 1] }] },
        { text: '[Aller t’asseoir sur la chaise vide]', to: 'asseoir', do: [{ set: ['kumo.revanche.fin', 'asseoir'] }, { bond: ['tsubame', 1] }] },
      ],
    },
    compter: {
      say: [
        ['hero', 'Dix. Onze. Vingt. Trente-cinq. Quarante-six.'],
        ['kumo.tokuji', 'En, encore une !', epuise],
        ['hero', 'Quarante-sept.'],
        ['kumo.tokuji', 'C’est moi ! Ça, c’est moi !', joie],
      ],
      to: 'fin',
    },
    asseoir: {
      say: [
        ['tsubame', '{nom}, ne bouge pas de là. Tokuji, votre garde tombe. Le talon. Bien. Encore.'],
        ['kumo.tokuji', 'Elle, elle m’a dit « bien » !', joie],
        ['kumo.tetsuji', 'Silence sur la piste ! Elle a dit « bien ». Je l’ai entendu aussi. Je le consigne.', joie],
      ],
      to: 'fin',
    },
    fin: {
      say: [
        ['tsubame', 'C’est servi.', loin('calme')],
        ['kumo.tokuji', 'Per, perdu.', epuise],
        ['kumo.tokuji', 'J’ai perdu ! Maman ! J’ai perdu ! Tu es restée ! Elle est restée !', joie],
        ['kumo.tetsuji', 'Perdu. Une minute quarante. C’est consigné. À l’encre. Attendez. Je recommence la ligne, elle a bavé.', peine],
        ['tsubame', 'Donnez la main. Pas celle-là. La gauche.', peine],
        ['kumo.tokuji', 'Et, et maintenant ? J’avais prévu jusque-là. Pas après.', doute],
        ['kumo.tetsuji', 'Mardi, c’est libre.'],
        ['kumo.tokuji', 'Mar, mardi ? Pour reperdre ?', peur],
        ['tsubame', 'Laissez la chaise.', si({ not: { done: 'kiri.grive' } }, ruse)],
        ['tsubame', 'Laissez la chaise. Ma sœur la regarde depuis le début.', si({ done: 'kiri.grive' }, ruse)],
        ['tsubame', 'Et toi. Je serai là demain, dès le matin. Si tu passes.', si(fache, peine)],
      ],
    },
  } },
})
foes['kumo.tokuji2'] = {
  name: 'Tokuji', school: 'porter', level: 5, person: 'kumo.tokuji',
  intro: 'kumo.tokuji.garde', half: 'kumo.tokuji.milieu', win: 'kumo.tokuji.assis', lose: 'kumo.tokuji.oups',
}
quests['kumo.revanche'] = {
  kind: 'side', rank: 'C', title: 'Combat 47', hook: 'Tokuji voudrait un avis sur le courrier d’un ami.',
  if: { done: 'kumo.cloche', not: porter }, from: { who: 'kumo.tokuji', talk: 'kumo.tokuji.ami' },
  steps: [
    {
      kind: 'find', goal: 'Ramasse les lettres que Tokuji a jetées. Il jette loin.',
      spots: [
        { at: lieu('arena', -9.4, -5, 'Gouttière des gradins'), name: 'Lettre de la première année', note: '« Madame, vous m’avez battu en neuf secondes. J’en réclame une dixième. Je me tiens à votre disposition, plutôt le matin. »' },
        { at: lieu('arena', -6.4, 4.8, 'Seau derrière le sac'), name: 'Lettre de la quatrième année', note: '« Chère championne, il fait beau. Je me bats mieux quand il fait beau. Vous aussi, sans doute. Oubliez ce qui précède. Il pleut. »' },
        { at: lieu('arena', -1, 5, 'Fente du guichet'), name: 'Lettre de la septième année', note: '« Pardon. » C’est écrit quarante-sept fois, bien aligné. En bas, il reste la place d’une ligne.' },
        { at: lieu('arena', 11, -10, 'Premières marches'), name: 'Lettre de cette année', note: 'Très lourde : elle est nouée autour d’un caillou. « Je voudrais ». Le reste est barré, puis arraché, puis recollé à l’envers.' },
      ],
    },
    { kind: 'talk', who: 'kumo.tetsuji', talk: 'kumo.tetsuji.case', goal: 'Dépose une demande de revanche au guichet.' },
    { kind: 'fight', foe: 'kumo.tokuji2', at: lieu('arena', -9.5, 0.4, 'Piste d’échauffement'), goal: 'Vérifie que Tokuji tient debout. Article quarante.' },
    { kind: 'talk', who: 'tsubame', talk: 'kumo.tsubame.chaise', goal: 'Parle de Tokuji à Tsubame.' },
    { kind: 'wait', hour: 1, at: lieu('arena', -1, 0, 'Milieu de la piste', { r: 5 }), goal: 'Reviens ce soir sur la piste. Tokuji croit qu’il n’y aura personne.' },
    { kind: 'talk', who: 'kumo.tokuji', talk: 'kumo.tokuji.perdre', at: lieu('arena', 0.4, -0.4, 'Milieu de la piste'), goal: 'Le combat commence. Reste près de Tokuji.' },
  ],
  reward: [{ xp: 100 }, { money: 40 }, { bond: ['kumo.tokuji', 2] }, { bond: ['tsubame', 1] }, { give: 'kumo-gants-quarante-sept' }],
}
Object.assign(items, {
  'kumo-gants-quarante-sept': { name: 'Mitaines du 47', kind: 'gear', slot: 'mains', stats: { force: 2, vie: 8 }, price: 80, text: 'Des hivers de sac de sable. Usées partout, sauf là où l’on gagne.' },
})

// Qui a aimé en premier
Object.assign(talks, {
  'kumo.asa.pli': { who: 'kumo.asa', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.asa', 'Tu as quatre minutes de retard.'],
        ['hero', 'On n’avait pas rendez-vous.'],
        ['kumo.asa', 'Il passe quelqu’un toutes les vingt minutes. C’est toi, le quelqu’un. Quatre minutes.'],
        ['kumo.asa', 'Un pli pour Nobu. Bout du pont, côté belvédère. C’est une correction.'],
        ['hero', 'De quoi ?'],
        ['kumo.asa', 'De nous.', peine],
        ['kumo.asa', 'Il y a désaccord sur l’ordre. Qui a aimé en premier. Il a sa version. Moi, j’ai la date, l’heure et la couleur du mur.', colere],
        ['kumo.asa', 'Et je veux savoir où il va, le soir. Il sort à la nuit tombante. Il rentre avec du rouge sur l’épaule droite. Omatsu l’a trouvé dans ses chemises.', doute],
        ['hero', 'Vous lui avez demandé ?'],
        ['kumo.asa', 'Il a répondu : « Je rends visite à la pluie. » J’ai vérifié mes relevés. Ces soirs-là, il ne pleuvait pas.', colere],
      ],
      pick: [
        { text: 'Je porte le pli, et j’ouvre l’œil.', to: 'oui', do: { start: 'kumo.passerelle' } },
        { text: 'Il y a peut-être une très bonne raison.', to: 'raison' },
        { text: 'Les histoires de cœur, je les livre. Je ne les suis pas.', to: 'non' },
      ],
    },
    raison: {
      say: [
        ['kumo.asa', 'J’en ai listé quatorze. Aucune n’est très bonne. La neuvième a des cheveux roux.', peine],
      ],
      pick: [
        { text: 'Donnez-moi ce pli. Je m’occupe de la neuvième.', to: 'oui', do: { start: 'kumo.passerelle' } },
        { text: 'Gardez votre liste. Je repasserai.', to: 'non' },
      ],
    },
    oui: { say: [['kumo.asa', 'Merci. Cent quatre-vingt-deux marches. La quarantième bouge. Lui, il te dira qu’elle danse.', ruse]], do: { give: 'kumo-pli-asa' } },
    non: { say: [['kumo.asa', 'Refus noté. Tu peux changer d’avis jusqu’à… Je n’ai pas d’heure à te donner. Excuse-moi. D’habitude, j’en ai une.', doute]] },
  } },
  'kumo.nobu.nuages': { who: 'kumo.nobu', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.nobu', 'Un pli ! C’est l’aube qui m’écrit !', joie],
        ['hero', 'C’est Asa.'],
        ['kumo.nobu', 'C’est ce que j’ai dit.'],
        ['kumo.nobu', 'Ne me le donne pas. Si je lis, je réponds. Si je réponds, elle corrige. J’avais écrit : « Je t’attends depuis mille ans. » Elle a répondu : « Trois ans, deux mois. »', peine],
        ['hero', 'C’est une réponse gentille.'],
        ['kumo.nobu', 'Tu crois ?', doute],
        ['kumo.nobu', 'Garde-le. Dans ma poche, je le lirais à travers. Et prends le mien. Ne le lui donne que si elle sourit. Un vrai. Celui avec la dent.', joie],
        ['hero', 'Vous faites quoi, ce soir ?'],
        ['kumo.nobu', 'Ce soir ? J’ai rendez-vous. Avec des nuages. Des nuages très ponctuels.', peur],
      ],
      pick: [
        { text: 'Elle s’inquiète.', to: 'inquiete', do: { set: ['kumo.passerelle.nobu', 'inquiete'] } },
        { text: 'Ils sont peints en rouge, vos nuages ? Votre épaule…', to: 'rouge', do: { set: ['kumo.passerelle.nobu', 'rouge'] } },
      ],
    },
    inquiete: {
      say: [
        ['kumo.nobu', 'Elle a dit « inquiète » ? Asa ? Avec ce mot-là ?', joie],
        ['hero', 'Elle a dit : « J’ai vérifié mes relevés. »'],
        ['kumo.nobu', 'C’est exactement ce que ça veut dire.', peine],
      ],
    },
    rouge: {
      say: [
        ['kumo.nobu', 'C’est le couchant.', peur],
        ['hero', 'Ça s’écaille.'],
        ['kumo.nobu', 'C’est la fin du couchant. Bonsoir.', ruse],
      ],
    },
  } },
  'kumo.nobu.auvent': { who: 'kumo.nobu', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.nobu', 'Toi, ici ! Quel hasard ! Tu t’abrites ?', si(medaille('kumo.passerelle', 3), joie)],
        ['hero', 'Il ne pleut pas.', si(medaille('kumo.passerelle', 3))],
        ['kumo.nobu', 'Pas encore. J’étais seul comme une étoile. J’ai marché dans un silence parfait.', si(medaille('kumo.passerelle', 3), joie)],
        ['kumo.nobu', 'Te voilà. J’avais cru entendre des pas, et puis c’était mon cœur. Il court, le soir.', si(medaille('kumo.passerelle', 2), joie)],
        ['kumo.nobu', 'Attention, il y a un chat, dans le quartier. Énorme. Il m’a suivi tout du long, il a renversé trois paniers, et il a dit pardon.', si(medaille('kumo.passerelle', 1), peur)],
        ['hero', 'Vous venez souvent ici ?'],
        ['kumo.nobu', 'Jamais.'],
        ['hero', 'Il y a votre coussin.'],
        ['kumo.nobu', 'Un coussin, ça voyage.', peur],
        ['kumo.nobu', 'C’est là. L’auvent rouge. Le ciel avait tout lâché. Elle est arrivée en courant, elle a regardé en l’air, et elle a dit : « Ça s’arrête dans neuf minutes. »', joie],
        ['hero', 'Et ça s’est arrêté ?'],
        ['kumo.nobu', 'Au bout de neuf minutes. Je n’avais pas ouvert la bouche. Je priais pour qu’elle se trompe.', peine],
        ['kumo.nobu', 'Alors je viens. Je m’assieds à droite, l’épaule contre le mur. Je lui laisse la gauche. Je compte neuf minutes. Mal. Et je rentre.'],
        ['hero', 'Et l’autre coussin ?'],
        ['kumo.nobu', 'Quel autre coussin ?', doute],
        ['kumo.nobu', 'Il n’est pas à moi, celui-là. Il est carré. Il est vraiment très carré.', peur],
        ['kumo.nobu', 'Qu’est-ce que j’en fais ?'],
      ],
      pick: [
        { text: '[Poser le coussin carré à sa gauche]', to: 'pose', do: { set: ['kumo.passerelle.coussin', 'pose'] } },
        { text: 'Remettez-le où il était. Exactement où il était.', to: 'range', do: { set: ['kumo.passerelle.coussin', 'range'] } },
      ],
    },
    pose: { say: [['kumo.nobu', 'Ils se touchent. Par le coin. Je ne sais plus où regarder.', joie]], to: 'fin' },
    range: { say: [['kumo.nobu', 'Oui. Elle le verrait. Elle voit quand la lune est de travers.', doute], ['hero', 'Vous savez donc à qui il est.'], ['kumo.nobu', 'Je n’ai pas dit « elle ». J’ai soupiré.', peur]], to: 'fin' },
    fin: {
      say: [
        ['kumo.nobu', 'Va… Non, reste. Non, va ! Je ne bouge plus. Dis-lui que je ne bouge plus. Ne lui dis rien !', peur],
      ],
    },
  } },
  'kumo.asa.rapport': { who: 'kumo.asa', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.asa', 'Je passais. Rapport.', peur],
      ],
      pick: [
        { text: 'Auvent rouge, au milieu de l’avenue. Côté droit. Neuf minutes.', to: 'exact', do: { set: ['kumo.passerelle.rapport', 'exact'] } },
        { text: 'Il attend une averse. Il lui garde une place à gauche.', to: 'poete', do: { set: ['kumo.passerelle.rapport', 'poete'] } },
      ],
    },
    exact: {
      say: [
        ['kumo.asa', 'Neuf ?', peur],
        ['hero', 'Il dit qu’il compte mal.'],
        ['kumo.asa', 'Il compte très mal. Il fait des minutes de cinquante secondes. Je n’ai jamais eu le cœur de corriger.', peine],
      ],
      to: 'coussin',
    },
    poete: {
      say: [
        ['kumo.asa', 'Une averse, ça ne s’attend pas, ça se prévoit. C’est lui qui t’a appris à parler comme ça ?', colere],
        ['hero', 'Sous un auvent rouge.'],
        ['kumo.asa', 'Rouge comment ? Non. Je sais comment.', peur],
      ],
      to: 'coussin',
    },
    coussin: {
      say: [
        ['hero', 'Il y a un deuxième coussin, derrière l’autre tonneau. Très carré.', si(muette)],
        ['hero', 'Il y a un autre coussin, derrière l’autre tonneau. Très carré.', si(sonne)],
        ['kumo.asa', 'Quarante sur quarante.', doute],
        ['kumo.asa', 'J’arrive à huit heures moins le quart. Je reste dix minutes. Une de plus que la pluie, au cas où.', peine],
        ['hero', 'Lui, il s’en va à moins vingt.'],
        ['kumo.asa', 'Cinq minutes.'],
        ['kumo.asa', 'Vingt-six soirs. J’ai trouvé la pierre chaude, à côté de moi. J’ai noté : « pierre anormalement chaude ». J’ai cherché une source.', joie],
        ['hero', 'Il est encore là-bas. Il ne bouge plus.'],
        ['kumo.asa', 'Quelle heure est-il ? Non. Ne me le dis pas.', joie],
      ],
    },
  } },
  'kumo.nobu.averse': { who: 'kumo.nobu', start: 'a', nodes: {
    a: {
      say: [
        ['kumo.nobu', 'Asa.', pres('peine')],
        ['kumo.asa', 'Tu devrais être parti depuis onze minutes. Tu es là.', doute],
        ['kumo.asa', 'Et mon coussin est à ta gauche.', si(est('kumo.passerelle.coussin', 'pose'), peine)],
        ['kumo.asa', 'Et mon coussin a bougé. De quatre millimètres.', si(est('kumo.passerelle.coussin', 'range'), peine)],
        ['kumo.nobu', 'Je l’ai remis onze fois. Il n’était jamais assez à toi.', si(est('kumo.passerelle.coussin', 'range'))],
        ['kumo.nobu', 'Tu es l’aube.'],
        ['kumo.asa', 'Il est huit heures moins neuf, Nobu. Du soir.'],
        ['kumo.nobu', 'Oui.', peine],
        ['hero', 'J’ai toujours vos deux lettres.'],
        ['kumo.asa', 'Il n’a pas lu la mienne ?', colere],
        ['kumo.nobu', 'Tu avais dit « inquiète », pourtant. Presque.', si(est('kumo.passerelle.nobu', 'inquiete'), joie)],
        ['kumo.asa', 'Tourne-toi. L’épaule. Du rouge de mur, pas du rouge de joue. La neuvième raison est rayée.', si(est('kumo.passerelle.nobu', 'rouge'), joie)],
        ['kumo.nobu', 'Lisez-les, courrier. Moi, j’ai la gorge en brume.'],
        ['kumo.asa', 'C’est à nous de lire. Donne.'],
      ],
      pick: [
        { text: 'Asa d’abord. Elle a la date.', to: 'asa', do: { set: ['kumo.passerelle.premier', 'asa'] } },
        { text: 'Nobu d’abord. Il a la pluie.', to: 'nobu', do: { set: ['kumo.passerelle.premier', 'nobu'] } },
        { text: '[Donner à chacun la lettre de l’autre]', to: 'echange', do: { set: ['kumo.passerelle.premier', 'echange'] } },
      ],
    },
    asa: {
      say: [
        ['kumo.asa', '« Neuvième jour du mois des pluies, sept heures vingt-deux, auvent rouge, averse. Il m’a regardée. Je l’ai regardé ensuite. Je suis donc arrivée. »', doute],
        ['kumo.nobu', 'Arrivée quoi ? Il y a un trou, dans ta phrase.', doute],
        ['kumo.nobu', '« Le ciel tombait. Elle a levé les yeux, et moi, j’ai suivi, comme on suit une lampe. Je suis arrivé en… » J’ai le même trou.', peine],
      ],
      to: 'trou',
    },
    nobu: {
      say: [
        ['kumo.nobu', '« Le ciel tombait. Elle a levé les yeux, et moi, j’ai suivi, comme on suit une lampe. Je suis arrivé en… »', peine],
        ['kumo.asa', 'Continue.'],
        ['kumo.nobu', 'C’est tout. Après, il y a un trou.', peur],
        ['kumo.asa', '« Sept heures vingt-deux, auvent rouge, averse. Il m’a regardée. Je l’ai regardé ensuite. Je suis donc arrivée. » Arrivée, et un trou. Le même.', doute],
      ],
      to: 'trou',
    },
    echange: {
      say: [
        ['kumo.asa', '« Le ciel tombait. » C’est imprécis. « Elle a levé les yeux, et moi, j’ai suivi, comme on suit une lampe. »', doute],
        ['kumo.asa', 'C’est bien. Je veux dire : c’est exact.', peine],
        ['kumo.nobu', '« Sept heures vingt-deux. Il m’a regardée. Je l’ai regardé ensuite. Je suis donc arrivée. » Asa, il y a un trou, après « arrivée ».', doute],
        ['kumo.asa', 'Il y en a un dans la tienne. Au même endroit.', doute],
      ],
      to: 'trou',
    },
    trou: {
      say: [
        ['kumo.asa', 'Attends. Tu écris que c’est moi, la première.'],
        ['kumo.nobu', 'Et toi, que c’est moi.'],
        ['kumo.asa', 'Vingt-six jours fâchés. Pour la même phrase.', colere],
        ['kumo.nobu', 'La tienne a des chiffres.', joie],
        ['kumo.asa', 'Le mot du trou. Je l’avais. J’ai usé trois plumes. Ça ne s’écrit pas, ici.', si(sonne, peur)],
        ['kumo.nobu', 'Il n’y a que le courrier. On peut le dire tout bas.', si(sonne)],
        ['kumo.asa', 'Le mot du trou. Il s’écrit, maintenant. Je n’avais pas osé réessayer.', si(muette, doute)],
        ['kumo.nobu', 'Deuxième.', peine],
        ['kumo.asa', 'Deuxième. Moi aussi.', joie],
        ['kumo.nobu', 'Quelqu’un vient de fermer ses volets.', si(sonne, joie)],
        ['kumo.asa', 'Et tu m’as fait lire en premier. Je conserve l’avantage.', si(est('kumo.passerelle.premier', 'asa'), ruse)],
        ['kumo.nobu', 'Et c’est moi qui ai lu en premier. Je te le rends. Je te rends toutes mes premières places.', si(est('kumo.passerelle.premier', 'nobu'), joie)],
        ['kumo.asa', 'Je garde la tienne. Tu fais des fautes à « lampe ». Je ne les corrige pas.', si(est('kumo.passerelle.premier', 'echange'), peine)],
        ['kumo.asa', 'Courrier, tout à l’heure, tu parlais comme lui. J’ai noté la phrase. La place à gauche.', si(est('kumo.passerelle.rapport', 'poete'), peine)],
        ['kumo.asa', 'Courrier, rapport exact à la minute. Je te recommanderai. Par écrit, avec l’heure.', si(est('kumo.passerelle.rapport', 'exact'), joie)],
      ],
      to: 'averse',
    },
    averse: {
      do: { set: 'kumo.averse' },
      say: [
        ['kumo.nobu', 'Il pleut ! C’est la fin du monde, Asa !', loin('joie')],
        ['kumo.asa', 'Averse modérée.'],
        ['kumo.nobu', 'Elle va durer combien ?', peur],
        ['kumo.asa', 'Neuf min…', doute],
        ['kumo.asa', 'Toute la nuit.', pres('joie')],
      ],
    },
  } },
})
quests['kumo.passerelle'] = {
  kind: 'side', rank: 'D', title: 'Qui a aimé en premier', hook: 'Asa a un pli, une montre et un fiancé qui sort le soir.',
  if: { done: 'kumo.gauche', not: porter, any: [{ not: { done: 'kumo.diner' } }, { done: 'kumo.cloche' }] }, from: { who: 'kumo.asa', talk: 'kumo.asa.pli' },
  steps: [
    { kind: 'talk', who: 'kumo.nobu', talk: 'kumo.nobu.nuages', goal: 'Porte la correction d’Asa à Nobu, au bout du pont.', do: { give: 'kumo-pli-nobu' } },
    { kind: 'wait', hour: 1, at: lieu('sky', -9.4, 0.4, 'Bout du pont', { r: 5 }), goal: 'Attends que Nobu parte à son rendez-vous avec les nuages.' },
    { kind: 'trial', game: 'filature', at: lieu('sky', -9.4, 0.4, 'Bout du pont', { r: 5 }), goal: 'Suis Nobu dans la foule du soir sans te faire remarquer.', with: { suspect: 'kumo.nobu', twist: 'vent' } },
    {
      kind: 'find', goal: 'Regarde ce qu’il y a sous l’auvent rouge.',
      spots: [
        { at: lieu('center', -112, -5.4, 'Auvent rouge'), name: 'Coussin aux nuages', note: 'Caché derrière le tonneau de droite. Brodé d’un N entouré de nuages. Au mur, la peinture est usée à hauteur d’épaule.' },
        { at: lieu('center', -117, -5.4, 'Auvent rouge'), name: 'Coussin très carré', note: 'Caché derrière le tonneau de gauche. Un A, au point compté. Dessous, un petit carnet : « Pierre anormalement chaude », vingt-six fois.' },
      ],
    },
    { kind: 'talk', who: 'kumo.nobu', talk: 'kumo.nobu.auvent', at: lieu('center', -114, -4, 'Auvent rouge'), goal: 'Nobu fait semblant de regarder une poutre. Va lui parler.' },
    { kind: 'talk', who: 'kumo.asa', talk: 'kumo.asa.rapport', at: lieu('center', -146, 4, 'Bas de l’avenue'), goal: 'Asa fait les cent pas au bas de l’avenue. Elle les compte.' },
    {
      kind: 'walk', who: 'kumo.asa', at: lieu('center', -146, 4, 'Bas de l’avenue'), to: lieu('center', -146, 4, 'Bas de l’avenue', { r: 5 }), goal: 'Laisse à Asa le temps de ranger sa montre.',
      lines: [['kumo.asa', 'Trente-deux mètres. Quarante et un pas. Trente-six en marchant normalement. Je ne sais pas si je marche normalement.', peur]],
    },
    {
      kind: 'walk', who: 'kumo.asa', at: lieu('center', -146, 4, 'Bas de l’avenue'), to: lieu('center', -116, -2, 'Auvent rouge', { r: 4 }), goal: 'Remonte l’avenue avec Asa jusqu’à l’auvent rouge.',
      lines: [
        ['kumo.asa', 'Et s’il dit que je suis l’aube ?', doute],
        ['hero', 'Demandez-lui laquelle.'],
        ['kumo.asa', 'Il est de dos. Il a la chemise de l’averse.', peine],
        ['kumo.asa', 'J’ai oublié de compter.', peur],
      ],
    },
    { kind: 'talk', who: 'kumo.nobu', talk: 'kumo.nobu.averse', at: lieu('center', -114, -4, 'Auvent rouge'), goal: 'Rends les deux lettres.', do: [{ take: 'kumo-pli-asa' }, { take: 'kumo-pli-nobu' }] },
    { kind: 'wait', hour: 0, if: { hour: [1, 2] }, leave: true, at: lieu('center', -108, 0, 'Milieu de l’avenue', { r: 5 }), goal: 'Toute la nuit, a dit Asa. Laisse-leur l’auvent, et attends que l’averse passe.' },
  ],
  reward: [{ xp: 100 }, { money: 35 }, { bond: ['kumo.asa', 2] }, { bond: ['kumo.nobu', 2] }, { give: 'kumo-parapluie-inutile' }],
}
Object.assign(items, {
  'kumo-pli-asa': { name: 'Correction d’Asa', kind: 'key', text: 'Pliée en quatre, au millimètre. « Pour Nobu. Objet : le neuvième jour. »' },
  'kumo-pli-nobu': { name: 'Lettre de Nobu', kind: 'key', text: 'Elle a pris la pluie, ou bien il a pleuré dessus. « À remettre contre un sourire. »' },
  'kumo-parapluie-inutile': { name: 'Parapluie refusé', kind: 'gear', slot: 'dos', stats: { garde: 2, souffle: 1 }, price: 90, text: 'Tu le leur as tendu. Ils ont dit non tous les deux, en même temps.' },
})
