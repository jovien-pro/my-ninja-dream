import { CanvasTexture, Sprite, SpriteMaterial } from 'three'

// Steam as anybody imagines it: round puffs without an edge, that always face the
// eye. One small picture for all of them, kept from one trial to the next.
let soft = null
export function puff() {
  if (typeof document === 'undefined') return null
  if (soft) return soft
  const canvas = document.createElement('canvas'), pen = canvas.getContext('2d')
  canvas.width = canvas.height = 64
  const g = pen.createRadialGradient(32, 32, 1, 32, 32, 31)
  for (const [at, a] of [[0, 1], [0.35, 0.62], [0.7, 0.2], [1, 0]]) g.addColorStop(at, `rgba(255,255,255,${a})`)
  pen.fillStyle = g
  pen.fillRect(0, 0, 64, 64)
  return (soft = new CanvasTexture(canvas))
}

// n puffs under `parent`; whoever asks moves them, and sets scale and opacity.
export const steam = (s, n, parent, color = 0xfff6e4) => Array.from({ length: n }, () => {
  const o = new Sprite(s.owns(new SpriteMaterial({ map: puff(), color, transparent: true, opacity: 0, depthWrite: false })))
  parent.add(o)
  return o
})
