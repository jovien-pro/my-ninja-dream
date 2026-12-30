import { clamp } from '../../geo.js'

// The plates and the buttons of the moment hold the top of the screen. In a close
// shot the heads used to end behind them: a face says when a blow is coming. The
// lens rises until both heads are under the buttons, and backs away when lowering
// them would cut the feet.
const low = -0.9 // how far down the feet may go, in halves of the picture
const highest = 0.8, farthest = 1.6 // metres
// One of them in the air and the other on the ground: both stay in the picture, or the
// opening that a jump has just earned happens under the frame.
const apart = 0.5, lowest = -1.5, wider = 2.8

// `top()` gives the height the screen keeps for itself, from 0 to 1.
export function headroom({ camera, top }) {
  let up = 0, back = 0
  const near = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-dt * k))
  // `bodies`: { pos, height } of the two in sight, empty outside of a fight.
  function frame(dt, track, bodies) {
    let lift = 0, away = 0, sink = 0, split = false
    if (camera?.isCamera && bodies.length) {
      const tall = Math.tan((camera.fov * Math.PI) / 360), roof = 1 - 2 * clamp(top(), 0, 0.45), m = camera.matrixWorldInverse.elements
      const ys = bodies.map((b) => b.pos.y)
      let crown = -9, sole = 9, deep = 0
      split = Math.max(...ys) - Math.min(...ys) > apart
      for (const { pos, height } of bodies) {
        const at = (y) => {
          const z = -(m[2] * pos.x + m[6] * y + m[10] * pos.z + m[14])
          return z > 0.5 ? { z, y: (m[1] * pos.x + m[5] * y + m[9] * pos.z + m[13]) / (z * tall) } : null
        }
        const head = at(pos.y + height), feet = at(pos.y)
        if (!head || !feet) continue
        // What the last picture lacked, on top of what it had already been given.
        away = Math.max(away, back + head.z * ((head.y - feet.y) / (roof - low) - 1))
        lift = Math.max(lift, up + (head.y - roof) * head.z * tall)
        if (!split) continue
        crown = Math.max(crown, head.y)
        sole = Math.min(sole, feet.y)
        deep = Math.max(deep, head.z)
        sink = Math.min(sink, up + (feet.y - low) * feet.z * tall)
      }
      if (split && deep) away = Math.max(away, back + deep * ((crown - sole) / (roof - low) - 1))
    }
    // Heads first: where both do not fit yet, the lens is still backing away.
    if (split && !lift) lift = sink
    up = near(up, clamp(lift, split ? lowest : 0, highest), lift > up && lift > 0 || lift < 0 ? 7 : 2.4, dt)
    back = near(back, clamp(away, 0, split ? wider : farthest), away > back ? 7 : 2.4, dt)
    if (Math.abs(up) < 0.002 && !lift) up = 0
    if (back < 0.002 && !away) back = 0
    track.height += up
    track.zoom += back
  }
  return { frame, get up() { return up }, get back() { return back } }
}
