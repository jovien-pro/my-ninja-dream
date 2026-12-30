// How the candidates cross the village: on foot in the street, in long leaps up
// to the roofs, over the lanes, and down again. No map needed: they look a few
// strides ahead, like the player does.
const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const dessus = 60

export function coureur(st, a, { bond = 11.5, chute = 9 } = {}) {
  let attente = 0, colle = 0, cote = 1
  const haut = (x, z) => st.floor(x, z, dessus)
  function appel(d, x, z, cible) {
    // The best landing in front: as far as useful, neither too high nor too low.
    const p = a.p, max = Math.min(10.5, Math.max(3, flat(p, cible)))
    let best = null
    for (const biais of [0, 0.35 * cote, -0.35 * cote, 0.8 * cote]) {
      const c = Math.cos(biais), s = Math.sin(biais), dx = x * c - z * s, dz = x * s + z * c
      for (let r = max; r >= 2.6; r -= 0.9) {
        const q = { x: p.x + dx * r, z: p.z + dz * r }, y = haut(q.x, q.z)
        if (y - p.y > bond || p.y - y > chute) continue
        // Not on the very edge of a roof.
        if (y > 2 && [[0.6, 0], [-0.6, 0], [0, 0.6], [0, -0.6]].some(([u, v]) => haut(q.x + u, q.z + v) < y - 1.6)) continue
        const note = r - Math.abs(y - cible.y) * 0.35 - Math.abs(biais) * 2
        if (!best || note > best.note) best = { note, x: q.x, y, z: q.z }
      }
      if (best) break
    }
    return best
  }
  return {
    // To call every frame. Returns the distance left on the ground.
    vers(q, vitesse, dt, stop = 0.5) {
      const p = a.p, cible = { x: q.x, y: q.y ?? st.floor(q.x, q.z, 0), z: q.z }, d = flat(p, cible)
      if (a.enAir || a.etourdi) return d
      attente -= dt
      const dy = cible.y - p.y
      if (d < stop && Math.abs(dy) < 1.2) {
        a.halte()
        return d
      }
      const ux = (cible.x - p.x) / (d || 1), uz = (cible.z - p.z) / (d || 1)
      a.vers(cible, vitesse, { stop: Math.min(stop, 0.4) })
      colle = a.bloque > 0.12 ? colle + dt : Math.max(0, colle - dt)
      if (attente > 0) return d
      const devant = st.floor(p.x + ux * 1.15, p.z + uz * 1.15, p.y), mur = haut(p.x + ux * 1.15, p.z + uz * 1.15)
      const bute = (devant - p.y < 0.75 && mur - p.y > 0.75 && st.floor(p.x + ux * 1.15, p.z + uz * 1.15, p.y + 0.9) > p.y + 0.75) || colle > 0.1
      const vide = p.y - devant > 1.4, monte = dy > 1.4 && d < 9.5
      if (monte && d < 10.5) {
        attente = 0.35
        a.saute(cible)
      } else if (bute || vide) {
        const but = appel(d, ux, uz, cible)
        attente = 0.3
        if (but) a.saute(but)
        else if (vide) a.saute({ x: p.x + ux * 3, y: st.floor(p.x + ux * 3, p.z + uz * 3, p.y), z: p.z + uz * 3 })
        else {
          cote = -cote
          a.saute({ x: p.x - uz * cote * 3 - ux, z: p.z + ux * cote * 3 - uz, y: haut(p.x - uz * cote * 3 - ux, p.z + ux * cote * 3 - uz) })
        }
        colle = 0
      }
      return d
    },
  }
}
