import { V, clamp, sin, cos, abs, min, max, mix } from './geo.js'
import { travelHeight } from './biju.js'
import { bridges, deck } from './village.js'
import { attackStep, assaultStep, cuttingStep, quickStep, evadeStep } from './footwork.js'
import { branchJump, findLedge, onWater } from './ninjaTravel.js'
import { cameraClearance } from './cameraTrack.js'

// Turn into the next step before the old velocity has died out. At a reversal
// turn at a bounded rate, then ease out. Integrate both parts of the turn if
// a frame straddles the boundary, so short taps don't depend on frame rate.
function pivot(delta, dt) {
  const rate = 16, ease = 22
  const steady = min(dt, max(0, abs(delta) / rate - 1 / ease))
  const arc = Math.sign(delta) * rate * steady
  return arc + (delta - arc) * (1 - Math.exp(-ease * (dt - steady)))
}

// Each footprint has a roof profile shared by collision, camera and projectiles.
export function physics(solids, people = [], external = null) {
  let bodyHeight = 1.86,
    bodyRadius = 0.437
  let damage = null,
    details = null,
    opponent = null,
    opponentBody = null,
    giant = null
  const bins = new Map(),
    cell = (x) => Math.floor(x / 16),
    key = (x, z) => cell(x) * 1000 + cell(z)
  function index(next) {
    details?.invalidate()
    solids = next
    bins.clear()
    for (let o of next) {
      for (let i = cell(o.x - (o.a ? o.w + o.d : o.w) - 3); i <= cell(o.x + (o.a ? o.w + o.d : o.w) + 3); i++)
        for (
          let j = cell(o.z - (o.a ? o.w + o.d : o.d) - 3);
          j <= cell(o.z + (o.a ? o.w + o.d : o.d) + 3);
          j++
        ) {
          let k = i * 1000 + j
          if (!bins.has(k)) bins.set(k, [])
          bins.get(k).push(o)
        }
    }
  }
  index(solids)
  const local = () => !external || external.leaf
  const range = { under: -Infinity }
  function floor(x, z, margin = bodyRadius, feet = p.y, point = false, height = bodyHeight) {
    const changed = damage?.near(x, z)
    const head = feet + (point ? 0 : height)
    let overhead = -Infinity
    const detailed = details?.covers(x, z, head)
    let h = external ? external.ground(x, z, margin, changed ? damage.removed : null, detailed) : 0
    if (local() && abs(x) < 148 && abs(z - 24) < 8.5) {
      h = abs(z - 24) < 6.71 ? -0.62 : 0
      if (bridges.some((X) => abs(X - x) < 4.81)) {
        // A cut through a plank exposes the river, not an imaginary
        // ledge at the bottom of the sphere that removed the plank.
        const plank = deck(z - 24)
        if (head === -Infinity || head >= plank - 0.24)
          overhead = changed ? damage.surface(x, z, plank, margin, head, plank - 0.24) : plank
      }
    }
    for (let o of bins.get(key(x, z)) || []) {
      // An awning is open underneath and branches do not fill the
      // whole footprint. The local triangles replace these coarse proxies.
      if (
        detailed &&
        (o.kind === 'tree' ||
          o.kind === 'pine' ||
          o.kind === 'market' ||
          o.kind === 'patio' ||
          o.kind === 'yard')
      )
        continue
      if (changed && (o.kind === 'tree' || o.kind === 'pine') && damage.uprooted(o.x, o.z)) continue
      let a = abs(x - o.x),
        b = abs(z - o.z)
      if (o.a && !o.round) {
        const u = x - o.x,
          v = z - o.z
        a = abs(u * cos(o.a) - v * sin(o.a))
        b = abs(u * sin(o.a) + v * cos(o.a))
      }
      if (o.round ? Math.hypot(a, b) > o.w + margin : a > o.w + margin || b > o.d + margin) continue
      const f = o.flip ? a / o.w : b / o.d
      let y = o.h - (o.slope || 0) * clamp((f - 0.07) * 1.075)
      if (o.column || o.deck) {
        range.under = -Infinity
        if (o.column) y = o.column(x, z, head, range)
        else {
          // The planks are thinner in the middle than the edge beams.
          const thickness = o.kind === 'skywalk' ? (b >= 1.045 ? 0.53 : 0.291) : 0.58
          range.under = y - thickness
          if (head < range.under) continue
        }
        if (y === -Infinity) continue
        if (!changed) overhead = max(overhead, y)
        else {
          const top = damage.roof(x, z, y)
          if (top !== -Infinity)
            overhead = max(overhead, damage.surface(x, z, top, margin, head, range.under + top - y))
        }
        continue
      }
      if (o.surface) {
        const y = o.surface(x, z, feet, point)
        h = max(h, changed ? damage.roof(x, z, y) : y)
        continue
      }
      if (o.medallion) y = 21 + Math.sqrt(max(0, 6.82 ** 2 - a * a))
      h = max(h, changed ? damage.roof(x, z, y) : y)
    }
    return max(
      details?.floor(x, z, margin, head, point) ?? -Infinity,
      overhead,
      changed ? damage.surface(x, z, h, margin, head) : h,
    )
  }
  const p = V(),
    v = V(),
    dir = V(),
    dashDir = V(),
    displacement = V()
  let evade = null
  function canStep(x, z) {
    const h = floor(x, z)
    if (h >= p.y + 0.79) return false
    // Stepping up raises the head too. Reject the step if the new stance
    // would overlap a ceiling and snap the player onto it on the next tick.
    return h <= p.y || floor(x, z, bodyRadius, h) <= h + 1e-5
  }
  // A wall runner can lean away from a short overhang. Find a clear
  // route around the lip, then take it in ordinary collision substeps.
  const away = V()
  let retreat = 0
  function beneathEave(x, z, head) {
    if (details && details.floor(x, z, bodyRadius, head, true) > p.y + 0.79) return true
    for (const o of bins.get(key(x, z)) || []) {
      if (!o.column || o.low === undefined || o.low > head || o.h <= p.y + 0.79) continue
      const top = o.column(x, z, head)
      if (top > p.y + 0.79 && (!damage?.near(x, z) || floor(x, z, bodyRadius, head, true) > p.y + 0.79))
        return true
    }
    return false
  }
  function skirtEave(head) {
    away.copy(dir).negate()
    for (let i = 1; i <= 16; i++) {
      const x = p.x + away.x * 0.1 * i,
        z = p.z + away.z * 0.1 * i
      if (!canStep(x, z)) return 0
      if (!beneathEave(x, z, head)) return 0.1 * i
    }
    return 0
  }
  let grounded = true,
    boosts = 0,
    dash = 0,
    rushSpeed = 0,
    lift = 0,
    climb = false,
    speed = 0,
    flight = false,
    plunging = false,
    impact = 0,
    facing = 0
  // Jump is accepted immediately (including attacks on the same input frame).
  // Keep the feet on their support for a few substeps to load the knees.
  const windup = 0.054
  // Only free exploration opts into these moves. Trials, interiors and combat
  // retain their own timings, even if a dialogue starts halfway through a leap.
  let ledge = null, branch = null, plant = 0, kick = 0, nextProbe = 0
  let takeBranch = false, pushWall = false, water = false
  let crossing = null
  // Only used for animation. Sample once on the jump input, without
  // pulling the player to a landing or prescribing the length of a jump.
  function gapAhead() {
    const pace = Math.hypot(v.x,v.z)
    if (pace < 2.4) return null
    const ux=v.x/pace, uz=v.z/pace
    const range = min(23, max(4.5, pace*1.27))
    const sample = d => floor(p.x+d*ux, p.z+d*uz, .11, p.y+2.7, true)
    let edge=0, low=p.y
    for (let d=.4; d<=range; d+=.4) {
      const h=sample(d)
      if (!edge) {
        if (h>p.y+2.45) return null
        if (h<p.y-1.6) edge=d
      }
      low=min(low,h)
      if (edge && d-edge>=.79 && h-low>1.45 && h>p.y-1.55 && h<=p.y+2.7) {
        // A narrow fence, ridge or cable cannot be the second roof.
        const back=sample(d+.7)
        if (back<h-.9 || back>h+1) continue
        return { width:d-edge, rise:(h+back)*.5-p.y, lip:(h+back)*.5 }
      }
    }
    return null
  }
  const wallDir = V(), kickTime = .31
  let wallRun = null, kickTurn = 0, kickFrom = 0
  // The collision sweep stops up to one substep short of a wall. Locate
  // its face once per approach so small costumes can still reach it.
  function wallGap() {
    let a = 0, b = .22
    const hit = (d, radius) => floor(p.x + d * wallDir.x, p.z + d * wallDir.z, radius) > p.y + .78
    if (!hit(b, bodyRadius)) return bodyRadius
    for (let n = 0; n < 6; n++) {
      const m = (a + b) / 2
      if (hit(m, bodyRadius)) b = m
      else a = m
    }
    // Fine triangle contacts have a smaller swept radius than buildings.
    return b + (hit(b, .265) ? .265 : bodyRadius)
  }
  function clearTravel() {
    crossing = null
    ledge = branch = null
    plant = kick = nextProbe = 0
    takeBranch = pushWall = water = false
    wallDir.set(0, 0, 0)
    wallRun = null
  }
  let pushOff = 0,
    boom = 10.3
  function reset(point, angle) {
    clearTravel()
    rushSpeed = 0
    boom = 10.3
    evade = null
    p.copy(point)
    v.set(0, 0, 0)
    retreat = speed = boosts = dash = lift = impact = pushOff = 0
    facing = angle
    grounded = true
    climb = flight = plunging = false
  }
  function jump() {
    if (!grounded && boosts >= 2) return false
    crossing = null
    takeBranch = grounded
    pushWall = climb && !grounded
    if (grounded) ledge = null
    branch = null
    plant = 0
    pushOff = grounded && !dash && !climb ? windup : 0
    boosts = grounded ? 1 : 2
    v.y = boosts === 1 ? 15.7 : 14.6
    grounded = false
    return true
  }
  function wind() {
    clearTravel()
    pushOff = 0
    lift = 1.61
    grounded = false
    v.y = 31
  }
  function landing(x, z, y) {
    if (external) {
      const { origin, bounds } = external
      if (
        x + origin.x < bounds.west ||
        x + origin.x > bounds.east ||
        z + origin.z < bounds.north ||
        z + origin.z > bounds.south
      )
        return null
    }
    const h = floor(x, z, bodyRadius, y, true)
    return Number.isFinite(h) && Math.abs(h - y) < 0.85 && floor(x, z, bodyRadius, h, true) < h + 0.01
      ? V(x, h, z)
      : null
  }
  function steer(vector, x, z, yaw) {
    vector.set(x * cos(yaw) + z * sin(yaw), 0, z * cos(yaw) - x * sin(yaw)).normalize()
  }
  function blink(yaw, forceDirection = false, pad = null) {
    clearTravel()
    evade = null
    rushSpeed = 0
    pushOff = 0
    dash = 0.205
    dashDir.copy(dir)
    if (pad?.x || pad?.z) steer(dashDir, pad.x, pad.z, yaw)
    if (forceDirection || dashDir.lengthSq() === 0) dashDir.set(-sin(yaw), 0, -cos(yaw))
  }
  function dodge(x, z, margin) {
    const target = opponent?.()
    if (!target || !grounded || climb) return false
    const dx = p.x - target.x, dz = p.z - target.z
    evade = quickStep(x, z, Math.hypot(dx, dz), margin, Math.atan2(dx, dz))
    rushSpeed = 0
    dash = evade.left
    pushOff = 0
    v.x = v.z = 0
    return true
  }
  let elan = false
  function step(dt, keys, yaw, audio, fx, t, pursuit = null, pad = null, lock = null, mastery = null) {
    const rival = opponent?.()
    const ninja = mastery !== null && !giant && !pursuit && !rival && !lock && !dash && !lift
    const rank = ninja ? clamp(Math.floor(mastery) || 0, 0, 5) : 0
    if (!ninja) clearTravel()
    if (evade && (!rival || pursuit || !evade.left)) {
      dash = 0
      evade = null
    }
    const locked = !!(rival && (lock || evade) && !pursuit && !climb)
    const axis = locked ? Math.atan2(p.x - rival.x, p.z - rival.z) : yaw
    const movePose = locked && grounded && !dash && !lock?.rooted ? lock?.pose : null
    const padRadius = lock?.padding || 0
    let landingSpeed = 0,
      footClearance = 0
    const oldX = p.x,
      oldZ = p.z,
      oldY = p.y,
      oldFacing = facing
    const sprint = elan || keys.has('ShiftLeft') || keys.has('ShiftRight') || !!pad?.sprint
    const x = +keys.has('KeyD') - keys.has('KeyA') + (pad?.x || 0),
      z = +keys.has('KeyS') - keys.has('KeyW') + (pad?.z || 0)
    const retreating = locked && z > 0.21 && z > abs(x) * 0.65
    const guarding = retreating && !dash && grounded && lock?.canGuard
    steer(dir, x, z, axis)
    const move = !!(x || z)
    const heldJump = keys.has('Space') || !!pad?.glide
    let spring = false
    if (pushWall && wallRun) {
      ledge = null
      kick = kickTime
      kickFrom = facing
      const turn = Math.atan2(wallDir.x, wallDir.z) - facing
      kickTurn = Math.atan2(sin(turn), cos(turn))
      v.y = 0
      boosts = 1
      fx.burst?.(p, 1, 13, 2.4)
    }
    if (plant > 0) {
      plant = max(0, plant - dt)
      if (!plant && heldJump && sprint && move && grounded) {
        jump()
        audio.swing?.()
      }
    }
    if (takeBranch && sprint && move) {
      branch = branchJump(p, dir, details, floor, bodyHeight, rank)
      if (branch) {
        v.y = branch.speed
        spring = true
      }
    }
    if (takeBranch && ninja && !branch && move && !water) crossing = gapAhead()
    takeBranch = pushWall = false
    if (branch && move && dir.x * branch.vx + dir.z * branch.vz < -1) branch = null
    const topSpeed = 13.5 * (1 + .04 * rank) * (water ? 1.27 : 1)
    const run = (guarding ? 1.86 : sprint ? topSpeed : 4.2) * (move ? min(1, Math.hypot(x, z)) : 1)
    const walking = grounded && !rival && !pursuit && !dash && !lift && !plant && !kick && !ledge && !branch
    let drive = run, steering = 0
    if (walking && move) {
      const gap = Math.atan2(-dir.x, -dir.z) - facing
      const angle = Math.atan2(sin(gap), cos(gap))
      steering = angle
      facing += pivot(angle, dt)
      // Plant through the first half of a U-turn. Let the body swing around
      // before pushing off at full speed in the opposite direction.
      const load = clamp((abs(angle - pivot(angle, dt * .5)) - 1.22) / 1.5)
      drive *= 1 - .78 * load * load * (3 - 2 * load)
    }
    const response = walking ? (move ? 15.5 : 17) : grounded ? (locked ? 21 : 14) : 6
    const k = -Math.expm1(-dt * response)
    displacement.set(0, 0, 0)
    if (!move && !grounded && dash <= 0) {
      // Air resistance lets the player arrest a jump without snapping to a stop.
      const drag = Math.exp(-dt * (flight ? 1.38 : 0.76))
      v.x *= drag
      v.z *= drag
    }
    if (move || grounded) {
      const dx = dir.x * drive - v.x, dz = dir.z * drive - v.z
      if (walking) {
        // The end speed is for the next frame. Advance by the integral of
        // velocity over this frame, including the last fraction of a step.
        const correction = dt * (1 - k) - k / response
        displacement.set(dx * correction, 0, dz * correction)
      }
      v.x += dx * k
      v.z += dz * k
    }
    if (!rushSpeed) dash = max(0, dash - dt)
    lift = max(0, lift - dt)
    flight = !grounded && !plunging && !branch && heldJump && v.y < 0
    plunging = false
    if (evade) {
      evadeStep(evade, dt, p, rival, padRadius, displacement)
      v.x = v.z = 0
      dash = evade.left
      fx.trail(p, t, 1)
    } else if (dash > 0) {
      // The final step of a directed rush can be shorter than a frame.
      // Leave the normal collision substeps in charge of all movement.
      const rate = rushSpeed ? rushSpeed * min(1, dash / dt) : 47
      v.x = dashDir.x * rate
      v.z = dashDir.z * rate
      v.y = 0
      fx.trail(p, t, 1)
    } else {
      if (lift > 0.77 || flight) fx.trail(p, t, 2)
      let rate = Math.hypot(v.x, v.z)
      // Preserve momentum when Shift is released. Only the much faster dash
      // needs a cap, otherwise it could carry someone across the whole street.
      if (rate > topSpeed + .01 && !walking) {
        v.x *= run / rate
        v.z *= run / rate
        displacement.set(0, 0, 0)
      }
      // Vertical acceleration is integrated with the collision substeps.
    }
    // A pursuit requests a velocity, never a new position. The wall,
    // ceiling and floor tests below remain identical to a normal jump.
    if (pursuit) {
      pushOff = lift = dash = 0
      flight = grounded = false
      boosts = 1
      v.copy(pursuit)
    }
    if (movePose && !movePose.air) {
      const gap = Math.hypot(p.x - rival.x, p.z - rival.z)
      const drive = attackStep(movePose, dt, gap, padRadius, () => lock.visible, axis)
      displacement.set(-sin(movePose.yaw) * drive, 0, -cos(movePose.yaw) * drive)
      if (movePose.assault && movePose.phase < 0.45) assaultStep(movePose, dt, p, rival, displacement)
      else if (movePose.edgeChain || movePose.edgeLink || movePose.edgeEnd)
        cuttingStep(movePose, dt, p, rival, displacement, x)
      // The leading sole loads under the blow. Release manual steering
      // during recovery without carrying the step velocity into the next hit.
      const release = clamp((movePose.phase - 0.56) / 0.31)
      v.x *= release
      v.z *= release
      if (drive > dt * 12) fx.trail(p, t, 1)
    }
    if (kick > 0) {
      // Extend the standing leg before spinning away. Integrating the
      // acceleration gives the same take-off distance on long frames.
      const age = kickTime - kick, drive = t => t < .068 ? t * t / .136 : t - .034
      const release = (drive(age + dt) - drive(age)) / dt
      v.x = -wallDir.x * (11.8 + rank * .43) * release
      v.z = -wallDir.z * (11.8 + rank * .43) * release
      if (age < .068 && boosts === 1) v.y = 13.6 * release
      kick = max(0, kick - dt)
      const turn = clamp((kickTime - kick - .05) / .25)
      facing = kickFrom + kickTurn * turn * turn * (3 - 2 * turn)
    } else if (branch) {
      v.x = branch.vx
      v.z = branch.vz
    } else if (plant) v.x = v.z = 0
    if (locked || (!walking && !pursuit && !kick && (move || dash > 0 || ledge || branch))) {
      // At a branch stop both velocity components are zero. atan2(-0,-0)
      // would turn the character through half a circle before take-off.
      const moving = v.x * v.x + v.z * v.z > .0001
      const delta = (locked ? movePose?.yaw ?? axis : ledge ? Math.atan2(-ledge.dir.x, -ledge.dir.z) :
        moving ? Math.atan2(-v.x, -v.z) : facing) - facing
      facing += Math.atan2(sin(delta), cos(delta)) * (1 - Math.exp(-dt * (locked ? 28 : 16)))
    }
    let steps = Math.ceil(dt / 0.009),
      sub = dt / steps
    let followingWall = climb, pool = null
    climb = false
    for (let i = 0; i < steps; i++) {
      if (ledge) {
        const l = ledge, intent = dir.dot(l.dir)
        const lost = abs(floor(l.x, l.z, bodyRadius, l.y) - l.y) > .3
        if (intent < -.32 || lost) {
          ledge = null
          nextProbe = .29
          v.y = -1.5
        } else {
          l.age += sub
          if (l.pull || (intent > .25 && l.age >= .2)) l.pull = min(1, l.pull + sub / .52)
          const rise = clamp(l.pull / .56)
          const y = mix(l.start, l.grip, rise * rise * (3 - 2 * rise))
          if (rise < 1 && floor(p.x, p.z, bodyRadius, y) <= y + .001) {
            p.y = y
            climb = true
            grounded = false
            boosts = 1
            v.set(0, 0, 0)
            continue
          }
          if (rise === 1) {
            // Once the hips clear the lip, run the usual collision sweep
            // into the roof. Never give the player a second jump here.
            if (!grounded) p.y = y
            v.copy(l.dir).multiplyScalar(7.4 * (l.pull - .56) / .44)
            climb = !grounded
          }
          if (rise < 1 || l.pull === 1) {
            ledge = null
            nextProbe = .22
          }
        }
      }
      if (branch) {
        // The knees load in place. Aim the last horizontal substep at the
        // landing point without letting a long frame carry us past it.
        const advance = clamp(min(sub - min(sub, pushOff), branch.left) / sub)
        v.x = branch.vx * advance
        v.z = branch.vz * advance
      }
      let x = p.x + sub * v.x + displacement.x / steps,
        z = p.z + sub * v.z + displacement.z / steps
      if (external) {
        const { origin, bounds } = external
        x = clamp(x, bounds.west - origin.x, bounds.east - origin.x)
        z = clamp(z, bounds.north - origin.z, bounds.south - origin.z)
      }
      // Resolve body contact on the same substeps as walls. A dash
      // remains an escape when the sparring partner closes in.
      const count = local() ? people.length : 0
      const guests = external?.guests
      for (let j = rival && (dash <= 0 || evade) ? -1 : 0; j < count + (guests?.length || 0); j++) {
        const local = j === -1 ? rival : j < count ? people[j] : guests[j - count]
        if (local.dueling || p.y - local.y > 1.8 || p.y - local.y < -0.8) continue
        const dx = x - local.x,
          dz = z - local.z,
          r = Math.hypot(dx, dz)
        const b = j === -1 ? opponentBody?.() : null
        // The extended reach matters against the active opponent. Keep a
        // narrow walking footprint along streets so bystanders remain reachable.
        const bodyGap =
          (b?.factor ? b.radius : local.legend ? local.radius : 0.3) +
          (j === -1 && giant ? giant.radius : bodyRadius) -
          0.037
        const gap = j === -1 && locked ? max(bodyGap, (movePose?.action === 'knee' ? 0.81 : 0.89) + padRadius) : bodyGap
        if (r < gap && r > 0.001) {
          x = local.x + (dx * gap) / r
          z = local.z + (dz * gap) / r
        }
      }
      const running = !pursuit && !movePose && !guarding && move && sprint && dash <= 0 && !kick && !branch && !ledge
      if (!running || dir.dot(away) > -0.8) retreat = 0
      const clearance = p.y + bodyHeight + 1.35
      const followLip = running && followingWall && v.y > 0 && !grounded && !beneathEave(p.x, p.z, clearance)
      let blocked = false, blockX = false, blockZ = false
      if (retreat > 0) {
        const d = min(retreat, sub * 9)
        const tx = p.x + away.x * d,
          tz = p.z + away.z * d
        if (canStep(tx, tz)) {
          p.x = tx
          p.z = tz
          retreat -= d
          blocked = true
        } else retreat = 0
      } else {
        // Never let the automatic attack step carry the player over a cliff.
        const advance = (a, b) => canStep(a, b) && (!movePose?.advance || floor(a, b) >= p.y - 0.79)
        if (advance(x, p.z) && !(followLip && beneathEave(x, p.z, clearance))) p.x = x
        else blocked = blockX = true
        if (advance(p.x, z) && !(followLip && beneathEave(p.x, z, clearance))) p.z = z
        else blocked = blockZ = true
      }
      followingWall = blocked && running
      nextProbe = max(0, nextProbe - sub)
      if (followingWall) {
        climb = true
        if (ninja) {
          if (!wallRun || wallRun.leaving || wallDir.dot(dir) < .24) {
            wallDir.copy(dir)
            if (blockX !== blockZ && abs(blockX ? dir.x : dir.z) > .32)
              wallDir.set(blockX ? Math.sign(dir.x) : 0, 0, blockZ ? Math.sign(dir.z) : 0)
            wallRun = { start: p.y, gap: wallGap(), yaw: Math.atan2(-wallDir.x, -wallDir.z), weight: 0 }
          }
          if (!grounded && !retreat && !nextProbe) {
            nextProbe = .029
            ledge = findLedge(p, wallDir, floor, bodyHeight)
            if (ledge) {
              // The collision radius samples higher up a sloped roof. Read
              // the tile under the palms separately from the landing height.
              const edge = wallGap()
              const tile = (ahead, height, offset = 0) => floor(
                p.x + wallDir.x * (edge + ahead) - wallDir.z * offset,
                p.z + wallDir.z * (edge + ahead) + wallDir.x * offset, .006, height, true)
              const surface = tile(.024, ledge.y + .15)
              const center = abs(surface - ledge.y) < .44 ? surface : ledge.y
              const hand = side => {
                const h = tile(.029, ledge.y + .15, side * .281 * bodyHeight / 1.86)
                return abs(h - center) < .184 ? h : center
              }
              const left = hand(-1), right = hand(1)
              ledge.gap = edge
              ledge.grip = (left + right) * .5
              ledge.bank = (right - left) * .5
              ledge.eave = tile(.046, ledge.grip - .53) < ledge.grip - .78
              ledge.slope = clamp(tile(.14, ledge.y + .2) - ledge.grip, -.06, .12)
              wallRun.x = p.x
              wallRun.z = p.z
              v.set(0, 0, 0)
              flight = false
              boosts = 1
              continue
            }
          }
        }
        v.y = max(ninja ? 12 + .45 * rank : 10.6, v.y)
        boosts = 1
      }
      let h = floor(p.x, p.z)
      if (ninja && external?.place && !external.leaf) {
        pool = details?.water?.(p.x, h, p.z)
        if (pool != null) h = max(h, pool)
      }
      const wind = pushOff > 0 && !climb && p.y - h < 0.19 ? min(pushOff, sub) : 0
      pushOff = wind ? max(0, pushOff - wind) : 0
      const elapsed = sub - wind
      if (wind && Math.abs(h - p.y) < 0.19) p.y = h
      if (branch) {
        branch.left -= elapsed
        v.y = branch.speed - (branch.time - branch.left - .5 * elapsed) * 26
        if (blocked || branch.left < -.09) branch = null
      } else if (dash <= 0 && !pursuit) v.y = flight ? max(-3.9, v.y - elapsed * 9) : v.y - elapsed * 26
      // Include thin eaves and ledges whose top can lie entirely between
      // the previous and proposed head heights in a single substep.
      if (v.y > 0) {
        const head = p.y + bodyHeight
        const next = head + v.y * elapsed
        if (
          floor(p.x, p.z, bodyRadius, next, true) >= head &&
          floor(p.x, p.z, bodyRadius, head, true) < head
        ) {
          if (blocked && running && !retreat && beneathEave(p.x, p.z, next)) retreat = skirtEave(clearance)
          v.y = 0
          branch = null
          lift = 0
          climb = retreat > 0
        }
      }
      p.y += v.y * elapsed
      footClearance = max(0, p.y - h)
      if ((v.y <= 0 && (p.y <= h || (grounded && p.y - h < 0.81))) || (h > p.y + 0.001 && !pushOff)) {
        footClearance = 0
        if (!grounded) landingSpeed = max(landingSpeed, -v.y)
        if (!grounded && v.y < -7) {
          audio.step(h < 0)
          impact = 0.18
        }
        v.y = 0
        p.y = h
        if (branch) {
          if (p.distanceToSquared(branch.aim) < .52 ** 2) {
            plant = heldJump && sprint && move ? .124 : .18
            v.x = v.z = 0
            fx.burst?.(p, 2, 11, 1.9)
          }
          branch = null
        }
        grounded = true
        boosts = 0
        lift = 0
      } else grounded = false
    }
    if (grounded || climb || lift || kick || branch || dash) crossing = null
    if (climb) flight = false
    const lip = ledge && {
      age: ledge.age, pull: ledge.pull, reach: ledge.grip - p.y,
      eave: ledge.eave, slope: ledge.slope, bank: ledge.bank,
      gap: ledge.gap - (p.x - wallRun.x) * wallDir.x - (p.z - wallRun.z) * wallDir.z,
    }
    if (wallRun) {
      if (lip || climb) {
        wallRun.weight = min(1, wallRun.weight + dt / .13)
        if (!wallRun.lip) wallRun.rise = p.y - wallRun.start
        wallRun.lip = lip
      } else {
        wallRun.leaving = true
        wallRun.weight = max(0, wallRun.weight - dt / (kick ? .105 : .13))
        if (!wallRun.weight || wallRun.lip?.pull > .92) wallRun = null
      }
    }
    water = ninja && grounded && (pool != null || onWater(p, external))
    if (rushSpeed) dash = max(0, dash - dt)
    const travelled = Math.hypot(p.x - oldX, p.z - oldZ)
    const velocity = travelled / dt
    const verticalSpeed = (p.y - oldY) / dt
    speed = mix(speed, clamp(velocity / 13.5), 1 - Math.exp(-dt * 12))
    impact = max(0, impact - dt)
    return {
      facing,
      locked,
      retreating,
      guarding,
      grounded,
      climb,
      wallRun: wallRun && { ...wallRun },
      ledge: lip,
      branch: branch?.aim,
      crossing: crossing && { width:crossing.width, rise:crossing.rise, height:p.y-crossing.lip },
      spring,
      plant,
      kick,
      kickSide: Math.sign(kickTurn) || 1,
      water,
      flight,
      speed,
      dash,
      evasion: evade && { phase: 1 - evade.left / evade.duration, side: evade.side, forward: evade.forward },
      lift,
      impact,
      travelled,
      velocity,
      verticalSpeed,
      turn: (facing - oldFacing) / dt,
      steering,
      jumping: v.y > 0,
      sprint,
      jumpIndex: boosts,
      takeoff: pushOff > 0 ? 1 - pushOff / windup : 0,
      landingSpeed,
      clearance: footClearance,
      coasting: walking && !move,
      stopX: walking && !move ? v.x / response : 0,
      stopZ: walking && !move ? v.z / response : 0,
      branchLeft: branch?.left,
      exploring: ninja,
      // True travel vector in the character frame, including a stop against a wall.
      forward:
        travelled > 0.00001 ? ((oldX - p.x) * sin(facing) + (oldZ - p.z) * cos(facing)) / travelled : 1,
      strafe: travelled > 0.00001 ? ((p.x - oldX) * cos(facing) - (p.z - oldZ) * sin(facing)) / travelled : 0,
    }
  }
  let liftOverRoof = 0
  function positionCamera(
    camera,
    yaw,
    pitch,
    zoom,
    dt,
    camY,
    kid = false,
    armor = false,
    center = p,
    big = false,
    cover = null,
    framing = 0,
  ) {
    const portrait = clamp((3.96 - zoom) / 2.69)
    const clearing = Number(local()) * clamp((p.z - 142) / 22) * (1 - portrait) * (1 - clamp(camY / 6))
    const height =
      (kid ? 1.557 - 0.286 * portrait : 1.729 - (armor ? 0.37 : 0.265) * portrait) - 0.145 * clearing
    const origin = V(center.x, camY + height - 0.237 * sin(3.141593 * portrait), center.z)
    const offset = V(sin(yaw) * cos(pitch), sin(pitch), cos(yaw) * cos(pitch)).multiplyScalar(zoom)
    // Keep the tower visible over the shoulder on the rooftops and center
    // the smaller player in the street. Smooth the transition during jumps.
    const altitude = clamp((camY - 7) / 9)
    const shoulder = mix(
      kid
        ? 0.032 + 0.024 * portrait + 0.141 * altitude * (1 - portrait)
        : mix(0.211, armor ? -0.046 : 0.044, portrait),
      -0.008,
      clearing,
    )
    offset.addScaledVector(V(cos(yaw), 0, -sin(yaw)), min(0.97, zoom * shoulder) * (1 - framing))
    const unit = offset.clone().normalize()
    function clearLength() {
      const length = offset.length()
      const clear = cameraClearance(length, .12, big ? .25 : .113, big ? .3 : .14, r => {
        const x = origin.x + r * unit.x,
          y = origin.y + r * unit.y,
          z = origin.z + r * unit.z
        return y < floor(x, z, 0.19, y, true) + 0.16
      })
      if (clear < length) return max(.12, clear)
      // The centre ray can clear a roof while the side framing still
      // conceals the character. Check the actor's side of the image too.
      if (big && giant) {
        for (let r = 0.5; r < length; r += 0.38) {
          const t = r / length
          const x = p.x + (origin.x - p.x) * t + unit.x * r
          const z = p.z + (origin.z - p.z) * t + unit.z * r
          const y = origin.y + unit.y * r - 1.6 * (1 - t)
          if (y < floor(x, z, 0.25, y, true) + 0.28) return max(0.12, r - 0.37)
        }
      }
      if (cover && giant) {
        const eye = V(p.x, p.y + giant.eye * 0.29, p.z)
        const hit = cover(offset.clone().add(origin), eye)
        if (hit && eye.distanceTo(hit) > giant.radius) return min(length * 0.8, eye.distanceTo(hit))
      }
      return length
    }
    let range = clearLength()
    // Backing into a wall at giant scale otherwise puts the lens inside
    // the tails. Swing vertically over the obstruction while keeping aim.
    if (big && pitch < 1.09) {
      const base = pitch
      const angle = (a) => {
        offset.set(sin(yaw) * cos(a), sin(a), cos(yaw) * cos(a)).multiplyScalar(zoom)
        offset.addScaledVector(V(cos(yaw), 0, -sin(yaw)), min(0.97, zoom * shoulder))
        unit.copy(offset).normalize()
      }
      let rise = 0
      for (let i = 1; i <= 4 && range < zoom * 0.82; i++) {
        const a = min(1.11, base + 0.24 * i)
        angle(a)
        const candidate = clearLength()
        if (candidate > range) {
          range = candidate
          rise = a - base
        }
        if (a >= 1.11) break
      }
      // If the seal opens within a market stall, all low rays can
      // start inside the same canopy. Rise above it instead of collapsing
      // the view into the model, and keep the steering axis unchanged.
      const boxed = range < zoom * 0.57 && cover
      if (boxed) rise = max(rise, 1.08 - base)
      liftOverRoof = mix(liftOverRoof, rise, 1 - Math.exp(-dt * (rise > liftOverRoof ? 11 : 3.6)))
      if (liftOverRoof < 0.002) liftOverRoof = 0
      pitch += liftOverRoof
      angle(pitch)
      if (liftOverRoof || rise) range = clearLength()
      if (boxed) range = max(range, zoom * 0.94)
    } else liftOverRoof = 0
    boom = min(range, mix(boom, range, 1 - Math.exp(-8 * dt)))
    camera.position.copy(origin).addScaledVector(unit, boom)
    const compressed = clamp((2.65 - boom) / 1.52) * (1 - portrait)
    camera.rotation.set(-pitch - 0.146 * compressed, yaw, 0, 'YXZ')
    let fov = 54 - portrait * 7.6 + (dash > 0 ? evade ? 5 : 13 : 0) + speed * 3.1 + (camera.aspect < 1 ? 15 : 0)
    camera.fov = mix(camera.fov, fov, 1 - Math.exp(-dt * 11))
    camera.updateProjectionMatrix()
    return boom > 0.91
  }
  return {
    p,
    // The hero runs without holding the key. A trial turns it on, and off in its clear().
    get elan() { return elan },
    set elan(on) { elan = !!on },
    index,
    floor,
    step,
    jump,
    wind,
    blink,
    rush(yaw, distance, rate) {
      blink(yaw, true)
      dash = distance / rate
      rushSpeed = rate
    },
    dodge,
    get evading() {
      return !!evade?.left
    },
    landing,
    positionCamera,
    reset,
    face(yaw) {
      facing = yaw
    },
    recoil(dir, force) {
      if (grounded && !dash && !climb) v.addScaledVector(dir, force)
    },
    haltDash() {
      clearTravel()
      dash = 0
      rushSpeed = 0
      evade = null
      v.x = v.z = 0
    },
    // Renewed by the finisher every tick. Cancelling an attack restores
    // normal gliding immediately without bypassing walls or thin ledges.
    dive() {
      if (grounded || climb || dash > 0) return
      pushOff = 0
      plunging = true
      v.y = min(v.y, -21)
    },
    get climbing() {
      return climb
    },
    setBody(beast, scale = 1) {
      giant = beast?.factor ? beast : null
      bodyHeight = travelHeight(beast, scale)
      bodyRadius = beast ? clamp(beast.radius * 0.76, 0.24, 0.89) : 0.437
    },
    get grounded() {
      return grounded
    },
    get solids() {
      return solids
    },
    setOpponent(handler, getBody) {
      opponentBody = getBody
      opponent = handler
    },
    setDetails(handler) {
      details = handler
    },
    setDamage(handler) {
      damage = handler
    },
  }
}
