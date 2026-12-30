import { caves } from './saga/liberte/grottes.js'
import { garden, remnants, island, tower } from './landmarkTrails.js'
import { compound, arena, train } from './landmarkCompounds.js'
import { turtle, cave } from './landmarkCaves.js'
import { studio } from './landmarkKit.js'
import { ravine } from './landmarkGuardians.js'
import { bridge } from './landmarkCivil.js'
import { forest, toad } from './landmarkWilderness.js'
const builders = {
  valley: ravine,
  statue: ravine,
  falls: ravine,
  waterfall: ravine,
  battle: remnants,
  crater: remnants,
  ruins: remnants,
  tower,
  island,
  garden,
  temple: compound,
  fort: compound,
  snow: compound,
  shrine: compound,
  arena,
  train,
  bridge,
  forest,
  toad,
  turtle,
  lair: cave,
  serpent: cave,
}
export function landmark(parent, mat, site, solids) {
  const start = parent.children.length,
    firstSolid = solids.length
  const S = studio(parent, mat, site, solids)
  const spawn = builders[site.style](S)
  if (site.id === 'training') caves(S, solids)
  S.flush()
  // The Konoha road reaches the forest from the north.
  if (site.id === 'death') {
    for (const obj of parent.children.slice(start)) obj.rotation.y += Math.PI
    for (const body of solids.slice(firstSolid)) {
      body.x *= -1
      body.z *= -1
    }
    spawn.x *= -1
    spawn.z *= -1
    spawn.yaw += Math.PI
  }
  return spawn
}
