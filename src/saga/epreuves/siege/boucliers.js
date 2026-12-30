import { openCamp } from './camp.js'
import { household } from './aides.js'
import { goose } from './machines.js'
import { door, snared } from './soldats.js'
import { shields, size, fromBehind } from './regles.js'

// The second wave: house doors for shields. From the front one only knocks.
// Then a ram that is a goose, a sky full of arrows with those same doors for a
// shelter, and the goose sent back into the ranks like a bowling ball.
const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const turn = (a) => Math.atan2(Math.sin(a), Math.cos(a))
const carriers = 8

export function start(ctx, words) {
  const { hud, failures } = words
  const camp = openCamp(ctx, 'porte', {
    words,
    acts: [...snared, 'haul'],
    roster: (law) => {
      const n = shields.reduce((sum, e) => sum + (e.n ? size(law, e.n) : 0), 0)
      return [...Array(n).fill('bouclier'), ...Array(carriers).fill('porteur'), ...Array(18).fill('sapeur')]
    },
  }), { st, plan, law, road, crowd, tries } = camp
  st.add(household(camp))
  const script = shields.map((e) => ({ ...e })), pushAt = plan.wall + 1.35
  const doors = camp.ground.troop(st.mat, 16, (b) => b.place(0, 0, 0, [0, 0, 0], door))
  let t = 0, begun = false, over = false, knocks = 0, laid = 0, covered = 0, calm = 0, storms = 0, wrench = 0, lull = 0

  for (const a of crowd.list) if (a.kind === 'bouclier') a.door = true
  // A fallen door leans on its handle: room enough for one person.
  camp.doorDown = (o) => {
    const s = road.place(o), p = road.at(s.d, s.u)
    o.y = p.y
    doors.set((o.i = laid++ % 16), { x: o.x, y: p.y + 0.66, z: o.z, yaw: o.yaw, pitch: -0.86 })
    camp.fx.spray(o, { count: 10, color: 0xb58653 })
  }

  // The goose.
  const bird = { g: goose(st.root, st.mat, road.at(plan.line + 3)), d: plan.line + 3, state: 'attend', crew: [], swing: 0, v: 0, hits: 0, bowled: 0, spin: 0, spun: 0, dizzy: 0 }
  bird.g.root.visible = false
  camp.seen.goose = bird
  function launch() {
    bird.state = 'marche'
    bird.g.root.visible = true
    bird.crew = crowd.send('porteur', carriers, { gap: 0 })
    bird.crew.forEach((a, i) => {
      crowd.set(a, 'libre')
      a.seat = { s: i % 2 ? 1 : -1, z: -1.4 + Math.floor(i / 2) * 1.35 }
      a.heavy = true
      a.lift = 0.12
    })
  }
  const seatOf = (a, base) => ({ x: base.x + Math.cos(base.yaw) * a.seat.s * 0.95 + Math.sin(base.yaw) * a.seat.z, z: base.z - Math.sin(base.yaw) * a.seat.s * 0.95 + Math.cos(base.yaw) * a.seat.z })
  function ram(dt, time) {
    const { hero } = camp, { root } = bird.g
    let nudge = 0
    if (bird.state === 'marche' || bird.state === 'cogne' || bird.state === 'tourne') {
      const crew = bird.crew.filter((a) => a.state === 'libre')
      const stop = plan.wall + 4.6
      // Two of them fell: the others turn the whole goose round, once, to clear
      // the place. It winds up first. One jump is enough.
      if (bird.state !== 'tourne' && crew.length <= 6 - bird.spun * 2 && bird.spun < 2) {
        bird.spun++
        bird.before = bird.state
        bird.state = 'tourne'
        bird.spin = -1.1
        camp.tell('belier.tourne', { every: 1, now: true })
        st.bell(156)
      }
      if (bird.state === 'tourne') {
        bird.spin += dt
        const p = road.at(bird.d), a = bird.angle
        bird.angle = bird.spin < 0 ? 0.45 * (1 + bird.spin / 1.1) : 0.45 - Math.PI * 2.14 * Math.min(1, bird.spin / 1.7)
        const l = flat(p, hero), to = Math.atan2(p.x - hero.x, p.z - hero.z) - p.yaw
        for (const end of [0, Math.PI]) {
          // The bar went over the hero between two frames.
          const off = turn(to - end - (a ?? 0)), now = turn(to - end - bird.angle)
          if (bird.spin > 0 && l > 0.9 && l < 4.4 && Math.abs(now) < 1 && off <= 0.02 && now >= -0.02 && hero.y - p.y < 1.3) {
            // Swept out of its reach: one turn of the goose, one bruise.
            camp.push(hero.d < bird.d ? -4.5 : 4.5)
            camp.hurt(1, null, { rest: 2.4 })
          }
        }
        if (bird.spin > 0 && Math.floor(bird.spin * 6) !== Math.floor((bird.spin - dt) * 6)) camp.fx.spray(p, { count: 14, color: 0xcbb489, speed: 9, up: 2, spread: 3 })
        if (bird.spin >= 1.9) {
          bird.state = bird.before
          bird.angle = 0
          bird.dizzy = 2.5
        }
      } else if (bird.state === 'marche') {
        // Fewer hands, slower goose.
        bird.dizzy = Math.max(0, bird.dizzy - dt)
        bird.d -= (bird.dizzy ? 0.3 : 1) * 2.5 * law.pace * (0.35 + (0.65 * crew.length) / carriers) * dt
        for (const a of crew) a.stride += 2.2 * dt
        if (bird.d <= stop) {
          bird.d = stop
          bird.state = 'cogne'
          bird.swing = 0
        }
      } else {
        const beat = 5.2
        bird.swing += dt * (0.5 + (0.5 * crew.length) / carriers)
        const k = (bird.swing % beat) / beat
        // A long step back, then the beak.
        nudge = k < 0.75 ? 1.8 * Math.sin((k / 0.75) * Math.PI * 0.5) : 1.8 - 2.6 * Math.sin(((k - 0.75) / 0.25) * Math.PI)
        if (bird.swing >= beat * 0.875 + bird.hits * beat) {
          bird.hits++
          camp.crack(2)
          camp.tell('belier.coup', { every: 3, urgent: true, reste: Math.max(1, Math.ceil(camp.wall)) })
        }
      }
      const p = road.at(bird.d + nudge)
      root.position.set(p.x, p.y + 0.12 + 0.05 * Math.abs(Math.sin(time * 5)), p.z)
      p.yaw += bird.angle ?? 0
      root.rotation.y = p.yaw
      for (const a of crew) {
        const q = road.place(seatOf(a, p), bird.d)
        a.d = q.d
        a.u = q.u
        a.look = p.yaw
      }
      if (crew.length <= 3) {
        bird.state = 'sol'
        for (const a of crew) {
          crowd.flee(a)
          camp.gaveUp(a, 'oie')
        }
        st.bell(82)
        camp.rings.ring(p, 5, 0xffe2a8, 0.6)
        camp.fx.spray(p, { count: 30, color: 0xcbb489, speed: 8, up: 4, spread: 2.5 })
        bird.d += nudge
        camp.tell('oie.tombe', { now: true })
      }
    } else if (bird.state === 'sol') {
      const p = road.at(bird.d)
      root.position.set(p.x, p.y - 0.5, p.z)
      root.rotation.set(0, p.yaw, 0.07)
      // It weighs as much as a house, but the street goes down for it.
      const reach = Math.abs(hero.d - bird.d) < 4.2 && Math.abs(road.place(hero, bird.d).u) < 0.55 && camp.near(p, 4.6) && hero.y - p.y < 2.4
      if (reach && (camp.fast > 1.5 || camp.strike || camp.acts)) {
        if (hero.d < bird.d - 0.4) {
          bird.state = 'roule'
          bird.v = 17
          bird.g.rolling(true)
          st.bell(131)
          camp.scene('oie.roule')
          camp.fx.spray(p, { count: 40, color: 0xcbb489, speed: 8, up: 5, spread: 2 })
        } else camp.tell('oie.sens', { every: 5, urgent: true })
      }
    } else if (bird.state === 'roule') {
      bird.d += bird.v * dt
      bird.v = Math.max(0, bird.v - 2.2 * dt)
      const p = road.at(bird.d)
      root.position.set(p.x, p.y + 0.25 + 0.12 * Math.abs(Math.sin(bird.d * 1.3)), p.z)
      root.rotation.set(0, p.yaw, 0.05 * Math.sin(bird.d))
      bird.g.turn(-bird.v * dt)
      for (const a of crowd.list) {
        if (Math.abs(a.d - bird.d) > 3.4 || a.state === 'tombe' || a.state === 'parti' || a.state === 'fuit' || a.road !== road) continue
        const rank = a.state === 'rang'
        if (crowd.knock(a, { x: Math.sin(p.yaw) + (a.u >= 0 ? 1 : -1) * Math.cos(p.yaw), z: Math.cos(p.yaw) - (a.u >= 0 ? 1 : -1) * Math.sin(p.yaw) }, { force: 9, rank })) {
          bird.bowled++
          if (!rank) camp.gaveUp(a, 'oie')
          camp.fx.spray({ ...a.pose, y: a.pose.y + 1 }, { count: 8, color: 0xffe2a8, up: 6 })
          if (bird.bowled % 3 === 1) st.bell(330 + bird.bowled * 22)
        }
      }
      if (bird.v <= 0.2 || bird.d >= road.length - 0.6) {
        bird.state = 'fini'
        if (bird.bowled >= 8) camp.feat('quilles')
        camp.fx.spray(p, { count: 40, color: 0xf4eee0, speed: 9, up: 9, size: 0.13 })
        camp.rings.ring(p, 8, 0xffe2a8, 0.9)
        st.bell(65)
      }
    }
  }

  // They turn towards whoever comes near, slower than a person runs.
  function guardUp(dt) {
    const { hero } = camp
    let pushing = 0
    for (const a of crowd.list) {
      if (a.kind !== 'bouclier' || a.wait > 0 || (a.state !== 'va' && a.state !== 'libre')) continue
      const s = a.pose, l = flat(s, hero), at = road.at(a.d, a.u).yaw, near = l < 6 && Math.abs(hero.y - s.y) < 2.8
      const free = a.look ?? at, want = near ? Math.atan2(s.x - hero.x, s.z - hero.z) : at, delta = turn(want - free)
      // Just after a knock they are off balance: that is the moment to go round.
      a.reel = Math.max(0, (a.reel ?? 0) - dt)
      const swing = law.turn * (a.reel ? 0.2 : 1) * dt
      a.look = free + Math.max(-swing, Math.min(swing, delta))
      if (near && a.state === 'va') crowd.set(a, 'libre')
      else if (!near && a.state === 'libre' && l > 7.2 && Math.abs(turn(a.look - at)) < 0.2 && a.d > pushAt + 0.1) crowd.set(a, 'va')
      if (a.state === 'libre' && a.d <= pushAt + 0.1 && camp.wallUp) {
        pushing++
        a.push = (a.push ?? 0) + dt
        // They tread on the spot, shoulder to the furniture.
        a.stride += 0.9 * dt
        if (a.push > 6.5) {
          a.push = 0
          camp.crack(1)
          camp.tell('porte.pousse', { every: 9, urgent: true })
        }
      }
    }
    return pushing
  }
  function blows() {
    const { hero } = camp
    const a = camp.touch((o) => o.kind === 'bouclier' || o.kind === 'porteur', 1.35)
    if (!a || camp.dazed) return
    if (a.kind === 'porteur') {
      // Eight people hold on tight: one at a time.
      if (wrench > 0 || bird.state === 'tourne') return
      wrench = 0.55
      if (!crowd.knock(a, { x: a.pose.x - hero.x, z: a.pose.z - hero.z }, { force: 5 })) return
      camp.gaveUp(a, 'heros')
      camp.tell('belier.lache', { every: 3 })
    } else if (a.door && !fromBehind({ x: a.pose.x, z: a.pose.z, yaw: a.look ?? a.pose.yaw }, hero)) {
      // Knock, knock. Jumping over the top is fine, landing on the door is not.
      if (hero.y - a.pose.y > 1.5) return
      knocks++
      a.reel = 1.6
      camp.push(hero.d <= a.d ? -3.4 : 3.4, hero.u, 0.3)
      camp.rings.ring(a.pose, 1.5, 0x9fc4d8, 0.3)
      st.bell(196)
      camp.tell('porte.toque', { every: 1.5, urgent: true })
      if (knocks % 4 === 0) {
        camp.hurt(1, null)
        camp.tell('porte.conseil', { every: 6, urgent: true })
      }
      return
    } else {
      if (!crowd.knock(a, { x: a.pose.x - hero.x, z: a.pose.z - hero.z }, { force: 7 })) return
      camp.gaveUp(a, 'heros')
      // Once through the back door, the other visits are forgiven.
      knocks = 0
      camp.tell('porte.dos', { every: 4, reste: crowd.list.filter((o) => o.door).length })
    }
    camp.fx.spray({ ...a.pose, y: a.pose.y + 0.9 }, { count: 14, color: 0xffe2a8 })
    camp.rings.ring(a.pose, 1.6, 0xffe2a8, 0.3)
    st.bell(440)
  }

  const waitingFor = () => covered > 0 || bird.state === 'sol' || bird.state === 'roule' || bird.state === 'marche' || bird.state === 'tourne' || crowd.list.some((a) => a.state === 'va' && a.wait > 0)
  const begin = () => {
    begun = true
    st.bell(110)
  }
  if (tries) {
    camp.heroTo(plan.start.d)
    camp.tell('porte.encore', { now: true })
    begin()
  } else {
    camp.film('porte.film', [
      { from: camp.eye(plan.line - 7, 1.5, 0.4), from2: camp.eye(plan.line - 4.5, 1.3, -0.2), to: camp.eye(plan.line + 1.6, 1), seconds: 3.8, fov: 42, start: () => (camp.cheer = 2) },
      { from: camp.eye(plan.line - 5, 3), to: camp.eye(plan.line + 2, 0.8, 0.5), seconds: 3.4, fov: 44 },
      { from: camp.eye(plan.wall + 4, 8), from2: camp.eye(plan.wall - 2, 6), to: camp.eye(plan.line, 0), seconds: 3.4, fov: 54 },
    ], begin)
  }

  return {
    update(dt, time, input) {
      const view = camp.begin(dt, time, input)
      if (camp.finished) return { done: true }
      if (view) return { ...view, text: '', seen: camp.seen }
      if (!begun) return {}
      if (camp.over) return camp.over
      t += dt
      wrench -= dt
      while (script.length && script[0].at <= t) {
        const e = script.shift()
        if (e.volley) {
          camp.sky.volley(e.volley)
          camp.tell('cours.volee', { every: 20, urgent: true })
        }
        if (e.storm) {
          const near = crowd.doors.filter((o) => flat(o, camp.hero) < 14)
          camp.sky.storm([...crowd.doors, plan.gate], 3.8)
          covered = 5.6
          camp.tell(storms++ ? 'orage.encore' : 'orage.annonce', { now: true, every: 1 })
          st.after(1.9, () => camp.tell(near.length ? 'orage.abri' : 'orage.seul', { now: true, every: 1 }))
        }
        if (e.ram) {
          launch()
          const face = road.at(plan.line + 3)
          if (tries) camp.tell('belier.conseil', { urgent: true })
          else camp.film('belier.film', [
            { from: camp.eye(plan.line - 8, 1.3, 0.3), from2: camp.eye(plan.line - 5, 1.6, 0.1), to: { ...face, y: face.y + 1.4 }, seconds: 3, fov: 40 },
            { from: camp.eye(plan.line - 2.6, 2.4, -0.25), to: { ...face, y: face.y + 1.8 }, seconds: 2.4, fov: 36 },
            { from: camp.eye(plan.line - 7, 2.6, -0.4), from2: camp.eye(plan.line - 9, 2.2, 0.2), to: { ...face, y: face.y + 1 }, seconds: 4, fov: 46 },
          ], () => st.after(1.5, () => camp.tell('belier.conseil', { urgent: true })))
        }
        if (e.n) crowd.send('bouclier', size(law, e.n), { stop: pushAt, spread: 0.8, gap: 0.12, arrive: (a) => crowd.set(a, 'libre') })
      }
      if (covered > 0) {
        const before = camp.memo.hurt
        covered -= camp.dt
        if (covered <= 0) {
          if (camp.memo.hurt === before && !camp.safe && crowd.doors.some((o) => camp.near(o, 2.4))) camp.tell('orage.sauf', { every: 5, urgent: true })
          // These doors have done their duty. Two are left, the farthest ones.
          if (storms === 1) {
            const worn = [...crowd.doors].sort((a, b) => flat(a, camp.hero) - flat(b, camp.hero)).slice(0, -2)
            for (const o of worn) {
              crowd.doors.splice(crowd.doors.indexOf(o), 1)
              doors.hide(o.i)
              camp.fx.spray(o, { count: 12, color: 0xb58653, up: 5, size: 0.12 })
            }
          }
        }
      }
      guardUp(camp.dt)
      blows()
      ram(camp.dt, time)
      if (camp.wall <= 0) camp.fail(failures.porte)
      else if (camp.breathless) camp.fail(failures.porteSouffle)
      if (camp.over) return camp.over
      // Nobody in the street: the next ones do not wait for the clock.
      const up = crowd.list.filter((a) => (a.kind === 'bouclier' || a.kind === 'porteur') && (a.state === 'va' || a.state === 'libre' || a.state === 'glisse' || a.state === 'tombe') && !(a.wait > 0))
      const waiting = crowd.ranks('bouclier').length
      calm = !script.length && !up.length && !waiting && bird.state === 'fini' && covered <= 0 ? calm + dt : 0
      if (!over && calm > 1.6) {
        over = true
        camp.scene('porte.fin')
        st.after(4.5, () => (camp.finished = true))
      }
      lull = !up.length && !waitingFor() ? lull + dt : 0
      if (lull > 2 && script.length && script[0].at - t > 3) t = script[0].at - 3
      let first = null
      for (const a of up) if (a.state !== 'tombe' && (!first || flat(a.pose, camp.hero) - (a.kind === 'porteur' ? 9 : 0) < flat(first.pose, camp.hero) - (first.kind === 'porteur' ? 9 : 0))) first = a
      let target = first && { name: camp.put(first.kind === 'porteur' ? hud.ramSide : hud.behindDoor), x: first.pose.x, z: first.pose.z }
      if (bird.state === 'sol' && !up.some((a) => a.d < plan.wall + 6)) {
        // From the bell's side: first behind the goose, then into it.
        const from = road.at(bird.d - 4.4), into = road.at(bird.d - 1)
        const goal = camp.hero.d < bird.d - 3.4 && Math.abs(camp.hero.u) < 0.6 ? into : from
        target = { name: camp.put(hud.ramPush), x: goal.x, z: goal.z }
      }
      const n = crowd.list.filter((a) => a.door).length
      return {
        ...(camp.dazed && { hold: true }), seen: camp.seen, target: target ?? { name: camp.put(hud.barricade), x: road.at(plan.wall - 2.4).x, z: road.at(plan.wall - 2.4).z },
        meter: Math.max(0, camp.wall / law.wall),
        text: camp.put(over ? hud.porteOver : hud.porte(n, Math.max(0, Math.ceil(camp.wall)), law.wall, camp.guard)),
      }
    },
    clear: camp.clear,
  }
}
