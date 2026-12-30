import * as T from 'three'
import { glow } from '../action/props.js'
import { V, CLOTH } from '../../../geo.js'
import { openCamp, twistLine } from './camp.js'
import { army, trapIds, allyIds, postIds, affords, costOf, spent, unready, headcount } from './regles.js'
import { piece, gear } from './machines.js'
import { shapes } from '../action/props.js'

// Two minutes before the drum: borrow traps from the street, set them one by
// one, each with its own gesture, and lead three allies to their posts.
const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const roster = Object.entries(army).flatMap(([kind, n]) => Array(n).fill(kind))
const goods = { filet: gear.net, huile: gear.jar, troncs: gear.logs, trappe: gear.roll }

export function start(ctx, words) {
  const { hud, failures } = words, what = hud.goods
  const camp = openCamp(ctx, 'prep', { roster, words, acts: [] }), { st, plan, law, memo, road, crowd, tries } = camp
  memo.traps = []
  memo.posted = {}
  camp.traps.live = false
  let clock = law.clock, carry = null, leader = null, spy = null, ready = 0, ended = false, begun = false, lazy = 0, key = 0, told = new Set(), inside = null, stuck = 0, wasIn = null

  // Where the street lends its goods.
  const stands = trapIds.map((id, i) => {
    const p = plan.stands[i]
    const stall = piece(st.root, st.mat, { ...p, yaw: p.yaw + (p.u < 0 ? -1 : 1) * Math.PI / 2 }, (b) => {
      gear.stand(b)
      b.place(0, id === 'troncs' ? 0.1 : 0.6, id === 'troncs' ? -0.9 : 0, [0, 0, 0], goods[id], id === 'filet' ? 0.6 : id === 'troncs' ? 0.55 : 0.8)
    })
    st.veil(stall, { r: 1.1, h: 2.4 })
    return { id, p, ring: camp.ring(p, 1.7, 0x8fd3ff) }
  })
  const slots = plan.slots.map((p, i) => ({ i, p, used: false, ring: camp.ring(p, 2.1, 0xffd27a), ends: [-0.93, 0.93].map((u) => road.at(p.d, u)) }))
  const posts = postIds.map((id) => ({ id, p: plan.posts[id], who: null, ring: camp.ring(plan.posts[id], 1.8, 0x9be08a) }))
  const kaede = st.person(camp.roles.kaede.body, { ...road.at(3.2, -0.3), yaw: road.at(3).yaw + Math.PI })
  const allies = allyIds.map((id, i) => ({ id, p: st.person(camp.roles[id].body, { ...plan.rally[i], yaw: plan.rally[i].yaw + Math.PI }), post: null, wait: 0 }))
  // The rope that follows the hero from the first wall to the second.
  const rope = piece(st.root, st.mat, plan.bell, (b) => b.pipe([V(0, 0, 0), V(0, 0, -1)], 0.035, 0xc9b27c, CLOTH, 5))
  rope.visible = false
  const held = Object.fromEntries(trapIds.map((id) => {
    const node = piece(st.root, st.mat, plan.bell, (b) => b.place(0, 0, 0, [0, 0, 0], goods[id], id === 'filet' ? 0.5 : 1))
    node.visible = false
    return [id, node]
  }))
  const drops = []
  const spyShape = piece(st.root, st.mat, plan.bell, (b) => {
    b.place(0, 0.12, 0, [0, 0, 0], shapes.barrel)
    gear.sandals(b)
  })
  spyShape.visible = false

  const names = () => memo.traps.map((t) => t.id)
  const once = (id) => !told.has(id) && told.add(id)
  const budget = () => law.budget - spent(law, names())

  function drop() {
    if (!carry) return
    held[carry.id].visible = rope.visible = false
    carry = null
  }
  function take(stand) {
    if (carry?.id === stand.id) return
    if (carry?.points?.length) return
    if (!affords(law, names(), stand.id)) {
      if (budget() <= 0) camp.tell('prep.vide', { every: 25 })
      return
    }
    drop()
    carry = { id: stand.id, slot: null, first: null, points: stand.id === 'huile' ? [] : null, trail: 0, last: null, yaw: 0 }
    held[stand.id].visible = true
    st.bell(523)
    if (once(stand.id)) camp.tell('prend.' + stand.id, { urgent: true })
  }
  function set(slot, points = null) {
    const { id } = carry, item = { id, d: slot.p.d, u: id === 'filet' ? 0 : slot.p.u, points, key: ++key }
    memo.traps.push(item)
    slot.used = true
    slot.trap = camp.traps.place(id, item.d, item.u, points, item.key)
    slot.fresh = 2.5
    slot.ring.show(false)
    drop()
    st.bell(659)
    camp.fx.spray(slot.p, { count: 14, color: 0xd8c79a, up: 3 })
    camp.tell('pose.' + id, { every: 1, urgent: true })
    if (budget() <= 0) st.after(3.4, () => camp.tell('prep.vide', { every: 60 }))
  }
  // Each trap has its gesture. All of them are made by walking and stopping.
  function work(dt) {
    const { hero } = camp, node = held[carry.id]
    if (carry.id === 'filet') {
      node.position.set(hero.x, hero.y + 2.05, hero.z)
      if (!carry.first) {
        for (const s of slots) if (!s.used) for (const e of s.ends) if (!carry.first && camp.near(e, 1.7)) {
          carry.first = e
          carry.slot = s
          rope.visible = true
          st.bell(587)
        }
      } else {
        const other = carry.slot.ends.find((e) => e !== carry.first), from = carry.first
        const dx = hero.x - from.x, dz = hero.z - from.z, dy = hero.y - from.y - 1, l = Math.hypot(dx, dy, dz) || 1
        rope.position.set(from.x, from.y + 2, from.z)
        rope.rotation.set(Math.asin(dy / l), Math.atan2(-dx, -dz), 0, 'YXZ')
        rope.scale.set(1, 1, l)
        if (camp.near(other, 1.7)) set(carry.slot)
      }
    } else if (carry.id === 'huile') {
      node.position.set(hero.x, hero.y + 1.95, hero.z)
      const s = carry.slot ?? slots.find((o) => !o.used && camp.near(o.p, 3.4))
      if (s && camp.near(s.p, 6)) {
        carry.slot = s
        if (carry.last === null || flat(carry.last, hero) > 1) {
          carry.last = { x: hero.x, y: hero.y, z: hero.z }
          carry.points.push(carry.last)
          const mesh = new T.Mesh(new T.CircleGeometry(1.1, 16).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: 0xd9a02e, transparent: true, opacity: 0.5, depthWrite: false }))
          mesh.position.set(hero.x, hero.y + 0.05, hero.z)
          st.root.add(mesh)
          drops.push(mesh)
          if (carry.points.length >= 7) {
            const points = carry.points
            for (const m of drops.splice(0)) {
              m.removeFromParent()
              m.geometry.dispose()
              m.material.dispose()
            }
            set(s, points)
          }
        }
      }
    } else {
      // Logs follow like a sledge, the rolled canvas rides on the shoulder.
      if (carry.id === 'troncs') {
        const p = node.position, dx = hero.x - p.x, dz = hero.z - p.z, l = Math.hypot(dx, dz)
        if (!carry.towed) {
          carry.towed = true
          p.set(hero.x, hero.y, hero.z)
        } else if (l > 2.6) {
          p.x += (dx / l) * (l - 2.6)
          p.z += (dz / l) * (l - 2.6)
          p.y = st.floor(p.x, p.z, hero.y + 0.4)
          node.rotation.y = Math.atan2(-dx, -dz)
        }
      } else node.position.set(hero.x, hero.y + 1.9, hero.z)
      const s = slots.find((o) => !o.used && camp.near(o.p, 2.3))
      for (const o of slots) o.ring.fill(o === s ? Math.min(1, st.still / 0.9) : 0)
      if (s && camp.acts) {
        camp.done()
        set(s)
      }
    }
  }
  function people(dt) {
    const { hero } = camp
    for (const a of allies) {
      a.wait = Math.max(0, a.wait - dt)
      if (leader === a) {
        a.wait -= dt
        const l = flat(a.p.p, hero)
        if (l > 2.2) {
          const k = 1.6 / l
          a.p.follow([{ x: hero.x + (a.p.p.x - hero.x) * k, z: hero.z + (a.p.p.z - hero.z) * k }], Math.max(4, Math.min(12, l * 2.4)))
        } else a.p.face(hero)
      } else if (!a.p.busy) a.p.face(a.post ? plan.camp : hero)
      if (!leader && !a.post && !(a.wait > 0) && camp.near(a.p.p, 1.9)) {
        leader = a
        a.p.gesture('salut')
        st.bell(440)
        camp.tell('suit.' + a.id, { every: 40, urgent: once('suit.' + a.id) !== false })
      }
    }
    if (!leader) {
      // Changing one's mind: stop next to somebody already posted.
      const a = allies.find((o) => o.post && camp.near(o.p.p, 1.6))
      if (a && camp.acts && st.still > 1.6) {
        camp.done()
        const post = posts.find((o) => o.id === a.post)
        post.who = a.post = null
        delete memo.posted[a.id]
        if (a.p.p.y > camp.hero.y + 1.5) a.p.leap(post.p, { height: 1 })
        leader = a
      }
      return
    }
    for (const o of posts) if (!o.who && camp.near(o.p, 2.1)) {
      const a = leader
      leader = null
      o.who = a
      a.post = o.id
      memo.posted[a.id] = o.id
      if (o.id === 'hauteur') a.p.leap(plan.posts.hauteur.top, { height: 2.4, seconds: 0.9 })
      else a.p.follow([o.p], 5)
      o.ring.tint(0x5f8f5a, 0.8)
      st.bell(784)
      camp.tell('poste.' + a.id + '.' + o.id, { every: 1, urgent: true })
      break
    }
  }
  // A fifth barrel, with sandals. Moves when nobody looks, and cuts a trap.
  function spying(dt) {
    const { hero } = camp
    if (!spy) {
      const prey = slots.find((s) => s.used && s.trap && s.p.d > plan.wall)
      if (!prey || law.clock - clock < 12 || memo.traps.length < 2) return
      const from = road.at(Math.min(plan.line - 4, prey.p.d + 16), prey.p.u > 0 ? -0.8 : 0.8)
      spy = { x: from.x, y: from.y, z: from.z, prey, done: false, gone: 0, seen: 0, moved: 0 }
      spyShape.visible = true
      camp.tell('prep.espion', { urgent: true })
      return
    }
    if (spy.done) {
      if (spy.gone > 0) {
        spy.gone -= dt
        spyShape.position.y += dt * 9
        spyShape.rotation.z += dt * 7
        if (spy.gone <= 0) spyShape.visible = false
      }
      return
    }
    const l = flat(spy, hero), facing = -(Math.sin(hero.yaw) * (spy.x - hero.x) + Math.cos(hero.yaw) * (spy.z - hero.z)) / (l || 1)
    const watched = l < 20 && facing > 0.45
    spy.seen = Math.max(0, spy.seen + (watched ? dt : -dt))
    if (!watched) {
      const goal = spy.prey.p, d = flat(spy, goal)
      if (d > 1.2) {
        spy.x += ((goal.x - spy.x) / d) * 1.9 * dt
        spy.z += ((goal.z - spy.z) / d) * 1.9 * dt
        spy.y = st.floor(spy.x, spy.z, spy.y + 0.3)
        spy.moved += 1.9 * dt
      } else {
        spy.done = true
        spy.gone = 0.01
        camp.traps.remove(spy.prey.trap)
        spy.prey.used = false
        spy.prey.trap = null
        spy.prey.ring.show(true)
        camp.fx.spray(goal, { count: 20, color: 0xd8c79a })
        camp.tell('prep.vole', { urgent: true })
      }
      if (spy.moved > 3) camp.tell('prep.sandales', { every: 60 })
    }
    if (camp.near(spy, 1.5)) {
      spy.done = true
      spy.gone = 0.7
      camp.feat('espion')
      const [a] = crowd.send('coureur', 1, { from: road.place(spy).d })
      if (a) {
        a.u = road.place(spy).u
        crowd.flee(a)
        // The spy runs back to the ranks: still sixty tomorrow, minus his pride.
        a.t = 0
      }
      camp.fx.spray(spy, { count: 24, color: 0x9a6b3c, up: 6 })
      camp.tell('prep.pris', { urgent: true })
    }
    spyShape.position.set(spy.x, spy.y + (watched ? 0 : 0.05 * Math.abs(Math.sin(spy.moved * 6))), spy.z)
  }
  // One can walk into one's own false floor. It works.
  function glue(dt) {
    if (stuck > 0) stuck -= dt
    let on = null
    for (const s of slots) {
      if (s.fresh > 0) s.fresh -= dt
      if (s.used && s.trap?.id === 'trappe' && !(s.fresh > 0) && camp.near(s.p, 1.35) && camp.hero.y - s.p.y < 0.5) on = s
    }
    if (on && wasIn !== on) {
      stuck = 1.5
      clock -= 4
      camp.fx.spray(on.p, { count: 20, color: 0xfff6e2, up: 5 })
      camp.rings.ring(on.p, 2, 0xfff6e2)
      camp.tell('prep.colle', { every: 1, urgent: true })
    }
    wasIn = on
  }
  const nearest = (list, at) => list.reduce((best, o) => (!best || camp.gap(at(o)) < camp.gap(at(best)) ? o : best), null)
  // The compass proposes. The player is free to do everything in another order.
  function advice() {
    if (carry) {
      if (carry.id === 'filet' && carry.first) return { name: camp.put(hud.otherWall), ...carry.slot.ends.find((e) => e !== carry.first) }
      if (carry.id === 'huile' && carry.slot) {
        // Back and forth across the place: the other way once arrived.
        const s = carry.slot, there = () => road.at(s.p.d + carry.side * 3.2, s.p.u)
        carry.side ??= camp.hero.d < s.p.d ? 1 : -1
        if (camp.near(there(), 1.3)) carry.side *= -1
        const p = there()
        return { name: camp.put(hud.pour), x: p.x, z: p.z }
      }
      const s = nearest(slots.filter((o) => !o.used), (o) => o.p)
      if (!s) return null
      const at = carry.id === 'filet' ? nearest(s.ends, (e) => e) : s.p
      return { name: camp.put(hud.spot(what[carry.id])), x: at.x, z: at.z, stop: carry.id === 'troncs' || carry.id === 'trappe' }
    }
    if (leader) {
      const o = nearest(posts.filter((p) => !p.who), (p) => p.p)
      return o && { name: camp.put(hud.lead(camp.roles[leader.id].short, hud.posts[o.id])), x: o.p.x, z: o.p.z }
    }
    if (spy && !spy.done && spy.moved > 3 && camp.gap(spy) < 26) return { name: camp.put(hud.oneTooMany), x: spy.x, z: spy.z }
    const free = allies.filter((a) => !a.post), shop = stands.filter((s) => affords(law, names(), s.id) && slots.some((o) => !o.used))
    if (free.length && (memo.traps.length > allies.length - free.length || !shop.length)) {
      const a = nearest(free, (o) => o.p.p)
      return { name: camp.roles[a.id].short, x: a.p.p.x, z: a.p.p.z }
    }
    if (shop.length) {
      const wanted = shop.filter((s) => !names().includes(s.id)), s = nearest(wanted.length ? wanted : shop, (o) => o.p)
      return { name: camp.put(hud.price(what[s.id], costOf(law, s.id))), x: s.p.x, z: s.p.z }
    }
    return { name: camp.put(hud.ready), x: road.at(1.9).x, z: road.at(1.9).z, stop: true }
  }
  function theEnd() {
    if (ended) return
    const lack = unready(names(), memo.posted)
    if (lack) return camp.fail(failures[lack])
    ended = true
    drop()
    leader = null
    if (memo.traps.length >= 3 && Object.keys(memo.posted).length === 3) camp.feat('prets')
    const { line } = plan
    let row = 0
    // The torches light one rank after the other, and the whole line raises its arms.
    const kindle = () => {
      const d = [...new Set(crowd.list.map((a) => a.home.d))].sort((a, b) => a - b)[row++]
      if (d === undefined) {
        camp.cheer = 3
        st.bell(82)
        return
      }
      for (const a of crowd.list) if (a.home.d === d) a.torch = 2
      st.bell(98 + row * 9)
      camp.rings.ring(road.at(Math.min(road.length, d)), 7, 0xff9a4a, 0.8)
      st.after(0.42, kindle)
    }
    camp.parade = true
    camp.film('prep.fin', [
      { from: camp.eye(line - 9, 1.5, -0.3), from2: camp.eye(line - 6.5, 1.9, 0.2), to: camp.eye(line + 4, 1.5), seconds: 4.6, fov: 56, start: kindle },
      { from: camp.eye(line + 3, 9), from2: camp.eye(line - 6, 12), to: camp.eye(plan.wall, 1), seconds: 4, fov: 52 },
    ], () => (camp.finished = true), { n: headcount })
  }

  if (tries) {
    camp.heroTo(plan.start.d)
    camp.tell('prep.encore', { urgent: true })
    begun = true
  } else {
    camp.parade = true
    // The lens walks up the street to the bronze and whoever keeps it. The others wait in
    // the middle of that street: they step back towards the wall meanwhile, whatever side
    // the lens had to take, or the picture would be a forehead.
    const others = [kaede, ...allies.filter((a) => a.id !== 'hatsu').map((a) => a.p)], places = others.map((o) => ({ ...o.p }))
    const aside = () => others.forEach((o, i) => o.put(road.at(plan.wall * 0.74 + i, [0, -0.6, 0.6][i])))
    const back = () => others.forEach((o, i) => o.put(places[i]))
    camp.film('prep.film', [
      { from: camp.eye(plan.line - 14, 7), from2: camp.eye(plan.line - 9, 3), to: camp.eye(plan.line + 6, 1), seconds: 4.2, fov: 50, start: () => (camp.cheer = 3) },
      { from: camp.eye(9, 2.2, -0.4), from2: camp.eye(7, 2.6, 0.2), to: { ...plan.bell, y: plan.bell.y + camp.belfry.heart }, seconds: 3.8, fov: 52, start: aside },
      { from: camp.eye(plan.line - 7, 2), to: camp.eye(plan.line + 2, 1.5), seconds: 4, fov: 40, start: back },
      { from: camp.eye(2, 9), from2: camp.eye(4, 7), to: camp.eye(plan.wall + 8, 0), seconds: 3.6, fov: 58 },
    ], () => {
      // The film may have been skipped: everybody is where the player will look for them.
      back()
      camp.parade = false
      begun = true
      const extra = twistLine(camp)
      if (extra) st.after(1, () => st.say(extra[0], extra[1], { urgent: true }))
    }, { n: headcount })
  }

  const markers = posts.map((o) => glow(st.root, { ...o.p, y: o.p.y + 0.35, r: 0.12, color: 0x9be08a }))
  const seen = Object.assign(camp.seen, { slots, stands, posts, allies, spy: null, carry: null, budget: 0, glue: slots })
  return {
    update(dt, time, input) {
      const view = camp.begin(dt, time, input)
      if (camp.finished) return { done: true }
      if (view) return { ...view, text: '', seen: camp.seen }
      if (!begun) return {}
      clock -= dt
      if (!ended) {
        lazy = st.still > 7 && !carry ? lazy + dt : 0
        if (lazy > 0) camp.tell('prep.lent', { every: 16 })
        for (const s of stands) {
          const on = camp.near(s.p, 1.8)
          if (on && inside !== s) take(s)
          if (on) inside = s
          else if (inside === s) inside = null
          s.ring.show(affords(law, names(), s.id))
        }
        if (carry) work(dt)
        people(dt)
        spying(dt)
        glue(dt)
        if (clock < 60 && once('60')) camp.tell('prep.minute')
        if (clock < 20 && once('20')) camp.tell('prep.vingt', { urgent: true })
        const placed = Object.keys(memo.posted).length, enough = !unready(names(), memo.posted) && !carry && !leader
        const full = placed === 3 && !trapIds.some((id) => affords(law, names(), id))
        const atBell = enough && camp.near(road.at(1.9), 1.9) && camp.acts
        ready = full && enough && (!spy || spy.done) ? ready + dt : 0
        if (atBell || ready > 5) {
          if (once('pret')) {
            camp.tell('prep.pret', { urgent: true })
            st.after(2.4, theEnd)
          }
        }
        if (clock <= 0) {
          for (const a of allies) if (!a.post) camp.tell('prep.seul', { every: 60 })
          theEnd()
        }
      }
      kaede.face(camp.hero)
      markers.forEach((m, i) => m.set(posts[i].who ? 0.4 : 2 + Math.sin(time * 5)))
      seen.spy = spy && !spy.done ? spy : null
      seen.carry = carry
      seen.leader = leader
      seen.budget = budget()
      if (camp.over) return camp.over
      const left = Math.max(0, Math.ceil(clock)), free = 3 - Object.keys(memo.posted).length
      return {
        ...(stuck > 0 && { hold: true }),
        target: advice(), meter: Math.max(0, clock / law.clock), seen,
        text: camp.put(hud.prep(`${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`, budget(), free)),
      }
    },
    clear: camp.clear,
  }
}
