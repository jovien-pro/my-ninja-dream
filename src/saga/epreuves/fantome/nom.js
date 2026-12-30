import { phase, near, V, T } from '../ruse/scene.js'
import { setting, furnish, serving, herald } from './commun.js'
import { lettered, chipped, garland, cord } from './accessoires.js'
import { shift } from './chambre.js'
import { pieces, strangers, swaps, breaths } from './regles.js'
import { phases, embers, twists, prompts, gauges, boards, targets, failed } from './textes.js'

// Phase 4. The name itself: caught letter by letter, put back in order while
// its faces fade, then said aloud. And a pot of tea for the wrong number of cups.
const low = 1.75, calmFor = 170
const orbits = [[-2.3, 3.3], [2.7, 3.9], [0.3, 5], [-4.1, 1.4], [4.2, 4.4], [0.4, 1], [-1.6, 5.6], [2.4, 0.9], [-3.6, 4.4]]

export const nom = phase('nom', ...phases.nom, (s) => {
  const set = setting(s, 'nom', { two: true, her: [3.98, 2.1] }), { room, rules, who, her, voice } = set, { ui, dice, run } = s, rule = herald(s, () => true)
  const name = pieces(who.N), seats = dice.shuffle(orbits), caught = []
  let calm = 1, stage = 'gather', letters = [], mixed = false, step = 0, age = 0, row = [], pick = 0, slots = 0, breath = 0, spoken = 0, rest = 0, missed = 0, big = null, chosen = false
  const gate = room.at(1.1, -1.5), threshold = s.zone(gate, 1.4)
  // What the echo was told at the door decides how its name comes out of it.
  const mood = { reste: { flame: 0.8, near: 0.45, gust: 1, wait: 0.6 }, va: { flame: 1.35, near: 1, gust: 1, wait: 1 }, ouvre: { flame: 1, near: 1, gust: 0.6, wait: 0.3 } }[run.door] ?? { flame: 1, near: 1, gust: 1, wait: 1 }
  const life = rules.flame * mood.flame
  // Close to the door, or all around the room.
  const around = ([x, z]) => [1.1 + (x - 1.1) * mood.near, 0.6 + (z - 0.6) * mood.near]
  threshold.show(false)
  furnish(s, set)
  s.prop(garland, { x: shift, y: 0, z: 0 }, 0, room.g)
  room.slide(1)
  s.cam(room.eye(1.4, 8.8, 3.2), room.at(0.2, 0.6, 1.4), 48, 0)
  s.later(3, () => s.free())
  if (set.again) set.tell('nomAgain')
  else {
    set.tell('nomFirst')
    if (run.door) set.speak(voice.nomOpen[run.door])
  }
  rule.want('gather', () => set.rule('gather'))
  if (embers[s.twist]) rule.want('embers', () => ui.banner(embers[s.twist], twists[s.twist][0]))
  release(name[0], 0, false)

  function release(text, i, foreign) {
    if (stage !== 'gather') return
    const [x, z] = foreign ? seats[i % seats.length] : around(seats[i % seats.length]), from = foreign ? her.p : room.at(1.1, -2.2), p = V(from.x, s.base.y + 1.6, from.z)
    letters.push({ text, foreign, m: lettered(s, p, text, foreign && voice.token), x, z, turn: dice.range(0, 6), beat: dice.range(0, 6), speed: dice.range(0.75, 1.05), flame: life * dice.range(0.8, 1.15), state: 'free', calm: foreign ? 4 : 2.2 * mood.wait })
  }
  function drift(l, dt) {
    const gust = (s.twist === 'vent' ? 1.9 : 1) * mood.gust
    l.turn += dt * 0.42 * gust
    l.beat += dt * 1.25 * l.speed
    if (!l.foreign) l.calm -= dt
    const q = room.at(l.x + 1.35 * Math.sin(l.turn), l.z + 0.95 * Math.cos(l.turn)), k = 1 - Math.exp(-dt * 1.5), { p } = l.m
    p.x += (q.x - p.x) * k
    p.z += (q.z - p.z) * k
    // Out of the door, they first fly over everybody's head.
    p.y += (s.base.y + (l.calm > 0 ? 2.6 : 1.95 + 0.8 * Math.sin(l.beat)) - p.y) * (1 - Math.exp(-dt * 4))
    const h = p.y - s.base.y
    l.m.glow(Math.max(0, 1 - (h - 1.15) / 1.6), h < low && l.calm <= 0, s.base.y)
    l.m.g.scale.setScalar(l.foreign ? 1 : 0.62 + 0.38 * Math.min(1, l.flame / (life * 0.5)))
    if (l.foreign || (l.flame -= dt) > 0) return
    l.flame = life
    const [x, z] = around(dice.pick(orbits))
    Object.assign(l, { x, z })
    s.burst(V(p.x, s.base.y, p.z))
    s.string(185)
    calm -= 0.1
    set.chat('guttered', {}, 3)
  }
  // Her letters come for the last lantern of the line, and unhook it.
  function chase(l, dt) {
    const prey = caught.at(-1), { p } = l.m
    l.calm -= dt
    if (!prey || l.calm > 0) return drift(l, dt)
    const d = near(p, prey.m.p) || 1, step = Math.min(d, 1.9 * dt)
    p.x += ((prey.m.p.x - p.x) / d) * step
    p.z += ((prey.m.p.z - p.z) / d) * step
    p.y += (prey.m.p.y - p.y) * (1 - Math.exp(-dt * 3))
    l.m.glow(1, false, s.base.y)
    if (d > 0.6) return
    l.calm = 5
    caught.pop()
    Object.assign(prey, { state: 'free', flame: life })
    prey.m.halo.visible = true
    s.burst(V(p.x, s.base.y + 0.5, p.z))
    s.string(196)
    calm -= 0.05
    set.chat('unhooked', {}, 2)
  }
  function gather(dt) {
    const hero = s.hero
    for (const l of [...letters]) {
      if (l.state !== 'free') continue
      l.foreign ? chase(l, dt) : drift(l, dt)
      if (near(hero, l.m.p) > (l.foreign ? 0.7 : 1.05) || l.m.p.y - s.base.y > low || (!l.foreign && l.calm > 0)) continue
      if (l.foreign) {
        // Back to its owner, who was looking for it.
        l.state = 'home'
        s.bad()
        set.slip()
        calm -= 0.08
        set.react('hers')
        const from = l.m.p.clone(), to = V(her.p.x, s.base.y + 1.2, her.p.z)
        s.tween(0.9, (k) => {
          l.m.p.lerpVectors(from, to, k)
          l.m.p.y += Math.sin(k * Math.PI)
        }, () => {
          l.m.clear()
          letters = letters.filter((x) => x !== l)
        })
        continue
      }
      l.state = 'caught'
      l.m.halo.visible = false
      caught.push(l)
      s.burst(V(l.m.p.x, s.base.y + 0.5, l.m.p.z))
      s.string(440 * 2 ** (caught.length / 6))
      set.chat('caughtLetter', {}, 2)
      if (!mixed && name.length > 1) {
        mixed = true
        s.later(2.5, () => {
          if (stage !== 'gather') return
          rule.want('strangers', () => set.rule('strangers'))
          her.gesture('donne')
          name.slice(1).forEach((t, i) => s.later(0.9 * i, () => release(t, i + 1, false)))
          strangers(name, voice.who.name).forEach((t, i) => s.later(3 + i, () => release(t, name.length + i, true)))
        })
      }
    }
    // A fan over the hero's head: they follow, and hide nothing.
    caught.forEach((l, i) => {
      const { p, g } = l.m, side = (i - (caught.length - 1) / 2) * Math.min(0.52, 2.6 / caught.length), k = 1 - Math.exp(-dt * (6 - 0.4 * i))
      p.x += (hero.x + side * Math.cos(hero.yaw) - p.x) * k
      p.z += (hero.z - side * Math.sin(hero.yaw) - p.z) * k
      p.y += (hero.y + 2.8 - 0.12 * side * side + 0.05 * Math.sin(s.time * 2.4 + i) - p.y) * k
      g.scale.setScalar(g.scale.x + (0.68 - g.scale.x) * k)
    })
    if (age > 9) set.chat('guesses', { j: jumble() }, 11)
    const led = caught.length === name.length && near(hero, gate) < 1.5
    threshold.show(caught.length === name.length)
    if (!led) return
    threshold.show(false)
    for (const l of letters.filter((x) => x.state === 'free')) {
      l.m.clear()
      letters = letters.filter((x) => x !== l)
    }
    enter('line')
  }
  const jumble = () => {
    let t = dice.shuffle(name).join('').toLowerCase()
    // By chance, the right one: she must not find it so soon.
    if (t === name.join('').toLowerCase()) t = [...t].reverse().join('')
    return t[0].toUpperCase() + t.slice(1)
  }
  function enter(next) {
    stage = next
    age = step = 0
  }

  // In a row, in front of the door. Faces fade, then the lanterns trade places.
  const width = Math.min(1.05, 6 / name.length), size = Math.min(1, width / 0.72), seat = (i, n = row.length) => room.at(0.3 + (i - (n - 1) / 2) * width, 1.9, 1.05)
  const slot = (i) => {
    const x = 0.3 + (i - (name.length - 1) / 2) * width
    return room.at(x, -2.5, cord(x) - 0.4 * size)
  }
  function glide(l, to, seconds, arc = 0, end) {
    const from = l.m.p.clone()
    s.tween(seconds, (k) => {
      const e = k * k * (3 - 2 * k)
      l.m.p.lerpVectors(from, to, e)
      l.m.p.y += arc * Math.sin(k * Math.PI)
      l.m.g.position.z += Math.abs(arc) * 0.5 * Math.sin(k * Math.PI)
    }, end)
  }
  const veil = (l, on) => l.m.sign.set(on ? '·' : l.text)
  function line() {
    if (step === 0) {
      step = 1
      row = dice.shuffle(caught)
      // A row that already reads right would spoil it.
      if (row.length > 1 && row.map((l) => l.text).join('') === name.join('')) row.push(row.shift())
      row.forEach((l, i) => {
        l.m.g.scale.setScalar(size)
        glide(l, seat(i), 1.1, 0.4)
      })
      s.cam(room.eye(0.3, 7.1, 2.1), room.at(0.3, -0.6, 1.85), 48, 1)
      rule.want('hang', () => {
        age = 0
        set.rule('hang')
      })
    } else if (step === 1 && rule.has('hang') && age > 6.6) {
      step = 2
      row.forEach((l) => veil(l, true))
      s.string(220)
      set.chat('shuffle', {}, 3)
    } else if (step >= 2 && age > 7.7 + (step - 2) * 1.05) {
      if (row.length < 2 || step - 2 >= swaps(row.length)) return enter('hang')
      const a = dice.int(0, row.length - 2), b = a + 1 + (row.length > 3 && dice.next() < 0.5 && a < row.length - 2 ? 1 : 0)
      ;[row[a], row[b]] = [row[b], row[a]]
      glide(row[a], seat(a), 0.85, 0.42)
      glide(row[b], seat(b), 0.85, -0.42)
      s.string(330 + 40 * step)
      step++
    }
  }
  function hang(dt, c) {
    rest -= dt
    if (c.pulse === 'left') pick = Math.max(0, pick - 1)
    if (c.pulse === 'right') pick = Math.min(row.length - 1, pick + 1)
    row.forEach((l, i) => {
      const y = s.base.y + 1.05 + (i === pick ? 0.24 : 0)
      l.m.p.y += (y - l.m.p.y) * (1 - Math.exp(-dt * 12))
      l.m.halo.visible = i === pick
      l.m.glow(1, i === pick, s.base.y)
    })
    if (!c.pressed || rest > 0) return
    const l = row[pick]
    if (l.text !== name[slots]) {
      rest = 1.2
      missed++
      s.bad()
      set.slip()
      calm -= 0.12
      veil(l, false)
      s.later(1.1, () => row.includes(l) && veil(l, true))
      return set.react('misplaced')
    }
    row.splice(pick, 1)
    l.m.halo.visible = false
    veil(l, false)
    glide(l, slot(slots), 0.7, 0.5, () => s.burst(V(l.m.p.x, l.m.p.y - 0.6, l.m.p.z)))
    row.forEach((x, i) => glide(x, seat(i), 0.4))
    pick = Math.min(pick, Math.max(0, row.length - 1))
    s.string(440 * 2 ** (slots / 6))
    rest = 0.5
    missed = 0
    if (++slots < name.length) return set.chat('placedLetter', {}, 2)
    enter('voice')
    rest = 1.4
    s.good()
    s.cam(room.eye(0.3, 6.6, 1.7), room.at(0.3, -1.2, 2), 50, 1)
    set.go([[2.9, 1]], 1.5, () => room.at(0.8, -0.6))
    set.hush(() => set.choose('voix', ['ensemble', 'moi', 'elle'], voice.voice, { text: voice.voice.ask }, (who) => {
      rest = 0.6
      if (who === 'elle') return whisper()
      chosen = true
      rule.want('voice', () => set.rule('voice'))
    }))
  }

  function speak(dt, c) {
    if (!chosen || (rest -= dt) > 0) return
    const [from, to] = zone(spoken)
    if (c.held) {
      breath += dt / (1.9 - 0.3 * spoken)
      if (breath < 1) return
    } else if (!breath) return
    const air = breath
    breath = 0
    if (air < from || air > to) {
      rest = 1
      s.bad()
      set.slip()
      calm -= 0.08
      return set.react(air < from ? 'faint' : 'hoarse')
    }
    shout(spoken)
    set.speak(voice.said[spoken], {}, { now: true })
    her.gesture(['non', 'donne', 'salut'][spoken])
    rest = spoken < 2 ? 3.4 : 2
    if (++spoken === breaths.length) return enter('cups')
    // Somebody asked to finish.
    if (spoken === 2 && run.voix === 'moi') {
      chosen = false
      set.hush(() => {
        her.gesture('salut')
        shout(2)
        set.speak(voice.shouted)
        spoken = 3
        enter('cups')
      })
    }
  }
  // Two people breathe better than one: a wider mark to let go in.
  const zone = (k) => breaths[k]?.map((x, i) => x + (run.voix === 'ensemble' ? [-0.05, 0.05][i] : 0)) ?? [0, 1]
  // The first time, very low, from the last person who thought they could.
  function whisper() {
    shout(0)
    for (const line of voice.whispered) set.speak(line)
    set.hush(() => {
      spoken = 1
      rest = 0.3
      chosen = true
      rule.want('voice', () => set.rule('voice'))
    })
  }
  // The name crosses the street: rings of air, and every lantern answers.
  function shout(k) {
    big?.clear()
    big = s.sign(who.N, room.at(0.3, -0.6, 0), { size: 0.7 + 0.35 * k, up: 1.5, color: '#ffe3a0', back: '#11192d00' })
    const g = big.g, mark = big
    s.tween(1.8 + 0.4 * k, (t) => g.scale.setScalar(0.7 + 0.5 * t), () => mark.clear())
    for (let i = 0; i <= k; i++) {
      const ring = s.glow(new T.RingGeometry(0.94, 1, 72), 0xffd98c, 0.85)
      ring.rotation.x = -Math.PI / 2
      ring.layers.set(2)
      const c = room.at(0.3, 0.4, 0.12)
      ring.position.copy(c)
      s.later(0.22 * i, () => s.tween(1.5, (t) => {
        ring.scale.setScalar(0.4 + (5 + 5 * k) * t)
        ring.material.opacity = 0.85 * (1 - t)
      }, () => (ring.visible = false)))
      s.string(330 * 2 ** ((i * 4) / 12), i * 0.08)
      s.string(330 * 2 ** ((i * 4 + 7) / 12), i * 0.08 + 0.04)
    }
    caught.forEach((l, i) => s.later(0.07 * i, () => s.burst(V(l.m.p.x, l.m.p.y - 0.6, l.m.p.z))))
  }

  // Tea. Her hand has always known how many cups there are.
  function cups() {
    const table = room.at(5.15, -0.2, 0.45), once = (n, t) => step === n && age > t && !s.speaking && ++step
    if (once(0, 2.4)) {
      const eye = room.eye(4.3, 2.7, 1.75)
      set.go(serving, 1.8, () => eye)
      s.cam(eye, room.at(5.15, -0.6, 0.86), 44, 1.4)
      for (const line of voice.memory) set.speak(line)
    } else if (once(1, 4)) {
      s.string(784)
      set.tip = { pick: 1, think: 1 }
      ui.ask({ text: voice.tea.ask, options: voice.tea.replies.map(([text]) => set.say(text)) }, (i) => {
        set.tip = null
        her.gesture(['non', 'rire', 'donne'][i])
        set.speak(voice.tea.replies[i].slice(1))
        step = 3
      })
    } else if (once(3, 0)) {
      const third = s.prop(chipped, room.at(5.3, 0.03, 0.42), 0)
      s.tween(0.35, (k) => third.scale.setScalar(Math.max(0.01, k)))
      s.burst(V(table.x, table.y - 0.8, table.z))
      s.string(988)
      s.cam(room.at(4.75, 1.25, 1), V(table.x - 0.05, table.y + 0.08, table.z), 38, 1.2)
      set.speak(voice.third[run.jars ? 'mixed' : (run.slips ?? 0) > 5 || run.failures ? 'clumsy' : 'careful'])
      age = 0
    } else if (once(4, 0.8)) {
      s.cam(room.at(4.55, 1.75, 1.45), room.at(5.16, -0.9, 1.06), 40, 1.2)
      if (run.tact) set.speak(voice.farewell[run.tact])
      age = 0
    } else if (once(5, 1.4)) {
      set.speak(voice.end)
      age = 0
    } else if (once(6, 1)) {
      her.gesture('rire')
      s.bell(659)
      age = 0
    } else if (step === 7 && age > 1.8) return { done: true }
    return {}
  }

  s.hint = () => {
    if (set.tip) return set.tip
    if (ui.asking) return {}
    if (stage === 'gather') {
      if (s.view) return {}
      const hero = s.hero, mine = letters.filter((l) => l.state === 'free' && !l.foreign).sort((a, b) => a.flame - b.flame || near(hero, a.m.p) - near(hero, b.m.p))[0]
      return mine ? { go: mine.m.p, r: 0.3, key: 'lettre' + letters.indexOf(mine), think: 0.8 } : { go: gate, r: 0.8 }
    }
    if (stage === 'hang') {
      const goal = row.findIndex((l) => l.text === name[slots])
      if (rest > 0 || goal < 0) return {}
      return goal === pick ? { press: true, key: 'bon' + slots, think: 1.2 } : { stick: { x: s.time % 0.5 < 0.25 ? Math.sign(goal - pick) : 0, y: 0 } }
    }
    if (stage === 'voice') return rest > 0 || !chosen ? { hold: false } : { hold: breath < (zone(spoken)[0] + zone(spoken)[1]) / 2, key: 'souffle' + spoken, think: 0.6 }
    return {}
  }

  return (dt, time, c) => {
    room.steam(time)
    age += dt
    rule.update()
    if (stage === 'cups') {
      if (!step && age < dt * 2) ui.show({ rows: [], gauges: [], prompt: null })
      return cups()
    }
    if (stage !== 'line' && !(stage === 'voice' && !chosen) && !(stage === 'gather' && s.view)) calm -= dt / calmFor
    if (calm <= 0) return { failed: dice.pick(failed.nom) }
    if (stage === 'gather') gather(dt)
    else if (stage === 'line') line()
    else if (stage === 'hang') hang(dt, c)
    else if (stage === 'voice') speak(dt, c)
    if (stage === 'hang' || stage === 'voice') row.forEach((l, i) => i === pick || (l.m.halo.visible = false))
    const free = letters.filter((l) => l.state === 'free' && !l.foreign), dying = free.reduce((a, l) => Math.min(a, l.flame / life), 1)
    set.idle('nomIdle', dt, stage !== 'gather' || !!s.view)
    const seen = stage === 'gather' ? caught.map((l) => l.text) : name.slice(0, slots), clue = missed > 1 ? '(' + name[slots] + ')' : '?'
    ui.show({
      title: set.say(stage === 'voice' ? boards.voice : name.length > 1 ? boards.letters : boards.letter, { k: name.length }),
      rows: stage === 'voice' ? (voice.volumes ?? boards.volumes).map((text, i) => ({ text, tone: i < spoken ? 'ok' : i === spoken ? 'now' : 'dim' }))
        : [{ text: name.map((_, i) => seen[i] ?? (i === seen.length ? clue : '?')).join(' '), tone: 'now' }],
      gauges: [
        { name: gauges.calm, value: calm, tone: calm < 0.3 ? 'bad' : '' },
        ...(stage === 'gather' && free.length ? [{ name: gauges.flame, value: dying, tone: dying < 0.3 ? 'bad' : '' }] : []),
        ...(stage === 'voice' ? [{ name: gauges.breath, value: breath, from: zone(spoken)[0], to: zone(spoken)[1] }] : []),
      ],
      prompt: stage === 'gather' ? (s.view ? null : { move: free.length ? prompts.touch : prompts.lead }) : stage === 'hang' ? { move: prompts.pick, act: prompts.hook } : stage === 'voice' && chosen ? { act: prompts.say } : null,
    })
    const next = free.sort((a, b) => a.flame - b.flame)[0]
    return { hold: stage !== 'gather', target: stage !== 'gather' ? undefined : next ? { name: targets.letter, x: next.m.p.x, z: next.m.p.z } : { name: targets.door, x: gate.x, z: gate.z }, meter: (caught.length + slots + spoken) / (2 * name.length + 3) }
  }
})
