// The sixty attackers: the game's own people, faces and clothes included, all
// wearing the same red sash and each trade its own gear, so that a runner, a
// door, a goose carrier, a sapper and a lookout are told apart from 40 metres.
import { V, PI, WOOD, CLOTH, METAL, LIGHT, GOLD } from '../../../geo.js'
import { figurants } from '../action/figurants.js'

const straw = 0xd2b06a, red = 0xb23327, cream = 0xeadbb4, leather = 0x7a4b2e, hide = 0x5d3822, iron = 0x59606c, plate = 0x9c4a38, rust = 0x7f352c, timber = 0x6d452a
const TAU = PI * 2

// Everything below is drawn in the frame of a body part. Chest: the origin is
// at the waist, shoulders at 0.47. Hands: in the palm. Head: at the eyes, which
// are not at the same height on everybody's neck.
const eyes = { 40: 0.035, 66: -0.03, 21: 0.07, 57: 0.065, 4: 0.04, 72: 0.045 }
const atEyes = (draw) => (b, look) => b.place(0, eyes[look], 0, [0, 0, 0], draw)
const sash = (b) => {
  b.lathe(0, -0.05, 0, [[0, 0.196, 0.158], [0.05, 0.2, 0.162], [0.1, 0.19, 0.152]], red, CLOTH, 14)
  b.ball(-0.12, 0, -0.15, 0.045, 0.04, 0.03, red, CLOTH, 6)
  b.pipe([V(-0.12, -0.01, -0.16), V(-0.16, -0.16, -0.18), V(-0.15, -0.33, -0.17)], [0.018, 0.034, 0.028], red, CLOTH, 5)
}
const strap = (b, s, col, r = 0.02) => b.pipe([V(s * 0.15, 0.48, 0.02), V(s * 0.12, 0.42, -0.125), V(0, 0.22, -0.155), V(-s * 0.13, 0.05, -0.14)], r, col, CLOTH, 5)

// The runner: nothing to slow him down, and a headband whose tails fly behind.
const runner = {
  head: atEyes((b) => {
    b.lathe(0, 0.05, 0.005, [[0, 0.132, 0.138], [0.025, 0.137, 0.143], [0.05, 0.132, 0.138]], cream, CLOTH, 14)
    b.ball(0, 0.075, 0.145, 0.04, 0.035, 0.035, cream, CLOTH, 6)
    for (const s of [-1, 1]) b.pipe([V(s * 0.02, 0.075, 0.15), V(s * 0.08, 0.1, 0.32), V(s * 0.06, 0.02, 0.5), V(s * 0.12, 0.05, 0.66)], [0.03, 0.036, 0.03, 0.006], cream, CLOTH, 5)
  }),
  chest(b) {
    sash(b)
    for (const s of [-1, 1]) strap(b, s, cream)
    // The big key of a town, on his back: he hopes to use it one day.
    b.pipe([V(-0.15, 0.06, 0.19), V(0.15, 0.44, 0.19)], 0.02, iron, METAL, 6)
    b.ring(0.185, 0.485, 0.19, 0.055, 0.055, 0.016, iron, METAL, 12, 5)
    b.box(-0.13, 0.12, 0.19, 0.12, 0.035, 0.03, iron, 0, METAL)
  },
}
// The door: the widest of them all. Plates in rows, square shoulders, a kettle
// helmet with a brim to keep the soup off.
const bearer = {
  head: atEyes((b) => {
    b.lathe(0, 0.045, 0.005, [[0, 0.27, 0.28], [0.015, 0.275, 0.285], [0.045, 0.165, 0.175], [0.12, 0.15, 0.16], [0.2, 0.098, 0.105], [0.24, 0.03, 0.03], [0.25, 0.001]], iron, METAL, 18)
    b.ball(0, 0.31, 0.005, 0.03, 0.035, 0.03, 0xc99a45, GOLD, 6)
    for (const s of [-1, 1]) b.pipe([V(s * 0.13, 0.06, -0.01), V(s * 0.095, -0.07, -0.05), V(0, -0.11, -0.09)], 0.009, hide, CLOTH, 4)
  }),
  chest(b) {
    b.lathe(0, -0.22, 0, [[0, 0.255, 0.215], [0.17, 0.232, 0.19], [0.27, 0.228, 0.186], [0.55, 0.25, 0.19], [0.68, 0.2, 0.165], [0.735, 0.1, 0.1]], rust, CLOTH, 16)
    for (let j = 0; j < 4; j++) for (let i = 0; i < 8; i++) {
      const front = i < 4, a = (front ? PI : 0) + ((i % 4) - 1.5) * 0.52, r = j ? 0 : 0.012
      b.place((0.242 + r) * Math.sin(a), -0.13 + j * 0.155, (0.196 + r) * Math.cos(a), [0, a, 0], (q) => q.box(0, 0, 0, 0.112, 0.142, 0.02, (i + j) % 2 ? plate : 0x8b3a30, 0, METAL))
    }
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) b.place(s * (0.27 + i * 0.03), 0.46 - i * 0.085, 0, [0, 0, -s * (0.5 + i * 0.28)], (q) => q.box(0, 0, 0, 0.17, 0.025, 0.25, i % 2 ? 0x8b3a30 : plate, 0, METAL))
    b.lathe(0, -0.02, 0, [[0, 0.25, 0.212], [0.09, 0.246, 0.208]], red, CLOTH, 14)
    b.ball(-0.14, 0.03, -0.2, 0.05, 0.045, 0.035, red, CLOTH, 6)
  },
}
// The goose carrier: a thick roll across the neck, wider than the shoulders,
// where the beams rest.
const carrier = {
  head: atEyes((b) => {
    b.place(0, 0.085, 0.005, [PI / 2 - 0.12, 0, 0], (q) => q.ring(0, 0, 0, 0.128, 0.138, 0.034, cream, CLOTH, 14, 6))
    b.ball(0.06, 0.1, -0.145, 0.04, 0.045, 0.035, cream, CLOTH, 6)
  }),
  chest(b) {
    sash(b)
    b.pipe([V(-0.42, 0.44, 0.06), V(-0.2, 0.535, 0.085), V(0, 0.55, 0.11), V(0.2, 0.535, 0.085), V(0.42, 0.44, 0.06)], [0.06, 0.088, 0.09, 0.088, 0.06], straw, CLOTH, 9)
    for (const s of [-0.33, -0.12, 0.12, 0.33]) b.ring(s, 0.55 - Math.abs(s) * 0.2, 0.085, 0.004, 0.092, 0.012, red, CLOTH, 5, 4)
    for (const s of [-1, 1]) {
      b.pipe([V(s * 0.17, 0.48, 0), V(s * 0.15, 0.36, -0.14), V(s * 0.1, 0.08, -0.155)], 0.024, straw, CLOTH, 5)
      b.pipe([V(s * 0.17, 0.48, 0.1), V(s * 0.13, 0.3, 0.15), V(-s * 0.06, 0.06, 0.15)], 0.024, straw, CLOTH, 5)
    }
  },
}
// The sapper: a pointed hood, goggles bigger than his face, a leather apron, a pick.
const sapper = {
  head: atEyes((b) => {
    b.lathe(0, -0.15, 0.02, [[0, 0.135, 0.15], [0.08, 0.142, 0.15], [0.2, 0.152, 0.155], [0.3, 0.115, 0.13], [0.4, 0.045, 0.06], [0.47, 0.004]], 0x4e5334, CLOTH, 14, (p, a, j) => {
      // Open in front, and the point falls backwards.
      if (j < 3 && p.z < -0.05) p.z = -0.05 - (p.z + 0.05) * 0.1
      if (j > 3) p.z += (j - 3) * 0.055
    })
    for (const s of [-1, 1]) {
      b.ring(s * 0.056, 0, -0.142, 0.046, 0.046, 0.014, 0xd6a23f, GOLD, 14, 5)
      b.ball(s * 0.056, 0, -0.136, 0.042, 0.042, 0.016, 0x9fe0e8, METAL, 8)
    }
    b.lathe(0, -0.016, 0.02, [[0, 0.152, 0.16], [0.03, 0.153, 0.161]], hide, CLOTH, 14, (p) => { if (p.z < -0.1) p.z = -0.128 })
  }),
  chest(b) {
    b.box(0, 0.14, -0.158, 0.27, 0.46, 0.022, leather, 0.01, CLOTH)
    b.box(0, -0.24, -0.168, 0.36, 0.4, 0.022, leather, 0.01, CLOTH)
    b.box(0, -0.12, -0.19, 0.2, 0.14, 0.03, hide, 0.01, CLOTH)
    sash(b)
    for (const s of [-1, 1]) b.pipe([V(s * 0.11, 0.34, -0.16), V(s * 0.13, 0.5, -0.02), V(s * 0.08, 0.36, 0.13), V(-s * 0.1, 0.06, 0.15)], 0.016, hide, CLOTH, 5)
    b.pipe([V(-0.2, -0.16, 0.2), V(0.2, 0.62, 0.22)], 0.022, timber, WOOD, 6)
    b.pipe([V(-0.02, 0.76, 0.22), V(0.2, 0.64, 0.225), V(0.36, 0.43, 0.22)], [0.008, 0.032, 0.008], iron, METAL, 6)
  },
}
// The lookout: a banner on his back, so that he can be found, and a spyglass.
const lookout = {
  head: atEyes((b) => {
    b.lathe(0, 0.06, 0.005, [[0, 0.142, 0.15], [0.07, 0.15, 0.158], [0.13, 0.11, 0.12], [0.155, 0.004]], 0x4a3768, CLOTH, 12)
    b.pipe([V(0.1, 0.12, -0.09), V(0.17, 0.27, -0.06), V(0.21, 0.4, 0.04)], [0.008, 0.026, 0.004], cream, CLOTH, 5)
  }),
  chest(b) {
    sash(b)
    strap(b, 1, hide, 0.022)
    b.pipe([V(0.02, -0.1, 0.19), V(0.02, 1.42, 0.23)], 0.017, timber, WOOD, 6)
    b.pipe([V(0.02, 1.38, 0.23), V(0.4, 1.38, 0.25)], 0.012, timber, WOOD, 5)
    b.box(0.215, 1.02, 0.25, 0.34, 0.7, 0.012, 0x7a55a8, 0, CLOTH)
    b.box(0.215, 0.95, 0.25, 0.345, 0.12, 0.018, cream, 0, CLOTH)
  },
  left(b) {
    b.pipe([V(0, 0.03, 0.02), V(0, 0, -0.15)], [0.022, 0.026], 0xc99a45, GOLD, 8)
    b.pipe([V(0, 0, -0.14), V(0, -0.03, -0.3)], [0.03, 0.034], hide, CLOTH, 8)
  },
}
// look: whose body it is. Slim, in trousers and with a clear waist, so that the
// gear sits well. coat: the colour that is seen first, from far away.
const trades = {
  coureur: { looks: [40, 66], coat: 0xd9952f, gear: runner },
  bouclier: { looks: [21], coat: 0x47536b, gear: bearer },
  porteur: { looks: [57], coat: 0x2f4c86, gear: carrier },
  sapeur: { looks: [4], coat: 0x6f7a3c, gear: sapper },
  guetteur: { looks: [72], coat: 0x6b4796, gear: lookout },
}

// A real front door, taken off its hinges: panels, knocker, house number.
export function door(b) {
  b.box(0, 0.76, 0, 0.92, 1.46, 0.07, 0x7f4f2f, 0.02, WOOD)
  for (const y of [0.42, 1.1]) for (const s of [-1, 1]) b.box(s * 0.215, y, -0.042, 0.32, 0.5, 0.02, 0x9a6540, 0.012, WOOD)
  b.box(0, 0.76, -0.045, 0.88, 0.07, 0.025, 0x5d3822, 0.01, WOOD)
  b.ring(0, 0.79, -0.085, 0.07, 0.07, 0.015, 0xc99a45, GOLD, 14, 5)
  b.box(0.29, 1.4, -0.045, 0.16, 0.1, 0.02, cream, 0.01, METAL)
  b.pipe([V(0.26, 1.37, -0.058), V(0.28, 1.43, -0.058), V(0.32, 1.43, -0.058), V(0.3, 1.37, -0.058)], 0.007, 0x2f2722, METAL, 4)
  for (const y of [0.45, 1.05]) b.pipe([V(-0.2, y, 0.08), V(0.2, y, 0.08)], 0.02, leather, CLOTH, 5)
}
// Powder keg with its double red band and a lit fuse as another instance.
export function keg(b) {
  b.lathe(0, -0.42, 0, [[0, 0.27], [0.2, 0.345], [0.42, 0.37], [0.64, 0.345], [0.84, 0.27]], 0x6d452a, WOOD, 16)
  for (const h of [-0.27, 0.2]) b.lathe(0, h, 0, [[0, 0.36], [0.07, 0.362]], red, METAL, 16)
  b.lathe(0, 0.42, 0, [[0, 0.05], [0.07, 0.04]], iron, METAL, 8)
}
// Held upright: the origin is in the fist.
function torch(b) {
  b.pipe([V(0, -0.26, 0), V(0, 0.36, 0)], [0.022, 0.032], 0x5b3a22, WOOD, 6)
  b.lathe(0, 0.32, 0, [[0, 0.045], [0.09, 0.078], [0.14, 0.062]], iron, METAL, 8)
}
const flame = (b) => b.lathe(0, 0.44, 0, [[0, 0.06], [0.09, 0.095], [0.22, 0.05], [0.4, 0.004]], 0xffa040, LIGHT, 7)

// What they can be seen doing. Those of the first list serve everywhere.
export const drill = ['rank', 'torch', 'roar', 'walk', 'run', 'flee', 'surrender', 'tumble', 'sprawl']
export const snared = ['tangle', 'mired', 'slide', 'sup']
// An attitude which was not modelled for this phase: the closest one.
const spare = { haul: 'walk', lookout: 'torch', tangle: 'sprawl', slide: 'sprawl', mired: 'roar', sup: 'surrender', flee: 'run', walk: 'run' }

const hips = 0.9, near = 12, crowded = 18
// Where the fist is in the attitude 'torch'.
const fist = { x: 0.22, y: 1.4, z: -0.58 }

// roster: [{ kind }], one entry per attacker, in the order of the poses.
export function soldiers(ground, mat, roster, use = drill) {
  const slots = [...new Set(roster.map((r) => r.kind))].flatMap((kind) => trades[kind].looks.map((look, j) => ({ kind, look, j, used: 0 })))
  // figurants() gives the look i % looks.length to its person i.
  const seat = roster.map((r, i) => {
    const mine = slots.filter((s) => s.kind === r.kind).sort((a, b) => a.used - b.used || a.j - b.j)[0]
    return slots.indexOf(mine) + slots.length * mine.used++
  })
  const crowd = figurants(ground.root, mat, {
    count: slots.length * Math.max(...slots.map((s) => s.used)), looks: slots.map((s) => s.look), colors: slots.map((s) => trades[s.kind].coat), use, near,
    gear: (look) => trades[slots.find((s) => s.look === look).kind].gear,
  })
  const n = roster.length, o = ground.root.position, known = new Set(use)
  const torches = ground.troop(mat, n, torch), flames = ground.troop(mat, n, flame)
  // Only door bearers will ever hold a door.
  const bearers = roster.flatMap((r, i) => (r.kind === 'bouclier' ? [i] : [])), doors = bearers.length ? ground.troop(mat, bearers.length, door) : null
  const spot = { x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, scale: 1 }, body = { ...spot, act: use[0], stride: 0 }
  // A point given in the frame of the person: roll, then pitch, then yaw.
  const joint = (s, x, y, z, size = s.scale) => {
    const cr = Math.cos(s.roll), sr = Math.sin(s.roll), cp = Math.cos(s.pitch), sp = Math.sin(s.pitch), cy = Math.cos(s.yaw), sy = Math.sin(s.yaw)
    const a = (x * cr - y * sr) * size, b = (x * sr + y * cr) * size, c = z * size
    spot.x = s.x + a * cy + (b * sp + c * cp) * sy
    spot.y = s.y + b * cp - c * sp
    spot.z = s.z - a * sy + (b * sp + c * cp) * cy
    spot.yaw = s.yaw
    spot.pitch = s.pitch
    spot.roll = s.roll
    spot.scale = size
    return spot
  }
  const act = (name) => {
    while (name && !known.has(name)) name = spare[name]
    return name ?? use[0]
  }
  return {
    n, crowd,
    // Everything the army is drawn with.
    get meshes() { return [...crowd.group.children, torches.mesh, flames.mesh, ...(doors ? [doors.mesh] : [])] },
    size: (i) => crowd.people?.[seat[i]].size ?? 1,
    hide(i) {
      crowd.hide(seat[i])
      torches.hide(i)
      flames.hide(i)
      if (bearers.includes(i)) doors.hide(bearers.indexOf(i))
    },
    // s: { x, y, z, yaw, pitch, roll, scale, act, stride, hip, torch, door }
    //   hip: height of the hips above the ground for somebody who no longer
    //        stands on their feet, or null     torch: 0, 1 held, 2 lit
    //   door: how high the door is held, or null
    // away: too far to be seen, except for a flame
    pose(i, s, away = false) {
      if (s.hip !== null) {
        // Tips around the hips, not around the soles.
        const { x, y, z } = joint({ ...s, x: 0, y: 0, z: 0 }, 0, hips, 0)
        s.x -= x
        s.z -= z
        s.y += s.hip * s.scale - y
      }
      if (away) crowd.hide(seat[i])
      else {
        body.x = s.x - o.x
        body.y = s.y - o.y
        body.z = s.z - o.z
        body.yaw = s.yaw
        body.pitch = s.pitch
        body.roll = s.roll
        body.scale = s.scale
        body.stride = s.stride
        body.act = act(s.act)
        crowd.set(seat[i], body)
      }
      const size = this.size(i) * s.scale, held = s.torch && s.act === 'torch' ? joint(s, fist.x, fist.y, fist.z, size) : null
      held && !away ? torches.set(i, held) : torches.hide(i)
      held && s.torch > 1 ? flames.set(i, held) : flames.hide(i)
      const j = bearers.indexOf(i)
      if (j >= 0) s.door !== null && !away ? doors.set(j, joint(s, 0, s.door, -0.56)) : doors.hide(j)
    },
    // eye: whose view decides who is drawn with the finer model. Never more than
    // a handful: when the street is packed, only the closest ones are.
    update(dt, time, eye) {
      if (!crowd.people) return
      const seen = crowd.people.filter((p) => p.on)
      let x = eye.x - o.x, z = eye.z - o.z
      const mx = seen.reduce((sum, p) => sum + p.x, 0) / (seen.length || 1), mz = seen.reduce((sum, p) => sum + p.z, 0) / (seen.length || 1), l = Math.hypot(x - mx, z - mz) || 1
      for (let back = 0; back < 12 && seen.filter((p) => Math.hypot(p.x - x, p.z - z) < near).length > crowded; back++) {
        x += (x - mx) / l
        z += (z - mz) / l
      }
      crowd.eye = { x, z }
      crowd.update(dt, time)
    },
    clear: () => crowd.clear(),
  }
}
