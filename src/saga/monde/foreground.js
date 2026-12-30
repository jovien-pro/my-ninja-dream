// While somebody talks, no passer-by walks between the camera and the faces.
// Only the ordinary people of the street leave, for the time of the picture: the
// named characters (`character`) and the people of the story always stay.
// `dueling` is the game's own way to hide somebody and to stop their walk; the
// villagers of dailyLife.js have no such flag and ask `env.arena` instead.
const { hypot, tan, abs, max, PI } = Math
export function foreground(env) {
  const away = new Set()
  let shot = null, eye = null
  // `extra`: how far behind the one who speaks the picture must stay clear.
  const inWay = (q, extra) => {
    const x = q.x - shot.x, z = q.z - shot.z, d = x * shot.fx + z * shot.fz, aside = abs(x * shot.fz - z * shot.fx)
    if (abs((q.y || 0) - shot.y) > 3 || d < -0.6) return false
    // A shopkeeper stays behind the counter unless they hide the face itself.
    if (q.vendor) return d < shot.depth - 0.4 && aside < 0.75
    return d < shot.depth + extra && aside < max(0, d) * shot.wide + 0.8
  }
  const arena = (q) => !!shot && inWay(q, 1.5)
  const back = (all) => {
    for (const person of away) if (all || !inWay(person, 4.5)) {
      person.dueling = false
      away.delete(person)
    }
  }
  return {
    // Every frame of a conversation, once the camera is placed. `framed`: the feet
    // of the one who is filmed.
    update(camera, look, framed) {
      const p = camera.position, n = hypot(look.x - p.x, look.z - p.z) || 1
      const cut = !eye || hypot(p.x - eye.x, p.z - eye.z) > 0.6
      eye = { x: p.x, z: p.z }
      shot = { x: p.x, z: p.z, y: framed.y || 0, fx: (look.x - p.x) / n, fz: (look.z - p.z) / n, wide: tan(camera.fov * PI / 360) * camera.aspect }
      shot.depth = max(0.8, (framed.x - p.x) * shot.fx + (framed.z - p.z) * shot.fz)
      // Someone who left comes back at a cut only: nobody appears in the picture.
      if (cut) back(false)
      env.arena ||= arena
      for (const list of [env.people, env.guests])
        for (const person of list ?? []) {
          if (person.character || person.dueling || !Number.isFinite(person.x) || !inWay(person, cut ? 4.5 : 0.5)) continue
          person.dueling = true
          away.add(person)
        }
    },
    clear() {
      if (!shot) return
      back(true)
      shot = eye = null
      if (env.arena === arena) env.arena = null
    },
    get away() { return away },
  }
}
