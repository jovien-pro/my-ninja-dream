// Somebody speaks in the middle of a duel. The duel is held; the person of the
// street, who has a face and lips, stands exactly where the fighter is, then
// gives the place back.
//   sides: [{ id, actor, person }]    actor: of actors.js, or none; person: given to the duel
//   fighters()                        those of the duel, { person, pos, body, standing, human }
export function parley(sides, fighters, hero) {
  const fighterOf = (side) => fighters()?.find((f) => f.person === side.person)
  let back = []
  return {
    // Where to look for an opponent who has no body in the street.
    spot(id) {
      const side = sides.find((s) => s.id === id && !s.actor), f = side && fighterOf(side)
      return f ? { x: f.pos.x, y: f.pos.y, z: f.pos.z, eye: f.body?.eye ?? 1.6 } : null
    },
    open() {
      this.close()
      for (const side of sides) {
        const { actor } = side, f = actor && fighterOf(side), body = f?.body
        if (!body) continue
        const kept = { ...actor.p }, { yaw } = actor
        // Fallen, or changed into a beast: the camera only needs the place.
        const shown = f.standing && f.human !== false
        // Followed on every frame: someone caught in the air comes down first.
        actor.driven = {
          get x() { return f.pos.x }, get y() { return f.pos.y }, get z() { return f.pos.z },
          get yaw() { const h = hero(); return Math.atan2(f.pos.x - h.x, f.pos.z - h.z) },
        }
        Object.assign(actor.p, { x: f.pos.x, y: f.pos.y, z: f.pos.z })
        actor.unseen = !shown
        if (shown) body.root.visible = false
        back.push(() => {
          actor.driven = null
          Object.assign(actor.p, kept)
          actor.yaw = yaw
          actor.unseen = true
          if (shown && f.body === body) body.root.visible = true
        })
      }
    },
    close() {
      for (const run of back.splice(0)) run()
    },
  }
}
