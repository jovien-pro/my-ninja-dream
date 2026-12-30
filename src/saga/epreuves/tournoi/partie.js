import { me, them } from './foire.js'
import { turns } from './jeu.js'
import { schedule } from './regles.js'
import * as words from './textes.js'
import anneaux from './stands/anneaux.js'
import bras from './stands/bras.js'
import kunai from './stands/kunai.js'
import lanternes from './stands/lanternes.js'
import tambour from './stands/tambour.js'

export const games = { kunai, anneaux, tambour, lanternes, bras }
// The turn of phrase that each stand adds in its second round.
const second = { kunai: { mirror: true }, anneaux: { liars: true }, tambour: { make: true }, lanternes: { blow: true }, bras: { laugh: true } }

// One phase: a stand, or in the third one every stand that is left. A stand
// already won stays won, even when the next one has to be played again.
export function* match(f) {
  const { p, book, stage, voice } = f, ids = stage < 2 ? [p.stands[stage]] : p.stands.slice(2), left = ids.filter((id) => !book.done.includes(id)), todo = left.length ? left : ids.slice(-1)
  const place = (id) => p.stands.indexOf(id), again = book.seen === stage, { toupie } = words
  book.seen = stage
  f.face(place(todo[0]))
  if (!again && !stage) {
    const [text, mood] = f.tale(toupie.hail)
    f.speak('toupie', [text.replace('{stands}', words.counted[p.stands.length - 3]), mood])
  }
  yield* arrive(f)
  if (!again && !stage) {
    f.view('prize', 1.2)
    yield* f.hear()
    f.view('both', 1)
    yield* f.lines([['rival', voice.open[0]], ['toupie', f.tale(toupie.cloth)], ['rival', voice.open[1]]])
  }
  for (const id of todo) {
    if (!(yield* duel(f, id, again && id === todo[0]))) {
      f.beaten()
      f.out = { failed: f.line('lost.' + id, words.lost[id]) }
      return
    }
    book.row = 0
    if (!book.done.includes(id)) book.done.push(id)
    yield* f.curtain(place(id), false)
    if (place(id) < p.stands.length - 1) yield* f.turnTo(place(id) + 1)
    yield* f.hear()
  }
}

// A few free steps up to the counter, then the trial takes over.
export function* arrive(f) {
  const { s } = f, goal = f.ground(me.x, me.z), near = () => Math.hypot(s.hero.x - goal.x, s.hero.z - goal.z) < 0.9
  if (!near()) {
    const zone = s.zone(goal, 0.75), nudge = f.nudge()
    f.reminder = f.say(words.counter)
    f.out = { target: { name: 'Le comptoir', x: goal.x, z: goal.z } }
    f.tip = () => ({ go: goal, r: 0.5 })
    for (let t = 0; !near(); t += f.dt) {
      yield
      nudge(t)
    }
    zone.show(false)
    f.out = {}
    f.tip = null
  }
  f.stay()
}

function* duel(f, id, again) {
  const { s, p, book, stage, voice } = f, w = words.stands[id], stand = games[id], k = p.stands.indexOf(id), extra = k > 2, set = stand.build(f, f.ride.side(k)), sore = book.sting > 0 && book.sting <= stage
  f.each = set.update
  f.tally = book.tally[id] = { cheats: 0, caught: 0, wrong: 0 }
  f.score = [0, 0]
  f.sting = sore
  f.nerve = 1
  f.versus()
  if (!again) extra ? yield* f.lines([['toupie', f.once('more', words.toupie.more)]]) : yield* chat(f)
  f.view('front', 0.9)
  s.ui.banner(w.title, words.order[k], 'good', 2.2)
  yield* f.curtain(k, true)
  // What was said of the price of a duck has not been lost on everybody.
  if (!again) {
    const heard = stage === 1 && { vu: words.duck.welcome, compte: words.duck.same }[book.duck]
    if (heard && book.duck === 'compte') f.points(1, 2, { x: them.x, y: 2.1, z: them.z })
    yield* f.lines([['toupie', heard || f.tale(w.welcome)]])
  }
  else if (book.row > 1) yield* f.lines([['toupie', f.once('tired', words.toupie.tired)]])
  f.view('play')
  const twist = p.twist && words.twists[p.twist]
  if (twist && !k && !again) yield* f.lines([['toupie', twist.say]])
  // Lost: it starts again at half time, nobody wants to sit through the first part,
  // nor to be told once more how to hold a ring.
  const whole = !again || (k < 3 && !book.told.includes('mi' + k))
  if (whole) yield* f.rule(w.rule, 'La règle')
  if (twist) yield* f.rule(twist[id], twist.title)
  const count = stage || id === 'bras' ? 2 : 3, last = again ? 3 : 2, more = sore ? 1 : book.row > 1 ? -1 : 0
  if (whole) {
    yield* turns(f, stand, set, { stand: id, round: 0, turns: count, schedule: schedule(s.dice, stage, count, f.mood, { first: !stage || !!stand.turn, bare: !!stand.turn, more }) })
    yield* half(f, k, w, again)
  }
  // Said over the shoulder, the game is already on. A joke needs a clear stage.
  const claim = again ? null : voice.claim[id] ?? voice.claim[k], first = id === 'bras'
  if (first) yield* f.lines([['rival', claim]])
  yield* f.rule(w.twist, 'Nouvelle règle')
  if (!first) f.speak('rival', claim)
  yield* turns(f, stand, set, { stand: id, round: 1, turns: last, last: true, ...second[id], schedule: schedule(s.dice, stage, last, f.mood, { last: true, more }) })
  const won = yield* verdict(f, true)
  if (won && sore) book.sting = 0
  return won
}

// Before a stand: what is left of the last one, then an attitude. It decides how
// the rival plays, and three of a kind are remembered in the final.
const keys = ['calme', 'vexe', 'flatte']
function* chat(f) {
  const { book, voice, stage } = f, talk = voice.talks[stage]
  f.view('face')
  f.rival.look(f.spot(-0.6, 1.5, 2))
  yield* f.lines([['rival', recall(f)]])
  f.rival.mood(talk.mood)
  const key = keys[yield* f.ask({ who: '{r}', text: talk.text, options: keys.map((x) => ({ text: talk[x][0] })) })], [, reply, mood] = talk[key]
  f.mood = book.mood = key
  book.tones[key] = (book.tones[key] ?? 0) + 1
  book.heart += { calme: 0, vexe: -1, flatte: 1 }[key]
  f.effect(key)
  f.rival.gesture({ calme: 'salut', vexe: 'non', flatte: 'rire' }[key])
  yield* f.lines([['rival', [reply, mood]]])
  f.rival.face(f.yaw)
}
// The strongest memory first, and each one only once.
function recall({ p, book, stage, voice }) {
  const t = book.tally[p.stands[stage - 1]]
  if (!t) return null
  const kept = [book.sting && 'montre', t.wrong && 'tort', t.caught && 'vu', t.cheats && !t.caught && 'aveugle'].find((k) => k && !book.told.includes(k))
  if (kept) book.told.push(kept)
  return voice.recall[kept]
}

// Half time never goes as planned: once each, even when the stand is played again.
function* half(f, k, w, again) {
  const { book } = f, scene = [sighting, chase, bargain][k]
  if (scene && !book.told.includes('mi' + k)) {
    book.told.push('mi' + k)
    yield* scene(f)
  }
  if (!again) {
    f.view('judge')
    yield* f.lines([['toupie', w.article[book.told.includes('mi1') ? 1 : 0]]])
  }
  f.view('play')
}

// The duck goes by. Toupie asks what you have seen, and would rather not know.
function* sighting(f) {
  const { duck } = words
  f.view('both')
  f.crossDuck()
  yield* f.lines([f.tale(duck.seen), ['toupie', f.tale(duck.deny)]])
  f.view('judge')
  const { id, reply } = duck.answers[yield* f.ask({ who: 'Toupie', text: f.tale(duck.question), options: duck.answers })]
  f.book.duck = id
  yield* f.lines([['toupie', f.tale(reply)]])
  if (id === 'compte') {
    f.book.heart--
    f.points(0, 2, { x: me.x, y: 2.1, z: me.z })
  } else if (id === 'vu') {
    f.view('both')
    f.cheer(-1)
    f.speak('presse', duck.helped)
    yield* f.wait(1.6, true)
  }
}

// The duck has the rule book. A run through the plaza, camera off.
function* chase(f) {
  const { s, bird } = f, h = words.chase, spots = [[3.6, 2.4], [-3.4, 3.4], [0.6, 1.2], [3.9, 4.4], [-3.9, 1.4], [-0.4, 4.6]]
  yield* f.lines([['toupie', f.tale(h.lost)], f.tale(h.beak), ['toupie', f.tale(h.deny)]])
  let at = spots[2], tries = 0
  f.walkDuck([[2.6, 0, -0.6], [at[0], 0, at[1]]], 0.9, true)
  s.free()
  f.reminder = f.say(h.rule)
  s.ui.banner(f.reminder, h.title)
  const spot = () => f.spot(bird.position.x, 0, bird.position.z), gap = () => Math.hypot(s.hero.x - spot().x, s.hero.z - spot().z), nudge = f.nudge()
  f.tip = () => ({ go: spot(), r: 0.3, think: 1, key: 'canard' })
  // It tires even without you: nobody stays here all night.
  for (let t = 0, idle = 0; t < 50; t += f.dt) {
    yield
    const q = spot()
    f.out = { target: { name: 'Le canard', x: q.x, z: q.z } }
    nudge((idle += f.dt))
    if (f.duckBusy || gap() > 1.5) continue
    if (++tries > 4) break
    // It runs to whatever corner is the furthest from you.
    const far = spots.filter((x) => x !== at).map((x) => { const w = f.spot(x[0], 0, x[1]); return { x, d: Math.hypot(w.x - s.hero.x, w.z - s.hero.z) } }).sort((a, b) => b.d - a.d)[0].x
    f.walkDuck([at, [(at[0] + far[0]) / 2 + (tries % 2 ? 0.7 : -0.7), 0, (at[1] + far[1]) / 2], far], 0.7 + 0.22 * tries, true)
    at = far
    s.string(330)
    s.string(311, 0.12)
    const call = tries % 2 && f.once('dodge', h.dodge)
    if (call) f.speak(...call)
  }
  const caught = tries > 4
  f.tip = null
  f.out = {}
  caught ? s.good() : s.string(262)
  s.ui.banner(f.say(caught ? h.caught : h.slow), 'Le règlement', 'good', 1.8)
  f.spray({ x: bird.position.x, y: 0.6, z: bird.position.z }, 0.8)
  yield* f.wait(0.5)
  bird.visible = false
  f.stay()
  f.view('judge')
  yield* f.lines([['toupie', f.tale(h.back)], f.tale(h.asks), ['toupie', f.tale(h.drop)]])
}

// The rival offers to swap the scores. A glance at the board is enough to judge.
// Reading it aloud settles the matter, giving in leaves a debt, staring shakes the hand.
function* bargain(f) {
  const { s, book, score, voice, rival } = f, { swap } = words, form = voice.vous ? 'vous' : 'tu', ahead = score[0] >= score[1], turn = ahead ? 0 : 1, mine = voice.swap
  f.view('face')
  rival.look(f.spot(-0.6, 1.5, 2))
  rival.mood(mine.offer[1])
  const i = yield* f.ask({ who: '{r}', text: mine.offer[0], options: [{ text: swap.read }, { text: (ahead ? swap.give : swap.take)[form] }, { text: swap.stare[form] }] })
  if (i === 0) return yield* f.lines([['toupie', swap.readOut.replace('{mine}', score[0]).replace('{theirs}', score[1])], ['rival', mine.lu[turn]]])
  if (i === 1) {
    book.debt = ahead ? 1 : -1
    book.heart += book.debt
    score.reverse()
    f.versus()
    f.gong()
    f.crowd(-book.debt)
    return yield* f.lines([['rival', mine.cede[turn]]])
  }
  f.nerve = 1.3
  s.string(220)
  f.effect('nerveux')
  yield* f.lines([['rival', mine.bluffe]])
}

// What the board says, then what people make of it. A tie goes to the louder side.
export function* verdict(f, stand) {
  const { s, score, rival, voice } = f, [mine, theirs] = score, tie = mine === theirs, won = tie ? f.book.crowd >= 0 : mine > theirs
  f.view('both')
  yield* f.wait(0.5)
  // Said each time: nobody may lose a tie without knowing why.
  if (tie) yield* f.lines([['toupie', won ? f.line('tieMe', words.toupie.tieMe) : f.line('tieThem', words.toupie.tieThem)]])
  s.ui.banner(f.say(won ? '{nom} : ' + mine + ', {r} : ' + theirs : '{r} : ' + theirs + ', {nom} : ' + mine), (stand ? 'Stand ' : 'Finale ') + (won ? (stand ? 'gagné' : 'gagnée') : stand ? 'perdu' : 'perdue'), won ? 'good' : 'bad', 3)
  f.gong()
  f.cheer(won ? -1 : 1, 2)
  const at = won ? me : them
  for (const i of [0, 1, 2]) s.later(0.25 * i, () => f.spray({ x: at.x + 0.5 * (i - 1), y: 2.3, z: at.z }, 1.2))
  if (won) f.crowd(1)
  rival.look(f.spot(-1.2, 1.5, 1.5))
  rival.gesture(won ? 'non' : 'rire')
  if (!won) yield* f.lines([['rival', f.once('crow', voice.crow)]])
  else if (stand) {
    // The curtain falls and the wheel turns over what the loser has to say.
    yield* f.lines([['toupie', f.once('mine', f.tale(words.toupie.mine))]])
    f.speak('rival', f.once('sore', voice.sore))
    yield* f.wait(1.2, true)
  }
  rival.face(f.yaw)
  return won
}
