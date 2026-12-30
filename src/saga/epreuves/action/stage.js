import { Group, Raycaster, Vector3 } from 'three'
import { survey } from './streets.js'
import { trunks, water, relief } from '../ruse/rue.js'
import { dice, hash } from './dice.js'
import { dressed } from './gens.js'
import { lens, crowding, blinding, between } from './lentille.js'
import { filming } from './ecran.js'

// What every action trial needs around its own rules: the streets, a cast that
// moves, lines that never overlap, timers, and one place to free it all.
const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const turn = (a) => Math.atan2(Math.sin(a), Math.cos(a))

// How far the camera must move for its subject to be seen: { a } radians around
// it, { up } metres higher, { near } share of the distance. Null when all is clear.
const turned = (p, to, m) => {
  if (!m) return p
  const x = (p.x - to.x) * m.near, z = (p.z - to.z) * m.near, c = Math.cos(m.a), s = Math.sin(m.a)
  return { x: to.x + x * c + z * s, y: to.y + (p.y - to.y) * m.near + m.up, z: to.z - x * s + z * c }
}
function hidden(floor, from, to, leaves) {
  const d = Math.hypot(from.x - to.x, from.y - to.y, from.z - to.z), n = Math.ceil(d / 0.7)
  if (leaves?.(from.x, from.y, from.z, 0.8)) return true
  // The subject may be a wall, or stand against one: that part does not count.
  let seen = false
  for (let i = 1; i <= n; i++) {
    const k = i / n, x = to.x + (from.x - to.x) * k, y = to.y + (from.y - to.y) * k, z = to.z + (from.z - to.z) * k
    if (floor(x, z, y) > y - 0.15 || (k * d > 2.5 && leaves?.(x, y, z, 0))) {
      if (seen || k * d > 5) return true
    } else seen = true
  }
  return false
}
// The ground does not feel treetops: a camera ends up inside the leaves. A crown is
// taken as a drum around its trunk. Nor does it feel a lamp post or a pipe: one of
// those a step away from the lens hides everything. Null where nothing is known.
function foliage(floor, w, crowns) {
  if (!crowns.length && (!w || !(w.trees?.length || w.things?.drawn))) return null
  // A drum is a guess, for the trees whose real size nobody keeps.
  const drums = (w?.trees ?? []).filter((t) => !crowns.some((c) => Math.hypot(c.x - t.x, c.z - t.z) < 0.7))
  return (x, y, z, more) => {
    if (w?.things?.drawn?.(x, z) && y - floor(x, z, 0) < 3.2) return true
    return crowns.some((c) => {
      const r = c.wide((y - c.y) / c.k) * c.k
      return r > 0 && Math.hypot(c.x - x, c.z - z) < r + more
    }) || drums.some((t) => {
      if (Math.hypot(t.x - x, t.z - z) > 3 + more) return false
      const up = y - floor(t.x + 1.6, t.z + 1.6, 0)
      return up > 2.4 - more && up < 9 + more
    })
  }
}
// The trees of the districts are all the same few models: how far their leaves reach from
// the trunk at each height, for a scale of 1. A broad one is a hall of leaves.
const spread = {
  tree: (y) => (y < 5 || y > 21.3 ? 0 : 12 * Math.sqrt(1 - ((y - 12) / 9.8) ** 2)),
  pine: (y) => (y < 0.8 || y > 14.8 ? 0 : 4.1 * (1 - y / 15.5)),
}
// Those around a shot. The collision keeps their trunk, five metres high for a scale of 1.
function crownsAround(game, s) {
  const o = game?.env?.origin, far = flat(s.from, s.to) + 24
  if (!o) return []
  return [...(game.sim?.solids ?? [])].filter((t) => spread[t.kind] && Math.hypot(t.x + o.x - s.to.x, t.z + o.z - s.to.z) < far)
    .map((t) => ({ x: t.x + o.x, z: t.z + o.z, y: t.h - 5 * (t.k ?? 1), k: t.k ?? 1, wide: spread[t.kind] }))
}
// Nor does the ground feel the props of the trial itself: a lens may end up in the roof
// of a sentry box or against the curtain of a sedan chair. Three rays both ways, from the
// lens towards its subject: within two metres, whatever stands there is the picture.
// `wide`: nor on the edges, where a wall would still take a third of it.
// `apart`: the props that already step aside by themselves.
const ray = new Raycaster(), eye = new Vector3(), goal = new Vector3(), way = new Vector3(), upward = new Vector3(0, 1, 0)
function screens(root, apart) {
  const solid = []
  const visit = (o) => {
    if (!o.visible || apart.has(o)) return
    if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && o.geometry?.attributes.position && ![].concat(o.material).some((m) => m.transparent)) solid.push(o)
    o.children.forEach(visit)
  }
  root.updateWorldMatrix(true, true)
  visit(root)
  return (from, to, wide) => {
    root.localToWorld(eye.set(from.x, from.y, from.z))
    root.localToWorld(goal.set(to.x, to.y, to.z))
    const reach = Math.min(2.2, eye.distanceTo(goal) - 1.2)
    if (reach < 0.4) return false
    return (wide ? [0, 0.16, -0.16, 0.32, -0.32] : [0, 0.16, -0.16]).some((a) => {
      way.subVectors(goal, eye).normalize().applyAxisAngle(upward, a)
      ray.near = 0
      ray.far = a && !wide ? reach * 0.6 : reach
      ray.set(eye, way)
      if (ray.intersectObjects(solid, false).length) return true
      ray.set(goal.copy(eye).addScaledVector(way, ray.far), way.negate())
      const behind = ray.intersectObjects(solid, false).length > 0
      root.localToWorld(goal.set(to.x, to.y, to.z))
      return behind
    })
  }
}
function unblock(floor, s, leaves, props, wide = !!props) {
  const half = (a, b) => (b ? { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, z: (a.z + b.z) / 2 } : a)
  const ends = [[s.from, s.to], [s.from2 ?? s.from, s.to2 ?? s.to], ...(s.from2 || s.to2 ? [[half(s.from, s.from2), half(s.to, s.to2)]] : [])]
  const clear = (m) => ends.every(([from, to]) => !hidden(floor, turned(from, to, m), to, leaves) && !props?.(turned(from, to, m), to, wide))
  if (clear(null)) return null
  for (const near of [1, 0.7, 0.45]) for (const up of [0, 1.5, 4]) for (let i = 1; i <= 16; i++) {
    const m = { a: ((i % 2 ? 1 : -1) * Math.floor(i / 2) * Math.PI) / 8, up, near }
    if (clear(m)) return m
  }
  // Nowhere is perfect: leaves in the picture are better than a camera on a nose.
  if (props) return unblock(floor, s, leaves, wide ? props : null, false)
  return leaves ? unblock(floor, s) : { a: 0, up: 0, near: 0.35 }
}

// What is drawn in the middle of a street and that the ground does not feel: a
// lamp post, a bench, low branches. Whatever touches a wall is the wall's business.
const sides = [[1, 0], [-1, 0], [0, 1], [0, -1]].flatMap(([a, b]) => [[a, b], [a * 1.8, b * 1.8]])
function clutter(ctx, floor, from, reach) {
  if (!ctx.game?.light?.staticWorld) return null
  const seen = relief(ctx, from, reach, { high: 2.3 })
  const inTheWay = (x, z, y) => {
    let there = false
    for (let a = -1; a <= 1 && !there; a += 0.5) for (let b = -1; b <= 1 && !there; b += 0.5) there = !!seen.at(x + a, z + b)
    // On a bridge or a stair, what is drawn below is only the bridge.
    return there && Math.abs(floor(x, z, 0) - y) < 0.3 && sides.every(([a, b]) => Math.abs(floor(x + a, z + b, y) - y) < 0.6)
  }
  return Object.assign(inTheWay, { drawn: (x, z) => !!seen.at(x, z) })
}
// The streets around a point as they really are: no river bed, no tree trunk, no
// lamp post. Reading them is slow, so a trial keeps them while it stays around there.
const woods = new WeakMap()
//   flooded: the trial has put the whole district under water. Where a quay leaves no
//   room, what was a canal is then as good as a street: nobody can tell one from the other.
export function streetsFrom(ctx, from, radius = 100, { flooded = false } = {}) {
  if (flooded) {
    const ashore = streetsFrom(ctx, from, radius)
    if (ashore.size > 1000) return ashore
    const { trees, things } = woods.get(ctx), afloat = survey(ctx.floor ?? (() => 0), from, { radius, trunks: trees, things })
    return afloat.size > ashore.size * 1.5 ? afloat : ashore
  }
  const floor = ctx.floor ?? (() => 0), dry = { radius, wet: water(ctx) }
  let w = woods.get(ctx)
  if (!w || flat(w.from, from) > 30 || w.radius < radius) woods.set(ctx, (w = { from: { x: from.x, z: from.z }, radius, trees: trunks(ctx, from, radius + 30), things: ctx.furnished ? null : clutter(ctx, floor, from, radius + 30) }))
  const map = survey(floor, from, { ...dry, trunks: w.trees, things: w.things })
  if (!w.things || map.size > 900) return map
  // A row of posts across the only way out: better a post than no street.
  const all = survey(floor, from, { ...dry, trunks: w.trees })
  return all.size > map.size * 1.5 ? all : map
}

export function stage(ctx, id, { radius = 100, flooded = false } = {}) {
  const { game = {}, at } = ctx
  const root = new Group()
  ctx.root?.add(root)
  const floor = ctx.floor ?? (() => 0)
  const hero = () => ctx.hero?.() ?? { x: at.x, y: 0, z: at.z, yaw: 0, speed: 0, grounded: true }
  const luck = dice(hash(id + '|' + Math.round(at.x) + '|' + Math.round(at.z)))
  const timers = [], cast = [], live = []
  let map = null, quiet = 0, clock = 0, still = 0, shots = null
  const told = new Map(), veils = [], corner = new Vector3()
  // Before each picture: whoever and whatever is pressed against the lens steps out of
  // it. In play the camera is the one of the last picture, close enough. In a film it is
  // the lens of the shot: the game puts its own camera back behind the hero before us.
  function clearView(dt, h) {
    const film = shots?.view ?? null, eye = film?.from ?? game.camera?.position
    lens.on = !!eye
    if (!eye) return
    // The scene is the world moved: the same move for everybody.
    const o = root.localToWorld(corner.set(0, 0, 0)), at = film ? eye : { x: eye.x - o.x, y: eye.y - o.y, z: eye.z - o.z }
    Object.assign(lens, { x: at.x + o.x, y: at.y + o.y, z: at.z + o.z, film: !!film, aim: film?.to ?? null })
    for (const p of cast) {
      // Whoever only keeps the hero company does not stay in front of them.
      if (p.polite) p.masks = !film && h && between(p.p, at, h) ? (p.masks ?? 0) + dt : 0
      p.veil(crowding(p.p, at, !!film, lens.aim) || p.masks > 0.5)
    }
    for (const v of veils) {
      const e = v.node.matrixWorld.elements, p = { x: e[12] - o.x, y: e[13] - o.y - v.low, z: e[14] - o.z }
      v.left = blinding(p, v.r, v.h, at, h, !!film) ? 0.25 : v.left - dt
      if (v.left > 0 && v.node.visible) {
        v.node.visible = false
        v.off = true
      } else if (v.left <= 0 && v.off) {
        v.off = false
        v.node.visible = v.shown?.() ?? true
      }
    }
  }

  const self = {
    ctx, root, floor, hero, luck, cast,
    mat: game.celMat,
    get clock() { return clock },
    // Seconds the hero has stood still: the same as the action key, for a
    // player who has no free finger.
    get still() { return still },
    get map() { return (map ??= streetsFrom(ctx, hero(), radius, { flooded })) },
    near: (p, r) => flat(hero(), p) <= r,
    gap: (p) => flat(hero(), p),
    bell: (f) => game.bell?.(f),
    burst: (p) => game.burst?.(p),
    // Whether somebody would stand between p and a camera `reach` metres from there,
    // in the direction `a`: the others of the cast, the hero, or whoever is in `more`.
    hides: (p, a, reach, more = []) => [hero(), ...cast.map((one) => one.p), ...more].some((q) => {
      const x = q.x - p.x, z = q.z - p.z
      if (Math.hypot(x, z) < 0.3 || Math.abs((q.y ?? p.y) - p.y) > 1.2) return false
      const ahead = x * Math.sin(a) + z * Math.cos(a), aside = Math.abs(x * Math.cos(a) - z * Math.sin(a))
      return ahead > 0.2 && ahead < reach + 0.8 && aside < 0.42 + 0.09 * ahead
    }),
    // A prop that must never fill the picture: r and h, its half width and its height.
    // shown() says whether it still exists once the lens has gone. low: how far it
    // hangs below its own origin.
    veil(node, { r = 0.8, h = 2, low = 0, shown = null } = {}) {
      if (node?.matrixWorld) veils.push({ node, r, h, low, shown, left: 0, off: false })
      return node
    },
    after(seconds, run) { timers.push({ left: seconds, run }) },
    // Moves the hero: a plain step close by, y for a given roof.
    place: (x, z, yaw = hero().yaw, y = null) => ctx.place?.(x, z, yaw, y),
    // Something with update(dt, time) and, if it owns meshes, clear().
    add(thing) {
      live.push(thing)
      return thing
    },
    drop(thing) {
      const i = live.indexOf(thing)
      if (i < 0) return
      live.splice(i, 1)
      thing.clear?.()
    },
    // One voice at a time. An urgent line cuts in, a remark waits its turn or is lost.
    say(who, text, { urgent = false, ...extra } = {}) {
      if (!text || (quiet > 0 && !urgent)) return false
      quiet = 1.2 + text.split(/\s+/).length / 2.9
      ctx.say?.(who, text, extra)
      return true
    },
    // A line from a list, never twice before the list is exhausted, at most
    // once every `every` seconds. The list itself is the key.
    remark(who, lines, { every = 9, urgent = false } = {}) {
      const state = told.get(lines) ?? { left: [], next: 0 }
      if (clock < state.next || (quiet > 0 && !urgent)) return false
      if (!state.left.length) state.left = luck.shuffle(lines)
      const text = state.left.pop()
      state.next = clock + every
      told.set(lines, state)
      return self.say(who, text, { urgent })
    },
    // A person who can walk a path, run, jump from roof to roof, or stand.
    person(who, spot) {
      const p = performer(ctx, self, who, spot)
      cast.push(p)
      return p
    },
    // Camera moves: [{ from, to, from2, to2, fov, seconds, who, text }]. The action
    // key skips. A house or a tree in the way: the camera turns around its subject
    // until it sees it, unless the shot says exact: true. follow(eye) then says where
    // the lens really is, for a face that was turned to it.
    film(list, done) {
      filming(true)
      shots = { list, i: 0, t: 0, done, fresh: true }
    },
    get filming() { return !!shots },
    // The picture of the film being shown: { from, to, fov }.
    get picture() { return shots?.view ?? null },
    // To call first in update. Returns { hold, view } while the camera plays.
    update(dt, time, input = {}) {
      clock += dt
      quiet = Math.max(0, quiet - dt)
      const h = hero()
      still = h.grounded !== false && (h.speed ?? 0) < 0.5 ? still + dt : 0
      for (const t of [...timers]) if ((t.left -= dt) <= 0) {
        timers.splice(timers.indexOf(t), 1)
        t.run()
      }
      for (const p of cast) p.update(dt, time, !!shots)
      clearView(dt, h)
      for (const thing of [...live]) thing.update?.(dt, time)
      if (!shots) return null
      const s = shots.list[shots.i]
      const cut = shots.fresh
      if (cut) {
        shots.fresh = false
        s.start?.()
        shots.shift = s.exact ? null : unblock(floor, s, foliage(floor, woods.get(ctx), crownsAround(game, s)), screens(root, new Set(veils.map((v) => v.node))))
        // The camera had to go round something: whoever was posed for it turns with it.
        if (shots.shift) s.follow?.(turned(s.from, s.to, shots.shift))
        if (s.text) self.say(s.who, s.text, { urgent: true })
      }
      shots.t += dt
      const k = Math.min(1, shots.t / s.seconds), e = k * k * (3 - 2 * k)
      const blend = (a, b) => (b ? { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e, z: a.z + (b.z - a.z) * e } : a)
      const to = blend(s.to, s.to2)
      const view = (shots.view = { from: turned(blend(s.from, s.from2), to, shots.shift), to, fov: s.fov ?? 46 })
      // Another picture: nobody is left in front of it, not even for a frame.
      if (cut) clearView(0, h)
      if (k >= 1 || input.pressed || input.cancel) {
        shots.i++
        shots.t = 0
        shots.fresh = true
        if (shots.i >= shots.list.length || input.cancel) {
          const { done } = shots
          shots = null
          done?.()
          filming(!!shots)
        }
      }
      return { hold: true, view }
    },
    clear() {
      for (const p of cast) p.clear()
      for (const thing of live) thing.clear?.()
      cast.length = live.length = timers.length = veils.length = 0
      lens.on = false
      if (shots) filming(false)
      shots = null
      root.removeFromParent()
      root.traverse((o) => {
        if (o.isInstancedMesh) o.dispose()
        o.geometry?.dispose()
        for (const m of [].concat(o.material ?? [])) if (m !== game.celMat) m.dispose()
      })
      root.clear()
    },
  }
  return self
}

// Drives an actor of the story. Without a world (a Node test) it still moves,
// so the rules can be tested without a single mesh.
function performer(ctx, st, who, spot) {
  const body = ctx.actor?.(dressed(who), spot) ?? null
  // Our own position: the world hands out a fresh copy at each reading of
  // body.p, and body.root is null until the person is first drawn.
  const p = { x: spot.x, y: spot.y ?? st.floor(spot.x, spot.z, st.hero().y), z: spot.z }
  let yaw = spot.yaw ?? 0, speed = 0, route = null, pace = 4, arrive = null, leap = null, look = null, gone = false, shown = true, veiled = false, gazing = false
  const worn = []
  const appear = () => {
    const on = shown && !veiled
    if (body?.show) body.show(on)
    else if (body?.root) body.root.visible = on
  }
  const self = {
    who, p, body,
    get yaw() { return yaw },
    get speed() { return speed },
    get busy() { return !!(route?.length || leap) },
    get airborne() { return !!leap },
    // Where they will be after that many metres, if nothing changes their mind.
    ahead(metres) {
      let at = p, left = metres
      for (const q of route ?? []) {
        const d = Math.hypot(q.x - at.x, q.z - at.z)
        if (d >= left) return { x: at.x + ((q.x - at.x) / d) * left, y: p.y, z: at.z + ((q.z - at.z) / d) * left }
        left -= d
        at = q
      }
      return { x: at.x, y: at.y ?? p.y, z: at.z }
    },
    // Follows points in order, on foot.
    follow(points, metresPerSecond = 4, done = null) {
      route = points.map((q) => ({ x: q.x, z: q.z, y: q.y }))
      pace = metresPerSecond
      arrive = done
      look = null
    },
    pace(v) { pace = v },
    stop() {
      route = arrive = null
      speed = 0
    },
    face(q) { look = q },
    // A leap in an arc to any height: roof to roof, or down into the street.
    leap(to, { height = 2.2, seconds = null, done = null } = {}) {
      const d = Math.hypot(to.x - p.x, to.z - p.z)
      leap = { from: { ...{ x: p.x, y: p.y, z: p.z } }, to: { x: to.x, y: to.y ?? st.floor(to.x, to.z, p.y), z: to.z }, t: 0, seconds: seconds ?? Math.max(0.45, d / 13), height, done }
    },
    put(q) {
      p.x = q.x
      p.z = q.z
      p.y = q.y ?? st.floor(q.x, q.z, p.y)
      route = leap = null
    },
    gesture: (name) => body?.gesture?.(name),
    show(visible) {
      shown = visible
      appear()
    },
    get veiled() { return veiled },
    // Out of the picture for as long as the lens is in this person's back.
    veil(on) {
      if (on === veiled) return
      veiled = on
      for (const g of worn) g.visible = !on
      appear()
    },
    // A hat, a bag, a bird on a shoulder: a model of its own, that whoever made it still
    // moves and shows as they like. It leaves the picture with the person.
    wear(node) {
      if (worn.includes(node.parent)) return node
      const g = new Group()
      node.parent?.add(g)
      g.add(node)
      g.visible = !veiled
      worn.push(g)
      return node
    },
    mood: (name) => body?.mood?.(name),
    update(dt, time, filmed = false) {
      if (gone) return
      // Close to the hero the world turns every head to them. In a film the eyes go where
      // the body was asked to look, the lens most of the time.
      if (filmed && look && !route && !leap) body?.look?.({ x: look.x, z: look.z })
      else if (gazing) body?.look?.(null)
      gazing = filmed && !!look && !route && !leap
      let moved = 0
      if (leap) {
        leap.t = Math.min(1, leap.t + dt / leap.seconds)
        const { from, to, t, height } = leap
        const x = from.x + (to.x - from.x) * t, z = from.z + (to.z - from.z) * t
        moved = Math.hypot(x - p.x, z - p.z)
        yaw = moved > 1e-4 ? Math.atan2(p.x - x, p.z - z) : yaw
        p.x = x
        p.z = z
        p.y = from.y + (to.y - from.y) * t + 4 * height * t * (1 - t)
        if (t >= 1) {
          const { done } = leap
          leap = null
          done?.()
        }
      } else if (route?.length) {
        let left = pace * dt
        while (left > 0 && route.length) {
          const q = route[0], d = Math.hypot(q.x - p.x, q.z - p.z), step = Math.min(d, left)
          if (d > 1e-4) {
            const want = Math.atan2(p.x - q.x, p.z - q.z)
            yaw += turn(want - yaw) * (1 - Math.exp(-dt * 11))
            p.x += ((q.x - p.x) / d) * step
            p.z += ((q.z - p.z) / d) * step
          }
          moved += step
          left -= step
          if (d - step < 0.05) route.shift()
          else break
        }
        p.y = st.floor(p.x, p.z, p.y)
        if (!route.length) {
          const done = arrive
          route = arrive = null
          done?.()
        }
      } else if (look) yaw += turn(Math.atan2(p.x - look.x, p.z - look.z) - yaw) * (1 - Math.exp(-dt * 8))
      speed = moved / Math.max(dt, 1e-4)
      body?.drive?.({ x: p.x, y: p.y, z: p.z, yaw, speed, grounded: !leap })
    },
    clear() {
      if (gone) return
      gone = true
      body?.clear?.()
    },
  }
  return self
}
