import { elevation, random2 } from './cityPlans.js'
import { sites } from './geography.js'
import { mass, quarrySign } from './rockLanes.js'
import { sections, wardSign } from './wardHomes.js'
import { words } from './ink.js'

// Keep the room behind each shop in step with the sign painted on its façade.
const businesses = {
  一楽: 'ramen', ラーメン: 'ramen', 麺: 'ramen', うどん: 'ramen', 食事処: 'ramen',
  茶: 'tea', 団子: 'tea', 団子屋: 'tea', 甘味: 'tea', 氷: 'tea',
  宿: 'inn', 湯: 'inn', 酒: 'inn', 焼肉: 'inn',
  忍具: 'forge', 花: 'garden', 森: 'garden', 薬: 'clinic',
  道場: 'dojo', 忍: 'dojo', 学: 'library', 風: 'home', 葉: 'home',
}
const unmarked = ['home', 'inn', 'home', 'library', 'tea', 'garden', 'home', 'dojo']
const halls = {
  school: 'academy', court: 'office', hospital: 'clinic', fan: 'dojo', arena: 'dojo',
  shrine: 'garden', garden: 'garden', bath: 'inn', forge: 'forge', kiln: 'forge',
  sky: 'office', spire: 'office', light: 'library', mill: 'shop',
  bazaar: 'shop', artisan: 'forge', fish: 'shop',
}

// Store one approach per building alongside the non-colliding map data.
// The distance is to the outer step, including any projecting shop counter.
export function doorway(solids, x, z, yaw, depth, kind, name, y = 0) {
  const doors = (solids.doors ??= [])
  doors.push({ x, z, yaw, depth, kind, name, y })
}

// A few façades in the original towns abut other buildings (e.g. the east
// side of the Hokage tower). Don't advertise a threshold inside a wall.
const townDoors = new WeakMap()
function blocked(door, solids) {
  const x = door.x + 0.35 * Math.sin(door.yaw)
  const z = door.z + 0.35 * Math.cos(door.yaw)
  return solids.some((o) => {
    if (o.h < door.y + 2 || o.column || o.surface || o.deck) return false
    const dx = x - o.x, dz = z - o.z
    if (o.round) return dx * dx + dz * dz < o.w * o.w
    const c = Math.cos(o.a || 0), s = Math.sin(o.a || 0)
    return Math.abs(dx * c - dz * s) < o.w && Math.abs(dx * s + dz * c) < o.d
  })
}

// Update together with the local collision grid, independent of the order in
// which streets stream in. No calls to the geometry generator's random stream.
export function loadedDoors(plan, core, blocks) {
  if (!plan) return []
  const town = sites.indexOf(plan.site)
  function entrance(x, z, yaw, depth, type, name, y) {
    // Two-metre cells pack each city into 12 bits per axis around its origin.
    const address = (town * 4096 + 2048 + Math.round(x / 2)) * 4096 + 2048 + Math.round(z / 2)
    const seed = random2(address, 0) * 4294967296
    const kind = typeof type === 'number'
      ? businesses[words[type]] ?? 'shop'
      : type ?? unmarked[seed % unmarked.length]
    return { x: x + Math.sin(yaw) * depth, z: z + Math.cos(yaw) * depth, yaw, y, kind, seed, name }
  }
  if (!townDoors.has(core)) {
    const entries = (core.doors ?? [])
      .map((o) => entrance(o.x, o.z, o.yaw, o.depth, o.kind, o.name, o.y))
      .filter((d) => !blocked(d, core))
    townDoors.set(core, { entries, cliffs: core.filter((o) => o.column && o.low === undefined) })
  }
  const { entries, cliffs } = townDoors.get(core)
  const doors = entries.slice()
  function local(o, depth, kind, name, stair) {
    const door = entrance(o.x, o.z, o.a, depth, kind, name, o.y)
    // At the valley boundary some houses are hidden inside the Hokage rock.
    // Elsewhere the approach may be uphill or downhill from the plot centre.
    if (cliffs.some((rock) => rock.column(door.x, door.z, door.y + 1.86) > door.y + 1.75)) return
    door.y = stair ?? elevation(plan, door.x, door.z)
    doors.push(door)
  }
  for (const o of blocks) {
    if (o.kind === 'house') {
      if (plan.style === 'iwa') {
        // In the quarry the footprint changes to a triangle sampler near the
        // player. Use the fixed radius and top stair for both levels of detail.
        const { radius, plinth } = mass(o.num)
        const depth = o.k * (radius + 0.6)
        local(o, depth, quarrySign(o.num), undefined, o.y + o.ky * plinth)
      } else {
        if (sections(plan)[o.num].plinth) continue
        local(o, o.d + 0.38, wardSign(o.num))
      }
    } else if (halls[o.kind]) {
      const district = plan.districts.find((d) => d.tx === o.x && d.tz === o.z)
      const flowers = plan.site.id === 'konoha' && o.kind === 'bazaar'
      const depth = o.d + (o.kind === 'arena' ? 1.24 : 0.85)
      local(o, depth, flowers ? 'garden' : halls[o.kind], district?.name)
    }
  }
  return doors
}
