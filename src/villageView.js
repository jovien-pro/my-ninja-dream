import { Box3 } from 'three'
import { seedGeometry, Batch, V, GLASS, ROOF, WOOD, tint } from './geo.js'

// From across the village, keep the same lot, paint, roof, storey count
// and tree crowns. A whole block then fits in one draw. No random calls:
// the next lot and its collision surfaces must be identical on every device.
export function skylineHouse(b, x, z, angle, w, d, h, floors, radius, rise, wall, roof) {
  b.place(x, 0, z, angle, () => {
    const n = radius ? 12 : 4
    if (radius) {
      b.lathe(0, 0, 0, [[0, radius], [h, radius]], wall, 0, n)
      b.lathe(0, h, 0, [[0, radius + 0.6], [0.85, radius], [1.1, radius * 0.81]], roof, ROOF, n)
    } else {
      b.box(0, h / 2, 0, w, h, d, wall)
      const a = w / 2 + 0.68, r = d / 2 + 0.68, e = Math.max(0.58, a - r * 0.6)
      const ridge = (x, y, z) => [V(-x, y, z), V(x, y, z), V(x, y, -z), V(-x, y, -z)]
      b.skin([ridge(a, h, r), ridge(e, h + rise, 0.04)], roof, ROOF, false)
      b.box(0, h, 0, 2 * a, 0.21, 2 * r, tint(roof, 0.65), 0, WOOD)
    }
    for (let i = 0; i < n; i++) {
      const across = i % 2 ? d : w
      const length = radius ? radius * Math.sin(Math.PI / n) * 0.72 : across * 0.33
      const depth = radius ? radius * Math.cos(Math.PI / n) : (i % 2 ? w : d) / 2
      b.place(0, 0, 0, i * 2 * Math.PI / n + (radius ? Math.PI / n : 0), () => {
        for (let j = 0; j < floors; j++) {
          const y = h * (j + 0.36) / floors, z = depth + 0.05
          b.face(V(-length, y, z), V(length, y, z), V(length, y + 1.28, z), V(-length, y + 1.28, z), 0x384652, GLASS)
        }
      })
    }
  })
}

// Project all corners of the block onto a solid vertical wall. Both
// horizontal and vertical extents must fit, including a margin for wind.
// A wall behind the camera or cutting through the block never qualifies.
export function hiddenByWall(eye, bounds, z, left, right, height) {
  const d = z - eye.z
  const near = (d < 0 ? bounds.max.z : bounds.min.z) - eye.z
  const far = (d < 0 ? bounds.min.z : bounds.max.z) - eye.z
  if (Math.abs(d) < 0.5 || (d < 0 ? near >= d : near <= d)) return false
  const a = d / near, b = d / far
  const x = bounds.min.x - eye.x, X = bounds.max.x - eye.x
  const y = bounds.min.y - eye.y, Y = bounds.max.y - eye.y
  return eye.x + x * (x < 0 ? a : b) > left && eye.x + X * (X > 0 ? a : b) < right &&
    eye.y + y * (y < 0 ? a : b) > 0.08 && eye.y + Y * (Y > 0 ? a : b) < height
}

export function villageView(home, material, mobile, buildLot = null) {
  const districts = new Map(), blocks = [], hidden = []
  function district(col, row) {
    const key = Math.floor((col + 8) / 2) + 10 * Math.floor((row + 7) / 2)
    return section(key)
  }
  function section(key) {
    let block = districts.get(key)
    if (!block) {
      block = { batch: new Batch(true), streets: [], extras: [], lots: [] }
      districts.set(key, block)
    }
    return block
  }
  function finish() {
    for (const { batch, streets, extras, lots } of districts.values()) {
      const proxy = batch.mesh(home, material)
      const bounds = new Box3()
      for (const mesh of [proxy, ...streets]) {
        mesh.geometry.computeBoundingBox()
        bounds.union(mesh.geometry.boundingBox)
      }
      proxy.visible = false
      proxy.raycast = () => {}
      // Include overhangs, roof tanks, signs and the breeze in the bounds.
      bounds.expandByScalar(lots.length ? 3 : 0.2)
      if (lots.length) bounds.max.y += 6
      blocks.push({ proxy, streets, extras, lots, bounds, far: false, cooldown: 0 })
    }
    districts.clear()
  }
  const at = V(), hit = V()
  function load(block) {
    const saved = seedGeometry(0)
    try {
      for (const { col, row } of block.lots) buildLot(col, row, block)
      for (const mesh of block.extras) mesh.visible = false
    } finally {
      seedGeometry(saved)
    }
  }
  function release(meshes) {
    for (const mesh of meshes) {
      mesh.removeFromParent()
      mesh.geometry.dispose()
    }
    meshes.length = 0
  }
  // Prefetch one block at a time outside the collision window. After a
  // teleport the landing area must be complete before the first step.
  const radius = mobile ? 48 : 68
  let lastX = Infinity, lastZ = Infinity, visible = false, pending = false
  function update(x, z) {
    if (!buildLot) return
    const active = home.visible
    const moved = (x - lastX) ** 2 + (z - lastZ) ** 2
    if (!pending && visible === active && (!active || moved < 1)) return
    const arrived = !visible || moved > 20 ** 2
    const leaving = !active && visible && mobile
    lastX = x
    lastZ = z
    visible = active
    pending = false
    let built = false
    at.set(x, 2, z)
    for (const block of blocks) {
      if (!block.lots.length) continue
      const d = active ? block.bounds.distanceToPoint(at) : Infinity
      if (d > radius + 14 && active && block.cooldown > 0) {
        block.cooldown--
        pending = true
      } else if (d > radius + 14) {
        release(block.streets)
        release(block.extras)
        block.cooldown = 0
      } else if (d < radius && !block.streets.length) {
        if (built && !arrived && d > 32) pending = true
        else {
          load(block)
          built = true
        }
      }
      if (d <= radius + 14) block.cooldown = 0
      for (const mesh of block.extras) {
        const c = mesh.geometry.boundingSphere.center
        mesh.visible = (x - c.x) ** 2 + (z - c.z) ** 2 < 33 ** 2
      }
    }
    // Retain CPU relief for the return trip. Static buffers can be
    // uploaded again on demand after the previous city has been released.
    if (leaving) for (const mesh of home.children) mesh.geometry?.dispose()
  }
  function along(ray, length) {
    if (!buildLot || !home.visible) return
    for (const block of blocks) {
      if (!block.lots.length) continue
      const bounds = block.bounds
      if (bounds.distanceToPoint(ray.origin) > length) continue
      if (!bounds.containsPoint(ray.origin) &&
          (!ray.intersectBox(bounds, hit) || ray.origin.distanceToSquared(hit) > length * length)) continue
      // Consecutive rays in a single ranged attack can cross the same lot.
      block.cooldown = 20
      if (!block.streets.length) load(block)
      pending = true
    }
  }
  // Selection lasts only for rendering. Outside these passes the full
  // meshes remain available to climbing, attacks, destruction and aiming.
  function select(eye, fast) {
    const threshold = fast ? 64 : mobile ? 88 : 108
    for (const block of blocks) {
      const limit = block.lots.length ? radius : threshold
      const far = !block.streets.length || block.bounds.distanceToPoint(eye) > limit - (block.far ? 6 : 0)
      block.far = far
      if (!far) continue
      block.proxy.visible = true
      for (const mesh of block.streets) mesh.visible = false
    }
  }
  function occlude(eye) {
    if (eye.z <= 145 || eye.y >= 11.7) return
    for (const { bounds, streets, proxy, far } of blocks) {
      // The mountain perspective shader displaces geometry north of -87.
      if (bounds.min.z < -87) continue
      if (!hiddenByWall(eye, bounds, 145, -151, -24.1, 11.7) &&
          !hiddenByWall(eye, bounds, 145, 24.1, 151, 11.7) &&
          !hiddenByWall(eye, bounds, 136, -16.9, -9.9, 13.2) &&
          !hiddenByWall(eye, bounds, 136, 9.9, 16.9, 13.2)) continue
      if (far) proxy.visible = false
      else for (const mesh of streets) {
        mesh.visible = false
        hidden.push(mesh)
      }
    }
  }
  function restore() {
    for (const block of blocks) {
      if (!block.far) continue
      block.proxy.visible = false
      for (const mesh of block.streets) mesh.visible = true
    }
    for (const mesh of hidden) mesh.visible = true
    hidden.length = 0
  }
  return { district, section, finish, update, along, select, occlude, restore, home }
}
