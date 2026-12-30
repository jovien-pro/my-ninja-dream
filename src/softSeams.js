import { shapeLayers } from './figureVolume.js'
import { DynamicDrawUsage } from 'three'
import { bendRings } from './jointSkin.js'
import { clamp, sin, cos } from './geo.js'

const bulge = (x) => Math.exp(-x * x)

// The team's original clothes, local outfits and the player's alternate
// jackets already have independent layers. Fit *all* layers to one outline
// in bind space to keep the embroidery and the pockets on the fabric.
export function fitLayer(b, first, part, side, playable, original = false) {
  const { p, n } = b
  const knee = part === 'leg' || part === 'shin'
  const lower = part === 'forearm' || part === 'shin'
  const length = knee ? (playable ? 0.426 : 0.423) : playable ? 0.304 : 0.301
  const stretch = original || !playable || knee ? 1 : lower ? 0.267 / 0.256 : 0.304 / 0.301
  let last
  for (let i = first; i < p.length; i += 3) {
    const x = p[i],
      z = p[i + 2],
      h = -p[i + 1] * stretch
    const a = Math.atan2(x, z)
    const outer = side * sin(a)
    const near = lower ? h : length - h
    const joint = bulge(near / (knee ? 0.068 : 0.052))
    const fold = bulge((near - 0.076) / (knee ? 0.051 : 0.038))
    const drape = 0.026 * fold * sin(a * 3 + side + 43 * h)
    let w = 1 - 0.134 * joint + drape + 0.015 * fold * cos(7 * a - 26 * h),
      d = w,
      depth = 0
    if (knee) {
      if (lower) {
        const calf = bulge((h - 0.15) / 0.068)
        w += 0.028 * calf - 0.072 * bulge((h - 0.319) / 0.064)
        d += 0.018 * calf
        depth = 0.004 * calf
      } else {
        const quad = bulge((h - 0.237) / 0.084)
        w += 0.019 * quad * outer - 0.052 * bulge((h - 0.347) / 0.058)
        depth = -0.004 * quad
      }
    } else if (lower) {
      const extensor = bulge((h - 0.088) / 0.056)
      w += 0.018 * extensor - 0.093 * bulge((h - 0.206) / 0.05)
      d += 0.006 * extensor - 0.07 * bulge((h - 0.193) / 0.057)
      depth = -0.004 * extensor
    } else {
      const cap = bulge((h - 0.041) / 0.08)
      const muscle = bulge((h - 0.178 - 0.015 * outer) / 0.048)
      w += 0.036 * cap - 0.066 * bulge((h - 0.127) / 0.04) - 0.074 * bulge((h - 0.231) / 0.06)
      d += 0.028 * muscle - 0.041 * bulge((h - 0.122) / 0.049)
      depth = -0.005 * muscle
    }
    p[i] *= w
    p[i + 1] = -h
    p[i + 2] = z * d + depth
    const nx = n[i] / w,
      ny = n[i + 1] / stretch,
      nz = n[i + 2] / d
    const l = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1)
    n[i] = nx * l
    n[i + 1] = ny * l
    n[i + 2] = nz * l
    // Overlapping cuffs do not have aligned vertices. Blend both sides
    // through the same smooth interval centred on the elbow or patella.
    const u = clamp(0.5 - near / (knee ? 0.159 : 0.138))
    const weight = Math.round(32 * u * u * (3 - 2 * u)) / 32
    if (!weight) continue
    if (last && last.weight === weight && last.end === i) last.end = i + 3
    else {
      last = { first: i, end: i + 3, side, knee, lower, weight }
      ;(b.flexRings ??= []).push(last)
    }
  }
  shapeLayers(b, first, part, side)
}

// Alternate costumes are emitted as separate meshes by the older rig.
// Bind only its four limb pieces, leaving the sword and finger morphs alone.
export function fitPlayer(limbs) {
  const rig = { sides: limbs.map(({ shin, hand }) => ({ shin, forearm: hand })) }
  const updates = []
  for (const limb of limbs)
    for (const part of ['arm', 'forearm', 'leg', 'shin']) {
      const node = part === 'forearm' ? limb.hand : limb[part]
      const mesh = node.children.find((o) => o.isMesh)
      const { position, normal, pigment } = mesh.geometry.attributes
      const b = { p: position.array, n: normal.array, c: pigment.array }
      fitLayer(b, 0, part, limb.s, true, true)
      if (!b.flexRings) continue
      const update = bendRings(b.flexRings, rig, b.p, b.n)
      position.setUsage(DynamicDrawUsage)
      normal.setUsage(DynamicDrawUsage)
      updates.push(() => {
        update()
        position.needsUpdate = normal.needsUpdate = true
      })
    }
  return () => {
    for (const update of updates) update()
  }
}
