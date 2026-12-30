// A game saved before the steps of a quest changed goes on at the right place.
//
// For each quest, one list for each version given out in which its steps changed,
// oldest first. A list has one entry for each step the quest had before:
//   7      the same step, now at place 7: what was already found there is kept
//   [7]    that step is gone: the player goes on at step 7, from its beginning
// Lists already given out never change: a new version adds one.
export const moved = {
  // Deux voleurs de cuivre passent la digue juste avant le banc de Tetsu.
  'ame.ronde': [[0, 1, 2, 4, 5, 6]],
  // Le stade : le duel de Tomoe, le forfait et le duel d'Isao tiennent dans une seule épreuve.
  'coeur.maitre': [[0, 1, 2, 3, 4, 5, 6, [7], [7], [7], 8, 9, 10]],
}

// The version of a quest is the number of times its steps changed. The save keeps
// it as `v`, absent for the first one.
export const edition = (id) => moved[id]?.length ?? 0

// Puts one quest of a save at its place in today's story. True when something moved.
export function resume(id, s, steps) {
  const from = s.v ?? 0, lists = (moved[id] ?? []).slice(from)
  if (!lists.length) return false
  for (const list of lists) {
    const now = list[Math.min(s.step, list.length - 1)], same = Number.isInteger(now), to = same ? now : now[0]
    const lived = new Map(list.flatMap((n, i) => (Number.isInteger(n) ? [[n, i]] : [])))
    // A step added before this place was never lived: nobody may follow from it.
    if (s.skipped) s.skipped = Array.from({ length: to }, (_, n) => n).filter((n) => !lived.has(n) || s.skipped.includes(lived.get(n)))
    s.step = to
    if (!same) {
      s.found = []
      delete s.joined
      delete s.won
    }
  }
  s.v = edition(id)
  s.step = Math.min(s.step, steps.length - 1)
  return true
}
