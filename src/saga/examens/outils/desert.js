// Whoever leaves the street for the time of an exam. `dueling` is the game's own
// way to hide somebody and to stop their walk, and others use it too: a duel, a
// conversation, the story when it gives somebody a body of its own. Each gives
// back those it has hidden itself, and nobody else: we never touch a person who
// is hidden already, and we take over the moment they are let go.
export function absents(st, liste, rend = null) {
  const partis = new Set()
  const chasse = () => { for (const p of liste()) if (p && !p.dueling) { p.dueling = true; partis.add(p) } }
  chasse()
  return st.add({
    update: chasse,
    clear() {
      for (const p of partis) {
        p.dueling = false
        rend?.(p)
      }
      partis.clear()
    },
  })
}
// The exams that stand on a ground of their own, far above the village: nobody of
// the village belongs there. The street of the game puts each of its people on the
// highest floor it finds under them, and that floor is ours: a guard who watches
// the stadium would hang in the middle of our sky. They all leave for that time,
// named or not, and come back where they were, on the ground of the village.
export function desert(st) {
  const env = st.game.env
  return absents(st, () => [...(env?.people ?? []), ...(env?.guests ?? [])], (p) => {
    const o = env?.leaf ? { x: 0, z: 0 } : env?.origin ?? { x: 0, z: 0 }
    // Someone the game created during the exam was put on our floor.
    if (Number.isFinite(p.x) && p.y > 100) p.y = st.floor(p.x + o.x, p.z + o.z, 60)
  })
}
