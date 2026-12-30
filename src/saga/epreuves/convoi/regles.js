// Rules of the convoy, without a mesh nor a street: everything a test can
// check alone, and every number one may want to tune.
export const load = 6 // crates on the list. The seventh is nobody's business.
export const troubles = { linge: 'rouge', paves: 'rouge', oies: 'bleu', noce: 'bleu' }
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x))

// What each twist changes. Never only the look.
const bends = {
  feuilles: () => ({ ambush: 0.45, need: 3 }), // thieves wait under the leaves, wheels slide
  sable: (r) => ({ pace: r.pace * 0.45, push: 2.4, crank: 1.6, roll: 0.86 }), // the cart only moves well when pushed
  eboulement: () => ({ rubble: 2, rocks: 1 }), // the road itself has to be cleared
  vent: () => ({ gust: 7.5, surge: 0.24 }), // the load leans everywhere, not only on the cobbles
  brume: () => ({ leash: 6, sight: 20 }), // the driver only follows what he sees
  pluie: (r) => ({ fade: 0.065, slick: 0.7, pace: r.pace * 0.9, roll: 1.07 }), // wet wood slips: from the hub, and from the hands of whoever runs with it
  crue: () => ({ drift: 0.9 }), // a fallen crate sails away
  tour: (r) => ({ extra: 1, pace: r.pace * 1.16, patience: r.patience * 0.75 }), // a lookout calls more thieves, the curfew presses
}
export const bent = Object.keys(bends)

export function tune(twist, tries = 0) {
  const ease = Math.min(2, tries)
  const r = {
    ease,
    leash: 11, // metres the driver lets you go ahead
    pace: 1.8, push: 0,
    patience: 40 + ease * 12,
    keep: ease > 1 ? 2 : 3, // crates below which the phase is lost
    lean: 0.42 - ease * 0.07, // speed at which the load tips
    faults: 2 + ease, // clumsy bows before the family takes a crate
    thief: 4.7 - ease * 0.45, ambush: 1, extra: 0, sight: Infinity,
    hold: 8 - ease, fade: 0, slick: 0,
    beat: 0.5 + ease * 0.12, // tolerance on the lever, in seconds
    count: 5 + ease * 2, // seconds of honour before the last assault
    roll: 1 - ease * 0.07, surge: 0, crank: 0.9,
    hits: 3 + ease, need: 2,
    gust: 0, rubble: 0, rocks: 0, drift: 0,
  }
  return Object.assign(r, bends[twist]?.(r))
}

// The load tips towards `lean` (-1 left, 1 right) until someone holds that side.
export function sway(a, { lean = 0, side = 0, dt, rate }) {
  const helped = lean !== 0 && side === lean
  if (!lean || helped) {
    const next = a - Math.sign(a) * Math.min(Math.abs(a), dt * (helped ? 1.5 : 0.8))
    return { a: next, fell: false, held: helped && Math.abs(next) < 0.05 }
  }
  const next = a + lean * rate * dt
  return Math.abs(next) >= 1 ? { a: 0, fell: true, held: false } : { a: next, fell: false, held: false }
}

// One gong: bow. Two gongs: dance. The first two are bows, so that the third surprises.
export function ceremony(count, luck) {
  const out = Array.from({ length: count }, (_, i) => (i < 2 ? 'salut' : luck.chance(0.5) ? 'danse' : 'salut'))
  if (count > 2) out[2] = 'danse'
  if (count > 4 && !out.slice(3).includes('salut')) out[4] = 'salut'
  return out
}
// moved: metres during the gesture, jumped: feet left the ground
export const polite = (kind, { moved, jumped }) => (kind === 'salut' ? moved < 1.1 && !jumped : jumped || moved > 2.4)

// The count on the lever: three beats, then one of the thieves shows he knows a fourth.
export const beats = (good) => (good < 2 ? 3 : 4)
// A landing on the lever, `late` seconds after the beat (or before, if negative).
export const heave = (late, window) => (Math.abs(late) <= window ? 0.21 : 0.08)

// Runaway speed. progress: 0 to 1 over both laps. Never gentle, always slower than a runner.
export function runaway(progress, rule, { slowed = 0, time = 0 } = {}) {
  const v = (4.2 + 2.3 * clamp(progress)) * rule.roll
  return v * (1 + rule.surge * Math.sin(time * 0.9)) * (slowed > 0 ? 0.55 : 1)
}
// Obstacles of a lap of `length` metres: places, and what waits there each time.
const first = ['gens', 'barils', 'barriere', 'mamie', 'gens', 'barils', 'gens', 'barriere']
const second = ['foule', 'barils', 'zele', 'mamie', 'vitre', 'barils', 'foule', 'zele']
export function course(length, rule = {}, gap = 31) {
  const list = [], n = Math.max(4, Math.min(8, Math.floor((length - 30) / gap) + 1))
  const step = Math.min(gap + 4, (length - 34) / Math.max(1, n - 1))
  for (let lap = 0; lap < 2; lap++) for (let i = 0; i < n; i++) {
    const u = 26 + i * step
    list.push({ lap, slot: i, u, s: lap * length + u, kind: (lap ? second : first)[i] })
    if (rule.rocks && i % 3 === 1 && step > 20) list.push({ lap, slot: i, u: u + step / 2, s: lap * length + u + step / 2, kind: 'rocher' })
  }
  return list.sort((a, b) => a.s - b.s)
}
// Last road: the driver drags both feet, each makeshift brake takes more away.
export const dragged = (rule, brakes) => Math.max(2.3, 4.3 * rule.roll - brakes * 0.65)
// Speed at which one still stops within `left` metres.
export const braking = (left) => Math.sqrt(1.6 * Math.max(0, left))
// How the last metres end. brakes: makeshift brakes pulled. brave: someone stood in front.
export function finish({ brakes = 0, brave = false, need = 2 }) {
  if (brakes < need) return { stopped: false, cake: false }
  return { stopped: true, cake: !!brave }
}

export function medals(run) {
  const c = run?.convoi ?? {}
  const left = c.crates ?? 0, lost = run?.failures ?? 0
  if (left >= 5 && lost === 0 && (c.hits ?? 0) <= 1 && !c.innocents && c.cake) return 3
  if (left >= 3 && lost <= 2) return 2
  return 1
}

// The cargo comes as plain words, a name or an id. Everything below makes it
// speakable: « les archives du relais » gives « aux archives », « des archives ».
const vowel = /^[aeiouyàâéèêëîïôöûüœ]/i
const article = /^(les|le|la|mon|ma|mes|ton|ta|tes|son|sa|ses|notre|nos|votre|vos|leurs|leur|ces|cette|cet|ce)\s+/i
export function label(cargo, people = {}) {
  const raw = String(people[cargo]?.name ?? cargo?.name ?? cargo ?? '').trim().replaceAll('\'', '’') || 'les caisses du relais'
  if (/^l’/i.test(raw)) return 'l’' + raw.slice(2)
  const a = raw.match(article)
  if (a) return a[1].toLowerCase() + ' ' + raw.slice(a[0].length)
  const some = raw.match(/^(une|un|des|de la|de l’|du)\s*/i)
  if (some) {
    const rest = raw.slice(some[0].length), kind = some[1].toLowerCase()
    if (kind === 'des') return 'les ' + rest
    if (vowel.test(rest)) return 'l’' + rest
    return (kind === 'une' || kind.startsWith('de l') ? 'la ' : 'le ') + rest
  }
  if (/^(deux|trois|quatre|cinq|six|sept|huit|neuf|dix|onze|douze|vingt|trente|cent|mille|\d+)\s/i.test(raw)) return 'les ' + raw[0].toLowerCase() + raw.slice(1)
  if (/^\p{Lu}/u.test(raw)) return raw
  return 'le chargement ' + of(raw)
}
export const many = (name) => /^(les|mes|tes|ses|nos|vos|leurs|ces)\s/.test(name)
export function of(name) {
  if (name.startsWith('les ')) return 'des ' + name.slice(4)
  if (name.startsWith('le ')) return 'du ' + name.slice(3)
  return (vowel.test(name) ? 'd’' : 'de ') + name
}
export function to(name) {
  if (name.startsWith('les ')) return 'aux ' + name.slice(4)
  if (name.startsWith('le ')) return 'au ' + name.slice(3)
  return 'à ' + name
}
// {cargo} {Cargo} {de} {a}, and <singular|plural> for what agrees with it.
export function fill(text, name) {
  return text
    .replaceAll('{cargo}', name).replaceAll('{Cargo}', name[0].toUpperCase() + name.slice(1))
    .replaceAll('{de}', of(name)).replaceAll('{a}', to(name))
    .replace(/<([^|>]*)\|([^>]*)>/g, (_, one, more) => (many(name) ? more : one))
}
