export const touchScreen = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches

// A finger on the stick, one on the scenery and one on a held action each
// retain their own pointer until the browser releases or cancels that touch.
export function touchControls({ action, screen, rotate, zoom, start }) {
  const stick = document.getElementById('stick')
  const canvas = document.getElementById('view')
  const fingers = new Map()
  const held = new Map()
  const state = { reset, x: 0, z: 0, sprint: false, glide: false, attack: false, heavy: false, guard: false }
  let movement
  function move(dx, dy) {
    const radius = stick.clientWidth * 0.35
    const length = Math.hypot(dx, dy)
    const strength = radius ? Math.min(1, length / radius) : 0
    const scale = Math.max(0, (strength - 0.09) / 0.91) / (length || 1)
    state.x = dx * scale
    state.z = dy * scale
    // A thumb tracing the outer rim must not toggle sprint every few pixels.
    state.sprint = strength > (state.sprint ? 0.84 : 0.94)
    stick.classList.toggle('running', state.sprint)
    stick.firstElementChild.style.transform =
      'translate(' + state.x * radius + 'px,' + state.z * radius + 'px)'
  }
  function release(id) {
    if (movement?.id === id) {
      movement = null
      move(0, 0)
    }
    fingers.delete(id)
    const button = held.get(id)
    if (!button) return
    button.classList.remove('held')
    held.delete(id)
    if (button.id === 'jump') state.glide = false
    if (button.id === 'hit') state.attack = false
    if (button.id === 'launch') state.heavy = false
    if (button.id === 'guard') state.guard = false
  }
  function reset() {
    if (movement) release(movement.id)
    fingers.clear()
    for (const id of held.keys()) release(id)
  }
  document.body.classList.toggle('touch', touchScreen)
  window.addEventListener(
    'pointerdown',
    (e) => {
      if (e.pointerType === 'touch') document.body.classList.add('touch')
    },
    true,
  )
  window.addEventListener(
    'keydown',
    (e) => {
      if (touchScreen || e.target.closest?.('input,select')) return
      document.body.classList.remove('touch')
      reset()
    },
    true,
  )
  window.addEventListener('blur', reset)
  window.addEventListener('resize', reset)
  document.addEventListener('visibilitychange', reset)
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture'])
    window.addEventListener(type, (e) => release(e.pointerId), true)

  stick.onpointerdown = (e) => {
    if (movement || screen()) return
    start()
    stick.setPointerCapture(e.pointerId)
    const rect = stick.getBoundingClientRect()
    movement = { id: e.pointerId, x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 }
    stick.onpointermove(e)
  }
  stick.onpointermove = (e) => {
    if (movement?.id === e.pointerId) move(e.clientX - movement.x, e.clientY - movement.y)
  }
  for (const button of document.querySelectorAll('#touchControls button')) {
    // Training replaces this button with Quitter at roughly the same
    // position. Open on the primary tap's click so it cannot also quit.
    const train = button.id === 'train'
    if (train) button.onclick = () => {
      if (!screen()) action(button.dataset.action)
    }
    button.onpointerdown = (e) => {
      if (screen() || button.classList.contains('held') || (train && e.isPrimary)) return
      button.setPointerCapture(e.pointerId)
      held.set(e.pointerId, button)
      button.classList.add('held')
      if (button.id === 'jump') state.glide = true
      if (button.id === 'hit') state.attack = true
      if (button.id === 'launch') state.heavy = true
      if (button.id === 'guard') state.guard = true
      action(button.dataset.action)
    }
  }
  // Browsers synthesize clicks only for the primary finger. Let a second
  // thumb cast, dodge or interact while the first one keeps the stick down.
  document.getElementById('hud').addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'touch' || e.isPrimary || screen()) return
    const button = e.target.closest('button')
    if (!button || button.closest('#touchControls')) return
    e.preventDefault()
    button.click()
  })
  document.getElementById('overhead').onclick = () => {
    document.getElementById('back').click()
    action('KeyB')
  }

  canvas.addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'touch' || screen()) return
    start()
    canvas.setPointerCapture(e.pointerId)
    fingers.set(e.pointerId, e)
  })
  const gap = ([a, b]) => Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY)
  canvas.addEventListener('pointermove', (e) => {
    const prev = fingers.get(e.pointerId)
    if (!prev || screen()) return
    if (fingers.size === 1) {
      rotate((e.clientX - prev.clientX) * 1.65, (e.clientY - prev.clientY) * 1.65)
      fingers.set(e.pointerId, e)
    } else {
      const before = gap(fingers.values())
      fingers.set(e.pointerId, e)
      zoom((before - gap(fingers.values())) * 5)
    }
  })
  return state
}
