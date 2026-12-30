// Everything that is said or shown during the storm. {X} is who or what must be
// saved: never a subject, never after « de » or « à », so that « Nao »,
// « les gens des halles » and « le registre » all fit.
//
// Another town replaces any of it with options.texts, same shape: see `words`
// at the end. Nothing in here is read directly by the phases.

// Role → name, for whoever has no page in the book. `rino` counts when the one
// who counts is the one to be saved. `porteparole` speaks for a group.
const names = {
  kaede: 'Kaede', rino: 'Rinô', gohachi: 'Gohachi', hamano: 'Hamano', tomeko: 'Tomeko', kanroku: 'Kanroku', sokabe: 'Sokabe', ministre: 'Ministre', cancan: 'Cancan', kyuta: 'Kyûta', ryosaku: 'Ryôsaku',
  porteparole: 'La porte-parole', X: 'la personne qui manque',
}

// — Who is lost —
const plural = /^((les|des|nos|mes|leurs|ces|deux|trois|quatre|cinq|six|dix|quelques)\s|(l[’']|la |une )(équipe|famille|troupe|classe|équipage))/i
const things = /^(l[ea]s?|l[’']|une?|des|ces?|cette|notre|nos)?\s*(petite?s?|grande?s?|vie(?:ux|ille)s?|derni[eè]re?s?)?\s*(registre|archive|papier|document|photo|livre|carnet|lettre|courrier|sac|coffre|caisse|cloche|clochette|statue|lanterne|tambour|cl[eé]|clef|plan|carte|sceau|rouleau|malle|charrette|graine|semence|m[eé]daille|bol|barque|chat|chaton|chatte|chien|chiot|ch[eè]vre|[aâ]ne|oie|poule|canard|cochon|cheval|jument|tortue|vache|mouton)s?(?![a-zà-ÿ])/i
export function who(lost, book, called = names) {
  // The name falls in the middle of a sentence: « Il manque le registre. »
  const raw = (String(lost ?? '').trim() || called.X).replace(/^(Le |La |Les |L[’']|Une? |Des |Nos |Mes )/, (a) => a.toLowerCase())
  const known = book?.people?.[raw]
  if (known) return { id: raw, name: known.name.split(',')[0], mode: 'solo', voice: raw, actor: raw }
  const mode = things.test(raw) ? 'chose' : plural.test(raw) ? 'groupe' : 'solo'
  const title = raw[0].toUpperCase() + raw.slice(1)
  // voice: the role that speaks for it, or the name on the subtitle.
  return { id: null, name: raw, mode, voice: mode === 'chose' ? 'ryosaku' : mode === 'groupe' ? called.porteparole : title, actor: null }
}
export const fill = (text, X) => text.replaceAll('{X}', X)
// « Le registre » at the start of a sentence.
const big = (s) => s[0].toUpperCase() + s.slice(1)

const phases = [
  { id: 'amarres', name: 'Les amarres', goal: 'Resserre les cordes avant que la rue s’envole.' },
  { id: 'radeau', name: 'La Sérieuse', goal: 'Penche-toi pour diriger le radeau et ramasse tout le monde.' },
  { id: 'voix', name: 'La voix qui râle', goal: 'Trouve la bonne voix dans le noir, puis ramène-la.' },
]

const twist = {
  feuilles: ['gohachi', 'Les feuilles s’envolent avant le vent : elles préviennent. Par terre, elles glissent : arrête-toi plus tôt !'],
  sable: ['kaede', 'Ce vent porte du sable. Debout au milieu, personne ne tient. Un mur ou un poteau, rien d’autre.'],
  eboulement: ['kaede', 'La chaussée se fend. Si le sol rougit sous tes pieds, ne discute pas avec lui.'],
  vent: ['gohachi', 'Ce vent-là oublie toujours quelque chose : il passe, puis il revient ! Ne lâche rien au premier coup.'],
  brume: ['kaede', 'On n’y voit pas à dix pas. Pour entendre quelqu’un, il faudra t’arrêter. Vraiment t’arrêter.'],
  pluie: ['gohachi', 'Cordes mouillées ! Les nœuds glissent même quand il ne se passe rien. Je connais ça.'],
  crue: ['kaede', 'L’eau monte plus vite que prévu. Tout ira plus vite. Toi aussi.'],
  tour: ['gohachi', 'Le vent tourne ! Le bon mur de tout à l’heure, c’est le mauvais mur de maintenant !'],
}

// ——— 1. Les amarres ———
const amarres = {
  film: [
    ['kaede', 'Le quartier est au sec. J’ai compté deux fois. Il manque {X}.'],
    ['gohachi', 'Gohachi, passeur de père en fils ! Malade en bateau, de père en fils aussi.'],
    ['kaede', 'On ne cherche personne tant que la rue s’envole. Les amarres d’abord.'],
  ],
  mode: 'Mets-toi devant le poteau et ne bouge plus : la corde se serre. Moi, je fournis les conseils.',
  names: { radeau: 'La Sérieuse', etal: 'L’étal de Hamano', baignoire: 'La baignoire des bains', cloche: 'La cloche du quartier', armoire: 'L’armoire de Tomeko' },
  warn: [
    'Rafale ! Ne bouge plus, ou colle-toi à un mur !',
    'Ça siffle ! Quand ça siffle, on fait la statue !',
    'Elle arrive ! Tiens-toi à quelque chose de plus lourd que moi !',
    'Le vent prend son élan ! Nous, on prend racine !',
    'Mes sourcils se lèvent ! Ça veut dire rafale !',
    'Encore une ! Le dernier qui l’a saluée, on l’a salué aussi !',
    'Plus un geste ! Le vent n’attrape que ceux qui courent !',
  ],
  warnSand: ['Rafale de sable ! Un mur ou un poteau, vite !', 'Encore du sable ! Le dos au mur, la bouche fermée !', 'Ça repart ! Un poteau ! Même moche, un poteau !'],
  tumble: [
    ['gohachi', 'Joli vol. L’atterrissage manque de travail.'],
    ['gohachi', 'Je t’avais dit la statue. Pas le cerf-volant !'],
    ['gohachi', 'Te revoilà ! Tu as croisé mon chapeau, là-bas ?'],
    ['kaede', 'On ne court pas pendant une rafale. On… Enfin, tu as vu.'],
    ['kaede', 'Debout. Je te compte déjà dans la colonne des gens debout.'],
    ['gohachi', 'Le vent avait la priorité ! Il l’a toujours !'],
  ],
  braced: [
    ['gohachi', 'Voilà ! Un vrai piquet ! Je le dis avec tendresse.'],
    ['gohachi', 'Pas bougé d’un poil. Mon beau-frère aurait fini au marché.'],
    ['kaede', 'Bien. Le vent cherche quelqu’un d’autre.'],
    ['gohachi', 'Le dos au mur, il n’y a que ça. C’est comme ça que je me suis marié.'],
  ],
  knot: [
    ['gohachi', 'Ça, c’est un nœud ! Personne ne le défera jamais. J’espère qu’on n’aura pas à le défaire.'],
    ['gohachi', 'Serré ! La corde a couiné, c’est bon signe.'],
    ['gohachi', 'Deux tours et une boucle. Comme mes lacets, mais en utile.'],
    ['gohachi', 'Parfait. Au suivant ! Il y en a toujours un qui boude.'],
    ['kaede', 'Une de moins. Enfin, une de plus. Continue.'],
  ],
  double: [
    ['gohachi', 'Un double nœud ! Tu te méfies, j’aime ça.'],
    ['gohachi', 'Celui-là tiendra plus longtemps que la maison.'],
    ['kaede', 'Un double. Tu me rappelles moi, en plus rapide.'],
  ],
  alarm: {
    radeau: 'La Sérieuse ! Retiens la Sérieuse, on en aura besoin !',
    etal: 'L’étal bat des ailes ! Il n’a pas le droit, c’est un étal !',
    baignoire: 'La baignoire s’en va ! Rattrape-la, il y a peut-être quelqu’un dedans !',
    cloche: 'La cloche sonne toute seule ! Ce n’est pas l’heure, c’est la corde !',
    armoire: 'L’armoire de Tomeko tire sur sa laisse !',
  },
  gone: {
    etal: 'Adieu, l’étal. Il a toujours voulu voyager.',
    baignoire: 'La baignoire a pris la mer. Elle est faite pour ça, remarque.',
    cloche: 'La cloche s’en va en sonnant. C’est élégant.',
    armoire: 'L’armoire est partie. Tomeko va nous la faire payer planche par planche.',
  },
  hamano: {
    come: ['Bonsoir ! Je vous emprunte cette corde cinq minutes. Ne vous dérangez pas.', 'Encore moi. Rassurez-vous, je ne prends que le bout.'],
    alert: 'Hamano défait une amarre ! Arrête-le, il emprunte !',
    caught: 'C’était pour vérifier le nœud. Il est très bien. Bonsoir.',
    turned: 'Bon. Et si je la tenais, au lieu de la prendre ? Ce serait nouveau, pour moi.',
    holds: ['Tenir une corde sans l’emporter. Quelle sensation étrange.', 'Elle tire, votre corde ! Je vous la rendrai fatiguée !', 'Si je la lâche, elle est à qui ? Simple question.'],
    took: 'Voilà, je l’ai ! Par contre, ce qui était au bout est parti.',
  },
  last: {
    call: ['kaede', 'J’ai trouvé des bras pour les autres cordes. La Sérieuse est à toi.'],
    three: 'Trois grosses arrivent, en famille ! Au poteau, et ne lâche rien !',
    hold: ['Tiens bon ! Moi, je tiens le moral !', 'La corde chante ! Kaede, elle chante faux !', 'Encore une ! C’est la grand-mère de la famille !', 'Ne regarde pas la vague ! Il n’y a pas de vague ! Ne regarde pas !'],
    thrown: ['Un meuble ! Décale-toi !', 'Une porte ! Et elle n’a pas frappé ! Décale-toi !', 'Un parasol fermé ! C’est le pire modèle ! Bouge !'],
    hit: ['Il fallait te décaler ! Lui n’allait pas le faire !', 'Tu l’as arrêté avec la figure. C’est une méthode.'],
  },
  end: [
    ['gohachi', 'Ils ont tenu ! Tous tes nœuds ont tenu !'],
    ['gohachi', 'Le poteau, par contre… Kaede ? Le poteau nous quitte. Avec la rue.'],
    ['kaede', 'Alors tu restes à bord. Tu ramasses les gens, et moi, je compte.'],
  ],
  failed: {
    ropes: ['Deux amarres envolées. Le quartier part en pièces détachées.', 'Plus d’étal, plus de baignoire. Il nous reste la pluie.', 'Le mobilier du quartier vient de déménager sans nous.'],
    raft: ['La Sérieuse est partie sans personne. Elle n’a même pas fait signe.', 'Le radeau file, vide et ravi. Gohachi aussi, un peu.'],
  },
  text: {
    free: 'Cours au poteau le plus menacé', tie: 'Ne bouge plus : la corde se serre', twice: 'Encore un peu : double nœud', done: 'Double nœud. Aux autres !',
    warn: 'Rafale ! Immobile, ou à l’abri d’un mur', warnSand: 'Rafale ! Contre un mur ou à un poteau', blow: 'Ne bouge pas !', back: 'Le vent revient dans l’autre sens !',
    thief: 'Hamano défait une corde : va le voir de près', last: 'Tiens la corde de la Sérieuse sans bouger', dodge: 'Fais deux pas de côté !',
  },
}

// ——— 2. Le radeau ———
const radeau = {
  film: [
    ['gohachi', 'Règle de la Sérieuse : elle va du côté où on se penche. C’est son seul talent, respecte-le.'],
    ['kaede', 'Quatre attendent dans la rue. Ensuite, il manquera encore {X}. Dans cet ordre.'],
    ['gohachi', 'Moi, je m’assois au milieu et je regarde un point fixe. Bonne chance au point.'],
  ],
  mode: 'À droite du pont pour aller à droite, devant pour aller vite, et au milieu pour me faire plaisir !',
  call: {
    tomeko: ['Par ici ! Et doucement, mes radis n’aiment pas les secousses !', 'Ohé, du tas de bois ! Une dame et trois jarres !'],
    kanroku: ['Au secours ! Je suis confiseur ! Je suis soluble !', 'Par ici, par pitié ! J’ai déjà les pieds en sirop !'],
    sokabe: ['Contrôle des poids et mesures ! Arrêtez-vous, je monte !', 'Embarcation non déclarée ! Laissez-moi la déclarer de plus près !'],
    ministre: ['Bêêê !', 'Bê ?'],
  },
  board: {
    tomeko: 'Je me mets à gauche, avec mes trois jarres. On ne discute pas avec trente ans de saumure.',
    kanroku: 'Je reste à côté de vous. Tout à côté. Où vous allez, je vais.',
    sokabe: 'Article douze : la charge se répartit. Vous allez à droite, je vais à gauche. Rien de personnel.',
    ministre: 'Bêê.',
  },
  rule: {
    tomeko: ['gohachi', 'Elle penche à gauche, maintenant ! Reste un peu à droite, sinon on visite la maison !'],
    kanroku: ['gohachi', 'Kanroku te colle ! Chaque pas compte double, et le sien arrive en retard !'],
    sokabe: ['gohachi', 'Il fait contrepoids, le bougre ! Penche-toi plus fort que lui !'],
    ministre: ['tomeko', 'C’est Ministre, la chèvre du conseil. Quand elle bêle, elle change d’avis. Et de côté.'],
  },
  ruleAlone: ['gohachi', 'Une chèvre ! Quand elle bêle, elle change de côté ! Écoute la chèvre !'],
  missed: {
    tomeko: 'C’était moi, là ! Ne bougez pas, je vous rattrape en jarre !',
    kanroku: 'Ne me laissez pas ! Je flotte, mais je fonds !',
    sokabe: 'Vous avez brûlé un usager ! Je prends le tonneau suivant !',
    ministre: 'Bêêêê !',
  },
  lost: ['kaede', 'Repêchage à la gaffe, de mon côté. Continue, et vise mieux.'],
  hit: {
    gohachi: ['Elle s’appelle la Sérieuse, pas la Solide !', 'Une planche en moins. On était trop confortables.', 'C’était une charrette ! Elle avait la priorité !', 'Je préférais quand on contournait !'],
    tomeko: ['Mes radis ! Vous secouez mes radis !', 'J’ai connu des mules qui visaient mieux.', 'Et une jarre de fendue. Celle des cousins, heureusement.'],
    kanroku: ['On coule ? Dites-moi qu’on coule en douceur !', 'J’ai serré votre manche. Il n’y a plus de manche.', 'C’était quoi ? Non. Ne me dites pas.'],
    sokabe: ['Je note : un obstacle, heurté. Franchement.', 'Collision. J’en suis à ma troisième page.', 'Vous aviez la rue entière. Je l’ai mesurée.'],
  },
  dodge: {
    gohachi: ['Au ras ! J’ai pu lire l’étiquette !', 'Raté ! Enfin, je veux dire réussi !'],
    tomeko: ['Pas mal. Continuez comme ça et je vous donne un radis.', 'Mon défunt mari conduisait pareil. C’est un compliment, il est mort dans son lit.'],
    kanroku: ['On l’a évité ? Je peux rouvrir les yeux ? Non, finalement non.', 'Vous êtes un ange. Un ange mouillé, mais un ange.'],
    sokabe: ['Écart réglementaire, à un poil près. Le poil est à moi.', 'Correct. Je n’écris pas « bien », j’écris « correct ».'],
  },
  sheet: ['Corde à linge ! Saute ! Nous, on se baisse, on a l’habitude !', 'Du linge en travers ! Saute par-dessus la lessive !', 'Encore des draps ! Mais qui étend son linge un jour pareil ? Saute !'],
  over: [['gohachi', 'Par-dessus les chaussettes ! Magnifique !'], ['gohachi', 'Quel saut ! Et pas un drap de froissé !'], ['gohachi', 'Tu as salué la dame à sa fenêtre, au passage. Très élégant.']],
  under: [['gohachi', 'Tu as un caleçon sur la tête. Il te va mieux qu’à moi.'], ['gohachi', 'C’est un drap, pas une voile ! Enlève ça, on ne dirige plus rien !'], ['gohachi', 'Une chaussette sur chaque oreille. On dirait mon oncle, en fête.']],
  scrape: [['gohachi', 'Le mur ! C’est le mur, ça ! On se connaît, maintenant, lui et nous !'], ['gohachi', 'Tu frottes ! On n’est pas là pour repeindre !'], ['gohachi', 'Encore la façade ! Ils vont finir par nous inviter !']],
  bath: [['gohachi', 'Quelqu’un à l’eau ! Ah. C’est la personne qui pilote.'], ['gohachi', 'Remonte ! Le pont, c’est le truc en bois. L’eau, c’est le reste.'], ['gohachi', 'Le bain est gratuit, mais on n’a pas le temps !']],
  climb: ['On monte la rue. En bateau. Personne n’en parle, d’accord ?', 'Ça grimpe ! L’eau grimpe ! Je vais écrire à quelqu’un !'],
  fast: 'Tout à l’avant, on file ! Mon estomac suit à la nage !',
  slow: 'Tout à l’arrière, on traîne ! Même la baignoire nous double !',
  creak: 'Elle craque ! Encore un choc, et on finit le voyage en bûches !',
  wave: {
    kaede: 'Derrière vous. Ne te retourne pas. Tout le monde à l’arrière, vite.',
    order: 'À l’arrière ! Tout le poids à l’arrière ! Si elle pique du nez, on laboure !',
    tomeko: 'Moi, je ne bouge pas. C’est la vague qui fera le tour.',
    ride: [['gohachi', 'On vole ! Maman, je vole, et je vais être malade !'], ['kanroku', 'C’est horrible ! C’est horrible ! Encore !'], ['sokabe', 'Vitesse interdite ! Interdite ! Magnifique !']],
    dip: ['Elle pique ! Recule ! Recule !', 'Le nez ! Le nez est sous l’eau ! Le sien, pas le mien !'],
    after: ['gohachi', 'On est vivants ? Que quelqu’un vérifie. Pas moi.'],
    clean: ['kaede', 'J’ai vu passer une vague, un radeau et une chèvre. Dis-moi que tu tiens la barre.'],
    count: ['sokabe', 'Je constate : tout le monde respire, dont une personne en vert.'],
  },
  goat: ['La chèvre a changé d’avis !', 'Ministre passe à l’opposition !', 'Bêlement ! Tout le monde s’accroche !'],
  // Shouted by a person in the role of the goat, when they change sides.
  paris: [],
  // What replaces the bleating when that role goes to a person: somebody who
  // cannot choose a side. The quest's own texts still come on top.
  personne: {
    call: { ministre: ['Je monte ! Non, passez devant ! Si, je monte !', 'Par ici ! Enfin, si ça vous arrange ! Sinon, par là !'] },
    board: { ministre: 'Où est-ce que je me mets ? Là ? Là, c’est bien. Pour l’instant.' },
    rule: { ministre: ['tomeko', 'Ça hésite depuis la naissance. Et chaque fois que ça change d’avis, ça change de bord.'] },
    ruleAlone: ['gohachi', 'Une âme indécise ! Quand ça change d’avis, ça change de bord ! Tends l’oreille !'],
    missed: { ministre: 'J’allais dire oui ! Revenez, j’allais dire oui !' },
    goat: ['Nouvel avis, nouveau bord !', 'Et ça repart de l’autre côté !', 'Que quelqu’un lui donne raison, qu’on se pose !'],
    wave: { clean: ['kaede', 'J’ai vu passer une vague, un radeau, et quelqu’un qui changeait de côté. Dis-moi que tu tiens la barre.'] },
    paris: ['Non, finalement, l’autre côté !', 'C’était mieux avant ! Je retourne avant !', 'Je me lève, mais je garde ma place !', 'Et là-bas, on est comment, là-bas ?'],
  },
  numbers: ['personne', 'une', 'deux', 'trois', 'quatre'],
  end: [
    ['gohachi', 'Terre ! Terre ! Enfin, trottoir !'],
    ['kaede', 'Quatre sur quatre. Assieds-toi une seconde. Voilà, la seconde est passée.', 'Il en manque dans mon compte. Je les ai eus à la gaffe. Tu me dois une épaule.'],
  ],
  failed: {
    hull: ['La Sérieuse n’est plus qu’un tas de bûches. Gohachi salue, debout, de l’eau jusqu’aux genoux.', 'Le radeau est devenu plusieurs petits radeaux. Trop petits.', 'Naufrage à deux pas de la boulangerie. Gohachi ira à pied.'],
    empty: ['Le radeau arrive presque vide. Kaede regarde derrière toi, très longtemps.', 'Kaede compte les passagers. Ça va vite. Trop vite.'],
  },
  text: {
    go: 'Marche sur le pont : le radeau va où tu te penches', pick: 'Passe tout près : {W}', back: 'À l’arrière, vite !', ride: 'Reste à l’arrière', jump: 'Saute !', blind: 'Un drap sur la tête : ça répond mal', dodge: 'Obstacle : écarte-toi',
  },
  wait: { tomeko: 'Tomeko et ses jarres', kanroku: 'Kanroku, confiseur', sokabe: 'Sokabe, contrôleur', ministre: 'une chèvre', end: 'Kaede' },
}

// ——— 3. La voix ———
const voix = {
  film: [
    ['kaede', 'La lumière s’en va. Il manque toujours {X}. On n’y voit plus rien, alors écoute.'],
    ['kaede', 'Fie-toi au ton. La voix qu’on cherche râle. Si elle est polie, ce n’est pas la bonne.'],
    ['kaede', 'Et… J’ai eu peur pour toi, sur ce tas de bûches. Ne le répète pas.'],
  ],
  mode: ['kaede', 'Arrête-toi pour écouter. Et quand ça siffle, un poteau. Le vent est trop fort pour faire la statue.'],
  // [for one person, for several], or one line for both.
  calls: [
    'Mais prenez votre temps ! L’eau n’est qu’à la taille !',
    'C’est par ici ! Pas par là ! Ici ! C’est pourtant simple, ici !',
    ['Je ne crie pas au secours. Je signale, nuance !', 'On ne crie pas au secours. On signale, nuance !'],
    ['Quelqu’un vient, ou je rédige une réclamation ?', 'Quelqu’un vient, ou on rédige une réclamation ?'],
    'Vous marchez fort, pour quelqu’un qui n’arrive pas !',
    'Cinq minutes, on m’avait dit ! C’était à midi !',
    'Et l’éclairage, c’est prévu pour demain ?',
    ['J’entends vos pieds ! Ils hésitent !', 'On entend vos pieds ! Ils hésitent !'],
    'Non, pas « j’arrive » ! Arrivez !',
    ['J’ai fait des signes ! Avec les deux bras ! Dans le noir, d’accord, mais quand même !', 'On a fait des signes ! Avec tous les bras ! Dans le noir, d’accord, mais quand même !'],
  ],
  bird: ['Au secours, s’il vous plaît ! Merci d’avance !', 'Bonjour ! Par ici ! Bonne journée !', 'Quelle jolie pluie ! Entrez donc !', 'Après vous ! Je n’en ferai rien !', 'Mes hommages à votre mère !'],
  // Later on the bird has learnt to grumble. It cannot help saying thank you.
  mimic: ['Cinq minutes, on m’avait dit ! C’était à midi ! Merci d’avance !', 'Quelqu’un vient, ou je rédige une réclamation ? Bonne journée !', 'C’est par ici ! Pas par là ! Ici ! Après vous !', 'Et l’éclairage, c’est prévu pour demain, s’il vous plaît ?', 'Vous marchez fort ! Mes hommages à vos chaussures !'],
  learnt: ['kaede', 'Il apprend vite, l’autre. Il râle, maintenant. Écoute jusqu’au bout de la phrase.'],
  barrel: ['Mon tonneau, mon château ! Il prend l’eau, mais pas trop !', 'Ohé, qui passe ? Avez-vous réservé ?', 'La pluie fait plic, mon ventre fait ploc !', 'C’est complet ! Mais venez voir comme c’est complet !'],
  scraps: ['… ar ici !…', '… secou… plaît…', '… pas par là !…', '… cinq minu… midi…', '… mon ch… eau…', '… attention à la mar…'],
  names: { truth: 'La voix qui râle', bird: 'La voix polie', barrel: 'La voix qui chante', none: 'Une voix', home: 'Le retour' },
  // Eight directions clockwise from straight ahead, four distances.
  way: ['devant', 'devant à droite', 'à droite', 'derrière à droite', 'derrière', 'derrière à gauche', 'à gauche', 'devant à gauche'],
  gap: ['tout près', 'assez près', 'assez loin', 'loin'],
  late: ['L’eau est à la poitrine. Je dis ça pour faire la conversation.', 'L’eau est au menton ! Je vais bientôt râler avec des bulles !'],
  // Within reach of the hero, the roof they sit on goes off with the wind.
  drift: {
    go: ['Ah, enfin ! Attendez, je descends… Non. Je pars.', 'Ah, enfin ! Attendez, on descend… Non. On part.'],
    on: ['Je ne fuis pas ! C’est le toit qui a un rendez-vous !', 'On ne fuit pas ! C’est le toit qui a un rendez-vous !'],
    // The second time, it has to be caught.
    again: ['Il repart ! Retenez-le ! Retenez-moi !', 'Il repart ! Retenez-le ! Retenez-nous !'],
    along: ['Courez ! Non, plus vite que l’eau ! C’est elle, la référence !', 'À droite ! Enfin, ma droite ! Ça tourne !', 'Sautez ! En l’air, c’est moins mouillé !', 'Vous avez vu ? On double une baignoire !'],
    missed: 'Raté ! On recommence, mais ailleurs !',
    there: ['J’ai déménagé ! C’est plus humide, mais les voisins sont calmes !', 'On a déménagé ! C’est plus humide, mais les voisins sont calmes !'],
  },
  foundBird: [
    ['cancan', 'Bonjour ! Au secours ! Bonjour !'],
    ['hero', 'Un mainate. J’ai traversé la tempête pour un mainate.'],
    ['cancan', 'Pour un mainate ! Pour un mainate ! Bonne journée !'],
  ],
  birdHelps: 'Cinq minutes ! C’était à midi ! Par là ! Par là !',
  foundBarrel: [
    ['kyuta', 'Occupé !'],
    ['hero', 'Il y a une inondation, monsieur.'],
    ['kyuta', 'J’étais là avant elle. C’est à elle de partir.'],
    ['kyuta', 'La voix qui râle ? Par là-bas. Elle a traité mon tonneau de tonneau.'],
  ],
  warn: ['Ça siffle ! Attrapez un poteau, pas un rhume !', 'Rafale ! Accrochez-vous à ce que vous voulez, mais pas à vos principes !', 'Ça va souffler ! Le poteau ! Le truc droit, là !'],
  warnBird: ['Rafale ! Rafale ! Bonne journée !', 'Au poteau ! S’il vous plaît ! Merci !'],
  swept: ['C’était vous, la chose qui vient de passer ?', 'Par ici, j’ai dit. Pas par en l’air !', 'Très joli. Maintenant, la même chose, mais dans ma direction.'],
  sweptBird: ['Au revoir ! Au revoir !', 'Bon voyage ! Écrivez-nous !'],
  held: ['Voilà. On s’accroche. Ce n’est pas si compliqué, un poteau.', 'Bien tenu. J’ai entendu vos dents d’ici.'],
  // The meeting
  found: {
    solo: ['Ah. C’est vous. J’espérais quelqu’un de plus sec.', 'J’avais une excellente place, ici. Vue sur l’eau de tous les côtés.', 'Pour l’instant, je vous mets six sur dix. Ça peut descendre.'],
    groupe: ['Ah. Une seule personne. Pour nous tous. Kaede est optimiste.', 'Je suis porte-parole. Élue à l’unanimité : les autres buvaient la tasse.', 'Pour l’instant, on vous met six sur dix. Ça peut descendre.'],
    chose: ['Ryôsaku. Kaede m’a dit « garde-moi ça ». Alors je garde. Voici {X}.', 'Si on tombe, vous sauvez {X} d’abord. Moi, je sèche vite.', 'Pour l’instant, je vous mets six sur dix. Ça peut descendre.'],
  },
  hero: 'On rentre. Kaede compte.',
  follow: [
    'Ce n’est pas la rue que j’aurais choisie.',
    'À gauche, il y avait des escaliers. De beaux escaliers. Tant pis.',
    'Vous courez toujours comme ça, ou c’est pour l’occasion ?',
    'De l’eau dans la chaussure gauche. La droite est jalouse.',
    'Le sol s’effondre. C’est voulu ?',
    'Attention, là, un trou. Ah non. Si.',
    'La maison qu’on vient de dépasser. Elle n’y est plus. Je dis ça comme ça.',
    'Vous avez un plan, ou on suit vos pieds ?',
    'Un demi-point pour l’effort.',
    'Au moins, on ne rentre pas bredouille. On rentre en soupe.',
  ],
  far: ['Allez-y, courez ! On se retrouvera au printemps !', 'Ohé ! Le sauvetage, c’est par ici, derrière vous !', 'Vous avez oublié la partie importante ! Moi !'],
  hole: ['Bravo. Le seul trou de la rue, et il est pour vous.', 'J’enlève un point. Pas pour le trou, pour le cri.', 'Vous l’avez trouvé avec le pied. C’est une méthode.'],
  dodged: ['Tiens, vous avez bougé. Un demi-point de plus.', 'Bien vu. Moi, j’aurais marché dedans pour comprendre.', 'La rue vous en veut. C’est quelque chose que vous avez dit ?'],
  cling: ['Je m’accroche à vous. Ne le prenez pas personnellement.', 'Votre manche a déjà beaucoup servi, on dirait.'],
  gate: [
    ['X', 'Ce portique a survécu à deux guerres. Bravo.'],
    ['hero', 'On ne l’a même pas touché !'],
    ['X', 'On contourne, alors. Par la rue que je disais.'],
  ],
  hat: { lost: 'Mon chapeau ! Ne bougez pas ! Enfin si, venez !', found: 'Ce n’est pas mon chapeau.', keep: 'Mais il me va mieux. Allons-y.', wait: ['Venez voir, il est superbe !', 'Je ne repars pas sans qu’on admire ce chapeau !'] },
  wave: { kaede: 'Courez.', lost: 'Elle est pour nous, celle-là ?', near: ['Plus vite ! Je retire ce que j’ai dit sur vos jambes !', 'Elle nous mouille les talons ! Elle n’a aucune éducation !'] },
  chain: [
    ['gohachi', 'Les lanternes ! Suivez les lanternes ! On est tous là !'],
    ['tomeko', 'Attrapez ma main ! Elle sent le radis, ne la lâchez pas !'],
    ['hamano', 'Je vous prête la mienne ! Cinq minutes !'],
    ['kanroku', 'Par ici ! J’ai gardé les yeux ouverts, exprès pour vous !'],
  ],
  end: {
    count: 'Je recompte. Tout le monde y est. Il y a même quelqu’un de trop.',
    you: 'Ah. C’est toi. Personne ne m’avait dit de te compter. Voilà, c’est fait.',
    bird: 'J’ai eu peur pour toi ! Ne le répète pas ! Bonne journée !',
    last: 'Cet oiseau retourne dans l’eau.',
  },
  failed: {
    breath: ['Le vent te dépose aux pieds de Kaede, avec la vaisselle. Elle signe le reçu.', 'Plus de souffle. Le vent, lui, en a gardé pour demain.', 'Tu as fait le tour du quartier par les airs. Personne n’a applaudi.'],
    time: ['Trop tard : on entend nager, au loin, et se plaindre du courant.', 'L’eau a gagné. Quelqu’un part à la nage, en râlant contre ton sens de l’orientation.'],
    wave: ['La vague vous ramasse et repasse avec vous par toutes les rues déjà faites.', 'Vous voilà au point de départ, en plus propre. La vague ne s’est même pas excusée.'],
  },
  text: {
    listen: 'Arrête-toi pour écouter', chase: 'Rattrape le toit ! En sautant, tu vas plus vite', hear: '{V} : {way}, {far}', warn: 'Rafale ! Tiens un poteau, ou colle-toi à un mur', blow: 'Ne lâche pas !',
    lead: 'Ne sème personne : {X}', wait: 'Trop loin ! Reviens en arrière', crack: 'Le sol rougit : écarte-toi', hat: 'Va le chercher par la manche', wave: 'La vague arrive : cours, mais pas sans {X}', chain: 'Vers les lanternes !', breath: 'Souffle : {n}',
  },
}
// The verdict, out of ten.
function verdict(n, several = false) {
  const word = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf'][n]
  const head = big(word) + ' sur dix. '
  if (n >= 9) return head + 'Dix, ça n’existe pas. Les gens se relâchent, après.'
  if (n >= 8) return head + 'J’enlève un point pour la pluie et un point pour la discussion.'
  if (n >= 6) return head + 'J’ai vu pire, et j’avais payé.'
  if (n >= 4) return head + 'On arrive en vie : ça compte pour cinq, les jours de bonté.'
  return head + (several ? 'La prochaine fois, on se sauve sans vous.' : 'La prochaine fois, je me sauve sans vous.')
}

// Everything above, in one object: what options.texts may replace, key by key.
export const words = { names, phases, twist, amarres, radeau, voix, verdict }

// Every distinct line, for the count and for the proof-reading.
export function all() {
  const out = new Set(), mute = new Set(['text', 'names', 'numbers', 'wait', 'way', 'gap'])
  const visit = (v) => {
    if (typeof v === 'string') out.add(v)
    else if (Array.isArray(v)) v.forEach((x) => (typeof x === 'string' && x in names) || x === 'hero' || visit(x))
    else if (v && typeof v === 'object') Object.entries(v).forEach(([k, x]) => mute.has(k) || visit(x))
  }
  for (const part of [twist, amarres, radeau, voix]) visit(part)
  for (let n = 1; n < 10; n++) out.add(verdict(n))
  return [...out]
}
