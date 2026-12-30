import { phase, near, facing, V, T } from '../ruse/scene.js'
import { setting, furnish, pushes, sticks, serving } from './commun.js'
import { revenant } from './revenant.js'
import { script as spread, forks } from './regles.js'
import { phases, arrows, prompts, gauges, boards, targets, failed, door } from './textes.js'

// Phase 3. The echo of the absent lives its last hour again. It is followed,
// imitated, told apart from its double, and in the end it looks back.
const lane = { x: 0.3, z: 1 }
const stroll = [[[-1.55, -0.3], [-1.5, -1.75], [0.1, -1.2], [2.1, -1.4], [2.4, 0.6], [0.4, 1.6]], [[-1.2, 1.9], [-2.6, 4], [0.4, 4.9], [3.6, 3.9], [2.2, 1.7], [0, 1.4], [-1.4, 2.4], [0.6, 3.6]]]

export const heure = phase('heure', ...phases.heure, (s) => {
  const set = setting(s, 'heure', { two: true }), { room, rules, list, spots, her, voice } = set, { ui, dice, run } = s, [low, high] = rules.band
  const beats = spread(s.options.echo ?? []), props = furnish(s, set), choices = forks(spots, dice)
  choices.forEach((f) => (props[f.object].visible = false))
  const start = room.at(-1.7, -0.5), echo = revenant(s, room, { ...start, yaw: s.yaw(-1.6) }), twin = revenant(s, room, start)
  twin.root.visible = false
  const cue = s.sign('…', V(), { size: 0.5, up: 0 }), belt = band()
  cue.show(false)
  // The words of the quest wait for silence, and nobody may cut them short.
  const script = [], talking = () => s.speaking || script.length > 0
  let sacred = false
  const react = (kind) => (sacred ? set.tell(kind) : set.react(kind))
  let still = 0, thread = 1, cause = 'far', beat = -1, act = null, age = 0, forked = 0, gone = 0
  s.cam(room.eye(1.9, 4.6, 2.1), room.at(-1.5, -0.6, 1.75), 46, 0)
  s.later(3.6, () => s.free())
  set.tell(set.again ? 'heureAgain' : 'heureOpen')
  set.go(serving, 1.5, () => echo.p)

  // Where to walk, painted around the echo: a belt of light.
  function band() {
    const g = new T.Group(), floor = s.glow(new T.RingGeometry(low, high, 72, 1), 0xffcf70, 0.13, g), rims = [low, high].map((r) => s.glow(new T.RingGeometry(r - 0.05, r + 0.05, 72), 0xffcf70, 0.8, g))
    for (const m of [floor, ...rims]) {
      m.rotation.x = -Math.PI / 2
      m.layers.set(2)
    }
    s.root.add(g)
    return { g, tone(c, k) { for (const m of [floor, ...rims]) m.material.color.set(c); floor.material.opacity = 0.13 + k } }
  }
  const point = ([x, z]) => room.open(room.at(x, z))
  // In front of a place, on the side where there is room to stand.
  function stand({ x, z }) {
    const d = Math.hypot(lane.x - x, lane.z - z) || 1, k = Math.min(0.85, d)
    return point([x + ((lane.x - x) / d) * k, z + ((lane.z - z) / d) * k])
  }
  const lose = (k) => {
    s.bad()
    set.slip()
    thread -= k
  }
  // The echo and the hero face to face, seen over a shoulder.
  function duel() {
    const q = room.inside(echo.p), hero = room.inside(s.hero), a = Math.atan2(hero.x - q.x, hero.z - q.z)
    // From the more open side: the wall and the hero must not hide the echo.
    const [x, z] = [0.62, -0.62].map((turn) => [q.x + 4.1 * Math.sin(a + turn), q.z + 4.1 * Math.cos(a + turn)]).sort((m, n) => n[1] - m[1])[0]
    echo.look(s.hero)
    // Low in the picture: the rule and the sign have the upper half.
    s.cam(room.eye(x, Math.max(z, -2), 1.8), V(echo.p.x, s.base.y + 1.65, echo.p.z), 46, 0.6)
  }
  const label = (text) => {
    cue.set(text)
    cue.show(true)
  }

  // Each beat: update returns true once it is over; hint is what a player would do.
  const acts = {
    walk(path = stroll[0]) {
      const way = path.map(point)
      let i = 0, wait = age < 1 && beat === 0 ? 4.4 : 0.6
      if (beat === 0) set.rule('follow')
      return {
        moving: true, hint: trail,
        update(dt) {
          if ((wait -= dt) > 0 || echo.moving) return
          if (i === way.length) return !talking()
          echo.walk(way[i++], 1.6)
          wait = i % 2 ? 0.5 : 1.1
          if (i > 1 && i % 2) echo.gesture('montre')
        },
      }
    },
    mime() {
      const push = pushes(), rounds = [3, 4].map((n) => Array.from({ length: n }, () => dice.pick(['up', 'down', 'left', 'right'])))
      let round = 0, i = -1, wait = 3.4, typed = [], turn = false
      set.rule('mime')
      duel()
      return {
        hint: () => (!turn || wait > 0 ? { stick: { x: 0, y: 0 } } : { stick: sticks[rounds[round][typed.length]], key: 'mime' + round + turn, think: 0.6 }),
        update(dt, time, c) {
          const want = rounds[round], dir = push(c)
          wait -= dt
          if (!turn) {
            if (wait > 0) return
            if (++i < want.length) {
              echo.pose(want[i], 0.62)
              label(arrows[want[i]])
              s.string(349 + 60 * i)
              wait = 0.95
              return
            }
            turn = true
            typed = []
            wait = 0
            label(boards.you)
            return
          }
          if (wait > 0) return
          if (dir) {
            wait = 0.3
            typed.push(dir)
            label(arrows[dir])
            if (dir !== want[typed.length - 1]) {
              lose(0.1)
              react('miscopied')
              turn = false
              i = -1
              wait = 1.5
              return
            }
            s.string(349 + 60 * typed.length)
            if (typed.length < want.length) return
            s.good()
            set.chat('copied', {}, 3)
            echo.gesture('rire')
            cue.show(false)
            turn = false
            i = -1
            wait = 1.6
            if (++round < rounds.length) return
            s.free()
            return true
          }
        },
        board: () => ({ title: turn ? boards.you : boards.echo, rows: turn ? [...typed.map((d) => ({ text: arrows[d], tone: 'ok' })), { text: '?', tone: 'now' }] : [], prompt: turn ? { move: prompts.copy } : null }),
      }
    },
    fork() {
      const { object, wrong } = choices[forked++ % choices.length], right = stand(spots[object]), other = stand(spots[wrong]), marks = [[echo, spots[object]], [twin, spots[wrong]]]
      const signs = marks.map(([who, spot]) => s.sign(spot.text, who.p, { size: 0.22, up: 2.25 }))
      let left = 20, tip = forked > 1 && run.main ? { elle: 1.8, deux: 0.3, moi: 0.6 }[run.main] : 0
      set.rule('fork', { o: list[object].name })
      twin.appear(echo.p)
      // They cross once, so that nobody follows the right one by chance.
      const turns = dice.shuffle([[-1.7, 2.6], [2, 2.8]]).map(point)
      echo.walk(turns[0], 1.9)
      twin.walk(turns[1], 1.9)
      let crossing = true
      s.string(659)
      // What was decided about the last object comes back: a hand that points, soon
      // or late, or a neighbour who lets you manage.
      function advise() {
        if (run.main === 'moi') return set.tell('refuses')
        her.look(twin.p)
        her.gesture('montre')
        signs[1].set('?')
        twin.show(0.3)
        s.string(523)
        set.tell('points')
      }
      const close = () => crossing ? null : marks.map(([who], k) => ({ k, who, d: near(s.hero, who.p) })).filter((q) => q.d < 1.7 && !q.who.moving).sort((a, b) => a.d - b.d)[0]
      return {
        free: true,
        hint: () => (crossing ? {} : near(s.hero, echo.p) < 1.3 && !echo.moving ? { press: true } : { go: echo.p, r: 1.1, key: 'fourche' + forked, think: 2.5 }),
        update(dt, time, c) {
          signs.forEach((g, k) => g.g.position.set(marks[k][0].p.x, marks[k][0].p.y + 2.25, marks[k][0].p.z))
          if (crossing) {
            if (echo.moving || twin.moving) return
            crossing = false
            echo.walk(right, 1.7)
            twin.walk(other, 1.7)
          }
          if ((left -= dt) < 0) thread -= dt * 0.08
          if (tip > 0 && (tip -= dt) <= 0) advise()
          const q = close()
          if (!q || !c.pressed) return
          for (const g of signs) g.clear()
          twin.dissolve(1.5)
          echo.look(s.hero)
          props[object].visible = true
          s.burst(room.at(spots[object].x, spots[object].z, spots[object].y))
          if (q.k) {
            lose(0.2)
            react('forkWrong')
          } else {
            s.good()
            thread = Math.min(1, thread + 0.15)
            echo.gesture('salut')
            react('forkRight')
          }
          return true
        },
        board: () => ({ prompt: close() ? { act: prompts.choose } : { move: prompts.look } }),
      }
    },
    wary() {
      const way = stroll[1].map(point)
      let i = 0, mode = 'go', wait = 2.8, looks = 4, bad = false
      set.rule('wary')
      return {
        get moving() { return mode === 'go' },
        hint: () => (mode === 'go' ? trail() : {}),
        update(dt) {
          wait -= dt
          if (mode === 'go') {
            if (!echo.moving) echo.walk(way[i++ % way.length], 1.75)
            if (!looks) {
              echo.stop()
              return true
            }
            if (wait > 0) return
            mode = 'doubt'
            wait = 0.95
            echo.stop()
            label('?')
            s.string(311)
          } else if (mode === 'doubt') {
            if (wait > 0) return
            mode = 'look'
            wait = 1.7
            bad = false
            echo.look(s.hero)
            label('!')
            s.string(622)
          } else {
            if (!bad && wait < 1.4 && s.hero.speed > 0.6) {
              bad = true
              lose(0.16)
              react('caught')
            }
            if (wait > 0) return
            if (!bad) set.chat('still')
            cue.show(false)
            looks--
            mode = 'go'
            wait = dice.range(2.1, 3.7)
          }
        },
      }
    },
    mirror() {
      const push = pushes()
      let shown = [], wait = 1.4, hello = 0, answered = false
      set.rule('mirror')
      duel()
      return {
        hint: () => (wait > 0 ? { stick: { x: 0, y: 0 } } : hello ? { press: true, key: 'salut', think: 0.4 } : { stick: sticks[['left', 'up', 'right'][shown.length] ?? 'up'], key: 'miroir', think: 0.8 }),
        update(dt, time, c) {
          const dir = push(c)
          wait -= dt
          if (hello) {
            hello += dt
            if (c.pressed && !answered && hello > 0.6) {
              answered = true
              hello = Math.max(hello, 2.4)
              echo.gesture('rire')
              s.good()
            }
            if (hello < 5) return
            s.free()
            return true
          }
          if (wait > 0) return
          if (shown.length === 3) {
            // One more, that nobody taught it.
            hello = 0.01
            echo.pose('up', 1.5)
            label('!')
            s.string(880)
            s.later(1.6, () => cue.show(false))
            return react('mirrored')
          }
          if (!dir) return
          shown.push(dir)
          label(arrows[dir])
          wait = 0.75
          s.string(392 + 50 * shown.length)
          s.later(0.4, () => echo.pose(dir, 0.6))
        },
        board: () => ({ title: boards.you, rows: shown.map((d) => ({ text: arrows[d], tone: 'ok' })), prompt: hello ? { act: prompts.answer } : { move: prompts.show } }),
      }
    },
    leave() {
      const out = [point([1.1, -1.7]), room.at(1.1, -2.6)]
      let step = 0
      echo.walk(out[0], 1.2)
      s.cam(room.eye(-0.5, 2.6, 1.75), room.at(1.15, -2.4, 1.1), 46, 1.4)
      // Its last words first, then a silence, then yours.
      function part() {
        const keys = ['reste', 'va', 'ouvre']
        set.tip = { pick: 2, think: 1.5, store: 'door' }
        ui.ask({ text: door.ask, options: keys.map((k) => door[k][0]) }, (i) => {
          set.tip = null
          run.door = keys[i]
          echo.look(s.hero)
          echo.gesture(door[run.door][1])
          s.string(i === 0 ? 262 : 392)
          step = 2
          age = 0
        })
      }
      return {
        hint: () => set.tip ?? {},
        update(dt) {
          if (echo.moving) return
          if (step === 0 && age > 1 && !talking()) {
            step = 1
            part()
          } else if (step === 2 && age > (run.door === 'reste' ? 2.6 : 1.4)) {
            step = 3
            echo.face(s.yaw(0))
            s.tween(0.9, (k) => room.slide(k))
            s.string(294)
            age = 0
          } else if (step === 3 && age > 1.3) {
            step = 4
            echo.walk(out[1], 0.8)
            echo.dissolve(4)
            s.bell(523)
            age = 0
          } else if (step === 4 && age > 2.8) {
            step = 5
            age = 0
            set.tell('heureEnd')
          } else if (step === 5) return age > 1 && !s.speaking
        },
      }
    },
  }
  // The nearest point in the middle of the belt, on this side of the wall.
  function trail() {
    const hero = s.hero, q = room.inside(echo.p), r = (low + high) / 2, ring = Array.from({ length: 16 }, (_, i) => [q.x + r * Math.sin(i * 0.393), q.z + r * Math.cos(i * 0.393)])
    const go = ring.filter(([x, z]) => z > -1.8 && z < 6 && Math.abs(x) < 6).map(([x, z]) => room.at(x, z)).sort((a, b) => near(hero, a) - near(hero, b))[0]
    return { go: go ?? hero, r: 0.7, key: 'piste', think: 0.5 }
  }
  s.hint = () => (s.view && act?.moving ? {} : act?.hint() ?? {})

  return (dt, time, c) => {
    room.steam(time)
    age += dt
    if (!act) {
      if (++beat === beats.length) return { done: true }
      age = 0
      script.push(...beats[beat].lines)
      act = acts[beats[beat].kind]()
    }
    if (!s.speaking) {
      sacred = script.length > 0
      if (sacred) s.say(...script.shift())
    }
    const d = near(s.hero, echo.p), following = !!act.moving && !s.view
    if (following) {
      const off = d < low ? 'near' : d > high ? 'far' : null
      thread = Math.min(1, thread + dt * (off === 'near' ? -0.15 : off ? -0.1 : 0.07))
      if (off) {
        cause = off
        set.chat(off, {}, 5)
      }
      belt.tone(off ? 0xff7a5a : 0xffcf70, off ? 0.1 : 0)
      echo.show(off === 'near' ? 0.35 : off ? 0.55 : 1)
    } else echo.show(1)
    belt.g.visible = following
    belt.g.position.set(echo.p.x, echo.p.y + 0.06, echo.p.z)
    cue.g.position.set(echo.p.x, echo.p.y + 2.25, echo.p.z)
    // Facing somebody who does not answer, an echo ends up losing heart.
    const { kind } = beats[beat]
    still = following || kind === 'leave' || c.pressed || Math.max(Math.abs(c.x), Math.abs(c.y)) > 0.4 ? 0 : sacred ? still : still + dt
    if (still > 10) {
      cause = 'still'
      thread -= dt * 0.045
      set.chat('heureStill', {}, 9)
    }
    if (thread <= 0) return { failed: set.say(failed[cause]) }
    const view = act.board?.()
    if (act.update(dt, time, c)) {
      act = null
      cue.show(false)
    }
    echo.update(dt, time)
    twin.update(dt, time)
    set.idle('heureIdle', dt, !following)
    ui.show({
      title: view?.title ?? boards.hour, rows: view?.rows ?? [],
      gauges: [{ name: gauges.thread, value: thread, tone: thread < 0.35 ? 'bad' : '' }, ...(following ? [{ name: gauges.distance, value: Math.min(1, d / (high * 1.4)), from: low / (high * 1.4), to: 1 / 1.4, tone: d < low || d > high ? 'bad' : 'ok' }] : [])],
      prompt: view ? view.prompt : s.view ? null : { move: kind === 'wary' ? prompts.freeze : prompts.follow },
    })
    return { target: { name: targets.echo, x: echo.p.x, z: echo.p.z }, meter: beat / beats.length }
  }
})
