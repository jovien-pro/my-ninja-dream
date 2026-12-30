// What a great trial falls back on while it is being built, or when it breaks.
export const older = {
  toits: 'race', infiltration: 'stealth', filature: 'stealth', convoi: 'escort', siege: 'defend', tempete: 'hunt', guerre: 'defend', examen: 'race',
  enquete: 'scrolls', sanctuaire: 'seal', tournoi: 'mudra', banquet: 'ramen', fantome: 'echo', carillon: 'echo',
}
export const lessons = { 1: 'mudra', 2: 'hunt' }

// A short exercise runs 38 m straight ahead (src/journeyField.js). Looks for the
// side, from the one asked on, where that lane is open: no wall, no drop. Where
// none is (a yard, a quay), the longest one, with everything brought closer.
const long = 38, wide = 2.2
export function heading(sim, start, yaw) {
  let best = { yaw, scale: 0.4 }, most = 0
  for (let k = 0; k < 16; k++) {
    const side = yaw + Math.ceil(k / 2) * (k % 2 ? 1 : -1) * (Math.PI / 8), sn = Math.sin(side), cs = Math.cos(side)
    let open = long
    for (const lane of [0, -wide, wide]) {
      let y = start.y, d = 1
      for (; d <= open; d++) {
        const l = lane * Math.min(1, d / 6), top = sim.floor(start.x - sn * d + cs * l, start.z - cs * d - sn * l, 0.24, y + 0.6, false, 1.8)
        if (!(Math.abs(top - y) < 1.1)) break
        y = top
      }
      open = d - 1
      if (open <= most) break
    }
    if (open >= long) return { yaw: side, scale: 1 }
    if (open > most) most = open, (best = { yaw: side, scale: Math.max(0.4, (open - 0.5) / long) })
  }
  return best
}
