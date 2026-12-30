// The nine great duels. Each one is a sentence the player has to understand,
// not a longer health bar: a rule changes what a blow is worth, and shows it.
//
// A rule is built with ctx and returns, all optional but `weigh`:
//   weigh(kind)      what a blow is worth, around 1
//   on(name, data)   parry, evade, taken, hit, break, dodged
//   update(dt)       enter(phase)
//   gauge            { name, value 0 to 1, good } under the opponent's bar
//   hint             the sentence that teaches the rule
//   shut             true while the opponent is closed, for the drawing
// ctx: phase, random(), cast(pattern, options), say(text), beat(strong), seal(on),
//      chakra(points), field
const body = (kind) => kind !== 'technique'
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))

// Genjirô. The door only opens to someone who lets him strike first. Breaking his
// stance does not open it: hammering at random would then be enough.
function porte(ctx) {
  let open = 0
  const span = () => [6.5, 5][ctx.phase] ?? 5
  const unlock = () => {
    if (!open) ctx.say('La porte s’ouvre')
    open = span()
  }
  return {
    weigh: () => (open ? 1.3 : 0.15),
    on(name) { if (['parry', 'evade', 'dodged'].includes(name)) unlock() },
    update(dt) { open = Math.max(0, open - dt) },
    enter() { open = 0 },
    get gauge() { return { name: 'La porte', value: open / span(), good: true } },
    get hint() { return open ? 'Elle est ouverte. Frappe.' : 'La porte est fermée. Pare ou esquive : il l’ouvre en frappant.' },
    get shut() { return !open },
  }
}

// Isao. He asks for something, and marks the answer.
function lecon(ctx) {
  let asked = 'corps', left = 14, last = null
  const span = () => [14, 9, Infinity][ctx.phase]
  const words = { corps: 'Leçon : le corps', souffle: 'Leçon : le souffle' }
  function ask(what) {
    asked = what
    left = span()
    ctx.chakra(what === 'souffle' ? 30 : 0)
    ctx.say(words[what])
  }
  return {
    weigh(kind) {
      const given = body(kind) ? 'corps' : 'souffle'
      if (ctx.phase < 2) return given === asked ? 1.3 : 0.35
      const fresh = given !== last
      last = given
      return fresh ? 1.45 : 0.55
    },
    update(dt) { if ((left -= dt) <= 0) ask(asked === 'corps' ? 'souffle' : 'corps') },
    enter(phase) {
      last = null
      if (phase < 2) return ask(phase ? 'souffle' : 'corps')
      left = Infinity
      ctx.chakra(60)
      ctx.say('Leçon : les deux')
    },
    get gauge() { return ctx.phase < 2 ? { name: words[asked], value: left / span(), good: true } : { name: 'Leçon : les deux', value: last === 'corps' ? 0.25 : last === 'souffle' ? 0.75 : 0.5, good: true } },
    get hint() { return ctx.phase > 1 ? 'Alterne tes coups et tes techniques, sans te presser.' : asked === 'corps' ? 'Il veut voir tes mains. Garde ton chakra.' : 'Il veut voir ton souffle. Utilise tes techniques.' },
  }
}

// Kanbei. The water he sells comes and goes, and hides him.
export function maree(ctx, { high = [8, 8, 7], low = [10, 9, 7], islands = [3, 3, 2] } = {}) {
  let up = false, left = 7
  const at = (list) => list[Math.min(ctx.phase, list.length - 1)]
  function turn() {
    up = !up
    left = at(up ? high : low)
    ctx.say(up ? 'La marée monte' : 'La marée se retire')
    if (up) ctx.cast('crue', { islands: at(islands), style: 'water' })
  }
  return {
    weigh: () => (up ? 0.4 : 1.25),
    on(name) {
      if (up && ['parry', 'evade', 'dodged'].includes(name)) left -= 2.4
      // On one knee, he cannot call the water back.
      if (name !== 'break') return
      if (up) ctx.say('La marée se retire')
      left = up ? at(low) : Math.max(left, 5)
      up = false
    },
    update(dt) { if ((left -= dt) <= 0) turn() },
    enter() {
      up = false
      left = 5
    },
    get gauge() { return { name: up ? 'Marée haute' : 'Marée basse', value: clamp(left / at(up ? high : low)), good: !up } },
    get hint() {
      if (!up) return 'L’eau est basse. C’est maintenant.'
      return ctx.field.list.some((h) => h.shape === 'flood') ? 'La vague arrive. Rejoins une île.' : 'L’eau le protège. Pare ou esquive, et elle baissera plus vite.'
    },
    get shut() { return up },
  }
}

// Gôra. The rock is armour, and it is also somebody's roof.
function plaques(ctx) {
  const effort = { light: 0.5, heavy: 1, technique: 1, counter: 1.6, ground: 2, finish: 2 }
  let plates = 2, crack = 0, bare = 0
  const full = () => [2, 3, 3][ctx.phase]
  return {
    weigh(kind) {
      if (bare) return 1.35
      crack += effort[kind] ?? 0.7
      if (crack >= 3) {
        crack = 0
        plates--
        ctx.say(plates ? (plates > 1 ? 'Encore ' + plates + ' plaques' : 'Encore une plaque') : 'L’armure tombe')
        if (plates) ctx.cast('pluie', { n: 5, style: 'earth' })
        else bare = 9
      }
      return 0.3
    },
    on(name) {
      if (name === 'break' && plates) {
        plates = 0
        bare = 9
        ctx.say('L’armure tombe')
      }
    },
    update(dt) {
      if (!bare) return
      bare = Math.max(0, bare - dt)
      if (!bare) {
        plates = full()
        ctx.say('Elle ramasse la roche')
        ctx.cast('anneau', { style: 'earth' })
      }
    },
    enter() {
      plates = full()
      crack = bare = 0
    },
    get gauge() { return bare ? { name: 'À découvert', value: bare / 9, good: true } : { name: plates > 1 ? plates + ' plaques' : 'Dernière plaque', value: clamp((plates - crack / 3) / full()), good: false } },
    get hint() { return bare ? 'Plus rien ne la protège.' : 'Casse la roche : coups lourds, techniques, ripostes.' },
    get shut() { return !bare },
  }
}

// Tsubame. She has never had to defend herself, so she only shows it once she
// has moved. Three blows, and she is somewhere else.
function contretemps(ctx) {
  let open = 0, taken = 0
  const span = () => [3.2, 2.8, 2.4][ctx.phase]
  return {
    weigh() {
      if (!open) return 0.35
      if (++taken >= 3) open = 0
      return 1.55
    },
    on(name, data) {
      if (!['parry', 'evade', 'taken', 'break', 'dodged'].includes(name)) return
      // Hiding behind a guard teaches nothing about her rhythm.
      if (name === 'taken' && data?.guarded) return
      // A dodge is worth more than a bruise, but both teach the rhythm.
      open = span() * (name === 'taken' ? 0.6 : 1)
      taken = 0
    },
    update(dt) { open = Math.max(0, open - dt) },
    enter() { open = taken = 0 },
    get gauge() { return { name: open ? 'Contretemps' : 'Hors d’atteinte', value: open / span(), good: true } },
    get hint() { return open ? 'Elle vient de frapper. Trois coups, pas plus.' : 'Elle ne s’ouvre qu’après avoir frappé. Attends-la.' },
    get shut() { return !open },
  }
}

// Le Passeur. He lost his name and keeps everything else.
export function memoire(ctx, { grip = 0.2, forget = true } = {}) {
  const known = { corps: 0, souffle: 0, riposte: 0 }
  const names = { corps: 'tes coups', souffle: 'tes techniques', riposte: 'tes ripostes' }
  let blank = 0, wait = 15
  const family = (kind) => (kind === 'technique' ? 'souffle' : kind === 'counter' || kind === 'finish' ? 'riposte' : 'corps')
  const top = () => Object.keys(known).reduce((a, b) => (known[b] > known[a] ? b : a))
  return {
    weigh(kind) {
      if (blank) return 1.4
      const f = family(kind), worth = 1.25 * (1 - known[f])
      for (const k in known) known[k] = clamp(known[k] + (k === f ? (k === 'corps' ? grip * 0.55 : grip) : -grip * 0.8), 0, 0.8)
      return worth
    },
    on(name) {
      if (name !== 'break') return
      for (const k in known) known[k] = 0
      ctx.seal(false)
      ctx.say('Il lâche ce qu’il tenait')
    },
    update(dt) {
      for (const k in known) known[k] = Math.max(0, known[k] - dt * 0.02)
      blank = Math.max(0, blank - dt)
      if (!forget || ctx.phase < 2 || blank || (wait -= dt) > 0) return
      wait = 16
      blank = 4.5
      for (const k in known) known[k] = 0
      ctx.say('Il ne sait plus qui tu es')
    },
    enter(phase) {
      for (const k in known) known[k] = 0
      blank = 0
      ctx.seal(phase === 1)
      if (phase === 1) ctx.say('Il t’a pris une technique')
    },
    get gauge() { return blank ? { name: 'Absence', value: blank / 4.5, good: true } : { name: 'Il connaît ' + names[top()], value: known[top()] / 0.8, good: false } },
    get hint() { return blank ? 'Son regard passe à travers toi. Frappe.' : 'Il retient tout ce que tu répètes. Varie.' },
    get shut() { return !blank && known[top()] > 0.55 },
  }
}

// L'Accordeur. Everything is in tune except him. A blow lands a moment after the
// button, so the first half of each beat is right and the second half is not: the
// player strikes with the bell, then lets it ring. Hitting without a pause spoils
// the next beat, and the next.
export function mesure(ctx, { periods = [1.1, 0.92, 1.25], early = 0.08 } = {}) {
  let clock = 0, count = 0, run = 0, spoiled = false, struck = false
  const period = () => periods[Math.min(ctx.phase, periods.length - 1)]
  const right = () => clock < period() * 0.52 || clock > period() - early
  return {
    weigh(kind) {
      // Techniques have their own rhythm: they never break the measure.
      if (kind === 'technique') return right() ? 1.1 : 0.7
      if (!right()) {
        spoiled = true
        run = 0
        return 0.3
      }
      if (spoiled) return 0.3
      if (!struck && ++run === 4) ctx.say('Tu tiens la mesure')
      struck = true
      return Math.min(2.3, 1.7 + 0.1 * run)
    },
    update(dt) {
      const before = clock
      clock += dt
      // A silent second half forgives what came before it.
      if (before < period() * 0.52 && clock >= period() * 0.52) {
        if (!struck && !spoiled) run = 0
        spoiled = false
      }
      if (clock < period()) return
      clock -= period()
      count++
      struck = false
      // The last movement leaves one beat in four silent: it still counts.
      const silent = ctx.phase === 2 && count % 4 === 3
      if (!silent) ctx.beat(count % 4 === 0)
    },
    enter() {
      clock = count = run = 0
      spoiled = struck = false
    },
    get gauge() { return { name: spoiled ? 'Hors mesure' : run > 3 ? 'En mesure' : 'La mesure', value: 1 - clock / period(), good: right() && !spoiled } },
    get hint() { return spoiled ? 'Trop vite. Laisse sonner.' : ctx.phase === 2 ? 'Un temps sur quatre se tait. Il compte quand même.' : 'Frappe avec la cloche, puis laisse-la sonner.' },
    get pulse() { return Math.max(0, 1 - Math.min(clock, period() - clock) / (period() / 2)) },
  }
}

// Kuzuri. He never gets angry, he lets the pressure rise.
function vannes(ctx) {
  let pressure = 0.2
  const rate = () => [1 / 26, 1 / 22, 1 / 17][ctx.phase]
  const relief = { parry: 0.2, evade: 0.14, dodged: 0.1, break: 1 }
  return {
    weigh(kind) {
      if (kind === 'technique') pressure = clamp(pressure - 0.07)
      if (kind === 'counter' || kind === 'ground' || kind === 'finish') pressure = clamp(pressure - 0.12)
      return 1.4 - 0.95 * pressure
    },
    on(name) { pressure = clamp(pressure - (relief[name] || 0)) },
    update(dt) {
      pressure += dt * rate()
      if (pressure < 1) return
      pressure = 0.35
      ctx.say('Les vannes cèdent')
      ctx.cast('crue', { islands: ctx.phase === 2 ? 2 : 3, warn: 2.1, power: 18, style: 'water' })
    },
    enter() { pressure = 0.25 },
    get gauge() { return { name: 'Pression', value: pressure, good: pressure < 0.4 } },
    get hint() { return pressure > 0.65 ? 'La digue va céder. Pare, esquive, riposte.' : 'Tant que la pression est basse, il est à toi.' },
    get shut() { return pressure > 0.65 },
  }
}

// Ikue. She rang the five bells, so she borrows the five rules. The last
// movement has none: she has stopped, and the player must notice.
function noms(ctx) {
  const parts = [mesure(ctx, { periods: [1.1] }), maree(ctx, { high: [7], low: [9], islands: [3] }), memoire(ctx, { forget: false }), null]
  let now = parts[0]
  const calm = { name: 'Le silence', value: 1, good: true }
  return {
    weigh: (kind) => (now ? now.weigh(kind) : 1.3),
    on: (name, data) => now?.on?.(name, data),
    update: (dt) => now?.update?.(dt),
    enter(phase) {
      ctx.seal(false)
      now = parts[phase]
      now?.enter?.(phase)
    },
    get gauge() { return now ? now.gauge : calm },
    get hint() { return now ? now.hint : 'Elle ne se défend plus.' },
    get shut() { return !!now?.shut },
    get pulse() { return now?.pulse },
  }
}

// read: what they say of a technique they saw coming.
const p = (name, arts, more = {}) => ({ name, arts, every: 9, patterns: [], pace: 1, ...more })
export const guardians = {
  genjiro: {
    read: 'Tu frappes deux fois à la même porte. J’avais entendu.',
    trade: 'sentry', rule: porte, bulk: 1.9, fury: 0.27, caught: 2.4, balance: 90, skill: 0.45, solo: 4,
    phases: [
      p('Personne ne passe', [['Hampe en travers', 'steel', 'strike'], ['Pas de la ronde', 'steel', 'rush'], ['Verrou de chêne', 'wood', 'guard']], { temper: 'mur' }),
      p('Bon. Montre-moi', [['Hampe en travers', 'steel', 'strike'], ['Charge du matin', 'steel', 'rush'], ['Poussière du seuil', 'earth', 'burst'], ['Clé tournée deux fois', 'chakra', 'bind']], { temper: 'mur', pace: 1.12, patterns: ['anneau'], every: 8 }),
    ],
  },
  isao: {
    read: 'Celle-là, je l’ai déjà corrigée. Page suivante.',
    trade: 'master', rule: lecon, bulk: 4.35, fury: 0.194, balance: 100, skill: 0.62, solo: 2,
    phases: [
      p('Première heure', [['Craie lancée', 'earth', 'shot'], ['Mains croisées', 'chakra', 'burst'], ['Règle de bois', 'wood', 'strike']], { temper: 'maitre', patterns: ['poursuite'], every: 11 }),
      p('Après la récréation', [['Tableau renversé', 'earth', 'field'], ['Craie lancée', 'earth', 'volley'], ['Silence dans les rangs', 'mind', 'bind'], ['Pas du surveillant', 'wind', 'blink']], { temper: 'maitre', pace: 1.1, patterns: ['eventail', 'anneau'], every: 9 }),
      p('L’examen', [['Encrier plein', 'shadow', 'burst'], ['Tableau renversé', 'earth', 'field'], ['Dictée rapide', 'paper', 'volley'], ['Règle de bois', 'wood', 'rush']], { temper: 'maitre', pace: 1.2, patterns: ['pluie', 'eventail', 'anneau'], every: 7.5 }),
    ],
  },
  kanbei: {
    read: 'Encore la même cruche. Je connais son poids.',
    trade: 'fisher', rule: maree, bulk: 5.3, fury: 0.222, balance: 110, skill: 0.6,
    phases: [
      p('Le prix de l’eau', [['Cruche brisée', 'water', 'shot'], ['Compte de gouttes', 'water', 'volley'], ['Main sur la corde', 'water', 'bind']], { temper: 'tisseur', patterns: ['poursuite'], every: 10 }),
      p('Les citernes ouvertes', [['Trombe de citerne', 'water', 'beam'], ['Sable mouillé', 'sand', 'field'], ['Compte de gouttes', 'water', 'volley'], ['Glissade du puisatier', 'water', 'rush']], { temper: 'tisseur', pace: 1.1, patterns: ['eventail', 'poursuite'], every: 9 }),
      p('La marée de verre', [['Lame de verre liquide', 'ice', 'strike', { crystal: true }], ['Trombe de citerne', 'water', 'beam'], ['Mille reflets coupants', 'ice', 'volley', { crystal: true }], ['Fond de cuve', 'water', 'burst']], { temper: 'fauve', pace: 1.2, patterns: ['pluie', 'eventail'], every: 8, style: 'ice' }),
    ],
  },
  gora: {
    read: 'Je l’ai pesée, celle-là ! Change de caillou.',
    trade: 'artisan', rule: plaques, bulk: 5.5, fury: 0.275, balance: 140, skill: 0.5,
    phases: [
      p('Consigne de sécurité', [['Poing de carrière', 'earth', 'strike'], ['Bloc descellé', 'earth', 'shot'], ['Wagon plein', 'earth', 'rush']], { temper: 'brute', patterns: ['poursuite'], every: 10 }),
      p('Galerie condamnée', [['Plafond bas', 'earth', 'field'], ['Poing de carrière', 'earth', 'strike'], ['Gravats soulevés', 'earth', 'volley'], ['Wagon plein', 'earth', 'rush']], { temper: 'brute', pace: 1.08, patterns: ['pluie', 'anneau'], every: 9 }),
      p('Tout l’étage descend', [['Plafond bas', 'earth', 'field'], ['Coup de grisou', 'fire', 'burst'], ['Gravats soulevés', 'earth', 'volley'], ['Pilier arraché', 'earth', 'strike']], { temper: 'brute', pace: 1.18, patterns: ['anneau', 'pluie', 'couloirs'], every: 7.5, double: true }),
    ],
  },
  tsubame: {
    read: 'Je l’ai vue. Ensuite ?',
    trade: 'dance', rule: contretemps, bulk: 5.9, fury: 0.165, balance: 85, skill: 0.85,
    phases: [
      p('L’échauffement', [['Pointe de l’aile', 'wind', 'strike'], ['Traversée du vide', 'wind', 'rush'], ['Virage serré', 'wind', 'blink']], { temper: 'duelliste', patterns: ['eventail'], every: 11 }),
      p('Devant le public', [['Traversée du vide', 'wind', 'rush'], ['Plumes d’acier', 'steel', 'volley'], ['Remous de l’aile', 'wind', 'burst'], ['Virage serré', 'wind', 'blink']], { temper: 'vent', pace: 1.15, patterns: ['anneau', 'eventail'], every: 9 }),
      p('Pour deux', [['Double traversée', 'wind', 'rush', { echo: 2 }], ['Celle d’à côté', 'wind', 'clone', { copies: 1 }], ['Plumes d’acier', 'steel', 'volley'], ['Tonnerre du dernier barreau', 'lightning', 'strike']], { temper: 'vent', pace: 1.28, patterns: ['anneau', 'poursuite', 'eventail'], every: 7.5, double: true }),
    ],
  },
  passeur: {
    read: 'Celle-ci, je l’ai notée. Une fois suffit.',
    trade: 'traveller', rule: memoire, bulk: 5.7, fury: 0.239, balance: 100, skill: 0.72,
    phases: [
      p('Une traversée', [['Perche plombée', 'water', 'strike'], ['Eau noire', 'shadow', 'shot'], ['Amarre jetée', 'water', 'bind']], { temper: 'mur', patterns: ['couloirs'], every: 12 }),
      p('Ce qu’il retient', [['Brume de l’autre rive', 'poison', 'field'], ['Perche plombée', 'water', 'rush'], ['Eau noire', 'shadow', 'volley'], ['Passager sans bagage', 'shadow', 'clone', { copies: 1 }]], { temper: 'ruse', pace: 1.1, patterns: ['couloirs', 'poursuite'], every: 9.5 }),
      p('Ce qu’il a perdu', [['Marée sans lune', 'shadow', 'burst'], ['Brume de l’autre rive', 'poison', 'field'], ['Eau noire', 'shadow', 'beam'], ['Amarre jetée', 'water', 'bind']], { temper: 'ruse', pace: 1.2, patterns: ['couloirs', 'anneau', 'pluie'], every: 8 }),
    ],
  },
  accordeur: {
    read: 'Vous rejouez la même note. Je l’ai déjà dans l’oreille.',
    trade: 'music', rule: mesure, bulk: 3.6, fury: 0.235, balance: 100, skill: 0.75,
    phases: [
      p('Andante', [['Note de cuivre', 'chakra', 'shot', { sound: true }], ['Tuyau percé', 'water', 'beam'], ['Accord plaqué', 'chakra', 'burst', { sound: true }]], { temper: 'tisseur', patterns: ['anneau'], every: 10 }),
      p('Allegro', [['Gamme montante', 'chakra', 'volley', { sound: true }], ['Note de cuivre', 'chakra', 'rush', { sound: true }], ['Tuyau percé', 'water', 'beam'], ['Étouffoir', 'mind', 'bind']], { temper: 'duelliste', pace: 1.18, patterns: ['anneau', 'eventail'], every: 8.8, double: true }),
      p('Un temps de silence', [['Point d’orgue', 'chakra', 'burst', { sound: true }], ['Gamme montante', 'chakra', 'volley', { sound: true }], ['Pluie accordée', 'water', 'field'], ['Étouffoir', 'mind', 'bind']], { temper: 'tisseur', pace: 1.1, patterns: ['anneau', 'pluie', 'eventail'], every: 7.5, double: true }),
    ],
  },
  kuzuri: {
    read: 'Deux fois la même dépense. Je l’ai mise en colonne.',
    trade: 'scribe', rule: vannes, bulk: 6.65, fury: 0.189, balance: 130, skill: 0.8,
    phases: [
      p('Une mesure raisonnable', [['Trait de cote', 'water', 'strike'], ['Encre diluée', 'shadow', 'volley'], ['Arrêté préfixe', 'paper', 'bind']], { temper: 'mur', patterns: ['couloirs'], every: 10 }),
      p('Le niveau monte', [['Trait de cote', 'water', 'rush'], ['Lâcher contrôlé', 'water', 'beam'], ['Encre diluée', 'shadow', 'volley'], ['Batardeau', 'earth', 'wall']], { temper: 'tisseur', pace: 1.12, patterns: ['couloirs', 'poursuite'], every: 8.5 }),
      p('La vallée entière', [['Vallée engloutie', 'water', 'field'], ['Lâcher contrôlé', 'water', 'beam'], ['Boue de fond', 'earth', 'burst'], ['Trait de cote', 'water', 'rush'], ['Ligne rayée', 'shadow', 'bind']], { temper: 'maitre', pace: 1.22, patterns: ['couloirs', 'pluie', 'anneau'], every: 7, double: true }),
    ],
  },
  ikue: {
    read: 'Elle a déjà sonné, celle-là. Elle s’éteint.',
    trade: 'music', rule: noms, bulk: 5.15, fury: 0.166, balance: 120, skill: 0.85,
    phases: [
      p('Celle d’Ame', [['Bronze clair', 'chakra', 'burst', { sound: true }], ['Coulée retenue', 'lava', 'beam'], ['Battant nu', 'chakra', 'strike', { sound: true }]], { temper: 'maitre', patterns: ['anneau'], every: 9 }),
      p('Celle de Suna', [['Coulée retenue', 'lava', 'beam'], ['Moule brisé', 'earth', 'volley'], ['Bronze clair', 'chakra', 'burst', { sound: true }], ['Pas de la fondeuse', 'fire', 'blink']], { temper: 'tisseur', pace: 1.1, patterns: ['poursuite', 'eventail'], every: 8.5 }),
      p('Celle de Kiri', [['Nom effacé', 'shadow', 'bind'], ['Coulée retenue', 'lava', 'field'], ['Moule brisé', 'earth', 'volley'], ['Battant nu', 'chakra', 'rush', { sound: true }]], { temper: 'maitre', pace: 1.2, patterns: ['anneau', 'couloirs', 'pluie'], every: 7.5, double: true }),
      p('Celle d’Ito', [['Bronze clair', 'chakra', 'guard', { sound: true }]], { temper: 'mur', pace: 0.45, quiet: true, share: 0.12 }),
    ],
  },
}
for (const [id, g] of Object.entries(guardians)) g.id = id

// `boss: false`: the same person met on an ordinary day, beside somebody else.
export const guardianOf = (foe) => foe?.boss === false ? null : guardians[foe?.guardian] || guardians[foe?.person] || (foe?.boss && guardians[String(foe.id || '').split('.').pop()]) || null
// Bars left at the start of each phase, from 100 down. A last short movement
// keeps its own share.
export function thresholds(g) {
  const last = g.phases.at(-1).share, n = g.phases.length
  if (!last) return g.phases.map((_, i) => 100 * (1 - i / n))
  return g.phases.map((_, i) => (i === n - 1 ? 100 * last : 100 * last + 100 * (1 - last) * (1 - i / (n - 1))))
}
