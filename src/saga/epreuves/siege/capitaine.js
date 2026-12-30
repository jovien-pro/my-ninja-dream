import * as T from 'three'
import { PI, STONE } from '../../../geo.js'
import { openCamp } from './camp.js'
import { household } from './aides.js'
import { piece, gear, goose } from './machines.js'
import { glow, shapes } from '../action/props.js'
import { chargeEnd, momentum, stopsAt, furniture } from './regles.js'

// The captain, in three acts: a bull and the neighbours' furniture; a pole that
// makes the street ripple; a goose without brakes, and all that is left to stop
// it. Then the captain gets the bell. All of it.
const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const blows = 3, shards = 44, waves = 4, speed = 8

export function start(ctx, words) {
  const { hud, failures } = words
  const camp = openCamp(ctx, 'chef', { words, acts: { only: ['sup', 'haul'] }, roster: [...Array(20).fill('coureur'), ...Array(12).fill('bouclier'), ...Array(8).fill('sapeur')] }), { st, plan, law, road, crowd, tries, memo } = camp
  const people = st.add(household(camp)), { capitaine: chief, boki } = people
  camp.calm = true
  for (const a of crowd.list) crowd.set(a, 'sous')
  const lo = plan.wall + 4 * plan.scale, hi = plan.line - 2, mid = (lo + hi) / 2
  let act = Math.min(2, memo.act), state = 'film', t = 0, hits = 0, chain = 0, over = false, run = null, feints = 0
  const hurtAt = memo.hurt
  let actHurt = memo.hurt

  // --- what the captain holds, and the stars that turn when stunned ----------
  const pole = chief.wear(piece(st.root, st.mat, chief.p, (b) => gear.standard(b, 0x8d2f3f)))
  const stars = [0, 1, 2, 3].map(() => glow(st.root, { ...chief.p, r: 0.09, color: 0xffe08a, power: 2.4 }))
  const showStars = (on, time = 0) => stars.forEach((s, i) => {
    const a = time * 5 + (i * PI) / 2
    s.mesh.visible = on
    s.mesh.position.set(chief.p.x + 0.55 * Math.cos(a), chief.p.y + 2.05 + 0.08 * Math.sin(a * 2), chief.p.z + 0.55 * Math.sin(a))
  })
  let lift = 0, stuck = false
  function holdPole() {
    const p = chief.p, s = Math.sin(chief.yaw), c = Math.cos(chief.yaw), side = 0.5
    pole.position.set(p.x + c * side - s * 0.3, p.y + lift * 1.3 - (stuck ? 0.35 : 0), p.z - s * side - c * 0.3)
    pole.rotation.set(stuck ? 0.16 : -0.25 * lift, chief.yaw, 0, 'YXZ')
  }

  // --- act 1: the line on the ground, and furniture ---------------------------
  const chevron = new T.BufferGeometry()
  chevron.setAttribute('position', new T.Float32BufferAttribute([-1.05, 0, 0.45, 0, 0, -0.45, 0, 0, 0.1, -1.05, 0, 0.45, 0, 0, 0.1, -1.05, 0, 0.95, 1.05, 0, 0.45, 0, 0, 0.1, 0, 0, -0.45, 1.05, 0, 0.45, 1.05, 0, 0.95, 0, 0, 0.1], 3))
  const paint = new T.MeshBasicMaterial({ color: 0xff3b26, transparent: true, opacity: 0.8, side: T.DoubleSide, depthWrite: false })
  const line = { from: null, dir: null, length: 0, locked: false, marks: Array.from({ length: 16 }, () => {
    const m = new T.Mesh(chevron, paint)
    m.visible = false
    st.root.add(m)
    return m
  }) }
  camp.seen.line = null
  const wardrobes = []
  camp.seen.things = wardrobes
  function drop(d, u, delay = 0) {
    const p = road.at(d, u), o = { x: p.x, y: p.y, z: p.z, r: 1.05, fall: 1 + delay, whole: true }
    o.node = piece(st.root, st.mat, { ...p, yaw: p.yaw + 1.2 * Math.sin(d) }, wardrobes.length % 3 === 1 ? (b) => b.place(0, 0, 0, [0, 0, 0], shapes.crate, 1.15) : gear.wardrobe)
    o.shade = new T.Mesh(new T.CircleGeometry(1.2, 20).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: 0x0b0d16, transparent: true, opacity: 0.35, depthWrite: false }))
    o.shade.position.set(p.x, p.y + 0.05, p.z)
    st.root.add(o.shade)
    st.veil(o.node, { r: 0.8, h: 1.9, shown: () => o.whole })
    wardrobes.push(o)
    return o
  }
  const furnish = (gap = 0) => [0.12, 0.36, 0.6, 0.84].forEach((k, i) => drop(lo + (hi - lo) * k, i % 2 ? 0.38 : -0.38, i * gap))
  function smash(o) {
    o.whole = false
    o.node.visible = o.shade.visible = false
    camp.fx.spray({ ...o, y: o.y + 0.6 }, { count: 50, color: 0x9a6540, speed: 10, up: 8, size: 0.2 })
    camp.fx.spray({ ...o, y: o.y + 0.6 }, { count: 16, color: 0x5f7a96, speed: 7, up: 9, size: 0.16 })
    camp.rings.ring(o, 4, 0xffe2a8, 0.4)
    st.bell(87)
  }
  function falling(dt) {
    for (const o of wardrobes) if (o.fall > 0) {
      o.fall = Math.max(0, o.fall - dt)
      o.node.position.y = o.y + 24 * o.fall ** 2
      o.shade.material.opacity = o.fall ? 0.15 + 0.3 * Math.max(0, 1 - o.fall) : 0
      if (!o.fall) {
        camp.fx.spray(o, { count: 14, color: 0xcbb489, speed: 5 })
        if (camp.near(o, 1.2) && camp.hero.y - o.y < 1.5) camp.push(-2)
      }
    }
  }
  function aim(time) {
    const from = { x: chief.p.x, y: chief.p.y, z: chief.p.z }, { hero } = camp
    if (!line.locked) {
      // Out of reach, on a roof or behind the barricade: then the barricade pays.
      const s = road.place(hero), hidden = s.off > 1.5 || s.d < plan.wall + 0.6 || hero.y - road.at(s.d, s.u).y > 3.2
      line.wall = hidden
      const goal = hidden ? road.at(plan.wall, Math.max(-0.7, Math.min(0.7, s.u))) : hero, l = flat(goal, from) || 1
      line.dir = { x: (goal.x - from.x) / l, z: (goal.z - from.z) / l }
      line.from = from
      let far = 1
      for (; far < 36; far++) {
        const q = road.place({ x: from.x + line.dir.x * far, z: from.z + line.dir.z * far }, road.place(from).d)
        if (q.off > 0.15 || q.d < plan.wall + 1.2 || q.d > road.length - 1.5) break
      }
      line.length = far - 1 || 1
      camp.seen.line = line
    }
    const yaw = Math.atan2(-line.dir.x, -line.dir.z), step = 1.7
    line.marks.forEach((m, i) => {
      const s = 1 + ((i * step + time * 6) % (line.marks.length * step))
      m.visible = s < line.length
      if (!m.visible) return
      const x = line.from.x + line.dir.x * s, z = line.from.z + line.dir.z * s
      m.position.set(x, st.floor(x, z, line.from.y + 0.6) + 0.09, z)
      m.rotation.y = yaw
    })
    paint.color.set(line.locked ? 0xffffff : 0xff3b26).multiplyScalar(line.locked ? 2.4 : 1.5)
    chief.face({ x: from.x + line.dir.x * 5, z: from.z + line.dir.z * 5 })
  }
  const noLine = () => {
    for (const m of line.marks) m.visible = false
    camp.seen.line = null
    line.locked = false
  }
  function go(next, seconds = 0) {
    state = next
    t = seconds
    camp.seen.chief = state
  }
  const aimTime = () => law.charge * (hits ? 0.88 : 1) * (chain ? 0.72 : 1)
  function charge() {
    const { from, dir, length } = line
    const things = wardrobes.filter((o) => o.whole && !o.fall), end = chargeEnd(from, dir, length, things)
    go('charge')
    run = { bitten: false }
    st.bell(123)
    chief.follow([{ x: from.x + dir.x * end.length, z: from.z + dir.z * end.length }], 23, () => {
      noLine()
      if (end.thing) {
        smash(end.thing)
        camp.tell('charge.meuble', { every: 1, now: true })
        stun(3.6)
        chain = 0
        return
      }
      camp.fx.spray(chief.p, { count: 16, color: 0xcbb489, speed: 6 })
      if (line.wall && road.place(chief.p).d < plan.wall + 3.5) {
        camp.crack(3)
        camp.tell('charge.mur', { every: 1, now: true })
      } else if (!run.bitten) camp.tell('charge.rate', { every: 4 })
      // Once hit, the captain does not stop at one charge.
      if (hits && !chain && !run.bitten) {
        chain = 1
        go('vise', aimTime())
      } else {
        chain = 0
        go('souffle', 1.3)
      }
    })
  }
  function stun(seconds) {
    go('sonne', seconds)
    chief.stop()
  }
  // A blow lands: the captain jumps back, and thinks again.
  function struck() {
    hits++
    st.bell(523)
    camp.rings.ring(chief.p, 3, 0xffe2a8, 0.4)
    camp.fx.spray({ ...chief.p, y: chief.p.y + 1.2 }, { count: 26, color: 0xffe2a8, power: 1.6, speed: 7, up: 6 })
    showStars(false)
    stuck = false
    if (hits >= blows) return nextAct()
    camp.tell('chef.frappe', { every: 1, urgent: true })
    const d = road.place(chief.p).d
    let to = road.at(Math.max(lo, Math.min(hi, d < mid ? d + 10 : d - 10)), st.luck.range(-0.4, 0.4)), under = null
    // The leap ends on a piece of furniture, if there is one that way.
    if (act === 0) for (const o of wardrobes) if (o.whole && !o.fall && flat(o, to) < 7 && (!under || flat(o, to) < flat(under, to))) under = o
    if (under) to = { x: under.x, y: under.y, z: under.z }
    go('recule', 1.4)
    chief.leap(to, { height: 3.4, seconds: 0.95, done: () => {
      if (!under) return
      smash(under)
      camp.tell('charge.pile', { every: 6, urgent: true })
    } })
  }
  function firstAct(dt, time) {
    falling(dt)
    if (state === 'souffle' || state === 'recule') {
      chief.face(camp.hero)
      if (!wardrobes.some((o) => o.whole) && state === 'souffle') {
        camp.tell('charge.vide', { every: 1, urgent: true })
        furnish(0.25)
      }
      // Room to run up: neither on the hero's toes, nor at the other end.
      const gap = camp.gap(chief.p)
      if (t <= 0 && !chief.busy && (gap < 9 || gap > 30)) {
        const d = camp.hero.d, to = road.at(Math.max(lo, Math.min(hi, d + 15 <= hi ? d + 15 : d - 15)), st.luck.range(-0.5, 0.5))
        if (flat(to, chief.p) > 4) {
          t = 0.5
          chief.leap(to, { height: 3, seconds: 0.8 })
        }
      }
      if (t <= 0 && !chief.busy) {
        feints = hits
        go('vise', aimTime())
      }
    } else if (state === 'vise') {
      line.locked = t < 0.42
      aim(time)
      // Once struck, the captain aims, changes their mind, and aims again.
      if (t < 0.12 && feints > 0) {
        feints--
        line.locked = false
        st.bell(208)
        camp.tell('charge.feinte', { every: 14, urgent: true })
        t = aimTime() * 0.72
      } else if (t <= 0) charge()
    } else if (state === 'charge') {
      if (!run.bitten && camp.near(chief.p, 1.35) && camp.hero.y - chief.p.y < 1.7) {
        run.bitten = true
        camp.push(-2.6, camp.hero.u > 0 ? camp.hero.u - 0.5 : camp.hero.u + 0.5, 0.5)
        camp.hurt(1, 'charge.touche')
      }
    } else if (state === 'sonne') open(time)
  }
  function open(time) {
    showStars(true, time)
    if ((camp.near(chief.p, camp.strike ? 2.5 : 1.5) && (camp.fast > 1.2 || camp.strike || camp.acts || camp.hero.grounded === false)) && camp.hero.y - chief.p.y < 2.4) return struck()
    if (t <= 0) {
      showStars(false)
      stuck = false
      camp.tell('chef.manque', { every: 1, urgent: true })
      go('souffle', 1)
    }
  }

  // --- act 2: the ground ripples ----------------------------------------------
  const chips = camp.ground.troop(st.mat, shards * waves, (b) => b.box(0, 0.16, 0, 0.62, 0.5, 0.26, 0x9b958a, 0.05, STONE))
  const circles = Array.from({ length: waves }, () => ({ r: 0, live: false, x: 0, y: 0, z: 0 }))
  camp.seen.rings = circles
  let beats = [], jumped = 0, next = 0
  function slam() {
    const o = circles[next++ % waves], p = chief.p
    Object.assign(o, { r: 0.8, live: true, x: p.x, y: p.y, z: p.z, d: road.place(p).d, passed: false })
    camp.fx.spray(p, { count: 22, color: 0xcbb489, speed: 7, up: 5 })
    camp.rings.ring(p, 3, 0xffc27a, 0.35)
    st.bell(69)
  }
  const at = {}
  function ripple(dt) {
    const { hero } = camp, ground = road.at(hero.d, hero.u).y
    circles.forEach((o, n) => {
      if (!o.live) return
      const before = o.r
      o.r += speed * dt
      const l = flat(hero, o)
      if (!o.passed && l >= before - 0.3 && l < o.r + 0.1) {
        o.passed = true
        if (hero.y - ground < 0.45) camp.hurt(1, 'anneau.touche')
        else {
          jumped++
          camp.tell('anneau.saute', { every: 6 })
        }
      }
      const gone = o.r > 18
      for (let i = 0; i < shards; i++) {
        const a = (i / shards) * PI * 2 + n, k = n * shards + i, x = o.x + Math.cos(a) * o.r, z = o.z + Math.sin(a) * o.r
        road.place({ x, z }, o.d, at)
        if (gone || at.off > 0.4 || Math.abs(at.u) > 1.15) {
          chips.hide(k)
          continue
        }
        const y = road.at(at.d, at.u).y
        chips.set(k, { x, y: y - 0.28 + 0.12 * Math.sin(i * 2.4) + (o.r > 15 ? -(o.r - 15) * 0.15 : 0), z, yaw: -a + PI / 2, pitch: -0.3, scale: 0.8 + 0.3 * Math.sin(i * 5) ** 2 })
      }
      if (gone) o.live = false
    })
  }
  function secondAct(dt, time) {
    ripple(dt)
    if (state === 'souffle' || state === 'recule') {
      lift = 0
      chief.face(camp.hero)
      if (t <= 0 && !chief.busy) {
        // Comes down close to the hero, never on top of them.
        const h = camp.hero, d = Math.max(lo, Math.min(hi, h.d)), p = road.at(Math.max(lo, Math.min(hi, d + (chief.p && road.place(chief.p).d > d ? 5.5 : -5.5))), -Math.sign(h.u || 1) * 0.25)
        go('bond', 5)
        chief.leap(p, { height: 4.5, seconds: 0.95, done: () => {
          slam()
          // Three beats at first; then a rhythm that limps.
          beats = hits === 0 ? [1.35, 1.35] : hits === 1 ? [1.6, 0.75, 1.5] : [0.8, 0.8, 1.7]
          if (hits) camp.tell('anneau.rythme', { every: 30 })
          go('bat', beats[0])
        } })
      }
    } else if (state === 'bat') {
      lift = t < 0.6 ? Math.min(1, (0.6 - t) / 0.35) : 0
      if (t <= 0) {
        lift = 0
        slam()
        beats.shift()
        if (beats.length) go('bat', beats[0])
        else {
          stuck = true
          camp.tell('anneau.coince', { every: 1, urgent: true })
          stun(4)
        }
      }
    } else if (state === 'sonne') open(time)
  }

  // --- act 3: the ride ----------------------------------------------------------
  let ride = null
  function prepare() {
    const g = goose(st.root, st.mat, road.at(hi + 1))
    g.rolling(true)
    camp.traps.live = false
    const left = camp.traps.left, list = left.map((o) => ({ id: o.id, d: o.d, u: o.id === 'filet' ? 0 : o.u, trap: o }))
    const extra = [...['takeru', 'rino', 'hatsu'], ...(memo.feats.includes('voisin') ? ['poireaux'] : []), ...furniture(left.map((o) => o.id))]
    for (const id of extra) {
      // As far as possible from the others.
      let best = null
      const first = Math.min(8, hi * 0.4), last = Math.max(hi - 5, hi * 0.8)
      for (let d = first; d < last; d += 0.5) {
        if (Math.abs(d - plan.wall) < 1.5 * plan.scale + 0.5) continue
        const gap = Math.min(hi - 4 - d + 1.5, ...list.map((o) => Math.abs(o.d - d)))
        if (!best || gap > best.gap) best = { gap, d }
      }
      list.push({ id, d: best?.d ?? first, u: 0 })
    }
    list.sort((a, b) => b.d - a.d)
    list.forEach((o, i) => {
      if (!o.trap) o.u = i % 2 ? 0.5 : -0.5
      o.p = road.at(o.d, o.u)
      o.ring = camp.ring(o.p, 1.9, 0xffd27a)
      o.armed = o.gone = false
      if (o.id === 'meuble') o.item = drop(o.d, o.u, 0.4 + i * 0.3)
      if (o.id === 'poireaux') o.node = piece(st.root, st.mat, { ...o.p, yaw: o.p.yaw + 0.5 }, (b) => {
        shapes.cartBody(b)
        for (let j = 0; j < 5; j++) b.place(-0.5 + j * 0.25, 0.95, 0.15 * (j % 2), [0, j, 0], gear.leeks, 0.8)
      })
      if (o.id === 'poireaux') st.veil(o.node, { r: 1.2, h: 1.5, shown: () => !o.gone })
      if (people[o.id]) people[o.id].follow([road.at(o.d, o.u + (o.u > 0 ? 0.25 : -0.25))], 13, () => people[o.id].face(camp.hero))
    })
    ride = { g, d: hi + 1, v: 0, list, taken: [], push: 1, state: 'attend', wait: 4.5, bump: 0, last: null }
    if (memo.salt) ride.taken.push('sel')
    ride.push = momentum(ride.taken)
    camp.seen.ride = ride
    camp.tell('oie.meubles', { urgent: true })
    st.after(4.6, () => camp.tell(memo.feats.includes('voisin') ? 'oie.poireaux' : 'oie.sanspoireaux', { urgent: true }))
  }
  const seat = (z, h) => {
    const p = road.at(ride.d), s = Math.sin(p.yaw), c = Math.cos(p.yaw)
    return { x: p.x + s * z, y: p.y + h + 0.1 * Math.abs(Math.sin(ride.d * 1.3)), z: p.z + c * z }
  }
  function sit() {
    if (ride.state === 'fini') return
    for (const [who, z] of [[chief, -0.3], [boki, 1.1]]) {
      if (who.airborne) continue
      const q = seat(z, 1.55)
      Object.assign(who.p, q)
      who.face(road.at(Math.max(0, ride.d - 9)))
    }
  }
  function thirdAct(dt, time) {
    falling(dt)
    const { hero } = camp, r = ride
    if (r.state === 'attend' && (r.wait -= dt) < 0) {
      r.state = 'roule'
      st.bell(110)
    }
    // A short street leaves less time to get ready: the goose is in less of a hurry.
    const topSpeed = 4.4 * law.rush * Math.max(0.4, Math.min(1, hi / 34))
    // Arming: the action key, or a moment without moving.
    const spot = r.list.find((o) => !o.armed && !o.gone && camp.near(o.p, 1.9))
    for (const o of r.list) if (!o.armed && !o.gone) o.ring.fill(o === spot ? Math.min(1, st.still / 0.9) : 0)
    if (spot && camp.acts) {
      camp.done()
      spot.armed = true
      spot.ring.fill(1)
      spot.ring.tint(0x9be08a, 1.4)
      st.bell(600 + 60 * r.list.filter((o) => o.armed).length)
      camp.tell('oie.arme', { every: 3 })
      people[spot.id]?.gesture('montre')
    }
    if (r.state === 'roule') {
      const want = topSpeed * (0.42 + 0.58 * r.push) * (r.bump > 0 ? 0.35 : 1)
      r.bump = Math.max(0, r.bump - dt)
      r.v += Math.max(-9 * dt, Math.min(2.4 * dt, want - r.v))
      r.d -= r.v * dt
      for (const o of r.list) if (!o.gone && r.d - 2.6 < o.d) meet(o)
      if (r.d - 3 < plan.wall && !r.through) {
        // Straight through the barricade, sideboard included.
        r.through = true
        camp.wall = 0
        camp.crack(0)
        camp.wallUp = false
        camp.barrier.set(0)
        for (let i = -2; i <= 2; i++) camp.fx.spray(road.at(plan.wall, i * 0.4), { count: 24, color: 0x9a6540, speed: 10, up: 9, size: 0.22 })
        st.bell(55)
      }
      if (!r.squeezed && camp.near(road.at(r.d - 2), 1.6) && hero.y - road.at(r.d).y < 2.2) {
        camp.push(-4.5, hero.u > 0 ? 0.9 : -0.9, 0.4)
        camp.hurt(1, null)
        camp.fx.spray(hero, { count: 12, color: 0xf4eee0, up: 6 })
      }
      if (r.d < 6.6) {
        if (r.push > stopsAt) {
          camp.fx.spray(plan.bell, { count: 60, color: camp.belfry.dust, speed: 12, up: 10, size: 0.22 })
          camp.fail(failures.oie)
        } else {
          r.state = 'sous'
          r.wait = 13
          chief.leap({ ...camp.belfry.under }, { height: 2.4, seconds: 0.9, done: () => {
            chief.gesture('salut')
            camp.scene('oie.corde')
          } })
          boki.leap(road.at(7.5, 0.7), { height: 1.6, seconds: 0.7 })
          boki.follow([road.at(8, 0.7)], 3)
        }
      }
    } else if (r.state === 'sous') {
      r.v = Math.max(0, r.v - 5 * dt)
      r.d = Math.max(4.6, r.d - r.v * dt)
      r.wait -= dt
      if (r.wait < 7) camp.tell('oie.corde.presse', { every: 60, now: true })
      chief.face(hero)
      // Not before the captain has said what they came to say.
      if (r.wait < 9.4 && camp.near(ropeAt, 1.7) && (camp.acts || camp.strike || camp.fast > 6)) cut()
      else if (r.wait <= 0) camp.fail(failures.corde)
    }
    const p = road.at(r.d)
    r.g.root.position.set(p.x, p.y + 0.24 + 0.08 * Math.abs(Math.sin(r.d * 1.3)), p.z)
    r.g.root.rotation.set(0, p.yaw, r.bump > 0 ? 0.09 * Math.sin(time * 22) * r.bump : 0.02 * Math.sin(r.d))
    r.g.turn(r.v * dt)
    if (r.state === 'attend' || r.state === 'roule') sit()
  }
  // The goose reaches an obstacle: ready, it brakes; not ready, it flies away.
  function meet(o) {
    const r = ride
    o.gone = true
    o.ring.show(false)
    const p = { ...o.p }
    if (o.armed) {
      r.taken.push(o.id)
      r.push = momentum(r.taken)
      r.bump = 1.1
      st.bell(98)
      camp.rings.ring(p, 6, 0x9be08a, 0.5)
      if (o.trap) camp.traps.fire(o.trap)
      camp.fx.spray({ ...p, y: p.y + 0.8 }, { count: 44, color: { poireaux: 0x5f9a4c, huile: 0xe0b04a, trappe: 0xfff6e2 }[o.id] ?? 0x9a6540, speed: 9, up: 8, size: 0.18 })
      camp.tell(o.id === 'poireaux' ? 'oie.roue' : 'oie.freine', { every: 3.5, urgent: true, now: o.id === 'poireaux' })
      if (memo.salt && !r.salted) {
        r.salted = true
        st.after(2.6, () => camp.tell('oie.sel', { urgent: true }))
      }
    } else {
      r.v += 1.2
      st.bell(156)
      camp.rings.ring(p, 4, 0xff5a3c, 0.4)
      camp.tell('oie.rate', { every: 4, urgent: true })
    }
    if (o.item) smash(o.item)
    if (o.node) o.node.visible = false
    // Whoever stands there jumps aside in time. They always do.
    people[o.id]?.leap(road.at(Math.max(2, o.d - 1), o.u > 0 ? 0.95 : -0.95), { height: 1.8, seconds: 0.5 })
  }
  const ropeAt = (() => {
    const { bell } = plan, c = Math.cos(bell.yaw), s = Math.sin(bell.yaw)
    return { x: bell.x + 2.9 * c + 0.5 * s, y: bell.y, z: bell.z - 2.9 * s + 0.5 * c }
  })()
  const mark = camp.ring(ropeAt, 1.7, 0xff8a5c)
  mark.show(false)
  camp.seen.rope = ropeAt

  function cut() {
    over = true
    ride.state = 'fini'
    mark.show(false)
    if (memo.hurt === hurtAt && !tries) camp.feat('debout')
    chief.stop()
    camp.fx.spray({ ...ropeAt, y: ropeAt.y + 1 }, { count: 14, color: 0xc9b27c, up: 5 })
    st.bell(784)
    const { bell } = plan, face = road.at(6.5)
    const view = (d, h, u = 0) => camp.eye(d, h, u)
    camp.parade = true
    const kaede = people.kaede, near = (i, u) => road.at(3.6 + (i % 2) * 0.7, u)
    // The goose rolled on and stopped by the wall, where it will watch the meal.
    const park = () => {
      const p = road.at(6, 0.97)
      ride.g.root.position.set(p.x, p.y, p.z)
      ride.g.root.rotation.set(0, p.yaw - 0.5, 0)
    }
    // Everybody comes to eat. A besieging army, sitting down, is mostly a queue for soup.
    let tables = null
    const seat = () => crowd.list.forEach((a, i) => {
      const o = tables[Math.floor(i / 10) % 4], far = i % 10 > 4
      a.d = o.d + (far ? 1.05 : -1.05)
      a.u = a.goal = ((i % 5) - 2) * 0.5 * o.u
      a.look = road.at(o.d).yaw + (far ? 0 : Math.PI)
      a.torch = 0
      a.held = 0
      a.act = null
      crowd.set(a, 'assis')
    })
    const gather = () => {
      tables = [0, 1, 2, 3].map((j) => {
        const d = 10.5 + j * 4.3, p = road.at(d), wide = Math.min(1.5, road.width(d).all / 5.2)
        piece(st.root, st.mat, { ...p, yaw: p.yaw }, gear.table).scale.x = wide
        return { d, u: (0.88 * wide * 4.4) / road.width(d).all }
      })
      seat()
      kaede.put(near(0, -0.7))
      people.takeru.put(near(1, -0.45))
      people.rino.put(near(0, 0.75))
      people.hatsu.put(road.at(2.4, 0.42))
      boki.put(near(1, 0.45))
      for (const o of [kaede, people.takeru, people.rino, people.hatsu, boki]) o.face(bell)
    }
    // Where the bronze lies, and places around it: a = 0 is the side of the street.
    const lid = camp.belfry.under, around = (a, r) => {
      const y = bell.yaw + a
      return { x: lid.x - Math.sin(y) * r, z: lid.z - Math.cos(y) * r }
    }
    // Both camps with their fingers under the rim. Nobody has asked who is who.
    const heave = () => {
      const front = [[kaede, -0.95], [people.takeru, -1.5], [people.rino, 0.95], [people.hatsu, 1.5], [boki, 2.05]]
      for (const [o, a] of front) {
        o.put(around(a, 1.72))
        o.face(lid)
        o.gesture('montre')
      }
      ;[-0.68, -1.22, -1.78, -2.1, 0.68, 1.22, 1.78, 2.35, -2.5, 2.7].forEach((a, i) => {
        const o = crowd.list[(i * 7) % crowd.list.length], p = around(a, i < 8 ? 2.3 : 1.8), on = road.place(p)
        o.d = on.d
        o.u = o.goal = on.u
        o.look = Math.atan2(p.x - lid.x, p.z - lid.z)
        o.act = 'haul'
        o.torch = 0
        crowd.set(o, 'libre')
      })
      camp.belfry.raise?.(0.28)
      st.bell(98)
      st.after(1.5, () => {
        camp.belfry.raise?.(0.12)
        st.bell(82)
      })
      st.after(2.2, () => {
        camp.belfry.raise?.(1)
        st.bell(196)
        camp.fx.spray(lid, { count: 46, color: 0xd8c3a0, speed: 5, up: 3, size: 0.13, spread: 1.3 })
        camp.rings.ring(lid, 6, 0xffd27a, 0.9)
      })
      st.after(3, () => {
        chief.show(true)
        chief.put(around(0, 1.45))
        chief.face(around(0, 6))
      })
    }
    // The head of the table goes to whoever was in the dark.
    const supper = () => {
      seat()
      chief.show(true)
      chief.put(road.at(5.4, 0.12))
      people.hatsu.put(road.at(4.7, 0.42))
      kaede.put(road.at(6.4, -0.6))
      people.takeru.put(road.at(7.2, 0.7))
      people.rino.put(road.at(7.4, -0.75))
      boki.put(road.at(6.3, 0.34))
      chief.face(people.hatsu.p)
      people.hatsu.face(chief.p)
      for (const o of [kaede, people.takeru, people.rino, boki]) o.face(chief.p)
      people.hatsu.gesture('donne')
    }
    // Some towns leave the captain in the dark. Those who say it lift the bronze.
    const lifted = words.lines['fin.film'].length > 6
    camp.film('fin.film', [
      { from: view(8, 1.8, 0.4), from2: view(7.2, 1.6, 0.3), to: { ...bell, y: bell.y + 1.6 }, seconds: 2.8, fov: 46, start: () => camp.belfry.fall(() => {
        chief.show(false)
        camp.fx.spray(bell, { count: 60, color: 0xd8c3a0, speed: 10, up: 5, size: 0.16, spread: 1.2 })
        camp.rings.ring(bell, 12, 0xffd27a, 1.1)
        st.bell(camp.belfry.thud)
      }) },
      { from: view(4.6, 1.5, 0.1), from2: view(4, 1.3, 0), to: { ...bell, y: bell.y + 0.9 }, seconds: 2.8, fov: 38, start: park },
      { from: view(3.8, 0.9, -0.3), to: { ...bell, y: bell.y + 0.8 }, seconds: 3.4, fov: 34 },
      { from: view(7.5, 2.1, -0.5), from2: view(6.8, 1.9, -0.2), to: { ...bell, y: bell.y + 1.1 }, seconds: 3.4, fov: 48, start: gather },
      { from: view(5.6, 1.5, -0.2), to: { ...road.at(4, 0.45), y: face.y + 1.3 }, seconds: 4.6, fov: 38, start: () => {
        st.bell(camp.belfry.thud)
        camp.rings.ring(bell, 9, 0xffd27a, 0.9)
      } },
      ...(lifted ? [
        { from: view(7.4, 1.25, 0.12), from2: view(6.2, 1.05, 0.04), to: { ...lid, y: bell.y + 0.95 }, seconds: 6.4, fov: 50, start: heave },
        { from: view(2.6, 1.9, -0.32), from2: view(4.4, 6.4, -0.3), to: { ...road.at(5.2, 0.24), y: face.y + 1.15 }, to2: camp.eye(19, 0.2), seconds: 8, fov: 52, start: supper },
      ] : [{ from: view(3, 2.6), from2: view(9, 9), to: camp.eye(16, 0.6), to2: camp.eye(24, 0.2), seconds: 6.5, fov: 56 }]),
    ], () => (camp.finished = true))
  }

  // A camera in front of somebody who looks down the street, a little to the side.
  function ahead(p, away, up, side = 0) {
    const q = road.at(Math.max(0, road.place(p).d - 6)), l = flat(q, p) || 1, x = (q.x - p.x) / l, z = (q.z - p.z) / l
    return { x: p.x + x * away - z * side * away, y: p.y + up, z: p.z + z * away + x * side * away }
  }
  // The same, never next to the hero: the picture would be sharp on them alone.
  function apart(p, away, up, fov) {
    for (const far of [1, 1.35, 1.7]) for (const side of [0.5, -0.5, 0.9, -0.9]) {
      const from = ahead(p, away * far, up, side)
      if (flat(from, camp.hero) > 3.8) return { from, fov: fov / far }
    }
    return { from: ahead(p, away, up, 0.5), fov }
  }

  // --- from one act to the next --------------------------------------------------
  function nextAct() {
    noLine()
    showStars(false)
    if (act === 0 && memo.hurt === actHurt) camp.feat('esquive')
    actHurt = memo.hurt
    act++
    memo.act = act
    hits = chain = 0
    camp.guard = Math.min(law.guard, camp.guard + 2)
    for (const o of circles) o.live = false
    for (let i = 0; i < shards * waves; i++) chips.hide(i)
    stageAct()
  }
  function stageAct() {
    go('film')
    if (act === 1) {
      for (const o of wardrobes) if (o.whole) smash(o)
      chief.leap(road.at(mid), { height: 3, seconds: 1 })
      const c = road.at(mid), brother = words.lines['anneau.film'][1]?.[0] === 'boki', b = boki.p
      // Face to face with the hero, and the brother with whoever hears the excuses.
      chief.face(road.at(lo))
      boki.face(road.at(lo))
      camp.film('anneau.film', [
        { from: camp.eye(mid - 5.5, 1.5, 0.3), from2: camp.eye(mid - 4.6, 1.4, 0.2), to: { ...c, y: c.y + 1.4 }, seconds: 2.4, fov: 40 },
        brother
          ? { ...apart(b, 3.6, 1.7, 36), to: { ...b, y: b.y + 1.35 }, seconds: 4 }
          : { from: camp.eye(mid - 7, 2, -0.5), to: { ...c, y: c.y + 1.2 }, seconds: 4, fov: 42 },
        { from: camp.eye(mid - 9, 5.5), from2: camp.eye(mid - 8, 4.6, 0.2), to: c, seconds: 4, fov: 50, start: slam },
      ], () => {
        for (const o of circles) o.live = false
        for (let i = 0; i < shards * waves; i++) chips.hide(i)
        go('souffle', 1)
      })
    } else {
      prepare()
      pole.visible = false
      sit()
      const c = road.at(ride.d)
      camp.film('oie.film', [
        { from: camp.eye(ride.d - 9, 1.2, 0.3), from2: camp.eye(ride.d - 7, 1.2, 0.2), to: { ...c, y: c.y + 1.7 }, seconds: 3.4, fov: 44 },
        { from: camp.eye(ride.d - 4.6, 2.4, -0.3), to: { ...c, y: c.y + 2.5 }, seconds: 1.8, fov: 36 },
        { from: camp.eye(ride.d - 5.4, 2.2, 0.4), to: { ...c, y: c.y + 2.2 }, seconds: 2.8, fov: 42 },
        { from: camp.eye(ride.d - 6, 10), from2: camp.eye(plan.wall + 6, 9), to: camp.eye(plan.wall + 8, 0), to2: camp.eye(3, 1), seconds: 4.4, fov: 58 },
      ], () => {
        go('course')
        camp.heroTo(Math.min(hi - 5, ride.list[0].d + 1.5), 0)
      })
    }
  }
  if (tries) {
    if (act < 2) camp.heroTo(lo + 2)
    camp.tell('chef.encore', { now: true })
  }
  if (act === 0) {
    furnish(0.2)
    chief.put(road.at(hi - 2))
    if (tries) go('souffle', 2)
    else {
      const c = road.at(hi - 2)
      camp.film('chef.film', [
        { from: camp.eye(hi - 14, 1.1), from2: camp.eye(hi - 9, 1.2), to: { ...c, y: c.y + 1.5 }, seconds: 4, fov: 46 },
        { from: camp.eye(hi - 5, 1.6, 0.15), to: { ...c, y: c.y + 1.55 }, seconds: 1.6, fov: 30 },
        // From the brother's side of the street: the captain and his pole stay beside him.
        { from: camp.eye(hi - 6.5, 1.9, 0.65), to: { ...road.at(plan.line - 1.6, 0.1), y: c.y + 1.4 }, seconds: 3.8, fov: 40 },
        { from: camp.eye(lo + 1, 7), from2: camp.eye(lo + 3, 6), to: camp.eye(mid, 0), seconds: 3.8, fov: 54, start: () => camp.heroTo(lo + 2) },
      ], () => go('souffle', 1.2))
    }
  } else if (act === 1) {
    chief.put(road.at(mid))
    go('souffle', 2)
  } else {
    prepare()
    pole.visible = false
    camp.heroTo(Math.min(hi - 5, ride.list[0].d + 1.5), 0)
    go('course')
  }

  // Where to stand: with a piece of furniture between the captain and oneself.
  function shelter() {
    let best = null
    for (const o of wardrobes) if (o.whole && !o.fall) {
      const l = flat(o, chief.p) || 1, p = { x: o.x + ((o.x - chief.p.x) / l) * 2.3, z: o.z + ((o.z - chief.p.z) / l) * 2.3 }, s = road.place(p)
      if (l < 3 || s.off > 0.1 || s.d < plan.wall + 2 || s.d > road.length - 2) continue
      const value = camp.gap(p) + (l > 20 ? 20 : 0)
      if (!best || value < best.value) best = { value, p }
    }
    return best && { name: camp.put(hud.shelter), ...best.p }
  }
  return {
    update(dt, time, input) {
      const view = camp.begin(dt, time, input)
      if (camp.finished) return { done: true }
      if (!over) holdPole()
      if (view) {
        falling(dt)
        if (act === 1) ripple(dt)
        if (act === 2 && ride && !over) sit()
        return { ...view, text: '', seen: camp.seen }
      }
      if (camp.over) return camp.over
      if (over) return { text: '' }
      t -= dt
      if (act === 0) firstAct(dt, time)
      else if (act === 1) secondAct(dt, time)
      else thirdAct(dt, time)
      if (st.filming || over) return {}
      if (act < 2 && camp.wall <= 0) camp.fail(failures.mur)
      if (camp.breathless) camp.fail([failures.chef, failures.anneau, failures.oie][act])
      if (camp.over) return camp.over
      const chiefAt = { name: camp.put(hud.strike), x: chief.p.x, z: chief.p.z }
      let target = null, text = '', meter = 1
      if (act < 2) {
        target = state === 'sonne' ? chiefAt : act === 0 ? shelter() : null
        meter = 1 - hits / blows
        text = camp.put(hud.chef(state === 'sonne' ? hud.now : act ? hud.jump : state === 'vise' ? hud.dodge : hud.lure, camp.guard))
      } else if (ride.state === 'sous') {
        mark.show(ride.wait < 9.4)
        target = { name: camp.put(hud.rope), x: ropeAt.x, z: ropeAt.z, stop: true }
        text = camp.put(hud.cut)
        meter = Math.max(0, ride.wait / 13)
      } else {
        const o = ride.list.find((q) => !q.armed && !q.gone && q.d < ride.d - 4.5)
        target = o ? { name: camp.put(hud.arm), x: o.p.x, z: o.p.z, stop: true } : { name: camp.put(hud.bell), x: road.at(4.5, 0.6).x, z: road.at(4.5, 0.6).z }
        meter = ride.push
        text = camp.put(hud.ride(Math.round(ride.push * 100), Math.round(stopsAt * 100), camp.guard))
      }
      return { ...(camp.dazed && { hold: true }), seen: camp.seen, target, meter, text }
    },
    clear: camp.clear,
  }
}
