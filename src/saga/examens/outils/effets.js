import * as T from 'three'

// Light things that say « here »: a pillar over a plaque, a warning under the
// feet of somebody about to strike, a trail in the sky.
const bright = (hex, k) => new T.Color(hex).multiplyScalar(k)
export function phare(parent, color, { r = 0.34, h = 7 } = {}) {
  // Plain material with colours that fade upwards: the picture of the game keeps it.
  // One upright sheet that always faces the lens, with sides that melt away: a
  // tube would show two hard edges, like glass.
  const l = r * 1.9, g = new T.PlaneGeometry(2 * l, h, 14, 10).translate(0, h / 2, 0), y = g.attributes.position, c = bright(color, 1.5), shade = new Float32Array(y.count * 4)
  for (let i = 0; i < y.count; i++) {
    const haut = Math.max(0, 1 - y.getY(i) / h), bord = Math.max(0, 1 - (y.getX(i) / l) ** 2), coeur = Math.exp(-((y.getX(i) / (l * 0.22)) ** 2)) * haut ** 3 * 0.5
    shade.set([c.r + coeur, c.g + coeur, c.b + coeur, haut ** 1.6 * (0.62 * bord ** 2.4 + 0.38 * coeur * 2)], i * 4)
    y.setX(i, y.getX(i) * (1 - 0.35 * y.getY(i) / h))
  }
  g.setAttribute('color', new T.BufferAttribute(shade, 4))
  const m = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide }), mesh = new T.Mesh(g, m)
  mesh.renderOrder = 3
  parent.add(mesh)
  let force = 0, t = Math.random() * 6, pres = 1
  // Seen from inside, a pillar is a wall of milk: it steps back near the lens.
  mesh.onBeforeRender = (renderer, scene, camera) => {
    const e = camera.matrixWorld.elements, w = mesh.matrixWorld.elements, dx = e[12] - w[12], dz = e[14] - w[14], d = Math.hypot(dx, dz), a = d > 0.01 ? dz / d : 1, b = d > 0.01 ? dx / d : 0
    w[0] = a; w[1] = 0; w[2] = -b
    w[8] = b; w[9] = 0; w[10] = a
    pres = Math.min(1, Math.max(0, (d - 2.5) / 9))
  }
  return {
    mesh,
    set(p, a = 1) { mesh.position.set(p.x, p.y, p.z); force = a; mesh.visible = a > 0.01 },
    update(dt) { t += dt; m.opacity = force * pres * (0.86 + 0.14 * Math.sin(t * 3)) },
    clear() { mesh.removeFromParent(); g.dispose(); m.dispose() },
  }
}
// Ribbon behind something that flies.
export function trainee(parent, color, n = 22, width = 0.09) {
  const g = new T.BufferGeometry(), pos = new Float32Array(n * 6), col = new Float32Array(n * 6), index = []
  for (let i = 0; i < n - 1; i++) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2)
  g.setAttribute('position', new T.BufferAttribute(pos, 3))
  g.setAttribute('color', new T.BufferAttribute(col, 3))
  g.setIndex(index)
  const m = new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, blending: T.AdditiveBlending })
  const mesh = new T.Mesh(g, m), c = bright(color, 1.3), points = []
  mesh.frustumCulled = false
  parent.add(mesh)
  return {
    push(p) {
      points.unshift({ x: p.x, y: p.y, z: p.z })
      if (points.length > n) points.pop()
      for (let i = 0; i < n; i++) {
        const q = points[Math.min(i, points.length - 1)], w = width * (1 - i / n), k = (1 - i / n) ** 2
        pos.set([q.x, q.y + w, q.z, q.x, q.y - w, q.z], i * 6)
        col.set([c.r * k, c.g * k, c.b * k, c.r * k, c.g * k, c.b * k], i * 6)
      }
      g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true
      mesh.visible = true
    },
    hide() { points.length = 0; mesh.visible = false },
    clear() { mesh.removeFromParent(); g.dispose(); m.dispose() },
  }
}
