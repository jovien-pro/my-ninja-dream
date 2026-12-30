import { iwa } from './stoneIwa.js'
import { workshop } from './stoneWorkshop.js'
import { geology } from './stoneTerrain.js'
import { kumo } from './stoneKumo.js'
export function stoneCapital(parent, mat, site, solids) {
  const S = geology(workshop(parent, mat, site, solids))
  const spawn = site.style === 'iwa' ? iwa(S) : kumo(S, parent, mat)
  S.flush()
  return spawn
}
