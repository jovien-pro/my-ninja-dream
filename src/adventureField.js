import * as T from 'three'
import { Batch, V, group, clamp, PI, TAU, sin, cos } from './geo.js'
import { fighterParts } from './crowd.js'

// Positions on the village's own collision map, looking down the route.
export const courses = {
  relay: {
    name: 'Le relais des lanternes',
    brief: 'Franchis les six portiques dans l’ordre avant la fin du temps. Le chrono part au premier pas.',
    tip: 'Sprinte vers le portique doré. Pour slalomer, corrige ta direction par petites touches.',
    start: [0, 55, 0, 0.095],
  },
  stealth: {
    name: 'Les yeux du sentier',
    brief: 'Récupère les trois fragments sur le sentier du sanctuaire. Deux alertes et la piste est perdue.',
    tip: 'Observe le balayage des cercles rouges. Passe sur le côté libre ou saute par-dessus.',
    start: [0, 147, PI, 0.235],
  },
  rescue: {
    name: 'Un souffle sur chaque rive',
    brief: 'Porte secours aux trois blessés du Grand pont et de ses berges, dans l’ordre de ton choix.',
    tip: 'Reste dans chaque cercle vert le temps du soin. Tu peux longer les berges ou sauter dans la rivière.',
    start: [0, 34, 0, 0.17],
  },
  summit: {
    name: 'Au-dessus des tuiles',
    brief: 'Gravis la façade de la tour du Hokage et rejoins le sceau doré sur le toit.',
    tip: 'Sprinte droit contre le mur, sans relâcher. Garde le cap jusqu’au toit, même au passage des corniches.',
    start: [0, -21, 0, -0.36],
  },
  siege: {
    name: 'La dernière ligne',
    brief: 'Intercepte trois vagues d’orbes avant la grande porte. Au troisième impact, la défense cède.',
    tip: 'Déplace-toi de côté sur la ligne bleue. Reste dans le cercle doré quand l’orbe vire au rouge.',
    start: [0, 145, PI, 0.29],
  },
}

const gold = 0xffc246, ivory = 0xfff7ce, jade = 0x31ffba, sky = 0x61eaff, ink = 0x163146, red = 0xff3d26
// The long decay of these bells lets the relay's melody build a chord.
// The same notes return at each storey of the final ascent.
const chimes = [196, 262, 330, 392, 523, 659]

// Luminous seals use a single draw call per moving part. The renderer applies
// its film curve to the whole scene, including these linear vertex colours.
function ornament(parent, paint, alpha = 1) {
  const b = new Batch()
  paint(b)
  const data = new Float32Array(b.p.length)
  const rgb = new T.Color()
  for (let i = 0, j = 0; i < b.c.length; i += 4, j += 3) {
    rgb.setRGB(b.c[i] / 255, b.c[i + 1] / 255, b.c[i + 2] / 255, T.SRGBColorSpace)
    rgb.multiplyScalar(b.c[i + 3] === 4 ? 3.2 : 1).toArray(data, j)
  }
  const mesh = b.mesh(parent, new T.MeshBasicMaterial({
    side: T.DoubleSide, vertexColors: true, transparent: alpha < 1, opacity: alpha, depthWrite: alpha === 1,
  }))
  mesh.geometry.setAttribute('color', new T.BufferAttribute(data, 3))
  return mesh
}

function seal(parent, radius, color) {
  return ornament(parent, (b) => {
    b.place(0, 0.075, 0, [PI / 2, 0, 0], () => {
      b.ring(0, 0, 0, radius, radius, 0.041, color, 4, 48)
      b.ring(0, 0, 0, radius - 0.16, radius - 0.16, 0.013, color, 4, 48)
      for (let i = 0; i < 16; i++) {
        b.place(0, 0, 0, [0, 0, TAU * i / 16], () => {
          b.box(0, radius - 0.08, 0, i % 4 ? 0.044 : 0.2, 0.17, 0.03, color, 0, 4)
        })
      }
    })
  })
}

function arch(parent) {
  return ornament(parent, (b) => {
    for (const side of [-1, 1]) {
      const x = 1.65 * side
      b.box(x, 1.58, 0, 0.14, 3.48, 0.13, ink)
      b.box(x, 1.61, 0, 0.058, 3.34, 0.15, gold, 0, 4)
      for (const y of [0.2, 0.42, 2.98]) b.box(x, y, 0, 0.22, 0.1, 0.25, gold, 0, 4)
      b.ball(x, 2.63, 0, 0.17, 0.24, 0.17, 0xff6123, 4)
      b.box(x, 2.36, 0, 0.035, 0.17, 0.035, ivory, 0, 4)
      b.pipe([V(0, 3.2), V(1.6 * side, 3.23), V(2.07 * side, 3.35)], 0.071, ink)
      b.pipe([V(0, 3.25), V(1.6 * side, 3.28), V(2.12 * side, 3.4)], 0.036, gold, 4)
      b.pipe([V(0, 2.62), V(0.39 * side, 2.9)], 0.061, ivory, 4)
    }
    b.box(0, 0.065, 0, 3.3, 0.04, 0.09, gold, 0, 4)
    b.box(0, 3, 0, 3.87, 0.055, 0.06, gold, 0, 4)
    b.place(0, 3.12, 0, [0, 0, PI / 4], () => {
      b.box(0, 0, 0, 0.44, 0.44, 0.17, ink)
      b.box(0, 0, 0, 0.3, 0.3, 0.19, gold, 0, 4)
    })
  })
}

function fragment(parent) {
  return ornament(parent, (b) => {
    b.box(0, 0, 0, 0.4, 0.74, 0.075, ink)
    b.box(0, 0, 0, 0.346, 0.686, 0.08, ivory, 0, 4)
    for (const y of [-0.29, 0.29]) b.box(0, y, 0, 0.318, 0.04, 0.085, red)
    for (const sign of [-1, 1]) {
      b.ring(0, 0, 0.05 * sign, 0.111, 0.11, 0.014, 0x95271c)
      b.pipe([V(0, 0.2, 0.05 * sign), V(-0.04, 0, 0.05 * sign), V(0.04, 0, 0.05 * sign),
        V(0, -0.2, 0.05 * sign)], 0.02, ink)
    }
  })
}

// Seat ordinary townspeople with one knee raised and the injured arm held
// against the chest. Their clothing and facial features come from the crowd.
function patient(parent, mat, index, angle) {
  const { rig, v } = fighterParts({ walker: true, id: [0, 2, 7][index] }, (node, b) => b.mesh(node, mat))
  const { base, head, sides, chest } = rig
  parent.add(base)
  base.scale.setScalar(v.scale)
  base.position.y = 0.155 * v.scale
  // Leave the walking lane of the bridge clear for other pedestrians.
  if (index === 1) base.position.x = -0.75
  base.rotation.y = angle
  for (const { s, arm, forearm, leg, shin, foot } of sides) {
    const bend = s > 0 ? 2.25 : 1.68
    leg.rotation.set(bend, -0.21 * s, 0, 'YXZ')
    shin.rotation.x = s > 0 ? -1.58 : -0.35
    foot.rotation.x = 0.27 - bend - shin.rotation.x
    arm.rotation.set(s > 0 ? 0.52 : -0.31, 0, 0.26 * s)
    forearm.rotation.set(s > 0 ? 0.7 : 0.24, 0, s > 0 ? -1.48 : -0.14, 'ZXY')
  }
  return (time, treated, distance) => {
    base.visible = distance < 35
    if (!base.visible) return
    const breath = sin(3.2 * time + index)
    chest.rotation.x = (treated ? -0.04 : -0.25) + breath * 0.022
    head.rotation.set(treated ? 0.14 : -0.28 + breath * 0.05, 0.09 * cos(time), -0.09)
  }
}

export function createField({ scene, sim, env, celMat, bell, burst, notify }) {
  const root = new T.Group()
  const retries = {}
  let step = null, result = null
  let x, y, z
  const gap = (p) => Math.hypot(x - p.x, z - p.z)
  const height = (x, z) => sim.floor(x - env.origin.x, z - env.origin.z, 0.12, 0)
  function point(x, z, name, y = height(x, z)) {
    const marker = group(root, x, y, z)
    return { x, y, z, name, marker }
  }
  function status(p, progress, done = false) {
    return { target: { x: p.x, z: p.z, name: p.name }, progress, done }
  }
  function chime(freq) {
    bell(freq)
    burst(sim.p.clone().add(V(0, 0.88, 0)))
  }

  function relay(help) {
    const gates = [[0, 44], [1.84, 32], [-1.84, 20], [1.18, 7], [-1.84, -10], [0, -24]]
      .map(([x, z], i) => {
        const p = point(x, z, 'Portique ' + (i + 1))
        p.arch = arch(p.marker)
        return p
      })
    let index = 0, running = false, elapsed = 0, left = 16 + 8 * help
    return (dt, t) => {
      if (!running && Math.hypot(x, z - courses.relay.start[1]) > 0.65) running = true
      if (running) {
        left -= dt
        elapsed += dt
      }
      if (help < 2 && left <= 0) {
        return { failed: 'Le temps est écoulé. Les lanternes resteront allumées plus longtemps au prochain départ.' }
      }
      const gate = gates[index]
      if (Math.abs(x - gate.x) < 1.75 && Math.abs(z - gate.z) < 1.18 && Math.abs(y - gate.y) < 3.1) {
        gate.marker.visible = false
        chime(chimes[index])
        if (++index === gates.length) return { ...status(gate, '6 / 6', true), elapsed }
      }
      for (let i = index; i < gates.length; i++) {
        gates[i].marker.visible = i <= index + 1
        gates[i].arch.material.color.setScalar(i === index ? 1 + 0.17 * sin(t * 5) : 0.14)
      }
      const timer = help >= 2 ? 'Temps libre' : Math.ceil(left) + ' s'
      return status(gates[index], index + ' / 6 · ' + timer)
    }
  }

  function stealth(help) {
    const radius = 2.17 - help * 0.29
    const pieces = [-2.15, 2.15, 0].map((x, i) => {
      const p = point(x, 158 + 10 * i, 'Fragment ' + (i + 1))
      seal(p.marker, 1.37, gold)
      p.charm = fragment(p.marker)
      return p
    })
    const eyes = [153, 163, 173].map((z) => {
      const eye = group(root, 0, 0, z)
      seal(eye, radius, red)
      ornament(eye, (b) => {
        b.lathe(0, 0, 0, [[0.08, radius], [3.2, 0.05]], red, 4, 36)
      }, 0.12)
      ornament(eye, (b) => {
        b.ball(0, 3.2, 0, 0.27, 0.15, 0.15, red, 4)
        b.ball(0, 3.2, 0, 0.07, 0.14, 0.17, ink)
      })
      return eye
    })
    let index = 0, alerts = 0, delay = 0, inSight = false, age = 0
    return (dt, t) => {
      age += dt
      let inside = false
      for (let i = 0; i < eyes.length; i++) {
        const eye = eyes[i]
        eye.position.x = 3.36 * sin(age * (1.33 + i * 0.14) + i * 2.8)
        if (gap(eye.position) < radius * (1 - clamp(y, 0, 3.2) / 3.2) && y < 3.2) inside = true
        const piece = pieces[i]
        piece.marker.visible = i === index
        piece.charm.position.y = 1.36 + 0.13 * cos(t * 3)
        piece.charm.rotation.y = sin(2 * t) * 0.74
      }
      delay = inside ? delay + dt : 0
      if (!inside) inSight = false
      if (delay > 0.09 + help * 0.11 && !inSight) {
        inSight = true
        bell(156)
        if (++alerts === 2) return { failed: 'Deux alertes ont réveillé le guetteur. Surveille la course des yeux rouges avant de traverser.' }
        notify('Alerte · Une dernière chance')
      }
      const piece = pieces[index]
      if (gap(piece) < 1.48 && Math.abs(piece.y - y) < 2.2) {
        piece.marker.visible = false
        chime(chimes[index + 1])
        if (++index === pieces.length) return { ...status(piece, '3 / 3', true), clean: !alerts }
      }
      return status(pieces[index], index + ' / 3 · ' + alerts + ' alerte' + (inside ? ' !' : ''))
    }
  }

  function rescue() {
    const patients = [
      [-24.5, 31.7, 'Rive sud', -1.5],
      [-2.65, 24.5, 'Grand pont', -2.02],
      [20, 15.8, 'Rive nord', 1.25],
    ].map(([x, z, label, angle], i) => {
      const p = point(x, z, label)
      p.pose = patient(p.marker, celMat, i, angle)
      p.circle = seal(p.marker, 2.12, jade)
      p.badge = ornament(p.marker, (b) => {
        b.ring(0, 0, 0, 0.48, 0.48, 0.054, jade, 4)
        b.box(0, 0, 0, 0.16, 0.61, 0.16, jade, 0, 4)
        b.box(0, 0, 0, 0.61, 0.16, 0.16, jade, 0, 4)
      })
      p.healing = 0
      return p
    })
    let count = 0
    return (dt, t) => {
      let nearest = null
      for (const p of patients) {
        p.pose(t, p.healing >= 1, gap(p))
        if (p.healing >= 1) continue
        p.badge.rotation.y = Math.atan2(x - p.x, z - p.z)
        p.badge.position.y = 2.36 + 0.11 * sin(2.78 * t)
        p.circle.rotation.y = t * 0.44
        if (gap(p) < 2.15 && Math.abs(p.y - y) < 1.54) {
          p.healing = Math.min(1, p.healing + dt / 1.6)
          p.badge.scale.setScalar(1 - 0.44 * p.healing)
          p.circle.position.y = 0.85 * p.healing
          if (p.healing >= 1) {
            p.badge.visible = p.circle.visible = false
            chime(chimes[count + 1])
            if (++count === patients.length) return status(p, '3 / 3', true)
            notify('Blessé stabilisé · ' + count + ' / 3')
            continue
          }
        }
        if (!nearest || gap(p) < gap(nearest)) nearest = p
      }
      const care = gap(nearest) < 2.15 && Math.abs(nearest.y - y) < 1.54
        ? 'Soin ' + Math.floor(100 * nearest.healing) + ' %' : 'Secours'
      return status(nearest, care + ' · ' + count + ' / 3')
    }
  }

  function summit() {
    const roof = point(0, -48.52, 'Sceau du toit', 30.36)
    const circle = seal(roof.marker, 3.35, gold)
    const emblem = ornament(roof.marker, (b) => {
      for (let i = 0; i < 2; i++) b.place(0, 0, 0, [0, 0, PI / 4 * i], () => {
        for (let j = 0; j < 4; j++) b.place(0, 0, 0, [0, 0, PI / 2 * j], () => {
          b.box(0, 0.58, 0, 1.22, 0.054, 0.06, gold, 0, 4)
        })
      })
      b.ring(0, 0, 0, 0.43, 0.43, 0.068, ivory, 4)
    })
    const path = ornament(root, (b) => {
      for (const [y, z] of [[2.3, -33], [8, -34], [12, -34], [16, -35], [21, -35], [26, -35], [29, -39]]) {
        b.pipe([V(-0.87, y, z), V(0, y + 0.48, z), V(0.87, y, z)], 0.083, gold, 4)
      }
    }, 0.75)
    let note = 0
    return (dt, t) => {
      const done = gap(roof) < 3.6 && y >= 29 && y < 33.2
      if (done) chime(chimes[3])
      else if (gap(roof) < 20 && note < 3 && y >= 7 + note * 8) bell(chimes[note++])
      path.position.y = 0.15 * sin(4 * t)
      circle.rotation.y = t * 0.56
      emblem.position.y = 1.72 + 0.18 * cos(2 * t)
      emblem.rotation.z = t * 0.43
      return status(roof, 'Altitude · ' + Math.floor(clamp(y, 0, 30)) + ' / 30 m', done)
    }
  }

  function siege(help) {
    const wall = 145
    const line = ornament(root, (b) => {
      for (const z of [wall - 0.16, wall + 0.16]) b.box(0, 0.064, z, 10.1, 0.064, 0.08, sky, 0, 4)
      for (const x of [-5, 5]) {
        b.box(x, 1.04, wall, 0.083, 2.08, 0.083, sky, 0, 4)
        b.ball(x, 2.14, wall, 0.14, 0.14, 0.14, ivory, 4)
      }
    })
    const spread = 1.65 + 0.38 * help
    const goal = point(0, wall, 'Interception')
    const ring = seal(goal.marker, spread, gold)
    const balls = [0, -3.1, 3.1, 3.1, 0, -3.1, 3.1, -3.1, 0].map((x, i) => {
      const wave = Math.floor(i / 3)
      const speed = (7 + wave * 2) / (1 + 0.15 * help)
      const impact = (3.3 + wave * 8 + (i % 3) * (2.58 - wave * 0.35)) * (1 + 0.15 * help)
      const sphere = group(root, x, 0, 0)
      const rotor = ornament(sphere, (b) => {
        b.ball(0, 0, 0, 0.49, 0.49, 0.49, 0xff7719, 4, 16)
        b.ball(0, 0, -0.245, 0.32, 0.32, 0.32, ivory, 4)
        for (let i = 0; i < 2; i++) b.place(0, 0, 0, [0.34 + 1.48 * i, 0.28, 0], () => {
          b.ring(0, 0, 0, 0.69, 0.69, 0.054, gold, 4)
        })
      })
      ornament(sphere, (b) => {
        for (let j = -1; j <= 1; j++)
          b.pipe([V(j * 0.23, 0, 0), V(j * 0.31, 0, 0.72), V(j * 0.21, 0.3, 2.9 - Math.abs(j))],
            [0.2, 0.15, 0.008], red, 4)
      }, 0.61)
      return { x, wave, sphere, rotor, speed, impact }
    })
    let age = 0, hits = 0, misses = 0, wave = 1
    return (dt, t) => {
      age += dt
      let next = null
      for (const orb of balls) {
        if (orb.finished) continue
        const position = orb.sphere.position
        const remaining = orb.impact - age
        position.z = wall + remaining * orb.speed
        // Later volleys swerve, but always straighten above the marked lane.
        position.x = orb.x + orb.wave * 0.9 * sin(remaining * 3) * clamp(remaining - 0.4)
        orb.sphere.visible = position.z < 171
        position.y = 1.2 + 0.16 * sin(t * 5)
        orb.rotor.rotation.z = t * 4
        orb.rotor.material.color.setHex(remaining < 0.86 ? 0xff3d26 : 0xffffff)
        if (orb.sphere.visible && Math.abs(x - position.x) <= spread && Math.abs(z - position.z) < 1.52 && Math.abs(y) < 2) {
          orb.finished = true
          orb.sphere.visible = false
          chime(chimes[(hits++ % 3) + orb.wave])
        } else if (position.z < wall - 1.55) {
          orb.finished = true
          orb.sphere.visible = false
          bell(138)
          line.material.color.setScalar(0.82 - 0.22 * misses)
          if (++misses >= 3) return { failed: 'La porte a cédé sous trois impacts. Reste sur la ligne bleue et anticipe le prochain cercle.' }
          notify('Porte touchée · ' + misses + ' / 3')
        } else next ??= orb
      }
      if (!next) return { ...status(goal, hits + ' / 9 interceptés', true), clean: !misses }
      goal.x = goal.marker.position.x = next.x
      ring.rotation.y = t
      if (wave !== next.wave + 1) {
        wave = next.wave + 1
        notify(wave === 2 ? 'Deuxième vague · Surveille le cercle' : 'Dernière vague · Tiens bon !')
      }
      return status(goal, 'Vague ' + wave + '/3 · Porte ' + (3 - misses) + '/3')
    }
  }

  function clear() {
    root.removeFromParent()
    root.traverse((node) => {
      if (!node.isMesh) return
      node.geometry.dispose()
      if (node.material !== celMat) node.material.dispose()
    })
    root.clear()
    step = result = null
  }
  function start(id) {
    clear()
    step = ({ relay, stealth, rescue, summit, siege })[id](Math.min(2, retries[id] ?? 0))
    root.name = id
    scene.add(root)
    update(0, 0)
  }
  function update(dt, time) {
    if (!step || result) return result
    const { p } = sim
    x = p.x + env.origin.x
    y = p.y
    z = p.z + env.origin.z
    root.position.set(-env.origin.x, 0, -env.origin.z)
    const state = env.leaf === false ? { failed: 'Tu as quitté le village. Reviens au départ de l’épreuve.' } : step(dt, time)
    if (state.failed || state.done) {
      const id = root.name
      retries[id] = state.done ? 0 : (retries[id] ?? 0) + 1
      result = state
    }
    return state
  }
  return { start, clear, update }
}
