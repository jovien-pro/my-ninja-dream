import { clamp, sin, PI } from '../../geo.js'
import { ease } from '../../strikeMotion.js'

// Eight schools, eight gestures. Each one is shown early, comes back every ten
// seconds or so, can be told from the others from afar, and has one weak point that
// is worth more than anything else during it. foe.js lends its legs and its arms
// through `c`; the bodies are in poses.js; nothing here knows about the screen.
//
//   first, every   seconds before the first one, then between two of them
//   from, to       distances at which it can begin
//   flaw           what answers it, for the lessons and for the signs
//   lead           how an armed hand is held meanwhile: the start of that cut
//   tick           moves them; ends by c.strike(), c.tired() or c.end()
//   stop           what still breaks it once the arm is drawn, before the blow leaves
//   met            a blow of the player lands on it: 'guard' swallowed, 'parry' turned,
//                  'swap' gone, 'flit' gone and already behind, 'flaw' the weak point, '' an ordinary blow
const strong = (blow) => blow.through || (blow.branch === 'heavy' && blow.charge > 0.5)

// What the player closes their strings with, and what a mirror makes of it.
export const favourite = (sign) => (!sign || !sign.endsWith('Y') ? 'light' : ['heavy', 'sweep', 'launch'][sign.length - 1] ?? 'whirl')
export const habitOf = (blow) => blow.sweep ? 'sweep' : blow.launch ? 'launch' : blow.branch === 'whirl' ? 'whirl' : blow.heavy && blow.branch ? 'heavy' : 'light'
const copies = {
  light: ['string', { name: 'Miroir · tes frappes' }, { chain: 4 }],
  sweep: ['sweep', { name: 'Miroir · ton balayage' }],
  heavy: ['heavy', { name: 'Miroir · ton coup lourd' }],
  launch: ['heavy', { name: 'Miroir · ta projection', action: 'rise', bare: 'punch', trip: true, force: 5 }],
  whirl: ['breaker', { name: 'Miroir · ton tourbillon', action: 'circle', bare: 'heel', turn: 1, hold: 0, arc: -1, reach: 0.5 }],
}

export const signatures = {
  // Feet planted, forearms closed, they come forward like a wall. Everything that
  // meets it from the front is swallowed, then given back at once.
  mur: {
    name: 'Le rempart', flaw: 'sweep', first: [0.9, 1.7], every: [8, 12], from: 0, to: 6, cover: true,
    tick(c, dt, d) {
      if (c.age < 0.36) return c.walk(dt, 0, 0, 14)
      c.walk(dt, d < c.near + 0.7 ? 0 : 1.9, 0, 9)
      const full = c.data.load >= 3, late = c.age > 2.5
      if ((full || late) && c.age > 0.8)
        c.strike('breaker', { name: 'Le rempart s’abat', force: 8.5, reach: 0.35, duration: 0.86, damage: 0.82 + 0.14 * (c.data.load || 0) }, { tell: full ? 0.4 : 0.46, missed: 1.35, touched: 0.6 })
    },
    met(c, blow, front) {
      if (blow.sweep || !front || strong(blow)) return 'flaw'
      c.data.load = (c.data.load || 0) + (blow.heavy ? 2 : 1)
      return 'guard'
    },
  },
  // Side on, the arm hanging, the other hand that beckons. Whoever accepts is turned
  // away and pierced; whoever waits gets a long lunge that leaves them wide open.
  duelliste: {
    name: 'L’invite', flaw: 'wait', first: [1, 1.9], every: [8, 12], from: 0, to: 5.4, lead: 'low',
    start(c, d) { c.data.hop = d < 2.5 },
    tick(c, dt, d) {
      if (c.data.hop && c.age < 0.26) return c.away(dt, 5.2)
      c.walk(dt, d < 2.4 ? -1.2 : 0, 0, 10)
      if (c.age > 1.75) c.strike('lunge', { name: 'Fente', damage: 1.2 }, { single: true, tell: 0.36, missed: 1.5, touched: 0.62 })
    },
    met(c, blow, front) {
      if (c.age < 0.2) return ''
      if (blow.sweep || !front || strong(blow) || blow.technique) return 'flaw'
      return 'parry'
    },
  },
  // On all fours, from one side to the other, then a leap at the throat. They do not
  // know how to stop: missed, they plough the ground.
  fauve: {
    name: 'La ruée', flaw: 'dodge', first: [0.8, 1.5], every: [7, 10], from: 0, to: 11, grit: 2,
    tick(c, dt, d) {
      const { data } = c
      if (c.stage === 'set') {
        // Room first: a run needs a few metres.
        if (d < 5.2 && c.age < 0.42) return c.away(dt, 8.4)
        c.walk(dt, 0, 0, 18)
        if (c.age > 0.78) c.next('run')
        return
      }
      data.turn ??= c.side
      const beat = Math.floor(c.age / 0.27)
      if (beat !== data.beat) {
        data.beat = beat
        data.turn = -data.turn
        c.sign('dash')
      }
      c.walk(dt, 6.6, data.turn * 5.6 * ease(2, 4.6, d), 16)
      if ((d < 4.4 && c.age > 0.3) || c.age > 1.35)
        c.strike('leap', { name: 'Bond du fauve', threat: 'grab', trip: true, damage: 1.45, force: 4.6 }, { tell: 0.3, missed: 1.6, touched: 0.5, skid: 5.4, held: true })
    },
    met: (c, blow) => (blow.technique || (blow.heavy && blow.branch) || blow.counter ? 'flaw' : ''),
  },
  // Twice around the player, so fast that the eye keeps the trail, then a blow from
  // the side and away again. Nothing covers them while they run.
  vent: {
    name: 'Le pas double', flaw: 'cut', first: [0.8, 1.6], every: [6.5, 9.5], from: 0, to: 7.5,
    tick(c, dt, d) {
      const { data } = c
      if (c.stage === 'set') {
        c.walk(dt, 0, 0, 18)
        if (c.age > 0.3) c.next('one')
        return
      }
      if (c.stage === 'rest') {
        c.walk(dt, 0, 0, 24)
        if (c.age > 0.16) c.next('two')
        return
      }
      const first = c.stage === 'one', way = first ? c.side : -c.side
      if (data.stage !== c.stage) {
        data.stage = c.stage
        c.sign('dash')
      }
      const time = first ? 0.34 : 0.46
      c.orbit(dt, way * (first ? 4.4 : 5.6) * sin(PI * clamp(c.age / time)) ** 0.5, 2.45)
      if (c.age < time) return
      if (first) return c.next('rest')
      c.strike('string', { name: 'Frappe du pas double', damage: 1.18 }, { single: true, tell: 0.3, missed: 0.5, touched: 0.3, leave: 3.6 })
    },
    met: (c, blow) => (c.stage === 'set' ? '' : 'flaw'),
  },
  // Down on their heels, one fist behind them, and they are gone: up above every head,
  // then the fist first. The whole ground jumps, and the fist stays in it for a while.
  brute: {
    name: 'Le marteau-pilon', flaw: 'jump', first: [1, 1.8], every: [7.5, 11], from: 0, to: 7.4, lead: 'split', grit: 2,
    tick(c, dt, d) {
      const { data } = c
      // Too close, the leap would go nowhere: a bound back first, and it is seen whole.
      data.back ??= d < c.near + 1.6
      if (data.back && c.age < 0.2) return c.away(dt, 9)
      c.walk(dt, !data.back && d > 5.6 ? 6.4 : 0, 0, 14)
      if (c.age > 0.72 && (d < 6 || c.age > 1.2))
        c.strike('sweep', { name: 'Marteau-pilon', action: 'split', bare: 'double', turn: 0, arc: -1, range: 3.5, height: 0.5, duration: 1.4, hold: 0.3, damage: 1.5, force: 3.4, quake: true, span: 5 }, { tell: 0.24, soar: 9, armour: 2, missed: 1.6, touched: 0.9, stuck: true, held: true })
    },
    met: (c, blow) => (strong(blow) ? 'flaw' : ''),
  },
  // Out of reach in one bound, both hands wide, and a fan of blades. Then the hands
  // are empty.
  tisseur: {
    name: 'Le fil', flaw: 'close', first: [0.7, 1.4], every: [6.5, 9], from: 0, to: 15,
    start(c, d) {
      c.data.far = d > 6.5
      if (!c.data.far) c.jump(5.6)
    },
    tick(c, dt, d) {
      if (!c.data.far && c.age < 0.4) return c.away(dt, 11)
      c.walk(dt, 0, 0, 16)
      if (c.age > 0.95) c.strike('throw', { name: 'Éventail de lames', count: c.rank > 0.5 ? 5 : 3, spread: 0.17, damage: 0.44 }, { tell: 0.4, missed: 1.6, touched: 1.1, always: true, held: true })
    },
    met: (c) => (c.age > 0.4 ? 'flaw' : ''),
  },
  // A knee that gives way, a hand on the ribs, one eye on the player. Whoever comes
  // to finish them strikes a log, and turns round too late.
  ruse: {
    name: 'Le faux pas', flaw: 'wait', first: [1.2, 2.2], every: [8.5, 12], from: 0, to: 6.5,
    tick(c, dt) {
      c.walk(dt, c.age < 0.2 ? -1.4 : 0, 0, 12)
      // Nobody came: they get up, annoyed, and without a plan.
      if (c.age > 2.1) c.tired(1)
    },
    met(c, blow) {
      if (c.age < 0.25) return ''
      return blow.technique || strong(blow) ? 'flaw' : 'swap'
    },
  },
  // They greet, and give the player their own favourite string. During the greeting
  // it is the one thing that cannot touch them: anything else goes straight through.
  maitre: {
    name: 'Le miroir', flaw: 'vary', first: [2.4, 3.6], every: [8, 11], from: 0, to: 6, lead: 'jab',
    start(c) { c.data.habit = favourite(c.habit) },
    tick(c, dt, d) {
      c.walk(dt, d > 3.4 ? 1.6 : d < 1.9 ? -1.4 : 0, 0, 10)
      if (c.age < 1.45) return
      const [kind, options, more] = copies[c.data.habit]
      c.strike(kind, { ...options, damage: 1.1 }, { ...more, tell: 0.34, missed: 1.15, touched: 0.5 })
    },
    met(c, blow, front) {
      if (blow.technique) return ''
      const { habit } = c.data, own = habitOf(blow)
      if (!front) return 'flaw'
      if (own === habit) return 'parry'
      // The strikes that lead to another ending are only held off by the palm.
      return own === 'light' ? 'guard' : 'flaw'
    },
  },

  // ----------------------------------------------------------- the second half
  //
  // What each school keeps for the turning point (turns.js). Never the same answer as
  // their first gesture: what the player has learnt so far is not enough any more.

  // The wall lets go of its guard, drops a shoulder and comes through.
  charge: {
    name: 'La charge', flaw: 'dodge', first: [0, 0.2], every: [8, 11], from: 0, to: 13, grit: 9,
    tick(c, dt, d) {
      if (c.stage === 'set') {
        if (d < 6.4 && c.age < 0.44) return c.away(dt, 9.5)
        c.walk(dt, 0, 0, 18)
        if (c.age > 0.9) c.next('run')
        return
      }
      if (!c.data.off) {
        c.data.off = true
        c.sign('dash')
      }
      c.walk(dt, 8.6, 0, 9)
      if (d < c.near + 2.7 || c.age > 1.3)
        c.strike('lunge', { name: 'Charge du rempart', threat: 'breaker', damage: 1.5, force: 8.5, reach: 0.2, trip: true, span: 4.4 }, { single: true, tell: 0.36, armour: 9, missed: 1.75, touched: 0.6, skid: 7.5, held: true })
    },
    met: () => '',
  },
  // Far away, very low, the hand on the hip. Nothing moves. Then they are here.
  trait: {
    name: 'Le trait', flaw: 'close', first: [0, 0.2], every: [8, 12], from: 0, to: 10, lead: 'low',
    tick(c, dt, d) {
      if (d < 6.6 && c.age < 0.46) return c.away(dt, 10)
      c.walk(dt, 0, 0, 18)
      if (c.age > 1.12) c.strike('lunge', { name: 'Trait d’un souffle', damage: 1.5, span: 7.5, duration: 0.95, force: 4.4 }, { single: true, tell: 0.24, missed: 1.5, touched: 0.6, held: true })
    },
    stop: () => true,
    met: (c) => (c.age > 0.46 ? 'flaw' : ''),
  },
  // They no longer rush in. They go round, on all fours, and choose the moment.
  guet: {
    name: 'Le guet', flaw: 'cut', first: [0, 0.2], every: [7, 10], from: 0, to: 9,
    tick(c, dt) {
      const beat = Math.floor(c.age / 0.52)
      if (beat !== c.data.beat) {
        c.data.beat = beat
        c.sign('dash')
      }
      c.orbit(dt, c.side * (1.9 + 0.5 * sin(c.age * 5)), 3.5)
      if (c.age > 1.9) c.strike('leap', { name: 'Coup de croc', damage: 1.2, trip: true }, { tell: 0.26, missed: 1.3, touched: 0.5, skid: 3.6, held: true })
    },
    stop: () => true,
    met: (c) => (c.age > 0.25 ? 'flaw' : ''),
  },
  // One foot in the air, as still as a heron, then a storm of kicks.
  rafale: {
    name: 'La rafale', flaw: 'wait', first: [0, 0.2], every: [8, 11], from: 0, to: 6.4,
    tick(c, dt, d) {
      c.walk(dt, d > c.near + 0.6 ? 3.6 : 0, 0, 10)
      if ((c.age > 1 && d < c.near + 1.5) || c.age > 2) c.strike('string', { name: 'Rafale' }, { chain: 5, each: { damage: 0.66, duration: 0.8 }, tell: 0.3, armour: 2, missed: 1.6, touched: 0.8 })
    },
    met(c, blow, front) {
      if (c.age < 0.2) return ''
      return blow.technique || strong(blow) || blow.sweep || !front ? 'flaw' : 'parry'
    },
  },
  // Arms open, they run at the player and shrug off what tickles them. Nothing covers
  // the chest: one heavy blow is enough.
  etreinte: {
    name: 'L’étreinte', flaw: 'cut', first: [0, 0.2], every: [8, 11], from: 0, to: 9, grit: 3,
    tick(c, dt, d) {
      if (c.age < 0.62) return c.walk(dt, d < 3.4 ? -2.6 : 0, 0, 12)
      c.walk(dt, 6.4, 0, 8)
      if (d < c.near + 0.7 || c.age > 2.3)
        c.strike('grab', { name: 'Étreinte', threat: 'breaker', damage: 1.5, force: 7, reach: 0.35 }, { tell: 0.36, armour: 3, missed: 1.6, touched: 0.9, held: true })
    },
    stop: (blow) => blow.technique || blow.heavy,
    met: (c, blow) => (c.age > 0.3 && (blow.technique || blow.heavy) ? 'flaw' : ''),
  },
  // Both hands come together, then slap the ground. The seal runs under every foot.
  sceau: {
    name: 'Le sceau', flaw: 'jump', first: [0, 0.2], every: [8, 11], from: 0, to: 6.4, grit: 3,
    tick(c, dt, d) {
      c.walk(dt, d > 2.6 ? 3.8 : 0, 0, 10)
      if ((c.age > 1.05 && d < 3.6) || c.age > 2.1)
        c.strike('sweep', { name: 'Sceau au sol', action: 'split', bare: 'double', turn: 0, arc: -1, range: 4.2, height: 0.5, duration: 1.1, hold: 0.2, damage: 1.25, quake: true }, { tell: 0.36, armour: 1, missed: 1.6, touched: 0.8, stuck: true, held: true })
    },
    met: (c, blow) => (blow.technique || strong(blow) ? 'flaw' : ''),
  },
  // Two fingers up, a smile, and nobody is there any more.
  dos: {
    name: 'Dans ton dos', flaw: 'dodge', first: [0, 0.2], every: [8, 12], from: 0, to: 8,
    tick(c, dt) {
      c.walk(dt, 0, 0, 14)
      if (c.stage === 'set') {
        if (c.age < 0.8) return
        c.flit()
        return c.next('back')
      }
      if (c.age > 0.16) c.strike('heavy', { name: 'Coup dans le dos', damage: 1.2, hold: 0.12 }, { tell: 0.44, missed: 1.6, touched: 0.6 })
    },
    // Struck too early, they are gone a little sooner: that is all it changes.
    met: (c, blow) => (c.stage !== 'set' ? '' : blow.technique || strong(blow) ? 'flaw' : 'flit'),
  },
}
