import { Group } from 'three'
import { build, troop } from '../action/props.js'
import { tortue as shapes, figure } from './formes.js'
import { beside, ahead } from './rue.js'

// The paper tortoise of the quarter: twelve pairs of legs, two drums, four
// lanterns, and a head that never looks where it goes.
export function tortoise(st, map, line, from, to, people, first) {
  const { root, mat, floor } = st, g = new Group()
  let tight = 9
  for (let s = from; s < to; s += 2) { const q = line.at(s); tight = Math.min(tight, map.room(q.x, q.z)) }
  // As large as the narrowest corner allows, never small enough to be useless.
  const k = Math.min(1.12, Math.max(0.78, tight / 3.4))
  root.add(g)
  g.scale.setScalar(k)
  build(g, mat, {}, shapes.shell)
  const head = build(g, mat, { y: 1.42, z: -3.35 }, shapes.head)
  const fins = [[-2.15, -1.7, Math.PI], [2.15, -1.7, 0], [-2.05, 1.8, Math.PI], [2.05, 1.8, 0]].map(([x, z, yaw]) => build(g, mat, { x, y: 1.02, z, yaw }, shapes.flipper))
  const legs = troop(root, mat, 24, figure.leg), drums = [0, 1].map(() => build(root, mat, {}, shapes.drum)), lamps = [0, 1, 2, 3].map(() => build(root, mat, {}, shapes.lampion))
  const self = { s: from, speed: 0, k, x: 0, y: 0, z: 0, yaw: 0, step: 0, tilt: 0 }
  const place = () => {
    const a = line.at(self.s - 1.6), b = line.at(self.s + 1.6), c = line.at(self.s)
    self.x = c.x
    self.z = c.z
    self.yaw = Math.hypot(a.x - b.x, a.z - b.z) > 0.2 ? Math.atan2(a.x - b.x, a.z - b.z) : c.yaw
    self.y = floor(c.x, c.z, self.y || st.hero().y)
  }
  place()
  return Object.assign(self, {
    hides(h) {
      const dx = h.x - self.x, dz = h.z - self.z, c = Math.cos(self.yaw), s = Math.sin(self.yaw)
      const u = dx * c - dz * s, v = dx * s + dz * c
      return Math.abs(u) < 2.15 * k + 0.35 && Math.abs(v) < 3 * k + 0.5 ? 'tortue' : null
    },
    // `goal`: where its middle should be. It takes its time, it is a tortoise.
    walk(dt, time, goal, top = 3.4) {
      const want = Math.max(0, Math.min(top, (goal - self.s) * 1.6))
      self.speed += (want - self.speed) * (1 - Math.exp(-dt * 3.2))
      self.s = Math.min(to, self.s + self.speed * dt)
      self.step += self.speed * dt
      place()
      const beat = self.step * 3.2, idle = Math.sin(time * 1.4)
      self.tilt = 0.022 * Math.sin(beat) * Math.min(1, self.speed)
      g.position.set(self.x, self.y + 0.05 * Math.abs(Math.sin(beat)) * Math.min(1, self.speed), self.z)
      g.rotation.set(0, self.yaw, self.tilt, 'YXZ')
      head.rotation.set(0.12 * Math.sin(beat * 0.5), 0.42 * Math.sin(time * 0.8), 0.1 * idle)
      fins.forEach((f, i) => { f.rotation.z = 0.32 * Math.sin(beat * 0.5 + (i % 3) * 2) + (i % 2 ? 0 : 0.0) })
      for (let i = 0; i < 12; i++) {
        const u = (i % 2 ? 1 : -1) * 1.25 * k, v = (-2.1 + Math.floor(i / 2) * 0.86) * k, a = beat + i * 1.3
        const at = ahead(self, self.yaw, -v, u)
        for (const e of [0, 1]) legs.set(i * 2 + e, { x: at.x + Math.cos(self.yaw) * (e ? 0.09 : -0.09), y: self.y + 0.505, z: at.z - Math.sin(self.yaw) * (e ? 0.09 : -0.09), yaw: self.yaw, pitch: 0.5 * Math.sin(a + e * Math.PI) * Math.min(1, self.speed) })
      }
      // Drums in front, lanterns around: they keep to the street.
      for (let i = 0; i < 6; i++) {
        const d = i < 2 ? 5.4 * k : i < 4 ? 1.6 * k : -3.9 * k, side = (i % 2 ? 1 : -1) * (i < 2 ? 0.9 : i < 4 ? 2.9 * k : 1.2)
        const on = line.at(Math.max(0, self.s + d)), q = beside(map, on, on.yaw, side), y = floor(q.x, q.z, self.y)
        const hit = Math.max(0, Math.sin(time * 6 + i * 1.5)), yaw = i < 2 ? on.yaw + 0.25 * Math.sin(time * 1.5 + i) : on.yaw
        people.set(first + i, { x: q.x, y, z: q.z, yaw, step: self.step + i, speed: self.speed, hop: i < 2 ? hit * 0.05 : 0, lean: i < 2 ? hit * 0.08 : 0, act: i < 2 ? 'haul' : self.speed > 0.3 ? 'carry' : 'torch' })
        const prop = i < 2 ? drums[i] : lamps[i - 2], p = ahead(q, yaw, i < 2 ? 0.62 : 0.56, i < 2 ? 0 : 0.21)
        prop.position.set(p.x, y + (i < 2 ? 0.98 : 0), p.z)
        prop.rotation.set(0, yaw, i < 2 ? 0 : 0.07 * Math.sin(time * 2 + i))
      }
    },
  })
}
