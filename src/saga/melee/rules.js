// One place decides what a blow is worth. The duel resolves who touched whom,
// then asks the active rule for the final number. Only the last registered rule
// whose `active` is true applies, so two chapters can never multiply each other.
//
//   const rules = combatRules()
//   rules.use('saga', {
//     active: () => fighting,                    boolean or function, true by default
//     attack: (damage, kind, foe, { expected }) => number,   player to opponent
//     defense: (loss, hp, foe, { caught }) => number,   opponent to player. `caught`: hit
//                                                during a blow of their own
//     foe: (person) => ({ balance: 100, skill: 0.6, temper: 'mur', pace: 1, phase: false, passive: false }),
//   })
//   const stop = rules.on('break', ({ foe }) => …)
//
// `foe` is always the very object given to duel.toggle() or duel.join(), or null
// for the training shadow. Damage is not rounded here: health keeps its decimals
// and zero is a valid answer (the blow lands, the balance moves, life does not).
//
// kind of a blow of the player: light, heavy, counter, technique, ground, finish.
// The first technique of a series interrupts the opponent, who then expects the
// next ones: 'wary' says when it begins, 'unwary' when it ends ({ foe, earned },
// earned: by a parry, a dodge or a broken stance). `expected` is false for the
// first technique, with every impact it is made of, and true for the next ones.
// Somebody who helps strikes with the kind 'ally'. Their blow only says 'assist'
// ({ foe, damage, stopped }), never 'hit': the player did not do it.
export const signals = ['break', 'parry', 'evade', 'hit', 'taken', 'phase', 'finish', 'wary', 'unwary', 'assist', 'flaw']

const amount = (value, fallback) => (Number.isFinite(value) ? Math.max(0, value) : fallback)

export function combatRules() {
  const named = new Map()
  let base = {}
  const ears = Object.fromEntries(signals.map((name) => [name, new Set()]))
  const live = (rule) => (typeof rule.active === 'function' ? !!rule.active() : rule.active !== false)
  function current() {
    let found = null
    for (const rule of named.values()) if (live(rule)) found = rule
    return found
  }
  return {
    // Registering a name again replaces its rule and moves it to the end.
    use(name, rule) {
      named.delete(name)
      named.set(name, rule)
      return () => named.get(name) === rule && named.delete(name)
    },
    on(name, listener) {
      if (!ears[name]) throw new Error('Unknown combat signal: ' + name)
      ears[name].add(listener)
      return () => ears[name].delete(listener)
    },
    emit(name, detail) {
      // A listener may leave while the signal is being delivered.
      for (const listener of [...ears[name]]) listener(detail)
    },
    // What a blow is worth when no rule speaks: a group is made of lighter fighters.
    fallback(numbers) { base = numbers },
    attack(damage, kind, foe, how = {}) {
      const rule = current()
      return amount((rule?.attack ? rule : base).attack?.(damage, kind, foe, how), damage)
    },
    defense(loss, hp, foe, how) {
      const rule = current()
      return amount((rule?.defense ? rule : base).defense?.(loss, hp, foe, how), loss)
    },
    foe: (person) => current()?.foe?.(person) || {},
  }
}
