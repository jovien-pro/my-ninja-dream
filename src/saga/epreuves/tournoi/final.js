import { them } from './foire.js'
import { turn } from './jeu.js'
import { arrive, games, verdict } from './partie.js'
import { schedule, verdict as sum, weather } from './regles.js'
import * as words from './textes.js'

// The rule that each stand lends to the others.
const own = { kunai: 'mirror', anneaux: 'liars', tambour: 'beat', lanternes: 'gust', bras: 'laugh' }

export function* finale(f) {
  const { s, p, book, voice } = f, w = words.final, n = p.stands.length, again = book.seen === 3, rounds = Math.max(again ? 3 : 4, n)
  book.seen = 3
  const sets = p.stands.map((id, k) => games[id].build(f, f.ride.side(k)))
  f.each = (dt, t) => sets.forEach((q) => q.update(dt, t))
  f.tally = book.tally.final = { cheats: 0, caught: 0, wrong: 0 }
  f.sting = !!book.sting
  let at = n - 1
  f.face(at)
  // Three answers of the same kind have a consequence, and a word while you walk.
  if (!again) f.speak('rival', voice.tone[Object.keys(book.tones).find((k) => book.tones[k] > 2)])
  yield* arrive(f)
  if (!again) yield* challenge(f)
  f.view('wide')
  s.ui.banner(f.say(again ? w.again : w.rule), w.title)
  f.gong()
  yield* f.wait(again ? 1.6 : 2.4, true)
  // A swap at half time was a loan. It is paid back here, in both directions.
  if (book.debt) {
    const who = book.debt > 0 ? 0 : 1
    f.points(who, 2, { x: who ? them.x : -them.x, y: 2.1, z: them.z })
    if (!again) f.speak('toupie', f.tale(who ? words.swap.owes : words.swap.owed))
  }
  const moments = schedule(s.dice, 3, rounds, f.mood, { last: true, more: f.sting ? 1 : 0 })
  for (let j = 0; j < rounds; j++) {
    const k = j % n, id = p.stands[k], last = j === rounds - 1
    // The last one borrows from a stand that never opened today.
    const closed = last ? Object.keys(own).filter((x) => !p.stands.includes(x) && words.mixed[own[x]][id]) : [], rule = closed.length ? own[s.dice.pick(closed)] : own[p.stands[(k + 1) % n]]
    f.view('wide', 0.5)
    yield* f.curtain(at, false, 0.35)
    f.reminder = f.say(words.mixed[rule][id])
    s.ui.banner(f.reminder, last ? w.last : w.spin[j % w.spin.length])
    yield* f.turnTo(k, 1.9, 1)
    at = k
    yield* f.curtain(k, true, 0.4)
    f.view('play')
    yield* f.wait(1.2, true)
    if (!j) yield* f.hear()
    f.calm()
    f.turn = 20 + j
    f.sky = weather(p.twist, rule === 'gust')
    yield* turn(f, games[id], sets[k], { stand: id, round: 2, turns: 1, schedule: [moments[j]], double: last, [rule]: true, blow: rule === 'mirror' }, 0)
    sets[k].rest()
  }
  f.sky = weather(p.twist)
  const won = yield* verdict(f)
  if (won || (yield* beaten(f, again))) yield* unveil(f, won, again)
}

// What the rival is ready to lose, in front of everybody.
function* challenge(f) {
  const { s, book, voice } = f, w = words.final
  yield* f.hear()
  f.view('face', 1)
  f.rival.look(f.spot(-0.6, 1.5, 2))
  yield* f.lines([['rival', voice.stake.say]])
  f.view('both')
  w.gasp.forEach((text, i) => s.later(0.25 * i, () => f.cry(i % 2 ? 1 : -1, text, 2)))
  f.cheer(-1)
  f.cheer(1)
  yield* f.wait(0.6)
  f.versus()
  f.view('judge')
  f.toupie.mood('peur')
  const { id, reply } = w.bets[yield* f.ask({ who: 'Toupie', text: w.note.replace('{stake}', voice.stake.what), options: w.bets })]
  book.bet = id
  if (id === 'avance') {
    book.heart++
    f.points(1, 2, { x: them.x, y: 2.1, z: them.z })
  } else if (id === 'gagne') {
    f.mood = book.mood = 'vexe'
    f.effect('vexe')
  }
  yield* f.lines([['toupie', reply]])
}

// Lost. Play it again, give the other one a chair first, or let them have it: the
// last one is an ending, and true is returned.
function* beaten(f, again) {
  const { book } = f, { question, more, answers, seat } = words.final.over
  f.beaten()
  f.view('judge')
  const i = yield* f.ask({ who: 'Toupie', text: again ? more : (words.final.broken[book.bet] ?? '') + question, options: answers.map((text) => ({ text })) })
  if (i) book.heart++
  if (i === 2) {
    book.yielded = 1
    return true
  }
  // Seated, the rival plays the double turn fairly.
  if (i === 1) {
    book.mood = 'calme'
    yield* f.lines([['toupie', f.once('seat', [seat])]])
  }
  f.out = { failed: f.line('lost.final', words.lost.final) }
  return false
}

// The cloth comes off. What everybody has been chasing is not under it.
function* unveil(f, won, again) {
  const { s, cloth, bird, rival, book, voice } = f, w = words.final, [who, mood] = f.tale(w.won)
  rival.look(f.spot(-0.6, 1.5, 2))
  if (won) yield* f.lines([['rival', voice.recount], ['toupie', again ? w.late : w.kept[book.bet] && f.tale(w.kept[book.bet])]])
  f.view('prize', 1)
  rival.look(f.spot(2.95, 1, -1.15))
  f.speak('toupie', [who.replace('{qui}', won ? '{nom}' : '{r}'), mood])
  s.ui.banner(f.say(w.pullRule), w.goneTitle)
  s.ui.show({ prompt: { act: w.pull } })
  f.tip = () => (s.speaking ? null : { press: true })
  let t = 0
  while (!f.c.pressed && t < 14) {
    yield
    t += f.dt
    cloth.rotation.z = 0.03 * Math.sin(t * 9)
  }
  f.tip = null
  s.ui.show({ prompt: null, versus: null })
  if (t >= 14) f.speak('toupie', w.pulled)
  const from = cloth.position.clone()
  f.spray({ x: from.x, y: 1.6, z: from.z }, 1.1)
  f.gong()
  yield* f.tween(0.8, (k) => {
    cloth.position.set(from.x + 1.5 * k, from.y + 1.5 * Math.sin(k * 2.6), from.z - 1.6 * k)
    cloth.rotation.set(-1.5 * k, 2 * k, 0.8 * k)
    cloth.scale.setScalar(1 - 0.6 * k)
  })
  cloth.visible = false
  yield* f.wait(0.5)
  s.string(196)
  s.ui.banner(f.say(w.gone), w.goneTitle, 'good', 2.2)
  yield* f.wait(0.7)
  yield* f.lines([['toupie', won && book.bet === 'canard' ? w.inPlay : f.tale(w.empty)]])
  f.view('judge', 0.8)
  yield* f.lines([['toupie', [(w.confess[book.duck] ?? w.confess.rien) + f.tale(w.door), 'peine']]])
  f.view('both')
  f.cheer(-1)
  f.cheer(1)
  // Everybody has seen it. It comes back on its own, to the wrong person.
  const middle = [0.1, 0, 1.05]
  f.walkDuck([[-3.4, 0, 2.2], [-1.2, 0, 1.3], middle], 3.2, true)
  yield* f.lines([f.tale(w.crowd), f.tale(w.here)])
  while (f.duckBusy) yield
  rival.look(f.spot(them.x, 1, 2))
  yield* hush(f, middle, [them.x - 0.12, 0, them.z + 0.62])
  yield* f.tween(0.4, (k) => { bird.position.set(them.x - 0.12, 0.03 * Math.sin(Math.PI * k), them.z + 0.62 - 0.12 * k); bird.rotation.set(0, Math.PI * k, 0) })
  s.string(330)
  s.string(311, 0.12)
  f.view([[0.7, 1.15, 3.5], [3.83, -0.3, -6], 42], 0.8)
  f.spray({ x: them.x, y: 0.7, z: them.z + 0.5 }, 0.5)
  yield* f.lines([['rival', voice.foot]])
  if (won) yield* give(f)
  else yield* f.lines([['rival', voice.gagne[0]]])
  f.cheer(-1, 2)
  f.cheer(1, 2)
  for (const k of [0, 1, 2, 3]) s.later(0.3 * k, () => f.spray({ x: -1.5 + k, y: 2.4, z: 0.4 }, 1.3))
  f.speak('rival', won ? voice.end[book.heart > 0 ? 'doux' : 'dur'] : voice.gagne[1])
  report(f)
  yield* f.wait(6, true)
}
// After ten minutes of throwing things, the last move is to make none: the duck only
// comes to people who leave it alone. Whoever cannot help it only makes it wait.
function* hush(f, a, b) {
  const { s, bird } = f, w = words.final
  s.ui.banner(f.say(w.still), w.goneTitle)
  s.string(262)
  f.tip = () => ({ still: true })
  let k = 0, scared = 0
  for (let t = 0; k < 1; t += f.dt) {
    yield
    const { x, y, held } = f.c, moved = t > 0.6 && t < 9 && (held || Math.hypot(x, y) > 0.35)
    if (moved && !scared) {
      f.pop(w.startled, { x: bird.position.x, y: 0.75, z: bird.position.z })
      s.string(330)
      s.string(311, 0.12)
      f.speak('toupie', f.once('shy', w.shy))
    }
    scared = moved ? 0.5 : Math.max(0, scared - f.dt)
    k = scared ? Math.max(0, k - 0.25 * f.dt) : k + f.dt / 2.4
    const e = Math.min(1, k)
    bird.position.set(a[0] + (b[0] - a[0]) * e, scared ? 0 : 0.02 * Math.abs(Math.sin(f.t * 9)), a[2] + (b[2] - a[2]) * e)
    bird.rotation.set(0, Math.atan2(a[0] - b[0], a[2] - b[2]), scared ? 0 : 0.13 * Math.sin(f.t * 9))
  }
  f.tip = null
  f.calm()
}
// The stake is paid, then the prize that nobody can take home is given away.
function* give(f) {
  const { rival, book, voice } = f, w = words.final
  f.toupie.mood('peine')
  const gift = w.gifts[yield* f.ask({ who: 'Toupie', text: f.tale(w.chosen) + ' ' + w.question, options: w.gifts })]
  rival.gesture('salut')
  yield* f.lines([gift.reply ? ['toupie', f.tale(gift.reply)] : ['rival', voice.gift[gift.id]], ['rival', book.proof === 'garde' && !book.used ? w.pocket : null], ['rival', voice.stake.paid]])
}
function report(f) {
  const { s, book } = f, v = sum(s.run), t = words.report, kept = book.proof === 'garde' && !book.used
  f.view('wide', 1.2)
  s.ui.show({ title: t.title, rows: [
    { text: t.losses + v.losses, tone: v.losses ? 'bad' : 'ok' }, { text: t.eye + v.caught + ' sur ' + v.cheats, tone: v.sharp ? 'ok' : 'bad' },
    { text: t.wrong + v.wrong, tone: v.honest ? 'ok' : 'bad' }, ...(kept ? [{ text: t.pocket + (f.voice.kept[book.thing] ?? words.stands[book.thing].kept) }] : []),
  ].map((row) => ({ ...row, text: f.say(row.text) })) })
}
