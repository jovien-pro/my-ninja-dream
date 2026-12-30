import { suspicion } from './regles.js'
import { flat, sees, turn } from './rue.js'

// Between the rules and the street: who sees whom, what hides, what is heard,
// and what the partner has to say about it.
//   q      the one we follow (see gens.js)       watch  his eyes
//   hides  (hero) => a name, or null: moving covers such as the tortoise
export function pursuit(st, map, rules, notes, voice, w, guide, { crowd = null, sky = null, hides = null } = {}) {
  const sus = suspicion(rules), self = { gap: 20, hidden: false, how: null, visible: true, warn: null, level: 0 }
  // Where the hero last stood, and how far the other has walked since.
  let post = null, last = null, walked = 0, roam = 0, was = null
  let inGroup = false, lookSeen = false, lookHid = null, fine = 0, wasHeard = 0, seenBefore = 0
  const say = (list, every) => voice.remark(guide.who, list, { every })

  function cover(h, q) {
    const own = hides?.(h)
    if (own) return own
    if (crowd?.around(h)) return 'groupe'
    if (sky?.hides(h)) return 'gravats'
    if (rules.roofs && h.y - q.y > 2.4) return 'toit'
    return sees(map, h, q) ? null : 'mur'
  }
  return Object.assign(self, {
    sus,
    // Metres he has walked, out of reach, since the hero last followed him.
    idle: () => walked,
    // Metres the hero has walked since the start of the chase.
    roam: () => roam,
    noise(amount, why, watch) {
      sus.noise(amount, 'bruit')
      watch?.eye.alert('bruit')
      voice.remark(guide.who, w.bruit[why], { every: 14 })
    },
    // free: a scene is playing, nothing is held against the hero.
    update(dt, time, q, watch, { free = false, blind = false, sense = true, near = rules.near } = {}) {
      const h = st.hero(), gap = flat(h, q)
      self.gap = gap
      self.how = cover(h, q)
      self.hidden = !!self.how
      self.visible = self.how !== 'mur'
      const moving = (h.speed ?? 0) > 0.5, up = h.y - q.y > 2.4
      const looking = !!watch?.looking && watch.catches(h, q)
      const front = Math.abs(turn(Math.atan2(q.x - h.x, q.z - h.z) - q.yaw)) < 0.6
      // His street may fold back: he comes by again, and whoever stayed on the spot
      // would keep him without ever following.
      if (free || !post || flat(h, post) > 5) {
        post = { x: h.x, z: h.z }
        walked = 0
      } else if (gap < 12) walked = 0
      else if (last && gap > 15) walked += Math.min(1, flat(last, q))
      last = { x: q.x, z: q.z }
      if (was) roam += Math.min(1, flat(was, h))
      was = { x: h.x, z: h.z }
      const kept = near < rules.near && gap < rules.near && gap >= near ? rules.near : gap
      const r = sus.update(dt, { gap: walked > rules.idle ? Math.max(kept, rules.far + 1) : kept, seen: looking, front: front && !blind, hidden: self.hidden, moving, free })
      self.level = r.level
      self.warn = r.warn
      if (free) return { failed: null }

      if (up) {
        notes.roofs += dt
        if (h.speed > 7 && gap < 13 && h.grounded !== false && time > wasHeard) {
          wasHeard = time + 3
          self.noise(0.07, 'tuiles', watch)
        } else say(w.toits, 26)
      }
      const heard = sky?.heard(h, gap, dt)
      if (heard) self.noise(heard === 'feuilles' ? 0.09 : 0.08, heard, watch)
      if (sky?.lit(h) && self.how !== 'gravats') {
        sus.noise(0.13 * dt, 'lumiere')
        say(w.lumiere, 9)
      }
      if (gap < near && !self.hidden) notes.close += dt

      // Tell the story of each look, once it is over.
      const now = !!watch?.looking
      if (now) {
        lookSeen ||= sus.seen > seenBefore
        if (self.hidden && gap < rules.gaze.length + 2) lookHid = self.how
      } else if (inGroup) {
        if (lookSeen) say(w.vu, 5)
        else if (lookHid) {
          if (lookHid === 'groupe') notes.hides++
          if (sense) say(w.cache, 13)
        }
        lookSeen = false
        lookHid = null
        seenBefore = sus.seen
      }
      inGroup = now
      if (r.warn === 'pres') say(w.pres, 8)
      else if (r.warn === 'devant') say(w.devant, 14)
      else if (r.warn === 'loin') say(w.loin, 6)
      fine = !r.warn && gap < 24 ? fine + dt : 0
      if (fine > 9 && sense) {
        fine = 0
        say(w.bien, 17)
      }
      return { failed: r.failed }
    },
    // What the screen says. The player always gets a sentence, never a colour alone.
    text(watch) {
      const d = Math.round(self.gap), e = w.etat
      if (sky?.gusting) return e.rafale
      if (watch?.looking) return self.hidden ? e.cache : rules.still ? e.regardCrue : e.regard
      if (watch?.warned) return self.hidden ? e.cache : e.signe
      if (self.warn === 'loin') return e.loin(d)
      if (self.warn === 'pres') return e.pres(d)
      if (self.warn === 'devant') return e.devant()
      if (sky?.coming) return e.annonce
      if (self.gap > rules.compass) return e.aveugle
      return e.bien(d)
    },
  })
}
