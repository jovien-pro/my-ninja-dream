import { flat, lairs } from './rues.js'
import { draw } from './outils.js'

// Burglars of quality. Each one runs from a street corner to
// the cart, takes a crate, and goes home with it, unless somebody runs into him.
// The three who have a name come first: what is said is said by the one who was hit.
const named = ['chief', 'raku', 'kanta']
const looks = [['batelier', 'pétrole'], ['voyageur', 'iris'], ['porteur', 'châtaigne'], ['voyageur', 'nuit'], ['paysan', 'ocre'], ['pêcheur', 'mousse']]

export function band(k, v, base) {
  const { st, words, rule } = k
  const range = rule.ambush < 1 ? [15, 26] : [32, 54]
  const holes = lairs(k.map, base, k.luck, 6, range), list = []
  // Under the leaves: the heaps are there from the start, for those who look.
  const heaps = rule.ambush < 1 ? holes.map((o) => k.put({ ...o, yaw: o.x }, draw.leaves)) : []
  let turnOf = 0, seat = 0, helper = null
  // The sentences of one person, out of a list where everybody has some.
  const own = (list) => Object.fromEntries(named.map((who) => [who, list.filter((e) => k.lines('raku', e)[0][0] === who)]))
  const down = own(words.down), grab = own(words.grab), staying = new Set()
  k.c.band = { downs: 0, taken: 0, scared: 0 }

  function add({ hole = holes[turnOf % holes.length], fake = false, pace = rule.thief, as = null } = {}) {
    const [trade, tones] = looks[turnOf++ % looks.length]
    const from = hole.path[hole.path.length - 1]
    const away = (who) => !staying.has(who) && !list.some((t) => t.role === who && t.state !== 'gone')
    const role = [as, ...named.map((_, i) => named[(seat + i) % 3])].find((who) => who && away(who)) ?? null
    if (role) seat = named.indexOf(role) + 1
    const p = k.actor(role ?? { seed: 30 + turnOf * 11, trade, tones }, { x: from.x, z: from.z, y: hole.y })
    const t = { p, role, hole, state: 'come', crate: null, t: 0, pace, gear: k.wear(p, (b) => {
      if (fake) draw.lamp(b)
      draw.bag(b)
    }) }
    p.follow([...hole.path].reverse(), pace, () => arrive(t))
    if (rule.ambush < 1) {
      k.fx.spray(from, { count: 26, color: 0xc8622a, speed: 4, up: 5, size: 0.12, fall: 5, life: 1.3 })
      st.bell(233)
    }
    list.push(t)
    return t
  }
  // The passer-by of the street: one honest man with a lamp, who comes from where
  // he stood, and goes back there.
  function friend(p) {
    helper = { p, home: { x: p.p.x, z: p.p.z }, state: 'gone', peaceful: true, crate: null, t: 0, pace: 0, gear: k.wear(p, (b) => draw.lamp(b)) }
    list.push(helper)
  }
  function help(pace) {
    if (helper?.state !== 'gone') return
    const at = [[2.9, -1.3], [2.3, -2.4], [-2.3, -0.8]].map(([a, b]) => v.near(a, b)).find((q) => k.clear(q, v.p.y)) ?? holes[0].path[0]
    const path = k.map.path(helper.p.p, at), length = path.reduce((n, q, i) => n + (i ? flat(q, path[i - 1]) : 0), 0)
    if (path.length < 2) return
    helper.state = 'come'
    helper.at = at
    helper.pace = Math.max(pace, Math.min(6, length / 11))
    helper.p.follow(path, helper.pace, () => arrive(helper))
  }
  const free = () => v.crates.filter((o) => o.state === 'cart' && !list.some((t) => t.want === o))
  function arrive(t) {
    if (t.peaceful) {
      t.state = 'help'
      t.p.face(v.p)
      k.c.helped = (k.c.helped ?? 0) + 1
      k.shout('walker', words.helper)
      return
    }
    const o = free().sort((a, b) => b.i - a.i)[0]
    if (!o) return flee(t)
    t.want = o
    t.state = 'grab'
    t.t = 1.25 + 0.3 * rule.ease
    t.p.face(v.p)
    t.p.gesture?.('donne')
    if (t.role) k.tell(t.role, grab[t.role], { every: 5 })
  }
  function flee(t, pace = 6) {
    t.state = 'flee'
    t.want = null
    const back = k.map.path(t.p.p, t.peaceful ? t.home : t.hole.path[t.hole.path.length - 1])
    if (t.peaceful && back.length < 2) return leave(t)
    t.p.follow(back.length > 1 ? back : t.hole.path, pace, () => leave(t))
  }
  function leave(t) {
    if (t.crate) {
      v.lose(t.crate)
      k.c.band.taken++
      k.shout('driver', words.gone)
      st.bell(110)
    }
    t.crate = null
    t.state = 'gone'
    if (t.peaceful) return t.p.face(v.p)
    st.drop(t.gear)
    t.gear.g.visible = false
    t.p.clear()
  }
  function hit(t, h) {
    if (t.peaceful) {
      k.c.innocents++
      k.shout('walker', words.oops)
      k.scene(k.lines('scout', k.next(words.scold)))
    } else {
      k.c.band.downs++
      if (t.role) k.tell(t.role, down[t.role], { every: 1.5, urgent: !k.talking })
    }
    if (t.crate) {
      v.let(t.crate, { x: t.p.p.x, y: t.p.p.y + 1.5, z: t.p.p.z }, { x: t.p.p.x, z: t.p.p.z })
      t.crate = null
    }
    t.want = null
    t.state = 'down'
    t.t = 1.7
    const dx = t.p.p.x - h.x, dz = t.p.p.z - h.z, d = Math.hypot(dx, dz) || 1
    let q = { x: t.p.p.x + (dx / d) * 3.2, z: t.p.p.z + (dz / d) * 3.2 }
    if (!k.map.open(q.x, q.z)) q = { x: t.p.p.x, z: t.p.p.z }
    t.p.stop()
    t.p.leap({ ...q, y: k.ground(q.x, q.z, t.p.p.y) }, { height: 1.1, seconds: 0.45 })
    k.fx.spray({ ...t.p.p, y: t.p.p.y + 1 }, { count: 22, color: t.peaceful ? 0xffd08a : 0xfff0c0, power: 1.7, speed: 6, up: 4, size: 0.08 })
    k.waves.ring(t.p.p, 3, 0xfff0c0, 0.4)
    st.bell(262)
    st.burst(t.p.p)
  }
  return {
    list, holes, add, hit, flee, heaps, friend, help,
    // Somebody of the band is needed elsewhere, or sits this one out.
    // A film begins: whoever was still on his way is already there.
    settle() {
      if (helper?.state !== 'come') return
      helper.p.put(helper.at)
      arrive(helper)
    },
    free(...who) {
      for (const t of list) if (t.role && who.includes(t.role) && t.state !== 'gone') {
        k.fx.spray({ ...t.p.p, y: t.p.p.y + 0.6 }, { count: 24, color: 0xcbb489, speed: 3, up: 3 })
        leave(t)
      }
    },
    keep(...who) { for (const w of who) staying.add(w) },
    // Those one waits for: an honest helper is never in the way.
    get active() { return list.filter((t) => !t.peaceful && ['come', 'grab', 'flee'].includes(t.state) && (t.state !== 'flee' || t.crate)) },
    get busy() { return list.some((t) => !t.peaceful && (['come', 'grab'].includes(t.state) || t.crate)) },
    // A wave: some come from the nearest corners, each half a second later.
    wave(count, options = {}) {
      for (let i = 0; i < count; i++) st.after(i * (options.gap ?? 0.8), () => add(options))
    },
    // Everybody leaves the stage, with or without their dignity.
    dismiss() { for (const t of list) if (!['gone', 'flee'].includes(t.state)) flee(t) },
    update(dt, input, h) {
      for (const t of list) {
        if (t.state === 'gone') continue
        const near = k.close(h, t.p.p, input.strike ? 2.6 : t.peaceful ? 1.5 : 1.9)
        // Honest people are only knocked over by a real blow or a real run.
        if (near && ['come', 'grab', 'flee'].includes(t.state) && (input.strike || input.act || h.speed > (t.peaceful ? 7.5 : 3.6))) {
          if (t.state !== 'flee' || t.crate) {
            hit(t, h)
            continue
          }
        }
        if (t.state === 'grab') {
          v.shake = Math.max(v.shake, 0.3)
          if (t.want?.state !== 'cart') t.want = null
          if ((t.t -= dt) <= 0) {
            if (t.want) {
              t.crate = v.steal(t.want)
              t.crate.by = t.p.p
            }
            const slow = t.pace * 0.92
            flee(t, slow)
            st.bell(196)
          }
        } else if (t.state === 'down' && (t.t -= dt) <= 0) flee(t, 7.5)
        if (t.crate) t.crate.by.yaw = t.p.yaw
      }
    },
    // What to run after: a carried crate first, then whoever is closest to the cart.
    get prey() {
      const h = st.hero(), all = this.active.filter((t) => flat(t.p.p, h) < rule.sight)
      return all.sort((a, b) => !!b.crate - !!a.crate || flat(a.p.p, a.crate ? h : v.p) - flat(b.p.p, b.crate ? h : v.p))[0] ?? null
    },
  }
}
