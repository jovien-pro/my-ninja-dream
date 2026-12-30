import { Box3, Matrix4, Ray, Sphere, Triangle, Vector3 } from 'three'
import { CLOTH, LEAF, SIGN, clamp } from './geo.js'

// Batch writes each beam, stall or section of roof as one run of triangles.
// Bound short runs once, in local space, so instances share the same index
// and unloaded world sectors naturally drop out of the cache.
const pages = new WeakMap()
const stride = 3 * 64

// The terrain sampler covers the relief and crater floors. SOIL is also
// used on elevated steps in Kumo, so its mesh still needs to be tested.
function solid(id) {
  return id !== LEAF && id !== 18 && id !== 19 && id <= 28
}

function blocks(g, banner) {
  const { position, pigment } = g.attributes
  const old = pages.get(g)
  const { start, count } = g.drawRange
  if (
    old &&
    old.version === position.version &&
    old.index === g.index?.version &&
    old.ink === pigment?.version &&
    old.start === start &&
    old.count === count &&
    old.banner === banner
  )
    return old.blocks
  const indices = g.index?.array,
    xyz = position.array,
    ink = pigment?.array,
    limit = Math.min(start + count, indices ? indices.length : position.count)
  const blocks = []
  for (let first = start; first < limit; first += stride) {
    const end = Math.min(limit, first + stride)
    const bounds = new Box3(),
      { min, max } = bounds
    for (let i = first; i < end; i += 3) {
      const id = ink ? ink[(indices ? indices[i] : i) * 4 + 3] : CLOTH
      if (!solid(id)) continue
      for (let j = i; j < i + 3; j++) {
        const k = (indices ? indices[j] : j) * 3
        min.x = Math.min(min.x, xyz[k])
        min.y = Math.min(min.y, xyz[k + 1])
        min.z = Math.min(min.z, xyz[k + 2])
        max.x = Math.max(max.x, xyz[k])
        max.y = Math.max(max.y, xyz[k + 1])
        max.z = Math.max(max.z, xyz[k + 2])
      }
    }
    if (banner) bounds.expandByScalar(1.3) // Wind envelope of the large banner.
    if (!bounds.isEmpty()) blocks.push({ first, end, bounds })
  }
  pages.set(g, {
    version: position.version,
    index: g.index?.version,
    ink: pigment?.version,
    start,
    count,
    banner,
    blocks,
  })
  return blocks
}

// The painted glyph on a sign is a cutout, not a solid rectangle.
// Read each used cell of the procedural 8x8 atlas only once.
const atlases = new WeakMap()
function painted(tex, u, v) {
  const image = tex?.image
  if (!image?.getContext) return true
  let atlas = atlases.get(tex)
  if (!atlas || atlas.version !== tex.version) {
    atlas = { version: tex.version, cells: [] }
    atlases.set(tex, atlas)
  }
  const x = Math.min(image.width - 1, Math.floor(clamp(u) * image.width))
  const y = Math.min(image.height - 1, Math.floor(clamp(tex.flipY ? 1 - v : v) * image.height))
  const size = image.width / 8
  const col = Math.floor(x / size),
    row = Math.floor(y / size)
  const pixels = (atlas.cells[row * 8 + col] ??= image
    .getContext('2d')
    .getImageData(col * size, row * size, size, size).data)
  return pixels[((y % size) * size + (x % size)) * 4 + 3] >= 0.42 * 255
}

// Same deformation as the dedicated flag material in life.js.
function deflect(p, uv, i, time) {
  const u = uv.getX(i),
    t = 1 - uv.getY(i)
  const f = clamp(t / 0.26)
  p.x += t * (-0.76 + 0.25 * Math.sin(5 * t - time * 2) + 0.07 * Math.sin(13 * t - time * 3))
  p.y += t * t * (0.24 + 0.17 * Math.cos(t * 4 - time * 2.3 + u * 2.71) + 0.011 * Math.cos(u * 43))
  p.z +=
    t * 0.33 * Math.cos(t * 8 + u * 2 - time * 3) +
    0.062 * Math.sin(u * 14 + t * 3 + time * 1.6) * f * f * (3 - 2 * f)
}

export function shotTrace(light, dents, player = light.u.hero.value) {
  const world = new Ray(),
    local = new Ray(),
    bound = new Sphere()
  const transform = new Matrix4(),
    inverse = new Matrix4()
  const a = new Vector3(),
    b = new Vector3(),
    c = new Vector3(),
    point = new Vector3()
  const shoulder = new Vector3(),
    boom = new Vector3(),
    weights = new Vector3(),
    root = new Vector3(),
    normal = new Vector3()
  let closest, result, lastFrame, melee

  function overlaps(sphere, matrix, extra = 0) {
    bound.copy(sphere)
    bound.radius += extra
    bound.applyMatrix4(matrix)
    const distance = a.subVectors(bound.center, world.origin).dot(world.direction)
    return distance >= -bound.radius && distance <= closest + bound.radius && world.intersectsSphere(bound)
  }

  // The fragment shader hides branches between the player and the camera.
  // Don't detonate an orb inside the invisible end of a trunk at launch.
  // The corridor is the renderer's own: a duel and a giant make it wider.
  function hiddenBranch() {
    const eye = light.u.eye.value, way = light.u.passage?.value
    shoulder.copy(player)
    shoulder.y += way?.x ?? 1.24
    boom.subVectors(eye, shoulder)
    const t = a.subVectors(point, shoulder).dot(boom) / Math.max(0.01, boom.lengthSq())
    shoulder.addScaledVector(boom, Math.min(1, Math.max(0, t)))
    return eye.distanceToSquared(point) < 1.38 ** 2 || shoulder.distanceToSquared(point) < (way?.y ?? 1.06) ** 2
  }

  function probe(g, matrix, instance, banner = false, vessel = false) {
    const index = g.index?.array
    const { position, pigment, uv, anchor } = g.attributes
    inverse.copy(matrix).invert()
    local.copy(world).applyMatrix4(inverse)
    for (const page of blocks(g, banner)) {
      if (!local.intersectsBox(page.bounds)) continue
      for (let i = page.first; i < page.end; i += 3) {
        const ia = index ? index[i] : i
        const id = pigment ? pigment.getW(ia) : CLOTH
        if (!solid(id)) continue
        const ib = index ? index[i + 1] : i + 1,
          ic = index ? index[i + 2] : i + 2
        a.fromBufferAttribute(position, ia)
        b.fromBufferAttribute(position, ib)
        c.fromBufferAttribute(position, ic)
        if (banner) {
          const time = light.u.time.value
          deflect(a, uv, ia, time)
          deflect(b, uv, ib, time)
          deflect(c, uv, ic, time)
        }
        if (!local.intersectTriangle(a, b, c, false, point)) continue
        if (id === SIGN && uv) {
          Triangle.getBarycoord(point, a, b, c, weights)
          const u = weights.x * uv.getX(ia) + weights.y * uv.getX(ib) + weights.z * uv.getX(ic)
          const v = weights.x * uv.getY(ia) + weights.y * uv.getY(ib) + weights.z * uv.getY(ic)
          if (!painted(light.u.atlas?.value, u, v)) continue
        }
        point.applyMatrix4(matrix)
        const distance = point.distanceTo(world.origin)
        if (distance >= closest) continue
        let foot
        if (id === 17) {
          if (!melee && hiddenBranch()) continue
          // A severed trunk and an uprooted tree are different cases.
          // Keep the real point of contact even when the root is known.
          if (anchor && root.fromBufferAttribute(anchor, ia).lengthSq()) foot = root.applyMatrix4(matrix)
          else if (instance) foot = root.setFromMatrixPosition(matrix)
        }
        if (!vessel && dents.excised(point.x, point.y, point.z, id, foot?.x, foot?.z, g.userData.born))
          continue
        closest = distance
        result.copy(point)
        // Preserve the struck face for the particle system. Transform all
        // three corners so non-uniformly scaled instances have a true normal.
        Triangle.getNormal(a.applyMatrix4(matrix), b.applyMatrix4(matrix), c.applyMatrix4(matrix), normal)
        if (normal.dot(world.direction) > 0) normal.negate()
        const face = (result.surface ??= { normal: new Vector3() })
        face.normal.copy(normal)
        face.material = id
        face.color = pigment && (pigment.getX(ia) << 16) | (pigment.getY(ia) << 8) | pigment.getZ(ia)
      }
    }
  }

  function visit(o) {
    if (!o.isMesh || !o.material.visible) return
    const banner = o.userData.banner
    if (o.material !== light.mat && !banner) return
    const g = o.geometry
    if (g.attributes.soilKind) return // Continuous relief from terrain.js
    if ((!g.attributes.pigment && !(banner && g.attributes.uv)) || !g.drawRange.count) return
    if (!g.boundingSphere) g.computeBoundingSphere()
    if (!o.isInstancedMesh) {
      if (overlaps(g.boundingSphere, o.matrixWorld, banner ? 1.3 : 0)) {
        if (banner) trace.moving = true
        probe(g, o.matrixWorld, false, banner)
      }
      return
    }
    if (!o.boundingSphere) o.computeBoundingSphere()
    if (!overlaps(o.boundingSphere, o.matrixWorld)) return
    for (let i = 0; i < o.count; i++) {
      o.getMatrixAt(i, transform)
      transform.premultiply(o.matrixWorld)
      if (overlaps(g.boundingSphere, transform)) probe(g, transform, true)
    }
  }

  function visitBanner(o) {
    if (!o.userData.banner || !o.visible) return
    o.updateWorldMatrix(true, false)
    visit(o)
  }

  // Segment endpoints and all reported hits are in the current origin.
  function trace(from, to, closeCombat = false) {
    melee = closeCombat
    trace.moving = false
    closest = from.distanceTo(to)
    if (closest < 1e-6) return null
    result = new Vector3()
    world.origin.copy(from)
    world.direction.subVectors(to, from).normalize()
    const length = closest
    // A long shot can reach an unloaded district. Resolve only blocks
    // crossed by the segment, using the original geometry for the hit.
    light.village?.along(world, length)
    // Streaming can reposition a sector before the next renderer pass.
    // Update once per firing frame, even when several clones shoot at once.
    if (lastFrame !== light.u.time.value) {
      light.staticWorld.updateMatrixWorld()
      lastFrame = light.u.time.value
    }
    light.staticWorld.traverseVisible(visit)
    if (light.vessels?.visible) {
      for (const node of light.vessels.children) {
        const boat = node.userData.hull
        if (!node.visible || !boat?.visible || node.userData.sinking) continue
        boat.updateWorldMatrix(true, false)
        const g = boat.geometry
        if (!g.boundingSphere) g.computeBoundingSphere()
        if (!overlaps(g.boundingSphere, boat.matrixWorld, 3)) continue
        trace.moving = true
        probe(g, boat.matrixWorld, false, false, true)
      }
    }
    // The moving banner is outside the shadow-baked world. Only opt in
    // marked meshes, whether attached to the scene or the local FX group.
    for (const child of light.staticWorld.parent?.children || []) {
      if (!child.visible || child === light.staticWorld || child === light.actors) continue
      visitBanner(child)
      if (child.isGroup) child.children.forEach(visitBanner)
    }
    return closest < length ? result : null
  }
  return trace
}
