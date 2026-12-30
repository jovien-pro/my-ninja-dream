import { strikeFor } from '../../combos.js'
import { ultimateStyle } from '../../ultimateStyles.js'

// Every attack announces how to answer it, with a shape, a colour and a sound of
// its own. The words are for the first fights: the gesture has to be enough.
//
//   blow      guard, parry or dodge
//   breaker   goes through a guard: dodge
//   sweep     goes under a guard: jump
//   grab      ignores a guard: dodge, or hit first
//   missile   guard, parry (sends it back) or dodge
export const threats = {
  blow: { parry: true, guard: true, colour: '#ffe3b0', sign: '', cue: 'Pare', tone: 0 },
  breaker: { parry: false, guard: false, colour: '#ff8a2b', sign: 'breaker', cue: 'Esquive', tone: 196 },
  sweep: { parry: false, guard: false, colour: '#58c8ff', sign: 'sweep', cue: 'Saute', tone: 392 },
  grab: { parry: false, guard: false, colour: '#c98bff', sign: 'grab', cue: 'Frappe', tone: 262 },
  missile: { parry: true, guard: true, colour: '#ffe3b0', sign: '', cue: 'Pare', tone: 0 },
  // A technique can be turned aside or held, but it weighs on the guard.
  art: { parry: true, guard: true, colour: '#ffe3b0', sign: '', cue: 'Esquive', tone: 0 },
  // Someone heals, hardens or transforms: nothing to answer, everything to stop.
  help: { parry: false, guard: true, colour: '#8ef0b4', sign: '', cue: '', tone: 0 },
}
// One scale for everybody. A blow of the schools in combos.js is worth 10 to 38.
export const scale = { player: 0.066, foe: 0.47 }
export const perilous = (move) => !!move && !threats[move.threat || 'blow'].guard

const clone = (move, options) => ({ ...move, previous: undefined, nextMove: undefined, ...options })
const last = (key, drawn) => {
  const first = strikeFor(key, drawn, 0, false, false)
  return strikeFor(key, drawn, first.total - 1, false, false)
}

// ---------------------------------------------------------------- the player

// The branches open by the heavy button. The step already played decides which
// one, so a string is never the same button pressed until it stops.
export function branch(key, drawn, step, options = {}) {
  const base = strikeFor(key, drawn, 0, false, false)
  const end = last(key, drawn)
  const reach = Math.max(2.05, base.range)
  // Each school rewards a different exit from its normal sequence. The
  // launcher, sweep and spin still open on the same buttons for everyone.
  function finish(source, changes) {
    const hit = clone(source, changes)
    if (base.bonus !== hit.branch) return hit
    switch (hit.branch) {
      case 'launch':
        hit.duration *= .85
        hit.range += .34
        hit.damage += 3
        break
      case 'sweep':
        hit.arc = -.52
        hit.range += .56
        hit.duration *= .91
        break
      case 'whirl':
        hit.damage = Math.round(hit.damage * 1.11)
        hit.range += .65
        break
      case 'counter':
        hit.duration *= .79
        hit.range += .42
        hit.damage = Math.round(hit.damage * 1.22)
        break
      case 'charge':
        hit.range += .7
        hit.damage = Math.round(hit.damage * 1.18)
        break
      case 'heavy':
        hit.damage = Math.round(hit.damage * 1.21)
        hit.arc = .08
        hit.duration *= 1.06
        break
    }
    return hit
  }
  if (step === 1)
    return finish(base, {
      name: base.armed ? 'Fauchage' : 'Balayette', action: base.armed ? 'low' : 'lowkick', branch: 'sweep', swing: 1, step: 1, total: 1,
      turn: 0, arc: 0.05, wide: true, range: reach + 0.2, height: 1, duration: 0.42, damage: Math.round(base.damage * 1.15), force: 0.8, dive: false,
    })
  if (step === 2)
    return finish(base, {
      name: base.armed ? 'Coupe ascendante' : 'Frappe ascendante', action: base.armed ? 'rise' : 'punch', branch: 'launch', launcher: true, swing: 0,
      step: 1, total: 1, turn: 0, dive: false, damage: 12, duration: 0.425, range: Math.max(2.48, base.range), height: 1.28, arc: 0.36, force: 0.75,
    })
  if (step >= 3)
    return finish(end, {
      name: 'Tourbillon', action: base.armed ? 'circle' : 'heel', branch: 'whirl', swing: 2, step: 1, total: 1, turn: 1, arc: -1, wide: true,
      range: end.range + 0.45, duration: 0.6, damage: Math.round(end.damage * 1.12), force: 3.8, dive: false,
    })
  if (options.sprint)
    return finish(strikeFor(key, drawn, 0, false, true), {
      name: 'Charge', branch: 'charge', heavy: true, step: 1, total: 1, damage: Math.round(end.damage * 1.05), duration: 0.5, range: reach + 0.45, force: 3.4, swing: 2,
    })
  if (options.counter)
    return finish(end, {
      name: 'Contre brisant', branch: 'counter', heavy: true, counter: true, step: 1, total: 1, duration: 0.5, damage: Math.round(end.damage * 1.3),
      range: reach + 0.3, force: 3.8,
    })
  // Alone: the heavy blow. Holding the button keeps the arm drawn back.
  return finish(end, {
    name: 'Frappe lourde', branch: 'heavy', heavy: true, charge: 0, step: 1, total: 1, turn: 0, arc: 0.3, action: base.armed ? 'split' : end.action === 'double' ? 'double' : 'kick',
    duration: 0.6, damage: Math.round(end.damage * 1.02), range: reach + 0.25, force: 2.6, swing: 2, dive: false,
  })
}
export const fullCharge = 0.55

// The final gesture determines where a group is hit and how it goes flying.
// The two sizes of opponents use the same origin and facing.
const waves = {
  rush:  { radius: 7.9, arc: -.4, power: .48, push: 22, lift: 2.8 },
  orbit: { radius: 7.4, arc: -1, power: .42, push: 19, lift: 2.5 },
  rise:  { radius: 6.1, arc: -1, power: .49, push: 14, lift: 4.7 },
  bind:  { radius: 6.6, arc: -1, power: .46, push: 17, lift: 3.2, centered: true },
  break: { radius: 6.7, arc: -1, power: .52, push: 24, lift: 3.6 },
  flash: { radius: 9.2, arc: .15, power: .54, push: 23, lift: 2.3 },
}

// Footprint of the displacement of air beyond the actual limb. The contact
// inside a weapon's normal sweep is always worth its full damage. Direct
// jabs and launches stay precise even when several fighters overlap.
export function shockwave(move) {
  if (!move.action || move.finish || (move.assault && !move.closing) || move.launcher) return null
  const radius = (r) => Math.max(move.range || 0, r)
  if (move.assault) return waves[move.pattern] ?? waves.rush
  if (move.dive) return { radius: radius(3.8), arc: -1, power: 0.68 }
  if (move.air) return null
  if (move.branch === 'whirl') return { radius: radius(4.6), arc: -1, power: 0.88 }
  if (move.branch === 'cleave') return { radius: radius(5.2), arc: .16, power: .93 }
  if (move.branch === 'sweep') return { radius: radius(3.35), arc: -0.32, power: 0.82 }
  if (move.charge >= 1) return { radius: radius(4.8), arc: 0.18, power: 0.86 }
  if (move.turn && move.swing === 2) return { radius: radius(3.35), arc: -1, power: 0.7 }
  if (move.branch === 'charge' || move.branch === 'counter' || move.swing === 2)
    return { radius: radius(3.2), arc: 0.38, power: 0.68 }
  if (move.armed && ['cut', 'back', 'circle', 'cross', 'low'].includes(move.action))
    return { radius: radius(2.45), arc: 0.05, power: 0.58 }
  return null
}

// A kneeling opponent. One blow, a long preparation, no way back for either.
export function decisive(key, drawn) {
  const end = last(key, drawn)
  return clone(end, {
    name: 'Coup décisif', branch: 'finish', finish: true, heavy: true, step: 1, total: 1, turn: 0, arc: -1, action: end.armed ? 'split' : 'double',
    duration: 0.78, damage: 185, range: 3.6, height: 1.6, force: 3.8, swing: 2, dive: false, run: true,
  })
}

// Each score borrows the actual striking poses of the selected fighter. The
// timing of the cuts and the camera comes from the same clock as the contacts.
// Numbers are ground strikes, A = airborne gesture, R = rush, F = signature finish.
const scores = {
  rush:  [['R', .62], [1, .24], [0, .19], [2, .22], [1, .18], ['A0', .32], ['F', .88]],
  orbit: [[0, .65], [1, .36], ['A1', .4], [2, .26], ['R', .27], ['F', .92]],
  rise:  [[0, .62], ['A0', .44], [1, .28], ['A1', .45], ['A2', .99]],
  bind:  [[1, .72], [0, .44], [2, .54], ['F', 1.03]],
  break: [['R', .68], [1, .45], ['A0', .49], ['F', 1.02]],
  flash: [['R', .56], [1, .26], ['R', .25], ['A1', .34], [0, .19], ['F', .93]],
}
// Different ways of getting to the same camera mark. Keep the anticipation
// and the final follow-through long, even for the fastest close fighters.
const solos = {
  __proto__: null,
  sasuke: [['R', .58], [1, .24], ['A1', .4], ['R', .22], ['F', 1.02]],
  sakumo: [[0, .61], ['R', .26], ['A0', .21], [1, .29], ['R', .18], ['F', .98]],
  kakashi: [[1, .61], ['R', .25], [2, .23], ['A1', .44], ['F', .94]],
  hinata: [[0, .61], [1, .22], [2, .21], ['A1', .36], [0, .18], [1, .19], ['F', .93]],
  neji: [[1, .59], [0, .2], [1, .19], [2, .21], [0, .18], [1, .2], ['F', .95]],
  lee: [['R', .61], ['A0', .38], [1, .23], ['A1', .36], [2, .22], ['A2', .99]],
  itachi: [[0, .72], ['A1', .46], [1, .28], [0, .24], ['F', 1.02]],
  shikamaru: [[0, .74], [2, .53], ['R', .34], ['F', 1.06]],
  tsunade: [[1, .68], [0, .34], ['A0', .49], ['A2', 1.08]],
  madara: [[0, .62], ['A1', .5], [2, .35], ['R', .29], ['F', .98]],
  zabuza: [['R', .74], [2, .31], ['A1', .54], ['F', 1.1]],
  minato: [['R', .59], [1, .23], ['R', .2], [0, .23], ['R', .19], ['A0', .27], ['F', .87]],
  kurama: [[0, .7], ['R', .42], [1, .32], [2, .37], ['F', 1.06]],
}
export function assault(key, drawn) {
  const style = ultimateStyle(key), score = solos[key] ?? scores[style.pattern]
  const total = score.length
  let time = 0
  return score.map(([part, beat], i) => {
    const high = typeof part === 'string' && part[0] === 'A'
    const closing = i + 1 === total
    const source = part === 'F' ? last(key, drawn) :
      strikeFor(key, drawn, high ? Number(part[1]) : part === 'R' ? 0 : part, high, part === 'R')
    const duration = beat * Math.max(.91, Math.min(1.11, .8 + source.duration * .48))
    const cue = time
    time += duration
    return clone(source, {
      name: closing ? style.name : source.name, assault: true, closing, pattern: style.pattern, element: style.element,
      cue, duration, step: i + 1, total, swing: closing ? 2 : i % 2,
      damage: closing ? 244 : 206 / (total - 1), force: closing ? 3.8 : 0.2,
      range: 5.05, height: 1.7, arc: -1, run: false, rush: !i, air: false, dive: false,
      turn: part === 'A1' || (closing && style.pattern === 'orbit') ? 1 : source.turn && duration > .4 ? source.turn : 0,
    })
  })
}

// ------------------------------------------------------------- the opponents

const guardCost = (damage) => Math.round(12 + damage * 0.95)

// Seconds of warning before the first gesture leaves, for an average fighter.
const warning = { string: 0.35, heavy: 0.4, breaker: 0.46, sweep: 0.38, grab: 0.38, lunge: 0.3, leap: 0.3, throw: 0.4, fall: 0.3 }
export const nearKinds = ['string', 'heavy', 'breaker', 'sweep', 'grab']

// An attack is a list of blows. `hold` keeps the arm drawn back before a blow
// leaves, which is what makes its rhythm readable, and sometimes deceiving.
export function attack(kind, { key, drawn, profile, random = Math.random, wary = 0, follow = false }) {
  const { skill, tempo, pace } = profile
  const slow = tempo / pace
  const chance = (p) => random() < p
  const first = strikeFor(key, drawn, 0, false, false)
  const end = last(key, drawn)
  const power = (0.76 + 0.44 * skill) * (profile.might ?? 1)
  const dress = (move, options) => {
    const blow = clone(move, { threat: 'blow', hold: 0, turn: move.turn, ...options })
    blow.damage = Math.max(3, blow.damage * scale.foe * power)
    blow.cost = options.cost ?? guardCost(blow.damage)
    return blow
  }
  const delayed = () => (chance(profile.delay * (0.4 + 0.6 * skill) + 0.18 * wary) ? 0.16 + 0.24 * random() : 0)
  const blows = []
  const plan = { kind, blows, tell: warning[kind] * (1.24 - 0.4 * skill) * slow, armour: 0, speed: 1 }
  if (follow) plan.tell *= 0.72
  if (kind === 'string') {
    const [lo, hi] = profile.chain
    const n = Math.max(1, Math.min(first.total, Math.round(lo + (hi - lo) * Math.min(1, random() * 0.75 + 0.45 * skill))))
    for (let i = 0; i < n; i++) {
      const move = strikeFor(key, drawn, i, false, false)
      const closing = i === n - 1
      blows.push(dress(move, {
        step: i + 1, total: n, duration: Math.max(0.37 - 0.05 * skill, move.duration * 1.1) * slow, hold: i ? delayed() : 0,
        // A shorter string borrows its last blow from the start of the school.
        force: closing ? Math.max(1.6, move.force) : move.force, closing,
      }))
    }
    plan.armour = profile.grit
    // The last blow of a skilled fighter may be the one that asks for another answer.
    if (n > 1 && skill > 0.45 && chance(0.16 + 0.2 * skill * (0.4 + wary))) {
      const twist = chance(0.55) ? 'sweep' : 'breaker'
      const extra = attack(twist, { key, drawn, profile, random, wary }).blows[0]
      extra.step = extra.total = n
      extra.hold += 0.12
      blows[n - 1] = extra
    }
  } else if (kind === 'heavy') {
    blows.push(dress(end, {
      name: end.armed ? 'Coup appuyé' : 'Coup puissant', step: 1, total: 1, heavy: true, turn: 0, arc: 0.34, action: end.armed ? 'split' : end.action === 'double' ? 'double' : 'kick',
      duration: 0.62 * slow, hold: 0.2 + delayed(), damage: Math.max(end.damage, 27) * 1.14, range: end.range + 0.2, force: 3.6, closing: true,
    }))
    plan.armour = profile.armour
  } else if (kind === 'breaker') {
    blows.push(dress(end, {
      name: 'Brise-garde', threat: 'breaker', step: 1, total: 1, heavy: true, turn: 0, arc: 0.4, action: end.armed ? 'split' : 'double',
      duration: 0.72 * slow, hold: 0.27 + delayed() * 0.6, damage: Math.max(end.damage, 28) * 1.24, range: end.range + 0.15, force: 3.8, closing: true,
    }))
    plan.armour = Math.max(1, profile.armour)
  } else if (kind === 'sweep') {
    blows.push(dress(first, {
      name: first.armed ? 'Fauchage' : 'Balayette', threat: 'sweep', step: 1, total: 1, turn: first.armed ? 0 : 1, arc: -0.3, action: first.armed ? 'low' : 'lowkick',
      duration: 0.56 * slow, hold: 0.16, damage: 24, range: Math.max(2.35, first.range + 0.35), height: 0.46, force: 1.4, trip: true, closing: true, swing: 1,
    }))
  } else if (kind === 'grab') {
    blows.push(dress(first, {
      name: 'Saisie', threat: 'grab', step: 1, total: 1, turn: 0, arc: 0.45, action: first.armed ? 'hook' : 'both', duration: 0.54 * slow, hold: 0.2,
      damage: 32, range: 1.86, force: 5.2, trip: true, closing: true, swing: 2,
    }))
  } else if (kind === 'lunge') {
    const run = strikeFor(key, drawn, 0, false, true)
    blows.push(dress(run, { step: 1, total: 1, duration: Math.max(0.4, run.duration * 1.15) * slow, damage: run.damage + 5, range: run.range + 0.15, force: 3, closing: true, rush: true }))
    if (chance(0.3 + 0.45 * skill) && first.total > 2)
      blows.push(dress(strikeFor(key, drawn, 1, false, false), { step: 2, total: 2, duration: 0.42 * slow, hold: delayed(), closing: true, force: 1.8 }))
    blows[0].total = blows.length
    plan.speed = 1.55
  } else if (kind === 'leap') {
    const dive = strikeFor(key, drawn, 2, true, false)
    blows.push(dress(dive, {
      step: 1, total: 1, dive: true, air: true, duration: 0.86 * slow, damage: Math.max(26, dive.damage), range: Math.max(2, dive.range - 0.2), height: 1.5, force: 3.4, heavy: true, closing: true,
    }))
  } else if (kind === 'fall') {
    // Over the one who followed them into the air, at the top of their own turn.
    const turn = strikeFor(key, drawn, 1, true, false)
    blows.push(dress(turn, {
      name: 'Contre-chute', step: 1, total: 1, action: turn.armed ? turn.action : 'heel', air: true, dive: false, duration: 0.46 * slow, damage: Math.max(21, turn.damage), range: Math.max(2.9, turn.range + 0.5), height: 2.2, arc: 0.1, force: 3, closing: true,
    }))
  }
  // Whoever walks into the opening of the first one meets the second.
  if ((kind === 'heavy' || kind === 'breaker') && chance((profile.again ?? 0) * (0.45 + 0.55 * skill))) {
    const [b] = blows
    blows.push({ ...b, name: b.armed ? 'Coup de revers' : 'Coup de retour', threat: 'blow', step: 2, action: b.armed ? 'circle' : 'back', arc: 0.1, hold: 0.2 + 0.12 * random(), duration: b.duration * 0.9, damage: b.damage * 0.72, swing: 1, range: b.range + 0.3 })
    Object.assign(b, { total: 2, closing: false })
    blows[1].total = 2
  }
  // A feint shows the arm, stops, and keeps the player waiting for nothing.
  plan.feint = !follow && kind !== 'leap' && kind !== 'lunge' && kind !== 'fall' && skill > 0.32 && chance(profile.feint * (0.35 + 0.65 * skill) + 0.22 * wary)
  // A turning blow reads its spin from the clock of the gesture: its pause goes
  // into the warning instead of stretching the turn.
  for (const [i, blow] of blows.entries())
    if (blow.turn && blow.hold) {
      if (!i) plan.tell += blow.hold
      blow.hold = 0
    }
  // What follows arrives before a player hit by the first blow can move again,
  // unless the arm is held back on the way. The third one can always be answered.
  for (let i = 0; i < Math.min(2, blows.length - 1); i++) blows[i].link = 0.17 * blows[i].duration + 0.45 * blows[i + 1].duration
  plan.name = blows[0]?.name || ''
  plan.reach = blows[0]?.range ?? 0
  return plan
}
