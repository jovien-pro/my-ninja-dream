// The ordinary people of the street: walkers, travellers, shopkeepers. A war
// may send them away for a while. The named characters (`character`) and the
// people of the story never leave with them.
// `dueling` is the game's own way to hide somebody and to stop their walk.
export function passers(env) {
  const away = new Set()
  let empty = false
  return {
    show(on = true) {
      empty = !on
      // Read by dailyLife.js, whose villagers have no such flag.
      env.deserted = empty
      if (!on) return this.update()
      for (const person of away) person.dueling = false
      away.clear()
    },
    // Every frame: streets are loaded, with new people, as the hero moves.
    update() {
      if (!empty) return
      for (const person of env.people || []) {
        if (person.character || person.dueling) continue
        person.dueling = true
        away.add(person)
      }
    },
    get empty() { return empty },
  }
}
