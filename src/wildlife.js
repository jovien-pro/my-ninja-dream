import { Group, Mesh } from 'three'
import { cos, sin, TAU, clamp } from './geo.js'
import { sample, hash } from './relief.js'
import { breeds, herdBody } from './fauna.js'

// The inhabitants of the meadows use a separate, very small articulated
// rig. Keep the whole coat in a single draw, including legs and antlers.
function herdAnimal(variant, material) {
  const breed = breeds[variant]
  const { geometry: geo, track } = herdBody(breed, material, new Group())
  const xyz = geo.attributes.position.array
  const normals = geo.attributes.normal.array
  const [neckY, neckZ] = breed.neck,
    [pollY, pollZ] = breed.poll,
    hipY = breed.hip
  const reachY = pollY - neckY,
    reachZ = pollZ - neckZ,
    reach = Math.hypot(reachY, reachZ)
  // Carpus and fetlock in front, stifle and hock behind.
  const joints = breed.joints
  // 2D affine transform of a ring in the side plane: y' = c y - s z + v, z' = s y + c z + w.
  let c = 1,
    s = 0,
    v = 0,
    w = 0
  function turn(y, z, angle) {
    const a = cos(angle),
      b = sin(angle)
    const V = v - y,
      W = w - z
    v = y + a * V - b * W
    w = z + b * V + a * W
    const C = a * c - b * s
    s = b * c + a * s
    c = C
  }
  return () => {
    const g = geo.clone(),
      mesh = new Mesh(g, material)
    mesh.name = breed.name
    g.computeBoundingSphere()
    g.boundingSphere.radius += 1
    const dst = g.attributes.position.array,
      norm = g.attributes.normal.array
    function pose(t, lower, flight, phase, eye, legs) {
      const a = lower * breed.graze[0] + 0.089 * sin(t * 1.91) - flight * 0.12
      const nod = 0.71 * lower + 0.086 * cos(t * 3)
      // The neck lengthens while grazing, so that the lips come down to the grass.
      const extend = breed.graze[1] * lower
      const headY = neckY + (reachY * cos(a) - reachZ * sin(a)) * (1 + extend),
        headZ = neckZ + (reachY * sin(a) + reachZ * cos(a)) * (1 + extend)
      const hc = cos(nod),
        hs = sin(nod),
        u = cos(eye),
        q = sin(eye)
      for (const { part, offset, end, w: follow } of track) {
        if (part === 'back') continue
        c = 1
        s = v = w = 0
        let stretch = 1,
          longer = 0,
          blend = part === 'head' ? 1 : 0
        if (part === 'spine') {
          if (!follow[0]) continue
          turn(neckY, neckZ, a * follow[0])
          longer = (extend * follow[0]) / (reach * reach)
          blend = follow[1]
        } else if (part === 'tail') {
          // The white flag goes up as soon as the animal bolts.
          turn(breed.dock, -0.53, (0.09 + 0.12 * sin(t * 4.2) + 1.35 * flight) * (0.35 + 0.65 * follow[0]))
        } else if (part !== 'head') {
          const stride = phase + (part % 2) * 3.14159 + (part > 1 ? 0.84 : 0)
          // The foot folds while it comes forward and carries while it goes back.
          const swing = flight * Math.max(-cos(stride), 0),
            [upper, low] = joints[part > 1 ? 1 : 0]
          turn(low[0], low[1], swing * low[2] * follow[2])
          turn(upper[0], upper[1], swing * upper[2] * follow[1])
          turn(hipY, part > 1 ? -0.409 : 0.284, (sin(stride) * flight * 0.66 + (part % 2 ? 1 : -1) * 0.056) * follow[0])
          stretch = 1 - (legs[part] / hipY) * follow[0]
        }
        for (let i = offset; i < end; i += 3) {
          const X = xyz[i]
          let Y = xyz[i + 1],
            Z = xyz[i + 2]
          const nx = normals[i],
            ny = normals[i + 1],
            nz = normals[i + 2]
          const oy = Y,
            oz = Z
          if (longer) {
            const k = longer * ((Y - neckY) * reachY + (Z - neckZ) * reachZ)
            Y += k * reachY
            Z += k * reachZ
          }
          let px = X,
            py = hipY + (c * Y - s * Z + v - hipY) * stretch,
            pz = s * Y + c * Z + w
          let mx = nx,
            my = c * ny - s * nz,
            mz = s * ny + c * nz
          if (blend) {
            const dy = oy - pollY,
              dz = oz - pollZ,
              h = dy * hs + dz * hc,
              k = ny * hs + nz * hc,
              r = 1 - blend
            px = r * px + blend * (X * u + h * q)
            py = r * py + blend * (headY + dy * hc - dz * hs)
            pz = r * pz + blend * (headZ + h * u - X * q)
            mx = r * mx + blend * (u * nx + q * k)
            my = r * my + blend * (ny * hc - nz * hs)
            mz = r * mz + blend * (u * k - q * nx)
          }
          dst[i] = px
          dst[i + 1] = py
          dst[i + 2] = pz
          norm[i] = mx
          norm[i + 1] = my
          norm[i + 2] = mz
        }
      }
      g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true
    }
    return { mesh, pose }
  }
}

export function wildlife(light, land) {
  const active = new Map(),
    templates = new Map(),
    group = new Group()
  light.actors.add(group)
  let lastX,
    lastZ,
    last = 0
  const span = 44
  const clear = (x, z) => Math.abs(land.floorAt(x, z, 0.81) - land.height(x, z)) < 0.083
  function fill(i, j) {
    const key = i + ':' + j
    if (active.has(key)) return
    const herd = []
    active.set(key, { i, j, herd })
    const seed = hash(i - 131, j + 691)
    if (seed < 0.34) return
    const u = (i + 0.18 + hash(i, j) * 0.64) * span,
      v = (j + 0.21 + hash(j + 31, i) * 0.6) * span
    const s = sample(u, v)
    if (s.urban || s.water || s.margin < 9 || s.shore < 9 || s.bank < 20) return
    const high = ['alpine', 'snow', 'desert', 'volcanic', 'cloud'].includes(s.biome)
    for (let n = 0; n < (high ? 2 : seed > 0.71 ? 3 : 2); n++) {
      const x = u + 10 * (hash(j * 19, i + n) - 0.5),
        z = v + 9 * (hash(i - 4, j + n) - 0.5)
      const location = sample(x, z)
      if (location.road < 4.2 || location.water || location.shore < 6 || !clear(x, z)) continue
      const base = land.height(x, z)
      if (
        Math.max(Math.abs(base - land.height(x + 0.68, z)), Math.abs(base - land.height(x, z + 0.68))) > 0.257
      )
        continue
      herd.push({
        x,
        z,
        scale: (0.79 + 0.33 * hash(i + n, j - 6)) * (high ? 0.871 : 1),
        variant: high ? 1 : n === 0 ? 2 : 0,
        angle: TAU * hash(i * 15, j + n),
        speed: 0,
        run: 0,
        seed: TAU * hash(j + n, i + 1),
        alert: 0,
        lastPose: -1,
        legs: [0, 0, 0, 0],
      })
    }
  }
  return function (t, p, origin) {
    const dt = clamp(t - last, 0, 0.05)
    last = t
    const x = p.x + origin.x,
      z = p.z + origin.z,
      i = Math.floor(x / span),
      j = Math.floor(z / span)
    if (i !== lastX || j !== lastZ) {
      lastX = i
      lastZ = j
      for (const [key, q] of active)
        if (Math.abs(q.i - i) > 2 || Math.abs(q.j - j) > 2) {
          for (const v of q.herd)
            if (v.rig) {
              group.remove(v.rig.mesh)
              v.rig.mesh.geometry.dispose()
            }
          active.delete(key)
        }
      for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) fill(i + a, j + b)
    }
    for (const entry of active.values())
      for (const animal of entry.herd) {
        const o = animal,
          dx = o.x - x,
          dz = o.z - z,
          d = Math.hypot(dx, dz)
        if (d > 57) {
          if (o.rig) o.rig.mesh.visible = false
          continue
        }
        if (!o.rig) {
          if (!templates.has(o.variant)) templates.set(o.variant, herdAnimal(o.variant, light.mat))
          o.rig = templates.get(o.variant)()
          group.add(o.rig.mesh)
        }
        const { mesh, pose } = o.rig
        mesh.visible = true
        o.alert += ((d < 12 ? 1 : 0) - o.alert) * (1 - Math.exp(-dt * 5.7))
        const fleeing = d < 7.4 || (o.speed > 1.3 && d < 14)
        o.speed += ((fleeing ? 5.67 : 0) - o.speed) * (1 - Math.exp(-dt * 3.35))
        if (o.speed > 0.09) {
          const a = Math.atan2(dx, dz) - o.angle
          o.angle += Math.atan2(sin(a), cos(a)) * clamp(7.43 * dt)
          const u = o.x + sin(o.angle) * o.speed * dt,
            v = o.z + cos(o.angle) * o.speed * dt
          const s = sample(u, v)
          if (
            !s.water &&
            s.shore > 4 &&
            s.margin > 3 &&
            clear(u, v) &&
            Math.abs(land.height(u, v) - land.height(o.x, o.z)) < 0.25
          ) {
            o.x = u
            o.z = v
          } else {
            o.speed = 0
            o.angle += 1.3
          }
          o.run += o.speed * dt * 2.5
        }
        const flight = o.speed / 5.67,
          base = land.height(o.x, o.z)
        mesh.position.set(
          o.x - origin.x,
          base - origin.y + flight * (0.106 + 0.103 * cos(o.run * 2)),
          o.z - origin.z,
        )
        mesh.rotation.y = o.angle
        mesh.scale.setScalar(o.scale * clamp((57 - d) / 7))
        if (o.speed < 0.05 && t - o.lastPose < (d < 18 ? 0.033 : 0.106)) continue
        o.lastPose = t
        for (let index = 0; index < 4; index++) {
          const a = (index % 2 ? -0.094 : 0.094) * o.scale,
            b = (index > 1 ? -0.409 : 0.284) * o.scale
          const y = land.height(
            o.x + a * cos(o.angle) + b * sin(o.angle),
            o.z + b * cos(o.angle) - a * sin(o.angle),
          )
          o.legs[index] = clamp((y - base) / o.scale, -0.197, 0.197) * (1 - flight)
        }
        const q = t + o.seed
        const turn = Math.atan2(-dx, -dz) - o.angle
        const lower = (1 - o.alert) * clamp(0.511 + 0.68 * sin(q * 0.895) + 0.13 * cos(q * 3.65))
        pose(
          q,
          lower,
          flight,
          o.run,
          (1 - o.alert) * sin(q * 0.96) * 0.35 +
            o.alert * clamp(Math.atan2(sin(turn), cos(turn)), -0.98, 0.98),
          o.legs,
        )
      }
  }
}
