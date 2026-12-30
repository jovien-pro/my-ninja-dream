import { tenue, relache } from '../modeles/tenue.js'
import { champ } from './champ.js'

// A person of the exam who really moves: steers, brakes, keeps clear of the
// others, slides along walls, leaps from roof to roof, falls. Positions are kept
// here; the world only receives them. Works without any mesh, for the bench.
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))
const flat = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)

export function acteur(st, id, spot, { corps = id, rayon = 0.42, taille = 1.6 } = {}) {
  const body = st.ctx.actor?.(corps, spot) ?? null, pose = tenue(typeof corps === 'string' ? corps : body?.id || id)
  const p = { x: spot.x, y: spot.y ?? st.floor(spot.x, spot.z, 0), z: spot.z }, v = { x: 0, y: 0, z: 0 }
  let yaw = spot.yaw ?? 0, but = null, arc = null, regard = null, bloque = 0, chute = false, pousse = 0
  const self = {
    id, p, v, body, pose, rayon, taille, attitude: spot.attitude || null, libre: true, visible: true, etourdi: 0,
    get yaw() { return yaw },
    set yaw(a) { yaw = a },
    get speed() { return Math.hypot(v.x, v.z) },
    get enAir() { return !!arc || chute },
    get occupe() { return !!(but || arc) },
    get bloque() { return bloque },
    // Runs to a point. `done` once within `stop` metres.
    vers(q, vitesse = 5, { stop = 0.35, done = null, freine = true } = {}) {
      but = { q, vitesse, stop, done, freine }
      return self
    },
    halte() { but = null; v.x = v.z = 0; return self },
    face(q) { regard = q; return self },
    // Leap in an arc to any height. Always lands.
    saute(to, { haut = null, secondes = null, done = null } = {}) {
      const y = to.y ?? st.floor(to.x, to.z, 40), d = Math.hypot(to.x - p.x, to.z - p.z), rise = Math.max(0, y - p.y)
      const top = haut ?? Math.max(1.3, rise * 0.45 + 1.1)
      arc = { from: { ...p }, to: { x: to.x, y, z: to.z }, t: 0, secondes: secondes ?? Math.max(0.5, d / 13, (rise + top) / 13), haut: top, done }
      chute = false
      pose.air = true
      st.bond?.(self)
      return self
    },
    // Knocked: slides back, loses a moment.
    choc(dx, dz, force = 5, temps = 0.8) {
      const d = Math.hypot(dx, dz) || 1
      v.x = (dx / d) * force
      v.z = (dz / d) * force
      pousse = 0.35
      self.etourdi = temps
      but = null
    },
    pose_(name, extra) { self.attitude = name; if (extra) Object.assign(pose, extra); return self },
    put(q) {
      p.x = q.x
      p.z = q.z
      p.y = q.y ?? st.floor(q.x, q.z, p.y)
      v.x = v.y = v.z = 0
      if (q.yaw !== undefined) yaw = q.yaw
      but = arc = null
      chute = false
      return self
    },
    // During a conversation the world walks this person around the player, and
    // the round sleeps: only the attitude stays, see corps.js.
    lache() {
      but = arc = null
      v.x = v.z = 0
      pose.air = false
      pose.name = self.attitude
      body?.drive?.(null)
      self.recale()
    },
    // The world keeps its own copy of everybody, written once per frame. Whoever
    // has just been moved must be there at once: a conversation frames them now.
    recale() {
      if (typeof corps === 'string') st.ctx.actor?.(corps, { x: p.x, y: p.y, z: p.z, yaw })
    },
    gesture: (name) => body?.gesture?.(name),
    mood: (name) => { body?.mood?.(name); return self },
    show(on) { self.visible = on; body?.show?.(on); return self },
    // Someone else decides everything: the rope, a film.
    tenu: null,
    update(dt, time) {
      // A conversation opened in this very frame: the world has everybody now, and
      // one more order from here would nail them where they stood.
      if (champ.actif) return
      self.etourdi = Math.max(0, self.etourdi - dt)
      const x0 = p.x, z0 = p.z
      if (self.tenu) {
        const s = self.tenu
        const moved = Math.hypot(s.x - p.x, s.z - p.z)
        Object.assign(p, { x: s.x, y: s.y, z: s.z })
        if (s.yaw !== undefined) yaw += wrap(s.yaw - yaw) * (1 - Math.exp(-dt * 12))
        v.x = v.z = 0
        pose.air = !!s.air
        drive(s.speed ?? moved / Math.max(dt, 1e-4), dt)
        return
      }
      if (arc) {
        arc.t = Math.min(1, arc.t + dt / arc.secondes)
        const { from, to, t, haut } = arc
        p.x = from.x + (to.x - from.x) * t
        p.z = from.z + (to.z - from.z) * t
        p.y = from.y + (to.y - from.y) * t + 4 * haut * t * (1 - t)
        const d = Math.hypot(to.x - from.x, to.z - from.z)
        if (d > 0.2) yaw += wrap(Math.atan2(from.x - to.x, from.z - to.z) - yaw) * (1 - Math.exp(-dt * 14))
        v.x = ((to.x - from.x) / arc.secondes) * 0.55
        v.z = ((to.z - from.z) / arc.secondes) * 0.55
        if (t >= 1) {
          const { done } = arc
          arc = null
          pose.air = false
          st.pose?.(self)
          done?.()
        }
        drive(d / Math.max(0.3, arc?.secondes ?? 0.5), dt)
        return
      }
      let gx = 0, gz = 0
      if (but && !self.etourdi) {
        const q = but.q, d = flat(p, q)
        if (d <= but.stop) {
          const { done } = but
          but = null
          done?.()
        } else {
          const s = but.freine ? Math.min(but.vitesse, 1.2 + d * 3.4) : but.vitesse
          gx = ((q.x - p.x) / d) * s
          gz = ((q.z - p.z) / d) * s
        }
      }
      // Room for the others, and for the player.
      if (self.libre) for (const o of [...st.acteurs, st.corpsHeros?.()]) {
        if (!o || o === self || (o.libre === false) || Math.abs(o.p.y - p.y) > 1.4) continue
        const d = flat(p, o.p), r = rayon + (o.rayon ?? 0.42) + 0.12
        if (d < r && d > 1e-3) {
          const k = ((r - d) / r) * 7
          gx += ((p.x - o.p.x) / d) * k
          gz += ((p.z - o.p.z) / d) * k
        }
      }
      pousse = Math.max(0, pousse - dt)
      const k = 1 - Math.exp(-dt * (pousse ? 2.5 : 9))
      v.x += (gx - v.x) * k
      v.z += (gz - v.z) * k
      const speed = Math.hypot(v.x, v.z)
      if (speed > 0.03) {
        const pas = (x, z) => {
          const y = st.floor(x, z, p.y)
          return y > p.y + 0.75 ? false : (p.x = x, p.z = z, true)
        }
        const nx = p.x + v.x * dt, nz = p.z + v.z * dt
        if (!pas(nx, nz) && !pas(nx, p.z) && !pas(p.x, nz)) v.x = v.z = 0
        const got = Math.hypot(p.x - x0, p.z - z0)
        bloque = but && got < speed * dt * 0.35 ? bloque + dt : 0
      } else bloque = but ? bloque + dt : 0
      const sol = st.floor(p.x, p.z, p.y)
      if (p.y > sol + 0.6 || chute) {
        chute = true
        v.y -= 26 * dt
        p.y += v.y * dt
        pose.air = p.y > sol + 0.5
        if (p.y <= sol) { p.y = sol; v.y = 0; chute = pose.air = false; st.pose?.(self) }
      } else { p.y = sol; v.y = 0; pose.air = false }
      const real = Math.hypot(p.x - x0, p.z - z0) / Math.max(dt, 1e-4)
      if (real > 0.35 && !pousse) yaw += wrap(Math.atan2(-v.x, -v.z) - yaw) * (1 - Math.exp(-dt * 11))
      else if (regard) yaw += wrap(Math.atan2(p.x - regard.x, p.z - regard.z) - yaw) * (1 - Math.exp(-dt * 8))
      drive(real, dt)
    },
    clear() {
      if (typeof corps === 'string') relache(corps)
      body?.clear?.()
    },
  }
  let lisse = 0
  function drive(speed, dt) {
    lisse += (speed - lisse) * (1 - Math.exp(-dt * 14))
    if (lisse < 0.12) lisse = 0
    pose.name = lisse < 0.45 && !pose.air ? self.attitude : pose.air && self.attitude && ['pendu', 'ballotte', 'appat', 'envers', 'chauve', 'grimpe'].includes(self.attitude) ? self.attitude : null
    body?.drive?.({ x: p.x, y: p.y, z: p.z, yaw, speed: lisse, grounded: !pose.air })
  }
  st.acteurs.push(self)
  st.add(self)
  return self
}
