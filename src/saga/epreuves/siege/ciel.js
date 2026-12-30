// What falls from the sky: arrows announced by their shadow, boulders, rain.
import * as T from 'three'
import { V, WOOD, METAL, CLOTH, CLIFF, PI, TAU } from '../../../geo.js'

const perShadow = 6, pool = 30
const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)

function arrow(b) {
  b.pipe([V(0, 0, 0), V(0, 0.92, 0)], 0.018, 0xd9b98a, WOOD, 5)
  b.lathe(0, -0.13, 0, [[0, 0.002], [0.09, 0.035], [0.14, 0.02]], 0x9fb0bb, METAL, 6)
  for (let i = 0; i < 3; i++) {
    const a = (i * TAU) / 3, x = 0.075 * Math.cos(a), z = 0.075 * Math.sin(a)
    b.face(V(0, 0.68, 0), V(x, 0.74, z), V(x, 0.93, z), V(0, 0.9, 0), 0xb23a2e, CLOTH)
    b.face(V(0, 0.9, 0), V(x, 0.93, z), V(x, 0.74, z), V(0, 0.68, 0), 0xb23a2e, CLOTH)
  }
}
const boulder = (b) => b.ball(0, 0, 0, 0.62, 0.54, 0.58, 0x8b7f70, CLIFF, 9, (p, a, j) => { p.x *= 1 + 0.16 * Math.sin(a * 3 + j * 2); p.z *= 1 + 0.14 * Math.cos(a * 2 + j) })

// camp.hurt(n, why) when the hero is under it. In a landslide, attackers too.
export function sky(camp) {
  const { st, law, plan } = camp
  const rocks = law.both
  const things = camp.ground.troop(st.mat, pool * (rocks ? 1 : perShadow), rocks ? boulder : arrow)
  const shadows = Array.from({ length: pool }, () => {
    const mesh = new T.Mesh(new T.CircleGeometry(1, 26).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: 0x0b0d16, transparent: true, opacity: 0, depthWrite: false }))
    mesh.visible = false
    st.root.add(mesh)
    return { mesh, x: 0, y: 0, z: 0, r: 1, t: -1, wait: 1, dx: 0, dz: 0, storm: false, stuck: 0 }
  })
  // One wind for the whole siege: across the street, a little towards the bell.
  const f = plan.road.at(plan.wall), wind = { x: Math.cos(f.yaw) * 0.9 - Math.sin(f.yaw) * 0.44, z: -Math.sin(f.yaw) * 0.9 - Math.cos(f.yaw) * 0.44 }
  let next = 0
  function cast(p, r, wait, storm = false) {
    const o = shadows[next++ % pool]
    Object.assign(o, { x: p.x, y: p.y, z: p.z, r, t: 0, wait, dx: storm ? 0 : wind.x * law.drift, dz: storm ? 0 : wind.z * law.drift, storm, stuck: 0 })
    o.mesh.visible = true
    return o
  }
  // A landslide falls on everybody: one rock comes down where an attacker close to
  // the hero will be by then. Leading them under it is the whole point.
  function under(wait) {
    const a = rocks && camp.crowd?.near(camp.hero, 24, (o) => o.state === 'va')
    if (!a) return null
    return { ...a.road.at(Math.max(a.stop + 0.5, a.d - a.pace * law.pace * a.slow * (wait + 0.12)), a.u) }
  }
  const self = {
    shadows, wind,
    // Some fall on the hero's path, the others where they may.
    volley(count, { around = camp.hero, warning = law.warning * camp.help.warning, reach = 7 } = {}) {
      const { d, u } = camp.hero
      for (let i = 0; i < count; i++) {
        const p = i === 0 ? { ...around } : (i === 1 && under(warning)) || plan.road.at(Math.max(2, d + st.luck.range(-reach, reach)), Math.max(-1, Math.min(1, u + st.luck.range(-0.9, 0.9))))
        // The wind carries them: aim upwind, so that the first one still lands on the hero.
        if (!i) {
          p.x -= wind.x * law.drift
          p.z -= wind.z * law.drift
        }
        p.y = i ? p.y : camp.hero.y
        cast(p, rocks ? 1.7 : 1.9, warning + i * 0.12)
      }
      st.bell(233)
    },
    // The whole street but a few shelters: [{ x, z, r }].
    storm(shelters, warning = 3.6) {
      const { d } = camp.hero
      let count = 0
      for (let s = d - 11; s <= d + 11 && count < pool - 2; s += 3.4) for (const u of [-0.8, 0, 0.8]) {
        if (s < 1 || count >= pool - 2) continue
        const p = plan.road.at(s, u)
        if (shelters.some((o) => flat(o, p) < 2.1)) continue
        cast(p, 2.3, (warning + 0.05 * Math.abs(s - d)) * camp.help.warning, true)
        count++
      }
      st.bell(174)
    },
    get falling() { return shadows.some((o) => o.t >= 0) },
    update() {
      const dt = camp.dt
      shadows.forEach((o, i) => {
        if (o.stuck > 0) {
          o.stuck -= dt
          if (o.stuck <= 0) for (let k = 0; k < (rocks ? 1 : perShadow); k++) things.hide(rocks ? i : i * perShadow + k)
        }
        if (o.t < 0) return
        o.t += dt
        const k = Math.min(1, o.t / o.wait), x = o.x + o.dx * k, z = o.z + o.dz * k
        o.mesh.position.set(x, o.y + 0.06, z)
        o.mesh.scale.setScalar(o.r * (0.55 + 0.45 * k))
        o.mesh.material.opacity = 0.16 + 0.42 * k
        const left = o.wait - o.t, h = Math.max(0, left) * 34
        if (left < 0.55) for (let j = 0; j < (rocks ? 1 : perShadow); j++) {
          const a = j * 2.4 + i, r = rocks ? 0 : o.r * 0.72 * Math.sqrt((j + 0.5) / perShadow)
          things.set(rocks ? i : i * perShadow + j, { x: x + Math.cos(a) * r + h * 0.16, y: o.y + h + (rocks ? 0.4 : 0), z: z + Math.sin(a) * r + h * 0.1, yaw: a, pitch: rocks ? o.t * 5 : 0.12, roll: rocks ? 0 : -0.16 })
        }
        if (k < 1) return
        o.t = -1
        o.mesh.visible = false
        o.stuck = rocks ? 1.6 : 3.2
        const at = { x, y: o.y, z }
        camp.fx.spray(at, { count: rocks ? 14 : 5, color: rocks ? 0x9a8a75 : 0xcbb489, speed: rocks ? 6 : 3, up: rocks ? 5 : 2 })
        if (rocks) camp.rings.ring(at, 2.6, 0xd8c3a0, 0.5)
        if (flat(camp.hero, at) < o.r && camp.hero.y - o.y < 2.4 && !(o.storm && camp.sheltered())) camp.hurt(1, rocks ? 'coup.caillou' : 'coup.fleche')
        if (law.both && camp.crowd) for (const a of camp.crowd.list) {
          if ((a.state === 'va' || a.state === 'libre') && !(a.wait > 0) && flat(a.pose, at) < o.r + 0.3 && camp.crowd.knock(a, { x: a.pose.x - x, z: a.pose.z - z })) {
            camp.gaveUp(a, 'caillou')
            camp.tell('caillou.eux', { every: 20 })
          }
        }
      })
    },
  }
  return self
}

// The variant one sees: rain, sand, leaves, wind, fog, or a shallow flood.
const kinds = {
  pluie: { n: 150, size: [0.012, 0.75, 0.012], color: 0xa9c4dd, fall: 19, drift: 1.5, alpha: 0.5 },
  sable: { n: 130, size: [0.5, 0.03, 0.05], color: 0xd9b87a, fall: 0.6, drift: 11, alpha: 0.45 },
  vent: { n: 60, size: [1.7, 0.012, 0.012], color: 0xf2f4f0, fall: 0.2, drift: 17, alpha: 0.4 },
  feuilles: { n: 110, size: [0.13, 0.012, 0.09], color: 0xd9702e, fall: 1.5, drift: 2.4, alpha: 1 },
  brume: { n: 26, size: [5.5, 1.1, 3.6], color: 0xd3dce4, fall: 0, drift: 0.7, alpha: 0.13 },
}
export function weather(camp) {
  const { st, law, plan } = camp, w = kinds[law.twist]
  if (law.twist === 'crue') {
    // A sheet of water that follows the slope of the street.
    const { road } = plan, base = plan.bell, n = Math.ceil(road.length / 2), points = [], index = []
    for (let i = 0; i <= n; i++) for (const u of [-1, 0, 1]) {
      const p = road.at((i / n) * road.length, u)
      points.push(p.x - base.x, p.y - base.y + 0.11, p.z - base.z)
      const k = i * 3 + u + 1
      if (i < n && u < 1) index.push(k, k + 1, k + 4, k, k + 4, k + 3)
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(points, 3))
    g.setIndex(index)
    const mesh = new T.Mesh(g, new T.MeshBasicMaterial({ color: 0x3f7d9c, transparent: true, opacity: 0.42, side: T.DoubleSide, depthWrite: false }))
    mesh.position.set(base.x, base.y, base.z)
    st.root.add(mesh)
    return { update(dt, time) { mesh.position.y = base.y + 0.02 * Math.sin(time * 1.7) } }
  }
  if (!w) return null
  const mesh = new T.InstancedMesh(w.n === 26 ? new T.IcosahedronGeometry(1, 2) : new T.BoxGeometry(1, 1, 1), new T.MeshBasicMaterial({ color: w.color, transparent: w.alpha < 1, opacity: w.alpha, depthWrite: w.alpha >= 1 }), w.n)
  mesh.frustumCulled = false
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  st.root.add(mesh)
  const f = plan.road.at(plan.wall), dir = { x: Math.cos(f.yaw), z: -Math.sin(f.yaw) }, reach = 17
  const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(), at = new T.Vector3(), size = new T.Vector3(...w.size)
  const bits = Array.from({ length: w.n }, (_, i) => ({ x: ((i * 0.7548) % 1) * 2 - 1, y: (i * 0.5698) % 1, z: ((i * 0.3819) % 1) * 2 - 1, s: i * 1.7 }))
  const wrap = (v) => ((((v + 1) % 2) + 2) % 2) - 1
  return {
    update(dt, time) {
      const { hero } = camp
      mesh.position.set(hero.x, hero.y, hero.z)
      bits.forEach((o, i) => {
        // The cloud of bits follows the hero, each bit stays where it is in the street.
        const x = wrap(o.x + (time * w.drift * dir.x - hero.x) / reach), z = wrap(o.z + (time * w.drift * dir.z - hero.z) / reach)
        const y = w.fall ? 9 * (1 - ((o.y + (time * w.fall) / 9) % 1)) : 0.6 + o.y * 1.4
        const flutter = law.twist === 'feuilles' ? time * 3 + o.s : 0
        m.compose(at.set(x * reach, y - 0.3, z * reach), q.setFromEuler(e.set(flutter, f.yaw + flutter * 0.4, law.twist === 'pluie' ? 0.08 : flutter * 0.7)), size)
        mesh.setMatrixAt(i, m)
      })
      mesh.instanceMatrix.needsUpdate = true
    },
  }
}
