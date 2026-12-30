import { Color } from 'three'
import { V, TAU, sin, cos, clamp } from '../../geo.js'
import { brush } from './strikeFx.js'
import { combined } from '../combat/liberte.js'
import { chest, planar } from './space.js'

const offensive = new Set(['rush','shot','beam','volley','field','burst','strike','bind'])
const dyes = { wind: 0x5fffc9, water: 0x42aaff, fire: 0xff7022 }
const light = hex => new Color(hex).multiplyScalar(1.95).toArray()

// Two chakra strands leave their sources and meet at the point of contact.
// Lines are tapered strips in world space. One dynamic mesh serves the entire bout.
function brushwork(scene, still) {
  const {pair, flush, dispose} = brush(scene)
  const p = V(), edge = V(), tangent = V(), right = V(), up = V(0, 1, 0), normal = V()
  let effect
  function strand(from, to, ink, t, sign) {
    right.subVectors(to, from).setY(0).normalize()
    right.set(-right.z, 0, right.x)
    const lead = clamp(t * 3.8), tail = clamp((t - .19) * 2.45)
    if (tail >= 1) return
    for (let k = 0; k < 2; k++) for (let i = 0; i <= 21; i++) {
      const f = i / 21, a = tail + (lead - tail) * f, w = sin(Math.PI * a)
      const phase = a * 11 + k * Math.PI - (still ? 0 : t * 9)
      p.lerpVectors(from, to, a).addScaledVector(right, w * (sign * .4 + cos(phase) * .17))
      p.y += w * (.12 + sin(phase) * .18)
      edge.copy(p).addScaledVector(up, (.035 + .105 * sin(f * Math.PI)) * (k ? -.4 : 1))
      pair(i, p, edge, ink, still ? .45 : .94)
    }
  }
  function ring(at, ink, a, angle, radius, width, opacity) {
    const start = still ? 0 : a * (angle < 0 ? 2 : -2)
    for (let i = 0; i <= 40; i++) {
      const t = i / 40, b = start + TAU * .97 * t
      normal.copy(right).multiplyScalar(cos(b)).addScaledVector(tangent, sin(b) * cos(angle)).addScaledVector(up, sin(b) * sin(angle))
      p.copy(at).addScaledVector(normal, radius)
      edge.copy(p).addScaledVector(normal, -width * Math.pow(sin(Math.PI * t), .55))
      pair(i, p, edge, ink, opacity * (still ? .5 : 1))
    }
  }
  return {
    show(kind, player, aux, point, first, second) {
      effect = {kind, from: chest(player), other: chest(aux), at: point.clone(), ink: light(first), contrast: light(second), age: 0}
    },
    update(dt) {
      if (!effect) return
      const {kind, from, other, at, ink, contrast} = effect
      const dodge = kind === 'perfect', t = (effect.age += dt) / (dodge ? .47 : .74)
      if (t >= 1) { effect = null; flush(); return }
      if (!dodge) {
        strand(from, at, ink, t, 1)
        strand(other, at, contrast, t, -1)
      }
      tangent.subVectors(other, from).setY(0).normalize()
      if (tangent.lengthSq() < .001) tangent.set(0,0,1)
      right.set(-tangent.z, 0, tangent.x)
      const a = clamp((t - (dodge ? 0 : .19)) / (dodge ? 1 : .81))
      const size = dodge ? .98 : kind === 'clash' ? 1.65 : 1.26
      const r = size * (.19 + .81 * (1 - (1 - a) ** 3)), fade = (1 - a) ** 1.45
      ring(at, ink, a, dodge ? .23 : 1.22, r, .18 * fade, fade)
      ring(at, contrast, a, dodge ? -.35 : -.38, r * 1.17, .15 * fade, fade)
      if (!still && !dodge) {
        ring(at, contrast, a, -1.32, r * .8, .26 * fade, fade)
        for (let i = 0; i < 13; i++) {
          const b = i * 2.4, reach = (.8 + .28 * (i % 4)) * r
          normal.copy(right).multiplyScalar(cos(b)).addScaledVector(up, sin(b)).addScaledVector(tangent, cos(i * 5) * .42)
          p.copy(at).addScaledVector(normal, reach)
          edge.copy(p).addScaledVector(normal, -.32 * fade)
          pair(0, p, edge, ink, fade)
          pair(1, p.addScaledVector(up, .035 * fade), edge.addScaledVector(right, .052 * fade), contrast, fade)
        }
      }
      flush()
    },
    shift(delta) {
      if (effect) for (const p of [effect.at,effect.from,effect.other]) p.add(delta)
    },
    dispose,
  }
}

export function resonance(config, { scene, sim, playerBody, audio, see, squad }) {
  const { precision, reward, affinity, bond } = config
  const hue = dyes[affinity] || dyes.wind
  const still = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  let fx, age = 0, dodge = 0, next = 0
  const available = new Map(), stains = new Set()
  const flash = (...args) => (fx ??= brushwork(scene, still)).show(...args)
  function wear(body, hp) {
    const uniform = body?.figure?.skin?.uniforms?.battleWear
    if (!uniform || hp >= 97) return
    uniform.value = Math.max(uniform.value, clamp(1 - hp / 100))
    stains.add(uniform)
  }
  return {
    precision,
    update(dt, hp, enemies) {
      age += dt
      dodge = sim.evading ? dodge + dt : 0
      wear(playerBody?.(), hp)
      for (const f of enemies) wear(f.body, f.hp)
      fx?.update(dt)
    },
    evade(f, kind) {
      if (!sim.evading || kind === 'jump' || dodge > .12 + .008 * precision) return false
      flash('perfect', sim.p, f?.pos || sim.p, chest(sim.p, .86), hue, 0xffdb70)
      reward('perfect', 'Esquive parfaite · +12 chakra · Riposte !')
      audio.bell?.(988)
      return true
    },
    cast(art, f) {
      if (!offensive.has(art?.kind) || !f?.standing || planar(f.pos, sim.p) > 18 || !see.clear(sim.p, f.pos)) return
      if (offensive.has(f.art?.kind) && f.intercept()) {
        const point = chest(sim.p).lerp(chest(f.pos), .5)
        flash('clash', sim.p, f.pos, point, hue, 0xff7946)
        reward('clash', 'Choc de techniques · Garde ouverte !')
        audio.clang?.()
        return 'clash'
      }
      for (let i = 0; i < squad.length; i++) {
        const index = (i + next) % squad.length, ally = squad[index]
        const id = ally.person.character
        if (bond(id) < 2 || (available.get(id) || 0) > age || !ally.combine(f)) continue
        next = (index + 1) % squad.length
        available.set(id, age + 12)
        flash('duo', sim.p, ally.pos, chest(f.pos), hue, ally.color)
        reward('duo', combined[ally.style] + ' · ' + ally.name)
        audio.bell?.(784)
        return 'duo'
      }
    },
    shift: delta => fx?.shift(delta),
    dispose() {
      for (const u of stains) u.value = 0
      fx?.dispose()
    },
  }
}
