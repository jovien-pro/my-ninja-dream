import { phase, near, facing, V, T } from '../ruse/scene.js'
import { setting, herald, serving } from './commun.js'
import { habit } from './habitude.js'
import { object, hung } from './objets.js'
import { frame, leaves, dune, hoard } from './accessoires.js'
import { kindOf, blur } from './regles.js'
import { phases, nihaiToo, prompts, gauges, boards, targets, failed, thing, quake as shaking } from './textes.js'

// Phase 2. Every object goes back where it lived, in a room that forgets
// whatever is not looked at, next to a neighbour who denies everything.
const most = 5, reach = 1.35, patience = 270

export const place = phase('place', ...phases.place, (s) => {
  const set = setting(s, 'place', { her: [4.6, 1.05] }), { room, rules, list, spots, her, voice } = set, { ui, dice, run } = s, rule = herald(s)
  const zero = { x: 0, y: 0, z: 0 }, order = dice.shuffle(list.map((_, i) => i)), played = order.slice(0, most), late = order.slice(most)
  const outside = Math.min(2, Math.ceil(played.length / 2))
  let mind = 1, held = null, gesture = null, asking = null, tremor = rules.quake, sweep = 0, ended = 0, busy = 0, laid = 0, prey = null, tidy = 6, lull = 0, proven = 0, helped = false, guide = null, reader = null
  // How the slip was told changes what this neighbour allows.
  const { tact } = run, ask = set.say(prompts.ask)
  let kindly = tact === 'doux', sulky = tact === 'franc', blind = tact === 'tait'
  const seats = [[-1.5, 4.3], [1.7, 4.6], [-4.3, 3.2], [3.6, 4.4], [0.2, 6]]

  function make(i) {
    const o = list[i], kind = kindOf(o.name), spot = spots[i], home = room.at(spot.x, spot.z, spot.y)
    const loose = s.prop((b) => object(b, kind, i), zero, s.yaw(0.3)), put = room.stuff.piece(s.prop((b) => (spot.hang ? hung : object)(b, kind, i), home, s.yaw(0)), 1)
    loose.visible = put.g.visible = false
    return { i, o, kind, spot, home, loose, put, state: 'hers', p: V(), keep: 1, angle: 0 }
  }
  const items = played.map(make), extra = late.map(make)
  // The words hang a little in front of the wall: seen from the side, a window frame would cut them.
  const out = room.at(0, 0.32).sub(room.at(0, 0)), ahead = (p) => V(p.x + out.x, p.y, p.z + out.z)
  // A sign on every place, with the words of the quest. One place too many.
  const signs = [...items.map((it) => ({ item: it, p: it.home, text: it.spot.text })), { p: room.at(4.15, -1.1), text: voice.basket }].map((q, i) => ({
    ...q, i, swept: !rules.buried, read: 0, ground: V(q.p.x, s.base.y, q.p.z), sign: s.sign(q.text, ahead(q.p), { size: 0.19, up: 0.5 }), mark: frame(s, V(q.p.x, s.base.y, q.p.z), 0.46),
    dune: rules.buried ? s.prop((b) => dune(b, i + 2), V(q.p.x, s.base.y + 0.03, q.p.z), i) : null,
  }))
  const heaps = rules.piles ? dice.shuffle(seats).map(([x, z], i) => ({ p: room.open(room.at(x, z)), item: null, left: 1, g: null, i })) : []
  heaps.forEach((h) => (h.g = s.prop((b) => leaves(b, h.i * 3 + 1), h.p, h.i)))
  items.slice(0, outside).forEach((it, i) => {
    if (rules.piles) {
      heaps[i].item = it
      it.state = 'heap'
      it.p.copy(heaps[i].p)
    } else lay(it, room.open(room.at(...seats[i])))
  })
  if (run.jars) s.prop((b) => hoard(b, voice.token), { x: -1.75, y: 0, z: -1 }, 0.4, room.g)
  const sea = rules.drift ? flood() : null
  her.look(s.hero)
  set.tell(set.again ? 'placeAgain' : 'placeOpen')
  if (tact && !set.again) set.speak(voice.recall[tact])
  s.cam(room.eye(0.4, 8.8, 3.4), room.at(0.9, 1.6, 0.4), 46, 0)
  s.later(set.again ? 3 : 4.5, () => s.free())
  rule.want('store', () => set.rule('store'))
  if (rules.buried || rules.piles || rules.quake || rules.drift) rule.want('twist', set.twist)

  function lay(it, p) {
    it.state = 'loose'
    it.p.copy(p)
    it.angle = dice.range(-1, 1)
    it.loose.visible = true
    it.put.g.visible = false
    it.loose.position.copy(p)
  }
  // The water carries lost things around the front of the room.
  function flood() {
    const sheet = s.glow(new T.CircleGeometry(8, 48), 0x5f8fb8, 0.3, room.g), rings = [0, 1, 2].map(() => s.glow(new T.RingGeometry(0.97, 1, 64), 0xcfe6f5, 0.4, room.g))
    for (const m of [sheet, ...rings]) {
      m.rotation.x = -Math.PI / 2
      m.layers.set(2)
    }
    return (time) => {
      sheet.position.y = 0.075 + 0.012 * Math.sin(time)
      rings.forEach((m, i) => {
        const k = (time * 0.12 + i / 3) % 1
        m.position.y = 0.085
        m.scale.setScalar(1 + 7 * k)
        m.material.opacity = 0.4 * (1 - k)
      })
    }
  }
  function take(it) {
    held = it
    it.state = 'held'
    it.loose.visible = true
    // Caught in the current.
    if (rules.drift) run.twisted++
    s.string(440)
    set.chat('take', { o: it.o.name }, 2)
  }
  function lose(it, kind) {
    it.put.g.visible = false
    it.keep = 1
    if (rules.drift) {
      lay(it, room.at(...seats[2]))
      it.angle = dice.range(-1, 1)
    } else it.state = 'hers'
    s.bad()
    set.slip()
    mind -= 0.14
    set.react(kind, { o: it.o.name })
  }
  function drop(q) {
    const it = held
    if (q.item === it) {
      held = null
      it.state = 'set'
      it.keep = 1
      const from = it.loose.position.clone(), to = it.home
      s.tween(0.4, (k) => {
        it.loose.position.lerpVectors(from, to, k)
        it.loose.position.y += 0.35 * Math.sin(k * Math.PI)
      }, () => {
        if (it.state !== 'set') return
        it.loose.visible = false
        it.put.g.visible = true
        it.put.set(1)
        s.burst(V(to.x, to.y - 0.5, to.z))
      })
      if (it === guide) {
        guide = null
        set.home()
      }
      s.good()
      mind = Math.min(1, mind + 0.05)
      set.chat('placed', {}, 2)
      rule.want('forget', () => set.rule('forget'))
      // Where the ground shakes, the way to fix things cannot wait.
      if (++laid > 2 || rules.quake) rule.want('habit', teach)
      if (laid > 2) rule.want('tidy', () => set.rule('tidy'))
      return
    }
    if (!q.item) {
      // Her basket is a very good place, says she, and keeps it.
      held = null
      it.state = 'hers'
      it.loose.visible = false
      her.gesture('donne')
      return set.react('decoy', { o: it.o.name })
    }
    s.tween(0.45, (k) => (it.hop = 0.35 * Math.abs(Math.sin(k * Math.PI * 2))), () => (it.hop = 0))
    if (blind) {
      // Silence for silence: the first mistake was never seen.
      blind = false
      s.string(247)
      her.gesture('non')
      return set.speak(voice.cough, {}, { now: true })
    }
    s.bad()
    set.slip()
    mind -= 0.1
    set.react('wrong', { p: q.text, o: it.o.name })
  }
  function teach() {
    set.rule('habit')
    set.tell('habitFound')
    her.gesture('montre')
  }
  // She holds the thing against her, and wants an argument.
  function plead(it) {
    const others = dice.shuffle(list.filter((_, i) => i !== it.i).map((o) => o.hint)), options = dice.shuffle([it.o.hint, ...(others.length > 1 ? others : [...others, voice.lies[0], voice.lies[2]]).slice(0, 2)])
    const p = her.p, side = room.at(0.55, 1).sub(room.at(0, 0)).setY(0).normalize()
    asking = { it, right: options.indexOf(it.o.hint) }
    // One good turn: a wrong answer is ruled out, for whoever was gentle.
    const out = kindly && options.length > 2 ? (asking.right + 1) % options.length : -1
    kindly = false
    it.loose.visible = true
    it.loose.position.set(p.x + side.x * 0.62, s.base.y + 0.86, p.z + side.z * 0.62)
    s.cam(V(p.x + side.x * 2.9 - side.z * 0.5, s.base.y + 1.7, p.z + side.z * 2.9 + side.x * 0.5), V(p.x + side.z * 0.2, s.base.y + 1.02, p.z), 44, 0.5)
    ui.ask({ who: her.name, text: set.say(it.denied ? voice.proveAgain : voice.prove, { o: it.o.name, c: voice.claims[it.kind] ?? voice.claims.bundle }), options: options.map((text, i) => (i === out ? { text, off: true, note: voice.strike } : text)) }, (i) => {
      const { right } = asking
      asking = null
      s.free()
      busy = 1.2
      if (i === right) {
        her.gesture('donne')
        set.react('proofRight')
        proven++
        held = it
        it.state = 'held'
        return s.good()
      }
      it.denied = true
      it.loose.visible = false
      her.gesture('non')
      s.bad()
      set.slip()
      mind -= 0.08
      set.react('proofWrong')
    })
  }

  // What is on screen stays in memory. Without a screen, what is in front.
  const camera = s.ctx.game?.camera, probe = V()
  function seen(p) {
    const hero = s.hero, far = near(hero, p)
    if (far > 13) return false
    if (!camera) return far < 1.6 || Math.cos(facing(hero, p) - hero.yaw) > 0.3
    s.root.localToWorld(probe.set(p.x, p.y + 0.2, p.z)).project(camera)
    return Math.abs(probe.x) < 0.94 && Math.abs(probe.y) < 0.94 && probe.z < 1
  }
  function fade(dt) {
    for (const it of items) {
      if (it.state !== 'set' || !rule.has('forget')) continue
      const old = it.keep
      it.keep = Math.max(0, Math.min(1, it.keep + (seen(it.home) ? dt / 3 : -dt / rules.forget)))
      if (it.keep === old) continue
      it.put.set(it.keep)
      room.piece(it.spot.piece).set(Math.max(0.3, it.keep))
      if (old > 0.62 && it.keep <= 0.62) {
        set.chat('slipping', { o: it.o.name }, 4)
        rule.want('habit', teach)
      }
      if (!it.keep) {
        room.recall(it.spot.piece, 1, 1.4)
        lose(it, 'lost')
      }
    }
  }
  // She tidies up, as she says: whatever is not fixed goes into her sleeve.
  function clean(dt) {
    if (!rule.has('tidy')) return
    if (!prey) {
      if ((tidy -= dt) > 0) return
      prey = items.find((it) => it.state === 'set')
      if (!prey) return
      if (sulky) {
        // Watched hands stay in their sleeves, once.
        sulky = false
        prey = null
        tidy = 16
        return set.speak(voice.hands, {}, { now: true })
      }
      const q = room.inside(prey.home)
      set.go([[3.1, 0.95], [Math.max(-1.6, Math.min(3, q.x)), Math.max(-1.7, q.z)]], 1.35, () => prey?.home ?? s.hero)
      return set.react('tidy', { o: prey.o.name })
    }
    const foiled = prey.state !== 'set', there = near(her.p, prey.home) < 1.25
    if (!foiled && !there) return
    if (foiled) set.chat('foiled', {}, 1)
    else lose(prey, 'lost')
    prey = null
    tidy = 9
    set.home()
  }
  // The last object. Nobody pretends any more: who carries it is up to the hero.
  function help() {
    const left = items.filter((it) => it.state === 'hers')
    if (helped || !proven || left.length !== 1 || prey || held || busy > 0 || items.some((it) => ['loose', 'heap'].includes(it.state))) return
    helped = true
    tidy = 20
    const [it] = left, p = room.at(2.05, 2.2, 0.95)
    it.state = 'carried'
    asking = { it }
    set.meet()
    s.later(1.6, () => {
      it.loose.visible = true
      it.loose.position.copy(p)
    })
    set.hush(() => set.choose('main', ['elle', 'moi', 'deux'], voice.last, { text: set.say(voice.last.ask, { o: it.o.name }) }, (who) => {
      asking = null
      busy = 0.8
      s.free()
      if (who === 'elle') return misplace(it)
      held = it
      it.state = 'held'
      s.good()
      if (who === 'moi') return set.home()
      // Side by side: old feet remember the way.
      guide = it
      const q = room.inside(it.home), stop = [Math.max(-1.6, Math.min(2.6, q.x * 0.8 + 0.3)), Math.max(-1.2, q.z + 1)]
      set.go([stop], 1.7, () => it.home)
      rule.want('pointed', () => set.rule('pointed'))
      s.later(near(her.p, room.at(...stop)) / 1.7 + 0.8, () => {
        her.gesture('montre')
        set.tell('shown')
      })
    }))
  }
  // Sure of the way, and wrong: the farthest free corner from the right one.
  function misplace(it) {
    const home = room.inside(it.home), [x, z] = [[-1.4, 2.1], [2.1, 1.9], [0.3, 2.3]].sort((a, b) => Math.hypot(b[0] - home.x, b[1] - home.z) - Math.hypot(a[0] - home.x, a[1] - home.z))[0]
    it.loose.visible = false
    set.go([[x, z + 0.5]], 1.6, () => s.hero)
    s.later(near(her.p, room.at(x, z)) / 1.6 + 1, () => {
      lay(it, room.at(x, z))
      her.gesture('donne')
      s.string(392)
      set.tell('helped')
      rule.want('help', () => set.rule('help'))
      s.later(1.5, () => prey || set.home())
    })
  }
  // Everything that is not nailed down by a habit slides off, unless held.
  function shake(dt, c) {
    if (!rules.quake || !rule.has('twist')) return
    tremor -= dt
    room.g.position.x = s.base.x + (tremor < 2.6 && !s.still ? 0.012 * Math.sin(s.time * 47) * (tremor < 0.4 ? 3 : 1) : 0)
    if (tremor + dt >= 2.6 && tremor < 2.6) {
      s.string(98)
      set.tell('tremor', {}, { now: true })
    }
    if (tremor > 0) return
    tremor = rules.quake
    run.twisted++
    s.string(82)
    const saved = c.held && held ? held : c.held ? items.filter((it) => it.state === 'set').sort((a, b) => near(s.hero, a.home) - near(s.hero, b.home))[0] : null
    for (const it of items) {
      if (it === saved || (it.state !== 'set' && it.state !== 'held')) continue
      if (held === it) held = null
      const q = room.inside(it.state === 'held' ? it.p : it.home)
      room.piece(it.spot.piece).set(1)
      lay(it, room.open(room.at(q.x * 0.6 + dice.range(-0.4, 0.4), Math.min(4.6, q.z + 1.5))))
    }
  }

  // The nearest one, and between neighbours the one the player is turned to.
  const rank = (p) => near(s.hero, p) - 0.45 * Math.cos(facing(s.hero, p) - s.hero.yaw)
  const reachable = () => {
    const hero = s.hero, close = (list_, p, r) => list_.filter((q) => near(hero, p(q)) < r).sort((a, b) => rank(p(a)) - rank(p(b)))[0]
    if (held) return { sign: close(signs.filter((q) => !q.item || q.item === held || !['set', 'fixed'].includes(q.item.state)), (q) => q.p, reach) }
    return {
      loose: close(items.filter((it) => it.state === 'loose'), (it) => it.p, reach),
      heap: close(heaps.filter((h) => h.left > 0), (h) => h.p, reach),
      set: rule.has('habit') ? close(items.filter((it) => it.state === 'set'), (it) => it.home, reach) : null,
      her: near(hero, her.p) < 2.1 && items.some((it) => it.state === 'hers') && items.every((it) => it.state !== 'loose' && it.state !== 'heap'),
    }
  }

  s.hint = () => {
    if (set.tip) return set.tip
    if (asking) return ui.asking ? { pick: asking.right, think: 2 } : {}
    if (gesture) return gesture.hint()
    if (s.view || ended) return {}
    if (held) {
      const right = signs.find((q) => q.item === held), q = right.swept ? right : signs.filter((x) => !x.swept).sort((a, b) => near(s.hero, a.p) - near(s.hero, b.p))[0]
      const hold = rules.quake && tremor < 0.5 && tremor > 0
      if (hold) return { hold: true }
      const at = s.beside(q.p)
      if (!q.swept) return { go: at, look: q.p, r: 0.3, hold: near(s.hero, at) < 0.4 }
      return near(s.hero, at) < 0.4 ? { press: true } : { go: at, look: q.p, r: 0.3, key: 'pose' + held.i, think: rule.has('blank') ? 4 : 3 }
    }
    const loose = items.find((it) => it.state === 'loose'), set_ = rule.has('habit') && items.find((it) => it.state === 'set')
    if (set_) return near(s.hero, s.beside(set_.home)) < 0.6 ? { press: true } : { go: s.beside(set_.home), look: set_.home, r: 0.5, key: 'fixe' + set_.i, think: 0.8 }
    if (loose) return near(s.hero, s.beside(loose.p)) < 0.6 ? { press: true } : { go: s.beside(loose.p), look: loose.p, r: 0.5, key: 'prend' + loose.i, think: 1 }
    const heap = heaps.filter((h) => h.left > 0).sort((a, b) => near(s.hero, a.p) - near(s.hero, b.p))[0]
    if (heap && items.some((it) => it.state === 'heap')) return { go: s.beside(heap.p), look: heap.p, r: 0.5, hold: near(s.hero, s.beside(heap.p)) < 0.7 }
    if (items.some((it) => it.state === 'hers')) return near(s.hero, her.p) < 1.8 && busy <= 0 ? { press: true } : { go: her.p, r: 1.5, key: 'nihai', think: 0.8 }
    return {}
  }

  return (dt, time, c) => {
    room.steam(time)
    sea?.(time)
    rule.update()
    const quiet = ui.asking || !!s.view || !!asking, hero = s.hero
    busy -= dt
    if (ended) return finale(dt)
    if (!quiet) {
      mind -= dt / patience
      fade(dt)
      shake(dt, c)
      clean(dt)
      if (!gesture) help()
    }
    if (mind <= 0) return { failed: dice.pick(failed.place) }
    if (!gesture && items.every((it) => it.state === 'fixed')) {
      ended = 0.001
      return {}
    }
    if (gesture) gesture.update(dt, c)
    const near_ = quiet ? {} : reachable()
    if (!quiet && !gesture) act(near_, dt, c)
    if (items.every((it) => ['set', 'fixed'].includes(it.state))) rule.want('habit', teach)
    if (!items.some((it) => ['loose', 'heap', 'held'].includes(it.state)) && rule.has('forget') && items.some((it) => it.state === 'hers')) rule.want('proof', () => set.rule('proof'))
    // Half way through, the labels go the way of everything else.
    if (rule.has('tidy') && !quiet && (lull += dt) > (items.length < 4 || items.filter((it) => it.state === 'fixed').length >= 2 ? 11 : 60) && items.some((it) => !['set', 'fixed'].includes(it.state))) rule.want('blank', () => set.rule('blank'))
    pose(dt, time, hero, near_)
    set.idle('placeIdle', dt, quiet || gesture || c.held)
    if (!gesture) board(near_)
    const next = held ? null : items.find((it) => it.state === 'loose') ?? (items.some((it) => it.state === 'hers') ? { p: her.p, who: true } : null)
    return { target: next && { name: next.who ? her.name : targets.object, x: next.p.x, z: next.p.z }, meter: items.filter((it) => it.state === 'fixed').length / items.length }
  }

  function act(q, dt, c) {
    if (q.sign && !q.sign.swept) {
      sweep = c.held ? sweep + dt : 0
      if (sweep > 0.9) {
        sweep = 0
        q.sign.swept = true
        run.twisted++
        s.burst(q.sign.ground)
        s.tween(0.5, (k) => q.sign.dune.scale.set(1 + k, 1.001 - k, 1 + k), () => (q.sign.dune.visible = false))
      }
      return
    }
    if (q.heap) {
      q.heap.left -= c.held ? dt : 0
      if (q.heap.left <= 0) {
        s.burst(q.heap.p)
        const { g, item, p } = q.heap
        s.tween(0.5, (k) => g.scale.set(1 + 0.6 * k, 1.001 - k, 1 + 0.6 * k), () => (g.visible = false))
        run.twisted++
        item ? lay(item, p) : set.react('heap')
      }
      return
    }
    if (!c.pressed || busy > 0) return
    if (q.sign) drop(q.sign)
    else if (q.loose) take(q.loose)
    else if (q.set) {
      const it = q.set
      gesture = habit(s, room, it, (well) => {
        s.later(0.5, () => (gesture = null))
        if (!well) {
          s.bad()
          set.slip()
          mind -= 0.03
          return set.react('fumbled')
        }
        it.state = 'fixed'
        it.put.set(1)
        room.piece(it.spot.piece).set(1)
        mind = Math.min(1, mind + 0.14)
        s.burst(it.home)
        for (let i = 0; i < 3; i++) s.string(440 * 2 ** ([0, 4, 7][i] / 12), i * 0.09)
        set.react('fixed')
      }, items.filter((o) => o !== it).map((o) => (o.state === 'loose' || o.state === 'heap' ? o.p : o.home)))
    } else if (q.her) plead(items.find((it) => it.state === 'hers'))
  }

  function pose(dt, time, hero, q) {
    for (const it of items) {
      if (it.state === 'loose' && rules.drift) {
        it.angle += dt * 0.16 * rules.drift
        const a = 1.15 * Math.sin(it.angle + it.i * 1.7), p = room.at(0.6 + 5 * Math.sin(a), 0.4 + 4.8 * Math.cos(a))
        it.p.lerp(p, 1 - Math.exp(-dt * 2))
      }
      if (it.state === 'loose') {
        it.loose.position.set(it.p.x, it.p.y + 0.02 + (rules.drift ? 0.05 + 0.04 * Math.sin(time * 1.8 + it.i) : 0), it.p.z)
        it.loose.rotation.set(0, s.yaw(it.angle), rules.drift ? 0.08 * Math.sin(time * 1.3 + it.i) : 0)
      }
      if (it.state === 'held') {
        const k = 1 - Math.exp(-dt * 11), x = hero.x - 0.62 * Math.sin(hero.yaw), z = hero.z - 0.62 * Math.cos(hero.yaw)
        it.p.set(x, hero.y, z)
        it.loose.position.x += (x - it.loose.position.x) * k
        it.loose.position.z += (z - it.loose.position.z) * k
        it.loose.position.y += (hero.y + 0.92 + 0.04 * Math.sin(time * 2.6) + (it.hop || 0) - it.loose.position.y) * k
        it.loose.rotation.set(0, hero.yaw + 0.3, 0)
      }
    }
    // The words of a place are only read from close by, one place at a time, and
    // beside the hero: never across somebody's face.
    const near_ = held && !s.view ? signs.filter((g) => g.swept && open(g)).sort((a, b) => rank(a.p) - rank(b.p))[0] : null
    reader = near_ && near(hero, near_.p) < 2.6 ? near_ : null
    for (const g of signs) {
      const on = !!held && open(g) && !s.view, here = q.sign === g, mine = g === reader
      g.mark.show(on)
      g.sign.show(mine)
      if (!on) continue
      const sure = guide && g.item === guide
      g.mark.spin(time)
      g.mark.tone(here || sure ? 0xffcf70 : 0x9fb4e6, here || sure ? 1 : 0.6)
      if (!mine) continue
      // Once labels forget too, they only come back to somebody who stops.
      if (rule.has('blank')) g.read = Math.min(1, g.read + (here && hero.speed < 1.2 ? dt / 0.8 : 0))
      const clear = rule.has('blank') ? Math.floor(g.read * 4) : 4
      g.sign.set(clear < 4 ? blur(g.text, clear / 4, 0, clear) : g.text)
      const gap = near(hero, g.p), ax = gap < 0.3 ? -Math.sin(hero.yaw) : (g.p.x - hero.x) / gap, az = gap < 0.3 ? -Math.cos(hero.yaw) : (g.p.z - hero.z) / gap, to = g.sign.g.position, k = 1 - Math.exp(-dt * 9)
      to.x += (g.p.x + 0.25 * ax - 0.6 * az - to.x) * k
      to.z += (g.p.z + 0.25 * az + 0.6 * ax - to.z) * k
      to.y = g.p.y + (g.item?.spot.hang ? 0.35 : 0.55)
    }
  }
  function open(g) {
    return !g.item || !['set', 'fixed'].includes(g.item.state)
  }

  function board(q) {
    const left = items.filter((it) => !['set', 'fixed'].includes(it.state)), shaky = items.filter((it) => it.state === 'set'), others = left.filter((it) => it !== held).length
    // The memory that matters now, and the rest in one line.
    ui.show({
      title: held ? set.say(boards.hold, { o: held.o.name }) : set.say(boards.notes),
      rows: [
        ...(held ? [{ text: held.o.hint + ' (' + thing[held.spot.piece] + ')', tone: 'now' }] : []),
        ...(others ? [{ text: set.say(boards.others, { k: others }), tone: 'dim' }] : []),
        ...shaky.map((it) => ({ text: it.o.name + ', ' + it.spot.text, tone: it.keep < 0.6 ? 'bad' : '' })),
      ],
      gauges: [
        { name: gauges.room, value: mind, tone: mind < 0.3 ? 'bad' : '' },
        ...shaky.map((it) => ({ name: it.o.name, value: it.keep, tone: it.keep < 0.6 ? 'bad' : 'ok' })),
        ...(rules.quake && rule.has('twist') ? [{ name: shaking, value: 1 - tremor / rules.quake, tone: tremor < 2.6 ? 'bad' : '' }] : []),
        ...(q.sign && !q.sign.swept ? [{ name: prompts.sweep, value: sweep / 0.9 }] : q.heap ? [{ name: prompts.search, value: 1 - q.heap.left }] : []),
      ],
      prompt: s.view ? null
        : rules.quake && tremor < 2.6 && tremor > 0 ? { act: prompts.keep }
          : q.sign ? { act: q.sign.swept ? prompts.drop : prompts.sweep }
            : q.loose ? { act: prompts.take } : q.heap ? { act: prompts.search } : q.set ? { act: prompts.habit } : q.her ? { act: ask } : { move: held ? prompts.carry : prompts.look },
    })
  }

  // The things nobody carried find their way alone. Then, two cups.
  function finale(dt) {
    const before = ended
    ended += dt
    const at = (t) => before < t && ended >= t
    if (before === 0.001) {
      ui.show({ rows: [], gauges: [], prompt: null })
      s.cam(room.eye(-0.6, 6.4, 2.6), room.at(-0.3, -0.8, 0.8), 48, 1.2)
      if (extra.length) set.tell('others')
      extra.forEach((it, i) => {
        const from = room.at(...seats[i % 5], 0.4)
        s.later(0.12 * i, () => {
          it.loose.visible = true
          s.tween(1, (k) => {
            it.loose.position.lerpVectors(from, it.home, k)
            it.loose.position.y += 1.3 * Math.sin(k * Math.PI)
          }, () => {
            it.loose.visible = false
            it.put.g.visible = true
          })
        })
      })
      set.tell('placeEnd')
    }
    if (at(4.4)) {
      const p = room.at(5.15, -0.2, 0.5)
      const eye = room.eye(4.3, 2.7, 1.75)
      s.cam(eye, room.at(5.15, -0.6, 0.86), 44, 1.1)
      set.go(serving, 1.8, () => eye)
      room.serve()
      s.burst(V(p.x, p.y - 0.7, p.z))
      s.string(784)
      set.tell('cups')
      // Whoever went through the room of Nao has seen two cups before.
      if (voice.also && s.ctx.save?.flags?.['epreuve.feuille.chambre']) {
        s.say('hero', nihaiToo)
        set.speak(voice.also)
      }
    }
    return { done: ended > 9 && !s.speaking }
  }
})
