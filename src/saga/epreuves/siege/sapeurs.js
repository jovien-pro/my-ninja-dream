import { Vector3 } from 'three'
import { WOOD, STONE } from '../../../geo.js'
import { openCamp } from './camp.js'
import { household } from './aides.js'
import { snared } from './soldats.js'
import { piece, gear, kegs, siegeTower, towerHeight } from './machines.js'
import { sappers, size, kickSide, kickSpeed, roll } from './regles.js'

// A truce around a pot, with one guest too few at the table. Then powder
// barrels to send back, and a tower that needs three of them, and a sparrow.
const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const guests = 18
const foot = new Vector3()

export function start(ctx, words) {
  const { hud, failures } = words
  const camp = openCamp(ctx, 'tour', { words, acts: [...snared, 'haul', 'lookout'], roster: [...Array(12).fill('sapeur'), ...Array(6).fill('guetteur')] }), { st, plan, law, road, crowd, tries, memo } = camp
  const people = st.add(household(camp, { seated: true })), { hatsu } = people
  camp.calm = true
  const k = plan.scale, table = [6.5, 9.7, 12.9].map((m) => plan.wall + m * k)

  // Three tables across the street, everybody seated but one.
  const mole = { d: table[1], u: 0.35, state: 'attend', node: piece(st.root, st.mat, road.at(table[1], 0.35), gear.mound), way: 0 }
  mole.node.visible = false
  table.forEach((d, j) => {
    const p = road.at(d), g = piece(st.root, st.mat, { ...p, yaw: p.yaw }, gear.table)
    g.scale.x = Math.min(1, road.width(d).all / 5)
    for (let i = 0; i < 6; i++) {
      const a = crowd.list[j * 6 + i], side = i < 3 ? -1 : 1
      a.d = d + side * 1.05
      a.u = a.goal = ((i % 3) - 1) * 0.4 * Math.min(1, 6.5 / road.width(d).all * 1.4)
      a.look = p.yaw + (side > 0 ? 0 : Math.PI)
      a.torch = 0
      a.held = 0
      crowd.set(a, 'assis')
    }
  })
  const digger = crowd.list[10]
  crowd.set(digger, 'sous')

  const pot = piece(st.root, st.mat, hatsu.p, gear.pot)
  const sides = [
    { id: 'eux', p: road.at(table[0] - 2.4 * k, 0), name: hud.theirSide },
    { id: 'nous', p: road.at(Math.max(2, plan.wall - 4.2 * k), 0), name: hud.ourSide },
  ].map((o) => ({ ...o, ring: camp.ring(o.p, 2.1, o.id === 'eux' ? 0xff8a5c : 0x9be08a) }))
  camp.seen.sides = sides

  // Boki forgot the salt. Nobody has to help. It will matter on the last ride.
  const { boki } = people, saltAt = plan.stands[1]
  piece(st.root, st.mat, saltAt, (b) => {
    b.box(0, 0.35, 0, 0.8, 0.7, 0.6, 0x9a6b3c, 0.03, WOOD)
    b.lathe(0, 0.7, 0, [[0, 0.17], [0.22, 0.2], [0.27, 0.12], [0.33, 0.13]], 0xf2efe6, STONE, 12)
  })
  const crystal = piece(st.root, st.mat, saltAt, (b) => b.lathe(0, 0, 0, [[0, 0.17], [0.22, 0.2], [0.27, 0.12], [0.33, 0.13]], 0xf2efe6, STONE, 12))
  crystal.visible = false
  let errand = null
  memo.salt = false
  boki.put(road.at(table[0] - 1.9 * k, 0.55))
  boki.face(road.at(table[0], 0.3))

  let part = 'film', t = 0, wait = 0, over = false, kept = 0, near = false, resupply = 0
  const script = sappers.map((e) => ({ ...e }))
  const barrels = Array.from({ length: 10 }, (_, i) => ({ i, on: null })), show = kegs(camp.ground, st.mat, barrels.length)
  camp.seen.kegs = barrels
  const towers = []
  let built = 0
  camp.seen.towers = towers

  function choose(id) {
    memo.pot = id
    part = 'soupe'
    for (const o of sides) o.ring.show(false)
    const at = id === 'milieu' ? road.at(plan.wall + 1.6) : sides.find((o) => o.id === id).p
    hatsu.stop()
    pot.position.set(at.x, at.y, at.z)
    near = true
    st.bell(523)
    camp.rings.ring(at, 4, 0xffc27a, 0.8)
    camp.fx.spray({ ...at, y: at.y + 0.6 }, { count: 24, color: 0xf6ead2, up: 3, speed: 2, size: 0.12, life: 1.3, fall: 2 })
    if (id === 'eux') {
      // Four of them will not get up again: too much soup.
      crowd.list.filter((a) => a.kind === 'sapeur' && a !== digger).slice(0, 4).forEach((a) => (a.full = true))
    } else if (id === 'nous') {
      camp.wall += 3
      camp.guard += 1
    }
    if (id !== 'milieu') camp.feat('treve')
    camp.scene('treve.' + id)
    errand = 'veut'
  }
  function salting() {
    if (!errand || errand === 'fait') return
    if (errand === 'veut' && !tries) {
      errand = 'cherche'
      st.after(5.5, () => camp.tell('treve.sel', { urgent: true }))
    } else if (errand === 'veut') errand = 'fait'
    if (errand === 'cherche' && camp.near(saltAt, 1.8)) {
      errand = 'porte'
      crystal.visible = true
      st.bell(659)
      camp.tell('treve.sel.pris', { urgent: true })
    } else if (errand === 'porte') {
      crystal.position.set(camp.hero.x, camp.hero.y + 1.95, camp.hero.z)
      if (camp.near(boki.p, 1.9)) {
        errand = 'fait'
        memo.salt = true
        crystal.visible = false
        boki.gesture('salut')
        st.bell(880)
        camp.fx.spray({ ...boki.p, y: boki.p.y + 1.4 }, { count: 16, color: 0xffffff, up: 2, speed: 2 })
        camp.tell('treve.sel.donne', { urgent: true })
      }
    }
  }
  function truce(dt) {
    wait += dt
    salting()
    if (part === 'choix') {
      // Hatsu follows with the pot, at arm's length.
      const l = flat(hatsu.p, camp.hero)
      if (l > 2.4) hatsu.follow([{ x: camp.hero.x + ((hatsu.p.x - camp.hero.x) / l) * 1.7, z: camp.hero.z + ((hatsu.p.z - camp.hero.z) / l) * 1.7 }], Math.min(11, Math.max(4, l * 2)))
      else hatsu.face(camp.hero)
      // Whoever already stands in a ring has not chosen anything yet.
      for (const o of sides) if (!camp.near(o.p, 2.2)) o.open = true
      const side = sides.find((o) => (o.open || (wait > 2.5 && camp.acts)) && camp.near(o.p, 2))
      if (side) choose(side.id)
      else if (wait > 26) choose('milieu')
      else if (wait > 14) camp.tell('treve.presse', { every: 60 })
      if (camp.strike && crowd.list.some((a) => a.state === 'assis' && camp.near(a.pose, 2.2))) camp.tell('treve.rompue', { every: 6, urgent: true })
    } else if (part === 'soupe' && !camp.talking) {
      if (tries) return powder()
      part = 'compte'
      camp.scene('treve.compte', { n: guests, reste: guests - 1 })
      people.kaede.gesture('montre')
    } else if (part === 'compte' && !camp.talking) {
      part = 'taupe'
      mole.state = 'creuse'
      mole.node.visible = true
      camp.tell('treve.taupe', { now: true })
    } else if (part === 'taupe') dig(dt)
  }
  // The missing guest is under the street, on the way to the bell.
  function dig(dt) {
    if (mole.state === 'creuse') {
      mole.d -= 2.5 * law.pace * dt
      mole.way += dt
      mole.u = 0.35 * Math.sin(mole.way * 1.3) * Math.min(1, mole.d / 8)
      const p = road.at(mole.d, mole.u)
      mole.node.position.set(p.x, p.y + 0.06 * Math.sin(mole.way * 17), p.z)
      mole.node.rotation.y = mole.way * 2
      camp.seen.mole = p
      if ((mole.puff = (mole.puff ?? 0) - dt) < 0) {
        mole.puff = 0.22
        camp.fx.spray(p, { count: 5, color: 0x8a7058, up: 3, speed: 2 })
      }
      const caught = camp.near(p, 1.3) && (camp.fast > 1 || camp.pressed || camp.strike || camp.hero.grounded === false)
      if (caught || mole.d < 1.8) {
        mole.state = 'sorti'
        mole.wait = 3.4
        digger.d = mole.d
        digger.u = mole.u
        crowd.set(digger, 'libre')
        digger.lift = 1
        camp.fx.spray(p, { count: 40, color: 0x8a7058, up: 9, speed: 6, size: 0.14 })
        camp.rings.ring(p, 3, 0xd8c3a0, 0.5)
        if (caught) {
          camp.feat('taupe')
          crowd.knock(digger, null, { force: 6 })
          camp.gaveUp(digger, 'taupe')
          camp.tell('treve.taupe.prise', { now: true })
          st.bell(587)
        } else {
          camp.tell('treve.taupe.passe', { now: true })
          st.after(1.2, () => {
            camp.ringBell(1)
            crowd.flee(digger)
            camp.gaveUp(digger, 'cloche')
          })
        }
      }
    } else if ((mole.wait -= dt) < 0) powder()
  }
  function powder() {
    part = 'fin'
    mole.node.visible = false
    crystal.visible = false
    errand = 'fait'
    boki.follow([road.at(plan.line - 1.6, 0.45)], 7)
    camp.scene('poudre.debut')
    st.after(3, () => {
      part = 'poudre'
      camp.calm = false
      t = 0
      st.bell(110)
      for (const a of crowd.list) if (a.state === 'assis' || a.state === 'sous') {
        if (a.full) {
          camp.gaveUp(a, 'soupe')
          continue
        }
        a.look = null
        crowd.set(a, 'rang')
      }
    })
    if (tries) camp.tell('poudre.encore', { urgent: true })
  }

  // --- powder ---------------------------------------------------------------
  function carry(a) {
    const o = barrels.find((b) => !b.on)
    if (o) Object.assign(o, { on: 'porte', by: a, v: 0, fuse: law.fuse, d: a.d, u: a.u, kicked: false, rest: 0 })
    a.keg = o ?? null
  }
  function setDown(a, fuse = law.fuse) {
    const o = a.keg
    a.keg = null
    if (!o || o.on !== 'porte') return
    Object.assign(o, { on: 'sol', by: null, d: Math.max(1, a.d - 0.7), u: a.u, fuse, v: 0 })
  }
  const arrive = (a) => {
    setDown(a)
    camp.tell('poudre.pose', { every: 4, urgent: true })
    crowd.set(a, 'rang')
  }
  function supply(n) {
    const list = crowd.send('sapeur', n, { stop: plan.wall + 2.3, spread: 0.6, gap: 1.6, arrive })
    list.forEach(carry)
    return list.length
  }
  function boom(o) {
    const p = road.at(o.d, o.u)
    o.on = null
    show.hide(o.i)
    camp.fx.spray({ ...p, y: p.y + 0.5 }, { count: 46, color: 0xffb45a, power: 2.2, speed: 11, up: 9, size: 0.16 })
    camp.fx.spray({ ...p, y: p.y + 0.4 }, { count: 30, color: 0x3b3835, speed: 6, up: 7, size: 0.26, life: 1.3, fall: 5 })
    camp.rings.ring(p, 6, 0xffd08a, 0.5)
    st.bell(58)
    let black = 0
    for (const a of crowd.list) {
      if ((a.state !== 'va' && a.state !== 'libre') || a.wait > 0 || a.perch || flat(a.pose, p) > 4.3) continue
      if (a.keg) setDown(a, 0.7)
      if (crowd.knock(a, { x: a.pose.x - p.x, z: a.pose.z - p.z }, { force: 9 })) {
        black++
        camp.gaveUp(a, 'poudre')
      }
    }
    if (black) camp.tell('poudre.suie', { every: 6 })
    if (camp.near(p, 3) && camp.hero.y - p.y < 3) {
      camp.push(camp.hero.d < o.d ? -3 : 3)
      camp.hurt(1, null)
    }
    for (const w of towers) if (w.state === 'roule' && Math.abs(w.d - o.d) < 3.4) wound(w)
    if (camp.wallUp && Math.abs(o.d - plan.wall) < 3.2) {
      camp.crack(2.5)
      camp.tell('poudre.mur', { every: 3, urgent: true, reste: Math.max(1, Math.ceil(camp.wall)) })
    }
    if (o.kicked && o.d > plan.wall + 7 * k && ++kept === 4) camp.feat('retour')
  }
  function powderFlies(dt, time) {
    const { hero } = camp
    for (const o of barrels) {
      if (!o.on) continue
      if (o.on === 'porte') {
        const a = o.by
        if (a.state !== 'va') {
          // Slipped, caught, or hit by a tile: the keg stays there, lit.
          if (a.keg === o) setDown(a, law.fuse * 0.84)
          if (o.on === 'porte') o.on = null
          camp.tell('poudre.sapeur', { every: 8, urgent: true })
          continue
        }
        o.d = a.d
        o.u = a.u
        const s = a.pose
        show.set(o.i, { x: s.x - Math.sin(s.yaw) * 0.6, y: s.y + 0.82, z: s.z - Math.cos(s.yaw) * 0.6, yaw: s.yaw }, true, time)
        if (a.wait > 0) show.hide(o.i)
        continue
      }
      o.fuse -= dt
      o.rest = Math.max(0, o.rest - dt)
      o.held = o.v === 0 && !law.current
      roll(o, dt, law)
      if (law.current && camp.wallUp && o.v <= 0 && o.d < plan.wall + 1.4 && o.d > plan.wall) o.d = plan.wall + 1.4
      if (o.v < 0 && camp.wallUp && o.d < plan.wall + 0.9 && o.d > plan.wall - 0.5) {
        o.d = plan.wall + 0.9
        o.v = 0
      }
      o.d = Math.max(0.8, Math.min(road.length - 0.5, o.d))
      const p = road.at(o.d, o.u)
      o.x = p.x
      o.y = p.y
      o.z = p.z
      const rolls = Math.abs(o.v) > 0.6
      show.set(o.i, { x: p.x, y: p.y + (rolls ? 0.36 : 0.42), z: p.z, yaw: p.yaw + (rolls ? Math.PI / 2 : 0), roll: rolls ? Math.PI / 2 : 0, pitch: rolls ? -o.d * 2.8 : 0 }, true, time)
      if (o.rest <= 0 && flat(p, hero) < 1.35 && hero.y - p.y < 1.4 && (camp.fast > 1.2 || camp.strike || camp.acts)) {
        const side = kickSide(hero.d, o.d)
        o.v = kickSpeed * side
        o.rest = 0.5
        o.kicked = side > 0
        o.fuse = Math.max(o.fuse, 1.2)
        st.bell(side > 0 ? 494 : 165)
        camp.rings.ring(p, 1.5, side > 0 ? 0x9be08a : 0xff5a3c, 0.3)
        camp.tell(side > 0 ? 'poudre.renvoi' : 'poudre.sens', { every: 5, urgent: true })
      }
      // A rolling barrel is a barrel: people fall over it.
      if (o.v > 3) for (const a of crowd.list) if (a.state === 'va' && !(a.wait > 0) && !a.perch && Math.abs(a.d - o.d) < 1 && flat(a.pose, p) < 1.3) {
        if (a.keg) setDown(a, 2)
        if (crowd.knock(a, null, { force: 6 })) camp.gaveUp(a, 'tonneau')
      }
      if (o.v > 1 && towers.some((w) => w.state === 'roule' && o.d > w.d - 2.6 && o.d < w.d + 1)) o.fuse = 0
      if (o.fuse <= 0) boom(o)
    }
    const a = camp.touch((o) => o.kind === 'sapeur' && o.state === 'va')
    if (a) {
      if (a.keg) setDown(a, law.fuse * 0.84)
      if (crowd.knock(a, { x: a.pose.x - hero.x, z: a.pose.z - hero.z }, { force: 7 })) {
        camp.gaveUp(a, 'heros')
        camp.fx.spray({ ...a.pose, y: a.pose.y + 0.9 }, { count: 12, color: 0xffe2a8 })
        st.bell(415)
        camp.tell('poudre.sapeur', { every: 8, urgent: true })
      }
    }
  }

  // --- the tower ------------------------------------------------------------
  function raise() {
    built++
    const d = Math.min(road.length - 2.2, plan.line + 2.5), p = road.at(d)
    const w = { m: siegeTower(st.root, st.mat, p), d, from: d, state: 'roule', left: law.towerHits, hits: 0, stop: 2, volley: 7, sway: 0, crew: [], age: 0 }
    w.speed = ((d - plan.wall - 3.2) / (built > 1 ? 58 : 92)) * law.pace
    const lookouts = crowd.list.filter((a) => a.kind === 'guetteur' && a.state !== 'parti' && !a.perch).slice(0, built > 1 || law.towers > 1 ? 3 : 6)
    lookouts.forEach((a, i) => {
      crowd.set(a, 'libre')
      a.out = false
      a.seat = { x: ((i % 3) - 1) * 0.65, z: i < 3 ? -0.55 : 0.4 }
      a.torch = i % 3 ? 0 : 2
      a.perch = { x: 0, y: 0, z: 0 }
      w.crew.push(a)
    })
    towers.push(w)
    aboard(w)
    return w
  }
  function aboard(w) {
    const p = road.at(w.d), { lean } = w.m, s = Math.sin(p.yaw), c = Math.cos(p.yaw)
    for (const a of w.crew) {
      if (!a.perch) continue
      // The top turns around the back of the base and sways, like the tower itself.
      const { x, y, z } = foot.set(a.seat.x, towerHeight, a.seat.z - 1.5).applyEuler(lean.rotation).add(lean.position)
      a.perch.x = p.x + x * c + z * s
      a.perch.z = p.z - x * s + z * c
      a.perch.y = p.y + Math.max(0, y)
      a.look = p.yaw
      // They look out over the roofs, until the floor starts to move.
      a.act = w.sway > 0.25 || w.state !== 'roule' ? 'surrender' : a.torch ? null : 'lookout'
      a.d = Math.min(road.length - 0.3, w.d + z)
      a.u = a.seat.x / 3
    }
  }
  function wound(w) {
    if (w.stun > 0) return
    w.stun = 1
    w.hits++
    w.left--
    w.stop = 4.5
    w.sway = 1
    w.m.loseWheel(w.hits - 1)
    camp.rings.ring(road.at(w.d), 8, 0xffb45a, 0.8)
    camp.fx.spray({ ...road.at(w.d), y: road.at(w.d).y + 2 }, { count: 40, color: 0x8a5a31, speed: 9, up: 7, size: 0.18, spread: 1.6 })
    if (w.left > 0) camp.tell('tour.touche', { every: 1, urgent: true, reste: w.left })
    else topple(w)
  }
  function topple(w) {
    w.state = 'penche'
    const last = built >= law.towers
    if (!last) {
      st.after(1.1, () => (w.state = 'tombe'))
      return
    }
    const p = road.at(w.d), top = { ...p, y: p.y + towerHeight }
    const bird = piece(st.root, st.mat, { ...top, y: top.y + 3 }, gear.sparrow)
    camp.parade = true
    camp.film('tour.chute', [
      { from: camp.eye(w.d - 12, 2.2, 0.4), from2: camp.eye(w.d - 10.5, 2.6, 0.2), to: { ...p, y: p.y + 5 }, seconds: 2.4, fov: 52 },
      { from: { ...camp.eye(w.d - 6, towerHeight + 1.6, 0.2) }, to: { ...top, y: top.y + 1.2 }, seconds: 2.6, fov: 46 },
      { from: { ...camp.eye(w.d - 3.4, towerHeight + 1.9, 0.3) }, to: { ...top, y: top.y + 1.1 }, seconds: 2.6, fov: 42, start: () => (w.bird = { node: bird, t: 0, top: { ...road.at(w.d - 1.02, -0.05), y: top.y + 0.63 } }) },
      // It falls away from the bell, so it is seen from where it falls: the top comes
      // down on the lens. A street too short for that keeps the view from the wall.
      road.length > w.d + 13.4
        ? { from: camp.eye(w.d + 13, 2.5, 0.22), from2: camp.eye(w.d + 13.2, 2.1, 0.16), to: { ...p, y: p.y + 5.6 }, to2: { ...road.at(w.d + 5), y: p.y + 1.1 }, seconds: 4.2, fov: 62, start: () => (w.state = 'tombe') }
        : { from: camp.eye(w.d - 14, 3.2, -0.3), from2: camp.eye(w.d - 15, 4.5, 0.1), to: { ...p, y: p.y + 4 }, to2: { ...road.at(Math.min(road.length, w.d + 7)), y: p.y + 0.5 }, seconds: 3.8, fov: 58, start: () => (w.state = 'tombe') },
    ], () => {
      camp.parade = false
      if (w.state !== 'chute') w.state = 'tombe'
    })
  }
  function siege(dt, real, time) {
    for (const w of towers) {
      const p = road.at(w.d), { root, lean, bridge } = w.m
      w.stun = Math.max(0, (w.stun ?? 0) - dt)
      if (w.bird) {
        w.bird.t = Math.min(1, w.bird.t + real / 1.5)
        const q = w.bird.top, e = 1 - w.bird.t
        w.bird.node.position.set(q.x + 3 * e, q.y + 4 * e * e + (w.state === 'chute' ? w.fall * 5 : 0), q.z + 2 * e)
        w.bird.node.rotation.set(0, p.yaw + e * 4, e ? 0.5 * Math.sin(time * 40) : 0)
        if (w.state === 'chute') w.bird.node.position.y += 3 * w.fall
      }
      if (w.state === 'roule') {
        w.age += dt
        w.sway = Math.max(0, w.sway - dt * 0.5)
        if (w.stop > 0) w.stop -= dt
        else {
          w.d -= w.speed * dt
          w.m.roll(w.speed * dt)
        }
        root.position.set(p.x, p.y + 0.02 * Math.sin(time * 7), p.z)
        root.rotation.y = p.yaw
        lean.rotation.x = 0.045 * w.hits + 0.03 * w.sway * Math.sin(time * 9)
        lean.rotation.z = 0.03 * w.hits * Math.sin(time * 1.3) + 0.012 * Math.sin(time * 2)
        const close = w.d - plan.wall - 3.2
        bridge.rotation.x = close < 5 ? -1.3 * (1 - close / 5) : 0
        if (close < 11) camp.tell('tour.pres', { every: 12, urgent: true })
        if ((w.volley -= dt) < 0) {
          w.volley = 13
          camp.sky.volley(4)
          camp.tell('tour.volee', { every: 25, urgent: true })
        }
        aboard(w)
        if (close <= 0) camp.fail(failures.tour)
      } else if (w.state === 'penche') {
        lean.rotation.x = 0.045 * w.hits + 0.05 * Math.sin(time * 2.4)
        aboard(w)
      } else if (w.state === 'tombe') {
        w.state = 'chute'
        w.fall = 0
        w.speedDown = 0.25
        st.bell(73)
      } else if (w.state === 'chute' && w.fall < 1) {
        w.speedDown += real * 1.5 * (0.4 + w.fall)
        w.fall = Math.min(1, w.fall + w.speedDown * real)
        lean.rotation.x = 0.13 + 1.42 * w.fall
        aboard(w)
        if (w.fall >= 1) {
          for (let i = 0; i < 4; i++) camp.fx.spray(road.at(Math.min(road.length, w.d + 1.5 + i * 2.2)), { count: 40, color: i % 2 ? 0x8a5a31 : 0xcbb489, speed: 9, up: 9, size: 0.2, spread: 1.6, life: 1.3 })
          camp.rings.ring(road.at(Math.min(road.length, w.d + 5)), 10, 0xffe2a8, 1)
          st.bell(41)
          for (const a of w.crew) {
            a.perch = null
            a.look = a.act = null
            a.torch = 0
            crowd.knock(a, { x: st.luck.range(-1, 1), z: st.luck.range(-1, 1) }, { force: 5, rank: built < law.towers })
            if (built >= law.towers) camp.gaveUp(a, 'tour')
          }
          if (built < law.towers) st.after(3, () => {
            raise()
            camp.tell('tour.deux', { now: true })
          })
          else st.after(0.6, end)
        }
      }
    }
  }
  function end() {
    if (over) return
    over = true
    for (const o of barrels) if (o.on) {
      o.on = null
      show.hide(o.i)
    }
    for (const a of crowd.list) if (a.state !== 'parti' && a.state !== 'tombe' && a.state !== 'fuit' && !a.full) crowd.flee(a)
    camp.scene('tour.fin')
    st.after(5, () => (camp.finished = true))
  }
  function assault(dt) {
    t += dt
    while (script.length && script[0].at <= t) {
      const e = script.shift()
      if (e.n) supply(size(law, e.n))
      if (e.tower) {
        const w = raise(), p = road.at(w.d)
        camp.values.reste = law.towerHits
        if (tries) camp.tell('tour.touche', { every: 1 })
        else {
          camp.parade = true
          camp.film('tour.film', [
            { from: camp.eye(w.d - 17, 1.4, 0.3), from2: camp.eye(w.d - 12, 1.2, 0.1), to: { ...p, y: p.y + 6.5 }, seconds: 3, fov: 54 },
            { from: camp.eye(w.d - 8, 1.3, -0.4), to: { ...p, y: p.y + 7 }, seconds: 2.2, fov: 50 },
            { from: camp.eye(w.d - 6, 1.1, 0.1), to: { ...p, y: p.y + 0.8 }, seconds: 2.8, fov: 46 },
            { from: { ...camp.eye(w.d - 4, towerHeight + 2.4, 0) }, to: camp.eye(plan.wall, 0), seconds: 3, fov: 54 },
          ], () => (camp.parade = false), { reste: law.towerHits })
        }
      }
    }
    // While a tower stands, powder keeps coming: from the ranks, else from the tower.
    if (!script.length && towers.some((w) => w.state === 'roule') && !barrels.some((o) => o.on) && (resupply -= dt) < 0) {
      resupply = 5
      if (!supply(2)) {
        const w = towers.find((o) => o.state === 'roule'), o = barrels.find((b) => !b.on)
        Object.assign(o, { on: 'sol', by: null, d: w.d - 4, u: st.luck.range(-0.4, 0.4), v: -9, fuse: law.fuse + 2, kicked: false, rest: 0 })
      }
    }
  }

  const begin = () => {
    part = 'choix'
    wait = 0
    camp.tell(tries ? 'treve.encore' : 'treve.choix', { now: true })
  }
  if (tries) {
    camp.heroTo(plan.start.d)
    begin()
  } else {
    camp.parade = true
    const mid = road.at(table[1])
    camp.film('treve.film', [
      { from: camp.eye(table[0] - 5, 2.6, 0.5), from2: camp.eye(table[0] - 3, 2, 0.2), to: { ...mid, y: mid.y + 0.6 }, seconds: 3.6, fov: 50 },
      { from: camp.eye(8, 1.9, -0.2), to: { ...hatsu.p, y: hatsu.p.y + 1.3 }, seconds: 3, fov: 38 },
      { from: camp.eye(plan.wall - 3, 7), from2: camp.eye(plan.wall + 1, 6), to: { ...mid, y: mid.y }, seconds: 3.6, fov: 54 },
    ], () => {
      camp.parade = false
      begin()
    })
  }

  return {
    update(dt, time, input) {
      const view = camp.begin(dt, time, input)
      if (camp.finished) return { done: true }
      if (!near) {
        const p = hatsu.p
        pot.position.set(p.x - 0.5 * Math.sin(hatsu.yaw), p.y + 0.72, p.z - 0.5 * Math.cos(hatsu.yaw))
      }
      siege(camp.dt, dt, time)
      if (view) return { ...view, text: '', seen: camp.seen }
      if (camp.over) return camp.over
      if (part === 'choix' || part === 'soupe' || part === 'compte' || part === 'taupe') {
        truce(dt)
        const goal = part === 'choix' ? (camp.hero.d > plan.wall ? sides[0] : sides[1]) : null
        const digs = part === 'taupe' && mole.state === 'creuse', salty = errand === 'cherche' ? { name: camp.put(hud.salt), x: saltAt.x, z: saltAt.z } : errand === 'porte' ? { name: camp.put(hud.saltTo), x: boki.p.x, z: boki.p.z } : null
        return {
          seen: camp.seen,
          target: goal ? { name: camp.put(goal.name), x: goal.p.x, z: goal.p.z } : digs ? { name: camp.put(hud.mole), x: camp.seen.mole?.x ?? plan.gate.x, z: camp.seen.mole?.z ?? plan.gate.z } : salty,
          meter: Math.max(0, camp.wall / law.wall > 1 ? 1 : camp.wall / law.wall),
          text: camp.put(goal ? hud.potChoice : digs ? hud.moleTruce : salty ? hud.saltTruce : hud.truce),
        }
      }
      if (part === 'poudre' && !over) {
        assault(dt)
        powderFlies(dt, time)
      }
      if (!over) {
        if (camp.wall <= 0) camp.fail(failures.poudre)
        else if (camp.breathless) camp.fail(failures.poudreSouffle)
        else if (camp.bell <= 0) camp.fail(failures.cours)
      }
      if (camp.over) return camp.over
      // The compass: go to the bell's side of a barrel, then into it.
      let best = null
      for (const o of barrels) if (o.on === 'sol' && Math.abs(o.v) < 4 && (!best || o.fuse < best.fuse)) best = o
      let target = null
      if (best) {
        const behind = camp.hero.d < best.d - 0.7, q = behind ? road.at(best.d, best.u) : road.at(Math.max(1, best.d - 2.4), Math.max(-0.9, best.u - 0.5))
        target = { name: camp.put(behind ? hud.kick : hud.goRound), x: q.x, z: q.z }
      } else {
        const a = crowd.list.filter((o) => o.state === 'va' && !(o.wait > 0) && !o.perch).sort((x, y) => x.d - y.d)[0]
        if (a) target = { name: camp.put(hud.sapper), x: a.pose.x, z: a.pose.z }
      }
      const w = towers.find((o) => o.state === 'roule')
      return {
        ...(camp.dazed && { hold: true }), seen: camp.seen, target: target ?? { name: camp.put(hud.barricade), x: road.at(plan.wall - 2).x, z: road.at(plan.wall - 2).z },
        meter: w ? Math.max(0, (w.d - plan.wall - 3.2) / (w.from - plan.wall - 3.2)) : 1,
        text: camp.put(over ? hud.tourOver : hud.tour(w?.left ?? 0, Math.max(0, Math.ceil(camp.wall)), camp.guard)),
      }
    },
    clear: camp.clear,
  }
}
