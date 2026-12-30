// The HUD follows the duel's simulation clock, including pauses and hit stop.
// Only lost HP counts. A plunge has two damage events but one scored strike.
export function comboCounter() {
  let current = null, remaining = 0, window = 0, serial = 0, best = 0
  function reset() {
    current = null
    remaining = best = 0
  }
  function finish(seconds = 0.62) {
    if (!current || current.ended) return
    current.ended = true
    current.fraction = 0
    remaining = seconds
  }
  function tick(dt) {
    if (!current) return
    remaining -= dt
    if (remaining <= 0) {
      if (current.ended) current = null
      else finish()
    } else if (!current.ended) current.fraction = remaining / window
  }
  function hit(damage, name, kind) {
    if (damage <= 0) return
    const continuing = current && !current.ended
    const landing = continuing && kind === 'ground' && current.kind === 'slam'
    const hits = (continuing ? current.hits : 0) + (landing ? 0 : 1)
    if (!landing) serial++
    best = Math.max(best, hits)
    current = {
      hits, name, kind, best, serial, ended: false, fraction: 1,
      damage: damage + (continuing ? current.damage : 0),
    }
    classify(kind)
  }
  // An ascending strike only becomes a launcher once the clearance test passes.
  function classify(kind) {
    current.kind = kind
    remaining = window = kind === 'launch' ? 1.65 : kind === 'air' ? 1.05 : kind === 'slam' ? 1.35 : 0.95
  }
  return { reset, finish, tick, hit, classify, get value() { return current } }
}

// A fresh backward input can deflect one blow. Holding it after the first
// few frames absorbs chip damage until three close contacts break the guard.
export function defense() {
  let back, holding, age, recovery, tension, strain, broken, recoil, counter, stun
  function reset() {
    back = holding = false
    age = 1
    recovery = tension = strain = broken = recoil = counter = stun = 0
  }
  reset()
  function update(dt, retreating, ready) {
    const decay = (timer) => Math.max(0, timer - dt)
    recovery = decay(recovery)
    tension = decay(tension)
    broken = decay(broken)
    recoil = decay(recoil)
    counter = decay(counter)
    stun = decay(stun)
    if (!tension) strain = 0
    holding = retreating && ready && !broken && !stun
    age = holding && !back && !recovery ? 0 : holding ? age + dt : 1
    if (holding && !back) recovery = 0.38
    back = retreating
  }
  function parry() {
    counter = 0.64
    strain = 0
    age = 1
  }
  function block() {
    if (!holding) return ''
    recoil = 0.19
    if (age < 0.135) {
      parry()
      return 'parry'
    }
    tension = 1.35
    if (++strain < 3) return 'guard'
    holding = false
    strain = 0
    broken = 0.66
    return 'break'
  }
  function hit(seconds) {
    counter = recoil = 0
    holding = false
    stun = Math.max(stun, seconds)
  }
  return {
    reset, update, block, parry, hit,
    consume() {
      if (!counter) return false
      counter = 0
      return true
    },
    get guarding() { return holding },
    get parryWeight() { return recoil / 0.19 },
    get riposte() { return counter },
    get stun() { return stun },
    get guardBreak() { return broken },
  }
}
