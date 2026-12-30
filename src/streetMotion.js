// Nearby walkers move at display cadence. Further away, split the work
// between frames and keep fractional time instead of rounding every interval
// up to the next whole frame. Returning to a route always draws the first pose.
export function poseClock(seed) {
  const offset = (seed * 0.61803398875) % 1
  let last
  return (time, hz = 0) => {
    const elapsed = time - last
    if (hz && elapsed >= 0 && Math.floor(time * hz + offset) === Math.floor(last * hz + offset)) return 0
    last = time
    return elapsed >= 0 ? Math.min(0.1, Math.max(0.001, elapsed)) : 1 / 60
  }
}

const angle = a => Math.atan2(Math.sin(a), Math.cos(a))
const smooth = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x)

// Follow the shortest arc, including through ±π. A new conversation can
// point almost exactly behind a walker. Limit the pivot to a human turn.
export function turnToward(yaw, target, dt, rate = 10, speed = 5.4) {
  const step = angle(target - yaw) * (1 - Math.exp(-rate * dt))
  return yaw + Math.min(speed * dt, Math.max(-speed * dt, step))
}

// People at their posts need not spin all the way around every time
// somebody walks behind them. Being addressed is an explicit exception.
export function observe(base, aim, distance, talking, previous, dt) {
  const relative = angle(aim - base)
  const watch = talking ? 1 : smooth((6 - distance) / 3.3) * smooth((2.84 - Math.abs(relative)) / 1.06)
  const swivel = Math.sign(relative) * Math.max(0, Math.abs(relative) - 0.61)
  const target = talking ? aim : base + watch * swivel
  const yaw = turnToward(previous, target, dt, talking ? 10 : 5.7, talking ? 5.4 : 3.6)
  return { yaw, watch, glance: angle(aim - yaw) }
}
