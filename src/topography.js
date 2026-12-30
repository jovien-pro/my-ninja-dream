// Local chart sheets. Cache the shaded relief and the actual contour lines
// together. Both derive from the same world heights as walking and gliding.
import { sample } from './relief.js'
const cache = new Map()
const n = 64
function relief(x, z, step) {
  const id = step + '/' + x + '/' + z
  if (cache.has(id)) return cache.get(id)
  const tile = document.createElement('canvas')
  tile.width = tile.height = n * 4
  const c = tile.getContext('2d')
  c.scale(4, 4)
  const heights = []
  for (let j = 0; j <= n; j++) {
    const row = []
    for (let i = 0; i <= n; i++) row.push(sample(x + i * step, z + j * step).height)
    heights.push(row)
  }
  const minor = new Path2D(),
    major = new Path2D()
  const interval = step >= 90 ? 50 : step >= 32 ? 25 : 10
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const a = heights[j][i],
        b = heights[j][i + 1],
        d = heights[j + 1][i],
        e = heights[j + 1][i + 1]
      if (!a && !b && !d && !e) continue
      const shade = (e - a + 0.26 * (b - d)) / step
      c.fillStyle = shade > 0 ? '#fffbd9' : '#503a24'
      c.globalAlpha = Math.min(0.35, Math.abs(shade) * 0.39)
      c.fillRect(i, j, 1, 1)
      const start = Math.floor(Math.min(a, b, d, e) / interval) + 1
      const end = Math.floor(Math.max(a, b, d, e) / interval)
      for (let s = start; s <= end; s++) {
        const y = s * interval,
          path = s % 4 ? minor : major
        const points = []
        if (a < y !== b < y) points.push([i + (y - a) / (b - a), j])
        if (b < y !== e < y) points.push([i + 1, j + (y - b) / (e - b)])
        if (e < y !== d < y) points.push([i + (y - d) / (e - d), j + 1])
        if (d < y !== a < y) points.push([i, j + (y - a) / (d - a)])
        for (let q = 1; q < points.length; q += 2) {
          path.moveTo(...points[q - 1])
          path.lineTo(...points[q])
        }
      }
    }
  c.strokeStyle = '#664328'
  c.globalAlpha = 0.27
  c.lineWidth = 0.18
  c.stroke(minor)
  c.globalAlpha = 0.44
  c.lineWidth = 0.29
  c.stroke(major)
  if (cache.size >= 54) cache.delete(cache.keys().next().value)
  cache.set(id, tile)
  return tile
}
export function localContours(ctx, scale, x, z, w, h) {
  if (scale < 0.045) return
  const step = 2 ** Math.ceil(Math.log2(5 / scale)),
    size = n * step
  const xmin = x - (w * 0.5) / scale,
    zmin = z - (h * 0.5) / scale
  ctx.save()
  ctx.globalAlpha = Math.min(1, (scale - 0.045) * 13)
  for (let i = Math.floor(xmin / size); i * size <= x + (w * 0.5) / scale; i++) {
    for (let j = Math.floor(zmin / size); j * size <= z + (h * 0.5) / scale; j++) {
      const a = i * size,
        b = j * size
      ctx.drawImage(
        relief(a, b, step),
        (a - xmin) * scale,
        (b - zmin) * scale,
        size * scale + 0.32,
        size * scale + 0.32,
      )
    }
  }
  ctx.restore()
}
