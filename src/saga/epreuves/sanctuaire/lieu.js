import { Batch, clamp, ease } from '../ruse/scene.js'
import { dice, hash } from '../ruse/hasard.js'
import { T, flags, kerb } from './decor.js'
import { door } from './porte.js'
import { weather } from './aleas.js'
import { patience, plan, price, temper } from './regles.js'
import { tale, toys } from './recits.js'
import { blunders, compliments, hands, helps, labels, lost, shade } from './textes.js'

const gate = -6.35

// The evenings already spent with this door, and how the last one went. The
// medals of the story remember both.
export function past({ save, book }) {
  const flags = save?.flags ?? {}, medal = (id) => flags['epreuve.' + id], order = Object.keys(flags)
  const seen = Object.entries(book?.quests ?? {}).filter(([id, q]) => {
    const step = q.steps?.findIndex((t) => t.game === 'sanctuaire' || (t.kind === 'chapter' && t.n === 10)) ?? -1, now = save?.quests?.[id]
    return step >= 0 && medal(id) && (!now || now.done || now.step > step)
  }).map(([id]) => id).sort((a, b) => order.indexOf('epreuve.' + a) - order.indexOf('epreuve.' + b))
  return { visits: seen.length, medal: seen.length ? medal(seen.at(-1)) : 0 }
}

// The clearing where everything happens: a turning floor, the door behind it,
// her patience, and one way to use a mechanism, whatever the room.
//   floor metres: x to the right, z towards the arriving player
//   opened: pieces of the door that are open at this phase, whatever was saved
export function sanctuary(s, opened = 0) {
  const run = (s.run.sanctuaire = { scratches: 0, praised: [], room: 0, events: 0, yawns: 0, ...past(s.ctx), ...s.run.sanctuaire })
  run.opened = Math.max(run.opened ?? 0, opened)
  run.known ??= run.visits ? 1 : 0
  s.ground(run, 7.8, { from: 6.7, slab: { r: 5, up: 0.036 } })
  const base = s.base, yaw = s.yaw(), level = base.y
  const spin = (x, z, a, up) => ({ x: base.x + x * Math.cos(a) + z * Math.sin(a), y: level + up, z: base.z - x * Math.sin(a) + z * Math.cos(a) })
  const floor = new T.Group()
  s.root.add(floor)
  const posts = new Set(), mused = new Map(), signs = [], spot = new T.Vector3()
  let value = 1, rate = null, lull = 0, idle = 0, sulk = 0, nags = 0, grab = null, asked = null, prompt = '', shown = '', gauge = '', air = 0, misses = 0, sky = null, room = null, title = '', rows = [], pause = 0, active = null, shoot = null
  // play: the scene being told. since: seconds since the last rule. stuck: since
  // the last thing that worked. helped: hints given in this half of the room.
  // slip: the worst clumsy move of this room. told: her daughter's last hint.
  // owed: the hint that a compliment has earned, until it is said.
  let play = null, since = 0, stuck = 0, helped = 0, whispered = false, slip = null, told = -99, owed = ''
  const k = {
    s, run, floor, level, batch: new Batch(), angle: 0, twist: s.twist, plan: plan(s.options), temper: temper(s.twist, s.run.failures ?? 0), tale: tale(run.visits),
    // D: the door never turns. W: the floor may.
    D: (x, z, up = 0) => spin(x, z + gate, yaw, up),
    W: (x, z, up = 0) => spin(x, z, yaw + k.angle, up),
    local(p, a = yaw + k.angle) {
      const dx = p.x - base.x, dz = p.z - base.z
      return { x: dx * Math.cos(a) - dz * Math.sin(a), z: dx * Math.sin(a) + dz * Math.cos(a) }
    },
    get me() { return k.local(s.hero) },
    get value() { return value },
    get grab() { return grab },
    get posts() { return posts },
    get active() { return active },
    // A scene that keeps the player still. Some are told while one walks.
    get telling() { return !!play && !play.free },
    get talking() { return !!play && (s.speaking || play.items.length > 0) },
    get untold() { return play ? play.items.filter((it) => it.text).length : 0 },
    luck: (name) => dice(hash(JSON.stringify([s.options.rooms ?? 0, s.at.x, s.at.z, name]))),
    // A group of props that rises out of the ground, and goes back to it.
    set(depth = 2.6, parent = floor) {
      const g = new T.Group()
      parent.add(g)
      g.position.y = -depth
      g.visible = false
      const set = {
        g,
        hard: (...where) => s.hard(set.prop(...where)),
        prop(draw, x = 0, y = 0, z = 0, turn = 0, to = g) {
          const q = new T.Group()
          q.position.set(x, y, z)
          q.rotation.y = turn
          draw(k.batch)
          k.batch.mesh(q, s.mat)
          to.add(q)
          return q
        },
        raise(seconds = 1.7) {
          g.visible = true
          k.rumble(seconds)
          s.tween(seconds, (t) => (g.position.y = -depth * (1 - ease(t))))
        },
        sink(seconds = 1.3) {
          k.rumble(seconds)
          s.tween(seconds, (t) => (g.position.y = -depth * ease(t)), () => (g.visible = false))
        },
      }
      return set
    },
    rumble(seconds) {
      for (let i = 0; i < seconds / 0.16; i++) s.later(i * 0.16, () => {
        s.string(58 + (i % 3) * 7)
        const a = i * 2.4
        s.burst(k.W(4.4 * Math.sin(a), 4.4 * Math.cos(a), -0.7))
      })
    },
    // The gate is a real wall, once it stands. Nobody may be caught inside.
    wall() {
      if (s.unwall || !s.ctx.solids) return
      const me = k.local(s.hero, yaw), p = k.D(0, -0.8)
      if (Math.abs(me.x) < 2.8 && Math.abs(me.z - gate + 0.8) < 1.9) {
        const q = k.D(0, 2.4)
        s.ctx.place?.(q.x, q.z, s.hero.yaw)
      }
      s.unwall = s.ctx.solids([{ x: p.x, z: p.z, w: 2.3, d: 1.35, h: level + 4.6, a: yaw }])
    },
    // A short look at something, then the camera goes back to the player.
    glance(from, to, fov, seconds) {
      s.cam(from, to, fov, 0.6)
      pause = seconds
      s.later(seconds, () => { if (!grab) s.free() })
    },
    // A mechanism one can use: { on, r, label, use(), when(), fixed }
    //   on: a group of the floor, or a point. fixed: measured from the door.
    post(p) {
      const post = { r: 1.45, when: () => true, ...p }
      Object.defineProperty(post, 'spot', { get: () => post.on.position ?? post.on })
      Object.defineProperty(post, 'at', { get: () => (post.fixed ? k.D : k.W)(post.spot.x, post.spot.z) })
      post.clear = () => { posts.delete(post); sky?.forget(post) }
      posts.add(post)
      sky?.adopt(post)
      return post
    },
    // The player keeps hold of something: the stick belongs to it until `end`.
    //   keep: the action button is its own. near: its view also works in the mist.
    //   turns: the floor may turn meanwhile. body: what a falling stone aims at.
    take(g) {
      grab = g
      if (g.view && (g.near || !sky.close)) shoot = () => s.cam(...(g.view.call ? g.view() : g.view))
      shoot?.()
      s.string(392)
    },
    drop() {
      const g = grab
      grab = shoot = null
      s.free()
      s.string(294)
      g?.end?.()
    },

    // THE STORY. What everybody remembers right now.
    memo: () => ({
      nom: s.ctx.save?.name ?? 'toi', visits: run.visits, last: run.medal, marks: run.scratches, failures: s.run.failures ?? 0, slow: run.yawns > 2, sand: !!k.temper.sand,
      alone: !!run.alone, word: run.word, slip,
      praise: compliments[run.praised.at(-1)]?.about, insult: blunders[run.insult]?.about, hurt: run.hurt, look: shade.looks[run.look]?.about,
      toy: toys[Object.keys(toys).find((r) => k.plan.rooms.includes(r))],
    }),
    utter({ who, text, mood }, now = false) {
      if (who === 'G') head.tell(text, mood, now)
      else s.say({ name: run.known ? labels.child : labels.wind }, text, { mood, now })
    },
    // A line or two over the play.
    speak(list, now = false) { [].concat(list).forEach((q, i) => k.utter(q, now && !i)) },
    // A written scene, see recits.js. One line at a time, with its silences; the
    // action button passes a line. A function may add lines. free: it is told
    // while the player goes on, and the button keeps its use.
    scene(items, then, free = false) {
      play = { items: [...items], then, gap: 0, free, now: null }
      prompt = ''
    },
    // The end of the story, after what is still being told.
    follow(items, then) {
      if (!play) return k.scene(items, then)
      play.items.push(...items)
      Object.assign(play, { then, free: false })
    },
    // Something happens before the end of what is being told: a word about it first.
    now([first, ...rest]) {
      k.cut()
      play.items.unshift(...rest)
      play.gap = 0
      k.utter(first, true)
    },
    // Whoever is cut short says it again.
    cut() {
      if (!play?.free || !s.speaking || !play.now) return
      play.items.unshift(play.now)
      play.now = null
    },
    // What a room is, said once: whoever starts it again knows.
    greet(kind, extra) {
      if (run.met === kind) return
      run.met = kind
      head.say(kind, extra)
    },
    // A new rule, and a new half of a room.
    rule(text, label) {
      s.ui.banner(text, label)
      since = stuck = helped = 0
      whispered = false
      head.watch = null
      mark.show(false)
    },

    // A clumsy move. Returns false when somebody covers it.
    hit(what, line, words) {
      const polite = what === 'rude' || what === 'nag'
      const pardon = !polite && run.hello === 'spare' && !run.spared ? 'spared' : what === 'wake' && run.wind === 'cough' && !run.coughed ? 'coughed' : ''
      if (pardon) {
        run[pardon] = 1
        s.string(392)
        s.string(330, 0.12)
        k.speak(pardon === 'spared' ? k.tale.spared : k.tale.cough, true)
        return false
      }
      value -= price[what] * k.temper.cost
      run.scratches++
      if (!slip || price[what] >= price[slip]) slip = what
      idle = 0
      head.frown()
      s.bad()
      if (line) head.say(line, { now: true, words, mood: 'colère' })
      shown = ''
      return true
    },
    cheer(n) {
      value = Math.min(1, value + n)
      head.glee()
    },
    // A sign that keeps its size on screen, and vanishes when the camera is in it.
    sign(words, p, extra) {
      const sign = s.sign(words, p, extra), show = sign.show
      sign.on = true
      sign.show = (v) => (sign.on = v)
      signs.push([sign, show])
      return sign
    },
    // Nothing to do with that: a dull note, and a little dust where it was tried.
    no(p, note = 147) {
      s.string(note)
      s.burst({ x: p.x, y: level - 0.6, z: p.z })
    },
    // Something went forward: she stops yawning, and the sand turns over a little.
    step() {
      idle = lull = stuck = 0
      if (k.temper.sand) value = Math.min(1, value + k.temper.rush / k.temper.sand)
    },
    idle() { idle = 0 },
    // Share of her patience lost each second, instead of getting bored by herself.
    set rate(v) { rate = v },
    // A new room: full patience, new clock.
    begin(next) {
      room = next
      value = 1
      lull = idle = sulk = nags = misses = 0
      slip = null
      told = -99
    },
    board(name, list) {
      title = name
      rows = list
    },
    ask(question, good, reply) {
      asked = good
      s.ui.ask(question, (i) => {
        asked = null
        reply(i)
      })
    },
    talk() {
      if (room.dozing) return night()
      // Pressed again while she is still being pleased: the hint, at once.
      const due = owed
      owed = ''
      if (due && s.speaking && s.ui.state.speech?.text !== due) return head.tell(due, 'calme', true)
      if (sulk > 0) {
        // One scratch for insisting, however hard one hammers.
        if (++nags === 3) return k.hit('nag', 'insiste')
        return nags < 3 ? head.say('boude', { now: true }) : k.no(k.chat.at)
      }
      const luck = dice(hash('causette' + run.visits + '/' + (run.chats = (run.chats ?? 0) + 1)))
      // Once she has heard them all, she asks for the first ones again.
      const stale = run.praised.length >= compliments.length
      if (stale) run.praised = run.praised.slice(-1)
      run.stale ||= stale
      const good = luck.pick(compliments.map((_, i) => i).filter((i) => !run.praised.includes(i))), bad = luck.pick(blunders.map((_, i) => i))
      const options = luck.shuffle([{ text: compliments[good].say, good }, { text: blunders[bad].say, bad }, { text: hands.plain, plain: true }])
      k.ask({ who: head.name, text: head.line(run.stale ? 'blasee' : 'cause'), options }, options.findIndex((o) => o.good !== undefined), (i) => {
        const o = options[i], tip = room?.advice?.()
        if (o.plain) {
          // Whoever was frank from the start may ask frankly, once per room.
          const frank = run.hello === 'plain' && run.frank !== room.kind
          if (!frank || !tip) return head.say(run.hello === 'plain' ? 'francFini' : 'fiere', { now: true })
          run.frank = room.kind
          s.good()
          return head.tell(head.line('franc') + ' ' + tip, 'calme', true)
        }
        if (o.bad !== undefined) {
          sulk = 14
          nags = 0
          run.insult = o.bad
          run.hurt = blunders[o.bad].about
          k.hit('rude')
          return head.tell(blunders[o.bad].reply, 'colère', true)
        }
        run.praised.push(o.good)
        k.cheer(0.16 * k.temper.praise)
        s.good()
        head.tell(compliments[o.good].reply, compliments[o.good].mood ?? 'joie', true)
        if (tip) head.tell((owed = head.line('indice') + ' ' + tip))
      })
    },
    // Can the player see it from here? Only the mist says no.
    hidden: (p) => sky.hides(p),
    flooded: (p) => sky.floods(p),
    // What a good player does to use a post: walk up to it, then press.
    reach(post, key, think = 0) {
      const wait = sky.wait(post)
      if (wait) return { go: k.W(0, 1.6), r: 0.8, key: 'wait' }
      if (active === post) return { press: true, key: key + ' press' + (post.leaves ? ' leaves' : ''), think: post.leaves ? 0 : typeof think === 'function' ? think() : think }
      const p = post.at, q = post.fixed ? k.D(post.spot.x, post.spot.z + 0.3) : p
      return { go: q, r: Math.min(0.5, post.r * 0.6), key: key + ' go' }
    },
    // Time a person still needs to work something out: one goes on thinking while dodging.
    muse(what, seconds) {
      if (!mused.has(what)) mused.set(what, s.time)
      return Math.max(0, seconds - (s.time - mused.get(what)))
    },
    hint() {
      if (s.ui.asking) return { pick: asked ?? 0, think: 1.5 }
      if (k.telling) return null
      return sky.hint() ?? room?.hint?.() ?? null
    },
    // Returns what cadre.js wants. next: the room of the moment.
    tick(dt, c) {
      const asking = s.ui.asking || c.asking
      pause = Math.max(0, pause - dt)
      if (play && !asking) tell(dt, c)
      head.update(dt, sulk > 0)
      floor.rotation.y = yaw + k.angle
      floor.position.set(base.x, level, base.z)
      const eye = s.ctx.game?.camera?.position
      for (const [sign, show] of signs) {
        const far = eye ? eye.distanceTo(sign.g.getWorldPosition(spot)) : 9
        show(sign.on && far > 2.4)
        sign.g.scale.setScalar(clamp(far / 9, 0.3, 1.5))
      }
      if (asking || s.ui.asking) return { hold: true }
      const working = room && !pause && !room.over && !k.telling
      k.command = c
      if (working && !room.calm) {
        lull += dt
        idle += dt
        sulk = Math.max(0, sulk - dt)
        const before = value
        value -= dt * (rate ?? patience(k.temper, lull))
        c = k.command = sky.tick(dt, c, room)
        if (value < 0.3 && before >= 0.3 && !room.dozing) head.say('baisse')
        if (idle > 26 && rate === null) {
          idle = 12
          run.yawns++
          head.mutter('traine')
        }
        help(dt)
        if (value <= 0) return { failed: head.pick(lost[room.kind], 'perdu.' + room.kind) }
      }
      active = null
      let label = k.telling ? hands.skip : ''
      if (grab) {
        if (c.cancel || (c.pressed && !grab.keep)) k.drop()
        else grab.tick(c, dt)
        // The view turns with the floor.
        if (grab?.turns) shoot?.()
        label = grab?.act ?? hands.drop
      } else if (working) {
        let best = Infinity
        for (const p of posts) {
          const d = Math.hypot(s.hero.x - p.at.x, s.hero.z - p.at.z)
          if (d < p.r && d < best && p.when()) {
            best = d
            active = p
          }
        }
        if (active) {
          const wait = sky.wait(active)
          label = wait || (active.leaves ? hands.sweep : typeof active.label === 'function' ? active.label() : active.label)
          if (c.pressed && wait) k.no(active.at)
          else if (c.pressed && active.leaves) sky.sweep(active)
          else if (c.pressed) active.use()
        } else if (c.pressed) {
          k.no(s.hero, 123)
          // Three remarks a room, then she lets people fan the air.
          if (!room.calm && ++air > 2 && misses < 4 && head.mutter(misses < 3 ? 'vide' : 'videFini', null, 2)) {
            air = 0
            misses++
          }
        }
        const me = k.me
        if (Math.hypot(me.x, me.z) > 8.5 && !room.calm) head.mutter(me.z < gate ? 'derriere' : 'loin')
      }
      const move = grab?.move ?? ''
      if (prompt !== label + '/' + move) {
        prompt = label + '/' + move
        s.ui.show({ prompt: label || move ? { act: label, move } : null })
      }
      const list = [...rows, ...(sky.note ? [{ text: sky.note, tone: sky.alarm ? 'bad' : 'dim' }] : []), { text: labels.scratches + ' ' + run.scratches, tone: 'dim' }]
      const next = title + JSON.stringify(list)
      if (next !== shown) {
        shown = next
        s.ui.show({ title, rows: title ? list : [] })
      }
      const extra = room?.gauge, tenth = Math.round(value * 60) + '/' + (extra ? extra.name + extra.tone + Math.round(extra.value * 60) : '')
      if (room && (!room.calm || extra) && tenth !== gauge) {
        gauge = tenth
        s.ui.show({ gauges: [...(room.calm ? [] : [{ name: k.temper.sand ? labels.sand : rate !== null ? labels.candle : labels.patience, value: clamp(value), tone: value < 0.3 ? 'bad' : value > 0.6 ? 'ok' : '' }]), ...(extra ? [{ ...extra, value: clamp(extra.value) }] : [])] })
      }
      const me = k.me
      return { hold: !!grab || pause > 0, text: room?.text ?? '', ...(Math.hypot(me.x, me.z) > 7.5 && { target: { name: labels.place, ...k.W(0, 0) } }) }
    },
  }

  // The next thing of the scene, when the last one is over or passed.
  function tell(dt, c) {
    const skip = c.pressed && !play.free
    if (skip) {
      s.string(330)
      play.gap = 0
      while (typeof play.items[0] === 'number') play.items.shift()
    } else if (s.speaking || (play.gap -= dt) > 0) return
    for (;;) {
      const it = play.items.shift()
      if (it === undefined) {
        const { then } = play
        play = null
        s.ui.hush()
        return then?.()
      }
      if (typeof it === 'number') return (play.gap = it)
      if (typeof it === 'function') play.items.unshift(...(it() ?? []))
      else if (it.eyes !== undefined) {
        const from = head.awake
        s.tween(0.5, (t) => (head.awake = from + (it.eyes - from) * t))
        if (it.eyes) s.bell(784)
      } else if (it.options) {
        const scene = play
        return k.ask({ who: it.who === 'G' ? head.name : run.known ? labels.child : labels.wind, text: it.text, options: it.options.map((o) => o.say) }, 0, (i) => {
          run[it.keep] = it.options[i].gift ?? i
          scene.items.unshift(...it.options[i].reply)
        })
      } else {
        play.now = it
        return k.utter(it, skip)
      }
    }
  }

  // Her mother sleeps: the small voice answers instead. She needs time to count.
  function night() {
    const tip = room.advice?.()
    if (!tip || s.time - told < 12) {
      s.string(262)
      return head.child('compte')
    }
    told = s.time
    s.good()
    k.speak({ who: 'T', text: head.line('garde') + ' ' + tip, mood: 'ruse' }, true)
  }

  // Nobody stays a minute without anything new: her eyes give the answer away,
  // then she offers to give it for a compliment. Her daughter may be faster.
  function help(dt) {
    since += dt
    stuck += dt
    const at = room.eye?.()
    if (run.hello === 'whisper' && !whispered && stuck > 40 && !s.speaking) {
      const tip = room.advice?.()
      if (tip) {
        whispered = true
        k.speak({ who: 'T', text: 'Psst. ' + tip, mood: 'ruse' })
        if (!room.dozing) head.say('entendu')
      }
    }
    if (since > 52 && (at || room.remind)) {
      since = 0
      const odd = helped++ % 2
      if (!at) return s.ui.banner(room.remind)
      const way = room.dozing ? (odd ? 'wait' : 'night') : odd ? 'flatter' : 'gaze'
      s.ui.banner(head.pick(helps[way], 'aide ' + way), labels.help)
      s.string(523)
    }
    const seen = helped && at
    head.watch = seen && !room.dozing ? k.W(at.x, at.z) : null
    mark.show(!!seen)
    if (seen) mark.move(k.W(at.x, at.z, 0.03))
    mark.color(room.dozing ? 0xffc164 : 0x5fe0b0)
    mark.fill(0.3 + 0.2 * Math.sin(s.time * 3))
  }

  const mark = s.zone(k.W(0, 0), 0.95, 0x5fe0b0)
  mark.show(false)
  const head = (k.door = door(s, k))
  sky = k.sky = weather(k)
  // The stones of the floor, ring after ring.
  const ground = k.set(0.7)
  const rings = [0, 1, 2, 3, 4].map((i) => ground.prop((b) => flags(b, i)))
  ground.prop(kerb)
  ground.g.visible = true
  ground.g.position.y = 0
  k.ground = { rings, g: ground.g }
  k.chat = k.post({ on: { x: 0, z: 1.75 }, r: 1.75, fixed: true, when: () => !room.calm, label: () => (!room?.dozing ? labels.talk : run.known ? labels.talkChild : labels.talkWind), use: () => k.talk() })
  floor.rotation.y = yaw
  floor.position.set(base.x, level, base.z)
  return k
}
