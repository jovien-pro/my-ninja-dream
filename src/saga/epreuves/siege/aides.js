import { V, STONE } from '../../../geo.js'
import { piece, gear } from './machines.js'

// The people of the siege, and what each ally does from the post the player
// chose. Also Boki and the captain, who watch from the other end.
const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)

// A tile, a bowl, a shelf: something small in the air.
export function thrower(camp, count = 8) {
  const { st } = camp, list = []
  const set = camp.ground.troop(st.mat, count, (b) => {
    b.box(0, 0, 0, 0.42, 0.06, 0.34, 0x4e6074, 0.02, STONE)
    b.pipe([V(-0.2, 0.03, 0.18), V(0.2, 0.03, 0.18)], 0.04, 0x3b4a5a, STONE, 6)
  })
  let next = 0
  return {
    toss(from, to, seconds, done) { list.push({ from: { ...from }, to: { ...to }, seconds, t: 0, i: next++ % count, done }) },
    update() {
      for (const o of [...list]) {
        o.t += camp.dt / o.seconds
        const k = Math.min(1, o.t)
        if (k >= 1) {
          list.splice(list.indexOf(o), 1)
          set.hide(o.i)
          o.done?.()
          continue
        }
        set.set(o.i, { x: o.from.x + (o.to.x - o.from.x) * k, y: o.from.y + (o.to.y - o.from.y) * k + 6 * k * (1 - k), z: o.from.z + (o.to.z - o.from.z) * k, yaw: k * 9, pitch: k * 14 })
      }
    },
  }
}

export function household(camp, { seated = false } = {}) {
  const { st, plan, road, roles, memo, help, law } = camp, { posts } = plan
  const person = (id, p, yaw) => st.person(roles[id].body, { ...p, yaw })
  const up = road.at(plan.wall).yaw + Math.PI, down = road.at(plan.line).yaw
  const spotOf = (id, i) => (memo.posted[id] === 'hauteur' ? posts.hauteur.top : posts[memo.posted[id]] ?? plan.rally[i])
  const self = {
    kaede: person('kaede', road.at(3.4, -0.35), up),
    takeru: person('takeru', spotOf('takeru', 0), up),
    rino: person('rino', spotOf('rino', 1), up),
    hatsu: person('hatsu', spotOf('hatsu', 2), up),
    boki: person('boki', road.at(plan.line - 1.6, 0.45), down),
    capitaine: person('capitaine', road.at(plan.line - 0.7, -0.5), down),
    // Seconds a runner needs at the bell, with somebody to tell them off or not.
    windup: 2.2 + help.scold,
    guards: help.bodyguard,
    // Someone reaches the bell: true when Takeru takes care of it.
    stopAtBell(a) {
      if (self.guards <= 0) return false
      self.guards--
      const { takeru } = self
      takeru.gesture('montre')
      takeru.follow([{ x: a.pose.x, z: a.pose.z }, posts.cloche], 9)
      st.after(0.35, () => {
        if (camp.crowd.knock(a, null, { force: 8 })) camp.gaveUp(a, 'garde')
        camp.fx.spray(a.pose, { count: 12, color: 0xf2d9a0, up: 5 })
        camp.tell('allie.garde', { every: 1, urgent: true })
      })
      return true
    },
  }
  if (memo.posted.hatsu !== 'hauteur' && !seated) {
    // The pot is always where she is.
    const p = self.hatsu.p
    piece(st.root, st.mat, { x: p.x + 0.75 * Math.cos(up), y: p.y, z: p.z - 0.75 * Math.sin(up), yaw: up }, (b) => b.place(0, 0, 0, [0, 0, 0], gear.pot, 0.8))
  }
  const air = thrower(camp)
  let tile = 4, soup = 6, nail = 0, deserters = help.deserters
  // The nearest attacker in front of the barricade, whom nobody protects.
  const prey = (from, to) => {
    let best = null, gap = Infinity
    for (const a of camp.crowd?.list ?? []) {
      if (a.state !== 'va' || a.wait > 0 || a.heavy || a.door || a.road !== road || a.d < from || a.d > to) continue
      if (a.d < gap) {
        gap = a.d
        best = a
      }
    }
    return best
  }
  self.update = () => {
    const { dt, crowd } = camp
    air.update()
    if (!dt || camp.calm) return
    self.kaede.face(camp.hero)
    if (help.tiles && (tile -= dt) <= 0) {
      const a = prey(plan.wall - 4, plan.wall + 17)
      if (a) {
        tile = help.tiles
        self.takeru.face(a.pose)
        self.takeru.gesture('donne')
        air.toss({ ...self.takeru.p, y: self.takeru.p.y + 1.5 }, { ...a.pose, y: a.pose.y + 1.2 }, 0.55, () => {
          if (a.state === 'va' && crowd.knock(a)) camp.gaveUp(a, 'tuile')
          camp.fx.spray({ ...a.pose, y: a.pose.y + 1 }, { count: 10, color: 0x6d7f92 })
          camp.tell('allie.tuile', { every: 14 })
        })
      } else tile = 0.4
    }
    if (help.soup && (soup -= dt) <= 0) {
      const a = prey(plan.wall - 4, plan.wall + 13)
      if (a) {
        soup = help.soup
        self.hatsu.face(a.pose)
        air.toss({ ...self.hatsu.p, y: self.hatsu.p.y + 1.3 }, a.pose, 0.6, () => {
          camp.fx.spray(a.pose, { count: 30, color: 0xe0a24e, up: 5, speed: 6, size: 0.1 })
          camp.rings.ring(a.pose, 3.4, 0xffc27a, 0.6)
          for (const o of crowd.list) if (o.state === 'va' && !(o.wait > 0) && flat(o.pose, a.pose) < 3.2) {
            o.slowed = 4
            if (o === a && !o.door && crowd.knock(o)) camp.gaveUp(o, 'soupe')
          }
          camp.tell('allie.soupe', { every: 12 })
        })
      } else soup = 0.4
    }
    if (help.mend && camp.wall > 0 && camp.wall < law.wall && (nail += dt) > help.mend) {
      nail = 0
      camp.wall = Math.min(law.wall, camp.wall + 1)
      camp.barrier.set(camp.wall / law.wall)
      camp.fx.spray(plan.posts.barricade, { count: 10, color: 0xb58653, up: 3 })
      st.bell(698)
      camp.tell('allie.recloue', { every: 10 })
    }
    if (deserters > 0) {
      const a = prey(plan.wall + 0.5, plan.wall + 4)
      if (a) {
        deserters--
        a.look = null
        crowd.hold(a, 'assis', 9)
        camp.gaveUp(a, 'soupe')
        camp.tell('allie.deserte', { every: 6, urgent: true })
      }
    }
  }
  return self
}
