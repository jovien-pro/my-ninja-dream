import { V, T, clamp, ease, facing } from '../ruse/scene.js'
import { array, sin, cos, PI, CLOTH, GOLD, WOOD } from '../../../geo.js'
import { reading } from '../ruse/panneau.js'
import { carousel, clutter, cream, cut, dark, disc, FLAT, garland, gold, gong, gongFrame, podium, red, turn } from './manege.js'
import { cage, duck, shroud, stool } from './grandprix.js'
import { clumsy, grip, ledger, plan, tells, visits, weather } from './regles.js'
import * as words from './textes.js'
import { voiceOf } from './voix/index.js'
import * as foule from './foule.js'

// The fair, shared by the four phases: the merry-go-round, the people around it,
// the score, the cheats. A phase is written as a script: each `yield` hands over
// one frame, so that a stand reads from top to bottom like the game it is.
// Lengths are given in the plaza: x to the right, z towards the arriving player.
export const axle = -4.6
export const me = { x: -1.72, z: -0.3 }, them = { x: 1.72, z: -0.3 }
// Two camps, one on each side of the stand. The first places fill up first.
const benches = [[3.45, -2.1], [3.75, -0.95], [4.5, -1.7], [3.55, 0.2], [4.35, -2.75], [4.5, -0.35], [4.1, 0.95], [5.1, -1.0]]
const seats = foule.people.length
// The face that goes with a remark, when the line says nothing else.
const usual = { tease: 'ruse', grudge: 'doute', gloat: 'joie', excuse: 'peine', slipped: 'ruse', wrong: 'peine', slow: 'épuisé', crow: 'joie' }
// From, towards, lens. The second point lies far behind the subject: whatever
// stands on it is lit more finely than the rest, and would show a bright disc.
const shots = {
  play: [[0, 2.24, 3.0], [0, 1.64, -6], 45], front: [[-2.6, 2.1, 5.4], [0.8, 2.34, -6], 50], rival: [[-1.0, 1.9, 2.95], [2.64, 1.55, -6], 47],
  face: [[0.3, 1.72, 1.75], [5.76, 1.57, -6], 40], judge: [[-1.1, 2.0, 1.9], [-5.63, 1.61, -6], 42], both: [[0, 1.75, 3.9], [0, 0.96, -6], 44],
  prize: [[2.6, 1.75, 2.5], [3.42, 1.26, -6], 48], wide: [[-3.4, 3.1, 6.6], [1.46, 1.53, -6], 52],
}

export function fair(s, stage) {
  const p = plan(s.options), book = ledger(s.run), voice = voiceOf(p.rival, s.ctx.save)
  const middle = s.ground(s.run, 7.8, { from: 7 }), yaw = s.yaw(0), su = sin(yaw), co = cos(yaw)
  // The wheel and the plaza share the open ground.
  const o = { x: middle.x + 2.3 * su, y: middle.y, z: middle.z + 2.3 * co }
  const spot = (x, y, z) => V(o.x + x * co + z * su, o.y + y, o.z - x * su + z * co)
  const ground = (x, z) => { const q = spot(x, 0, z); return V(q.x, s.floor(q.x, q.z, o.y + 1), q.z) }
  const plaza = s.prop(() => {}, o, yaw), home = s.prop(() => {}, V(0, 0, axle), 0, plaza)
  const ride = carousel(s, [...p.stands, ...Array(5).fill('ferme')].slice(0, 5), home)
  const thing = () => voice.chose[book.thing] ?? words.stands[book.thing]?.chose ?? ''
  const say = (text) => words.fill(text, s.name(p.rival), s.name('hero'), thing())
  const f = {
    s, p, book, voice, stage, plaza, ride, spot, ground, say, yaw, sky: weather(p.twist), out: {}, tip: null, dt: 0, t: 0, c: null,
    score: [0, 0], tally: null, mood: book.mood, sting: false, nerve: 1, tempo: null, reminder: '',
  }

  // --- people
  const place = (who, x, z) => { const q = ground(x, z); return s.actor(who, { x: q.x, z: q.z, yaw }) }
  const rival = place(p.rival, them.x, them.z), toupie = place(foule.toupie, -2.95, -1.15)
  Object.assign(f, { rival, toupie })
  f.put = (a, x, y, z, turned = 0, speed = 0) => { const q = spot(x, y, z); a.drive({ x: q.x, y: q.y, z: q.z, yaw: yaw + turned, speed }) }
  const perch = (turned = -0.5) => f.put(toupie, -2.95, 0.74, -1.15, turned)
  perch()
  const people = foule.people.map(({ id, who }, i) => {
    const mine = i < 4 + book.crowd, slot = mine ? i : seats - 1 - i, side = mine ? -1 : 1
    return { id, a: place(who, side * benches[slot][0], benches[slot][1]), side, slot, path: [], hop: 0, lost: 0 }
  })
  const camp = (side) => people.filter((q) => q.side === side)
  const bench = (q) => ground(q.side * benches[q.slot][0], benches[q.slot][1])
  const watchStand = (q) => q.a.look(spot(q.side * 0.9, 1, -2.4))
  people.forEach(watchStand)

  // --- props around
  s.prop(podium, V(-2.95, 0, -1.15), 0, plaza)
  s.prop(clutter, V(2.7, 0, 2.6), 0.7, plaza)
  s.hard(s.prop(gongFrame, V(-4.15, 0, 0.05), 0.8, plaza), [{ x: 0, z: 0, w: 0.6, d: 0.24, h: 1.9 }])
  const plate = s.prop(gong, V(-4.15, 1.05, 0.05), 0.8, plaza)
  const feet = [[-5.6, -1.4], [5.6, -1.4], [-4.7, 2.6], [4.7, 2.6], [-6.2, -5.4], [6.2, -5.4]].map(([x, z]) => {
    const a = Math.atan2(x, z - axle)
    return { x, z, y: ground(x, z).y - o.y, from: V(4.4 * sin(a), 3.6, axle + 4.4 * cos(a)) }
  }).filter((q) => Math.abs(q.y) < 0.7)
  s.prop((b) => garland(b, feet), V(), 0, plaza)
  s.prop(stool, V(2.95, 0, -1.15), 0, plaza)
  s.prop(cage, V(2.95, 0.88, -1.15), 0.3, plaza)
  f.cloth = s.prop(shroud, V(2.95, 0.9, -1.15), 0, plaza)
  const label = s.sign('Grand prix', spot(2.95, 0, -1.15), { up: 2.2, size: 0.24, color: '#ffd77a' })
  const bird = f.bird = s.prop(duck, V(0, -9, 0), 0, plaza)
  bird.visible = false
  const glasses = [me, them].map(({ x, z }) => s.prop(mirror, V(x * 1.04, 0, z + 0.7), 0, plaza))
  const thread = s.prop((b) => b.pipe([V(), V(0, 0, 1)], 0.009, cream, CLOTH, 4), V(), 0, plaza)
  const halo = s.glow(new T.RingGeometry(0.8, 1, 40), 0xffd27a, 0.9, plaza)
  const sprays = array(3, (k) => s.prop((b) => spray(b, k), V(), 0, plaza))
  for (const g of [...glasses, ...sprays, thread, halo]) g.visible = false

  // --- voice
  // Signs come round again. What is said is said once in a game: when somebody has
  // nothing left to say, they keep quiet.
  const shelf = (key, list) => { const i = (book.page[key] = (book.page[key] ?? -1) + 1); return list[i % list.length] }
  f.once = (key, list) => {
    const i = (book.page[key] ?? -1) + 1
    if (i >= list.length) return null
    book.page[key] = i
    return Array.isArray(list[i]) ? list[i] : [list[i], usual[key]]
  }
  f.line = (key, list) => say(shelf(key, list))
  // What Toupie and the crowd say on the first visit, then on the next ones.
  const been = visits(s.ctx.save)
  f.tale = (list) => list[been ? 1 + ((been - 1) % (list.length - 1)) : 0]
  // Everybody speaks through the panel: one place on screen for every voice.
  const actors = { rival, toupie, ...Object.fromEntries(people.map((q) => [q.id, q.a])) }
  f.speak = (who, line) => {
    if (!line) return false
    const [text, mood = 'calme'] = [].concat(line)
    actors[who].mood(mood)
    s.say({ name: actors[who].name }, say(text), { now: true })
    return true
  }
  // A remark of the rival in passing: rare, and never over somebody else.
  let quipped = -9
  f.quip = (key) => {
    if (s.time - quipped > 8 && !s.speaking && f.speak('rival', f.once(key, voice[key]))) quipped = s.time
  }
  f.judge = (key) => f.speak('toupie', f.once(key, words.toupie[key]))
  // Written above a head, so that nothing is only heard. Only the back rows are
  // in the frame when the camera is close.
  f.cry = (side, text, seconds = 1.7) => {
    const free = camp(side).filter((q) => !q.path.length && benches[q.slot][1] < -0.9), q = free.length ? shelf('crier', free) : null
    if (!q) return
    const [x, z] = benches[q.slot], sign = s.sign(say(text), spot(side * x * 0.8, 0, z), { up: 2.45, size: 0.28, keep: true })
    q.a.gesture('salut')
    s.later(seconds, () => sign.clear())
  }
  f.pop = (text, at, color = '#ffe08a', size = 0.5) => {
    const q = spot(at.x, at.y, at.z), sign = s.sign(say(text), q, { up: 0, size, color })
    s.tween(1.1, (k) => { sign.g.position.y = q.y + 0.55 * ease(k) }, () => sign.clear())
  }
  f.flash = (at, color = 0xffd27a, size = 0.4) => {
    halo.visible = true
    halo.position.set(at.x, at.y, at.z)
    halo.material.color.set(color)
    s.tween(0.4, (k) => { halo.scale.setScalar(size * (0.3 + k)); halo.material.opacity = 0.9 * (1 - k) }, () => { halo.visible = false })
  }
  // What an answer has done to the rival, written above the head and heard at once.
  f.effect = (key) => {
    const up = s.sign(words.effects[key], spot(them.x, 0, them.z), { up: 2.1, size: 0.24, color: '#ffd77a' })
    s.string(key === 'calme' ? 330 : 494)
    s.later(3.4, () => up.clear())
  }
  let puffs = 0
  f.spray = (at, size = 0.8) => {
    const g = sprays[puffs++ % sprays.length]
    g.visible = true
    s.tween(0.8, (k) => {
      g.position.set(at.x, at.y + size * (0.5 * k - 1.3 * k * k), at.z)
      g.scale.setScalar(size * (0.1 + 0.9 * Math.sqrt(k)))
      g.rotation.set(k * 2, k * 3, 0)
    }, () => { g.visible = false })
  }
  f.thud = (hard = 1) => { s.ctx.game?.music?.impact?.(hard > 0.6 ? 'heavy' : 'guard'); s.string(hard > 0.6 ? 98 : 147) }
  f.gong = () => { s.bell(330); s.tween(1.2, (k) => { plate.rotation.x = 0.35 * (1 - k) * sin(k * 26) }) }
  f.thread = (from, to) => {
    thread.visible = !!from
    if (!from) return
    thread.position.set(from.x, from.y, from.z)
    thread.quaternion.setFromUnitVectors(V(0, 0, 1), V(to.x - from.x, to.y - from.y, to.z - from.z).normalize())
    thread.scale.z = Math.hypot(to.x - from.x, to.y - from.y, to.z - from.z)
  }
  // Backs to the stand, a mirror in front of each player.
  f.mirrors = (on) => {
    for (const g of glasses) g.visible = on
    f.stay(on)
    rival.face(yaw + (on ? PI : 0))
  }
  // Nothing wakes a tired rival up like being accused for nothing.
  f.stung = false
  f.shaky = (stand) => clumsy(p, stand, f.mood, f.stung ? Math.min(1, book.row) : book.row) * grip(f.score[0] - f.score[1]) * (f.sting ? 1.15 : 1) * f.nerve
  f.stay = (back = false) => { const q = ground(me.x, me.z); s.ctx.place?.(q.x, q.z, yaw + (back ? PI : 0)) }

  // --- crowd and points
  f.cheer = (side, loud = 1) => {
    camp(side).forEach((q, i) => { if (!q.path.length) s.later(0.06 * i, () => { q.hop = 0.5 * loud }) })
    if (loud > 1) f.cry(side, side < 0 ? shelf('cheerMe', words.cheerMe) : shelf('cheerThem', words.cheerThem))
  }
  // -3 to 3, for the hero. At each step somebody crosses the plaza. One person
  // stays on each side whatever happens: both camps must be able to shout.
  f.crowd = (step) => {
    const was = book.crowd
    book.crowd = clamp(was + step, -3, 3)
    if (was === book.crowd) return
    const from = step > 0 ? 1 : -1, q = camp(from).filter((x) => !x.path.length).sort((a, b) => a.slot - b.slot)[0], used = camp(-from).map((x) => x.slot)
    if (!q) return
    q.side = -from
    q.slot = benches.findIndex((_, i) => !used.includes(i))
    // Behind the camera, so as not to walk in front of the players.
    q.path = [ground(from * 4.4, 4.2), ground(-from * 4.4, 4.2), bench(q)]
    q.lost = 0
    q.a.walk(q.path[0], 2.6)
    const way = step > 0 ? 'me' : 'them'
    if (!s.speaking) f.speak(q.id, f.once('cross.' + q.id + '.' + way, [words.crowd[q.id][way]]))
  }
  f.versus = () => s.ui.show({ versus: [{ name: s.name('hero'), score: f.score[0] }, { name: s.name(p.rival), score: f.score[1] }] })
  // who: 0 for the hero, 1 for the rival. at: where the points are born.
  f.points = (who, n, at) => {
    f.score[who] = Math.max(0, f.score[who] + n)
    f.versus()
    if (!n) return
    f.pop((n > 0 ? '+' : '−') + Math.abs(n), at, n > 0 ? '#ffe08a' : '#ff9c86', 0.56)
    if (n < 0) return s.bad()
    who ? s.string(262) : s.good()
    f.cheer(who ? 1 : -1, n > 2 ? 2 : 1)
  }
  // Points of one attempt. One remark out of two, so that a good throw can be
  // enjoyed in silence.
  f.result = (who, n, at, r, special) => {
    const total = n * (r.double ? 2 : 1), miss = n <= 0, toll = miss && f.sky.toll
    if (miss && !total && !toll) f.pop(special === 'leafy' ? 'Feuille !' : special === 'wet' ? 'Plouf !' : 'Raté', at, '#c9d2e4', 0.42)
    f.points(who, total - toll, at)
    if (!who && n > 2) f.crowd(1)
    if (!who && miss && stage === 3 && book.proof === 'garde' && !book.used) return pocket(r, at)
    if (special || toll) f.judge(special || 'toll')
    else if ((f.turn + who) % 2) miss ? f.quip(who ? 'excuse' : 'tease') : n > 1 && f.quip(who ? 'gloat' : 'grudge')
  }
  // What was kept in a pocket helps once, and everybody can see where it comes from.
  function pocket(r, at) {
    book.used = 1
    f.speak('rival', voice.filch)
    s.later(0.6, () => {
      s.string(300)
      f.points(0, r.double ? 4 : 2, { ...at, y: at.y + 0.3 })
      f.crowd(-1)
    })
  }

  // --- time
  f.wait = function* (seconds, skip = false) {
    for (let left = seconds; left > 0; left -= f.dt) {
      yield
      if (skip && left < seconds - 0.4 && f.c.pressed) return
    }
  }
  f.tween = function* (seconds, step) {
    for (let t = 0; t < seconds; t += f.dt) {
      step(ease(t / seconds))
      yield
    }
    step(1)
  }
  f.beaten = () => {
    book.losses++
    book.row++
    book.crowd = Math.max(book.crowd, -1)
  }
  // Long enough to be read. The action button moves on.
  f.lines = function* (list) {
    for (const [who, line] of list) {
      if (!f.speak(who, line)) continue
      s.ui.show({ prompt: { act: 'Suite' } })
      if (who === 'toupie') perch(-1)
      yield* f.wait(reading(say([].concat(line)[0])) + 0.25, true)
    }
    s.ui.show({ prompt: null })
  }
  // Lets somebody finish what was said over a move, unless the player is in a hurry.
  f.hear = function* () { while (s.speaking && !f.c.pressed) yield }
  f.rule = function* (text, title) {
    f.reminder = say(text)
    s.ui.banner(f.reminder, title)
    f.gong()
    yield* f.wait(Math.max(1.8, reading(say(text))), true)
    f.calm()
  }
  // Somebody who does nothing gets a remark, then the rule once more. The rival tires
  // of it first, then Toupie, and somebody of the crowd changes sides.
  f.nudge = () => {
    let next = 7, turn = 0
    return (t) => {
      if (t < next) return
      next += 7
      if (turn++ % 2) s.ui.banner(f.reminder, words.reminder, 'good')
      else if (voice.slow[(book.page.slow ?? -1) + 1]) f.quip('slow')
      else if (f.judge('dawdle')) f.crowd(-1)
    }
  }
  // A rule that has been read must not stand in front of the targets.
  f.calm = () => { if (s.ui.state.banner) s.ui.state.banner.left = 0.2 }
  // best: the right answer, when there is one. Most questions are an attitude.
  f.ask = function* (question, best) {
    let answer = null
    f.tip = () => ({ pick: best ?? 0, free: best === undefined, think: 0.8 })
    s.ui.log.push({ kind: 'ask', who: say(question.who), text: say(question.text) })
    s.ui.ask({ ...question, who: say(question.who), text: say(question.text), options: question.options.map((x) => ({ text: say(x.text), note: x.note && say(x.note) })) }, (i) => (answer = i))
    while (answer === null) yield
    f.tip = null
    return answer
  }
  // Both arms of the clock: the drum that everybody hears, and sees in the lamps.
  f.drum = (period) => { f.tempo = period ? { period, k: 0, count: 0 } : null }
  f.off = () => (f.tempo ? Math.min(f.tempo.k, 1 - f.tempo.k) * f.tempo.period : 9)
  // Seconds left in the hourglass. True once it is empty.
  f.late = (t) => {
    if (!f.sky.hourglass) return false
    s.ui.show({ clock: 'Sablier ' + Math.max(0, Math.ceil(f.sky.hourglass - t)) })
    return t > f.sky.hourglass
  }
  f.gauges = (list) => s.ui.show({ gauges: f.sky.power ? [...list, { name: 'Vent', value: 0.5 + 0.5 * f.sky.wind(f.t), from: 0.42, to: 0.58 }] : list })

  // --- views
  f.view = (name, seconds = 0.8) => {
    const [from, to, fov] = Array.isArray(name) ? name : shots[name]
    label.show(f.cloth.visible && (name === 'front' || name === 'wide' || name === 'prize'))
    lean = name === 'play' ? 0.35 : 0
    if (name === 'face') for (const g of glasses) g.visible = false
    s.cam(spot(...from), spot(...to), fov, seconds)
  }

  // --- the merry-go-round
  f.face = (k) => { ride.wheel.rotation.y = -k * turn }
  f.turnTo = function* (k, seconds = 2.2, loops = 0) {
    const from = ride.wheel.rotation.y, to = -(k + loops * 5) * turn
    let click = 0
    yield* f.tween(seconds, (e) => {
      ride.wheel.rotation.y = from + (to - from) * e
      if (Math.floor(e * 9) !== click) s.string([392, 494, 587, 494][(click = Math.floor(e * 9)) % 4])
    })
    f.face(k)
  }
  f.curtain = function* (k, open, seconds = 0.8) {
    yield* f.tween(seconds, (e) => ride.lift(k, open ? e : 1 - e))
  }

  // --- the duck
  let waddle = null
  f.walkDuck = (path, seconds, stay = false) => { waddle = { path, seconds, t: 0, stay }; bird.visible = true }
  Object.defineProperty(f, 'duckBusy', { get: () => !!waddle })
  f.crossDuck = () => f.walkDuck([[2.25, 1.1, -1.42], [-2.25, 1.1, -1.42]], 3.4)

  // --- the cheats, and the eye of the player
  const sign = s.sign('', rival.p, { up: 2.02, size: 0.27 })
  let lean = 0
  sign.show(false)
  f.spy = null
  // A move of the rival begins: a sign over the head, honest or not. Press to accuse.
  f.open = (moment) => {
    const { sign: kind, cheat } = moment, ducky = kind === 'canard' || kind === 'vrai'
    f.spy = { kind, cheat, age: 0, verdict: null }
    if (cheat) f.tally.cheats++
    sign.set(f.line('sign.' + kind, voice[kind] ?? words.signs[kind]))
    sign.show(true)
    rival.gesture({ etire: 'salut', poli: 'donne', canard: 'montre', vrai: 'montre' }[kind] ?? 'non')
    if (kind === 'siffle') [784, 880, 988, 880].forEach((n, i) => s.string(n, i * 0.16))
    if (ducky) {
      f.cry(1, f.line('quack', words.quack), 2.6)
      s.string(330)
      s.string(311, 0.12)
      if (kind === 'vrai') f.crossDuck()
      // You told the truth about the duck: your side tells you the truth too.
      if (book.duck === 'vu') f.cry(-1, kind === 'vrai' ? words.duck.here : words.duck.nowhere, 2.6)
    }
    // The referee is always looking elsewhere at the right moment, until the final.
    perch(stage < 3 && (cheat || ducky) ? 1.4 : -0.5)
    s.ui.show({ prompt: { ...s.ui.state.prompt, act: 'Dénoncer' } })
  }
  f.close = () => {
    f.spy = null
    sign.show(false)
    perch()
    s.ui.show({ prompt: null })
  }
  // What a careful player does: read the sign, remember the rule of this stand.
  f.watchful = () => (f.spy && !f.spy.verdict && f.spy.age > 0.75 && f.spy.kind === tells[stage] ? { press: true } : {})
  // Waits while the player may accuse. Returns 'caught', 'wrong' or null.
  f.guard = function* (seconds) {
    for (let t = 0; t < seconds; t += f.dt) {
      yield
      if (f.spy.verdict) return f.spy.verdict
    }
    return null
  }
  f.settle = function* (verdict, reveal, stand) {
    const at = { x: me.x, y: 2.1, z: me.z }
    s.ui.show({ prompt: null })
    rival.look(spot(-0.6, 1.5, 2))
    f.view('face', 0.35)
    if (verdict === 'caught') {
      f.tally.caught++
      sign.set(say(voice.trick[stand] ?? words.stands[stand].trick))
      reveal(true)
      rival.gesture('non')
      f.gong()
      f.points(0, 2, at)
      yield* f.wait(0.5)
      yield* f.lines([['rival', f.once('got.' + stand, voice.got[stand])]])
      if (stage === 3 && !book.saw) {
        book.saw = 1
        yield* f.lines([['toupie', f.tale(words.final.sawSame)]])
      } else if (stage === 3) yield* f.lines([['toupie', f.once('both', words.final.both)]])
      else yield* book.proof ? f.lines([['toupie', f.once('caught', f.tale(words.toupie.caught))]]) : evidence(stand)
      f.crowd(1)
      reveal(false)
    } else if (book.duck === 'couvert' && !book.told.includes('grace')) {
      // The favour you did about the duck, given back.
      book.told.push('grace')
      s.bad()
      yield* f.lines([['rival', f.once('wrong', voice.wrong)], ['toupie', words.duck.forgiven]])
    } else {
      // Somebody with nothing left to lose still pays: shouting at everything is no eye.
      const broke = !f.score[0]
      f.stung = true
      f.tally.wrong++
      broke ? f.points(1, 1, { x: them.x, y: 2.1, z: them.z }) : f.points(0, -1, at)
      if (broke) s.bad()
      yield* f.lines([['rival', f.once('wrong', voice.wrong)], ['toupie', broke ? f.once('broke', words.toupie.broke) : f.once('wrongRef', f.tale(words.toupie.wrong))]])
      f.crowd(-1)
    }
    rival.face(yaw)
  }
  // The first thing you catch stays in your hand. What you do with it comes back:
  // montre, a sore rival at the next stand; rend, a confession in the final; garde,
  // a throw saved in the final.
  function* evidence(stand) {
    const { proof } = words.stands[stand], keys = ['rend', 'montre', 'garde']
    const i = yield* f.ask({ who: 'Toupie', text: words.proofAsk, options: keys.map((k) => ({ text: proof[k] })) })
    book.thing = stand
    book.proof = keys[i]
    book.heart += i ? -1 : 1
    if (keys[i] === 'montre') {
      // From the next stand on, even when this one has to be played again.
      book.sting = stage + 1
      f.cheer(-1, 2)
      f.crowd(1)
    } else s.string(keys[i] === 'rend' ? 392 : 262)
    rival.gesture(['salut', 'non', 'non'][i])
    yield* f.lines([['rival', voice.proof[keys[i]]]])
  }
  // Two things that only happen in the final. A rival who owes you one says it before
  // cheating. And Toupie, who has been looking elsewhere all along, looks.
  f.owns = function* (moment) {
    if (stage !== 3 || !moment.cheat || book.proof !== 'rend' || book.quit) return moment
    book.quit = 1
    f.tally.cheats++
    f.tally.caught++
    f.view('face', 0.5)
    rival.look(spot(-0.6, 1.5, 2))
    rival.gesture('donne')
    s.string(392)
    yield* f.lines([['rival', voice.quits]])
    rival.face(yaw)
    return { cheat: false }
  }
  f.sees = function* (reveal) {
    if (stage !== 3 || (book.saw ?? 0) >= (book.bet === 'canard' ? 2 : 1)) return false
    const again = book.saw
    book.saw = (again ?? 0) + 1
    reveal(true)
    f.view('judge', 0.4)
    f.gong()
    toupie.gesture('montre')
    yield* f.lines((again ? [words.final.sawAgain] : [words.final.saw, words.final.sawToo]).map((line) => ['toupie', line]))
    reveal(false)
    return true
  }
  // The rule of the eye, once per stage, even after a restart.
  f.warn = function* () {
    if (book.told.includes(stage)) return
    book.told.push(stage)
    const { reminder } = f
    yield* f.lines([['sait', f.tale(words.whisper[stage])]])
    yield* f.rule(words.watch[stage], words.watchTitle)
    f.reminder = reminder
  }

  // --- twists that belong to the place, not to a stand
  const veil = p.twist === 'brume' ? array(9, () => s.glow(new T.CircleGeometry(0.95, 28), 0xdfe8ee, 0.34, plaza)) : []
  const leaf = p.twist === 'feuilles' ? s.prop(bigLeaf, V(), 0, plaza) : null

  s.hint = () => f.tip?.() ?? null
  f.tick = (dt, time, c) => {
    Object.assign(f, { dt, t: time, c })
    if (f.tempo) {
      f.tempo.k += dt / f.tempo.period
      if (f.tempo.k >= 1) {
        f.tempo.k -= 1
        f.tempo.count++
        f.thud(f.tempo.count % 2 ? 1 : 0.3)
      }
    }
    if (f.spy) {
      f.spy.age += dt
      if (c.pressed && !f.spy.verdict && f.spy.age > 0.12) f.spy.verdict = f.spy.cheat ? 'caught' : 'wrong'
      sign.g.position.copy(spot(them.x - lean, rival.p.y + 2.02 - o.y, them.z))
    }
    ride.update(time, f.sky.wind(time), f.tempo?.k)
    for (const q of people) {
      if (q.path.length) {
        // Somebody held up by a wall of the street ends up there all the same.
        if (Math.hypot(q.a.p.x - q.path[0].x, q.a.p.z - q.path[0].z) > 0.35 && (q.lost += dt) < 14) continue
        q.lost = 0
        q.path.shift()
        q.path.length ? q.a.walk(q.path[0], 2.6) : watchStand(q)
      } else if (q.hop > 0) {
        q.hop = Math.max(0, q.hop - dt)
        const at = bench(q)
        q.a.drive({ x: at.x, y: at.y + 0.2 * Math.abs(sin(q.hop * 2 * PI)), z: at.z, yaw: facing(at, spot(q.side * 0.9, 1, -2.4)), speed: 0 })
      }
    }
    if (waddle) {
      waddle.t = Math.min(1, waddle.t + dt / waddle.seconds)
      const n = waddle.path.length - 1, i = Math.min(n - 1, Math.floor(waddle.t * n)), k = waddle.t * n - i, [a, b] = [waddle.path[i], waddle.path[i + 1]]
      bird.position.set(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k + 0.02 * Math.abs(sin(time * 9)), a[2] + (b[2] - a[2]) * k)
      bird.rotation.set(0, Math.atan2(a[0] - b[0], a[2] - b[2]), 0.13 * sin(time * 9))
      if (waddle.t === 1) {
        bird.visible = waddle.stay
        waddle = null
      }
    }
    veil.forEach((m, i) => {
      const k = f.sky.fog(time)
      m.visible = k > 0.02
      m.material.opacity = 0.5 * k
      m.position.set((i - 4) * 0.62 + 0.25 * sin(time * 0.7 + i), 1.95 + 0.4 * sin(i * 2.1 + time * 0.3), -1.62 - 0.03 * i)
    })
    if (leaf) {
      const k = f.sky.leaf(time)
      leaf.visible = k !== null
      leaf.position.set(-3 + 6 * k, 2 + 0.3 * sin(k * 9), -1.4)
      leaf.rotation.set(0.5 * sin(time * 3), 0.6 * sin(time * 2.2), 0.7 * sin(k * 9))
    }
    plaza.position.y = o.y + (s.still ? 0 : f.sky.quake(time) ? 0.03 * sin(time * 61) : f.sky.rumble(time) ? 0.008 * sin(time * 47) : 0)
    f.each?.(dt, time)
    if (f.script.next().done && !f.out.failed) f.out.done = true
    return f.out
  }
  f.versus()
  return f
}

function mirror(b) {
  for (let i = 0; i < 3; i++) b.pipe([V(0, 0.95, 0), V(0.26 * sin(i * 2.1), 0, 0.26 * cos(i * 2.1))], [0.022, 0.028], dark, WOOD, 6)
  b.pipe([V(0, 0.9, 0), V(0, 1.24, 0)], 0.022, gold, GOLD, 6)
  b.place(0, 1.46, 0, [-0.12, 0, 0], () => {
    cut(b, disc(0.24, 28), -0.02, 0.03, gold, 0xa8742c, GOLD)
    cut(b, disc(0.205, 28), 0.01, 0.006, 0xcfe3ea, 0xcfe3ea, FLAT)
  })
}
// Paper chips thrown outwards. One mesh: it grows and falls as a whole.
function spray(b, k) {
  const colors = [red, gold, cream, 0x2f7d74, 0x2c5a86]
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4 + k, h = 1 - (2 * (i + 0.5)) / 26, r = Math.sqrt(1 - h * h) * (0.6 + 0.4 * sin(i * 7.3) ** 2)
    b.place(r * cos(a), h * 0.8, r * sin(a) * 0.6, [i, i * 2, i * 3], () => b.box(0, 0, 0, 0.075, 0.045, 0.004, colors[i % 5], 0, CLOTH), 1)
  }
}
function bigLeaf(b) {
  const half = [0, 0.16, 0.3, 0.36, 0.33, 0.2, 0.02], colors = [0xc8622a, 0xb24a22]
  for (const side of [-1, 1]) b.skin([0, 1].map((k) => half.map((w, i) => V(side * k * w * (i % 2 ? 1.12 : 0.94), (i / 6 - 0.5) * 1.05, 0.06 * k))), (i) => colors[(i + (side > 0 ? 1 : 0)) % 2], CLOTH, false, false)
  b.pipe([V(0, -0.72, 0), V(0, 0.5, 0.01)], [0.02, 0.008], 0x7a3a1c, CLOTH, 5)
}
