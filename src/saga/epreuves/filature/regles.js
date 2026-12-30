// The rules of the tail, without a single mesh, so that they can be tested and
// tuned alone. Metres and seconds.
const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))

export const normal = {
  near: 6, far: 32, lost: 7,
  // Metres he walks, out of reach, while the hero stays on one spot, before he counts as far.
  idle: 48,
  gaze: { length: 20, angle: 1.15 },
  every: [10, 15], warn: 1.8, look: 2.2, grace: 0.35,
  rate: 0.4, close: 0.3, front: 0.14, ease: 0.05,
  // What hides: a group within `blend` metres, a wall, a roof, or not moving.
  blend: 2.7, groups: 1, roofs: true, still: false, rubble: 0,
  // What is heard: a sprint within `splash`, a leaf heap within `crunch`.
  splash: 0, crunch: 0,
  gust: null, beam: 0, compass: Infinity, crumbs: true, tracks: false,
  pace: 2.7,
}
// Each twist changes what the player must do, not only what he sees.
export const twistRules = {
  brume: { far: 22, gaze: { length: 11, angle: 1.3 }, compass: 13 },
  pluie: { splash: 15, blend: 3.8, crumbs: false },
  vent: { gust: { every: 15, warn: 1.6, last: 4.2 } },
  sable: { far: 44, every: [3.6, 5.2], tracks: true },
  feuilles: { crunch: 14 },
  eboulement: { groups: 0.45, rubble: 7 },
  crue: { still: true, rate: 0.52, pace: 2.3 },
  tour: { roofs: false, beam: 4.6 },
}
export function rulesFor(twist, tries = 0) {
  const own = twistRules[twist], r = { ...normal, ...own, gaze: { ...normal.gaze, ...own?.gaze } }, ease = Math.min(3, tries)
  r.twist = own ? twist : null
  r.ease += 0.02 * ease
  r.near -= 0.6 * ease
  r.far += 3 * ease
  r.lost += 2 * ease
  r.warn += 0.4 * ease
  r.rate *= 0.8 ** ease
  r.close *= 0.8 ** ease
  r.front *= 0.8 ** ease
  return r
}

// The habit of turning round. Never without its warning, whatever wakes it.
//   'calme' -> 'signe' (rules.warn) -> 'regard' (rules.look) -> 'calme'
export function eyes(rules, luck) {
  let state = 'calme', left = luck.range(...rules.every), whole = left, reason = null
  const enter = (next, seconds) => {
    state = next
    left = whole = seconds
    return next
  }
  return {
    get state() { return state },
    get k() { return clamp(1 - left / whole) },
    get left() { return left },
    get reason() { return reason },
    alert(why) {
      if (state !== 'calme' || left < 0.3) return false
      left = 0.01
      reason = why
      return true
    },
    // No look for a while: a scene is playing.
    hush(seconds) {
      if (state !== 'calme') enter('calme', seconds)
      left = whole = Math.max(left, seconds)
    },
    update(dt, held = false) {
      if (held && state === 'calme') return null
      left -= dt
      if (left > 0) return null
      if (state === 'calme') return enter('signe', rules.warn)
      if (state === 'signe') return enter('regard', rules.look)
      reason = null
      return enter('calme', luck.range(...rules.every))
    },
  }
}

// How much the Hat suspects, 0 to 1, and why.
//   v: { gap, seen, front, hidden, moving, free }  free: no rule applies now
export function suspicion(rules) {
  let level = 0, peak = 0, away = 0, exposed = 0, faced = 0, tight = 0, passing = 0, counted = false, cause = 'vu', seen = 0
  const raise = (amount, why) => {
    level = clamp(level + amount)
    peak = Math.max(peak, level)
    if (amount > 0) cause = why
  }
  return {
    get level() { return level },
    get peak() { return peak },
    get seen() { return seen },
    get away() { return clamp(away / rules.lost) },
    noise(amount, why = 'bruit') { raise(amount, why) },
    calm(k) { level = Math.min(level, k) },
    update(dt, v) {
      let warn = null, up = 0
      const { gap } = v
      if (v.free) {
        level = Math.max(0, level - rules.ease * dt)
        away = 0
        return { level, warn: null, failed: null }
      }
      // In a flood only what moves is noticed: a still hero is a post.
      const veiled = v.hidden || (rules.still && !v.moving), caught = v.seen && !veiled && gap < rules.gaze.length
      if (caught) {
        exposed += dt
        if (exposed > rules.grace) {
          up += rules.rate * (1.25 - 0.5 * clamp(gap / rules.gaze.length)) * (rules.still ? 1.2 : 1)
          raise(up * dt, 'vu')
          if (!counted && exposed > rules.grace + 0.3) {
            counted = true
            seen++
          }
        }
        warn = 'vu'
      } else if (!v.seen) {
        exposed = 0
        counted = false
      }
      if (gap >= rules.near) tight = Math.max(0, tight - dt)
      // A street that folds back brings him to us: whoever steps aside and lets
      // him go by has done nothing wrong.
      passing = v.front && gap < 9 ? 3 : Math.max(0, passing - dt)
      if (!veiled && gap < rules.near && !(passing > 0 && (v.front || gap > 1.2))) {
        // Half a second of mercy: he may be the one who came closer.
        tight += dt
        warn ??= 'pres'
        if (tight > 0.6) {
          up += rules.close
          raise(rules.close * dt, 'pres')
        }
      } else if (!veiled && v.front && gap < 9) {
        // He turns a corner towards you: a moment to step aside comes first.
        faced += dt
        warn ??= 'devant'
        if (faced > 1.4) {
          up += rules.front
          raise(rules.front * dt, 'devant')
        }
      } else faced = Math.max(0, faced - dt)
      if (gap > rules.far) {
        away += dt
        warn ??= 'loin'
      } else away = Math.max(0, away - dt * 2)
      if (!up) level = Math.max(0, level - rules.ease * dt)
      return { level, warn, failed: level >= 1 ? cause : away >= rules.lost ? 'loin' : null }
    },
  }
}

// Three habits betray someone better than a cape. Every look-alike gets one or
// two right, and at least one wrong.
export const manies = ['lanternes', 'caillou', 'air']
export function habits(luck) {
  return { pied: luck.pick(['gauche', 'droit']), miettes: 'galette', manie: luck.pick(manies) }
}
export function lookalikes(own, luck) {
  const other = manies.filter((m) => m !== own.manie), wrong = own.pied === 'gauche' ? 'droit' : 'gauche'
  const list = luck.shuffle([
    { ...own, vrai: true },
    { pied: wrong, miettes: own.miettes, manie: null, vrai: false, qui: 'comedien' },
    { pied: own.pied, miettes: null, manie: luck.pick(other), vrai: false, qui: 'egare' },
  ])
  return list
}
// What tells a look-alike apart from the real one.
export const differences = (a, own) => ['pied', 'miettes', 'manie'].filter((k) => a[k] !== own[k])

// The dance of the chairs: pairs of places that swap, faster and faster.
export function shuffle(luck, count = 7) {
  const out = []
  let last = ''
  while (out.length < count) {
    const pair = luck.pick([[0, 1], [1, 2], [0, 2]])
    if (pair.join() === last) continue
    last = pair.join()
    out.push(pair)
  }
  return out
}
export const swapTime = (i, tries = 0) => Math.max(1.05, 1.9 - i * 0.13) + 0.25 * Math.min(3, tries)

// A group ambles, a hurried queue runs as fast as the one it follows.
export const queueSpeed = (gap, sprint) => (gap < 5.5 ? 0 : clamp((gap - 5) * 1.5, 0, sprint ? 9.6 : 5.4))

// The notes of the whole trial. Kept between phases in run.filature.
export function memory(run) {
  return (run.filature ??= {
    tries: {}, stage: {}, start: {}, habits: null, said: [], why: null, notes: [], seen: 0, wrong: 0, bumps: 0, dodged: 0,
    roofs: 0, hides: 0, close: 0, tail: null, heard: 0, spoken: 0, caught: 0, street: null,
  })
}
// Out of 100. Ears and eyes count more than speed.
export function points(run) {
  const m = memory(run), heard = m.spoken ? m.heard / m.spoken : 1
  return Math.max(0, Math.round(100 - 7 * Math.min(8, m.seen) - 13 * m.wrong - 4 * Math.min(4, m.bumps) - 16 * (run.failures ?? 0)
    - 40 * (1 - heard) - 5 * (3 - Math.min(3, m.notes.length)) + (m.tail === 'piege' ? 4 : 0)))
}
export function medals(run) {
  const p = points(run)
  if (p >= 80 && !(run.failures > 0)) return 3
  return p >= 48 ? 2 : 1
}
// Which pages of the notebook are worth reading aloud, the most telling first.
export function report(run) {
  const m = memory(run), out = []
  if (run.failures >= 2) out.push(['echecs', run.failures])
  if (m.bumps) out.push(['melon', m.bumps])
  if (m.roofs > 12) out.push(['toits', Math.round(m.roofs)])
  if (m.wrong) out.push(['erreur', m.wrong])
  if (m.seen >= 4) out.push(['vu', m.seen])
  if (m.hides >= 5) out.push(['groupes', m.hides])
  if (m.dodged >= 6 && !m.bumps) out.push(['esquive', m.dodged])
  if (m.close > 9) out.push(['pres', Math.round(m.close)])
  if (!m.seen) out.push(['fantome', 0])
  out.push(['poireau', 0])
  return out
}
