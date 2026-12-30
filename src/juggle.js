import { clamp, V, sin, cos } from './geo.js'

const ease = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t))
const pursuitDuration = 0.245
const launchWindow = 1.03
const gravity = 25

// Only the target follows this ballistic arc. The pursuing player still
// moves through the regular swept collision solver, including overhangs.
export function juggle({ sim, pos, ground, height, advance, clearSight, effect, crash }) {
  const p = sim.p,
    dir = V(),
    velocity = V()
  let stage = '',
    age = 0,
    vy = 0,
    speed = 0,
    follow = false,
    damage = 0,
    base = 0,
    gap = 0,
    side = 1,
    armed = false,
    blows = 0
  let cooldown = 0,
    poseAge = 0
  function reset() {
    stage = ''
    age = vy = speed = damage = blows = cooldown = 0
    follow = false
  }
  function change(name) {
    stage = name
    age = 0
  }
  const pursuing = () => stage === 'chase' || stage === 'air'
  function launch(strike, extra = 0) {
    if (stage || cooldown > 0) return false
    const head = pos.y + height()
    // Do not lift somebody through the underside of a bridge or awning.
    if (sim.floor(pos.x, pos.z, 0.33, head + 1.4, true) > head) return false
    dir.set(-sin(strike.yaw), 0, -cos(strike.yaw))
    change('launch')
    gap = 1.27 + extra
    vy = 16.95
    speed = 2.65
    armed = strike.armed
    side = strike.swing === 1 ? -1 : 1
    poseAge = blows = 0
    damage = 0
    follow = false
    cooldown = 2
    return true
  }
  function request() {
    if (stage !== 'launch' || age > launchWindow) return false
    follow = true
    return true
  }
  function cancel() {
    follow = false
    if (pursuing()) {
      change('fall')
      vy = Math.min(0, vy)
    }
  }
  // Start pursuit on a confirmed contact, never on a whiff. A buffered
  // Space press waits just long enough for the ascending blow to read.
  function begin() {
    if (!follow || stage !== 'launch' || age < 0.115) return false
    follow = false
    if (Math.hypot(pos.x - p.x, pos.z - p.z) > 4.8 || !clearSight(p, pos)) return false
    const d = Math.hypot(pos.x - p.x, pos.z - p.z)
    if (d > 0.15) dir.set((pos.x - p.x) / d, 0, (pos.z - p.z) / d)
    base = p.y
    vy = clamp(vy, 1.8, 9.3)
    speed = 1.34
    change('chase')
    effect(p.clone().add(V(0, 0.35, 0)), dir, 'chase', armed)
    return true
  }
  function assist(dt) {
    if (!pursuing()) return null
    if (!clearSight(p, pos) || Math.hypot(pos.x - p.x, pos.z - p.z) > 5.2) {
      cancel()
      return null
    }
    const closing = stage === 'chase'
    const progress = ease((age + dt) / pursuitDuration)
    const offset = closing ? 0.15 : 0.045
    const future = pos.y + vy * dt - 0.5 * dt * dt * (closing ? 21 : 13) - offset
    const y = closing ? base + (future - base) * progress : future
    const rate = (1 - Math.exp(-dt * (closing ? 16 : 12))) / dt
    return velocity.set(
      clamp((pos.x - dir.x * gap - p.x) * rate, -12, 12),
      clamp((y - p.y) / dt, -16, 38),
      clamp((pos.z - dir.z * gap - p.z) * rate, -12, 12),
    )
  }
  function strike(move, bonus) {
    if (!pursuing() && stage !== 'launch') return ''
    if (move.dive || blows >= 2) {
      change('slam')
      vy = -26
      speed = 5.1
      armed = move.armed
      damage = bonus
      follow = false
      return 'slam'
    }
    poseAge = 0
    blows++
    side *= -1
    change('air')
    speed = 2.25
    vy = blows === 1 ? 4.6 : 3.85
    return 'air'
  }
  function step(dt) {
    cooldown = Math.max(0, cooldown - dt)
    if (!stage) return null
    age += dt
    poseAge += dt
    if (stage === 'ground') {
      if (age >= 0.65) {
        change('')
        return null
      }
      return { grounded: true, verticalSpeed: 0, landingSpeed: 0 }
    }
    if (stage === 'chase' && age >= pursuitDuration) {
      change('air')
      vy = Math.min(3.1, vy)
    }
    if ((stage === 'launch' && age > launchWindow) || (stage === 'air' && age > 0.83)) cancelToFall()
    const n = Math.ceil(dt / 0.009),
      sub = dt / n
    let landingSpeed = 0
    for (let i = 0; i < n; i++) {
      const acc = stage === 'air' ? 13 : stage === 'chase' ? 21 : gravity
      advance(dir.x * speed, dir.z * speed, sub, false)
      speed *= Math.exp(-sub * (stage === 'slam' ? 3.3 : 6.5))
      const head = pos.y + height()
      const next = pos.y + vy * sub - 0.5 * acc * sub * sub
      vy -= acc * sub
      if (
        next > pos.y &&
        sim.floor(pos.x, pos.z, 0.33, next + height(), true) >= head &&
        sim.floor(pos.x, pos.z, 0.33, head, true) < head
      ) {
        vy = 0
        cancelToFall()
      } else pos.y = next
      const y = ground(pos.x, pos.z)
      if (pos.y > y) continue
      pos.y = y
      landingSpeed = Math.max(0, -vy)
      vy = 0
      follow = false
      if (stage === 'slam') {
        change('ground')
        cooldown = 1.34
        effect(pos.clone(), dir, 'ground', armed)
        crash(damage)
        damage = 0
      } else {
        change('')
        cooldown = 0.65
      }
      break
    }
    return { grounded: !stage || stage === 'ground', verticalSpeed: vy, landingSpeed }
  }
  function cancelToFall() {
    change('fall')
    follow = false
  }
  return {
    reset,
    launch,
    request,
    begin,
    assist,
    step,
    strike,
    cancel,
    shift(delta) {
      base += delta.y
    },
    get chasing() {
      return pursuing()
    },
    get stage() {
      return stage
    },
    get ready() {
      return !stage && cooldown <= 0
    },
    get age() {
      return age
    },
    get window() {
      return clamp(1 - age / launchWindow)
    },
    get aim() {
      return Math.atan2(-dir.x, -dir.z)
    },
    get victim() {
      if (!stage) return null
      const falling = stage === 'ground' || stage === 'slam'
      const kind = falling ? stage : blows ? 'air' : 'launch'
      const weight =
        stage === 'ground' ? 1 - ease((age - 0.37) / 0.28) : stage === 'fall' ? 1 - ease(age / 0.31) : 1
      return { kind, age: falling ? age : poseAge, side, weight }
    },
  }
}
