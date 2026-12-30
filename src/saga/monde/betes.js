import { Group } from 'three'
import { Batch, V, sin, cos, PI, clamp, mix, CLOTH, WOOD } from '../../geo.js'
import { breeds, herdBody } from '../../fauna.js'

// The animals the stories speak of. Same coat as the herds of the meadows
// (fauna.js), one at a time, close enough to be talked to. Like everybody in the
// saga they stand with their feet at the origin and face -Z.
const ibex = breeds.find((x) => x.goat)
const [neckY, neckZ] = ibex.neck, [pollY, pollZ] = ibex.poll, upY = pollY - neckY, upZ = pollZ - neckZ, long = Math.hypot(upY, upZ)

function goat(parent, mat) {
  const root = new Group(), body = new Group(), { geometry, track } = herdBody(ibex, mat, body)
  body.rotation.y = PI
  root.add(body)
  parent.add(root)
  const at = geometry.attributes.position, normal = geometry.attributes.normal, P = at.array.slice(), N = normal.array.slice()
  geometry.computeBoundingSphere()
  geometry.boundingSphere.radius += 0.8
  let C = 1, S = 0, up = 0, on = 0
  // Turns what follows around a joint, in the side plane.
  const bend = (y, z, angle) => {
    const c = cos(angle), s = sin(angle), dy = up - y, dz = on - z, next = c * C - s * S
    up = y + c * dy - s * dz
    on = z + s * dy + c * dz
    S = s * C + c * S
    C = next
  }
  return {
    root, body,
    // lower: 0 head up, 1 nose in the grass. run: 0 to 1. phase: radians of the
    // stride. look: radians to its left. chew: 0 to 1, the jaw at work.
    pose({ t, lower = 0, run = 0, phase = 0, look = 0, chew = 0 }) {
      const a = lower * ibex.graze[0] + 0.05 * sin(t * 1.9) - 0.12 * run, nod = 0.7 * lower + 0.05 * sin(t * 0.83) + 0.045 * chew * sin(t * 15), extend = ibex.graze[1] * Math.max(0, lower)
      const headY = neckY + (upY * cos(a) - upZ * sin(a)) * (1 + extend), headZ = neckZ + (upY * sin(a) + upZ * cos(a)) * (1 + extend)
      const hc = cos(nod), hs = sin(nod), u = cos(look), q = sin(look)
      for (const { part, offset, end, w } of track) {
        if (part === 'back') continue
        C = 1
        S = up = on = 0
        let longer = 0, head = part === 'head' ? 1 : 0
        if (part === 'spine') {
          if (!w[0]) continue
          bend(neckY, neckZ, a * w[0])
          longer = (extend * w[0]) / (long * long)
          head = w[1]
        } else if (part === 'tail') bend(ibex.dock, -0.53, (0.12 + 0.12 * sin(t * 4.2) + 0.9 * run) * (0.35 + 0.65 * w[0]))
        else if (!head) {
          const stride = phase + (part % 2) * PI + (part > 1 ? 0.84 : 0), fold = run * Math.max(-cos(stride), 0), [high, low] = ibex.joints[part > 1 ? 1 : 0]
          bend(low[0], low[1], fold * low[2] * w[2])
          bend(high[0], high[1], fold * high[2] * w[1])
          bend(ibex.hip, part > 1 ? -0.409 : 0.284, (0.66 * run * sin(stride) + (part % 2 ? 0.05 : -0.05)) * w[0])
        }
        for (let i = offset; i < end; i += 3) {
          const x = P[i], y = P[i + 1], z = P[i + 2], nx = N[i], ny = N[i + 1], nz = N[i + 2], k = longer && longer * ((y - neckY) * upY + (z - neckZ) * upZ)
          const Y = y + k * upY, Z = z + k * upZ
          let px = x, py = C * Y - S * Z + up, pz = S * Y + C * Z + on, mx = nx, my = C * ny - S * nz, mz = S * ny + C * nz
          if (head) {
            const dy = y - pollY, dz = z - pollZ, h = dy * hs + dz * hc, n = ny * hs + nz * hc
            px = mix(px, x * u + h * q, head)
            py = mix(py, headY + dy * hc - dz * hs, head)
            pz = mix(pz, headZ + h * u - x * q, head)
            mx = mix(mx, u * nx + q * n, head)
            my = mix(my, ny * hc - nz * hs, head)
            mz = mix(mz, u * n - q * nx, head)
          }
          at.array[i] = px
          at.array[i + 1] = py
          at.array[i + 2] = pz
          normal.array[i] = mx
          normal.array[i + 1] = my
          normal.array[i + 2] = mz
        }
      }
      at.needsUpdate = normal.needsUpdate = true
    },
  }
}

// { look: 'chevre' } on a sheet: it stands there, chews, and looks at whoever comes.
export function goatLook(parent, mat) {
  const { root, pose } = goat(parent, mat)
  let look = 0, lower = 0
  return {
    root, eye: pollY,
    // What hides somebody else: horns above the eyes, and a long body.
    tall: 1.46, wide: 0.3,
    pose(s) {
      root.rotation.y = s.yaw
      const ease = 1 - Math.exp(-s.dt * 5), beat = s.voice?.open || 0
      look = mix(look, clamp(s.gaze || 0, -1, 1), ease)
      lower = mix(lower, s.speed < 0.2 && !s.gaze && !s.voice && sin(s.t * 0.21) > 0.55 ? 1 : 0, ease * 0.3)
      pose({ t: s.t, lower: lower - 0.12 * beat, run: clamp(s.speed / 3), phase: s.stride * 3.1, look, chew: s.speed < 0.2 && !beat && sin(s.t * 0.37) > -0.2 ? 1 : 0 })
    },
    dispose() {
      root.removeFromParent()
      root.traverse((o) => o.geometry?.dispose())
    },
  }
}

// The gate she left with: a collar, a rope, two planks and a crossbar.
function gateOf(body, mat) {
  const b = new Batch(), gate = new Group()
  b.pipe(Array.from({ length: 19 }, (_, i) => V(0.15 * sin((i * PI) / 9), 0.86 + 0.02 * cos((i * PI) / 9), 0.29 + 0.17 * cos((i * PI) / 9))), 0.019, 0xb48a4e, CLOTH, 7)
  b.pipe([V(0.13, 0.85, 0.22), V(0.27, 0.5, -0.1), V(0.3, 0.16, -0.62), V(0.2, 0.07, -1.02)], 0.016, 0xb48a4e, CLOTH, 6)
  b.mesh(body, mat)
  for (const [z, l, tone, tilt] of [[-0.13, 0.98, 0x8c6640, 0.05], [0.12, 0.74, 0x9a7248, -0.07]]) b.place(0, 0.05, z, [0, tilt, 0.02], () => b.box(0, 0, 0, l, 0.035, 0.13, tone, 0.006, WOOD))
  b.box(-0.2, 0.09, 0, 0.09, 0.05, 0.46, 0x6f4e30, 0.008, WOOD)
  b.mesh(gate, mat)
  gate.position.set(0.18, 0, -1.2)
  body.add(gate)
  return gate
}
const veer = (a) => Math.atan2(sin(a), cos(a)), climb = 0.79, leash = 30

// A chase on foot, in three touches, for the hunt of journeyField.js. The animal
// chews until somebody comes, bolts at each touch, runs from the hero on ground it
// can really hold, and tires, so that it is always caught in the end.
//   herd: how many   gate: the first one drags hers   say: one line for each touch
const chase = ({ name, say, herd = 1, gate = false }) => (f) => {
  const { sim, p, start } = f, lead = { x: 0, y: start.y, z: 0, yaw: f.yaw + PI }, trail = [], mark = new Group()
  // floor() from the height she stands at: no roof, no void, no wall.
  const step = (x, z, y) => {
    const n = sim.floor(x, z, 0.24, y + 0.4, false, 1.8)
    return Number.isFinite(n) && Math.abs(n - y) < climb ? n : null
  }
  // Metres she can run that way, up to `far`.
  const open = (yaw, far) => {
    let y = lead.y, d = 0
    while (d < far) {
      const n = step(lead.x - sin(yaw) * (d + 0.5), lead.z - cos(yaw) * (d + 0.5), y)
      if (n === null || Math.hypot(lead.x - sin(yaw) * (d + 0.5) - start.x, lead.z - cos(yaw) * (d + 0.5) - start.z) > leash) break
      y = n
      d += 0.5
    }
    return d
  }
  lead.x = start.x
  lead.z = start.z
  // She waits a few metres away, on the side with the most room.
  const ways = Array.from({ length: 16 }, (_, i) => f.yaw + (i * PI) / 8).map((yaw) => ({ yaw, room: open(yaw, 20) - Math.abs(veer(yaw - f.yaw)) }))
  const way = ways.reduce((a, b) => (b.room > a.room ? b : a)).yaw
  for (let d = Math.min(9, open(way, 9)); d > 0; d -= 0.5) {
    const y = step(lead.x - sin(way) * 0.5, lead.z - cos(way) * 0.5, lead.y)
    if (y === null) break
    Object.assign(lead, { x: lead.x - sin(way) * 0.5, y, z: lead.z - cos(way) * 0.5 })
  }
  lead.yaw = way
  const crumbs = [{ x: lead.x, z: lead.z }]
  const beasts = Array.from({ length: herd }, () => goat(f.root, f.mat)), wood = gate && gateOf(beasts[0].body, f.mat)
  f.root.add(mark)
  f.ring(mark)
  const bodies = beasts.map(() => ({ yaw: way, phase: 0, x: 0, z: 0, speed: 0 }))
  let touch = 0, dash = 0, speed = 0, tired = 0, think = 0, goal = way, drag = 0, shy = 0, dodge = 0, dodges = 0, bored = 0
  for (let i = 12; i >= 0; i--) trail.push({ x: lead.x + sin(way) * i * 0.3, y: lead.y, z: lead.z + cos(way) * i * 0.3, yaw: way })
  // Away from the hero, or along `away`, bending round what stands in the way.
  function steer(away = Math.atan2(p.x - lead.x, p.z - lead.z)) {
    const score = (yaw) => Math.min(6, open(yaw, 6)) * 1.1 - 1.5 * Math.abs(veer(yaw - away)) - 0.5 * Math.abs(veer(yaw - lead.yaw))
    goal = [0, 0.35, -0.35, 0.7, -0.7, 1.05, -1.05, 1.5, -1.5, 2, -2, 2.6, -2.6].map((a) => away + a).reduce((a, b) => (score(b) > score(a) ? b : a))
  }
  return (dt) => {
    const t = f.clock(), near = Math.hypot(p.x - lead.x, p.z - lead.z)
    dash = Math.max(0, dash - dt)
    if (touch) tired += dt
    // She trots off once from somebody who charges at her.
    if (!touch && near < 4.5 && f.pace() > 6.2 && shy < 2 && !dash) {
      shy++
      dash = 0.55
      steer()
    }
    // Somebody who runs faster than her: she lets them come, then jumps aside.
    dodge -= dt
    if (touch && tired < 40 && !dash && dodge <= 0 && near < 3.4 && f.pace() > 6.2) {
      const away = Math.atan2(p.x - lead.x, p.z - lead.z), [a, b] = [away + 2, away - 2]
      steer(open(a, 6) + (dodges % 2) > open(b, 6) ? a : b)
      lead.yaw = goal
      speed = 13
      dash = 0.4
      dodge = 0.4 + 0.05 * ++dodges
    }
    // Left alone, she comes back to see, right up to somebody who stands still:
    // she is never lost behind a rock.
    bored = !dash && (near > 7 || bored > 7) && (bored < 7 || f.pace() < 3) ? bored + dt : 0
    const curious = bored > 7 && near > 1.2
    // Worn out, she goes back the way she came, to where it all began.
    const home = tired > 40 && !dash
    const flee = dash > 0 || (touch > 0 && !home && bored < 7 && near < (touch === 1 ? 9 : 7)), top = dash > 0 ? 12.5 : Math.max(3.4, (touch === 1 ? 9.4 : 8.2) - tired * 0.4)
    think -= dt
    if (!home && (flee || curious) && think <= 0) {
      think = 0.2
      if (dash <= 0) steer(curious && !flee ? Math.atan2(lead.x - p.x, lead.z - p.z) : undefined)
    }
    if (home) {
      while (crumbs.length > 1 && Math.hypot(crumbs.at(-1).x - lead.x, crumbs.at(-1).z - lead.z) < 0.3) crumbs.pop()
      const back = crumbs.at(-1)
      goal = Math.atan2(lead.x - back.x, lead.z - back.z)
      if (Math.hypot(back.x - lead.x, back.z - lead.z) > 0.3) lead.yaw = goal
    }
    const walks = home && Math.hypot(crumbs.at(-1).x - lead.x, crumbs.at(-1).z - lead.z) > 0.3
    speed = mix(speed, flee ? top : home ? (walks ? 2.6 : 0) : curious ? 1.9 : 0, 1 - Math.exp(-dt * (flee ? 9 : 4)))
    if (!home && (flee || curious)) lead.yaw += clamp(veer(goal - lead.yaw), -dt * 7, dt * 7)
    let left = speed * dt
    while (left > 1e-4) {
      const d = Math.min(0.25, left), x = lead.x - sin(lead.yaw) * d, z = lead.z - cos(lead.yaw) * d, y = step(x, z, lead.y)
      if (y === null || Math.hypot(x - start.x, z - start.z) > leash) {
        speed *= 0.3
        think = 0
        break
      }
      Object.assign(lead, { x, y, z })
      left -= d
      const last = trail.at(-1)
      if (!home && Math.hypot(crumbs.at(-1).x - x, crumbs.at(-1).z - z) > 0.5) {
        const seen = crumbs.findIndex((c) => Math.hypot(c.x - x, c.z - z) < 0.45)
        if (seen >= 0) crumbs.length = seen + 1
        crumbs.push({ x, z })
      }
      if (Math.hypot(last.x - x, last.z - z) > 0.15) {
        trail.push({ x, y, z, yaw: lead.yaw })
        if (trail.length > 60) trail.shift()
      }
    }
    beasts.forEach((beast, i) => {
      const m = bodies[i], at = i ? trail[Math.max(0, trail.length - 1 - i * 11)] : lead, side = i ? (i % 2 ? 0.5 : -0.5) : 0
      const x = at.x + side * cos(at.yaw), z = at.z - side * sin(at.yaw), ease = i ? 1 - Math.exp(-dt * 7) : 1
      if (!m.set) Object.assign(m, { x, z, y: at.y, set: true })
      const moved = Math.hypot(x - m.x, z - m.z) * ease
      m.x += (x - m.x) * ease
      m.y = mix(m.y, at.y, 1 - Math.exp(-dt * 14))
      m.z += (z - m.z) * ease
      m.speed = mix(m.speed, dt > 0 ? moved / dt : 0, 1 - Math.exp(-dt * 10))
      const turned = clamp(veer(at.yaw - m.yaw), -dt * 9, dt * 9), hop = dash > 0 ? (dash % 0.4) / 0.4 : 0, still = m.speed < 0.3
      m.yaw += turned
      m.phase += m.speed * dt * 2.5
      beast.root.position.set(m.x, m.y, m.z)
      beast.root.rotation.y = m.yaw
      beast.body.position.y = 0.55 * sin(hop * PI)
      beast.body.rotation.x = hop > 0 && hop < 1 ? -0.3 * cos(hop * PI) : 0
      if (!i && wood) {
        // It swings out in the turns and bounces on the stones.
        drag = mix(drag, clamp((turned / Math.max(dt, 1e-3)) * 0.2, -0.7, 0.7), 1 - Math.exp(-dt * 6))
        wood.rotation.y = drag
        wood.position.y = clamp(m.speed / 4) * 0.05 * Math.abs(sin(t * 13)) - beast.body.position.y * 0.6
      }
      const look = still ? clamp(veer(Math.atan2(m.x - p.x, m.z - p.z) - m.yaw), -1, 1) : 0
      beast.pose({ t: t + i * 2.3, run: hop > 0 ? 0.75 : clamp(m.speed / 3.4), phase: hop > 0 ? 1.1 : m.phase, look, lower: still && !touch && near > 6 && sin(t * 0.6 + i) > 0.2 ? 1 : 0, chew: still ? 1 : 0 })
    })
    // The last touch is for the piece of gate, when there is one.
    const aim = wood && touch === 2 ? { x: lead.x + 1.2 * sin(lead.yaw), y: lead.y, z: lead.z + 1.2 * cos(lead.yaw) } : lead
    mark.position.set(aim.x, aim.y, aim.z)
    if (dt > 0 && !dash && Math.hypot(p.x - aim.x, p.z - aim.z) < 1.76 + f.reach() && Math.abs(p.y - aim.y) < 2.2) {
      f.chime(mark, touch === 2 ? 622 : 440)
      if (touch === 2) return { done: true }
      touch++
      tired = 0
      dash = 0.8
      dodge = dodges = 0
      steer()
    }
    return f.bearing(mark.position, name, say[touch] + ' · ' + (touch + 1) + ' / 3')
  }
}

// What a hunt runs after when it is not the messenger bird: { proie: 'chevre' }.
export const preys = {
  chevre: chase({ name: 'Chèvre', gate: true, say: ['Approche-la en marchant', 'Elle a bondi. Coupe-lui la route', 'Attrape le bout de barrière'] }),
  troupeau: chase({ name: 'Chèvres de Gin', herd: 3, say: ['Rejoins-les en marchant', 'Elles repartent. Reste derrière elles', 'Elles fatiguent. Rejoins-les au bord'] }),
}
