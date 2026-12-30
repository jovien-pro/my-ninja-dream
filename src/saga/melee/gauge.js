import { clamp } from '../../geo.js'

// Balance is what a guard, a parry or a clean blow really attacks. It comes back
// when a fighter is left alone, and slowly when they are hurt. At zero they drop
// to one knee: every blow counts more and a decisive strike becomes possible.
export const kneel = 2.35
export const settings = { rest: 1.5, rate: 8.5, tired: 0.42 }

export function gauge(options = {}) {
  const { rest, rate, tired } = { ...settings, ...options }
  let max = 100,
    value = 100,
    calm = 0,
    left = 0,
    total = kneel
  return {
    reset(full = 100) {
      max = Math.max(1, full)
      value = max
      calm = left = 0
    },
    set({ value: v, max: m }) {
      if (m > 0) max = m
      if (v >= 0) value = Math.min(max, v)
      if (value > 0) left = 0
    },
    // Returns true on the blow that breaks the stance.
    strike(n, seconds = kneel) {
      if (left > 0 || !(n > 0)) return false
      value = Math.max(0, value - n)
      calm = rest
      if (value > 0) return false
      left = total = seconds
      return true
    },
    // The knee stays down at least this long: a decisive blow is on its way.
    hold(seconds) {
      if (left > 0) left = Math.max(left, seconds)
    },
    // Standing up again gives a full gauge: a stance is never broken twice in a row.
    recover() {
      left = 0
      value = max
      calm = 0
    },
    restore(n) {
      if (!left) value = Math.min(max, value + n)
    },
    // Returns true on the frame the fighter stands up on their own.
    update(dt, vigour = 1, steady = 1) {
      if (left > 0) {
        left = Math.max(0, left - dt)
        if (left) return false
        this.recover()
        return true
      }
      calm -= dt
      if (calm < 0) value = Math.min(max, value + rate * steady * (tired + (1 - tired) * clamp(vigour)) * Math.min(dt, -calm))
      return false
    },
    get value() { return value },
    get max() { return max },
    get part() { return value / max },
    get broken() { return left > 0 },
    get left() { return left },
    // 0 when the knee touches the ground, 1 when the fighter is up again.
    get progress() { return left > 0 ? 1 - left / total : 1 },
  }
}
