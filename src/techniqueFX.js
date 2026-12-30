import { artEffects } from './artEffects.js'
import { elementMotion } from './elementMotion.js'
import { shotMotif, dustBox, fieldMotif, eyeMotif } from './motifV4.js'
import * as T from 'three'
import { energyRibbons } from './energyRibbons.js'
import { V, cos, sin, clamp, TAU, group } from './geo.js'
import { spectralGuard } from './spectralGuard.js'
import { spiritAlly } from './spiritAllies.js'
import { spectacle, silence } from './spellcraft/spectacle.js'

// Reuse the same geometry and pigments for consecutive casts. A live effect
// keeps only its nodes, its initial frame and a callback for the moving parts.
export function techniqueFX(scene, light) {
  // Player, opponent and menu preview share the picture they are drawn in,
  // so they share its spell layer too. Each one only clears its own spells.
  const craft = light.aether ? (light.craft ??= spectacle(light)).voice() : silence()
  const pool = new Map(),
    active = new Set()
  const shapes = {
    round: new T.SphereGeometry(1, 16, 11),
    hoop: new T.TorusGeometry(1, 0.035, 6, 56),
    petal: new T.OctahedronGeometry(1),
    chip: new T.DodecahedronGeometry(1),
    box: new T.BoxGeometry(1, 1, 1),
    spike: new T.ConeGeometry(1, 1, 7),
    rod: new T.CylinderGeometry(1, 1, 1, 7),
    wave: new T.TorusGeometry(1, 0.12, 7, 48),
  }
  function part(parent, shape, color, w = 1, h = w, d = w, alpha = 1, glow = false) {
    const id = [color, alpha, glow].join(',')
    if (!pool.has(id)) {
      const paint = new T.MeshBasicMaterial({
        color,
        transparent: alpha < 1 || glow,
        opacity: alpha,
        depthWrite: alpha === 1 && !glow,
        blending: glow ? T.AdditiveBlending : T.NormalBlending,
        side: T.DoubleSide,
      })
      // A glowing ring that sweeps past the lens would blink across the whole picture.
      if (glow) paint.onBeforeCompile = (shader) => {
        shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', '#include <opaque_fragment>\n  gl_FragColor.a *= smoothstep(0.9, 3.4, 1.0 / gl_FragCoord.w);')
      }
      pool.set(id, paint)
    }
    const mesh = new T.Mesh(shapes[shape], pool.get(id))
    mesh.scale.set(w, h, d)
    parent.add(mesh)
    return mesh
  }
  const up = V(0, 1, 0),
    delta = V(),
    white = 0xe6fcff,
    night = 0x100b1b
  function link(mesh, from, to) {
    delta.subVectors(to, from)
    mesh.scale.y = delta.length()
    mesh.position.copy(from).lerp(to, 0.5)
    mesh.quaternion.setFromUnitVectors(up, delta.normalize())
  }
  function register(q, life, draw, dispose) {
    const root = group(scene)
    root.position.copy(q)
    const fx = { root, life, age: 0, draw, dispose }
    active.add(fx)
    return root
  }
  function finish(fx) {
    fx.dispose?.()
    fx.root.removeFromParent()
    active.delete(fx)
  }
  function update(dt) {
    craft.update(dt)
    for (const fx of active) {
      fx.age += dt
      if (fx.age >= fx.life) {
        finish(fx)
        continue
      }
      fx.draw(fx.root, fx.age, fx.age / fx.life, dt)
    }
  }
  function clear() {
    craft.clear()
    for (const fx of active) finish(fx)
  }
  function shift(v) {
    craft.shift(v)
    for (const fx of active) fx.root.position.add(v)
  }
  const forms = elementMotion(register, part)
  const strokes = artEffects(register, forms)
  const motion = craft.on
    ? {
        ...strokes,
        travel(a, from, to, height) {
          craft.travel(a, from, to)
          strokes.travel(a, from, to, height)
        },
        arrival(a, q, yaw, r) {
          craft.arrival(a, q, yaw, r)
          strokes.arrival(a, q, yaw, r)
        },
        // A low tide has no stroke climbing around the body.
        field: (a, ...rest) => (a.knee ? undefined : strokes.field(a, ...rest)),
      }
    : strokes
  const { jet, vortex } = energyRibbons(register)
  function bolt(parent, color, n = 9, r = 0.02) {
    const rods = Array.from({ length: n }, (_, i) =>
      part(parent, 'rod', i % 3 === 0 ? white : color, r, 1, r, 0.93, true),
    )
    const last = V(),
      next = V()
    return (t, start, end, width) => {
      last.copy(start)
      for (let j = 0; j < n; j++) {
        next.copy(start).lerp(end, (j + 1) / n)
        const a = Math.floor(t * 22) * 17.5 + j * 113.3
        if (j < n - 1) next.addScaledVector(V(sin(a), cos(a * 3.1), sin(a * 9.7)), width)
        link(rods[j], last, next)
        last.copy(next)
      }
    }
  }
  function animal(parent, a, scale) {
    const head = group(parent)
    head.scale.setScalar(scale)
    const dark = a.style === 'shadow' || a.panther,
      color = dark ? night : a.color
    part(head, 'chip', color, 0.44, 0.38, 0.65, 0.9).position.z = 0.15
    for (const s of [-1, 1]) {
      const ear = part(head, 'spike', color, 0.14, a.panther ? 0.333 : 0.77, 0.24)
      ear.position.set(0.32 * s, 0.37, -0.12)
      ear.rotation.x = -0.71
      part(head, 'round', a.panther ? 0xffc432 : white, 0.095, 0.065, 0.09, 1, true).position.set(
        0.263 * s,
        0.096,
        0.545,
      )
      part(head, 'rod', color, 0.04, 0.62, 0.04).position.set(0.44 * s, -0.067, 0.546)
      for (let j = 0; j < 4; j++)
        part(head, 'spike', white, 0.055, 0.17, 0.055).position.set(
          0.151 * s + j * 0.04 * s,
          -0.182,
          0.71 - j * 0.071,
        )
    }
    part(head, 'round', color, 0.32, 0.16, 0.51).position.set(0, 0.01, 0.483)
    part(head, 'round', color, 0.23, 0.081, 0.38).position.set(0, -0.27, 0.392)
    return head
  }
  function projectile(root, a) {
    if (forms.charge(root, a)) return
    const g = group(root),
      r = a.size
    const custom = shotMotif(part, g, a)
    if (custom) return custom
    if (a.totem) animal(g, a, Math.max(0.92, 2.77 * r))
    const solid = ['earth', 'sand', 'wood', 'ice', 'steel', 'paper', 'insect'].includes(a.style)
    const pieces = Array.from({ length: !solid ? 0 : a.style === 'insect' ? 23 : 9 }, (_, i) => {
      const color = i % 2 ? a.color : white
      if (a.style === 'paper') return part(g, 'box', color, 0.14, 0.012, 0.22)
      if (a.style === 'insect') return part(g, 'round', night, 0.037, 0.021, 0.062)
      if (a.style === 'sand' || a.style === 'earth')
        return part(g, 'chip', i % 2 ? 0x965920 : 0xffc767, 0.27 * r)
      if (a.style === 'wood' || a.style === 'ice')
        return part(g, 'petal', color, 0.27 * r, 0.28 * r, 1.93 * r)
      return part(g, 'petal', color, 0.05, 0.024, 0.316)
    })
    return (t, flight) => {
      if (flight && a.vanish) root.visible = sin(t * 12) > 0.54
      const u = t * 6
      for (const [i, m] of pieces.entries()) {
        const b = i * 2.39 + u,
          f = (t * 2 + i * 0.314) % 1
        const reach = r * 1.26 * (a.style === 'insect' ? 2.37 : 1)
        m.position.set(cos(b) * reach, sin(b) * reach, -f * (flight ? 6 : 1.8) * r)
        m.rotation.set(sin(b) * 0.48, cos(b) * 0.5, b)
      }
    }
  }
  function beam(a, from, to, life = 0.58, anchor = null, index = 0) {
    craft.beam(a, from, to, life, anchor)
    if (a.knee && craft.on) return
    const end = to.clone().sub(from)
    const current = V(),
      center = V()
    const root = register(from, life, (obj, t, x) => {
      if (anchor) {
        // Express the impact in the moving lip frame. Both endpoints
        // survive origin shifts and only the mouth follows the caster.
        end.add(obj.position)
        obj.visible = anchor(obj.position) !== false
        if (!obj.visible) return
        end.sub(obj.position)
      }
      current.copy(end).multiplyScalar(clamp(x * 5))
      dust?.(current, t, x)
      flow?.(t, x, current.length())
      stroke?.(t, current.length())
      for (const m of beams) link(m, center, current)
      const width = sin(x * Math.PI) ** 0.56
      for (const [i, m] of beams.entries())
        m.scale.x = m.scale.z = width * (anchor ? 0.012 + 0.017 * i : 0.053 + i * 0.118)
      arc?.(t, center, current, 0.23)
      for (const [i, m] of loops.entries()) {
        const f = (t * 2 + i / 7) % 1
        m.position.copy(current).multiplyScalar(f)
        m.scale.setScalar((0.23 + 1.17 * f) * width)
        m.lookAt(to)
      }
    })
    // Queued breaths are created after the visual update. Hide the unit
    // cylinders until the first frame with the correct width and length.
    if (anchor) {
      root.name = 'chakra/breathBeam'
      root.visible = false
    }
    const stroke = motion.beam(root, a, end, life, index)
    const slice = stroke && a.kind === 'strike'
    const flow = slice ? null : jet(root, a, end)
    const dust = a.dust ? dustBox(part, root) : null
    const beams = slice || craft.on
      ? []
      : [part(root, 'rod', white, 1, 1, 1, 0.91, true), part(root, 'rod', a.color, 1, 1, 1, 0.36, true)]
    const arc = !stroke && !craft.on && a.style === 'lightning' ? bolt(root, a.color, 19, 0.055) : null
    const loops = Array.from({ length: a.sound ? 7 : 0 }, () =>
      part(root, 'hoop', a.color, 1, 1, 1, 0.67, true),
    )
  }
  function mirrors(a, q, life, yaw) {
    craft.field(a, q, life, yaw)
    motion.field(a, q, life, yaw)
    const panels = [],
      darts = []
    const radius = a.radius * 0.77
    const base = register(q, life, (obj, t, x) => {
      const e = clamp(t * 3.1) * clamp((1 - x) * 5)
      for (const [i, panel] of panels.entries()) {
        panel.position.y = 1.42 * e + (i % 2 ? 0.24 : 0)
        panel.scale.set(0.93, e, 0.93)
        panel.rotation.x = 0.16 + 0.06 * sin(5 * t + i)
        const dart = darts[i]
        const f = t < 0.8 ? (t - 0.41) / 0.33 : (t - 0.99) / 0.33
        dart.visible = f > 0 && f < 1
        dart.position.copy(panel.position).lerp(V(0, 1.04, 0), clamp(f))
      }
    })
    for (let i = 0; i < 12; i++) {
      const b = yaw + ((i + 0.5) * TAU) / 12
      // Thin the near-side ice so the target remains readable through the ring.
      const near = cos(b - yaw) > 0.67
      const panel = group(base, radius * sin(b), 0, radius * cos(b))
      panel.rotation.order = 'YXZ'
      panel.rotation.y = b
      const pane = part(panel, 'box', 0x69daff, 1.25, 2.38, 0.13, near ? 0.137 : 0.65)
      part(pane, 'box', 0xf3ffff, 0.9, 0.95, 1.06, near ? 0.036 : 0.29)
      for (const s of [-1, 1]) {
        part(pane, 'box', 0xd6ffff, 0.03, 1, 1.14, near ? 0.42 : 0.91, true).position.x = 0.48 * s
        const stripe = part(pane, 'box', 0xedffff, 0.067, 0.39, 1.11, near ? 0.15 : 0.7, true)
        stripe.position.set(s * 0.16, s * 0.24, 0)
        stripe.rotation.z = -0.42
      }
      panels.push(panel)
      const needle = part(base, 'petal', white, 0.041, 0.045, 0.67, 1, true)
      needle.rotation.y = b
      darts.push(needle)
    }
  }
  function shadow(from, to, life) {
    const chain = [],
      start = V(),
      end = V(),
      side = V(),
      target = V(),
      direction = V()
    const root = register(to, life, (obj, t, x) => {
      start.subVectors(from, obj.position).setY(0.04)
      side.set(start.z, 0, -start.x).normalize()
      const progress = clamp(t * 3.7)
      end.copy(start)
      for (const [i, strip] of chain.entries()) {
        const u = ((i + 1) / chain.length) * progress
        target.copy(start).multiplyScalar(1 - u)
        target.y = 0.046
        target.addScaledVector(
          side,
          sin(Math.PI * u) * (0.4 * sin(9 * u + t * 4) + 0.14 * cos(4 * u - t * 2)),
        )
        direction.subVectors(target, end)
        strip.position.copy(end).lerp(target, 0.5)
        strip.scale.z = direction.length() + 0.095
        strip.rotation.y = Math.atan2(direction.x, direction.z)
        end.copy(target)
      }
    })
    for (let i = 0; i < 22; i++) chain.push(part(root, 'box', night, 0.159, 0.024, 1))
  }
  function field(a, q, life, yaw = 0, follow = null) {
    craft.field(a, q, life, yaw, follow)
    const shaped = motion.field(a, q, life, yaw, follow)
    const wall = a.kind === 'wall',
      guard = a.kind === 'guard'
    const radius = wall ? 2.45 : guard ? 1.57 : a.radius || 2.75
    const shadow = a.style === 'shadow',
      dark = a.effect === 'blackFire' || /amaterasu|flammes noires/.test(a.label)
    const sand = ['wood', 'earth', 'ice', 'sand'].includes(a.style)
    const prison = a.kind === 'bind',
      eye = ['eye', 'mind'].includes(a.style)
    const storm = a.style === 'lightning',
      fire = dark || a.style === 'fire'
    const bloom = a.key === 'sakura'
    const color = dark ? 0x31103d : bloom ? 0xff99c2 : a.color
    if (!wall && !guard && (a.pull || /tornade|tourbillon|ouragan/.test(a.label)))
      vortex(q, radius, color, a.pull, Math.min(1.48, life))
    const coffin = prison && a.style === 'sand'
    const meteor = /meteorit|chibaku/.test(a.label)
    // The spell layer brings its own flames, wind and domes. Solid walls,
    // spikes and the sand coffin stay as real objects in the street.
    const solid = coffin || (wall && sand) || (sand && !guard && a.style !== 'sand')
    const n =
      shaped?.userData.volume || meteor || (craft.on && !solid)
        ? 0
        : a.crystal && !wall
          ? 9
          : wall
            ? 11
            : shaped
              ? sand || shadow || bloom
                ? 18
                : fire
                  ? 10
                  : 9
              : sand || fire || shadow || bloom
                ? 28
                : 17
    const pieces = [],
      rings = [],
      arcs = []
    const root = register(q, life, (obj, t, x) => {
      if (follow) obj.position.copy(follow)
      motif?.(t, x)
      const e = clamp(x * 5) * clamp((1 - x) * 4)
      obj.scale.setScalar(Math.max(0.001, e))
      for (const [i, p] of pieces.entries()) {
        const f = i / n,
          b = f * TAU + (wall ? 0 : prison || guard ? 2 * t : 0.26 * t)
        const k = 0.74 + 0.25 * cos(i * 12.33)
        const rad = radius * (prison ? 0.55 : guard ? 0.9 : 0.34 + 0.64 * k) * (prison ? 1.3 - e * 0.69 : 1)
        if (coffin) {
          const u = f * 4.3 * TAU + t * 2.7
          const spiral = 0.58 + 0.139 * sin(f * Math.PI) + (1 - e) * 1.25
          p.position.set(spiral * cos(u), 0.13 + f * 1.94, spiral * sin(u))
          p.rotation.set(0, -u, 0.26)
        } else if (a.pull && !wall) {
          const u = (f * 4 + x * 1.85) % 1,
            turn = b + 9 * u,
            r = radius * (1 - u) ** 1.4
          p.position.set(r * cos(turn), 1.27 * u + 0.18 * sin(2 * b), r * sin(turn))
          p.rotation.set(3 * t, turn, -turn)
        } else if (wall) {
          p.position.set(
            (f - 0.45) * radius * 1.92,
            (0.44 + 0.02 * sin(i * 7)) * p.scale.y,
            Math.abs(f - 0.5) * 0.81,
          )
        } else if (shadow) {
          p.position.set(cos(b) * rad * 0.54, 0.043, sin(b) * rad * 0.54)
          p.rotation.y = -b
        } else {
          const y = sand ? 0.5 * p.scale.y : fire ? 0.32 * p.scale.y : 1.7 * ((f * 9.5 + t * 1.31) % 1)
          p.position.set(cos(b) * rad, y, sin(b) * rad)
          p.rotation.set(
            fire || sand ? 0.23 * sin(b) : b * 2,
            b + sin(t * 4 + i),
            sand ? -0.23 * cos(b) : sin(t * 6 + i) * 0.37,
          )
        }
      }
      for (const [i, p] of rings.entries()) {
        const f = (x * 2 + i * 0.33) % 1
        p.scale.setScalar(radius * (guard ? 0.81 : prison ? 0.38 : a.pull ? 1 - f : 0.21 + 0.86 * f))
        p.position.y = 0.045 + (prison || guard ? f * 1.9 : a.pull ? f * 1.2 : 0.1 * i)
      }
      if (iris) iris.rotation.z = t * -2.75
      for (const [i, fn] of arcs.entries()) fn(t + i, V(0, 11 + i, 0), V(cos(i), 0, sin(i)), 0.43)
      if (rock) {
        // The meteor lands on the scheduled hit and crumbles in place.
        const fall = clamp(t / 0.79)
        rock.position.y = 12 * (1 - fall * fall)
        rock.rotation.set(t * 1.57, t * 1.09, t * 0.83)
        rock.scale.setScalar(1.75 * clamp((0.99 - t) / 0.2))
      }
    })
    root.rotation.y = yaw
    const motif = fieldMotif(part, root, a, radius)
    for (let i = 0; i < n; i++) {
      const k = 0.8 + 0.24 * cos(i * 2.5)
      const partColor = dark ? (i % 3 ? night : color) : i % 3 === 1 && bloom ? 0xffdae5 : color
      const piece = coffin
        ? part(
            root,
            'chip',
            a.key === 'ryu' ? (i % 2 ? 0x221f34 : 0x726d94) : i % 2 ? 0xa66023 : 0xe7953f,
            0.164,
            0.25,
            0.49,
          )
        : wall
          ? part(root, 'box', partColor, 0.48, 2.85 * k + 0.37, 0.66, 0.9)
          : shadow
            ? part(root, 'box', night, radius * 0.98, 0.045, 0.089, 0.9)
            : sand
              ? part(
                  root,
                  a.style === 'wood' ? 'rod' : a.style === 'earth' && a.key !== 'kimimaro' ? 'box' : 'spike',
                  partColor,
                  0.24,
                  2.5 * k,
                  0.29,
                  0.88,
                )
              : fire
                ? part(root, 'petal', partColor, 0.39, 1.89 * k, 0.36, 0.83, !dark)
                : part(
                    root,
                    bloom || a.style === 'paper' ? 'box' : 'petal',
                    partColor,
                    0.093,
                    0.21,
                    0.03,
                    0.87,
                    !bloom,
                  )
      pieces.push(piece)
    }
    for (let i = 0; i < (craft.on ? 0 : shaped ? 1 : 3); i++) {
      const ring = part(root, 'hoop', color, 1, 1, 1, 0.84, !shadow)
      ring.rotation.x = Math.PI / 2
      rings.push(ring)
      if (storm && !shaped) arcs.push(bolt(root, color, 13, 0.065))
    }
    if ((guard || prison) && !craft.on)
      part(
        root,
        'round',
        color,
        radius * (prison ? 0.42 : 0.86),
        1.37,
        radius * (prison ? 0.42 : 0.86),
        0.18,
      ).position.y = 0.94
    if (a.pull && !craft.on) part(root, 'round', night, 0.59, 0.62, 0.59, 0.94).position.y = 1.22
    const iris = eye && !a.pull && !a.reflect && !a.sound ? group(root, 0, 1.25, 0) : null
    if (iris) {
      part(iris, 'round', color, 0.88, 0.88, 0.095, 0.64)
      part(iris, 'round', night, 0.2, 0.2, 0.14)
      if (!eyeMotif(part, iris, a.key)) {
        part(iris, 'hoop', night, 0.56, 0.56, 0.12).position.z = 0.09
        for (let i = 0; i < 3; i++) {
          const s = group(iris)
          s.rotation.z = (i * TAU) / 3
          part(s, 'round', night, 0.12, 0.12, 0.074).position.set(0, 0.56, 0.1)
          part(s, 'petal', night, 0.19, 0.076, 0.067).position.set(0.114, 0.567, 0.1)
        }
      }
    }
    const rock = meteor ? group(root) : null
    if (rock) {
      part(rock, 'chip', 0x5a4640, 0.93)
      // Interlocking fragments break up the silhouette on the falling mass.
      for (let i = 0; i < 19; i++) {
        const y = (2 * (i + 0.5)) / 19 - 1,
          r = Math.sqrt(1 - y * y)
        const shard = part(rock, 'chip', [0x785b51, 0x966649, 0x675153, 0x5b4035][i % 4], 0.49, 0.42, 0.55)
        shard.position.set(r * cos(i * 2.4), y, r * sin(i * 2.4)).multiplyScalar(0.77)
        shard.rotation.set(i, i * 1.35, i * 0.43)
      }
    }
  }
  function marker(q, life) {
    const base = register(q, life, (obj, t) => {
      obj.rotation.y = t * 0.95
      obj.scale.setScalar(0.81 + 0.06 * sin(t * 5))
    })
    for (let i = 0; i < 2; i++) {
      const ring = part(base, 'hoop', 0xffd24b, 0.78 - i * 0.22, 0.78 - i * 0.22, 0.78, 0.91, true)
      ring.rotation.x = Math.PI / 2
      ring.position.y = 0.09
    }
    for (let i = 0; i < 3; i++) {
      const b = group(base)
      b.rotation.y = (i * TAU) / 3
      part(b, 'petal', 0xffc225, 0.072, 0.26, 0.074, 0.9, true).position.set(0.58, 0.27, 0)
    }
    return () => {
      for (const entry of active) if (entry.root === base) finish(entry)
    }
  }
  function aura(a, root, life, rig) {
    const settle = craft.aura(a, root, life)
    const giant = a.label.includes('susano')
    const color = giant ? (a.key === 'itachi' ? 0xff5729 : a.key === 'madara' ? 0x449dff : 0x9b48ff) : a.color
    const g = register(
      root.position,
      life,
      (group, t, x, dt) => {
        guardian?.update(t, dt, light.release)
        group.position.copy(root.position)
        group.rotation.y = root.rotation.y
        for (const { head, wrist } of lions) {
          wrist.getWorldPosition(head.position)
          group.worldToLocal(head.position)
          head.rotation.y = Math.PI
        }
        for (const [i, wing] of wings.entries())
          wing.rotation.y = (i % 2 ? 1 : -1) * (0.52 + 0.28 * sin(9 * t))
        group.scale.setScalar(Math.max(0.001, clamp(x * 40) * clamp((1 - x) * 10)))
        for (const [i, item] of sparks.entries()) {
          const f = (t * 0.85 + i * 0.243) % 1,
            b = i * 2.39 + t * 1.28
          const r = 0.68 + sin(f * Math.PI) * 0.31
          item.position.set(r * cos(b), f * 2.24, r * sin(b))
          item.rotation.z = b
        }
      },
      () => guardian?.dispose(),
    )
    const guardian = giant ? spectralGuard(g, a) : null
    const lions = [],
      wings = []
    if (rig && a.label.includes('lions')) {
      for (const limb of rig.limbs)
        lions.push({ head: animal(g, { color: 0x65e5ff }, 0.43), wrist: limb.wrist })
    }
    if (a.label.includes('papillon')) {
      for (const y of [1, -1])
        for (const s of [-1, 1]) {
          const hinge = group(g, 0, 1.34, 0.19)
          wings.push(hinge)
          for (let i = 0; i < 3; i++) {
            const wing = part(
              hinge,
              'petal',
              i === 1 ? white : 0x3faaff,
              0.26,
              0.88 - i * 0.12,
              0.063,
              0.61,
              true,
            )
            wing.rotation.z = -y * s * (0.72 + i * 0.26)
            wing.position.set(0.66 * s, (0.53 - 0.18 * i) * y, 0)
          }
        }
    }
    const sparks = guardian || craft.on
      ? []
      : Array.from({ length: 16 }, () => part(g, 'petal', color, 0.033, 0.105, 0.04, 0.72, true))
    return () => {
      settle?.()
      for (const entry of active) if (entry.root === g) finish(entry)
    }
  }
  function ally(a, q, life, yaw) {
    const root = register(
      q,
      life,
      (obj, t, x, dt) => {
        obj.scale.setScalar(Math.max(0.001, clamp(t * 3) * clamp((life - t) * 3)))
        creature.update(t, dt)
      },
      () => creature.dispose(),
    )
    root.rotation.y = yaw
    const creature = spiritAlly(root, light.celMat, a)
    const dismiss = () => {
      for (const entry of active) if (entry.root === root) finish(entry)
    }
    return { dismiss, height: creature.height }
  }
  return {
    craft,
    update,
    clear,
    shift,
    forms,
    motion,
    projectile,
    vortex,
    beam,
    field,
    aura,
    ally,
    marker,
    mirrors,
    shadow,
  }
}
