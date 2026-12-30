// Camera grammar of the conversations. Pure geometry, tested without a page.
// a speaks, b listens: { x, y, z, eye }, feet position and eye height.
const strong = ['colère', 'peur', 'peine']
// Long lenses: the face fills the picture and the street behind it melts.
export const kinds = { over: 25, close: 27, wide: 31 }

// swing: how far a wide shot turns round the two of them, towards b's shoulder, or a
// close one round the face, away from b's. lens: under 1, a longer one.
export function shot(kind, a, b, side, { aspect = 1.6, age = 0, still = false, swing = 0, lens = 1, mood = null, pair = false } = {}) {
  const dx = b.x - a.x, dz = b.z - a.z, near = Math.hypot(dx, dz), gap = Math.max(0.6, near)
  // On the very same spot, any direction will do, but it has to be one.
  const ux = near > 0.02 ? dx / near : 0, uz = near > 0.02 ? dz / near : 1, nx = -uz * side, nz = ux * side
  // A phone held upright needs more room for the same two faces.
  const room = aspect < 1 ? 1.45 : aspect < 1.4 ? 1.15 : 1
  const drift = still ? 0 : 1 - Math.exp(-age * 0.35)
  const ay = a.y + a.eye, by = b.y + b.eye, fov = lens * kinds[kind] * (aspect < 1 ? 1.32 : aspect < 1.4 ? 1.12 : 1)
  // span: half the width of the picture, one metre away. faces: who must be seen,
  // the one who speaks first.
  const span = Math.tan((fov * Math.PI) / 360) * aspect, face = { x: a.x, y: ay, z: a.z, hair: a.hair }
  if (kind === 'wide' && pair) {
    // When hands meet the camera rises a little to show the seal between
    // them. Take the full width of both shoulders into account on a phone.
    const action = still ? .65 : Math.exp(-(((age - 1.15)/.7)**2))
    const reach = Math.max(2.42 - .17*action + .35*Math.abs(ay-by), (gap*.5+.32)/(.87*span))
    const out = reach*Math.cos(swing), on = reach*Math.sin(swing)+.21-.1*drift
    return {
      from: { x:a.x+dx*.5+nx*out+ux*on, y:Math.max(ay,by)+.38+.14*action, z:a.z+dz*.5+nz*out+uz*on },
      to: { x:a.x+dx*.5, y:(ay+by)*.5-.364-.062*action, z:a.z+dz*.5 },
      fov,span,faces:[face,{x:b.x,y:by,z:b.z}],
    }
  }
  if (kind === 'wide') {
    // Framed on the taller one: a child beside an adult never costs a head.
    const reach = Math.max((gap * 0.75 + 2.1 + 0.5 * Math.abs(ay - by)) * room - 0.35 * drift, aspect < 1 ? 0 : (gap / 2 + 0.3) / (0.86 * span)), lead = 0.45 - 0.2 * drift
    const out = reach * Math.cos(swing), on = reach * Math.sin(swing) + lead * Math.cos(swing)
    return {
      from: { x: a.x + dx / 2 + nx * out + ux * on, y: (ay + by) / 2 - 0.12, z: a.z + dz / 2 + nz * out + uz * on },
      to: { x: a.x + dx / 2, y: Math.max(ay, by) - 0.3, z: a.z + dz / 2 }, fov, span, faces: [face, { x: b.x, y: by, z: b.z }],
    }
  }
  if (kind === 'close') {
    // Room above for a knot of hair or a hat, under the black bar.
    const pitch = mood==='colère' ? -.135 : mood==='peine'||mood==='peur' ? .134 : .03
    const orbit = mood ? .56 - .18*drift : .44
    const reach = (1.48 - (mood ? .216 : .14)*drift) * (mood && aspect<1 ? 1.14 : room)
    const on = reach*Math.cos(swing) - orbit*Math.sin(swing), out = orbit*Math.cos(swing)+reach*Math.sin(swing)
    const space = mood && aspect>1 ? .116 : .05
    return {
      from: { x: a.x + ux * on + nx * out, y: ay + pitch, z: a.z + uz * on + nz * out },
      to: { x: a.x - nx * space, y: ay - 0.045, z: a.z - nz * space }, fov, span, faces: [face], hide: gap < reach + 0.45,
    }
  }
  // Very close to each other, the shoulder would hide the face: a step aside,
  // and a wider one when the face is lower, seen past the whole arm.
  const back = gap + 0.95 * room - 0.1 * drift, beyond = Math.max(0.46, ((0.26 + 0.12 * Math.min(1, Math.max(0, (by - ay) / 0.3))) * back) / gap)
  return {
    from: { x: a.x + ux * back + nx * beyond, y: Math.max(by + 0.1, ay * 0.4 + by * 0.6), z: a.z + uz * back + nz * beyond },
    to: { x: a.x + nx * 0.13, y: ay - 0.1, z: a.z + nz * 0.13 }, fov, span, faces: [face],
  }
}

// Chooses the framing of each new line. It opens on both, answers over the
// shoulder, and closes in when someone insists or when it hurts.
export function framing() {
  let last = null, run = 0, count = 0
  return (line) => {
    run = line.who === last ? run + 1 : 0
    last = line.who
    const first = count++ === 0
    if (line.shot === 'close') return 'close'
    if (line.shot === 'wide') return 'wide'
    if (first) return 'wide'
    if (strong.includes(line.mood) || run >= 1) return 'close'
    return count % 7 === 0 ? 'wide' : 'over'
  }
}

// Is anything solid between the lens and the face?
//   height(x, z, y) gives the top of what stands at or below y
//   bodies: the other people around, feet position and eye height
export function clear(view, height, bodies = [], step = 0.16) {
  const { from, to, span = 9 } = view, two = view.faces?.length > 1
  for (const o of bodies) {
    const { along, off, flat, y } = beside(from, to, o)
    if (y > o.y + (o.eye || 1.6) + 0.2) continue
    // Somebody close to the lens hides much more than somebody far away, as long
    // as they are in the picture: a third voice beside the camera spoils nothing.
    if (along > -0.3 && along < flat - 0.35 && off < (along < 1.4 ? Math.min(0.34 + 0.5 / Math.max(0.5, along), 0.38 + along * span) : 0.34 + 0.125 / along)) return false
  }
  // Two faces to show: nobody may stand in front of either.
  if (two) for (const face of view.faces) for (const o of bodies) {
    const { along, off, flat, y } = beside(from, face, o)
    if (along > 0 && along < flat - 0.35 && off < 0.34 && y < o.y + (o.eye || 1.6) + 0.2) return false
  }
  // Nor may the one who listens hide the one who speaks.
  if (two) for (const o of view.faces.slice(1)) {
    const { along, off, flat, y } = beside(from, view.faces[0], { ...o, y: o.y - 1.6 })
    if (along > 0 && along < flat - 0.35 && off < 0.3 && y < o.y + 0.2) return false
  }
  for (const face of two ? [to, ...view.faces] : [to]) {
    const dx = face.x - from.x, dy = face.y - from.y, dz = face.z - from.z, length = Math.hypot(dx, dy, dz), n = Math.ceil((length - 0.4) / step)
    for (let i = 0; i < n; i++) {
      const k = (i * step) / length, y = from.y + dy * k
      const top = height(from.x + dx * k, from.z + dz * k, y)
      if (!Number.isFinite(top) || top > y - 0.1) return false
    }
  }
  return true
}
// Is the face of the one who speaks really hidden? Asked of a shot already on screen,
// which nobody gives up because somebody comes close to its edge.
export function masked(view, height, bodies = []) {
  const { from } = view, face = view.faces?.[0] ?? view.to
  return bodies.some((o) => {
    const { along, off, flat, y } = beside(from, face, o)
    return along > 0.05 && along < flat - 0.35 && off < 0.22 && y < o.y + (o.eye || 1.6) + 0.12
  }) || !clear({ from, to: face }, height)
}
// Where somebody stands along a line of sight: how far, how much aside, and how
// high the line passes there. Shoulders and arms are wider than a head: they hide
// somebody who sits behind.
function beside(from, to, o) {
  const dx = to.x - from.x, dz = to.z - from.z, flat = Math.hypot(dx, dz) || 1, along = ((o.x - from.x) * dx + (o.z - from.z) * dz) / flat, y = from.y + ((to.y - from.y) * along) / flat
  return { flat, along, off: Math.abs((o.x - from.x) * dz - (o.z - from.z) * dx) / flat - (o.wide || (y < o.y + (o.eye || 1.6) - 0.2 ? 0.12 : 0)), y }
}

// Keeps to one side of the two speakers for the whole scene, so that nobody
// jumps across the screen. Falls back on tighter framings near walls.
export function compose(kind, a, b, side, height, options) {
  for (const way of ways(kind, side)) {
    const view = taken(way, a, b, options)
    if (clear(view, height, options?.bodies)) return view
  }
  return taken(['close', side], a, b, options)
}
// The framings to try, best first. When a third one stands in a wide shot, the
// camera walks round the two others, to see the one who speaks from the front.
const round = [0, 0.35, 0.7, 1]
export function ways(kind, side) {
  const all = (k) => (k === 'wide' ? round.map((swing) => [k, side, swing]) : [[k, side, 0]])
  return { wide: ['wide', 'over', 'close'], over: ['over', 'close', 'wide'], close: ['close', 'over'] }[kind].flatMap(all)
}
// The same face at least as large, to leave out somebody who stands beside: through a
// longer lens from the same place, then from a little further round. The other side only
// comes last, for the two of them change places.
export function around(kind, side) {
  const closer = (k, s) => [1, 0.86, 0.74, 0.64, 0.56].slice(0, k === 'over' ? 5 : 2).map((lens) => [k, s, 0, false, lens])
  return [side, -side].flatMap((s) => [...[kind, kind === 'over' ? 'close' : 'over'].flatMap((k) => closer(k, s)), ...[-0.3, 0.3, 0.55, 0.8].map((swing) => ['close', s, swing])])
}
export const taken = ([kind, side, swing, , lens], a, b, options) => ({ ...shot(kind, a, b, side, { ...options, swing, lens }), kind })

// Keeps the faces between the black bar and what is written under them, hair and hats
// included. The lens tilts, and opens only when there is too little room.
//   room: { top, bottom }   what nothing covers, 0 at the top of the picture, 1 at the bottom
//   view.others             who else the picture holds: only the top of their head counts
// cut in the answer: one of those others loses their head all the same.
const chin = 0.115, hair = 0.19, air = 0.03, above = 0.02
export function fit(view, room) {
  if (!room || !view.faces) return view
  const { from, to, faces, others = [] } = view, dx = to.x - from.x, dz = to.z - from.z, flat = Math.hypot(dx, dz) || 1, tilt = Math.atan2(to.y - from.y, flat)
  const rise = (p, more) => Math.atan2(p.y + more - from.y, Math.max(0.3, ((p.x - from.x) * dx + (p.z - from.z) * dz) / flat))
  const half = Math.tan((view.fov * Math.PI) / 360), top = room.top + above, bottom = room.bottom - air, free = Math.max(0.12, bottom - top)
  // Null when the lens would have to open more than that.
  const hold = (whole, heads, most) => {
    const low = Math.min(...whole.map((p) => rise(p, -chin))), high = Math.max(...[...whole, ...heads].map((p) => rise(p, p.hair ?? hair)))
    let down = tilt, open = half
    // A lens that tilts sees the same faces a little further apart: measured again.
    for (let k = 0; k < 3; k++) {
      const tall = (Math.tan(high - down) - Math.tan(low - down)) / (2 * half)
      if (tall > free * most + 1e-6) return null
      open = half * Math.max(1, tall / free)
      const at = 0.5 - Math.tan(low - down) / (2 * open)
      // Not under the text, and not above the picture either: somebody standing beside two who sit.
      const wanted = Math.min(bottom, at + Math.max(0, top - 0.5 + Math.tan(high - down) / (2 * open)))
      if (!k && at === wanted && open === half) return view
      down = low - Math.atan((0.5 - wanted) * 2 * open)
    }
    return { ...view, to: { ...to, y: from.y + flat * Math.tan(down) }, fov: (Math.atan(open) * 360) / Math.PI }
  }
  // Everybody, then all but the highest, then those the shot is made for. When even
  // they cannot be whole, a child beside a tall man over four answers, the one who
  // speaks comes first.
  const heads = [...others].sort((p, q) => rise(p, hair) - rise(q, hair))
  for (let n = heads.length; n > 0; n--) {
    const shown = hold(faces, heads.slice(0, n), 1.45)
    if (shown) return n < heads.length ? { ...shown, cut: true } : shown
  }
  if (heads.length) return { ...fit({ ...view, others: [] }, room), cut: true }
  return hold(faces, [], 1.7) || { ...hold(faces.slice(0, 1), [], Infinity), faces: faces.slice(0, 1) }
}
// How many people does the picture hold without their head? Asked of the shots made for one face:
// the lens does not open for the others, it goes elsewhere.
//   others: feet position and eye height
export function headless(view, others, room, wider = 0.1) {
  if (!room || !others.length) return 0
  const { from, to, fov, span } = fit(view, room), dx = to.x - from.x, dz = to.z - from.z, flat = Math.hypot(dx, dz) || 1, half = Math.tan((fov * Math.PI) / 360), tilt = Math.atan2(to.y - from.y, flat)
  const across = (span * half) / Math.tan((view.fov * Math.PI) / 360)
  return others.filter((o) => {
    const along = ((o.x - from.x) * dx + (o.z - from.z) * dz) / flat, off = Math.abs((o.x - from.x) * dz - (o.z - from.z) * dx) / flat
    if (along < 0.5 || off > across * along + wider) return false
    const at = (y) => 0.5 - Math.tan(Math.atan2(y - from.y, along) - tilt) / (2 * half), eyes = o.y + (o.eye ?? 1.6)
    return at(eyes + hair) < room.top && at(eyes - 0.8) > room.top
  }).length
}
// Where everybody stands to talk: the hero does not move, the first speaker
// faces them, the others close the circle on the far side from the camera.
//   hero, first: { x, z }   others: how many   free(x, z) can somebody stand there
export function circle(hero, first, others, side, free, distance = null) {
  const dx = first.x - hero.x, dz = first.z - hero.z, gap = Math.hypot(dx, dz) || 1, ux = dx / gap, uz = dz / gap
  const near = distance ?? Math.min(2.3, Math.max(1.45, gap)), lead = { x: hero.x + ux * near, z: hero.z + uz * near }
  const cx = hero.x + (ux * near) / 2, cz = hero.z + (uz * near) / 2, r = Math.max(1.2, 0.85 + others * 0.16), taken = []
  for (const turn of [90, 48, 132, 70, 110, -90, -48, -132]) {
    if (taken.length === others) break
    const a = (turn * Math.PI) / 180, x = cx + r * (ux * Math.cos(a) + uz * side * Math.sin(a)), z = cz + r * (uz * Math.cos(a) - ux * side * Math.sin(a))
    if (taken.every((o) => Math.hypot(o.x - x, o.z - z) > 0.78) && free(x, z)) taken.push({ x, z })
  }
  return [free(lead.x, lead.z) ? lead : null, ...taken]
}
export function pickSide(a, b, height, options) {
  const open = (side) => ['wide', 'over', 'close'].filter((k) => clear(shot(k, a, b, side, options), height, options?.bodies) && clear(shot(k, b, a, -side, options), height, options?.bodies)).length
  return open(1) >= open(-1) ? 1 : -1
}
