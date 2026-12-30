import * as T from 'three'
import { chromeOS, compactGraphics as handheld } from '../../graphicsProfile.js'
import { locomotion } from '../../shinobi.js'
import { Mould, finish, step, max, min } from './moule.js'
import { headBy, faceNormals, REST, MORPHS } from './tete.js'
import { paintFace, paintIris } from './visage.js'
import { matter, caster, LENS } from './matiere.js'
import { seated, furniture } from './assise.js'
import { body, BONE, BONES, FINGER, WAIST, SHOULDER, ELBOW, WRIST, HIP, KNEE, ANKLE } from './corps.js'

const group = (parent, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); parent.add(g); return g }
const mm = 0.001

// What one person may weigh. The far version also throws the shadow.
//   close   a conversation on a computer     about 85 000 triangles
//   crowd   the same for a passer-by          about 55 000
//   phone   the same on a phone              about 38 000
//   far     beyond six metres                12 000 to 17 000, one draw. Cut finer first,
//           then freed of the layers nobody sees and cast again on a grid (cell, in mm)
//   street  beyond ten metres                about 5 000, shadows too
export const TIERS = { close: { fine: 1, face: 1, paint: 1, away: 0.7, cell: 10 }, crowd: { fine: 0.74, face: 0.72, paint: 0.5, away: 0.6, cell: 12 }, phone: { fine: 0.6, face: 0.72, paint: 0.5, away: 0.5, cell: 14 }, far: { fine: 0.3, face: 0.34 } }
export const EXPRESSIONS = Object.keys(MORPHS)
export { handheld }

// What does not depend on the instance is built once: shapes and paintings.
// The far version is there at once; the near one is cast in slices of a few
// milliseconds as the lens comes closer, so that no picture is ever late.
const shapes = new Map(), FACE = Object.values(MORPHS), masks = new Map(), bench = [], worn = new Set()
// How many near versions may stay ready once their people are far again.
const spares = () => (handheld() ? 4 : 14)
const STREET = (y) => (y > 1440 ? 13 : y > 960 ? 26 : 32)
const own = (person) => ({ hs: person.head ?? 1.05, chin: person.chin ?? 1478, zOff: person.neckZ ?? 8 })
// Head and hair are made around the chin: carry them to the top of the neck.
function seat(m, from, { hs, chin, zOff }, floats) {
  for (let i = from; i < m.count; i++) {
    const y = m.p[i * 3 + 1], w = floats ? 1 - max(0, m.more[i * 4 + 2]) : step(-44, -8, y + 0.25 * max(0, m.p[i * 3 + 2]))
    m.p[i * 3] *= hs
    m.p[i * 3 + 1] = y * hs + chin
    m.p[i * 3 + 2] = m.p[i * 3 + 2] * hs + zOff
    ;[BONE.skull, BONE.chest, 0, 0].forEach((v, c) => (m.skin[i * 4 + c] = v))
    ;[w, 1 - w, 0, 0].forEach((v, c) => (m.weight[i * 4 + c] = v))
  }
}
// With the arms along the body, a flank and the inside of a sleeve hide each other
// and would both be thrown away, a sleeve and a belt fall in the same box: all this
// is done with the arms open.
const SIDES = [1, -1].map((s) => new Set([...['arm', 'hand', 'wrist', 'sleeve'].map((k) => BONE[k + (s > 0 ? 'L' : 'R')]), ...[0, 1, 2, 3, 4].flatMap((f) => [FINGER(s, f, 0), FINGER(s, f, 1)])]))
function open(m, B) {
  const p = Float64Array.from(m.p)
  for (let i = 0; i < m.count; i++) for (const [k, s] of [[0, 1], [1, -1]]) {
    let w = 0
    for (let c = i * 4; c < i * 4 + 4; c++) if (m.weight[c] && SIDES[k].has(m.skin[c])) w += m.weight[c]
    if (!w) continue
    const x = p[i * 3] - s * B.armX, y = p[i * 3 + 1] - SHOULDER, a = Math.cos(0.8 * w), b = s * Math.sin(0.8 * w)
    p[i * 3] = s * B.armX + x * a - y * b
    p[i * 3 + 1] = SHOULDER + y * a + x * b
  }
  return p
}
const named = (person, tier) => person.id + '/' + tier
const shape = (person, tier) => shapes.get(named(person, tier)) ?? finish(shaped(person, tier))
function* shaped(person, tier) {
  const key = named(person, tier), B = body(person.build), at = own(person), { away, cell } = TIERS[tier], dress = new Mould(away, true), hair = new Mould(TIERS.far.fine, true), bald = new Mould(TIERS.far.fine), H = yield* headBy(bald, person.face, person.look, REST, TIERS.far.face)
  dress.single = true
  const joints = person.wear(dress, B)
  yield
  person.comb(hair, H)
  yield
  for (const made of [dress, hair]) {
    for (const job of made.todo) { job(); yield }
    made.todo = null
  }
  const wide = open(dress, B)
  yield* dress.bared({ p: wide, also: dress.p })
  const m = yield* dress.thinBy(() => cell, wide)
  yield
  seat(hair, 0, at, true)
  seat(bald, 0, at, false)
  m.join(hair)
  const headStart = m.count
  m.join(bald)
  yield
  const far = yield* m.geometryBy({ normals: yield* m.normalsBy(), scale: mm })
  yield
  // In the street mesh the normal 13 mm cells can weld a narrow eyelid
  // shut. Use a smaller cell only on the eye strip, leaving hair and the
  // back of the head at their normal budget.
  const sight = person.face.eye.y * at.hs + at.chin
  const thin = yield* m.thinBy((y,i) => i >= headStart && m.p[3*i+2] > 45
    && Math.abs(y - sight) < 23 * at.hs ? 6.5 : STREET(y), open(m, B))
  yield
  const street = yield* thin.geometryBy({ scale: mm })
  yield
  const paint = painted(person, 0.25)
  // Somebody else may have needed it at once in the meantime.
  if (shapes.has(key)) return far.dispose(), street.dispose(), wash(paint), shapes.get(key)
  const made = {
    key, users: 0, wearers: 0, B, joints, far, street, paint, near: null, work: null,
    pivot: [0, 18 * at.hs + at.chin, -12 * at.hs + at.zOff], eye: (person.face.eye.y * at.hs + at.chin) * mm,
  }
  // The same person may already be loading as a passer-by. Resume that
  // exact generator after the early expressions, without restarting it.
  function* promote(work) {
    yield* firstLook(person, made, headStart, at)
    yield* work
  }
  made.start = (selected = false) => {
    made.work ??= detailed(person, B, TIERS[tier], made)
    if (selected && !made.promoted) {
      made.work = promote(made.work)
      made.promoted = true
    }
    return made.work
  }
  shapes.set(key, made)
  return made
}
const painted = (person, k) => ({ face: paintFace(person.face, person.look, k), iris: paintIris(person.iris), cloth: person.sheet?.(k) })
// A new rival can be hit before their full outfit and eleven facial
// shapes have finished building. Prepare the lids, lips and brow first
// on the already visible head. This stays in the same frame-budget queue.
const earlyKeys = ['shut', 'open', 'frown', 'sad', 'squint']
const earlyIndices = earlyKeys.map(key => EXPRESSIONS.indexOf(key))
function* firstLook(person, made, start, { hs, chin, zOff }) {
  const from = 3 * start, rest = made.far.attributes.position.array.subarray(from)
  const p = new Float32Array(rest.length), scale = hs * mm
  for (let i = 0; i < p.length; i += 3) {
    p[i] = -rest[i] / scale
    p[i + 1] = (rest[i + 1] - chin * mm) / scale
    p[i + 2] = (-rest[i + 2] - zOff * mm) / scale
  }
  const masks = []
  for (const key of earlyKeys) {
    const m = new Mould(TIERS.far.fine)
    m.bare = true
    yield* headBy(m, person.face, person.look, { ...REST, ...MORPHS[key] }, TIERS.far.face, { p })
    const d = new Float32Array(rest.length)
    for (let i = 0; i < p.length; i++) d[i] = (m.p[i] - p[i]) * (i % 3 === 1 ? scale : -scale)
    masks.push(d)
    // Both openings are ready. The same array acquires the subtler
    // expressions during the next slices, without another GPU allocation.
    if (masks.length === 2) made.early = { from, rest, masks }
    yield
  }
}

// Only this wearer's position buffer can change. Two actors sharing a
// costume must never share a grimace, even on the first frame of a hit.
function earlyFace(source, { from, rest, masks }) {
  const geometry = new T.BufferGeometry()
  geometry.setIndex(source.index)
  for (const key in source.attributes) geometry.setAttribute(key, source.attributes[key])
  const position = source.attributes.position.clone().setUsage(T.DynamicDrawUsage)
  geometry.setAttribute('position', position)
  const points = position.array.subarray(from)
  return {
    geometry,
    update(weights) {
      points.set(rest)
      for (let j = 0; j < masks.length; j++) {
        const weight = weights[earlyIndices[j]], delta = masks[j]
        if (weight > .001) for (let i = 0; i < points.length; i++) points[i] += weight * delta[i]
      }
      position.clearUpdateRanges()
      position.addUpdateRange(from, rest.length)
      position.needsUpdate = true
    },
    dispose() {
      // The shared index and static buffers still belong to the far model.
      geometry.setIndex(null)
      for (const key in geometry.attributes) if (key !== 'position') geometry.deleteAttribute(key)
      geometry.dispose()
    },
  }
}

function* detailed(person, B, { fine, face: detail, paint: k }, made) {
  const at = own(person), skin = new Mould(fine), H = yield* headBy(skin, person.face, person.look, REST, detail)
  yield
  const dress = new Mould(fine, true)
  person.wear(dress, B)
  yield
  const n = dress.count
  person.comb(dress, H)
  yield
  for (const job of dress.todo) { job(); yield }
  dress.todo = null
  // The places a face can take depend on its shape alone: people share them.
  const kind = JSON.stringify([person.face, detail, at.hs, !!person.look.bald, person.look.lashes, person.look.lower])
  let mask = masks.get(kind)
  if (!mask) {
    mask = []
    for (const E of FACE) {
      const m = new Mould()
      m.bare = true
      yield* headBy(m, person.face, person.look, { ...REST, ...E }, detail, skin)
      const d = new Float32Array(skin.count * 3)
      for (let i = 0; i < d.length; i += 3) {
        d[i] = -(m.p[i] - skin.p[i]) * at.hs * mm
        d[i + 1] = (m.p[i + 1] - skin.p[i + 1]) * at.hs * mm
        d[i + 2] = -(m.p[i + 2] - skin.p[i + 2]) * at.hs * mm
      }
      mask.push(new T.BufferAttribute(d, 3))
      yield
    }
    masks.set(kind, mask)
    if (masks.size > 8) masks.delete(masks.keys().next().value)
  }
  const normals = faceNormals(H, skin.normals())
  seat(skin, 0, at, false)
  const face = yield* skin.geometryBy({ normals, scale: mm })
  face.morphAttributes.position = mask
  face.morphTargetsRelative = true
  yield
  seat(dress, n, at, true)
  const cloth = yield* dress.geometryBy({ normals: yield* dress.normalsBy(0.01), scale: mm })
  yield
  made.near = { face, dress: cloth, paint: painted(person, k) }
  made.early = null
  made.promoted = false
  made.work = null
}
const wash = (paint) => { for (const t of Object.values(paint || {})) if (!t?.shared) t?.dispose() }
const strip = (made) => {
  if (made.near) made.near.face.dispose(), made.near.dress.dispose(), wash(made.near.paint)
  for (const o of made.sat?.values() || []) o.dress?.dispose(), (o.dress = o.work = null)
  made.near = null
}
const forget = (made) => {
  strip(made)
  wash(made.paint)
  made.far.dispose()
  made.street.dispose()
  for (const o of made.sat?.values() || []) o.far.dispose(), o.street.dispose()
  made.work = null
  shapes.delete(made.key)
}
// Nobody wears these any more: keep the last ones, somebody may come back.
const spare = () => { const idle = [...shapes.values()].filter((o) => !o.users); for (const o of idle.slice(0, max(0, idle.length - 6))) forget(o) }
// One slice a picture, whoever asks first. Those nobody sees yet go before the
// details of those who are there.
let clocked = 0, served = 0, remaining = Infinity, onArrival = false
// One shared allowance for both queues, even on a slow frame where
// several people ask for work more than six milliseconds apart. Dialogue
// and close-up costumes can still be requested synchronously via settle().
export function beginFigureFrame(mobile, busy, opening = false) {
  // While the opening faces the rooftops, prepare the street below.
  onArrival = opening
  remaining = opening ? (mobile ? 5 : 8) : busy ? (mobile ? 1 : 1.5) : (mobile ? 2.5 : 4)
}
function work(budget) {
  const now = performance.now()
  if (remaining <= 0 || now - clocked < 6 || now - served < 6 || !bench.length) return
  clocked = now
  const end = now + min(budget, remaining)
  while (bench.length && performance.now() < end) if (!bench[0].work || bench[0].work.next().done) bench.shift()
  remaining -= performance.now() - now
}
// For those who come by the dozen: the far shape too is cast in slices, the
// nearest of them first. True once it is there. Ask again every picture.
const coming = new Map()
export function ready(person, tier, range = 0, focus = false) {
  const key = named(person, tier), now = performance.now()
  if (shapes.has(key)) return coming.delete(key), true
  const mine = coming.get(key)
  // A cut to a speaker can come before the street has loaded. Finish
  // only that person's pending mesh, without starting it a second time.
  if (focus) {
    finish(mine?.work ?? shaped(person, tier))
    coming.delete(key)
    remaining -= performance.now() - now
    return true
  }
  if (mine) mine.range = range, mine.at = now
  else coming.set(key, { work: shaped(person, tier), range, at: now })
  if (remaining <= 0 || now - served < 6) return false
  served = now
  const end = now + min(remaining, onArrival ? 8 : chromeOS ? 2 : handheld() ? 3 : 5)
  while (coming.size && performance.now() < end) {
    let next = null
    // Nobody has asked for some of them lately: they walked away.
    for (const [k, o] of coming) now - o.at > 4000 ? coming.delete(k) : (!next || o.range < next[1].range) && (next = [k, o])
    if (!next) break
    while (performance.now() < end) if (next[1].work.next().done) { coming.delete(next[0]); break }
  }
  served = performance.now()
  remaining -= served - now
  return shapes.has(key)
}
// The same shapes sitting down, see assise.js. The far ones are ready at once, the
// near one follows a slice at a time.
function sitting(made, plan) {
  const all = (made.sat ??= new Map())
  if (!all.has(plan)) all.set(plan, { far: finish(seated(made.far, plan)), street: finish(seated(made.street, plan)), dress: null, work: null })
  return all.get(plan)
}
export const settle = (made) => { if (!made.near) finish(made.start()) }

// The first face seen from close by would stop the game while its shader is made.
// A triangle nobody can see asks for that shader with the first person drawn.
const warm = new WeakSet()
function rehearse(root, mat, material, skeleton) {
  if (!mat?.uniforms || warm.has(mat)) return
  warm.add(mat)
  const g = new T.BufferGeometry(), fill = (n) => new T.BufferAttribute(new Float32Array(n), n)
  for (const [k, n] of [['position', 3], ['normal', 3], ['along', 3], ['uv', 2], ['pigment', 4], ['more', 4], ['skinIndex', 4], ['skinWeight', 4]]) g.setAttribute(k, fill(n))
  g.setIndex([0, 0, 0])
  g.morphAttributes.position = EXPRESSIONS.map(() => fill(3))
  g.morphTargetsRelative = true
  const m = new T.SkinnedMesh(g, material)
  m.bind(skeleton, new T.Matrix4())
  m.frustumCulled = false
  m.layers.set(LENS)
  m.onAfterRender = () => { m.removeFromParent(); g.dispose() }
  root.add(m)
}
// patient: somebody in a crowd. Better the light version one moment more than a stop.
export function figure(parent, mat, person, tier = handheld() ? 'phone' : 'close', patient = false) {
  const made = shape(person, tier), { B } = made, root = group(parent), waist = group(root, 0, WAIST * mm), chest = group(waist)
  // Author space looks along +z, the game along -z.
  const [, py, pz] = made.pivot, skull = group(chest, 0, (py - WAIST) * mm, -pz * mm), tail = group(skull)
  const limbs = [-1, 1].map((s) => {
    const arm = group(chest, s * B.armX * mm, (SHOULDER - WAIST) * mm), hand = group(arm, 0, (ELBOW - SHOULDER) * mm), wrist = group(hand, 0, (WRIST - ELBOW) * mm)
    const leg = group(waist, s * B.legX * mm, (HIP - WAIST) * mm), shin = group(leg, 0, (KNEE - HIP) * mm), foot = group(shin, 0, (ANKLE - KNEE) * mm)
    const limb = { s, arm, hand, wrist, leg, shin, foot, fist: 0, mudra: 0, flex: [0, 0, 0], bend() {} }
    // The game says how far the hands close; the fingers follow in jeu.js.
    limb.seal = (sign, fist) => { limb.mudra = sign || 0; limb.fist = fist || 0 }
    return limb
  })
  const list = BONES.map(() => null), set = (name, o) => (list[BONE[name]] = o)
  set('waist', waist), set('chest', chest), set('skull', skull)
  limbs.forEach((l, i) => { const S = i ? 'R' : 'L'; for (const k of ['arm', 'hand', 'wrist', 'leg', 'shin', 'foot']) set(k + S, l[k]) })
  const skirts = [['FL', -1, -1], ['FR', 1, -1], ['BL', -1, 1], ['BR', 1, 1]].map(([k, x, z]) => { const g = group(waist, x * 0.07, 0.1, z * 0.07); set('skirt' + k, g); return { g, x, z, v: 0, a: 0 } })
  const sleeves = limbs.map((l, i) => { const g = group(l.hand); set('sleeve' + (i ? 'R' : 'L'), g); return g })
  const fingers = []
  for (const { side, finger, at, curl, thumb } of made.joints || []) {
    const limb = limbs[side > 0 ? 0 : 1], [a, b] = at, g0 = group(limb.wrist, -(a[0] - side * B.armX) * mm, (a[1] - WRIST) * mm, -a[2] * mm), g1 = group(g0, -(b[0] - a[0]) * mm, (b[1] - a[1]) * mm, -(b[2] - a[2]) * mm)
    list[FINGER(side, finger, 0)] = g0
    list[FINGER(side, finger, 1)] = g1
    fingers.push({ side, finger, g0, g1, curl, thumb })
  }
  for (let i = 0; i < list.length; i++) list[i] ||= waist
  root.updateMatrixWorld(true)
  const inverse = root.matrixWorld.clone().invert(), rest = list.map((o) => new T.Matrix4().multiplyMatrices(inverse, o.matrixWorld).invert())
  const skeleton = new T.Skeleton(list, rest)
  const skin = matter(mat, { ...made.paint, lidTop: person.face.eye.up, irisSize: person.irisSize }), ink = skin.material || skin, dark = caster()
  const meshes = [], around = new T.Sphere(new T.Vector3(0, 0.95, 0), 1.35)
  const put = (geometry, material, lens) => {
    const m = new T.SkinnedMesh(geometry, material)
    m.bind(skeleton, new T.Matrix4())
    m.boundingSphere = around
    if (lens) m.layers.set(LENS)
    root.add(m)
    meshes.push(m)
    return m
  }
  // The shadow is thrown by the light version: same outline, a sixth of the points.
  const away = put(made.far, ink, true), near = [], shade = put(patient ? made.street : made.far, dark, false)
  made.users++
  rehearse(root, mat, ink, skeleton)
  // The lens says how far it was; the next frame wears what suits.
  const spot = new T.Vector3(), weights = EXPRESSIONS.map(() => 0)
  // Keep the speaking face and fingers visible at party-camera distance.
  const closeRange = patient || handheld() ? 2 : 2.7
  const fullDuel = patient && tier !== 'phone' && !handheld()
  let far = true, seen = 9, asked = false, street = false, sat = null, how = null, early = null
  const seat = []
  const gauge = (_, __, camera) => { if (camera.isPerspectiveCamera && camera.layers.isEnabled(LENS)) seen = spot.setFromMatrixPosition(root.matrixWorld).distanceTo(camera.position) * Math.tan((camera.fov * Math.PI) / 360) }
  away.onBeforeRender = gauge
  const dressUp = () => {
    const { face, dress, paint } = made.near
    skin.wear(paint)
    near.push(put(face, ink, true), put(sat ? sat.dress : dress, ink, true))
    near[0].morphTargetInfluences = weights
    near[0].onBeforeRender = gauge
    made.wearers++
    worn.add(me)
  }
  const me = { last: 0, undress() {
    for (const m of near) m.removeFromParent(), meshes.splice(meshes.indexOf(m), 1)
    near.length = 0
    asked = false
    skin.wear(made.paint)
    worn.delete(me)
    if (!--made.wearers) strip(made)
  } }
  // now: a picture is about to be taken from close by, do not wait.
  const suit = (now = false, focus = false, selected = false) => {
    // At 54° the side view can put the opponent five metres from the
    // camera. Keep their animated face in range, using only the ordinary
    // shared queue. A combat target is never a synchronous dialogue focus.
    const duel = selected && fullDuel
    // At a new address the visible mesh takes priority. Let expressions
    // and fine tailoring follow in small steps during the camera move.
    if (focus && !now && !made.near) {
      const start = performance.now(), end = start + (handheld() ? 5 : 8)
      const task = made.start()
      do { if (task.next().done) break } while (performance.now() < end)
      remaining -= performance.now() - start
    }
    if (!near.length) {
      if (!made.near && (now || seen < (duel ? 3.3 : patient ? 2.8 : 5))) {
        if (now || (seen < 1 && !patient)) settle(made)
        else if (!asked || (duel && !made.promoted)) {
          asked = true
          made.start(duel)
          if (!bench.includes(made)) bench.push(made)
        }
        if (duel && bench[0] !== made) {
          // A passer-by may already be waiting for this same model.
          const index = bench.indexOf(made)
          if (index > 0) bench.unshift(bench.splice(index, 1)[0])
        }
      }
      if (made.near && (!sat || moulded(now))) dressUp()
      work(chromeOS ? 1.5 : handheld() ? 2 : 3.5)
    } else if (sat && near[1].geometry !== sat.dress && moulded(now)) near[1].geometry = sat.dress
    far = !near.length || (sat && !sat.dress) || (!now && !focus && seen > (duel ? 2.93 : closeRange) + (far ? 0 : 0.3))
    for (const m of near) m.visible = !far
    if (!far) me.last = performance.now()
    else if (near.length && worn.size > spares() && seen > (patient ? 3.2 : 5) && performance.now() - me.last > (patient ? 4000 : 9000)) me.undress()
    away.visible = far
    const down = !now && !focus && seen > (street ? 4.2 : 4.6)
    if (down !== street) {
      street = down
      cut()
    }
    // work() may have completed the detailed model just after the check
    // above. Hold this face until dressUp() attaches its replacement.
    if (duel && !sat && !street && !near.length && (made.early || early) && seen <= 3.3) {
      early ??= earlyFace(made.far, made.early)
      away.geometry = early.geometry
    } else if (early) {
      cut()
      early.dispose()
      early = null
    }
  }
  const express = () => early?.update(weights)
  // Which of the shapes is worn: near or far, standing or sitting.
  const cut = () => {
    const from = sat || made
    away.geometry = street ? from.street : from.far
    shade.geometry = patient ? from.street : away.geometry
  }
  const moulded = (now) => {
    if (sat.dress) return true
    sat.work ??= seated(made.near.dress, how)
    const end = performance.now() + (now ? 1e4 : 3)
    while (performance.now() < end) {
      const { done, value } = sat.work.next()
      if (done) return (sat.dress = value), (sat.work = null), true
    }
    return false
  }
  // plan: one of assise.js, or null to stand up.
  const sit = (plan) => {
    if (plan === how) return
    how = plan
    sat = plan && sitting(made, plan)
    cut()
    if (near.length) sat ? sat.dress && (near[1].geometry = sat.dress) : (near[1].geometry = made.near.dress)
  }
  // The stool or the bed stands on the ground, whatever the hips do.
  let stand = null, under = null
  const place = (plan, wood, ahead) => {
    if (plan === under) return
    under = plan
    for (const m of seat) m.removeFromParent(), meshes.splice(meshes.indexOf(m), 1)
    seat.length = 0
    if (!plan) return
    stand ??= new T.Skeleton([root], [new T.Matrix4()])
    const g = furniture(plan, wood, ahead)
    for (const [stuff, lens] of [[ink, true], [dark, false]]) { const m = put(g, stuff, lens); m.bind(stand, new T.Matrix4()); seat.push(m) }
  }
  const dispose = () => {
    early?.dispose()
    if (worn.delete(me)) made.wearers--
    root.removeFromParent()
    skin.dispose()
    dark.dispose()
    skeleton.dispose()
    stand?.dispose()
    made.users--
    spare()
  }
  return { root, waist, chest, skull, tail, limbs, skirts, sleeves, fingers, weights, skin, meshes, made, suit, sit, place, express, dispose, eye: made.eye }
}
