import { V, clamp } from '../../../geo.js'
import { doux } from './scene.js'

// The game knows three hours. Between dusk and night the light really goes down:
// h = heure(st); h.a(1) the sun sets, h.a(2) it is night, h.vers(2, 6) in six seconds.
// The hour the round was given comes back when it is put away.
const caps = [V(-0.91, 0.37, 0.45).normalize(), V(-0.432, 0.338, -1).normalize()]
export function heure(st, depart = 1) {
  const u = st.game.light?.u, astre = u?.sun?.value ?? u?.sun, soleil = astre?.copy ? astre : null, garde = u?.night && { night: u.night.value, dusk: u.dusk.value, sun: soleil?.clone?.() }
  let h = depart, vu = null, but = depart, pas = 0
  function a(k) {
    h = but = k
    if (!garde || (vu !== null && Math.abs(k - vu) < 0.004)) return
    const n = doux(k - 1), redessine = vu === null || Math.floor(k * 24) !== Math.floor(vu * 24)
    vu = k
    u.night.value = n
    u.dusk.value = 1 - n
    soleil?.copy(caps[0]).lerp(caps[1], n).normalize()
    if (redessine) st.game.light.invalidate?.()
  }
  a(depart)
  return st.add({
    get h() { return h },
    a,
    vers(k, secondes) { const de = h; a(de); but = k; pas = (k - de) / Math.max(0.01, secondes) },
    update(dt) { if (Math.abs(but - h) > 1e-4) { const b = but; a(h + clamp(b - h, -Math.abs(pas) * dt, Math.abs(pas) * dt)); but = b } },
    clear() {
      if (!garde) return
      u.night.value = garde.night
      u.dusk.value = garde.dusk
      if (garde.sun) soleil.copy(garde.sun)
      st.game.light.invalidate?.()
    },
  })
}
