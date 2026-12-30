// The rival on a course of stops: runs, leaps to the high lanterns, shows off
// when too far ahead, and leaves the course whenever a trick needs them.
import { along } from '../action/streets.js'
import { pace, vanity } from './regles.js'
import { gap } from './parcours.js'

const stopCost = 7
export function racer(c, person, stops, { onStop = null, before = null, head = () => false } = {}) {
  const { st, rule } = c, vain = vanity(rule)
  const marks = [0]
  for (const s of stops) marks.push(marks.at(-1) + (s.line?.length ?? 0) + stopCost)
  let k = 0, script = null, resting = 0, over = false, on = false, lead = 0, fresh = true

  // Metres covered on the course, for anybody standing at p on their way to stop i.
  function progress(i, p) {
    if (i >= stops.length) return marks.at(-1)
    const { s, gap: off } = stops[i].line.project(p)
    return marks[i] + Math.max(0, s - Math.min(off, 25) * 0.6)
  }
  function leave() {
    if (k >= stops.length) {
      over = true
      return
    }
    const s = stops[k]
    if (before?.(k, s)) return
    run(s.path, () => arrive(s))
  }
  function run(path, done) {
    // Join the way where they stand, never by running back to its first metre.
    const line = along(path), here = line.project(person.p), rest = path.filter((_, i) => i === path.length - 1 || along(path.slice(0, i + 1)).length > here.s + 0.5)
    person.follow(rest, 10, done)
  }
  function arrive(s) {
    if (s.high) {
      person.leap(s.high, { height: 2.6, done: () => { ring(s, () => person.leap({ x: s.x, y: s.y, z: s.z }, { height: 1, done: next })) } })
    } else ring(s, next)
  }
  function ring(s, then) {
    // Wet wicks are wet for everybody.
    resting = 0.55 + (rule.rush ? 0 : Math.max(0, rule.ring - 0.9) * 1.4)
    person.gesture('salut')
    onStop?.(k, s)
    after = then
  }
  let after = null
  function next() {
    k++
    leave()
  }
  return {
    person, vain, marks,
    get at() { return k },
    get over() { return over },
    get lead() { return lead },
    get posing() { return vain.posing && !script },
    progress,
    start() { on = true; leave() },
    // Takes the rival out of the race until resume(). The course waits for them.
    hijack() {
      script = true
      after = null
      resting = 0
      person.stop()
    },
    resume(i = k) {
      script = null
      k = i
      leave()
    },
    run,
    update(dt, i) {
      if (!on || script || over) return
      const mine = progress(k, person.p), yours = progress(i, c.h)
      lead += (mine - yours - lead) * Math.min(1, dt * (fresh ? 60 : 5))
      fresh = false
      if (resting > 0) {
        if ((resting -= dt) <= 0) {
          const then = after
          after = null
          then?.()
        }
        return
      }
      if (vain.update(dt, lead) && !person.airborne) {
        person.pace(0.001)
        return
      }
      person.pace(pace(lead, rule, st.clock, { head: head(k), cross: vain.left <= 0 }))
    },
  }
}
// Runs away from the player: the haven that puts the most street between them.
export function flight(c, person, havens) {
  let last = null
  return {
    go(speed, { avoid = null } = {}) {
      const p = person.p, h = c.h, ax = p.x - h.x, az = p.z - h.z, a = Math.hypot(ax, az) || 1
      let best = null, top = -Infinity
      for (const s of havens) {
        if (s === last || gap(s, p) < 14) continue
        const dx = s.x - p.x, dz = s.z - p.z, d = Math.hypot(dx, dz)
        const v = ((dx * ax + dz * az) / (d * a)) * 16 - Math.abs(d - 34) * 0.3 + Math.min(20, gap(s, h)) * 0.3 - (avoid && gap(s, avoid) < 16 ? 30 : 0)
        if (v > top) {
          top = v
          best = s
        }
      }
      last = best ?? havens[0]
      person.follow(c.land.route(p, last), speed)
    },
    get idle() { return !person.busy },
  }
}
