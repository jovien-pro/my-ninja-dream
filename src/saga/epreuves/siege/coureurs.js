import { openCamp } from './camp.js'
import { household } from './aides.js'
import { piece, gear } from './machines.js'
import { snared } from './soldats.js'
import { army, headcount, runners, size } from './regles.js'

// The first wave. They carry nothing and look at nobody: they want to ring the
// bell. The hero has to cut their way, dodge arrows, spare a neighbour who is
// only going home, and jump over a ladder that fills the street.

export function start(ctx, words) {
  const { hud, failures } = words
  let total = 0
  const make = (law) => {
    total = runners.reduce((n, e) => n + (e.n ? size(law, e.n) : 0), 0)
    const kinds = Array(total).fill('coureur')
    // The goose carriers are missing from the ranks: they are busy with the goose.
    for (const [kind, n] of Object.entries(army)) if (kind !== 'coureur' && kind !== 'porteur') for (let i = 0; i < n && kinds.length < headcount; i++) kinds.push(kind)
    return kinds
  }
  const camp = openCamp(ctx, 'cours', { roster: make, words, acts: [...snared, 'haul'] }), { st, plan, law, road, crowd, tries } = camp
  const people = st.add(household(camp))
  const script = runners.map((e) => ({ ...e }))
  let t = 0, begun = false, over = false, passed = 0, stopped = 0, walker = null, dodged = false, ladder = null, rushed = 0, lull = 0
  camp.seen.ladders = []

  // At the bell: arms up, a deep breath, and the ring. There is time to stop it.
  const arrive = (a) => {
    crowd.set(a, 'libre')
    a.look = Math.atan2(a.pose.x - plan.bell.x, a.pose.z - plan.bell.z)
    a.ringing = 0
    if (people.stopAtBell(a)) a.held = 9
    else if (camp.help.scold) camp.tell('allie.gronde', { every: 7 })
  }
  camp.onGone = (a) => {
    if (a.kind === 'coureur') stopped++
  }
  function send(e) {
    const n = size(law, e.n)
    let sent
    if (e.side && plan.side) {
      sent = crowd.send('coureur', n, { road: plan.side, stop: 2.2, spread: 0.5, gap: 0.5, arrive })
      camp.tell('cours.cote', { every: 1, now: true })
    } else {
      sent = crowd.send('coureur', n, { stop: 2.2, spread: e.side ? 1 : 0.75, gap: 0.55, arrive })
      if (e.side) {
        // No other street here: they run along the walls, twice as fast.
        for (const a of sent) {
          a.goal = a.goal < 0 ? -1 : 1
          a.slow = 1.5
        }
        camp.tell('cours.perche', { every: 1, now: true })
      }
    }
    for (const a of sent) a.slow *= law.rush
    return sent
  }
  // A ladder of seven metres, one carrier at each end. It stops people, not jumps.
  function sendLadder() {
    const pair = crowd.send('coureur', 2, { stop: 2.2, spread: 0.8, gap: 0, arrive })
    if (pair.length < 2) return
    for (const a of pair) {
      a.heavy = true
      a.slow = 0.85 * law.rush
      a.d = plan.line
      a.u = a.goal
      a.lift = 0.5
    }
    ladder = { pair, node: piece(st.root, st.mat, road.at(plan.line), gear.ladder), d: plan.line, down: 0, last: null, jumped: false }
    const w = road.width(plan.line).all
    ladder.node.scale.x = Math.min(1.25, w / 7.4)
    camp.seen.ladders.push(ladder)
    camp.tell('cours.echelle', { every: 5, now: true })
  }
  function carry(l) {
    if (l.down) {
      if ((l.down += camp.dt) > 5) l.node.visible = false
      return
    }
    const { hero } = camp, up = l.pair.every((a) => a.state === 'va')
    if (!up || l.pair[0].d < plan.wall + 2) {
      // Dropped, or left against the barricade: they go on with their hands free.
      l.down = 0.01
      for (const a of l.pair) {
        a.heavy = false
        a.lift = 0
        if (a.state === 'va') a.slow = 1.15 * law.rush
      }
      const p = road.at(l.d)
      l.node.position.y = p.y + 0.1
      return
    }
    const d = (l.pair[0].d + l.pair[1].d) / 2, p = road.at(d)
    // They keep step.
    l.pair[0].d = l.pair[1].d = d
    l.d = d
    // In their hands, half a step ahead of them.
    l.node.position.set(p.x - 0.5 * Math.sin(p.yaw), p.y + 1, p.z - 0.5 * Math.cos(p.yaw))
    l.node.rotation.set(0, p.yaw, 0)
    const side = Math.sign(hero.d - d) || 1, high = hero.y - road.at(hero.d, hero.u).y
    if (l.last !== null && side !== l.last && Math.abs(hero.d - d) < 3 && Math.abs(hero.u) < 1.1) {
      if (high > 0.95) {
        if (!l.jumped) {
          l.jumped = true
          dodged = true
          camp.feat('echelle')
          camp.rings.ring(hero, 2.4, 0x9be08a, 0.4)
          camp.tell('cours.saute', { every: 2, urgent: true })
        }
        l.last = side
      } else {
        camp.push(-3.2)
        camp.hurt(1, 'cours.barreaux', { rest: 2.6 })
        // Bumped: still on the same side, behind the bars.
        l.last = -side
      }
    } else l.last = side
    if (l.jumped) for (const a of l.pair) a.heavy = hero.d <= a.d
  }
  // Somebody who lives at the end of the street, and leeks.
  function neighbour() {
    const p = road.at(plan.line - 1, -0.35), who = st.person(camp.roles.kihachi.body, { ...p, yaw: p.yaw })
    const leeks = piece(st.root, st.mat, p, gear.leeks)
    walker = { who, leeks, state: 'va' }
    const route = []
    for (let d = plan.line - 3; d > 1.6; d -= 3) route.push(road.at(d, Math.abs(d - plan.wall) < 3 ? 0 : -0.3))
    who.follow([...route, road.at(1.8, -0.85)], 3.5, () => {
      if (walker.state !== 'va') return
      walker.state = 'chez'
      camp.feat('voisin')
      who.gesture('salut')
      camp.tell('cours.voisin.passe', { urgent: true })
      st.after(4, () => camp.tell('cours.voisin.compte', { urgent: true }))
    })
    camp.tell('cours.voisin', { now: true })
    camp.seen.friend = who.p
  }
  function accompany() {
    if (!walker) return
    const { who, leeks } = walker, p = who.p
    if (walker.state === 'touche') {
      leeks.position.y += (walker.v -= 14 * camp.dt) * camp.dt
      leeks.rotation.x += 6 * camp.dt
      if (leeks.position.y < p.y) {
        leeks.visible = false
        if (!walker.spilt) camp.fx.spray(p, { count: 22, color: 0x5f9a4c, up: 5 })
        walker.spilt = true
      }
      return
    }
    leeks.position.set(p.x - 0.42 * Math.sin(who.yaw), p.y + 0.95, p.z - 0.42 * Math.cos(who.yaw))
    leeks.rotation.y = who.yaw
    if (walker.state === 'va' && ((camp.fast > 5 && camp.near(p, 0.95) && camp.hero.y - p.y < 1.4) || (camp.strike && camp.near(p, 1.6)))) {
      walker.state = 'touche'
      walker.v = 7
      who.gesture('non')
      camp.tell('cours.voisin.touche', { now: true })
    }
  }

  const begin = () => {
    begun = true
    st.bell(110)
  }
  if (tries) {
    camp.heroTo(plan.start.d)
    camp.tell('cours.encore', { now: true })
    begin()
  } else {
    camp.film('cours.film', [
      { from: camp.eye(plan.line - 9, 1.1, 0.5), from2: camp.eye(plan.line - 7, 1.4, -0.3), to: camp.eye(plan.line + 3, 1), seconds: 3.8, fov: 42 },
      { from: camp.eye(plan.line - 6, 2.4), to: camp.eye(plan.line, 1.5, 0.3), seconds: 3.6, fov: 44 },
      { from: camp.eye(plan.wall + 9, 7), from2: camp.eye(plan.wall + 2, 5), to: { ...plan.bell, y: plan.bell.y + camp.belfry.heart }, seconds: 3.6, fov: 54 },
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
      while (script.length && script[0].at <= t) {
        const e = script.shift()
        if (e.volley) {
          camp.sky.volley(e.volley)
          camp.tell('cours.volee', { every: 20, urgent: true })
        }
        if (e.neighbour) neighbour()
        else if (e.ladder) sendLadder()
        else if (e.n) {
          if (e.at > 60 && !rushed++) {
            camp.cheer = 2.5
            camp.tell('cours.dernier', { now: true })
          }
          send(e)
        }
      }
      const hit = camp.touch((a) => a.kind === 'coureur')
      if (hit) {
        if (hit.heavy) {
          if (camp.strike) camp.tell('cours.barreaux', { every: 8 })
        } else if (crowd.knock(hit, { x: hit.pose.x - camp.hero.x + camp.hero.mx * 4, z: hit.pose.z - camp.hero.z + camp.hero.mz * 4 }, { force: 7 })) {
          camp.gaveUp(hit, 'heros')
          camp.fx.spray({ ...hit.pose, y: hit.pose.y + 0.9 }, { count: 14, color: 0xffe2a8, up: 4 })
          camp.rings.ring(hit.pose, 1.6, 0xffe2a8, 0.3)
          st.bell(392 + (stopped % 5) * 60)
          camp.tell('cours.touche', { every: 5, reste: crowd.busy().length + crowd.ranks('coureur').length })
        }
      }
      for (const a of crowd.list) if (a.state === 'libre' && a.kind === 'coureur') {
        if (a.held > 8) continue
        a.ringing += dt
        a.lift = Math.min(1, a.ringing / people.windup)
        if (a.ringing > people.windup) {
          a.lift = 0
          passed++
          camp.ringBell(1)
          crowd.flee(a, true)
          camp.tell('cours.cloche', { every: 2, urgent: true, reste: Math.max(0, camp.bell) })
        }
      }
      if (ladder) for (const l of camp.seen.ladders) carry(l)
      accompany()
      if (camp.bell <= 0) camp.fail(failures.cours)
      else if (camp.breathless) camp.fail(failures.coursSouffle)
      if (camp.over) return camp.over
      const busy = crowd.busy(), left = busy.length + crowd.ranks('coureur').length
      if (!over && !script.length && !busy.length) {
        over = true
        camp.scene(passed ? 'cours.fin' : 'cours.parfait', { n: passed, reste: total })
        st.after(passed ? 4.2 : 5.6, () => (camp.finished = true))
      }
      // Nobody in the street: the next ones do not wait for the clock.
      lull = !busy.length && walker?.state !== 'va' ? lull + dt : 0
      if (lull > 2 && script.length && script[0].at - t > 2.5) t = script[0].at - 2.5
      // The one who will ring first.
      let first = null
      for (const a of busy) if (!(a.wait > 0) && a.state !== 'glisse' && a.state !== 'tombe' && (!first || a.d < first.d)) first = a
      return {
        ...(camp.dazed && { hold: true }), seen: camp.seen,
        target: first ? { name: camp.put(first.state === 'libre' ? hud.atBell : hud.runner), x: first.pose.x, z: first.pose.z } : { name: camp.put(hud.barricade), x: plan.gate.x, z: plan.gate.z },
        meter: Math.max(0, camp.bell / law.bell),
        text: camp.put(over ? hud.coursOver : hud.cours(left, camp.bell, camp.guard)),
      }
    },
    clear: camp.clear,
  }
}
