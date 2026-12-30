// Élan: the reward for fighting well rather than for fighting long. Varied blows,
// parries and dodges raise it, being hit costs a third. Full, it is spent in one
// assault. The four words are what the player reads next to the combo counter.
export const words = ['', 'Vif', 'Précis', 'Éclatant', 'Légendaire']
export const steps = [0, 22, 46, 72, 100]

export function flow() {
  let value = 0,
    calm = 0,
    serial = 0
  const recent = []
  function add(n) {
    const before = value
    value = Math.min(100, value + n)
    calm = 4.2
    if (before < 100 && value === 100) serial++
  }
  return {
    reset() {
      value = calm = 0
      recent.length = 0
    },
    // The same blow again is worth a quarter of a new one.
    blow(name, weight = 1) {
      const seen = recent.filter((n) => n === name).length
      recent.push(name)
      if (recent.length > 6) recent.shift()
      add((3.4 * weight) / (1 + seen))
    },
    add,
    lose(share = 0.34) {
      value *= 1 - share
      recent.length = 0
    },
    spend() {
      if (value < 100) return false
      value = 0
      calm = 0
      recent.length = 0
      return true
    },
    update(dt) {
      calm = Math.max(0, calm - dt)
      // Full, it waits for its moment.
      if (!calm && value < 100) value = Math.max(0, value - 4.5 * dt)
    },
    get value() { return value },
    get full() { return value >= 100 },
    get serial() { return serial },
    get rank() {
      let i = 0
      while (i < 4 && value >= steps[i + 1]) i++
      return i
    },
    get word() { return words[this.rank] },
  }
}
