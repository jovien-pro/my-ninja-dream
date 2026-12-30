import { T, V, phase, clamp, ease } from '../ruse/scene.js'
import { brief, marks, tones } from './regles.js'
import * as t from './textes.js'
import { broom, chair, cushion, lampX, paperLamp, theatre } from './decor.js'
import { clueShape } from './pieces.js'
import { lookout, puppet, shadow } from './ombres.js'
import { cleaner } from './balayeur.js'
import { open, painted } from './carnet.js'

// 4. A shadow theatre plays the night back. The evidence waits on the apron and
// goes on stage in the right order; then the suspects walk behind the screen.
// What was done with the torn sheet (run.torn) and with two feet (run.feet) comes
// back here, and the last chair is for the witness nobody called.
const w = 4.5, h = 2.05, floor = 0.82

function paper(pen, x, y) {
  const glow = pen.createRadialGradient(x / 2, y * 0.46, y * 0.1, x / 2, y / 2, x * 0.56)
  glow.addColorStop(0, '#fff0bd')
  glow.addColorStop(0.55, '#ffd27c')
  glow.addColorStop(1, '#b9682f')
  pen.fillStyle = glow
  pen.fillRect(0, 0, x, y)
  // Joints of the paper, then the painted roofs of the street.
  pen.fillStyle = '#8a4a2430'
  for (let i = 1; i < 6; i++) pen.fillRect((x * i) / 6, 0, 3, y)
  for (const q of [0.34, 0.67]) pen.fillRect(0, y * q, x, 3)
  pen.fillStyle = '#a4572b70'
  for (const [a, b, c] of [[0.03, 0.2, 0.52], [0.2, 0.17, 0.62], [0.68, 0.16, 0.6], [0.8, 0.2, 0.48]]) {
    pen.fillRect(x * (a + 0.02), y * c, x * (b - 0.04), y * (0.94 - c))
    pen.beginPath()
    pen.moveTo(x * (a - 0.02), y * (c + 0.02))
    pen.quadraticCurveTo(x * (a + b * 0.3), y * (c - 0.03), x * (a + b / 2), y * (c - 0.13))
    pen.quadraticCurveTo(x * (a + b * 0.7), y * (c - 0.03), x * (a + b + 0.02), y * (c + 0.02))
    pen.fill()
  }
  pen.fillStyle = '#7a3d1ea0'
  pen.fillRect(0, y * 0.935, x, y)
}

const capital = (text) => text[0].toUpperCase() + text.slice(1)

export const accusation = phase('accusation', t.titles.accusation, t.goals.accusation, (s) => {
  const o = open(s, 5.5), { c, run, line, voice } = o, { ui } = s, name = s.name
  o.turn(4)
  run.struck ??= []
  run.knots ??= 0
  s.ctx.passers?.(false)
  const clues = c.clues, n = clues.length, truth = c.suspects.find((x) => x.who === c.truth)
  const called = (x) => (x.nobody ? t.nobody.name : name(x.who))
  const stand = s.prop((b) => theatre(b, w, h, floor, n), s.spot(3, 0), s.yaw())
  const screen = new T.Group()
  screen.position.y = floor
  stand.add(screen)
  const sheet = painted(s, w, h, 260, paper, screen)
  sheet.mesh.position.y = h / 2
  sheet.draw()
  const dark = s.glow(new T.PlaneGeometry(0.001, 0.001), 0x2b110c, 1, screen).material
  const cast = new T.Group()
  cast.position.set(0, h * 0.065, 0.02)
  screen.add(cast)
  const lamps = clues.map((_, i) => [false, true].map((on) => {
    const g = s.prop((b) => paperLamp(b, on), { x: lampX(i, n, w), y: floor + h - 0.02, z: 0.3 }, 0, stand)
    g.visible = !on
    return g
  }))
  const light = (i, on) => lamps[i].forEach((g, k) => (g.visible = !!k === on))
  // Nobody asked who holds the sticks, or who sweeps at the back.
  const ghost = puppet(cast, dark, w / 2, { scale: 0.72, tool: shadow(new T.Group(), dark, broom, 0.55) })
  ghost.start(w / 2 - 0.62)
  const actor = puppet(cast, dark, w / 2, { scale: 1.15 })
  actor.g.visible = false

  // The hero has the best seat, among those who talked.
  const seats = [[-0.4, -1.5], [-0.5, 2.05], [0.9, -2.3], [1, 2.9]].map(([a, b]) => s.spot(a, b))
  // They got up to see better: the cushions are behind their heels.
  const back = s.yaw()
  seats.forEach((p) => s.prop(cushion, V(p.x + 0.46 * Math.sin(back), p.y, p.z + 0.46 * Math.cos(back)), back))
  s.ctx.place?.(seats[0].x, seats[0].z, s.yaw())
  const liars = c.lies.map((l) => l.who), guests = c.witnesses.filter((x) => x.who !== c.truth)
  // Those who lied sit in front when the evening ends on them.
  if (c.none) guests.sort((a, b) => liars.includes(b.who) - liars.includes(a.who))
  // Read out loud, the first of them does not come, or comes to look at a wall.
  const sulk = run.torn === 'lire' && liars[0], front = s.yaw(Math.PI)
  const seated = guests.filter((x) => c.none || x.who !== sulk).slice(0, sulk && !c.none ? 2 : 3).map((x, i) => s.actor(x.who, { x: seats[i + 1].x, z: seats[i + 1].z, yaw: s.yaw(x.who === sulk ? 2.2 : 0) }))
  // They wait behind the screen: the one who did it, and the one who saw it.
  const man = s.actor(cleaner, { ...s.spot(4.05, 0.75), yaw: front }), guilty = c.none ? null : s.actor(c.truth, { ...s.spot(4, -0.55), yaw: front })
  const wings = [man, guilty].filter(Boolean), seat = s.spot(4.3, 1.62), stick = s.prop(broom, s.spot(3.85, 1.04), front), spare = s.prop(chair, seat, s.yaw(0.18))
  const backstage = (on) => {
    for (const a of wings) a.show(on)
    stick.visible = spare.visible = on
  }
  backstage(false)
  stick.rotation.z = 0.12

  let patience = sulk ? 0.85 : 1, patched = false, idle = 0, mode = '', act = null, ready = null, step = 0
  const view = (seconds = 0.9) => s.cam(s.spot(-3.1, 0.35, 1.95), s.spot(6.7, 0.62, 1.58), 42, seconds)
  view(0)
  const bore = (dt, rate) => {
    patience -= dt * rate
    if (patience <= 0 && !ready) ready = { failed: t.failed4 }
  }

  // ------------------------------------------------------------- the thread
  const known = (clue) => {
    const got = (run.clues ?? []).find((k) => k.id === clue.id)
    return (got && !got.worn) || (run.facts ?? []).some((f) => f.clue === clue.id && f.watch)
  }
  const items = s.dice.shuffle([
    ...clues.map((clue) => ({ clue, name: clue.name })),
    ...(run.junk ?? []).slice(0, Math.max(1, Math.min(2, 7 - n))).map((junk) => ({ clue: null, name: junk })),
  ])
  let focus = 0, label = null
  function board() {
    ui.show({ title: t.notebook, rows: [
      ...clues.map((k) => ({ text: k.name + ' · ' + (k.watch <= step ? t.labels.staged : known(k) ? t.fill(t.labels.watch, { v: t.watch(k.watch) }) : t.labels.unknown), tone: k.watch <= step ? 'ok' : known(k) ? 'now' : 'bad' })),
      ...(run.facts ?? []).filter((f) => f.kind === 'alibi').map((f) => ({ text: t.fill(t.rows.alibi, { n: name(f.who) }), tone: 'dim' })),
    ] })
  }
  function thread() {
    mode = 'thread'
    items.forEach((x, i) => {
      x.home = V((i - (items.length - 1) / 2) * Math.min(0.68, 4.2 / items.length), floor, 0.42)
      x.g = s.prop(clueShape(x.name), x.home, 0.3, stand)
      x.g.scale.setScalar(1.15)
    })
    label = s.sign('', V(), { size: 0.17, up: 0, parent: stand })
    ui.banner(t.rules4.open)
    s.say(cleaner, line(t.stageLines.start))
    if (sulk) s.say(cleaner, line(c.none ? t.torn.turned : t.torn.absent, { n: name(sulk) }), { mood: 'peine' })
    aim(0)
    board()
    enter()
  }
  function aim(to) {
    focus = to
    const x = items[focus]
    label.set(x.name)
    label.g.position.set(x.home.x, floor + 0.55, 0.6)
    s.string(294 + 40 * focus)
  }
  // The shadow of the night comes in and waits for its cue.
  function enter() {
    actor.g.visible = true
    actor.start(-w / 2 - 0.3)
    act = { kind: 'enter', age: 0 }
  }
  function send() {
    const x = items[focus], right = x.clue?.watch === step + 1
    x.sent = right
    x.tried = step
    act = { kind: right ? 'right' : 'wrong', age: 0, x, from: x.g.position.clone(), prop: shadow(cast, dark, clueShape(x.name), 1.5) }
    act.prop.visible = false
    label.show(false)
    s.string(523)
  }
  function judged() {
    const { x, kind, prop } = act
    if (kind === 'wrong') {
      prop.removeFromParent()
      prop.traverse((m) => m.geometry?.dispose())
      x.g.visible = true
      x.g.position.copy(x.home)
      act = null
      label.show(true)
      return enter()
    }
    prop.position.set(-w / 2 + 0.75 + (step + 0.5) * ((w - 1.9) / n), 0, -0.006)
    props.push(prop)
    light(step, true)
    step++
    board()
    s.bell(196 + 60 * step)
    act = null
    if (c.sight?.watch === step) return passer()
    resume()
  }
  function resume() {
    if (step === n) {
      run.threaded = true
      items.forEach((y) => (y.g.visible = false))
      return replay()
    }
    label.show(true)
    let next = focus
    while (items[next].sent) next = (next + 1) % items.length
    aim(next)
    enter()
  }
  // Somebody else was up that night, and the notebook knows who: a second shadow
  // crosses, or, when the shadow we follow is the one that was seen, a window opens.
  function passer() {
    const { who: liar, from } = c.sight, window = liar === c.truth, goal = window ? from : liar
    if (!goal) return resume()
    const words = { v: t.watch(step), a: name(goal), n: name(goal) }, pool = window ? t.passer.window : t.passer.cross
    if (window) {
      act = { kind: 'window', age: 0, other: lookout(cast, dark), left: Infinity }
      act.other.g.position.set(0.95, 0.95, 0.004)
      act.other.pose(0, 0)
      s.string(330)
    }
    const cross = (gait) => {
      if (window) return (act.left = 1.8)
      act = { kind: 'cross', age: 0, other: puppet(cast, dark, w / 2, { scale: 1.05 }), gait }
      act.other.start(-w / 2 - 0.3)
    }
    // Somebody whose sheet came back folded saves you the question.
    if (run.torn === 'plier') {
      s.good()
      patience = Math.min(1, patience + 0.15)
      s.say(liar, line(voice(liar).torn[window ? 'window' : 'back'], words), { mood: 'peine', now: true })
      return cross('guette')
    }
    const options = s.dice.shuffle([goal, ...s.dice.shuffle(c.witnesses.map((x) => x.who).filter((who) => who !== goal)).slice(0, 3)])
    s.later(window ? 1 : 0.4, () => ui.ask({ who: cleaner.name, text: capital(t.fill(pool.ask, words)), options: options.map(name) }, (i) => {
      const right = options[i] === goal
      if (!right) {
        run.knots++
        patience -= 0.1
      }
      right ? s.good() : s.bad()
      s.say(cleaner, line(right ? pool.right : pool.wrong, { ...words, n: name(options[i] ?? goal) }), { now: true })
      cross(right ? 'guette' : 'traine')
    }))
    s.hint = () => (ui.asking ? { pick: options.indexOf(goal), think: 1.5 } : hint())
  }
  function play(dt) {
    if (!act) return
    act.age += dt
    const { age, kind, x, prop, from } = act
    if (kind === 'enter') {
      if (actor.x < -0.35) actor.pose(truth.gait, dt)
      else act = { kind: 'wait', age: 0 }
      return
    }
    if (kind === 'wait') return actor.pose('balaie', dt * 0.4)
    if (kind === 'cross') {
      act.other.pose(act.gait, dt * 1.6)
      if (act.other.x < w / 2 + 0.3 && age < 9) return
      act.other.g.visible = false
      act = null
      return resume()
    }
    if (kind === 'window') {
      act.left -= dt
      act.other.pose(dt, ease(clamp(Math.min(age / 0.6, act.left / 0.5))))
      if (act.left > 0) return
      act.other.g.visible = false
      act = null
      return resume()
    }
    // The object leaves the apron, and only its shadow arrives.
    const k = clamp(age / 0.6)
    if (k < 1) {
      x.g.position.lerpVectors(from, V(0.3, floor + 0.5, 0.05), ease(k))
      return
    }
    x.g.visible = false
    prop.visible = true
    if (kind === 'right') {
      prop.position.set(actor.x + 0.42, 0.42 * (1 - ease(clamp((age - 0.6) / 0.8))), 0.01)
      actor.pose('balaie', dt)
      if (age > 1.6) {
        actor.pose(truth.gait, dt)
        if (!act.told) {
          act.told = true
          s.good()
          // Somebody else is about to speak: he leaves them the stage.
          if (c.sight?.watch !== step + 1) s.say(cleaner, line(t.stageLines.right), { now: true })
        }
      }
      if (age > 2.6) judged()
      return
    }
    if (!act.told) {
      act.told = true
      // The sheet he was given is a patch now. It holds once.
      const patch = run.torn === 'balai' && !patched
      patched = true
      if (!patch) {
        run.knots++
        patience -= 0.2
      }
      s.bad()
      if (patch) s.say(cleaner, line(t.torn.patch), { mood: 'ruse', now: true })
      else s.say(x.clue ? { name: t.notebook } : cleaner, line(x.clue ? t.stageLines.wrong : t.stageLines.junk, { j: x.name }), { now: true })
    }
    // A fall worth the ticket.
    const q = clamp((age - 0.7) / 0.5)
    prop.position.set(actor.x + 0.3, 0.02, 0.01)
    actor.g.rotation.z = 1.5 * q * q
    actor.g.position.y = 0.12 * Math.sin(q * Math.PI)
    if (age > 2.4) {
      actor.g.rotation.z = actor.g.position.y = 0
      judged()
    }
  }

  // ------------------------------------------------------------- the parade
  const line3 = () => [null, ...c.suspects.filter((x) => !run.struck.includes(x.who))]
  const props = []
  let list = [], pick = 0, charge = 0, looks = 0, seen = null
  function replay() {
    mode = 'replay'
    label?.show(false)
    ui.show({ prompt: null })
    ui.banner(t.rules4.walk, t.labels.night)
    actor.g.visible = true
    actor.start(-w / 2 - 0.3)
    if (run.asked) s.say(cleaner, line(t.coached, { g: t.gaitWords[truth.gait] }))
  }
  function parade() {
    mode = 'parade'
    list = line3()
    pick = 1
    // Nothing in front of the feet from now on.
    for (const m of props.splice(0)) s.tween(0.7, (k) => (m.position.y = -1.3 * k * k), () => (m.visible = false))
    if (c.none) ui.banner(run.struck.length ? t.nobody.again : t.nobody.rule)
    else ui.banner(run.struck.length ? t.rules4.bold : t.rules4.parade, run.struck.length ? t.labels.turn : undefined)
    show()
  }
  function show() {
    const x = list[pick]
    actor.start(-w / 2 - 0.3)
    // Nobody walks: the sweeper at the back has the stage to himself.
    actor.g.visible = !x?.nobody
    charge = 0
    ui.show({ title: t.labels.suspects, rows: [
      { text: t.parade.shadow, tone: x ? 'dim' : 'now' },
      ...c.suspects.map((q) => {
        const out = run.struck.includes(q.who), alibi = (run.facts ?? []).some((f) => f.kind === 'alibi' && f.who === q.who)
        return { text: called(q) + (out ? ' · ' + t.parade.struck : alibi ? ' · ' + t.parade.alibi : ''), tone: q === x ? 'now' : out ? 'bad' : alibi ? 'dim' : '' }
      }),
    ] })
    ui.speak(x ? called(x) : t.parade.shadow, x ? x.text || (x.nobody ? t.nobody.text : '…') : looks > 6 ? t.fill(t.labels.gait, { g: t.gaitWords[truth.gait] }) : t.labels.faceless, 60)
  }
  // After a mistake, the real one borrows the walk of whoever was accused, but forgets it near the curtains.
  function gaitOf(x) {
    const last = run.struck.at(-1)
    if (c.none || x?.who !== c.truth || !last || Math.abs(actor.x) > 1.05) return (x ?? truth).gait
    return c.suspects.find((q) => q.who === last).gait
  }
  function accuse(x) {
    charge = 0
    ui.hush()
    ui.show({ gauges: [], prompt: null })
    if (x.who === c.truth) return unmask()
    run.struck.push(x.who)
    patience = Math.max(0.35, patience - 0.25)
    mode = 'hurt'
    s.bad()
    s.bell(82)
    s.say(x.who, line(voice(x.who).hurt), { mood: 'peine', now: true })
    s.say({ name: t.curtain }, line(c.none ? t.nobody.wrong : t.bolder), { mood: 'ruse' })
    s.tween(1.4, (k) => (actor.g.rotation.x = 1.5 * k), () => {
      actor.g.rotation.x = 0
      actor.g.visible = false
    })
    o.then(() => {
      actor.g.visible = true
      parade()
    }, 0.3)
  }

  // ---------------------------------------------------------------- the end
  function unmask() {
    mode = 'end'
    s.hint = null
    ui.show({ rows: [] })
    s.good()
    s.bell(110)
    if (c.none) actor.g.visible = false
    backstage(true)
    s.later(0.5, () => {
      s.burst(s.spot(2.8, 0, 0.6))
      s.tween(1, (k) => {
        screen.position.y = floor - (h + 0.3) * k * k
      }, () => (screen.visible = false))
      s.cam(s.spot(-0.1, -0.3, 1.75), s.spot(4, -0.25, 1.5), 40, 1.3)
    })
    if (c.none) return s.later(1.7, innocence)
    s.later(1.6, () => guilty.gesture('non'))
    s.later(1.7, () => {
      s.say(c.truth, line(voice(c.truth).confession), { mood: 'peine' })
      o.then(() => {
        s.later(5, () => guilty.walk(s.spot(5, -4.6), 1.3))
        testify([run.asked && t.finale.asked, ...o.cast.testimony, o.nth(t.finale.why)])
      }, 0.3)
    })
  }
  // One witness was never called. The chair has been waiting since the morning.
  function testify(told, last) {
    s.cam(s.spot(0.7, 0.55, 1.68), s.spot(4.1, 1.12, 1.4), 38, 0.9)
    man.gesture('salut')
    s.say(cleaner, o.nth(t.finale.chair)[run.feet ?? 3], { mood: (run.feet ?? 3) % 2 ? 'peine' : 'joie' })
    s.say(cleaner, o.nth(t.finale.seat), { mood: 'calme' })
    o.then(() => {
      const from = stick.position.clone(), lean = stick.rotation.z, to = V(seat.x, spare.position.y + 0.51, seat.z)
      s.tween(0.9, (k) => {
        stick.position.lerpVectors(from, to, ease(k)).y += 0.25 * Math.sin(k * Math.PI)
        stick.rotation.z = lean * (1 - k)
      }, () => s.string(165))
      s.later(0.9, () => ui.banner(t.rules4.last, t.labels.last))
      s.later(1.5, () => o.ask({ who: cleaner.name, text: o.nth(t.finale.ask), options: tones.map((k) => t.finale.options[k]) }, (i) => {
        // To wait is an answer, and it is even one of the three.
        const tone = tones[i ?? 2], [text, mood] = o.nth(t.finale.reply[tone]), pupil = c.witnesses.findLast((x) => run.manners[x.who]?.tone === tone)
        tone === 'presser' ? s.bell(98) : s.string(tone === 'taire' ? 220 : 440)
        run.last = tone
        s.say(cleaner, text, { mood })
        if (pupil) s.say(cleaner, t.fill(t.finale.seen[tone], { n: name(pupil.who) }), { mood: 'ruse' })
        for (const x of told) if (x) s.say(cleaner, t.fill(x, { n: c.none ? '' : name(c.truth) }), { mood: 'peine' })
        o.then(() => {
          tally()
          if (last) s.say(cleaner, last)
          tidy()
        })
      }, { patience: 15, think: 1.5 }))
    }, 0.2)
  }
  // The last thing in the street that is not in its place is the score. He
  // leaves one row, the only one with his name on it.
  function tidy() {
    s.say(cleaner, o.nth(t.lastly))
    o.then(() => {
      const left = ui.state.rows.length - 1
      man.gesture('montre')
      for (let i = 1; i <= left; i++) s.later(0.16 * i, () => {
        s.string(520 - 60 * i)
        ui.show({ rows: ui.state.rows.slice(1) })
      })
      s.later(0.16 * left + 0.8, () => s.say(cleaner, o.nth(t.finale.keep), { mood: 'joie' }))
      s.later(0.16 * left + 3.6, () => (ready = { done: true }))
    }, 0.5)
  }
  // Behind the screen there was only him, two sticks, and a paper culprit.
  let doll = null, fallen = null
  function innocence() {
    doll = puppet(stand, dark, w, { scale: 0.62 })
    doll.g.position.y = floor
    doll.g.position.z = 0.2
    doll.start(-0.1)
    s.say(cleaner, t.nobody.doll, { mood: 'ruse' })
    o.then(() => {
      const paper = doll, up = paper.g.position.y
      fallen = paper
      doll = null
      s.tween(0.7, (k) => {
        paper.g.rotation.x = -1.5 * k * k
        paper.g.position.y = up + 0.02 * k
      }, () => s.string(131))
      s.cam(s.spot(0.4, 0.2, 1.72), s.spot(4.05, 0.98, 1.5), 34, 0.9)
      man.gesture('non')
      s.say(cleaner, run.asked ? t.nobody.asked : t.nobody.plain)
      s.say(cleaner, t.fill(t.nobody.answer, { t: brief(truth.text || t.nobody.text, 160) }))
      o.then(() => {
        const [a, b] = seated
        if (a && b) {
          // Seen from the stage: the two of them are the show now.
          s.cam(s.spot(4.9, -0.6, 1.95), s.spot(0, -0.1, 1.2), 40, 1.1)
          // He has tidied it away meanwhile.
          s.later(0.8, () => (fallen.g.visible = false))
          s.later(0.9, () => [[a, b], [b, a]].forEach(([one, other]) => {
            one.look(other.p)
            one.mood('doute')
          }))
          s.later(3.2, () => [a, b].forEach((one, i) => one.face(s.yaw(i ? 1.1 : -1.1))))
          s.say(cleaner, t.fill(t.nobody.pair, { a: a.name, b: b.name }))
        }
        o.then(() => testify(o.cast.testimony, t.nobody.last), 0.4)
      }, 0.3)
    }, 0.4)
  }
  function tally() {
    const m = marks(run), wrong = run.struck.length, whole = (run.clues ?? []).filter((k) => !k.worn).length, tone = (k) => (k > 0.7 ? 'ok' : k > 0.4 ? '' : 'bad')
    ui.show({ title: t.tally.title, rows: [
      { text: t.fill(t.tally.temoins, { x: run.told ?? 0, y: run.tellable ?? 0 }), tone: tone(m.temoins) },
      { text: t.fill(t.tally.indices, { x: whole, y: n }), tone: tone(m.indices) },
      { text: t.fill(t.tally.mensonge, { x: Math.round(100 * (run.credit ?? 0)) }), tone: tone(m.mensonge) },
      { text: t.fill(run.knots > 1 ? t.tally.fils : t.tally.fil, { x: run.knots }), tone: tone(m.fil) },
      { text: t.fill(wrong > 1 ? t.tally.wrongs : wrong ? t.tally.wrong : c.none ? t.tally.none : t.tally.right, { x: wrong }), tone: wrong ? 'bad' : 'ok' },
      { text: t.fill(t.finale.row, { n: cleaner.name }), tone: 'now' },
    ] })
  }

  const hint = () => {
    if (mode === 'thread') {
      if (act?.kind !== 'wait') return null
      const sure = items.findIndex((x) => !x.sent && x.clue?.watch === step + 1 && known(x.clue)), guess = items.findIndex((x) => !x.sent && x.clue && !known(x.clue) && x.tried !== step)
      const goal = sure >= 0 ? sure : guess
      return focus === goal ? { press: true, key: 'send' + step } : { stick: { x: goal > focus ? 1 : -1 }, think: 2.6, key: 'cue' + step }
    }
    if (mode !== 'parade') return null
    // Looks at one walk at a time, and compares it with the one of the night.
    const x = list[pick], clear = (q) => q && (run.facts ?? []).some((f) => f.kind === 'alibi' && f.who === q.who)
    if (x && seen === pick && gaitOf(x) === truth.gait) return { hold: true, key: 'accuse' }
    if (seen === pick || clear(x)) return { stick: { x: 1 }, key: 'turn' + pick }
    if (actor.x < (run.struck.length ? 1.1 : 0.2)) return { key: 'look' + pick }
    seen = pick
    return { key: 'look' + pick }
  }
  s.hint = hint
  // A restart after the thread goes straight back to the suspects.
  if (run.threaded) {
    step = n
    clues.forEach((_, i) => light(i, true))
    parade()
  } else thread()

  return (dt, time, input) => {
    if (ready) return ready
    ghost.pose('balaie', dt)
    if (mode === 'thread') {
      play(dt)
      if (mode !== 'thread') return { hold: true }
      items.forEach((x, i) => {
        if (!x.g.visible || act?.x === x) return
        const on = i === focus
        x.g.position.y += (floor + (on ? 0.14 + 0.02 * Math.sin(time * 4) : 0) - x.g.position.y) * Math.min(1, dt * 10)
        x.g.rotation.y = on ? time * 0.9 : 0.3
      })
      if (act?.kind === 'wait') {
        idle += dt
        bore(dt, 0.013)
        if (idle > 9) {
          idle = 0
          s.say(cleaner, line(patience < 0.5 ? t.stageLines.bored : t.stageLines.cue))
        }
        if (input.pulse === 'left' || input.pulse === 'right') {
          let next = focus
          do next = (next + (input.pulse === 'left' ? -1 : 1) + items.length) % items.length
          while (items[next].sent)
          aim(next)
        } else if (input.pressed) {
          idle = 0
          send()
        }
      }
      ui.show({ gauges: [{ name: t.stageLines.patience, value: patience, tone: patience > 0.4 ? 'ok' : 'bad' }], prompt: { move: t.labels.pick, act: t.labels.send } })
      return { hold: true, text: step < n ? t.fill(t.labels.watch, { v: t.watch(step + 1) }) : '' }
    }
    if (mode === 'replay') {
      actor.pose(truth.gait, dt)
      if (actor.x > w / 2 + 0.3) actor.start(-w / 2 - 0.3), looks++
      if (looks > 1) parade()
      return { hold: true, text: '' }
    }
    if (doll) {
      doll.x = -0.1
      doll.pose(truth.gait, dt)
    }
    if (mode === 'parade') {
      const x = list[pick]
      actor.pose(gaitOf(x), dt * (charge ? 0.35 : 1), charge * 0.05)
      if (actor.x > w / 2 + 0.3) {
        actor.start(-w / 2 - 0.3)
        looks++
        if (looks % 4 === 0) s.say(cleaner, line(t.parade.slow))
      }
      bore(dt, 0.0085)
      if (input.pulse === 'left' || input.pulse === 'right') {
        pick = (pick + (input.pulse === 'left' ? -1 : 1) + list.length) % list.length
        show()
      } else if (input.held && x) {
        if (!charge) s.say({ name: t.curtain }, line(x.nobody ? t.nobody.hold : t.parade.hold), { now: true })
        charge += dt / 1.6
        s.string(200 + 300 * charge)
        if (charge >= 1) return void accuse(x)
      } else charge = 0
      ui.show({ gauges: [{ name: t.stageLines.patience, value: patience, tone: patience > 0.4 ? 'ok' : 'bad' }, ...(charge ? [{ name: x?.nobody ? t.nobody.charge : t.parade.charge, value: charge, tone: x?.nobody ? 'ok' : 'bad' }] : [])], prompt: { move: t.parade.turn, ...(x && { act: x.nobody ? t.nobody.close : t.parade.accuse }) } })
      return { hold: true, goal: t.goals.parade, text: x ? called(x) : t.parade.shadow }
    }
    return { hold: true, goal: mode === 'end' ? t.goals.fin : t.goals.parade, text: '' }
  }
})
