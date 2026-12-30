import { T, V, phase, clamp } from '../ruse/scene.js'
import { brief, spoken, statement, worn } from './regles.js'
import * as t from './textes.js'
import { desk, peg, washing, washingPosts, washingRope } from './decor.js'
import { cleaner, sweeping } from './balayeur.js'
import { open, painted } from './carnet.js'

// 3. The statement hangs on a washing line, one sheet per sentence. The liar
// walks behind it, head above the paper, and corrects a word at every reading.
// What becomes of the first torn sheet (run.torn) is remembered in the theatre.
const { step, top: high } = washing, sheet = washing

// Wraps the sentence on the sheet, with the old word crossed out.
function write(pen, w, h, { before, was, word, after, number, seen, state }) {
  pen.fillStyle = state === 'torn' ? '#e8c9b0' : '#fbf0d4'
  pen.fillRect(0, 0, w, h)
  pen.fillStyle = '#e9d9b2'
  for (let i = 0; i < 26; i++) pen.fillRect((i * 97) % w, (i * 53) % h, 40 + ((i * 31) % 60), 1.5)
  pen.strokeStyle = '#a83a26'
  pen.lineWidth = 5
  pen.strokeRect(12, 12, w - 24, h - 24)
  pen.fillStyle = '#a83a26'
  pen.font = '700 34px LeafText, system-ui, sans-serif'
  pen.textBaseline = 'alphabetic'
  pen.fillText(number, 34, 58)
  if (!seen) return
  // A full stop never begins a line: it stays with the word it follows.
  const run = [before, 0, was, 1, was && ' ', 0, word, was ? 2 : 0, after, 0], glued = /^[.,;:!?…»)]/
  const parts = []
  for (let i = 0; i < run.length; i += 2) for (const piece of run[i].split(/(?<= )/)) if (piece) parts.push([piece, run[i + 1]])
  // The largest letters that fit in the paper.
  for (let size = 62; size > 26; size -= 4) {
    pen.font = '700 ' + size + 'px LeafText, system-ui, sans-serif'
    const lines = [[]]
    let x = 0
    for (const [piece, kind] of parts) {
      const wide = pen.measureText(piece).width
      if (x + pen.measureText(piece.trimEnd()).width > w - 84 && x && !glued.test(piece)) {
        lines.push([])
        x = 0
      }
      lines.at(-1).push([piece, kind, x])
      x += wide
    }
    const tall = size * 1.22
    if (lines.length * tall > h - 96 && size > 30) continue
    let y = 58 + (h - 74 - lines.length * tall) / 2 + size
    for (const line of lines) {
      for (const [piece, kind, at] of line) {
        pen.fillStyle = kind === 1 ? '#9c8f7c' : kind === 2 ? '#a52414' : '#22202c'
        pen.fillText(piece, 42 + at, y)
        const wide = pen.measureText(piece).width
        if (kind) {
          pen.fillRect(42 + at, kind === 1 ? y - size * 0.32 : y + size * 0.12, wide, kind === 1 ? 6 : 4)
        }
      }
      y += tall
    }
    return
  }
}

export const mensonge = phase('mensonge', t.titles.mensonge, t.goals.mensonge, (s) => {
  const o = open(s, 5.5), { c, run, line, voice } = o, { ui } = s, name = s.name
  o.turn(3)
  run.credit = 1
  run.torn = ''
  s.ctx.passers?.(false)
  s.seen = { gusts: 0 }
  const found = new Map((run.clues ?? []).map((k) => [k.id, k]))
  const spoiled = (clue) => !!found.get(clue.id)?.worn
  s.prop(desk, s.spot(-2.6, 2.7), s.yaw(0.5))
  const lineAt = 2.4, front = s.yaw(Math.PI)
  const spotOf = (x, i, n) => s.spot(lineAt + x, (i - (n - 1) / 2) * step)
  const width = 5 * step + 0.5
  s.prop((b) => washingPosts(b, width), s.spot(lineAt, 0), s.yaw())
  const cord = s.prop((b) => washingRope(b, width), s.spot(lineAt, 0, washing.rope), s.yaw()), up = cord.position.y
  // The line comes off its hooks with the statement: nobody is cut at the throat.
  let fallen = false
  const unhook = (down) => {
    if (down === fallen) return
    fallen = down
    s.tween(0.7, (k) => {
      const q = down ? 1 - k * k : k * (2 - k)
      cord.position.y = s.base.y + 0.02 + (up - s.base.y - 0.02) * q
    })
  }
  const audience = c.witnesses.filter((w) => !c.lies.some((l) => l.who === w.who)).slice(0, 4)
  // In a row, so that whoever speaks is seen.
  const bench = audience.map((w, i) => {
    const p = s.spot(-0.7 + 0.9 * (i - 1), -3 - 0.5 * (i - 1))
    return { who: w.who, p, a: s.actor(w.who, { ...p, yaw: s.yaw(-0.5) }), manner: run.manners[w.who] }
  })
  // They were questioned an hour ago. The first mistake wakes one of them up.
  const friends = bench.filter((w) => w.manner?.ok === 1 && w.manner.tone !== 'presser'), sore = bench.filter((w) => w.manner?.tone === 'presser' && w.manner.ok < 1)
  const stand = s.spot(-2.2, 0)
  s.ctx.place?.(stand.x, stand.z, s.yaw())
  const keeper = sweeping(s, { ...s.spot(4.9, -3.4), yaw: s.yaw(2.2) })
  let liar = null, round = null, index = 0, ready = null, steady = 0, wait = 0, tries = new Map()

  // Pegs, rope and paper of one version of the statement.
  function hang(list) {
    const n = list.length
    return list.map((x, i) => {
      const g = new T.Group(), top = s.spot(lineAt, (i - (n - 1) / 2) * step, high)
      g.position.copy(top)
      g.rotation.set(0, s.yaw(), 0, 'YXZ')
      s.root.add(g)
      const paper = painted(s, sheet.w, sheet.h, 330, write, g)
      paper.mesh.position.set(0, -sheet.h / 2 - 0.02, 0.012)
      const back = s.glow(new T.PlaneGeometry(sheet.w + 0.02, sheet.h + 0.02), 0x8f7c55, 1, g)
      back.position.set(0, -sheet.h / 2 - 0.02, -0.006)
      for (const q of [-0.6, 0.6]) s.prop(peg, { x: q, y: 0, z: 0 }, 0, g)
      return { ...x, i, g, paper, gone: false, state: '' }
    })
  }
  function render() {
    const { sheets, reading, blank } = round
    sheets.forEach((x, k) => {
      const now = x.at(reading), jump = round.hic(x)
      x.jump = jump
      x.text = now.before + now.word + now.after
      x.paper.draw({ ...now, after: now.after + (jump && reading > 0 ? t.hic : ''), number: k + 1 + ' / ' + sheets.length, seen: !blank || k === index || x.state, state: x.state })
    })
  }

  const cases = c.lies.map((l, k) => ({ ...l, k }))
  // Whoever is next waits behind, and sees what happens to the others.
  const stars = new Map()
  for (const { who } of cases) if (!stars.has(who)) stars.set(who, s.actor(who, { ...(stars.size ? s.spot(4.7, 1.6 + 0.9 * stars.size) : spotOf(0.75, 2, 5)), yaw: front }))
  function begin(k, second = false) {
    const lie = cases[k]
    if (!liar || liar.who !== lie.who) {
      liar?.a.walk(s.spot(4.6, 3.6), 1.7)
      liar = { who: lie.who, name: name(lie.who), a: stars.get(lie.who), v: voice(lie.who) }
    }
    const { v } = liar, own = v.lies?.[lie.clue.id]
    const claims = { ...t.claims, lie: own ? [own] : t.claims.lie, calm: v.calm ?? t.claims.calm, second: v.second ?? t.claims.second, after: v.after ?? t.claims.after, quote: v.quote }
    unhook(false)
    const talk = spoken(s.ctx.book, c.witnesses.find((w) => w.who === lie.who)?.talk, lie.who, s.ctx.save)
    const others = c.clues.filter((x) => x.id !== lie.clue.id && x.place.name !== lie.clue.place.name)
    round?.sheets.forEach((x) => (x.g.visible = false))
    tries = new Map()
    round = {
      lie, second, reading: 0, blank: k === 1, wrong: 0,
      // Read out loud in front of everybody, they do not wait for you any more.
      quick: k === 2 ? 0.62 : second && run.torn === 'lire' ? 0.8 : 1,
      sheets: hang(statement({ lie, clue: lie.clue, others, talk, second, claims, hedges: t.hedges, words: t.fill }, s.dice).map((x) => ({
        ...x, at: (n) => { const y = x.at(n), v = { v: t.watch(lie.clue.watch) }; return { ...y, before: t.fill(y.before, v), after: t.fill(y.after, v) } },
      }))),
      // The tell: first the lie hiccups, then everything but the lie.
      hic: (x) => (k ? false : second ? !x.lie : x.lie),
    }
    if (second) s.seen.quick = round.quick
    index = 0
    steady = 0
    wait = 0
    render()
    look(1)
  }
  const centre = (i) => spotOf(0, i, round.sheets.length)
  function look(seconds = 0.5) {
    const p = centre(index), from = s.spot(lineAt - 3.05, (index - (round.sheets.length - 1) / 2) * step + 0.95, 1.5), to = s.spot(lineAt, (index - (round.sheets.length - 1) / 2) * step + 0.42, 1.15)
    s.cam(from, to, 44, seconds)
    liar.a.walk({ x: p.x + (s.spot(0.62, 0).x - s.spot(0, 0).x), z: p.z + (s.spot(0.62, 0).z - s.spot(0, 0).z) }, 2.6)
    s.later(1, () => liar.a.face(front))
    pull()
  }
  // The face above the paper. Nothing on the first reading. After that, the wrong
  // sheet shows for a moment, and then comes the smile.
  let relax = null
  function pull() {
    const sheet = round.sheets[index], { a } = liar
    relax?.()
    if (!round.reading) return a.mood('doute')
    a.mood(sheet.lie ? 'peur' : 'ruse')
    if (sheet.lie) relax = s.later(1.3, () => a.mood('joie'))
  }

  // ------------------------------------------------------------------ proofs
  const proofs = () => {
    if (!round.second) return c.clues.map((clue) => ({ label: clue.name, text: clue.name + ' · ' + clue.place.name, note: brief(spoiled(clue) ? worn(clue.note) : clue.note, 96), right: clue.id === round.lie.clue.id }))
    const said = (run.facts ?? []).filter((f) => f.kind !== 'lieu').map((f) => {
      const clue = f.clue && c.clue(f.clue), words = { n: f.who && name(f.who), i: clue?.name, v: f.watch && t.watch(f.watch) }
      return { text: name(f.from) + ' · ' + t.fill(t.rows[f.kind], words), right: f.kind === 'heure' }
    })
    const talks = c.witnesses.filter((w) => w.who !== liar.who).map((w) => ({ text: name(w.who) + ' · ' + (voice(w.who).title ?? '«\u00a0' + brief(spoken(s.ctx.book, w.talk, w.who, s.ctx.save) || c.question, 58) + '\u00a0»') }))
    return [...said, ...talks]
  }
  // Five at most, always with the right one, in an order that does not tell.
  function choicesOf() {
    if (!round.proofs) {
      const list = proofs(), right = list.find((p) => p.right), rest = list.filter((p) => p !== right).slice(0, 4)
      round.proofs = s.dice.shuffle([right, ...rest])
    }
    return round.proofs
  }
  function stop() {
    const x = round.sheets[index], list = choicesOf()
    relax?.()
    liar.a.mood(x.lie && round.reading ? 'peur' : s.dice.pick(['ruse', 'calme', 'joie']))
    if (x.lie && round.reading) liar.a.look(s.spot(5, 3))
    ui.ask({ who: liar.name, text: '«\u00a0' + x.text + '\u00a0»', options: [...list.map(({ text, note, off }) => ({ text, note, off })), t.resume] }, (i) => {
      wait = 0
      liar.a.face(front)
      if (i === list.length) return
      const right = !!list[i].right
      // What proved nothing is crossed out: the same mistake is only made once.
      list[i].off = !right
      if (right && x.lie) return broken(x)
      if (++round.wrong > 1) s.later(3.2, drink)
      const pay = right ? (tries.has('near') ? 0.1 : 0) : x.lie ? 0.17 : 0.34
      if (right) tries.set('near', true)
      charge(pay)
      if (ready) return
      // One voice at a time: a friend or a grudge speaks before the notebook does.
      const taken = !right && street(list[i])
      if (!taken && (right || x.lie)) s.say({ name: t.notebook }, line(right ? t.verdicts.close : t.verdicts.tone), { now: true })
      else if (!taken) {
        s.say(liar.who, line(liar.v.wrong), { mood: 'ruse', now: true })
        bench.forEach((w, k) => s.later(0.4 + 0.2 * k, () => w.a.gesture(w.manner?.ok === 1 ? 'non' : 'rire')))
      }
      // Nobody is left alone with a list of names: two mistakes, two hints.
      if (!run.crossed && !right) {
        run.crossed = 1
        ui.banner(t.rules3.crossed, t.labels.tip)
      } else if (round.wrong === 3) ui.banner(t.rules3.lost[round.second ? 1 : 0], t.labels.tip)
    })
  }
  // The street takes sides, according to how it was treated at the table. True
  // when somebody spoke.
  function street(tried) {
    const spare = round.second ? [] : round.proofs.filter((p) => !p.right && !p.off && p !== tried)
    const friend = friends.shift(), w = friend ?? sore.shift()
    if (!w) return false
    const speak = (text, mood) => (s.say(w.who, text, { mood, now: true }), true)
    w.a.gesture(friend ? 'non' : 'montre')
    if (!friend) return speak(line(t.verdicts.heckle), 'colère')
    // Not enough left to cross one out: they ask the street for some patience.
    if (spare.length < 2) {
      run.credit = clamp(run.credit + 0.15)
      s.string(440)
      return speak(line(t.verdicts.excuse), 'colère')
    }
    const out = s.dice.pick(spare)
    out.off = true
    return speak(line(t.verdicts.friend, { i: out.label }), 'ruse')
  }
  function charge(pay) {
    if (!pay) return
    s.bad()
    run.credit = clamp(run.credit - pay)
    if (run.credit <= 0.001) ready = { failed: line(t.failed3) }
  }
  function broken(x) {
    const { lie, second } = round
    round.done = true
    x.state = 'torn'
    render()
    s.good()
    s.bell(220)
    s.burst({ x: x.g.position.x, y: s.base.y + 0.2, z: x.g.position.z })
    const low = s.spot(lineAt, 0, 0.05).y
    s.later(0.45, () => unhook(true))
    // The sheet falls, the others follow.
    round.sheets.forEach((y, i) => s.later(y === x ? 0 : 0.5 + 0.12 * i, () => s.tween(y === x ? 1.1 : 0.8, (k) => {
      y.g.position.y = low + (high - 0.05) * (1 - k * k) + 0.004 * i
      y.g.rotation.x = -1.62 * k
      y.g.rotation.z = (i % 2 ? 0.5 : -0.4) * k
    })))
    ui.show({ prompt: null, gauges: [] })
    ui.banner(line(t.verdicts.break), liar.name, 'good', 2.6)
    if (!second) {
      s.say(lie.who, lie.reply, { mood: 'peine', now: true })
      o.note(liar.name + ' : ' + lie.reply, 'ok')
      o.rows()
    } else {
      s.say(lie.who, line(liar.v.over), { mood: 'épuisé', now: true })
      s.say(cleaner, line(t.scraps))
    }
    liar.a.gesture('non')
    o.then(() => (lie.k === 0 && !second ? paper(lie) : introduce(lie.k + 1)), 0.4)
  }
  // The sheet is on the ground, between the two of them.
  function paper(lie) {
    const p = s.spot(lineAt - 0.1, 0)
    s.cam(s.spot(lineAt - 2.6, 0.75, 1.72), s.spot(lineAt + 0.2, 0.1, 0.95), 46, 0.9)
    liar.a.walk(s.spot(lineAt + 0.7, 0), 1.6)
    liar.a.mood('peine')
    o.ask({ who: t.notebook, text: line(t.sheet.ask, { n: liar.name }), options: t.sheet.options.map((x) => x.text) }, (i) => {
      run.torn = t.sheet.options[i]?.id ?? ''
      if (!run.torn) return recall(lie)
      const { v } = liar, act = run.torn
      liar.a.face(front)
      if (act === 'lire') {
        s.say({ name: t.notebook }, t.sheet.then.lire)
        run.credit = clamp(run.credit + 0.15)
        bench.forEach((w, k) => s.later(0.3 + 0.2 * k, () => w.a.gesture('rire')))
      }
      s.say(lie.who, line(v.torn[act]), { mood: { plier: 'peine', lire: 'colère', balai: 'doute' }[act] })
      if (act === 'balai') {
        keeper.man.walk(p, 3)
        s.say(cleaner, t.sheet.then.balai, { mood: 'joie' })
      } else s.string(act === 'plier' ? 440 : 262)
      o.note(t.sheet.row[act], act === 'lire' ? '' : 'ok')
      o.then(() => {
        if (act === 'balai') keeper.man.walk(s.spot(4.9, -3.4), 1.8)
        recall(lie)
      }, 0.3)
    }, { think: 1.5 })
  }
  // Someone saw the liar. If the interview missed it, it comes late, and it costs.
  function recall(lie) {
    if (!run.facts?.some((f) => f.kind === 'heure')) {
      const seer = bench.find((w) => w.who === c.sight.from) ?? bench[0] ?? { who: c.witnesses[0].who, p: s.spot(-0.7, -3) }
      s.cam(V(seer.p.x, seer.p.y + 1.62, seer.p.z).add(s.spot(1.1, 1.9).sub(s.spot(0, 0))), V(seer.p.x, seer.p.y + 1.3, seer.p.z), 42, 0.6)
      s.say(seer.who, line(t.verdicts.help, { n: liar.name, v: t.watch(c.sight.watch) }), { mood: 'doute' })
      ;(run.facts ??= []).push({ ...c.sight, from: seer.who })
      o.note(line(t.rows.heure, { n: liar.name, v: t.watch(c.sight.watch) }))
      charge(0.2)
    }
    o.then(() => {
      if (ready) return
      begin(lie.k, true)
      o.rows()
      ui.banner(t.rules3.again, t.labels.turn)
    })
  }
  function introduce(k) {
    if (!cases[k]) return finish()
    begin(k)
    ui.banner(line([t.rules3.open, t.rules3.blank, t.rules3.fast][k], { n: liar.name }))
    if (!k) s.later(9, () => !round.done && ui.banner(t.rules3.loop, t.labels.tip))
  }

  // -------------------------------------------------------------- the reading
  function turnPage() {
    const live = round.sheets.filter((x) => !x.gone)
    const at = live.findIndex((x) => x.i >= index && !x.gone)
    if (at < live.length - 1) index = live[at + 1].i
    else {
      index = live[0].i
      round.reading++
      if (c.weather.shuffle && round.reading) mix()
      if (round.reading === 1) drink()
      if (round.reading === 3) eat()
      if (round.reading > 3) {
        charge(0.2)
        s.say({ name: t.notebook }, line(t.verdicts.loops))
      }
    }
    render()
    look()
    if (round.sheets[index].jump && round.reading > 0) {
      s.string(740)
      if (!s.speaking && s.dice.next() < 0.5) s.say(liar.who, line(t.tics), { mood: 'peur' })
    }
  }
  // The second version has another tell, given after one reading or two mistakes.
  function drink() {
    if (!round?.second || round.done || round.drunk) return
    round.drunk = true
    s.say(liar.who, line(liar.v.water), { mood: 'ruse', now: true })
    ui.banner(line(t.rules3.hiccup, { n: liar.name }), t.labels.alert)
  }
  // A gust hangs the sheets back in another order.
  function mix() {
    s.seen.gusts++
    const old = round.sheets, next = s.dice.shuffle(old)
    next.forEach((x, i) => {
      x.i = i
      const from = x.g.position.clone(), to = s.spot(lineAt, (i - (next.length - 1) / 2) * step, high)
      s.tween(0.6, (k) => x.g.position.lerpVectors(from, to, k).setY(from.y + 0.5 * Math.sin(k * Math.PI)))
    })
    round.sheets = next
  }
  // Cornered, the liar swallows a sheet. An honest one, which is a clue too.
  function eat() {
    const x = round.sheets.find((y) => !y.lie && !y.gone && y.i !== index)
    x.gone = true
    s.tween(0.6, (k) => x.g.scale.setScalar(1 - 0.98 * k), () => (x.g.visible = false))
    s.say(liar.who, line(liar.v.eaten), { mood: 'ruse', now: true })
    ui.banner(line(t.rules3.eaten, { n: liar.name }), t.labels.alert)
  }
  function finish() {
    if (!cases.length) ui.banner(t.verdicts.honest, t.titles.mensonge, 'good')
    for (const l of c.chain) {
      s.say({ name: t.notebook }, line(t.verdicts.chain, { n: name(l.who) }))
      s.say(l.who, l.reply, { mood: 'peine' })
      o.note(name(l.who) + ' : ' + l.reply, 'ok')
    }
    round = null
    s.hint = null
    s.cam(s.spot(-3, 2.4, 2.2), s.spot(2.2, -0.4, 1), 48, 1.2)
    o.rows()
    o.then(() => (ready = { done: true }), cases.length ? 0.5 : 4)
  }

  s.hint = () => {
    if (!round || round.done) return null
    const target = round.sheets.findIndex((x) => x.lie)
    if (ui.asking) return { pick: round.proofs.findIndex((p) => p.right), think: 2.5 }
    // Reads everything once before accusing a sentence.
    if (!round.reading && !round.second) return { key: 'read' }
    if (index === target) return { press: steady > 0.3, key: 'stop' + round.second, think: 1.2 }
    return { key: 'wait' }
  }
  if (cases.length) s.say(cleaner, run.hung ? t.rewash : o.nth(t.drying))
  run.hung = 1
  introduce(0)
  o.rows()

  return (dt, time, input) => {
    if (ready) return ready
    keeper.tick(time)
    if (!round) return { hold: true }
    for (const x of round.sheets) if (!round.done) {
      const near = x === round.sheets[index]
      x.paper.mesh.material.color.setScalar(near ? 1 : 0.66)
      x.g.rotation.x = 0.035 * Math.sin(time * 1.7 + x.i) + (c.weather.shuffle ? 0.1 * Math.sin(time * 5 + x.i * 2) : 0)
      x.g.rotation.z = x.jump && near && round.reading > 0 ? 0.06 * Math.max(0, Math.sin(time * 7)) ** 6 * Math.sin(time * 50) : 0
    }
    if (round.done || ui.asking || s.talking) return { hold: true }
    const live = round.sheets[index], move = input.pulse === 'left' ? -1 : input.pulse === 'right' ? 1 : 0
    steady += dt
    ui.show({ gauges: [{ name: t.credit, value: run.credit, tone: run.credit > 0.4 ? 'ok' : 'bad' }], prompt: { move: t.labels.sheet, act: t.labels.stop } })
    if (move) {
      for (let k = index + move; k >= 0 && k < round.sheets.length; k += move) if (!round.sheets[k].gone) {
        index = k
        break
      }
      steady = 0
      wait = -2.5
      render()
      look(0.4)
    } else if (input.pressed && steady > 0.25) stop()
    else if ((wait += dt / round.quick) > 1.5 + live.text.split(/\s+/).length / 3.6) {
      wait = steady = 0
      turnPage()
    }
    return { hold: true, text: t.fill(t.labels.reading, { n: liar.name, a: round.reading + 1 }) }
  }
})
