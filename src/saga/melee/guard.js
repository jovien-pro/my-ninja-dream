// The player's defence. A fresh press turns a blow aside, a held guard absorbs it
// for a price, and nothing holds for ever. The names of the old defence are kept.
export const parryWindow = 0.165
export const counterTime = 0.78

export function playerGuard() {
  let held, holding, age, recovery, calm, stamina, broken, recoil, counter, counterMax, stun, source
  function reset() {
    held = holding = false
    age = 1
    recovery = calm = broken = recoil = counter = stun = 0
    counterMax = counterTime
    stamina = 100
    source = ''
  }
  reset()
  const drop = (timer, dt) => Math.max(0, timer - dt)
  function open(kind, seconds = counterTime) {
    counter = counterMax = seconds
    source = kind
  }
  return {
    reset,
    update(dt, wants, ready, automatic = false) {
      recovery = drop(recovery, dt)
      broken = drop(broken, dt)
      recoil = drop(recoil, dt)
      counter = drop(counter, dt)
      stun = drop(stun, dt)
      calm -= dt
      if (calm < 0) stamina = Math.min(100, stamina + (holding ? 9 : 26) * Math.min(dt, -calm))
      holding = (wants || automatic) && ready && !broken && !stun
      // The press itself is timed, even at the very end of the player's own
      // blow. Tapping fast must not turn everything aside: a new press only
      // parries when the previous one is far enough behind.
      if (wants && !held) {
        age = recovery ? 1 : 0
        recovery = 0.36
      } else age += dt
      held = wants
    },
    // cost: what the blow takes from the guard. Returns '', 'parry', 'guard', 'break'.
    block(cost = 26, parryable = true) {
      if (!holding) return ''
      recoil = 0.2
      // Cover after releasing a button cannot inherit its parry window.
      if (held && parryable && age < parryWindow) {
        this.parry()
        return 'parry'
      }
      calm = 1.05
      stamina -= cost
      if (stamina > 0) return 'guard'
      holding = false
      stamina = 45
      broken = 0.86
      return 'break'
    },
    // An answered blow gives the next one back immediately: a string can be
    // turned aside blow by blow by someone who keeps the rhythm.
    parry(kind = 'parry') {
      open(kind)
      stamina = Math.min(100, stamina + 22)
      recovery = 0
      age = 1
    },
    open,
    hit(seconds) {
      counter = recoil = 0
      holding = false
      stun = Math.max(stun, seconds)
    },
    shatter(seconds = 0.86) {
      holding = false
      stamina = 45
      broken = seconds
    },
    release() {
      stun = broken = 0
    },
    consume() {
      if (!counter) return ''
      counter = 0
      return source
    },
    get guarding() { return holding },
    get automatic() { return holding && !held },
    get parryWeight() { return recoil / 0.2 },
    get riposte() { return counter },
    get source() { return counter ? source : '' },
    get window() { return counter / counterMax },
    get stun() { return stun },
    get guardBreak() { return broken },
    get stamina() { return stamina },
  }
}
