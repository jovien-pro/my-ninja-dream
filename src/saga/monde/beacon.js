import { Vector3 } from 'three'

// The goal, seen from anywhere: the orange mark of the map, over whoever is
// waiting. When they are out of the picture it goes to the edge on that side,
// halfway up, where nothing else is written, and points at them.
const { abs, max, min, tan, PI } = Math
export function beacon(parent) {
  const el = document.createElement('div'), pin = document.createElement('i'), far = document.createElement('small')
  el.className = 'sagaMark'
  el.setAttribute('aria-hidden', 'true')
  el.append(pin, far)
  el.hidden = true
  parent.append(el)
  const v = new Vector3()
  let side = 0, kind = ''
  return {
    // at: { x, y, z } in the scene, or null. text: how far, already written.
    show(at, camera, text = '', tint = 'main') {
      if (el.hidden !== !at) el.hidden = !at
      if (!at) return (side = 0)
      const w = innerWidth, h = innerHeight
      camera.updateMatrixWorld()
      v.set(at.x, at.y, at.z).applyMatrix4(camera.matrixWorldInverse)
      const depth = -v.z, up = tan((camera.fov * PI) / 360), across = up * camera.aspect
      const x = v.x / (max(depth, 0.01) * across), y = v.y / (max(depth, 0.01) * up), edge = 1 - 76 / w
      // A little margin before it leaves the edge again: it must not flicker there.
      const inside = depth > 0.3 && abs(x) < (side ? edge - 0.05 : edge)
      side = inside ? 0 : v.x < 0 ? -1 : 1
      const px = inside ? ((x + 1) / 2) * w : side < 0 ? 38 : w - 38
      const py = inside ? min(h * 0.74, max(h * 0.13, ((1 - y) / 2) * h)) : h * 0.47
      el.style.transform = `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px)`
      el.classList.toggle('left', side < 0)
      el.classList.toggle('right', side > 0)
      if (kind !== tint) el.dataset.kind = kind = tint
      if (far.textContent !== text) far.textContent = text
    },
    get side() { return side },
    get hidden() { return el.hidden },
  }
}
