import * as T from 'three'
import { V, group, clamp, atan2, cos, sin, min, max, abs, TAU, PI } from './geo.js'
import { toadForm } from './toadForm.js'

const contracts = {
  toad: { life: 13.6, size: 2.17, color: 0x74ffcb },
  guard: { life: 12.3, size: 1.55, color: 0xff9d55 },
  torrent: { life: 14, size: 1.18, color: 0x71ddff },
  choir: { life: 15, size: 0.429, color: 0xf9cbff },
}
// Two six-note lines, the second entering just behind the first one.
const song = [
  [293.66, 392, 440, 523.25, 440, 293.66],
  [196, 261.63, 293.66, 349.23, 293.66, 146.83],
]
const angle = (a, b) => atan2(b.x - a.x, b.z - a.z)
const horizontal = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const smooth = (t) => clamp(t) ** 2 * (3 - 2 * clamp(t))
const peak = (v, center, width) => max(0, 1 - abs(v - center) / width)

// One transparent pass for concentric inscriptions. These sit outside the actor
// scene so they never cast a shadow or become ink-edged in the portrait pass.
function seal(parent, color) {
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    side: T.DoubleSide,
    uniforms: { t: { value: 0 }, ink: { value: new T.Color(color) } },
    vertexShader: `
    varying vec2 mark;
    void main(){mark=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
    `,
    fragmentShader: `
    varying vec2 mark;
    uniform vec3 ink;
    uniform float t;
    float line(float d,float w){return 1.-smoothstep(w,w+fwidth(d),abs(d));}
    void main(){
      float r=length(mark);
      float a=atan(mark.y,mark.x)+t*.19;
      float ring=line(r-.97,.006)+line(r-.921,.015)+line(r-.79,.007)+line(r-.76,.003);
      float petals=line(r-.51-.23*cos(6.*a),.007);
      float bars=line(sin(a*48.),.22)*step(.81,r)*step(r,.897);
      vec2 p=vec2(r*cos(mod(a+.392699,.785398)-.392699)-.615,r*sin(mod(a+.392699,.785398)-.392699));
      float knots=line(length(p)-.128,.01)+line(abs(p.x)+abs(p.y)-.084,.014);
      float power=(ring+bars+petals+knots)*.94+.37*exp(-abs(r-.87)*15.);
      gl_FragColor=vec4((ink+.25)*power,1.-smoothstep(.21,1.,t));
    }`,
  })
  const mesh = new T.Mesh(new T.PlaneGeometry(2, 2), mat)
  mesh.rotation.x = -PI / 2
  parent.add(mesh)
  return mesh
}

// A projected wave runs ahead of each singer. Rings in one mesh keep the
// number of draw calls independent of the number of crests in a note.
function soundWave(parent, color) {
  const shape = new T.RingGeometry(0.914, 1, 56)
  const mat = new T.MeshBasicMaterial({
    color,
    transparent: true,
    side: T.DoubleSide,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
  const wave = new T.InstancedMesh(shape, mat, 3)
  wave.frustumCulled = false
  wave.visible = false
  parent.add(wave)
  return wave
}

export function summons({ scene, light, sim, impact, burst, shoot, restore, audio, motion }) {
  let active = null
  const ground = (p) => sim.floor(p.x, p.z, 0.12, p.y)
  function clear() {
    if (!active) return
    for (const root of [active.actors, active.fx]) {
      root.removeFromParent()
      root.traverse((o) => {
        if (!o.isMesh) return
        if (o.isInstancedMesh) o.dispose()
        o.geometry.dispose()
        if (o.material !== light.celMat) o.material.dispose()
      })
    }
    active = null
  }

  // Try both sides of the player. A narrow street or a roof edge should not
  // put the summon on the ground behind a house.
  function arrival(c, size, sign) {
    const small = c.id === 'choir'
    let best,
      score = Infinity
    for (const side of small ? [sign] : [1, -1]) {
      for (let j = 0; j < 4; j++) {
        const d = small ? 1.84 : 1.9 + size * 0.87
        const candidate = c.origin
          .clone()
          .addScaledVector(c.direction, small ? 2.034 + j * 0.733 : 1.8 + size * 2.087 + j * 1.13)
          .addScaledVector(c.right, side * d * (1 - j * 0.154))
        candidate.y = ground(candidate)
        let cost = abs(candidate.y - c.origin.y) + j * 0.371
        for (let i = 0; i < 5; i++) {
          const a = (TAU * i) / 5
          const h = sim.floor(
            candidate.x + size * 1.18 * sin(a),
            candidate.z + size * 1.18 * cos(a),
            0.12,
            Infinity,
          )
          cost += abs(h - candidate.y) * 0.65
        }
        if (cost < score) {
          score = cost
          best = candidate
        }
      }
    }
    return best
  }

  function cast(id, origin, direction, target, art) {
    if (!Object.hasOwn(contracts, id)) return false
    clear()
    const { size, life, color } = contracts[id],
      forward = V(direction.x, 0, direction.z)
    if (forward.lengthSq() < 0.0001) forward.set(0, 0, -1)
    forward.normalize()
    const c = (active = {
      id,
      art,
      size,
      life,
      t: 0,
      origin: origin.clone(),
      direction: forward,
      target: target.clone(),
      right: V(-forward.z, 0, forward.x),
      actors: group(light.actors),
      fx: group(scene),
      team: [],
    })
    for (const [index, kind] of (id === 'choir' ? ['alto', 'tenor'] : [id]).entries()) {
      const sign = index ? -1 : 1,
        root = group(c.actors)
      const pose = toadForm(root, light.celMat, kind)
      root.position.copy(arrival(c, size, sign))
      root.scale.setScalar(0.001)
      root.rotation.y = angle(root.position, origin)
      const glyph = seal(c.fx, index ? 0xffdb73 : color)
      glyph.position.copy(root.position)
      glyph.position.y += 0.078
      glyph.visible = false
      c.team.push({
        root,
        pose,
        sign,
        index,
        glyph,
        entered: false,
        fall: 0,
        step: 0,
        from: root.position.clone(),
        to: root.position.clone(),
        wave: id === 'choir' ? soundWave(c.fx, index ? 0xffc777 : color) : null,
        note: -10,
        turn: root.rotation.y,
      })
    }
    return true
  }

  function shift(delta) {
    if (!active) return
    const c = active
    c.origin.add(delta)
    c.target.add(delta)
    for (const a of c.team) {
      a.to.add(delta)
      a.from.add(delta)
      a.root.position.add(delta)
      a.glyph.position.add(delta)
      if (a.wave) a.wave.position.add(delta)
    }
  }

  // Alternate sides of the marked point. If the player travels on, the
  // contract closes ranks around them again at the next attack.
  function mark(c, p) {
    if (horizontal(c.origin, p) < 14) return c.target.clone()
    const v = p.clone().addScaledVector(c.direction, 8)
    v.y = ground(v)
    return v
  }

  function turn(a, dt, rate = 6) {
    const diff = a.turn - a.root.rotation.y
    a.root.rotation.y += atan2(sin(diff), cos(diff)) * (1 - Math.exp(-rate * dt))
  }
  function settle(a, dt) {
    const q = a.root.position,
      level = ground(q)
    if (level > q.y - 0.001) {
      q.y = level
      a.fall = 0
    } else {
      a.fall += dt * 31
      q.y = max(q.y - a.fall * dt, level)
    }
  }

  function heavy(c, a, t, dt, p) {
    const ram = c.id === 'guard',
      q = a.root.position
    const cycle = ram ? 2.74 : 3.05,
      duration = ram ? 0.892 : 1.055
    const phase = t - 1.01 - a.step * cycle
    if (phase < 0 || a.step >= 4) {
      settle(a, dt)
      const squash = a.step ? peak(phase, duration + 0.65 - cycle, 0.313) : peak(phase, -0.42, 0.258)
      a.turn = angle(q, p)
      turn(a, dt, 4)
      a.pose(t, 0.85 * squash, 0, max(0, sin(phase * 4)) * 0.224, 0, 0, sin(t * 3))
      return
    }
    if (!a.travelling) {
      const goal = mark(c, p)
      const to = a.to.copy(goal)
      const side = a.step % 2 ? 1 : -1
      if (ram) {
        // Longer sweeps criss-cross a structure and cut through it at intervals.
        const offset = goal.clone().sub(q).setY(0)
        if (offset.lengthSq() < 0.01) offset.copy(c.direction)
        to.addScaledVector(offset.normalize(), 5.19).addScaledVector(c.right, side * 1.38)
      } else if (a.step) {
        to.addScaledVector(c.right, side * 3.86).addScaledVector(c.direction, a.step % 2 ? 1.47 : -1.95)
      }
      const d = horizontal(q, to)
      if (d > (ram ? 26 : 30)) to.lerp(q, 1 - (ram ? 26 : 30) / d)
      to.y = ground(to)
      a.from.copy(q)
      a.turn = angle(q, to)
      a.travelling = true
      a.travelDust = 0
      a.span = horizontal(q, to)
    }
    turn(a, dt, 6.43)
    const u = clamp((phase - 0.514) / duration)
    const height = sin(PI * u)
    const squash = phase < 0.514 ? smooth(phase / 0.46) : 1 - smooth(u / 0.144)
    if (ram) {
      const stride = sin(u * PI * 8)
      a.pose(t, squash + 0.19 * abs(stride), 0, 0.31 * height, 0, height, 0, stride)
    } else {
      a.pose(t, squash, height, 0.554 * height, 0, 0, 0)
    }
    if (phase < 0.514) return
    q.lerpVectors(a.from, a.to, u)
    if (ram) {
      // A low charge breaks obstacles at the height of the leading shoulder.
      // Ground following is re-evaluated after damage has changed the terrain.
      const level = ground(q)
      q.y = min(level, a.from.y + 3.1 * u) + 0.209 * abs(sin(u * PI * 4))
      if (u * a.span >= a.travelDust && u < 0.95) {
        a.travelDust = u * a.span + 3.79
        impact(
          q
            .clone()
            .addScaledVector(V(sin(a.turn), 0, cos(a.turn)), 1.664)
            .add(V(0, 1.205, 0)),
          3.79,
          0.416,
          'taijutsu',
        )
      }
    } else {
      q.y += (4.33 + 0.113 * a.span) * 4 * u * (1 - u)
    }
    if (u >= 1) {
      a.step++
      a.travelling = false
      impact(
        q.clone(),
        ram ? 6.71 : 10.45,
        ram ? 0.727 : 0.99,
        ram ? 'taijutsu' : 'frog',
        undefined,
        undefined,
        c.art,
        c.direction,
      )
    }
  }

  function torrent(c, a, t, dt, p) {
    const q = a.root.position
    const cadence = 1.99
    const phase = t - 0.71 - a.step * cadence
    if (phase < 0 && t - a.note > 0.42) {
      // Hold the gaze on the player between volleys.
      a.turn = angle(q, p)
    } else {
      a.turn = angle(q, mark(c, p))
    }
    turn(a, dt, 7)
    const breath = peak(phase < -0.95 ? phase + cadence : phase, 0.651, 0.58)
    const recoil = peak(phase < -0.95 ? phase + cadence : phase, 0.886, 0.197)
    const hop = horizontal(q, p) > 12
    if (hop && !a.hop && phase < 0.126) {
      a.hop = 0.001
      a.from.copy(q)
      a.to.copy(p).addScaledVector(c.direction, 2.1).addScaledVector(c.right, 3.54)
      a.to.y = ground(a.to)
    }
    let air = 0
    if (a.hop) {
      a.hop = min(1, a.hop + dt * 1.68)
      air = sin(a.hop * PI)
      q.lerpVectors(a.from, a.to, a.hop)
      q.y += air * 2.315
      if (a.hop === 1) a.hop = 0
    } else settle(a, dt)
    a.pose(
      t,
      0.217 * breath + 0.286 * recoil + 0.471 * peak(t, 0.28, 0.196),
      air,
      breath,
      0.6 * breath,
      -0.4 * recoil,
      sin(t * 1.38) * (1 - breath),
    )
    if (phase >= 0.764) {
      const from = q.clone().addScaledVector(V(sin(a.turn), 0.69, cos(a.turn)), c.size * 1.49)
      const goal = mark(c, p)
      if (a.step) goal.addScaledVector(c.right, 2.13 * sin(a.step * 4.29))
      a.note = t
      shoot('water', from, goal, 0.568, 5.121, 0.555, 38, null, c.art)
      a.step++
    }
  }

  function singers(c, a, t, dt, p) {
    const q = a.root.position
    const phase = t - 0.79 - a.step * 2.54
    if (!a.hop && horizontal(q, p) > 2.98) {
      a.from.copy(q)
      a.to
        .copy(p)
        .addScaledVector(c.right, a.sign * 1.62)
        .addScaledVector(c.direction, 1.13)
      a.to.y = ground(a.to)
      a.hop = 0.001
    }
    let flight = 0
    if (a.hop) {
      a.hop = min(1, a.hop + dt * 2.592)
      flight = sin(a.hop * PI)
      q.lerpVectors(a.from, a.to, a.hop)
      q.y += flight * 0.719
      if (a.hop === 1) a.hop = 0
    } else settle(a, dt)
    const sing = peak(phase < -1.09 ? phase + 2.54 : phase, 0.505, 0.487)
    a.turn = angle(q, p)
    turn(a, dt, 6)
    a.pose(
      t + a.index,
      0.234 * peak(phase, 0.208, 0.2) + 0.319 * peak(t, 0.229, 0.206),
      flight,
      sing,
      sing,
      0,
      sin(t * 3.15),
    )
    if (phase >= 0.591) {
      a.note = t
      audio?.bell(song[a.index][a.step % song[a.index].length])
      a.step++
      a.wave.position.copy(q).add(V(0.664 * sin(a.turn), 0.473, 0.664 * cos(a.turn)))
      a.pendingNote = true
    }
    const age = t - a.note
    const w = a.wave
    if (a.pendingNote && age >= 0.326) {
      a.pendingNote = false
      burst('heal', p.clone().add(V(0, 0.57, 0)), 0.978)
      restore(5)
    }
    w.visible = age < 0.526
    if (w.visible) {
      const center = p.clone().add(V(0, 0.868, 0))
      w.lookAt(center)
      const reach = w.position.distanceTo(center)
      const u = age / 0.526
      w.material.opacity = (1 - u) * 0.835
      const m = new T.Matrix4()
      for (let i = 0; i < 3; i++) {
        const f = max(0, u - i * 0.124)
        const r = 0.113 + f * 0.637
        w.setMatrixAt(i, m.makeScale(r, r, 1).setPosition(0, 0, min(1.05, f * 1.618) * reach))
      }
      w.instanceMatrix.needsUpdate = true
    }
  }

  function update(dt, p) {
    if (!active) return
    const c = active
    c.t += dt
    if (c.t >= c.life) {
      for (const a of c.team) burst('frog', a.root.position.clone(), c.size * 1.86)
      clear()
      return
    }
    for (const a of c.team) {
      const t = c.t - a.index * 0.291,
        size = c.size,
        place = a.root.position
      if (t < 0) continue
      const sealAge = t / 1.49
      a.glyph.visible = sealAge < 1
      if (a.glyph.visible) {
        a.glyph.material.uniforms.t.value = sealAge
        a.glyph.scale.setScalar((0.19 + smooth(t / 0.412)) * (size * 1.72 + 0.367))
      }
      if (!a.entered && t >= 0.179) {
        a.entered = true
        motion?.arrival(c.art, place, a.turn, size * 1.45)
        burst('frog', place.clone().add(V(0, 0.154, 0)), size * 1.84)
      }
      const scale = smooth((t - 0.141) / 0.267) * smooth((c.life - c.t) / 0.273)
      a.root.visible = scale > 0.002
      if (!a.root.visible) continue
      a.root.scale.setScalar(size * scale)
      if (c.id === 'choir') singers(c, a, t, dt, p)
      else if (c.id === 'torrent') torrent(c, a, t, dt, p)
      else heavy(c, a, t, dt, p)
      // Let the camera pass through a large companion without seeing its interior.
      const eye = light.u.eye.value
      if (horizontal(eye, place) < size * 1.63 && abs(eye.y - (place.y + size)) < size * 1.338)
        a.root.visible = false
    }
  }
  return {
    cast,
    update,
    shift,
    clear,
    get active() {
      return active?.id ?? null
    },
    get remaining() {
      return active ? active.life - active.t : 0
    },
  }
}
