// Standard Gamepad API positions. Each row gives the button, its action and
// the optional alternative while LB/L1 is down. Menus take priority.
export const bindings = [
  [9, 'Escape'],
  [8, 'KeyJ', 'Tab'],
  [12, 'KeyK', 'KeyG'],
  [13, 'KeyH', 'KeyM'],
  [14, 'prev', 'KeyP'],
  [15, 'next', 'KeyB'],
  [10, 'KeyL', 'KeyN'],
  [11, 'KeyR', 'KeyI'],
  [3, 'KeyY', 'Digit4'],
  [0, 'Space', 'Digit1'],
  [2, 'KeyU', 'Digit3'],
  [1, 'KeyX', 'Digit2'],
  [5, 'KeyF', 'Digit5'],
  [7, 'KeyE', 'KeyO'],
]
const xbox = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'View', 'Menu', 'L3', 'R3', '↑', '↓', '←', '→']
const sony = ['✕', '○', '□', '△', 'L1', 'R1', 'L2', 'R2', 'Share', 'Options', 'L3', 'R3', '↑', '↓', '←', '→']

// Radial dead zone preserves direction and keeps diagonals at the same top speed.
function stick(axes, i, dead) {
  const x = axes[i] || 0,
    y = axes[i + 1] || 0
  const length = Math.hypot(x, y)
  if (length <= dead) return [0, 0]
  const scale = (Math.min(1, length) - dead) / ((1 - dead) * length)
  return [x * scale, y * scale]
}

function read(pad) {
  if (!pad?.connected || pad.axes.length < 4 || pad.buttons.length < 16) return null
  let buttons = 0
  for (let i = 0; i < 16; i++) {
    const button = pad.buttons[i]
    if (button.pressed || button.value > 0.5) buttons |= 1 << i
  }
  const [x, z] = stick(pad.axes, 0, 0.18)
  const [rx, ry] = stick(pad.axes, 2, 0.16)
  return { buttons, x, z, rx, ry, active: !!(buttons || x || z || rx || ry) }
}

function navigation(down, x, z) {
  const arrow = [12, 13, 14, 15].find(down)
  if (arrow) return arrow
  if (Math.max(Math.abs(x), Math.abs(z)) < 0.5) return null
  if (Math.abs(x) > Math.abs(z)) return x < 0 ? 14 : 15
  return z < 0 ? 12 : 13
}

export function gamepad({ screen, action, menus, change, unplug, simple }) {
  const state = { poll, x: 0, z: 0, lookX: 0, lookY: 0, zoom: 0, sprint: false, glide: false, interact: false, attack: false, heavy: false, guard: false }
  let device,
    layout,
    previous = 0,
    lastScreen,
    repeat,
    nextRepeat,
    blocked = false
  function reset() {
    state.x = state.z = state.lookX = state.lookY = state.zoom = 0
    state.sprint = state.glide = state.interact = state.attack = state.heavy = state.guard = false
    simple?.reset()
    repeat = null
  }
  function prompts(labels) {
    if (labels === layout) return
    reset()
    layout = labels
    lastScreen = null
    change(labels)
  }
  function keyboard() {
    prompts(null)
  }
  for (const event of ['pointerdown', 'keydown', 'wheel'])
    window.addEventListener(event, keyboard, { capture: true, passive: true })
  window.addEventListener('blur', () => {
    if (device) blocked = true
    reset()
  })

  function connect() {
    let pads
    try {
      pads = navigator.getGamepads?.()
    } catch {
      // Some embedded pages disable gamepad access.
    }
    if (device) {
      const current = pads?.[device.index]
      const input = current?.id === device.id && read(current)
      if (input) return input
      reset()
      device = null
      previous = 0
      blocked = false
      if (layout) {
        keyboard()
        unplug()
      }
      return
    }
    // A connected but idle controller must not steal control.
    for (const candidate of pads || []) {
      const input = read(candidate)
      if (!input?.active) continue
      device = candidate
      return input
    }
  }

  function entered(direction) {
    const next = screen()
    if (!next) return false
    reset()
    lastScreen = next
    menus.enter(next)
    // Do not navigate with the same stick motion that opened the panel.
    repeat = direction
    nextRepeat = Infinity
    return true
  }

  function poll(now, dt) {
    if (document.hidden || !document.hasFocus()) return reset()
    const input = connect()
    if (!input) return
    const { buttons, x, z, rx, ry } = input
    const down = (i) => Boolean(buttons & (1 << i))
    const edge = buttons & ~previous
    previous = buttons
    const pressed = (i) => Boolean(edge & (1 << i))
    if (blocked) {
      blocked = input.active
      return
    }
    if (edge || x || z || rx || ry)
      prompts(/playstation|dualshock|dualsense|054c/i.test(device.id) ? sony : xbox)

    const view = screen()
    if (lastScreen !== view) {
      reset()
      lastScreen = view
      if (view && layout) menus.enter(view)
    }
    const easy = layout && simple?.enabled()
    const direction = navigation(down, x, z)
    let move = null
    if (direction !== repeat || now >= nextRepeat) {
      move = direction
      nextRepeat = now + (direction !== repeat ? 340 : 105)
      repeat = direction
    }
    if (view) {
      if (!layout) return
      // X / square is the same confirmation in every menu. Do not also
      // dispatch its old secondary shortcut on the very same frame.
      const confirm = easy ? (i) => i === 0 ? pressed(0) || pressed(2) : i !== 2 && pressed(i) : pressed
      menus.update(view, confirm, move, rx, ry, dt)
      return
    }

    state.x = x
    state.z = z
    const shift = down(4)
    state.lookX = rx
    state.lookY = shift ? 0 : ry
    state.zoom = shift ? ry : 0
    state.sprint = down(6)
    // Remember how a hold started even if the modifier is released first.
    state.glide = down(0) && (pressed(0) ? !shift : state.glide)
    state.attack = down(2) && (pressed(2) ? !shift : state.attack)
    state.heavy = down(3) && (pressed(3) ? !shift : state.heavy)
    state.guard = down(5) && (pressed(5) ? !shift : state.guard)
    if (easy) simple.update(state, now, down, pressed, move)
    if (!edge && !easy) return
    if (entered(direction) || !edge) return
    for (const [i, base, modified] of bindings) {
      if (!pressed(i) || (easy && !shift && (i === 1 || i === 2))) continue
      action(shift && modified ? modified : base)
      if (entered(direction)) return
    }
  }
  return state
}
