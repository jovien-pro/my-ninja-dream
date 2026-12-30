import { clamp } from '../../geo.js'
import { nearKinds } from './strikes.js'
import { favourite } from './signatures.js'

// Decisions only. Nothing here knows about positions on screen, bodies or time
// steps, so a whole fight can be replayed from the same sequence of numbers.
//
// The memory is what keeps a trick from working for ever: strings the player
// repeats are read, and the answers they prefer decide what comes next.
export function mind(profile, random = Math.random) {
  let { skill } = profile
  const chance = (p) => random() < p
  const habits = { guard: 0, parry: 0, dodge: 0, jump: 0 }
  const chains = []
  let lastKind = '',
    repeats = 0,
    fury = 0,
    warned = 0
  const lean = (name, n = 0.24) => {
    for (const k in habits) habits[k] = k === name ? habits[k] + (1 - habits[k]) * n : habits[k] * (1 - n * 0.55)
  }
  // How often the last strings of the player looked like this one, 0 to 1.
  const likeness = (sign) => {
    if (chains.length < 2 || !sign) return 0
    let n = 0
    for (let i = chains.length - 1; i >= 0 && i > chains.length - 4; i--) if (chains[i].startsWith(sign)) n++
    return n / 3
  }
  // The same whole string again and again: 0 fresh, 1 three times in a row.
  const worn = () => {
    let n = 0
    while (n < 3 && n < chains.length && chains.at(-1 - n) === chains.at(-1)) n++
    return n < 2 ? 0 : n / 3
  }
  // Share of the last strings that were exactly this one. Two are not a habit.
  const habit = (sign) => clamp((chains.filter((s) => s === sign).length - 1) / 3)
  return {
    get profile() { return profile },
    // Another temper in the middle of a fight. What was learnt stays learnt.
    adopt(next) {
      profile = next
      skill = next.skill
    },
    habits,
    get fury() { return fury },
    // At half life a fighter changes pace: they strike more and wait less.
    rise() { fury = 1 },
    // The player answered an attack: 'guard', 'parry', 'dodge', 'jump'.
    learn: lean,
    // A finished string, written with its buttons: 'UUU', 'UUY', 'Y'…
    string(sign) {
      if (!sign) return
      chains.push(sign)
      if (chains.length > 6) chains.shift()
    },
    likeness,
    // The string they close most often, the latest one when nothing stands out.
    get habit() {
      const n = {}
      let best = ''
      for (const s of chains) {
        const k = favourite(s)
        n[k] = (n[k] || 0) + 1
        if (!best || n[k] >= n[favourite(best)]) best = s
      }
      return best
    },
    get worn() { return worn() },
    // They have made the player pay for it: one of these strings is forgotten.
    forgive() { chains.pop() },
    get read() { return Math.max(0, ...['U', 'Y'].map(likeness)) },

    // Seconds before the next attack.
    pause(crowd = 1) {
      const calm = 1.5 - 0.82 * skill
      return ((calm / (profile.drive * (1 + 0.35 * fury))) * (0.7 + 0.6 * random()) * (1 + 0.35 * (crowd - 1))) / profile.pace
    },
    // Seconds the arms stay down after an attack. This is the player's turn.
    breath(heavy) {
      return (profile.breath * (1.2 - 0.42 * skill) * (heavy ? 1.22 : 1)) / Math.sqrt(profile.pace)
    },
    // Out of a string: cover up, or answer at once.
    covers: () => chance(clamp(0.18 + 0.42 * skill + 0.45 * profile.guard, 0, 0.92)),
    snaps: () => chance(clamp((0.1 + 0.5 * skill) * profile.drive * 0.7)),
    latency() { return (0.35 - 0.17 * skill + 0.05 * (random() - 0.5)) / Math.sqrt(profile.pace) },
    // Whether the guard goes up for the next instants.
    raises({ hurt = 0, near = true } = {}) {
      return near && chance(clamp(profile.guard * (0.62 + 0.38 * skill) * (1 - 0.3 * fury) + 0.16 * hurt, 0, 0.94))
    },
    // A blow of the player has been seen in time. heavy: they are drawing back.
    // sign: buttons of the current string.
    react({ heavy = false, sweep = false, sign = '', guarding = false }) {
      const known = Math.max(0.55 * likeness(sign), chains.at(-1)?.startsWith(sign) ? worn() : 0) * (0.3 + 0.7 * skill)
      const wit = 0.4 + 0.6 * skill
      // The blow that opens every guard is also the easiest one to wait for.
      const used = habit(sign) * (0.35 + 0.65 * skill)
      if (sweep) return chance(0.12 + 0.72 * Math.max(known, used)) ? 'jump' : ''
      if (heavy) {
        if (chance(profile.slip * wit * 1.5 + 0.55 * Math.max(known, used))) return 'slip'
        // Someone who strikes fast enough can still beat a slow blow.
        if (!guarding && chance((0.12 + 0.12 * profile.drive) * wit)) return 'strike'
        return ''
      }
      if (chance(profile.parry * wit * 0.62 + 0.5 * known)) return 'parry'
      if (chance(profile.slip * wit * 0.55)) return 'slip'
      return chance((0.22 + 0.78 * profile.guard) * wit + 0.35 * known) ? 'guard' : ''
    },
    // Blows absorbed on the guard before the next one is turned aside.
    get patience() { return Math.max(1, profile.answer + (skill < 0.28 ? 2 : skill < 0.42 ? 1 : 0) - Math.round(1.5 * worn() * skill)) },
    // Clean blows in a row before breaking away. A repeated string shortens it.
    get poise() { return Math.max(2, profile.poise - Math.round(likeness('U') * 1.6 * skill) + (skill < 0.28 ? 2 : skill < 0.42 ? 1 : 0)) },

    // What to do now. `art(d)` tells whether a technique is ready at this range.
    choose({ d, art = false, throws = true, canGrab = true, canLeap = true, near = 1.4, player = {}, first = false, thirst = 0 }) {
      const { deck } = profile
      const wit = 0.25 + 0.75 * skill
      const w = {}
      const gap = Math.max(0, d - near)
      const reach = gap < 1.7 ? 1 : gap < 3.6 ? 0.72 : 0.3
      for (const kind of nearKinds) w[kind] = deck[kind] * reach
      w.lunge = gap < 1.1 ? 0 : gap < 6.8 ? deck.lunge * 1.3 : deck.lunge * 0.4
      w.leap = !canLeap || gap < 1.4 || gap > 6.2 ? 0 : deck.leap * 1.2
      w.throw = !throws || gap < 2.2 ? 0 : deck.throw * (gap > 4 ? 1.3 : 0.8)
      w.art = art ? deck.art * (gap > 2.2 ? 1.25 : 0.55) * (first ? 1.5 : 1) * (1 + 7 * thirst) : 0
      if (!canGrab) w.grab = 0
      // Beginners show few tricks. Everyone keeps something for later.
      if (skill < 0.2) w.breaker = w.grab = 0
      if (skill < 0.12) w.sweep = 0
      if (first) w.breaker = w.grab = 0
      const { guard, parry, dodge, jump } = habits
      w.breaker *= 1 + wit * (2.4 * guard + 1.4 * parry)
      w.grab *= 1 + wit * (2 * guard + 0.6 * parry - 0.5 * dodge)
      w.sweep *= 1 + wit * (0.8 * guard + 1.1 * dodge - 0.7 * jump)
      w.heavy *= 1 + wit * (0.7 * dodge + 0.4 * parry)
      if (player.guarding) w.breaker *= 1.4
      if (player.healing || player.casting) w.lunge *= 2.2
      if (repeats > 0 && lastKind) w[lastKind] *= repeats > 1 ? 0.15 : 0.5
      let total = 0
      for (const k in w) total += w[k] = Math.max(0, w[k])
      if (!total) return 'string'
      let pick = random() * total
      let kind = 'string'
      if (w.art && thirst >= 1) kind = 'art'
      else for (const k in w) if ((pick -= w[k]) <= 0) {
        kind = k
        break
      }
      repeats = kind === lastKind ? repeats + 1 : 1
      lastKind = kind
      return kind
    },
    // Doubt sown by a player who answers everything: more feints, more delays.
    get wary() { return clamp(Math.max(habits.parry, habits.dodge) * 1.2 - 0.25) * (0.25 + 0.75 * skill) },
    // True once per fight each time the player keeps repeating the same string.
    caught(time) {
      if (warned > time || likeness(chains.at(-1)) < 1 || skill < 0.25) return false
      warned = time + 14
      return true
    },
  }
}
