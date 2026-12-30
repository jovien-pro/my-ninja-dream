import { phase, near, V } from '../ruse/scene.js'
import { setting } from './commun.js'
import { memory, hoard } from './accessoires.js'
import { whispers, tune, covered, blur } from './regles.js'
import { phases, sorting, prompts, gauges, boards, targets, failed } from './textes.js'

// Phase 1. Paper memories whisper around a room that has forgotten everything.
// The hero looks for the distance where a sentence is clear, then listens.
const oil = 230, listening = 3, weather = ['vent', 'brume', 'pluie', 'tour']
// Where memories like to hover, in the frame of the room.
const perches = [[-1.9, 3.5], [2.3, 3.3], [-3.6, 4.6], [3.4, 5.2], [0.2, 4.6], [-0.2, 1.6]]

export const murmures = phase('murmures', ...phases.murmures, (s) => {
  const set = setting(s, 'murmures', { keep: { floor: 0.34, wall: 0, window: 0, door: 0, bed: 0, table: 0, shelf: 0, partition: 0 } }), { room, rules, list, spots, voice } = set, { ui, dice, run } = s
  const waves = whispers(list.length), heard = [], wind = room.at(1, -0.5).sub(room.at(0, 0)).setY(0).normalize()
  let wave = -1, voices = [], left = oil, rest = 2.4, tick = 0, asked = null, sorted = false, ended = 0, jar = null, toll = 0, secret = run.tact ? null : 'kept'
  // The weather comes in after the first memory, once listening is understood.
  const denied = {}
  let blown = !weather.includes(s.twist), aim = null, turning = false, soaked = false
  const text = (v) => (v.lie === undefined ? v.objects.map((i) => list[i].hint).join(' ') : voice.lies[(v.lie + dice.int(0, 1) * 2) % voice.lies.length])
  const order = dice.shuffle([0, 1, 2, 3])
  s.cam(room.eye(1.9, 9.4, 3.9), room.at(0.9, -0.4, 0.8), 46, 0)
  set.scene(set.again ? voice.again : voice.open)
  s.later(set.again ? 3 : 6, () => s.free())

  // Two or three voices stand far enough apart for one body to fit between.
  function spread(n) {
    if (n === 1) return [perches[order[wave % 4]]]
    return n === 2 ? [[-2.9, 3.3], [3, 3.9]] : [[-3.4, 2.9], [3.7, 3.2], [0.2, 6]]
  }
  function call() {
    wave++
    rest = 0
    const seats = spread(waves[wave].length)
    voices = dice.shuffle(waves[wave]).map((w, i) => {
      const home = room.open(room.at(...seats[i])), best = dice.range(2.5, 3.4)
      const v = { ...w, home, text: '', kept: 0, clear: 0, loud: 0, gone: false, turn: dice.range(0, 6), m: memory(s, V(home.x, home.y + 1.35, home.z), best) }
      v.text = text(w)
      return v
    })
    if (!wave) set.rule('hear')
    else if (wave === 1) set.rule('roam')
    else if (wave === 2) set.rule('pair')
    else if (wave === 3) set.rule('turns')
    s.string(523 + 60 * wave)
    show(1.9)
  }
  // Turns the eyes towards the newcomers, from where the hero stands.
  function show(seconds) {
    const { x, z } = s.hero, mid = voices.reduce((a, v) => a.add(v.home), V()).divideScalar(voices.length), away = V(x - mid.x, 0, z - mid.z)
    if (away.length() < 1) away.copy(room.at(0, 1)).sub(room.at(0, 0)).setY(0)
    away.normalize().multiplyScalar(voices.length > 1 ? 6.6 : 4.2)
    s.cam(V(mid.x + away.x, s.base.y + 2.5, mid.z + away.z), V(mid.x, s.base.y + 1.2, mid.z), 50, 0.5)
    s.later(seconds, () => s.free())
  }
  function keep(v) {
    for (const i of v.objects) {
      heard.push(i)
      room.recall(spots[i].piece)
    }
    room.recall('floor', Math.min(1, 0.34 + (0.7 * heard.length) / list.length))
    // Each piece of the room is denied in its own way.
    const { piece } = spots[v.objects[0]], about = (denied[piece] ??= [...voice.pieces[piece]])
    // The first denial waits until the introductions are over.
    about.length ? set.speak(about.shift(), {}, { now: wave > 0 }) : set.react('kept')
    s.good()
    fly(v, room.at(spots[v.objects[0]].x, spots[v.objects[0]].z, spots[v.objects[0]].y + 0.6))
  }
  function send(v) {
    set.react('sent')
    s.good()
    fly(v, V(set.her.p.x, set.her.p.y + 1.3, set.her.p.z))
  }
  // Folds itself away where it belongs.
  function fly(v, to) {
    v.gone = true
    const from = v.m.p.clone()
    s.tween(1.2, (k) => {
      v.m.p.lerpVectors(from, to, k * k)
      v.m.p.y += 1.1 * Math.sin(k * Math.PI)
      v.m.show(1 - 0.7 * k)
    }, () => {
      s.burst(v.m.p)
      v.m.clear()
      voices = voices.filter((x) => x !== v)
      if (voices.length) return
      rest = 1.6
      // Two memories are enough to make somebody talk too much.
      if (secret === 'kept' && wave === Math.min(1, waves.length - 1)) secret = 'due'
      if (blown) return
      blown = true
      rest = 4.6
      set.twist()
    })
  }
  function judge(v) {
    asked = v
    if (!sorted) set.rule('sort')
    sorted = true
    ui.ask({ text: '« ' + v.text + ' » ' + sorting.ask, options: [set.say(sorting.mine), set.say(sorting.hers)] }, (i) => {
      asked = null
      const honest = v.lie === undefined
      if ((i === 0) === honest) return honest ? keep(v) : send(v)
      s.bad()
      set.slip()
      if (honest) {
        v.kept = 0.45
        return set.react('insists')
      }
      // The neighbour's memory moves in, with its furniture.
      set.react('fooled')
      run.jars = (run.jars ?? 0) + 1
      if (!jar) {
        jar = s.prop((b) => hoard(b, voice.token), { x: -1.35 - 0.4, y: 0, z: -1 }, 0.4, room.g)
        s.tween(0.7, (k) => jar.scale.setScalar(Math.max(0.01, k * (1.25 - 0.25 * k))))
      }
      fly(v, room.at(-0.4, -1, 1.2))
    })
  }

  // What the weather does to voices.
  const shift = () => (blown ? rules.shift : 0), sight = () => (blown ? rules.sight : 99)
  const rain = (time) => (blown && rules.shower ? time % (rules.shower[0] + rules.shower[1]) : 0), covering = (time) => rain(time) > rules.shower?.[0]
  const centre = (v) => V(v.m.p.x + wind.x * shift(), 0, v.m.p.z + wind.z * shift())
  // The last ones cut each other short: only one ribbon is lit at a time.
  const speaker = (open, time) => (wave === 3 && open.length > 1 ? open[Math.floor(time / 4.4) % open.length] : null)
  function listen(time) {
    const hero = s.hero, ahead = V(-Math.sin(hero.yaw), 0, -Math.cos(hero.yaw)), open = voices.filter((v) => !v.gone), turn = speaker(open, time)
    for (const v of open) {
      const c = centre(v), d = near(hero, c)
      v.d = d
      v.facing = d < 0.01 ? 1 : ((c.x - hero.x) * ahead.x + (c.z - hero.z) * ahead.z) / d
      v.loud = turn ? (v === turn ? 1 : 0) : open.length > 1 ? covered(d, v.facing) : Math.max(0, 1.25 - d / 9)
      v.own = turn && v !== turn ? 0 : tune(d, v.m.best)
    }
    for (const v of open) {
      const noise = open.length > 1 ? Math.max(...open.filter((o) => o !== v).map((o) => o.loud)) : 0
      v.clear = v.own * (1 - 0.85 * noise) * (covering(time) ? 0.15 : 1)
    }
    return turn ?? open.sort((a, b) => b.clear - a.clear)[0]
  }

  function swap() {
    // The tower strikes: memories change seats, and lose what was not finished.
    const open = voices.filter((v) => !v.gone), seats = open.length > 1 ? open.map((v) => v.home) : [room.open(room.at(...dice.pick(perches)))]
    open.forEach((v, i) => {
      v.home = seats[(i + 1) % seats.length]
      v.kept = Math.min(v.kept, 0.2)
      s.burst(v.m.p)
    })
    s.bell(220)
    run.twisted++
  }

  // Only the sentence being listened to. The others fold themselves into a title.
  function rows(v) {
    const out = heard.length ? [{ text: set.say(boards.kept, { k: heard.length, m: list.length }), tone: 'ok' }] : []
    if (v) out.push({ text: blur(v.text, v.clear, v.kept, tick), tone: 'now' })
    return out
  }

  s.hint = () => {
    if (set.tip) return set.tip
    if (asked) return { pick: asked.lie === undefined ? 0 : 1, think: 1.5 }
    const open = voices.filter((v) => !v.gone)
    if (!open.length || s.view) return {}
    const v = (aim = speaker(open, s.time) ?? (open.includes(aim) ? aim : open[0])), c = centre(v), hero = s.hero
    const others = open.filter((o) => o !== v), key = 'v' + wave + voices.indexOf(v)
    let ux = hero.x - c.x, uz = hero.z - c.z
    if (others.length && wave < 3) {
      // Stand on the side of the others, facing the one to hear.
      ux = others.reduce((a, o) => a + o.m.p.x, 0) / others.length - c.x
      uz = others.reduce((a, o) => a + o.m.p.z, 0) / others.length - c.z
    }
    const n = Math.hypot(ux, uz) || 1, at = (r) => ({ x: c.x + (ux / n) * r, z: c.z + (uz / n) * r })
    if (turning && near(hero, at(v.m.best + 1.3)) < 0.4) turning = false
    else if (!turning && wave < 3 && v.facing < 0.6 && v.d < v.m.best + 0.5) turning = true
    return { go: at(turning ? v.m.best + 1.3 : v.m.best), r: 0.22, hold: v.clear > 0.72 && !turning, key, think: wave < 2 ? 2.5 : wave < 3 ? 3.5 : 0.5 }
  }

  return (dt, time, c) => {
    room.steam(time)
    tick = Math.floor(time * 14)
    if (ended) {
      ended += dt
      return { done: ended > 5.2 && !s.speaking }
    }
    const open = voices.filter((v) => !v.gone), quiet = ui.asking || !!s.view || secret === 'said'
    if (!quiet) left -= dt
    if (left <= 0) return { failed: dice.pick(failed.murmures) }
    if (!voices.length && !quiet && (rest -= dt) <= 0) {
      if (secret === 'due') {
        secret = 'said'
        ui.show({ prompt: null, gauges: [], rows: [] })
        set.betray(() => {
          secret = null
          rest = 1
          s.free()
          set.home()
        })
        return {}
      }
      if (wave + 1 >= waves.length) {
        ended = 0.01
        for (const id of Object.keys(room.pieces)) room.recall(id, 1, 2.4)
        ui.show({ prompt: null, gauges: [], rows: [] })
        s.cam(room.eye(3.4, 7.6, 3), room.at(0.6, -1, 0.7), 46, 1.6)
        set.tell('murmuresEnd')
        return {}
      }
      call()
    }
    const tolling = blown && rules.toll
    if (tolling && open.length && !ui.asking && (toll += dt) > rules.toll) {
      toll = 0
      swap()
    }
    const best = listen(time)
    for (const v of voices) {
      if (!v.gone) {
        // Wandering memories keep a slow, wide loop.
        v.turn += dt * (wave === 1 ? 0.42 : 0.16)
        const r = wave === 1 ? 1.9 : wave ? 0.35 : 0, x = v.home.x + r * Math.sin(v.turn), z = v.home.z + r * Math.cos(v.turn), k = 1 - Math.exp(-dt * 2.2)
        v.m.p.x += (x - v.m.p.x) * k
        v.m.p.z += (z - v.m.p.z) * k
        // In the mist, a memory only shows itself from close by, or in flashes.
        const close = near(s.hero, v.m.p) < sight()
        if (!close) v.hidden = true
        else if (v.hidden) {
          v.hidden = false
          run.twisted++
        }
        v.m.show(close || time % 4 < 0.5 ? 1 : 0.02)
      }
      v.m.update(dt, time, v.gone ? 1 : v.clear, v.loud, { x: wind.x * shift(), z: wind.z * shift() }, s.base.y)
    }
    if (best && !ui.asking && !s.view) {
      if (c.held && best.clear > 0.5) {
        const before = best.kept
        best.kept += (dt / listening) * (0.4 + 0.6 * best.clear)
        if (Math.floor(before * 5) !== Math.floor(best.kept * 5)) s.string(392 * 2 ** (Math.floor(best.kept * 5) / 6))
        if (best.kept >= 1) {
          // In still air, nothing would be heard from here.
          if (blown && shift() && tune(near(s.hero, best.m.p), best.m.best) < 0.5) run.twisted++
          wave < 2 ? keep(best) : judge(best)
        }
      } else best.kept = Math.max(0, best.kept - dt * 0.05)
      if (best.d < 1.1 && !shift()) set.chat('close')
      if (covering(time) !== soaked) {
        soaked = !soaked
        if (soaked && best.kept > 0.05) run.twisted++
      }
      if (c.held && soaked) set.chat('shower')
    }
    set.idle('murmuresIdle', dt, quiet || c.held)
    if (secret === 'said') return {}
    ui.show({
      title: boards.heard,
      rows: rows(best),
      gauges: [
        { name: gauges.lamp, value: left / oil, tone: left < 45 ? 'bad' : '' },
        ...(best ? [{ name: gauges.clear, value: best.clear, tone: best.clear > 0.5 ? 'ok' : '', from: 0.5, to: 1 }, { name: gauges.heard, value: best.kept }] : []),
        ...(blown && rules.shower ? [{ name: gauges.rain, value: covering(time) ? 1 : rain(time) / rules.shower[0], tone: covering(time) ? 'bad' : '' }] : []),
        ...(tolling ? [{ name: gauges.toll, value: toll / rules.toll, tone: toll / rules.toll > 0.75 ? 'bad' : '' }] : []),
      ],
      prompt: s.view ? null : best?.clear > 0.5 ? { act: prompts.listen } : { move: prompts.tuneIn },
    })
    return { target: open[0] && sight() > 9 ? { name: targets.whisper, x: open[0].m.p.x, z: open[0].m.p.z } : undefined, meter: heard.length / list.length }
  }
})
