import { journeyWeather } from './journeyWeather.js'
import { simplePad } from './padHints.js'
import { language } from './i18n.js'
import { Batch, V, group, cylinder, clamp, cos, sin, TAU, CLOTH, LIGHT, WOOD, GOLD } from './geo.js'

const gold = 0xffc442,
  navy = 0x20243d,
  scarlet = 0xe22a1f,
  pale = 0xffead1,
  teal = 0x40ffcf
const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z)
const at = (target, p, r) => dist(target, p) < r && Math.abs(target.y - p.y) < 2.65
const sign = [-1, 1]
const lantern = (b, color) => {
  b.lathe(
    0,
    0,
    0,
    [
      [-0.38, 0.165],
      [-0.335, 0.24],
      [-0.22, 0.31],
      [0, 0.35],
      [0.22, 0.31],
      [0.335, 0.24],
      [0.38, 0.165],
    ],
    color,
    LIGHT,
    22,
  )
  for (const s of sign) {
    cylinder(b, 0, 0.365 * s - 0.037, 0, 0.21, 0.074, navy, WOOD)
    cylinder(b, 0, 0.325 * s, 0, 0.261, 0.018, gold, GOLD)
    cylinder(b, 0, 0.21 * s, 0, 0.32, 0.012, scarlet, CLOTH)
  }
  cylinder(b, 0, -0.52, 0, 0.022, 0.14, navy, CLOTH)
  cylinder(b, 0, -0.675, 0, 0.049, 0.18, scarlet, CLOTH)
  b.ring(0, 0.433, 0, 0.085, 0.081, 0.017, gold, GOLD)
}
const feather = (b, s) => {
  const tip = V(1.05 * s, 0.08, -0.42)
  for (let i = 0; i < 6; i++) {
    const end = tip.clone().add(V(-s * 0.099 * i, -0.044 * i, 0.158 * i))
    b.pipe(
      [V(0.01, 0, -0.19 + 0.078 * i), V(0.42 * s, 0.1, -0.28 + 0.12 * i), end],
      [0.06, 0.105, 0.006],
      i === 0 ? scarlet : pale,
      CLOTH,
    )
  }
}
function banner(b) {
  for (const s of sign) {
    cylinder(b, 1.51 * s, 0, 0, 0.052, 3.54, navy, WOOD)
    b.box(1.51 * s, 3.32, 0, 0.16, 0.28, 0.16, gold, 0.02, GOLD)
    b.box(1.51 * s, 2.38, 0, 0.42, 1.58, 0.04, scarlet, 0, CLOTH)
    b.box(1.51 * s, 1.74, 0, 0.44, 0.066, 0.05, gold, 0, GOLD)
    b.ring(1.51 * s, 2.63, 0.023, 0.14, 0.14, 0.033, pale)
  }
  b.box(0, 3.12, 0, 3.81, 0.12, 0.19, navy, 0.01, WOOD)
  b.box(0, 3, 0, 3.76, 0.04, 0.13, gold, 0, GOLD)
  for (let j = -4; j <= 4; j++)
    b.place(j * 0.286, 2.87, 0, [0, 0, 0.17 * j], () =>
      b.box(0, 0, 0, 0.15, 0.25, 0.02, j % 2 ? scarlet : pale, 0, CLOTH),
    )
}
function courier(b) {
  b.pipe(
    [V(0, 0, 0.64), V(0, 0, 0), V(0, 0.06, -0.32), V(0, 0.29, -0.51), V(0, 0.24, -0.75)],
    [0.016, 0.18, 0.11, 0.123, 0.007],
    pale,
    CLOTH,
  )
  b.ball(0, 0.373, -0.5, 0.081, 0.046, 0.09, scarlet, CLOTH)
  for (const s of sign) b.ball(s * 0.096, 0.299, -0.534, 0.023, 0.028, 0.026, navy)
  b.place(0, -0.19, 0, [0, 0, 1.57], () => {
    cylinder(b, 0, -0.28, 0, 0.069, 0.56, scarlet)
    cylinder(b, 0, -0.19, 0, 0.071, 0.38, gold)
  })
}
function seal(b) {
  b.place(0, 0, 0, [0.1, 0, 0.42], () => {
    cylinder(b, 0, -0.366, 0, 0.127, 0.735, navy)
    cylinder(b, 0, -0.252, 0, 0.131, 0.5, pale)
    for (const s of sign) cylinder(b, 0, s * 0.269, 0, 0.143, 0.05, gold, GOLD)
    cylinder(b, 0, -0.033, 0, 0.15, 0.066, scarlet)
  })
}
function ring(b, r, c) {
  b.place(0, 0.084, 0, [Math.PI / 2, 0, 0], () => b.ring(0, 0, 0, r, r, 0.039, c, LIGHT, 48))
}

export function journeyField(game, quest, team, offset = 0) {
  const { scene, sim, env, celMat, bell, burst } = game,
    { mode } = quest
  const p = sim.p,
    start = p.clone(),
    origin = env.origin.clone()
  const yaw = quest.yaw ?? game.yaw(),
    sn = sin(yaw),
    cs = cos(yaw)
  const root = group(scene),
    b = new Batch()
  root.name = quest.title
  const weather = journeyWeather(root, game, quest.id, yaw)
  const rand = (quest.title.charCodeAt(1) + quest.title.length) % 13
  const flip = rand % 2 ? 1 : -1
  // `scale`: a short street brings everything closer (saga/monde/sorties.js).
  const scale = quest.scale ?? 1
  const spot = (f, l = 0) => {
    const far = (f + offset) * scale,
      x = start.x - sn * far + l * cs,
      z = start.z - cs * far - l * sn
    return V(x, sim.floor(x, z, 0.15, -Infinity), z)
  }
  const prop = (node, draw, height = 0) => {
    draw(b)
    const mesh = b.mesh(node, celMat)
    mesh.position.y = height
    return mesh
  }
  const create = (f, l = 0) => {
    const node = group(root)
    node.position.copy(spot(f, l))
    node.rotation.y = yaw
    return node
  }
  const bearing = (v, name, progress) => ({ target: { name, x: v.x + origin.x, z: v.z + origin.z }, progress })
  const shine = (node, y = 2.55) => {
    const obj = prop(
      node,
      (b) => b.place(0, 0, 0, [0, 0, 0.785], () => b.box(0, 0, 0, 0.32, 0.32, 0.31, gold, 0.012, LIGHT)),
      y,
    )
    return obj
  }
  const chime = (node, tone = 622) => {
    bell(tone)
    burst(node.position.clone().add(V(0, 1, 0)))
  }
  let elapsed = 0,
    clock = 0,
    index = 0,
    mistakes = 0,
    ward = false,
    slow = 0,
    reach = 0,
    active = !offset
  let race = null,
    play,
    event
  if (offset) {
    event = create(0)
    prop(event, (b) => lantern(b, teal), 1.69)
    prop(event, (b) => ring(b, 2, teal))
    shine(event, 2.57)
  }
  function miss() {
    if (ward) {
      ward = false
      bell(523)
      return
    }
    mistakes++
    bell(164)
  }
  const range = () => (reach > 0 ? 0.94 : 0)
  if (mode === 'race') {
    const gates = [7, 16, 24, 34].map((f, i) => {
      const node = create(f, flip * [0.2, -2.14, 1.96, 0][i])
      prop(node, banner)
      const marker = shine(node, 3.65)
      return { node, marker }
    })
    let started = false
    race = spot(0, 1.15)
    const speed = clamp(4.5 + 0.43 * team.won - 0.34 * team.lost + rand * 0.079, 3.55, 7.6)
    play = (dt) => {
      if (!started && dist(start, p) > 0.24) {
        started = true
        bell(392)
      }
      if (started) elapsed += dt
      const step = (elapsed * speed) / scale
      const segment = Math.min(3, [7, 16, 24, 34].filter((d) => d < step).length)
      const ds = [0, 7, 16, 24, 34],
        lanes = [1.15, 0.42, -1.7, 1.48, 0.57]
      const t = clamp((step - ds[segment]) / (ds[segment + 1] - ds[segment]))
      race.copy(spot(step, flip * (lanes[segment] * (1 - t) + lanes[segment + 1] * t)))
      gates.forEach(({ marker }, i) => {
        marker.visible = i === index
        marker.rotation.y = clock * 3
      })
      if (at(gates[index].node.position, p, 1.52 + range())) {
        const { node } = gates[index++]
        chime(node)
        node.visible = false
        if (index === 4) return { done: true }
      }
      if (step > 34)
        return { failed: 'Takeru passe la dernière bannière et te tend la main. « On change de côté ? »' }
      return bearing(
        gates[index].node.position,
        'Porte ' + (index + 1) + ' / 4',
        started ? 'Takeru à ' + Math.ceil((34 - step) * scale) + ' m de l’arrivée' :
          simplePad() ? (language() === 'en' ? 'Sprint · Push the stick all the way' : 'Sprinte · Stick à fond') :
            'Sprinte · Maj ou gâchette gauche',
      )
    }
  } else if (mode === 'hunt' && quest.prey) {
    // Something else than the bird, brought by the story: src/saga/monde/betes.js.
    const last = p.clone()
    let pace = 0
    const run = quest.prey({
      root, mat: celMat, sim, p, start, yaw, bearing, chime, reach: range,
      clock: () => clock,
      pace: () => pace,
      ring: (node) => prop(node, (b) => ring(b, 1.41, gold)),
    })
    run(0)
    play = (dt) => {
      if (dt > 0) pace += (dist(last, p) / dt - pace) * Math.min(1, dt * 8)
      last.copy(p)
      return run(dt)
    }
  } else if (mode === 'hunt') {
    const bird = create(8)
    const body = group(bird, 0, 1.32, 0)
    prop(body, courier)
    const wings = sign.map((s) => prop(body, (b) => feather(b, s)))
    prop(bird, (b) => ring(b, 1.41, gold))
    let lead = 8
    play = (dt) => {
      lead = Math.min(34, lead + (dt * (index ? 3.5 : 2.16)) / scale)
      bird.position.copy(spot(lead, flip * 2.35 * sin(0.311 * lead + rand)))
      body.position.y = (index ? 2.49 : 1.45) + 0.17 * sin(clock * 4)
      body.rotation.y = Math.PI - 0.46 * cos(0.311 * lead + rand) * flip
      wings.forEach((wing, i) => (wing.rotation.z = sign[i] * 0.81 * sin(clock * 12)))
      const dy = p.y - bird.position.y
      if (dist(p, bird.position) < 1.76 + range() && Math.abs(dy) < 3) {
        if (index && dy > 0.44) {
          chime(bird)
          return { done: true }
        }
        if (!index) {
          chime(bird, 440)
          index++
          lead = Math.min(34, lead + 8)
        }
      }
      return bearing(
        bird.position,
        'Oiseau messager',
        index ? 'Saute sous l’oiseau · 1 / 2' : 'Approche pour dénouer le fil',
      )
    }
  } else if (mode === 'stealth') {
    const caches = [10, 21, 33].map((f, i) => {
      const node = create(f, flip * [1.69, -1.97, 0.83][i])
      const paper = prop(node, seal, 1.23)
      prop(node, (b) => ring(b, 1.38, gold))
      const marker = shine(node)
      const eye = create(f - 4)
      prop(eye, (b) => {
        ring(b, 1.54, scarlet)
        ring(b, 1.36, scarlet)
      })
      const device = prop(
        eye,
        (b) => {
          b.ball(0, 0, 0, 0.335, 0.203, 0.203, scarlet, LIGHT)
          b.ball(0, 0, 0.138, 0.086, 0.164, 0.073, navy)
          for (let k = 0; k < 8; k++)
            b.place(0, 0, 0, (k * TAU) / 8, () => b.pipe([V(0, 0, 0), V(0, -0.8, 1.46)], 0.016, scarlet, LIGHT))
        },
        0.89,
      )
      return { node, marker, paper, eye, device, f }
    })
    play = () => {
      caches.forEach(({ node, paper, marker, eye, f }, i) => {
        marker.visible = i === index
        paper.rotation.y = clock * 2
        marker.rotation.y = clock * 3
        eye.position.copy(spot(f - 4, 2.32 * sin(clock * 1.67 + rand + i * 2.2)))
        if (eye.visible && at(eye.position, p, 1.48) && p.y - eye.position.y < 1.04) {
          eye.visible = false
          miss()
        }
      })
      if (mistakes >= 2) return { failed: 'Une seconde alerte a fait verrouiller le quartier.' }
      if (at(caches[index].node.position, p, 1.47 + range())) {
        const { node } = caches[index++]
        node.visible = false
        chime(node)
        if (index === 3) return { done: true }
      }
      return bearing(
        caches[index].node.position,
        'Pièce ' + (index + 1) + ' / 3',
        'Saute ou contourne · ' + mistakes + ' / 2 alertes',
      )
    }
  } else if (mode === 'escort') {
    const lamp = create(1)
    const fire = prop(lamp, (b) => lantern(b, gold), 1.36)
    const circle = prop(lamp, (b) => ring(b, 2.85, teal))
    const finish = create(34)
    prop(finish, banner)
    let way = 1,
      life = 1
    play = (dt) => {
      const close = at(lamp.position, p, 2.92 + range())
      life = clamp(life + dt * (close ? 0.78 : -0.21))
      if (!life && ward) {
        ward = false
        life = 1
      }
      if (!life) return { failed: 'La flamme s’est éteinte. Reste à l’intérieur du cercle et suis ses écarts.' }
      way += (dt * (close ? 2.74 : 1.17)) / scale
      lamp.position.copy(spot(way, 2.34 * sin(way * 0.41 + rand)))
      fire.position.y = 1.64 + 0.16 * sin(clock * 2.6)
      fire.rotation.z = 0.27 * sin(clock * 3)
      fire.scale.setScalar(0.52 + 0.48 * life)
      circle.scale.setScalar(1 + range() / 2.9)
      if (way >= 33 && close) {
        chime(lamp)
        return { done: true }
      }
      way = Math.min(way, 34)
      return bearing(
        lamp.position,
        'Flamme ' + Math.ceil(life * 100) + ' %',
        (close ? 'Escorte' : 'Reviens dans le cercle') + ' · ' + Math.floor(way * scale) + ' / ' + Math.round(33 * scale) + ' m',
      )
    }
  } else if (mode === 'defend') {
    const chest = create(1)
    prop(chest, (b) => {
      b.box(0, 0.49, 0, 1.7, 0.98, 1.1, 0x99512c, 0.039, WOOD)
      for (const s of sign) b.box(s * 0.61, 0.49, 0, 0.093, 1.02, 1.15, navy, 0.01)
      b.box(0, 0.54, 0, 1.75, 0.084, 1.18, gold, 0, GOLD)
    })
    const shots = [-1, 1, -1, 1, 1, -1].map((side, i) => {
      const lane = side * flip * (2.27 + 0.43 * sin(rand + i))
      const node = create(21, lane)
      const ball = prop(
        node,
        (b) => {
          b.ball(0, 0, 0, 0.422, 0.422, 0.422, scarlet, LIGHT, 15)
          b.ring(0, 0, 0, 0.51, 0.51, 0.047, gold, LIGHT)
          b.pipe([V(0, 0, 0), V(0, 0, -2.78)], [0.23, 0.006], gold, LIGHT)
        },
        1,
      )
      prop(node, (b) => ring(b, 1.35, scarlet))
      node.visible = false
      return { node, ball, lane }
    })
    let shot = 0
    play = (dt) => {
      const { node, ball, lane } = shots[shot]
      elapsed += dt
      const f = 21 - elapsed * (4.78 + 0.38 * shot)
      node.visible = true
      node.position.copy(spot(f, lane * clamp((f - 1) / 7)))
      ball.rotation.z = clock * 4
      if (at(node.position, p, 1.46 + range()) || f <= 3.35) {
        if (f <= 3.35) miss()
        else {
          chime(node)
          index++
        }
        node.visible = false
        elapsed = 0
        shot++
        if (index === 4) return { done: true }
        if (mistakes === 2)
          return { failed: 'Le second impact a fendu la caisse. Avance vers le tir dès qu’il apparaît.' }
      }
      const target = shots[shot].node.position
      return bearing(target, 'Intercepte le tir', index + ' / 4 parades · ' + mistakes + ' / 2 impacts')
    }
  }
  return {
    mode,
    get race() {
      return race
    },
    get active() {
      return active
    },
    assist(id, n) {
      if (id === 'kaede') slow = 3 + n
      else if (id === 'rino') reach = 4 + n
      else ward = true
    },
    update(dt) {
      weather.update(dt)
      if (!origin.equals(env.origin) || dist(start, p) > 85) return { abandoned: true }
      if (!active) {
        elapsed += dt
        if (elapsed > 15) return { abandoned: true }
        if (!at(event.position, p, 2.15))
          return bearing(event.position, quest.title, 'Entre dans le cercle ou poursuis ta route')
        event.visible = false
        chime(event, 440)
        elapsed = 0
        active = true
        game.notify(quest.goal)
      }
      slow -= dt
      reach -= dt
      dt *= slow > 0 ? 0.57 : 1
      clock += dt
      return play(dt)
    },
    clear() {
      weather.clear()
      root.removeFromParent()
      root.traverse((o) => o.geometry?.dispose())
    },
  }
}
