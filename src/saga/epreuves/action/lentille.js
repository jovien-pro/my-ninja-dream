// Where the lens is, in the scene, and what it must not be pressed against. One
// game, one lens: the stage writes it at each frame, the crowds read it. aim: what a
// film looks at, in the frame of the people.
export const lens = { on: false, film: false, x: 0, y: 0, z: 0, aim: null }

// Somebody whose feet are at p, in the same frame as the eye, so close to the lens
// that the picture would be a back. Nearer in play, where the lens moves by itself.
// And in the close shots of a film, nobody stands in front of the face.
export const crowding = (p, eye, film, aim = null, tall = 1.9) => {
  // The one the film looks at stays, however close they walk past the lens.
  if (film && aim && Math.hypot(p.x - aim.x, p.z - aim.z) < 0.5) return false
  const r = film ? 1.75 : 1.3, x = p.x - eye.x, z = p.z - eye.z, y = p.y ?? eye.y
  if (Math.hypot(x, z) < r && eye.y > y - 0.4 && eye.y < y + tall + 0.5) return true
  if (!film || !aim) return false
  const ax = aim.x - eye.x, az = aim.z - eye.z, d = Math.hypot(ax, az)
  if (d < 1 || d > 5.6) return false
  const along = (x * ax + z * az) / d
  return along > 0 && along < d - 0.75 && Math.abs(x * az - z * ax) / d < 0.5 && eye.y + (aim.y - eye.y) * (along / d) < y + tall
}

// In play, somebody between the lens and the hero, so well placed that the hero is
// behind their back.
export const between = (p, eye, hero, tall = 1.9) => {
  const x = hero.x - eye.x, z = hero.z - eye.z, d = Math.hypot(x, z)
  if (d < 1) return false
  const dx = p.x - eye.x, dz = p.z - eye.z, along = (dx * x + dz * z) / d, y = p.y ?? hero.y
  if (along < 0 || along > d - 0.45 || Math.abs(dx * z - dz * x) / d > 0.42) return false
  const line = eye.y + (hero.y + 1.1 - eye.y) * (along / d)
  return line > y && line < y + tall
}

// A prop of radius r and height h standing at p: does it fill the picture? In play it
// may not come between the lens and the hero either, unless the hero leans on it.
export const blinding = (p, r, h, eye, hero, film) => {
  const dx = p.x - eye.x, dz = p.z - eye.z
  if (Math.hypot(dx, dz) < r + 0.55 && eye.y < p.y + h + 0.35 && eye.y > p.y - 0.8) return true
  if (film || !hero) return false
  const x = hero.x - eye.x, z = hero.z - eye.z, d = Math.hypot(x, z)
  if (d < 0.6) return false
  const along = (dx * x + dz * z) / d, aside = Math.abs(dx * z - dz * x) / d
  // A lamp post further away is only a lamp post.
  if (along < 0 || along > (r < 0.5 ? Math.min(1.8, d - 0.7) : d - 0.7) || aside > r * 0.75 + 0.2) return false
  return eye.y + (hero.y + 1.1 - eye.y) * (along / d) < p.y + h
}
