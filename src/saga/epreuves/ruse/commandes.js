// One set of commands for keyboard, controller and touch, whatever the world
// layer calls its buttons. Directions also come as single pulses, for menus.
const names = { left: [-1, 0], right: [1, 0], up: [0, 1], down: [0, -1] }

export function commands() {
  let was = false, dir = null, wait = 0, touch = false, tapped = false
  return {
    // The panel's own round button, for a thumb.
    press(down) {
      touch = down
      if (down) tapped = true
    },
    reset() {
      was = touch = tapped = false
      dir = null
    },
    read(input = {}, dt = 0) {
      const x = input.x || 0, y = input.y ?? -(input.z || 0)
      const held = !!(input.held || touch || tapped)
      const pressed = !!(input.pressed || input.act || input.strike || (held && !was))
      const released = !!(input.released || (!held && was))
      was = held
      tapped = false
      const now = Math.max(Math.abs(x), Math.abs(y)) < 0.5 ? null
        : Object.keys(names).find((k) => (Math.abs(x) > Math.abs(y) ? names[k][0] === Math.sign(x) : names[k][1] === Math.sign(y)))
      let pulse = null
      wait -= dt
      if (now && (now !== dir || wait <= 0)) {
        pulse = now
        wait = now === dir ? 0.13 : 0.36
      }
      dir = now
      return { x, y, held, pressed, released, cancel: !!input.cancel, run: !!input.run, pulse }
    },
  }
}
