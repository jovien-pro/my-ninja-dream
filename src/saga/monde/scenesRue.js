// Courtyard scenes. Keep the two partners, the thing passed between them and
// the clock of the action together, even when the viewer walks away and back.
import * as T from 'three'
import { Batch, V, clamp, mix, CLOTH, WOOD, METAL } from '../../geo.js'
import { reachHand, grasp } from '../cast/habitants.js'
import { make } from '../cast/fabrique.js'
import { says } from '../cast/jeu.js'
import { phrasing } from './voice.js'
import { handheld, ready } from '../cast/figure.js'

const { sin, cos, PI, hypot, atan2, abs, min, max } = Math
const smooth = (x) => {
  const t = clamp(x)
  return t * t * (3 - 2 * t)
}
const windowed = (x, a, b, c, d) => smooth((x - a) / (b - a)) * smooth((d - x) / (d - c))
const angle = (a) => atan2(sin(a), cos(a))
const local = (id, x, z, sex, age, trade, tones, cut, color, more = {}) => ({
  x,
  z,
  spec: { id: 'riverain.' + id, sex, age, trade, tones, hair: { cut, color }, ...more },
})
// Leave the walking lanes (1.55 m either side of the centre), quest positions,
// shop thresholds and the mission's meeting point in front of the relay clear.
export const courtyards = [
  {
    kind: 'balle',
    pair: [
      local('akiho', -5.73, 99.63, 'f', 10, 'enfant', 'grenat', 'couettes', 'noir', { freckles: true }),
      local('rinji', -2.97, 100.51, 'h', 9, 'enfant', 'lagune', 'epis', 'roux'),
    ],
  },
  {
    kind: 'dango',
    pair: [
      local('ita', 3.39, 98.56, 'f', 46, 'cuisinier', 'indigo', 'bas', 'noir', { bulk: 'rond' }),
      local('yuki', 3.25, 100.32, 'h', 23, 'candidat', 'ocre', 'queue', 'châtain'),
    ],
  },
  {
    kind: 'kata',
    pair: [
      local('tosei', -3.19, 90.01, 'h', 19, 'ninja', 'mousse', 'court', 'noir', { bulk: 'sportif' }),
      local('chisa', -3.13, 91.46, 'f', 20, 'ninja', 'iris', 'queue', 'brun', { bulk: 'sportif' }),
    ],
  },
  {
    kind: 'pause',
    pair: [
      local('nanae', 3.81, 106.34, 'f', 66, 'tisserand', 'rose', 'chignon', 'gris', { glasses: true }),
      local('sakiho', 3.75, 107.95, 'h', 62, 'charpentier', 'pétrole', 'court', 'gris', { bulk: 'costaud' }),
    ],
  },
  {
    kind: 'kata',
    pair: [
      local('doshu', 3.65, 54.1, 'h', 31, 'garde', 'nuit', 'haut', 'brun', { bulk: 'costaud' }),
      local('maya', 3.81, 55.55, 'f', 23, 'candidat', 'grenat', 'nattes', 'châtain'),
    ],
  },
]

// Natural acceleration in metres, not a sine wave. Hands move together at the
// transfer. The receiver takes the weight down before throwing high on return.
export function ballPass(t) {
  const turn = Math.floor(t / 1.76),
    phase = t - 1.76 * turn
  const flight = clamp((phase - 0.64) / 0.85)
  return { thrower: turn % 2, flight, height: 0.5 * 9.81 * 0.85 * 0.85 * flight * (1 - flight), phase }
}
export function activity(kind, hour, wet) {
  if (kind === 'balle') return hour === 2 ? 'home' : wet ? 'abri' : 'balle'
  if (kind === 'kata') return hour === 2 ? 'veille' : wet ? 'pause' : 'kata'
  if (kind === 'dango' && hour === 2) return 'home'
  return kind
}
function equipment(parent, mat, make) {
  const b = new Batch()
  make(b)
  return b.mesh(parent, mat)
}
function temari(b) {
  b.ball(0, 0, 0, 0.115, 0.115, 0.115, 0xd6442b, CLOTH, 16)
  for (let i = 0; i < 4; i++)
    b.place(0, 0, 0, [(i * PI) / 4, PI / 6, i * 0.78], () => {
      b.ring(0, 0, 0, 0.114, 0.114, 0.008, i % 2 ? 0xffde81 : 0xfff0d7, CLOTH, 24)
    })
  b.ring(0, 0, 0, 0.115, 0.115, 0.014, 0x26546e, CLOTH)
}
const tastes = [0x76a85b, 0xfff1cf, 0xfa9083]
function snack(b, order = [0, 1, 2]) {
  b.pipe([V(0, -0.085), V(0, 0.255)], 0.006, 0xd09a58, WOOD)
  order.map(i => tastes[i]).forEach((c, i) => b.ball(0, 0.09 + i * 0.065, 0, 0.037, 0.036, 0.037, c, CLOTH, 10))
}
function basket(b) {
  // A low lacquered box with a tied cloth and a tray of skewers.
  for (const s of [-1, 1]) for (const q of [-1, 1]) b.box(0.17 * s, 0.39, 0.33 * q, 0.055, 0.78, 0.055, 0x633122, 0.008, WOOD)
  b.box(0, 0.77, 0, 0.48, 0.12, 0.87, 0x7d3021, 0.02, WOOD)
  b.box(0, 0.82, 0, 0.51, 0.04, 0.89, 0xe9aa4d, 0.01, METAL)
  b.box(0, 0.84, 0, 0.48, 0.025, 0.86, 0x302b39, 0.007, CLOTH)
  for (let i = -3; i <= 3; i++) b.place(-0.1, 0.887, i * 0.102, [0, 0, -1.55], () => snack(b))
  b.box(0, 0.27, 0, 0.41, 0.13, 0.73, 0x906039, 0.012, WOOD)
  for (let i = -1; i <= 1; i++) b.ball(0, 0.42, i * 0.223, 0.157, 0.14, 0.123, 0xd4b689, CLOTH, 10)
}
const palmTurn = (pitch, yaw) => new T.Quaternion().setFromEuler(new T.Euler(pitch, yaw, 0, 'YXZ'))
const hand = (l, x, y, z, pitch = 1.6, grip = 0.15, free = 0.54) =>
  reachHand(l, V(l.s * x, y, z), palmTurn(pitch, l.s * 0.12), grip, free)
function playBall(actor, pass, player) {
  const throwing = pass.thrower === player,
    { phase, flight } = pass
  const arms = throwing ? windowed(phase, 0.12, 0.64, 0.76, 1.31) :
    pass.target === undefined || pass.target === player ? windowed(phase, 0.83, 1.36, 1.53, 1.83) : 0
  actor.tilt = 0.45 * sin(PI * flight)
  actor.mood = 'joie'
  actor.hands = (limbs, chest, skull) => {
    chest.rotation.x += 0.12 * arms - 0.085
    skull.rotation.x += 0.07 * arms
    // A real 23 cm ball, held between the palms of two different-sized
    // children. Leave space for the curled fingertips to close around it.
    const span = 0.115 / actor.body.root.scale.x + 0.032
    for (const l of limbs)
      reachHand(l, V(l.s * span, 0.19 + 0.27 * arms, -0.29 - 0.18 * arms), palmTurn(1.37 + 0.59 * arms, -l.s * 0.12), 0.1)
  }
}
function receive(a, out) {
  const [left, right] = a.body.figure.limbs
  left.wrist.localToWorld(out.set(0, -0.078, 0))
  out.lerp(right.wrist.localToWorld(a.target.set(0, -0.078, 0)), 0.5)
  return out
}
// The fourth place is marked by a pair of small wet sandal prints. Three
// interrupted ripples spread across the stones as the returning ball lifts.
function prints(b) {
  for (const side of [-1, 1]) b.place(side * 0.105, 0, side * 0.042, -side * 0.12, () => {
    b.ball(0, 0, 0.064, 0.043, 0.003, 0.047, 0x578890, CLOTH, 12)
    b.ball(0, 0, -0.041, 0.052, 0.003, 0.067, 0x70b6ba, CLOTH, 12)
    for (let j = -2; j <= 2; j++) b.box(j * 0.016, 0.002, -0.05, 0.004, 0.003, 0.085, 0x56828e, 0, CLOTH)
  })
}
function ripples(b) {
  for (let i = 0; i < 3; i++) {
    const radius = 0.26 + 0.09 * i
    for (let j = 0; j < 3; j++) {
      const start = PI * (j * 2 / 3 + i * 0.27)
      const points = Array.from({ length: 14 }, (_, k) => {
        const a = start + k * 0.13
        return V(radius * sin(a), 0, radius * cos(a))
      })
      b.pipe(points, 0.006, i === 1 ? 0xfceaae : 0xadf2ef, CLOTH, 4)
    }
  }
}

// Pick a clear place on the courtyard floor from the player's current
// view. Even looking straight over the courier's shoulder, the catch and
// the footprints must be visible beside all three silhouettes.
function fourthPlace(point, hero, players, game, height) {
  const { camera } = game
  camera.updateMatrixWorld()
  const across = p => V(p.x, p.y + 1.05, p.z).project(camera).x
  const screen = [across(hero), ...players.map(a => across(a.p))]
  const spots = [[-4.42, 98.05], [-4.25, 102.55], [-6.74, 101.9], [-6.92, 98.38],
    [-2.08, 102.4], [-1.47, 98.25], [-7.36, 100.25], [-1.25, 100.96]]
  const view = V()
  let best = -Infinity, ground = 0
  for (const [x, z] of spots) {
    const d = hypot(x - hero.x, z - hero.z)
    if (d < 1.8 || d > 5.2 || players.some(a => hypot(a.p.x - x, a.p.z - z) < 1.45)) continue
    const y = height(x, z, 0.28)
    if (!Number.isFinite(y) || abs(y) > 0.23) continue
    view.set(x, y + 1.12, z).project(camera)
    if (view.z < 0 || view.z >= 1 || abs(view.x) > 0.84 || abs(view.y) > 0.53) continue
    // Reward a clear line of sight without pushing the catch off the edge.
    const clear = min(...screen.map(px => abs(view.x - px)), 0.96 - abs(view.x))
    const score = clear - 0.08 * abs(view.x) - 0.03 * abs(d - 3.2)
    if (score > best) {
      point.set(x, 1.12 + y, z)
      best = score
      ground = y
    }
  }
  return ground
}

function practise(a, t, i) {
  // Two exchanges, then both step out of guard and bow on a shared beat.
  const round = t % 10.25
  const bow = windowed(round, 8.35, 8.81, 9.09, 9.67)
  const ready = 1 - windowed(round, 7.63, 8.17, 9.64, 10.22)
  const local = (round + i * 1.94) % 3.88
  const jab = windowed(local, 0.2, 0.39, 0.45, 0.77),
    cross = windowed(local, 0.62, 0.85, 0.94, 1.25)
  const dodge = windowed(local, 2.1, 2.31, 2.46, 2.75) - windowed(local, 2.55, 2.78, 2.98, 3.32)
  a.mood = ready > 0.5 ? 'colère' : 'calme'
  a.hands = (limbs, chest, skull) => {
    chest.rotation.x -= ready * (0.09 + 0.18 * (jab + cross)) + 0.34 * bow
    chest.rotation.z += 0.39 * dodge * ready
    chest.rotation.y += ready * (0.26 * (cross - jab) - 0.17 * dodge)
    skull.rotation.y -= 0.2 * (cross - jab) * ready
    skull.rotation.z -= 0.19 * dodge * ready
    skull.rotation.x -= 0.18 * bow
    for (const [j, l] of limbs.entries()) {
      const extension = j ? cross : jab
      hand(
        l,
        mix(0.22, 0.157 - 0.07 * extension, ready),
        mix(-0.065, 0.43 + 0.09 * extension + 0.05 * abs(dodge), ready),
        mix(-0.13, -0.22 - 0.37 * extension, ready),
        mix(0.24, 2.41 - 0.76 * extension, ready),
        ready,
        0.91,
      )
    }
  }
}
// The skewer lies across the fingers, parallel to the local thumb axis.
// Turn the grip until the last sweet reaches the lips, even as the head
// nods or follows a passer-by. Solve after the final head pose.
const held = V(-0.025, -0.058, 0)
const upright = palmTurn(1.48, 0.23)
const zAxis = V(0.35, -0.55, -0.759).normalize()
const xAxis = V().crossVectors(V(0.45, -0.65, 0.56), zAxis).normalize()
const bite = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(xAxis, V().crossVectors(zAxis, xAxis), zAxis))
const socket = palmTurn(-PI / 2, 0)
function tasteFood(a) {
  const { skull, limbs, root } = a.body.figure
  const person = a.build.person
  const y = (person.face.mouth.y - 18) * (person.head ?? 1.05) * 0.001
  const at = V(0, y, -0.133).applyQuaternion(skull.quaternion).add(skull.position)
  const tip = held.clone().setZ(-0.22 / root.scale.x).applyQuaternion(bite)
  const goal = V(0.22, 0.26, -0.3).lerp(at.sub(tip), a.taste)
  reachHand(limbs[1], goal, upright.clone().slerp(bite, a.taste), 0.84)
}
function serve(a, t, i) {
  const taste = windowed(t % 6.4, 1.65, 2.35, 3.08, 3.77)
  const reach = windowed(t % 6.4, 0.15, 0.86, 1.65, 2.31)
  a.taste = i ? taste : 0
  if (i && taste > 0) a.voice = { open: 0.5 * taste, round: 0.34, beat: 0 }
  a.mood = i ? 'joie' : 'calme'
  a.tilt = i ? -0.08 * taste : -0.23 * (1 - reach)
  a.hands = ([l, r], chest, skull) => {
    if (i) {
      r.fist = 0.84
      skull.rotation.x -= 0.097 * taste
      chest.rotation.x -= 0.032 * taste
    } else {
      chest.rotation.y += 0.36 * (1 - reach)
      chest.rotation.x -= 0.11 * (1 - reach)
      hand(l, 0.22, 0.205 + 0.145 * reach, -0.38 - 0.07 * reach, 1.07 + 0.5 * reach)
      hand(r, 0.23, 0.097 + 0.2 * reach, -0.28 - 0.14 * reach, 1.32, 0.84, 0.25)
    }
  }
}
function discuss(a, t, i, act) {
  const part = (t + i * 3.2) % 6.4
  a.mood = act === 'abri' ? 'doute' : act === 'veille' ? 'calme' : 'joie'
  if (part < 2.31) {
    a.voice = { beat: 0.5 + 0.45 * sin(part * 5), round: 0.33, open: 0.43 + 0.34 * cos(part * 17) }
    a.gesture = { name: act === 'abri' ? 'montre' : i ? 'donne' : 'parle', age: part }
  } else if (act === 'pause' && part > 5) a.gesture = { name: 'rire', age: part - 5 }
  if (act === 'abri') a.tilt = 0.27
}

// Make room on the side of the player's path, not along its length. Pushing
// radially away from the player would swap sides in one frame at the centre.
function makeRoom(a, x, z, hero, vx, vz, dt, first) {
  const speed = hypot(vx, vz)
  let dx = x - hero.x, dz = z - hero.z
  let push = max(0, 0.86 - hypot(dx, dz))
  if (speed > 0.3 && speed < 50) {
    const along = (dx * vx + dz * vz) / speed, across = (dz * vx - dx * vz) / speed
    const lead = max(0.75, speed * 0.23)
    push = max(0, 0.86 - abs(across)) * smooth(1 - (along - 0.35) / lead) * smooth(1 + along / 0.85)
    const side = abs(across) > 0.08 ? Math.sign(across) : Math.sign(a.asideZ * vx - a.asideX * vz) || 1
    dx = -vz * side
    dz = vx * side
  } else if (hypot(dx, dz) < 0.08) {
    dx = a.asideX || -Math.sign(x) || 1
    dz = a.asideZ
  }
  if (abs(hero.y) >= 1.9) push = 0
  const reach = push / (hypot(dx, dz) || 1)
  const xStep = dx * reach - a.asideX, zStep = dz * reach - a.asideZ
  const ease = first ? 1 : min(1 - Math.exp(-dt * (push ? 15 : 9)), dt * 4.2 / max(1e-6, hypot(xStep, zStep)))
  a.asideX += xStep * ease
  a.asideZ += zStep * ease
}

// The budget is shared with the game’s passers. No synchronous construction when
// entering a street, and a pair never starts its routine with one missing body.
export function streetScene(site, game, height) {
  const { kind, pair } = site,
    tier = handheld() ? 'phone' : 'crowd'
  const root = new T.Group(),
    props = []
  root.name = 'Rue · ' + kind
  game.actors.add(root)
  const players = pair.map((p, i) => ({
    build: make(p.spec),
    p: V(p.x, 0, p.z),
    target: V(),
    asideX: 0, asideZ: 0,
    yaw: atan2(p.x - pair[1 - i].x, p.z - pair[1 - i].z),
  }))
  const prop = (build) => {
    const item = equipment(root, game.celMat, build)
    props.push(item)
    return item
  }
  const ball = kind === 'balle' ? prop(temari) : null,
    tray = kind === 'dango' ? prop(basket) : null
  const snacks = tray ? [prop(snack), prop(snack)] : null
  const to = V()
  const fourth = V(), courier = { target: V(), body: {} }
  let pending = null, match = null, marks, ripple, answer, orderTime = null, ground = 0
  let last = -1,
    previousX, previousZ, budget = 0,
    shelter = 0,
    carry = 0,
    clock = 0
  const leave = () => {
    if (courier.hands && says.hands === courier.hands) delete says.hands
    if (match) clock = (match.holder === 1 ? 1 : 0) * 1.76
    match = pending = null
    if (marks) marks.visible = ripple.visible = false
  }
  const palms = (id, out) => id === 3 ? out.copy(fourth) : receive(id === 2 ? courier : players[id], out)
  function prepareBall(dt, hero, pass) {
    if (!match && !pending) return pass
    const actor = game.hero()
    if (!actor.grounded || Math.abs(hero.y) > 0.72 || players.every(a => hypot(a.p.x - hero.x, a.p.z - hero.z) > 3.65)) {
      leave()
      return ballPass(clock)
    }
    // No sudden cut in the flight that was under way when the player joined.
    if (pending && !shelter && (pass.flight === 1 || pass.phase < 0.2)) {
      match = pending(pass.flight === 1 ? 1 - pass.thrower : pass.thrower)
      pending = null
      fourth.set(-4.42, 1.12, hero.z > 99.9 ? 98.05 : 102.16)
    }
    if (!match) return pass
    const { from, to, phase, focus, echo } = match.step(dt)
    if (match.finished) {
      leave()
      return ballPass(clock)
    }
    if (echo && !marks?.visible) {
      ground = fourthPlace(fourth, hero, players, game, height)
      if (!marks) {
        marks = prop(prints)
        marks.name = 'Les pas de Nao'
        ripple = prop(ripples)
      }
      marks.position.set(fourth.x, ground + 0.016, fourth.z)
      marks.rotation.y = atan2(fourth.x - hero.x, fourth.z - hero.z)
      ripple.position.copy(marks.position)
    }
    const target = focus === 3 ? fourth : players[focus].p
    const delta = angle(atan2(hero.x - target.x, hero.z - target.z) - actor.yaw)
    if (actor.speed < 0.5) game.sim.face(actor.yaw + delta * (1 - Math.exp(-dt * 11)))
    // The invisible receiver lowers the ball, then brings it up for the toss.
    const recoil = to === 3 ? windowed(phase, 1.4, 1.66, 1.7, 2.15) : 0
    fourth.y = ground + 1.12 - 0.17 * recoil + (from === 3 ? 0.32 * smooth(phase / 0.64) : 0)
    if (marks) {
      marks.visible = echo
      const lift = from === 3 ? clamp(phase / 1.38) : 0
      ripple.visible = lift > 0 && lift < 1 && !game.still
      ripple.scale.set(0.52 + lift, 1, 0.52 + lift)
      ripple.rotation.y = lift * 0.72
    }
    const shot = { ...ballPass(min(phase, 1.75)), thrower: from, target: to, phase, echo }
    courier.body.figure = actor.figure
    courier.body.root = actor.figure?.limbs?.[0]?.wrist && actor.figure.root
    if (courier.body.root) {
      playBall(courier, shot, 2)
      says.hands = courier.hands
    }
    return shot
  }
  return {
    root,
    players,
    get action() { return match?.prompt ?? null },
    get playing() { return !!(pending || match) },
    leave,
    join(start) {
      if (ball && !match && !pending) pending = start
    },
    order(picked) {
      // Replace the three pigments only. The table and skewer stay intact.
      const b = new Batch()
      snack(b, picked)
      for (const food of snacks) {
        const pigment = food.geometry.getAttribute('pigment')
        pigment.array.set(b.c)
        pigment.needsUpdate = true
      }
      orderTime = undefined
    },
    reply(index, text, mood) {
      answer = { index, words: phrasing(text), age: 0, mood }
    },
    update(t, range, act, hero, greeting) {
      if (act === 'home' || !game.env.leaf) {
        leave()
        root.visible = false
        return
      }
      const { origin } = game.env
      for (const player of players)
        if (!player.body) {
          if (!ready(player.build.person, tier, range)) {
            root.visible = false
            return
          }
          player.body = player.build(root, game.celMat, { tier, patient: true })
        }
      const first = last < 0 || !root.visible || last > t
      const dt = first ? 0.03 : min(0.12, t - last)
      // 18 ms is already longer than a frame at 60 Hz. Keep every nearby
      // sample, especially while the ball changes hands. In the distance
      // only, keep the fractional time left over from the previous sample.
      const every = range > 16 ? 1/12 : range > 9 ? 1/24 : 0
      if (!first && (!dt || dt + budget + 1e-8 < every)) return
      budget = first ? 0 : clamp(dt + budget - every, 0, every)
      const vx = first ? 0 : (hero.x - previousX) / dt, vz = first ? 0 : (hero.z - previousZ) / dt
      previousX = hero.x
      previousZ = hero.z
      root.visible = true
      last = t
      if (orderTime === undefined) orderTime = t
      const camera = game.camera.position
      if (answer && (answer.age += dt) > answer.words.duration + 0.55) answer = null
      // Finish the throw first. The catcher carries the ball under the eaves,
      // then the two return to the same patch of grass as the sky clears.
      let pass = ball && ballPass(clock)
      if (ball && act !== 'balle' && (pending || match)) {
        leave()
        pass = ballPass(clock)
      }
      if (ball && !match) {
        if (!shelter && (act === 'balle' || (pass.flight > 0 && pass.flight < 1))) {
          clock += dt
          pass = ballPass(clock)
        }
        if (act === 'abri' && (pass.flight <= 0 || pass.flight >= 1)) {
          carry = pass.flight === 1 ? 1 - pass.thrower : pass.thrower
          shelter = clamp(shelter + dt * 0.75)
        } else if (act === 'balle') shelter = clamp(shelter - dt * 0.58)
      }
      for (const [i, a] of players.entries()) {
        const { x, z } = pair[i],
          k = smooth(shelter)
        const targetX = mix(x, i ? -4.24 : -5.75, k) - origin.x
        const targetZ = mix(z, i ? 97.33 : 97.22, k) - origin.z
        makeRoom(a, targetX, targetZ, hero, vx, vz, dt, first)
        let px = targetX + a.asideX, pz = targetZ + a.asideZ
        let y = height(px, pz, 0.28)
        if (!Number.isFinite(y) || abs(y) > 0.23) {
          px = targetX
          pz = targetZ
          y = height(px, pz, 0.28)
        }
        if (!Number.isFinite(y) || abs(y) > 0.23) {
          leave()
          root.visible = false
          return
        }
        const beforeX = a.p.x,
          beforeZ = a.p.z
        a.p.set(px, y, pz)
        const moved = first ? 0 : hypot(px - beforeX, pz - beforeZ)
        a.stride = (a.stride || 0) + moved
        a.speed = min(4.4, moved / dt)
        if (a.speed > 0.25) a.heading = atan2(beforeX - px, beforeZ - pz)
        a.body.root.visible = hypot(a.p.x - camera.x, a.p.z - camera.z) > 1.05 || camera.y > 2.35
        a.body.root.position.copy(a.p)
      }
      if (ball) pass = prepareBall(dt, hero, pass)
      for (const [i, a] of players.entries()) {
        a.hands = a.voice = a.gesture = null
        a.tilt = 0
        const partner = match ? (pass.echo ? fourth : hero) :
          answer && !tray ? hero : players[1 - i].p
        const face = atan2(a.p.x - partner.x, a.p.z - partner.z)
        const target = a.speed > 0.25 && shelter ? a.heading : face
        const pivot = clamp(angle(target - a.yaw) * (1 - Math.exp(-dt * 12)), -dt * 9, dt * 9)
        a.yaw += pivot
        const direction = a.speed > .25 ? a.yaw - a.heading : 0
        if (ball && !shelter) playBall(a, pass, i)
        else if (ball && carry === i) {
          playBall(a, { thrower: i, phase: 0, flight: 0 }, i)
          a.mood = 'doute'
        } else if (act === 'dango') serve(a, t - (orderTime ?? 0), i)
        else if (a.speed > 0.25) a.mood = 'doute'
        else if (act === 'kata') practise(a, t, i)
        else discuss(a, t, i, act)
        if (match && pass.echo) a.mood = 'doute'
        if (answer) {
          a.gesture = null
          a.voice = null
          a.mood = 'calme'
          if (answer.index === i) {
            a.voice = answer.words.at(answer.age)
            a.mood = answer.mood
            if (!a.hands) a.gesture = { name: 'parle', age: answer.age }
          }
        }
        const toHero = angle(atan2(a.p.x - hero.x, a.p.z - hero.z) - a.yaw)
        const said = greeting?.who === a ? greeting : null
        const follow = said?.hero && abs(toHero) < 2
        a.body.pose({
          t,
          dt,
          yaw: a.yaw,
          turn: pivot / dt,
          forward: cos(direction),
          strafe: sin(direction),
          stride: a.stride,
          speed: a.speed,
          vertical: 0,
          floor: () => a.p.y,
          gaze: follow ? clamp(toHero, -1.1, 1.1) : 0,
          tilt: a.tilt,
          hands: a.hands,
          voice: said?.voice ?? a.voice,
          mood: said?.mood ?? a.mood,
          gesture: said?.gesture ?? a.gesture,
        })
      }
      if (ball) {
        ball.visible = !shelter || players[carry].body.root.visible
        if (match) {
          const palm = (id, out) => id === 2 && !courier.body.root
            ? out.set(hero.x, hero.y + 1.15, hero.z) : palms(id, out)
          palm(pass.thrower, ball.position)
          ball.position.lerp(palm(pass.target, to), pass.flight)
          ball.position.y += pass.height
          const spin = sin(PI * pass.flight) * dt
          ball.rotation.x += 8.3 * spin
          ball.rotation.z += 4.7 * spin
        } else if (shelter) receive(players[carry], ball.position)
        else {
          receive(players[pass.thrower], ball.position)
          ball.position.lerp(receive(players[1 - pass.thrower], to), pass.flight)
          ball.position.y += pass.height
          ball.rotation.x = t * 3.7
          ball.rotation.z = t * 4.68
        }
      }
      if (tray) {
        tray.position.set(3.68 - origin.x, players[0].p.y, 99.33 - origin.z)
        snacks.forEach((food, i) => {
          food.visible = players[i].body.root.visible
          if (i) tasteFood(players[i])
          grasp(players[i].body.figure, 1, 0.006)
          const wrist = players[i].body.figure.limbs[1].wrist
          wrist.localToWorld(food.position.copy(held))
          wrist.getWorldQuaternion(food.quaternion).multiply(socket)
        })
      }
    },
    clear() {
      leave()
      for (const a of players) a.body?.dispose()
      for (const p of props) p.geometry.dispose()
      root.removeFromParent()
    },
  }
}
