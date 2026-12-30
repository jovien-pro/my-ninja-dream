import { clamp } from '../../geo.js'
import { strikeFor } from '../../combos.js'
import { bladeBranch, bladeFork, bladeString, isBlade } from '../../bladeChains.js'
import { ultimateStyle } from '../../ultimateStyles.js'
import { assault, branch, decisive, fullCharge } from './strikes.js'

// Two buttons and what they become. The light one strings the blows of the
// character together. The heavy one closes the string, and how depends on where
// it comes: alone, after one blow, two, three, on the run, after a parry, on a
// kneeling opponent or with a full élan. Nothing here knows about keys: the
// keyboard, the gamepad and the touch screen all call the same functions.
//
// `blade` is the swordplay of the player, already advanced by the game loop.
const memory = 0.46 // seconds during which a finished blow still counts
const most = 1.35 // longest time an arm stays drawn back

export function hands({ duel, blade, sim, fighter, yaw, pitch = () => 0, ready = () => {}, feel = () => {} }) {
  let sign = '', step = 0, left = 0, seen = null
  let charging = false, charge = 0, held = 0, shown = false
  let list = null, index = 0, wished = 0, wish = ''
  // Light blows pressed ahead of the body, and a heavy one pressed after them: fast
  // fingers get what they typed, not the ending of the blow still on screen.
  let ahead = 0, owed = false
  let fork = null
  const school = () => {
    const { key, drawn } = fighter()
    return [key, drawn]
  }
  function finish() {
    if (sign) duel.string(sign)
    sign = ''
    step = 0
    left = 0
  }
  function reset() {
    sign = wish = ''
    step = left = charge = held = wished = 0
    seen = list = null
    fork = null
    charging = shown = owed = false
    ahead = 0
  }
  const free = () => duel.active && !duel.paused && !duel.stun && !duel.result
  const busy = () => !!list || blade.pose?.finish || blade.pose?.launcher || blade.pose?.dive
  const closing = () => !!blade.pose?.branch && !blade.pose.assault && blade.pose.phase < 0.94
  // A kneeling opponent changes both buttons into the same promise.
  function decide() {
    if (blade.pose && blade.pose.phase < 0.45) return false
    if (!duel.finishable || !duel.claim()) return false
    ready()
    blade.clear()
    finish()
    blade.play(yaw(), pitch(), decisive(...school()))
    feel('decisive', { foe: duel.target })
    return true
  }
  // Kept for an instant when the body is not free yet: a press is never lost.
  function later(kind) {
    wish = kind
    wished = 0.24
    return false
  }
  const canRelay = () => !owed && !blade.branching && !duel.riposte && duel.relay
  // Keep the two optional decisions separate from the blade's ordinary
  // repeat counter. Rapid U Y U Y still plays every cut, one contact each.
  function feedFork() {
    if (!fork?.moves.length || blade.branching || (blade.pose && !blade.pose.edgeLink)) return
    const move = fork.moves.shift()
    blade.play(yaw(), pitch(), move)
    if (move.edgeEnd) fork = null
  }
  function continueFork(heavy) {
    if (!fork) return false
    if (!sim.grounded || duel.pursuing || duel.riposte || duel.finishable) {
      fork = null
      return false
    }
    if (!fork.choice) return true
    const args = school()
    const up = heavy && fork.choice === 2 && duel.canLaunch ? branch(...args, 2) : null
    const move = bladeFork(strikeFor(...args, 0, false, false), fork.choice, heavy, up)
    fork.moves.push(move)
    fork.choice = move.edgeLink
    feedFork()
    return true
  }
  function light(repeat = false) {
    if (!duel.active || duel.paused) return false
    if (duel.stun || sim.evading) return later('light')
    if (busy()) return true
    if (continueFork(false)) return true
    if (decide()) return true
    if (!repeat && canRelay()) {
      // Only a new press after the impact can accelerate the recovery and
      // chase the knockback. Holding the button keeps the ordinary rhythm.
      duel.closeRelay()
      ready()
      const [key, drawn] = school()
      const base = strikeFor(key, drawn, 0, false, true)
      const move = isBlade(base) ? bladeString(key, base, 0, true) : base
      if (blade.pose) {
        blade.pose.chainStart = blade.pose.phase
        blade.pose.chainRate = 1.95
      }
      blade.play(yaw(), pitch(), { ...move, name: 'Relance', run: true, relay: true, damage: move.damage + 6 })
      ahead = 0
      owed = false
      return true
    }
    // A heavy blow closes the string: the next one starts from the stance.
    if (closing() || owed) return later('light')
    ready()
    if (blade.pose) ahead = Math.min(3, ahead + 1)
    blade.press(yaw(), pitch())
    return true
  }
  function heavy({ sprint = false } = {}) {
    if (!free() && !sim.evading) return later('heavy')
    if (sim.evading) return later('heavy')
    if (busy()) return true
    if (continueFork(true)) return true
    if (!(duel.canSurge && !blade.pose) && decide()) return true
    if (duel.pursuing) return blade.special(duel.airAim, pitch(), true)
    if (!sim.grounded) return false
    ready()
    const [key, drawn] = school()
    const pose = blade.pose
    const now = pose && !pose.branch && !pose.counter ? pose.step : pose ? 0 : left > 0 ? step : 0
    if (duel.riposte > 0) {
      duel.counter()
      blade.clear()
      blade.play(yaw(), pitch(), bladeBranch(branch(key, drawn, 0, { counter: true })))
      return true
    }
    if (!pose && (!now || duel.finishable) && duel.canSurge) {
      list = assault(key, drawn)
      index = 0
      if (duel.surge(list.reduce((n, m) => n + m.duration, 0.25), { style: ultimateStyle(key), moves: list })) {
        finish()
        blade.play(yaw(), pitch(), list[0])
        return true
      }
      list = null
    }
    if (closing()) return later('heavy')
    if (now && ahead && now < 3 && now < pose.total) return (owed = true)
    duel.closeRelay()
    const move = bladeBranch(branch(key, drawn, now === 2 && !duel.canLaunch ? 3 : now, { sprint }))
    if (move.edgeLink) fork = { choice: 1, moves: [] }
    blade.play(yaw(), pitch(), move)
    if (!now && !sprint) {
      charging = true
      charge = held = 0
      shown = false
    }
    return true
  }

  // Before blade.update: the arm waits, drawn back, for as long as the button is
  // held. Stretching the clock of the gesture keeps its pose continuous.
  function before(dt, { heavyHeld = false, guard = false } = {}) {
    const pose = blade.pose
    if (charging && !pose) charging = false
    if (charging && pose.branch === 'heavy') {
      pose.calm ??= pose.duration
      if (pose.phase >= 0.12 && heavyHeld && held < most) {
        held += dt
        charge = clamp(held / fullCharge)
        // The leg chambers as the button is held. Only release sets damage.
        pose.tension = charge
        pose.duration = (most * 1.05) / 0.035
        if (charge === 1 && !shown) {
          shown = true
          feel('charged', {})
        }
      } else if (pose.phase >= 0.12 || !heavyHeld) {
        pose.duration = pose.calm
        pose.charge = charge
        if (charge >= 1) pose.name = 'Frappe chargée'
        charging = false
      }
    }
    // Let the player parry out of a blade string after contact, even if a
    // second tap is buffered. The last, fully committed swing still has weight.
    const recover = pose && (pose.edgeChain || pose.edgeLink) && !pose.edgeEnd && !pose.air
    if (guard && pose && (recover ? pose.phase >= .52 : pose.phase > .6 && !pose.nextMove) && !list && !pose.finish) {
      blade.clear()
      fork = null
      seen = null
      if (recover) {
        wished = ahead = 0
        owed = false
        finish()
      }
    }
  }
  // After blade.update: a new gesture has started, or the string is over.
  function after(dt) {
    const pose = blade.pose
    if (pose && pose !== seen) {
      // Several inputs can arrive before the first frame, e.g. U U Y.
      if (seen) ahead = Math.max(0, ahead - 1)
      seen = pose
      if (pose.edgeLink) feedFork()
      if (list) {
        index++
        if (index < list.length) blade.play(yaw(), pitch(), list[index])
      } else if (!pose.finish) {
        if (pose.branch) sign += pose.route?.at(-1) || 'Y'
        else {
          if (pose.step === 1 && sign) finish()
          sign += 'U'
        }
        step = pose.branch ? 0 : pose.step >= pose.total ? 0 : pose.step
        duel.notice(pose, sign)
      }
      feel('swing', { pose, sign })
      left = memory
      if (owed && (!ahead || pose.step >= 3 || pose.step >= pose.total)) {
        owed = false
        ahead = 0
        heavy()
      }
    }
    if (!pose) {
      seen = null
      ahead = 0
      owed = false
      if (list && index >= list.length) {
        list = null
        duel.endSurge()
      } else if (list && !duel.surging) list = null
      if (left > 0 && (left -= dt) <= 0) {
        fork = null
        finish()
      }
    }
    if (wished > 0) {
      wished -= dt
      if (free() && !sim.evading) {
        const kind = wish
        wished = 0
        kind === 'heavy' ? heavy() : light()
      }
    }
  }
  return {
    light, heavy, before, after, reset,
    // The interruption of a blow also ends the string it belonged to.
    cut() {
      duel.closeRelay()
      wished = 0
      list = null
      fork = null
      charging = owed = false
      ahead = 0
      seen = null
      finish()
    },
    get sign() { return sign },
    get charge() { return charging ? charge : 0 },
    get charging() { return charging },
    get assaulting() { return !!list },
    get beat() {
      const p = blade.pose
      return p?.confirmed && (p.edgeChain || p.edgeLink) && !p.onBeat ? clamp((.84 - p.phase) / .39) : 0
    },
    get ultimate() { return ultimateStyle(fighter().key) },
    get launchQueued() {
      return blade.launching || !!fork?.moves.some(m => m.launcher) || (owed && blade.pose?.step + ahead === 2 && duel.canLaunch)
    },
    // What each button does right now, in the words of the screen.
    get offer() {
      if (!duel.active) return null
      if (duel.finishable) return { u: 'Coup décisif', y: duel.canSurge && !blade.pose ? 'Ultime' : 'Coup décisif', hot: true }
      if (duel.riposte > 0) return { u: 'Riposte', y: 'Contre brisant', hot: true }
      if (duel.pursuing) return { u: 'Frappe', y: 'Écraser' }
      if (fork?.choice === 1) return { u: 'Revers', y: 'Fendre', hot: true, blade: true }
      if (fork?.choice === 2) return { u: 'Grand arc', y: duel.canLaunch ? 'Projeter' : 'Tourbillon', hot: true, blade: true }
      if (canRelay()) return { u: 'Relance', y: 'Lourd', hot: true }
      const pose = blade.pose
      const n = pose && !pose.branch && !pose.counter ? pose.step : !pose && left > 0 ? step : 0
      if (duel.canSurge && !pose && !n) return { u: 'Frappe', y: 'Ultime', hot: true }
      return { u: 'Frappe', y: n === 1 ? (isBlade(pose || seen) ? 'Fauchage' : 'Balayette') : n === 2 && duel.canLaunch ? 'Projeter' : n >= 2 ? 'Tourbillon' : 'Lourd' }
    },
  }
}
