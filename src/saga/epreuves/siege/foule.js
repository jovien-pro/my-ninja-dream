import { soldiers, drill, snared } from './soldats.js'

// The attackers as people: each one walks the street, trips, gets caught,
// gives up and runs home. What a contact means is decided by each wave.
//   states: rang, va, libre, tombe, pris, colle, glisse, assis, fuit, parti, sous (hidden)
const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const turn = (a) => Math.atan2(Math.sin(a), Math.cos(a))
const paces = { coureur: 6.3, bouclier: 2.7, porteur: 2, sapeur: 4.7, guetteur: 5 }
const standing = new Set(['va', 'libre', 'colle', 'pris'])

// more: attitudes that this phase needs on top of the usual ones, or its whole list.
export function crowd(camp, roster, more = snared) {
  const { st, plan, law, words } = camp
  const { road } = plan
  const list = roster.map((kind, i) => ({
    i, kind, name: words.names[kind], road, state: 'rang', t: 0, d: 0, u: 0, goal: 0, stop: 0, pace: paces[kind], slow: 1, slowed: 0, wait: 0, door: false, torch: 0,
    vd: 0, vu: 0, stride: i * 0.7, seed: (i * 0.618) % 1, slips: 0, arrive: null, hot: false, look: null, home: null, unseen: false, act: null, lift: 0, glad: false,
    pose: { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, scale: 1, stride: 0, act: 'rank', hip: null, torch: 0, door: null },
  }))
  const figures = soldiers(camp.ground, st.mat, list, more.only ?? [...drill, ...more])
  st.add({ clear: figures.clear })
  // Ranks across the whole street, behind the line. Those who leave first are
  // in front, so that the army visibly melts.
  {
    let d = plan.line + 1.5, k = 0
    while (k < list.length) {
      const across = Math.max(2, Math.min(10, Math.floor(road.width(d).all / 1.15))), row = list.slice(k, k + across)
      row.forEach((a, i) => {
        a.home = { d, u: row.length > 1 ? (i / (row.length - 1)) * 1.84 - 0.92 : 0 }
        a.d = d
        a.u = a.goal = a.home.u
        a.torch = i % 3 === 1 || i === 0 ? 1 : 0
      })
      k += across
      d = Math.min(road.length - 0.5, d + 1.45)
    }
  }
  const drops = []

  function go(a, state) {
    a.state = state
    a.t = 0
  }
  const self = {
    list, figures,
    get left() { return list.reduce((n, a) => n + (a.state !== 'parti' && a.state !== 'fuit' && (a.state !== 'tombe' || a.rank) ? 1 : 0), 0) },
    ranks: (kind) => list.filter((a) => a.state === 'rang' && (!kind || a.kind === kind)),
    active: () => list.filter((a) => a.state !== 'rang' && a.state !== 'parti'),
    // Threats: those who have not given up yet.
    busy: () => list.filter((a) => a.state === 'va' || a.state === 'libre' || a.state === 'glisse' || (a.state === 'tombe' && a.back)),
    // Takes people from the ranks and sends them down a street.
    send(kind, count, { road: way = road, stop = 0, spread = 0.8, gap = 0.45, wait = 0, arrive = null, from = null } = {}) {
      const free = self.ranks(kind).slice(0, count)
      free.forEach((a, i) => {
        a.road = way
        if (way !== road || from !== null) {
          a.d = from ?? way.length - 0.5
          a.u = free.length > 1 ? (i / (free.length - 1)) * 1.2 - 0.6 : 0
        }
        a.goal = free.length > 1 ? ((i / (free.length - 1)) * 2 - 1) * spread : st.luck.range(-spread, spread)
        a.stop = stop
        a.wait = wait + i * gap
        a.arrive = arrive
        a.slow = 1
        a.slips = 0
        a.torch = a.lift = 0
        a.act = null
        go(a, 'va')
      })
      return free
    },
    set: go,
    // A blow: flies in the direction of the push, then gives up. `back`: gets up and goes on.
    // `rank`: only falls over, and goes back to stand in line, ashamed.
    knock(a, push = null, { force = 6, back = false, rank = false } = {}) {
      if (a.state === 'tombe' || a.state === 'fuit' || a.state === 'parti') return false
      const f = a.road.at(a.d, a.u), x = push?.x ?? Math.sin(f.yaw), z = push?.z ?? Math.cos(f.yaw), l = Math.hypot(x, z) || 1
      const down = (-x * Math.sin(f.yaw) - z * Math.cos(f.yaw)) / l, side = (x * Math.cos(f.yaw) - z * Math.sin(f.yaw)) / l
      a.vd = -down * force
      a.vu = (side * force) / Math.max(1, a.road.width(a.d).all / 2)
      a.back = back
      a.rank = rank
      if (a.door) self.dropDoor(a)
      a.hot = false
      go(a, 'tombe')
      return true
    },
    dropDoor(a) {
      a.door = false
      drops.push({ x: a.pose.x, y: a.pose.y, z: a.pose.z, yaw: a.pose.yaw })
      camp.doorDown?.(drops[drops.length - 1])
    },
    get doors() { return drops },
    // glad: runs home proud of himself, instead of with his hands up.
    flee(a, glad = false) {
      if (a.door) self.dropDoor(a)
      a.goal = st.luck.range(-0.9, 0.9)
      a.glad = glad
      a.act = null
      a.lift = 0
      go(a, 'fuit')
    },
    // Caught in a net or in rice paste for a while, then gives up.
    hold(a, how, seconds = 4.5) {
      if (a.door) self.dropDoor(a)
      a.held = seconds
      go(a, how)
    },
    slip(a) {
      if (a.door) self.dropDoor(a)
      a.slips++
      a.vd = -Math.min(6, a.pace + 2)
      go(a, 'glisse')
    },
    // First person standing within reach of the hero, or of any point.
    near(p, reach, ok = null) {
      let best = null, gap = reach
      for (const a of list) {
        if (!standing.has(a.state) || a.wait > 0 || (ok && !ok(a))) continue
        const d = flat(a.pose, p)
        if (d < gap && Math.abs(a.pose.y - p.y) < 2.6) {
          gap = d
          best = a
        }
      }
      return best
    },
    update(dt, time) {
      const { hero } = camp
      for (const a of list) {
        const s = a.pose
        if (a.state === 'parti' || a.state === 'sous') {
          figures.hide(a.i)
          continue
        }
        a.t += dt
        a.slowed = Math.max(0, a.slowed - dt)
        s.pitch = s.roll = 0
        s.scale = 1
        s.act = 'rank'
        s.hip = null
        s.torch = a.torch
        s.door = null
        let hop = 0
        const before = a.d
        if (a.state === 'rang' && a.home) {
          // Those who left run back to their place, the others only close ranks.
          const step = (Math.abs(a.home.d - a.d) > 3 ? 6.5 : 2) * dt
          a.d += Math.max(-step, Math.min(step, a.home.d - a.d))
          a.u += Math.max(-dt, Math.min(dt, a.home.u - a.u))
        } else if (a.state === 'va') {
          if (a.wait > 0) a.wait -= dt
          else {
            const pace = a.pace * law.pace * (a.slowed > 0 ? 0.4 : a.slow)
            a.d -= pace * dt
            a.u += Math.max(-dt * 0.5, Math.min(dt * 0.5, a.goal - a.u))
            // Everybody but the doors climbs over the furniture.
            const wall = a.road === road && a.kind !== 'bouclier' && camp.wallUp ? Math.abs(a.d - plan.wall) : 9
            if (wall < 1.5) hop = 1.75 * (1 - (wall / 1.5) ** 2)
            camp.snare?.(a)
            if (a.state === 'va' && a.d <= a.stop) {
              a.d = a.stop
              a.arrive ? a.arrive(a) : self.flee(a)
            }
          }
        } else if (a.state === 'tombe') {
          a.vd *= Math.exp(-dt * 2)
          a.vu *= Math.exp(-dt * 2)
          a.d += a.vd * dt
          a.u += a.vu * dt
          if (a.t > (a.back ? 1.8 : 1.5)) {
            if (a.back) {
              a.back = false
              go(a, 'va')
            } else if (a.rank) go(a, 'rang')
            else self.flee(a)
          }
        } else if (a.state === 'glisse') {
          a.vd *= Math.exp(-dt * 1.2)
          a.d = Math.max(0, a.d + a.vd * dt)
          if (a.t > 1.7) {
            // One in two has had enough. The other is only late.
            if (a.slips > 1 || a.seed > 0.5) self.flee(a)
            else {
              a.slowed = 1.5
              go(a, 'va')
            }
          }
        } else if (a.state === 'pris' || a.state === 'colle' || a.state === 'assis') {
          if (a.held && a.t > a.held) self.flee(a)
        } else if (a.state === 'fuit') {
          // Half a second with the hands up, so that everybody sees it is over.
          if (a.glad || a.t > 0.5) a.d += 7.4 * dt
          a.u += Math.max(-dt * 0.6, Math.min(dt * 0.6, a.goal - a.u))
          s.scale = Math.min(1, Math.max(0.01, (a.road.length - a.d) / 1.5))
          if (a.d >= a.road.length - 0.1) {
            go(a, 'parti')
            continue
          }
        }
        const { yaw } = a.road.at(a.d, a.u, s)
        // Those who give up face the hero with their hands up, then turn round.
        s.yaw = a.state === 'fuit' ? yaw + Math.PI * (a.glad ? 1 : Math.min(1, Math.max(0, a.t - 0.45) / 0.25)) : yaw
        a.stride += Math.abs(a.d - before)
        s.stride = a.stride
        const moving = Math.abs(a.d - before) / Math.max(dt, 1e-3), gait = moving > 3.4 ? 'run' : moving > 0.3 ? 'walk' : a.torch ? 'torch' : 'rank'
        if (dt > 0 || !a.gait) a.gait = gait
        s.y += hop
        if (a.perch) Object.assign(s, a.perch)
        if (a.state === 'rang') {
          s.act = a.gait
          if (a.home && Math.abs(a.home.d - a.d) > 3) s.yaw = yaw + Math.PI
          else {
            s.roll = 0.025 * Math.sin(time * 1.1 + a.seed * 9)
            if (camp.cheer > 0 && a.gait !== 'walk') {
              s.y += 0.13 * Math.abs(Math.sin(time * 7 + a.seed * 9))
              if (a.torch < 2) s.act = 'roar'
            }
          }
        } else if (a.state === 'va') s.act = a.wait > 0 ? 'rank' : a.gait
        else if (a.state === 'libre') {
          s.act = a.gait
          if (a.look !== null) s.yaw = a.look
        } else if (a.state === 'tombe') {
          // Head over heels, flat on the back, then up again.
          const k = Math.min(1, a.t / 0.85), up = Math.min(1, Math.max(0, a.t - 1.15) / 0.35)
          s.act = k < 1 ? 'tumble' : up ? (a.back || a.rank ? 'rank' : 'surrender') : 'sprawl'
          s.pitch = k < 1 ? -k * Math.PI * 1.5 : (Math.PI / 2) * (1 - up)
          s.hip = k < 1 ? 0.9 - 0.74 * k + 5 * k * (1 - k) : 0.16 + 0.74 * up
        } else if (a.state === 'glisse') {
          s.act = 'slide'
          s.pitch = 1.5
          s.hip = 0.16
          s.yaw = yaw + a.t * 6
        } else if (a.state === 'pris') {
          s.act = 'tangle'
          s.pitch = 1.5
          s.hip = 0.17
          s.roll = 0.16 * Math.sin(time * 5 + a.seed * 20)
        } else if (a.state === 'colle') {
          s.act = 'mired'
          s.y -= 0.36
          s.roll = 0.1 * Math.sin(time * 5 + a.seed * 8)
        } else if (a.state === 'assis') {
          s.act = 'sup'
          if (a.look !== null) s.yaw = a.look
        } else if (a.state === 'fuit') s.act = a.glad ? 'run' : a.t > 0.5 ? 'flee' : 'surrender'
        // Hands full: a door, a keg, a ladder, the beams of the goose.
        if (a.door) s.act = 'haul'
        else if (a.state === 'va' || a.state === 'libre') {
          if (a.keg || a.heavy) s.act = 'haul'
          else if (a.lift > 0) s.act = 'roar'
        }
        if (a.act) s.act = a.act
        if (a.door) s.door = 0.08 + 0.03 * Math.sin(a.stride * 4)
        // In the fog, only the torches of the ranks can be told apart.
        a.unseen = law.sight < 99 && !st.filming && flat(s, hero) > law.sight
        figures.pose(a.i, s, a.unseen)
      }
      figures.update(dt, time, camp.lens ?? hero)
    },
    turn,
  }
  return self
}
