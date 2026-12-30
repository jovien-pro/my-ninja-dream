import * as T from 'three'
import { localWalker } from '../../../crowd.js'
import { Batch, seedGeometry } from '../../../geo.js'
import { lens, crowding } from './lentille.js'

// A crowd made of the game's own passers-by, faces and clothes included. Each
// attitude is modelled once, a few frames long, then drawn many times: a
// hundred people cost about as much as three.
//
//   const crowd = figurants(st.root, st.mat, { count: 60, looks: [1, 2, 5], gear })
//   crowd.set(i, { x, y, z, yaw, act: 'walk', stride, scale })   stride: metres walked
//   crowd.hide(i)
//   st.add(crowd)                                                update() draws, clear() frees
//
// near: 12 draws whoever stands within 12 m of the hero with the finer model:
//   crowd.eye = st.hero() at each frame. The finer models are made one pose at a
//   time while the trial runs; until then the plain ones stand in.
//   close: the acts worth the finer model, all of `use` by default.
// tints: true lets set() take a `tint` (T.Color) that multiplies a whole person.
//
// gear: what everybody carries, drawn with a Batch in the frame of a body part:
//   { head(b), chest(b), right(b), left(b) }. Hands: origin in the palm, -y along the fingers.
//   One gear per look is possible: gear: (look) => ({ ... })
const far = new T.Vector3(1e4, 0, 1e4)
// arms: [pitch, spread, elbow], both sides or [left, right]. lean: chest.
// legs: [pitch, spread, knee], the same way, a positive pitch lifts the thigh and
// a negative knee bends it. drop: metres the hips come down.
export const acts = {
  stand: { frames: 4, seconds: 3.2, arms: () => null },
  walk: { frames: 8, metres: 1.5, walking: true },
  run: { frames: 8, metres: 2.6, walking: true, lean: -0.2, arms: (t) => [[0.75 * Math.sin(t), 0.16, 1.5], [-0.75 * Math.sin(t), 0.16, 1.5]] },
  cheer: { frames: 6, seconds: 0.85, hop: 0.09, arms: (t) => [[2.55 + 0.3 * Math.sin(t), -0.3, 0.25], [2.55 - 0.3 * Math.sin(t), -0.3, 0.25]] },
  // Two people and a price: one hand explains, the other holds the shopping.
  chat: { frames: 6, seconds: 2.8, lean: -0.03, arms: (t) => [[0.32, 0.14, 0.95], [0.62 + 0.3 * Math.sin(t), 0.2 + 0.12 * Math.cos(t), 1.25 + 0.3 * Math.cos(t)]] },
  // Under an umbrella held in the right hand, standing or walking.
  shade: { frames: 4, seconds: 3.2, arms: () => [null, [0.75, 0.05, 1.5]] },
  shadeWalk: { frames: 8, metres: 1.5, walking: true, arms: () => [null, [0.75, 0.05, 1.5]] },
  clap: { frames: 4, seconds: 0.5, arms: (t) => [[1.05, -0.12 - 0.16 * Math.sin(t), 1], [1.05, -0.12 - 0.16 * Math.sin(t), 1]] },
  point: { frames: 2, seconds: 2, arms: () => [null, [1.5, 0.12, 0.08]] },
  cower: { frames: 4, seconds: 0.6, lean: -0.5, arms: (t) => [[2.1, 0.1, 2.05 + 0.06 * Math.sin(t)], [2.1, 0.1, 2.05]] },
  // One hand holds something up, the other swings: torch, standard, spear.
  carry: { frames: 8, metres: 1.5, walking: true, arms: (t) => [null, [1.25 + 0.05 * Math.sin(2 * t), 0.2, 0.85]] },
  charge: { frames: 8, metres: 2.6, walking: true, lean: -0.3, arms: (t) => [[1.2, 0.05, 1.35], [1.5 + 0.12 * Math.sin(2 * t), 0.18, 0.5]] },

  // An army and what happens to it. Few frames: whoever draws it sways, rolls
  // and tips the whole person as well (roll, pitch). Lying ones are modelled
  // upright, to be laid down with a pitch of half a turn at most.
  rank: { frames: 1, seconds: 9, arms: () => [[-0.1, 0.16, 0.42], [-0.02, 0.12, 0.3]] },
  // Right hand raised in front of the shoulder: at 0.22 right, 1.4 up, 0.58 ahead.
  torch: { frames: 1, seconds: 9, arms: () => [[-0.1, 0.16, 0.42], [1.25, 0.2, 0.85]] },
  roar: { frames: 2, seconds: 0.5, arms: (t) => (t ? [[2.5, -0.1, 0.5], [2.95, 0.12, 0.1]] : [[2.95, 0.12, 0.1], [2.5, -0.1, 0.5]]) },
  // Both hands on something held in front: a door, a keg, a ladder. At 1 m up, 0.55 ahead.
  haul: { frames: 6, metres: 1.4, walking: true, lean: -0.1, arms: () => [[0.72, 0.16, 0.92], [0.72, 0.16, 0.92]] },
  // Beside the pole of a litter, one hand on it, the other arm swinging.
  poleLeft: { frames: 8, metres: 1.5, walking: true, lean: -0.05, arms: () => [[0.25, 0.26, 0.5], null] },
  poleRight: { frames: 8, metres: 1.5, walking: true, lean: -0.05, arms: () => [null, [0.25, 0.26, 0.5]] },
  flee: { frames: 6, metres: 2.6, walking: true, lean: -0.16, arms: (t) => [[2.7 + 0.3 * Math.sin(t), 0.35, 0.5], [2.7 - 0.3 * Math.sin(t), 0.35, 0.5]] },
  surrender: { frames: 2, seconds: 0.36, lean: 0.12, arms: (t) => [[2.3, 0.5 + (t ? 0.08 : 0), 0.75], [2.3, 0.5 - (t ? 0.08 : 0), 0.75]], legs: () => [[0.42, 0.12, -0.78], [0.42, 0.12, -0.78]] },
  tumble: { frames: 2, seconds: 0.36, lean: 0.3, arms: (t) => (t ? [[2.2, 1.1, 0.3], [0.7, 1.2, 0.5]] : [[0.8, 1.2, 0.4], [2.3, 1, 0.3]]), legs: (t) => (t ? [[1.05, 0.25, -1.1], [-0.35, 0.3, -0.5]] : [[-0.3, 0.3, -0.6], [1.15, 0.25, -0.9]]) },
  sprawl: { frames: 1, seconds: 9, arms: () => [[0.3, 1.35, 0.35], [2.5, 0.75, 0.6]], legs: () => [[0.95, 0.18, -1.7], [0.05, 0.3, -0.12]] },
  // Fighting a net, on one's back.
  tangle: { frames: 4, seconds: 0.55, lean: -0.22, arms: (t) => [[1.75 + 0.45 * Math.sin(t), 0.15, 0.85], [1.75 - 0.45 * Math.sin(t), 0.15, 0.85]], legs: (t) => [[0.75 + 0.6 * Math.sin(t), 0.15, -1.15], [0.75 - 0.6 * Math.sin(t), 0.15, -1.15]] },
  // Up to the knees in something sticky, pulling.
  mired: { frames: 4, seconds: 1.1, lean: -0.34, arms: (t) => [[0.95 + 0.7 * Math.sin(t), 0.75, 0.7], [0.95 - 0.7 * Math.sin(t), 0.75, 0.7]], legs: (t) => [[0.28 + 0.12 * Math.sin(t), 0.16, -0.2], [0.02 - 0.12 * Math.sin(t), 0.16, -0.12]] },
  // On one's back, four limbs in the air.
  slide: { frames: 2, seconds: 0.24, lean: -0.3, arms: (t) => [[1.5, 0.75 + (t ? 0.2 : 0), 0.3], [1.5, 0.95 - (t ? 0.2 : 0), 0.3]], legs: (t) => [[1.2 + (t ? 0.2 : 0), 0.3, -0.7], [1.4 - (t ? 0.2 : 0), 0.3, -0.7]] },
  // Cross-legged at a low table: the spoon goes up, the other hand holds the bowl.
  sup: { frames: 4, seconds: 2.2, lean: -0.14, drop: 0.72, arms: (t) => [[0.6, -0.1, 1.35], [0.75 + 0.35 * Math.max(0, Math.sin(t)), -0.12, 1.25 + 0.75 * Math.max(0, Math.sin(t))]], legs: () => [[2.1, 0.72, -2.9], [2.1, 0.72, -2.9]] },
  lookout: { frames: 2, seconds: 3.4, lean: -0.1, arms: (t) => [[0.5, 0.15, 0.9], [t ? 1.72 : 1.62, 0.32, 2.15]] },
}

function merge(list) {
  let vertices = 0, corners = 0
  for (const g of list) {
    vertices += g.position.length / 3
    corners += g.index.length
  }
  const out = { position: new Float32Array(vertices * 3), normal: new Float32Array(vertices * 3), pigment: new Uint8Array(vertices * 4), uv: new Float32Array(vertices * 2), index: new Uint32Array(corners) }
  let v = 0, c = 0
  for (const g of list) {
    out.position.set(g.position, v * 3)
    out.normal.set(g.normal, v * 3)
    out.pigment.set(g.pigment, v * 4)
    if (g.uv) out.uv.set(g.uv, v * 2)
    for (let i = 0; i < g.index.length; i++) out.index[c + i] = g.index[i] + v
    v += g.position.length / 3
    c += g.index.length
  }
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.BufferAttribute(out.position, 3))
  geometry.setAttribute('normal', new T.BufferAttribute(out.normal, 3))
  geometry.setAttribute('pigment', new T.BufferAttribute(out.pigment, 4))
  geometry.setAttribute('uv', new T.BufferAttribute(out.uv, 2))
  geometry.setIndex(new T.BufferAttribute(out.index, 1))
  return geometry
}
function flatten(geometry, matrix) {
  const position = geometry.attributes.position.array.slice(), normal = geometry.attributes.normal.array.slice()
  const n = new T.Matrix3().getNormalMatrix(matrix), v = new T.Vector3()
  for (let i = 0; i < position.length; i += 3) {
    v.fromArray(position, i).applyMatrix4(matrix).toArray(position, i)
    v.fromArray(normal, i).applyMatrix3(n).normalize().toArray(normal, i)
  }
  const index = geometry.index?.array ?? Uint32Array.from({ length: position.length / 3 }, (_, i) => i)
  return { position, normal, pigment: geometry.attributes.pigment.array.slice(), uv: geometry.attributes.uv?.array.slice(), index: index.slice() }
}

// Poses one passer-by for every frame of the wanted acts, a pose at each call of
// next(): [act, frame, geometry], then nothing. The rig is thrown away.
function sculptor(mat, look, names, { lod, color, gear }) {
  function* poses() {
    const one = localWalker(new T.Group(), mat, { look, name: '', color }, lod), { rig, root } = one, tools = []
    try {
      const worn = (typeof gear === 'function' ? gear(look) : gear) || {}
      const [left, right] = [...rig.limbs].sort((a, b) => a.s - b.s)
      for (const [part, bone, drop] of [['head', rig.skull, 0], ['chest', rig.chest, 0], ['left', left.forearm, 0.3], ['right', right.forearm, 0.3]]) {
        if (!worn[part]) continue
        const b = new Batch()
        worn[part](b, look)
        const mesh = b.mesh(new T.Group(), mat)
        if (mesh) tools.push({ mesh, bone, offset: new T.Matrix4().makeTranslation(0, -drop, 0) })
      }
      for (const name of names) {
        const act = acts[name]
        for (let f = 0; f < act.frames; f++) {
          const t = (f / act.frames) * Math.PI * 2
          one.walk(3 + (f / act.frames) * (act.seconds || 1), (f / act.frames) * one.stride, !!act.walking, 0, far)
          if (act.lean) rig.chest.rotation.x += act.lean
          const arms = act.arms?.(t)
          if (arms) for (const [limb, pose] of [[left, arms[0]], [right, arms[1]]]) if (pose) {
            limb.arm.rotation.set(pose[0], 0, limb.s * pose[1])
            limb.forearm.rotation.set(pose[2], 0, 0)
          }
          const legs = act.legs?.(t)
          if (legs) for (const [limb, pose] of [[left, legs[0]], [right, legs[1]]]) if (pose) {
            limb.leg.rotation.set(pose[0], 0, limb.s * pose[1])
            limb.shin.rotation.set(pose[2], 0, 0)
          }
          if (act.drop) rig.waist.position.y -= act.drop
          one.commit(3 + f * 0.1)
          root.updateMatrixWorld(true)
          const parts = [flatten(root.geometry, root.matrixWorld)]
          for (const q of tools) parts.push(flatten(q.mesh.geometry, q.bone.matrixWorld.clone().multiply(q.offset)))
          yield [name, f, merge(parts)]
        }
      }
    } finally {
      for (const q of tools) q.mesh.geometry.dispose()
      one.dispose()
    }
  }
  const list = poses(), guarded = (step) => {
    const before = seedGeometry(look * 977 + 5)
    try { return step() } finally { seedGeometry(before) }
  }
  return { next: () => guarded(() => list.next().value ?? null), stop: () => guarded(() => void list.return()) }
}

export function figurants(parent, mat, { count = 40, looks = [1, 2, 5, 7, 12], colors = [0x8c3f2f, 0x2f6b67, 0x6a4a86, 0xb07a2c, 0x3d5a8c, 0x7a7f3a], use = ['stand', 'walk', 'cheer'], lod = 2, near = 0, close = use, tints = false, gear = null } = {}) {
  const group = new T.Group(), kinds = []
  parent.add(group)
  if (!mat) return { group, count, set() {}, hide() {}, update() {}, clear: () => group.removeFromParent() }
  const share = Math.ceil(count / looks.length), meshes = [], waiting = []
  const pose = (kind, [name, f, geometry]) => {
    const mesh = new T.InstancedMesh(geometry, mat, share)
    mesh.count = 0
    mesh.visible = false
    mesh.frustumCulled = false
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    if (tints) mesh.instanceColor = new T.InstancedBufferAttribute(new Float32Array(share * 3).fill(1), 3).setUsage(T.DynamicDrawUsage)
    group.add(mesh)
    meshes.push(mesh)
    ;(kind[name] ??= [])[f] = mesh
  }
  looks.forEach((look, k) => {
    const paint = { color: colors[k % colors.length], gear }, kind = { far: {}, near: null }, plain = sculptor(mat, look, use, { ...paint, lod })
    for (let p = plain.next(); p; p = plain.next()) pose(kind.far, p)
    if (near) waiting.push({ kind, fine: {}, make: sculptor(mat, look, close, { ...paint, lod: 1 }) })
    kinds.push(kind)
  })
  const people = Array.from({ length: count }, (_, i) => ({ on: false, act: use[0], x: 0, y: 0, z: 0, yaw: 0, pitch: 0, roll: 0, stride: 0, scale: 1, lag: (i * 0.618) % 1, size: 0.94 + 0.12 * ((i * 0.377) % 1) }))
  const m = new T.Matrix4(), q = new T.Quaternion(), e = new T.Euler(0, 0, 0, 'YXZ'), at = new T.Vector3(), s = new T.Vector3(), plain = new T.Color(1, 1, 1), eye = new T.Vector3()
  return {
    group, count, people, eye: null,
    set(i, data) { Object.assign(people[i], data, { on: true }) },
    hide(i) { people[i].on = false },
    update(dt, time) {
      if (waiting.length) {
        const [{ kind, fine, make }] = waiting, next = make.next()
        if (next) pose(fine, next)
        else {
          kind.near = fine
          waiting.shift()
        }
      }
      for (const mesh of meshes) mesh.count = 0
      // Nobody of a crowd stands in the lens.
      if (lens.on) group.worldToLocal(eye.set(lens.x, lens.y, lens.z))
      for (let i = 0; i < count; i++) {
        const p = people[i]
        if (!p.on || (lens.on && crowding(p, eye, lens.film, lens.aim))) continue
        const { far, near: fine } = kinds[i % kinds.length], name = far[p.act] ? p.act : use[0], act = acts[name]
        const frames = (fine?.[name] && this.eye && Math.hypot(p.x - this.eye.x, p.z - this.eye.z) < near ? fine : far)[name]
        const cycle = act.metres ? p.stride / act.metres + p.lag : time / act.seconds + p.lag
        const f = ((Math.floor(cycle * act.frames) % act.frames) + act.frames) % act.frames, mesh = frames[f]
        const hop = act.hop ? act.hop * Math.abs(Math.sin(cycle * Math.PI * 2)) : 0
        if (tints) mesh.setColorAt(mesh.count, p.tint ?? plain)
        mesh.setMatrixAt(mesh.count++, m.compose(at.set(p.x, p.y + hop, p.z), q.setFromEuler(e.set(p.pitch, p.yaw, p.roll)), s.setScalar(p.scale * p.size)))
      }
      for (const mesh of meshes) {
        mesh.visible = mesh.count > 0
        mesh.instanceMatrix.needsUpdate = true
        if (tints) mesh.instanceColor.needsUpdate = true
      }
    },
    clear() {
      for (const { make } of waiting.splice(0)) make.stop()
      for (const mesh of meshes) {
        mesh.dispose()
        mesh.geometry.dispose()
      }
      group.removeFromParent()
    },
  }
}
