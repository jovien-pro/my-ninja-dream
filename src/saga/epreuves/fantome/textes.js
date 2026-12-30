// Every word of the trial that belongs to nobody in particular. What the neighbour
// says is in voix/, one file for each. Written for any name, any object, any list:
//   {N} the name as given   {n} inside a sentence   {de} « de Nao », « d’Aki », « du petit »
//   {a} « à Nao »           {o} the object          {p} the place, exact text
//   {v} the neighbour       {dv} « de Nihai »       {av} « à Nihai »       {mark} « au radis », under those letters
// Nothing here says whether the hero, or the absent person, is a man or a woman.
export function forms(name) {
  const N = String(name).trim(), article = /^(l’|l'|le |la |les )/i.test(N), n = article ? N[0].toLowerCase() + N.slice(1) : N
  const glue = (word, du, des) => (/^le /.test(n) ? du + n.slice(2) : /^les /.test(n) ? des + n.slice(3) : word + n)
  return { N, n, de: /^[aeiouyâàéèêëîïôöùûh]/i.test(n) && !article ? 'd’' + n : glue('de ', 'du', 'des'), a: glue('à ', 'au', 'aux') }
}
export const fill = (text, vars) => text.replace(/\{(\w+)\}/g, (all, k) => vars[k] ?? all)

export const phases = {
  murmures: ['Les murmures', 'Retrouve ce que la chambre a oublié.'],
  place: ['Chaque chose à sa place', 'Remets chaque objet là où il vivait.'],
  heure: ['La dernière heure', 'Suis l’écho jusqu’à la porte.'],
  nom: ['Le nom', 'Rassemble le nom, et dis-le.'],
}

// Sixty characters at most, and something to do.
export const rules = {
  hear: 'Trouve la bonne distance, puis maintiens pour écouter',
  roam: 'Marche avec ce souvenir pendant que tu l’écoutes',
  slip: 'Trouve la phrase qui trahit {v}',
  pair: 'Mets une voix dans ton dos pour entendre l’autre',
  turns: 'Cours vers la voix dont le ruban s’allume',
  sort: 'Trie : garde ce qui parle {de}',
  store: 'Prends un objet et rends-lui sa place',
  forget: 'Regarde les objets posés : dans ton dos, ils s’effacent',
  habit: 'Refais le geste d’un objet pour le fixer',
  proof: 'Montre à {v} le souvenir qui parle de l’objet',
  blank: 'Arrête-toi sur une place pour lire son étiquette',
  help: 'Reprends l’objet mal rangé et corrige {v}',
  pointed: 'Pose l’objet là où {v} s’arrête',
  tidy: 'Fixe les objets avant que {v} ne les range',
  follow: 'Suis l’écho, ni sur ses talons, ni trop loin',
  mime: 'Regarde ses gestes, puis refais-les',
  fork: 'Rejoins l’écho qui va chercher : {o}',
  wary: 'Fige-toi dès que l’écho se retourne',
  mirror: 'Montre trois gestes à l’écho',
  gather: 'Touche les lettres avant que leur flamme s’éteigne',
  strangers: 'Évite les lettres {mark} : elles volent les tiennes',
  hang: 'Retiens l’ordre des lettres, puis accroche le nom',
  voice: 'Maintiens pour inspirer, relâche dans la zone claire',
}

// Announced when the twist starts to matter: [title, what to do, what somebody says].
export const twists = {
  vent: ['Le vent', 'Écoute là où les rubans se posent, pas sous le papillon', 'Ce vent ! Il emporte les voix deux pas plus loin.'],
  sable: ['Le sable', 'Balaie une place avant de la lire : maintiens tout près', 'Du sable, partout. On ne voit plus où vont les choses.'],
  feuilles: ['Les feuilles', 'Fouille les tas : maintiens tout près. Certains sont vides', 'Toutes ces feuilles. Il y a plus de tas que d’objets.'],
  eboulement: ['La terre tremble', 'À la secousse, maintiens près d’un objet pour le retenir', 'Ça va secouer. Ce qu’on ne tient pas va glisser.'],
  brume: ['La brume', 'Approche : ici, les souvenirs ne se voient que de près', 'On n’y voit plus à trois pas. Et l’écho n’attend personne.'],
  pluie: ['La pluie', 'Écoute entre deux averses', 'Quand ça tombe, on n’entend plus rien. Ça se calme, et ça revient.'],
  crue: ['L’eau monte', 'Attrape les objets qui dérivent autour de la chambre', 'L’eau emporte tout ! Ça fait le tour, ça repassera par ici.'],
  tour: ['La cloche de la tour', 'Finis d’écouter avant chaque coup de cloche', 'La cloche de la tour. À chaque coup, tout change de place.'],
}
// The same weather, once it reaches the lanterns of the last phase.
export const embers = {
  vent: 'Fais vite : le vent éteint les flammes plus tôt',
  pluie: 'Fais vite : la pluie mouille les flammes',
}

export const prompts = {
  listen: 'Écoute', tuneIn: 'Cherche la bonne distance', take: 'Prends', drop: 'Pose', carry: 'Porte l’objet à sa place', look: 'Explore', habit: 'Refais le geste',
  ask: 'Parle {av}', sweep: 'Balaie', search: 'Fouille', keep: 'Retiens l’objet', tap: 'Tape', lift: 'Soulève, puis lâche', paths: 'Dans l’ordre', follow: 'Garde la distance',
  freeze: 'Suis, et fige-toi au « ? »', answer: 'Réponds à son salut',
  choose: 'Suis celui-ci', copy: 'Refais les gestes', show: 'Montre un geste', touch: 'Touche les lettres quand elles descendent', lead: 'Mène-les à la porte', pick: 'Choisis', hook: 'Accroche', say: 'Prends ton souffle, puis lâche',
}
export const arrows = { up: '↑ haut', down: '↓ bas', left: '← gauche', right: '→ droite' }

export const sorting = { ask: 'De qui parle ce souvenir ?', mine: 'Ça parle {de}.', hers: 'Ça parle {dv}.' }
export const slip = 'Une de ces phrases en dit trop. Laquelle ?'
// The echo has its hand on the door, and the last hour is over.
export const door = {
  ask: 'L’écho a la main sur la porte. Il attend quelque chose.',
  reste: ['Reste encore un peu.', 'non'],
  va: ['Va. Je garde la lampe.', 'salut'],
  ouvre: ['[Lui tenir la porte]', 'rire'],
}

// Said by the hero, in another room, to another neighbour.
export const nihaiToo = 'Chez une dame aux radis, il y avait deux tasses aussi.'

export const thing = { window: 'la fenêtre', bed: 'le lit', table: 'la table', shelf: 'les étagères', door: 'la porte', wall: 'le mur', partition: 'la cloison', floor: 'le plancher' }
export const quake = 'Secousse'

// The habit of each object, said by the hand that does it.
export const habits = {
  stool: 'Deux tapes sur l’assise, pour savoir de quel pied il boite.', boat: 'On le soulève, il croit qu’il flotte, et on lâche.', yarn: 'On enroule le bout qui dépasse. Il dépasse toujours.', comb: 'Deux coups vers le bas, un sur le côté.',
  mirror: 'On l’essuie des deux côtés, et on relève le menton.', plant: 'Trois petites pressions dans la terre, pour voir si elle a soif.', peg: 'On pince deux fois dans le vide, pour voir si elle mord.', sash: 'Un tour à droite, un tour à gauche, et on serre.',
  pillow: 'Trois tapes, comme une dispute qui finit bien.', box: 'Deux coups sur le couvercle, pour savoir si c’est vide.', toy: 'Quatre petites tapes. Encore une, et encore une.', bundle: 'Trois tapes sur le nœud, qu’il tienne.',
  umbrella: 'Deux coups par terre, pour faire tomber la pluie.', bowl: 'On le tourne dans ses mains avant de le poser.', cup: 'On la tourne pour trouver le côté qui ne coupe pas.', jar: 'On l’ouvre, on regarde, on le referme.',
  lamp: 'On monte la mèche, on tourne, on baisse.', hat: 'On salue avec, même quand la pièce est vide.', sandals: 'On les aligne du pied, puis on monte la marche.', blanket: 'On lisse à gauche, à droite, et encore à gauche.',
  letter: 'On la déplie, on la replie, on la redéplie.', book: 'On tourne deux pages, et on pose.', bag: 'On le soulève, et on lâche au bon moment.', bones: 'On les lance, et on ouvre la main au bon moment.',
  bell: 'On la lève un peu, et on laisse tomber le son.', pole: 'On le lève bien droit, et on lâche.', brush: 'On trempe, on lève, on laisse la goutte.',
}

export const gauges = { lamp: 'Lampe', clear: 'Netteté', heard: 'Écoute', room: 'Mémoire', thread: 'Fil', distance: 'Distance', calm: 'Veilleuse', breath: 'Souffle', flame: 'Flamme la plus courte', lift: 'Hauteur', rain: 'Averse', toll: 'Prochain coup' }
export const boards = {
  heard: 'Ce qu’on murmure', kept: 'Souvenirs gardés : {k} sur {m}', notes: 'La chambre {de}', others: 'Reste à placer : {k}', hour: 'Sa dernière heure', letters: 'Un nom de {k} morceaux', letter: 'Un nom d’une seule lettre', hold: 'Tu portes : {o}',
  echo: 'L’écho', you: 'À toi', voice: 'Dis le nom {de}', volumes: ['Tout bas', 'À voix haute', 'Que toute la rue entende'],
}
export const targets = { whisper: 'Un murmure', object: 'Un objet perdu', echo: 'L’écho', letter: 'Une lettre', door: 'La porte' }

export const failed = {
  murmures: ['La lampe s’est éteinte. La chambre a repris son air de débarras.', 'Plus d’huile. Les papillons sont rentrés se plier dans un tiroir.'],
  place: ['La chambre a tout reposé par terre, et elle boude.', 'La chambre a cru à un déménagement. Elle a fermé la porte.'],
  near: 'Tu as marché sur l’ombre {de}. Elle s’est excusée, ce qui est pire.',
  still: 'L’écho a attendu ta réponse, puis il est parti la chercher ailleurs.',
  far: 'L’écho a tourné au coin sans toi. Il a dû croire que tu avais mieux à faire.',
  nom: ['Les lettres se sont éteintes. {v} propose « Machin », en attendant.', 'Le nom s’est éparpillé. {v} a voulu aider, et a soufflé dessus.'],
}
