// Nobody appears or vanishes before our eyes. Somebody whose part is over walks
// off, towards the place where they are expected now, and goes once the camera has
// lost them. Somebody expected in full view comes in from where it does not look.
//   world: the one of actors.js, with three more. Without `seen` everybody comes
//   and goes at once, as in a test.
//     seen(p)     whether the camera shows somebody standing there
//     veiled()    the screen is black
//     talking()   a conversation is filmed
const { hypot, sin, cos, abs, atan2, min, max, PI } = Math
const turns = [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2, 1.6, -1.6, 2, -2, 2.5, -2.5, PI]
const notice = 45, farAway = 82, behindUs = 12, leap = 16, tile = 0.8
// Milliseconds per picture to look for a way, and seconds before doing without.
const budget = 2, soon = 4
export function comings(world) {
  const flat = (a, b) => hypot(a.x - b.x, a.z - b.z), jobs = []
  let last = null, cut = true, starts = 0, clock = 0
  // Too near the hero to pass, unless they stand on the very place wanted.
  const close = (p, from, hero) => flat(p, hero) < 1 && flat(from, hero) >= 1
  // Metres that can be walked straight ahead, up to `far`, without meeting the hero.
  let top = 0
  function reach(from, yaw, far, hero) {
    let y = (top = from.y)
    for (let d = 0.6; d <= far; d += 0.6) {
      const p = { x: from.x + sin(yaw) * d, z: from.z + cos(yaw) * d }, n = world.height(p.x, p.z, y + 0.4)
      if (!Number.isFinite(n) || abs(n - y) > 0.4 || close(p, from, hero)) return d - 0.6
      top = y = n
    }
    return far
  }
  // The shortest way on foot from `start` to the first place that is `enough`, as
  // a few points, both ends included. Null when there is none around.
  function* flood(start, hero, enough, most = 2600) {
    const queue = [{ i: 0, j: 0, y: start.y }], known = new Set(['0 0'])
    const at = (c) => ({ x: start.x + c.i * tile, y: c.y, z: start.z + c.j * tile })
    for (let n = 0; n < queue.length && n < most; n++) {
      if (n % 4 === 3) yield
      const c = queue[n]
      if (n && (c.i + c.j) % 2 === 0 && enough(at(c))) {
        const all = [], way = []
        for (let k = c; k; k = k.back) all.unshift(at(k))
        way.push(all[0])
        for (let i = 0; i < all.length - 1;) {
          let k = all.length - 1
          for (; k > i + 1; k = i + ((k - i) >> 1)) {
            const far = flat(all[i], all[k])
            yield
            if (reach(all[i], atan2(all[k].x - all[i].x, all[k].z - all[i].z), far, hero) >= far - 0.7) break
          }
          way.push(all[(i = k)])
        }
        return way
      }
      for (const [a, b] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) {
        const next = { i: c.i + a, j: c.j + b, y: 0, back: c }, name = next.i + ' ' + next.j
        if (known.has(name)) continue
        known.add(name)
        const p = at(next)
        next.y = world.height(p.x, p.z, c.y + 0.4)
        if (Number.isFinite(next.y) && abs(next.y - c.y) <= 0.5 && !close(p, start, hero)) queue.push(next)
      }
    }
    return null
  }
  // The nearest place out of the picture from where one can walk to that post:
  // straight ahead if possible, else by the streets.
  function* entrance(post, hero) {
    for (let far = 4.8; far < 26; far += 4.2) for (let k = 0; k < 16; k++) {
      const yaw = (k * PI) / 8, at = { x: post.x + sin(yaw) * far, z: post.z + cos(yaw) * far }
      yield
      if (flat(at, hero) < 4 || reach(post, yaw, far + 0.01, hero) < far) continue
      at.y = top
      if (!world.seen(at)) return [at, post]
    }
    return (yield* flood(post, hero, (p) => flat(p, post) > 3 && flat(p, hero) > 4 && !world.seen(p)))?.reverse() ?? null
  }
  const walk = (list, pace, more) => ({ ...list.at(-1), pace, way: list.slice(1, -1), ...more })
  // The clearest way, as close as can be to where they are expected.
  function head(a, to, hero) {
    const goal = to ?? { x: 2 * a.p.x - hero.x, z: 2 * a.p.z - hero.z }, home = atan2(goal.x - a.p.x, goal.z - a.p.z), left = to ? flat(to, a.p) : Infinity
    let best = null, most = -Infinity
    for (const t of turns) {
      const yaw = home + t, room = reach(a.p, yaw, min(24, t ? 24 : left), hero), there = !t && room >= left - 0.7
      const worth = there ? Infinity : room - 3 * abs(t) - (a.way != null && cos(yaw - a.way) < -0.5 ? 8 : 0)
      if (worth > most) [best, most] = [{ yaw, room }, worth]
      // Free as far as one looks: no wider turn can be better.
      if (there || (room >= 23 && worth === most)) break
    }
    a.way = best.yaw
    a.legs.halt()
    const far = max(1.5, best.room)
    a.order = { x: a.p.x + sin(a.way) * far, z: a.p.z + cos(a.way) * far, pace: world.dueling?.() ? 4.6 : 2.1 }
  }
  return {
    // Once per sync. The picture was cut: a loaded game, a journey, a black screen.
    look(hero, time) {
      const at = { x: hero.x + world.origin.x, z: hero.z + world.origin.z }
      cut = !world.seen || !last || flat(at, last) > leap || !!world.veiled?.()
      last = at
      clock = time
      starts = 0
    },
    get cut() { return cut },
    visible: (p) => !cut && flat(p, world.hero()) < farAway && world.seen(p),
    forget() {
      last = null
      jobs.length = 0
    },
    // Looks for the ways that were asked, a little at every picture.
    work(time) {
      clock = time
      const end = performance.now() + budget
      while (jobs.length && performance.now() < end) {
        const step = jobs[0].find.next()
        if (step.done) jobs.shift().then(step.value)
      }
    },
    // True as long as they are still there, on their way. to: where they are
    // expected now, in scene metres, or null.
    leaving(a, to, hero) {
      // In a conversation, they stay until its last line.
      if (a.left === null && a.body && world.seen && (a.called || a.scene || a.focus || a.voice)) return true
      const far = flat(a.p, hero)
      if (cut || !a.body || a.unseen || a.aside || far > farAway) return false
      a.hid = world.seen(a.p) ? null : a.hid ?? clock
      if (a.left === null) {
        if (a.hid !== null && far > behindUs) return false
        // A crowd does not turn on its heels as one.
        if (++starts > 2) return true
        Object.assign(a, { left: clock, way: null, mode: 'stand', mood: 'calme' })
        head(a, to, hero)
        return true
      }
      // A step behind the camera is not gone yet: the player may turn round.
      if (a.hid !== null && clock - a.hid > (far > behindUs ? 0.4 : 1.5)) return false
      if (a.asked) return true
      // Going round in circles: the way to the first place out of the picture.
      if (a.legs.stuck > 2 || (!a.order && clock - a.left > 8)) {
        a.asked = true
        jobs.push({ find: flood({ ...a.p }, hero, (p) => flat(p, hero) > 4 && !world.seen(p)), then(list) {
          if (a.left === null) return
          a.legs.halt()
          a.order = list && walk(list, 2.1)
          // Nowhere to go: they stay there until we look elsewhere.
          a.asked = !list
        } })
      } else if (!a.order) head(a, to, hero)
      return true
    },
    // Expected here after all: back to what the story wants.
    stays(a) {
      if (a.left !== null) Object.assign(a, { left: null, hid: null, order: null, asked: false })
    },
    // Expected in full view, and already standing at their post: they do not show
    // until a way in is found. enter(list) puts them at its first point.
    arrives(a, hero, enter) {
      a.late = null
      if (cut || flat(a.p, hero) > notice || !world.seen(a.p)) return
      const late = (a.late = { since: clock })
      jobs.push({ find: entrance({ ...a.p }, hero), then(list) {
        // Called in the very picture where the search ends: waits() lets them go.
        if (a.late !== late || a.called || a.scene || a.focus || a.voice || a.borrowed) return
        a.late = null
        if (!list) return
        enter(list[0], walk(list, flat(list[0], a.p) > 15 ? 4.4 : 2.1, { post: true }))
      } })
    },
    // Still out of the picture. A scene that needs them does not wait.
    waits(a) {
      if (!a.late) return false
      if (cut || a.called || a.scene || a.focus || a.voice || a.borrowed || clock - a.late.since > soon) a.late = null
      return !!a.late
    },
    // Held up by a wall on the way to their post: the way round.
    around(a, order, hero) {
      if (!world.seen || flat(a.p, order) > 40) return
      jobs.push({ find: flood({ ...a.p }, hero, (p) => flat(p, order) < tile * 1.5 && abs(p.y - (order.ground ?? p.y)) < 1.2), then(list) {
        if (list) order.way = list.slice(1, -1)
        a.legs.halt()
      } })
    },
  }
}
