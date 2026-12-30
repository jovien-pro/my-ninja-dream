import { school } from '../../combos.js'

// Eight ways of fighting. A temper decides when someone attacks, with what, how
// they protect themselves and what they do when things go wrong. The body, the
// weapon and the blows stay those of the character.
//
//   space   distance kept between two attacks, in metres
//   drive   appetite: shortens the wait between two attacks
//   guard   share of the time the guard is up within reach of the player
//   parry   chance to turn a blow they have read, slip: to step out of a slow one
//   answer  blows absorbed on the guard before they strike back
//   poise   clean blows taken in a row before they break away
//   chain   shortest and longest string, tempo: duration of each blow
//   feint   blow stopped halfway, delay: arm held back an instant longer
//   armour  light blows ignored once a heavy attack is under way, grit: once a string is
//   breath  opening left after an attack
//   escape  how they break away: backstep, shove, swap
//   retreat how fast they give ground, shy: seconds between two bounds out of reach
//   might   weight of their blows, hide: light blows in a row that do not even move them,
//   again   chance that a great blow is followed by another one
//   rare    more time between two of their gestures
//   great   what changes for a guardian: three minutes of it, on the numbers of the story
//   deck    appetite for each kind of attack, before reading the player
const base = {
  space: 2.7, drive: 1, guard: 0.5, parry: 0.25, slip: 0.2, answer: 3, poise: 4, chain: [2, 3], tempo: 1,
  feint: 0.08, delay: 0.16, armour: 0, grit: 0, breath: 0.72, escape: 'backstep', circle: 1, retreat: 3.1, shy: 0, might: 1, hide: 0, again: 0, rare: 1,
  deck: { string: 5, heavy: 1.6, breaker: 1, sweep: 1, grab: 0.4, lunge: 1.4, leap: 0.8, throw: 0.6, art: 1.7 },
}
const temper = (name, line, options) => ({ ...base, ...options, name, line, deck: { ...base.deck, ...options.deck } })

export const tempers = {
  mur: temper('Mur', 'Attend derrière sa garde. Brise-la ou passe dessous.', {
    space: 2.35, drive: 0.74, guard: 0.88, parry: 0.3, slip: 0.04, answer: 3, poise: 4, chain: [1, 2], tempo: 1.08,
    breath: 0.78, escape: 'shove', circle: 0.45, delay: 0.24,
    deck: { string: 3.4, heavy: 2.6, breaker: 1.8, sweep: 0.8, lunge: 0.5, leap: 0.2, throw: 0.2, art: 1.2 },
  }),
  duelliste: temper('Duelliste', 'Pare et contre. Varie tes enchaînements.', {
    space: 2.85, drive: 0.95, guard: 0.46, parry: 0.58, slip: 0.22, answer: 2, poise: 4, chain: [2, 3],
    feint: 0.16, delay: 0.22, breath: 0.6,
    deck: { string: 5, heavy: 1.5, breaker: 0.8, sweep: 1, lunge: 2.4, leap: 0.6, throw: 0.4, art: 1.4 },
  }),
  fauve: temper('Fauve', 'Ne recule jamais. Laisse passer l’orage, puis frappe.', {
    space: 2.3, drive: 1.5, guard: 0.1, parry: 0.05, slip: 0.16, answer: 4, poise: 5, chain: [3, 5], tempo: 0.94,
    breath: 0.98, escape: 'shove', circle: 1.3, delay: 0.06, grit: 1,
    deck: { string: 6, heavy: 0.8, breaker: 0.6, sweep: 0.8, grab: 1.7, lunge: 2.6, leap: 2, throw: 0, art: 0.9 },
  }),
  vent: temper('Vent', 'Frappe et disparaît. Coupe-lui la route.', {
    space: 4.1, drive: 1.18, guard: 0.14, parry: 0.12, slip: 0.62, answer: 2, poise: 3, chain: [1, 3], tempo: 0.94,
    feint: 0.12, breath: 0.56, escape: 'backstep', circle: 1.75, retreat: 4.6, shy: 3.4,
    deck: { string: 3.6, heavy: 0.5, breaker: 0.4, sweep: 1.4, grab: 0.1, lunge: 3.2, leap: 2.2, throw: 2.2, art: 1.7 },
  }),
  brute: temper('Brute', 'Tes coups légers ne l’arrêtent pas. Esquive, puis punis.', {
    space: 2.6, drive: 1.22, guard: 0.2, parry: 0.04, slip: 0.03, answer: 3, poise: 6, chain: [2, 3], tempo: 1.08,
    armour: 1, grit: 0, breath: 0.86, escape: 'shove', circle: 0.7, delay: 0.3, might: 1.34, hide: 1, again: 0.8,
    great: { drive: 0.86, chain: [1, 3], tempo: 1.14, armour: 1, grit: 0, breath: 1.08, might: 1, hide: 1, again: 0.3 },
    deck: { string: 2.6, heavy: 3.6, breaker: 2.4, sweep: 1.7, grab: 1.5, lunge: 1.2, leap: 1, throw: 0, art: 1.1 },
  }),
  tisseur: temper('Tisseur', 'Combat de loin. Ne lui laisse pas la distance.', {
    space: 7.2, drive: 1.02, guard: 0.34, parry: 0.12, slip: 0.4, answer: 2, poise: 3, chain: [1, 2],
    breath: 0.7, escape: 'swap', circle: 1.35, retreat: 4.2, shy: 4, great: { retreat: 3.1, shy: 0, rare: 2 },
    deck: { string: 1.9, heavy: 0.5, breaker: 0.6, sweep: 1.3, grab: 0.2, lunge: 0.5, leap: 0.4, throw: 2.2, art: 5 },
  }),
  ruse: temper('Ruse', 'Rien de ce qu’il montre n’est sûr. Attends le vrai coup.', {
    space: 3.2, drive: 1, guard: 0.36, parry: 0.24, slip: 0.36, answer: 2, poise: 3, chain: [2, 3],
    feint: 0.38, delay: 0.4, breath: 0.7, escape: 'swap', circle: 1.2, retreat: 3.8,
    deck: { string: 4, heavy: 1.2, breaker: 1, sweep: 1.7, grab: 1.5, lunge: 1.2, leap: 0.8, throw: 1.5, art: 1.9 },
  }),
  maitre: temper('Maître', 'Il t’étudie. Ce qui a marché une fois ne marchera pas deux.', {
    space: 3, drive: 1.1, guard: 0.52, parry: 0.5, slip: 0.36, answer: 2, poise: 3, chain: [2, 4],
    feint: 0.22, delay: 0.28, breath: 0.56, escape: 'swap',
    deck: { string: 4.4, heavy: 1.6, breaker: 1.3, sweep: 1.4, grab: 0.9, lunge: 1.6, leap: 1.1, throw: 0.7, art: 2.2 },
  }),
}
const aliases = { patient: 'mur', fuyant: 'vent', brutal: 'brute', nerveux: 'fauve', 'maître': 'maitre' }
export const temperOf = (name) => (tempers[name] ? name : aliases[name] || null)

// Characters whose way of fighting is part of who they are.
const known = {
  sasuke: 'duelliste', itachi: 'ruse', kakashi: 'ruse', naruto: 'fauve', kid: 'fauve', teen: 'fauve', lee: 'vent', guy: 'vent',
  dai: 'vent', metal: 'vent', gaara: 'mur', kisame: 'brute', zabuza: 'brute', suigetsu: 'ruse', neji: 'duelliste', hinata: 'duelliste',
  hizashi: 'duelliste', minato: 'vent', tobirama: 'maitre', hashirama: 'maitre', hiruzen: 'maitre', madara: 'maitre', obito: 'ruse',
  orochimaru: 'ruse', shisui: 'vent', bee: 'duelliste', mifune: 'duelliste', hanzo: 'maitre', pain: 'maitre', jigen: 'maitre',
  tsunade: 'brute', sakura: 'brute', hidan: 'fauve', kakuzu: 'mur', haku: 'vent', shikamaru: 'tisseur', temari: 'tisseur',
  tenten: 'tisseur', kankuro: 'tisseur', sasori: 'tisseur', deidara: 'tisseur', konan: 'tisseur', kimimaro: 'fauve', yugao: 'duelliste',
  hayate: 'duelliste', raikage4: 'brute', raikage2: 'maitre', kiba: 'fauve', akamaru: 'fauve', choji: 'brute', chocho: 'brute',
  iwabee: 'mur', asuma: 'duelliste', danzo: 'ruse', jiraiya: 'maitre', boruto: 'vent', sarada: 'duelliste', kawaki: 'brute',
}
// Speed and reach of the original roster: who closes in, who stays away.
export const close = new Set((
  'lee guy neji hinata sakura tsunade bee metal hidan sasuke kiba jugo kawaki akamaru aoda atsui raikage4 raikage2 bluebee chojuro ' +
  'choza fuguki gamaken gozu han hana hayate hizashi jinin jirobo kagura kimimaro kokuo meizu mifune dai mirai enma ninkame omoi ' +
  'pochi sakumo samui shin shizuma shu sora yoroi yugao yugito zabuza zori gamabunta gamahiro manda tora kurozuka princesschiyo ' +
  'ameyuri doki kinshiki sabu torifu'
).split(' '))
export const distant = new Set((
  'gaara temari tenten kankuro sasori shino shikamaru konan deidara itachi haku ada aoba cee darui ebizo gengetsu hanzo inoichi ' +
  'kidomaru kin mei midare mu onoki pakura rasa shibi shigure shikaku shurado tayuya toroi udon utakata yashamaru zaku garo guren ' +
  'ryu gyuki isobu gamamaru gamatatsu ibuse kyodaigumo motoi ishikawa tonbo'
).split(' '))
// Hands and weapons say a lot about the others.
const hands = {
  sun: 'duelliste', sword: 'duelliste', hook: 'fauve', twins: 'vent', heavy: 'brute', wind: 'tisseur', pole: 'mur', morph: 'fauve',
  claws: 'fauve', knife: 'ruse', ink: 'tisseur', puppet: 'tisseur', sand: 'mur', fist: 'duelliste', palm: 'mur', kick: 'vent',
  smash: 'brute', fang: 'fauve', fox: 'brute',
}
const trades = {
  master: 'maitre', sentry: 'mur', keeper: 'mur', scout: 'vent', patrol: 'duelliste', messenger: 'vent', scribe: 'tisseur',
  porter: 'brute', dance: 'vent', music: 'ruse', tea: 'tisseur', flowers: 'tisseur', herbs: 'ruse', weaver: 'ruse', mechanic: 'mur',
  potter: 'mur', sweets: 'ruse', artisan: 'brute', forge: 'brute', fisher: 'fauve', elder: 'maitre', grocer: 'fauve', traveller: 'duelliste',
}
const level = {
  master: 0.72, sentry: 0.56, patrol: 0.52, scout: 0.5, keeper: 0.5, elder: 0.52, traveller: 0.42, messenger: 0.4, porter: 0.38, fisher: 0.38,
  forge: 0.4, artisan: 0.36, dance: 0.38,
}

// Same person, same way of fighting every time. The number is only used to give
// two porters of the same street slightly different habits.
export const fingerprint = (person) => {
  let n = 2166136261
  for (const c of String(person?.character || '') + '/' + (person?.name || '') + '/' + (person?.id ?? '')) n = Math.imul(n ^ c.charCodeAt(0), 16777619)
  return ((n >>> 8) & 0xffff) / 0xffff
}
const order = ['duelliste', 'fauve', 'mur', 'vent', 'ruse', 'brute', 'maitre', 'tisseur']

// `brief` is what the active rule says about this person.
export function profile(person, key, drawn, brief = {}, round = 0) {
  const own = fingerprint(person)
  const trade = key?.startsWith?.('local-') ? key.slice(6) : null
  let name = temperOf(brief.temper) || temperOf(person?.temper)
  if (!person) name ??= order[round % (order.length - 1)]
  const style = school(key, drawn)
  name ??= known[key] || trades[trade]
  if (!name && distant.has(key)) name = own < 0.72 ? 'tisseur' : 'ruse'
  // Bare hands say nothing by themselves: the crowd is spread over five tempers.
  if (!name && style === 'fist') name = ['duelliste', 'vent', 'ruse', 'fauve', 'mur'][Math.floor(own * 5)]
  name ??= hands[style] || 'duelliste'
  let skill = brief.skill ?? person?.skill
  if (!(skill >= 0)) {
    if (!person) skill = 0.36 + 0.06 * Math.min(6, round)
    else if (person.character) skill = 0.6 + 0.26 * own
    else skill = level[trade] ?? 0.32
  }
  const t = { ...tempers[name], ...(brief.phase === false && tempers[name].great), id: name, skill: Math.min(1, Math.max(0, skill)), pace: brief.pace > 0 ? brief.pace : 1 }
  // A tenth either way: a habit, not another temper.
  const vary = (value, i) => value * (0.9 + 0.2 * ((own * 7919 * (i + 1)) % 1))
  t.space = vary(t.space, 1)
  t.drive = vary(t.drive, 2)
  t.guard = Math.min(0.94, vary(t.guard, 3))
  t.circle = vary(t.circle, 4) * (own > 0.5 ? 1 : -1)
  return t
}
