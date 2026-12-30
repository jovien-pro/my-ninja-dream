import { Group } from 'three'
import { V, tint, sin, cos, PI, CLOTH, GOLD, LEAF, STONE } from '../../../geo.js'
import { breeds, herdBody } from '../../../fauna.js'
import { cosy } from './decor.js'

const breed = breeds.find((x) => x.goat)
const [neckY, neckZ] = breed.neck, [pollY, pollZ] = breed.poll, reachY = pollY - neckY, reachZ = pollZ - neckZ, reach = Math.hypot(reachY, reachZ)

// The goat of the carillon. Same body as the wild ones, with a pose of her own:
// she chews, hiccups and looks at whoever feeds her.
export function goat(s, p) {
  const root = new Group(), { geometry, track } = herdBody(breed, s.mat, root)
  root.position.set(p.x, p.y, p.z)
  s.root.add(root)
  const rest = geometry.attributes.position.array.slice(), restN = geometry.attributes.normal.array.slice(), at = geometry.attributes.position, normal = geometry.attributes.normal
  // A red collar and its brass bell, carried by the neck.
  const collar = s.prop((b) => {
    b.pipe(Array.from({ length: 25 }, (_, i) => V(0.142 * sin((i * PI) / 12), 0, 0.05 + 0.2 * cos((i * PI) / 12))), 0.021, 0xb5301f, CLOTH, 7)
    b.lathe(0, -0.05, 0.262, [[-0.045, 0.05], [-0.03, 0.05], [0.02, 0.032], [0.045, 0.008]], 0xf0b545, GOLD, 12)
  }, { x: 0, y: 0, z: 0 }, 0, root)
  // The end of rope still hanging from her mouth.
  const noodle = s.prop((b) => b.pipe([V(0, 0, 0), V(0.02, -0.12, 0.05), V(-0.02, -0.34, 0.06), V(0.03, -0.55, 0.02)], 0.017, 0xcfa45c, CLOTH, 6), { x: 0, y: 0, z: 0 }, 0, root)
  noodle.visible = false
  let phase = 0, speed = 0, yaw = 0, goal = null, hop = 0, chew = 0, eye = 0
  const g = {
    p: root.position, root, noodle,
    get yaw() { return yaw },
    look(q) { yaw = Math.atan2(q.x - root.position.x, q.z - root.position.z) },
    walk(to, pace = 2.4) { goal = { x: to.x, z: to.z, pace } },
    stop() { goal = null },
    hiccup() { hop = 1 },
    chew(seconds) { chew = seconds },
    get busy() { return !!goal },
    step(dt, t) {
      let want = 0
      if (goal) {
        const dx = goal.x - root.position.x, dz = goal.z - root.position.z, gap = Math.hypot(dx, dz)
        if (gap < 0.06) goal = null
        else {
          want = Math.min(goal.pace, gap * 3)
          yaw = Math.atan2(dx, dz)
          root.position.x += (dx / gap) * Math.min(gap, speed * dt)
          root.position.z += (dz / gap) * Math.min(gap, speed * dt)
          root.position.y = s.floor(root.position.x, root.position.z, p.y + 0.5)
        }
      }
      speed += (want - speed) * (1 - Math.exp(-dt * 7))
      phase += speed * dt * 3.1
      hop = Math.max(0, hop - dt * 2.4)
      chew = Math.max(0, chew - dt)
      const turn = Math.atan2(sin(yaw - root.rotation.y), cos(yaw - root.rotation.y))
      root.rotation.y += turn * (1 - Math.exp(-dt * 6))
      const jump = sin(Math.min(1, (1 - hop) * 1.6) * PI) * (hop > 0 ? 1 : 0)
      root.position.y = p.y + 0.22 * jump
      eye += (0.22 * sin(t * 0.7) - eye) * dt * 2
      pose(t, chew > 0 ? 0.25 + 0.06 * sin(t * 17) : -0.25 * jump, Math.min(1, speed / 3), eye)
    },
  }
  // Same joints as wildlife.js, without the slope under each foot.
  function pose(t, lower, flight, look) {
    const a = lower * breed.graze[0] + 0.07 * sin(t * 1.9) - flight * 0.1, nod = 0.7 * lower + 0.07 * cos(t * 3), extend = breed.graze[1] * Math.max(0, lower)
    const headY = neckY + (reachY * cos(a) - reachZ * sin(a)) * (1 + extend), headZ = neckZ + (reachY * sin(a) + reachZ * cos(a)) * (1 + extend)
    const hc = cos(nod), hs = sin(nod), u = cos(look), q = sin(look)
    let C = 1, S = 0, up = 0, on = 0
    const turn = (y, z, angle) => {
      const e = cos(angle), f = sin(angle), dy = up - y, dz = on - z
      up = y + e * dy - f * dz
      on = z + f * dy + e * dz
      const next = e * C - f * S
      S = f * C + e * S
      C = next
    }
    for (const { part, offset, end, w } of track) {
      if (part === 'back') continue
      C = 1
      S = up = on = 0
      let longer = 0, blend = part === 'head' ? 1 : 0
      if (part === 'spine') {
        turn(neckY, neckZ, a * w[0])
        longer = (extend * w[0]) / (reach * reach)
        blend = w[1]
      } else if (part === 'tail') turn(breed.dock, -0.53, (0.3 + 0.3 * sin(t * 6)) * (0.35 + 0.65 * w[0]))
      else if (part !== 'head') {
        const stride = phase + (part % 2) * PI + (part > 1 ? 0.84 : 0), swing = flight * Math.max(-cos(stride), 0), [upper, lowJoint] = breed.joints[part > 1 ? 1 : 0]
        turn(lowJoint[0], lowJoint[1], swing * lowJoint[2] * w[2])
        turn(upper[0], upper[1], swing * upper[2] * w[1])
        turn(breed.hip, part > 1 ? -0.409 : 0.284, (sin(stride) * flight * 0.6 + (part % 2 ? 1 : -1) * 0.05) * w[0])
      }
      for (let i = offset; i < end; i += 3) {
        let Y = rest[i + 1], Z = rest[i + 2]
        const X = rest[i], y0 = Y, z0 = Z, nx = restN[i], ny = restN[i + 1], nz = restN[i + 2]
        if (longer) {
          const k = longer * ((Y - neckY) * reachY + (Z - neckZ) * reachZ)
          Y += k * reachY
          Z += k * reachZ
        }
        let px = X, py = C * Y - S * Z + up, pz = S * Y + C * Z + on, mx = nx, my = C * ny - S * nz, mz = S * ny + C * nz
        if (blend) {
          const dy = y0 - pollY, dz = z0 - pollZ, h = dy * hs + dz * hc, k = ny * hs + nz * hc, r = 1 - blend
          px = r * px + blend * (X * u + h * q)
          py = r * py + blend * (headY + dy * hc - dz * hs)
          pz = r * pz + blend * (headZ + h * u - X * q)
          mx = r * mx + blend * (u * nx + q * k)
          my = r * my + blend * (ny * hc - nz * hs)
          mz = r * mz + blend * (u * k - q * nx)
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
    collar.position.set(0, neckY + (headY - neckY) * 0.52, neckZ + (headZ - neckZ) * 0.52)
    collar.rotation.x = Math.atan2(headZ - neckZ, headY - neckY)
    noodle.position.set(0.2 * q, headY - 0.13, headZ + 0.2)
    noodle.rotation.z = 0.25 * sin(t * 9)
  }
  pose(0, 0, 0, 0)
  geometry.boundingSphere = null
  geometry.computeBoundingSphere()
  geometry.boundingSphere.radius += 0.8
  return g
}

// Hatched too early or too late, depending on whom you ask. It keeps the cap.
export function chick(s, p) {
  const g = s.prop((b) => {
    const fluff = (i, j) => tint(0xffd75a, 0.9 + 0.2 * ((i * 7 + j * 3) % 5) / 5)
    b.ball(0, 0.115, -0.01, 0.092, 0.088, 0.108, fluff, CLOTH, 14)
    b.ball(0, 0.225, 0.055, 0.068, 0.066, 0.066, fluff, CLOTH, 13)
    b.lathe(0, 0.216, 0.112, [[-0.018, 0.001], [0, 0.022], [0.012, 0.001]], 0xf08a2c, STONE, 6, (q) => (q.z += 0.02))
    for (const x of [-1, 1]) {
      b.ball(0.05 * x, 0.24, 0.093, 0.013, 0.016, 0.01, 0x1a1420, GOLD, 8)
      b.ball(0.053 * x, 0.246, 0.101, 0.005, 0.005, 0.004, 0xffffff, STONE, 5)
      b.ball(0.093 * x, 0.125, -0.02, 0.022, 0.05, 0.066, 0xffc83c, CLOTH, 8)
      b.pipe([V(0.035 * x, 0.05, 0), V(0.037 * x, 0.006, 0.006)], 0.008, 0xf08a2c, LEAF, 5)
      for (const k of [-0.4, 0, 0.4]) b.pipe([V(0.037 * x, 0.007, 0.006), V(0.037 * x + 0.03 * sin(k), 0.006, 0.006 + 0.036 * cos(k))], 0.006, 0xf08a2c, LEAF, 5)
    }
    b.place(0, 0.135, 0.03, [0.12, 0, 0.14], () => cosy(b), 0.52)
  }, p)
  return g
}
