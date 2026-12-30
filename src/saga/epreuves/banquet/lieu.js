// Where to build. A street is not a square: this looks round the meeting place for
// the spot and the direction in which stations, tables and cameras all stand on
// open, level ground. Kept in run, so that every phase opens the same restaurant.
const rad = (d) => (d * Math.PI) / 180
export const polar = (deg, r) => [r * Math.cos(rad(deg)) - 3.2, r * Math.sin(rad(deg))]
// How far in front of a station, or of a table, the player stands.
export const elbow = 1.12

// [forward, right, weight] of everything that must not end inside a wall.
export function plan(ring, tables) {
  const list = []
  for (let f = -3; f <= 3; f += 1.5) for (let r = -3; r <= 3; r += 1.5) list.push([f - 3.2, r, 0.6])
  for (const deg of Object.values(ring)) {
    // First the feet of the player, and the way there: a station behind a post is no
    // station at all. Nothing else in the plan is worth as much.
    list.push([...polar(deg, 3.3), 6], [...polar(deg, 2.5), 4], [...polar(deg, 1.7), 2])
    for (const side of [-11, 11]) list.push([...polar(deg + side, 3.3), 2.5], [...polar(deg + side, 2.7), 1.5])
    // The prop itself, corner by corner, then the cameras that film it from behind.
    for (const r of [3.7, 4.4, 5.1]) for (const side of [-14, -7, 0, 7, 14]) list.push([...polar(deg + side, r), 1.4])
    list.push([...polar(deg, 6), 1.5], [...polar(deg, 6.6), 1.5], [...polar(deg, 8), 0.7])
  }
  for (const [deg, r] of tables) {
    list.push([...polar(deg, r - 1), 4], [...polar(deg, r - 1.9), 2])
    list.push([...polar(deg, r), 2], [...polar(deg + 5, r + 1), 1], [...polar(deg - 5, r + 1), 1], [...polar(deg, r + 1), 1.4], [...polar(deg, r + 1.5), 1])
  }
  return list
}
export function site(s, ring, tables) {
  // The tables face the player who arrives. In this folder a direction points the
  // other way round from s.yaw(), hence the half turn.
  const p = s.ground(s.run.banquet, 10, { plan: plan(ring, tables), turns: 12, slack: 0.4, yaw: s.at.yaw, from: -6 })
  return { ...p, yaw: p.yaw + Math.PI }
}

// Even the best street has a post somewhere. A station whose place to stand, or the
// way to it, is taken comes closer, then tries beside. open(deg, r): bare ground?
// Returns { deg, far } for each station.
export function fit(ring, far, open) {
  const out = {}
  const clear = (deg, r) => {
    for (let d = 1.2; d <= r + 0.01; d += 0.35) for (const side of [-0.3, 0, 0.3]) if (!open(deg + (side / d) * 57.3, d)) return false
    return true
  }
  const taken = (id, deg) => Object.keys(ring).some((k) => k !== id && Math.abs(((((out[k]?.deg ?? ring[k]) - deg) % 360) + 540) % 360 - 180) < 25)
  for (const id of Object.keys(ring)) {
    const wanted = []
    for (const turn of [0, 5, -5, 10, -10, 15, -15]) for (const less of [0, 0.5, 1, 1.4]) wanted.push({ deg: ring[id] + turn, far: far(id) - less, cost: Math.abs(turn) * 0.05 + less })
    wanted.sort((a, b) => a.cost - b.cost)
    out[id] = wanted.find((w) => !taken(id, w.deg) && clear(w.deg, w.far - elbow)) ?? { deg: ring[id], far: far(id) }
  }
  return out
}
