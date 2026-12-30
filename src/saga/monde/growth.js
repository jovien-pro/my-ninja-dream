// Grades and levels are earned by effects anywhere: compare instead of listening.
// Dressing the hero again ends the duel in progress, so a grade or a level won in
// the middle of a fight, a trial, a war, an exam or a conversation waits for calm.
import { levelOf } from '../rules.js'
import { apply } from '../state.js'
import { promotions } from '../combat/index.js'

export function growth(save, { calm, wear, rank, rise }) {
  const now = () => ({ grade: save.rank, level: levelOf(save.xp).level })
  let worn = now(), told = now()
  // Right before a fight begins, which a scene can start by itself.
  function dress() {
    const { grade, level } = now()
    if (grade <= worn.grade && level <= worn.level) return false
    worn = { grade, level }
    wear()
    return true
  }
  return {
    get level() { return now().level },
    dress,
    // New clothes or techniques from the satchel.
    refit() {
      worn = { grade: -1, level: 0 }
      if (calm()) dress()
    },
    // The end of a fight has already said it.
    said(level) { told.level = Math.max(told.level, level) },
    update() {
      // What a grade hands over, once, even in a save older than this rule.
      for (let r = 0; r <= save.rank; r++) {
        if (save.flags['dotation.' + r]) continue
        save.flags['dotation.' + r] = true
        apply(save, promotions[r])
      }
      if (!calm()) return
      dress()
      const { grade, level } = now(), before = told
      told = { grade, level }
      if (grade > before.grade) rank(grade)
      if (level > before.level) rise(level)
    },
  }
}
