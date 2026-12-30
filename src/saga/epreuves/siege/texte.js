// Everything the siege says or shows, in one plain object: `words`, at the end.
// A quest may replace any part of it (options.texts), see action/roles.js.
//   lines   by moment. A list [who, text] is a scene, said in order. An object
//           { who: [texts] } is a stock of remarks, never repeated before all are used.
//   {capitaine} the captain   {n} a number in words   {reste} what is left
//   {kaede} {takeru} {rino} {hatsu} {boki} {kihachi}  whoever plays that role
// Takeru speaks to nobody in particular: at some point of the story he no
// longer knows the hero, and these lines must stay true.
const units = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze', 'treize', 'quatorze', 'quinze', 'seize', 'dix-sept', 'dix-huit', 'dix-neuf']
const tens = ['', '', 'vingt', 'trente', 'quarante', 'cinquante', 'soixante', 'soixante', 'quatre-vingt', 'quatre-vingt']
export function spelled(n) {
  const x = Math.max(0, Math.round(n))
  if (x < 20) return units[x]
  if (x > 99) return String(x)
  const d = Math.floor(x / 10), long = d === 7 || d === 9, u = x % 10 + (long ? 10 : 0)
  if (!u) return tens[d] + (d === 8 ? 's' : '')
  return tens[d] + ((u === 1 || u === 11) && d < 8 ? ' et ' : '-') + units[u]
}
export const capital = (text) => text.charAt(0).toUpperCase() + text.slice(1)
export function fill(text, values) {
  return text.replace(/([.!?…] |« |)\{(\w+)\}/g, (whole, before, key, index) => {
    const v = values[key]
    if (v === undefined) return whole
    const said = typeof v === 'number' ? spelled(v) : v
    return before + (before || !index ? capital(said) : said)
  })
}

// The people of the siege, for those the book has no page for. The captain is
// normally named by the quest: leave the name empty to keep that one.
export const names = {
  kaede: 'Kaede', takeru: 'Takeru', rino: 'Rinô', hatsu: 'Hatsu', boki: 'Boki, porte-voix', kihachi: 'Kihachi, du fond de la rue', capitaine: '',
  // Neighbours who step in when the captain is one of the defenders above.
  banzo: 'Banzo, le portier', fuki: 'Fuki, la cordonnière', denroku: 'Denroku, l’arpenteur',
  // Voices from the ranks.
  coureur: 'Un coureur', bouclier: 'Un porteur de porte', porteur: 'Un porteur de bélier', sapeur: 'Un sapeur', guetteur: 'En haut de la tour', espion: 'Un tonneau', taupe: 'Sous la terre',
}

export const twistLines = {
  feuilles: ['rino', 'Les feuilles couvrent tout. Un faux pavé ne coûte plus qu’une planche, personne ne verra la différence. Toi non plus.'],
  sable: ['rino', 'Le sable les ralentit. Ils ont prévu : ils viennent plus nombreux.'],
  eboulement: ['kaede', 'La falaise perd ses cailloux, sur eux comme sur nous. Attire-les dessous.'],
  vent: ['rino', 'Le vent pousse les flèches. L’ombre glisse : regarde où elle va, pas où elle est.'],
  brume: ['kaede', 'On n’y voit pas à vingt pas. Je compterai à l’oreille.'],
  pluie: ['hatsu', 'Il pleut. Les mèches brûlent mal, mais mon huile, elle, ne part jamais. Demande à ma nappe.'],
  crue: ['kaede', 'L’eau descend vers la cloche, et tout ce qui flotte descend avec. Un tonneau, ça flotte.'],
  tour: ['rino', 'Je vois deux tours derrière eux. Chacune est bâtie deux fois moins bien.'],
}

export const lines = {
  // 1. Preparation
  'prep.film': [
    ['kaede', '{n}. J’ai compté deux fois. Ils ont la politesse de rester en rang.'],
    ['hatsu', 'Cette cloche annonce ma soupe depuis quarante ans. Personne ne touche à la soupe.'],
    ['boki', '{capitaine} vous donne jusqu’au tambour pour rendre la cloche ! C’est moi qui ajoute : bonsoir !'],
    ['kaede', 'Des pièges, trois alliés, deux minutes. Choisis vite, regrette plus tard.'],
  ],
  'prep.encore': { kaede: ['On recommence. Ils ont eu la gentillesse de reculer.', 'Encore une fois. Eux aussi sont fatigués, j’ai regardé.'] },
  'prend.filet': { rino: ['Le filet. Un bout au mur de gauche, un bout au mur de droite, et pas ton pied entre les deux.'] },
  'prend.huile': { hatsu: ['C’est mon huile de friture. Verse en marchant, et pense à tout ce que je ne ferai pas frire.'] },
  'prend.troncs': { takeru: ['Les troncs, ça suit comme un chien. Un chien de deux cents kilos.'] },
  'prend.trappe': { kaede: ['Fausse chaussée peinte, pâte à riz dessous. Ne marche pas dessus pour vérifier.'] },
  'pose.filet': { rino: ['Tendu. Ils vont lever les yeux juste trop tard.', 'Bon nœud. Moche, mais bon.', 'Un filet de plus. On dirait un port.'] },
  'pose.huile': { hatsu: ['Belle flaque. Ça me fait mal au cœur et ça sent bon.', 'Avec leurs semelles neuves, ils vont voyager.'] },
  'pose.troncs': { takeru: ['Calés. Un coup de pied, et la rue se vide.', 'Personne n’a vu l’effort. Moi, si.'] },
  'pose.trappe': { kaede: ['Je ne la vois plus. Bien. Toi, souviens-toi d’où elle est.', 'Même moi, j’ai failli saluer le pavé.'] },
  'prep.colle': { hatsu: ['Trois jours de levée, cette pâte, et c’est toi qui es dedans.'], kaede: ['Tu as vérifié. Elle marche.', 'Une fois, c’est un essai. Deux fois, c’est une habitude.'] },
  'prep.vide': { kaede: ['Plus une planche. Il nous reste les gens.'] },
  'suit.takeru': { takeru: ['Le plus difficile, c’est où ? C’est là que je vais.'] },
  'suit.rino': { rino: ['Je te suis. Ton lacet gauche, d’abord.'] },
  'suit.hatsu': { hatsu: ['Doucement. J’ai une marmite et deux genoux.'] },
  'poste.takeru.barricade': { takeru: ['Qu’ils poussent. J’ai déjà porté une armoire avec quelqu’un dedans.'] },
  'poste.takeru.hauteur': { takeru: ['D’ici, j’ai des tuiles. Je vise très bien. La tuile, moins.'] },
  'poste.takeru.cloche': { takeru: ['J’en arrête trois. Après je fatigue, mais avec élégance.'] },
  'poste.rino.barricade': { rino: ['Une planche lâche, je recloue. J’ai recousu pire, et ça parlait.'] },
  'poste.rino.hauteur': { rino: ['Je vois leurs arcs et leurs ampoules. Je crierai avant les flèches.'] },
  'poste.rino.cloche': { rino: ['Une cloche fêlée, c’est comme une côte. On bande, et on évite de rire.'] },
  'poste.hatsu.barricade': { hatsu: ['Je leur montre la marmite. Il y en a toujours deux qui n’ont pas mangé.'] },
  'poste.hatsu.hauteur': { hatsu: ['En hauteur, comme à mon balcon. En bas, attention : c’est brûlant et il y a des navets.'] },
  'poste.hatsu.cloche': { hatsu: ['Qu’ils viennent. J’ai élevé six garçons, aucun n’a touché à cette cloche.'] },
  'prep.espion': { kaede: ['Il y avait quatre tonneaux, derrière. J’en compte cinq.'] },
  'prep.sandales': { rino: ['Un tonneau en sandales. Taille quarante-trois. Il avance quand tu regardes ailleurs.'] },
  'prep.pris': { espion: ['Je suis venu pour le tonneau ! Je les collectionne !'] },
  'prep.vole': { boki: ['Notre tonneau vous remercie ! C’était un très beau piège !'] },
  'prep.lent': { kaede: ['Tu réfléchis. Eux, ils marchent.'], hatsu: ['Ça prie, ou ça digère ?'] },
  'prep.minute': { boki: ['{capitaine} rappelle qu’il reste une minute ! Moi, je rappelle qu’il fait froid !'] },
  'prep.vingt': { kaede: ['Vingt secondes. On finit, on ne commence plus.'] },
  'prep.pret': { kaede: ['On est prêts. Je déteste cette phrase.'] },
  'prep.seul': { takeru: ['Je reste là, alors ? Très bien. Je garde le milieu.'], rino: ['Personne ne m’a dit où aller. Je note.'], hatsu: ['Et moi ? Bon. Je touille.'] },
  'prep.fin': [
    ['boki', '{capitaine} dit : allumez ! Les torches ! Pas la tente !'],
    ['kaede', '{n} torches. Je préférais les compter dans le noir.'],
  ],

  // 2. The runners
  'cours.film': [
    ['rino', 'Semelles neuves, pas d’armes, des mollets de courrier. Ceux-là ne viennent pas se battre.'],
    ['boki', 'Les coureurs ! À vos marques ! {capitaine} n’a pas dit « à vos marques », c’est moi !'],
    ['kaede', 'Ils veulent la cloche. Ils ne te regarderont même pas. Rentre-leur dedans.'],
  ],
  'cours.encore': { kaede: ['Même rue, mêmes coureurs. Coupe-leur la route plus haut.', 'Ils partent moins nombreux. Deux ont prétexté un mariage.'] },
  'cours.touche': {
    kaede: ['Par terre. {reste} debout.', 'Encore un. {reste}.', 'Bien. {reste}, et ça baisse.'],
    rino: ['Il courait bien. Il rampe bien aussi.', 'Son lacet était défait depuis le départ.'],
    takeru: ['À l’épaule ! C’est ce que j’aurais fait, en plus beau.'],
    coureur: ['On m’avait dit une course amicale !', 'Pardon, je m’en vais ! C’est par où, la sortie ?', 'Ma sandale ! Gardez-la !', 'C’est mon premier siège !', 'J’avais dit que j’étais plutôt endurance !', 'D’accord ! D’accord ! Je rentre !'],
  },
  'cours.cloche': {
    hatsu: ['Qui a sonné ? La soupe n’est pas prête !', 'Encore un faux dîner ! Les voisins sortent leurs bols !'],
    kaede: ['Un de passé. La cloche en supporte encore {reste}.', 'Je l’ai entendu. Je l’ai compté, aussi.'],
    coureur: ['Je l’ai touchée ! Maman, je l’ai touchée !'],
  },
  'cours.cote': { rino: ['Par la rue de côté ! Ils ne passent plus par la barricade !'] },
  'cours.perche': { rino: ['Ils longent les murs, tout au bord ! Ils vont deux fois plus vite !'] },
  'cours.volee': { kaede: ['Ombre par terre, flèche en l’air. Sors de l’ombre.'] },
  'cours.voisin': { kihachi: ['Pardon, pardon ! J’habite au fond ! C’est pour les poireaux !'] },
  'cours.voisin.passe': { kihachi: ['Merci ! Beau siège ! Bonne soirée !'] },
  'cours.voisin.touche': { kihachi: ['Mes poireaux ! Je paie mes taxes, moi ! Tout le quartier va le savoir !'] },
  'cours.voisin.compte': { kaede: ['Celui-là n’était pas dans le compte. Et il a des poireaux.'] },
  'cours.echelle': { boki: ['L’échelle ! Laissez passer l’échelle ! Elle prend toute la rue !'], kaede: ['Une échelle en travers. Saute, puis cueille-les par derrière.'] },
  'cours.saute': { takeru: ['Par-dessus ! Moi, j’aurais ajouté une vrille.'], kaede: ['Joli. Maintenant, les porteurs.'] },
  'cours.barreaux': { hatsu: ['En plein dans les barreaux. Ça va laisser une grille.'], rino: ['Une échelle, ça se saute. Ça se lit pas avec le front.'] },
  'cours.dernier': { boki: ['Les derniers ! Tous ensemble ! Enfin, ceux qui restent !'] },
  'cours.fin': [['kaede', '{reste} coureurs. Sonneries : {n}. Respire.']],
  'cours.parfait': [['kaede', '{reste} coureurs, pas un coup de cloche. Il va falloir que je te félicite. Voilà, c’est fait.']],

  // The hero brushes against the bell. It is made for that, but still.
  'cloche.frole': { hatsu: ['Pas toi aussi ! J’ai déjà la main sur la louche, moi !', 'Tu l’as fait exprès. Moi aussi, à ton âge.'], kaede: ['Celle-là, je ne la compte pas.'] },

  // What traps and allies say, whatever the wave
  'piege.filet': { hatsu: ['Le filet est plein ! Il va falloir les écailler.', 'Ça gigote. Belle pêche.'] },
  'piege.huile': { coureur: ['Ça gliiisse !', 'Qui a fait des beignets ici ?'], hatsu: ['Mon huile. Premier choix.'] },
  'piege.troncs': { takeru: ['Attention devant ! Enfin non, pas attention !'], rino: ['Ils ont sauté le premier. Il y en avait six.'] },
  'piege.trappe': { kaede: ['Le pavé était faux. Leur surprise, non.'], coureur: ['C’est du riz ! On est dans du riz !'] },
  'allie.tuile': { takeru: ['Dans le mille ! Je visais celui d’à côté.', 'Et une tuile. Offerte par le toit.'] },
  'allie.garde': { takeru: ['Un ! Il en reste deux pour moi.', 'Deux. Je chauffe à peine.', 'Trois ! Voilà. Maintenant, je m’assois.'] },
  'allie.recloue': { rino: ['Une planche de plus. Ne vous appuyez pas dessus.', 'Recloué. J’ai dû prendre une étagère.'] },
  'allie.bande': { rino: ['Je lui ai fait un bandage. La cloche va mieux, elle a demandé de l’eau.'] },
  'allie.soupe': { hatsu: ['Attention, soupe !', 'Et un bol pour l’escalier !', 'Je vise les moustaches.'] },
  'allie.gronde': { hatsu: ['Tu poses ça tout de suite. Et tu t’essuies les pieds.', 'Ta mère sait que tu es là ?'] },
  'allie.deserte': { hatsu: ['Asseyez-vous, vous deux. On ne prend pas une cloche le ventre vide.'], coureur: ['Il y a du rab ? Alors moi, je m’arrête là.'] },
  'coup.fleche': { rino: ['Une flèche dans la manche. Reste mobile, je recoudrai.', 'Regarde le sol ! Quand on regarde le ciel, c’est trop tard.'], kaede: ['Les ombres. Lis les ombres.'] },
  'coup.caillou': { kaede: ['La falaise ne vise personne. Elle est juste très régulière.'] },
  'caillou.eux': { boki: ['Qui a jeté ce caillou ? Personne ? La montagne ? Ah.'] },
  'souffle.bas': { rino: ['Tu tiens à deux fils. Recule un peu, je les vois d’ici.'] },

  // 3. The doors and the ram
  'porte.film': [
    ['rino', 'Ce ne sont pas des boucliers. Ce sont des portes. Il y a encore les numéros.'],
    ['boki', 'Les porteurs de portes ! En rang ! Toi, au bout, la tienne est à l’envers !'],
    ['kaede', 'De face, tu vas toquer. Saute, contourne, passe derrière.'],
  ],
  'porte.encore': { kaede: ['Mêmes portes. Aucune n’a de serrure dans le dos.', 'Ils se tournent moins vite. C’est lourd, une porte.'] },
  'porte.toque': { bouclier: ['C’est occupé !', 'Il n’y a personne !', 'On n’achète rien !', 'Revenez demain !', 'C’est pour quoi ?', 'Essuyez vos pieds !'] },
  'porte.conseil': { kaede: ['Arrête de toquer. Passe derrière.'] },
  'porte.dos': {
    bouclier: ['Il y a un courant d’air !', 'Par derrière ! Ça ne se fait pas !', 'Je rends la porte ! Je rends la porte !', 'Je n’étais même pas propriétaire !'],
    kaede: ['Une porte de moins. {reste}.', 'Voilà comment on entre chez les gens.'],
    takeru: ['Toc, toc. Non, j’aurais trouvé mieux.'],
  },
  'belier.film': [
    ['boki', 'Et maintenant, le bélier ! Faites place au bélier !'],
    ['takeru', 'C’est une oie.'],
    ['boki', 'Le sculpteur n’avait jamais vu de bélier ! On lui a dit : c’est têtu, et ça fonce !'],
  ],
  'belier.conseil': { kaede: ['Huit porteurs, les mains prises. Fais-les lâcher par le côté.'] },
  'belier.tourne': { takeru: ['Elle tourne ! Saute, elle balaie toute la rue !'], boki: ['Manœuvre du compas ! Baissez-vous ! Ou sautez ! Je ne sais plus !'] },
  'belier.coup': {
    kaede: ['La barricade tient encore {reste} coups.', '{reste} coups. Pas un de plus.'],
    hatsu: ['Mon buffet ! C’était un cadeau de mariage !'],
    boki: ['Encore une fois, l’oie ! Avec le bec !'],
    takeru: ['Même pas senti. Presque pas.'],
  },
  'porte.pousse': { kaede: ['Ils poussent sur la barricade. Va les voir de dos.'], hatsu: ['On ne pousse pas ! Il y a de la vaisselle !'] },
  'belier.lache': { porteur: ['Je lâche ! J’avais dit que je lâcherais !', 'Mon dos ! Merci !', 'Elle me regardait depuis ce matin !', 'Reprenez-la, cette bête !'] },
  'orage.annonce': { rino: ['Tout le ciel ! Il n’y a pas d’ombre à éviter, il n’y a que de l’ombre !'] },
  'orage.encore': { rino: ['Encore le ciel ! Ces portes sont pleines, il en reste deux d’entières !'] },
  'orage.abri': { kaede: ['Leurs portes sont par terre. Mets-toi dessous.'] },
  'orage.seul': { kaede: ['Pas de porte à portée ? Alors contre la barricade, vite.'] },
  'orage.sauf': { kaede: ['Merci pour la porte.', 'Elle était blindée. C’est un beau quartier.'], boki: ['{capitaine} voudrait récupérer ses portes !'] },
  'oie.tombe': { kaede: ['L’oie est par terre. Va côté cloche et pousse-la vers eux.'] },
  'oie.sens': { kaede: ['Pas par là ! Fais le tour, et pousse vers eux.'] },
  'oie.roule': [
    ['boki', 'L’oie revient ! Elle revient vite !'],
    ['takeru', 'Toutes les quilles. Toutes.'],
  ],
  'porte.fin': [['kaede', 'Plus de portes, plus d’oie. Il doit faire très froid chez eux.']],

  // 4. The truce, the powder, the tower
  'treve.film': [
    ['boki', 'Trêve ! {capitaine} demande une trêve ! Est-ce que vous auriez du sel ?'],
    ['hatsu', 'J’ai soulevé le couvercle. Voilà toute ma diplomatie.'],
    ['kaede', 'Une marmite, deux camps. Personne ne frappe avant la dernière cuillère.'],
  ],
  'treve.encore': { hatsu: ['Je réchauffe. Personne ne se souvient de rien, on se rassoit.', 'Encore ? Bon. J’ai rallongé avec de l’eau.'] },
  'treve.choix': { hatsu: ['Je la pose où, cette marmite ? De leur côté, ou du nôtre ?'] },
  'treve.presse': { hatsu: ['Décide-toi. Je la tiens à bout de bras, moi.'] },
  'treve.eux': [
    ['boki', 'De notre côté ? Vraiment ? Il y en a deux qui pleurent.'],
    ['kaede', 'Quatre au moins ne se relèveront pas avant demain. C’était généreux. Ou très malin.'],
  ],
  'treve.nous': [
    ['takeru', 'Enfin ! Je défends cette soupe depuis ce matin, j’ai droit au fond.'],
    ['boki', 'On regarde. Ça sent très bon. On regarde.'],
  ],
  'treve.milieu': [['hatsu', 'Personne ne choisit ? Au milieu, alors. Et tout le monde se lève pour se servir.']],
  'treve.sel': { boki: ['Et le sel ? C’est pour quelqu’un qui n’ose pas demander. C’est moi.'] },
  'treve.sel.pris': { hatsu: ['Mon sel. Il me faut la boîte, après. Et j’ai compté les grains.'] },
  'treve.sel.donne': { boki: ['Merci. Je m’en souviendrai au pire moment, je me connais.'] },
  'treve.compte': [
    ['boki', '{n}, tous assis, tous servis !'],
    ['kaede', '{reste}.'],
    ['boki', '{n}. Je les ai assis moi-même.'],
    ['kaede', '{reste} à table. Un dessous.'],
  ],
  'treve.taupe': { kaede: ['La terre bouge. Marche-lui dessus avant la cloche.'] },
  'treve.taupe.prise': { taupe: ['J’avais presque fini ma soupe !'] },
  'treve.taupe.passe': { taupe: ['Bonsoir. C’est bien ici, la cloche ?'], boki: ['Je ne connais pas cette personne. Si. Un peu. Pardon.'] },
  'treve.rompue': { hatsu: ['On ne frappe pas quelqu’un qui tient une cuillère.'] },
  'poudre.debut': [
    ['boki', 'Fin de la trêve ! Merci pour la soupe ! Envoyez la poudre !'],
    ['kaede', 'Mèche courte. Place-toi côté cloche, et rends-leur le tonneau.'],
  ],
  'poudre.encore': { kaede: ['La mèche est la même. Toi, va plus vite.', 'Souviens-toi : côté cloche, et tu pousses vers eux.'] },
  'poudre.pose': { sapeur: ['C’est posé ! C’est allumé ! C’est plus à moi !', 'Attention, fragile !', 'Livraison !'] },
  'poudre.renvoi': { sapeur: ['Il revient ! Pourquoi il revient ?', 'C’est le mien ! Je reconnais la mèche !', 'Refusé ? Comment ça, refusé ?'], takeru: ['Retour à l’envoyeur ! J’allais la faire.'] },
  'poudre.sens': { kaede: ['L’autre sens. L’autre !', 'La cloche est derrière toi. Garde-la derrière toi.'], hatsu: ['Pas vers la soupe !'] },
  'poudre.suie': { rino: ['Tout noirs, tout assis. Rien de cassé, je vérifie d’ici.'], sapeur: ['Je n’entends plus rien, mais je vais très bien !', 'Mes sourcils. Quelqu’un a vu mes sourcils ?'] },
  'poudre.mur': { hatsu: ['D’abord mon buffet, maintenant le mur !'], kaede: ['La barricade fume. Elle en encaisse encore {reste}.'] },
  'poudre.sapeur': { sapeur: ['Elle est allumée ! Elle est allumée et je l’ai lâchée !'], kaede: ['Il l’a laissé tomber. C’est à toi, maintenant.'] },
  'tour.film': [
    ['boki', 'Et voici ce que nous avons fait de vos arbres !'],
    ['takeru', 'Ils ont construit un immeuble.'],
    ['rino', 'Huit mètres, quatre roues. Aucune n’est ronde.'],
    ['kaede', 'Il me faut {reste} tonneaux dans les roues.'],
  ],
  'tour.touche': { kaede: ['Une roue. Encore {reste}.'], guetteur: ['On penche ! Qui a penché ?', 'Je n’ai pas dit que j’avais le vertige. Je le dis.', 'Elle bouge ! Personne ne respire !'] },
  'tour.pres': { rino: ['La tour arrive ! Je vois leurs orteils !'], kaede: ['Elle ne doit pas toucher la barricade.'] },
  'tour.volee': { rino: ['Ils tirent d’en haut ! Regarde le sol !'] },
  'tour.chute': [
    ['kaede', 'Elle tient.'],
    ['guetteur', 'Personne ne bouge. Personne.'],
    ['rino', 'Oh. Un moineau.'],
  ],
  'tour.fin': [['kaede', 'Merci au moineau. Lui non plus n’était pas dans le compte.']],
  'tour.deux': { boki: ['Nous en avons une autre ! Le charpentier faisait un prix pour deux !'] },

  // 5. The captain
  'chef.film': [
    ['boki', '{capitaine} vient en personne. Il ne reste que moi derrière, et moi je tiens les manteaux.'],
    ['capitaine', 'La cloche.'],
    ['boki', '{capitaine} vous salue, admire votre rue et demande la cloche. J’arrange un peu.'],
    ['kaede', 'Ça charge droit. Mets un meuble entre vous deux, et fais-toi désirer.'],
  ],
  'chef.encore': { kaede: ['Regarde la ligne au sol. Quand elle blanchit, tu n’y es plus.', 'Même capitaine, mêmes genoux. Tu connais le chemin.'], boki: ['{capitaine} veut bien recommencer. Je crois que ça lui plaît.'] },
  'charge.meuble': {
    capitaine: ['Ce meuble n’était pas là.', 'Encore un buffet.', 'Qui range cette rue ?'],
    hatsu: ['Mon étagère à bocaux !', 'Ça, c’était à la voisine. Continue.'],
    kaede: ['Maintenant. Frappe !'],
  },
  'charge.pile': { hatsu: ['En plein sur la commode. Il y avait pourtant toute la rue.'], boki: ['{capitaine} descend toujours sur les meubles ! C’est une signature !'] },
  'charge.rate': { capitaine: ['Je freine très bien, merci.', 'C’était un essai.'], takeru: ['De justesse. Comme moi, en moins beau.'], boki: ['{capitaine} voulait voir le fond de la rue !'] },
  'charge.touche': { rino: ['Ne reste pas sur la ligne !', 'Assieds-toi une seconde. Non, pas là. Debout, debout !'], kaede: ['La ligne rouge se trace, puis elle blanchit. Bouge avant.'], hatsu: ['Aïe. Je l’ai senti d’ici.'] },
  'charge.feinte': { kaede: ['Ça vise deux fois. Attends la deuxième ligne blanche.'], takeru: ['Une feinte ! C’est mon idée, ça. On me l’a volée.'] },
  'charge.mur': { hatsu: ['Pas la barricade ! Sors de là, c’est toi qu’on vise, pas mon buffet !'], boki: ['{capitaine} vous attend dehors ! En attendant, la barricade !'] },
  'charge.vide': { takeru: ['Un autre meuble ! Et celui-là, c’est moi qui l’ai porté !'], hatsu: ['Prenez la commode ! Je n’ai jamais aimé la commode !'] },
  'chef.frappe': { capitaine: ['Bien visé.', 'Ce n’est rien. C’est mon genou.', 'Je note.'], boki: ['{capitaine} apprécie l’échange ! De moins en moins !'], takeru: ['Celui-là, je le revendique un peu.'] },
  'chef.manque': { boki: ['{capitaine} vous attendait ! Moi aussi, d’ailleurs !'], kaede: ['Tu avais trois secondes. Prends-les, la prochaine fois.'] },
  'anneau.film': [
    ['capitaine', 'Plus de meubles.'],
    ['boki', '{capitaine} a compris le truc des meubles. C’est moi qui l’ai dit. Pardon.'],
    ['kaede', 'La hampe fait trembler la rue. Saute l’anneau, attends qu’elle se coince.'],
  ],
  'anneau.saute': { takeru: ['Hop.', 'Et hop. C’est toute la technique.'], hatsu: ['Lève les pieds, ils balaient !'] },
  'anneau.touche': { hatsu: ['Les pieds ! Les pieds !'], rino: ['Tes chevilles. Saute quand il est à deux pas, pas quand il est dessous.'] },
  'anneau.coince': { rino: ['La hampe est coincée ! Vas-y !'], capitaine: ['Elle n’est pas coincée. Elle se repose.', 'Ce pavé m’appartient.'] },
  'anneau.rythme': { boki: ['Attention, {capitaine} a changé de rythme ! Je n’avais pas le droit de le dire !'] },
  'oie.film': [
    ['boki', '{capitaine} a fait réparer l’oie. Elle a des roues, maintenant.'],
    ['capitaine', 'Tout droit.'],
    ['boki', 'Mais les freins ne sont pas… D’accord. Tout droit !'],
    ['kaede', 'Tout ce qui nous reste, dans l’ordre, devant l’oie. Cours.'],
  ],
  'oie.meubles': { hatsu: ['Allez, les voisins ! Par les fenêtres ! Pas le lit, je dors dedans !'] },
  'oie.poireaux': { kihachi: ['Vous m’avez laissé passer, je n’oublie pas ! Tenez : une charrette de poireaux !'] },
  'oie.sanspoireaux': { kihachi: ['Débrouillez-vous ! J’ai recompté mes poireaux, il en manque un !'] },
  'oie.arme': { kaede: ['Prêt. Suivant.', 'Bien. Plus bas.', 'Encore un. Ne te retourne pas.'], rino: ['C’est tendu ! File !'], takeru: ['Je tiens celui-là ! Plus loin, le prochain !'] },
  'oie.rate': { kaede: ['Raté celui-là. Le suivant.'], boki: ['On accélère ! Pourquoi est-ce qu’on accélère ?'] },
  'oie.roue': { boki: ['Il y a un poireau dans la roue !'] },
  'oie.freine': { boki: ['On ralentit ? Pourquoi est-ce qu’on ralentit ?', 'Qui laisse traîner ça dans une rue ?', 'Je voudrais descendre !'], capitaine: ['Plus vite.', 'Tout droit, j’ai dit.'] },
  'oie.sel': { boki: ['Je freine avec le pied ! C’est pour le sel !'] },
  'oie.corde': [
    ['capitaine', 'La cloche est à moi.'],
    ['kaede', 'C’est vrai, ça. Donne-la-lui. La corde !'],
  ],
  'oie.corde.presse': { kaede: ['La corde, près du poteau. Maintenant.'] },
  'fin.film': [
    ['boki', '{capitaine} dit…'],
    ['boki', '{capitaine} ne dit rien.'],
    ['capitaine', 'C’est plus petit que je ne pensais.'],
    ['hatsu', 'Poussez-vous, c’est l’heure de la soupe.'],
    ['boki', '{capitaine} accepte la soupe. Moi, je démissionne. C’est moi qui ajoute : enfin.'],
    ['kaede', 'Soixante sont venus, soixante repartent, et un voisin avec ses poireaux. Le compte est bon.'],
  ],
}

export const goals = {
  prep: ['Avant le tambour', 'Pose tes pièges et place tes alliés avant l’assaut.'],
  cours: ['Ceux qui courent', 'Arrête les coureurs avant qu’ils ne sonnent la cloche.'],
  porte: ['Ceux qui poussent', 'Passe derrière les portes, et fais tomber le bélier.'],
  tour: ['Ceux qui portent', 'Renvoie les tonneaux de poudre et renverse la tour.'],
  chef: ['La cloche est à moi', 'Ne cède pas la cloche, même quand on te la demande poliment.'],
}

export const failures = {
  traps: ['Le tambour a roulé. Pour les arrêter, tu avais prévu de froncer les sourcils.', 'Un seul piège pour soixante personnes. Ils ont fait la queue, puis ils sont passés.'],
  allies: ['Tout le monde attendait ta consigne. Eux, non.', 'Le tambour a roulé. Tes alliés jouaient aux dés près de la cloche.'],
  cours: ['La cloche a tellement sonné que tout le quartier est à table.', 'Les coureurs se disputent la cloche. Ils ont fait une liste d’attente.'],
  coursSouffle: ['Tu t’es fait piétiner par des gens qui ne te regardaient même pas.', 'Entre les flèches et l’échelle, tu as choisi les deux.'],
  porte: ['La barricade a cédé. L’oie est entrée la première, très digne.', 'La barricade est par terre. {hatsu} cherche ses bols, l’oie l’aide.'],
  porteSouffle: ['Tu as frappé à toutes les portes. La dernière t’a répondu.', 'Le numéro douze t’a claqué au nez. C’est une bonne adresse, pourtant.'],
  poudre: ['La barricade est partie en fumée. On a vu le buffet passer au-dessus des toits.', 'Tout a sauté. La barricade, le mur, et la soupe, qui était la seule innocente.'],
  tour: ['La tour a baissé sa passerelle. Ils se sont même essuyé les pieds avant d’entrer.', 'La tour est arrivée. Du dernier étage, ils ont très bien vu ton erreur.'],
  poudreSouffle: ['Tu sens la poudre et tu fumes un peu. On reprend à la soupe.', 'Tu as serré le tonneau dans tes bras. Il n’était pas prêt.'],
  mur: ['La barricade a cédé pendant que tu réfléchissais derrière. {capitaine} a dit bonsoir en passant.'],
  chef: ['Tu as arrêté la charge avec le ventre. Ça marche une fois.', 'La ligne était rouge, puis blanche, puis toi.'],
  anneau: ['L’anneau t’a fauché les chevilles. Celui d’après, le reste.', 'Tu sautais très bien. À côté du rythme, mais très bien.'],
  oie: ['L’oie a traversé la rue, la barricade, puis la cloche. Elle ne s’est pas retournée.', 'On n’arrête pas une oie avec de bonnes intentions.'],
  corde: ['La corde est restée intacte. {capitaine} aussi. La cloche, non.', 'Tout le monde criait « la corde ». Tu cherchais le bord.'],
}

// Another way to rename a phase: [{ id: 'prep', name, goal }]. Wins over `goals`.
export const phases = []

const s = (n) => (n > 1 ? 's' : '')
// Compass, gauges and buttons. Numbers arrive as numbers: these are functions.
export const hud = {
  goods: { filet: 'le filet', huile: 'l’huile', troncs: 'les troncs', trappe: 'le faux pavé' },
  posts: { barricade: 'la barricade', hauteur: 'le poste en hauteur', cloche: 'la cloche' },
  // 1. Preparation
  price: (thing, planks) => `${capital(thing)} (${planks} planche${s(planks)})`,
  spot: (thing) => 'Un endroit pour ' + thing,
  otherWall: 'L’autre mur',
  pour: 'Verse en marchant',
  lead: (who, post) => `${who} : ${post}`,
  oneTooMany: 'Un tonneau de trop',
  ready: 'La cloche : on est prêts',
  prep: (clock, planks, idle) => `${clock} avant le tambour · ${planks} planche${s(planks)} · ${idle ? `${idle} allié${s(idle)} à placer` : 'alliés en place'}`,
  // 2. The runners
  runner: 'Coureur',
  atBell: 'À la cloche !',
  barricade: 'La barricade',
  cours: (left, rings, breath) => `${left} coureur${s(left)} · la cloche tient encore ${rings} coup${s(rings)} · souffle ${breath}`,
  coursOver: 'La rue est à nous, pour l’instant',
  // 3. The doors and the ram
  behindDoor: 'Derrière la porte',
  ramSide: 'Le bélier, par le côté',
  ramPush: 'Pousse l’oie vers eux',
  porte: (doors, wall, whole, breath) => `${doors} porte${s(doors)} debout · barricade ${wall}/${whole} · souffle ${breath}`,
  porteOver: 'Plus personne ne pousse',
  // 4. The truce, the powder, the tower
  theirSide: 'De leur côté',
  ourSide: 'De notre côté',
  potChoice: 'La marmite : de leur côté, ou du nôtre ?',
  salt: 'Le sel',
  saltTo: '{boki}',
  saltTruce: 'Trêve. {boki} cherche du sel',
  truce: 'Trêve. Personne ne frappe',
  mole: 'La terre bouge',
  moleTruce: 'Marche sur la bosse avant qu’elle n’arrive à la cloche',
  kick: 'Pousse vers eux',
  goRound: 'Passe côté cloche',
  sapper: 'Un sapeur',
  tour: (kegs, wall, breath) => (kegs ? `La tour : encore ${kegs} tonneau${kegs > 1 ? 'x' : ''} · ` : '') + `barricade ${wall} · souffle ${breath}`,
  tourOver: 'La tour fait la sieste',
  // 5. The captain
  strike: 'Frappe !',
  shelter: 'Derrière un meuble',
  now: 'Maintenant, frappe',
  dodge: 'Un meuble entre vous deux, et bouge',
  lure: 'Attire la charge dans un meuble',
  jump: 'Saute les anneaux, attends que la hampe se coince',
  chef: (advice, breath) => `${advice} · souffle ${breath}`,
  arm: 'Prépare',
  bell: 'La cloche',
  ride: (now, wanted, breath) => `Élan de l’oie ${now} % · il faut descendre à ${wanted} % · souffle ${breath}`,
  rope: 'La corde',
  cut: 'Coupe la corde de la cloche',
}

export const words = { names, lines, twistLines, goals, phases, failures, hud }

// Name and goal of a phase, in these words.
export function heading(own, id) {
  const [name, goal] = own.goals[id], more = own.phases.find((p) => p.id === id)
  return { name: more?.name ?? name, goal: more?.goal ?? goal }
}

// Every sentence, for the tests and for a last proofreading aloud.
export function everything(own = words) {
  const out = []
  const add = (id, who, text) => out.push({ id, who, text })
  for (const [id, block] of Object.entries(own.lines)) {
    if (Array.isArray(block)) block.forEach(([who, text]) => add(id, who, text))
    else for (const [who, list] of Object.entries(block)) list.forEach((text) => add(id, who, text))
  }
  for (const [id, [who, text]] of Object.entries(own.twistLines)) add('variante.' + id, who, text)
  for (const [id, list] of Object.entries(own.failures)) list.forEach((text) => add('échec.' + id, null, text))
  return out
}
