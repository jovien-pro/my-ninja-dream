import { Group, Matrix4, InstancedMesh } from 'three'
import { V, TAU, clamp } from './geo.js'
import { sample, noise, hash } from './relief.js'
import { understory } from './understory.js'
import { trailLitter } from './trailLitter.js'

// A sliding square of small patches, anchored to the ground in absolute
// coordinates. Separate from the large visual terrain tiles so a bend in
// the path can be richly planted without drawing an entire forest of grass.
export function verges(root, material, height) {
  const canopy = new Group(),
    cells = new Map(),
    types = new Map()
  root.add(canopy)
  const scatter = trailLitter(canopy, material, height)
  let lastX, lastZ
  const side = 10
  function fill(i, j, short = false) {
    const beds = new Map()
    const X = i * side,
      Z = j * side
    const center = sample(X + 5, Z + 5)
    if (center.shore < -10 || (center.margin < -22 && !center.urban)) return []
    if (center.urban && (center.dist < 100 || (center.site?.kind === 'leaf' && center.dist < 204))) return []
    let state = (hash(X + (short ? 532 : 49), Z - 298) * 4294967295) | 0
    function rnd() {
      return ((state = Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296
    }
    const matrix = new Matrix4()
    const dry = center.biome === 'desert' || center.biome === 'volcanic'
    const winter = center.biome === 'snow'
    const chips = winter
      ? 'shale'
      : center.biome === 'desert'
        ? 'ochre'
        : center.biome === 'volcanic'
          ? 'basalt'
          : 'grit'
    const stone = dry || winter || center.biome === 'alpine' || center.site?.style === 'iwa'
    function plant(type, x, z, scale, stretch = 1) {
      let list = beds.get(type)
      if (!list) beds.set(type, (list = []))
      matrix
        .makeRotationY(rnd() * TAU)
        .scale(V(scale, scale * stretch, scale))
        .setPosition(x, height(x, z) - 0.014, z)
      // Lay small ground-hugging clumps on the same slope as their roots.
      if (type === chips || type === 'tuft' || type === 'straw') {
        const sx = 2 * (height(x + 0.25, z) - height(x - 0.25, z)),
          sz = 2 * (height(x, z + 0.25) - height(x, z - 0.25))
        const e = matrix.elements
        e[1] = sx * e[0] + sz * e[2]
        e[9] = sx * e[8] + sz * e[10]
      }
      list.push(matrix.clone())
    }
    if (!short)
      for (let q = 0; q < 55; q++) {
        const x = X + rnd() * side,
          z = Z + rnd() * side
        const s = sample(x, z)
        if (s.shore < 1 || s.water || (s.margin < -7 && !s.urban)) continue
        const lane = s.road
        if (s.urban) {
          if (
            s.dist < 115 ||
            (s.site?.kind === 'leaf' && s.dist < 198) ||
            s.city > 0.73 ||
            lane < 3.1 ||
            (s.dist < 196 && s.site?.style !== 'iwa')
          )
            continue
          if (rnd() < 0.42) continue
        }
        const depth = noise(x, z, 3.8) * 0.67 + noise(x - 6, z + 8, 15) * 0.33
        const d = lane + depth * 0.89
        const f = rnd()
        if (lane > 3.64 && depth > 0.367 && !s.urban) {
          const wet = s.bank < 16.83 || s.biome === 'marsh' || s.biome === 'rain'
          const stand = winter
            ? 'rime'
            : dry
              ? 'yucca'
              : wet
                ? 'reed'
                : s.biome === 'plains'
                  ? 'millet'
                  : s.biome === 'alpine' || s.biome === 'cloud'
                    ? 'heather'
                    : null
          if (
            stand &&
            f < (winter ? 0.063 : dry ? 0.086 : wet ? 0.31 : s.biome === 'plains' ? 0.309 : 0.185)
          ) {
            plant(stand, x, z, 0.49 + 0.68 * rnd(), 0.82 + 0.64 * rnd())
            continue
          }
        }
        if (lane < 2.8 || d < 2.77 || winter || (dry && rnd() < 0.63)) {
          if (f < (d < 1.6 ? 0.054 : 0.25)) plant(chips, x, z, 0.24 + rnd() ** 2 * 0.72)
          continue
        }
        const nearTrack = d < 4.64
        const well = nearTrack ? 0.22 : 0
        const k = clamp(0.19 + depth * 0.92 + well)
        if (rnd() > k) continue
        const scale = (0.39 + 0.74 * rnd()) * (0.6 + 0.79 * k)
        const h = 0.63 + 0.56 * rnd()
        if (f < 0.032 && !dry && depth > 0.51 && lane > 3.1) plant('fern', x, z, scale * 0.93)
        else if (f < 0.093 && !stone && depth > 0.465) plant('blossoms', x, z, 0.78 + rnd() * 0.6)
        else if (f < 0.15 || (stone && rnd() < 0.55)) plant(chips, x, z, 0.45 + 1.12 * rnd())
        else if (f < 0.183 && lane > 4.5 && depth > 0.55)
          plant(stone ? 'brush' : 'bramble', x, z, scale * 0.91)
        else {
          const count = dry ? 1 : 1 + Math.floor((depth * depth + well) * 5)
          for (let v = 0; v < count; v++)
            plant(
              dry ? 'brush' : 'sedge',
              x + 0.27 * v * (rnd() - 0.5),
              z + 0.21 * v * (rnd() - 0.5),
              scale * (1 - 0.087 * v),
              h,
            )
        }
      }
    // Short, wind-responsive grasses bridge the spaces between the taller
    // clumps. Preserve the two worn wheel tracks through the middle.
    if (short && !winter && !center.urban && center.margin > 5) {
      for (let q = 0; q < 66; q++) {
        const x = X + rnd() * side,
          z = Z + rnd() * side
        const s = sample(x, z)
        if (s.shore < 1 || s.water || s.urban || s.margin < 0 || s.road < 1.85) continue
        const cover = noise(x + 11, z - 5, 2.77)
        const shoulder = s.road < 3.96
        if (rnd() > (dry ? 0.19 : shoulder ? 0.88 : 0.51) * (0.37 + cover)) continue
        const scale = (0.57 + rnd() * 0.718) * (s.road < 2.66 ? 0.636 : 1)
        plant(dry ? 'straw' : 'tuft', x, z, scale, 0.761 + rnd() * 0.541)
      }
    }
    return beds
  }
  // Combine visible patches into a single draw per species.
  function update(x, z, rebuild) {
    scatter(x, z, rebuild)
    const X = Math.floor(x / side),
      Z = Math.floor(z / side)
    if (!rebuild && X === lastX && Z === lastZ) return
    lastX = X
    lastZ = Z
    for (const [id, cell] of cells)
      if (rebuild || Math.max(Math.abs(cell.i - X), Math.abs(cell.j - Z)) > 4) cells.delete(id)
    const all = new Map()
    function gather(items) {
      for (const [type, group] of items) {
        if (!all.has(type)) all.set(type, [])
        all.get(type).push(...group)
      }
    }
    for (let i = X - 4; i <= X + 4; i++)
      for (let j = Z - 4; j <= Z + 4; j++) {
        const id = i * 1000000 + j
        if (!cells.has(id)) cells.set(id, { i, j, items: fill(i, j) })
        const cell = cells.get(id)
        gather(cell.items)
        if (Math.abs(i - X) <= 2 && Math.abs(j - Z) <= 2) gather((cell.fine ??= fill(i, j, true)))
      }
    for (const obj of types.values()) obj.visible = false
    for (const [type, instances] of all) {
      let obj = types.get(type)
      if (!obj || obj.instanceMatrix.count < instances.length) {
        if (obj) {
          canopy.remove(obj)
          obj.dispose()
        }
        obj = new InstancedMesh(
          obj?.geometry ?? understory(type, material),
          material,
          Math.ceil(instances.length * 1.35),
        )
        obj.name = 'Lisière · ' + type
        types.set(type, obj)
        canopy.add(obj)
      }
      obj.visible = true
      obj.count = instances.length
      obj.position.set(X * side, 0, Z * side)
      const local = new Matrix4()
      for (let i = 0; i < instances.length; i++) {
        local.copy(instances[i])
        local.elements[12] -= obj.position.x
        local.elements[14] -= obj.position.z
        obj.setMatrixAt(i, local)
      }
      obj.instanceMatrix.needsUpdate = true
      obj.computeBoundingSphere()
    }
  }
  return update
}
