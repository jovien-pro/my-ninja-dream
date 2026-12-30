import { axle, me } from './foire.js'
import * as words from './textes.js'

// How a stand is played: one attempt each, in turn, under the eye of the crowd.
// A stand gives build(f, side), and either turn() or the pair mine() and rival().
//   r: { stand, round, turns, schedule, last, more, double } and the rules on top:
//      mirror, liars, beat, laugh, make (compose), blow
export const local = (x, y, z) => ({ x, y, z: z + axle })

export function* turns(f, stand, set, r) {
  for (let i = 0; i < r.turns; i++) {
    f.turn = i + r.round * 10
    r.double = r.last && i === r.turns - 1
    if (r.double) yield* f.rule((r.make !== undefined && words.stands[r.stand].last) || words.last, 'Dernier tour')
    else if (r.round === 0 && i === r.turns - 1) {
      r.more = true
      yield* f.rule(words.stands[r.stand].more, 'Ça se corse')
    }
    yield* turn(f, stand, set, r, i)
  }
}
export function* turn(f, stand, set, r, i) {
  const { ui } = f.s
  f.stung = false
  if (r.laugh && !i) yield* joke(f, r)
  else r.laughed = false
  if (r.beat) f.drum(0.9)
  f.view(stand.view ?? 'play')
  if (stand.turn) yield* stand.turn(f, set, r, i)
  else {
    stand.before?.(f, set, r, i)
    if (r.mirror && stand.back) f.mirrors(true)
    yield* stand.mine(f, set, r, i)
    f.tip = null
    ui.show({ gauges: [], rows: [], clock: null, prompt: null })
    yield* theirs(f, stand, set, r, i)
    if (r.mirror && stand.back) f.mirrors(false)
  }
  f.drum(null)
  f.tip = null
  ui.show({ gauges: [], rows: [], clock: null, prompt: null })
}

export function* theirs(f, stand, set, r, i) {
  const moment = yield* f.owns(r.schedule[i]), show = (on) => stand.reveal(f, set, on)
  let verdict = null, result = null
  f.view('rival')
  f.rival.look(f.spot(-1.5, 1.5, 1.9))
  // watched: a word from the player stops the gesture where it is.
  const act = function* (watched) {
    f.rival.face(f.yaw + (r.mirror && stand.back ? Math.PI : 0))
    f.rival.gesture('montre')
    const it = stand.rival(f, set, r, moment)
    for (;;) {
      const { done, value } = it.next()
      if (done) return value
      yield
      if (watched && f.spy.verdict) return null
    }
  }
  if (moment.sign) {
    yield* f.warn()
    f.tip = f.watchful
    f.open(moment)
    verdict = yield* f.guard(1.9)
    if (!verdict) {
      result = yield* act(true)
      verdict = f.spy.verdict ?? (yield* f.guard(0.55))
    }
    if (verdict) {
      yield* f.settle(verdict, show, r.stand)
      f.view('rival')
    } else if (moment.cheat && (yield* f.sees(show))) verdict = 'caught'
    f.close()
    f.tip = null
  }
  if (verdict !== 'caught') {
    if (!result) {
      set.rest()
      f.view('rival')
      result = yield* act(false)
    }
    f.result(1, result.n, result.at, r)
    if (result.gift) f.points(0, result.gift * (r.double ? 2 : 1), { x: me.x, y: 2.1, z: me.z })
    if (moment.cheat) slipped(f)
    yield* f.wait(0.9)
  }
  set.rest()
  f.rival.face(f.yaw)
}
export function slipped(f) {
  f.quip('slipped')
  f.crowd(-1)
}

// The rival tells one. The dull thought keeps a straight face.
function* joke(f, r) {
  const { s, book, voice, rival } = f, j = voice.jokes[(book.page.joke = (book.page.joke ?? -1) + 1) % voice.jokes.length], list = s.dice.shuffle([j.stay, ...j.lose])
  f.view('face')
  rival.look(f.spot(-0.6, 1.5, 2))
  rival.mood('ruse')
  const i = yield* f.ask({ who: '{r}', text: j.text, options: list.map((text) => ({ text })) }, list.indexOf(j.stay))
  r.laughed = list[i] !== j.stay
  if (r.laughed) {
    f.pop('Pff… ah ah !', { x: me.x, y: 2.1, z: me.z })
    s.string(660)
    s.string(622, 0.14)
  } else s.string(196)
  f.speak('rival', r.laughed ? f.once('laughed', voice.laughed) : f.once('straight', voice.straight))
  yield* f.wait(1.8, true)
  rival.face(f.yaw)
}
// The crowd shouts two things. The left is friendly, the right is not.
export function shout(f, good, trap) {
  f.cry(-1, good, 4)
  f.cry(1, trap, 4)
  f.s.string(523)
  f.s.ui.show({ title: 'La foule crie', rows: [{ text: 'À gauche : « ' + good + ' »' }, { text: 'À droite : « ' + trap + ' »' }] })
}
// The hourglass ran out.
export function* late(f, set) {
  f.tip = null
  set.rest()
  f.points(0, -f.sky.toll, local(0, 2, 2))
  f.judge('sand')
  f.s.bad()
  yield* f.wait(1.2)
}
// A steady hand does not exist. The simulated player strays as much as anybody,
// and never twice in the same way.
export const astray = (f, n, k) => k * Math.sin(f.turn * 12.9 + f.stage * 5.1 + f.book.losses * 3.7 + n * 78.2)
