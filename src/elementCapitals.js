import { craft } from './elementCraft.js'
import { kiri } from './elementMist.js'
import { ame } from './elementRain.js'
import { suna } from './elementSand.js'

// Keep the capital's geometry independent of the order of previous trips.
export function elementCapital(parent, mat, site, solids) {
  const style = site.style || site.id
  const art = craft(parent, mat, solids, { kiri: 5769, ame: 48538, suna: 8806 }[style])
  art.workshops = parent.userData.workshops = []
  const spawn = { kiri, ame, suna }[style](art)
  art.flush(true)
  return spawn
}
